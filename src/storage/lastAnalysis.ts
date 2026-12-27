// The analysis board as it was left. The tab keeps its own (sessionStorage), so that two tabs
// with two games do not disturb each other; the last game that was looked at is also kept for
// the browser (localStorage), for a visit another day, and is a part of a backup.
// Without storage nothing is kept.

const KEY = 'cl.analysis.current';

/** A game as plain data. PGN will not do: the chess core writes no variations. */
export interface PackedGame {
  fen: string;
  headers: Record<string, string>;
  /** Each move behind the one it follows: that one's place (0 is the start), the move, its comment. */
  moves: [parent: number, uci: string, comment?: string][];
  /** The place of the move the board stands on. */
  at: number;
  /** The comment before the first move. */
  comment?: string;
}

export interface SavedAnalysis {
  game: PackedGame;
  orientation: 'white' | 'black';
  /**
   * The position the address asked for when this game began, as it was written there; null
   * without one, and for a game that was put on the board later. It tells whether the game
   * belongs to an address the learner comes back to.
   */
  asked: string | null;
}

/** `tab`: as this tab left it. `browser`: the last one of all tabs. */
export type AnalysisPlace = 'tab' | 'browser';

const storageOf = (place: AnalysisPlace) => (place === 'tab' ? sessionStorage : localStorage);

export function saveAnalysis(analysis: SavedAnalysis, place: AnalysisPlace): void {
  try {
    storageOf(place).setItem(KEY, JSON.stringify(analysis));
  } catch {
    // Storage is missing, blocked or full: the next visit starts afresh.
  }
}

/** What `saveAnalysis` kept, or null where there is none or it is damaged. */
export function savedAnalysis(place: AnalysisPlace): SavedAnalysis | null {
  try {
    return analysisFrom(JSON.parse(storageOf(place).getItem(KEY) ?? 'null'));
  } catch {
    return null;
  }
}

/** Puts the analysis of a backup in the place of the one that is kept here, or none. */
export function replaceAnalysis(analysis: SavedAnalysis | null): void {
  for (const place of ['tab', 'browser'] as const) {
    try {
      storageOf(place).removeItem(KEY);
    } catch {
      // Then nothing was kept there.
    }
  }
  if (analysis) saveAnalysis(analysis, 'browser');
}

const isText = (value: unknown) => typeof value === 'string';
const isPlaceInList = (value: unknown) => Number.isSafeInteger(value) && (value as number) >= 0;

/**
 * The value built again from the fields that are known, or null when it does not have the shape
 * of an analysis. Whether its moves are possible is found out when they are played.
 */
export function analysisFrom(value: unknown): SavedAnalysis | null {
  const { game, orientation, asked } = (value ?? {}) as Partial<SavedAnalysis>;
  if (typeof game !== 'object' || game === null) return null;
  const { fen, headers, moves, at, comment } = game;
  if (
    !isText(fen) ||
    typeof headers !== 'object' ||
    headers === null ||
    !Object.values(headers).every(isText) ||
    !Array.isArray(moves) ||
    !moves.every(
      (move) =>
        Array.isArray(move) &&
        isPlaceInList(move[0]) &&
        isText(move[1]) &&
        (move[2] === undefined || isText(move[2])),
    ) ||
    !isPlaceInList(at) ||
    (comment !== undefined && !isText(comment))
  ) {
    return null;
  }
  const known: PackedGame = {
    fen,
    headers: { ...headers },
    moves: moves.map(([parent, uci, note]) => (note ? [parent, uci, note] : [parent, uci])),
    at,
  };
  if (comment) known.comment = comment;
  return {
    game: known,
    orientation: orientation === 'black' ? 'black' : 'white',
    asked: typeof asked === 'string' ? asked : null,
  };
}
