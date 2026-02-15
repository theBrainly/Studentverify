const router = require('express').Router();
const authMiddleware = require('../middleware/auth');
const upload = require('../middleware/upload');
const validate = require('../middleware/validate');
const {
    registerValidator,
    loginValidator,
    updateProfileValidator,
} = require('../validators/auth.validator');
const {
    register,
    login,
    getProfile,
    updateProfile,
} = require('../controllers/auth.controller');

// Public routes
router.post('/register', registerValidator, validate, register);
router.post('/login', loginValidator, validate, login);

// Protected routes
router.get('/me', authMiddleware, getProfile);
router.put(
    '/me',
    authMiddleware,
    upload.single('profileImage'),
    updateProfileValidator,
    validate,
    updateProfile
);

module.exports = router;
