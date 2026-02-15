package com.attendanceapp.data.model

import com.squareup.moshi.Json
import com.squareup.moshi.JsonClass

// Course Report
@JsonClass(generateAdapter = true)
data class CourseReportData(
    @Json(name = "course") val course: CourseRef,
    @Json(name = "totalSessions") val totalSessions: Int,
    @Json(name = "totalStudents") val totalStudents: Int,
    @Json(name = "overallAttendanceRate") val overallAttendanceRate: Double,
    @Json(name = "studentSummaries") val studentSummaries: List<StudentSummary>
)

@JsonClass(generateAdapter = true)
data class StudentSummary(
    @Json(name = "student") val student: UserRef,
    @Json(name = "totalSessions") val totalSessions: Int,
    @Json(name = "present") val present: Int,
    @Json(name = "absent") val absent: Int,
    @Json(name = "late") val late: Int,
    @Json(name = "partial") val partial: Int,
    @Json(name = "attendanceRate") val attendanceRate: Double
)

// Student Report
@JsonClass(generateAdapter = true)
data class StudentReportData(
    @Json(name = "student") val student: UserRef,
    @Json(name = "totalCourses") val totalCourses: Int,
    @Json(name = "overallAttendanceRate") val overallAttendanceRate: Double,
    @Json(name = "courseSummaries") val courseSummaries: List<CourseSummary>
)

@JsonClass(generateAdapter = true)
data class CourseSummary(
    @Json(name = "course") val course: CourseRef,
    @Json(name = "totalSessions") val totalSessions: Int,
    @Json(name = "present") val present: Int,
    @Json(name = "late") val late: Int,
    @Json(name = "partial") val partial: Int,
    @Json(name = "absent") val absent: Int,
    @Json(name = "attendanceRate") val attendanceRate: Double
)
