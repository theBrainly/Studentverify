/**
 * Simple in-memory rate limiter middleware.
 * Limits requests per IP within a sliding window.
 *
 * @param {object} options
 * @param {number} options.windowMs - Time window in milliseconds (default: 15 min)
 * @param {number} options.max      - Max requests per window (default: 100)
 */
const rateLimiter = ({ windowMs = 15 * 60 * 1000, max = 100 } = {}) => {
    const hits = new Map();

    // Periodic cleanup to prevent memory leaks
    const cleanup = setInterval(() => {
        const now = Date.now();
        for (const [key, record] of hits) {
            if (now - record.start > windowMs) {
                hits.delete(key);
            }
        }
    }, windowMs);
    cleanup.unref();

    return (req, res, next) => {
        const key = req.ip;
        const now = Date.now();

        if (!hits.has(key)) {
            hits.set(key, { count: 1, start: now });
            return next();
        }

        const record = hits.get(key);

        if (now - record.start > windowMs) {
            hits.set(key, { count: 1, start: now });
            return next();
        }

        record.count += 1;

        if (record.count > max) {
            res.setHeader('Retry-After', Math.ceil((record.start + windowMs - now) / 1000));
            return res.status(429).json({
                success: false,
                message: 'Too many requests. Please try again later.',
            });
        }

        next();
    };
};

module.exports = rateLimiter;
