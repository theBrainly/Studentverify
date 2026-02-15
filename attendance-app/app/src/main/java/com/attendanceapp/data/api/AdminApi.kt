package com.attendanceapp.data.api

import com.attendanceapp.data.model.*
import retrofit2.Response
import retrofit2.http.*

interface AdminApi {

    // User management
    @POST("admin/users")
    suspend fun createUser(@Body request: CreateUserRequest): Response<ApiResponse<UserData>>

    @GET("admin/users")
    suspend fun getUsers(
        @Query("role") role: String? = null,
        @Query("search") search: String? = null,
        @Query("page") page: Int? = null,
        @Query("limit") limit: Int? = null
    ): Response<ApiResponse<UsersData>>

    @PATCH("admin/users/{id}")
    suspend fun updateUser(
        @Path("id") id: String,
        @Body request: UpdateUserRequest
    ): Response<ApiResponse<UserData>>

    // Course management
    @POST("admin/courses")
    suspend fun createCourse(@Body request: CreateCourseRequest): Response<ApiResponse<CourseData>>

    @GET("admin/courses")
    suspend fun getCourses(
        @Query("teacherId") teacherId: String? = null,
        @Query("isActive") isActive: String? = null,
        @Query("search") search: String? = null,
        @Query("page") page: Int? = null,
        @Query("limit") limit: Int? = null
    ): Response<ApiResponse<CoursesData>>

    @GET("admin/courses/{id}")
    suspend fun getCourseById(@Path("id") id: String): Response<ApiResponse<CourseData>>

    @PATCH("admin/courses/{id}")
    suspend fun updateCourse(
        @Path("id") id: String,
        @Body request: UpdateCourseRequest
    ): Response<ApiResponse<CourseData>>

    // Student enrollment
    @POST("admin/courses/{id}/students")
    suspend fun addStudentsToCourse(
        @Path("id") courseId: String,
        @Body request: AddStudentsRequest
    ): Response<ApiResponse<CourseData>>

    @DELETE("admin/courses/{id}/students/{studentId}")
    suspend fun removeStudentFromCourse(
        @Path("id") courseId: String,
        @Path("studentId") studentId: String
    ): Response<ApiResponse<Unit>>

    // Attendance
    @GET("admin/attendance")
    suspend fun getAttendance(
        @Query("courseId") courseId: String? = null,
        @Query("studentId") studentId: String? = null,
        @Query("from") from: String? = null,
        @Query("to") to: String? = null,
        @Query("status") status: String? = null,
        @Query("page") page: Int? = null,
        @Query("limit") limit: Int? = null
    ): Response<ApiResponse<AttendanceListData>>
}
