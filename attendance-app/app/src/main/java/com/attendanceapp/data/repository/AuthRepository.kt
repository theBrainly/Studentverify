package com.attendanceapp.data.repository

import com.attendanceapp.core.data.TokenManager
import com.attendanceapp.data.api.AuthApi
import com.attendanceapp.data.model.*
import okhttp3.MediaType.Companion.toMediaTypeOrNull
import okhttp3.MultipartBody
import okhttp3.RequestBody.Companion.asRequestBody
import okhttp3.RequestBody.Companion.toRequestBody
import java.io.File
import javax.inject.Inject
import javax.inject.Singleton

@Singleton
class AuthRepository @Inject constructor(
    private val authApi: AuthApi,
    private val tokenManager: TokenManager
) {
    suspend fun login(email: String, password: String): Result<AuthData> = apiCall {
        val response = authApi.login(LoginRequest(email, password))
        if (response.isSuccessful && response.body()?.success == true) {
            val data = response.body()!!.data!!
            tokenManager.saveSession(data.token, data.user.role, data.user.id, data.user.name)
            Result.success(data)
        } else {
            Result.failure(Exception(response.body()?.message ?: "Login failed"))
        }
    }

    suspend fun register(name: String, email: String, password: String): Result<AuthData> = apiCall {
        val response = authApi.register(RegisterRequest(name, email, password))
        if (response.isSuccessful && response.body()?.success == true) {
            val data = response.body()!!.data!!
            tokenManager.saveSession(data.token, data.user.role, data.user.id, data.user.name)
            Result.success(data)
        } else {
            Result.failure(Exception(response.body()?.message ?: "Registration failed"))
        }
    }

    suspend fun getProfile(): Result<User> = apiCall {
        val response = authApi.getProfile()
        if (response.isSuccessful && response.body()?.success == true) {
            Result.success(response.body()!!.data!!.user)
        } else {
            Result.failure(Exception("Failed to load profile"))
        }
    }

    suspend fun updateProfile(name: String?, phone: String?, imageFile: File?): Result<User> = apiCall {
        val namePart = name?.toRequestBody("text/plain".toMediaTypeOrNull())
        val phonePart = phone?.toRequestBody("text/plain".toMediaTypeOrNull())
        val imagePart = imageFile?.let {
            val body = it.asRequestBody("image/*".toMediaTypeOrNull())
            MultipartBody.Part.createFormData("profileImage", it.name, body)
        }
        val response = authApi.updateProfile(namePart, phonePart, imagePart)
        if (response.isSuccessful && response.body()?.success == true) {
            Result.success(response.body()!!.data!!.user)
        } else {
            Result.failure(Exception("Failed to update profile"))
        }
    }

    suspend fun logout() {
        tokenManager.clearSession()
    }
}

suspend fun <T> apiCall(block: suspend () -> Result<T>): Result<T> {
    return try {
        block()
    } catch (e: Exception) {
        Result.failure(e)
    }
}
