package com.attendanceapp.ui.student

import android.Manifest
import android.content.Context
import android.content.pm.PackageManager
import android.location.LocationManager
import android.net.Uri
import androidx.core.content.ContextCompat
import java.io.File

fun copyUriToTempFile(context: Context, uri: Uri, prefix: String): File? {
    return runCatching {
        val input = context.contentResolver.openInputStream(uri) ?: return null
        val file = File.createTempFile(prefix, ".jpg", context.cacheDir)
        input.use { inStream ->
            file.outputStream().use { outStream ->
                inStream.copyTo(outStream)
            }
        }
        file
    }.getOrNull()
}

fun getBestLastKnownLocation(context: Context): Pair<Double, Double>? {
    val hasFine = ContextCompat.checkSelfPermission(
        context,
        Manifest.permission.ACCESS_FINE_LOCATION
    ) == PackageManager.PERMISSION_GRANTED
    val hasCoarse = ContextCompat.checkSelfPermission(
        context,
        Manifest.permission.ACCESS_COARSE_LOCATION
    ) == PackageManager.PERMISSION_GRANTED

    if (!hasFine && !hasCoarse) return null

    val manager = context.getSystemService(Context.LOCATION_SERVICE) as? LocationManager
        ?: return null

    val providers = buildList {
        if (hasFine) add(LocationManager.GPS_PROVIDER)
        if (hasCoarse) add(LocationManager.NETWORK_PROVIDER)
        add(LocationManager.PASSIVE_PROVIDER)
    }.distinct()

    val best = providers.mapNotNull { provider ->
        runCatching { manager.getLastKnownLocation(provider) }.getOrNull()
    }.maxByOrNull { it.time }

    return best?.let { it.latitude to it.longitude }
}
