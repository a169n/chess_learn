// The labels a reviewed move can get. Their names in both languages live in the dictionaries;
// here are the parts that do not depend on the language.

export type Label =
  | 'superb'
  | 'strong'
  | 'best'
  | 'excellent'
  | 'good'
  | 'theory'
  | 'forced'
  | 'inaccuracy'
  | 'mistake'
  | 'blunder'
  | 'missed';

/**
 * How each label is drawn: `glyph` goes into a badge filled with `color`. `isError` marks
 * the labels for moves that lost something, which the review offers to try again.
 *
 * The glyph of `theory` is the word 'book', as in the design: there is no character for it,
 * so a badge draws a book icon for that label instead of the text.
 */
export const LABELS: Record<Label, { glyph: string; color: string; isError: boolean }> = {
  superb: { glyph: '!!', color: '#26a69a', isError: false },
  strong: { glyph: '!', color: '#4f8fd0', isError: false },
  best: { glyph: '★', color: '#7fb347', isError: false },
  excellent: { glyph: '✓', color: '#8fbf5a', isError: false },
  good: { glyph: '✓', color: '#9bb08a', isError: false },
  theory: { glyph: 'book', color: '#a98a62', isError: false },
  forced: { glyph: '→', color: '#8c8a86', isError: false },
  inaccuracy: { glyph: '?!', color: '#e8b93a', isError: true },
  mistake: { glyph: '?', color: '#e8923a', isError: true },
  blunder: { glyph: '??', color: '#d64541', isError: true },
  missed: { glyph: '×', color: '#e06c5a', isError: true },
};
