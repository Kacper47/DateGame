/** fill('Date {n} of {total}', { n: 2, total: 7 }) -> 'Date 2 of 7' */
export function fill(text, values) {
  return text.replace(/\{(\w+)\}/g, (match, key) => (key in values ? String(values[key]) : match));
}

export function locale(language) {
  return language === 'PL' ? 'pl-PL' : 'en-GB';
}

/** Translated message for an error thrown by the API client. */
export function errorMessage(error, t) {
  return error?.status === 0 ? t.errorNetwork : t.errorGeneric;
}
