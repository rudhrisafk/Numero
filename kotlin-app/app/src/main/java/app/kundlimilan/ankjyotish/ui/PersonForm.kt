package app.kundlimilan.ankjyotish.ui

import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.*
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.text.input.KeyboardType
import androidx.compose.ui.unit.dp
import app.kundlimilan.ankjyotish.engine.*
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.delay
import kotlinx.coroutines.withContext

val MONTH_NAMES = listOf("January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December")
private fun pad(n: Int) = n.toString().padStart(2, '0')

@Composable
fun PersonForm(who: String, value: BirthInput, cities: CityIndex?, showErrors: Boolean, onChange: (BirthInput) -> Unit) {
    val p = palette
    val errors = validateInput(value)
    val offset = if (!errors.containsKey("date") && !errors.containsKey("tz")) resolveOffset(value) else Double.NaN
    fun err(key: String) = if (showErrors) errors[key] else null

    var query by remember(value.place) { mutableStateOf(value.place) }
    var results by remember { mutableStateOf<List<City>>(emptyList()) }
    var showResults by remember { mutableStateOf(false) }
    var advanced by remember { mutableStateOf(false) }

    LaunchedEffect(query, cities, showResults) {
        if (!showResults || cities == null) { results = emptyList(); return@LaunchedEffect }
        delay(200)
        results = if (query.isBlank()) FEATURED else withContext(Dispatchers.Default) { cities.search(query, 8) }
    }

    AppCard {
        Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(12.dp)) {
            Text(
                who, color = if (p.dark) p.void else androidx.compose.ui.graphics.Color.White, style = MaterialTheme.typography.titleMedium,
                modifier = Modifier.background(p.gold, androidx.compose.foundation.shape.CircleShape).padding(horizontal = 14.dp, vertical = 8.dp),
            )
            Column {
                H3(if (who == "J" || who == "N") "Birth details" else "Person $who")
                Muted(when (who) { "A" -> "Treated as the bride side in directional Kootas"; "B" -> "Treated as the groom side in directional Kootas"; else -> "Used for every chart, dasha and transit" })
            }
        }
        Field("Full name", value.name, error = err("name")) { onChange(value.copy(name = it.take(60))) }

        Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(8.dp)) {
            Dropdown("Day", value.day.toString(), (1..31).toList(), { it.toString() }, Modifier.weight(1f)) { onChange(value.copy(day = it)) }
            Dropdown("Month", MONTH_NAMES[value.month - 1].take(3), (1..12).toList(), { MONTH_NAMES[it - 1] }, Modifier.weight(1.2f)) { onChange(value.copy(month = it)) }
            Dropdown("Year", value.year.toString(), (2100 downTo 1900).toList(), { it.toString() }, Modifier.weight(1.2f)) { onChange(value.copy(year = it)) }
        }
        err("date")?.let { Text(it, color = p.bad, style = MaterialTheme.typography.labelMedium) }

        Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(8.dp)) {
            Dropdown("Hour", pad(value.hour), (1..12).toList(), { pad(it) }, Modifier.weight(1f)) { onChange(value.copy(hour = it)) }
            Dropdown("Minute", pad(value.minute), (0..59).toList(), { pad(it) }, Modifier.weight(1f)) { onChange(value.copy(minute = it)) }
            Dropdown("AM/PM", value.meridiem, listOf("AM", "PM"), { it }, Modifier.weight(1f)) { onChange(value.copy(meridiem = it)) }
        }
        Row(verticalAlignment = Alignment.CenterVertically) {
            Switch(value.unknownTime, { onChange(value.copy(unknownTime = it)) })
            Spacer(Modifier.width(10.dp))
            Body("Birth time unknown (uses 12:00 noon)")
        }

        Field("Birth place (search a city)", query, keyboard = KeyboardType.Text) { query = it; showResults = true }
        if (showResults && results.isNotEmpty()) {
            Column(Modifier.fillMaxWidth().background(p.raised, androidx.compose.foundation.shape.RoundedCornerShape(12.dp))) {
                results.forEach { c ->
                    Text(
                        placeLabel(c), style = MaterialTheme.typography.bodyMedium, color = p.ink,
                        modifier = Modifier.fillMaxWidth().clickable2 {
                            showResults = false
                            query = placeLabel(c)
                            onChange(value.copy(place = placeLabel(c), lat = c.lat.toString(), lon = c.lon.toString(), zone = c.zone, tzManual = false))
                        }.padding(12.dp),
                    )
                }
            }
        }
        Muted(
            "Lat ${value.lat}, Lon ${value.lon} · ${if (offset.isFinite()) formatOffset(offset) else "UTC offset needed"}" +
                (if (!value.tzManual && value.zone.isNotEmpty()) " · ${value.zone}" else ""),
        )
        TextButton({ advanced = !advanced }) { Text(if (advanced) "Hide coordinates" else "Edit coordinates and UTC offset", color = p.gold) }
        if (advanced) {
            Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                Field("Latitude", value.lat, Modifier.weight(1f), err("lat"), KeyboardType.Decimal) { onChange(value.copy(lat = it)) }
                Field("Longitude", value.lon, Modifier.weight(1f), err("lon"), KeyboardType.Decimal) { onChange(value.copy(lon = it)) }
            }
            Row(verticalAlignment = Alignment.CenterVertically) {
                Switch(value.tzManual, { onChange(value.copy(tzManual = it)) })
                Spacer(Modifier.width(10.dp))
                Body("Enter UTC offset manually")
            }
            if (value.tzManual) Field("UTC offset (hours, e.g. 5.5)", value.tz, error = err("tz"), keyboard = KeyboardType.Decimal) { onChange(value.copy(tz = it)) }
        }
    }
}

private fun Modifier.clickable2(onClick: () -> Unit): Modifier = this.clickable(onClick = onClick)
