const { validationResult } = require('express-validator');
const ApiError = require('../utils/ApiError');

/**
 * Middleware to check express-validator results
 * Place after validation chain in route definition
 */
const validate = (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        const extractedErrors = errors.array().map((err) => ({
            field: err.path,
            message: err.msg,
        }));
        return next(ApiError.badRequest('Validation failed', extractedErrors));
    }
    next();
};

module.exports = validate;
