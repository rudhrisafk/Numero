package app.kundlimilan.ankjyotish.engine

import android.content.Context
import org.json.JSONArray
import java.io.BufferedReader
import java.io.InputStreamReader
import java.text.Normalizer
import java.util.zip.GZIPInputStream

data class City(val name: String, val region: String, val country: String, val lat: Double, val lon: Double, val zone: String)

fun placeLabel(c: City) = listOf(c.name, if (c.region != c.name) c.region else "", c.country).filter { it.isNotEmpty() }.joinToString(", ")

val FEATURED: List<City> = listOf(
    "Delhi" to (28.652 to 77.231), "Mumbai" to (19.073 to 72.883), "Bengaluru" to (12.972 to 77.594), "Chandigarh" to (30.736 to 76.788),
    "Jaipur" to (26.92 to 75.788), "Lucknow" to (26.839 to 80.923), "Kolkata" to (22.563 to 88.363), "Chennai" to (13.088 to 80.278),
).map { (name, ll) -> City(name, "", "India", ll.first, ll.second, "Asia/Kolkata") }

private val ALIASES = mapOf(
    "bombay" to "mumbai", "calcutta" to "kolkata", "madras" to "chennai", "bangalore" to "bengaluru", "gurgaon" to "gurugram", "allahabad" to "prayagraj",
    "banaras" to "varanasi", "benares" to "varanasi", "baroda" to "vadodara", "mysore" to "mysuru", "mangalore" to "mangaluru", "trivandrum" to "thiruvananthapuram",
    "cochin" to "kochi", "calicut" to "kozhikode", "poona" to "pune", "simla" to "shimla", "pondicherry" to "puducherry", "vizag" to "visakhapatnam", "trichy" to "tiruchirappalli",
)

private val DIACRITICS = Regex("[\\u0300-\\u036f’']")
private fun plain(s: String): String {
    val t = Normalizer.normalize(s, Normalizer.Form.NFD).replace(DIACRITICS, "").lowercase()
    return t.map { when (it) { 'ø' -> "o"; 'ł' -> "l"; 'đ' -> "d"; 'ß' -> "ss"; 'æ' -> "ae"; 'œ' -> "oe"; 'ı' -> "i"; else -> it.toString() } }.joinToString("")
}

/** The packed GeoNames table (rows are already sorted by population), loaded once from assets. */
class CityIndex private constructor(
    private val countries: List<String>, private val regions: List<String>, private val zones: List<String>,
    private val rows: List<String>, private val keys: List<String>,
) {
    val size get() = rows.size
    private val countryKeys = countries.map(::plain)
    private val regionKeys = regions.map(::plain)

    private fun toCity(row: String): City {
        val p = row.split('\t')
        return City(p[0], regions[p[2].toInt()], countries[p[1].toInt()], p[3].toDouble(), p[4].toDouble(), zones[p[5].toInt()])
    }

    fun search(query: String, limit: Int = 40): List<City> {
        val pieces = plain(query).split(',').map { it.trim() }
        val head = pieces.firstOrNull().orEmpty()
        if (head.isEmpty()) return emptyList()
        val q = ALIASES[head] ?: head
        val filters = pieces.drop(1).filter { it.isNotEmpty() }
        val exact = ArrayList<City>(); val starts = ArrayList<City>(); val contains = ArrayList<City>()
        for (i in rows.indices) {
            val key = keys[i]
            val at = key.indexOf(q)
            if (at < 0) continue
            val bucket = if (key == q) exact else if (at == 0) starts else contains
            if (bucket.size >= limit) continue
            if (filters.isNotEmpty()) {
                val parts = rows[i].split('\t')
                if (!filters.all { countryKeys[parts[1].toInt()].contains(it) || regionKeys[parts[2].toInt()].contains(it) }) continue
            }
            bucket += toCity(rows[i])
        }
        return (exact + starts + contains).take(limit)
    }

    companion object {
        fun load(context: Context): CityIndex =
            context.assets.open("cities.tsv.gz").use { raw ->
                BufferedReader(InputStreamReader(GZIPInputStream(raw), Charsets.UTF_8)).use { reader ->
                    val head = JSONArray(reader.readLine())
                    fun list(i: Int) = List(head.getJSONArray(i).length()) { head.getJSONArray(i).getString(it) }
                    val rows = ArrayList<String>(240_000)
                    val keys = ArrayList<String>(240_000)
                    while (true) {
                        val line = reader.readLine() ?: break
                        if (line.isEmpty()) continue
                        rows += line
                        keys += plain(line.substring(0, line.indexOf('\t')))
                    }
                    CityIndex(list(0), list(1), list(2), rows, keys)
                }
            }
    }
}
