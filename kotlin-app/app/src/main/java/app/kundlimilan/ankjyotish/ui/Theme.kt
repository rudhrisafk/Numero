package app.kundlimilan.ankjyotish.ui

import androidx.compose.foundation.isSystemInDarkTheme
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Typography
import androidx.compose.material3.darkColorScheme
import androidx.compose.material3.lightColorScheme
import androidx.compose.runtime.Composable
import androidx.compose.runtime.CompositionLocalProvider
import androidx.compose.runtime.Immutable
import androidx.compose.runtime.staticCompositionLocalOf
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.text.font.FontFamily
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.sp

enum class Mode(val label: String, val title: String) {
    Match("Match", "Kundli Milan"), Janam("Janam", "Janam Kundli"), Numero("Numerology", "Ank Jyotish"),
}

/** Colours beyond the Material scheme, taken from the web app tokens. */
@Immutable
class Palette(
    val void: Color, val surface: Color, val raised: Color, val gold: Color, val saffron: Color,
    val ink: Color, val muted: Color, val hair: Color, val good: Color, val bad: Color, val dark: Boolean,
)

val LocalPalette = staticCompositionLocalOf {
    Palette(Color.White, Color.White, Color.White, Color.Red, Color.Red, Color.Black, Color.Gray, Color.LightGray, Color.Green, Color.Red, false)
}

fun paletteFor(mode: Mode, dark: Boolean): Palette = when {
    !dark && mode == Mode.Match -> Palette(Color(0xFFFBF5EA), Color(0xFFFFFCF6), Color(0xFFF6EBDC), Color(0xFFA8264A), Color(0xFF995100), Color(0xFF2B1620), Color(0xFF6F5761), Color(0x1F7A283E), Color(0xFF0E7A55), Color(0xFFB3261E), false)
    dark && mode == Mode.Match -> Palette(Color(0xFF0F1015), Color(0xFF171923), Color(0xFF222534), Color(0xFFFF8FAE), Color(0xFFFFC46B), Color(0xFFF4F5F9), Color(0xFFA7ACBE), Color(0x1CFFFFFF), Color(0xFF5FDDAE), Color(0xFFFF8E8E), true)
    !dark && mode == Mode.Janam -> Palette(Color(0xFFF1F8F4), Color(0xFFFBFFFC), Color(0xFFE2F0E9), Color(0xFF0B6B5C), Color(0xFFB8780A), Color(0xFF10241F), Color(0xFF506B63), Color(0x1F0B6B5C), Color(0xFF0E7A55), Color(0xFFB3261E), false)
    dark && mode == Mode.Janam -> Palette(Color(0xFF0B1110), Color(0xFF131C1A), Color(0xFF1D2A27), Color(0xFF3FD0A6), Color(0xFFE9B86A), Color(0xFFEEF6F3), Color(0xFF9DB3AC), Color(0x1CFFFFFF), Color(0xFF5FDDAE), Color(0xFFFF8E8E), true)
    !dark -> Palette(Color(0xFFF4F1FF), Color(0xFFFDFCFF), Color(0xFFE9E4FA), Color(0xFF5130B8), Color(0xFF8A5A00), Color(0xFF1E1740), Color(0xFF5E5780), Color(0x1F5130B8), Color(0xFF0E7A55), Color(0xFFB3261E), false)
    else -> Palette(Color(0xFF0C0B1A), Color(0xFF151330), Color(0xFF211E45), Color(0xFFA396FF), Color(0xFFF0C47A), Color(0xFFF2F0FF), Color(0xFFAAA6D0), Color(0x1CFFFFFF), Color(0xFF5FDDAE), Color(0xFFFF8E8E), true)
}

private fun scheme(p: Palette) = if (p.dark) darkColorScheme(
    primary = p.gold, onPrimary = p.void, secondary = p.saffron, onSecondary = p.void, background = p.void, onBackground = p.ink,
    surface = p.surface, onSurface = p.ink, surfaceVariant = p.raised, onSurfaceVariant = p.muted, outline = p.hair, error = p.bad,
) else lightColorScheme(
    primary = p.gold, onPrimary = p.void, secondary = p.saffron, onSecondary = p.void, background = p.void, onBackground = p.ink,
    surface = p.surface, onSurface = p.ink, surfaceVariant = p.raised, onSurfaceVariant = p.muted, outline = p.hair, error = p.bad,
)

private val type = Typography(
    headlineMedium = TextStyle(fontFamily = FontFamily.Serif, fontWeight = FontWeight.Bold, fontSize = 28.sp, lineHeight = 34.sp),
    titleLarge = TextStyle(fontFamily = FontFamily.Serif, fontWeight = FontWeight.Bold, fontSize = 22.sp, lineHeight = 28.sp),
    titleMedium = TextStyle(fontWeight = FontWeight.Bold, fontSize = 17.sp, lineHeight = 24.sp),
    bodyLarge = TextStyle(fontWeight = FontWeight.Medium, fontSize = 16.sp, lineHeight = 24.sp),
    bodyMedium = TextStyle(fontWeight = FontWeight.Medium, fontSize = 14.sp, lineHeight = 21.sp),
    labelLarge = TextStyle(fontWeight = FontWeight.Bold, fontSize = 14.sp),
    labelMedium = TextStyle(fontWeight = FontWeight.Bold, fontSize = 12.sp),
)

@Composable
fun AppTheme(mode: Mode, dark: Boolean, content: @Composable () -> Unit) {
    val p = paletteFor(mode, dark)
    CompositionLocalProvider(LocalPalette provides p) {
        MaterialTheme(colorScheme = scheme(p), typography = type, content = content)
    }
}

val palette: Palette @Composable get() = LocalPalette.current
