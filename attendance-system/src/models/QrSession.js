const mongoose = require('mongoose');

const qrSessionSchema = new mongoose.Schema(
    {
        course: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Course',
            required: [true, 'Course is required'],
        },
        teacher: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
            required: [true, 'Teacher is required'],
        },
        token: {
            type: String,
            required: true,
        },
        expiresAt: {
            type: Date,
            required: true,
        },
        sessionExpiresAt: {
            type: Date,
            required: true,
        },
        isActive: {
            type: Boolean,
            default: true,
        },
    },
    {
        timestamps: true,
        toJSON: {
            transform(doc, ret) {
                delete ret.__v;
                return ret;
            },
        },
    }
);

// Auto-cleanup expired sessions
qrSessionSchema.index({ sessionExpiresAt: 1 }, { expireAfterSeconds: 0 });

// Fast lookup for active sessions
qrSessionSchema.index({ course: 1, isActive: 1 });
qrSessionSchema.index({ teacher: 1, isActive: 1 });

const QrSession = mongoose.model('QrSession', qrSessionSchema);

module.exports = QrSession;
