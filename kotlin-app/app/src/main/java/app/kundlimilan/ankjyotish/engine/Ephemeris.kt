package app.kundlimilan.ankjyotish.engine

import io.github.cosinekitty.astronomy.Aberration
import io.github.cosinekitty.astronomy.Astronomy
import io.github.cosinekitty.astronomy.Body
import io.github.cosinekitty.astronomy.Time

/**
 * The only file that touches the astronomy library. Instants are UTC milliseconds.
 * If the library API ever changes, this is the single place to adjust.
 */
object Ephemeris {
    private fun time(ms: Long): Time = Time.fromMillisecondsSince1970(ms)

    /** Terrestrial Time in days since J2000. */
    fun tt(ms: Long): Double = time(ms).tt

    private val bodies = mapOf(
        "Su" to Body.Sun, "Ma" to Body.Mars, "Me" to Body.Mercury,
        "Ju" to Body.Jupiter, "Ve" to Body.Venus, "Sa" to Body.Saturn,
    )

    /** True ecliptic-of-date longitude (degrees, tropical) of Sun, Mars, Mercury, Jupiter, Venus, Saturn. */
    fun planetLongitude(id: String, ms: Long): Double {
        val t = time(ms)
        val vector = Astronomy.geoVector(bodies.getValue(id), t, Aberration.Corrected)
        return Astronomy.equatorialToEcliptic(vector).elon
    }

    fun moonLongitude(ms: Long): Double = Astronomy.equatorialToEcliptic(Astronomy.geoMoon(time(ms))).elon

    /** Greenwich apparent sidereal time in hours. */
    fun siderealTimeHours(ms: Long): Double = Astronomy.siderealTime(time(ms))
}
