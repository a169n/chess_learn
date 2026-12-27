// Plural forms. This lives in its own file so that dictionary files can import it:
// they must not import from './index', which imports them (a cycle).
import type { Lang } from './config';

/**
 * The forms of a word for different numbers. English needs `one` and `other`
 * ("1 move", "2 moves"). Russian needs all four: `one` (1 ход, 21 ход), `few` (2 хода, 23 хода),
 * `many` (5 ходов, 11 ходов, 0 ходов) and `other`, which is used for fractions (1,5 хода).
 * Kazakh keeps the noun in the singular after any number (1 жүріс, 5 жүріс): a Kazakh text
 * writes the word as it is and needs `plural` only where something else depends on the number.
 * It has the categories `one` (1 alone) and `other`.
 */
export interface PluralForms {
  one: string;
  few?: string;
  many?: string;
  other: string;
}

const rules = new Map<Lang, Intl.PluralRules>();

/**
 * Picks the form of a word that goes with the number `n` in the given language.
 * A form that is not given falls back to `other`.
 *
 *     plural('ru', 5, { one: 'ход', few: 'хода', many: 'ходов', other: 'хода' })   // 'ходов'
 */
export function plural(lang: Lang, n: number, forms: PluralForms): string {
  let rule = rules.get(lang);
  if (!rule) {
    rule = new Intl.PluralRules(lang);
    rules.set(lang, rule);
  }
  const category = rule.select(n);
  if (category === 'one' || category === 'few' || category === 'many') {
    return forms[category] ?? forms.other;
  }
  return forms.other;
}
