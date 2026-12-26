// Small rules of Russian typography that a browser does not apply by itself.

const NO_BREAK_SPACE = '\u00A0';

// A one-letter Russian word and the space after it. The word must be whole: nothing that
// belongs to a word (a letter of any alphabet, a digit) stands right before it.
const SHORT_WORD = /(?<![\p{L}\p{N}])([авикосуя]) /giu;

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
  return text.replace(SHORT_WORD, `$1${NO_BREAK_SPACE}`).replace(BEFORE_DASH, NO_BREAK_SPACE);
}
