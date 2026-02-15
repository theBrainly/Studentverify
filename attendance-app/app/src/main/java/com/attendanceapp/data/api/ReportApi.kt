package com.attendanceapp.data.api

import com.attendanceapp.data.model.*
import retrofit2.Response
import retrofit2.http.*

interface ReportApi {

    @GET("reports/course/{courseId}")
    suspend fun getCourseReport(
        @Path("courseId") courseId: String
    ): Response<ApiResponse<CourseReportData>>

    @GET("reports/student/{studentId}")
    suspend fun getStudentReport(
        @Path("studentId") studentId: String
    ): Response<ApiResponse<StudentReportData>>
}
