const mongoose = require('mongoose');

const courseSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: [true, 'Course name is required'],
            trim: true,
            maxlength: [200, 'Course name cannot exceed 200 characters'],
        },
        code: {
            type: String,
            required: [true, 'Course code is required'],
            unique: true,
            uppercase: true,
            trim: true,
            maxlength: [20, 'Course code cannot exceed 20 characters'],
        },
        teacher: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
            required: [true, 'Teacher is required'],
        },
        students: [
            {
                type: mongoose.Schema.Types.ObjectId,
                ref: 'User',
            },
        ],
        schedule: {
            days: {
                type: [String],
                enum: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
                default: [],
            },
            startTime: {
                type: String,
                default: null,
            },
            endTime: {
                type: String,
                default: null,
            },
        },
        location: {
            latitude: { type: Number, default: null },
            longitude: { type: Number, default: null },
            radius: { type: Number, default: 100 }, // meters
        },
        description: {
            type: String,
            trim: true,
            maxlength: [500, 'Description cannot exceed 500 characters'],
            default: '',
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

// Indexes
courseSchema.index({ code: 1 }, { unique: true });
courseSchema.index({ teacher: 1 });
courseSchema.index({ isActive: 1 });

// Validate max 30 students
courseSchema.pre('save', function (next) {
    if (this.students && this.students.length > 30) {
        const err = new Error('A course cannot have more than 30 students');
        err.statusCode = 400;
        return next(err);
    }
    next();
});

// Virtual for student count
courseSchema.virtual('studentCount').get(function () {
    return this.students ? this.students.length : 0;
});

courseSchema.set('toJSON', { virtuals: true });
courseSchema.set('toObject', { virtuals: true });

const Course = mongoose.model('Course', courseSchema);

module.exports = Course;
