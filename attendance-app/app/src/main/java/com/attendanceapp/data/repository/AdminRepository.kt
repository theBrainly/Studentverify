package com.attendanceapp.data.repository

import com.attendanceapp.data.api.AdminApi
import com.attendanceapp.data.api.ReportApi
import com.attendanceapp.data.model.*
import javax.inject.Inject
import javax.inject.Singleton

@Singleton
class AdminRepository @Inject constructor(
    private val adminApi: AdminApi,
    private val reportApi: ReportApi
) {
    // User management
    suspend fun getUsers(
        role: String? = null,
        search: String? = null,
        page: Int? = null
    ): Result<UsersData> = apiCall {
        val response = adminApi.getUsers(role, search, page)
        if (response.isSuccessful && response.body()?.success == true) {
            Result.success(response.body()!!.data!!)
        } else {
            Result.failure(Exception("Failed to load users"))
        }
    }

    suspend fun createUser(name: String, email: String, password: String, role: String): Result<User> = apiCall {
        val response = adminApi.createUser(CreateUserRequest(name, email, password, role))
        if (response.isSuccessful && response.body()?.success == true) {
            Result.success(response.body()!!.data!!.user)
        } else {
            Result.failure(Exception(response.body()?.message ?: "Failed to create user"))
        }
    }

    suspend fun updateUser(id: String, request: UpdateUserRequest): Result<User> = apiCall {
        val response = adminApi.updateUser(id, request)
        if (response.isSuccessful && response.body()?.success == true) {
            Result.success(response.body()!!.data!!.user)
        } else {
            Result.failure(Exception("Failed to update user"))
        }
    }

    // Course management
    suspend fun getCourses(
        search: String? = null,
        page: Int? = null
    ): Result<CoursesData> = apiCall {
        val response = adminApi.getCourses(search = search, page = page)
        if (response.isSuccessful && response.body()?.success == true) {
            Result.success(response.body()!!.data!!)
        } else {
            Result.failure(Exception("Failed to load courses"))
        }
    }

    suspend fun getCourseById(id: String): Result<Course> = apiCall {
        val response = adminApi.getCourseById(id)
        if (response.isSuccessful && response.body()?.success == true) {
            Result.success(response.body()!!.data!!.course)
        } else {
            Result.failure(Exception("Failed to load course"))
        }
    }

    suspend fun createCourse(request: CreateCourseRequest): Result<Course> = apiCall {
        val response = adminApi.createCourse(request)
        if (response.isSuccessful && response.body()?.success == true) {
            Result.success(response.body()!!.data!!.course)
        } else {
            Result.failure(Exception(response.body()?.message ?: "Failed to create course"))
        }
    }

    suspend fun updateCourse(id: String, request: UpdateCourseRequest): Result<Course> = apiCall {
        val response = adminApi.updateCourse(id, request)
        if (response.isSuccessful && response.body()?.success == true) {
            Result.success(response.body()!!.data!!.course)
        } else {
            Result.failure(Exception("Failed to update course"))
        }
    }

    suspend fun addStudentsToCourse(courseId: String, studentIds: List<String>): Result<Course> = apiCall {
        val response = adminApi.addStudentsToCourse(courseId, AddStudentsRequest(studentIds))
        if (response.isSuccessful && response.body()?.success == true) {
            Result.success(response.body()!!.data!!.course)
        } else {
            Result.failure(Exception(response.body()?.message ?: "Failed to add students"))
        }
    }

    suspend fun removeStudentFromCourse(courseId: String, studentId: String): Result<Unit> = apiCall {
        val response = adminApi.removeStudentFromCourse(courseId, studentId)
        if (response.isSuccessful) {
            Result.success(Unit)
        } else {
            Result.failure(Exception("Failed to remove student"))
        }
    }

    // Attendance
    suspend fun getAttendance(
        courseId: String? = null,
        studentId: String? = null,
        from: String? = null,
        to: String? = null,
        status: String? = null,
        page: Int? = null
    ): Result<AttendanceListData> = apiCall {
        val response = adminApi.getAttendance(courseId, studentId, from, to, status, page)
        if (response.isSuccessful && response.body()?.success == true) {
            Result.success(response.body()!!.data!!)
        } else {
            Result.failure(Exception("Failed to load attendance"))
        }
    }

    // Reports
    suspend fun getCourseReport(courseId: String): Result<CourseReportData> = apiCall {
        val response = reportApi.getCourseReport(courseId)
        if (response.isSuccessful && response.body()?.success == true) {
            Result.success(response.body()!!.data!!)
        } else {
            Result.failure(Exception("Failed to load report"))
        }
    }

    suspend fun getStudentReport(studentId: String): Result<StudentReportData> = apiCall {
        val response = reportApi.getStudentReport(studentId)
        if (response.isSuccessful && response.body()?.success == true) {
            Result.success(response.body()!!.data!!)
        } else {
            Result.failure(Exception("Failed to load report"))
        }
    }
}
