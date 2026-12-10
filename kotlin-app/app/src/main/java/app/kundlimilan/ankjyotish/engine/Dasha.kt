package app.kundlimilan.ankjyotish.engine

import kotlin.math.floor
import kotlin.math.max

private val SEQUENCE = listOf("Ke" to 7, "Ve" to 20, "Su" to 6, "Mo" to 10, "Ma" to 7, "Ra" to 18, "Ju" to 16, "Sa" to 19, "Me" to 17)
private const val YEAR_MS = 365.25 * 86400000.0

data class Period(val maha: String, val antar: String, val mahaStart: Long, val mahaEnd: Long, val antarEnd: Long)

/** Vimshottari Mahadasha / Antardasha running at `at` (UTC ms), from the natal Moon longitude. */
fun dashaAt(moonLon: Double, birth: Long, at: Long): Period? {
    val nak = floor(moonLon / NAK_SPAN).toInt() % 27
    val elapsed = (moonLon - floor(moonLon / NAK_SPAN) * NAK_SPAN) / NAK_SPAN
    var index = nak % 9
    // Virtual start of the first Mahadasha (before birth).
    var start = birth - elapsed * SEQUENCE[index].second * YEAR_MS
    if (at < birth) return null
    repeat(27) {
        val (maha, years) = SEQUENCE[index]
        val end = start + years * YEAR_MS
        if (at < end) {
            var sub = start
            for (j in 0 until 9) {
                val (antar, antarYears) = SEQUENCE[(index + j) % 9]
                val subEnd = sub + ((years * antarYears) / 120.0) * YEAR_MS
                if (at < subEnd || j == 8) return Period(maha, antar, max(start, birth.toDouble()).toLong(), end.toLong(), subEnd.toLong())
                sub = subEnd
            }
        }
        start = end
        index = (index + 1) % 9
    }
    return null
}

data class SubPeriod(val lord: String, val start: Long, val end: Long)
data class MahaPeriod(val lord: String, val years: Int, val start: Long, val end: Long, val antars: List<SubPeriod>)

/** Subdivides a period into nine parts in Vimshottari order, starting with `first`. */
private fun subdivide(first: String, start: Double, end: Double): List<SubPeriod> {
    val index = SEQUENCE.indexOfFirst { it.first == first }
    val span = end - start
    var at = start
    return List(9) { j ->
        val (lord, years) = SEQUENCE[(index + j) % 9]
        val next = if (j == 8) end else at + (span * years) / 120.0
        val part = SubPeriod(lord, at.toLong(), next.toLong())
        at = next
        part
    }
}

data class DashaTable(val periods: List<MahaPeriod>, val balanceYears: Double, val first: String)

/** Full 120-year Vimshottari table from birth. The first Mahadasha is the balance left at birth. */
fun dashaTable(moonLon: Double, birth: Long): DashaTable {
    val nak = floor(moonLon / NAK_SPAN).toInt() % 27
    val elapsed = (moonLon - floor(moonLon / NAK_SPAN) * NAK_SPAN) / NAK_SPAN
    var index = nak % 9
    val first = SEQUENCE[index].first
    var start = birth - elapsed * SEQUENCE[index].second * YEAR_MS
    val periods = mutableListOf<MahaPeriod>()
    repeat(9) {
        val (lord, years) = SEQUENCE[index]
        val end = start + years * YEAR_MS
        periods += MahaPeriod(
            lord, years, max(start, birth.toDouble()).toLong(), end.toLong(),
            subdivide(lord, start, end).filter { it.end > birth },
        )
        start = end
        index = (index + 1) % 9
    }
    return DashaTable(periods, SEQUENCE[nak % 9].second * (1 - elapsed), first)
}

/** Nine Pratyantar periods inside an Antardasha. */
fun pratyantars(antar: SubPeriod): List<SubPeriod> = subdivide(antar.lord, antar.start.toDouble(), antar.end.toDouble())
