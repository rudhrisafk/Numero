package app.kundlimilan.ankjyotish.ui

import java.time.Instant
import java.time.ZoneId

private val MON = listOf("Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec")

fun dateStr(ms: Long): String {
    val d = Instant.ofEpochMilli(ms).atZone(ZoneId.systemDefault()).toLocalDate()
    return "${d.dayOfMonth} ${MON[d.monthValue - 1]} ${d.year}"
}

fun range(a: Long, b: Long) = "${dateStr(a)} → ${dateStr(b)}"
