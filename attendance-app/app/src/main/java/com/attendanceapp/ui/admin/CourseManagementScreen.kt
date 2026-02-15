package com.attendanceapp.ui.admin

import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.*
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Modifier
import androidx.compose.ui.unit.dp
import com.attendanceapp.data.model.CreateCourseRequest
import com.attendanceapp.data.model.Schedule
import com.attendanceapp.ui.components.*

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun CourseManagementScreen(
    viewModel: AdminViewModel,
    onNavigateToCourse: (courseId: String) -> Unit,
    onBack: () -> Unit
) {
    val uiState by viewModel.uiState.collectAsState()
    var showCreateDialog by remember { mutableStateOf(false) }
    var searchQuery by remember { mutableStateOf("") }
    val snackbarHostState = remember { SnackbarHostState() }

    LaunchedEffect(Unit) { viewModel.loadCourses() }
    LaunchedEffect(uiState.message) {
        uiState.message?.let { snackbarHostState.showSnackbar(it); viewModel.clearMessage() }
    }

    Scaffold(
        topBar = {
            TopAppBar(
                title = { Text("Course Management") },
                navigationIcon = {
                    IconButton(onClick = onBack) { Icon(Icons.Default.ArrowBack, contentDescription = "Back") }
                },
                actions = {
                    IconButton(onClick = { showCreateDialog = true }) {
                        Icon(Icons.Default.Add, contentDescription = "Add Course")
                    }
                }
            )
        },
        snackbarHost = { SnackbarHost(snackbarHostState) }
    ) { padding ->
        Column(modifier = Modifier.fillMaxSize().padding(padding)) {
            OutlinedTextField(
                value = searchQuery,
                onValueChange = { searchQuery = it; viewModel.loadCourses(it.ifBlank { null }) },
                placeholder = { Text("Search courses...") },
                leadingIcon = { Icon(Icons.Default.Search, contentDescription = null) },
                modifier = Modifier.fillMaxWidth().padding(horizontal = 16.dp, vertical = 8.dp),
                singleLine = true
            )

            when {
                uiState.isLoading -> LoadingIndicator()
                uiState.error != null -> ErrorState(uiState.error!!, onRetry = { viewModel.loadCourses() })
                uiState.courses.isEmpty() -> EmptyState("No courses found")
                else -> {
                    LazyColumn(
                        contentPadding = PaddingValues(16.dp),
                        verticalArrangement = Arrangement.spacedBy(8.dp)
                    ) {
                        items(uiState.courses) { course ->
                            CourseCard(
                                courseName = course.name,
                                courseCode = course.code,
                                teacherName = course.teacher?.name,
                                schedule = course.schedule?.let { s ->
                                    "${s.days?.joinToString(", ") ?: ""} ${s.startTime ?: ""}-${s.endTime ?: ""}"
                                },
                                onClick = { onNavigateToCourse(course.id) }
                            )
                        }
                    }
                }
            }
        }
    }

    if (showCreateDialog) {
        CreateCourseDialog(
            onDismiss = { showCreateDialog = false },
            onCreate = { name, code, teacherId, days, startTime, endTime ->
                val parsedDays = days
                    .split(',')
                    .map { it.trim() }
                    .filter { it.isNotBlank() }
                viewModel.createCourse(
                    CreateCourseRequest(
                        name = name,
                        code = code,
                        teacherId = teacherId,
                        schedule = Schedule(
                            days = parsedDays,
                            startTime = startTime,
                            endTime = endTime
                        )
                    )
                )
                showCreateDialog = false
            }
        )
    }
}

@Composable
fun CreateCourseDialog(
    onDismiss: () -> Unit,
    onCreate: (
        name: String,
        code: String,
        teacherId: String,
        days: String,
        startTime: String,
        endTime: String
    ) -> Unit
) {
    var name by remember { mutableStateOf("") }
    var code by remember { mutableStateOf("") }
    var teacherId by remember { mutableStateOf("") }
    var days by remember { mutableStateOf("Mon") }
    var startTime by remember { mutableStateOf("09:00") }
    var endTime by remember { mutableStateOf("10:00") }

    AlertDialog(
        onDismissRequest = onDismiss,
        title = { Text("Create Course") },
        text = {
            Column(verticalArrangement = Arrangement.spacedBy(12.dp)) {
                OutlinedTextField(value = name, onValueChange = { name = it }, label = { Text("Course Name") }, singleLine = true, modifier = Modifier.fillMaxWidth())
                OutlinedTextField(value = code, onValueChange = { code = it }, label = { Text("Course Code") }, singleLine = true, modifier = Modifier.fillMaxWidth())
                OutlinedTextField(value = teacherId, onValueChange = { teacherId = it }, label = { Text("Teacher ID") }, singleLine = true, modifier = Modifier.fillMaxWidth())
                OutlinedTextField(
                    value = days,
                    onValueChange = { days = it },
                    label = { Text("Days (Mon,Tue,...)") },
                    singleLine = true,
                    modifier = Modifier.fillMaxWidth()
                )
                OutlinedTextField(
                    value = startTime,
                    onValueChange = { startTime = it },
                    label = { Text("Start Time (HH:MM)") },
                    singleLine = true,
                    modifier = Modifier.fillMaxWidth()
                )
                OutlinedTextField(
                    value = endTime,
                    onValueChange = { endTime = it },
                    label = { Text("End Time (HH:MM)") },
                    singleLine = true,
                    modifier = Modifier.fillMaxWidth()
                )
            }
        },
        confirmButton = {
            Button(
                onClick = { onCreate(name, code, teacherId, days, startTime, endTime) },
                enabled = name.isNotBlank() &&
                    code.isNotBlank() &&
                    teacherId.isNotBlank() &&
                    days.isNotBlank() &&
                    startTime.isNotBlank() &&
                    endTime.isNotBlank()
            ) { Text("Create") }
        },
        dismissButton = {
            TextButton(onClick = onDismiss) { Text("Cancel") }
        }
    )
}
