// A line as it is played: every move from the first one with its position, whether it stands in
// the line itself or in the one it leaves. Used by the trainer and by the check.
import { applyMove, START_FEN, type MoveResult } from '@/chess';
import type { Opening, OpeningLine, OpeningMove, Place } from './schema';

export interface Ply {
  /** Counted from 1. */
  ply: number;
  /** The position before the move. */
  before: string;
  /** The move, with the position after it (`played.fen`). */
  played: MoveResult;
  byLearner: boolean;
  /** What the author wrote of it. */
  move: OpeningMove;
}

export interface PlayedLine {
  line: OpeningLine;
  plies: Ply[];
  /** How many of them come from the line it leaves: 0 for a line that begins at the start. */
  start: number;
}

/** '3. Bc4', '3... Bc5': a move as `Place` names it. */
export function placeOf(ply: number, san: string): string {
  return ply % 2 === 1 ? `${(ply + 1) / 2}. ${san}` : `${ply / 2}... ${san}`;
}

/** Says what is wrong with a line: "there is no line …". */
export class LineError extends Error {}

function movesOf(opening: Opening, line: OpeningLine, below: string[]): [OpeningMove[], number] {
  if (!line.from) return [line.moves, 0];
  const { line: id, move } = line.from;
  if (below.includes(id))
    throw new LineError(`the lines ${[...below, id].join(', ')} go in a circle`);
  const parent = opening.lines.find((each) => each.id === id);
  if (!parent) throw new LineError(`from: there is no line "${id}"`);
  const [moves] = movesOf(opening, parent, [...below, id]);
  const index = moves.findIndex(({ san }, at) => placeOf(at + 1, san) === move);
  if (index < 0) throw new LineError(`from: "${move}" is not a move of the line "${id}"`);
  return [[...moves.slice(0, index + 1), ...line.moves], index + 1];
}

/** Plays a line from the first move. Throws a `LineError` for one that cannot be played. */
export function playLine(opening: Opening, line: OpeningLine, side: 'white' | 'black'): PlayedLine {
  const [moves, start] = movesOf(opening, line, [line.id]);
  const plies: Ply[] = [];
  let fen = START_FEN;
  for (const [index, move] of moves.entries()) {
    const played = applyMove(fen, move.san);
    const place = placeOf(index + 1, move.san);
    if (!played) throw new LineError(`${place} is not a legal move`);
    if (played.san !== move.san) {
      throw new LineError(`${place} is written "${played.san}"`);
    }
    plies.push({
      ply: index + 1,
      before: fen,
      played,
      byLearner: (index % 2 === 0) === (side === 'white'),
      move,
    });
    fen = played.fen;
  }
  return { line, plies, start };
}

/** The position of a place, for a thought that is drawn on it. */
export function positionAt(opening: Opening, place: Place, side: 'white' | 'black'): string {
  const line = opening.lines.find(({ id }) => id === place.line);
  if (!line) throw new LineError(`there is no line "${place.line}"`);
  const found = playLine(opening, line, side).plies.find(
    ({ ply, move }) => placeOf(ply, move.san) === place.move,
  );
  if (!found) throw new LineError(`"${place.move}" is not a move of the line "${place.line}"`);
  return found.played.fen;
}
