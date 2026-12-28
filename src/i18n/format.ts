// Dates and numbers as each language writes them. Everything that shows one goes through here.
//
// Chrome says that it knows Kazakh and does not: it writes «2024 M03 9» for a day and "98.6"
// for a number. So Kazakh dates are put together here, as the Unicode locale data (CLDR) has
// them and Safari writes them, and Kazakh numbers go by the Russian rules, which are the same:
// a comma for the fraction, a space between the thousands.
import type { Lang } from './config';

const LOCALE: Record<Lang, string> = { en: 'en-GB', ru: 'ru-RU', kk: 'ru-RU' };

const KAZAKH_MONTHS = [
  ...['қаң.', 'ақп.', 'нау.', 'сәу.', 'мам.', 'мау.'],
  ...['шіл.', 'там.', 'қыр.', 'қаз.', 'қар.', 'жел.'],
];

const KAZAKH_WHOLE_MONTHS = [
  ...['қаңтар', 'ақпан', 'наурыз', 'сәуір', 'мамыр', 'маусым'],
  ...['шілде', 'тамыз', 'қыркүйек', 'қазан', 'қараша', 'желтоқсан'],
];

/** What of a moment is written besides the day and the month. */
export interface DateParts {
  year?: boolean;
  time?: boolean;
}

/** A day with a short month, in the time of the learner: '9 Mar 2024', «2024 ж. 9 нау.». */
export function dateText(date: Date, lang: Lang, { year, time }: DateParts = {}): string {
  if (lang === 'kk') {
    const day = `${date.getDate()} ${KAZAKH_MONTHS[date.getMonth()]}`;
    const clock = [date.getHours(), date.getMinutes()].map((n) => String(n).padStart(2, '0'));
    return `${year ? `${date.getFullYear()} ж. ` : ''}${day}${time ? `, ${clock.join(':')}` : ''}`;
  }
  return date.toLocaleString(LOCALE[lang], {
    day: 'numeric',
    month: 'short',
    ...(year && { year: 'numeric' }),
    ...(time && { hour: '2-digit', minute: '2-digit' }),
  });
}

/** A day with its month in full, without the year: '28 December', «28 декабря», «28 желтоқсан». */
export function dayText(date: Date, lang: Lang): string {
  if (lang === 'kk') return `${date.getDate()}\u00A0${KAZAKH_WHOLE_MONTHS[date.getMonth()]}`;
  const text = date.toLocaleString(LOCALE[lang], { day: 'numeric', month: 'long' });
  return text.replace(' ', '\u00A0');
}

const KAZAKH_WEEKDAYS = ['жс', 'дс', 'сс', 'ср', 'бс', 'жм', 'сб'];

/** The day of the week, as short as over a column of a calendar: 'Mon', «пн», «дс». */
export function weekdayText(date: Date, lang: Lang): string {
  if (lang === 'kk') return KAZAKH_WEEKDAYS[date.getDay()];
  return date.toLocaleString(LOCALE[lang], { weekday: 'short' });
}

/** A month with its year: 'December 2026', «декабрь 2026», «2026 ж. желтоқсан». */
export function monthText(date: Date, lang: Lang): string {
  const year = date.getFullYear();
  if (lang === 'kk') return `${year} ж. ${KAZAKH_WHOLE_MONTHS[date.getMonth()]}`;
  return `${date.toLocaleString(LOCALE[lang], { month: 'long' })} ${year}`;
}

/** A number: '98.6', «98,6». */
export function numberText(value: number, lang: Lang, options?: Intl.NumberFormatOptions): string {
  return value.toLocaleString(LOCALE[lang], options);
}
