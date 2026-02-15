package com.attendanceapp.ui.theme

import android.os.Build
import androidx.compose.foundation.isSystemInDarkTheme
import androidx.compose.material3.*
import androidx.compose.runtime.Composable
import androidx.compose.ui.platform.LocalContext

private val DarkColorScheme = darkColorScheme(
    primary = Teal60,
    onPrimary = Gray10,
    primaryContainer = Teal20,
    onPrimaryContainer = Teal80,
    secondary = Cyan40,
    onSecondary = Gray10,
    secondaryContainer = Cyan20,
    onSecondaryContainer = Cyan80,
    tertiary = Amber40,
    onTertiary = Gray10,
    tertiaryContainer = Amber20,
    onTertiaryContainer = Amber80,
    background = DarkSurface,
    onBackground = Color.White,
    surface = DarkSurfaceVariant,
    onSurface = Color.White,
    surfaceVariant = DarkCard,
    onSurfaceVariant = Gray80,
    error = ErrorRed,
    onError = Color.White,
    outline = Gray40
)

private val LightColorScheme = lightColorScheme(
    primary = Teal30,
    onPrimary = Color.White,
    primaryContainer = Teal80,
    onPrimaryContainer = Teal10,
    secondary = Cyan40,
    onSecondary = Color.White,
    secondaryContainer = Cyan80,
    onSecondaryContainer = Cyan20,
    tertiary = Amber40,
    onTertiary = Color.White,
    tertiaryContainer = Amber80,
    onTertiaryContainer = Amber20,
    background = Gray95,
    onBackground = Gray10,
    surface = Color.White,
    onSurface = Gray10,
    surfaceVariant = Gray90,
    onSurfaceVariant = Gray40,
    error = ErrorRed,
    onError = Color.White,
    outline = Gray80
)

private val Color = androidx.compose.ui.graphics.Color

@Composable
fun AttendanceTheme(
    darkTheme: Boolean = isSystemInDarkTheme(),
    dynamicColor: Boolean = true,
    content: @Composable () -> Unit
) {
    val colorScheme = when {
        dynamicColor && Build.VERSION.SDK_INT >= Build.VERSION_CODES.S -> {
            val context = LocalContext.current
            if (darkTheme) dynamicDarkColorScheme(context) else dynamicLightColorScheme(context)
        }
        darkTheme -> DarkColorScheme
        else -> LightColorScheme
    }

    MaterialTheme(
        colorScheme = colorScheme,
        typography = AppTypography,
        content = content
    )
}
