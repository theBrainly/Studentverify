const jwt = require('jsonwebtoken');
const User = require('../models/User');
const ApiError = require('../utils/ApiError');
const { asyncHandler } = require('../utils/helpers');

/**
 * Generate JWT token
 */
const generateToken = (userId, role) => {
    return jwt.sign({ userId, role }, process.env.JWT_SECRET, {
        expiresIn: process.env.JWT_EXPIRES_IN || '7d',
    });
};

/**
 * POST /auth/register
 * Register a new user (students can self-register)
 */
const register = asyncHandler(async (req, res) => {
    const { name, email, password, role } = req.body;

    // Only allow student self-registration
    // Teacher/admin accounts must be created by admin via /admin/users
    const userRole = role || 'student';
    if (userRole !== 'student') {
        throw ApiError.forbidden(
            'Only student accounts can be self-registered. Contact admin for teacher/admin accounts.'
        );
    }

    // Check if user already exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
        throw ApiError.conflict('User with this email already exists');
    }

    // Create user
    const user = await User.create({
        name,
        email,
        passwordHash: password, // Will be hashed by pre-save hook
        role: userRole,
    });

    // Generate token
    const token = generateToken(user._id, user.role);

    res.status(201).json({
        success: true,
        message: 'Registration successful',
        data: {
            user: {
                _id: user._id,
                name: user.name,
                email: user.email,
                role: user.role,
            },
            token,
        },
    });
});

/**
 * POST /auth/login
 * Login user and return JWT
 */
const login = asyncHandler(async (req, res) => {
    const { email, password } = req.body;

    // Find user with password
    const user = await User.findOne({ email }).select('+passwordHash');
    if (!user) {
        throw ApiError.unauthorized('Invalid email or password');
    }

    if (!user.isActive) {
        throw ApiError.forbidden('Account is deactivated. Contact admin.');
    }

    // Check password
    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
        throw ApiError.unauthorized('Invalid email or password');
    }

    // Generate token
    const token = generateToken(user._id, user.role);

    res.json({
        success: true,
        message: 'Login successful',
        data: {
            user: {
                _id: user._id,
                name: user.name,
                email: user.email,
                role: user.role,
                profileImageUrl: user.profileImageUrl,
            },
            token,
        },
    });
});

/**
 * GET /me
 * Get current user profile
 */
const getProfile = asyncHandler(async (req, res) => {
    const user = await User.findById(req.user._id).populate('courses', 'name code');

    res.json({
        success: true,
        data: { user },
    });
});

/**
 * PUT /me
 * Update current user profile (name, phone, image)
 */
const updateProfile = asyncHandler(async (req, res) => {
    const { name, phone } = req.body;
    const updates = {};

    if (name) updates.name = name;
    if (phone) updates.phone = phone;

    // Handle profile image upload
    if (req.file) {
        updates.profileImageUrl =
            req.file.path || `/uploads/${req.file.filename}`;
    }

    const user = await User.findByIdAndUpdate(req.user._id, updates, {
        new: true,
        runValidators: true,
    }).populate('courses', 'name code');

    res.json({
        success: true,
        message: 'Profile updated successfully',
        data: { user },
    });
});

module.exports = {
    register,
    login,
    getProfile,
    updateProfile,
};
