export interface Profile { title: string; nature: string; strengths: string; watch: string; love: string; money: string; career: string; wellbeing: string }
const p = (title: string, nature: string, strengths: string, watch: string, love: string, money: string, career: string, wellbeing: string): Profile =>
  ({ title, nature, strengths, watch, love, money, career, wellbeing });

export const NUMBERS: Record<number, Profile> = {
  1: p('The Leader', 'Independent, original and driven to start things.', 'Initiative, courage, self-belief', 'Ego, impatience, doing everything alone', 'Loves with pride and loyalty. Needs a partner who respects your independence without competing.', 'Earns best when in charge. Avoid big decisions made only to prove a point.', 'Entrepreneurship, management, design, any role where you set direction.', 'Stress shows when you never switch off. Keep a fixed rest time.'),
  2: p('The Diplomat', 'Sensitive, cooperative and tuned to other people.', 'Patience, tact, partnership', 'Over-sensitivity, indecision, people-pleasing', 'Deeply affectionate and attentive. Say what you need instead of hoping it is noticed.', 'Grows steadily through partnerships and savings. Check emotional spending.', 'Counselling, HR, teaching, diplomacy, creative teamwork.', 'Moods affect energy. Sleep and calm routines help.'),
  3: p('The Creator', 'Expressive, social and optimistic.', 'Communication, imagination, charm', 'Scattered focus, exaggeration, overspending', 'Romantic and playful. Depth grows when you stay for the serious conversations too.', 'Money comes through skill and visibility. A budget protects it.', 'Media, writing, marketing, acting, teaching, content.', 'Channel nervous energy into creative work and movement.'),
  4: p('The Builder', 'Practical, disciplined and dependable.', 'Method, loyalty, hard work', 'Rigidity, worry, overwork', 'Shows love through reliability. Remember to express it in words as well.', 'Slow, solid accumulation. Property and long-term plans suit you.', 'Engineering, operations, finance, architecture, administration.', 'Posture and fatigue need attention. Schedule breaks.'),
  5: p('The Explorer', 'Curious, adaptable and restless for freedom.', 'Versatility, wit, persuasion', 'Impulsiveness, boredom, risk-taking', 'Needs variety and room to breathe. Commitment works when it still feels like an adventure.', 'Quick gains and quick leaks. Automate savings before spending.', 'Sales, travel, technology, trading, journalism, business.', 'Restlessness calls for regular exercise and limits on stimulants.'),
  6: p('The Nurturer', 'Caring, responsible and drawn to beauty and home.', 'Devotion, harmony, taste', 'Interference, self-sacrifice, perfectionism', 'A committed partner who builds a warm home. Let others look after you too.', 'Comfort-oriented earning and spending. Keep family help within a plan.', 'Healthcare, teaching, design, hospitality, beauty, family business.', 'You carry others’ stress. Protect your own time.'),
  7: p('The Seeker', 'Analytical, private and drawn to deeper truth.', 'Insight, research, focus', 'Isolation, doubt, aloofness', 'Loves quietly and selectively. Share your inner world so distance is not misread.', 'Prefers careful, researched choices. Do not ignore routine money admin.', 'Research, analysis, programming, science, spirituality, writing.', 'Overthinking drains you. Time in nature restores.'),
  8: p('The Achiever', 'Ambitious, resilient and built for responsibility.', 'Authority, strategy, endurance', 'Control, workaholism, material focus', 'Protective and serious. Make time that has no goal attached to it.', 'Strong earning potential after persistence. Avoid heavy leverage.', 'Business leadership, law, finance, real estate, government.', 'Pressure builds silently. Regular check-ups and rest are wise.'),
  9: p('The Humanitarian', 'Generous, passionate and idealistic.', 'Compassion, courage, vision', 'Temper, scattered giving, holding on to the past', 'Intense and big-hearted. Choose a partner who values your causes.', 'Earns well but gives freely. Decide your giving amount in advance.', 'Social work, medicine, armed forces, arts, public life.', 'Anger and burnout are the risks. Physical activity releases both.'),
  11: p('The Visionary', 'Intuitive and inspiring, with the sensitivity of 2 amplified.', 'Intuition, inspiration, idealism', 'Anxiety, self-doubt, impractical dreams', 'Seeks a soul-level bond. Ground it in everyday honesty.', 'Income follows purpose. Pair ideas with a practical plan.', 'Guidance, creative arts, teaching, innovation, healing work.', 'Nervous energy runs high. Quiet practice matters.'),
  22: p('The Master Builder', 'Large-scale vision with the discipline of 4.', 'Planning, leadership, execution', 'Pressure, control, fear of falling short', 'Wants a partner in building a life. Leave room for softness.', 'Capable of large, lasting wealth through patient systems.', 'Infrastructure, enterprise, public projects, institution building.', 'Heavy responsibility needs deliberate recovery.'),
  33: p('The Master Teacher', 'Selfless care with the warmth of 6 amplified.', 'Compassion, guidance, creativity', 'Martyrdom, over-giving', 'Loves unconditionally. Healthy boundaries keep it sustainable.', 'Value service fairly and charge for your skill.', 'Education, healing, community leadership, arts.', 'Emotional exhaustion is the main risk.'),
};

export interface YearTheme { title: string; love: string; money: string; career: string; advice: string; focus: [number, number, number, number] }
const y = (title: string, love: string, money: string, career: string, advice: string, focus: [number, number, number, number]): YearTheme => ({ title, love, money, career, advice, focus });
/** focus = traditional emphasis out of 5 for love, money, career, wellbeing. */
export const YEARS: Record<number, YearTheme> = {
  1: y('New beginnings', 'A fresh chapter: new connections or a reset in an existing one.', 'Invest in your own start; income builds later.', 'Launch, apply, pitch. Initiative is favoured.', 'Start what you have been postponing.', [3, 3, 5, 4]),
  2: y('Partnership and patience', 'The most relationship-centred year of the cycle.', 'Share plans and avoid rushed commitments.', 'Collaborate and let work mature.', 'Wait, listen and build trust.', [5, 3, 3, 3]),
  3: y('Expression and growth', 'Social, light and romantic.', 'Money moves in and out; track it.', 'Visibility, creativity and networking pay off.', 'Share your work publicly.', [4, 3, 4, 4]),
  4: y('Foundation and work', 'Stability matters more than excitement.', 'Save, repay and organise.', 'Hard work that sets up later results.', 'Build systems and keep promises.', [2, 4, 4, 2]),
  5: y('Change and movement', 'Surprises and new attraction; communicate clearly.', 'Opportunities and risk arrive together.', 'Job change, travel or new market possible.', 'Stay flexible, avoid impulsive bets.', [4, 3, 4, 3]),
  6: y('Home and responsibility', 'Traditionally linked with commitment, marriage and family.', 'Spending on home and family rises.', 'Service and reliability are noticed.', 'Look after relationships and yourself.', [5, 3, 3, 3]),
  7: y('Reflection and learning', 'Needs space and honest talk.', 'Be conservative; research before acting.', 'Study, skill up, refine.', 'Slow down and go deeper.', [2, 2, 3, 4]),
  8: y('Power and results', 'Balance ambition with time together.', 'The strongest year for money matters, for gain or lesson.', 'Promotion, expansion, authority.', 'Ask for what your work is worth.', [3, 5, 5, 3]),
  9: y('Completion and release', 'Closure, forgiveness and clarity.', 'Clear dues; avoid large new ventures.', 'Finish projects and hand over.', 'Let go to make room.', [3, 2, 3, 3]),
};

export const LUCKY: Record<number, { planet: string; colors: string; day: string; gem: string; direction: string; friends: number[] }> = {
  1: { planet: 'Sun', colors: 'Gold, orange', day: 'Sunday', gem: 'Ruby', direction: 'East', friends: [1, 2, 3, 5, 9] },
  2: { planet: 'Moon', colors: 'White, cream', day: 'Monday', gem: 'Pearl', direction: 'North-West', friends: [1, 2, 3, 5] },
  3: { planet: 'Jupiter', colors: 'Yellow', day: 'Thursday', gem: 'Yellow sapphire', direction: 'North-East', friends: [1, 2, 3, 5, 7] },
  4: { planet: 'Rahu', colors: 'Blue, grey', day: 'Saturday', gem: 'Hessonite', direction: 'South-West', friends: [1, 5, 6, 7] },
  5: { planet: 'Mercury', colors: 'Green', day: 'Wednesday', gem: 'Emerald', direction: 'North', friends: [1, 2, 3, 5, 6] },
  6: { planet: 'Venus', colors: 'White, pink', day: 'Friday', gem: 'Diamond / white sapphire', direction: 'South-East', friends: [1, 5, 6, 7] },
  7: { planet: 'Ketu', colors: 'Smoky grey, light green', day: 'Monday', gem: 'Cat’s eye', direction: 'North-East', friends: [1, 4, 5, 6] },
  8: { planet: 'Saturn', colors: 'Navy, black', day: 'Saturday', gem: 'Blue sapphire', direction: 'West', friends: [3, 5, 6] },
  9: { planet: 'Mars', colors: 'Red, maroon', day: 'Tuesday', gem: 'Red coral', direction: 'South', friends: [1, 2, 3, 5] },
};

export const GRID_MEANING: Record<number, [present: string, missing: string, remedy: string]> = {
  1: ['Communicates and asserts well.', 'May struggle to voice feelings.', 'Journal daily and practise speaking up.'],
  2: ['Sensitive and intuitive.', 'May miss others’ feelings.', 'Pause and ask before assuming.'],
  3: ['Imaginative and quick to learn.', 'Self-expression may feel blocked.', 'Read, write or learn something weekly.'],
  4: ['Organised and practical.', 'Discipline does not come easily.', 'Use fixed routines and checklists.'],
  5: ['Balanced and adaptable.', 'Direction and balance can waver.', 'Keep a steady daily anchor habit.'],
  6: ['Warm, family-minded and artistic.', 'Home and support may feel distant.', 'Make deliberate time for family and friends.'],
  7: ['Reflective, learns from experience.', 'May avoid reflection or faith.', 'Spend quiet time each day.'],
  8: ['Detail-minded with money sense.', 'Details and finances slip.', 'Review accounts every week.'],
  9: ['Idealistic and energetic.', 'Motivation and recognition may lag.', 'Set a visible goal and track it.'],
};

export const KARMIC_DEBT: Record<number, string> = {
  13: 'Work and persistence: results come through consistent effort, not shortcuts.',
  14: 'Freedom with discipline: watch excess and impulsive choices.',
  16: 'Humility: ego-driven structures tend to be rebuilt.',
  19: 'Self-reliance with generosity: accept help and share credit.',
};
