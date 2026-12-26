// The rules module and the engine have to agree on what a position is: the engine ends its
// program when it is sent one it refuses. These tests send positions to the vendored engine.
//
// The engine runs in a process of its own, started for each test, so that an engine that
// gives up takes only that process with it.
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { describe, expect, test } from 'vitest';
import { START_FEN, applyMove, isPromotion, legalDests, normalizeFen, validateFen } from './rules';

const ENGINE = fileURLToPath(
  new URL('../../public/engine/stockfish-19-lite-single.js', import.meta.url),
);

// Reads positions from standard input, sets each one up in the engine and prints, as one
// line of JSON, the FEN the engine shows for each ("d" is Stockfish's command for showing
// the position) and, if the engine gave up, what it said last.
const ASK_ENGINE = `
  import { readFileSync } from 'node:fs';
  import { createRequire } from 'node:module';

  const engine = createRequire(import.meta.url)(process.env.ENGINE)();
  const shown = [];
  let lines = [];
  engine.listener = (line) => lines.push(line);

  // The engine ends its program by throwing from inside the command.
  process.on('uncaughtException', (error) => {
    const refusal = lines.find((line) => line.includes('CRITICAL ERROR')) ?? String(error);
    console.log(JSON.stringify({ shown, refusal }));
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
  }
  console.log(JSON.stringify({ shown, refusal: null }));
  process.exit(0);
`;

/**
 * Sends the positions to a fresh engine, one after another. `shown` is the FEN the engine
 * shows for each position it took; `refusal` is what it said when it gave up, or null.
 */
function askEngine(fens: string[]): { shown: string[]; refusal: string | null } {
  const child = spawnSync(process.execPath, ['--input-type=module', '-e', ASK_ENGINE], {
    env: { ...process.env, ENGINE },
    input: JSON.stringify(fens),
    encoding: 'utf8',
    timeout: 50_000,
  });
  expect(child.status, child.stderr).toBe(0);
  return JSON.parse(child.stdout.trim().split('\n').at(-1) ?? '{}');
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

// FENs that validateFen accepts although they are not written the usual way, or show
// positions at the edge of what is legal.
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
  test('takes every FEN that validateFen accepts, and reads it as this module does', () => {
    for (const fen of UNUSUAL) expect(validateFen(fen), fen).toEqual({ ok: true });
    expect(askEngine(UNUSUAL)).toEqual({
      shown: UNUSUAL.map((fen) => normalizeFen(fen)),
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
    expect(askEngine(written)).toEqual({ shown: written, refusal: null });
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
});
