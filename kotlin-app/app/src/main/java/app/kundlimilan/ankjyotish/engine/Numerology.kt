package app.kundlimilan.ankjyotish.engine

import app.kundlimilan.ankjyotish.data.LUCKY
import java.text.Normalizer
import java.time.LocalDate
import java.time.YearMonth
import kotlin.math.abs

data class NumeroInput(val name: String = "", val day: Int = 1, val month: Int = 1, val year: Int = 1996, val gender: String = "") // gender: "", "male", "female"

private val MASTERS = listOf(11, 22, 33)
private fun digits(n: Int): List<Int> = abs(n).toString().map { it - '0' }
private fun sum(a: List<Int>) = a.sum()

/** Digit-sum reduction; master numbers 11, 22, 33 are kept unless `single` is set. */
fun reduce(n: Int, single: Boolean = false): Int {
    var x = n
    while (x > 9 && (single || x !in MASTERS)) x = sum(digits(x))
    return x
}

private fun pyth(c: Char) = ((c.code - 65) % 9) + 1
private val CHALDEAN = listOf(1, 2, 3, 4, 5, 8, 3, 5, 1, 1, 2, 3, 4, 5, 7, 8, 1, 2, 3, 4, 6, 6, 6, 5, 1, 7)
private fun chaldean(c: Char) = CHALDEAN[c.code - 65]

fun nameParts(name: String): List<String> =
    Normalizer.normalize(name, Normalizer.Form.NFD).uppercase().split(Regex("\\s+"))
        .map { part -> part.filter { it in 'A'..'Z' } }.filter { it.isNotEmpty() }

/** Y counts as a vowel only when no other vowel sits beside it. */
private fun isVowel(part: String, i: Int): Boolean {
    if (part[i] in "AEIOU") return true
    val before = if (i > 0) part[i - 1] else '#'
    val after = if (i < part.length - 1) part[i + 1] else '#'
    return part[i] == 'Y' && before !in "AEIOU" && after !in "AEIOU"
}

class NameNumber(val value: Int, val raw: Int, val compound: Int)

/** Each name part is reduced first, then the parts are added. */
private fun nameNumber(parts: List<String>, pick: (String, Int) -> Boolean): NameNumber {
    val totals = parts.map { p -> p.indices.filter { pick(p, it) }.sumOf { pyth(p[it]) } }
    val raw = sum(totals)
    val compound = sum(totals.map { reduce(it) })
    return NameNumber(reduce(compound), raw, compound)
}

fun validateNumero(i: NumeroInput): Map<String, String> {
    val e = mutableMapOf<String, String>()
    if (nameParts(i.name).isEmpty()) e["name"] = "Enter the name in English letters (A to Z)."
    if (i.month !in 1..12 || i.year < 1 || i.year > 9999) e["date"] = "Enter a valid date."
    else {
        val days = YearMonth.of(i.year, i.month).lengthOfMonth()
        if (i.day < 1 || i.day > days) e["date"] = "That month has $days days."
    }
    return e
}

/* Lo Shu */
val LOSHU = listOf(4, 9, 2, 3, 5, 7, 8, 1, 6)
class Plane(val name: String, val cells: List<Int>, val meaning: String)
val PLANES = listOf(
    Plane("Mental plane", listOf(4, 9, 2), "thinking, memory and analysis"),
    Plane("Emotional plane", listOf(3, 5, 7), "feeling, intuition and balance"),
    Plane("Practical plane", listOf(8, 1, 6), "money sense and physical follow-through"),
    Plane("Thought plane", listOf(4, 3, 8), "planning and ideas"),
    Plane("Will plane", listOf(9, 5, 1), "determination and staying power"),
    Plane("Action plane", listOf(2, 7, 6), "turning plans into action"),
    Plane("Golden diagonal", listOf(4, 5, 6), "growth, property and comfort"),
    Plane("Silver diagonal", listOf(2, 5, 8), "steady earning and assets"),
)

fun kua(i: NumeroInput): Int? {
    if (i.gender.isEmpty()) return null
    // The Chinese solar year starts around 4 February.
    val year = if (i.month == 1 || (i.month == 2 && i.day < 4)) i.year - 1 else i.year
    val s = reduce(sum(digits(year)), true)
    val k = reduce(if (i.gender == "male") 11 - s else s + 4, true)
    return if (k == 5) (if (i.gender == "male") 2 else 8) else k
}

class Personal(val year: Int, val month: Int, val day: Int)

fun personalNumbers(i: NumeroInput, at: LocalDate): Personal {
    val year = reduce(reduce(i.month, true) + reduce(i.day, true) + reduce(at.year, true), true)
    val month = reduce(year + at.monthValue, true)
    val day = reduce(month + at.dayOfMonth, true)
    return Personal(year, month, day)
}

class PinnacleRow(val from: Int, val to: Int?, val pinnacle: Int, val challenge: Int, val current: Boolean)
class YearNumber(val year: Int, val number: Int)
class MonthNumber(val month: Int, val number: Int)

class Numerology(
    val input: NumeroInput, val now: LocalDate, val age: Int,
    val mulank: Int, val lifePath: Int, val bhagyank: Int, val expression: Int, val soulUrge: Int, val personality: Int,
    val birthday: Int, val attitude: Int, val maturity: Int, val balance: Int, val subconscious: Int,
    val chaldeanCompound: Int, val chaldeanValue: Int,
    val hiddenPassion: List<Int>, val karmicLessons: List<Int>, val karmicDebts: List<Int>,
    val kua: Int?, val grid: List<Int>, val missing: List<Int>,
    val pinnacles: List<PinnacleRow>, val cycles: List<Int>, val personal: Personal,
    val forecast: List<YearNumber>, val months: List<MonthNumber>,
)

fun numerology(i: NumeroInput, now: LocalDate = LocalDate.now()): Numerology {
    val parts = nameParts(i.name)
    val letters = parts.joinToString("").toList()
    val mulank = reduce(i.day, true)
    val lifeRaw = reduce(i.day) + reduce(i.month) + reduce(i.year)
    val lifePath = reduce(lifeRaw)
    val bhagyank = reduce(lifePath, true)
    val expression = nameNumber(parts) { _, _ -> true }
    val soulUrge = nameNumber(parts) { p, k -> isVowel(p, k) }
    val personality = nameNumber(parts) { p, k -> !isVowel(p, k) }
    val chaldeanCompound = letters.sumOf { chaldean(it) }

    val counts = IntArray(10)
    letters.forEach { counts[pyth(it)]++ }
    val max = counts.max()
    val hiddenPassion = (1..9).filter { counts[it] == max }
    val karmicLessons = (1..9).filter { counts[it] == 0 }
    val karmicDebts = listOf(i.day, lifeRaw, expression.compound, soulUrge.compound, personality.compound).filter { it in listOf(13, 14, 16, 19) }.distinct()

    val k = kua(i)
    val dob = "%02d%02d%d".format(i.day, i.month, i.year).map { it - '0' }.filter { it != 0 }
    // Indian practice: add Mulank (for two-digit birth days), Bhagyank and Kua to the birth-date digits.
    val gridDigits = dob + (if (i.day > 9) listOf(mulank) else emptyList()) + listOf(bhagyank) + (if (k != null) listOf(k) else emptyList())
    val grid = List(10) { d -> gridDigits.count { it == d } }

    val m = reduce(i.month, true)
    val d = reduce(i.day, true)
    val y = reduce(i.year, true)
    val p1 = reduce(m + d)
    val p2 = reduce(d + y)
    val pinnacleValues = listOf(p1, p2, reduce(p1 + p2), reduce(m + y))
    val c1 = abs(m - d)
    val c2 = abs(d - y)
    val challengeValues = listOf(c1, c2, abs(c1 - c2), abs(m - y))
    val firstEnd = 36 - bhagyank
    val spans: List<Pair<Int, Int?>> = listOf(0 to firstEnd, (firstEnd + 1) to (firstEnd + 9), (firstEnd + 10) to (firstEnd + 18), (firstEnd + 19) to null)
    val age = now.year - i.year - (if (now.monthValue < i.month || (now.monthValue == i.month && now.dayOfMonth < i.day)) 1 else 0)
    val pinnacles = spans.mapIndexed { n, (from, to) ->
        PinnacleRow(from, to, pinnacleValues[n], challengeValues[n], age >= from && (to == null || age <= to))
    }

    val forecast = List(9) { n ->
        val year = now.year + n
        YearNumber(year, personalNumbers(i, LocalDate.of(year, 6, 15)).year)
    }
    val months = List(12) { n -> MonthNumber(n, personalNumbers(i, LocalDate.of(now.year, n + 1, 15)).month) }

    return Numerology(
        input = i, now = now, age = age,
        mulank = mulank, lifePath = lifePath, bhagyank = bhagyank, expression = expression.value, soulUrge = soulUrge.value, personality = personality.value,
        birthday = i.day, attitude = reduce(i.month + i.day), maturity = reduce(lifePath + expression.value),
        balance = reduce(sum(parts.map { pyth(it[0]) }), true), subconscious = 9 - karmicLessons.size,
        chaldeanCompound = chaldeanCompound, chaldeanValue = reduce(chaldeanCompound, true),
        hiddenPassion = hiddenPassion, karmicLessons = karmicLessons, karmicDebts = karmicDebts,
        kua = k, grid = grid, missing = LOSHU.filter { grid[it] == 0 }.sorted(),
        pinnacles = pinnacles, cycles = listOf(m, d, y), personal = personalNumbers(i, now),
        forecast = forecast, months = months,
    )
}

/* ---------- extras ---------- */

class LetterRow(val part: String, val letters: List<Triple<Char, Int, Int>>, val pythTotal: Int, val chaldeanTotal: Int)

/** Every letter of the name with both values, one row per name part. */
fun letterTable(name: String): List<LetterRow> = nameParts(name).map { part ->
    LetterRow(part, part.map { Triple(it, pyth(it), chaldean(it)) }, part.sumOf { pyth(it) }, part.sumOf { chaldean(it) })
}

class NumberTool(val chars: String, val total: Int, val value: Int)

/** Total of all digits in a mobile, house or vehicle number. Letters in a plate count by the Chaldean table. */
fun numberTool(raw: String): NumberTool? {
    val chars = raw.uppercase().filter { it in 'A'..'Z' || it in '0'..'9' }
    if (chars.isEmpty()) return null
    val total = chars.sumOf { if (it.isDigit()) it - '0' else chaldean(it) }
    return NumberTool(chars, total, reduce(total, true))
}

/** Traditional friendly-number lists: a number is supportive if it is a friend of your Mulank and Bhagyank. */
fun fitFor(n: Int, mulank: Int, bhagyank: Int): String {
    val single = ((n - 1) % 9) + 1
    val hits = listOf(mulank, bhagyank).count { LUCKY.getValue(it).friends.contains(single) }
    return if (hits == 2) "supportive" else if (hits == 1) "neutral" else "challenging"
}

fun compatibility(a: Int, b: Int): Pair<String, String> {
    val ab = LUCKY.getValue(a).friends.contains(b)
    val ba = LUCKY.getValue(b).friends.contains(a)
    return when {
        ab && ba -> "Harmonious" to "Each number is friendly to the other."
        ab || ba -> "Workable" to "One number is friendly to the other, so the match needs some adjustment."
        else -> "Needs effort" to "Neither number lists the other as a friend. Understanding of differences matters more here."
    }
}

private val WEEKDAYS = listOf("Sunday" to "Sun", "Monday" to "Moon", "Tuesday" to "Mars", "Wednesday" to "Mercury", "Thursday" to "Jupiter", "Friday" to "Venus", "Saturday" to "Saturn")
private val SUN_SIGNS = listOf(
    Triple(1, 20, "Aquarius"), Triple(2, 19, "Pisces"), Triple(3, 21, "Aries"), Triple(4, 20, "Taurus"), Triple(5, 21, "Gemini"), Triple(6, 21, "Cancer"),
    Triple(7, 23, "Leo"), Triple(8, 23, "Virgo"), Triple(9, 23, "Libra"), Triple(10, 23, "Scorpio"), Triple(11, 22, "Sagittarius"), Triple(12, 22, "Capricorn"),
)

class BirthExtras(val weekday: String, val weekdayPlanet: String, val westernSign: String, val universalYear: Int)

fun birthExtras(i: NumeroInput, today: LocalDate = LocalDate.now()): BirthExtras {
    val weekday = WEEKDAYS[LocalDate.of(i.year, i.month, i.day).dayOfWeek.value % 7]
    val idx = SUN_SIGNS.indexOfFirst { (m, d, _) -> if (i.month == m) i.day < d else false }
    val sign = if (idx >= 0) SUN_SIGNS[(idx + 11) % 12].third
    else SUN_SIGNS.firstOrNull { (m, d, _) -> i.month == m && i.day >= d }?.third ?: "Capricorn"
    return BirthExtras(weekday.first, weekday.second, sign, reduce(today.year.toString().sumOf { it - '0' }, true))
}
