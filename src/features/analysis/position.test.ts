import { describe, expect, test } from 'vitest';
import { GameTree } from '@/chess';
import { describePosition, resultAt } from './position';

function after(moves: string[], fen?: string) {
  const tree = GameTree.fromFen(fen);
  let id = tree.rootId;
  for (const move of moves) id = tree.addMove(id, move)!.id;
  return describePosition(tree, id);
}

describe('describePosition', () => {
  test.each([
    ['white', []],
    ['black', ['e4']],
    ['blackInCheck', ['e4', 'd5', 'Bb5+']],
    ['whiteInCheck', ['d4', 'e6', 'c4', 'Bb4+']],
    ['blackWins', ['f3', 'e5', 'g4', 'Qh4#']],
    ['whiteWins', ['e4', 'e5', 'Bc4', 'Nc6', 'Qh5', 'Nf6', 'Qxf7#']],
    ['threefold', ['Nf3', 'Nf6', 'Ng1', 'Ng8', 'Nf3', 'Nf6', 'Ng1', 'Ng8']],
  ] as const)('%s', (expected, moves) => {
    expect(after([...moves])).toBe(expected);
  });

  test.each([
    ['stalemate', '7k/5Q2/6K1/8/8/8/8/8 b - - 0 1'],
    ['material', '7k/8/6K1/8/8/8/8/8 b - - 0 1'],
    ['fiftyMoves', '7k/8/6K1/8/8/8/8/R7 b - - 100 90'],
  ])('%s', (expected, fen) => {
    expect(after([], fen)).toBe(expected);
  });
});

describe('resultAt', () => {
  test.each([
    ['black', 'rnb1kbnr/pppp1ppp/8/4p3/6Pq/5P2/PPPPP2P/RNBQKBNR w KQkq - 1 3'],
    ['white', 'r1bqkb1r/pppp1Qpp/2n2n2/4p3/2B1P3/8/PPPP1PPP/RNB1K1NR b KQkq - 0 4'],
    ['draw', '7k/5Q2/6K1/8/8/8/8/8 b - - 0 1'],
    ['draw', '7k/8/6K1/8/8/8/8/8 b - - 0 1'],
    [undefined, 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1'],
  ])('%s: %s', (expected, fen) => {
    expect(resultAt(fen)).toBe(expected);
  });
});
