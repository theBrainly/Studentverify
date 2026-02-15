package com.attendanceapp.data.model

import com.squareup.moshi.Json
import com.squareup.moshi.JsonClass

@JsonClass(generateAdapter = true)
data class User(
    @Json(name = "_id") val id: String,
    @Json(name = "name") val name: String,
    @Json(name = "email") val email: String,
    @Json(name = "role") val role: String,
    @Json(name = "profileImageUrl") val profileImageUrl: String? = null,
    @Json(name = "phone") val phone: String? = null,
    @Json(name = "isActive") val isActive: Boolean = true,
    @Json(name = "courses") val courses: List<CourseRef>? = null,
    @Json(name = "createdAt") val createdAt: String? = null,
    @Json(name = "updatedAt") val updatedAt: String? = null
)

@JsonClass(generateAdapter = true)
data class CourseRef(
    @Json(name = "_id") val id: String,
    @Json(name = "name") val name: String? = null,
    @Json(name = "code") val code: String? = null
)

// Auth response wrappers
@JsonClass(generateAdapter = true)
data class AuthData(
    @Json(name = "user") val user: User,
    @Json(name = "token") val token: String
)

@JsonClass(generateAdapter = true)
data class UserData(
    @Json(name = "user") val user: User
)

@JsonClass(generateAdapter = true)
data class UsersData(
    @Json(name = "users") val users: List<User>,
    @Json(name = "pagination") val pagination: Pagination? = null
)

// Request bodies
@JsonClass(generateAdapter = true)
data class LoginRequest(
    @Json(name = "email") val email: String,
    @Json(name = "password") val password: String
)

@JsonClass(generateAdapter = true)
data class RegisterRequest(
    @Json(name = "name") val name: String,
    @Json(name = "email") val email: String,
    @Json(name = "password") val password: String
)

@JsonClass(generateAdapter = true)
data class CreateUserRequest(
    @Json(name = "name") val name: String,
    @Json(name = "email") val email: String,
    @Json(name = "password") val password: String,
    @Json(name = "role") val role: String
)

@JsonClass(generateAdapter = true)
data class UpdateUserRequest(
    @Json(name = "name") val name: String? = null,
    @Json(name = "isActive") val isActive: Boolean? = null,
    @Json(name = "phone") val phone: String? = null
)
