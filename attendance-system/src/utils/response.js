/**
 * Standardized API response helpers.
 * Ensures consistent response shape across all endpoints.
 */

const sendSuccess = (res, { statusCode = 200, message = 'Success', data = null, meta = null } = {}) => {
    const body = { success: true, message };

    if (data !== null) body.data = data;
    if (meta !== null) body.meta = meta;

    return res.status(statusCode).json(body);
};

const sendCreated = (res, { message = 'Created successfully', data = null } = {}) => {
    return sendSuccess(res, { statusCode: 201, message, data });
};

const sendPaginated = (res, { data, page, limit, total, message = 'Success' }) => {
    return sendSuccess(res, {
        message,
        data,
        meta: {
            page,
            limit,
            total,
            totalPages: Math.ceil(total / limit),
        },
    });
};

module.exports = { sendSuccess, sendCreated, sendPaginated };
