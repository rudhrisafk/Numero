package app.kundlimilan.ankjyotish.ui

import androidx.compose.foundation.layout.*
import androidx.compose.runtime.*
import androidx.compose.ui.Modifier
import androidx.compose.ui.unit.dp
import app.kundlimilan.ankjyotish.data.*
import app.kundlimilan.ankjyotish.engine.*
import java.time.Instant
import java.time.ZoneId

@Composable
fun JanamScreen(p: BirthInput, cities: CityIndex?, onChange: (BirthInput) -> Unit, person: Person?, now: Long, onCalc: (Boolean) -> Unit) {
    var showErrors by remember { mutableStateOf(false) }
    Column(Modifier.fillMaxWidth().padding(16.dp), verticalArrangement = Arrangement.spacedBy(14.dp)) {
        Hero("One birth chart. Every detail an astrologer needs.", "Divisional charts D1 to D60, full Vimshottari table, Ashtakavarga, yogas, doshas, houses, transits, Sade Sati and remedies.")
        PersonForm("J", p, cities, showErrors, onChange)
        Row(horizontalArrangement = Arrangement.spacedBy(10.dp)) {
            PrimaryButton("Generate kundli", Modifier.weight(1f)) { showErrors = true; if (validateInput(p).isEmpty()) onCalc(false) }
            GhostButton("Sample") { showErrors = false; onCalc(true) }
        }
        if (person != null) JanamResult(person, now)
        Disclaimer()
    }
}

private val HOUSE_MEANING = listOf(
    "Self, body, temperament", "Wealth, speech, family", "Courage, siblings, effort", "Home, mother, comfort", "Children, intellect, merit",
    "Debts, enemies, health, service", "Marriage, partnerships", "Longevity, transformation", "Fortune, dharma, father", "Career, status, action",
    "Gains, friends, networks", "Loss, rest, foreign, moksha",
)
private val WEEKDAYS = listOf("Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday")

@Composable
fun JanamResult(p: Person, now: Long) {
    var tab by remember { mutableIntStateOf(0) }
    val labels = listOf("Summary", "Planets", "Charts", "Houses", "Dasha", "Yogas", "Ashtakavarga", "Transits", "Remedies")
    Column(verticalArrangement = Arrangement.spacedBy(12.dp)) {
        TabStrip(labels, tab) { tab = it }
        when (tab) {
            0 -> JanamSummary(p)
            1 -> AppCard { H3("Planetary positions"); PlanetTable(p.chart) }
            2 -> JanamCharts(p)
            3 -> JanamHouses(p)
            4 -> JanamDasha(p, now)
            5 -> JanamYogas(p)
            6 -> JanamAshtakavarga(p)
            7 -> JanamTransits(p, now)
            else -> JanamRemedies()
        }
    }
}

@Composable
private fun JanamSummary(p: Person) {
    val chart = p.chart; val input = p.input
    val moon = chart.planets.getValue("Mo"); val nak = moon.nakshatra; val asc = chart.asc
    val weekday = WEEKDAYS[java.time.LocalDate.of(input.year, input.month, input.day).dayOfWeek.value % 7]
    val lagnaLord = SIGN_LORDS[asc.sign]
    val facts = listOf(
        "Lagna (Ascendant)" to "${SIGNS[asc.sign]} (${SIGNS_SA[asc.sign]}) ${formatDegree(asc.degree)}",
        "Lagna lord" to "${planetShort(lagnaLord)} in house ${chart.planets.getValue(lagnaLord).house}",
        "Rashi (Moon sign)" to "${SIGNS[moon.sign]} (${SIGNS_SA[moon.sign]})", "Rashi lord" to planetShort(SIGN_LORDS[moon.sign]),
        "Janma Nakshatra" to "${NAKSHATRAS[nak]}, pada ${moon.pada}", "Nakshatra lord" to planetShort(NAK_LORDS[nak % 9]),
        "Nakshatra deity" to NAK_DEITY[nak], "Nakshatra symbol" to NAK_SYMBOL[nak],
        "Name syllables for this pada" to NAK_SYLLABLES[nak].joinToString(" · "), "Weekday of birth" to weekday,
        "Tithi" to chart.panchang.tithi, "Yoga" to chart.panchang.yoga, "Karana" to chart.panchang.karana,
        "Sun sign (sidereal)" to SIGNS[chart.planets.getValue("Su").sign], "Moon sign element" to ELEMENTS[moon.sign % 4], "Moon sign quality" to QUALITIES[moon.sign % 3],
        "Varna" to VARNAS[SIGN_VARNA[moon.sign]], "Vashya" to VASHYAS[vashyaOf(moon.sign, moon.degree)], "Yoni" to YONIS[NAKSHATRA_YONI[nak]],
        "Gana" to GANAS[NAKSHATRA_GANA[nak]], "Nadi" to NADIS[NAKSHATRA_NADI[nak]], "Manglik" to manglik(chart).level,
        "Ayanamsa (Lahiri)" to formatDegree(chart.ayanamsa), "Julian day" to "%.5f".format(chart.julianDay),
    )
    AppCard {
        H3("Birth summary for ${input.name}")
        Muted(birthLine(p))
        facts.forEach { (k, v) -> KeyValue(k, v) }
        Muted("Whole-sign houses, Lahiri ayanamsa, mean lunar node. Tithi, Yoga and Karana are from the birth moment; Vara is the calendar weekday, not sunrise based.")
    }
}

@Composable
private fun JanamCharts(p: Person) {
    var vi by remember { mutableIntStateOf(0) }
    var south by remember { mutableIntStateOf(0) }
    val v = VARGAS[vi]
    val chart = remember(p, vi) { vargaChart(p.chart, v.n) }
    AppCard {
        Dropdown("Divisional chart", "${v.name} · ${v.area}", VARGAS.indices.toList(), { "${VARGAS[it].name} · ${VARGAS[it].area}" }) { vi = it }
        Segmented(listOf("North", "South"), south) { south = it }
        KundliChart(chart, south == 1, "${p.input.name} ${v.name}")
        Muted("${v.name}: ${v.area}. Lagna in this chart: ${SIGNS[chart.asc.sign]}.")
    }
    if (v.n != 1) AppCard { H3("${v.name} positions"); PlanetTable(chart) }
}

@Composable
private fun JanamHouses(p: Person) {
    houses(p.chart).forEach { h ->
        AppCard {
            H3("House ${h.house} · ${SIGNS[h.sign]}")
            Muted(HOUSE_MEANING[h.house - 1])
            Body("Lord ${planetShort(h.lord)} in house ${h.lordHouse}")
            Body("Occupants: ${if (h.occupants.isEmpty()) "none" else h.occupants.joinToString(", ") { planetShort(it) }}")
            if (h.aspects.isNotEmpty()) Body("Aspected by: ${h.aspects.joinToString(", ") { planetShort(it) }}")
        }
    }
}

@Composable
private fun JanamDasha(p: Person, now: Long) {
    DashaCard(p, now)
    val moon = p.chart.planets.getValue("Mo")
    val cur = dashaAt(moon.lon, p.chart.utc, now)
    val table = dashaTable(moon.lon, p.chart.utc)
    val maha = table.periods.firstOrNull { cur != null && it.lord == cur.maha && it.end >= now }
    if (maha != null) {
        AppCard {
            H3("${planetShort(maha.lord)} Mahadasha: Antardashas")
            SimpleTable(
                listOf("Antardasha", "From", "To"),
                maha.antars.map { listOf(planetShort(it.lord), dateStr(it.start), dateStr(it.end)) },
                listOf(110.dp, 120.dp, 120.dp),
            )
        }
        val antar = maha.antars.firstOrNull { it.end >= now }
        if (antar != null) AppCard {
            H3("Pratyantar inside ${planetShort(antar.lord)} Antardasha")
            SimpleTable(
                listOf("Pratyantar", "From", "To"),
                pratyantars(antar).map { listOf(planetShort(it.lord), dateStr(it.start), dateStr(it.end)) },
                listOf(110.dp, 120.dp, 120.dp),
            )
        }
    }
}

@Composable
private fun JanamYogas(p: Person) {
    val list = yogas(p.chart)
    if (list.isEmpty()) AppCard { Body("No classical yoga or dosha from the checked list was found.") }
    list.forEach { y ->
        AppCard {
            Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween) {
                H3(y.name)
                Badge(if (y.kind == "yoga") "Yoga" else "Dosha", if (y.kind == "yoga") palette.good else palette.saffron)
            }
            Body(y.why)
            Muted(y.meaning)
        }
    }
    val m = manglik(p.chart)
    AppCard {
        H3("Manglik: ${m.level}")
        m.refs.forEach { Muted("Mars from ${it.from}: house ${it.house}${if (it.active) " (Manglik position)" else ""}") }
        m.cancellations.forEach { Body("✓ $it") }
    }
}

@Composable
private fun JanamAshtakavarga(p: Person) {
    val av = ashtakavarga(p.chart)
    AppCard {
        H3("Sarvashtakavarga (total points per sign)")
        SimpleTable(
            listOf("Sign", "Pts"),
            SIGNS.indices.map { listOf("${it + 1} ${SIGNS[it]}", av.sav[it].toString()) },
            listOf(150.dp, 60.dp),
        )
        Muted("Total ${av.sav.sum()} points. Signs with 28 or more are traditionally considered strong.")
    }
    AppCard {
        H3("Bhinnashtakavarga")
        SimpleTable(
            listOf("Sign") + BAV_IDS.map { planetShort(it) },
            SIGNS.indices.map { s -> listOf(SIGNS[s].take(3)) + BAV_IDS.map { av.bav.getValue(it)[s].toString() } },
            listOf(60.dp) + List(7) { 62.dp },
        )
    }
}

@Composable
private fun JanamTransits(p: Person, now: Long) {
    val list = transits(p.chart, now)
    val saturn = list.first { it.id == "Sa" }
    val ss = sadeSati(p.chart, saturn.sign)
    AppCard {
        H3("Sade Sati and Dhaiya")
        WarnBox(ss.text, if (ss.phase == "none") "good" else "warn")
    }
    AppCard {
        val d = Instant.ofEpochMilli(now).atZone(ZoneId.systemDefault()).toLocalDate()
        H3("Transits on ${dateStr(now)}")
        SimpleTable(
            listOf("Graha", "Sign", "Degree", "From Moon", "From Lagna"),
            list.map { listOf(planetShort(it.id) + if (it.retro) " (R)" else "", SIGNS[it.sign], formatDegree(it.degree), it.fromMoon.toString(), it.fromLagna.toString()) },
            listOf(90.dp, 100.dp, 84.dp, 84.dp, 84.dp),
        )
        Muted("Positions for ${d.dayOfMonth}/${d.monthValue}/${d.year}, sidereal, Lahiri.")
    }
}

@Composable
private fun JanamRemedies() {
    AppCard { Muted("Traditional associations only. They are customs, not medical or financial advice.") }
    PLANET_IDS.forEach { id ->
        val r = REMEDY.getValue(id)
        AppCard {
            H3(PLANET_NAMES.getValue(id))
            KeyValue("Gem", r.gem); KeyValue("Day", r.day); KeyValue("Colour", r.colour); KeyValue("Mantra", r.mantra)
        }
    }
}
