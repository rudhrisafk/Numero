# Ank Jyotish: native Kotlin app (Jetpack Compose)

Match (Ashtakoot), Janam Kundli and Numerology, rewritten as a native Android app.

## Open it
1. Android Studio: `File > Open` and choose THIS folder (`kotlin-app`), not the repo root.
2. Let Gradle sync (needs internet once). Use JDK 17 or 21 (`Settings > Build Tools > Gradle > Gradle JDK`).
3. Run on a device or emulator (Android 8.0 / API 26 or newer).

## Check the maths
Run `app/src/test/.../EngineTest.kt` (right click > Run). The expected numbers come from the original web engine.

## Layout
- `data/` tables (generated from the web app)
- `engine/` astro, ashtakoot, dosha, dasha, janam, numerology, cities (pure Kotlin)
- `engine/Ephemeris.kt` the only file that calls the astronomy library
- `ui/` Compose screens
