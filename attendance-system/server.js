const express = require('express');
const cors = require('cors');
const morgan = require('morgan');
const path = require('path');
require('dotenv').config();

const connectDB = require('./src/config/db');
const validateEnv = require('./src/config/validateEnv');
const errorHandler = require('./src/middleware/errorHandler');
const requestIdMiddleware = require('./src/middleware/requestId');
const securityHeaders = require('./src/middleware/securityHeaders');
const rateLimiter = require('./src/middleware/rateLimiter');
const { startAbsenceScheduler } = require('./src/jobs/absenceScheduler');

// Route imports
const authRoutes = require('./src/routes/auth.routes');
const adminRoutes = require('./src/routes/admin.routes');
const teacherRoutes = require('./src/routes/teacher.routes');
const studentRoutes = require('./src/routes/student.routes');
const reportRoutes = require('./src/routes/report.routes');

// Validate required environment variables
validateEnv();

const app = express();

// ─── MIDDLEWARE ──────────────────────────────────────────────
app.use(requestIdMiddleware);
app.use(securityHeaders);
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Rate limiting (100 requests per 15 minutes per IP)
app.use(rateLimiter({ windowMs: 15 * 60 * 1000, max: 100 }));

// Logging (only in development)
if (process.env.NODE_ENV === 'development') {
    app.use(morgan('dev'));
}

// Serve uploaded files statically
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// ─── ROUTES ─────────────────────────────────────────────────
app.use('/auth', authRoutes);
app.use('/admin', adminRoutes);
app.use('/teacher', teacherRoutes);
app.use('/student', studentRoutes);
app.use('/reports', reportRoutes);

// Health check
app.get('/health', (req, res) => {
    res.json({
        success: true,
        message: 'Attendance System API is running',
        timestamp: new Date().toISOString(),
        environment: process.env.NODE_ENV,
        uptime: `${Math.floor(process.uptime())}s`,
    });
});

// 404 handler
app.use((req, res) => {
    res.status(404).json({
        success: false,
        message: `Route ${req.method} ${req.originalUrl} not found`,
    });
});

// Global error handler
app.use(errorHandler);

// ─── START SERVER ───────────────────────────────────────────
const PORT = process.env.PORT || 5000;

const startServer = async () => {
    try {
        await connectDB();
        const absenceSchedulerTimer = startAbsenceScheduler();

        const server = app.listen(PORT, () => {
            console.log(`\n🚀 Server running on port ${PORT}`);
            console.log(`📍 Environment: ${process.env.NODE_ENV || 'development'}`);
            console.log(`🔗 http://localhost:${PORT}`);
            console.log(`❤️  Health: http://localhost:${PORT}/health\n`);
        });

        // ─── GRACEFUL SHUTDOWN ──────────────────────────────
        const gracefulShutdown = (signal) => {
            console.log(`\n🛑 ${signal} received. Shutting down gracefully...`);

            if (absenceSchedulerTimer) clearInterval(absenceSchedulerTimer);

            server.close(() => {
                console.log('✅ HTTP server closed.');
                process.exit(0);
            });

            // Force shutdown after 10 seconds
            setTimeout(() => {
                console.error('⚠️  Forced shutdown after timeout.');
                process.exit(1);
            }, 10_000);
        };

        process.on('SIGINT', () => gracefulShutdown('SIGINT'));
        process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
    } catch (error) {
        console.error('Failed to start server:', error.message);
        process.exit(1);
    }
};

startServer();

module.exports = app;
