const router = require('express').Router();
const authMiddleware = require('../middleware/auth');
const roleMiddleware = require('../middleware/role');
const upload = require('../middleware/upload');
const validate = require('../middleware/validate');
const {
    checkInValidator,
    checkOutValidator,
    attendanceHistoryValidator,
} = require('../validators/student.validator');
const {
    qrCheckInValidator,
    qrCheckOutValidator,
} = require('../validators/qr.validator');
const {
    getMyCourses,
    checkIn,
    checkOut,
    getMyAttendance,
} = require('../controllers/student.controller');
const {
    qrCheckIn,
    qrCheckOut,
} = require('../controllers/qr.controller');

// All student routes require auth + student role
router.use(authMiddleware, roleMiddleware(['student']));

// Courses
router.get('/courses', getMyCourses);

// Attendance check-in/out with image upload (legacy)
router.post(
    '/attendance/check-in',
    upload.single('image'),
    checkInValidator,
    validate,
    checkIn
);
router.post(
    '/attendance/check-out',
    upload.single('image'),
    checkOutValidator,
    validate,
    checkOut
);

// QR + Geolocation check-in/out
router.post(
    '/attendance/qr-check-in',
    upload.single('image'),
    qrCheckInValidator,
    validate,
    qrCheckIn
);
router.post(
    '/attendance/qr-check-out',
    upload.single('image'),
    qrCheckOutValidator,
    validate,
    qrCheckOut
);

// Attendance history
router.get(
    '/attendance',
    attendanceHistoryValidator,
    validate,
    getMyAttendance
);

module.exports = router;
