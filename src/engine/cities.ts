export interface City { name: string; region: string; country: string; lat: number; lon: number; zone: string }

export const placeLabel = (c: City) => [c.name, c.region !== c.name ? c.region : '', c.country].filter(Boolean).join(', ');

/** Shown before the user types, so common choices are one tap away. */
export const FEATURED: City[] = ([
  ['Delhi', 'India', 28.652, 77.231], ['Mumbai', 'India', 19.073, 72.883], ['Bengaluru', 'India', 12.972, 77.594], ['Chandigarh', 'India', 30.736, 76.788],
  ['Jaipur', 'India', 26.92, 75.788], ['Lucknow', 'India', 26.839, 80.923], ['Kolkata', 'India', 22.563, 88.363], ['Chennai', 'India', 13.088, 80.278],
] as const).map(([name, country, lat, lon]) => ({ name, region: '', country, lat, lon, zone: 'Asia/Kolkata' }));

/** Common former or alternative spellings. */
const ALIASES: Record<string, string> = {
  bombay: 'mumbai', calcutta: 'kolkata', madras: 'chennai', bangalore: 'bengaluru', gurgaon: 'gurugram', allahabad: 'prayagraj',
  banaras: 'varanasi', benares: 'varanasi', baroda: 'vadodara', mysore: 'mysuru', mangalore: 'mangaluru', trivandrum: 'thiruvananthapuram',
  cochin: 'kochi', calicut: 'kozhikode', poona: 'pune', simla: 'shimla', pondicherry: 'puducherry', vizag: 'visakhapatnam', trichy: 'tiruchirappalli',
};

const LETTERS: Record<string, string> = { ø: 'o', ł: 'l', đ: 'd', ß: 'ss', æ: 'ae', œ: 'oe', ı: 'i' };
const plain = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f’']/g, '').toLowerCase().replace(/[øłđßæœı]/g, (c) => LETTERS[c]);

export interface CityIndex { size: number; zones: string[]; search: (query: string, limit?: number) => City[] }

/** Parses the packed GeoNames table (rows are already sorted by population). */
export function parseCities(text: string): CityIndex {
  const lines = text.split('\n');
  const [countries, regions, zones] = JSON.parse(lines[0]) as [string[], string[], string[]];
  const rows = lines.slice(1);
  const keys = rows.map((r) => plain(r.slice(0, r.indexOf('\t'))));
  const countryKeys = countries.map(plain), regionKeys = regions.map(plain);

  const toCity = (row: string): City => {
    const [name, c, r, lat, lon, z] = row.split('\t');
    return { name, country: countries[+c], region: regions[+r], lat: +lat, lon: +lon, zone: zones[+z] };
  };

  return {
    size: rows.length,
    zones,
    search(query, limit = 40) {
      const [head = '', ...rest] = plain(query).split(',').map((s) => s.trim());
      if (!head) return [];
      const q = ALIASES[head] ?? head;
      const filters = rest.filter(Boolean);
      const exact: City[] = [], starts: City[] = [], contains: City[] = [];
      for (let i = 0; i < rows.length; i++) {
        const key = keys[i];
        const at = key.indexOf(q);
        if (at < 0) continue;
        const bucket = key === q ? exact : at === 0 ? starts : contains;
        if (bucket.length >= limit) continue;
        if (filters.length) {
          const parts = rows[i].split('\t');
          if (!filters.every((f) => countryKeys[+parts[1]].includes(f) || regionKeys[+parts[2]].includes(f))) continue;
        }
        bucket.push(toCity(rows[i]));
      }
      return [...exact, ...starts, ...contains].slice(0, limit);
    },
  };
}

export async function unpackCities(base64: string): Promise<CityIndex> {
  const bytes = Uint8Array.from(atob(base64.trim()), (ch) => ch.charCodeAt(0));
  const stream = new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'));
  return parseCities(await new Response(stream).text());
}
