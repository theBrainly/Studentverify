package com.attendanceapp.ui.admin

import androidx.compose.foundation.layout.*
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.ArrowBack
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Modifier
import androidx.compose.ui.unit.dp
import com.attendanceapp.ui.components.ErrorState
import com.attendanceapp.ui.components.LoadingIndicator

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun CourseDetailScreen(
    courseId: String,
    viewModel: AdminViewModel,
    onBack: () -> Unit
) {
    val uiState by viewModel.uiState.collectAsState()

    LaunchedEffect(courseId) {
        viewModel.loadCourseById(courseId)
    }

    Scaffold(
        topBar = {
            TopAppBar(
                title = { Text("Course Detail") },
                navigationIcon = {
                    IconButton(onClick = onBack) {
                        Icon(Icons.Default.ArrowBack, contentDescription = "Back")
                    }
                }
            )
        }
    ) { padding ->
        when {
            uiState.isLoading -> LoadingIndicator(modifier = Modifier.padding(padding))
            uiState.error != null -> ErrorState(
                message = uiState.error!!,
                onRetry = { viewModel.loadCourseById(courseId) },
                modifier = Modifier.padding(padding)
            )

            uiState.selectedCourse == null -> Text(
                text = "Course not found",
                modifier = Modifier.padding(padding).padding(16.dp)
            )

            else -> {
                val course = uiState.selectedCourse!!
                Column(
                    modifier = Modifier
                        .fillMaxSize()
                        .padding(padding)
                        .padding(16.dp),
                    verticalArrangement = Arrangement.spacedBy(8.dp)
                ) {
                    Text(course.name, style = MaterialTheme.typography.headlineSmall)
                    Text("Code: ${course.code}")
                    Text("Teacher: ${course.teacher?.name ?: "N/A"}")
                    Text(
                        "Schedule: ${
                            course.schedule?.days?.joinToString(", ") ?: "N/A"
                        } ${course.schedule?.startTime ?: ""}-${course.schedule?.endTime ?: ""}"
                    )
                    Text("Students: ${course.students?.size ?: course.studentCount ?: 0}")
                }
            }
        }
    }
}
