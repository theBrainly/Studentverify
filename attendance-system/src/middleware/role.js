const ApiError = require('../utils/ApiError');

/**
 * Role-based access control middleware factory
 * @param {string[]} allowedRoles - Array of roles that can access the route
 */
const roleMiddleware = (allowedRoles) => {
    return (req, res, next) => {
        if (!req.user) {
            return next(ApiError.unauthorized('Authentication required.'));
        }

        if (!allowedRoles.includes(req.user.role)) {
            return next(
                ApiError.forbidden(
                    `Access denied. Required role(s): ${allowedRoles.join(', ')}`
                )
            );
        }

        next();
    };
};

module.exports = roleMiddleware;
