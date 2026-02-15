const Course = require('../models/Course');
const Attendance = require('../models/Attendance');
const User = require('../models/User');
const ApiError = require('../utils/ApiError');
const { asyncHandler } = require('../utils/helpers');
const { autoMarkAbsenteesForToday } = require('../utils/attendanceRules');

/**
 * GET /reports/course/:courseId
 * Attendance summary for a specific course
 * Accessible by teacher (own course) and admin
 */
const getCourseReport = asyncHandler(async (req, res) => {
    const { courseId } = req.params;

    const course = await Course.findById(courseId)
        .populate('teacher', 'name email')
        .populate('students', 'name email');

    if (!course) {
        throw ApiError.notFound('Course not found');
    }

    // If teacher, verify they own this course
    if (
        req.user.role === 'teacher' &&
        course.teacher._id.toString() !== req.user._id.toString()
    ) {
        throw ApiError.forbidden('You are not assigned to this course');
    }
    await autoMarkAbsenteesForToday(course, null);

    // Get all attendance records for this course
    const allRecords = await Attendance.find({ course: courseId });

    // Get distinct session dates
    const sessionDates = [
        ...new Set(allRecords.map((r) => r.date.toISOString().split('T')[0])),
    ];
    const totalSessions = sessionDates.length;

    // Per-student summary
    const studentSummaries = course.students.map((student) => {
        const studentRecords = allRecords.filter(
            (r) => r.student.toString() === student._id.toString()
        );

        const present = studentRecords.filter((r) => r.status === 'present').length;
        const late = studentRecords.filter((r) => r.status === 'late').length;
        const partial = studentRecords.filter((r) => r.status === 'partial').length;
        const attended = present + late + partial;
        const absent = Math.max(0, totalSessions - attended);

        return {
            student: {
                _id: student._id,
                name: student.name,
                email: student.email,
            },
            totalSessions,
            present,
            absent,
            late,
            partial,
            attendanceRate:
                totalSessions > 0
                    ? Math.round((attended / totalSessions) * 100 * 100) / 100
                    : 0,
        };
    });

    // Overall course attendance
    const totalPossibleAttendances = totalSessions * course.students.length;
    const totalAttended = allRecords.filter((r) =>
        ['present', 'late', 'partial'].includes(r.status)
    ).length;
    const overallRate =
        totalPossibleAttendances > 0
            ? Math.round(
                (totalAttended / totalPossibleAttendances) * 100 * 100
            ) / 100
            : 0;

    res.json({
        success: true,
        data: {
            course: {
                _id: course._id,
                name: course.name,
                code: course.code,
                teacher: course.teacher,
            },
            totalSessions,
            totalStudents: course.students.length,
            overallAttendanceRate: overallRate,
            studentSummaries,
        },
    });
});

/**
 * GET /reports/student/:studentId
 * Attendance summary for a specific student across all courses
 * Accessible by admin, teacher (for their courses), and the student themselves
 */
const getStudentReport = asyncHandler(async (req, res) => {
    const { studentId } = req.params;

    const student = await User.findById(studentId);
    if (!student || student.role !== 'student') {
        throw ApiError.notFound('Student not found');
    }

    // If student, can only view own report
    if (
        req.user.role === 'student' &&
        req.user._id.toString() !== studentId
    ) {
        throw ApiError.forbidden('You can only view your own report');
    }

    // Get courses the student is enrolled in
    const courses = await Course.find({ students: studentId }).populate(
        'teacher',
        'name email'
    );

    // If teacher, filter only their courses
    let filteredCourses = courses;
    if (req.user.role === 'teacher') {
        filteredCourses = courses.filter(
            (c) => c.teacher._id.toString() === req.user._id.toString()
        );
        if (filteredCourses.length === 0) {
            throw ApiError.forbidden(
                'You can only view reports for students in your courses'
            );
        }
    }
    await Promise.all(
        filteredCourses.map((course) => autoMarkAbsenteesForToday(course, null))
    );

    // Per-course summary
    const courseSummaries = await Promise.all(
        filteredCourses.map(async (course) => {
            const allCourseRecords = await Attendance.find({
                course: course._id,
            });
            const studentRecords = await Attendance.find({
                course: course._id,
                student: studentId,
            });

            const sessionDates = [
                ...new Set(
                    allCourseRecords.map((r) => r.date.toISOString().split('T')[0])
                ),
            ];
            const totalSessions = sessionDates.length;
            const present = studentRecords.filter((r) => r.status === 'present').length;
            const late = studentRecords.filter((r) => r.status === 'late').length;
            const partial = studentRecords.filter((r) => r.status === 'partial').length;
            const attended = present + late + partial;

            return {
                course: {
                    _id: course._id,
                    name: course.name,
                    code: course.code,
                    teacher: course.teacher,
                },
                totalSessions,
                present,
                late,
                partial,
                absent: Math.max(0, totalSessions - attended),
                attendanceRate:
                    totalSessions > 0
                        ? Math.round((attended / totalSessions) * 100 * 100) / 100
                        : 0,
            };
        })
    );

    // Overall across all courses
    const totalSessions = courseSummaries.reduce(
        (sum, c) => sum + c.totalSessions,
        0
    );
    const totalPresent = courseSummaries.reduce(
        (sum, c) => sum + c.present,
        0
    );
    const totalLate = courseSummaries.reduce((sum, c) => sum + c.late, 0);
    const totalPartial = courseSummaries.reduce((sum, c) => sum + c.partial, 0);
    const totalAttended = totalPresent + totalLate + totalPartial;
    const overallRate =
        totalSessions > 0
            ? Math.round((totalAttended / totalSessions) * 100 * 100) / 100
            : 0;

    res.json({
        success: true,
        data: {
            student: {
                _id: student._id,
                name: student.name,
                email: student.email,
            },
            totalCourses: filteredCourses.length,
            overallAttendanceRate: overallRate,
            courseSummaries,
        },
    });
});

module.exports = {
    getCourseReport,
    getStudentReport,
};
