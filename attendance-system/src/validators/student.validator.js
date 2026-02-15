const { body, query } = require('express-validator');

const checkInValidator = [
    body('courseId')
        .notEmpty()
        .withMessage('Course ID is required')
        .isMongoId()
        .withMessage('Invalid course ID'),
    body().custom((_, { req }) => {
        if (!req.file) {
            throw new Error('Attendance image is required for check-in');
        }
        return true;
    }),
];

const checkOutValidator = [
    body('courseId')
        .notEmpty()
        .withMessage('Course ID is required')
        .isMongoId()
        .withMessage('Invalid course ID'),
    body().custom((_, { req }) => {
        if (!req.file) {
            throw new Error('Attendance image is required for check-out');
        }
        return true;
    }),
];

const attendanceHistoryValidator = [
    query('courseId')
        .optional()
        .isMongoId()
        .withMessage('Invalid course ID'),
    query('from')
        .optional()
        .isISO8601()
        .withMessage('From date must be a valid date'),
    query('to')
        .optional()
        .isISO8601()
        .withMessage('To date must be a valid date'),
];

module.exports = {
    checkInValidator,
    checkOutValidator,
    attendanceHistoryValidator,
};
