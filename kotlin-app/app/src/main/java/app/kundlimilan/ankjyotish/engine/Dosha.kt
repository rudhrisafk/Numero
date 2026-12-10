package app.kundlimilan.ankjyotish.engine

import app.kundlimilan.ankjyotish.data.*

private val MANGLIK_HOUSES = listOf(1, 2, 4, 7, 8, 12)
fun houseFrom(sign: Int, refSign: Int) = ((sign - refSign + 12) % 12) + 1

/** Parashari sign aspect (Jupiter: 5, 7, 9). Conjunction counted as influence. */
fun jupiterInfluences(jupSign: Int, targetSign: Int) = houseFrom(targetSign, jupSign) in listOf(1, 5, 7, 9)

data class ManglikRef(val from: String, val house: Int, val active: Boolean)
data class Manglik(val refs: List<ManglikRef>, val level: String, val cancellations: List<String>, val effective: Boolean)

fun manglik(chart: Chart): Manglik {
    val mars = chart.planets.getValue("Ma")
    val refs = listOf(
        "Lagna" to chart.asc.sign, "Moon" to chart.planets.getValue("Mo").sign, "Venus" to chart.planets.getValue("Ve").sign,
    ).map { (from, sign) ->
        val house = houseFrom(mars.sign, sign)
        ManglikRef(from, house, house in MANGLIK_HOUSES)
    }
    val count = refs.count { it.active }
    val level = when {
        count == 0 -> "Non-Manglik"
        count >= 2 || refs[0].house in listOf(7, 8) -> "High Manglik"
        else -> "Anshik Manglik"
    }
    val cancellations = mutableListOf<String>()
    if (count > 0) {
        val d = dignity(mars)
        if (d == "Own sign" || d == "Exalted") cancellations += "Mars is in its ${if (d == "Exalted") "exalted" else "own"} sign (${SIGNS[mars.sign]})."
        val ju = chart.planets.getValue("Ju").sign
        if (jupiterInfluences(ju, mars.sign)) cancellations += if (ju == mars.sign) "Jupiter is conjunct Mars." else "Jupiter aspects Mars."
    }
    return Manglik(refs, level, cancellations, count > 0 && cancellations.isEmpty())
}

data class ManglikPair(val tone: String, val verdict: String) // tone: good, warn, bad

fun manglikPair(a: Manglik, b: Manglik): ManglikPair {
    val am = a.level != "Non-Manglik"
    val bm = b.level != "Non-Manglik"
    if (!am && !bm) return ManglikPair("good", "Neither partner has Manglik Dosha.")
    if (am && bm) return ManglikPair("good", "Mutual cancellation: both partners are Manglik, which classically balances the dosha.")
    val one = if (am) a else b
    val who = if (am) "Partner A" else "Partner B"
    if (!one.effective) return ManglikPair("good", "$who shows Mars placement for Manglik, but a classical cancellation applies.")
    if (one.level == "Anshik Manglik") return ManglikPair("warn", "$who is Anshik (partial) Manglik with no cancellation found.")
    return ManglikPair("bad", "$who is High Manglik with no cancellation found. A detailed reading is advised.")
}

data class SeventhHouse(
    val sign: Int, val lord: String, val lordHouse: Int, val lordDignity: String, val occupants: List<String>,
    val supports: List<String>, val cautions: List<String>, val rating: String,
)

fun seventhHouse(chart: Chart): SeventhHouse {
    val sign = (chart.asc.sign + 6) % 12
    val lord = SIGN_LORDS[sign]
    val lp = chart.planets.getValue(lord)
    val lordDignity = dignity(lp)
    val occupants = PLANET_IDS.filter { chart.planets.getValue(it).house == 7 }
    val supports = mutableListOf<String>()
    val cautions = mutableListOf<String>()
    val name = { p: String -> planetShort(p) }

    if (lp.house in listOf(1, 4, 5, 7, 9, 10, 11)) supports += "7th lord ${name(lord)} is well placed in house ${lp.house}."
    if (lp.house in listOf(6, 8, 12)) cautions += "7th lord ${name(lord)} sits in house ${lp.house}, a difficult house."
    if (lordDignity == "Exalted" || lordDignity == "Own sign") supports += "7th lord is ${lordDignity.lowercase()}."
    if (lordDignity == "Debilitated") cautions += "7th lord is debilitated."
    if (jupiterInfluences(chart.planets.getValue("Ju").sign, sign)) supports += "Jupiter occupies or aspects the 7th house."
    val benefic = occupants.filter { it == "Ju" || it == "Ve" }
    if (benefic.isNotEmpty()) supports += "Benefic in the 7th: ${benefic.joinToString(", ") { name(it) }}."
    val hard = occupants.filter { it in listOf("Ma", "Sa", "Ra", "Ke", "Su") }
    if (hard.isNotEmpty()) cautions += "Pressure on the 7th from ${hard.joinToString(", ") { name(it) }}."
    val vd = dignity(chart.planets.getValue("Ve"))
    if (vd == "Exalted" || vd == "Own sign") supports += "Venus is ${vd.lowercase()}."
    if (vd == "Debilitated") cautions += "Venus is debilitated."

    val net = supports.size - cautions.size
    return SeventhHouse(sign, lord, lp.house, lordDignity, occupants, supports, cautions, if (net >= 2) "Strong" else if (net >= 0) "Balanced" else "Needs care")
}

data class Harmony(val axis: String, val text: String, val good: Boolean)

/** Relationship between the two partners' placements of one planet. */
fun crossHarmony(signA: Int, signB: Int): Harmony {
    val f = houseFrom(signB, signA)
    val r = houseFrom(signA, signB)
    val axis = listOf(f, r).sorted().joinToString("/")
    val good = axis !in listOf("2/12", "6/8")
    val text = mapOf(
        "1/1" to "same sign, very similar style", "7/7" to "opposite signs, complementary pull", "5/9" to "trine, natural ease",
        "3/11" to "supportive and cooperative", "4/10" to "dynamic, needs mutual effort", "2/12" to "different priorities, needs patience",
        "6/8" to "friction-prone, needs conscious adjustment",
    )
    return Harmony(axis, text[axis] ?: "", good)
}
