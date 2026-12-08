# Kundli Milan

Vedic Kundli matching with Ashtakoot Guna Milan (React, TypeScript, Tailwind, Lucide).

## Run

    npm install
    npm run dev      # development server
    npm run build    # type check + single-file build in dist/index.html
    npm test         # engine tests

Needs Node.js 22.12+ (Node.js 24 LTS is also supported).

## Files

| Path | Purpose |
|---|---|
| `src/engine/astroEngine.ts` | Time zones, ayanamsa, Lagna, planets, panchang, overrides |
| `src/engine/ashtakootData.ts` | Lookup tables (edit here to follow another tradition) |
| `src/engine/ashtakoot.ts` | The 8 Kootas and score tiers |
| `src/engine/dosha.ts`, `dasha.ts` | Manglik, 7th house, Vimshottari |
| `src/engine/cities.ts`, `src/data/cities.b64` | Worldwide place search and time zones |
| `src/components/` | Forms, gauge, charts, report sections |
| `src/report.ts` | Synthesis, guidance, copy summary |
| `src/numerology/` | Numerology engine, interpretation texts and screens |
| `src/print/` | Printed Kundli and Numerology reports |
| `src/persist.ts` | Saves inputs, mode, tab and scroll in the browser so the app reopens where it was left |
| `src/forms.ts` | Enter-to-submit without native forms (sandboxed viewers block form submission) |
| `src/janam/`, `src/engine/janam*.ts` | Janam Kundli: divisional charts, Dasha table, Ashtakavarga, yogas, transits |
| `android/` | Capacitor Android project, see ANDROID.md |

## Conventions used

- Positions: `astronomy-engine`, Lahiri ayanamsa, whole-sign houses, mean node.
  Tests compare 200 random instants with Swiss Ephemeris values (`test/reference.json`) within 1 arc-minute.
- Partner A is the bride side and Partner B the groom side for Varna, Vashya and Gana.
- Dosha exceptions are shown as notes; raw Koota scores are not changed.
- Vashya, Gana and Yoni tables and Manglik rules differ between traditions. Compare with your astrologer's convention.
- Sora and Plus Jakarta Sans are embedded in the build (Fontsource), so they work offline.
- Places: 234,908 GeoNames towns and villages (population 500+ or administrative seats), CC BY 4.0. Rebuild with `scripts/build-cities.py`. Smaller villages need manual coordinates.
