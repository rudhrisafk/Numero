package app.kundlimilan.ankjyotish.engine

import app.kundlimilan.ankjyotish.data.*
import java.time.LocalDateTime
import java.time.YearMonth
import java.time.ZoneId
import java.time.ZoneOffset
import kotlin.math.*

const val RAD = PI / 180
const val NAK_SPAN = 360.0 / 27
const val HOUR_MS = 3_600_000L

fun norm(x: Double): Double = ((x % 360) + 360) % 360

private fun centuries(ms: Long) = Ephemeris.tt(ms) / 36525.0

/** Mean Lahiri (Chitrapaksha) ayanamsa in degrees. */
fun lahiriAyanamsa(ms: Long): Double {
    val t = centuries(ms)
    return 23.857092 + (5028.796195 * t + 1.1054348 * t * t) / 3600
}

/** Nutation in longitude (degrees), main terms. */
private fun nutationLon(ms: Long): Double {
    val t = centuries(ms)
    val node = (125.04452 - 1934.136261 * t) * RAD
    val sunL = (280.4665 + 36000.7698 * t) * RAD
    val moonL = (218.3165 + 481267.8813 * t) * RAD
    return (-17.2 * sin(node) - 1.32 * sin(2 * sunL) - 0.23 * sin(2 * moonL) + 0.21 * sin(2 * node)) / 3600
}

/** Sidereal geocentric longitude of a graha. Rahu/Ketu use the mean node. */
fun siderealLongitude(id: String, ms: Long): Double {
    if (id == "Ra" || id == "Ke") {
        val t = centuries(ms)
        val node = 125.0445479 - 1934.1362891 * t + 0.0020754 * t * t + (t * t * t) / 467441
        return norm(node - lahiriAyanamsa(ms) + (if (id == "Ke") 180 else 0))
    }
    val tropical = if (id == "Mo") Ephemeris.moonLongitude(ms) else Ephemeris.planetLongitude(id, ms)
    return norm(tropical - nutationLon(ms) - lahiriAyanamsa(ms))
}

fun localSiderealDegrees(ms: Long, lon: Double): Double = norm(Ephemeris.siderealTimeHours(ms) * 15 + lon)

/** Sidereal ascendant for a UTC instant and geographic coordinates. */
fun ascendant(ms: Long, lat: Double, lon: Double): Double {
    val theta = localSiderealDegrees(ms, lon) * RAD
    val eps = (23.439291 - 0.0130042 * centuries(ms)) * RAD
    // Clamp away from the poles so tan() stays finite.
    val phi = max(-89.9, min(89.9, lat)) * RAD
    val tropical = atan2(cos(theta), -(sin(theta) * cos(eps) + tan(phi) * sin(eps))) / RAD
    return norm(tropical - nutationLon(ms) - lahiriAyanamsa(ms))
}

fun julianDay(ms: Long): Double = ms / 86400000.0 + 2440587.5

/* ---------------- time zone handling ---------------- */

private fun utcFromParts(y: Int, m: Int, d: Int, h: Int, min: Int): Long =
    LocalDateTime.of(y, m, d, h, min, 0).toEpochSecond(ZoneOffset.UTC) * 1000

/** Offset (hours) of an IANA zone at a given local wall-clock time, including historical DST. NaN when unknown. */
fun zoneOffsetHours(zone: String, y: Int, m: Int, d: Int, h: Int, min: Int): Double {
    val id = try { ZoneId.of(zone) } catch (e: Exception) { return Double.NaN }
    fun offsetAt(instant: Long) = id.rules.getOffset(java.time.Instant.ofEpochMilli(instant)).totalSeconds / 3600.0
    val wall = utcFromParts(y, m, d, h, min)
    val first = offsetAt(wall)
    return offsetAt(wall - (first * HOUR_MS).toLong())
}

fun to24Hour(input: BirthInput): Pair<Int, Int> {
    if (input.unknownTime) return 12 to 0
    return ((input.hour % 12) + (if (input.meridiem == "PM") 12 else 0)) to input.minute
}

fun resolveOffset(input: BirthInput): Double {
    if (!input.tzManual && input.zone.isNotEmpty()) {
        val (h, m) = to24Hour(input)
        return zoneOffsetHours(input.zone, input.year, input.month, input.day, h, m)
    }
    return input.tz.trim().toDoubleOrNull() ?: Double.NaN
}

fun formatOffset(hours: Double): String {
    if (!hours.isFinite()) return "UTC?"
    val total = Math.round(abs(hours) * 60).toInt()
    return "UTC${if (hours < 0) "−" else "+"}${total / 60}:${(total % 60).toString().padStart(2, '0')}"
}

fun validateInput(input: BirthInput): Map<String, String> {
    val errors = mutableMapOf<String, String>()
    if (input.name.isBlank()) errors["name"] = "Enter a name."
    if (input.year < 1900 || input.year > 2100) errors["date"] = "Year must be between 1900 and 2100."
    else if (input.month !in 1..12) errors["date"] = "Month must be 1 to 12."
    else {
        val days = YearMonth.of(input.year, input.month).lengthOfMonth()
        if (input.day < 1 || input.day > days) errors["date"] = "That month has $days days."
    }
    val lat = input.lat.trim().toDoubleOrNull() ?: Double.NaN
    val lon = input.lon.trim().toDoubleOrNull() ?: Double.NaN
    if (!lat.isFinite() || abs(lat) > 66) errors["lat"] = "Latitude must be between −66 and 66 (Lagna is unreliable nearer the poles)."
    if (!lon.isFinite() || abs(lon) > 180) errors["lon"] = "Longitude must be between −180 and 180."
    if (input.tzManual || input.zone.isEmpty()) {
        val tz = input.tz.trim().toDoubleOrNull() ?: Double.NaN
        if (!tz.isFinite() || tz < -12 || tz > 14) errors["tz"] = "Offset must be between −12 and +14 hours."
    }
    if (!errors.containsKey("date") && !input.tzManual && input.zone.isNotEmpty() && !resolveOffset(input).isFinite()) {
        errors["tz"] = "That time zone is unknown. Enter the UTC offset."
    }
    return errors
}

/* ---------------- chart ---------------- */

data class Panchang(
    val tithi: String, val nakshatra: Int, val pada: Int, val yoga: String, val karana: String,
    val varna: String, val vashya: String, val yoni: String, val gana: String, val nadi: String,
)

data class Chart(
    val utc: Long,
    val offset: Double,
    val julianDay: Double,
    val ayanamsa: Double,
    val lst: Double,
    val asc: Position,
    val planets: Map<String, Position>,
    val panchang: Panchang,
)

fun makePosition(id: String, lon: Double, ascSign: Int, retro: Boolean = false, overridden: Boolean = false): Position {
    val l = norm(lon)
    val sign = floor(l / 30).toInt() % 12
    val nakshatra = floor(l / NAK_SPAN).toInt() % 27
    return Position(
        id = id, lon = l, sign = sign, degree = l - sign * 30, nakshatra = nakshatra,
        pada = min(4, floor((l - nakshatra * NAK_SPAN) / (NAK_SPAN / 4)).toInt() + 1),
        house = ((sign - ascSign + 12) % 12) + 1, retro = retro, overridden = overridden,
    )
}

fun vashyaOf(sign: Int, degree: Double): Int {
    if (sign == 8) return if (degree < 15) 1 else 0
    if (sign == 9) return if (degree < 15) 0 else 2
    return listOf(0, 0, 1, 2, 3, 1, 1, 4, 1, 0, 1, 2)[sign]
}

fun panchangFrom(sunLon: Double, moonLon: Double): Panchang {
    val moon = makePosition("Mo", moonLon, 0)
    val diff = norm(moonLon - sunLon)
    val t = floor(diff / 12).toInt() // 0..29
    val paksha = if (t < 15) "Shukla" else "Krishna"
    val tithiName = when (t) { 14 -> "Purnima"; 29 -> "Amavasya"; else -> TITHIS[t % 15] }
    val k = floor(diff / 6).toInt() // 0..59
    val karana = when {
        k == 0 -> "Kimstughna"
        k >= 57 -> listOf("Shakuni", "Chatushpada", "Naga")[k - 57]
        else -> KARANAS[(k - 1) % 7]
    }
    return Panchang(
        tithi = "$paksha $tithiName",
        nakshatra = moon.nakshatra,
        pada = moon.pada,
        yoga = YOGAS[floor(norm(sunLon + moonLon) / NAK_SPAN).toInt() % 27],
        karana = karana,
        varna = VARNAS[SIGN_VARNA[moon.sign]],
        vashya = VASHYAS[vashyaOf(moon.sign, moon.degree)],
        yoni = YONIS[NAKSHATRA_YONI[moon.nakshatra]],
        gana = GANAS[NAKSHATRA_GANA[moon.nakshatra]],
        nadi = NADIS[NAKSHATRA_NADI[moon.nakshatra]],
    )
}

fun computeChart(input: BirthInput): Chart {
    val offset = resolveOffset(input)
    val (h, m) = to24Hour(input)
    val utc = utcFromParts(input.year, input.month, input.day, h, m) - (offset * HOUR_MS).toLong()
    val lat = input.lat.trim().toDouble()
    val lon = input.lon.trim().toDouble()
    val ov = input.overrides

    fun applyOverride(id: String, calculated: Double): Pair<Double, Boolean> {
        val o = ov.points[id]
        var value = calculated
        if (o != null && (o.sign != null || o.degree != null)) {
            val sign = o.sign ?: floor(calculated / 30).toInt()
            val degree = o.degree ?: (calculated % 30)
            value = sign * 30 + max(0.0, min(29.9999, degree))
        }
        // Nakshatra/Pada override wins for the Moon: it fixes both longitude and Rashi.
        if (id == "Mo" && (ov.moonNakshatra != null || ov.moonPada != null)) {
            val nak = ov.moonNakshatra ?: floor(value / NAK_SPAN).toInt()
            val pada = ov.moonPada ?: (floor((value % NAK_SPAN) / (NAK_SPAN / 4)).toInt() + 1)
            value = nak * NAK_SPAN + (pada - 0.5) * (NAK_SPAN / 4)
            return value to true
        }
        return value to (value != calculated)
    }

    val ascValue = applyOverride("Asc", ascendant(utc, lat, lon))
    val ascSign = floor(norm(ascValue.first) / 30).toInt()
    val asc = makePosition("Asc", ascValue.first, ascSign, false, ascValue.second)

    val half = 12 * HOUR_MS
    val planets = LinkedHashMap<String, Position>()
    for (id in PLANET_IDS) {
        val calculated = siderealLongitude(id, utc)
        var retro = id == "Ra" || id == "Ke"
        if (!retro && id != "Su" && id != "Mo") {
            val before = siderealLongitude(id, utc - half)
            val after = siderealLongitude(id, utc + half)
            retro = norm(after - before) > 180
        }
        val (value, overridden) = applyOverride(id, calculated)
        planets[id] = makePosition(id, value, ascSign, retro, overridden)
    }

    return Chart(
        utc = utc, offset = offset, asc = asc, planets = planets,
        julianDay = julianDay(utc),
        ayanamsa = lahiriAyanamsa(utc),
        lst = localSiderealDegrees(utc, lon),
        panchang = panchangFrom(planets.getValue("Su").lon, planets.getValue("Mo").lon),
    )
}

fun dignity(p: Position): String {
    val exalt = EXALT.getValue(p.id)
    if (p.sign == exalt) return "Exalted"
    if (p.sign == (exalt + 6) % 12) return "Debilitated"
    if (SIGN_LORDS[p.sign] == p.id) return "Own sign"
    return "—"
}

fun formatDegree(deg: Double): String {
    var d = floor(deg).toInt()
    var m = floor((deg - d) * 60 + 1e-6).toInt()
    if (m == 60) { d += 1; m = 0 }
    return "$d° ${m.toString().padStart(2, '0')}′"
}

fun planetShort(id: String): String = PLANET_NAMES.getValue(id).split(' ')[0]
