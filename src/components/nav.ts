// The sections of the site, in the order the header shows them.

/** Each section is also the first part of its page paths and its key in `common.nav`. */
export const SECTIONS = ['learn', 'puzzles', 'play', 'review', 'analysis'] as const;

export type Section = (typeof SECTIONS)[number];

/**
 * The section a page belongs to, from its path without the language:
 * `'learn'` for `'learn/the-rook'`, `null` for the home page and for pages outside the sections.
 */
export function sectionOf(path: string): Section | null {
  const first = path.split('/').find(Boolean);
  return SECTIONS.find((section) => section === first) ?? null;
}
