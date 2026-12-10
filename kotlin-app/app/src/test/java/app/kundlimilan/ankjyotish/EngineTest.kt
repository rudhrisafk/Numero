package app.kundlimilan.ankjyotish

import app.kundlimilan.ankjyotish.data.BAV_TOTALS
import app.kundlimilan.ankjyotish.engine.*
import org.junit.Assert.assertEquals
import org.junit.Test
import java.time.LocalDate

/**
 * Golden values come from the original web app's TypeScript engine for the same inputs.
 * If these pass, the Kotlin port matches the web app.
 */
class EngineTest {
    private val a = computeChart(SAMPLE_A)
    private val b = computeChart(SAMPLE_B)

    @Test fun chartsMatchWebApp() {
        assertEquals(11, a.asc.sign)
        assertEquals(331.278, a.asc.lon, 0.01)
        assertEquals(8, a.planets.getValue("Mo").sign)
        assertEquals(19, a.planets.getValue("Mo").nakshatra)
        assertEquals(2, a.planets.getValue("Mo").pada)
        assertEquals(257.559, a.planets.getValue("Mo").lon, 0.01)
        assertEquals(329.94, a.planets.getValue("Su").lon, 0.01)
        assertEquals(333.202, a.planets.getValue("Sa").lon, 0.01)
        assertEquals(3, b.asc.sign)
        assertEquals(324.001, b.planets.getValue("Mo").lon, 0.01)
        assertEquals(5.5, a.offset, 0.0)
    }

    @Test fun ashtakootMatchesWebApp() {
        val m = matchCharts(a, b)
        assertEquals(28.5, m.total, 0.0001)
        assertEquals(listOf(0.0, 1.0, 1.5, 2.0, 3.0, 6.0, 7.0, 8.0), m.kootas.map { it.score })
    }

    @Test fun numerologyMatchesWebApp() {
        val n = numerology(NumeroInput("Ananya Sharma", 14, 3, 1996, "female"), LocalDate.of(2026, 12, 10))
        assertEquals(5, n.mulank); assertEquals(6, n.bhagyank); assertEquals(6, n.lifePath)
        assertEquals(8, n.expression); assertEquals(5, n.soulUrge); assertEquals(3, n.personality)
        assertEquals(2, n.kua)
        assertEquals(listOf(0, 2, 1, 1, 1, 1, 2, 0, 0, 2), n.grid)
        assertEquals(9, n.personal.year); assertEquals(3, n.personal.month); assertEquals(4, n.personal.day)
        assertEquals(30, n.chaldeanCompound); assertEquals(3, n.chaldeanValue)
    }

    @Test fun ashtakavargaTotalsAreClassical() {
        val av = ashtakavarga(a)
        for ((id, total) in BAV_TOTALS) assertEquals(id, total, av.bav.getValue(id).sum())
        assertEquals(337, av.sav.sum())
    }
}
