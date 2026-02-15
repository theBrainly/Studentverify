package com.attendanceapp.ui.navigation

import androidx.compose.runtime.*
import androidx.hilt.navigation.compose.hiltViewModel
import androidx.navigation.NavHostController
import androidx.navigation.NavType
import androidx.navigation.compose.NavHost
import androidx.navigation.compose.composable
import androidx.navigation.navArgument
import com.attendanceapp.ui.auth.*
import com.attendanceapp.ui.student.*
import com.attendanceapp.ui.teacher.*
import com.attendanceapp.ui.admin.*

@Composable
fun AppNavGraph(
    navController: NavHostController,
    startDestination: String = Routes.Login.route,
    onLogout: () -> Unit
) {
    val authViewModel: AuthViewModel = hiltViewModel()
    val authState by authViewModel.uiState.collectAsState()

    // Role-based redirect after login
    LaunchedEffect(authState.isLoggedIn, authState.userRole) {
        if (authState.isLoggedIn) {
            val destination = when (authState.userRole) {
                "student" -> Routes.StudentDashboard.route
                "teacher" -> Routes.TeacherDashboard.route
                "admin" -> Routes.AdminDashboard.route
                else -> return@LaunchedEffect
            }
            navController.navigate(destination) {
                popUpTo(Routes.Login.route) { inclusive = true }
            }
        }
    }

    NavHost(navController = navController, startDestination = startDestination) {

        // ─── Auth ───
        composable(Routes.Login.route) {
            LoginScreen(
                authViewModel = authViewModel,
                onNavigateToRegister = { navController.navigate(Routes.Register.route) }
            )
        }
        composable(Routes.Register.route) {
            RegisterScreen(
                authViewModel = authViewModel,
                onNavigateToLogin = { navController.popBackStack() }
            )
        }

        // ─── Student ───
        composable(Routes.StudentDashboard.route) {
            val viewModel: StudentViewModel = hiltViewModel()
            StudentDashboardScreen(
                viewModel = viewModel,
                onNavigateToQrScanner = { navController.navigate(Routes.QrScanner.route) },
                onNavigateToCourses = { navController.navigate(Routes.StudentCourses.route) },
                onNavigateToAttendance = { navController.navigate(Routes.StudentAttendance.route) },
                onNavigateToReport = { navController.navigate(Routes.StudentReport.route) },
                onNavigateToProfile = { navController.navigate(Routes.Profile.route) }
            )
        }
        composable(Routes.StudentCourses.route) {
            val viewModel: StudentViewModel = hiltViewModel()
            StudentCoursesScreen(
                viewModel = viewModel,
                onCheckIn = { /* handled inline */ },
                onBack = { navController.popBackStack() }
            )
        }
        composable(Routes.StudentAttendance.route) {
            val viewModel: StudentViewModel = hiltViewModel()
            StudentAttendanceScreen(
                viewModel = viewModel,
                onBack = { navController.popBackStack() }
            )
        }
        composable(Routes.StudentReport.route) {
            val viewModel: StudentViewModel = hiltViewModel()
            StudentReportScreen(
                viewModel = viewModel,
                onBack = { navController.popBackStack() }
            )
        }
        composable(Routes.QrScanner.route) {
            val viewModel: StudentViewModel = hiltViewModel()
            QrScannerScreen(
                viewModel = viewModel,
                onBack = { navController.popBackStack() }
            )
        }
        composable(Routes.Profile.route) {
            ProfileScreen(
                authViewModel = authViewModel,
                onBack = { navController.popBackStack() }
            )
        }

        // ─── Teacher ───
        composable(Routes.TeacherDashboard.route) {
            val viewModel: TeacherViewModel = hiltViewModel()
            TeacherDashboardScreen(
                viewModel = viewModel,
                onNavigateToCourse = { courseId ->
                    navController.navigate(Routes.CourseAttendance.createRoute(courseId))
                },
                onNavigateToQrSession = { courseId ->
                    navController.navigate(Routes.QrSession.createRoute(courseId))
                }
            )
        }
        composable(
            route = Routes.QrSession.route,
            arguments = listOf(navArgument("courseId") { type = NavType.StringType })
        ) { backStackEntry ->
            val courseId = backStackEntry.arguments?.getString("courseId") ?: return@composable
            val viewModel: TeacherViewModel = hiltViewModel()
            QrSessionScreen(
                courseId = courseId,
                viewModel = viewModel,
                onBack = { navController.popBackStack() }
            )
        }
        composable(
            route = Routes.CourseAttendance.route,
            arguments = listOf(navArgument("courseId") { type = NavType.StringType })
        ) { backStackEntry ->
            val courseId = backStackEntry.arguments?.getString("courseId") ?: return@composable
            val viewModel: TeacherViewModel = hiltViewModel()
            CourseAttendanceScreen(
                courseId = courseId,
                viewModel = viewModel,
                onBack = { navController.popBackStack() }
            )
        }

        // ─── Admin ───
        composable(Routes.AdminDashboard.route) {
            val viewModel: AdminViewModel = hiltViewModel()
            AdminDashboardScreen(
                viewModel = viewModel,
                onNavigateToUsers = { navController.navigate(Routes.UserManagement.route) },
                onNavigateToCourses = { navController.navigate(Routes.CourseManagement.route) },
                onNavigateToAttendance = { navController.navigate(Routes.AdminAttendance.route) },
                onNavigateToReports = { navController.navigate(Routes.AdminReports.route) }
            )
        }
        composable(Routes.UserManagement.route) {
            val viewModel: AdminViewModel = hiltViewModel()
            UserManagementScreen(
                viewModel = viewModel,
                onBack = { navController.popBackStack() }
            )
        }
        composable(Routes.CourseManagement.route) {
            val viewModel: AdminViewModel = hiltViewModel()
            CourseManagementScreen(
                viewModel = viewModel,
                onNavigateToCourse = { courseId ->
                    navController.navigate(Routes.CourseDetail.createRoute(courseId))
                },
                onBack = { navController.popBackStack() }
            )
        }
        composable(
            route = Routes.CourseDetail.route,
            arguments = listOf(navArgument("courseId") { type = NavType.StringType })
        ) { backStackEntry ->
            val courseId = backStackEntry.arguments?.getString("courseId") ?: return@composable
            val viewModel: AdminViewModel = hiltViewModel()
            CourseDetailScreen(
                courseId = courseId,
                viewModel = viewModel,
                onBack = { navController.popBackStack() }
            )
        }
        composable(Routes.AdminAttendance.route) {
            val viewModel: AdminViewModel = hiltViewModel()
            AdminAttendanceScreen(
                viewModel = viewModel,
                onBack = { navController.popBackStack() }
            )
        }
        composable(Routes.AdminReports.route) {
            val viewModel: AdminViewModel = hiltViewModel()
            AdminReportsScreen(
                viewModel = viewModel,
                onBack = { navController.popBackStack() }
            )
        }
    }
}
