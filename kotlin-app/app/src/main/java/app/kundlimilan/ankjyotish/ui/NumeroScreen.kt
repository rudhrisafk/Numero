package app.kundlimilan.ankjyotish.ui

import androidx.compose.foundation.background
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.runtime.*
import androidx.compose.ui.Modifier
import androidx.compose.ui.unit.dp
import app.kundlimilan.ankjyotish.data.*
import app.kundlimilan.ankjyotish.engine.*

@Composable
fun NumeroScreen(input: NumeroInput, onChange: (NumeroInput) -> Unit, result: Numerology?, onCalc: (Boolean) -> Unit) {
    var showErrors by remember { mutableStateOf(false) }
    val errors = validateNumero(input)
    Column(Modifier.fillMaxWidth().padding(16.dp), verticalArrangement = Arrangement.spacedBy(14.dp)) {
        Hero("Your name. Your birth date. Your numbers.", "Lo Shu grid, core numbers, love, money, career and a nine-year road map.")
        AppCard {
            H3("Details")
            Field("Full name (English letters)", input.name, error = if (showErrors) errors["name"] else null) { onChange(input.copy(name = it.take(60))) }
            Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                Dropdown("Day", input.day.toString(), (1..31).toList(), { it.toString() }, Modifier.weight(1f)) { onChange(input.copy(day = it)) }
                Dropdown("Month", MONTH_NAMES[input.month - 1].take(3), (1..12).toList(), { MONTH_NAMES[it - 1] }, Modifier.weight(1.2f)) { onChange(input.copy(month = it)) }
                Dropdown("Year", input.year.toString(), (2100 downTo 1900).toList(), { it.toString() }, Modifier.weight(1.2f)) { onChange(input.copy(year = it)) }
            }
            if (showErrors) errors["date"]?.let { androidx.compose.material3.Text(it, color = palette.bad) }
            Muted("Gender (optional, used only for the Kua number)")
            Segmented(listOf("Not set", "Male", "Female"), when (input.gender) { "male" -> 1; "female" -> 2; else -> 0 }) {
                onChange(input.copy(gender = listOf("", "male", "female")[it]))
            }
        }
        Row(horizontalArrangement = Arrangement.spacedBy(10.dp)) {
            PrimaryButton("Reveal my numbers", Modifier.weight(1f)) { showErrors = true; if (errors.isEmpty()) onCalc(false) }
            GhostButton("Sample") { showErrors = false; onCalc(true) }
        }
        if (result != null) NumeroResult(result)
        Disclaimer()
    }
}

@Composable
private fun NumeroResult(n: Numerology) {
    var tab by remember { mutableIntStateOf(0) }
    Column(verticalArrangement = Arrangement.spacedBy(12.dp)) {
        TabStrip(listOf("Overview", "Lo Shu", "Name", "Cycles", "Lucky", "Tools"), tab) { tab = it }
        when (tab) {
            0 -> Overview(n)
            1 -> LoShu(n)
            2 -> NameTab(n)
            3 -> Cycles(n)
            4 -> LuckyTab(n)
            else -> ToolsTab(n)
        }
    }
}

@Composable
private fun NumberTile(label: String, value: Int) {
    val p = palette
    Column(
        Modifier.fillMaxWidth().padding(vertical = 4.dp), verticalArrangement = Arrangement.spacedBy(2.dp),
    ) {
        Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween) {
            Body(label)
            androidx.compose.material3.Text(value.toString(), style = androidx.compose.material3.MaterialTheme.typography.titleLarge, color = p.gold)
        }
        androidx.compose.material3.HorizontalDivider(color = p.hair)
    }
}

@Composable
private fun ProfileCard(title: String, num: Int) {
    val prof = NUMBERS[num] ?: return
    AppCard {
        H3("$title $num · ${prof.title}")
        Body(prof.nature)
        KeyValue("Strengths", prof.strengths); KeyValue("Watch", prof.watch); KeyValue("Love", prof.love)
        KeyValue("Money", prof.money); KeyValue("Career", prof.career); KeyValue("Wellbeing", prof.wellbeing)
    }
}

@Composable
private fun Overview(n: Numerology) {
    AppCard {
        H3("Core numbers for ${n.input.name.trim()}")
        NumberTile("Mulank (birth day)", n.mulank)
        NumberTile("Bhagyank (destiny)", n.bhagyank)
        NumberTile("Life path", n.lifePath)
        NumberTile("Expression (name)", n.expression)
        NumberTile("Soul urge (vowels)", n.soulUrge)
        NumberTile("Personality (consonants)", n.personality)
        NumberTile("Attitude", n.attitude)
        NumberTile("Maturity", n.maturity)
        NumberTile("Balance", n.balance)
        NumberTile("Chaldean name number", n.chaldeanValue)
        n.kua?.let { NumberTile("Kua", it) }
        Muted("Master numbers 11, 22 and 33 are kept where the system allows.")
    }
    ProfileCard("Mulank", n.mulank)
    if (n.bhagyank != n.mulank) ProfileCard("Bhagyank", n.bhagyank)
    if (n.lifePath != n.bhagyank && n.lifePath != n.mulank) ProfileCard("Life path", n.lifePath)
}

@Composable
private fun LoShu(n: Numerology) {
    val p = palette
    AppCard {
        H3("Lo Shu grid")
        for (r in 0 until 3) {
            Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                for (c in 0 until 3) {
                    val d = LOSHU[r * 3 + c]
                    val count = n.grid[d]
                    Box(Modifier.weight(1f).aspectRatio(1f)) {
                        Box(
                            Modifier.fillMaxSize().padding(2.dp).background(if (count > 0) p.gold.copy(alpha = .16f) else p.raised, RoundedCornerShape(12.dp)),
                            contentAlignment = androidx.compose.ui.Alignment.Center,
                        ) {
                            androidx.compose.material3.Text(
                                if (count > 0) d.toString().repeat(count) else "·",
                                style = androidx.compose.material3.MaterialTheme.typography.titleLarge, color = if (count > 0) p.gold else p.muted,
                            )
                        }
                    }
                }
            }
        }
        Muted("Missing numbers: ${if (n.missing.isEmpty()) "none" else n.missing.joinToString(", ")}")
        Muted("Hidden passion: ${n.hiddenPassion.joinToString(", ")}  ·  Karmic lessons: ${if (n.karmicLessons.isEmpty()) "none" else n.karmicLessons.joinToString(", ")}")
    }
    AppCard {
        H3("Planes")
        PLANES.forEach { pl ->
            val full = pl.cells.all { n.grid[it] > 0 }
            val none = pl.cells.none { n.grid[it] > 0 }
            Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween) {
                Body("${pl.name} (${pl.cells.joinToString("-")})")
                Badge(if (full) "Complete" else if (none) "Empty" else "Partial", if (full) p.good else if (none) p.bad else p.saffron)
            }
            Muted(pl.meaning)
        }
    }
    AppCard {
        H3("What each digit means")
        (1..9).forEach { d ->
            val m = GRID_MEANING[d] ?: return@forEach
            val present = n.grid[d] > 0
            KeyValue("$d ${if (present) "(present ×${n.grid[d]})" else "(missing)"}", if (present) m[0] else "${m[1]} Remedy: ${m[2]}")
        }
    }
}

@Composable
private fun NameTab(n: Numerology) {
    AppCard {
        H3("Letter values")
        letterTable(n.input.name).forEach { row ->
            KeyValue(row.part, row.letters.joinToString("  ") { "${it.first}${it.second}" } + "   =  ${row.pythTotal} (Pythagorean), ${row.chaldeanTotal} (Chaldean)")
        }
        Muted("Chaldean compound ${n.chaldeanCompound} reduces to ${n.chaldeanValue}.")
    }
}

@Composable
private fun Cycles(n: Numerology) {
    AppCard {
        H3("Personal numbers now")
        NumberTile("Personal year", n.personal.year); NumberTile("Personal month", n.personal.month); NumberTile("Personal day", n.personal.day)
        YEARS[n.personal.year]?.let { y ->
            Body(y.title); KeyValue("Love", y.love); KeyValue("Money", y.money); KeyValue("Career", y.career); KeyValue("Advice", y.advice)
        }
    }
    AppCard {
        H3("Nine-year road map")
        SimpleTable(listOf("Year", "No.", "Theme"), n.forecast.map { listOf(it.year.toString(), it.number.toString(), YEARS[it.number]?.title ?: "") }, listOf(70.dp, 50.dp, 200.dp))
    }
    AppCard {
        H3("Pinnacles and challenges (age ${n.age})")
        SimpleTable(
            listOf("Ages", "Pinnacle", "Challenge", ""),
            n.pinnacles.map { listOf("${it.from}–${it.to ?: "+"}", it.pinnacle.toString(), it.challenge.toString(), if (it.current) "now" else "") },
            listOf(90.dp, 80.dp, 90.dp, 50.dp),
        )
    }
    AppCard {
        H3("This year, month by month")
        val names = MONTH_NAMES.map { it.take(3) }
        SimpleTable(listOf("Month", "No."), n.months.map { listOf(names[it.month], it.number.toString()) }, listOf(90.dp, 60.dp))
    }
}

@Composable
private fun LuckyTab(n: Numerology) {
    listOf("Mulank" to n.mulank, "Bhagyank" to n.bhagyank).distinctBy { it.second }.forEach { (label, num) ->
        val l = LUCKY[num] ?: return@forEach
        AppCard {
            H3("$label $num · ${l.planet}")
            KeyValue("Colours", l.colors); KeyValue("Day", l.day); KeyValue("Gem", l.gem); KeyValue("Direction", l.direction)
            KeyValue("Friendly numbers", l.friends.joinToString(", "))
        }
    }
    if (n.karmicDebts.isNotEmpty()) AppCard {
        H3("Karmic debt numbers")
        n.karmicDebts.forEach { KeyValue(it.toString(), KARMIC_DEBT[it] ?: "") }
    }
    val extras = birthExtras(n.input)
    AppCard {
        H3("Birth extras")
        KeyValue("Weekday", "${extras.weekday} (${extras.weekdayPlanet})"); KeyValue("Western sun sign", extras.westernSign)
        KeyValue("Universal year", extras.universalYear.toString())
    }
}

@Composable
private fun ToolsTab(n: Numerology) {
    var text by remember { mutableStateOf("") }
    val r = numberTool(text)
    AppCard {
        H3("Mobile, house or vehicle number")
        Field("Enter the number", text) { text = it.take(20) }
        if (r != null) {
            KeyValue("Total", "${r.total} → ${r.value}")
            val fit = fitFor(r.value, n.mulank, n.bhagyank)
            Badge(fit.replaceFirstChar { it.uppercase() }, when (fit) { "supportive" -> palette.good; "neutral" -> palette.saffron; else -> palette.bad })
            Muted("Judged against your Mulank ${n.mulank} and Bhagyank ${n.bhagyank}.")
        }
    }
    AppCard {
        H3("Mulank and Bhagyank")
        val (label, t) = compatibility(n.mulank, n.bhagyank)
        KeyValue(label, t)
    }
}
