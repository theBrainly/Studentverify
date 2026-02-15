const router = require('express').Router();
const authMiddleware = require('../middleware/auth');
const roleMiddleware = require('../middleware/role');
const validate = require('../middleware/validate');
const {
    createUserValidator,
    updateUserValidator,
    createCourseValidator,
    updateCourseValidator,
    addStudentsValidator,
    removeStudentValidator,
    attendanceQueryValidator,
} = require('../validators/admin.validator');
const {
    createUser,
    getUsers,
    updateUser,
    createCourse,
    getCourses,
    getCourseById,
    updateCourse,
    addStudentsToCourse,
    removeStudentFromCourse,
    getAttendance,
} = require('../controllers/admin.controller');

// All admin routes require auth + admin role
router.use(authMiddleware, roleMiddleware(['admin']));

// User management
router.post('/users', createUserValidator, validate, createUser);
router.get('/users', getUsers);
router.patch('/users/:id', updateUserValidator, validate, updateUser);

// Course management
router.post('/courses', createCourseValidator, validate, createCourse);
router.get('/courses', getCourses);
router.get('/courses/:id', getCourseById);
router.patch('/courses/:id', updateCourseValidator, validate, updateCourse);

// Student enrollment
router.post(
    '/courses/:id/students',
    addStudentsValidator,
    validate,
    addStudentsToCourse
);
router.delete(
    '/courses/:id/students/:studentId',
    removeStudentValidator,
    validate,
    removeStudentFromCourse
);

// Attendance
router.get('/attendance', attendanceQueryValidator, validate, getAttendance);

module.exports = router;
