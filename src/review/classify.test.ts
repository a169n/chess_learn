// @vitest-environment node
import { describe, expect, test } from 'vitest';
import { OpeningBook, epdOf, hashEpd, type Label, type ParsedGame } from '@/chess';
import { classifyGame } from './classify';
import { evalsFor, gameOf, mate, win } from './testing';

type Script = Parameters<typeof evalsFor>[1];

/** A book that holds the positions after the given numbers of moves of a game. */
function bookOf(game: ParsedGame, plies: number[], names: Record<number, string> = {}) {
  const epd = (ply: number) => epdOf(game.moves[ply - 1].fen);
  return new OpeningBook({
    names: Object.fromEntries(
      Object.entries(names).map(([ply, name]) => [epd(Number(ply)), ['A00', name]]),
    ),
    book: plies.map((ply) => hashEpd(epd(ply))),
  });
}

/** The label of the last move of a game. */
function lastLabel(moves: string, fen: string | undefined, script: Script): Label {
  const game = gameOf(moves, fen);
  return classifyGame(game, evalsFor(game, script), null).moves.at(-1)!.label;
}

describe('the label of a move', () => {
  test('by what it loses, for White', () => {
    const label = (after: number) =>
      lastLabel('1. e4', undefined, { 0: [[win(55), 'd2d4 d7d5']], 1: [[win(after), 'e7e5']] });
    expect(label(56)).toBe('best');
    expect(label(54.6)).toBe('best');
    expect(label(54)).toBe('excellent');
    expect(label(51)).toBe('good');
    expect(label(46)).toBe('inaccuracy');
    expect(label(40)).toBe('mistake');
    expect(label(30)).toBe('blunder');
  });

  test('by what it loses, for Black: scores are from White’s side', () => {
    const label = (after: number) =>
      lastLabel('1. e4 e5', undefined, { 1: [[win(45), 'c7c5']], 2: [[win(after), 'g1f3']] });
    expect(label(44)).toBe('best');
    expect(label(46)).toBe('excellent');
    expect(label(49)).toBe('good');
    expect(label(54)).toBe('inaccuracy');
    expect(label(60)).toBe('mistake');
    expect(label(70)).toBe('blunder');
  });

  test('a piece given away or a mate let in is at least a mistake, also in a bad position', () => {
    expect(
      lastLabel('1. f3 e5 2. g4', undefined, {
        2: [[win(8), 'e2e4 b8c6']],
        3: [[mate(-1), 'd8h4']],
      }),
    ).toBe('mistake');
    expect(
      lastLabel('1. Nd4', '3rk3/8/8/8/8/5N2/8/4K3 w - - 0 1', {
        0: [[win(14), 'e1e2 e8e7']],
        1: [[win(6), 'd8d4 e1e2 e8e7 e2e3']],
      }),
    ).toBe('mistake');
  });

  test('best: the engine’s first choice, whatever the next search says', () => {
    expect(
      lastLabel('1. e4', undefined, { 0: [[win(55), 'e2e4 e7e5']], 1: [[win(48), 'e7e5']] }),
    ).toBe('best');
  });

  test('missed: a clear advantage is gone, and the mover is not worse', () => {
    const label = (after: number) =>
      lastLabel('1. e4', undefined, { 0: [[win(80), 'd2d4']], 1: [[win(after), 'e7e5']] });
    expect(label(60)).toBe('missed');
    expect(label(41)).toBe('missed');
    expect(label(39)).toBe('blunder');
  });

  test('forced: there was only one legal move', () => {
    // The king is in check and can only take the rook.
    expect(
      lastLabel('1. Kxg1', 'k7/8/8/8/8/7r/8/6rK w - - 0 1', {
        0: [[win(20), 'h1g1']],
        1: [[win(3), 'h3a3']],
      }),
    ).toBe('forced');
  });

  test('strong: the first choice, far ahead of the second', () => {
    const label = (second: number) =>
      lastLabel('1. e4', undefined, {
        0: [
          [win(70), 'e2e4'],
          [win(second), 'd2d4'],
        ],
        1: [[win(70), 'e7e5']],
      });
    expect(label(59)).toBe('strong');
    expect(label(61)).toBe('best');
  });

  test('strong for Black: his chances count, not White’s', () => {
    expect(
      lastLabel('1. e4 e5', undefined, {
        1: [
          [win(30), 'e7e5'],
          [win(45), 'c7c5'],
        ],
        2: [[win(30), 'g1f3']],
      }),
    ).toBe('strong');
  });

  test('taking back is not strong, taking elsewhere is', () => {
    const lines: Script[number] = [
      [win(50), 'd8d5'],
      [win(80), 'g8f6'],
    ];
    expect(
      lastLabel('1. e4 d5 2. exd5 Qxd5', undefined, { 3: lines, 4: [[win(50), 'b1c3']] }),
    ).toBe('best');
    expect(
      lastLabel('1. e4 d5 2. Nc3 dxe4', undefined, {
        3: [
          [win(50), 'd5e4'],
          [win(80), 'g8f6'],
        ],
        4: [[win(50), 'c3e4']],
      }),
    ).toBe('strong');
  });

  test('superb: a piece is offered on the square it goes to', () => {
    const offer = (after: number) =>
      lastLabel('1. Nd5', '3rk3/8/4p3/8/8/2N5/8/3QK3 w - - 0 1', {
        0: [[win(70), 'd1b3']],
        1: [[win(after), 'e8f8']],
      });
    expect(offer(70)).toBe('superb');
    expect(offer(66)).toBe('good');
  });

  test('superb: a piece is left to be taken in the engine’s line', () => {
    const script = (line: string): Script => ({ 0: [[win(70), 'e1f1']], 1: [[win(70), line]] });
    const fen = '3rk3/8/8/8/3N4/8/8/4K3 w - - 0 1';
    expect(lastLabel('1. Kf1', fen, script('d8d4 f1e2'))).toBe('superb');
    expect(lastLabel('1. Kf1', fen, script('e8e7 f1e2'))).toBe('best');
    // Without the mover's answer it is not known whether the piece is won back.
    expect(lastLabel('1. Kf1', fen, script('d8d4'))).toBe('best');
  });

  test('a trade is not a sacrifice', () => {
    expect(
      lastLabel('1. Rxd5', '4k3/8/4p3/3r4/8/8/8/3RK3 w - - 0 1', {
        0: [[win(70), 'd1d5']],
        1: [[win(70), 'e6d5 e1e2']],
      }),
    ).toBe('best');
  });

  test('theory: as long as every move is in the book', () => {
    const game = gameOf('1. e4 e5 2. Nf3 Nc6 3. Bb5');
    const evals = evalsFor(game, { 0: [[win(50), 'd2d4']], 5: [[win(20), 'a7a6']] });
    const labels = (plies: number[]) =>
      classifyGame(game, evals, bookOf(game, plies)).moves.map((move) => move.label);
    expect(labels([1, 2, 3, 4, 5])).toEqual(['theory', 'theory', 'theory', 'theory', 'theory']);
    // Back in the book by another way: it stays out of theory.
    expect(labels([1, 2, 4, 5])).toEqual(['theory', 'theory', 'best', 'best', 'blunder']);
    expect(labels([])).toEqual(['best', 'best', 'best', 'best', 'blunder']);
  });
});

describe('where the game ends', () => {
  test('checkmate is a win for the side that gave it', () => {
    const game = gameOf('1. f3 e5 2. g4 Qh4#');
    const review = classifyGame(
      game,
      evalsFor(game, { 2: [[win(45), 'e2e4']], 3: [[mate(-1), 'd8h4']] }),
      null,
    );
    expect(review.moves[2]).toMatchObject({
      label: 'blunder',
      winAfter: 0,
      facts: [{ kind: 'allows-mate', n: 1 }],
      best: { uci: 'e2e4', san: 'e4', line: ['e4'] },
    });
    expect(review.moves[3]).toMatchObject({
      label: 'best',
      winBefore: 100,
      winAfter: 100,
      loss: 0,
    });
  });

  test('stalemate throws a won game away', () => {
    const game = gameOf('1. Kg6', '7k/5Q2/8/6K1/8/8/8/8 w - - 0 1');
    const [move] = classifyGame(game, evalsFor(game, { 0: [[mate(2), 'g5h6 h8g8']] }), null).moves;
    expect(move).toMatchObject({ winBefore: 100, winAfter: 50, loss: 50, label: 'missed' });
    expect(move.facts).toEqual([{ kind: 'missed-mate', n: 2, san: 'Kh6' }]);
  });

  test('moves played on in a dead draw change nothing', () => {
    const game = gameOf('1. Kf6 Kh7', '7k/8/6K1/8/8/8/8/8 w - - 0 1');
    const evals = evalsFor(game, {}).map((evaluation) => ({ ...evaluation, depth: 0, lines: [] }));
    expect(classifyGame(game, evals, null).moves[0]).toMatchObject({
      winBefore: 50,
      winAfter: 50,
      label: 'best',
      best: null,
      facts: [],
    });
  });
});

describe('the review of a game', () => {
  const game = gameOf('1. e4 e5 2. Nf3 f6 3. Nxe5');
  const evals = evalsFor(game, {
    0: [[win(52), 'e2e4 e7e5 g1f3 b8c6 f1b5 a7a6 b5a4']],
    3: [[win(52), 'b8c6 f1b5']],
    4: [[win(70), 'f3e5 f6e5 d1h5 e8e7 h5e5 e7f7']],
    5: [[win(69), 'd8e7 e5f3']],
  });

  test('has every move with its figures', () => {
    const review = classifyGame(game, evals, null);
    expect(review.moves).toHaveLength(5);
    const move = review.moves[3];
    expect(move).toMatchObject({
      ply: 4,
      color: 'b',
      san: 'f6',
      uci: 'f7f6',
      fenBefore: game.moves[2].fen,
      fenAfter: game.moves[3].fen,
      label: 'mistake',
      best: { uci: 'b8c6', san: 'Nc6', line: ['Nc6', 'Bb5'] },
    });
    expect(move.winBefore).toBeCloseTo(48, 9);
    expect(move.winAfter).toBeCloseTo(30, 9);
    expect(move.loss).toBeCloseTo(18, 9);
    expect(move.accuracy).toBeCloseTo(43.9462, 3);
    expect(review.moves[4].best?.line).toEqual(['Nxe5', 'fxe5', 'Qh5+', 'Ke7', 'Qxe5+', 'Kf7']);
    // The line of the best move is shown for up to six plies.
    expect(review.moves[0].best?.line).toHaveLength(6);
  });

  test('sums up both sides', () => {
    const review = classifyGame(game, evals, bookOf(game, [1, 2, 3], { 1: 'First', 3: 'Third' }));
    expect(review.counts.w).toMatchObject({ theory: 2, best: 0, superb: 1, blunder: 0 });
    expect(review.counts.b).toMatchObject({ theory: 1, mistake: 1 });
    expect(review.opening).toEqual({ eco: 'A00', name: 'Third', ply: 3 });
    expect(review.depth).toBe(14);
    expect(review.evals).toBe(evals);
    expect(review.accuracy.w).toBeGreaterThan(90);
    expect(review.accuracy.b).toBeLessThan(80);
  });

  test('counts plies from the move number of the starting position', () => {
    const late = gameOf('20... Ke7 21. Ke2', '4k3/8/8/8/8/8/8/3RK3 b - - 0 20');
    const named = bookOf(late, [], { 1: 'An endgame' });
    const review = classifyGame(late, evalsFor(late, {}), named);
    expect(review.moves.map((move) => [move.ply, move.color])).toEqual([
      [40, 'b'],
      [41, 'w'],
    ]);
    expect(review.opening?.ply).toBe(40);
  });

  test('a game without moves gives an empty review', () => {
    const empty = gameOf('');
    const review = classifyGame(empty, evalsFor(empty, {}), null);
    expect(review.moves).toEqual([]);
    expect(review.accuracy).toEqual({ w: 100, b: 100 });
    expect(review.opening).toBeNull();
  });

  test('evaluations of another game are refused', () => {
    expect(() => classifyGame(game, evals.slice(1), null)).toThrow('evaluations');
  });
});
