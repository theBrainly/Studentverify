const Course = require('../models/Course');
const { autoMarkAbsenteesForToday } = require('../utils/attendanceRules');

const parseIntervalMinutes = () => {
    const parsed = Number.parseInt(process.env.ABSENCE_SCHEDULER_INTERVAL_MINUTES, 10);
    if (Number.isNaN(parsed) || parsed <= 0) return 5;
    return parsed;
};

const runAbsenceSweep = async () => {
    const courses = await Course.find({ isActive: true }).select('_id students schedule');

    if (courses.length === 0) {
        return { scanned: 0, marked: 0 };
    }

    const results = await Promise.all(
        courses.map((course) => autoMarkAbsenteesForToday(course, null))
    );

    const marked = results.reduce((sum, item) => sum + (item.created || 0), 0);
    return { scanned: courses.length, marked };
};

const startAbsenceScheduler = () => {
    const enabled = process.env.ENABLE_ABSENCE_SCHEDULER !== 'false';
    if (!enabled) {
        console.log('Absence scheduler disabled by env');
        return null;
    }

    const intervalMinutes = parseIntervalMinutes();
    const intervalMs = intervalMinutes * 60 * 1000;

    const executeSweep = async () => {
        try {
            const { scanned, marked } = await runAbsenceSweep();
            if (marked > 0) {
                console.log(
                    `[absence-scheduler] scanned=${scanned} newly_marked_absent=${marked}`
                );
            }
        } catch (error) {
            console.error('[absence-scheduler] sweep failed:', error.message);
        }
    };

    // Run once at startup and then on interval.
    executeSweep();
    const timer = setInterval(executeSweep, intervalMs);
    timer.unref();

    console.log(
        `[absence-scheduler] running every ${intervalMinutes} minute(s)`
    );

    return timer;
};

module.exports = { startAbsenceScheduler };
