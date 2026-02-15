const { param, query, body } = require('express-validator');

const courseParamValidator = [
    param('courseId').isMongoId().withMessage('Invalid course ID'),
];

const attendanceQueryValidator = [
    param('courseId').isMongoId().withMessage('Invalid course ID'),
    query('date')
        .optional()
        .isISO8601()
        .withMessage('Date must be a valid date'),
    query('from')
        .optional()
        .isISO8601()
        .withMessage('From date must be a valid date'),
    query('to')
        .optional()
        .isISO8601()
        .withMessage('To date must be a valid date'),
    query('studentId')
        .optional()
        .isMongoId()
        .withMessage('Invalid student ID'),
];

const updateAttendanceValidator = [
    param('courseId').isMongoId().withMessage('Invalid course ID'),
    param('attendanceId').isMongoId().withMessage('Invalid attendance ID'),
    body('status')
        .optional()
        .isIn(['present', 'absent', 'late', 'partial'])
        .withMessage('Status must be present, absent, late, or partial'),
    body('checkInTime')
        .optional()
        .isISO8601()
        .withMessage('Check-in time must be a valid date'),
    body('checkOutTime')
        .optional()
        .isISO8601()
        .withMessage('Check-out time must be a valid date'),
];

module.exports = {
    courseParamValidator,
    attendanceQueryValidator,
    updateAttendanceValidator,
};
