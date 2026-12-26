import { useSyncExternalStore } from 'react';

export type Lang = 'en' | 'hi';
const KEY = 'km-lang';
let lang: Lang = 'en';
try { if (localStorage.getItem(KEY) === 'hi') lang = 'hi'; } catch { /* storage unavailable */ }
const subs = new Set<() => void>();

export function setLang(l: Lang) {
  lang = l;
  try { localStorage.setItem(KEY, l); } catch { /* ignore */ }
  try { document.documentElement.lang = l; } catch { /* ignore */ }
  subs.forEach((f) => f());
}
export const getLang = () => lang;
export function useLang(): Lang { return useSyncExternalStore((f) => { subs.add(f); return () => { subs.delete(f); }; }, () => lang); }

/** Interface text only. Reading and report texts stay in English. */
const HI: Record<string, string> = {
  // modes
  Match: 'मिलान', Janam: 'जन्म कुंडली', Numerology: 'अंक ज्योतिष',
  // match tabs
  Overview: 'सारांश', Ashtakoot: 'अष्टकूट', 'Dosha & Insights': 'दोष और जानकारी', 'Full report': 'पूरी रिपोर्ट', 'Kundli Charts': 'कुंडली चार्ट', Horoscopes: 'राशिफल', Dasha: 'दशा',
  // janam tabs
  Today: 'आज', Charts: 'चार्ट', Houses: 'भाव', 'Yogas & Doshas': 'योग और दोष', 'Planet analysis': 'ग्रह विश्लेषण', Marriage: 'विवाह', 'Career peak': 'करियर शिखर', 'Life areas': 'जीवन क्षेत्र',
  Outlook: 'आगे का दृष्टिकोण', Muhurat: 'मुहूर्त', Varshaphal: 'वर्षफल', Ashtakavarga: 'अष्टकवर्ग', Transits: 'गोचर', Remedies: 'उपाय', 'Gemstone guide': 'रत्न मार्गदर्शिका', 'KP sub-lords': 'केपी सब-लॉर्ड', 'Lal Kitab': 'लाल किताब', 'Vrat dates': 'व्रत तिथियाँ', 'Name letters': 'नामाक्षर',
  // numerology tabs
  'Core numbers': 'मुख्य अंक', 'Lo Shu grid': 'लो शु ग्रिड', 'Love, money, career': 'प्रेम, धन, करियर', Future: 'भविष्य', Lucky: 'शुभ', 'Name & tools': 'नाम और टूल', Compatibility: 'अनुकूलता',
  // buttons
  'Download / Print Report': 'रिपोर्ट डाउनलोड / प्रिंट', 'Download / Print Reading': 'रीडिंग डाउनलोड / प्रिंट', 'Share card': 'शेयर कार्ड', 'Copy Formatted Summary': 'सारांश कॉपी करें',
  'Generate Janam Kundli': 'जन्म कुंडली बनाएँ', 'Turn on reminders': 'रिमाइंडर चालू करें', 'Turn off': 'बंद करें', 'Save this profile': 'प्रोफ़ाइल सेव करें', Delete: 'हटाएँ',
  'Load saved profile': 'सेव प्रोफ़ाइल खोलें', 'No saved profiles': 'कोई सेव प्रोफ़ाइल नहीं', Ask: 'पूछें',
  // form labels
  'Full name': 'पूरा नाम', 'Role tag (optional)': 'भूमिका (वैकल्पिक)', 'Date of birth': 'जन्म तिथि', 'Time of birth': 'जन्म समय', 'Birth details': 'जन्म विवरण', Date: 'तारीख', Reminders: 'रिमाइंडर',
  'Marriage ': 'विवाह',
  'Running now': 'अभी चल रहा', 'Year reading': 'वर्ष का फल', 'Year chart positions': 'वर्ष कुंडली की स्थिति', 'Combination cautions': 'संयोजन सावधानियाँ',
  'Supportive areas': 'अनुकूल क्षेत्र', 'Go carefully with': 'सावधानी रखें', 'Age (completed years)': 'आयु (पूर्ण वर्ष)', From: 'से', Search: 'खोज',
};
export function t(s: string): string { return lang === 'hi' ? (HI[s] ?? s) : s; }
