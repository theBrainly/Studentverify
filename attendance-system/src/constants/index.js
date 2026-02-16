/**
 * Application-wide constants.
 * Centralizes magic values for easier maintenance.
 */

const ROLES = Object.freeze({
    STUDENT: 'student',
    TEACHER: 'teacher',
    ADMIN: 'admin',
});

const ATTENDANCE_STATUS = Object.freeze({
    PRESENT: 'present',
    ABSENT: 'absent',
    LATE: 'late',
    PARTIAL: 'partial',
});

const VERIFICATION_METHOD = Object.freeze({
    QR_GEO: 'qr_geo',
    MANUAL: 'manual',
    IMAGE_ONLY: 'image_only',
});

const DAYS_OF_WEEK = Object.freeze([
    'Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat',
]);

const PAGINATION = Object.freeze({
    DEFAULT_PAGE: 1,
    DEFAULT_LIMIT: 20,
    MAX_LIMIT: 100,
});

const UPLOAD = Object.freeze({
    MAX_FILE_SIZE_BYTES: 5 * 1024 * 1024, // 5 MB
    ALLOWED_MIME_TYPES: ['image/jpeg', 'image/png', 'image/webp'],
});

module.exports = {
    ROLES,
    ATTENDANCE_STATUS,
    VERIFICATION_METHOD,
    DAYS_OF_WEEK,
    PAGINATION,
    UPLOAD,
};
