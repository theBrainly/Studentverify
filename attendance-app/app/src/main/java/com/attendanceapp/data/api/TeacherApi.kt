package com.attendanceapp.data.api

import com.attendanceapp.data.model.*
import retrofit2.Response
import retrofit2.http.*

interface TeacherApi {

    @GET("teacher/courses")
    suspend fun getMyCourses(): Response<ApiResponse<CoursesData>>

    @GET("teacher/courses/{courseId}/students")
    suspend fun getCourseStudents(
        @Path("courseId") courseId: String
    ): Response<ApiResponse<CourseStudentsData>>

    @GET("teacher/courses/{courseId}/attendance")
    suspend fun getCourseAttendance(
        @Path("courseId") courseId: String,
        @Query("from") from: String? = null,
        @Query("to") to: String? = null,
        @Query("page") page: Int? = null,
        @Query("limit") limit: Int? = null
    ): Response<ApiResponse<AttendanceListData>>

    @PATCH("teacher/courses/{courseId}/attendance/{attendanceId}")
    suspend fun updateAttendance(
        @Path("courseId") courseId: String,
        @Path("attendanceId") attendanceId: String,
        @Body request: UpdateAttendanceRequest
    ): Response<ApiResponse<AttendanceData>>

    // QR Sessions
    @POST("teacher/qr/start")
    suspend fun startQrSession(@Body request: StartQrRequest): Response<ApiResponse<QrSessionData>>

    @GET("teacher/qr/refresh/{sessionId}")
    suspend fun refreshQrToken(
        @Path("sessionId") sessionId: String
    ): Response<ApiResponse<QrRefreshData>>

    @POST("teacher/qr/stop/{sessionId}")
    suspend fun stopQrSession(
        @Path("sessionId") sessionId: String
    ): Response<ApiResponse<Unit>>
}
