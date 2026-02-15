package com.attendanceapp.data.model

import com.squareup.moshi.Json
import com.squareup.moshi.JsonClass

@JsonClass(generateAdapter = true)
data class Attendance(
    @Json(name = "_id") val id: String,
    @Json(name = "course") val course: CourseRef? = null,
    @Json(name = "student") val student: UserRef? = null,
    @Json(name = "date") val date: String,
    @Json(name = "checkInTime") val checkInTime: String? = null,
    @Json(name = "checkOutTime") val checkOutTime: String? = null,
    @Json(name = "checkInImageUrl") val checkInImageUrl: String? = null,
    @Json(name = "checkOutImageUrl") val checkOutImageUrl: String? = null,
    @Json(name = "status") val status: String,
    @Json(name = "verificationMethod") val verificationMethod: String? = null,
    @Json(name = "checkInLocation") val checkInLocation: GeoLocation? = null,
    @Json(name = "checkOutLocation") val checkOutLocation: GeoLocation? = null,
    @Json(name = "markedBy") val markedBy: UserRef? = null

)

// Response wrappers
@JsonClass(generateAdapter = true)
data class AttendanceData(
    @Json(name = "attendance") val attendance: Attendance
)

@JsonClass(generateAdapter = true)
data class AttendanceListData(
    @Json(name = "records") val records: List<Attendance>,
    @Json(name = "pagination") val pagination: Pagination? = null
)

// QR Session models
@JsonClass(generateAdapter = true)
data class QrSessionData(
    @Json(name = "sessionId") val sessionId: String,
    @Json(name = "qrToken") val qrToken: String,
    @Json(name = "expiresIn") val expiresIn: Int,
    @Json(name = "sessionExpiresAt") val sessionExpiresAt: String,
    @Json(name = "course") val course: CourseRef? = null
)

@JsonClass(generateAdapter = true)
data class QrRefreshData(
    @Json(name = "qrToken") val qrToken: String,
    @Json(name = "expiresIn") val expiresIn: Int,
    @Json(name = "sessionExpiresAt") val sessionExpiresAt: String
)

@JsonClass(generateAdapter = true)
data class StartQrRequest(
    @Json(name = "courseId") val courseId: String
)

@JsonClass(generateAdapter = true)
data class QrCheckInRequest(
    @Json(name = "qrToken") val qrToken: String,
    @Json(name = "latitude") val latitude: Double,
    @Json(name = "longitude") val longitude: Double
)

@JsonClass(generateAdapter = true)
data class UpdateAttendanceRequest(
    @Json(name = "status") val status: String
)
