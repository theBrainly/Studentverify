const jwt = require('jsonwebtoken');
const User = require('../models/User');
const ApiError = require('../utils/ApiError');

/**
 * Authentication middleware
 * Verifies JWT token and attaches user to request
 */
const authMiddleware = async (req, res, next) => {
    try {
        // Get token from header
        const authHeader = req.headers.authorization;
        if (!authHeader || !authHeader.startsWith('Bearer ')) {
            throw ApiError.unauthorized('Access denied. No token provided.');
        }

        const token = authHeader.split(' ')[1];

        // Verify token
        const decoded = jwt.verify(token, process.env.JWT_SECRET);

        // Find user
        const user = await User.findById(decoded.userId).select('-passwordHash');
        if (!user) {
            throw ApiError.unauthorized('User not found. Token is invalid.');
        }

        if (!user.isActive) {
            throw ApiError.forbidden('Account is deactivated. Contact admin.');
        }

        // Attach user to request
        req.user = user;
        next();
    } catch (error) {
        if (error.name === 'JsonWebTokenError') {
            return next(ApiError.unauthorized('Invalid token.'));
        }
        if (error.name === 'TokenExpiredError') {
            return next(ApiError.unauthorized('Token has expired.'));
        }
        next(error);
    }
};

module.exports = authMiddleware;
