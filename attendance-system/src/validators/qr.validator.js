const { body, param } = require('express-validator');

const startSessionValidator = [
    body('courseId')
        .notEmpty()
        .withMessage('Course ID is required')
        .isMongoId()
        .withMessage('Invalid course ID'),
];

const sessionParamValidator = [
    param('sessionId')
        .notEmpty()
        .withMessage('Session ID is required')
        .isMongoId()
        .withMessage('Invalid session ID'),
];

const qrCheckInValidator = [
    body('qrToken')
        .notEmpty()
        .withMessage('QR token is required')
        .isString()
        .withMessage('QR token must be a string'),
    body('latitude')
        .notEmpty()
        .withMessage('Latitude is required')
        .isFloat({ min: -90, max: 90 })
        .withMessage('Latitude must be between -90 and 90'),
    body('longitude')
        .notEmpty()
        .withMessage('Longitude is required')
        .isFloat({ min: -180, max: 180 })
        .withMessage('Longitude must be between -180 and 180'),
    body().custom((_, { req }) => {
        if (!req.file) {
            throw new Error('Attendance image is required for QR check-in');
        }
        return true;
    }),
];

const qrCheckOutValidator = [
    body('qrToken')
        .notEmpty()
        .withMessage('QR token is required')
        .isString()
        .withMessage('QR token must be a string'),
    body('latitude')
        .notEmpty()
        .withMessage('Latitude is required')
        .isFloat({ min: -90, max: 90 })
        .withMessage('Latitude must be between -90 and 90'),
    body('longitude')
        .notEmpty()
        .withMessage('Longitude is required')
        .isFloat({ min: -180, max: 180 })
        .withMessage('Longitude must be between -180 and 180'),
    body().custom((_, { req }) => {
        if (!req.file) {
            throw new Error('Attendance image is required for QR check-out');
        }
        return true;
    }),
];

module.exports = {
    startSessionValidator,
    sessionParamValidator,
    qrCheckInValidator,
    qrCheckOutValidator,
};
