const router = require('express').Router();
const authMiddleware = require('../middleware/auth');
const roleMiddleware = require('../middleware/role');
const validate = require('../middleware/validate');
const {
    courseParamValidator,
    attendanceQueryValidator,
    updateAttendanceValidator,
} = require('../validators/teacher.validator');
const {
    startSessionValidator,
    sessionParamValidator,
} = require('../validators/qr.validator');
const {
    getMyCourses,
    getCourseStudents,
    getCourseAttendance,
    updateAttendance,
} = require('../controllers/teacher.controller');
const {
    startQrSession,
    refreshQrToken,
    stopQrSession,
} = require('../controllers/qr.controller');

// All teacher routes require auth + teacher role
router.use(authMiddleware, roleMiddleware(['teacher']));

// Courses
router.get('/courses', getMyCourses);
router.get(
    '/courses/:courseId/students',
    courseParamValidator,
    validate,
    getCourseStudents
);

// Attendance
router.get(
    '/courses/:courseId/attendance',
    attendanceQueryValidator,
    validate,
    getCourseAttendance
);
router.patch(
    '/courses/:courseId/attendance/:attendanceId',
    updateAttendanceValidator,
    validate,
    updateAttendance
);

// QR Attendance Sessions
router.post('/qr/start', startSessionValidator, validate, startQrSession);
router.get('/qr/refresh/:sessionId', sessionParamValidator, validate, refreshQrToken);
router.post('/qr/stop/:sessionId', sessionParamValidator, validate, stopQrSession);

module.exports = router;
