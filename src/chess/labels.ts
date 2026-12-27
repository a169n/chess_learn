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
 * The colour of each label: of its badge, whose sign is drawn in white (src/board/signs.ts),
 * and of its dot on the graph. `isError` marks the labels for moves that lost something,
 * which the review offers to try again.
 */
export const LABELS: Record<Label, { color: string; isError: boolean }> = {
  superb: { color: '#0fc4b4', isError: false },
  strong: { color: '#3489ec', isError: false },
  best: { color: '#63b52f', isError: false },
  excellent: { color: '#63b52f', isError: false },
  good: { color: '#8fc451', isError: false },
  theory: { color: '#c28e54', isError: false },
  forced: { color: '#7f91a7', isError: false },
  inaccuracy: { color: '#fcc419', isError: true },
  mistake: { color: '#f98b1c', isError: true },
  blunder: { color: '#ea2f2c', isError: true },
  missed: { color: '#fa7260', isError: true },
};
