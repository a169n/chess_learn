// Hand-made evaluations for the tests of the review. Not part of the site.
import { parseGame, positionStatus, type ParsedGame } from '@/chess';
import type { Score } from '@/engine';
import type { PositionEval } from './types';

/** The score at which White's chance of winning is `percent` (above 2.5, below 97.5). */
export function win(percent: number): Score {
  return { type: 'cp', value: Math.log(percent / (100 - percent)) / 0.00368208 };
}

export function mate(value: number): Score {
  return { type: 'mate', value };
}

type Line = [score: Score, pv: string];

/**
 * Evaluations for a game, by position: the key is the number of moves played. A position
 * that is not listed gets the last evaluation listed before it (even at the start), with
 * a line that begins with no particular move.
 */
export function evalsFor(game: ParsedGame, scripted: Record<number, Line[]>): PositionEval[] {
  let last: Line[] = [[win(50), '']];
  return [game.startFen, ...game.moves.map((move) => move.fen)].map((fen, index) => {
    const lines = scripted[index];
    if (lines) last = lines;
    const status = positionStatus(fen);
    if (status.isCheckmate || status.isStalemate) return { fen, depth: 0, lines: [] };
    const known = lines ?? [[last[0][0], ''] as Line];
    return {
      fen,
      depth: 14,
      lines: known.map(([score, pv]) => ({ score, pv: pv.split(' ').filter(Boolean) })),
    };
  });
}

/** A game from its moves and, when it does not start from the usual position, a FEN. */
export function gameOf(moves: string, fen?: string): ParsedGame {
  const tags = fen ? `[SetUp "1"]\n[FEN "${fen}"]\n\n` : '';
  const game = parseGame(`${tags}${moves} *`);
  if (!game) throw new Error(`not a game: ${moves}`);
  return game;
}

/** A game with its evaluations as the files in ./fixtures hold them: scores as text, `m3` a mate. */
export interface GameFixture {
  moves: string;
  evals: string[][][];
}

export function gameFrom({ moves, evals }: GameFixture): {
  game: ParsedGame;
  evals: PositionEval[];
} {
  const game = gameOf(moves);
  const fens = [game.startFen, ...game.moves.map((move) => move.fen)];
  return {
    game,
    evals: evals.map((lines, i) => ({
      fen: fens[i],
      depth: lines.length > 0 ? 14 : 0,
      lines: lines.map(([score, pv]) => ({
        score: score.startsWith('m')
          ? mate(Number(score.slice(1)))
          : { type: 'cp', value: Number(score) },
        pv: pv.split(' '),
      })),
    })),
  };
}
