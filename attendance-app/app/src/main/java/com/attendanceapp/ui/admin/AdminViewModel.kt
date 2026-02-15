package com.attendanceapp.ui.admin

import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.attendanceapp.data.model.*
import com.attendanceapp.data.repository.AdminRepository
import dagger.hilt.android.lifecycle.HiltViewModel
import kotlinx.coroutines.flow.*
import kotlinx.coroutines.launch
import javax.inject.Inject

data class AdminUiState(
    val isLoading: Boolean = false,
    val users: List<User> = emptyList(),
    val courses: List<Course> = emptyList(),
    val selectedCourse: Course? = null,
    val attendanceRecords: List<Attendance> = emptyList(),
    val courseReport: CourseReportData? = null,
    val message: String? = null,
    val error: String? = null
)

@HiltViewModel
class AdminViewModel @Inject constructor(
    private val adminRepository: AdminRepository
) : ViewModel() {

    private val _uiState = MutableStateFlow(AdminUiState())
    val uiState: StateFlow<AdminUiState> = _uiState.asStateFlow()

    fun loadUsers(role: String? = null, search: String? = null) {
        viewModelScope.launch {
            _uiState.update { it.copy(isLoading = true, error = null) }
            adminRepository.getUsers(role, search)
                .onSuccess { data -> _uiState.update { it.copy(isLoading = false, users = data.users) } }
                .onFailure { e -> _uiState.update { it.copy(isLoading = false, error = e.message) } }
        }
    }

    fun createUser(name: String, email: String, password: String, role: String) {
        viewModelScope.launch {
            _uiState.update { it.copy(isLoading = true) }
            adminRepository.createUser(name, email, password, role)
                .onSuccess {
                    _uiState.update { it.copy(isLoading = false, message = "User created successfully") }
                    loadUsers()
                }
                .onFailure { e -> _uiState.update { it.copy(isLoading = false, error = e.message) } }
        }
    }

    fun loadCourses(search: String? = null) {
        viewModelScope.launch {
            _uiState.update { it.copy(isLoading = true, error = null) }
            adminRepository.getCourses(search)
                .onSuccess { data -> _uiState.update { it.copy(isLoading = false, courses = data.courses) } }
                .onFailure { e -> _uiState.update { it.copy(isLoading = false, error = e.message) } }
        }
    }

    fun createCourse(request: CreateCourseRequest) {
        viewModelScope.launch {
            _uiState.update { it.copy(isLoading = true) }
            adminRepository.createCourse(request)
                .onSuccess {
                    _uiState.update { it.copy(isLoading = false, message = "Course created successfully") }
                    loadCourses()
                }
                .onFailure { e -> _uiState.update { it.copy(isLoading = false, error = e.message) } }
        }
    }

    fun loadCourseById(courseId: String) {
        viewModelScope.launch {
            _uiState.update { it.copy(isLoading = true, error = null) }
            adminRepository.getCourseById(courseId)
                .onSuccess { course ->
                    _uiState.update { it.copy(isLoading = false, selectedCourse = course) }
                }
                .onFailure { e ->
                    _uiState.update { it.copy(isLoading = false, error = e.message) }
                }
        }
    }

    fun loadAttendance(courseId: String? = null, studentId: String? = null) {
        viewModelScope.launch {
            _uiState.update { it.copy(isLoading = true, error = null) }
            adminRepository.getAttendance(courseId, studentId)
                .onSuccess { data -> _uiState.update { it.copy(isLoading = false, attendanceRecords = data.records) } }
                .onFailure { e -> _uiState.update { it.copy(isLoading = false, error = e.message) } }
        }
    }

    fun loadCourseReport(courseId: String) {
        viewModelScope.launch {
            _uiState.update { it.copy(isLoading = true) }
            adminRepository.getCourseReport(courseId)
                .onSuccess { report -> _uiState.update { it.copy(isLoading = false, courseReport = report) } }
                .onFailure { e -> _uiState.update { it.copy(isLoading = false, error = e.message) } }
        }
    }

    fun clearMessage() { _uiState.update { it.copy(message = null) } }
    fun clearError() { _uiState.update { it.copy(error = null) } }
}
