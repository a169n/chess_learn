// The rules module and the engine have to agree on what a position is: the engine ends its
// program when it is sent one it refuses, and a move that only the engine has cannot be
// played on the board. These tests send positions to the vendored engine and compare what
// it makes of them with what this module does.
//
// The engine runs in a process of its own, started for each test, so that an engine that
// gives up takes only that process with it.
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { describe, expect, test } from 'vitest';
import { START_FEN, applyMove, isPromotion, legalDests, normalizeFen, validateFen } from './rules';
import { GameTree } from './tree';

const ENGINE = fileURLToPath(
  new URL('../../public/engine/stockfish-19-lite-single.js', import.meta.url),
);

// Reads positions from standard input, sets each one up in the engine and prints, as one
// line of JSON, the FEN the engine shows for each ("d" is Stockfish's command for showing
// the position), the legal moves it has there ("go perft 1" lists them, one to a line, as
// "e2e4: 1") and, if the engine gave up, what it said last.
const ASK_ENGINE = `
  import { readFileSync } from 'node:fs';
  import { createRequire } from 'node:module';

  const engine = createRequire(import.meta.url)(process.env.ENGINE)();
  const shown = [];
  const moves = [];
  let lines = [];
  engine.listener = (line) => lines.push(line);

  // The engine ends its program by throwing from inside the command.
  process.on('uncaughtException', (error) => {
    const refusal = lines.find((line) => line.includes('CRITICAL ERROR')) ?? String(error);
    console.log(JSON.stringify({ shown, moves, refusal }));
    process.exit(0);
  });

  async function answer(command, pattern) {
    lines = [];
    engine.processCommand(command);
    for (let waited = 0; waited < 20000; waited += 2) {
      const line = lines.find((text) => pattern.test(text));
      if (line) return line;
      await new Promise((resolve) => setTimeout(resolve, 2));
    }
    throw new Error('The engine did not answer: ' + command);
  }

  await answer('uci', /^uciok/);
  await answer('isready', /^readyok/);
  for (const fen of JSON.parse(readFileSync(0, 'utf8'))) {
    lines = [];
    engine.processCommand('position fen ' + fen);
    shown.push((await answer('d', /^Fen: /)).slice('Fen: '.length));
    await answer('go perft 1', /^Nodes searched/);
    moves.push(lines.flatMap((line) => /^([a-h1-8qrbn]{4,5}): 1$/.exec(line)?.[1] ?? []).sort());
  }
  console.log(JSON.stringify({ shown, moves, refusal: null }));
  process.exit(0);
`;

/**
 * Sends the positions to a fresh engine, one after another. `shown` is the FEN the engine
 * shows for each position it took and `moves` are its legal moves there, in the order of
 * the alphabet; `refusal` is what it said when it gave up, or null.
 */
function askEngine(fens: string[]): {
  shown: string[];
  moves: string[][];
  refusal: string | null;
} {
  const child = spawnSync(process.execPath, ['--input-type=module', '-e', ASK_ENGINE], {
    env: { ...process.env, ENGINE },
    input: JSON.stringify(fens),
    encoding: 'utf8',
    timeout: 50_000,
  });
  expect(child.status, child.stderr).toBe(0);
  return JSON.parse(child.stdout.trim().split('\n').at(-1) ?? '{}');
}

/**
 * The legal moves this module has in a position, written as the engine writes them
 * ('e2e4', 'a7a8q') and in the order of `askEngine`.
 */
function movesOf(fen: string): string[] {
  return [...legalDests(fen)]
    .flatMap(([from, squares]) =>
      squares.flatMap((to) =>
        isPromotion(fen, from, to) ? [...'qrbn'].map((piece) => from + to + piece) : [from + to],
      ),
    )
    .sort();
}

/** The positions of a game of random legal moves, the same game every time. */
function randomGame(seed: number, plies: number): string[] {
  let state = seed;
  const random = () => {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    return state / 2 ** 32;
  };
  const fens = [START_FEN];
  for (let ply = 0; ply < plies; ply++) {
    const fen = fens[fens.length - 1];
    const moves = [...legalDests(fen)].flatMap(([from, squares]) =>
      squares.map((to) => ({ from, to })),
    );
    if (moves.length === 0) break;
    const { from, to } = moves[Math.floor(random() * moves.length)];
    const promotion = isPromotion(fen, from, to) ? 'q' : undefined;
    fens.push(applyMove(fen, { from, to, promotion })!.fen);
  }
  return fens;
}

// 1. e4, as this module writes the position.
const AFTER_E4 = 'rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR b KQkq - 0 1';

// FENs that validateFen accepts although they are not written the usual way, or show
// positions at the edge of what is legal. The engine makes of each what this module makes
// of it. That is not so for every text validateFen accepts: see the last tests of this file.
const UNUSUAL = [
  START_FEN,
  `  ${START_FEN}\n`,
  // Fields left out.
  '4k3/8/8/8/8/8/4P3/4K3 w',
  '4k3/4p3/8/8/8/8/8/4K3 b',
  'rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR b KQkq -',
  // Castling rights that the pieces do not allow, and rights in another order.
  '4k3/8/8/8/8/8/8/4K3 w KQkq - 0 1',
  '4k3/8/8/8/3K4/8/8/7R w K - 0 1',
  'r3k3/8/8/8/8/8/8/4K3 w kq - 0 1',
  'r3k2r/8/8/8/8/8/8/R3K2R w qkQK - 0 1',
  // En passant squares: one that no pawn stands next to, two that no pawn passed, one
  // where taking would leave the king in check, and a real one.
  'rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR b KQkq e3 0 1',
  '4k3/8/8/3Pn3/8/8/8/4K3 w - e6 0 1',
  '4k3/4p3/8/3Pp3/8/8/8/4K3 w - e6 0 1',
  'k7/8/8/K2pP2r/8/8/8/8 w - d6 0 2',
  'rnbqkbnr/ppp1p1pp/8/3pPp2/8/8/PPPP1PPP/RNBQKBNR w KQkq f6 0 3',
  // Counters at their limits.
  '4k3/8/8/8/8/8/8/4K3 w - - 9999 9999',
  '4k3/8/8/8/8/8/8/4K3 w - - 0 0',
  // As many pieces as promotions can give.
  '7k/8/8/8/Q7/Q7/QQQQ4/KQQQ4 b - - 0 1',
  '4k3/8/8/8/8/8/PPPPPPP1/3QKQ2 w - - 0 1',
  '4k3/8/8/8/8/8/NN6/NNNNKNNN w - - 0 1',
  // Check from three pieces, checkmate, stalemate.
  '3rkr2/8/3N1N2/8/8/8/4R3/4K3 b - - 0 1',
  'rnb1kbnr/pppp1ppp/8/4p3/6Pq/5P2/PPPPP2P/RNBQKBNR w KQkq - 1 3',
  '7k/5Q2/6K1/8/8/8/8/8 b - - 0 1',
];

describe('the vendored engine', () => {
  test('reads each of these unusual FENs as this module does', () => {
    for (const fen of UNUSUAL) expect(validateFen(fen), fen).toEqual({ ok: true });
    expect(askEngine(UNUSUAL)).toEqual({
      shown: UNUSUAL.map((fen) => normalizeFen(fen)),
      moves: UNUSUAL.map((fen) => movesOf(fen)),
      refusal: null,
    });
  });

  test('reads the positions that moves lead to exactly as this module writes them', () => {
    const after = (fen: string, move: string) => applyMove(fen, move)!.fen;
    const castling = 'r3k2r/8/8/8/8/8/8/R3K2R w KQkq - 0 1';
    const pawnOnD4 = 'rnbqkbnr/ppp1pppp/8/8/3p4/8/PPPPPPPP/RNBQKBNR w KQkq - 0 3';
    const written = [
      // Castling, and rights lost by moving or losing a rook.
      after(castling, 'O-O'),
      after(castling, 'O-O-O'),
      after(castling, 'Rb1'),
      after(castling, 'Rxa8+'),
      // A double step that can be answered by taking in passing, and two that cannot.
      after(pawnOnD4, 'e4'),
      after(pawnOnD4, 'a4'),
      after('k7/3p4/8/K3P2r/8/8/8/8 b - - 0 1', 'd5'),
      // Taking in passing, and promoting.
      after('rnbqkbnr/ppp1p1pp/8/3pPp2/8/8/PPPP1PPP/RNBQKBNR w KQkq f6 0 3', 'exf6'),
      after('8/P7/8/8/8/8/8/k6K w - - 0 1', 'a8=Q+'),
      after('8/P7/8/8/8/8/8/k6K w - - 0 1', 'a8=N'),
      ...randomGame(7, 160),
    ];
    expect(askEngine(written)).toEqual({
      shown: written,
      moves: written.map((fen) => movesOf(fen)),
      refusal: null,
    });
  });

  test('reads the positions of a game tree as the tree holds them, whatever text it began with', () => {
    // Both games begin with text that must not reach the engine as it is: a byte order
    // mark, no-break spaces, and castling letters for kings that have castled.
    const pasted = GameTree.fromFen(
      '\ufeffr1bq1rk1/pppp1ppp/2n2n2/2b1p3/2B1P3/2NP1N2/PPP2PPP/R1BQ1RK1\u00a0b\u00a0KQkq\u00a0-\u00a04\u00a06',
    );
    let node = pasted.get(pasted.rootId);
    for (const move of ['d6', 'Bg5', 'h6']) node = pasted.addMove(node.id, move)!;
    const fromFile = GameTree.fromPgn(
      '[FEN "6k1/5ppp/8/8/8/8/5PPP/R5K1\u00a0w\u00a0KQ\u00a0-\u00a00\u00a01"]\n\n1. Ra8# 1-0',
    );
    const held = [pasted, fromFile].flatMap((tree) =>
      [tree.get(tree.rootId), ...tree.mainline()].map(({ fen }) => fen),
    );
    expect(held).toHaveLength(6);
    expect(askEngine(held)).toEqual({
      shown: held,
      moves: held.map((fen) => movesOf(fen)),
      refusal: null,
    });
  });

  // This is why validateFen is strict, and why nothing that fails it may reach the engine.
  test.each([
    ['a board without the side to move', '4k3/8/8/8/8/8/4P3/4K3', /Invalid FEN/],
    ['a board without kings', '8/8/8/8/3R4/8/8/8 w - - 0 1', /number of kings/],
    ['a king that can be taken', '4k3/8/8/8/8/8/4R3/4K3 w - - 0 1', /King can be captured/],
    ['a pawn on the last rank', 'P3k3/8/8/8/8/8/8/4K3 w - - 0 1', /Pawns on the first or eighth/],
    ['two queens beside eight pawns', '4k3/8/8/8/8/8/PPPPPPPP/3QKQ2 w - - 0 1', /Too many pieces/],
  ])('gives up for good when it is sent %s, which validateFen refuses', (_, fen, reason) => {
    expect(validateFen(fen).ok).toBe(false);
    const { shown, refusal } = askEngine([START_FEN, fen, START_FEN]);
    // It took the first position and never got to the third.
    expect(shown).toEqual([START_FEN]);
    expect(refusal).toMatch(reason);
  });

  // The last tests are why a position from outside goes to the engine as normalizeFen
  // writes it, never as it came: validateFen accepts text that the engine cannot read, or
  // reads as another position.

  // JavaScript counts more characters as white space than the engine does, and text that
  // was copied from a web page or a document often holds one of them.
  test.each([
    ['no-break spaces between the fields', AFTER_E4.replaceAll(' ', '\u00a0')],
    ['a byte order mark in front', `\ufeff${AFTER_E4}`],
  ])('gives up for good when it is sent a FEN with %s, which validateFen accepts', (_, text) => {
    expect(validateFen(text)).toEqual({ ok: true });
    expect(normalizeFen(text)).toBe(AFTER_E4);
    const { shown, refusal } = askEngine([AFTER_E4, text, START_FEN]);
    // It took the position as normalizeFen writes it, and never got to the third.
    expect(shown).toEqual([AFTER_E4]);
    expect(refusal).toMatch(/Invalid FEN/);
  });

  // The engine also plays Chess960, where the king and the rooks start on other squares,
  // and it reads the castling letters as that game needs them: "K" and "Q" are the right
  // to castle with the outermost rook on that side of the king, which may stand on any
  // square of its first rank but the corners. This module castles only from e1 and e8
  // with a rook in the corner.
  test.each([
    [
      'the king has castled and "KQ" was left in',
      '6k1/5ppp/8/8/8/8/5PPP/R5K1 w KQ - 0 1',
      '6k1/5ppp/8/8/8/8/5PPP/R5K1 w Q - 0 1',
      '6k1/5ppp/8/8/8/8/5PPP/R5K1 w - - 0 1',
      'g1c1',
    ],
    [
      'a rook stands beside its corner',
      '4k3/8/8/8/8/8/8/4K1R1 w K - 0 1',
      '4k3/8/8/8/8/8/8/4K1R1 w K - 0 1',
      '4k3/8/8/8/8/8/8/4K1R1 w - - 0 1',
      'e1g1',
    ],
  ])(
    'castles where this module does not when %s, unless normalizeFen wrote the FEN',
    (_, text, engineReads, moduleReads, castling) => {
      expect(validateFen(text)).toEqual({ ok: true });
      expect(normalizeFen(text)).toBe(moduleReads);
      const { shown, moves, refusal } = askEngine([text, moduleReads]);
      expect(refusal).toBeNull();
      // Sent as it came, the position keeps a right to castle for the engine, which then
      // has one move more than this module: a move that cannot be played on the board.
      expect(shown[0]).toBe(engineReads);
      expect(moves[0]).toEqual([...movesOf(text), castling].sort());
      expect(applyMove(text, castling)).toBeNull();
      // Sent as normalizeFen writes it, it is one position with the same moves for both.
      expect(shown[1]).toBe(moduleReads);
      expect(moves[1]).toEqual(movesOf(moduleReads));
    },
  );
});
