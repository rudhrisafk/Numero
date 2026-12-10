package app.kundlimilan.ankjyotish.data

// GENERATED from the web app data tables. Do not edit by hand.

val SIGNS = listOf("Aries", "Taurus", "Gemini", "Cancer", "Leo", "Virgo", "Libra", "Scorpio", "Sagittarius", "Capricorn", "Aquarius", "Pisces")

val SIGNS_SA = listOf("Mesha", "Vrishabha", "Mithuna", "Karka", "Simha", "Kanya", "Tula", "Vrishchika", "Dhanu", "Makara", "Kumbha", "Meena")

val SIGN_LORDS = listOf("Ma", "Ve", "Me", "Mo", "Su", "Me", "Ve", "Ma", "Ju", "Sa", "Sa", "Ju")

val PLANET_IDS = listOf("Su", "Mo", "Ma", "Me", "Ju", "Ve", "Sa", "Ra", "Ke")

val PLANET_NAMES: Map<String, String> = mapOf("Su" to "Sun (Surya)", "Mo" to "Moon (Chandra)", "Ma" to "Mars (Mangal)", "Me" to "Mercury (Budh)", "Ju" to "Jupiter (Guru)", "Ve" to "Venus (Shukra)", "Sa" to "Saturn (Shani)", "Ra" to "Rahu", "Ke" to "Ketu")

val NAKSHATRAS = listOf("Ashwini", "Bharani", "Krittika", "Rohini", "Mrigashira", "Ardra", "Punarvasu", "Pushya", "Ashlesha", "Magha", "Purva Phalguni", "Uttara Phalguni", "Hasta", "Chitra", "Swati", "Vishakha", "Anuradha", "Jyeshtha", "Mula", "Purva Ashadha", "Uttara Ashadha", "Shravana", "Dhanishta", "Shatabhisha", "Purva Bhadrapada", "Uttara Bhadrapada", "Revati")

val VARNAS = listOf("Shudra", "Vaishya", "Kshatriya", "Brahmin")

val SIGN_VARNA = listOf(2, 1, 0, 3, 2, 1, 0, 3, 2, 1, 0, 3)

val VASHYAS = listOf("Chatushpada", "Manava", "Jalachara", "Vanachara", "Keeta")

val VASHYA_MATRIX: List<List<Double>> = listOf(
        listOf(2.0, 1.0, 1.0, 0.5, 1.0),
        listOf(1.0, 2.0, 0.5, 0.0, 1.0),
        listOf(1.0, 0.5, 2.0, 1.0, 1.0),
        listOf(0.0, 0.0, 0.0, 2.0, 0.0),
        listOf(1.0, 1.0, 1.0, 0.0, 2.0)
    )

val TARA_NAMES = listOf("Janma", "Sampat", "Vipat", "Kshema", "Pratyari", "Sadhaka", "Vadha", "Mitra", "Ati-Mitra")

val YONIS = listOf("Horse", "Elephant", "Sheep", "Serpent", "Dog", "Cat", "Rat", "Cow", "Buffalo", "Tiger", "Deer", "Monkey", "Mongoose", "Lion")

val NAKSHATRA_YONI = listOf(0, 1, 2, 3, 3, 4, 5, 2, 5, 6, 6, 7, 8, 9, 8, 9, 10, 10, 4, 11, 12, 11, 13, 0, 13, 7, 1)

val YONI_MATRIX: List<List<Double>> = listOf(
        listOf(4.0, 2.0, 2.0, 3.0, 2.0, 2.0, 2.0, 1.0, 0.0, 1.0, 3.0, 3.0, 2.0, 1.0),
        listOf(2.0, 4.0, 3.0, 3.0, 2.0, 2.0, 2.0, 2.0, 3.0, 1.0, 2.0, 3.0, 2.0, 0.0),
        listOf(2.0, 3.0, 4.0, 2.0, 1.0, 2.0, 1.0, 3.0, 3.0, 1.0, 2.0, 0.0, 3.0, 1.0),
        listOf(3.0, 3.0, 2.0, 4.0, 2.0, 1.0, 1.0, 1.0, 1.0, 2.0, 2.0, 2.0, 0.0, 2.0),
        listOf(2.0, 2.0, 1.0, 2.0, 4.0, 2.0, 1.0, 2.0, 2.0, 1.0, 0.0, 2.0, 1.0, 1.0),
        listOf(2.0, 2.0, 2.0, 1.0, 2.0, 4.0, 0.0, 2.0, 2.0, 1.0, 3.0, 3.0, 2.0, 1.0),
        listOf(2.0, 2.0, 1.0, 1.0, 1.0, 0.0, 4.0, 2.0, 2.0, 2.0, 2.0, 2.0, 1.0, 2.0),
        listOf(1.0, 2.0, 3.0, 1.0, 2.0, 2.0, 2.0, 4.0, 3.0, 0.0, 3.0, 2.0, 2.0, 1.0),
        listOf(0.0, 3.0, 3.0, 1.0, 2.0, 2.0, 2.0, 3.0, 4.0, 1.0, 2.0, 2.0, 2.0, 1.0),
        listOf(1.0, 1.0, 1.0, 2.0, 1.0, 1.0, 2.0, 0.0, 1.0, 4.0, 1.0, 1.0, 2.0, 1.0),
        listOf(3.0, 2.0, 2.0, 2.0, 0.0, 3.0, 2.0, 3.0, 2.0, 1.0, 4.0, 2.0, 2.0, 1.0),
        listOf(3.0, 3.0, 0.0, 2.0, 2.0, 3.0, 2.0, 2.0, 2.0, 1.0, 2.0, 4.0, 3.0, 2.0),
        listOf(2.0, 2.0, 3.0, 0.0, 1.0, 2.0, 1.0, 2.0, 2.0, 2.0, 2.0, 3.0, 4.0, 2.0),
        listOf(1.0, 0.0, 1.0, 2.0, 1.0, 1.0, 2.0, 1.0, 1.0, 1.0, 1.0, 2.0, 2.0, 4.0)
    )

val GANAS = listOf("Deva", "Manushya", "Rakshasa")

val NAKSHATRA_GANA = listOf(0, 1, 2, 1, 0, 1, 0, 0, 2, 2, 1, 1, 0, 2, 0, 2, 0, 2, 2, 1, 1, 0, 2, 2, 1, 1, 0)

val GANA_MATRIX: List<List<Double>> = listOf(
        listOf(6.0, 6.0, 0.0),
        listOf(5.0, 6.0, 0.0),
        listOf(1.0, 0.0, 6.0)
    )

val NADIS = listOf("Adi", "Madhya", "Antya")

val NAKSHATRA_NADI = listOf(0, 1, 2, 2, 1, 0, 0, 1, 2, 2, 1, 0, 0, 1, 2, 2, 1, 0, 0, 1, 2, 2, 1, 0, 0, 1, 2)

val EXALT: Map<String, Int> = mapOf("Su" to 0, "Mo" to 1, "Ma" to 9, "Me" to 5, "Ju" to 3, "Ve" to 11, "Sa" to 6, "Ra" to 1, "Ke" to 7)

val TITHIS = listOf("Pratipada", "Dwitiya", "Tritiya", "Chaturthi", "Panchami", "Shashthi", "Saptami", "Ashtami", "Navami", "Dashami", "Ekadashi", "Dwadashi", "Trayodashi", "Chaturdashi")

val YOGAS = listOf("Vishkambha", "Priti", "Ayushman", "Saubhagya", "Shobhana", "Atiganda", "Sukarma", "Dhriti", "Shula", "Ganda", "Vriddhi", "Dhruva", "Vyaghata", "Harshana", "Vajra", "Siddhi", "Vyatipata", "Variyana", "Parigha", "Shiva", "Siddha", "Sadhya", "Shubha", "Shukla", "Brahma", "Indra", "Vaidhriti")

val KARANAS = listOf("Bava", "Balava", "Kaulava", "Taitila", "Garaja", "Vanija", "Vishti")

/** Natural friendship: row = planet, column = other planet, both in order Su Mo Ma Me Ju Ve Sa. F friend, N neutral, E enemy. */
val FRIENDSHIP_TABLE = listOf(
        listOf("N", "F", "F", "N", "F", "E", "E"),
        listOf("F", "N", "N", "F", "N", "N", "N"),
        listOf("F", "F", "N", "E", "F", "N", "N"),
        listOf("F", "E", "N", "N", "N", "F", "N"),
        listOf("F", "F", "F", "E", "N", "E", "N"),
        listOf("E", "E", "N", "F", "N", "N", "F"),
        listOf("E", "E", "E", "F", "N", "F", "N")
    )

val MAITRI_POINTS: Map<String, Double> = mapOf("FF" to 5, "FN" to 4, "NN" to 3, "EF" to 1, "EN" to 0.5, "EE" to 0)

val NAK_LORDS = listOf("Ke", "Ve", "Su", "Mo", "Ma", "Ra", "Ju", "Sa", "Me")

val NAK_DEITY = listOf("Ashwini Kumaras", "Yama", "Agni", "Brahma (Prajapati)", "Soma", "Rudra", "Aditi", "Brihaspati", "Sarpas (Nagas)", "Pitris", "Bhaga", "Aryaman", "Savitar", "Tvashtar (Vishwakarma)", "Vayu", "Indra and Agni", "Mitra", "Indra", "Nirriti", "Apah", "Vishvadevas", "Vishnu", "Vasus", "Varuna", "Aja Ekapada", "Ahir Budhnya", "Pushan")

val NAK_SYMBOL = listOf("Horse’s head", "Yoni", "Razor or flame", "Chariot", "Deer’s head", "Teardrop", "Quiver of arrows", "Cow’s udder", "Coiled serpent", "Royal throne", "Front legs of a bed", "Back legs of a bed", "Hand", "Bright jewel", "Young shoot in the wind", "Triumphal arch", "Lotus", "Earring", "Bunch of roots", "Water fan", "Elephant tusk", "Three footprints", "Drum", "Empty circle", "Front legs of a funeral cot", "Back legs of a funeral cot", "Fish or drum")

val NAK_SYLLABLES: List<List<String>> = listOf(
        listOf("Chu", "Che", "Cho", "La"),
        listOf("Li", "Lu", "Le", "Lo"),
        listOf("A", "I", "U", "E"),
        listOf("O", "Va", "Vi", "Vu"),
        listOf("Ve", "Vo", "Ka", "Ki"),
        listOf("Ku", "Gha", "Ng", "Chha"),
        listOf("Ke", "Ko", "Ha", "Hi"),
        listOf("Hu", "He", "Ho", "Da"),
        listOf("Di", "Du", "De", "Do"),
        listOf("Ma", "Mi", "Mu", "Me"),
        listOf("Mo", "Ta", "Ti", "Tu"),
        listOf("Te", "To", "Pa", "Pi"),
        listOf("Pu", "Sha", "Na", "Tha"),
        listOf("Pe", "Po", "Ra", "Ri"),
        listOf("Ru", "Re", "Ro", "Ta"),
        listOf("Ti", "Tu", "Te", "To"),
        listOf("Na", "Ni", "Nu", "Ne"),
        listOf("No", "Ya", "Yi", "Yu"),
        listOf("Ye", "Yo", "Bha", "Bhi"),
        listOf("Bhu", "Dha", "Pha", "Dha"),
        listOf("Bhe", "Bho", "Ja", "Ji"),
        listOf("Ju", "Je", "Jo", "Gha"),
        listOf("Ga", "Gi", "Gu", "Ge"),
        listOf("Go", "Sa", "Si", "Su"),
        listOf("Se", "So", "Da", "Di"),
        listOf("Du", "Tha", "Jha", "Na"),
        listOf("De", "Do", "Cha", "Chi")
    )

val ELEMENTS = listOf("Fire (Agni)", "Earth (Prithvi)", "Air (Vayu)", "Water (Jala)")

val QUALITIES = listOf("Movable (Chara)", "Fixed (Sthira)", "Dual (Dwiswabhava)")

class Remedy(val gem: String, val day: String, val mantra: String, val colour: String)
val REMEDY: Map<String, Remedy> = mapOf(
        "Su" to Remedy("Ruby", "Sunday", "Om Hraam Hreem Hraum Sah Suryaya Namah", "Red, orange"),
        "Mo" to Remedy("Pearl", "Monday", "Om Shraam Shreem Shraum Sah Chandraya Namah", "White, cream"),
        "Ma" to Remedy("Red coral", "Tuesday", "Om Kraam Kreem Kraum Sah Bhaumaya Namah", "Red"),
        "Me" to Remedy("Emerald", "Wednesday", "Om Braam Breem Braum Sah Budhaya Namah", "Green"),
        "Ju" to Remedy("Yellow sapphire", "Thursday", "Om Graam Greem Graum Sah Gurave Namah", "Yellow"),
        "Ve" to Remedy("Diamond or white sapphire", "Friday", "Om Draam Dreem Draum Sah Shukraya Namah", "White, pink"),
        "Sa" to Remedy("Blue sapphire", "Saturday", "Om Praam Preem Praum Sah Shanaischaraya Namah", "Dark blue, black"),
        "Ra" to Remedy("Hessonite (gomed)", "Saturday", "Om Bhraam Bhreem Bhraum Sah Rahave Namah", "Smoky, dark grey"),
        "Ke" to Remedy("Cat’s eye", "Tuesday", "Om Sraam Sreem Sraum Sah Ketave Namah", "Multicolour, grey")
    )

/** Bhinnashtakavarga: target planet -> contributor (or "As") -> houses that give a point. */
val BAV: Map<String, Map<String, List<Int>>> = mapOf(
        "Su" to mapOf("Su" to listOf(1, 2, 4, 7, 8, 9, 10, 11), "Mo" to listOf(3, 6, 10, 11), "Ma" to listOf(1, 2, 4, 7, 8, 9, 10, 11), "Me" to listOf(3, 5, 6, 9, 10, 11, 12), "Ju" to listOf(5, 6, 9, 11), "Ve" to listOf(6, 7, 12), "Sa" to listOf(1, 2, 4, 7, 8, 9, 10, 11), "As" to listOf(3, 4, 6, 10, 11, 12)),
        "Mo" to mapOf("Su" to listOf(3, 6, 7, 8, 10, 11), "Mo" to listOf(1, 3, 6, 7, 10, 11), "Ma" to listOf(2, 3, 5, 6, 9, 10, 11), "Me" to listOf(1, 3, 4, 5, 7, 8, 10, 11), "Ju" to listOf(1, 4, 7, 8, 10, 11, 12), "Ve" to listOf(3, 4, 5, 7, 9, 10, 11), "Sa" to listOf(3, 5, 6, 11), "As" to listOf(3, 6, 10, 11)),
        "Ma" to mapOf("Su" to listOf(3, 5, 6, 10, 11), "Mo" to listOf(3, 6, 11), "Ma" to listOf(1, 2, 4, 7, 8, 10, 11), "Me" to listOf(3, 5, 6, 11), "Ju" to listOf(6, 10, 11, 12), "Ve" to listOf(6, 8, 11, 12), "Sa" to listOf(1, 4, 7, 8, 9, 10, 11), "As" to listOf(1, 3, 6, 10, 11)),
        "Me" to mapOf("Su" to listOf(5, 6, 9, 11, 12), "Mo" to listOf(2, 4, 6, 8, 10, 11), "Ma" to listOf(1, 2, 4, 7, 8, 9, 10, 11), "Me" to listOf(1, 3, 5, 6, 9, 10, 11, 12), "Ju" to listOf(6, 8, 11, 12), "Ve" to listOf(1, 2, 3, 4, 5, 8, 9, 11), "Sa" to listOf(1, 2, 4, 7, 8, 9, 10, 11), "As" to listOf(1, 2, 4, 6, 8, 10, 11)),
        "Ju" to mapOf("Su" to listOf(1, 2, 3, 4, 7, 8, 9, 10, 11), "Mo" to listOf(2, 5, 7, 9, 11), "Ma" to listOf(1, 2, 4, 7, 8, 10, 11), "Me" to listOf(1, 2, 4, 5, 6, 9, 10, 11), "Ju" to listOf(1, 2, 3, 4, 7, 8, 10, 11), "Ve" to listOf(2, 5, 6, 9, 10, 11), "Sa" to listOf(3, 5, 6, 12), "As" to listOf(1, 2, 4, 5, 6, 7, 9, 10, 11)),
        "Ve" to mapOf("Su" to listOf(8, 11, 12), "Mo" to listOf(1, 2, 3, 4, 5, 8, 9, 11, 12), "Ma" to listOf(3, 5, 6, 9, 11, 12), "Me" to listOf(3, 5, 6, 9, 11), "Ju" to listOf(5, 6, 9, 10, 11), "Ve" to listOf(1, 2, 3, 4, 5, 8, 9, 10, 11), "Sa" to listOf(3, 4, 5, 8, 9, 10, 11), "As" to listOf(1, 2, 3, 4, 5, 8, 9, 11)),
        "Sa" to mapOf("Su" to listOf(1, 2, 4, 7, 8, 10, 11), "Mo" to listOf(3, 6, 11), "Ma" to listOf(3, 5, 6, 10, 11, 12), "Me" to listOf(6, 8, 9, 10, 11, 12), "Ju" to listOf(5, 6, 11, 12), "Ve" to listOf(6, 11, 12), "Sa" to listOf(3, 5, 6, 11), "As" to listOf(1, 3, 4, 6, 10, 11))
    )

val BAV_TOTALS: Map<String, Int> = mapOf("Su" to 48, "Mo" to 49, "Ma" to 39, "Me" to 54, "Ju" to 56, "Ve" to 52, "Sa" to 39)

val KAAL_SARP = listOf("Anant", "Kulik", "Vasuki", "Shankhpal", "Padma", "Mahapadma", "Takshak", "Karkotak", "Shankhachur", "Ghatak", "Vishdhar", "Sheshnag")

