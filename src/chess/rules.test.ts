import { describe, expect, test } from 'vitest';
import {
  START_FEN,
  applyMove,
  attackers,
  isPromotion,
  kingSquare,
  legalDests,
  matedBy,
  normalizeFen,
  pieceAt,
  pieceOf,
  positionStatus,
  turnOf,
  validateFen,
} from './rules';

// Positions used by several tests.
const AFTER_E4 = 'rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR b KQkq - 0 1';
const EN_PASSANT = 'rnbqkbnr/ppp1p1pp/8/3pPp2/8/8/PPPP1PPP/RNBQKBNR w KQkq f6 0 3';
const PROMOTION = '8/P7/8/8/8/8/8/k6K w - - 0 1';
const CASTLING = 'r3k2r/8/8/8/8/8/8/R3K2R w KQkq - 0 1';
const FOOLS_MATE = 'rnb1kbnr/pppp1ppp/8/4p3/6Pq/5P2/PPPPP2P/RNBQKBNR w KQkq - 1 3';
const BEFORE_FOOLS_MATE = 'rnbqkbnr/pppp1ppp/8/4p3/6P1/5P2/PPPPP2P/RNBQKBNR b KQkq - 0 2';
const STALEMATE = '7k/5Q2/6K1/8/8/8/8/8 b - - 0 1';
const BARE_KINGS = '8/8/8/8/8/8/8/k6K w - - 0 1';
// 1. e4 e5 2. Nf3 d6, and the same after 3. Bb5+.
const BEFORE_BISHOP_CHECK = 'rnbqkbnr/ppp2ppp/3p4/4p3/4P3/5N2/PPPP1PPP/RNBQKB1R w KQkq - 0 3';
const BISHOP_CHECK = 'rnbqkbnr/ppp2ppp/3p4/1B2p3/4P3/5N2/PPPP1PPP/RNBQK2R b KQkq - 1 3';
// A lesson drill: one rook and no kings, so not a legal chess position.
const DRILL = '8/8/8/8/3R4/8/8/8 w - - 0 1';
// White is to move while Black's king is already attacked by the rook.
const OPPONENT_IN_CHECK = '4k3/8/8/8/8/8/4R3/4K3 w - - 0 1';

const NO_STATUS = {
  inCheck: false,
  checkSquare: null,
  isCheckmate: false,
  isStalemate: false,
  isInsufficientMaterial: false,
  legalMoveCount: 0,
};

describe('START_FEN', () => {
  test('is the standard starting position', () => {
    expect(START_FEN).toBe('rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1');
  });
});

describe('validateFen', () => {
  test('accepts legal positions', () => {
    expect(validateFen(START_FEN)).toEqual({ ok: true });
    expect(validateFen(EN_PASSANT)).toEqual({ ok: true });
    expect(validateFen(FOOLS_MATE)).toEqual({ ok: true });
    expect(validateFen(STALEMATE)).toEqual({ ok: true });
    expect(validateFen(CASTLING)).toEqual({ ok: true });
  });

  test('accepts the en passant square after any double pawn step, capturable or not', () => {
    expect(validateFen('rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR b KQkq e3 0 1').ok).toBe(
      true,
    );
  });

  test('rejects text that is not a FEN', () => {
    expect(validateFen('not a fen').ok).toBe(false);
    expect(validateFen('').ok).toBe(false);
    expect(validateFen('   ').ok).toBe(false);
    expect(validateFen('1. e4 e5 2. Nf3').ok).toBe(false);
  });

  test('says what is wrong in words', () => {
    const result = validateFen(DRILL);
    expect(result.ok).toBe(false);
    expect(result).toHaveProperty('error');
    expect((result as { error: string }).error).toMatch(/king/i);
  });

  test('rejects a board without both kings', () => {
    expect(validateFen(DRILL).ok).toBe(false);
    expect(validateFen('8/8/8/8/8/8/8/7K w - - 0 1').ok).toBe(false);
    expect(validateFen('k7/8/8/8/8/8/8/8 w - - 0 1').ok).toBe(false);
    expect(validateFen('8/8/8/8/8/8/8/8 w - - 0 1').ok).toBe(false);
  });

  test('rejects a second king of one colour', () => {
    expect(validateFen('k7/8/8/8/8/8/8/K6K w - - 0 1').ok).toBe(false);
  });

  test('rejects a malformed piece placement', () => {
    expect(validateFen('rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP w KQkq - 0 1').ok).toBe(false); // 7 ranks
    expect(validateFen('rnbqkbnr/pppppppp/9/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1').ok).toBe(false);
    expect(validateFen('rnbqkbnr/pppppppp/7/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1').ok).toBe(false);
    expect(validateFen('rnbqkbnr/pppppppp/44/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1').ok).toBe(false);
    expect(validateFen('rnbqkbnr/pppp0pppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1').ok).toBe(false);
    expect(validateFen('rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNX w KQkq - 0 1').ok).toBe(false);
  });

  test('rejects pawns on the first and last ranks', () => {
    expect(validateFen('P3k3/8/8/8/8/8/8/4K3 w - - 0 1').ok).toBe(false);
    expect(validateFen('4k3/8/8/8/8/8/8/4K2p w - - 0 1').ok).toBe(false);
  });

  test('rejects more pieces than a side can have', () => {
    // Nine white pawns and nothing else wrong.
    expect(validateFen('4k3/8/8/8/8/P7/PPPPPPPP/4K3 w - - 0 1').ok).toBe(false);
    // Seventeen white pieces: eight pawns, the king and eight knights.
    expect(validateFen('4k3/8/8/8/8/N7/PPPPPPPP/NNNNKNNN w - - 0 1').ok).toBe(false);
  });

  test('rejects more queens, rooks, bishops or knights than promotions can give', () => {
    // A second queen is a promoted pawn, and here all eight pawns are still on the board.
    const twoQueens = validateFen('4k3/8/8/8/8/8/PPPPPPPP/3QKQ2 w - - 0 1');
    expect(twoQueens.ok).toBe(false);
    expect((twoQueens as { error: string }).error).toMatch(/pawns/i);
    expect(validateFen('4k3/pppppppp/8/8/8/8/8/qq2K3 w - - 0 1').ok).toBe(false);
    expect(validateFen('4k3/8/8/8/8/8/PPPPPPPP/RRRRKRRR w - - 0 1').ok).toBe(false);
    expect(validateFen('4k3/8/8/8/8/8/PPPPPP2/BBB1KNNN w - - 0 1').ok).toBe(true);
    expect(validateFen('4k3/8/8/8/8/8/PPPPPPP1/BBB1KNNN w - - 0 1').ok).toBe(false);
  });

  test('accepts the pieces that promotions can give', () => {
    expect(validateFen('4k3/8/8/8/8/8/PPPPPPP1/3QKQ2 w - - 0 1').ok).toBe(true);
    // Nine knights and no pawns: seven of them were pawns once.
    expect(validateFen('4k3/8/8/8/8/8/NN6/NNNNKNNN w - - 0 1').ok).toBe(true);
    // Nine queens are the most there can be; a tenth is one too many.
    expect(validateFen('7k/8/8/8/Q7/Q7/QQQQ4/KQQQ4 b - - 0 1').ok).toBe(true);
    expect(validateFen('7k/8/8/Q7/Q7/Q7/QQQQ4/KQQQ4 b - - 0 1').ok).toBe(false);
  });

  test('rejects a wrong side to move, castling, en passant or counter field', () => {
    expect(validateFen('4k3/8/8/8/8/8/8/4K3 x - - 0 1').ok).toBe(false);
    expect(validateFen('4k3/8/8/8/8/8/8/4K3 w X - 0 1').ok).toBe(false);
    expect(validateFen('4k3/8/8/8/8/8/8/4K2R w KK - 0 1').ok).toBe(false);
    expect(validateFen('4k3/8/8/8/8/8/8/4K2R w K- - 0 1').ok).toBe(false);
    expect(validateFen('4k3/8/8/8/8/8/8/4K3 w - e9 0 1').ok).toBe(false);
    expect(validateFen('4k3/8/8/8/8/8/8/4K3 w - - x 1').ok).toBe(false);
    expect(validateFen('4k3/8/8/8/8/8/8/4K3 w - - 0 x').ok).toBe(false);
    expect(validateFen('4k3/8/8/8/8/8/8/4K3 w - - -1 1').ok).toBe(false);
    expect(validateFen('4k3/8/8/8/8/8/8/4K3 w - - 3x 1').ok).toBe(false);
  });

  test('rejects counters beyond anything a game can reach', () => {
    expect(validateFen('4k3/8/8/8/8/8/8/4K3 w - - 9999 9999').ok).toBe(true);
    expect(validateFen('4k3/8/8/8/8/8/8/4K3 w - - 10000 1').ok).toBe(false);
    expect(validateFen('4k3/8/8/8/8/8/8/4K3 w - - 0 10000').ok).toBe(false);
  });

  test('rejects more than six fields', () => {
    expect(validateFen('4k3/8/8/8/8/8/8/4K3 w - - 0 1 extra').ok).toBe(false);
  });

  test('accepts castling rights that the pieces do not allow, and ignores them', () => {
    // Many FENs carry "KQkq" out of habit. The engine drops these rights too; it keeps some
    // others that are dropped here, which rules.engine.test.ts shows.
    expect(validateFen('4k3/8/8/8/8/8/8/4K3 w KQkq - 0 1')).toEqual({ ok: true });
    expect(validateFen('4k3/8/8/8/3K4/8/8/7R w K - 0 1')).toEqual({ ok: true });
    expect(validateFen('r3k3/8/8/8/8/8/8/4K3 w kq - 0 1')).toEqual({ ok: true });
  });

  test('accepts an en passant square that no pawn has just passed, and ignores it', () => {
    // No black pawn on e5.
    expect(validateFen('4k3/8/8/3Pn3/8/8/8/4K3 w - e6 0 1')).toEqual({ ok: true });
    // The pawn is there, but it cannot have come from e7: that square is occupied.
    expect(validateFen('4k3/4p3/8/3Pp3/8/8/8/4K3 w - e6 0 1')).toEqual({ ok: true });
    // Something stands on the square that the pawn passed over.
    expect(validateFen('4k3/8/4n3/3Pp3/8/8/8/4K3 w - e6 0 1')).toEqual({ ok: true });
  });

  test('rejects an en passant square on the wrong rank for the side to move', () => {
    // White moves, so only a black pawn can just have passed a square: on the sixth rank.
    expect(validateFen('4k3/8/8/8/4P3/8/8/4K3 w - e3 0 1').ok).toBe(false);
    expect(validateFen('4k3/8/8/4p3/8/8/8/4K3 b - e6 0 1').ok).toBe(false);
    expect(validateFen('4k3/8/8/3Pp3/8/8/8/4K3 w - e6 0 1').ok).toBe(true);
    expect(validateFen('4k3/8/8/8/3pP3/8/8/4K3 b - e3 0 1').ok).toBe(true);
  });

  test('rejects a position where the side that just moved left its king in check', () => {
    expect(validateFen(OPPONENT_IN_CHECK).ok).toBe(false);
    // Kings side by side.
    expect(validateFen('8/8/8/8/8/8/8/kK6 w - - 0 1').ok).toBe(false);
  });

  test('reads missing last fields as no castling, no en passant, move 1', () => {
    expect(validateFen('rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR b KQkq -').ok).toBe(true);
    expect(validateFen('4k3/8/8/8/8/8/8/4K3 b').ok).toBe(true);
  });

  test('rejects a board alone: a position also says whose move it is', () => {
    const result = validateFen('4k3/8/8/8/8/8/8/4K3');
    expect(result.ok).toBe(false);
    expect((result as { error: string }).error).toMatch(/side to move/i);
  });

  test('ignores white space around the FEN and reads move number 0 as 1', () => {
    expect(validateFen(`  ${START_FEN}\n`).ok).toBe(true);
    expect(validateFen('4k3/8/8/8/8/8/8/4K3 w - - 0 0').ok).toBe(true);
  });

  test('takes any white space between the fields, also the kinds that pasted text brings', () => {
    expect(validateFen(START_FEN.replaceAll(' ', '\t')).ok).toBe(true);
    expect(validateFen(START_FEN.replaceAll(' ', '\u00a0')).ok).toBe(true); // no-break space
    expect(validateFen(`\ufeff${START_FEN}`).ok).toBe(true); // byte order mark
  });
});

describe('normalizeFen', () => {
  test('gives back a FEN that is already written the usual way', () => {
    expect(normalizeFen(START_FEN)).toBe(START_FEN);
    expect(normalizeFen(FOOLS_MATE)).toBe(FOOLS_MATE);
    expect(normalizeFen(CASTLING)).toBe(CASTLING);
  });

  test('fills in the fields that were left out', () => {
    expect(normalizeFen('4k3/8/8/8/8/8/8/4K3 b')).toBe('4k3/8/8/8/8/8/8/4K3 b - - 0 1');
    expect(normalizeFen('rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR b KQkq -')).toBe(AFTER_E4);
  });

  test('puts one space between the fields, whatever white space the text had', () => {
    expect(normalizeFen(`\t ${AFTER_E4}\r\n`)).toBe(AFTER_E4);
    expect(normalizeFen(AFTER_E4.replaceAll(' ', '  \n'))).toBe(AFTER_E4);
    expect(normalizeFen(AFTER_E4.replaceAll(' ', '\u00a0'))).toBe(AFTER_E4); // no-break spaces
    expect(normalizeFen(`\ufeff${AFTER_E4}`)).toBe(AFTER_E4); // a byte order mark
    expect(normalizeFen(AFTER_E4.replaceAll(' ', '\u3000'))).toBe(AFTER_E4); // ideographic spaces
  });

  test('writes the castling rights in the order KQkq', () => {
    expect(normalizeFen('r3k2r/8/8/8/8/8/8/R3K2R w qkQK - 0 1')).toBe(CASTLING);
  });

  test('leaves out castling rights that the pieces do not allow', () => {
    // No rooks at all, and a rook on a8 only.
    expect(normalizeFen('4k3/8/8/8/8/8/8/4K3 w KQkq - 0 1')).toBe('4k3/8/8/8/8/8/8/4K3 w - - 0 1');
    expect(normalizeFen('r3k3/8/8/8/8/8/8/4K3 w kq - 0 1')).toBe('r3k3/8/8/8/8/8/8/4K3 w q - 0 1');
    // The king has castled, and "KQ" was left in.
    expect(normalizeFen('6k1/5ppp/8/8/8/8/5PPP/R5K1 w KQ - 0 1')).toBe(
      '6k1/5ppp/8/8/8/8/5PPP/R5K1 w - - 0 1',
    );
    // The rook stands beside its corner, not in it.
    expect(normalizeFen('4k3/8/8/8/8/8/8/4K1R1 w K - 0 1')).toBe('4k3/8/8/8/8/8/8/4K1R1 w - - 0 1');
    expect(normalizeFen('1r2k3/8/8/8/8/8/8/4K3 b q - 0 1')).toBe('1r2k3/8/8/8/8/8/8/4K3 b - - 0 1');
  });

  test('writes the en passant square only when a pawn can take there', () => {
    expect(normalizeFen(EN_PASSANT)).toBe(EN_PASSANT);
    // No black pawn stands beside the one on e4.
    expect(normalizeFen('rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR b KQkq e3 0 1')).toBe(
      AFTER_E4,
    );
    // No pawn has passed e6: a knight stands on e5.
    expect(normalizeFen('4k3/8/8/3Pn3/8/8/8/4K3 w - e6 0 1')).toBe(
      '4k3/8/8/3Pn3/8/8/8/4K3 w - - 0 1',
    );
    // Taking on d6 would leave the white king in check from the rook.
    expect(normalizeFen('k7/8/8/K2pP2r/8/8/8/8 w - d6 0 2')).toBe(
      'k7/8/8/K2pP2r/8/8/8/8 w - - 0 2',
    );
  });

  test('writes the counters as plain numbers, and move number 0 as 1', () => {
    expect(normalizeFen('4k3/8/8/8/8/8/8/4K3 w - - 0 0')).toBe('4k3/8/8/8/8/8/8/4K3 w - - 0 1');
    expect(normalizeFen('4k3/8/8/8/8/8/8/4K3 b - - 007 012')).toBe(
      '4k3/8/8/8/8/8/8/4K3 b - - 7 12',
    );
  });

  test('is null for anything that is not a legal position', () => {
    expect(normalizeFen(DRILL)).toBeNull();
    expect(normalizeFen(OPPONENT_IN_CHECK)).toBeNull();
    expect(normalizeFen('4k3/8/8/8/8/8/8/4K3')).toBeNull(); // a board alone
    expect(normalizeFen('not a fen')).toBeNull();
    expect(normalizeFen('')).toBeNull();
  });

  test('gives a FEN that it leaves as it is when asked again', () => {
    const sloppy = '\u00a0r3k2r/8/8/8/3pP3/8/8/1R2K2R\tb\tkKqQ\te3\t00\t07\n';
    const written = 'r3k2r/8/8/8/3pP3/8/8/1R2K2R b Kkq e3 0 7';
    expect(normalizeFen(sloppy)).toBe(written);
    expect(normalizeFen(written)).toBe(written);
  });
});

describe('legalDests', () => {
  test('lists the destinations of every piece that can move', () => {
    const dests = legalDests(START_FEN);
    expect(dests.get('e2')).toEqual(['e3', 'e4']);
    expect([...dests.values()].flat()).toHaveLength(20);
    expect(dests.size).toBe(10);
    expect([...(dests.get('g1') ?? [])].sort()).toEqual(['f3', 'h3']);
    expect(dests.has('e1')).toBe(false);
    expect(dests.has('e7')).toBe(false);
  });

  test('gives the moves of the side to move', () => {
    const dests = legalDests(AFTER_E4);
    expect([...(dests.get('e7') ?? [])].sort()).toEqual(['e5', 'e6']);
    expect(dests.has('e4')).toBe(false);
  });

  test('includes castling as the king going two squares', () => {
    expect([...(legalDests(CASTLING).get('e1') ?? [])].sort()).toEqual([
      'c1',
      'd1',
      'd2',
      'e2',
      'f1',
      'f2',
      'g1',
    ]);
  });

  test('lists a promotion square once, not once per piece', () => {
    expect(legalDests(PROMOTION).get('a7')).toEqual(['a8']);
  });

  test('leaves out a pinned piece that cannot move', () => {
    // The bishop on e2 shields the king from the rook on e8.
    const dests = legalDests('4r1k1/8/8/8/8/8/4B3/4K3 w - - 0 1');
    expect([...dests.keys()]).toEqual(['e1']);
  });

  test('offers only moves that answer a check', () => {
    const dests = legalDests(BISHOP_CHECK);
    expect(Object.fromEntries([...dests].map(([from, to]) => [from, [...to].sort()]))).toEqual({
      b8: ['c6', 'd7'],
      c7: ['c6'],
      c8: ['d7'],
      d8: ['d7'],
      e8: ['e7'],
    });
  });

  test('is empty when the game is over', () => {
    expect(legalDests(FOOLS_MATE).size).toBe(0);
    expect(legalDests(STALEMATE).size).toBe(0);
  });

  test('is empty for a position that is not legal', () => {
    expect(legalDests(DRILL).size).toBe(0);
    expect(legalDests(OPPONENT_IN_CHECK).size).toBe(0);
    expect(legalDests('not a fen').size).toBe(0);
  });

  test('does not offer castling that the FEN claims but the pieces do not allow', () => {
    // chess.js alone would let this king "castle" both ways without a rook.
    expect([...(legalDests('4k3/8/8/8/8/8/8/4K3 w KQkq - 0 1').get('e1') ?? [])].sort()).toEqual([
      'd1',
      'd2',
      'e2',
      'f1',
      'f2',
    ]);
    // Black has a rook on a8 only: castling long is there, castling short is not.
    expect([...(legalDests('r3k3/8/8/8/8/8/8/4K3 b kq - 0 1').get('e8') ?? [])].sort()).toEqual([
      'c8',
      'd7',
      'd8',
      'e7',
      'f7',
      'f8',
    ]);
  });

  test('works from a FEN without its last fields', () => {
    expect(legalDests('4k3/8/8/8/8/8/4P3/4K3 w').get('e2')).toEqual(['e3', 'e4']);
    expect(legalDests('4k3/4p3/8/8/8/8/8/4K3 b').get('e7')).toEqual(['e6', 'e5']);
  });

  test('is empty for a board alone, which does not say whose move it is', () => {
    expect(legalDests('4k3/8/8/8/8/8/4P3/4K3').size).toBe(0);
  });
});

describe('through whole games', () => {
  // A small repeatable random number generator, so that a failure can be replayed.
  function randomNumbers(seed: number): () => number {
    let state = seed;
    return () => {
      state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
      return state / 2 ** 32;
    };
  }

  test('every position reached by legal moves is legal, and every destination can be played', () => {
    const random = randomNumbers(2026);
    for (let game = 0; game < 4; game++) {
      let fen = START_FEN;
      for (let ply = 0; ply < 150; ply++) {
        expect(validateFen(fen), fen).toEqual({ ok: true });
        const moves = [...legalDests(fen)].flatMap(([from, squares]) =>
          squares.map((to) => ({ from, to })),
        );
        // A promotion square stands for four moves.
        const promotions = moves.filter(({ from, to }) => isPromotion(fen, from, to)).length;
        expect(moves.length + 3 * promotions, fen).toBe(positionStatus(fen).legalMoveCount);
        if (moves.length === 0) break;
        const { from, to } = moves[Math.floor(random() * moves.length)];
        const promotion = isPromotion(fen, from, to) ? 'q' : undefined;
        const played = applyMove(fen, { from, to, promotion });
        expect(played, `${fen} ${from}${to}`).not.toBeNull();
        fen = played!.fen;
      }
    }
  });
});

test('the piece on the square of a move, and the king it has mated', () => {
  const mate = applyMove(BEFORE_FOOLS_MATE, 'Qh4')!;
  expect(pieceOf(mate)).toBe('bQ');
  expect(matedBy(mate)).toBe('e1');
  const promoted = applyMove(PROMOTION, 'a7a8n')!;
  expect(pieceOf(promoted)).toBe('wN');
  expect(matedBy(promoted)).toBeNull();
});

describe('applyMove', () => {
  test('plays a move given as SAN, as UCI or as squares', () => {
    const expected = {
      fen: AFTER_E4,
      san: 'e4',
      uci: 'e2e4',
      from: 'e2',
      to: 'e4',
      piece: 'p',
      color: 'w',
      isCapture: false,
      isCastle: false,
      isEnPassant: false,
      isCheck: false,
      isCheckmate: false,
    };
    expect(applyMove(START_FEN, 'e4')).toEqual(expected);
    expect(applyMove(START_FEN, 'e2e4')).toEqual(expected);
    expect(applyMove(START_FEN, { from: 'e2', to: 'e4' })).toEqual(expected);
    expect(applyMove(START_FEN, 'e4')?.uci).toBe('e2e4');
    expect(applyMove(START_FEN, 'e2e4')?.san).toBe('e4');
  });

  test('leaves out `captured` and `promotion` when there is nothing to report', () => {
    const move = applyMove(START_FEN, 'Nf3');
    expect(move).not.toBeNull();
    expect(move).not.toHaveProperty('captured');
    expect(move).not.toHaveProperty('promotion');
  });

  test('plays a move for Black', () => {
    expect(applyMove(AFTER_E4, 'c5')).toMatchObject({
      fen: 'rnbqkbnr/pp1ppppp/8/2p5/4P3/8/PPPP1PPP/RNBQKBNR w KQkq - 0 2',
      color: 'b',
      uci: 'c7c5',
    });
  });

  test('returns null for an illegal move', () => {
    expect(applyMove(START_FEN, { from: 'e2', to: 'e5' })).toBeNull();
    expect(applyMove(START_FEN, 'e5')).toBeNull();
    expect(applyMove(START_FEN, 'Ke2')).toBeNull();
    expect(applyMove(START_FEN, 'e7e5')).toBeNull(); // Black's pawn, White's turn
    expect(applyMove(START_FEN, { from: 'e3', to: 'e4' })).toBeNull(); // empty square
    expect(applyMove(FOOLS_MATE, 'Kf2')).toBeNull(); // the game is over
  });

  test('returns null for text that is not a move', () => {
    expect(applyMove(START_FEN, '')).toBeNull();
    expect(applyMove(START_FEN, 'garbage')).toBeNull();
    expect(applyMove(START_FEN, 'e2-e4')).toBeNull();
    expect(applyMove(START_FEN, 'xxe2e4yy')).toBeNull();
    expect(applyMove(START_FEN, { from: 'z9', to: 'e4' })).toBeNull();
  });

  test('takes SAN only as it is written for that position', () => {
    // 'Nf3' needs no file here, so 'Ngf3' is not this move's name.
    expect(applyMove(START_FEN, 'Ngf3')).toBeNull();
    expect(applyMove(START_FEN, 'Ng1f3')).toBeNull();
    expect(applyMove(START_FEN, 'nf3')).toBeNull();
    expect(applyMove(START_FEN, 'Pe4')).toBeNull();
  });

  test('does not accept a pass, which chess.js writes "--"', () => {
    expect(applyMove(START_FEN, '--')).toBeNull();
  });

  test('reports a capture', () => {
    const afterE4D5 = 'rnbqkbnr/ppp1pppp/8/3p4/4P3/8/PPPP1PPP/RNBQKBNR w KQkq - 0 2';
    expect(applyMove(afterE4D5, 'exd5')).toEqual({
      fen: 'rnbqkbnr/ppp1pppp/8/3P4/8/8/PPPP1PPP/RNBQKBNR b KQkq - 0 2',
      san: 'exd5',
      uci: 'e4d5',
      from: 'e4',
      to: 'd5',
      piece: 'p',
      color: 'w',
      captured: 'p',
      isCapture: true,
      isCastle: false,
      isEnPassant: false,
      isCheck: false,
      isCheckmate: false,
    });
  });

  test('reports en passant as a capture of the pawn that is taken off', () => {
    const move = applyMove(EN_PASSANT, 'exf6');
    expect(move?.isEnPassant).toBe(true);
    expect(move).toMatchObject({
      fen: 'rnbqkbnr/ppp1p1pp/5P2/3p4/8/8/PPPP1PPP/RNBQKBNR b KQkq - 0 3',
      uci: 'e5f6',
      captured: 'p',
      isCapture: true,
    });
    // The other pawn passed by a move earlier: taking it is no longer allowed.
    expect(applyMove(EN_PASSANT, 'exd6')).toBeNull();
  });

  test('keeps the en passant square in the new position only when the capture is possible', () => {
    // A black pawn on d4 can take the pawn that passes it.
    const fen = 'rnbqkbnr/ppp1pppp/8/8/3p4/8/PPPPPPPP/RNBQKBNR w KQkq - 0 3';
    expect(applyMove(fen, 'e4')?.fen).toBe(
      'rnbqkbnr/ppp1pppp/8/8/3pP3/8/PPPP1PPP/RNBQKBNR b KQkq e3 0 3',
    );
    expect(applyMove(fen, 'a4')?.fen).toBe(
      'rnbqkbnr/ppp1pppp/8/8/P2p4/8/1PPPPPPP/RNBQKBNR b KQkq - 0 3',
    );
  });

  test('reports castling, written as the king move in UCI', () => {
    expect(applyMove(CASTLING, 'O-O')).toMatchObject({
      fen: 'r3k2r/8/8/8/8/8/8/R4RK1 b kq - 1 1',
      san: 'O-O',
      uci: 'e1g1',
      piece: 'k',
      isCastle: true,
      isCapture: false,
    });
    expect(applyMove(CASTLING, 'e1c1')).toMatchObject({
      fen: 'r3k2r/8/8/8/8/8/8/2KR3R b kq - 1 1',
      san: 'O-O-O',
      isCastle: true,
    });
    expect(applyMove(CASTLING, { from: 'e1', to: 'g1' })?.san).toBe('O-O');
  });

  test('reads castling written with zeros', () => {
    expect(applyMove(CASTLING, '0-0')?.uci).toBe('e1g1');
    expect(applyMove(CASTLING, '0-0-0')?.uci).toBe('e1c1');
  });

  test('promotes to the piece asked for', () => {
    expect(isPromotion(PROMOTION, 'a7', 'a8')).toBe(true);
    expect(applyMove(PROMOTION, { from: 'a7', to: 'a8', promotion: 'n' })?.san).toBe('a8=N');
    expect(applyMove(PROMOTION, 'a7a8q')).toEqual({
      fen: 'Q7/8/8/8/8/8/8/k6K b - - 0 1',
      san: 'a8=Q+',
      uci: 'a7a8q',
      from: 'a7',
      to: 'a8',
      piece: 'p',
      color: 'w',
      promotion: 'q',
      isCapture: false,
      isCastle: false,
      isEnPassant: false,
      isCheck: true,
      isCheckmate: false,
    });
    expect(applyMove(PROMOTION, 'a8=R+')?.uci).toBe('a7a8r');
  });

  test('returns null for a promotion without a piece, or to a king or pawn', () => {
    expect(applyMove(PROMOTION, { from: 'a7', to: 'a8' })).toBeNull();
    expect(applyMove(PROMOTION, 'a7a8')).toBeNull();
    expect(applyMove(PROMOTION, { from: 'a7', to: 'a8', promotion: 'k' })).toBeNull();
    expect(applyMove(PROMOTION, { from: 'a7', to: 'a8', promotion: 'p' })).toBeNull();
  });

  test('ignores a promotion piece on a move that does not promote', () => {
    const move = applyMove(START_FEN, { from: 'e2', to: 'e4', promotion: 'q' });
    expect(move?.uci).toBe('e2e4');
    expect(move).not.toHaveProperty('promotion');
  });

  test('reports check and checkmate', () => {
    expect(applyMove(BEFORE_BISHOP_CHECK, 'Bb5+')).toMatchObject({
      fen: BISHOP_CHECK,
      isCheck: true,
      isCheckmate: false,
    });
    expect(applyMove(BEFORE_FOOLS_MATE, 'Qh4#')).toMatchObject({
      fen: FOOLS_MATE,
      san: 'Qh4#',
      isCheck: true,
      isCheckmate: true,
    });
  });

  test('reads SAN without its check mark or with an annotation', () => {
    expect(applyMove(BEFORE_BISHOP_CHECK, 'Bb5')?.san).toBe('Bb5+');
    expect(applyMove(START_FEN, 'e4!')?.san).toBe('e4');
    expect(applyMove(START_FEN, ' Nf3 ')?.san).toBe('Nf3');
  });

  test('returns null on a position that is not legal', () => {
    expect(applyMove('4k3/8/8/8/8/8/4P3/4K3', 'e4')).toBeNull(); // a board alone
    expect(applyMove(DRILL, 'Rd5')).toBeNull();
    expect(applyMove(DRILL, 'd4d5')).toBeNull();
    expect(applyMove(OPPONENT_IN_CHECK, 'Rxe8')).toBeNull();
    expect(applyMove('not a fen', 'e4')).toBeNull();
  });

  test('ignores castling rights that the pieces do not allow', () => {
    // chess.js alone would castle here: with a king on d4, and without a rook.
    expect(applyMove('4k3/8/8/8/3K4/8/8/7R w K - 0 1', 'O-O')).toBeNull();
    expect(applyMove('4k3/8/8/8/8/8/8/4K3 w KQkq - 0 1', 'O-O')).toBeNull();
    // The rights are gone from the positions that follow.
    expect(applyMove('4k3/8/8/8/3K4/8/8/7R w K - 0 1', 'Rh2')?.fen).toBe(
      '4k3/8/8/8/3K4/8/7R/8 b - - 1 1',
    );
    expect(applyMove('r3k3/8/8/8/8/8/8/4K3 w kq - 0 1', 'Kd2')?.fen).toBe(
      'r3k3/8/8/8/8/8/3K4/8 b q - 1 1',
    );
  });

  test('ignores an en passant square that no pawn has just passed', () => {
    // chess.js alone would take the knight on e5 off the board here, "in passing".
    const knight = '4k3/8/8/3Pn3/8/8/8/4K3 w - e6 0 1';
    expect(applyMove(knight, 'dxe6')).toBeNull();
    expect(applyMove(knight, 'd6')?.fen).toBe('4k3/8/3P4/4n3/8/8/8/4K3 b - - 0 1');
    // A capture on the square itself is an ordinary capture.
    expect(applyMove('4k3/8/4n3/3Pp3/8/8/8/4K3 w - e6 0 1', 'dxe6')).toMatchObject({
      fen: '4k3/8/4P3/4p3/8/8/8/4K3 b - - 0 1',
      captured: 'n',
      isEnPassant: false,
    });
    // And a real one still works.
    expect(applyMove('4k3/8/8/3Pp3/8/8/8/4K3 w - e6 0 1', 'dxe6')).toMatchObject({
      fen: '4k3/8/4P3/8/8/8/8/4K3 b - - 0 1',
      captured: 'p',
      isEnPassant: true,
    });
  });
});

describe('isPromotion', () => {
  test('is true for a pawn going to its last rank', () => {
    expect(isPromotion(PROMOTION, 'a7', 'a8')).toBe(true);
    expect(isPromotion('7K/8/8/8/8/8/p7/7k b - - 0 1', 'a2', 'a1')).toBe(true);
  });

  test('does not check that the move is legal', () => {
    expect(isPromotion(PROMOTION, 'a7', 'h8')).toBe(true);
  });

  test('works on a bare placement field and on a board without kings', () => {
    expect(isPromotion('8/P7/8/8/8/8/8/8', 'a7', 'a8')).toBe(true);
    expect(isPromotion('8/8/8/8/8/8/3p4/8', 'd2', 'd1')).toBe(true);
  });

  test('is false for other pieces, other ranks and empty squares', () => {
    expect(isPromotion('8/R7/8/8/8/8/8/k6K w - - 0 1', 'a7', 'a8')).toBe(false);
    expect(isPromotion(START_FEN, 'e2', 'e4')).toBe(false);
    expect(isPromotion(PROMOTION, 'b7', 'b8')).toBe(false);
    // The first rank is not a white pawn's last rank, nor the eighth a black pawn's.
    expect(isPromotion(PROMOTION, 'a7', 'a1')).toBe(false);
    expect(isPromotion('7K/8/8/8/8/8/p7/7k b - - 0 1', 'a2', 'a8')).toBe(false);
  });

  test('is false for anything that is not a square or a position', () => {
    expect(isPromotion(PROMOTION, 'a7', 'a9')).toBe(false);
    expect(isPromotion(PROMOTION, 'a7', '')).toBe(false);
    expect(isPromotion(PROMOTION, '', 'a8')).toBe(false);
    expect(isPromotion('not a fen', 'a7', 'a8')).toBe(false);
  });
});

describe('turnOf', () => {
  test('reads the side to move', () => {
    expect(turnOf(START_FEN)).toBe('w');
    expect(turnOf(AFTER_E4)).toBe('b');
    expect(turnOf('8/8/8/8/3r4/8/8/8 b - - 0 1')).toBe('b');
  });

  test('is White when the field is missing or unreadable', () => {
    expect(turnOf('8/8/8/8/3R4/8/8/8')).toBe('w');
    expect(turnOf('not a fen')).toBe('w');
    expect(turnOf('')).toBe('w');
  });
});

describe('pieceAt', () => {
  test('reads the piece on a square', () => {
    expect(pieceAt(START_FEN, 'e1')).toEqual({ type: 'k', color: 'w' });
    expect(pieceAt(START_FEN, 'd8')).toEqual({ type: 'q', color: 'b' });
    expect(pieceAt(START_FEN, 'a1')).toEqual({ type: 'r', color: 'w' });
    expect(pieceAt(START_FEN, 'h8')).toEqual({ type: 'r', color: 'b' });
    expect(pieceAt(START_FEN, 'g1')).toEqual({ type: 'n', color: 'w' });
    expect(pieceAt(START_FEN, 'c8')).toEqual({ type: 'b', color: 'b' });
    expect(pieceAt(START_FEN, 'h2')).toEqual({ type: 'p', color: 'w' });
    expect(pieceAt(AFTER_E4, 'e4')).toEqual({ type: 'p', color: 'w' });
  });

  test('is null for an empty square', () => {
    expect(pieceAt(START_FEN, 'e4')).toBeNull();
    expect(pieceAt(AFTER_E4, 'e2')).toBeNull();
  });

  test('works on a board without kings and on a bare placement field', () => {
    expect(pieceAt(DRILL, 'd4')).toEqual({ type: 'r', color: 'w' });
    expect(pieceAt(DRILL, 'c4')).toBeNull();
    expect(pieceAt(DRILL, 'e4')).toBeNull();
    expect(pieceAt('8/8/8/8/3R4/8/8/8', 'd4')).toEqual({ type: 'r', color: 'w' });
  });

  test('reads only the twelve piece letters of FEN', () => {
    // The Kelvin sign looks like K and becomes "k" in lower case, but it is not a king.
    expect(pieceAt('8/8/8/8/3\u212a4/8/8/8', 'd4')).toBeNull();
    expect(pieceAt('8/8/8/8/3\u041a4/8/8/8', 'd4')).toBeNull(); // Cyrillic К
    expect(validateFen('4k3/8/8/8/8/8/8/4\u212a3 w - - 0 1').ok).toBe(false);
  });

  test('is null for anything that is not a square or a position', () => {
    expect(pieceAt(START_FEN, 'z9')).toBeNull();
    expect(pieceAt(START_FEN, 'e10')).toBeNull();
    expect(pieceAt(START_FEN, 'E1')).toBeNull();
    expect(pieceAt(START_FEN, '')).toBeNull();
    expect(pieceAt('not a fen', 'e1')).toBeNull();
    expect(pieceAt('', 'e1')).toBeNull();
  });
});

describe('kingSquare', () => {
  test('finds each king', () => {
    expect(kingSquare(START_FEN, 'w')).toBe('e1');
    expect(kingSquare(START_FEN, 'b')).toBe('e8');
    expect(kingSquare(STALEMATE, 'w')).toBe('g6');
    expect(kingSquare(STALEMATE, 'b')).toBe('h8');
  });

  test('is null for a position that is not legal', () => {
    expect(kingSquare(DRILL, 'w')).toBeNull();
    expect(kingSquare(DRILL, 'b')).toBeNull();
    expect(kingSquare(OPPONENT_IN_CHECK, 'w')).toBeNull();
    expect(kingSquare('not a fen', 'w')).toBeNull();
  });
});

describe('positionStatus', () => {
  test('describes an ordinary position', () => {
    expect(positionStatus(START_FEN)).toEqual({
      turn: 'w',
      inCheck: false,
      checkSquare: null,
      isCheckmate: false,
      isStalemate: false,
      isInsufficientMaterial: false,
      legalMoveCount: 20,
    });
  });

  test('reports check with the square of the checked king', () => {
    expect(positionStatus(BISHOP_CHECK)).toEqual({
      turn: 'b',
      inCheck: true,
      checkSquare: 'e8',
      isCheckmate: false,
      isStalemate: false,
      isInsufficientMaterial: false,
      legalMoveCount: 6,
    });
  });

  test('reports checkmate', () => {
    expect(positionStatus(FOOLS_MATE).isCheckmate).toBe(true);
    expect(positionStatus(FOOLS_MATE)).toEqual({
      turn: 'w',
      inCheck: true,
      checkSquare: 'e1',
      isCheckmate: true,
      isStalemate: false,
      isInsufficientMaterial: false,
      legalMoveCount: 0,
    });
  });

  test('reports stalemate', () => {
    expect(positionStatus(STALEMATE).isStalemate).toBe(true);
    expect(positionStatus(STALEMATE)).toMatchObject({
      turn: 'b',
      inCheck: false,
      checkSquare: null,
      isCheckmate: false,
      legalMoveCount: 0,
    });
  });

  test('reports when neither side has the material to give mate', () => {
    expect(positionStatus(BARE_KINGS).isInsufficientMaterial).toBe(true);
    expect(positionStatus('8/8/8/8/8/8/8/kb5K w - - 0 1').isInsufficientMaterial).toBe(true);
    expect(positionStatus('8/8/8/8/8/8/8/k5NK w - - 0 1').isInsufficientMaterial).toBe(true);
    expect(positionStatus('8/8/8/8/8/8/8/k5RK w - - 0 1').isInsufficientMaterial).toBe(false);
    expect(positionStatus('8/8/8/8/8/8/6P1/k6K w - - 0 1').isInsufficientMaterial).toBe(false);
    expect(positionStatus(START_FEN).isInsufficientMaterial).toBe(false);
  });

  test('gives only the side to move for a position that is not legal', () => {
    expect(positionStatus(DRILL)).toMatchObject({
      turn: 'w',
      inCheck: false,
      checkSquare: null,
      legalMoveCount: 0,
    });
    expect(positionStatus(DRILL)).toEqual({ turn: 'w', ...NO_STATUS });
    expect(positionStatus('8/8/8/8/3r4/8/8/8 b - - 0 1')).toEqual({ turn: 'b', ...NO_STATUS });
    expect(positionStatus(OPPONENT_IN_CHECK)).toEqual({ turn: 'w', ...NO_STATUS });
    expect(positionStatus('4k3/8/8/8/8/8/4P3/4K3')).toEqual({ turn: 'w', ...NO_STATUS });
    expect(positionStatus('not a fen')).toEqual({ turn: 'w', ...NO_STATUS });
  });

  test('does not throw on text that is not a FEN', () => {
    expect(() => positionStatus('not a fen')).not.toThrow();
  });
});

describe('attackers', () => {
  test('lists the pieces of one colour that attack a square', () => {
    expect(attackers(START_FEN, 'f3', 'w').sort()).toEqual(['e2', 'g1', 'g2']);
    expect(attackers(START_FEN, 'f6', 'b').sort()).toEqual(['e7', 'g7', 'g8']);
    expect(attackers(START_FEN, 'f3', 'b')).toEqual([]);
    expect(attackers(START_FEN, 'e4', 'w')).toEqual([]);
  });

  test('counts pieces that defend a square of their own colour', () => {
    expect(attackers(START_FEN, 'd2', 'w').sort()).toEqual(['b1', 'c1', 'd1', 'e1']);
  });

  test('stops a rook, bishop or queen at the first piece in its way', () => {
    // The rook on a1 is behind its own pawn.
    expect(attackers(START_FEN, 'a3', 'w').sort()).toEqual(['b1', 'b2']);
  });

  test('knows that pawns attack diagonally, not straight ahead', () => {
    expect(attackers(START_FEN, 'e3', 'w').sort()).toEqual(['d2', 'f2']);
  });

  test('counts a pinned piece', () => {
    expect(attackers('4k3/4n3/8/8/8/8/4R3/4K3 w - - 0 1', 'c6', 'b')).toEqual(['e7']);
  });

  test('works on a board without kings', () => {
    expect(attackers(DRILL, 'd8', 'w')).toEqual(['d4']);
    expect(attackers(DRILL, 'h4', 'w')).toEqual(['d4']);
    expect(attackers(DRILL, 'e5', 'w')).toEqual([]);
    expect(attackers('8/8/8/8/3R4/8/8/8', 'd1', 'w')).toEqual(['d4']);
  });

  test('is empty for anything that is not a square or a position', () => {
    expect(attackers(START_FEN, 'z9', 'w')).toEqual([]);
    expect(attackers(START_FEN, '', 'w')).toEqual([]);
    expect(attackers('not a fen', 'e4', 'w')).toEqual([]);
  });
});

describe('every function, on any text', () => {
  const texts = [
    '',
    ' ',
    'not a fen',
    'K',
    '♔',
    '/',
    '////////',
    '8/8/8/8/8/8/8/8',
    '8/8/8/8/8/8/8/8 w KQkq - 0 1',
    '9/8/8/8/8/8/8/8 w - - 0 1',
    'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq e9 0 1',
    '4k3/8/8/8/8/8/8/4K3 w - e6 0 1',
    '4k3/8/8/8/8/8/8/4K3 w - - -1 0',
    '4k3/8/8/8/8/8/8/4K3 w - - 0 1 extra',
    'kK6/8/8/8/8/8/8/8 w - - 0 1',
    'KKKKKKKK/KKKKKKKK/KKKKKKKK/KKKKKKKK/kkkkkkkk/kkkkkkkk/kkkkkkkk/kkkkkkkk w KQkq - 0 1',
    'pppppppp/pppppppp/8/8/8/8/PPPPPPPP/PPPPPPPP b - a3 0 1',
    `${'x'.repeat(5000)} w - - 0 1`,
    '1. e4 e5 2. Nf3 Nc6',
    '{"fen":true}',
  ];

  test.each(texts)('does not throw on %j', (text) => {
    expect(() => {
      validateFen(text);
      normalizeFen(text);
      legalDests(text);
      applyMove(text, 'e4');
      applyMove(text, 'e2e4');
      applyMove(text, { from: 'e2', to: 'e4' });
      applyMove(START_FEN, text);
      isPromotion(text, 'a7', 'a8');
      isPromotion(START_FEN, text, text);
      turnOf(text);
      pieceAt(text, 'e1');
      pieceAt(START_FEN, text);
      kingSquare(text, 'w');
      positionStatus(text);
      attackers(text, 'e4', 'w');
      attackers(START_FEN, text, 'b');
    }).not.toThrow();
  });
});
