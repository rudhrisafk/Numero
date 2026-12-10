package app.kundlimilan.ankjyotish.data

// GENERATED from numerology/texts.ts. Do not edit by hand.

class Profile(val title: String, val nature: String, val strengths: String, val watch: String, val love: String, val money: String, val career: String, val wellbeing: String)
class YearTheme(val title: String, val love: String, val money: String, val career: String, val advice: String, val focus: List<Int>)
class Lucky(val planet: String, val colors: String, val day: String, val gem: String, val direction: String, val friends: List<Int>)

val NUMBERS: Map<Int, Profile> = mapOf(
        1 to Profile("The Leader", "Independent, original and driven to start things.", "Initiative, courage, self-belief", "Ego, impatience, doing everything alone", "Loves with pride and loyalty. Needs a partner who respects your independence without competing.", "Earns best when in charge. Avoid big decisions made only to prove a point.", "Entrepreneurship, management, design, any role where you set direction.", "Stress shows when you never switch off. Keep a fixed rest time."),
        2 to Profile("The Diplomat", "Sensitive, cooperative and tuned to other people.", "Patience, tact, partnership", "Over-sensitivity, indecision, people-pleasing", "Deeply affectionate and attentive. Say what you need instead of hoping it is noticed.", "Grows steadily through partnerships and savings. Check emotional spending.", "Counselling, HR, teaching, diplomacy, creative teamwork.", "Moods affect energy. Sleep and calm routines help."),
        3 to Profile("The Creator", "Expressive, social and optimistic.", "Communication, imagination, charm", "Scattered focus, exaggeration, overspending", "Romantic and playful. Depth grows when you stay for the serious conversations too.", "Money comes through skill and visibility. A budget protects it.", "Media, writing, marketing, acting, teaching, content.", "Channel nervous energy into creative work and movement."),
        4 to Profile("The Builder", "Practical, disciplined and dependable.", "Method, loyalty, hard work", "Rigidity, worry, overwork", "Shows love through reliability. Remember to express it in words as well.", "Slow, solid accumulation. Property and long-term plans suit you.", "Engineering, operations, finance, architecture, administration.", "Posture and fatigue need attention. Schedule breaks."),
        5 to Profile("The Explorer", "Curious, adaptable and restless for freedom.", "Versatility, wit, persuasion", "Impulsiveness, boredom, risk-taking", "Needs variety and room to breathe. Commitment works when it still feels like an adventure.", "Quick gains and quick leaks. Automate savings before spending.", "Sales, travel, technology, trading, journalism, business.", "Restlessness calls for regular exercise and limits on stimulants."),
        6 to Profile("The Nurturer", "Caring, responsible and drawn to beauty and home.", "Devotion, harmony, taste", "Interference, self-sacrifice, perfectionism", "A committed partner who builds a warm home. Let others look after you too.", "Comfort-oriented earning and spending. Keep family help within a plan.", "Healthcare, teaching, design, hospitality, beauty, family business.", "You carry others’ stress. Protect your own time."),
        7 to Profile("The Seeker", "Analytical, private and drawn to deeper truth.", "Insight, research, focus", "Isolation, doubt, aloofness", "Loves quietly and selectively. Share your inner world so distance is not misread.", "Prefers careful, researched choices. Do not ignore routine money admin.", "Research, analysis, programming, science, spirituality, writing.", "Overthinking drains you. Time in nature restores."),
        8 to Profile("The Achiever", "Ambitious, resilient and built for responsibility.", "Authority, strategy, endurance", "Control, workaholism, material focus", "Protective and serious. Make time that has no goal attached to it.", "Strong earning potential after persistence. Avoid heavy leverage.", "Business leadership, law, finance, real estate, government.", "Pressure builds silently. Regular check-ups and rest are wise."),
        9 to Profile("The Humanitarian", "Generous, passionate and idealistic.", "Compassion, courage, vision", "Temper, scattered giving, holding on to the past", "Intense and big-hearted. Choose a partner who values your causes.", "Earns well but gives freely. Decide your giving amount in advance.", "Social work, medicine, armed forces, arts, public life.", "Anger and burnout are the risks. Physical activity releases both."),
        11 to Profile("The Visionary", "Intuitive and inspiring, with the sensitivity of 2 amplified.", "Intuition, inspiration, idealism", "Anxiety, self-doubt, impractical dreams", "Seeks a soul-level bond. Ground it in everyday honesty.", "Income follows purpose. Pair ideas with a practical plan.", "Guidance, creative arts, teaching, innovation, healing work.", "Nervous energy runs high. Quiet practice matters."),
        22 to Profile("The Master Builder", "Large-scale vision with the discipline of 4.", "Planning, leadership, execution", "Pressure, control, fear of falling short", "Wants a partner in building a life. Leave room for softness.", "Capable of large, lasting wealth through patient systems.", "Infrastructure, enterprise, public projects, institution building.", "Heavy responsibility needs deliberate recovery."),
        33 to Profile("The Master Teacher", "Selfless care with the warmth of 6 amplified.", "Compassion, guidance, creativity", "Martyrdom, over-giving", "Loves unconditionally. Healthy boundaries keep it sustainable.", "Value service fairly and charge for your skill.", "Education, healing, community leadership, arts.", "Emotional exhaustion is the main risk.")
    )

val YEARS: Map<Int, YearTheme> = mapOf(
        1 to YearTheme("New beginnings", "A fresh chapter: new connections or a reset in an existing one.", "Invest in your own start; income builds later.", "Launch, apply, pitch. Initiative is favoured.", "Start what you have been postponing.", listOf(3, 3, 5, 4)),
        2 to YearTheme("Partnership and patience", "The most relationship-centred year of the cycle.", "Share plans and avoid rushed commitments.", "Collaborate and let work mature.", "Wait, listen and build trust.", listOf(5, 3, 3, 3)),
        3 to YearTheme("Expression and growth", "Social, light and romantic.", "Money moves in and out; track it.", "Visibility, creativity and networking pay off.", "Share your work publicly.", listOf(4, 3, 4, 4)),
        4 to YearTheme("Foundation and work", "Stability matters more than excitement.", "Save, repay and organise.", "Hard work that sets up later results.", "Build systems and keep promises.", listOf(2, 4, 4, 2)),
        5 to YearTheme("Change and movement", "Surprises and new attraction; communicate clearly.", "Opportunities and risk arrive together.", "Job change, travel or new market possible.", "Stay flexible, avoid impulsive bets.", listOf(4, 3, 4, 3)),
        6 to YearTheme("Home and responsibility", "Traditionally linked with commitment, marriage and family.", "Spending on home and family rises.", "Service and reliability are noticed.", "Look after relationships and yourself.", listOf(5, 3, 3, 3)),
        7 to YearTheme("Reflection and learning", "Needs space and honest talk.", "Be conservative; research before acting.", "Study, skill up, refine.", "Slow down and go deeper.", listOf(2, 2, 3, 4)),
        8 to YearTheme("Power and results", "Balance ambition with time together.", "The strongest year for money matters, for gain or lesson.", "Promotion, expansion, authority.", "Ask for what your work is worth.", listOf(3, 5, 5, 3)),
        9 to YearTheme("Completion and release", "Closure, forgiveness and clarity.", "Clear dues; avoid large new ventures.", "Finish projects and hand over.", "Let go to make room.", listOf(3, 2, 3, 3))
    )

val LUCKY: Map<Int, Lucky> = mapOf(
        1 to Lucky("Sun", "Gold, orange", "Sunday", "Ruby", "East", listOf(1, 2, 3, 5, 9)),
        2 to Lucky("Moon", "White, cream", "Monday", "Pearl", "North-West", listOf(1, 2, 3, 5)),
        3 to Lucky("Jupiter", "Yellow", "Thursday", "Yellow sapphire", "North-East", listOf(1, 2, 3, 5, 7)),
        4 to Lucky("Rahu", "Blue, grey", "Saturday", "Hessonite", "South-West", listOf(1, 5, 6, 7)),
        5 to Lucky("Mercury", "Green", "Wednesday", "Emerald", "North", listOf(1, 2, 3, 5, 6)),
        6 to Lucky("Venus", "White, pink", "Friday", "Diamond / white sapphire", "South-East", listOf(1, 5, 6, 7)),
        7 to Lucky("Ketu", "Smoky grey, light green", "Monday", "Cat’s eye", "North-East", listOf(1, 4, 5, 6)),
        8 to Lucky("Saturn", "Navy, black", "Saturday", "Blue sapphire", "West", listOf(3, 5, 6)),
        9 to Lucky("Mars", "Red, maroon", "Tuesday", "Red coral", "South", listOf(1, 2, 3, 5))
    )

val GRID_MEANING: Map<Int, List<String>> = mapOf(
        1 to listOf("Communicates and asserts well.", "May struggle to voice feelings.", "Journal daily and practise speaking up."),
        2 to listOf("Sensitive and intuitive.", "May miss others’ feelings.", "Pause and ask before assuming."),
        3 to listOf("Imaginative and quick to learn.", "Self-expression may feel blocked.", "Read, write or learn something weekly."),
        4 to listOf("Organised and practical.", "Discipline does not come easily.", "Use fixed routines and checklists."),
        5 to listOf("Balanced and adaptable.", "Direction and balance can waver.", "Keep a steady daily anchor habit."),
        6 to listOf("Warm, family-minded and artistic.", "Home and support may feel distant.", "Make deliberate time for family and friends."),
        7 to listOf("Reflective, learns from experience.", "May avoid reflection or faith.", "Spend quiet time each day."),
        8 to listOf("Detail-minded with money sense.", "Details and finances slip.", "Review accounts every week."),
        9 to listOf("Idealistic and energetic.", "Motivation and recognition may lag.", "Set a visible goal and track it.")
    )

val KARMIC_DEBT: Map<Int, String> = mapOf(
        13 to "Work and persistence: results come through consistent effort, not shortcuts.",
        14 to "Freedom with discipline: watch excess and impulsive choices.",
        16 to "Humility: ego-driven structures tend to be rebuilt.",
        19 to "Self-reliance with generosity: accept help and share credit."
    )
