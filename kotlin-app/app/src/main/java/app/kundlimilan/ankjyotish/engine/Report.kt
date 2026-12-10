package app.kundlimilan.ankjyotish.engine

import app.kundlimilan.ankjyotish.data.*

class Person(val input: BirthInput, val chart: Chart)
class MatchReport(val a: Person, val b: Person, val match: Match, val now: Long)

fun firstName(p: Person) = p.input.name.trim().split(Regex("\\s+")).first()

private val MONTHS = listOf("Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec")

fun birthLine(p: Person): String {
    val i = p.input
    val pad = { n: Int -> n.toString().padStart(2, '0') }
    val time = if (i.unknownTime) "12:00 PM (time unknown)" else "${pad(i.hour)}:${pad(i.minute)} ${i.meridiem}"
    return "${i.day} ${MONTHS[i.month - 1]} ${i.year}, $time, ${i.place} (${formatOffset(p.chart.offset)})"
}

fun hasOverrides(p: Person): Boolean {
    val o = p.input.overrides
    return o.points.isNotEmpty() || o.moonNakshatra != null || o.moonPada != null
}

/** Bhakoot or Nadi scored 0: is there a classical exception? Returns "none", "cancelled" or "active". */
fun openDosha(r: MatchReport, key: String): String {
    val k = r.match.kootas.first { it.key == key }
    if (k.score > 0) return "none"
    if (key == "bhakoot") return if (lordsFriendly(r.a.chart.planets.getValue("Mo").sign, r.b.chart.planets.getValue("Mo").sign)) "cancelled" else "active"
    return if (k.note?.startsWith("Exception") == true) "cancelled" else "active"
}

class Synthesis(val summary: String, val strengths: List<String>, val watch: List<String>)

fun synthesis(r: MatchReport): Synthesis {
    val m = r.match
    val strengths = m.kootas.filter { it.score / it.max >= 0.75 }.map { "${it.name} (${it.theme.lowercase()})" }
    val watch = m.kootas.filter { it.score / it.max < 0.5 }.map { "${it.name} (${it.theme.lowercase()})" }.toMutableList()
    val mp = manglikPair(manglik(r.a.chart), manglik(r.b.chart))
    if (mp.tone != "good") watch += "Manglik balance"
    fun list(x: List<String>) = if (x.size < 2) x.joinToString("") else "${x.dropLast(1).joinToString(", ")} and ${x.last()}"
    var summary = "${firstName(r.a)} and ${firstName(r.b)} score ${fmt(m.total)} of 36 Gunas, ${if (m.total >= 18) "at or above" else "below"} the traditional minimum of 18. "
    summary += if (strengths.isNotEmpty()) "The strongest areas are ${list(strengths.take(3))}. " else "No Koota stands out as a clear strength. "
    summary += if (watch.isNotEmpty()) "Give attention to ${list(watch)}. " else "No major watch-outs appear in these checks. "
    val active = listOf("nadi", "bhakoot").filter { openDosha(r, it) == "active" }
    if (active.isNotEmpty()) summary += "${active.joinToString(" and ") { if (it == "nadi") "Nadi" else "Bhakoot" }} Dosha has no exception here, so a detailed reading is advised even if the total looks comfortable. "
    summary += mp.verdict
    return Synthesis(summary, strengths, watch)
}

fun guidance(r: MatchReport): List<String> {
    fun low(key: String): Boolean { val k = r.match.kootas.first { it.key == key }; return k.score / k.max < 0.5 }
    val tips = listOf(
        "maitri" to "Your thinking styles may differ. Agree on how you make big decisions, and put money and family plans in writing.",
        "gana" to "Temperaments differ. Decide in advance how to pause an argument and when to return to it.",
        "bhakoot" to "Talk openly about finances, family duties and where you want to live.",
        "nadi" to "Consider routine pre-marital health and genetic screening with a doctor. A Nadi score is not a medical test.",
        "yoni" to "Discuss comfort, affection and personal space honestly.",
        "tara" to "Support each other’s health routines and plan for stressful periods.",
        "vashya" to "Share leadership by area so that neither partner feels managed.",
        "varna" to "Make respect explicit: acknowledge each other’s work and values.",
    )
    return tips.filter { low(it.first) }.map { it.second } +
        "Use this report as a conversation starter. Shared values, consent, communication and respect matter more than any score."
}

fun summaryText(r: MatchReport): String {
    fun person(label: String, p: Person): String {
        val m = p.chart.planets.getValue("Mo")
        val mg = manglik(p.chart)
        return listOf(
            "$label: ${p.input.name.trim()}",
            "  Born: ${birthLine(p)}",
            "  Rashi: ${SIGNS[m.sign]} | Nakshatra: ${NAKSHATRAS[m.nakshatra]} pada ${m.pada}",
            "  Lagna: ${SIGNS[p.chart.asc.sign]} ${formatDegree(p.chart.asc.degree)}",
            "  Manglik: ${mg.level}${if (mg.cancellations.isNotEmpty()) " (cancellation applies)" else ""}",
            if (hasOverrides(p)) "  Note: manual Janampatri overrides applied" else "",
        ).filter { it.isNotEmpty() }.joinToString("\n")
    }
    val venus = crossHarmony(r.a.chart.planets.getValue("Ve").sign, r.b.chart.planets.getValue("Ve").sign)
    return (listOf(
        "KUNDLI MILAN: ASHTAKOOT SUMMARY (Lahiri ayanamsa)", "", person("Person A", r.a), "", person("Person B", r.b), "",
        "TOTAL: ${fmt(r.match.total)} / 36 (${r.match.tier.label}: ${r.match.tier.english})",
    ) + r.match.kootas.map { "  ${it.name.padEnd(13)} ${fmt(it.score)} / ${it.max}" } + listOf(
        "", synthesis(r).summary,
        "Venus harmony: ${venus.axis} (${venus.text}). 7th house: A ${seventhHouse(r.a.chart).rating}, B ${seventhHouse(r.b.chart).rating}.",
        "", "For guidance only. Please consult a qualified astrologer before major decisions.",
    )).joinToString("\n")
}
