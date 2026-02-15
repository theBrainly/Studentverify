const User = require('../models/User');
const Course = require('../models/Course');
const Attendance = require('../models/Attendance');
const ApiError = require('../utils/ApiError');
const {
    asyncHandler,
    paginate,
    normalizeDate,
    normalizeDateEnd,
} = require('../utils/helpers');
const { autoMarkAbsenteesForToday } = require('../utils/attendanceRules');

// ─── USER MANAGEMENT ────────────────────────────────────────

/**
 * POST /admin/users
 * Create a new user (teacher or student)
 */
const createUser = asyncHandler(async (req, res) => {
    const { name, email, password, role } = req.body;

    const existingUser = await User.findOne({ email });
    if (existingUser) {
        throw ApiError.conflict('User with this email already exists');
    }

    const user = await User.create({
        name,
        email,
        passwordHash: password,
        role,
    });

    res.status(201).json({
        success: true,
        message: `${role.charAt(0).toUpperCase() + role.slice(1)} created successfully`,
        data: { user },
    });
});

/**
 * GET /admin/users
 * List users with optional role filter
 */
const getUsers = asyncHandler(async (req, res) => {
    const { role, search, page, limit } = req.query;
    const { skip, limit: lim, page: p } = paginate(page, limit);

    const filter = {};
    if (role) filter.role = role;
    if (search) {
        filter.$or = [
            { name: { $regex: search, $options: 'i' } },
            { email: { $regex: search, $options: 'i' } },
        ];
    }

    const [users, total] = await Promise.all([
        User.find(filter).skip(skip).limit(lim).sort({ createdAt: -1 }),
        User.countDocuments(filter),
    ]);

    res.json({
        success: true,
        data: {
            users,
            pagination: {
                total,
                page: p,
                limit: lim,
                totalPages: Math.ceil(total / lim),
            },
        },
    });
});

/**
 * PATCH /admin/users/:id
 * Update user (name, isActive, role, etc.)
 */
const updateUser = asyncHandler(async (req, res) => {
    const { name, isActive, phone } = req.body;
    const updates = {};

    if (name !== undefined) updates.name = name;
    if (isActive !== undefined) updates.isActive = isActive;
    if (phone !== undefined) updates.phone = phone;

    const user = await User.findByIdAndUpdate(req.params.id, updates, {
        new: true,
        runValidators: true,
    });

    if (!user) {
        throw ApiError.notFound('User not found');
    }

    res.json({
        success: true,
        message: 'User updated successfully',
        data: { user },
    });
});

// ─── COURSE MANAGEMENT ──────────────────────────────────────

/**
 * POST /admin/courses
 * Create a new course
 */
const createCourse = asyncHandler(async (req, res) => {
    const { name, code, teacherId, schedule, description } = req.body;

    // Verify teacher exists and has teacher role
    const teacher = await User.findById(teacherId);
    if (!teacher || teacher.role !== 'teacher') {
        throw ApiError.badRequest('Invalid teacher ID or user is not a teacher');
    }

    const course = await Course.create({
        name,
        code,
        teacher: teacherId,
        schedule: schedule || {},
        description: description || '',
    });

    // Add course to teacher's courses array
    await User.findByIdAndUpdate(teacherId, {
        $addToSet: { courses: course._id },
    });

    const populated = await Course.findById(course._id).populate(
        'teacher',
        'name email'
    );

    res.status(201).json({
        success: true,
        message: 'Course created successfully',
        data: { course: populated },
    });
});

/**
 * GET /admin/courses
 * List all courses with optional filters
 */
const getCourses = asyncHandler(async (req, res) => {
    const { teacherId, isActive, search, page, limit } = req.query;
    const { skip, limit: lim, page: p } = paginate(page, limit);

    const filter = {};
    if (teacherId) filter.teacher = teacherId;
    if (isActive !== undefined) filter.isActive = isActive === 'true';
    if (search) {
        filter.$or = [
            { name: { $regex: search, $options: 'i' } },
            { code: { $regex: search, $options: 'i' } },
        ];
    }

    const [courses, total] = await Promise.all([
        Course.find(filter)
            .populate('teacher', 'name email')
            .skip(skip)
            .limit(lim)
            .sort({ createdAt: -1 }),
        Course.countDocuments(filter),
    ]);

    res.json({
        success: true,
        data: {
            courses,
            pagination: {
                total,
                page: p,
                limit: lim,
                totalPages: Math.ceil(total / lim),
            },
        },
    });
});

/**
 * GET /admin/courses/:id
 * Get course details with teacher and students
 */
const getCourseById = asyncHandler(async (req, res) => {
    const course = await Course.findById(req.params.id)
        .populate('teacher', 'name email')
        .populate('students', 'name email profileImageUrl');

    if (!course) {
        throw ApiError.notFound('Course not found');
    }

    res.json({
        success: true,
        data: { course },
    });
});

/**
 * PATCH /admin/courses/:id
 * Update course details
 */
const updateCourse = asyncHandler(async (req, res) => {
    const { name, teacherId, schedule, isActive, description, location } = req.body;

    const course = await Course.findById(req.params.id);
    if (!course) {
        throw ApiError.notFound('Course not found');
    }

    // If changing teacher, validate
    if (teacherId && teacherId !== course.teacher.toString()) {
        const teacher = await User.findById(teacherId);
        if (!teacher || teacher.role !== 'teacher') {
            throw ApiError.badRequest('Invalid teacher ID or user is not a teacher');
        }

        // Remove course from old teacher, add to new
        await User.findByIdAndUpdate(course.teacher, {
            $pull: { courses: course._id },
        });
        await User.findByIdAndUpdate(teacherId, {
            $addToSet: { courses: course._id },
        });

        course.teacher = teacherId;
    }

    if (name !== undefined) course.name = name;
    if (schedule !== undefined) course.schedule = schedule;
    if (isActive !== undefined) course.isActive = isActive;
    if (description !== undefined) course.description = description;
    if (location !== undefined) course.location = location;

    await course.save();

    const populated = await Course.findById(course._id)
        .populate('teacher', 'name email')
        .populate('students', 'name email');

    res.json({
        success: true,
        message: 'Course updated successfully',
        data: { course: populated },
    });
});

/**
 * POST /admin/courses/:id/students
 * Add students to a course (max 30)
 */
const addStudentsToCourse = asyncHandler(async (req, res) => {
    const { studentIds } = req.body;
    const normalizedStudentIds = [...new Set(studentIds.map((id) => id.toString()))];

    const course = await Course.findById(req.params.id);
    if (!course) {
        throw ApiError.notFound('Course not found');
    }

    // Validate all students exist and are students
    const students = await User.find({
        _id: { $in: normalizedStudentIds },
        role: 'student',
    });

    if (students.length !== normalizedStudentIds.length) {
        throw ApiError.badRequest(
            'Some student IDs are invalid or users are not students'
        );
    }

    // Check max 30 limit
    const existingIds = course.students.map((s) => s.toString());
    const newIds = normalizedStudentIds.filter((id) => !existingIds.includes(id));
    const totalAfterAdd = course.students.length + newIds.length;

    if (totalAfterAdd > 30) {
        throw ApiError.badRequest(
            `Cannot add ${newIds.length} students. Course already has ${course.students.length}/30 students. Can add at most ${30 - course.students.length} more.`
        );
    }

    // Add students to course
    course.students = [...new Set([...existingIds, ...normalizedStudentIds])];
    await course.save();

    // Add course to each student's courses array
    await User.updateMany(
        { _id: { $in: newIds } },
        { $addToSet: { courses: course._id } }
    );

    const populated = await Course.findById(course._id)
        .populate('teacher', 'name email')
        .populate('students', 'name email');

    res.json({
        success: true,
        message: `${newIds.length} student(s) added to course`,
        data: { course: populated },
    });
});

/**
 * DELETE /admin/courses/:id/students/:studentId
 * Remove a student from course
 */
const removeStudentFromCourse = asyncHandler(async (req, res) => {
    const { id, studentId } = req.params;

    const course = await Course.findById(id);
    if (!course) {
        throw ApiError.notFound('Course not found');
    }

    const studentIndex = course.students.findIndex(
        (s) => s.toString() === studentId
    );
    if (studentIndex === -1) {
        throw ApiError.notFound('Student not enrolled in this course');
    }

    course.students.splice(studentIndex, 1);
    await course.save();

    // Remove course from student's courses array
    await User.findByIdAndUpdate(studentId, {
        $pull: { courses: course._id },
    });

    res.json({
        success: true,
        message: 'Student removed from course',
    });
});

// ─── ATTENDANCE ─────────────────────────────────────────────

/**
 * GET /admin/attendance
 * Query attendance across all courses with filters
 */
const getAttendance = asyncHandler(async (req, res) => {
    const { courseId, studentId, from, to, status, page, limit } = req.query;
    const { skip, limit: lim, page: p } = paginate(page, limit);

    if (courseId) {
        const course = await Course.findById(courseId).select('_id students schedule');
        if (course) {
            await autoMarkAbsenteesForToday(course, null);
        }
    } else {
        const courses = await Course.find({ isActive: true }).select(
            '_id students schedule'
        );
        await Promise.all(
            courses.map((course) => autoMarkAbsenteesForToday(course, null))
        );
    }

    const filter = {};
    if (courseId) filter.course = courseId;
    if (studentId) filter.student = studentId;
    if (status) filter.status = status;
    if (from || to) {
        filter.date = {};
        if (from) filter.date.$gte = normalizeDate(new Date(from));
        if (to) filter.date.$lte = normalizeDateEnd(new Date(to));
    }

    const [records, total] = await Promise.all([
        Attendance.find(filter)
            .populate('course', 'name code')
            .populate('student', 'name email')
            .populate('markedBy', 'name role')
            .skip(skip)
            .limit(lim)
            .sort({ date: -1, createdAt: -1 }),
        Attendance.countDocuments(filter),
    ]);

    res.json({
        success: true,
        data: {
            records,
            pagination: {
                total,
                page: p,
                limit: lim,
                totalPages: Math.ceil(total / lim),
            },
        },
    });
});

module.exports = {
    createUser,
    getUsers,
    updateUser,
    createCourse,
    getCourses,
    getCourseById,
    updateCourse,
    addStudentsToCourse,
    removeStudentFromCourse,
    getAttendance,
};
