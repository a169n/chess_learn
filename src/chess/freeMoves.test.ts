import { describe, expect, test } from 'vitest';
import * as chess from '@/chess';
import { freeDests, movePiece } from './freeMoves';

test("both functions are part of what '@/chess' offers", () => {
  expect(chess.freeDests).toBe(freeDests);
  expect(chess.movePiece).toBe(movePiece);
});

describe('freeDests', () => {
  test('a rook alone on the board reaches 14 squares', () => {
    expect(freeDests('8/8/8/8/3R4/8/8/8', 'd4').sort()).toHaveLength(14);
    expect(freeDests('8/8/8/8/3R4/8/8/8', 'd4')).toEqual([
      'a4',
      'b4',
      'c4',
      'd1',
      'd2',
      'd3',
      'd5',
      'd6',
      'd7',
      'd8',
      'e4',
      'f4',
      'g4',
      'h4',
    ]);
  });

  test('a piece of the same colour blocks the way', () => {
    expect(freeDests('8/8/8/3P4/3R4/8/8/8', 'd4')).not.toContain('d5');
    expect(freeDests('8/8/8/3P4/3R4/8/8/8', 'd4')).not.toContain('d6');
    // The rest of the rook's lines stays open.
    expect(freeDests('8/8/8/3P4/3R4/8/8/8', 'd4')).toEqual([
      'a4',
      'b4',
      'c4',
      'd1',
      'd2',
      'd3',
      'e4',
      'f4',
      'g4',
      'h4',
    ]);
    // Black pieces block each other in the same way.
    expect(freeDests('8/8/8/3p4/3r4/8/8/8', 'd4')).toHaveLength(10);
  });

  test('an enemy piece can be captured, and nothing behind it is reached', () => {
    expect(freeDests('8/8/8/3p4/3R4/8/8/8', 'd4')).toContain('d5');
    expect(freeDests('8/8/8/3p4/3R4/8/8/8', 'd4')).not.toContain('d6');
    expect(freeDests('8/8/8/3p4/3R4/8/8/8', 'd4')).toHaveLength(11);
    expect(freeDests('8/8/8/3P4/3r4/8/8/8', 'd4')).toContain('d5');
  });

  test('a bishop moves along the diagonals', () => {
    expect(freeDests('8/8/8/8/3B4/8/8/8', 'd4')).toEqual([
      'a1',
      'a7',
      'b2',
      'b6',
      'c3',
      'c5',
      'e3',
      'e5',
      'f2',
      'f6',
      'g1',
      'g7',
      'h8',
    ]);
    // Its own pawn on e5 and an enemy pawn on b2.
    expect(freeDests('8/8/8/4P3/3B4/8/1p6/8', 'd4')).toEqual([
      'a7',
      'b2',
      'b6',
      'c3',
      'c5',
      'e3',
      'f2',
      'g1',
    ]);
  });

  test('a queen moves like a rook and like a bishop', () => {
    expect(freeDests('8/8/8/8/3Q4/8/8/8', 'd4')).toHaveLength(27);
    expect(freeDests('Q7/8/8/8/8/8/8/8', 'a8')).toHaveLength(21);
  });

  test('a knight jumps over everything', () => {
    expect(freeDests('8/8/8/8/3N4/8/8/8', 'd4').sort()).toEqual([
      'b3',
      'b5',
      'c2',
      'c6',
      'e2',
      'e6',
      'f3',
      'f5',
    ]);
    // Shut in by its own pawns on every square next to it.
    expect(freeDests('8/8/8/2PPP3/2PNP3/2PPP3/8/8', 'd4')).toHaveLength(8);
    expect(freeDests('8/8/8/8/8/8/8/N7', 'a1')).toEqual(['b3', 'c2']);
    // It captures an enemy piece and does not land on its own.
    expect(freeDests('8/8/8/8/8/1p6/2P5/N7', 'a1')).toEqual(['b3']);
  });

  test('a king steps one square in any direction', () => {
    expect(freeDests('8/8/8/8/3K4/8/8/8', 'd4')).toEqual([
      'c3',
      'c4',
      'c5',
      'd3',
      'd5',
      'e3',
      'e4',
      'e5',
    ]);
    expect(freeDests('7k/8/8/8/8/8/8/8', 'h8')).toEqual(['g7', 'g8', 'h7']);
  });

  test('a king does not castle and may step onto an attacked square', () => {
    expect(freeDests('8/8/8/8/8/8/8/R3K2R', 'e1')).toEqual(['d1', 'd2', 'e2', 'f1', 'f2']);
    // The black rook attacks the whole d-file; there are no check rules here.
    expect(freeDests('3r4/8/8/8/8/8/8/4K3', 'e1')).toContain('d1');
  });

  test('a pawn moves one square forward, or two from its start rank', () => {
    expect(freeDests('8/8/8/8/8/8/4P3/8', 'e2').sort()).toEqual(['e3', 'e4']);
    expect(freeDests('8/8/8/8/8/4P3/8/8', 'e3')).toEqual(['e4']);
    expect(freeDests('8/4p3/8/8/8/8/8/8', 'e7')).toEqual(['e5', 'e6']);
    expect(freeDests('8/8/4p3/8/8/8/8/8', 'e6')).toEqual(['e5']);
  });

  test('a pawn is blocked by anything in front of it', () => {
    expect(freeDests('8/8/8/8/8/4p3/4P3/8', 'e2')).toEqual([]);
    expect(freeDests('8/8/8/8/8/4N3/4P3/8', 'e2')).toEqual([]);
    // The second square is taken: one step is left.
    expect(freeDests('8/8/8/8/4p3/8/4P3/8', 'e2')).toEqual(['e3']);
    expect(freeDests('8/4p3/8/4P3/8/8/8/8', 'e7')).toEqual(['e6']);
  });

  test('a pawn captures diagonally forward and only that way', () => {
    expect(freeDests('8/8/8/8/8/3p4/4P3/8', 'e2').sort()).toEqual(['d3', 'e3', 'e4']);
    expect(freeDests('8/8/8/8/8/3p1n2/4P3/8', 'e2')).toEqual(['d3', 'e3', 'e4', 'f3']);
    // Its own piece on the diagonal is not captured; enemy pieces beside and behind are not either.
    expect(freeDests('8/8/8/8/8/3N4/3pPp2/3p1p2', 'e2')).toEqual(['e3', 'e4']);
    expect(freeDests('8/4p3/3P1P2/8/8/8/8/8', 'e7')).toEqual(['d6', 'e5', 'e6', 'f6']);
    // On the edge of the board there is one diagonal only.
    expect(freeDests('8/8/8/8/8/1p6/P7/8', 'a2')).toEqual(['a3', 'a4', 'b3']);
  });

  test('a pawn does not capture en passant and has no move from its last rank', () => {
    // After Black's d7-d5 a real game would allow exd6.
    expect(freeDests('8/8/8/3pP3/8/8/8/8 w - d6 0 1', 'e5')).toEqual(['e6']);
    expect(freeDests('4P3/8/8/8/8/8/8/8', 'e8')).toEqual([]);
    expect(freeDests('8/8/8/8/8/8/8/4p3', 'e1')).toEqual([]);
  });

  test('reads a whole FEN as well as its first field', () => {
    expect(freeDests('8/8/8/8/3R4/8/8/8 w - - 0 1', 'd4')).toHaveLength(14);
    // Whose turn it is does not matter.
    expect(freeDests('8/8/8/8/3R4/8/8/8 b - - 0 1', 'd4')).toHaveLength(14);
  });

  test('gives no squares for an empty square, a name that is no square or a board it cannot read', () => {
    expect(freeDests('8/8/8/8/3R4/8/8/8', 'e4')).toEqual([]);
    expect(freeDests('8/8/8/8/3R4/8/8/8', 'd9')).toEqual([]);
    expect(freeDests('8/8/8/8/3R4/8/8/8', '')).toEqual([]);
    expect(freeDests('not a board', 'd4')).toEqual([]);
    expect(freeDests('8/8/8/8/3R4/8/8', 'd4')).toEqual([]);
  });
});

describe('movePiece', () => {
  test('moves a piece to an empty square', () => {
    expect(movePiece('8/8/8/8/3R4/8/8/8', 'd4', 'h4')).toBe('8/8/8/8/7R/8/8/8');
    expect(movePiece('8/8/8/8/3R4/8/8/8', 'd4', 'd8')).toBe('3R4/8/8/8/8/8/8/8');
  });

  test('a captured piece disappears', () => {
    expect(movePiece('8/8/8/3p4/3R4/8/8/8', 'd4', 'd5')).toBe('8/8/8/3R4/8/8/8/8');
  });

  test('leaves the other pieces where they are', () => {
    expect(movePiece('r3k3/8/8/8/3R4/8/8/4K3', 'd4', 'd8')).toBe('r2Rk3/8/8/8/8/8/8/4K3');
    expect(movePiece('8/pp4pp/8/8/8/8/1n6/N7', 'a1', 'c2')).toBe('8/pp4pp/8/8/8/8/1nN5/8');
  });

  test('gives back only the first field of a whole FEN', () => {
    expect(movePiece('8/8/8/8/3R4/8/8/8 w - - 0 1', 'd4', 'a4')).toBe('8/8/8/8/R7/8/8/8');
  });

  test('a pawn that reaches the last rank stays a pawn', () => {
    expect(movePiece('8/4P3/8/8/8/8/8/8', 'e7', 'e8')).toBe('4P3/8/8/8/8/8/8/8');
  });

  test('changes nothing when there is no piece to move or a square is not on the board', () => {
    expect(movePiece('8/8/8/8/3R4/8/8/8', 'e4', 'e5')).toBe('8/8/8/8/3R4/8/8/8');
    expect(movePiece('8/8/8/8/3R4/8/8/8', 'd4', 'd9')).toBe('8/8/8/8/3R4/8/8/8');
    expect(movePiece('8/8/8/8/3R4/8/8/8', 'x1', 'd5')).toBe('8/8/8/8/3R4/8/8/8');
    expect(movePiece('8/8/8/8/3R4/8/8/8', 'd4', 'd4')).toBe('8/8/8/8/3R4/8/8/8');
    expect(movePiece('8/8/8/8/3R4/8/8/8 w - - 0 1', 'e4', 'e5')).toBe('8/8/8/8/3R4/8/8/8');
  });

  test('gives back the first field of a board it cannot read', () => {
    expect(movePiece('not a board', 'd4', 'd5')).toBe('not');
    expect(movePiece('', 'd4', 'd5')).toBe('');
  });

  test('together with freeDests it plays a drill', () => {
    // A rook takes a pawn and then goes on along the rank that the pawn had closed.
    let board = '8/8/8/8/8/8/8/R2p3n';
    expect(freeDests(board, 'a1')).toContain('d1');
    expect(freeDests(board, 'a1')).not.toContain('e1');
    board = movePiece(board, 'a1', 'd1');
    expect(board).toBe('8/8/8/8/8/8/8/3R3n');
    expect(freeDests(board, 'd1')).toContain('h1');
  });
});
