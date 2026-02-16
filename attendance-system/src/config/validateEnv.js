/**
 * Validates required environment variables at startup.
 * Fails fast if critical config is missing.
 */
const validateEnv = () => {
    const required = ['MONGODB_URI', 'JWT_SECRET'];

    const missing = required.filter((key) => !process.env[key]);

    if (missing.length > 0) {
        console.error('❌ Missing required environment variables:');
        missing.forEach((key) => console.error(`   - ${key}`));
        console.error('\nPlease check your .env file. See .env.example for reference.\n');
        process.exit(1);
    }

    // Warn about insecure defaults
    if (process.env.JWT_SECRET === 'your_super_secret_jwt_key_change_this_in_production') {
        console.warn('⚠️  WARNING: Using default JWT_SECRET. Change this in production!');
    }

    if (process.env.NODE_ENV === 'production' && !process.env.QR_SECRET) {
        console.warn('⚠️  WARNING: QR_SECRET is not set. QR attendance may not work securely.');
    }
};

module.exports = validateEnv;
