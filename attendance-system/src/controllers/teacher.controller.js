const Course = require('../models/Course');
const Attendance = require('../models/Attendance');
const ApiError = require('../utils/ApiError');
const {
    asyncHandler,
    paginate,
    normalizeDate,
    normalizeDateEnd,
} = require('../utils/helpers');
const { autoMarkAbsenteesForToday } = require('../utils/attendanceRules');

/**
 * GET /teacher/courses
 * List courses assigned to the logged-in teacher
 */
const getMyCourses = asyncHandler(async (req, res) => {
    const courses = await Course.find({
        teacher: req.user._id,
        isActive: true,
    })
        .populate('students', 'name email profileImageUrl')
        .sort({ createdAt: -1 });

    res.json({
        success: true,
        data: { courses },
    });
});

/**
 * GET /teacher/courses/:courseId/students
 * List students enrolled in a specific course
 */
const getCourseStudents = asyncHandler(async (req, res) => {
    const course = await Course.findOne({
        _id: req.params.courseId,
        teacher: req.user._id,
    }).populate('students', 'name email profileImageUrl phone');

    if (!course) {
        throw ApiError.notFound(
            'Course not found or you are not assigned to this course'
        );
    }
    await autoMarkAbsenteesForToday(course, null);

    res.json({
        success: true,
        data: {
            course: { _id: course._id, name: course.name, code: course.code },
            students: course.students,
            totalStudents: course.students.length,
        },
    });
});

/**
 * GET /teacher/courses/:courseId/attendance
 * Query attendance for a specific course
 */
const getCourseAttendance = asyncHandler(async (req, res) => {
    const { courseId } = req.params;
    const { date, from, to, studentId, page, limit } = req.query;
    const { skip, limit: lim, page: p } = paginate(page, limit);

    // Verify teacher owns this course
    const course = await Course.findOne({
        _id: courseId,
        teacher: req.user._id,
    });
    if (!course) {
        throw ApiError.notFound(
            'Course not found or you are not assigned to this course'
        );
    }
    await autoMarkAbsenteesForToday(course, null);

    // Build filter
    const filter = { course: courseId };
    if (studentId) filter.student = studentId;
    if (date) {
        filter.date = normalizeDate(new Date(date));
    } else if (from || to) {
        filter.date = {};
        if (from) filter.date.$gte = normalizeDate(new Date(from));
        if (to) filter.date.$lte = normalizeDateEnd(new Date(to));
    }

    const [records, total] = await Promise.all([
        Attendance.find(filter)
            .populate('student', 'name email profileImageUrl')
            .populate('markedBy', 'name role')
            .skip(skip)
            .limit(lim)
            .sort({ date: -1, createdAt: -1 }),
        Attendance.countDocuments(filter),
    ]);

    res.json({
        success: true,
        data: {
            course: { _id: course._id, name: course.name, code: course.code },
            records,
            pagination: {
                total,
                page: p,
                limit: lim,
                totalPages: Math.ceil(total / lim),
            },
        },
    });
});

/**
 * PATCH /teacher/courses/:courseId/attendance/:attendanceId
 * Manually adjust attendance record
 */
const updateAttendance = asyncHandler(async (req, res) => {
    const { courseId, attendanceId } = req.params;
    const { status, checkInTime, checkOutTime } = req.body;

    // Verify teacher owns this course
    const course = await Course.findOne({
        _id: courseId,
        teacher: req.user._id,
    });
    if (!course) {
        throw ApiError.notFound(
            'Course not found or you are not assigned to this course'
        );
    }

    // Find and verify attendance belongs to this course
    const attendance = await Attendance.findOne({
        _id: attendanceId,
        course: courseId,
    });
    if (!attendance) {
        throw ApiError.notFound('Attendance record not found for this course');
    }

    // Update fields
    if (status) attendance.status = status;
    if (checkInTime) attendance.checkInTime = new Date(checkInTime);
    if (checkOutTime) attendance.checkOutTime = new Date(checkOutTime);
    attendance.markedBy = req.user._id;

    await attendance.save();

    const populated = await Attendance.findById(attendance._id)
        .populate('student', 'name email')
        .populate('markedBy', 'name role');

    res.json({
        success: true,
        message: 'Attendance updated successfully',
        data: { attendance: populated },
    });
});

module.exports = {
    getMyCourses,
    getCourseStudents,
    getCourseAttendance,
    updateAttendance,
};
