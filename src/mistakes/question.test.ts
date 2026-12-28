import { describe, expect, test, vi } from 'vitest';
import { applyMove, type MoveResult } from '@/chess';
import type { MistakePuzzle } from '@/storage';
import fixture from './fixtures/errors.json';
import { gainOf } from './gain';
import { dangerAt, puzzleOf, type Ask, type ErrorInGame } from './question';

// Twenty-five errors from games between the site's own opponents, with the lines the engine gave for
// them at depth 12. `lines`: how many lines were asked for and the position; scores from White's side.

type Recorded = (typeof fixture)[number];

const scoreOf = (text: string | number) =>
  typeof text === 'number'
    ? { type: 'cp' as const, value: text }
    : { type: 'mate' as const, value: Number(text.slice(1)) };

function asked({ lines }: Recorded) {
  const table = lines as unknown as Record<string, [string | number, string][]>;
  return vi.fn<Ask>(async (fen, { depth, multipv }) => {
    expect(depth).toBe(12);
    const found = table[`${multipv} ${fen}`];
    if (!found) throw new Error(`not recorded: ${multipv} ${fen}`);
    return found.map(([score, pv]) => ({ score: scoreOf(score), pv: pv.split(' ') }));
  });
}

function errorOf(item: Recorded): ErrorInGame {
  const { start, fenBefore, winBefore, winAfter, allowsMate } = item;
  const [before, played, next] = item.moves;
  const [eve, earlier] = item.eve ?? [];
  return {
    ...{ start, fenBefore, winBefore, winAfter, allowsMate, next },
    earlier: eve && earlier ? applyMove(eve, earlier) : null,
    before: start && before ? applyMove(start, before) : null,
    played: applyMove(fenBefore, played!)!,
    answer: item.answer.split(' '),
    afterNext: item.afterNext.split(' '),
  };
}

describe('which error becomes a puzzle', () => {
  test.each(fixture.map((item) => [item.name, item] as const))('%s', async (_, item) => {
    const verdict = await puzzleOf(errorOf(item), asked(item));
    expect('puzzle' in verdict ? verdict.puzzle : verdict.no).toEqual(item.gives);
  });

  test('every kind of question is among them', () => {
    const goals = fixture.flatMap(({ gives }) =>
      typeof gives === 'string' ? [] : [(gives as MistakePuzzle).goal.kind],
    );
    expect(new Set(goals)).toEqual(
      new Set(['win', 'mate', 'exchange', 'promote', 'save', 'stop-mate', 'piece', 'retake']),
    );
  });

  test('the move of the game is never one of the good ones', () => {
    for (const { gives, moves } of fixture) {
      if (typeof gives === 'string') continue;
      const { ask, right, near } = gives as MistakePuzzle;
      if (ask === 'find') expect([...right, ...near]).not.toContain(moves[1]);
    }
  });

  test('who only takes back wins nothing, and is not told so', () => {
    const goal = (name: string) => {
      const { gives, moves } = fixture.find((item) => item.name === name)!;
      return { ...(gives as MistakePuzzle).goal, on: moves[0]!.slice(2, 4) };
    };
    expect(goal('find retake q')).toMatchObject({ kind: 'retake', piece: 'q' });
    // There the opponent had only answered a capture of the learner's.
    expect(goal('the exchange before it is over')).toMatchObject({ kind: 'win' });
  });

  test('a move that does what was asked is not wrong, also when it is far from the best', () => {
    const near = (name: string) =>
      (fixture.find((item) => item.name === name)!.gives as MistakePuzzle).near;
    // The knight moves away and the rook on h8 has cover, though a pawn move is far better.
    expect(near('save, more ways')).toEqual(['g8f6', 'g8e7']);
    expect(near('won, more ways')).toHaveLength(3);
  });

  test('the turn is never passed on while the king is in check', async () => {
    const ask = vi.fn<Ask>(async () => [{ score: { type: 'cp', value: 500 }, pv: ['g5f6'] }]);
    // The knight on f6 can be taken; the rook gives check, or stands beside its line.
    expect(await dangerAt(ask, '4k2R/8/5n2/6P1/8/8/8/4K3 b - - 0 1')).toBeNull();
    expect(ask).not.toHaveBeenCalled();
    expect(await dangerAt(ask, '4k3/7R/5n2/6P1/8/8/8/4K3 b - - 0 1')).toEqual({
      ...{ kind: 'save', piece: 'n', square: 'f6', many: false },
    });
  });
});

describe('gainOf', () => {
  const line = (fen: string, ...moves: string[]) => {
    const played: MoveResult[] = [];
    for (const move of moves) played.push(applyMove(played.at(-1)?.fen ?? fen, move)!);
    return played;
  };

  test('in the middle of an exchange nothing is won', () => {
    // 1. Rxd5 Rxd5: a rook for a knight.
    const fen = '3r2k1/8/8/3n4/8/8/3R4/6K1 w - - 0 1';
    expect(gainOf(line(fen, 'd2d5', 'd8d5', 'g1f2'), 'w')).toEqual({ at: -1, kept: 0, now: 0 });
  });

  test('a piece that is taken and stays taken is won with that move', () => {
    const fen = '6k1/8/8/3n4/8/8/3R4/6K1 w - - 0 1';
    expect(gainOf(line(fen, 'd2d5', 'g8f7', 'g1f2'), 'w')).toEqual({ at: 0, kept: 3, now: 3 });
  });
});
