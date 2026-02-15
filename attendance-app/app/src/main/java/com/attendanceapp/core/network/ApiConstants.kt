package com.attendanceapp.core.network

object ApiConstants {
    // For Android Emulator connecting to localhost
    // Change to your machine's IP for physical device testing
    const val BASE_URL = "http://10.0.2.2:5000/"

    const val CONNECT_TIMEOUT = 30L
    const val READ_TIMEOUT = 30L
    const val WRITE_TIMEOUT = 60L
}
