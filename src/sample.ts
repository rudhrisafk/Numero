import type { BirthInput } from './engine/types';

export const emptyPerson = (tag: string): BirthInput => ({
  name: '', tag, day: 1, month: 1, year: 1996, hour: 12, minute: 0, second: 0, meridiem: 'PM', unknownTime: false,
  place: 'Delhi, India', zone: 'Asia/Kolkata', lat: '28.6139', lon: '77.2090', tz: '5.5', tzManual: false, overrides: { points: {} },
});

// Fictional demo couple.
export const SAMPLE_A: BirthInput = {
  ...emptyPerson('Bride / Partner 1'), name: 'Ananya Sharma', day: 14, month: 3, year: 1996, hour: 6, minute: 45, meridiem: 'AM',
  place: 'Jaipur, India', lat: '26.9124', lon: '75.7873',
};
export const SAMPLE_B: BirthInput = {
  ...emptyPerson('Groom / Partner 2'), name: 'Rohan Mehta', day: 22, month: 11, year: 1993, hour: 9, minute: 20, meridiem: 'PM',
  place: 'Chandigarh, India', lat: '30.7333', lon: '76.7794',
};
