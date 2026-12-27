// What the address of the page says: `?theme=fork` for the puzzles of one theme, and
// `#themes` while the list of themes is open. So "Back" closes the list, a reload keeps the
// theme, and a lesson can link to the puzzles that go with it.
import { isPuzzleTheme } from '@/chess';
import type { Lang } from '@/i18n/config';
import { localePath } from '@/lib/paths';
import type { PuzzleSource } from './puzzleData';

export interface PuzzlesAddress {
  source: PuzzleSource;
  /** The list of themes is open. */
  picking: boolean;
}

const PICKER = '#themes';

export function readAddress({ search, hash }: { search: string; hash: string }): PuzzlesAddress {
  const theme = new URLSearchParams(search).get('theme') ?? '';
  return { source: isPuzzleTheme(theme) ? theme : 'mixed', picking: hash === PICKER };
}

export function puzzlesUrl(lang: Lang, source: PuzzleSource, picking = false): string {
  const query = source === 'mixed' ? '' : `?theme=${source}`;
  return `${localePath(lang, 'puzzles')}${query}${picking ? PICKER : ''}`;
}
