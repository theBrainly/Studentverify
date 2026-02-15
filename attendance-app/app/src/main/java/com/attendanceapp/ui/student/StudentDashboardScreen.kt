package com.attendanceapp.ui.student

import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.*
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Modifier
import androidx.compose.ui.unit.dp
import com.attendanceapp.ui.components.*

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun StudentDashboardScreen(
    viewModel: StudentViewModel,
    onNavigateToQrScanner: () -> Unit,
    onNavigateToCourses: () -> Unit,
    onNavigateToAttendance: () -> Unit,
    onNavigateToReport: () -> Unit,
    onNavigateToProfile: () -> Unit
) {
    val uiState by viewModel.uiState.collectAsState()

    LaunchedEffect(Unit) {
        viewModel.loadCourses()
        viewModel.loadReport()
    }

    Scaffold(
        topBar = {
                TopAppBar(
                    title = { Text("Dashboard") },
                    actions = {
                        IconButton(onClick = onNavigateToProfile) {
                            Icon(Icons.Default.AccountCircle, contentDescription = "Profile")
                        }
                    },
                    colors = TopAppBarDefaults.topAppBarColors(
                        containerColor = MaterialTheme.colorScheme.primary,
                        titleContentColor = MaterialTheme.colorScheme.onPrimary
                )
            )
        },
        floatingActionButton = {
            ExtendedFloatingActionButton(
                onClick = onNavigateToQrScanner,
                icon = { Icon(Icons.Default.QrCodeScanner, contentDescription = null) },
                text = { Text("Scan QR") },
                containerColor = MaterialTheme.colorScheme.primary
            )
        }
    ) { padding ->
        LazyColumn(
            modifier = Modifier.fillMaxSize().padding(padding),
            contentPadding = PaddingValues(16.dp),
            verticalArrangement = Arrangement.spacedBy(16.dp)
        ) {
            // Stats row
            item {
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.spacedBy(12.dp)
                ) {
                    StatCard(
                        title = "Courses",
                        value = "${uiState.courses.size}",
                        modifier = Modifier.weight(1f)
                    )
                    StatCard(
                        title = "Attendance",
                        value = "${uiState.report?.overallAttendanceRate ?: 0}%",
                        modifier = Modifier.weight(1f)
                    )
                }
            }

            // Quick actions
            item {
                Text(
                    "Quick Actions",
                    style = MaterialTheme.typography.titleMedium,
                    modifier = Modifier.padding(top = 8.dp)
                )
            }

            item {
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.spacedBy(12.dp)
                ) {
                    OutlinedCard(
                        onClick = onNavigateToCourses,
                        modifier = Modifier.weight(1f)
                    ) {
                        Column(modifier = Modifier.padding(16.dp)) {
                            Icon(Icons.Default.MenuBook, contentDescription = null, tint = MaterialTheme.colorScheme.primary)
                            Spacer(modifier = Modifier.height(8.dp))
                            Text("My Courses", style = MaterialTheme.typography.labelLarge)
                        }
                    }
                    OutlinedCard(
                        onClick = onNavigateToAttendance,
                        modifier = Modifier.weight(1f)
                    ) {
                        Column(modifier = Modifier.padding(16.dp)) {
                            Icon(Icons.Default.History, contentDescription = null, tint = MaterialTheme.colorScheme.primary)
                            Spacer(modifier = Modifier.height(8.dp))
                            Text("History", style = MaterialTheme.typography.labelLarge)
                        }
                    }
                    OutlinedCard(
                        onClick = onNavigateToReport,
                        modifier = Modifier.weight(1f)
                    ) {
                        Column(modifier = Modifier.padding(16.dp)) {
                            Icon(Icons.Default.Assessment, contentDescription = null, tint = MaterialTheme.colorScheme.primary)
                            Spacer(modifier = Modifier.height(8.dp))
                            Text("Report", style = MaterialTheme.typography.labelLarge)
                        }
                    }
                }
            }

            // Enrolled courses
            item {
                Text(
                    "Enrolled Courses",
                    style = MaterialTheme.typography.titleMedium,
                    modifier = Modifier.padding(top = 8.dp)
                )
            }

            if (uiState.isLoading) {
                item { LoadingIndicator() }
            } else if (uiState.courses.isEmpty()) {
                item { EmptyState("No courses enrolled") }
            } else {
                items(uiState.courses) { course ->
                    CourseCard(
                        courseName = course.name,
                        courseCode = course.code,
                        teacherName = course.teacher?.name,
                        schedule = course.schedule?.let { s ->
                            "${s.days?.joinToString(", ") ?: ""} ${s.startTime ?: ""}-${s.endTime ?: ""}"
                        },
                        onClick = { /* navigate to course detail */ }
                    )
                }
            }
        }
    }
}
