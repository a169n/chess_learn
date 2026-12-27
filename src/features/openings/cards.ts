// The openings that are written, as the list shows them. It runs while the site is built: it
// loads every opening.
import { OPENINGS } from '@/content/openings';
import { entryOf, positionsAfter, sideOfGroup } from '@/content/openings/catalogue';
import { nameOf } from '@/content/openings/name';
import type { Opening } from '@/content/openings/schema';
import { plainText } from '@/content/lessons/text';
import type { Lang } from '@/i18n/config';
import type { OpeningCard } from './plan';

export interface ListedOpening extends OpeningCard {
  side: 'white' | 'black';
  level: 1 | 2 | 3;
  fen: string;
  /** '1. e4 e5 2. Nf3' */
  moves: string;
  summary: string;
  why: string | null;
  opening: Opening;
}

/** The moves with their numbers. */
export function numbered(moves: string): string {
  return moves
    .split(' ')
    .map((san, index) => (index % 2 === 0 ? `${index / 2 + 1}. ${san}` : san))
    .join(' ');
}

export function listedOpenings(lang: Lang): ListedOpening[] {
  return OPENINGS.map((opening) => {
    const entry = entryOf(opening.id)!;
    return {
      id: entry.id,
      group: entry.group,
      side: sideOfGroup(entry.group),
      level: entry.level,
      name: nameOf(entry, lang),
      recommended: entry.recommended === true,
      lines: opening.lines.map(({ id }) => id),
      fen: positionsAfter(entry.moves).at(-1)!,
      moves: entry.moves,
      summary: plainText(opening.summary[lang], lang),
      why: opening.recommended ? plainText(opening.recommended[lang], lang) : null,
      opening,
    };
  });
}

/** What the scripts of a page need of the list. */
export const cardsOf = (listed: ListedOpening[]): OpeningCard[] =>
  listed.map(({ id, group, name, recommended, lines }) => ({
    id,
    group,
    name,
    recommended,
    lines,
  }));
