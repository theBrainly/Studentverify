/**
 * Normalize a date to midnight UTC (strips time component)
 */
const normalizeDate = (date = new Date()) => {
    const d = new Date(date);
    d.setUTCHours(0, 0, 0, 0);
    return d;
};

/**
 * Normalize a date to end of day UTC (23:59:59.999)
 */
const normalizeDateEnd = (date = new Date()) => {
    const d = new Date(date);
    d.setUTCHours(23, 59, 59, 999);
    return d;
};

/**
 * Get today's date normalized to midnight UTC
 */
const getToday = () => normalizeDate(new Date());

/**
 * Wrap async route handlers to catch errors
 */
const asyncHandler = (fn) => (req, res, next) => {
    Promise.resolve(fn(req, res, next)).catch(next);
};

/**
 * Build pagination response
 */
const paginate = (page = 1, limit = 20) => {
    const parsedPage = Number.parseInt(page, 10);
    const parsedLimit = Number.parseInt(limit, 10);
    const safePage = Number.isNaN(parsedPage) ? 1 : parsedPage;
    const safeLimit = Number.isNaN(parsedLimit) ? 20 : parsedLimit;
    const p = Math.max(1, safePage);
    const l = Math.min(100, Math.max(1, safeLimit));
    return { skip: (p - 1) * l, limit: l, page: p };
};

module.exports = {
    normalizeDate,
    normalizeDateEnd,
    getToday,
    asyncHandler,
    paginate,
};
