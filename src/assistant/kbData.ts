import { GANAS, NADIS, NAKSHATRAS, NAKSHATRA_GANA, NAKSHATRA_NADI, NAKSHATRA_YONI, SIGNS, SIGN_LORDS, TITHIS, YOGAS, KARANAS, YONIS, PLANET_NAMES } from '../engine/ashtakootData';
import { REMEDY } from '../engine/janamData';
import { VARGAS } from '../engine/janam';
import type { PlanetId } from '../engine/types';
import type { Entry } from './kb';

const low = (s: string) => s.toLowerCase();
const mk = (id: string, keys: string[], title: string, a: string, more?: string[]): Entry => ({ id, k: Array.from(new Set(keys.map(low))), title, a, more });
const short = (id: PlanetId) => PLANET_NAMES[id].split(' ')[0];

const DASHA_LORD: PlanetId[] = ['Ke', 'Ve', 'Su', 'Mo', 'Ma', 'Ra', 'Ju', 'Sa', 'Me'];
const DEITY = ['Ashwini Kumaras', 'Yama', 'Agni', 'Brahma (Prajapati)', 'Soma', 'Rudra', 'Aditi', 'Brihaspati', 'Sarpa (the Nagas)', 'the Pitris (ancestors)', 'Bhaga', 'Aryaman', 'Savitar', 'Tvashtar (Vishvakarma)', 'Vayu', 'Indra and Agni', 'Mitra', 'Indra', 'Nirriti', 'Apas (waters)', 'the Vishvadevas', 'Vishnu', 'the Vasus', 'Varuna', 'Aja Ekapada', 'Ahirbudhnya', 'Pushan'];
const SYMBOL = ['horse head', 'yoni (womb)', 'razor or flame', 'chariot or ox-cart', 'deer head', 'teardrop', 'quiver of arrows', 'cow udder or lotus', 'coiled serpent', 'royal throne', 'front legs of a bed', 'back legs of a bed', 'open hand', 'bright jewel or pearl', 'shoot swaying in the wind', 'triumphal archway', 'lotus', 'circular amulet or earring', 'tied roots', 'elephant tusk or fan', 'three footprints or ear', 'drum', 'empty circle', 'front of a funeral cot', 'back of a funeral cot', 'fish or drum'];
const ELEMENT = ['Fire', 'Earth', 'Air', 'Water'], MODE = ['Movable (Chara)', 'Fixed (Sthira)', 'Dual (Dvisvabhava)'];
const SIGN_HINDI = ['Mesha', 'Vrishabha', 'Mithuna', 'Karka', 'Simha', 'Kanya', 'Tula', 'Vrischika', 'Dhanu', 'Makara', 'Kumbha', 'Meena'];

const nakEntries = NAKSHATRAS.map((n, i) => {
  const lo = Math.floor((i * 360) / 27 / 30), hi = Math.floor(((i + 1) * 360) / 27 / 30 - 1e-9);
  const spans = lo === hi ? SIGNS[lo] : `${SIGNS[lo]} and ${SIGNS[hi]}`;
  const nl = low(n);
  return mk(`nak-${nl}`, [nl, `${nl} nakshatra`, `${nl} star`, `what is ${nl}`, `${nl} meaning`, `${nl} gana`, `${nl} nadi`, `${nl} yoni`], `${n} Nakshatra`,
    `${n} is nakshatra number ${i + 1} of 27. It spans ${spans}. Dasha lord: ${short(DASHA_LORD[i % 9])}. Deity: ${DEITY[i]}. Symbol: ${SYMBOL[i]}. For Guna Milan its Gana is ${GANAS[NAKSHATRA_GANA[i]]}, Yoni ${YONIS[NAKSHATRA_YONI[i]]} and Nadi ${NADIS[NAKSHATRA_NADI[i]]}.`,
    ['What is Nakshatra?', 'What is Gana?']);
});

const signEntries = SIGNS.map((s, i) => {
  const sl = low(s), hl = low(SIGN_HINDI[i]);
  return mk(`sign-${sl}`, [sl, `${sl} sign`, `${sl} rashi`, hl, `${hl} rashi`, `what is ${sl}`, `${sl} meaning`, `${sl} lord`], `${s} (${SIGN_HINDI[i]})`,
    `${s} (${SIGN_HINDI[i]}) is sign number ${i + 1}. Element: ${ELEMENT[i % 4]}. Quality: ${MODE[i % 3]}. Ruler: ${short(SIGN_LORDS[i])}. Counted from the Lagna it becomes house ${(((i - 0) % 12) + 1)} only when it is your rising sign; otherwise its house depends on your Lagna.`.replace(/ Counted from the Lagna.*$/, ' Its house in your chart depends on your Lagna.'),
    ['What is Rashi?', 'What is Lagna?']);
});

const SIGNIF: Record<PlanetId, string> = {
  Su: 'soul, vitality, father, authority, government and leadership', Mo: 'mind, emotions, mother, comfort and public life', Ma: 'energy, courage, siblings, property and drive',
  Me: 'intellect, speech, trade, learning and analysis', Ju: 'wisdom, teachers, children, fortune and growth', Ve: 'love, marriage, comforts, arts and vehicles',
  Sa: 'discipline, karma, delay, service and longevity', Ra: 'obsession, ambition, foreign matters, sudden gains and illusion', Ke: 'detachment, spirituality, past-life skills and sudden separation',
};
const PLANET_ALT: Record<PlanetId, string[]> = { Su: ['sun', 'surya', 'ravi'], Mo: ['moon', 'chandra', 'chandrama'], Ma: ['mars', 'mangal', 'kuja'], Me: ['mercury', 'budh'], Ju: ['jupiter', 'guru', 'brihaspati'], Ve: ['venus', 'shukra'], Sa: ['saturn', 'shani'], Ra: ['rahu'], Ke: ['ketu'] };
const EXALT_TXT: Partial<Record<PlanetId, string>> = { Su: 'exalted in Aries, debilitated in Libra', Mo: 'exalted in Taurus, debilitated in Scorpio', Ma: 'exalted in Capricorn, debilitated in Cancer', Me: 'exalted in Virgo, debilitated in Pisces', Ju: 'exalted in Cancer, debilitated in Capricorn', Ve: 'exalted in Pisces, debilitated in Virgo', Sa: 'exalted in Libra, debilitated in Aries' };
const planetEntries = (Object.keys(PLANET_NAMES) as PlanetId[]).map((id) => {
  const r = REMEDY[id], alts = PLANET_ALT[id];
  const keys = alts.flatMap((a) => [`${a} planet`, `${a} graha`, `what is ${a}`, `${a} meaning`, `${a} significator`, `${a} remedy`, `${a} gemstone`, `${a} mantra`]);
  return mk(`planet-${id}`, keys, `${short(id)} (${alts[0]})`,
    `${PLANET_NAMES[id]} signifies ${SIGNIF[id]}. ${EXALT_TXT[id] ? `It is ${EXALT_TXT[id]}.` : 'Rahu and Ketu are shadow points; their exaltation is debated between schools, so the app does not use it.'} Traditional associations: day ${r.day}, gemstone ${r.gem}, colours ${r.colour}. Beej mantra: ${r.mantra}.`,
    ['What is my dasha now?', 'Show remedies']);
});

const HOUSE: [string, string][] = [
  ['self, body, personality and the start of life', 'Lagna'], ['wealth, speech, family and food', 'Dhana'], ['effort, courage, siblings and communication', 'Sahaja'], ['home, mother, vehicles and peace of mind', 'Sukha'],
  ['children, learning, creativity and merit', 'Putra'], ['work, health, debts, rivals and service', 'Ripu'], ['marriage, partnerships and business partners', 'Kalatra'], ['sudden change, longevity, secrets and inheritance', 'Randhra'],
  ['luck, dharma, father, teachers and long journeys', 'Dharma'], ['career, status, authority and public image', 'Karma'], ['gains, income, networks and fulfilment of wishes', 'Labha'], ['rest, expenses, foreign lands, isolation and moksha', 'Vyaya'],
];
const SPELL = ['first', 'second', 'third', 'fourth', 'fifth', 'sixth', 'seventh', 'eighth', 'ninth', 'tenth', 'eleventh', 'twelfth'];
const ORD = ['1st', '2nd', '3rd', '4th', '5th', '6th', '7th', '8th', '9th', '10th', '11th', '12th'];
const houseEntries = HOUSE.map(([t, n], i) => mk(`house-${i + 1}`, [ORD[i], `${ORD[i]} house`, `house ${i + 1}`, `${i + 1}th house`, `${SPELL[i]} house`, SPELL[i], `${n.toLowerCase()} bhava`, `${ORD[i]} bhava`, `${i + 1} bhava`], `${ORD[i]} house (${n} bhava)`,
  `The ${ORD[i]} house (${n} bhava) covers ${t}.${[6, 8, 12].includes(i + 1) ? ' It is a dusthana (difficult house); its lord is read with care.' : ''}${[1, 4, 7, 10].includes(i + 1) ? ' It is a kendra (angle), a pillar of the chart.' : ''}${[1, 5, 9].includes(i + 1) ? ' It is a trikona (trine), a house of support.' : ''}`,
  ['What are houses?']));

const vargaEntries = VARGAS.map((v) => mk(`varga-${v.n}`, [`d${v.n}`, `d-${v.n}`, `${v.name.split(' ')[1].toLowerCase()}`, `d${v.n} chart`, `${v.name.toLowerCase()}`], v.name, `${v.name} is the divisional chart for: ${v.area.toLowerCase()}. In the app it is under Janam > Charts, and it is also in the PDF report.`, ['What are divisional charts?']));

const GROUP = ['Nanda', 'Bhadra', 'Jaya', 'Rikta', 'Purna'];
const tithiEntries = Array.from({ length: 15 }, (_, i) => {
  const name = i === 14 ? 'Purnima' : TITHIS[i], g = GROUP[i % 5];
  const nl = low(name);
  const extra = i === 14 ? ' Purnima is the full Moon (Shukla) day; Amavasya is the new Moon (Krishna) day.' : '';
  return mk(`tithi-${nl}`, [nl, `${nl} tithi`, `what is ${nl}`, `${nl} meaning`, ...(i === 14 ? ['amavasya', 'full moon', 'new moon'] : [])], `${name} tithi`,
    `${name} is tithi number ${i + 1} of each fortnight. It belongs to the ${g} group (${g === 'Rikta' ? 'generally avoided for auspicious starts' : g === 'Purna' ? 'complete, good for finishing and celebrating' : g === 'Nanda' ? 'joyful, good for celebrations and arts' : g === 'Bhadra' ? 'good for health and welfare matters' : 'good for victory, study and competitions'}). A tithi is 12 degrees of Moon-Sun separation, and the app shows today's tithi in Janam > Today.${extra}`, ['What is Panchang?']);
});
const BAD_YOGA = [0, 5, 8, 9, 12, 14, 16, 18, 26];
const yogaEntries = YOGAS.map((y, i) => mk(`pyoga-${low(y)}`, [`${low(y)} yoga`, `${low(y)} panchang`, `what is ${low(y)}`], `${y} yoga (panchang)`,
  `${y} is panchang yoga number ${i + 1} of 27, formed from the combined motion of Sun and Moon. It is generally considered ${BAD_YOGA.includes(i) ? 'inauspicious, so it is avoided for new beginnings' : 'auspicious or neutral'}. This is different from the chart yogas like Gaja Kesari.`, ['What is Panchang?']));
const karanaEntries = [...KARANAS, 'Shakuni', 'Chatushpada', 'Naga', 'Kimstughna'].map((k) => mk(`karana-${low(k)}`, [`${low(k)} karana`, `${low(k)} karan`, ...(k === 'Vishti' ? ['bhadra', 'bhadra kaal'] : [])], `${k} karana`,
  `${k} is one of the 11 karanas (half a tithi). ${k === 'Vishti' ? 'Vishti (Bhadra) is considered inauspicious for new auspicious work.' : ['Shakuni', 'Chatushpada', 'Naga', 'Kimstughna'].includes(k) ? 'It is a fixed karana that occurs only around the new Moon.' : 'It is a repeating (movable) karana and generally neutral to good.'}`, ['What is Panchang?']));

const VARA: [string, string, string, string][] = [
  ['Sunday', 'Sun', 'red, orange', 'authority, government work and health matters'], ['Monday', 'Moon', 'white, cream', 'travel, mind-related and home matters'], ['Tuesday', 'Mars', 'red', 'property, courage and competitions'],
  ['Wednesday', 'Mercury', 'green', 'business, study and communication'], ['Thursday', 'Jupiter', 'yellow', 'learning, teachers, finance and auspicious starts'], ['Friday', 'Venus', 'white, pink', 'love, arts, shopping and comforts'], ['Saturday', 'Saturn', 'blue, black', 'discipline, service and long-term work'],
];
const varaEntries = VARA.map(([d, p, c, g]) => mk(`vara-${low(d)}`, [low(d), `${low(d)} vara`, `${low(d)} ka`, `${low(d)} fasting`, `${low(d)} vrat`], d, `${d} is ruled by ${p}. Colours: ${c}. Traditionally good for ${g}.`, ['What is Rahu kaal?']));

/** Hand-written entries for the newer app features. */
const FEATURES: Entry[] = [
  mk('panchang', ['panchang', 'panchaang', 'five limbs', 'vara tithi'], 'Panchang', 'Panchang has five parts: Vara (weekday), Tithi (lunar day), Nakshatra, Yoga and Karana. The app shows them with end times in Janam > Today, computed from the Sun and Moon at sunrise for your birth place, along with Rahu kaal, Yamaganda, Gulika and Abhijit muhurat.', ['What is Rahu kaal?', 'What is Abhijit muhurat?']),
  mk('rahukaal', ['rahu kaal', 'rahukaal', 'rahu kal', 'rahu kalam', 'yamaganda', 'gulika', 'gulika kaal', 'inauspicious time'], 'Rahu kaal, Yamaganda, Gulika', 'The daylight (sunrise to sunset) is split into 8 equal parts. Rahu kaal, Yamaganda and Gulika each take one part, which depends on the weekday. These parts are traditionally avoided for starting new work, but not for routine activity. Janam > Today shows the exact times for your place and date.', ['What is Panchang?']),
  mk('abhijit', ['abhijit', 'abhijit muhurat', 'abhijeet'], 'Abhijit muhurat', 'Abhijit is the middle 1/15 of the day (about 48 minutes around local noon), traditionally good for starting work. It is usually not used on Wednesday. The app shows it in Janam > Today.', ['What is Panchang?']),
  mk('muhurat', ['muhurat', 'muhurt', 'auspicious date', 'shubh muhurat', 'griha pravesh', 'griha pravesh date', 'vehicle date', 'good date for marriage'], 'Muhurat finder', 'Janam > Muhurat scores dates for marriage, griha pravesh, vehicle purchase, business start and travel using tithi, nakshatra, weekday, yoga and karana, and can also use your own Chandra bala and Tara bala. Final dates should be checked with a local pandit, since Lagna, Chaturmas, Pitru Paksha and Guru or Shukra asta are not computed.', ['What is Chandra bala?']),
  mk('chandrabala', ['chandra bala', 'chandrabala', 'tara bala', 'tarabala'], 'Chandra bala and Tara bala', 'Chandra bala checks the transit Moon: it is good when the Moon is in the 1st, 3rd, 6th, 7th, 10th or 11th house from your birth Moon. Tara bala counts from your birth star to today’s star in groups of 9; Sampat, Kshema, Sadhaka, Mitra and Ati-mitra are good, while Vipat, Pratyari and Vadha are not. Janam > Today shows both.', ['What is gochar?']),
  mk('gochar2', ['daily rashifal', 'today rashifal', 'aaj ka rashifal', 'my day', 'today horoscope', 'daily horoscope', 'gochar today'], 'Daily reading (Gochar)', 'Janam > Today counts each planet’s current house from your birth Moon and marks it supportive or less supportive by the classical gochar rules, then adds Chandra bala and Tara bala. It describes tendencies for the day, not fixed events.', ['What is Chandra bala?']),
  mk('varshaphal', ['varshaphal', 'varsha phal', 'yearly chart', 'solar return', 'birthday chart', 'muntha', 'tajaka'], 'Varshaphal (yearly chart)', 'Varshaphal is the chart cast for the moment the Sun returns to its exact birth position each year. Muntha is the birth Lagna advanced by one sign per year; where it falls in the year chart (and the strength of its lord) colours the year. The app gives a simplified Tajaka reading in Janam > Varshaphal.', ['What is Muntha?']),
  mk('kp', ['kp', 'kp system', 'krishnamurti', 'sub lord', 'sublord', 'sub-lord', 'star lord', 'cuspal'], 'KP sub-lords', 'In the KP system each nakshatra is divided into nine unequal parts in Vimshottari proportions, giving the star lord and sub lord of a point. Janam > KP sub-lords lists them for the Lagna and every planet. KP normally uses the Krishnamurti ayanamsa and Placidus houses, so near a boundary it can differ from KP software.', ['What is Nakshatra?']),
  mk('gemguide', ['gemstone guide', 'which gemstone', 'which stone', 'ratna', 'ratan', 'gem for me', 'life stone', 'uparatna', 'upratna', 'which ratna', 'which gemstone should i wear', 'gemstone should i wear', 'what gemstone', 'wear gemstone', 'wear stone', 'should i wear'], 'Gemstone guide', 'Janam > Gemstone guide checks the lords of your Lagna, 5th and 9th houses (supportive) and the lords of only 6th, 8th and 12th houses (usually avoided), and lists the stone, a cheaper uparatna, metal, finger and start day. It is a traditional guide: use natural, untreated stones and confirm with a qualified astrologer first.', ['Show remedies']),
  mk('lalkitab', ['lal kitab', 'lalkitab', 'lal kitaab', 'pakka ghar', 'pakka ghar'], 'Lal Kitab', 'Lal Kitab is a separate remedial system with its own house rules. Janam > Lal Kitab shows the fixed parts only: each planet’s house owner (Malik), its permanent house (Pakka ghar) and its exalted or debilitated houses. Its predictions and remedies are not included because no complete verified source was found.'),
  mk('profiles', ['saved profile', 'save profile', 'save details', 'load profile', 'save my details', 'save karna', 'profile save'], 'Saved profiles', 'On the birth form (and the numerology form) use Save this profile to keep a person on this device, and the dropdown to load them later. The app still starts fresh each time; saved profiles are only used when you pick one.', ['How do I share?']),
  mk('sharecard', ['share card', 'share image', 'whatsapp', 'share karna', 'share result', 'share kaise'], 'Share card', 'The Share card button makes a clean image of the key result (score, lagna and dasha, or numbers) with no full birth date, and opens the phone’s share sheet. In a browser it downloads the image instead.', ['Saved profiles']),
  mk('reminders', ['reminder', 'reminders', 'notification', 'notifications', 'alert', 'notify me'], 'Reminders', 'Janam > Outlook > Turn on reminders sets a notification at 9:00 AM the day before each dasha change and major planet sign change for the next 3 years. It works in the Android app only and needs notification permission.', ['What is Outlook?']),
  mk('language', ['hindi', 'language', 'hindi me', 'bhasha', 'hindi mein', 'हिंदी'], 'Hindi interface', 'Use the हि / EN button at the top to switch the app’s menus, tabs and main buttons to Hindi. The detailed readings and PDF reports are still in English for now.'),
  mk('pdf', ['pdf', 'download report', 'print report', 'page numbers', 'table of contents', 'contents', 'report download'], 'PDF reports', 'Download / Print Report makes a full PDF of the current mode. The Janam and Match reports start with a contents page, and pages are numbered as “page / total” when the print engine supports it.'),
  mk('accuracy', ['accurate', 'accuracy', 'how accurate', 'reliable', 'trust', 'sahi hai', 'ayanamsa', 'lahiri'], 'How accurate are the results?', 'Planet positions are computed with astronomy-engine using the Lahiri (Chitrapaksha) ayanamsa and the mean lunar node, with whole-sign houses. Birth time and place accuracy matters most for the Lagna and divisional charts. Predictions and timings are traditional tendencies, not guarantees.'),
  mk('ai', ['ai', 'chatgpt', 'real ai', 'are you ai', 'who are you', 'kaun ho'], 'About this assistant', 'I am the app’s built-in helper. I answer from a knowledge base stored inside the app, and from your own result, so I work offline. I am not a live AI chat, so I can only answer what this knowledge covers.'),
];

export const GENERATED: Entry[] = [...FEATURES, ...nakEntries, ...planetEntries, ...signEntries, ...houseEntries, ...vargaEntries, ...tithiEntries, ...yogaEntries, ...karanaEntries, ...varaEntries];
