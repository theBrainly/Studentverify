package com.attendanceapp.data.api

import com.attendanceapp.data.model.*
import okhttp3.MultipartBody
import okhttp3.RequestBody
import retrofit2.Response
import retrofit2.http.*

interface StudentApi {

    @GET("student/courses")
    suspend fun getMyCourses(): Response<ApiResponse<CoursesData>>

    @Multipart
    @POST("student/attendance/check-in")
    suspend fun checkIn(
        @Part("courseId") courseId: RequestBody,
        @Part image: MultipartBody.Part?
    ): Response<ApiResponse<AttendanceData>>

    @Multipart
    @POST("student/attendance/check-out")
    suspend fun checkOut(
        @Part("courseId") courseId: RequestBody,
        @Part image: MultipartBody.Part?
    ): Response<ApiResponse<AttendanceData>>

    @Multipart
    @POST("student/attendance/qr-check-in")
    suspend fun qrCheckIn(
        @Part("qrToken") qrToken: RequestBody,
        @Part("latitude") latitude: RequestBody,
        @Part("longitude") longitude: RequestBody,
        @Part image: MultipartBody.Part?
    ): Response<ApiResponse<AttendanceData>>

    @Multipart
    @POST("student/attendance/qr-check-out")
    suspend fun qrCheckOut(
        @Part("qrToken") qrToken: RequestBody,
        @Part("latitude") latitude: RequestBody,
        @Part("longitude") longitude: RequestBody,
        @Part image: MultipartBody.Part?
    ): Response<ApiResponse<AttendanceData>>

    @GET("student/attendance")
    suspend fun getMyAttendance(
        @Query("courseId") courseId: String? = null,
        @Query("from") from: String? = null,
        @Query("to") to: String? = null,
        @Query("page") page: Int? = null,
        @Query("limit") limit: Int? = null
    ): Response<ApiResponse<AttendanceListData>>
}
