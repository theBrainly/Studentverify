package com.attendanceapp.data.repository

import com.attendanceapp.data.api.StudentApi
import com.attendanceapp.data.api.ReportApi
import com.attendanceapp.data.model.*
import okhttp3.MediaType.Companion.toMediaTypeOrNull
import okhttp3.MultipartBody
import okhttp3.RequestBody.Companion.asRequestBody
import okhttp3.RequestBody.Companion.toRequestBody
import java.io.File
import javax.inject.Inject
import javax.inject.Singleton

@Singleton
class StudentRepository @Inject constructor(
    private val studentApi: StudentApi,
    private val reportApi: ReportApi
) {
    suspend fun getMyCourses(): Result<List<Course>> = apiCall {
        val response = studentApi.getMyCourses()
        if (response.isSuccessful && response.body()?.success == true) {
            Result.success(response.body()!!.data!!.courses)
        } else {
            Result.failure(Exception("Failed to load courses"))
        }
    }

    suspend fun checkIn(courseId: String, imageFile: File?): Result<Attendance> = apiCall {
        val courseIdPart = courseId.toRequestBody("text/plain".toMediaTypeOrNull())
        val imagePart = imageFile?.let {
            val body = it.asRequestBody("image/*".toMediaTypeOrNull())
            MultipartBody.Part.createFormData("image", it.name, body)
        }
        val response = studentApi.checkIn(courseIdPart, imagePart)
        if (response.isSuccessful && response.body()?.success == true) {
            Result.success(response.body()!!.data!!.attendance)
        } else {
            Result.failure(Exception(response.body()?.message ?: "Check-in failed"))
        }
    }

    suspend fun checkOut(courseId: String, imageFile: File?): Result<Attendance> = apiCall {
        val courseIdPart = courseId.toRequestBody("text/plain".toMediaTypeOrNull())
        val imagePart = imageFile?.let {
            val body = it.asRequestBody("image/*".toMediaTypeOrNull())
            MultipartBody.Part.createFormData("image", it.name, body)
        }
        val response = studentApi.checkOut(courseIdPart, imagePart)
        if (response.isSuccessful && response.body()?.success == true) {
            Result.success(response.body()!!.data!!.attendance)
        } else {
            Result.failure(Exception(response.body()?.message ?: "Check-out failed"))
        }
    }

    suspend fun qrCheckIn(qrToken: String, lat: Double, lng: Double, imageFile: File?): Result<Attendance> = apiCall {
        val tokenPart = qrToken.toRequestBody("text/plain".toMediaTypeOrNull())
        val latPart = lat.toString().toRequestBody("text/plain".toMediaTypeOrNull())
        val lngPart = lng.toString().toRequestBody("text/plain".toMediaTypeOrNull())
        val imagePart = imageFile?.let {
            val body = it.asRequestBody("image/*".toMediaTypeOrNull())
            MultipartBody.Part.createFormData("image", it.name, body)
        }
        val response = studentApi.qrCheckIn(tokenPart, latPart, lngPart, imagePart)
        if (response.isSuccessful && response.body()?.success == true) {
            Result.success(response.body()!!.data!!.attendance)
        } else {
            Result.failure(Exception(response.body()?.message ?: "QR check-in failed"))
        }
    }

    suspend fun qrCheckOut(qrToken: String, lat: Double, lng: Double, imageFile: File?): Result<Attendance> = apiCall {
        val tokenPart = qrToken.toRequestBody("text/plain".toMediaTypeOrNull())
        val latPart = lat.toString().toRequestBody("text/plain".toMediaTypeOrNull())
        val lngPart = lng.toString().toRequestBody("text/plain".toMediaTypeOrNull())
        val imagePart = imageFile?.let {
            val body = it.asRequestBody("image/*".toMediaTypeOrNull())
            MultipartBody.Part.createFormData("image", it.name, body)
        }
        val response = studentApi.qrCheckOut(tokenPart, latPart, lngPart, imagePart)
        if (response.isSuccessful && response.body()?.success == true) {
            Result.success(response.body()!!.data!!.attendance)
        } else {
            Result.failure(Exception(response.body()?.message ?: "QR check-out failed"))
        }
    }

    suspend fun getMyAttendance(
        courseId: String? = null,
        from: String? = null,
        to: String? = null,
        page: Int? = null
    ): Result<AttendanceListData> = apiCall {
        val response = studentApi.getMyAttendance(courseId, from, to, page)
        if (response.isSuccessful && response.body()?.success == true) {
            Result.success(response.body()!!.data!!)
        } else {
            Result.failure(Exception("Failed to load attendance"))
        }
    }

    suspend fun getMyReport(studentId: String): Result<StudentReportData> = apiCall {
        val response = reportApi.getStudentReport(studentId)
        if (response.isSuccessful && response.body()?.success == true) {
            Result.success(response.body()!!.data!!)
        } else {
            Result.failure(Exception("Failed to load report"))
        }
    }
}
