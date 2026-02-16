const crypto = require('crypto');

/**
 * Assigns a unique request ID to each incoming request.
 * Useful for tracing logs and debugging across services.
 */
const requestIdMiddleware = (req, res, next) => {
    const id = req.headers['x-request-id'] || crypto.randomUUID();
    req.requestId = id;
    res.setHeader('X-Request-Id', id);
    next();
};

module.exports = requestIdMiddleware;
