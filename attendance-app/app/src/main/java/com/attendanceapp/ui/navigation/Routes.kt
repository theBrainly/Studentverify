package com.attendanceapp.ui.navigation

sealed class Routes(val route: String) {
    // Auth
    data object Login : Routes("login")
    data object Register : Routes("register")

    // Student
    data object StudentDashboard : Routes("student/dashboard")
    data object StudentCourses : Routes("student/courses")
    data object StudentAttendance : Routes("student/attendance")
    data object StudentReport : Routes("student/report")
    data object QrScanner : Routes("student/qr-scanner")
    data object CheckIn : Routes("student/check-in/{courseId}") {
        fun createRoute(courseId: String) = "student/check-in/$courseId"
    }

    // Teacher
    data object TeacherDashboard : Routes("teacher/dashboard")
    data object TeacherCourses : Routes("teacher/courses")
    data object CourseStudents : Routes("teacher/courses/{courseId}/students") {
        fun createRoute(courseId: String) = "teacher/courses/$courseId/students"
    }
    data object CourseAttendance : Routes("teacher/courses/{courseId}/attendance") {
        fun createRoute(courseId: String) = "teacher/courses/$courseId/attendance"
    }
    data object QrSession : Routes("teacher/qr-session/{courseId}") {
        fun createRoute(courseId: String) = "teacher/qr-session/$courseId"
    }

    // Admin
    data object AdminDashboard : Routes("admin/dashboard")
    data object UserManagement : Routes("admin/users")
    data object CourseManagement : Routes("admin/courses")
    data object CourseDetail : Routes("admin/courses/{courseId}") {
        fun createRoute(courseId: String) = "admin/courses/$courseId"
    }
    data object AdminAttendance : Routes("admin/attendance")
    data object AdminReports : Routes("admin/reports")

    // Shared
    data object Profile : Routes("profile")
}
