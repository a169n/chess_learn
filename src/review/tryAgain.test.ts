// @vitest-environment node
import { describe, expect, test, vi } from 'vitest';
import type { AnalyseOptions, AnalysisResult } from '@/engine';
import { classifyGame } from './classify';
import { evalsFor, gameOf, mate, win } from './testing';
import { tryMove } from './tryAgain';
import type { MoveReview } from './types';

/** An engine that gives every position this chance of winning for White. */
function engineSaying(whiteWin: number) {
  const analyse = vi.fn(
    async (fen: string, { depth = 0 }: AnalyseOptions): Promise<AnalysisResult> => ({
      fen,
      bestmove: null,
      depth,
      lines: [{ depth: 14, multipv: 1, score: win(whiteWin), pv: [] }],
    }),
  );
  return { analyse };
}

/** 1.g4 loses 15 points against 1.e4. */
const game = gameOf('1. g4');
const mistake: MoveReview = classifyGame(
  game,
  evalsFor(game, { 0: [[win(55), 'e2e4']], 1: [[win(40), 'd7d5']] }),
  null,
).moves[0];

describe('tryMove', () => {
  test('accepts a move that loses at most 4 points against the best one', async () => {
    const engine = engineSaying(51.1);
    const result = await tryMove(mistake, { from: 'd2', to: 'd4' }, engine);
    expect(result).toMatchObject({ accepted: true, isBest: false, move: { san: 'd4' } });
    expect(result!.loss).toBeCloseTo(3.9, 6);
    expect(result!.winAfter).toBeCloseTo(51.1, 6);
    expect(result!.score).toEqual(win(51.1));
    expect(engine.analyse).toHaveBeenCalledWith(
      'rnbqkbnr/pppppppp/8/8/3P4/8/PPP1PPPP/RNBQKBNR b KQkq - 0 1',
      { depth: 14, multipv: 1, signal: undefined },
    );
  });

  test('refuses one that loses more', async () => {
    expect(await tryMove(mistake, 'a3', engineSaying(50.9))).toMatchObject({ accepted: false });
  });

  test('for Black the scores are turned round', async () => {
    const black = gameOf('1. e4 g5');
    const evals = evalsFor(black, { 1: [[win(45), 'e7e5']], 2: [[win(70), 'd2d4']] });
    const move = classifyGame(black, evals, null).moves[1];
    expect(await tryMove(move, 'c5', engineSaying(48))).toMatchObject({ accepted: true });
    expect(await tryMove(move, 'c5', engineSaying(50))).toMatchObject({ accepted: false });
  });

  test('knows the best move and the played one without the engine', async () => {
    const engine = engineSaying(0);
    expect(await tryMove(mistake, 'e4', engine)).toMatchObject({
      accepted: true,
      isBest: true,
      score: null,
      loss: 0,
    });
    const again = await tryMove(mistake, 'g4', engine);
    expect(again).toMatchObject({ accepted: false, isBest: false });
    expect(again!.loss).toBeCloseTo(15, 6);
    expect(engine.analyse).not.toHaveBeenCalled();
  });

  test('knows how the game ends without the engine', async () => {
    const queen = gameOf('1. Kf6', '7k/5Q2/8/6K1/8/8/8/8 w - - 0 1');
    const evals = evalsFor(queen, { 0: [[mate(2), 'g5h6 h8g8 f7g7']], 1: [[win(60), 'h8h7']] });
    const move = classifyGame(queen, evals, null).moves[0];
    const engine = engineSaying(0);
    // Stalemate.
    expect(await tryMove(move, 'Kg6', engine)).toMatchObject({ accepted: false, winAfter: 50 });

    // A checkmate the engine did not name first is as good as any.
    const mates = gameOf('1. Kg2', '6k1/5ppp/8/8/8/8/8/RR4K1 w - - 0 1');
    const line = evalsFor(mates, { 0: [[mate(1), 'a1a8']], 1: [[win(97), 'h7h6']] });
    expect(await tryMove(classifyGame(mates, line, null).moves[0], 'Rb8#', engine)).toMatchObject({
      accepted: true,
      isBest: false,
      winAfter: 100,
    });
    expect(engine.analyse).not.toHaveBeenCalled();
  });

  test('a move that is not legal is no try', async () => {
    expect(await tryMove(mistake, 'e5', engineSaying(50))).toBeNull();
  });

  test('passes the signal on', async () => {
    const engine = engineSaying(50);
    const { signal } = new AbortController();
    await tryMove(mistake, 'd4', engine, { signal });
    expect(engine.analyse.mock.calls[0][1].signal).toBe(signal);
  });
});
