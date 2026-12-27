// The names of the openings for the reader. The opening book (src/chess/openings.ts) has them in
// American English; here they are written in British spelling or in Russian.
//
// A name is a family and what is played in it: 'Sicilian Defense: Najdorf Variation,
// English Attack'. In Russian every family has its name, and so have the lines that come
// up most. A name is translated as far as it goes: it ends before the first part without a
// Russian name, so that nothing is ever half in one language and half in the other.
//
// This is the one place that names an opening: every screen that shows one asks it.
import { tieShortWords } from '@/lib/typography';
import type { Lang } from './config';
import { OPENING_FAMILIES, OPENING_LINES } from './ru/openings';

const ANSWERS: Record<string, string> = { Accepted: 'Принятый', Declined: 'Отказанный' };

/** The Russian name of a family, or null when it has none here. */
function russianFamily(family: string): string | null {
  if (Object.hasOwn(OPENING_FAMILIES, family)) return OPENING_FAMILIES[family];
  const [, gambit, answer] = /^(.+) (Accepted|Declined)$/.exec(family) ?? [];
  if (!gambit || !Object.hasOwn(OPENING_FAMILIES, gambit)) return null;
  const name = OPENING_FAMILIES[gambit];
  // «Принятый гамбит Энглунда», «Принятый волжский гамбит». A game or a defence that is
  // "accepted" is not named so in Russian: its own name will do.
  if (!/гамбит/i.test(name)) return name;
  return `${ANSWERS[answer]} ${name[0].toLowerCase()}${name.slice(1)}`;
}

/**
 * The name of an opening, as `OpeningBook` gives it, in the language of the page. A name
 * without a Russian one comes back as the book has it.
 */
export function openingName(name: string, lang: Lang): string {
  if (lang === 'en') return name.replaceAll('Defense', 'Defence').replaceAll('Center', 'Centre');

  const colon = name.indexOf(':');
  const [family, ...extra] = (colon < 0 ? name : name.slice(0, colon)).split(', ');
  const russian = russianFamily(family);
  if (russian === null) return name;
  const written = [russian];
  // "King's Indian Attack, with Bf5: …": what stands behind the family itself is not translated.
  const parts = extra.length > 0 || colon < 0 ? [] : name.slice(colon + 1).split(',');
  for (const part of parts) {
    const line = part.trim();
    if (!Object.hasOwn(OPENING_LINES, line)) break;
    written.push(OPENING_LINES[line]);
  }
  return tieShortWords(written.join(', '));
}
