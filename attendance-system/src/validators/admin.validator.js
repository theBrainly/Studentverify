const { body, param, query } = require('express-validator');

const ALLOWED_DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const TIME_REGEX = /^([01]\d|2[0-3]):([0-5]\d)$/;

const toMinutes = (time) => {
    const [hours, minutes] = time.split(':').map((part) => Number.parseInt(part, 10));
    return hours * 60 + minutes;
};

const validateScheduleTimeOrder = (endTime, { req }) => {
    const startTime = req.body?.schedule?.startTime;
    if (!startTime || !endTime) return true;
    if (!TIME_REGEX.test(startTime) || !TIME_REGEX.test(endTime)) return true;

    if (toMinutes(endTime) <= toMinutes(startTime)) {
        throw new Error('Schedule end time must be after start time');
    }
    return true;
};

const createUserValidator = [
    body('name').trim().notEmpty().withMessage('Name is required'),
    body('email')
        .trim()
        .notEmpty()
        .withMessage('Email is required')
        .isEmail()
        .withMessage('Please provide a valid email')
        .normalizeEmail(),
    body('password')
        .notEmpty()
        .withMessage('Password is required')
        .isLength({ min: 6 })
        .withMessage('Password must be at least 6 characters'),
    body('role')
        .notEmpty()
        .withMessage('Role is required')
        .isIn(['student', 'teacher'])
        .withMessage('Role must be student or teacher'),
];

const updateUserValidator = [
    param('id').isMongoId().withMessage('Invalid user ID'),
    body('name')
        .optional()
        .trim()
        .isLength({ max: 100 })
        .withMessage('Name cannot exceed 100 characters'),
    body('isActive')
        .optional()
        .isBoolean()
        .withMessage('isActive must be a boolean'),
];

const createCourseValidator = [
    body('name').trim().notEmpty().withMessage('Course name is required'),
    body('code')
        .trim()
        .notEmpty()
        .withMessage('Course code is required')
        .isLength({ max: 20 })
        .withMessage('Course code cannot exceed 20 characters'),
    body('teacherId')
        .notEmpty()
        .withMessage('Teacher ID is required')
        .isMongoId()
        .withMessage('Invalid teacher ID'),
    body('schedule.days')
        .isArray({ min: 1 })
        .withMessage('Schedule days must be a non-empty array'),
    body('schedule.days.*')
        .isIn(ALLOWED_DAYS)
        .withMessage('Each schedule day must be Mon, Tue, Wed, Thu, Fri, Sat, or Sun'),
    body('schedule.startTime')
        .notEmpty()
        .withMessage('Schedule startTime is required')
        .matches(TIME_REGEX)
        .withMessage('Start time must be in HH:MM format'),
    body('schedule.endTime')
        .notEmpty()
        .withMessage('Schedule endTime is required')
        .matches(TIME_REGEX)
        .withMessage('End time must be in HH:MM format')
        .custom(validateScheduleTimeOrder),
];

const updateCourseValidator = [
    param('id').isMongoId().withMessage('Invalid course ID'),
    body('name')
        .optional()
        .trim()
        .isLength({ max: 200 })
        .withMessage('Course name cannot exceed 200 characters'),
    body('teacherId')
        .optional()
        .isMongoId()
        .withMessage('Invalid teacher ID'),
    body('isActive')
        .optional()
        .isBoolean()
        .withMessage('isActive must be a boolean'),
    body('schedule')
        .optional()
        .custom((value) => {
            if (typeof value !== 'object' || Array.isArray(value) || value === null) {
                throw new Error('Schedule must be an object');
            }

            const requiredFields = ['days', 'startTime', 'endTime'];
            const missing = requiredFields.filter((field) => value[field] == null);
            if (missing.length > 0) {
                throw new Error(
                    'When updating schedule, provide days, startTime, and endTime together'
                );
            }
            return true;
        }),
    body('schedule.days')
        .optional()
        .isArray({ min: 1 })
        .withMessage('Schedule days must be a non-empty array'),
    body('schedule.days.*')
        .optional()
        .isIn(ALLOWED_DAYS)
        .withMessage('Each schedule day must be Mon, Tue, Wed, Thu, Fri, Sat, or Sun'),
    body('schedule.startTime')
        .optional()
        .matches(TIME_REGEX)
        .withMessage('Start time must be in HH:MM format'),
    body('schedule.endTime')
        .optional()
        .matches(TIME_REGEX)
        .withMessage('End time must be in HH:MM format')
        .custom(validateScheduleTimeOrder),
];

const addStudentsValidator = [
    param('id').isMongoId().withMessage('Invalid course ID'),
    body('studentIds')
        .isArray({ min: 1 })
        .withMessage('studentIds must be a non-empty array'),
    body('studentIds.*')
        .isMongoId()
        .withMessage('Each student ID must be a valid MongoDB ID'),
];

const removeStudentValidator = [
    param('id').isMongoId().withMessage('Invalid course ID'),
    param('studentId').isMongoId().withMessage('Invalid student ID'),
];

const attendanceQueryValidator = [
    query('courseId')
        .optional()
        .isMongoId()
        .withMessage('Invalid course ID'),
    query('studentId')
        .optional()
        .isMongoId()
        .withMessage('Invalid student ID'),
    query('from')
        .optional()
        .isISO8601()
        .withMessage('From date must be a valid date'),
    query('to')
        .optional()
        .isISO8601()
        .withMessage('To date must be a valid date'),
    query('status')
        .optional()
        .isIn(['present', 'absent', 'late', 'partial'])
        .withMessage('Status must be present, absent, late, or partial'),
];

module.exports = {
    createUserValidator,
    updateUserValidator,
    createCourseValidator,
    updateCourseValidator,
    addStudentsValidator,
    removeStudentValidator,
    attendanceQueryValidator,
};
