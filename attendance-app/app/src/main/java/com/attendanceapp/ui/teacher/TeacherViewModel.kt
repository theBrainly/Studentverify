package com.attendanceapp.ui.teacher

import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.attendanceapp.data.model.*
import com.attendanceapp.data.repository.TeacherRepository
import dagger.hilt.android.lifecycle.HiltViewModel
import kotlinx.coroutines.flow.*
import kotlinx.coroutines.launch
import javax.inject.Inject

data class TeacherUiState(
    val isLoading: Boolean = false,
    val courses: List<Course> = emptyList(),
    val attendanceRecords: List<Attendance> = emptyList(),
    val courseReport: CourseReportData? = null,
    val qrSession: QrSessionData? = null,
    val qrToken: String? = null,
    val message: String? = null,
    val error: String? = null
)

@HiltViewModel
class TeacherViewModel @Inject constructor(
    private val teacherRepository: TeacherRepository
) : ViewModel() {

    private val _uiState = MutableStateFlow(TeacherUiState())
    val uiState: StateFlow<TeacherUiState> = _uiState.asStateFlow()

    fun loadCourses() {
        viewModelScope.launch {
            _uiState.update { it.copy(isLoading = true, error = null) }
            teacherRepository.getMyCourses()
                .onSuccess { courses -> _uiState.update { it.copy(isLoading = false, courses = courses) } }
                .onFailure { e -> _uiState.update { it.copy(isLoading = false, error = e.message) } }
        }
    }

    fun loadCourseAttendance(courseId: String) {
        viewModelScope.launch {
            _uiState.update { it.copy(isLoading = true, error = null) }
            teacherRepository.getCourseAttendance(courseId)
                .onSuccess { data -> _uiState.update { it.copy(isLoading = false, attendanceRecords = data.records) } }
                .onFailure { e -> _uiState.update { it.copy(isLoading = false, error = e.message) } }
        }
    }

    fun updateAttendanceStatus(courseId: String, attendanceId: String, status: String) {
        viewModelScope.launch {
            _uiState.update { it.copy(isLoading = true) }
            teacherRepository.updateAttendance(courseId, attendanceId, status)
                .onSuccess { _uiState.update { it.copy(isLoading = false, message = "Attendance updated") } }
                .onFailure { e -> _uiState.update { it.copy(isLoading = false, error = e.message) } }
        }
    }

    fun startQrSession(courseId: String) {
        viewModelScope.launch {
            _uiState.update { it.copy(isLoading = true, error = null) }
            teacherRepository.startQrSession(courseId)
                .onSuccess { session ->
                    _uiState.update { it.copy(isLoading = false, qrSession = session, qrToken = session.qrToken) }
                }
                .onFailure { e -> _uiState.update { it.copy(isLoading = false, error = e.message) } }
        }
    }

    fun refreshQrToken(sessionId: String) {
        viewModelScope.launch {
            teacherRepository.refreshQrToken(sessionId)
                .onSuccess { data -> _uiState.update { it.copy(qrToken = data.qrToken) } }
                .onFailure { e -> _uiState.update { it.copy(error = e.message) } }
        }
    }

    fun stopQrSession(sessionId: String) {
        viewModelScope.launch {
            teacherRepository.stopQrSession(sessionId)
                .onSuccess { _uiState.update { it.copy(qrSession = null, qrToken = null, message = "QR session stopped") } }
                .onFailure { e -> _uiState.update { it.copy(error = e.message) } }
        }
    }

    fun loadCourseReport(courseId: String) {
        viewModelScope.launch {
            _uiState.update { it.copy(isLoading = true) }
            teacherRepository.getCourseReport(courseId)
                .onSuccess { report -> _uiState.update { it.copy(isLoading = false, courseReport = report) } }
                .onFailure { e -> _uiState.update { it.copy(isLoading = false, error = e.message) } }
        }
    }

    fun clearMessage() { _uiState.update { it.copy(message = null) } }
    fun clearError() { _uiState.update { it.copy(error = null) } }
}
