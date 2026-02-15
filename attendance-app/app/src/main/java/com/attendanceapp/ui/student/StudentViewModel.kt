package com.attendanceapp.ui.student

import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.attendanceapp.core.data.TokenManager
import com.attendanceapp.data.model.*
import com.attendanceapp.data.repository.StudentRepository
import dagger.hilt.android.lifecycle.HiltViewModel
import kotlinx.coroutines.flow.*
import kotlinx.coroutines.launch
import javax.inject.Inject

data class StudentUiState(
    val isLoading: Boolean = false,
    val courses: List<Course> = emptyList(),
    val attendanceRecords: List<Attendance> = emptyList(),
    val report: StudentReportData? = null,
    val message: String? = null,
    val error: String? = null
)

@HiltViewModel
class StudentViewModel @Inject constructor(
    private val studentRepository: StudentRepository,
    private val tokenManager: TokenManager
) : ViewModel() {

    private val _uiState = MutableStateFlow(StudentUiState())
    val uiState: StateFlow<StudentUiState> = _uiState.asStateFlow()

    fun loadCourses() {
        viewModelScope.launch {
            _uiState.update { it.copy(isLoading = true, error = null) }
            studentRepository.getMyCourses()
                .onSuccess { courses ->
                    _uiState.update { it.copy(isLoading = false, courses = courses) }
                }
                .onFailure { e ->
                    _uiState.update { it.copy(isLoading = false, error = e.message) }
                }
        }
    }

    fun loadAttendance(courseId: String? = null) {
        viewModelScope.launch {
            _uiState.update { it.copy(isLoading = true, error = null) }
            studentRepository.getMyAttendance(courseId = courseId)
                .onSuccess { data ->
                    _uiState.update { it.copy(isLoading = false, attendanceRecords = data.records) }
                }
                .onFailure { e ->
                    _uiState.update { it.copy(isLoading = false, error = e.message) }
                }
        }
    }

    fun checkIn(courseId: String, imageFile: java.io.File? = null) {
        viewModelScope.launch {
            _uiState.update { it.copy(isLoading = true, error = null, message = null) }
            studentRepository.checkIn(courseId, imageFile)
                .onSuccess {
                    _uiState.update { it.copy(isLoading = false, message = "Check-in successful!") }
                }
                .onFailure { e ->
                    _uiState.update { it.copy(isLoading = false, error = e.message) }
                }
        }
    }

    fun checkOut(courseId: String, imageFile: java.io.File? = null) {
        viewModelScope.launch {
            _uiState.update { it.copy(isLoading = true, error = null, message = null) }
            studentRepository.checkOut(courseId, imageFile)
                .onSuccess {
                    _uiState.update { it.copy(isLoading = false, message = "Check-out successful!") }
                }
                .onFailure { e ->
                    _uiState.update { it.copy(isLoading = false, error = e.message) }
                }
        }
    }

    fun qrCheckIn(qrToken: String, lat: Double, lng: Double, imageFile: java.io.File?) {
        viewModelScope.launch {
            _uiState.update { it.copy(isLoading = true, error = null, message = null) }
            studentRepository.qrCheckIn(qrToken, lat, lng, imageFile)
                .onSuccess {
                    _uiState.update { it.copy(isLoading = false, message = "QR check-in successful!") }
                }
                .onFailure { e ->
                    _uiState.update { it.copy(isLoading = false, error = e.message) }
                }
        }
    }

    fun loadReport() {
        viewModelScope.launch {
            _uiState.update { it.copy(isLoading = true, error = null) }
            val userId = tokenManager.userId.first() ?: return@launch
            studentRepository.getMyReport(userId)
                .onSuccess { report ->
                    _uiState.update { it.copy(isLoading = false, report = report) }
                }
                .onFailure { e ->
                    _uiState.update { it.copy(isLoading = false, error = e.message) }
                }
        }
    }

    fun clearMessage() { _uiState.update { it.copy(message = null) } }
    fun clearError() { _uiState.update { it.copy(error = null) } }
}
