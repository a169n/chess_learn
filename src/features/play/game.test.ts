// @vitest-environment node
import { describe, expect, test } from 'vitest';
import type { Danger } from '@/review/dangers';
import { applyMove, endingAt, GameTree, parseGame, START_FEN } from '@/chess';
import {
  endingFor,
  liveNode,
  legalUciMoves,
  outcomeOf,
  playersOf,
  readGame,
  resultFor,
  takeBackFrom,
  toStoredGame,
  writeGame,
  type GameSetup,
} from './game';
import { answered } from './sure';

const SETUP: GameSetup = {
  id: 'g1',
  level: 3,
  learner: 'white',
  evalBar: false,
  startedAt: new Date(2026, 11, 27, 9, 30).getTime(),
};

const NAMES = { learner: 'You', computer: (level: number) => `Computer (level ${level})` };

function played(moves: string, from = START_FEN): GameTree {
  const tree = GameTree.fromFen(from);
  let at = tree.rootId;
  for (const move of moves.split(' ').filter(Boolean)) {
    const node = tree.addMove(at, move);
    if (!node) throw new Error(`not legal: ${move}`);
    at = node.id;
  }
  return tree;
}

const MATE: Danger = {
  kind: 'mate',
  piece: 'k',
  square: null,
  moves: ['d8h4'],
  by: 'q',
  isCheck: true,
  mateIn: 1,
  isMoved: false,
  loss: null,
  took: null,
  other: null,
};
const G4 = { ply: 3, uci: 'g2g4', fen: 'before' };
const ASKED = [answered(G4, MATE, true), answered(G4, MATE, false)];

describe('legalUciMoves', () => {
  test('lists the twenty first moves', () => {
    const moves = legalUciMoves(START_FEN);
    expect(moves).toHaveLength(20);
    expect(moves).toContain('g1f3');
  });

  test('lists a promotion once for each piece', () => {
    const fen = '1n5k/P7/8/8/8/8/8/K7 w - - 0 1';
    const moves = legalUciMoves(fen);
    expect(moves.filter((move) => move.startsWith('a7a8'))).toEqual([
      'a7a8q',
      'a7a8r',
      'a7a8b',
      'a7a8n',
    ]);
    expect(moves.filter((move) => move.startsWith('a7b8'))).toHaveLength(4);
    for (const move of moves) expect(applyMove(fen, move), move).not.toBeNull();
  });

  test('is empty where the game is over', () => {
    expect(legalUciMoves(liveNode(played('f3 e5 g4 Qh4#')).fen)).toEqual([]);
  });
});

describe('outcomeOf', () => {
  test('a game that goes on has none', () => {
    expect(outcomeOf(played('e4 e5'), SETUP)).toBeNull();
    expect(outcomeOf(played(''), SETUP)).toBeNull();
  });

  test('checkmate is won by the side that gave it', () => {
    expect(outcomeOf(played('f3 e5 g4 Qh4#'), SETUP)).toEqual({
      reason: 'checkmate',
      winner: 'black',
    });
    expect(outcomeOf(played('e4 e5 Qh5 Nc6 Bc4 Nf6 Qxf7#'), SETUP)).toEqual({
      reason: 'checkmate',
      winner: 'white',
    });
  });

  test('stalemate is a draw', () => {
    expect(outcomeOf(played('Qf7', '7k/8/6K1/8/8/8/8/5Q2 w - - 0 1'), SETUP)).toEqual({
      reason: 'stalemate',
      winner: null,
    });
  });

  test('two bare kings are a draw', () => {
    expect(outcomeOf(played('Kxb1', '7k/8/8/8/8/8/8/Kn6 w - - 0 1'), SETUP)).toEqual({
      reason: 'insufficient',
      winner: null,
    });
  });

  test('the third time the same position comes up is a draw', () => {
    const twice = 'Nf3 Nf6 Ng1 Ng8';
    expect(outcomeOf(played(twice), SETUP)).toBeNull();
    expect(outcomeOf(played(`${twice} ${twice}`), SETUP)).toEqual({
      reason: 'threefold',
      winner: null,
    });
  });

  test('fifty moves by each side without a capture or a pawn move are a draw', () => {
    expect(outcomeOf(played('Ra2', '7k/8/8/8/8/8/8/R6K w - - 98 80'), SETUP)).toBeNull();
    expect(outcomeOf(played('Ra2', '7k/8/8/8/8/8/8/R6K w - - 99 80'), SETUP)).toEqual({
      reason: 'fifty-move',
      winner: null,
    });
  });

  test('a mate on the hundredth quiet half-move still wins', () => {
    expect(outcomeOf(played('Ra8#', '7k/8/7K/8/8/8/8/R7 w - - 99 80'), SETUP)).toEqual({
      reason: 'checkmate',
      winner: 'white',
    });
  });

  test('the learner who resigns loses', () => {
    expect(outcomeOf(played('e4'), { ...SETUP, resigned: true })).toEqual({
      reason: 'resignation',
      winner: 'black',
    });
    expect(outcomeOf(played('e4'), { ...SETUP, learner: 'black', resigned: true })).toEqual({
      reason: 'resignation',
      winner: 'white',
    });
  });
});

describe('resultFor', () => {
  test.each([
    ['white', 'white', 'won', '1-0'],
    ['black', 'white', 'lost', '1-0'],
    ['black', 'black', 'won', '0-1'],
    ['white', null, 'drawn', '1/2-1/2'],
  ] as const)('%s, winner %s: %s, %s', (learner, winner, result, pgn) => {
    expect(resultFor({ reason: 'checkmate', winner }, learner)).toEqual({ result, pgn });
  });
});

describe('takeBackFrom', () => {
  const san = (tree: GameTree, id: string | null) => id && tree.get(id).move?.san;

  test('takes back the last move of the learner, and the reply with it', () => {
    const tree = played('e4 e5 Nf3 Nc6');
    expect(san(tree, takeBackFrom(tree, 'white'))).toBe('Nf3');
  });

  test('takes back a move that has no reply yet', () => {
    const tree = played('e4 e5 Nf3');
    expect(san(tree, takeBackFrom(tree, 'white'))).toBe('Nf3');
  });

  test('works for Black', () => {
    const tree = played('e4 e5 Nf3');
    expect(san(tree, takeBackFrom(tree, 'black'))).toBe('e5');
  });

  test('has nothing to take back before the first move of the learner', () => {
    expect(takeBackFrom(played(''), 'white')).toBeNull();
    expect(takeBackFrom(played('e4'), 'black')).toBeNull();
  });
});

describe('endingFor', () => {
  test('says what the marks at the kings show', () => {
    expect(endingFor({ reason: 'checkmate', winner: 'black' })).toEqual({
      winner: 'b',
      reason: 'checkmate',
    });
    expect(endingFor({ reason: 'resignation', winner: 'white' })).toEqual({
      winner: 'w',
      reason: 'resigned',
    });
    expect(endingFor({ reason: 'stalemate', winner: null }).reason).toBe('stalemate');
    expect(endingFor({ reason: 'threefold', winner: null }).reason).toBe('draw');
  });

  test('the saved game of a player who resigned says so', () => {
    const tree = played('e4 e5');
    const setup = { ...SETUP, resigned: true };
    const outcome = outcomeOf(tree, setup)!;
    const { pgn } = toStoredGame({
      tree,
      setup,
      outcome,
      names: NAMES,
      hints: 0,
      asked: [],
      now: 1,
    });
    const saved = GameTree.fromPgn(pgn);
    expect(endingAt(saved, liveNode(saved).id)).toEqual(endingFor(outcome));
  });
});

describe('the saved game', () => {
  test('playersOf puts each name on its side', () => {
    expect(playersOf(SETUP, NAMES)).toEqual({ white: 'You', black: 'Computer (level 3)' });
    expect(playersOf({ ...SETUP, learner: 'black' }, NAMES)).toEqual({
      white: 'Computer (level 3)',
      black: 'You',
    });
  });

  test('has the PGN headers White, Black, Result and Date, and all the moves', () => {
    const tree = played('f3 e5 g4 Qh4#');
    const outcome = outcomeOf(tree, SETUP)!;
    const more = { names: NAMES, hints: 2, asked: [], now: 1234 };
    const row = toStoredGame({ tree, setup: SETUP, outcome, ...more });

    expect(row).toEqual({
      id: 'g1',
      pgn: [
        '[Date "2026.12.27"]',
        '[White "You"]',
        '[Black "Computer (level 3)"]',
        '[Result "0-1"]',
        '[Termination "Normal"]',
        '',
        '1. f3 e5 2. g4 Qh4# 0-1',
      ].join('\n'),
      white: 'You',
      black: 'Computer (level 3)',
      result: '0-1',
      source: 'play',
      createdAt: 1234,
      meta: { level: 3, learner: 'white', reason: 'checkmate', hints: 2 },
    });
    expect(parseGame(row.pgn)).not.toBeNull();
  });

  test('keeps what Tai has asked, and says so in the PGN', () => {
    const tree = played('f3 e5 g4 Qh4#');
    const outcome = outcomeOf(tree, SETUP)!;
    const more = { names: NAMES, hints: 1, asked: ASKED, now: 1 };
    const row = toStoredGame({ tree, setup: SETUP, outcome, ...more });
    expect(row.pgn).toContain('[Assistance "hints 1, questions 2, taken back 1"]');
    expect(row.meta?.sure).toEqual([
      { ply: 3, uci: 'g2g4', kind: 'mate', back: true },
      { ply: 3, uci: 'g2g4', kind: 'mate', back: false },
    ]);
  });
});

describe('a game in progress', () => {
  test('comes back as it was written', () => {
    const tree = played('e4 e5 Nf3');
    const text = writeGame({ setup: SETUP, tree, hints: 1, asked: [], open: null });
    const back = readGame(text)!;
    // Two tabs with the same game compare it as text.
    expect(writeGame(back)).toBe(text);

    expect(back.setup).toEqual(SETUP);
    expect(back.hints).toBe(1);
    expect(back.tree.mainline().map((node) => node.move?.san)).toEqual(['e4', 'e5', 'Nf3']);
  });

  test('keeps the questions of Tai, and the one that is open', () => {
    const open = { danger: MATE, way: 1 };
    const tree = played('f3 e5 g4');
    const text = writeGame({ setup: SETUP, tree, hints: 0, asked: ASKED, open });
    const back = readGame(text)!;
    expect(back.asked).toEqual(ASKED);
    expect(back.open).toEqual(open);
    expect(writeGame(back)).toBe(text);

    // One that was left behind by a game that has gone on is none.
    const later = { setup: SETUP, tree: played('f3 e5 g4 Qh4#'), hints: 0, asked: [], open };
    expect(readGame(writeGame(later))!.open).toBeNull();
  });

  test('of an older version has no questions, and is written as it was', () => {
    const { setup, tree } = { setup: SETUP, tree: played('e4') };
    const text = JSON.stringify({ ...setup, hints: 2, moves: ['e2e4'] });
    expect(readGame(text)).toMatchObject({ hints: 2, asked: [], open: null });
    expect(writeGame({ setup, tree, hints: 2, asked: [], open: null })).toBe(text);
  });

  test('keeps a resignation', () => {
    const setup = { ...SETUP, resigned: true };
    expect(
      readGame(writeGame({ setup, tree: played('e4'), hints: 0, asked: [], open: null }))!.setup,
    ).toEqual(setup);
  });

  test.each([
    ['nothing', null],
    ['text that is not JSON', '{'],
    ['another kind of value', '[1]'],
    ['no level', '{"id":"a","learner":"white","evalBar":false,"startedAt":1,"hints":0,"moves":[]}'],
    [
      'a level there is not',
      '{"id":"a","level":9,"learner":"white","evalBar":false,"startedAt":1,"hints":0,"moves":[]}',
    ],
    [
      'an illegal move',
      '{"id":"a","level":1,"learner":"white","evalBar":false,"startedAt":1,"hints":0,"moves":["e2e5"]}',
    ],
    [
      'a side there is not',
      '{"id":"a","level":1,"learner":"red","evalBar":false,"startedAt":1,"hints":0,"moves":[]}',
    ],
  ])('is not there after %s', (_what, text) => {
    expect(readGame(text)).toBeNull();
  });
});
