package app.kundlimilan.ankjyotish.ui

import android.content.Intent
import androidx.compose.foundation.layout.*
import androidx.compose.runtime.*
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.unit.dp
import app.kundlimilan.ankjyotish.data.*
import app.kundlimilan.ankjyotish.engine.*

@Composable
fun MatchScreen(a: BirthInput, b: BirthInput, cities: CityIndex?, onA: (BirthInput) -> Unit, onB: (BirthInput) -> Unit, result: MatchReport?, onCalc: (Boolean) -> Unit) {
    var showErrors by remember { mutableStateOf(false) }
    Column(Modifier.fillMaxWidth().padding(16.dp), verticalArrangement = Arrangement.spacedBy(14.dp)) {
        Hero("Two charts. Thirty-six gunas. Every point explained.", "Ashtakoot Guna Milan from real planetary positions, with Manglik analysis, birth charts and a report you can share.")
        PersonForm("A", a, cities, showErrors, onA)
        PersonForm("B", b, cities, showErrors, onB)
        Row(horizontalArrangement = Arrangement.spacedBy(10.dp)) {
            PrimaryButton("Calculate match", Modifier.weight(1f)) {
                showErrors = true
                if (validateInput(a).isEmpty() && validateInput(b).isEmpty()) onCalc(false)
            }
            GhostButton("Sample") { showErrors = false; onCalc(true) }
        }
        if (result != null) MatchResult(result)
        Disclaimer()
    }
}

@Composable
fun Hero(title: String, sub: String) {
    Column(Modifier.padding(vertical = 8.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
        androidx.compose.material3.Text(title, style = androidx.compose.material3.MaterialTheme.typography.headlineMedium, color = palette.ink)
        Muted(sub)
    }
}

@Composable
fun Disclaimer() = Muted("For guidance only. Please consult a qualified astrologer before major decisions.")

@Composable
fun MatchResult(r: MatchReport) {
    var tab by remember { mutableIntStateOf(0) }
    val context = LocalContext.current
    Column(verticalArrangement = Arrangement.spacedBy(12.dp)) {
        TabStrip(listOf("Overview", "Kootas", "Insights", "Charts", "Dasha"), tab) { tab = it }
        when (tab) {
            0 -> MatchOverview(r) {
                context.startActivity(Intent.createChooser(Intent(Intent.ACTION_SEND).apply { type = "text/plain"; putExtra(Intent.EXTRA_TEXT, summaryText(r)) }, "Share summary"))
            }
            1 -> KootaList(r)
            2 -> MatchInsights(r)
            3 -> MatchCharts(r)
            else -> MatchDasha(r)
        }
    }
}

@Composable
private fun MatchOverview(r: MatchReport, onShare: () -> Unit) {
    val tone = toneColor(r.match.tier.tone)
    val s = synthesis(r)
    val mp = manglikPair(manglik(r.a.chart), manglik(r.b.chart))
    AppCard {
        Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.Center) { ScoreGauge(r.match.total, 36, tone) }
        Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.Center) { Badge("${r.match.tier.label} · ${r.match.tier.english}", tone) }
        Body(s.summary)
        if (r.match.total < 18) WarnBox("Below the traditional minimum of 18 Gunas.", "warn")
    }
    AppCard {
        H3("Manglik balance")
        WarnBox(mp.verdict, mp.tone)
    }
    if (s.strengths.isNotEmpty()) AppCard { H3("Strengths"); s.strengths.forEach { Body("• $it") } }
    if (s.watch.isNotEmpty()) AppCard { H3("Watch-outs"); s.watch.forEach { Body("• $it") } }
    AppCard { H3("Guidance"); guidance(r).forEach { Body("• $it") } }
    GhostButton("Share summary", Modifier.fillMaxWidth(), onShare)
}

@Composable
private fun KootaList(r: MatchReport) {
    r.match.kootas.forEach { k ->
        val frac = (k.score / k.max).toFloat()
        val c = if (frac >= .75f) palette.good else if (frac >= .5f) palette.saffron else palette.bad
        AppCard {
            Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween) {
                H3(k.name)
                Badge("${fmt(k.score)} / ${k.max}", c)
            }
            Muted(k.theme)
            ProgressBar(frac, c)
            Body("A: ${k.a}")
            Body("B: ${k.b}")
            Muted(k.why)
            k.note?.let { WarnBox(it, if (it.startsWith("No ")) "bad" else "good") }
        }
    }
}

@Composable
private fun MatchInsights(r: MatchReport) {
    listOf("Partner A" to r.a, "Partner B" to r.b).forEach { (label, p) ->
        val m = manglik(p.chart)
        val h = seventhHouse(p.chart)
        AppCard {
            H3("$label · ${p.input.name.trim()}")
            KeyValue("Manglik", m.level)
            m.refs.forEach { Muted("Mars from ${it.from}: house ${it.house}${if (it.active) " (Manglik position)" else ""}") }
            m.cancellations.forEach { Body("✓ $it") }
            KeyValue("7th house", "${SIGNS[h.sign]} · lord ${planetShort(h.lord)} in house ${h.lordHouse} · ${h.rating}")
            h.supports.forEach { Body("＋ $it") }
            h.cautions.forEach { Body("− $it") }
        }
    }
    val venus = crossHarmony(r.a.chart.planets.getValue("Ve").sign, r.b.chart.planets.getValue("Ve").sign)
    val moon = crossHarmony(r.a.chart.planets.getValue("Mo").sign, r.b.chart.planets.getValue("Mo").sign)
    AppCard {
        H3("Cross harmony")
        KeyValue("Venus signs", "${venus.axis}: ${venus.text}")
        KeyValue("Moon signs", "${moon.axis}: ${moon.text}")
        listOf("nadi" to "Nadi", "bhakoot" to "Bhakoot").forEach { (key, name) ->
            when (openDosha(r, key)) {
                "none" -> KeyValue("$name Dosha", "Not present")
                "cancelled" -> KeyValue("$name Dosha", "Present, classical exception applies")
                else -> KeyValue("$name Dosha", "Present, no exception found")
            }
        }
    }
}

@Composable
private fun MatchCharts(r: MatchReport) {
    var who by remember { mutableIntStateOf(0) }
    var south by remember { mutableIntStateOf(0) }
    val p = if (who == 0) r.a else r.b
    AppCard {
        Row(horizontalArrangement = Arrangement.spacedBy(10.dp)) {
            Segmented(listOf("A", "B"), who) { who = it }
            Segmented(listOf("North", "South"), south) { south = it }
        }
        H3("${p.input.name.trim()} · Lagna ${SIGNS[p.chart.asc.sign]}")
        KundliChart(p.chart, south == 1, p.input.name)
    }
    AppCard {
        H3("Positions")
        PlanetTable(p.chart)
    }
}

@Composable
fun PlanetTable(chart: Chart) {
    val rows = (listOf(chart.asc) + PLANET_IDS.map { chart.planets.getValue(it) }).map { x ->
        listOf(
            if (x.id == "Asc") "Lagna" else planetShort(x.id), SIGNS[x.sign], formatDegree(x.degree),
            "${NAKSHATRAS[x.nakshatra]} ${x.pada}", x.house.toString(),
            listOfNotNull(if (x.id == "Asc") null else dignity(x).takeIf { it != "—" }, if (x.retro) "Retro" else null).joinToString(", ").ifEmpty { "—" },
        )
    }
    SimpleTable(listOf("Point", "Sign", "Degree", "Nakshatra", "House", "Status"), rows, listOf(72.dp, 92.dp, 84.dp, 140.dp, 56.dp, 110.dp))
}

@Composable
private fun MatchDasha(r: MatchReport) {
    listOf(r.a, r.b).forEach { p ->
        DashaCard(p, r.now)
    }
}

@Composable
fun DashaCard(p: Person, now: Long) {
    val moon = p.chart.planets.getValue("Mo")
    val cur = dashaAt(moon.lon, p.chart.utc, now)
    val table = dashaTable(moon.lon, p.chart.utc)
    AppCard {
        H3(p.input.name.trim())
        if (cur != null) {
            KeyValue("Running now", "${planetShort(cur.maha)} Mahadasha · ${planetShort(cur.antar)} Antardasha")
            Muted("Mahadasha ${range(cur.mahaStart, cur.mahaEnd)}; this Antardasha ends ${dateStr(cur.antarEnd)}")
        }
        Muted("Balance of ${planetShort(table.first)} dasha at birth: ${"%.1f".format(table.balanceYears)} years")
        SimpleTable(
            listOf("Mahadasha", "Years", "From", "To"),
            table.periods.map { listOf(planetShort(it.lord), it.years.toString(), dateStr(it.start), dateStr(it.end)) },
            listOf(100.dp, 60.dp, 110.dp, 110.dp),
        )
    }
}
