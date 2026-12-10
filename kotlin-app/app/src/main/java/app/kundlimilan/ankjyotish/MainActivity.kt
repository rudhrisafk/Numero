package app.kundlimilan.ankjyotish

import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.activity.enableEdgeToEdge
import androidx.compose.animation.Crossfade
import androidx.compose.animation.core.LinearEasing
import androidx.compose.animation.core.RepeatMode
import androidx.compose.animation.core.animateFloat
import androidx.compose.animation.core.infiniteRepeatable
import androidx.compose.animation.core.rememberInfiniteTransition
import androidx.compose.animation.core.tween
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.background
import androidx.compose.foundation.isSystemInDarkTheme
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.AutoAwesome
import androidx.compose.material.icons.filled.DarkMode
import androidx.compose.material.icons.filled.Favorite
import androidx.compose.material.icons.filled.LightMode
import androidx.compose.material.icons.filled.Tag
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.graphics.drawscope.rotate
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.rememberTextMeasurer
import androidx.compose.ui.text.drawText
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import app.kundlimilan.ankjyotish.engine.*
import app.kundlimilan.ankjyotish.ui.*
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.delay
import kotlinx.coroutines.withContext
import kotlin.math.PI
import kotlin.math.cos
import kotlin.math.sin

class MainActivity : ComponentActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        enableEdgeToEdge()
        setContent { AnkApp() }
    }
}

private fun person(input: BirthInput) = Person(input, computeChart(input))

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun AnkApp() {
    val context = LocalContext.current
    var dark by rememberSaveable { mutableStateOf(false) }
    var mode by rememberSaveable { mutableStateOf(Mode.Match) }
    var splash by rememberSaveable { mutableStateOf(true) }

    var cities by remember { mutableStateOf<CityIndex?>(null) }
    LaunchedEffect(Unit) { cities = withContext(Dispatchers.Default) { runCatching { CityIndex.load(context) }.getOrNull() } }

    var a by remember { mutableStateOf(emptyPerson("Bride / Partner 1")) }
    var b by remember { mutableStateOf(emptyPerson("Groom / Partner 2")) }
    var j by remember { mutableStateOf(emptyPerson("")) }
    var n by remember { mutableStateOf(NumeroInput(day = 1, month = 1, year = 1996)) }
    var matchResult by remember { mutableStateOf<MatchReport?>(null) }
    var janamResult by remember { mutableStateOf<Person?>(null) }
    var numeroResult by remember { mutableStateOf<Numerology?>(null) }
    var error by remember { mutableStateOf<String?>(null) }

    AppTheme(mode, dark) {
        val p = palette
        Box(Modifier.fillMaxSize().background(p.void)) {
            Scaffold(
                containerColor = p.void,
                topBar = {
                    TopAppBar(
                        title = { Text(mode.title, fontWeight = FontWeight.Bold) },
                        colors = TopAppBarDefaults.topAppBarColors(containerColor = p.void, titleContentColor = p.ink, actionIconContentColor = p.ink),
                        actions = {
                            IconButton({ dark = !dark }) {
                                Icon(if (dark) Icons.Filled.LightMode else Icons.Filled.DarkMode, contentDescription = "Toggle theme")
                            }
                        },
                    )
                },
                bottomBar = {
                    NavigationBar(containerColor = p.surface) {
                        listOf(Mode.Match to Icons.Filled.Favorite, Mode.Janam to Icons.Filled.AutoAwesome, Mode.Numero to Icons.Filled.Tag).forEach { (m, icon) ->
                            NavigationBarItem(
                                selected = mode == m, onClick = { mode = m }, icon = { Icon(icon, contentDescription = m.label) }, label = { Text(m.label) },
                                colors = NavigationBarItemDefaults.colors(
                                    selectedIconColor = if (p.dark) p.void else androidx.compose.ui.graphics.Color.White, selectedTextColor = p.gold,
                                    indicatorColor = p.gold, unselectedIconColor = p.muted, unselectedTextColor = p.muted,
                                ),
                            )
                        }
                    }
                },
            ) { pad ->
                Column(Modifier.padding(pad).fillMaxSize().verticalScroll(rememberScrollState())) {
                    error?.let { Text(it, color = p.bad, modifier = Modifier.padding(16.dp)) }
                    Crossfade(mode, animationSpec = tween(350), label = "mode") { m ->
                        when (m) {
                            Mode.Match -> MatchScreen(a, b, cities, { a = it }, { b = it }, matchResult) { sample ->
                                runCatching {
                                    if (sample) { a = SAMPLE_A; b = SAMPLE_B }
                                    val pa = person(if (sample) SAMPLE_A else a); val pb = person(if (sample) SAMPLE_B else b)
                                    matchResult = MatchReport(pa, pb, matchCharts(pa.chart, pb.chart), System.currentTimeMillis())
                                    error = null
                                }.onFailure { error = "Could not calculate: ${it.message}" }
                            }
                            Mode.Janam -> JanamScreen(j, cities, { j = it }, janamResult, System.currentTimeMillis()) { sample ->
                                runCatching {
                                    if (sample) j = SAMPLE_A
                                    janamResult = person(if (sample) SAMPLE_A else j)
                                    error = null
                                }.onFailure { error = "Could not calculate: ${it.message}" }
                            }
                            Mode.Numero -> NumeroScreen(n, { n = it }, numeroResult) { sample ->
                                runCatching {
                                    if (sample) n = NumeroInput("Ananya Sharma", 14, 3, 1996, "female")
                                    numeroResult = numerology(n)
                                    error = null
                                }.onFailure { error = "Could not calculate: ${it.message}" }
                            }
                        }
                    }
                }
            }
            Crossfade(splash, animationSpec = tween(600), label = "splash") { show -> if (show) Splash { splash = false } else Box(Modifier.fillMaxSize()) }
        }
    }
}

/** Intro: rotating zodiac and number rings, then it fades into the app. */
@Composable
private fun Splash(onDone: () -> Unit) {
    val p = palette
    LaunchedEffect(Unit) { delay(2600); onDone() }
    val t = rememberInfiniteTransition(label = "spin")
    val angle by t.animateFloat(0f, 360f, infiniteRepeatable(tween(14000, easing = LinearEasing), RepeatMode.Restart), label = "a")
    val measurer = rememberTextMeasurer()
    Box(Modifier.fillMaxSize().background(p.void), contentAlignment = Alignment.Center) {
        Canvas(Modifier.size(300.dp)) {
            val c = Offset(size.width / 2, size.height / 2)
            val r = size.minDimension / 2
            drawCircle(p.gold.copy(alpha = .7f), r * 0.96f, c, style = Stroke(3f))
            drawCircle(p.gold.copy(alpha = .35f), r * 0.62f, c, style = Stroke(2f))
            rotate(angle, c) {
                for (i in 0 until 12) {
                    val a = (i / 12f) * 2 * PI.toFloat()
                    val glyph = measurer.measure((0x2648 + i).toChar().toString() + "︎", TextStyle(fontSize = 26.sp, color = p.saffron))
                    val x = c.x + r * 0.80f * cos(a) - glyph.size.width / 2
                    val y = c.y + r * 0.80f * sin(a) - glyph.size.height / 2
                    drawText(glyph, topLeft = Offset(x, y))
                }
            }
            rotate(-angle * 1.6f, c) {
                for (i in 0 until 9) {
                    val a = (i / 9f) * 2 * PI.toFloat()
                    val num = measurer.measure((i + 1).toString(), TextStyle(fontSize = 22.sp, fontWeight = FontWeight.Bold, color = p.gold))
                    drawText(num, topLeft = Offset(c.x + r * 0.46f * cos(a) - num.size.width / 2, c.y + r * 0.46f * sin(a) - num.size.height / 2))
                }
            }
        }
        Text("Ank Jyotish", Modifier.padding(top = 360.dp), color = p.ink, style = MaterialTheme.typography.titleLarge)
    }
}
