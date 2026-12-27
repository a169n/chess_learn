// What the site is called and where its code is. The other words of the brand (the slogan, what
// Tai says, the ranks) are in src/i18n/<language>/brand.ts.
import type { Lang } from './i18n/config';

/**
 * Тай (Tai) is a Kazakh word: a horse that is past one year and not yet two. The full name is for
 * titles and for wherever the name stands alone: «тай» can be taken for a Thai in Russian.
 */
const NAMES: Record<Lang, { short: string; full: string }> = {
  en: { short: 'Tai', full: 'Tai Chess' },
  ru: { short: 'Тай', full: 'Тай Шахмат' },
  kk: { short: 'Тай', full: 'Тай Шахмат' },
};

export const SITE = {
  names: NAMES,
  /** The full name in its own language, for a Kazakh or a Russian text. */
  name: NAMES.kk.full,
  repoUrl: 'https://github.com/a169n/chess_learn',
} as const;
