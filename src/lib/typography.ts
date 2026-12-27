// Small rules of Russian and Kazakh typography that a browser does not apply by itself.
//
// The site ships this file, so its patterns keep to what every browser of the last
// years reads. A lookbehind is not among that: Safari learnt it in version 16.4, and an
// older one refuses the whole script that holds one. What stands before a match is
// therefore caught in a group and put back.

import type { Lang } from '@/i18n/config';

const NO_BREAK_SPACE = '\u00A0';

// One-letter Russian words in a row, each with the space after it: «и в » in «и в доме».
// The first of them must be whole: before it comes the start of the text or something
// that belongs to no word (not a letter of any alphabet, not a digit).
const SHORT_WORDS = /(^|[^\p{L}\p{N}])((?:[авикосуя] )+)/giu;

// The space before a long or a short dash. A hyphen is not a dash.
const BEFORE_DASH = / (?=[—–])/g;

/**
 * Keeps short things with their neighbours when a line of Russian text is broken: the
 * space after a one-letter word (а, в, и, к, о, с, у, я, in either case) and the space
 * before a dash (— or –) become no-break spaces. So a line never ends with «в» or «и»
 * and never starts with a dash.
 *
 * Only ordinary spaces are changed, one for one, so the text keeps its length, and text
 * that has been through here already comes back unchanged. Text in other languages has
 * no such words; a dash is tied there as well.
 *
 * Dictionary strings are written with their no-break spaces in place. This is for text
 * that is put together while the site runs, and for the lessons, whose authors type
 * ordinary spaces.
 */
export function tieShortWords(text: string): string {
  return text
    .replace(
      SHORT_WORDS,
      (_all, before: string, words: string) => before + words.replaceAll(' ', NO_BREAK_SPACE),
    )
    .replace(BEFORE_DASH, NO_BREAK_SPACE);
}

/**
 * Text that is put together while the site runs, set by the rules of its language: Russian by
 * `tieShortWords`; Kazakh, which has no one-letter words, with its dashes tied alone; English
 * as it is.
 */
export function typeset(text: string, lang: Lang): string {
  if (lang === 'ru') return tieShortWords(text);
  return lang === 'kk' ? text.replace(BEFORE_DASH, NO_BREAK_SPACE) : text;
}
