const mongoose = require('mongoose');

const attendanceSchema = new mongoose.Schema(
    {
        course: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Course',
            required: [true, 'Course is required'],
        },
        student: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
            required: [true, 'Student is required'],
        },
        date: {
            type: Date,
            required: [true, 'Date is required'],
        },
        checkInTime: {
            type: Date,
            default: null,
        },
        checkInImageUrl: {
            type: String,
            default: null,
        },
        checkOutTime: {
            type: Date,
            default: null,
        },
        checkOutImageUrl: {
            type: String,
            default: null,
        },
        status: {
            type: String,
            enum: {
                values: ['present', 'absent', 'late', 'partial'],
                message: 'Status must be present, absent, late, or partial',
            },
            default: 'present',
        },
        verificationMethod: {
            type: String,
            enum: {
                values: ['qr_geo', 'manual', 'image_only'],
                message: 'Verification method must be qr_geo, manual, or image_only',
            },
            default: 'image_only',
        },
        checkInLocation: {
            latitude: { type: Number, default: null },
            longitude: { type: Number, default: null },
        },
        checkOutLocation: {
            latitude: { type: Number, default: null },
            longitude: { type: Number, default: null },
        },
        markedBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
            default: null,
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

// Compound unique index: one attendance per student per course per day
attendanceSchema.index({ course: 1, student: 1, date: 1 }, { unique: true });

// Index for teacher/admin queries
attendanceSchema.index({ course: 1, date: 1 });

// Index for student queries
attendanceSchema.index({ student: 1, date: 1 });

const Attendance = mongoose.model('Attendance', attendanceSchema);

module.exports = Attendance;
