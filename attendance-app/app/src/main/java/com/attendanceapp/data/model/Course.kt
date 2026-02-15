package com.attendanceapp.data.model

import com.squareup.moshi.Json
import com.squareup.moshi.JsonClass

@JsonClass(generateAdapter = true)
data class Course(
    @Json(name = "_id") val id: String,
    @Json(name = "name") val name: String,
    @Json(name = "code") val code: String,
    @Json(name = "teacher") val teacher: UserRef? = null,
    @Json(name = "students") val students: List<UserRef>? = null,
    @Json(name = "schedule") val schedule: Schedule? = null,
    @Json(name = "location") val location: GeoLocation? = null,
    @Json(name = "description") val description: String? = null,
    @Json(name = "isActive") val isActive: Boolean = true,
    @Json(name = "studentCount") val studentCount: Int? = null,
    @Json(name = "createdAt") val createdAt: String? = null
)

@JsonClass(generateAdapter = true)
data class UserRef(
    @Json(name = "_id") val id: String,
    @Json(name = "name") val name: String? = null,
    @Json(name = "email") val email: String? = null,
    @Json(name = "profileImageUrl") val profileImageUrl: String? = null
)

@JsonClass(generateAdapter = true)
data class Schedule(
    @Json(name = "days") val days: List<String>? = null,
    @Json(name = "startTime") val startTime: String? = null,
    @Json(name = "endTime") val endTime: String? = null
)

@JsonClass(generateAdapter = true)
data class GeoLocation(
    @Json(name = "latitude") val latitude: Double? = null,
    @Json(name = "longitude") val longitude: Double? = null,
    @Json(name = "radius") val radius: Int? = 100
)

// Response wrappers
@JsonClass(generateAdapter = true)
data class CoursesData(
    @Json(name = "courses") val courses: List<Course>,
    @Json(name = "pagination") val pagination: Pagination? = null
)

@JsonClass(generateAdapter = true)
data class CourseStudentsData(
    @Json(name = "course") val course: Course,
    @Json(name = "students") val students: List<UserRef>,
    @Json(name = "totalStudents") val totalStudents: Int
)

@JsonClass(generateAdapter = true)
data class CourseData(
    @Json(name = "course") val course: Course
)

// Request bodies
@JsonClass(generateAdapter = true)
data class CreateCourseRequest(
    @Json(name = "name") val name: String,
    @Json(name = "code") val code: String,
    @Json(name = "teacherId") val teacherId: String,
    @Json(name = "schedule") val schedule: Schedule? = null,
    @Json(name = "description") val description: String? = null
)

@JsonClass(generateAdapter = true)
data class UpdateCourseRequest(
    @Json(name = "name") val name: String? = null,
    @Json(name = "teacherId") val teacherId: String? = null,
    @Json(name = "schedule") val schedule: Schedule? = null,
    @Json(name = "isActive") val isActive: Boolean? = null,
    @Json(name = "description") val description: String? = null,
    @Json(name = "location") val location: GeoLocation? = null
)

@JsonClass(generateAdapter = true)
data class AddStudentsRequest(
    @Json(name = "studentIds") val studentIds: List<String>
)
