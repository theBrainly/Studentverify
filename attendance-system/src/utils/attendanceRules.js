const Attendance = require('../models/Attendance');
const ApiError = require('./ApiError');
const { getToday } = require('./helpers');

const DAY_NAMES = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

const parseIntegerEnv = (value, fallback) => {
    const parsed = Number.parseInt(value, 10);
    return Number.isNaN(parsed) ? fallback : parsed;
};

const parseTimeToMinutes = (time) => {
    if (typeof time !== 'string') return null;
    const match = /^([01]\d|2[0-3]):([0-5]\d)$/.exec(time);
    if (!match) return null;
    const hours = Number.parseInt(match[1], 10);
    const minutes = Number.parseInt(match[2], 10);
    return hours * 60 + minutes;
};

const getScheduleContext = (course, now = new Date()) => {
    const schedule = course?.schedule || {};
    const days = Array.isArray(schedule.days) ? schedule.days : [];
    const startMinutes = parseTimeToMinutes(schedule.startTime);
    const endMinutes = parseTimeToMinutes(schedule.endTime);
    const dayName = DAY_NAMES[now.getDay()];
    const nowMinutes = now.getHours() * 60 + now.getMinutes();

    return {
        days,
        startMinutes,
        endMinutes,
        dayName,
        nowMinutes,
    };
};

const assertStudentProfileComplete = (user) => {
    const missing = [];
    if (!user?.phone) missing.push('phone');
    if (!user?.profileImageUrl) missing.push('profile image');

    if (missing.length > 0) {
        throw ApiError.badRequest(
            `Complete your profile (${missing.join(', ')}) before marking attendance`
        );
    }
};

const assertAttendanceWindow = (course, action, now = new Date()) => {
    const { days, startMinutes, endMinutes, dayName, nowMinutes } =
        getScheduleContext(course, now);

    if (days.length === 0 || startMinutes == null || endMinutes == null) {
        throw ApiError.badRequest(
            'Course schedule is incomplete. Contact admin to set class days and times.'
        );
    }

    if (endMinutes <= startMinutes) {
        throw ApiError.badRequest(
            'Course schedule is invalid. End time must be after start time.'
        );
    }

    if (!days.includes(dayName)) {
        throw ApiError.badRequest('No class is scheduled today for this course.');
    }

    const checkInEarlyMinutes = parseIntegerEnv(
        process.env.CHECK_IN_EARLY_MINUTES,
        15
    );
    const checkOutGraceMinutes = parseIntegerEnv(
        process.env.CHECK_OUT_GRACE_MINUTES,
        30
    );

    if (action === 'checkIn') {
        const checkInStart = startMinutes - checkInEarlyMinutes;
        const checkInEnd = endMinutes;
        if (nowMinutes < checkInStart || nowMinutes > checkInEnd) {
            throw ApiError.badRequest(
                `Check-in is allowed between ${course.schedule.startTime} -${checkInEarlyMinutes}min and ${course.schedule.endTime}`
            );
        }
        return;
    }

    if (action === 'checkOut') {
        const checkOutStart = startMinutes;
        const checkOutEnd = endMinutes + checkOutGraceMinutes;
        if (nowMinutes < checkOutStart || nowMinutes > checkOutEnd) {
            throw ApiError.badRequest(
                `Check-out is allowed between ${course.schedule.startTime} and ${course.schedule.endTime} +${checkOutGraceMinutes}min`
            );
        }
        return;
    }

    throw ApiError.internal('Invalid attendance action');
};

const autoMarkAbsenteesForToday = async (course, markedBy = null, now = new Date()) => {
    if (!course?.students || course.students.length === 0) return { created: 0 };

    const { days, startMinutes, endMinutes, dayName, nowMinutes } =
        getScheduleContext(course, now);

    if (days.length === 0 || startMinutes == null || endMinutes == null) {
        return { created: 0 };
    }

    if (!days.includes(dayName)) return { created: 0 };

    if (endMinutes <= startMinutes) return { created: 0 };

    const delayMinutes = parseIntegerEnv(process.env.ABSENCE_MARK_DELAY_MINUTES, 0);
    if (nowMinutes < endMinutes + delayMinutes) {
        return { created: 0 };
    }

    const date = getToday();
    const courseId = course._id;
    const studentIds = course.students.map((s) => s.toString());

    const operations = studentIds.map((studentId) => ({
        updateOne: {
            filter: { course: courseId, student: studentId, date },
            update: {
                $setOnInsert: {
                    course: courseId,
                    student: studentId,
                    date,
                    status: 'absent',
                    verificationMethod: 'manual',
                    markedBy,
                },
            },
            upsert: true,
        },
    }));

    if (operations.length === 0) return { created: 0 };

    const result = await Attendance.bulkWrite(operations, { ordered: false });
    return { created: result?.upsertedCount || 0 };
};

module.exports = {
    assertStudentProfileComplete,
    assertAttendanceWindow,
    autoMarkAbsenteesForToday,
};
