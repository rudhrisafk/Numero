package app.kundlimilan.ankjyotish.ui

import androidx.compose.animation.core.Animatable
import androidx.compose.animation.core.tween
import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.horizontalScroll
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.StrokeCap
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.rememberTextMeasurer
import androidx.compose.ui.text.drawText
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import app.kundlimilan.ankjyotish.data.*
import app.kundlimilan.ankjyotish.engine.Chart
import app.kundlimilan.ankjyotish.engine.fmt

@Composable
fun AppCard(modifier: Modifier = Modifier, content: @Composable ColumnScope.() -> Unit) {
    val p = palette
    Column(
        modifier.fillMaxWidth().clip(RoundedCornerShape(20.dp)).background(p.surface).border(BorderStroke(1.dp, p.hair), RoundedCornerShape(20.dp)).padding(16.dp),
        verticalArrangement = Arrangement.spacedBy(8.dp), content = content,
    )
}

@Composable fun H2(text: String) = Text(text, style = MaterialTheme.typography.titleLarge, color = palette.ink)
@Composable fun H3(text: String) = Text(text, style = MaterialTheme.typography.titleMedium, color = palette.ink)
@Composable fun Body(text: String, color: Color = palette.ink) = Text(text, style = MaterialTheme.typography.bodyMedium, color = color)
@Composable fun Muted(text: String) = Text(text, style = MaterialTheme.typography.bodyMedium, color = palette.muted)

@Composable
fun KeyValue(k: String, v: String) {
    Column(Modifier.fillMaxWidth().padding(vertical = 4.dp)) {
        Text(k, style = MaterialTheme.typography.labelMedium, color = palette.muted)
        Text(v, style = MaterialTheme.typography.bodyLarge, fontWeight = FontWeight.SemiBold, color = palette.ink)
        HorizontalDivider(Modifier.padding(top = 4.dp), color = palette.hair)
    }
}

@Composable
fun Badge(text: String, color: Color) {
    Text(
        text, style = MaterialTheme.typography.labelMedium, color = color,
        modifier = Modifier.clip(RoundedCornerShape(50)).background(color.copy(alpha = .14f)).padding(horizontal = 10.dp, vertical = 4.dp),
    )
}

@Composable
fun toneColor(tone: String): Color = when (tone) { "good" -> palette.good; "ok" -> palette.good; "warn" -> palette.saffron; else -> palette.bad }

@Composable
fun PrimaryButton(text: String, modifier: Modifier = Modifier, onClick: () -> Unit) {
    Button(
        onClick, modifier.heightIn(min = 48.dp), shape = RoundedCornerShape(14.dp),
        colors = ButtonDefaults.buttonColors(containerColor = palette.gold, contentColor = if (palette.dark) palette.void else Color.White),
    ) { Text(text, fontWeight = FontWeight.Bold) }
}

@Composable
fun GhostButton(text: String, modifier: Modifier = Modifier, onClick: () -> Unit) {
    OutlinedButton(
        onClick, modifier.heightIn(min = 48.dp), shape = RoundedCornerShape(14.dp), border = BorderStroke(1.dp, palette.hair),
        colors = ButtonDefaults.outlinedButtonColors(contentColor = palette.ink),
    ) { Text(text, fontWeight = FontWeight.SemiBold) }
}

/** Horizontally scrolling section tabs. */
@Composable
fun TabStrip(labels: List<String>, selected: Int, onSelect: (Int) -> Unit) {
    val p = palette
    Row(Modifier.fillMaxWidth().horizontalScroll(rememberScrollState()).padding(vertical = 6.dp), horizontalArrangement = Arrangement.spacedBy(8.dp)) {
        labels.forEachIndexed { i, label ->
            val on = i == selected
            Text(
                label, style = MaterialTheme.typography.labelLarge, color = if (on) (if (p.dark) p.void else Color.White) else p.ink,
                modifier = Modifier.clip(RoundedCornerShape(50)).background(if (on) p.gold else p.raised)
                    .clickable { onSelect(i) }.padding(horizontal = 16.dp, vertical = 11.dp),
            )
        }
    }
}

/** A simple dropdown that shows its current value on a tappable field. */
@Composable
fun <T> Dropdown(label: String, value: String, options: List<T>, text: (T) -> String, modifier: Modifier = Modifier, onPick: (T) -> Unit) {
    var open by remember { mutableStateOf(false) }
    val p = palette
    Box(modifier) {
        Column(
            Modifier.fillMaxWidth().heightIn(min = 52.dp).clip(RoundedCornerShape(12.dp)).border(1.dp, p.hair, RoundedCornerShape(12.dp))
                .background(p.surface).clickable { open = true }.padding(horizontal = 12.dp, vertical = 6.dp),
            verticalArrangement = Arrangement.Center,
        ) {
            Text(label, style = MaterialTheme.typography.labelMedium, color = p.muted)
            Text(value, style = MaterialTheme.typography.bodyLarge, fontWeight = FontWeight.SemiBold, color = p.ink, maxLines = 1)
        }
        DropdownMenu(open, { open = false }, modifier = Modifier.heightIn(max = 320.dp)) {
            options.forEach { o -> DropdownMenuItem(text = { Text(text(o)) }, onClick = { onPick(o); open = false }) }
        }
    }
}

@Composable
fun Field(label: String, value: String, modifier: Modifier = Modifier, error: String? = null, keyboard: androidx.compose.ui.text.input.KeyboardType = androidx.compose.ui.text.input.KeyboardType.Text, onChange: (String) -> Unit) {
    val p = palette
    Column(modifier) {
        OutlinedTextField(
            value = value, onValueChange = onChange, label = { Text(label) }, singleLine = true, isError = error != null, modifier = Modifier.fillMaxWidth(),
            shape = RoundedCornerShape(12.dp),
            keyboardOptions = androidx.compose.foundation.text.KeyboardOptions(keyboardType = keyboard),
            colors = OutlinedTextFieldDefaults.colors(
                focusedBorderColor = p.gold, unfocusedBorderColor = p.hair, focusedTextColor = p.ink, unfocusedTextColor = p.ink,
                focusedLabelColor = p.gold, unfocusedLabelColor = p.muted, cursorColor = p.gold,
            ),
        )
        if (error != null) Text(error, color = p.bad, style = MaterialTheme.typography.labelMedium, modifier = Modifier.padding(top = 2.dp))
    }
}

/** Table with a header row and plain text cells, scrolls sideways when wide. */
@Composable
fun SimpleTable(header: List<String>, rows: List<List<String>>, widths: List<Dp>? = null) {
    val p = palette
    val w = widths ?: List(header.size) { 96.dp }
    Column(Modifier.horizontalScroll(rememberScrollState())) {
        Row(Modifier.background(p.raised).padding(vertical = 8.dp)) {
            header.forEachIndexed { i, h -> Text(h, Modifier.width(w[i]).padding(horizontal = 6.dp), style = MaterialTheme.typography.labelMedium, color = p.muted) }
        }
        rows.forEach { r ->
            Row(Modifier.padding(vertical = 8.dp)) {
                r.forEachIndexed { i, c -> Text(c, Modifier.width(w[i]).padding(horizontal = 6.dp), style = MaterialTheme.typography.bodyMedium, color = p.ink) }
            }
            HorizontalDivider(color = p.hair)
        }
    }
}

/** Animated score ring, e.g. 27.5 of 36. */
@Composable
fun ScoreGauge(score: Double, max: Int, tone: Color, size: Dp = 168.dp) {
    val p = palette
    val sweep = remember { Animatable(0f) }
    LaunchedEffect(score) { sweep.animateTo((score / max).toFloat(), tween(1200)) }
    val measurer = rememberTextMeasurer()
    Canvas(Modifier.size(size)) {
        val stroke = size.toPx() * 0.09f
        val inset = stroke / 2
        val arcSize = Size(this.size.width - stroke, this.size.height - stroke)
        drawArc(p.hair.copy(alpha = .5f), -90f, 360f, false, Offset(inset, inset), arcSize, style = Stroke(stroke, cap = StrokeCap.Round))
        drawArc(tone, -90f, 360f * sweep.value, false, Offset(inset, inset), arcSize, style = Stroke(stroke, cap = StrokeCap.Round))
        val big = measurer.measure(fmt(score), TextStyle(fontSize = 40.sp, fontWeight = FontWeight.Bold, color = p.ink))
        drawText(big, topLeft = Offset((this.size.width - big.size.width) / 2, this.size.height / 2 - big.size.height * 0.62f))
        val small = measurer.measure("of $max Gunas", TextStyle(fontSize = 13.sp, color = p.muted, textAlign = TextAlign.Center))
        drawText(small, topLeft = Offset((this.size.width - small.size.width) / 2, this.size.height / 2 + big.size.height * 0.25f))
    }
}

@Composable
fun ProgressBar(fraction: Float, color: Color, modifier: Modifier = Modifier) {
    val p = palette
    Box(modifier.fillMaxWidth().height(8.dp).clip(CircleShape).background(p.raised)) {
        Box(Modifier.fillMaxWidth(fraction.coerceIn(0f, 1f)).fillMaxHeight().clip(CircleShape).background(color))
    }
}

/* ---------- Indian charts ---------- */

private val NORTH_C = listOf(
    200 to 95, 100 to 40, 42 to 100, 100 to 200, 42 to 300, 100 to 360, 200 to 305, 300 to 360, 358 to 300, 300 to 200, 358 to 100, 300 to 40,
)
private val NORTH_N = listOf(
    200 to 178, 100 to 82, 84 to 104, 178 to 204, 84 to 304, 100 to 326, 200 to 230, 300 to 326, 316 to 304, 222 to 204, 316 to 104, 300 to 82,
)
private val NORTH_COLS = listOf(3, 3, 1, 3, 1, 3, 3, 3, 1, 3, 1, 3)
/** Top-left cell (column, row) of each sign Aries..Pisces in the 4x4 South Indian grid. */
private val SOUTH = listOf(1 to 0, 2 to 0, 3 to 0, 3 to 1, 3 to 2, 3 to 3, 2 to 3, 1 to 3, 0 to 3, 0 to 2, 0 to 1, 0 to 0)

private class Label(val text: String, val asc: Boolean)

private fun labelsForSign(chart: Chart, sign: Int): List<Label> {
    val out = mutableListOf<Label>()
    if (chart.asc.sign == sign) out += Label("Asc", true)
    for (id in PLANET_IDS) {
        val q = chart.planets.getValue(id)
        if (q.sign == sign) out += Label(if (q.retro) "$id(R)" else id, false)
    }
    return out
}

@Composable
fun KundliChart(chart: Chart, south: Boolean, title: String, modifier: Modifier = Modifier) {
    val p = palette
    val measurer = rememberTextMeasurer()
    Canvas(modifier.fillMaxWidth().aspectRatio(1f)) {
        val k = size.width / 400f
        fun pt(x: Number, y: Number) = Offset(x.toFloat() * k, y.toFloat() * k)
        val line = p.gold.copy(alpha = .6f)
        val sw = 1.4f * k
        drawRect(line, pt(1, 1), Size(398 * k, 398 * k), style = Stroke(sw))
        fun seg(x1: Number, y1: Number, x2: Number, y2: Number) = drawLine(line, pt(x1, y1), pt(x2, y2), sw)
        if (!south) {
            seg(1, 1, 399, 399); seg(399, 1, 1, 399)
            seg(200, 1, 399, 200); seg(399, 200, 200, 399); seg(200, 399, 1, 200); seg(1, 200, 200, 1)
        } else {
            seg(100, 1, 100, 399); seg(300, 1, 300, 399); seg(1, 100, 399, 100); seg(1, 300, 399, 300)
            seg(200, 1, 200, 100); seg(200, 300, 200, 399); seg(1, 200, 100, 200); seg(300, 200, 399, 200)
        }
        fun text(t: String, c: Offset, color: Color, sp: Float, weight: FontWeight = FontWeight.SemiBold) {
            val r = measurer.measure(t, TextStyle(fontSize = (sp * k).toSp(), fontWeight = weight, color = color))
            drawText(r, topLeft = Offset(c.x - r.size.width / 2f, c.y - r.size.height / 2f))
        }
        fun stack(items: List<Label>, cx: Int, cy: Int, cols: Int, gap: Int) {
            val rows = (items.size + cols - 1) / cols
            val lineH = if (cols == 1 && rows > 5) 11 else 16
            items.forEachIndexed { i, item ->
                val row = i / cols
                val inRow = minOf(cols, items.size - row * cols)
                val x = cx + ((i % cols) - (inRow - 1) / 2f) * gap
                val y = cy + (row - (rows - 1) / 2f) * lineH
                text(item.text, pt(x, y), if (item.asc) p.saffron else p.ink, if (lineH < 16) 10f else 13f)
            }
        }
        if (!south) {
            for (i in 0 until 12) {
                val sign = (chart.asc.sign + i) % 12
                text((sign + 1).toString(), pt(NORTH_N[i].first, NORTH_N[i].second), p.gold, 11f)
                stack(labelsForSign(chart, sign), NORTH_C[i].first, NORTH_C[i].second, NORTH_COLS[i], 36)
            }
        } else {
            for (sign in 0 until 12) {
                val (cx, cy) = SOUTH[sign]
                val x = cx * 100; val y = cy * 100
                val house = ((sign - chart.asc.sign + 12) % 12) + 1
                text("${sign + 1} ${SIGNS[sign].take(3)}", pt(x + 30, y + 14), p.gold, 11f, FontWeight.Medium)
                text("H$house", pt(x + 80, y + 14), p.muted, 10f, FontWeight.Medium)
                if (house == 1) drawLine(p.saffron, pt(x + 1, y + 76), pt(x + 24, y + 99), sw)
                stack(labelsForSign(chart, sign), x + 50, y + 58, 2, 42)
            }
            text("Rashi (D1)", pt(200, 194), p.gold, 22f, FontWeight.Bold)
            text(title.take(26), pt(200, 220), p.muted, 12f, FontWeight.Medium)
        }
    }
}

@Composable
fun Segmented(options: List<String>, selected: Int, onSelect: (Int) -> Unit) {
    val p = palette
    Row(Modifier.clip(RoundedCornerShape(50)).background(p.raised).padding(3.dp)) {
        options.forEachIndexed { i, o ->
            val on = i == selected
            Text(
                o, style = MaterialTheme.typography.labelLarge, color = if (on) (if (p.dark) p.void else Color.White) else p.ink,
                modifier = Modifier.clip(RoundedCornerShape(50)).background(if (on) p.gold else Color.Transparent).clickable { onSelect(i) }.padding(horizontal = 16.dp, vertical = 8.dp),
            )
        }
    }
}

@Composable
fun WarnBox(text: String, tone: String) {
    val c = toneColor(tone)
    Row(Modifier.fillMaxWidth().clip(RoundedCornerShape(14.dp)).background(c.copy(alpha = .12f)).padding(12.dp), verticalAlignment = Alignment.Top) {
        Text(text, style = MaterialTheme.typography.bodyMedium, color = palette.ink)
    }
}

private fun Float.toSp() = this.sp
