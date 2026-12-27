// The puzzle themes the site offers. The names are the ones the Lichess puzzle database
// gives its themes: the puzzle files are built from that database by these names, a
// lesson names the theme whose puzzles go with it, and the puzzles page lists them.
// What each theme is called in English and in Russian is in the dictionaries.

/** Every theme, in the order the puzzles page shows them. */
export const PUZZLE_THEMES = [
  'mateIn1',
  'mateIn2',
  'mateIn3',
  'fork',
  'pin',
  'skewer',
  'discoveredAttack',
  'doubleCheck',
  'hangingPiece',
  'trappedPiece',
  'deflection',
  'attraction',
  'sacrifice',
  'backRankMate',
  'smotheredMate',
  'promotion',
  'advancedPawn',
  'capturingDefender',
  'intermezzo',
  'xRayAttack',
  'quietMove',
  'defensiveMove',
  'zugzwang',
  'clearance',
  'interference',
  'exposedKing',
  'kingsideAttack',
  'endgame',
  'pawnEndgame',
  'rookEndgame',
  'opening',
  'middlegame',
] as const;

export type PuzzleTheme = (typeof PUZZLE_THEMES)[number];

/** Whether the text is the name of a theme, letter for letter. */
export function isPuzzleTheme(value: string): value is PuzzleTheme {
  return (PUZZLE_THEMES as readonly string[]).includes(value);
}
