package app.kundlimilan.ankjyotish.engine

/** Planet ids: Su Mo Ma Me Ju Ve Sa Ra Ke. Point ids add "Asc". */
data class Position(
    val id: String,
    val lon: Double,        // sidereal longitude 0..360
    val sign: Int,          // 0 = Aries
    val degree: Double,     // degrees inside the sign
    val nakshatra: Int,     // 0 = Ashwini
    val pada: Int,          // 1..4
    val house: Int,         // whole-sign house from Lagna, 1..12
    val retro: Boolean,
    val overridden: Boolean,
)

data class PointOverride(val sign: Int? = null, val degree: Double? = null)

data class Overrides(
    val points: Map<String, PointOverride> = emptyMap(),
    val moonNakshatra: Int? = null,
    val moonPada: Int? = null,
)

data class BirthInput(
    val name: String = "",
    val tag: String = "",
    val day: Int = 1,
    val month: Int = 1,
    val year: Int = 1996,
    val hour: Int = 12,          // 1..12
    val minute: Int = 0,
    val meridiem: String = "PM", // "AM" or "PM"
    val unknownTime: Boolean = false,
    val place: String = "Delhi, India",
    val zone: String = "Asia/Kolkata", // IANA zone, "" for custom
    val lat: String = "28.6139",
    val lon: String = "77.2090",
    val tz: String = "5.5",      // manual UTC offset in hours; used when tzManual is true
    val tzManual: Boolean = false,
    val overrides: Overrides = Overrides(),
)

fun emptyPerson(tag: String) = BirthInput(tag = tag)

// Fictional demo couple.
val SAMPLE_A = BirthInput(
    tag = "Bride / Partner 1", name = "Ananya Sharma", day = 14, month = 3, year = 1996, hour = 6, minute = 45, meridiem = "AM",
    place = "Jaipur, India", lat = "26.9124", lon = "75.7873",
)
val SAMPLE_B = BirthInput(
    tag = "Groom / Partner 2", name = "Rohan Mehta", day = 22, month = 11, year = 1993, hour = 9, minute = 20, meridiem = "PM",
    place = "Chandigarh, India", lat = "30.7333", lon = "76.7794",
)

/** Whole number without ".0", otherwise the decimal (1.5). */
fun fmt(x: Double): String = if (x == Math.floor(x)) x.toLong().toString() else x.toString()
