// The names of the openings for the reader. The opening book (src/chess/openings.ts) has them in
// American English; here they are written in British spelling, in Russian or in Kazakh.
//
// A name is a family and what is played in it: 'Sicilian Defense: Najdorf Variation,
// English Attack'. In Russian every family has its name, and so have the lines that come
// up most (ru/openings.ts, kk/openings.ts). A name is translated as far as it goes: it ends
// before the first part without a name in the language, so that nothing is ever half in one
// language and half in the other.
//
// This is the one place that names an opening: every screen that shows one asks it.
import { typeset } from '@/lib/typography';
import type { Lang } from './config';
import * as kk from './kk/openings';
import * as ru from './ru/openings';

/** The names of one language. */
interface OpeningNames {
  OPENING_FAMILIES: Record<string, string>;
  OPENING_LINES: Record<string, string>;
  /** The name of a gambit that is accepted or declined, from the name of the gambit. */
  answeredGambit: (gambit: string, answer: 'Accepted' | 'Declined') => string;
}

const NAMES: Record<Exclude<Lang, 'en'>, OpeningNames> = { ru, kk };

/** The name of a family in that language, or null when it has none here. */
function translatedFamily(family: string, names: OpeningNames): string | null {
  const { OPENING_FAMILIES, answeredGambit } = names;
  if (Object.hasOwn(OPENING_FAMILIES, family)) return OPENING_FAMILIES[family];
  const [, gambit, answer] = /^(.+) (Accepted|Declined)$/.exec(family) ?? [];
  if (!gambit || !Object.hasOwn(OPENING_FAMILIES, gambit)) return null;
  const name = OPENING_FAMILIES[gambit];
  // A game or a defence that is "accepted" is not named so: its own name will do.
  if (!/гамбит/i.test(name)) return name;
  return answeredGambit(name, answer as 'Accepted' | 'Declined');
}

/**
 * The name of an opening, as `OpeningBook` gives it, in the language of the page. A name
 * without a translation comes back as the book has it.
 */
export function openingName(name: string, lang: Lang): string {
  if (lang === 'en') return name.replaceAll('Defense', 'Defence').replaceAll('Center', 'Centre');

  const colon = name.indexOf(':');
  const [family, ...extra] = (colon < 0 ? name : name.slice(0, colon)).split(', ');
  const names = NAMES[lang];
  const translated = translatedFamily(family, names);
  if (translated === null) return name;
  const written = [translated];
  // "King's Indian Attack, with Bf5: …": what stands behind the family itself is not translated.
  const parts = extra.length > 0 || colon < 0 ? [] : name.slice(colon + 1).split(',');
  for (const part of parts) {
    const line = part.trim();
    if (!Object.hasOwn(names.OPENING_LINES, line)) break;
    written.push(names.OPENING_LINES[line]);
  }
  return typeset(written.join(', '), lang);
}
