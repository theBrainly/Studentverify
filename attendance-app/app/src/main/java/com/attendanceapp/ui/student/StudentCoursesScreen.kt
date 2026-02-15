package com.attendanceapp.ui.student

import androidx.activity.compose.rememberLauncherForActivityResult
import androidx.activity.result.contract.ActivityResultContracts
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.*
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.unit.dp
import com.attendanceapp.ui.components.*

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun StudentCoursesScreen(
    viewModel: StudentViewModel,
    onCheckIn: (courseId: String) -> Unit,
    onBack: () -> Unit
) {
    val uiState by viewModel.uiState.collectAsState()
    val context = LocalContext.current
    val snackbarHostState = remember { SnackbarHostState() }
    var pendingCourseId by remember { mutableStateOf<String?>(null) }
    var pendingAction by remember { mutableStateOf<String?>(null) }

    val imagePickerLauncher = rememberLauncherForActivityResult(
        ActivityResultContracts.GetContent()
    ) { uri ->
        val courseId = pendingCourseId
        val action = pendingAction
        pendingCourseId = null
        pendingAction = null

        if (courseId == null || action == null) return@rememberLauncherForActivityResult

        if (uri == null) {
            return@rememberLauncherForActivityResult
        }

        val imageFile = copyUriToTempFile(context, uri, "attendance")
        if (imageFile == null) {
            return@rememberLauncherForActivityResult
        }

        if (action == "checkIn") {
            viewModel.checkIn(courseId, imageFile)
        } else {
            viewModel.checkOut(courseId, imageFile)
        }
    }

    LaunchedEffect(Unit) { viewModel.loadCourses() }

    LaunchedEffect(uiState.message) {
        uiState.message?.let {
            snackbarHostState.showSnackbar(it)
            viewModel.clearMessage()
        }
    }

    Scaffold(
        topBar = {
            TopAppBar(
                title = { Text("My Courses") },
                navigationIcon = {
                    IconButton(onClick = onBack) {
                        Icon(Icons.Default.ArrowBack, contentDescription = "Back")
                    }
                }
            )
        },
        snackbarHost = { SnackbarHost(snackbarHostState) }
    ) { padding ->
        when {
            uiState.isLoading -> LoadingIndicator(modifier = Modifier.padding(padding))
            uiState.error != null -> ErrorState(
                message = uiState.error!!,
                onRetry = { viewModel.loadCourses() },
                modifier = Modifier.padding(padding)
            )
            uiState.courses.isEmpty() -> EmptyState(
                "You're not enrolled in any courses yet",
                modifier = Modifier.padding(padding)
            )
            else -> {
                LazyColumn(
                    modifier = Modifier.fillMaxSize().padding(padding),
                    contentPadding = PaddingValues(16.dp),
                    verticalArrangement = Arrangement.spacedBy(12.dp)
                ) {
                    items(uiState.courses) { course ->
                        Card(
                            modifier = Modifier.fillMaxWidth(),
                            elevation = CardDefaults.cardElevation(defaultElevation = 2.dp)
                        ) {
                            Column(modifier = Modifier.padding(16.dp)) {
                                Row(
                                    modifier = Modifier.fillMaxWidth(),
                                    horizontalArrangement = Arrangement.SpaceBetween,
                                    verticalAlignment = Alignment.CenterVertically
                                ) {
                                    Column(modifier = Modifier.weight(1f)) {
                                        Text(course.name, style = MaterialTheme.typography.titleMedium)
                                        Text(
                                            course.code,
                                            style = MaterialTheme.typography.bodySmall,
                                            color = MaterialTheme.colorScheme.primary
                                        )
                                    }
                                }
                                if (course.teacher != null) {
                                    Spacer(modifier = Modifier.height(4.dp))
                                    Text(
                                        "Teacher: ${course.teacher.name ?: "N/A"}",
                                        style = MaterialTheme.typography.bodySmall,
                                        color = MaterialTheme.colorScheme.onSurfaceVariant
                                    )
                                }
                                course.schedule?.let { s ->
                                    Text(
                                        "${s.days?.joinToString(", ") ?: ""} ${s.startTime ?: ""}-${s.endTime ?: ""}",
                                        style = MaterialTheme.typography.bodySmall,
                                        color = MaterialTheme.colorScheme.outline
                                    )
                                }
                                Spacer(modifier = Modifier.height(12.dp))
                                Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                                    Button(
                                        onClick = {
                                            pendingCourseId = course.id
                                            pendingAction = "checkIn"
                                            imagePickerLauncher.launch("image/*")
                                        },
                                        modifier = Modifier.weight(1f)
                                    ) {
                                        Icon(Icons.Default.Login, contentDescription = null, modifier = Modifier.size(18.dp))
                                        Spacer(modifier = Modifier.width(4.dp))
                                        Text("Check In")
                                    }
                                    OutlinedButton(
                                        onClick = {
                                            pendingCourseId = course.id
                                            pendingAction = "checkOut"
                                            imagePickerLauncher.launch("image/*")
                                        },
                                        modifier = Modifier.weight(1f)
                                    ) {
                                        Icon(Icons.Default.Logout, contentDescription = null, modifier = Modifier.size(18.dp))
                                        Spacer(modifier = Modifier.width(4.dp))
                                        Text("Check Out")
                                    }
                                }
                            }
                        }
                    }
                }
            }
        }
    }
}
