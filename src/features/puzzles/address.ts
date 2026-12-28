// What the address of the page says: `?theme=fork` for the puzzles of one theme, `?theme=mistakes`
// for those from the learner's own games, with `&game=<id>` for one game; `#themes` while the list
// of themes is open, and `#collect` while games are looked through for mistakes. So "Back" closes
// the list, a reload keeps the theme, and a lesson can link to the puzzles that go with it.
import type { Lang } from '@/i18n/config';
import { localePath } from '@/lib/paths';
import { type PuzzleSource, isPuzzleSource } from './puzzleData';

export interface PuzzlesAddress {
  source: PuzzleSource;
  /** The id of the game whose mistakes are to be solved. */
  game: string | null;
  /** The list of themes is open. */
  picking: boolean;
  /** The learner's games are looked through. */
  collecting: boolean;
}

const PICKER = '#themes';
const COLLECT = '#collect';

export function readAddress({ search, hash }: { search: string; hash: string }): PuzzlesAddress {
  const query = new URLSearchParams(search);
  const theme = query.get('theme');
  const source = isPuzzleSource(theme) ? theme : 'mixed';
  const isOwn = source === 'mistakes';
  return {
    source,
    game: isOwn ? query.get('game') || null : null,
    picking: hash === PICKER,
    collecting: isOwn && hash === COLLECT,
  };
}

export function puzzlesUrl(
  lang: Lang,
  source: PuzzleSource,
  picking = false,
  game: string | null = null,
): string {
  const one = game === null ? '' : `&game=${encodeURIComponent(game)}`;
  const query = source === 'mixed' ? '' : `?theme=${source}${one}`;
  return `${localePath(lang, 'puzzles')}${query}${picking ? PICKER : ''}`;
}

/** Where games are looked through for the learner's mistakes. */
export const collectUrl = (lang: Lang): string => puzzlesUrl(lang, 'mistakes') + COLLECT;
