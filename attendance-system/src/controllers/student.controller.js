const Course = require('../models/Course');
const Attendance = require('../models/Attendance');
const ApiError = require('../utils/ApiError');
const {
    asyncHandler,
    paginate,
    getToday,
    normalizeDate,
    normalizeDateEnd,
} = require('../utils/helpers');
const {
    assertStudentProfileComplete,
    assertAttendanceWindow,
    autoMarkAbsenteesForToday,
} = require('../utils/attendanceRules');

/**
 * GET /student/courses
 * List courses the student is enrolled in
 */
const getMyCourses = asyncHandler(async (req, res) => {
    const courses = await Course.find({
        students: req.user._id,
        isActive: true,
    })
        .populate('teacher', 'name email')
        .select('name code teacher schedule')
        .sort({ name: 1 });

    res.json({
        success: true,
        data: { courses },
    });
});

/**
 * POST /student/attendance/check-in
 * Mark check-in attendance with image
 */
const checkIn = asyncHandler(async (req, res) => {
    const { courseId } = req.body;
    const studentId = req.user._id;
    const today = getToday();
    assertStudentProfileComplete(req.user);

    // Verify student is enrolled in this course
    const course = await Course.findOne({
        _id: courseId,
        students: studentId,
        isActive: true,
    });
    if (!course) {
        throw ApiError.badRequest(
            'You are not enrolled in this course or course is inactive'
        );
    }
    assertAttendanceWindow(course, 'checkIn');

    // Check if already checked in today
    const existing = await Attendance.findOne({
        course: courseId,
        student: studentId,
        date: today,
    });

    if (existing && existing.checkInTime) {
        throw ApiError.conflict(
            'You have already checked in for this course today'
        );
    }

    // Get image URL
    let checkInImageUrl = null;
    if (req.file) {
        checkInImageUrl =
            req.file.path || `/uploads/${req.file.filename}`;
    }

    // Create or update attendance record
    let attendance;
    if (existing) {
        existing.checkInTime = new Date();
        existing.checkInImageUrl = checkInImageUrl;
        existing.markedBy = studentId;
        existing.status = 'present';
        await existing.save();
        attendance = existing;
    } else {
        attendance = await Attendance.create({
            course: courseId,
            student: studentId,
            date: today,
            checkInTime: new Date(),
            checkInImageUrl,
            markedBy: studentId,
            status: 'present',
        });
    }

    const populated = await Attendance.findById(attendance._id)
        .populate('course', 'name code')
        .populate('student', 'name email');

    res.status(201).json({
        success: true,
        message: 'Check-in successful',
        data: { attendance: populated },
    });
});

/**
 * POST /student/attendance/check-out
 * Mark check-out attendance with image
 */
const checkOut = asyncHandler(async (req, res) => {
    const { courseId } = req.body;
    const studentId = req.user._id;
    const today = getToday();
    assertStudentProfileComplete(req.user);

    const course = await Course.findOne({
        _id: courseId,
        students: studentId,
        isActive: true,
    });
    if (!course) {
        throw ApiError.badRequest(
            'You are not enrolled in this course or course is inactive'
        );
    }
    assertAttendanceWindow(course, 'checkOut');

    // Find today's attendance record
    const attendance = await Attendance.findOne({
        course: courseId,
        student: studentId,
        date: today,
    });

    if (!attendance) {
        throw ApiError.badRequest(
            'No check-in found for today. Please check-in first.'
        );
    }

    if (!attendance.checkInTime) {
        throw ApiError.badRequest('You must check-in before checking out.');
    }

    if (attendance.checkOutTime) {
        throw ApiError.conflict(
            'You have already checked out for this course today'
        );
    }

    // Get image URL
    let checkOutImageUrl = null;
    if (req.file) {
        checkOutImageUrl =
            req.file.path || `/uploads/${req.file.filename}`;
    }

    // Update attendance
    attendance.checkOutTime = new Date();
    attendance.checkOutImageUrl = checkOutImageUrl;
    attendance.markedBy = studentId;
    attendance.status = 'present'; // Both check-in and check-out completed

    await attendance.save();

    const populated = await Attendance.findById(attendance._id)
        .populate('course', 'name code')
        .populate('student', 'name email');

    res.json({
        success: true,
        message: 'Check-out successful',
        data: { attendance: populated },
    });
});

/**
 * GET /student/attendance
 * View own attendance history with filters
 */
const getMyAttendance = asyncHandler(async (req, res) => {
    const { courseId, from, to, page, limit } = req.query;
    const { skip, limit: lim, page: p } = paginate(page, limit);

    const myCourses = await Course.find({
        students: req.user._id,
        isActive: true,
    }).select('_id students schedule');
    await Promise.all(
        myCourses.map((course) => autoMarkAbsenteesForToday(course, null))
    );

    const filter = { student: req.user._id };
    if (courseId) filter.course = courseId;
    if (from || to) {
        filter.date = {};
        if (from) filter.date.$gte = normalizeDate(new Date(from));
        if (to) filter.date.$lte = normalizeDateEnd(new Date(to));
    }

    const [records, total] = await Promise.all([
        Attendance.find(filter)
            .populate('course', 'name code')
            .skip(skip)
            .limit(lim)
            .sort({ date: -1 }),
        Attendance.countDocuments(filter),
    ]);

    res.json({
        success: true,
        data: {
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

module.exports = {
    getMyCourses,
    checkIn,
    checkOut,
    getMyAttendance,
};
