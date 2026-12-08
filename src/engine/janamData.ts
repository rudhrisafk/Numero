import type { PlanetId } from './types';

export const NAK_LORDS: PlanetId[] = ['Ke', 'Ve', 'Su', 'Mo', 'Ma', 'Ra', 'Ju', 'Sa', 'Me'];
export const NAK_DEITY = ['Ashwini Kumaras', 'Yama', 'Agni', 'Brahma (Prajapati)', 'Soma', 'Rudra', 'Aditi', 'Brihaspati', 'Sarpas (Nagas)', 'Pitris', 'Bhaga', 'Aryaman', 'Savitar', 'Tvashtar (Vishwakarma)', 'Vayu', 'Indra and Agni', 'Mitra', 'Indra', 'Nirriti', 'Apah', 'Vishvadevas', 'Vishnu', 'Vasus', 'Varuna', 'Aja Ekapada', 'Ahir Budhnya', 'Pushan'];
export const NAK_SYMBOL = ['Horse’s head', 'Yoni', 'Razor or flame', 'Chariot', 'Deer’s head', 'Teardrop', 'Quiver of arrows', 'Cow’s udder', 'Coiled serpent', 'Royal throne', 'Front legs of a bed', 'Back legs of a bed', 'Hand', 'Bright jewel', 'Young shoot in the wind', 'Triumphal arch', 'Lotus', 'Earring', 'Bunch of roots', 'Water fan', 'Elephant tusk', 'Three footprints', 'Drum', 'Empty circle', 'Front legs of a funeral cot', 'Back legs of a funeral cot', 'Fish or drum'];
/** Traditional starting syllables, four padas per Nakshatra. */
export const NAK_SYLLABLES = [
  ['Chu', 'Che', 'Cho', 'La'], ['Li', 'Lu', 'Le', 'Lo'], ['A', 'I', 'U', 'E'], ['O', 'Va', 'Vi', 'Vu'], ['Ve', 'Vo', 'Ka', 'Ki'], ['Ku', 'Gha', 'Ng', 'Chha'],
  ['Ke', 'Ko', 'Ha', 'Hi'], ['Hu', 'He', 'Ho', 'Da'], ['Di', 'Du', 'De', 'Do'], ['Ma', 'Mi', 'Mu', 'Me'], ['Mo', 'Ta', 'Ti', 'Tu'], ['Te', 'To', 'Pa', 'Pi'],
  ['Pu', 'Sha', 'Na', 'Tha'], ['Pe', 'Po', 'Ra', 'Ri'], ['Ru', 'Re', 'Ro', 'Ta'], ['Ti', 'Tu', 'Te', 'To'], ['Na', 'Ni', 'Nu', 'Ne'], ['No', 'Ya', 'Yi', 'Yu'],
  ['Ye', 'Yo', 'Bha', 'Bhi'], ['Bhu', 'Dha', 'Pha', 'Dha'], ['Bhe', 'Bho', 'Ja', 'Ji'], ['Ju', 'Je', 'Jo', 'Gha'], ['Ga', 'Gi', 'Gu', 'Ge'], ['Go', 'Sa', 'Si', 'Su'],
  ['Se', 'So', 'Da', 'Di'], ['Du', 'Tha', 'Jha', 'Na'], ['De', 'Do', 'Cha', 'Chi'],
];
export const ELEMENTS = ['Fire (Agni)', 'Earth (Prithvi)', 'Air (Vayu)', 'Water (Jala)'];
export const QUALITIES = ['Movable (Chara)', 'Fixed (Sthira)', 'Dual (Dwiswabhava)'];

export const REMEDY: Record<PlanetId, { gem: string; day: string; mantra: string; colour: string }> = {
  Su: { gem: 'Ruby', day: 'Sunday', mantra: 'Om Hraam Hreem Hraum Sah Suryaya Namah', colour: 'Red, orange' },
  Mo: { gem: 'Pearl', day: 'Monday', mantra: 'Om Shraam Shreem Shraum Sah Chandraya Namah', colour: 'White, cream' },
  Ma: { gem: 'Red coral', day: 'Tuesday', mantra: 'Om Kraam Kreem Kraum Sah Bhaumaya Namah', colour: 'Red' },
  Me: { gem: 'Emerald', day: 'Wednesday', mantra: 'Om Braam Breem Braum Sah Budhaya Namah', colour: 'Green' },
  Ju: { gem: 'Yellow sapphire', day: 'Thursday', mantra: 'Om Graam Greem Graum Sah Gurave Namah', colour: 'Yellow' },
  Ve: { gem: 'Diamond or white sapphire', day: 'Friday', mantra: 'Om Draam Dreem Draum Sah Shukraya Namah', colour: 'White, pink' },
  Sa: { gem: 'Blue sapphire', day: 'Saturday', mantra: 'Om Praam Preem Praum Sah Shanaischaraya Namah', colour: 'Dark blue, black' },
  Ra: { gem: 'Hessonite (gomed)', day: 'Saturday', mantra: 'Om Bhraam Bhreem Bhraum Sah Rahave Namah', colour: 'Smoky, dark grey' },
  Ke: { gem: 'Cat’s eye', day: 'Tuesday', mantra: 'Om Sraam Sreem Sraum Sah Ketave Namah', colour: 'Multicolour, grey' },
};

/** Parashara Bhinnashtakavarga: houses (counted from the contributor) that give a point. */
type Row = Record<'Su' | 'Mo' | 'Ma' | 'Me' | 'Ju' | 'Ve' | 'Sa' | 'As', number[]>;
export const BAV: Record<'Su' | 'Mo' | 'Ma' | 'Me' | 'Ju' | 'Ve' | 'Sa', Row> = {
  Su: { Su: [1, 2, 4, 7, 8, 9, 10, 11], Mo: [3, 6, 10, 11], Ma: [1, 2, 4, 7, 8, 9, 10, 11], Me: [3, 5, 6, 9, 10, 11, 12], Ju: [5, 6, 9, 11], Ve: [6, 7, 12], Sa: [1, 2, 4, 7, 8, 9, 10, 11], As: [3, 4, 6, 10, 11, 12] },
  Mo: { Su: [3, 6, 7, 8, 10, 11], Mo: [1, 3, 6, 7, 10, 11], Ma: [2, 3, 5, 6, 9, 10, 11], Me: [1, 3, 4, 5, 7, 8, 10, 11], Ju: [1, 4, 7, 8, 10, 11, 12], Ve: [3, 4, 5, 7, 9, 10, 11], Sa: [3, 5, 6, 11], As: [3, 6, 10, 11] },
  Ma: { Su: [3, 5, 6, 10, 11], Mo: [3, 6, 11], Ma: [1, 2, 4, 7, 8, 10, 11], Me: [3, 5, 6, 11], Ju: [6, 10, 11, 12], Ve: [6, 8, 11, 12], Sa: [1, 4, 7, 8, 9, 10, 11], As: [1, 3, 6, 10, 11] },
  Me: { Su: [5, 6, 9, 11, 12], Mo: [2, 4, 6, 8, 10, 11], Ma: [1, 2, 4, 7, 8, 9, 10, 11], Me: [1, 3, 5, 6, 9, 10, 11, 12], Ju: [6, 8, 11, 12], Ve: [1, 2, 3, 4, 5, 8, 9, 11], Sa: [1, 2, 4, 7, 8, 9, 10, 11], As: [1, 2, 4, 6, 8, 10, 11] },
  Ju: { Su: [1, 2, 3, 4, 7, 8, 9, 10, 11], Mo: [2, 5, 7, 9, 11], Ma: [1, 2, 4, 7, 8, 10, 11], Me: [1, 2, 4, 5, 6, 9, 10, 11], Ju: [1, 2, 3, 4, 7, 8, 10, 11], Ve: [2, 5, 6, 9, 10, 11], Sa: [3, 5, 6, 12], As: [1, 2, 4, 5, 6, 7, 9, 10, 11] },
  Ve: { Su: [8, 11, 12], Mo: [1, 2, 3, 4, 5, 8, 9, 11, 12], Ma: [3, 5, 6, 9, 11, 12], Me: [3, 5, 6, 9, 11], Ju: [5, 6, 9, 10, 11], Ve: [1, 2, 3, 4, 5, 8, 9, 10, 11], Sa: [3, 4, 5, 8, 9, 10, 11], As: [1, 2, 3, 4, 5, 8, 9, 11] },
  Sa: { Su: [1, 2, 4, 7, 8, 10, 11], Mo: [3, 6, 11], Ma: [3, 5, 6, 10, 11, 12], Me: [6, 8, 9, 10, 11, 12], Ju: [5, 6, 11, 12], Ve: [6, 11, 12], Sa: [3, 5, 6, 11], As: [1, 3, 4, 6, 10, 11] },
};
/** Each Bhinnashtakavarga must total these numbers; the tests check it. */
export const BAV_TOTALS = { Su: 48, Mo: 49, Ma: 39, Me: 54, Ju: 56, Ve: 52, Sa: 39 };

export const KAAL_SARP = ['Anant', 'Kulik', 'Vasuki', 'Shankhpal', 'Padma', 'Mahapadma', 'Takshak', 'Karkotak', 'Shankhachur', 'Ghatak', 'Vishdhar', 'Sheshnag'];
