const router = require('express').Router();
const authMiddleware = require('../middleware/auth');
const roleMiddleware = require('../middleware/role');
const {
    getCourseReport,
    getStudentReport,
} = require('../controllers/report.controller');

// All report routes require auth
router.use(authMiddleware);

// Course report – admin and teacher (teacher scoped to own courses inside controller)
router.get(
    '/course/:courseId',
    roleMiddleware(['admin', 'teacher']),
    getCourseReport
);

// Student report – admin, teacher (scoped), and student (own report)
router.get(
    '/student/:studentId',
    roleMiddleware(['admin', 'teacher', 'student']),
    getStudentReport
);

module.exports = router;
