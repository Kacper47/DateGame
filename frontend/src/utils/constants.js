export const ENGLISH_MONTHS = [
  { name: '', push: 0, fullName: '' },
  { name: 'Jan', push: 5, fullName: 'January' },
  { name: 'Feb', push: 1, fullName: 'February' },
  { name: 'Mar', push: 1, fullName: 'March' },
  { name: 'Apr', push: 4, fullName: 'April' },
  { name: 'May', push: 6, fullName: 'May' },
  { name: 'Jun', push: 2, fullName: 'June' },
  { name: 'Jul', push: 4, fullName: 'July' },
  { name: 'Aug', push: 0, fullName: 'August' },
  { name: 'Sep', push: 3, fullName: 'September' },
  { name: 'Oct', push: 5, fullName: 'October' },
  { name: 'Nov', push: 1, fullName: 'November' },
  { name: 'Dec', push: 3, fullName: 'December' },
  { name: '', push: 0, fullName: '' },
];

export const POLISH_MONTHS = [
  { name: '', push: 0, fullName: '' },
  { name: 'sty', push: 5, fullName: 'Styczeń' },
  { name: 'lut', push: 1, fullName: 'Luty' },
  { name: 'mar', push: 1, fullName: 'Marzec' },
  { name: 'kwi', push: 4, fullName: 'Kwiecień' },
  { name: 'maj', push: 6, fullName: 'Maj' },
  { name: 'cze', push: 2, fullName: 'Czerwiec' },
  { name: 'lip', push: 4, fullName: 'Lipiec' },
  { name: 'sie', push: 0, fullName: 'Sierpień' },
  { name: 'wrz', push: 3, fullName: 'Wrzesień' },
  { name: 'paź', push: 5, fullName: 'Październik' },
  { name: 'lis', push: 1, fullName: 'Listopad' },
  { name: 'gru', push: 3, fullName: 'Grudzień' },
  { name: '', push: 0, fullName: '' },
];

export const ENGLISH_DAYS = [
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
  'Sunday',
];

export const POLISH_DAYS = [
  'Poniedziałek',
  'Wtorek',
  'Środa',
  'Czwartek',
  'Piątek',
  'Sobota',
  'Niedziela',
];

export const WEEKDAY_HEADERS = {
  EN: ['M', 'T', 'W', 'T', 'F', 'S', 'S'],
  PL: ['P', 'W', 'S', 'C', 'P', 'S', 'N'],
};

export const MIN_YEAR = 1;
export const MAX_YEAR = 2100;

/** Ranked ranges: ids as the backend names them. */
export const RANKED_RANGES = [
  { id: 'RANGE_2000_2030', from: 2000, to: 2030 },
  { id: 'RANGE_1950_2050', from: 1950, to: 2050 },
];

/** Must match GameRules on the backend; used only for texts and the local clock. */
export const RANKED_QUESTION_COUNT = 7;
export const WRONG_ANSWER_PENALTY_MS = 20_000;

export const MEDALS = ['🥇', '🥈', '🥉'];
