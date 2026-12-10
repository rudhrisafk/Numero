package app.kundlimilan.ankjyotish.engine

import app.kundlimilan.ankjyotish.data.*

data class Koota(
    val key: String, val name: String, val theme: String, val a: String, val b: String,
    val score: Double, val max: Int, val why: String, val note: String? = null,
)

private val SEVEN = listOf("Su", "Mo", "Ma", "Me", "Ju", "Ve", "Sa")

/** Natural friendship of the seven sign lords: 'F' friend, 'N' neutral, 'E' enemy. */
fun friendship(x: String, y: String): Char = FRIENDSHIP_TABLE[SEVEN.indexOf(x)][SEVEN.indexOf(y)][0]

/** Lords are the same or mutual friends. */
fun lordsFriendly(signA: Int, signB: Int): Boolean {
    val x = SIGN_LORDS[signA]
    val y = SIGN_LORDS[signB]
    return x == y || (friendship(x, y) == 'F' && friendship(y, x) == 'F')
}

/** a = Partner A (bride side), b = Partner B (groom side). */
fun ashtakoot(a: Position, b: Position): List<Koota> {
    val kootas = mutableListOf<Koota>()

    val va = SIGN_VARNA[a.sign]
    val vb = SIGN_VARNA[b.sign]
    kootas += Koota(
        key = "varna", name = "Varna", theme = "Values and ego balance", a = VARNAS[va], b = VARNAS[vb], max = 1, score = if (vb >= va) 1.0 else 0.0,
        why = if (vb >= va) "Partner B’s Varna is equal to or higher than Partner A’s, which satisfies the traditional rule."
        else "Partner A’s Varna ranks above Partner B’s, so the traditional point is not given.",
    )

    val sa = vashyaOf(a.sign, a.degree)
    val sb = vashyaOf(b.sign, b.degree)
    val vashya = VASHYA_MATRIX[sa][sb]
    kootas += Koota(
        key = "vashya", name = "Vashya", theme = "Mutual attraction and influence", a = VASHYAS[sa], b = VASHYAS[sb], max = 2, score = vashya,
        why = if (sa == sb) "Both Moons fall in the ${VASHYAS[sa]} group, so influence flows evenly."
        else "A ${VASHYAS[sa]} and ${VASHYAS[sb]} pairing earns ${fmt(vashya)} of 2 in the Vashya table.",
    )

    class Tara(val name: String, val good: Boolean, val count: Int)
    fun tara(from: Int, to: Int): Tara {
        val count = ((to - from + 27) % 27) + 1
        val r = (count % 9).let { if (it == 0) 9 else it }
        return Tara(TARA_NAMES[r - 1], r !in listOf(3, 5, 7), count)
    }
    val ab = tara(a.nakshatra, b.nakshatra)
    val ba = tara(b.nakshatra, a.nakshatra)
    val taraScore = (if (ab.good) 1.5 else 0.0) + (if (ba.good) 1.5 else 0.0)
    fun word(t: Tara) = if (t.good) "favourable" else "unfavourable"
    kootas += Koota(
        key = "tara", name = "Tara", theme = "Destiny, health and well-being", a = "${ba.name} (from B)", b = "${ab.name} (from A)", max = 3, score = taraScore,
        why = "Counting A→B gives ${ab.count} (${ab.name}, ${word(ab)}); B→A gives ${ba.count} (${ba.name}, ${word(ba)}). Each favourable direction earns 1.5.",
    )

    val ya = NAKSHATRA_YONI[a.nakshatra]
    val yb = NAKSHATRA_YONI[b.nakshatra]
    val yoni = YONI_MATRIX[ya][yb]
    val yoniWord = listOf("sworn enemies", "unfriendly", "neutral", "friendly", "the same symbol")[yoni.toInt()]
    kootas += Koota(
        key = "yoni", name = "Yoni", theme = "Physical and temperamental harmony", a = YONIS[ya], b = YONIS[yb], max = 4, score = yoni,
        why = "${YONIS[ya]} and ${YONIS[yb]} are treated as $yoniWord.",
    )

    val la = SIGN_LORDS[a.sign]
    val lb = SIGN_LORDS[b.sign]
    var maitri = 5.0
    var relText = "Both Moon signs are ruled by ${planetShort(la)}."
    if (la != lb) {
        val r1 = friendship(la, lb)
        val r2 = friendship(lb, la)
        maitri = MAITRI_POINTS.getValue(listOf(r1, r2).sorted().joinToString(""))
        fun w(c: Char) = when (c) { 'F' -> "friend"; 'N' -> "neutral"; else -> "enemy" }
        relText = "${planetShort(la)} sees ${planetShort(lb)} as ${w(r1)}; ${planetShort(lb)} sees ${planetShort(la)} as ${w(r2)}."
    }
    kootas += Koota(
        key = "maitri", name = "Graha Maitri", theme = "Mental friendship", a = "${SIGNS[a.sign]} · ${planetShort(la)}", b = "${SIGNS[b.sign]} · ${planetShort(lb)}",
        max = 5, score = maitri, why = relText,
    )

    val ga = NAKSHATRA_GANA[a.nakshatra]
    val gb = NAKSHATRA_GANA[b.nakshatra]
    val gana = GANA_MATRIX[gb][ga]
    kootas += Koota(
        key = "gana", name = "Gana", theme = "Temperament and lifestyle", a = GANAS[ga], b = GANAS[gb], max = 6, score = gana,
        why = when {
            gana == 6.0 -> "Temperaments are fully compatible."
            gana >= 5 -> "Temperaments differ slightly but blend well."
            else -> "${GANAS[ga]} and ${GANAS[gb]} temperaments react differently to conflict and routine."
        },
    )

    val forward = ((b.sign - a.sign + 12) % 12) + 1
    val backward = ((a.sign - b.sign + 12) % 12) + 1
    val axis = listOf(forward, backward).sorted().joinToString("/")
    val bad = axis in listOf("2/12", "5/9", "6/8")
    kootas += Koota(
        key = "bhakoot", name = "Bhakoot", theme = "Emotional, family and financial prosperity", a = SIGNS[a.sign], b = SIGNS[b.sign], max = 7, score = if (bad) 0.0 else 7.0,
        why = if (bad) "The Moon signs sit $axis from each other, which forms Bhakoot Dosha." else "The Moon signs sit $axis from each other, a supportive axis.",
        note = if (bad) {
            if (lordsFriendly(a.sign, b.sign))
                "Cancellation applies: the two Rashi lords are the same or mutual friends. The raw score stays 0, but the dosha is traditionally considered neutralised."
            else "No cancellation: the Rashi lords are not the same or mutual friends."
        } else null,
    )

    val na = NAKSHATRA_NADI[a.nakshatra]
    val nb = NAKSHATRA_NADI[b.nakshatra]
    var nadiNote: String? = null
    if (na == nb) {
        var n = when {
            a.sign == b.sign && a.nakshatra != b.nakshatra -> "Exception applies: same Rashi but different Nakshatra."
            a.nakshatra == b.nakshatra && a.sign != b.sign -> "Exception applies: same Nakshatra but different Rashi."
            a.nakshatra == b.nakshatra && a.pada != b.pada -> "Exception applies: same Nakshatra but different Pada."
            else -> "No classical exception found for this pair."
        }
        if (n.startsWith("Exception")) n += " The raw score stays 0, but the dosha is traditionally considered neutralised."
        nadiNote = n
    }
    kootas += Koota(
        key = "nadi", name = "Nadi", theme = "Health and progeny, by tradition", a = "${NADIS[na]} · ${NAKSHATRAS[a.nakshatra]}", b = "${NADIS[nb]} · ${NAKSHATRAS[b.nakshatra]}",
        max = 8, score = if (na == nb) 0.0 else 8.0,
        why = if (na == nb) "Both partners share ${NADIS[na]} Nadi, which forms Nadi Dosha." else "Different Nadis (${NADIS[na]} and ${NADIS[nb]}) earn full points.",
        note = nadiNote,
    )
    return kootas
}

data class Tier(val label: String, val english: String, val tone: String) // tone: good, ok, warn, bad

fun tierFor(total: Double): Tier = when {
    total >= 28 -> Tier("Uttam", "Excellent Match", "good")
    total >= 24 -> Tier("Madhyam", "Favorable", "ok")
    total >= 18 -> Tier("Samanya", "Moderate", "warn")
    else -> Tier("Consultation", "Needs Detailed Consultation", "bad")
}

data class Match(val kootas: List<Koota>, val total: Double, val tier: Tier)

fun matchCharts(a: Chart, b: Chart): Match {
    val kootas = ashtakoot(a.planets.getValue("Mo"), b.planets.getValue("Mo"))
    val total = kootas.sumOf { it.score }
    return Match(kootas, total, tierFor(total))
}
