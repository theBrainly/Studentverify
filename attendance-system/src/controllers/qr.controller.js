const jwt = require('jsonwebtoken');
const Course = require('../models/Course');
const Attendance = require('../models/Attendance');
const QrSession = require('../models/QrSession');
const ApiError = require('../utils/ApiError');
const { checkProximity } = require('../utils/geo');
const { asyncHandler, getToday } = require('../utils/helpers');
const {
    assertStudentProfileComplete,
    assertAttendanceWindow,
} = require('../utils/attendanceRules');

const QR_SECRET = process.env.QR_SECRET || 'default_qr_secret';
const QR_TOKEN_EXPIRY = parseInt(process.env.QR_TOKEN_EXPIRY) || 15; // seconds
const QR_SESSION_DURATION = parseInt(process.env.QR_SESSION_DURATION) || 60; // minutes

/**
 * Generate a short-lived JWT token for QR display
 */
function generateQrToken(courseId, sessionId) {
    return jwt.sign(
        { courseId: courseId.toString(), sessionId: sessionId.toString() },
        QR_SECRET,
        { expiresIn: `${QR_TOKEN_EXPIRY}s` }
    );
}

// ─── TEACHER ENDPOINTS ──────────────────────────────────────

/**
 * POST /teacher/qr/start
 * Start a QR attendance session for a course
 */
const startQrSession = asyncHandler(async (req, res) => {
    const { courseId } = req.body;
    const teacherId = req.user._id;

    // Verify teacher owns this course
    const course = await Course.findOne({
        _id: courseId,
        teacher: teacherId,
        isActive: true,
    });
    if (!course) {
        throw ApiError.notFound('Course not found or you are not assigned to this course');
    }

    // Deactivate any existing session for this course
    await QrSession.updateMany(
        { course: courseId, isActive: true },
        { isActive: false }
    );

    const sessionExpiresAt = new Date(
        Date.now() + QR_SESSION_DURATION * 60 * 1000
    );

    // Create session first to get the ID
    const session = await QrSession.create({
        course: courseId,
        teacher: teacherId,
        token: 'placeholder',
        expiresAt: new Date(Date.now() + QR_TOKEN_EXPIRY * 1000),
        sessionExpiresAt,
        isActive: true,
    });

    // Generate first token with session ID
    const token = generateQrToken(courseId, session._id);
    session.token = token;
    await session.save();

    res.status(201).json({
        success: true,
        message: 'QR session started',
        data: {
            sessionId: session._id,
            qrToken: token,
            expiresIn: QR_TOKEN_EXPIRY,
            sessionExpiresAt,
            course: { _id: course._id, name: course.name, code: course.code },
        },
    });
});

/**
 * GET /teacher/qr/refresh/:sessionId
 * Generate a new rotating QR token for an active session
 */
const refreshQrToken = asyncHandler(async (req, res) => {
    const { sessionId } = req.params;

    const session = await QrSession.findOne({
        _id: sessionId,
        teacher: req.user._id,
        isActive: true,
    });

    if (!session) {
        throw ApiError.notFound('QR session not found or already expired');
    }

    if (session.sessionExpiresAt < new Date()) {
        session.isActive = false;
        await session.save();
        throw ApiError.badRequest('QR session has expired. Start a new one.');
    }

    // Generate new token
    const token = generateQrToken(session.course, session._id);
    session.token = token;
    session.expiresAt = new Date(Date.now() + QR_TOKEN_EXPIRY * 1000);
    await session.save();

    res.json({
        success: true,
        data: {
            qrToken: token,
            expiresIn: QR_TOKEN_EXPIRY,
            sessionExpiresAt: session.sessionExpiresAt,
        },
    });
});

/**
 * POST /teacher/qr/stop/:sessionId
 * Manually stop a QR session
 */
const stopQrSession = asyncHandler(async (req, res) => {
    const { sessionId } = req.params;

    const session = await QrSession.findOneAndUpdate(
        { _id: sessionId, teacher: req.user._id, isActive: true },
        { isActive: false },
        { new: true }
    );

    if (!session) {
        throw ApiError.notFound('QR session not found or already stopped');
    }

    res.json({
        success: true,
        message: 'QR session stopped',
    });
});

// ─── STUDENT ENDPOINTS ──────────────────────────────────────

/**
 * Validate QR token and location, return course + session
 */
async function validateQrAndLocation(qrToken, latitude, longitude) {
    // 1. Verify JWT
    let decoded;
    try {
        decoded = jwt.verify(qrToken, QR_SECRET);
    } catch (err) {
        if (err.name === 'TokenExpiredError') {
            throw ApiError.unauthorized('QR code has expired. Scan a fresh one.');
        }
        throw ApiError.unauthorized('Invalid QR code.');
    }

    const { courseId, sessionId } = decoded;

    // 2. Check session is active
    const session = await QrSession.findOne({
        _id: sessionId,
        course: courseId,
        isActive: true,
    });
    if (!session) {
        throw ApiError.badRequest('QR session is no longer active.');
    }

    if (session.sessionExpiresAt < new Date()) {
        session.isActive = false;
        await session.save();
        throw ApiError.badRequest('QR session has expired.');
    }

    // 3. Get course and check geolocation
    const course = await Course.findById(courseId);
    if (!course || !course.isActive) {
        throw ApiError.notFound('Course not found or inactive.');
    }

    if (course.location && course.location.latitude != null && course.location.longitude != null) {
        const { withinRadius, distance } = checkProximity(
            { latitude, longitude },
            {
                latitude: course.location.latitude,
                longitude: course.location.longitude,
                radius: course.location.radius || 100,
            }
        );

        if (!withinRadius) {
            throw ApiError.badRequest(
                `You are ${distance}m away from the classroom. You must be within ${course.location.radius || 100}m to mark attendance.`
            );
        }
    }

    return { course, session };
}

/**
 * POST /student/attendance/qr-check-in
 * Mark check-in via QR scan + geolocation
 */
const qrCheckIn = asyncHandler(async (req, res) => {
    const { qrToken, latitude, longitude } = req.body;
    const studentId = req.user._id;
    const today = getToday();
    assertStudentProfileComplete(req.user);

    const { course } = await validateQrAndLocation(qrToken, latitude, longitude);

    // Verify student is enrolled
    if (!course.students.some((s) => s.toString() === studentId.toString())) {
        throw ApiError.badRequest('You are not enrolled in this course.');
    }
    assertAttendanceWindow(course, 'checkIn');

    // Check if already checked in
    const existing = await Attendance.findOne({
        course: course._id,
        student: studentId,
        date: today,
    });

    if (existing && existing.checkInTime) {
        throw ApiError.conflict('You have already checked in for this course today.');
    }

    let attendance;
    const checkInImageUrl = req.file
        ? req.file.path || `/uploads/${req.file.filename}`
        : null;
    const attendanceData = {
        checkInTime: new Date(),
        checkInImageUrl,
        checkInLocation: { latitude, longitude },
        verificationMethod: 'qr_geo',
        markedBy: studentId,
        status: 'present',
    };

    if (existing) {
        Object.assign(existing, attendanceData);
        await existing.save();
        attendance = existing;
    } else {
        attendance = await Attendance.create({
            course: course._id,
            student: studentId,
            date: today,
            ...attendanceData,
        });
    }

    const populated = await Attendance.findById(attendance._id)
        .populate('course', 'name code')
        .populate('student', 'name email');

    res.status(201).json({
        success: true,
        message: 'QR check-in successful',
        data: { attendance: populated },
    });
});

/**
 * POST /student/attendance/qr-check-out
 * Mark check-out via QR scan + geolocation
 */
const qrCheckOut = asyncHandler(async (req, res) => {
    const { qrToken, latitude, longitude } = req.body;
    const studentId = req.user._id;
    const today = getToday();
    assertStudentProfileComplete(req.user);

    const { course } = await validateQrAndLocation(qrToken, latitude, longitude);

    // Verify student is enrolled in the scanned course
    if (!course.students.some((s) => s.toString() === studentId.toString())) {
        throw ApiError.badRequest('You are not enrolled in this course.');
    }
    assertAttendanceWindow(course, 'checkOut');

    // Find today's attendance
    const attendance = await Attendance.findOne({
        course: course._id,
        student: studentId,
        date: today,
    });

    if (!attendance) {
        throw ApiError.badRequest('No check-in found for today. Please check-in first.');
    }

    if (!attendance.checkInTime) {
        throw ApiError.badRequest('You must check-in before checking out.');
    }

    if (attendance.checkOutTime) {
        throw ApiError.conflict('You have already checked out for this course today.');
    }

    attendance.checkOutTime = new Date();
    attendance.checkOutImageUrl =
        req.file?.path || (req.file ? `/uploads/${req.file.filename}` : null);
    attendance.checkOutLocation = { latitude, longitude };
    attendance.markedBy = studentId;
    await attendance.save();

    const populated = await Attendance.findById(attendance._id)
        .populate('course', 'name code')
        .populate('student', 'name email');

    res.json({
        success: true,
        message: 'QR check-out successful',
        data: { attendance: populated },
    });
});

module.exports = {
    startQrSession,
    refreshQrToken,
    stopQrSession,
    qrCheckIn,
    qrCheckOut,
};
