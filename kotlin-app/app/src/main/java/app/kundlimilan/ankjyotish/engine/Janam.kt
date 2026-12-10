package app.kundlimilan.ankjyotish.engine

import app.kundlimilan.ankjyotish.data.*
import kotlin.math.floor

/* ---------- Divisional charts (Parashara) ---------- */

data class Varga(val n: Int, val name: String, val area: String)

val VARGAS = listOf(
    Varga(1, "D1 Rashi", "Body and overall life"), Varga(2, "D2 Hora", "Wealth"), Varga(3, "D3 Drekkana", "Siblings and courage"),
    Varga(4, "D4 Chaturthamsa", "Property and fortune"), Varga(7, "D7 Saptamsa", "Children"), Varga(9, "D9 Navamsa", "Marriage and inner strength"),
    Varga(10, "D10 Dashamsa", "Career"), Varga(12, "D12 Dwadashamsa", "Parents"), Varga(16, "D16 Shodashamsa", "Vehicles and comforts"),
    Varga(20, "D20 Vimshamsa", "Spiritual practice"), Varga(24, "D24 Chaturvimshamsa", "Education"), Varga(27, "D27 Bhamsa", "Strengths and weaknesses"),
    Varga(30, "D30 Trimshamsa", "Misfortunes"), Varga(40, "D40 Khavedamsa", "Maternal legacy"), Varga(45, "D45 Akshavedamsa", "Paternal legacy"),
    Varga(60, "D60 Shashtiamsa", "Past-life karma"),
)

private fun isOdd(sign: Int) = sign % 2 == 0 // Aries (0) is an odd sign
private fun element(sign: Int) = sign % 4     // 0 fire, 1 earth, 2 air, 3 water
private fun quality(sign: Int) = sign % 3     // 0 movable, 1 fixed, 2 dual

/** Sign (0-11) a longitude falls in for varga `n`. */
fun vargaSign(lon: Double, n: Int): Int {
    val l = norm(lon)
    val s = floor(l / 30).toInt()
    val d = l - s * 30
    fun at(start: Int, k: Int) = (start + k) % 12
    return when (n) {
        1 -> s
        2 -> if (isOdd(s) == (d < 15)) 4 else 3
        3 -> at(s, 4 * floor(d / 10).toInt())
        4 -> at(s, 3 * floor(d / 7.5).toInt())
        7 -> at(if (isOdd(s)) s else s + 6, floor((d * 7) / 30).toInt())
        9 -> at(listOf(0, 9, 6, 3)[element(s)], floor((d * 9) / 30).toInt())
        10 -> at(if (isOdd(s)) s else s + 8, floor(d / 3).toInt())
        12 -> at(s, floor(d / 2.5).toInt())
        16 -> at(listOf(0, 4, 8)[quality(s)], floor((d * 16) / 30).toInt())
        20 -> at(listOf(0, 8, 4)[quality(s)], floor(d / 1.5).toInt())
        24 -> at(if (isOdd(s)) 4 else 3, floor(d / 1.25).toInt())
        27 -> at(listOf(0, 3, 6, 9)[element(s)], floor((d * 27) / 30).toInt())
        30 -> {
            val odd = listOf(5 to 0, 10 to 10, 18 to 8, 25 to 2, 30 to 6)
            val even = listOf(5 to 1, 12 to 5, 20 to 11, 25 to 9, 30 to 7)
            (if (isOdd(s)) odd else even).first { d < it.first }.second
        }
        40 -> at(if (isOdd(s)) 0 else 6, floor(d / 0.75).toInt())
        45 -> at(listOf(0, 4, 8)[quality(s)], floor((d * 45) / 30).toInt())
        60 -> at(s, floor(d * 2).toInt())
        else -> s
    }
}

/** A chart of the same shape, with every point moved to its sign in varga `n`. */
fun vargaChart(chart: Chart, n: Int): Chart {
    if (n == 1) return chart
    val ascSign = vargaSign(chart.asc.lon, n)
    fun move(p: Position) = makePosition(p.id, vargaSign(p.lon, n) * 30 + 1.0, ascSign, p.retro, p.overridden)
    val planets = LinkedHashMap<String, Position>()
    for (id in PLANET_IDS) planets[id] = move(chart.planets.getValue(id))
    return chart.copy(asc = move(chart.asc), planets = planets)
}

/* ---------- Houses, lordship and aspects ---------- */

private val ASPECTS = mapOf("Ma" to listOf(4, 7, 8), "Ju" to listOf(5, 7, 9), "Sa" to listOf(3, 7, 10))
private fun aspectsOf(id: String) = ASPECTS[id] ?: listOf(7)

data class HouseInfo(val house: Int, val sign: Int, val lord: String, val lordHouse: Int, val occupants: List<String>, val aspects: List<String>)

fun houses(chart: Chart): List<HouseInfo> = List(12) { i ->
    val house = i + 1
    val sign = (chart.asc.sign + i) % 12
    val lord = SIGN_LORDS[sign]
    val occupants = PLANET_IDS.filter { chart.planets.getValue(it).house == house }
    // A planet in house x with an aspect of k looks at house x + k - 1.
    val aspects = PLANET_IDS.filter { id ->
        id != "Ra" && id != "Ke" && chart.planets.getValue(id).house != house &&
            aspectsOf(id).any { k -> ((chart.planets.getValue(id).house + k - 2) % 12) + 1 == house }
    }
    HouseInfo(house, sign, lord, chart.planets.getValue(lord).house, occupants, aspects)
}

/* ---------- Ashtakavarga ---------- */

val BAV_IDS = listOf("Su", "Mo", "Ma", "Me", "Ju", "Ve", "Sa")

class Ashtakavarga(val bav: Map<String, List<Int>>, val sav: List<Int>)

fun ashtakavarga(chart: Chart): Ashtakavarga {
    val bav = LinkedHashMap<String, List<Int>>()
    for (target in BAV_IDS) {
        val points = IntArray(12)
        for ((from, list) in BAV.getValue(target)) {
            val base = if (from == "As") chart.asc.sign else chart.planets.getValue(from).sign
            for (h in list) points[(base + h - 1) % 12]++
        }
        bav[target] = points.toList()
    }
    val sav = List(12) { s -> BAV_IDS.sumOf { bav.getValue(it)[s] } }
    return Ashtakavarga(bav, sav)
}

/* ---------- Yogas and doshas (classical definitions only) ---------- */

data class Yoga(val name: String, val kind: String, val why: String, val meaning: String) // kind: yoga | dosha

private val KENDRA = listOf(1, 4, 7, 10)
private fun fromMoon(chart: Chart, p: Position) = ((p.sign - chart.planets.getValue("Mo").sign + 12) % 12) + 1

fun yogas(chart: Chart): List<Yoga> {
    val p = chart.planets
    val out = mutableListOf<Yoga>()
    fun add(name: String, kind: String, why: String, meaning: String) { out += Yoga(name, kind, why, meaning) }
    fun P(id: String) = p.getValue(id)
    fun own(id: String) = SIGN_LORDS[P(id).sign] == id
    fun exalted(id: String) = P(id).sign == EXALT.getValue(id)
    fun lordOf(h: Int) = SIGN_LORDS[(chart.asc.sign + h - 1) % 12]
    val short = { id: String -> planetShort(id) }

    if (fromMoon(chart, P("Ju")) in KENDRA) add("Gaja Kesari Yoga", "yoga", "Jupiter is in the ${fromMoon(chart, P("Ju"))}th house from the Moon, a kendra.", "Traditionally linked with good reputation, wisdom and lasting support.")
    if (P("Su").sign == P("Me").sign) add("Budhaditya Yoga", "yoga", "Sun and Mercury share ${SIGNS[P("Su").sign]}.", "Traditionally linked with sharp intellect and communication.")
    if (P("Mo").sign == P("Ma").sign) add("Chandra-Mangal Yoga", "yoga", "Moon and Mars share ${SIGNS[P("Mo").sign]}.", "Traditionally linked with earning drive and enterprise.")
    val mahapurusha = listOf(
        Triple("Ma", "Ruchaka", "courage and command"), Triple("Me", "Bhadra", "intellect and speech"), Triple("Ju", "Hamsa", "wisdom and good conduct"),
        Triple("Ve", "Malavya", "comfort, art and relationships"), Triple("Sa", "Shasha", "discipline and authority"),
    )
    for ((id, name, theme) in mahapurusha) {
        if ((own(id) || exalted(id)) && P(id).house in KENDRA) {
            add("$name Yoga (Pancha Mahapurusha)", "yoga", "${short(id)} is ${if (exalted(id)) "exalted" else "in its own sign"} in ${SIGNS[P(id).sign]}, house ${P(id).house}, a kendra.", "Traditionally linked with $theme.")
        }
    }
    // Moon-based yogas, with Sun, Rahu and Ketu excluded.
    val bodies = listOf("Ma", "Me", "Ju", "Ve", "Sa")
    val second = bodies.filter { fromMoon(chart, P(it)) == 2 }
    val twelfth = bodies.filter { fromMoon(chart, P(it)) == 12 }
    val withMoon = bodies.filter { P(it).sign == P("Mo").sign }
    if (second.isNotEmpty() && twelfth.isNotEmpty()) add("Dhurdhura Yoga", "yoga", "${second.joinToString(", ") { short(it) }} in the 2nd and ${twelfth.joinToString(", ") { short(it) }} in the 12th from the Moon.", "Traditionally linked with comfort and generosity.")
    else if (second.isNotEmpty()) add("Sunapha Yoga", "yoga", "${second.joinToString(", ") { short(it) }} in the 2nd from the Moon.", "Traditionally linked with self-earned wealth.")
    else if (twelfth.isNotEmpty()) add("Anapha Yoga", "yoga", "${twelfth.joinToString(", ") { short(it) }} in the 12th from the Moon.", "Traditionally linked with good health and a pleasant nature.")
    else if (withMoon.isEmpty()) {
        val cancelled = P("Mo").house in KENDRA || bodies.any { fromMoon(chart, P(it)) in KENDRA }
        add(
            "Kemadruma Yoga", if (cancelled) "yoga" else "dosha",
            "No planet (other than Sun and nodes) sits with, before or after the Moon.${if (cancelled) " It is cancelled here because the Moon or a planet stands in a kendra." else ""}",
            if (cancelled) "Cancelled, so the traditional effect is not applied." else "Traditionally linked with periods of isolation or instability, to be read with the whole chart.",
        )
    }
    if (listOf("Ju", "Ve", "Me").any { P(it).house == 10 }) add("Amala Yoga", "yoga", "A natural benefic stands in the 10th house.", "Traditionally linked with a lasting good name.")

    // Lordship based combinations.
    val seven = PLANET_IDS.take(7)
    fun lordsHouses(id: String) = (1..12).filter { lordOf(it) == id }
    for (id in seven) {
        val hs = lordsHouses(id)
        if (hs.any { it in listOf(4, 7, 10) } && hs.any { it in listOf(5, 9) }) add("Yogakaraka ${short(id)}", "yoga", "${short(id)} rules houses ${hs.joinToString(" and ")}, a kendra and a trikona together.", "Traditionally the most helpful planet for this Lagna.")
    }
    fun pair(hA: Int, hB: Int) = lordOf(hA) != lordOf(hB) && P(lordOf(hA)).sign == P(lordOf(hB)).sign
    for (k in listOf(4, 7, 10)) for (t in listOf(5, 9)) if (pair(k, t)) add("Raja Yoga (${k}th and ${t}th lords)", "yoga", "Lords of house $k (${short(lordOf(k))}) and house $t (${short(lordOf(t))}) are together in ${SIGNS[P(lordOf(k)).sign]}.", "Traditionally linked with status and recognition.")
    if (pair(2, 11)) add("Dhana Yoga", "yoga", "Lords of house 2 and 11 are together in ${SIGNS[P(lordOf(2)).sign]}.", "Traditionally linked with income and savings.")
    if (pair(5, 9)) add("Dhana Yoga (5th and 9th lords)", "yoga", "Lords of house 5 and 9 are together in ${SIGNS[P(lordOf(5)).sign]}.", "Traditionally linked with fortune and merit.")
    for ((h, name) in listOf(6 to "Harsha", 8 to "Sarala", 12 to "Vimala")) {
        if (P(lordOf(h)).house in listOf(6, 8, 12)) add("$name Vipareeta Raja Yoga", "yoga", "Lord of house $h (${short(lordOf(h))}) is placed in house ${P(lordOf(h)).house}.", "Traditionally linked with gain after difficulty.")
    }
    for (id in seven) {
        if (P(id).sign == (EXALT.getValue(id) + 6) % 12) {
            val dispositor = SIGN_LORDS[P(id).sign]
            if (P(dispositor).house in KENDRA || fromMoon(chart, P(dispositor)) in KENDRA) {
                add("Neecha Bhanga (${short(id)})", "yoga", "${short(id)} is debilitated, but its sign lord ${short(dispositor)} stands in a kendra from the Lagna or Moon.", "The weakness of the debilitation is traditionally cancelled.")
            }
        }
    }

    // Doshas.
    fun together(a: String, b: String) = P(a).sign == P(b).sign
    if (together("Ju", "Ra")) add("Guru Chandal Yoga", "dosha", "Jupiter and Rahu share ${SIGNS[P("Ju").sign]}.", "Traditionally read as a clouding of judgement, to be weighed with the whole chart.")
    if (together("Su", "Ra") || together("Su", "Ke") || together("Mo", "Ra") || together("Mo", "Ke")) add("Grahan Dosha", "dosha", "The Sun or Moon is in the same sign as Rahu or Ketu.", "Traditionally linked with confidence or emotional fluctuation.")
    if (together("Ma", "Ra")) add("Angarak Dosha", "dosha", "Mars and Rahu share ${SIGNS[P("Ma").sign]}.", "Traditionally linked with temper and impulsive action.")
    if (together("Sa", "Ra")) add("Shrapit Dosha", "dosha", "Saturn and Rahu share ${SIGNS[P("Sa").sign]}.", "Traditionally linked with delays and karmic lessons.")
    val rahu = P("Ra").lon
    val arc = seven.map { norm(P(it).lon - rahu) }
    if (arc.all { it < 180 } || arc.all { it > 180 }) {
        add("Kaal Sarp Dosha (${KAAL_SARP[P("Ra").house - 1]})", "dosha", "All seven planets lie on one side of the Rahu to Ketu axis, with Rahu in house ${P("Ra").house}.", "Traditionally linked with sudden turns of fortune. Definitions differ, so treat it as a pointer rather than a verdict.")
    }
    return out
}

/* ---------- Transits ---------- */

data class Transit(val id: String, val sign: Int, val degree: Double, val retro: Boolean, val fromMoon: Int, val fromLagna: Int)

fun transits(chart: Chart, at: Long): List<Transit> {
    val half = 12 * HOUR_MS
    return PLANET_IDS.map { id ->
        val lon = siderealLongitude(id, at)
        var retro = id == "Ra" || id == "Ke"
        if (!retro && id != "Su" && id != "Mo") retro = norm(siderealLongitude(id, at + half) - siderealLongitude(id, at - half)) > 180
        val sign = floor(lon / 30).toInt()
        Transit(id, sign, lon - sign * 30, retro, ((sign - chart.planets.getValue("Mo").sign + 12) % 12) + 1, ((sign - chart.asc.sign + 12) % 12) + 1)
    }
}

data class SadeSati(val phase: String, val text: String) // none rising peak setting dhaiya4 dhaiya8

fun sadeSati(chart: Chart, saturnSign: Int): SadeSati {
    val h = ((saturnSign - chart.planets.getValue("Mo").sign + 12) % 12) + 1
    val moon = SIGNS[chart.planets.getValue("Mo").sign]
    return when (h) {
        12 -> SadeSati("rising", "Saturn is in ${SIGNS[saturnSign]}, the 12th from your Moon sign ($moon). The first phase of Sade Sati.")
        1 -> SadeSati("peak", "Saturn is in ${SIGNS[saturnSign]}, over your Moon sign. The middle phase of Sade Sati.")
        2 -> SadeSati("setting", "Saturn is in ${SIGNS[saturnSign]}, the 2nd from your Moon sign ($moon). The last phase of Sade Sati.")
        4 -> SadeSati("dhaiya4", "Saturn is in the 4th from your Moon sign (Kantaka Shani, a Dhaiya).")
        8 -> SadeSati("dhaiya8", "Saturn is in the 8th from your Moon sign (Ashtama Shani, a Dhaiya).")
        else -> SadeSati("none", "Saturn is in ${SIGNS[saturnSign]}, the ${h}th from your Moon sign ($moon). No Sade Sati or Dhaiya is running.")
    }
}
