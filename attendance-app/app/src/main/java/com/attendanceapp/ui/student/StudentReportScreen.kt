package com.attendanceapp.ui.student

import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.ArrowBack
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Modifier
import androidx.compose.ui.unit.dp
import com.attendanceapp.ui.components.*
import com.attendanceapp.ui.theme.*

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun StudentReportScreen(
    viewModel: StudentViewModel,
    onBack: () -> Unit
) {
    val uiState by viewModel.uiState.collectAsState()

    LaunchedEffect(Unit) { viewModel.loadReport() }

    Scaffold(
        topBar = {
            TopAppBar(
                title = { Text("My Report") },
                navigationIcon = {
                    IconButton(onClick = onBack) {
                        Icon(Icons.Default.ArrowBack, contentDescription = "Back")
                    }
                }
            )
        }
    ) { padding ->
        val report = uiState.report
        when {
            uiState.isLoading -> LoadingIndicator(modifier = Modifier.padding(padding))
            uiState.error != null -> ErrorState(uiState.error!!, onRetry = { viewModel.loadReport() }, modifier = Modifier.padding(padding))
            report == null -> EmptyState("No report available", modifier = Modifier.padding(padding))
            else -> {
                LazyColumn(
                    modifier = Modifier.fillMaxSize().padding(padding),
                    contentPadding = PaddingValues(16.dp),
                    verticalArrangement = Arrangement.spacedBy(12.dp)
                ) {
                    // Overall stats
                    item {
                        Row(
                            modifier = Modifier.fillMaxWidth(),
                            horizontalArrangement = Arrangement.spacedBy(12.dp)
                        ) {
                            StatCard(
                                title = "Overall Rate",
                                value = "${report.overallAttendanceRate}%",
                                modifier = Modifier.weight(1f)
                            )
                            StatCard(
                                title = "Total Courses",
                                value = "${report.totalCourses}",
                                modifier = Modifier.weight(1f)
                            )
                        }
                    }

                    item {
                        Text("Per-Course Breakdown", style = MaterialTheme.typography.titleMedium)
                    }

                    items(report.courseSummaries) { summary ->
                        Card(
                            modifier = Modifier.fillMaxWidth(),
                            elevation = CardDefaults.cardElevation(defaultElevation = 1.dp)
                        ) {
                            Column(modifier = Modifier.padding(16.dp)) {
                                Text(
                                    summary.course.name ?: "Unknown",
                                    style = MaterialTheme.typography.titleMedium
                                )
                                Spacer(modifier = Modifier.height(8.dp))

                                // Progress bar
                                LinearProgressIndicator(
                                    progress = { (summary.attendanceRate / 100).toFloat() },
                                    modifier = Modifier.fillMaxWidth().height(8.dp),
                                    color = when {
                                        summary.attendanceRate >= 75 -> SuccessGreen
                                        summary.attendanceRate >= 50 -> WarningOrange
                                        else -> ErrorRed
                                    },
                                    trackColor = MaterialTheme.colorScheme.surfaceVariant,
                                )

                                Spacer(modifier = Modifier.height(8.dp))
                                Row(
                                    modifier = Modifier.fillMaxWidth(),
                                    horizontalArrangement = Arrangement.SpaceBetween
                                ) {
                                    Text("${summary.attendanceRate}%", style = MaterialTheme.typography.titleLarge, color = MaterialTheme.colorScheme.primary)
                                    Column {
                                        Text("P:${summary.present} L:${summary.late} A:${summary.absent}", style = MaterialTheme.typography.bodySmall)
                                        Text("${summary.totalSessions} sessions", style = MaterialTheme.typography.bodySmall, color = MaterialTheme.colorScheme.outline)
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
