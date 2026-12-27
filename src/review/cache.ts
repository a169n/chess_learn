// Keeps what the engine found about a game, so that a game is evaluated only once for each
// depth. The evaluations are kept and not the finished review: labels and sentences are made
// from them in a moment, with the opening book that is there at that time.
import type { ParsedGame } from '@/chess';
import { db } from '@/storage';
import { whiteWinAt } from './positions';
import type { PositionEval } from './types';

/** The key of a game in the cache. Two games with the same moves share it. */
export function reviewKey(game: ParsedGame, depth: number): string {
  return ['evals-1', depth, game.startFen, game.moves.map((move) => move.uci).join(' ')].join('|');
}

/** Whether something read from storage is the evaluation of this position. */
function isEvalOf(fen: string, data: unknown): data is PositionEval {
  if (typeof data !== 'object' || data === null) return false;
  const item = data as Partial<PositionEval>;
  if (item.fen !== fen || typeof item.depth !== 'number' || !Array.isArray(item.lines))
    return false;
  const complete = item.lines.every(
    (line) =>
      (line?.score?.type === 'cp' || line?.score?.type === 'mate') &&
      typeof line.score.value === 'number' &&
      Array.isArray(line.pv),
  );
  if (!complete) return false;
  try {
    whiteWinAt(item as PositionEval);
    return true;
  } catch {
    return false; // No lines, and the game is not over there.
  }
}

/** The saved evaluations of a game at a depth, for `classifyGame`. null when there are none. */
export async function loadEvals(game: ParsedGame, depth: number): Promise<PositionEval[] | null> {
  const data = (await db.reviews.get(reviewKey(game, depth)))?.data;
  const fens = [game.startFen, ...game.moves.map((move) => move.fen)];
  if (!Array.isArray(data) || data.length !== fens.length) return null;
  return fens.every((fen, i) => isEvalOf(fen, data[i])) ? (data as PositionEval[]) : null;
}

/** Saves the evaluations of a game (`GameReview.evals`), found at the depth asked for. */
export async function saveEvals(
  game: ParsedGame,
  depth: number,
  evals: PositionEval[],
): Promise<void> {
  await db.reviews.put({
    key: reviewKey(game, depth),
    depth,
    data: evals,
    createdAt: Date.now(),
  });
}
