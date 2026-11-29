import { fill } from '../../i18n/format';
import { MAX_YEAR, MIN_YEAR } from '../../utils/constants';

/** Checks the year inputs; returns { minYear, maxYear } or { error }. */
export function validateYears(fromText, toText, t) {
  const minYear = Number(fromText);
  const maxYear = Number(toText);
  if (fromText === '' || toText === '' || !Number.isInteger(minYear) || !Number.isInteger(maxYear)
      || minYear < MIN_YEAR || maxYear > MAX_YEAR) {
    return { error: fill(t.allowedRange, { min: MIN_YEAR, max: MAX_YEAR }) };
  }
  if (minYear > maxYear) {
    return { error: t.invalidRange };
  }
  return { minYear, maxYear };
}
