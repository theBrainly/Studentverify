package com.attendanceapp.data.repository

import com.attendanceapp.data.api.TeacherApi
import com.attendanceapp.data.api.ReportApi
import com.attendanceapp.data.model.*
import javax.inject.Inject
import javax.inject.Singleton

@Singleton
class TeacherRepository @Inject constructor(
    private val teacherApi: TeacherApi,
    private val reportApi: ReportApi
) {
    suspend fun getMyCourses(): Result<List<Course>> = apiCall {
        val response = teacherApi.getMyCourses()
        if (response.isSuccessful && response.body()?.success == true) {
            Result.success(response.body()!!.data!!.courses)
        } else {
            Result.failure(Exception("Failed to load courses"))
        }
    }

    suspend fun getCourseStudents(courseId: String): Result<CourseStudentsData> = apiCall {
        val response = teacherApi.getCourseStudents(courseId)
        if (response.isSuccessful && response.body()?.success == true) {
            Result.success(response.body()!!.data!!)
        } else {
            Result.failure(Exception("Failed to load students"))
        }
    }

    suspend fun getCourseAttendance(
        courseId: String,
        from: String? = null,
        to: String? = null,
        page: Int? = null
    ): Result<AttendanceListData> = apiCall {
        val response = teacherApi.getCourseAttendance(courseId, from, to, page)
        if (response.isSuccessful && response.body()?.success == true) {
            Result.success(response.body()!!.data!!)
        } else {
            Result.failure(Exception("Failed to load attendance"))
        }
    }

    suspend fun updateAttendance(
        courseId: String,
        attendanceId: String,
        status: String
    ): Result<Attendance> = apiCall {
        val response = teacherApi.updateAttendance(courseId, attendanceId, UpdateAttendanceRequest(status))
        if (response.isSuccessful && response.body()?.success == true) {
            Result.success(response.body()!!.data!!.attendance)
        } else {
            Result.failure(Exception("Failed to update attendance"))
        }
    }

    suspend fun startQrSession(courseId: String): Result<QrSessionData> = apiCall {
        val response = teacherApi.startQrSession(StartQrRequest(courseId))
        if (response.isSuccessful && response.body()?.success == true) {
            Result.success(response.body()!!.data!!)
        } else {
            Result.failure(Exception("Failed to start QR session"))
        }
    }

    suspend fun refreshQrToken(sessionId: String): Result<QrRefreshData> = apiCall {
        val response = teacherApi.refreshQrToken(sessionId)
        if (response.isSuccessful && response.body()?.success == true) {
            Result.success(response.body()!!.data!!)
        } else {
            Result.failure(Exception("Failed to refresh QR token"))
        }
    }

    suspend fun stopQrSession(sessionId: String): Result<Unit> = apiCall {
        val response = teacherApi.stopQrSession(sessionId)
        if (response.isSuccessful) {
            Result.success(Unit)
        } else {
            Result.failure(Exception("Failed to stop QR session"))
        }
    }

    suspend fun getCourseReport(courseId: String): Result<CourseReportData> = apiCall {
        val response = reportApi.getCourseReport(courseId)
        if (response.isSuccessful && response.body()?.success == true) {
            Result.success(response.body()!!.data!!)
        } else {
            Result.failure(Exception("Failed to load report"))
        }
    }
}
