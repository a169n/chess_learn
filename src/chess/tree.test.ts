import { describe, expect, test } from 'vitest';
import { START_FEN } from './rules';
import { GameTree } from './tree';

const AFTER_E4 = 'rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR b KQkq - 0 1';
const AFTER_E4_E5 = 'rnbqkbnr/pppp1ppp/8/4p3/4P3/8/PPPP1PPP/RNBQKBNR w KQkq - 0 2';
const PROMOTION = '8/P7/8/8/8/8/8/k6K w - - 0 1';
const DRILL = '8/8/8/8/3R4/8/8/8 w - - 0 1';

/** 1. e4 e5 with the variation 1... c5. */
function smallTree() {
  const tree = GameTree.fromFen();
  const e4 = tree.addMove(tree.rootId, 'e4')!;
  const e5 = tree.addMove(e4.id, 'e5')!;
  const c5 = tree.addMove(e4.id, 'c5')!;
  return { tree, e4, e5, c5 };
}

/** Plays the moves one after another from the root and returns the last node. */
function play(tree: GameTree, moves: string[], from = tree.rootId) {
  let node = tree.get(from);
  for (const move of moves) {
    const next = tree.addMove(node.id, move);
    if (!next) throw new Error(`${move} is not legal here`);
    node = next;
  }
  return node;
}

const sans = (tree: GameTree) => tree.mainline().map((node) => node.move!.san);

describe('GameTree.fromFen', () => {
  test('starts from the usual position with only a root', () => {
    const tree = GameTree.fromFen();
    expect(tree.get(tree.rootId)).toEqual({
      id: tree.rootId,
      parentId: null,
      children: [],
      ply: 0,
      fen: START_FEN,
      move: null,
    });
    expect(tree.mainline()).toEqual([]);
    expect(tree.headers).toEqual({});
  });

  test('starts from a given position', () => {
    const tree = GameTree.fromFen(PROMOTION);
    expect(tree.get(tree.rootId).fen).toBe(PROMOTION);
    expect(tree.addMove(tree.rootId, 'a8=Q+')?.fen).toBe('Q7/8/8/8/8/8/8/k6K b - - 0 1');
  });

  test('writes the position of the root with all six fields, as chess.js does', () => {
    const short = GameTree.fromFen('  4k3/8/8/8/8/8/8/4K3  b ');
    expect(short.get(short.rootId).fen).toBe('4k3/8/8/8/8/8/8/4K3 b - - 0 1');
    const tree = GameTree.fromFen('rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR b KQkq e3 0 1');
    expect(tree.get(tree.rootId).fen).toBe(AFTER_E4);
    // Castling rights and an en passant square that the pieces do not allow are left out.
    const sloppy = GameTree.fromFen('4k3/8/8/8/8/8/8/4K3 w KQkq e6 0 1');
    expect(sloppy.get(sloppy.rootId).fen).toBe('4k3/8/8/8/8/8/8/4K3 w - - 0 1');
  });

  test('counts plies from the start of the game, so that move numbers come out right', () => {
    const blackToMove = GameTree.fromFen(AFTER_E4);
    expect(blackToMove.get(blackToMove.rootId).ply).toBe(1);
    expect(blackToMove.addMove(blackToMove.rootId, 'e5')?.ply).toBe(2);

    const move40 = GameTree.fromFen('4k3/8/8/8/8/8/8/4K2R w K - 0 40');
    expect(move40.get(move40.rootId).ply).toBe(78);
    expect(move40.addMove(move40.rootId, 'Rh2')?.ply).toBe(79);
  });

  test('keeps a position that is not legal as it is given, and plays no move there', () => {
    const tree = GameTree.fromFen(DRILL);
    expect(tree.get(tree.rootId)).toMatchObject({ fen: DRILL, ply: 0, children: [] });
    expect(tree.addMove(tree.rootId, 'Rd5')).toBeNull();
    const placementOnly = GameTree.fromFen(' 4k3/8/8/8/8/8/4P3/4K3 ');
    expect(placementOnly.get(placementOnly.rootId).fen).toBe('4k3/8/8/8/8/8/4P3/4K3');
    expect(placementOnly.addMove(placementOnly.rootId, 'e4')).toBeNull();
    expect(() => GameTree.fromFen('not a fen')).not.toThrow();
  });
});

describe('GameTree.addMove', () => {
  test('adds a node with the move and the new position', () => {
    const { tree, e4, e5, c5 } = smallTree();
    expect(e4).toMatchObject({ parentId: tree.rootId, ply: 1, fen: AFTER_E4 });
    expect(e4.move).toMatchObject({ san: 'e4', uci: 'e2e4', color: 'w' });
    expect(e5).toMatchObject({ parentId: e4.id, ply: 2, fen: AFTER_E4_E5, children: [] });
    expect(tree.get(tree.rootId).children).toEqual([e4.id]);
    expect(tree.get(e4.id).children).toEqual([e5.id, c5.id]);
    expect(new Set([tree.rootId, e4.id, e5.id, c5.id]).size).toBe(4);
  });

  test('takes the move as SAN, UCI or squares', () => {
    const tree = GameTree.fromFen();
    expect(tree.addMove(tree.rootId, 'g1f3')?.move?.san).toBe('Nf3');
    expect(tree.addMove(tree.rootId, { from: 'd2', to: 'd4' })?.move?.san).toBe('d4');
  });

  test('returns the node that is already there for the same move', () => {
    const { tree, e4, e5 } = smallTree();
    expect(tree.addMove(e4.id, 'e5')!.id).toBe(e5.id);
    expect(tree.addMove(e4.id, 'e7e5')!.id).toBe(e5.id);
    expect(tree.addMove(e4.id, { from: 'e7', to: 'e5' })!.id).toBe(e5.id);
    expect(tree.get(e4.id).children).toHaveLength(2);
  });

  test('returns null for an illegal move and adds nothing', () => {
    const { tree, e4 } = smallTree();
    expect(tree.addMove(e4.id, 'e4')).toBeNull();
    expect(tree.addMove(e4.id, 'nonsense')).toBeNull();
    expect(tree.get(e4.id).children).toHaveLength(2);
  });

  test('returns null for a parent that is not in the tree', () => {
    const { tree } = smallTree();
    expect(tree.addMove('nowhere', 'e4')).toBeNull();
  });
});

describe('GameTree.get', () => {
  test('throws for a node that is not in the tree', () => {
    const { tree } = smallTree();
    expect(() => tree.get('nowhere')).toThrow('unknown-node');
  });
});

describe('the main line', () => {
  test('follows the first move at every step', () => {
    const { tree, e4, e5 } = smallTree();
    expect(sans(tree)).toEqual(['e4', 'e5']);
    expect(tree.mainline().map((node) => node.id)).toEqual([e4.id, e5.id]);
  });

  test('isOnMainline tells the main line from a variation', () => {
    const { tree, e4, e5, c5 } = smallTree();
    const afterC5 = tree.addMove(c5.id, 'Nf3')!;
    expect(tree.isOnMainline(tree.rootId)).toBe(true);
    expect(tree.isOnMainline(e4.id)).toBe(true);
    expect(tree.isOnMainline(e5.id)).toBe(true);
    expect(tree.isOnMainline(c5.id)).toBe(false);
    expect(tree.isOnMainline(afterC5.id)).toBe(false);
    expect(tree.isOnMainline('nowhere')).toBe(false);
  });
});

describe('GameTree.pathTo', () => {
  test('gives the nodes from the first move to the node itself', () => {
    const { tree, e4, e5, c5 } = smallTree();
    expect(tree.pathTo(c5.id).map((node) => node.id)).toEqual([e4.id, c5.id]);
    expect(tree.pathTo(e5.id).map((node) => node.move!.san)).toEqual(['e4', 'e5']);
    expect(tree.pathTo(e4.id)).toEqual([tree.get(e4.id)]);
  });

  test('is empty for the root and for a node that is not in the tree', () => {
    const { tree } = smallTree();
    expect(tree.pathTo(tree.rootId)).toEqual([]);
    expect(tree.pathTo('nowhere')).toEqual([]);
  });
});

describe('GameTree.remove', () => {
  test('removes a node and everything after it', () => {
    const { tree, e4, e5, c5 } = smallTree();
    const nf3 = tree.addMove(c5.id, 'Nf3')!;
    const d6 = tree.addMove(nf3.id, 'd6')!;
    tree.remove(c5.id);
    expect(tree.get(e4.id).children).toEqual([e5.id]);
    for (const id of [c5.id, nf3.id, d6.id]) {
      expect(() => tree.get(id)).toThrow('unknown-node');
    }
    expect(sans(tree)).toEqual(['e4', 'e5']);
  });

  test('makes the next variation the main line when the main move goes', () => {
    const { tree, e4, e5, c5 } = smallTree();
    tree.remove(e5.id);
    expect(sans(tree)).toEqual(['e4', 'c5']);
    expect(tree.isOnMainline(c5.id)).toBe(true);
    expect(tree.get(e4.id).children).toEqual([c5.id]);
  });

  test('lets the same move be played again afterwards, as a new node', () => {
    const { tree, e4, e5 } = smallTree();
    tree.remove(e5.id);
    const again = tree.addMove(e4.id, 'e5')!;
    expect(again.id).not.toBe(e5.id);
    expect(tree.get(e4.id).children).toHaveLength(2);
  });

  test('leaves the root, and a tree that does not hold the node, alone', () => {
    const { tree, e4 } = smallTree();
    tree.remove(tree.rootId);
    tree.remove('nowhere');
    expect(tree.get(tree.rootId).children).toEqual([e4.id]);
    expect(sans(tree)).toEqual(['e4', 'e5']);
  });
});

describe('GameTree.drawByRule', () => {
  const shuffle = ['Nf3', 'Nf6', 'Ng1', 'Ng8'];

  test('reports the third time a position comes up', () => {
    const tree = GameTree.fromFen();
    const second = play(tree, shuffle);
    expect(tree.drawByRule(second.id)).toBeNull();
    const third = play(tree, shuffle, second.id);
    expect(tree.drawByRule(third.id)).toBe('threefold');
    // One move earlier the position had come up only twice.
    expect(tree.drawByRule(third.parentId!)).toBeNull();
    expect(tree.drawByRule(tree.rootId)).toBeNull();
  });

  test('counts only the positions on the way to the node, not in other variations', () => {
    const tree = GameTree.fromFen();
    const second = play(tree, shuffle);
    play(tree, shuffle, second.id);
    // Another way back to the starting position: there it has come up twice.
    const variation = play(tree, ['Nc3', 'Nc6', 'Nb1', 'Nb8']);
    expect(tree.drawByRule(variation.id)).toBeNull();
  });

  test('does not count the same pieces with the other side to move', () => {
    // The white king walks a triangle: the pieces come back, but with Black to move.
    const tree = GameTree.fromFen('4k3/8/8/8/8/8/8/4K3 w - - 0 1');
    const node = play(tree, ['Kd1', 'Kd8', 'Ke2', 'Ke8', 'Ke1', 'Kd8', 'Kd1', 'Ke8', 'Ke2', 'Kd8']);
    expect(tree.drawByRule(node.id)).toBeNull();
    const back = play(tree, ['Ke1', 'Ke8'], node.id);
    expect(tree.drawByRule(back.id)).toBeNull();
  });

  test('reports fifty moves by each side without a capture or a pawn move', () => {
    const tree = GameTree.fromFen('6k1/8/6K1/8/8/8/P7/R7 w - - 99 80');
    expect(tree.drawByRule(tree.rootId)).toBeNull();
    expect(tree.drawByRule(tree.addMove(tree.rootId, 'Rb1')!.id)).toBe('fifty-move');
    // A pawn move starts the count again.
    expect(tree.drawByRule(tree.addMove(tree.rootId, 'a3')!.id)).toBeNull();
  });

  test('reports the fifty-move rule for a starting position that is already there', () => {
    const tree = GameTree.fromFen('6k1/8/6K1/8/8/8/8/R7 w - - 100 80');
    expect(tree.drawByRule(tree.rootId)).toBe('fifty-move');
  });

  test('lets checkmate on the last of the fifty moves stand', () => {
    const tree = GameTree.fromFen('6k1/8/6K1/8/8/8/8/R7 w - - 99 80');
    const mate = tree.addMove(tree.rootId, 'Ra8#')!;
    expect(mate.move?.isCheckmate).toBe(true);
    expect(mate.fen).toBe('R5k1/8/6K1/8/8/8/8/8 b - - 100 80');
    expect(tree.drawByRule(mate.id)).toBeNull();
  });

  test('is null for a node that is not in the tree', () => {
    expect(GameTree.fromFen().drawByRule('nowhere')).toBeNull();
  });
});

describe('GameTree.toPgn', () => {
  test('writes the main line and the result', () => {
    const { tree } = smallTree();
    expect(tree.toPgn()).toBe('1. e4 e5 *');
    expect(GameTree.fromFen().toPgn()).toBe('*');
  });

  test('writes the tags first, the seven usual ones in their usual order', () => {
    const { tree } = smallTree();
    tree.headers = { Black: 'B', Annotator: 'me', White: 'A', Result: '1-0', Event: 'Test' };
    expect(tree.toPgn()).toBe(
      [
        '[Event "Test"]',
        '[White "A"]',
        '[Black "B"]',
        '[Result "1-0"]',
        '[Annotator "me"]',
        '',
        '1. e4 e5 1-0',
      ].join('\n'),
    );
  });

  test('ends with "*" when the Result tag is not a result', () => {
    const { tree } = smallTree();
    tree.headers = { Result: 'White won' };
    expect(tree.toPgn()).toBe('[Result "White won"]\n\n1. e4 e5 *');
  });

  test('escapes quotes and backslashes in a tag', () => {
    const { tree } = smallTree();
    tree.headers = { Event: 'The "Big" Open \\ 2026' };
    expect(tree.toPgn()).toBe('[Event "The \\"Big\\" Open \\\\ 2026"]\n\n1. e4 e5 *');
    expect(GameTree.fromPgn(tree.toPgn()).headers.Event).toBe('The "Big" Open \\ 2026');
  });

  test('writes the starting position when it is not the usual one', () => {
    const tree = GameTree.fromFen(PROMOTION);
    play(tree, ['a8=Q+', 'Kb2']);
    expect(tree.toPgn()).toBe(
      ['[SetUp "1"]', `[FEN "${PROMOTION}"]`, '', '1. a8=Q+ Kb2 *'].join('\n'),
    );
  });

  test('numbers the moves from the starting position, also when Black moves first', () => {
    const blackFirst = GameTree.fromFen(AFTER_E4);
    play(blackFirst, ['e5', 'Nf3']);
    expect(blackFirst.toPgn().split('\n').at(-1)).toBe('1... e5 2. Nf3 *');

    const move40 = GameTree.fromFen('4k3/8/8/8/8/8/8/4K2R b K - 0 40');
    play(move40, ['Kd7', 'Rh2', 'Kd6']);
    expect(move40.toPgn().split('\n').at(-1)).toBe('40... Kd7 41. Rh2 Kd6 *');
  });

  test('takes the starting position from the tree, not from tags left in the headers', () => {
    const tree = GameTree.fromFen(PROMOTION);
    tree.headers = { FEN: 'something else', SetUp: '0', White: 'A' };
    expect(tree.toPgn()).toBe(
      ['[White "A"]', '[SetUp "1"]', `[FEN "${PROMOTION}"]`, '', '*'].join('\n'),
    );
    const usual = GameTree.fromFen();
    usual.headers = { FEN: PROMOTION, SetUp: '1' };
    expect(usual.toPgn()).toBe('*');
  });

  test('writes comments, and the move number again after one', () => {
    const { tree, e4, e5 } = smallTree();
    tree.get(tree.rootId).comment = 'A short game.';
    e4.comment = 'Best by test.';
    e5.comment = 'Symmetry {so far}';
    expect(tree.toPgn()).toBe(
      '{A short game.} 1. e4 {Best by test.} 1... e5 {Symmetry (so far)} *',
    );
  });

  test('leaves out a comment that is empty', () => {
    const { tree, e4 } = smallTree();
    e4.comment = '  ';
    expect(tree.toPgn()).toBe('1. e4 e5 *');
  });

  test('breaks the moves into lines of at most 80 characters', () => {
    const tree = GameTree.fromFen();
    const moves = Array.from({ length: 15 }, () => ['Nf3', 'Nf6', 'Ng1', 'Ng8']).flat();
    play(tree, moves);
    const lines = tree.toPgn().split('\n');
    expect(lines[0]).toBe(
      '1. Nf3 Nf6 2. Ng1 Ng8 3. Nf3 Nf6 4. Ng1 Ng8 5. Nf3 Nf6 6. Ng1 Ng8 7. Nf3 Nf6 8.',
    );
    expect(lines[1].startsWith('Ng1 Ng8 9. Nf3 Nf6 10. Ng1')).toBe(true);
    expect(lines.length).toBeGreaterThan(3);
    expect(Math.max(...lines.map((line) => line.length))).toBeLessThanOrEqual(80);
    expect(sans(GameTree.fromPgn(tree.toPgn()))).toEqual(moves);
  });
});

describe('GameTree.fromPgn', () => {
  test('reads back what toPgn writes', () => {
    const { tree } = smallTree();
    expect(sans(GameTree.fromPgn(tree.toPgn()))).toEqual(['e4', 'e5']);
  });

  test('reads the tags and the main line, without the variations', () => {
    const tree = GameTree.fromPgn(
      '[White "A"]\n[Black "B"]\n[Result "0-1"]\n\n1. f3 (1. e4 e5) e5 2. g4 Qh4# 0-1',
    );
    expect(tree.headers).toEqual({ White: 'A', Black: 'B', Result: '0-1' });
    expect(sans(tree)).toEqual(['f3', 'e5', 'g4', 'Qh4#']);
    expect(tree.get(tree.rootId).children).toHaveLength(1);
    expect(tree.mainline().map((node) => node.ply)).toEqual([1, 2, 3, 4]);
  });

  test('keeps a result that is written only after the moves', () => {
    expect(GameTree.fromPgn('1. e4 e5 1/2-1/2').headers).toEqual({ Result: '1/2-1/2' });
    expect(GameTree.fromPgn('1. e4 e5 1/2-1/2').toPgn()).toBe(
      '[Result "1/2-1/2"]\n\n1. e4 e5 1/2-1/2',
    );
    expect(GameTree.fromPgn('1. e4 e5').headers).toEqual({});
    expect(GameTree.fromPgn('[Result "*"]\n\n1. e4 e5 1-0').headers).toEqual({ Result: '1-0' });
  });

  test('starts from the FEN tag', () => {
    const tree = GameTree.fromPgn(`[FEN "${AFTER_E4}"]\n\n1... e5 2. Nf3 *`);
    expect(tree.get(tree.rootId)).toMatchObject({ fen: AFTER_E4, ply: 1 });
    expect(sans(tree)).toEqual(['e5', 'Nf3']);
    expect(tree.toPgn()).toBe(`[SetUp "1"]\n[FEN "${AFTER_E4}"]\n\n1... e5 2. Nf3 *`);
  });

  test('keeps the comments of the main line', () => {
    const tree = GameTree.fromPgn('{A short game.} 1. e4 {Best} {by test.} e5 (1... c5 {no}) *');
    const [e4, e5] = tree.mainline();
    expect(tree.get(tree.rootId).comment).toBe('A short game.');
    expect(e4.comment).toBe('Best by test.');
    expect(e5).not.toHaveProperty('comment');
    expect(tree.toPgn()).toBe('{A short game.} 1. e4 {Best by test.} 1... e5 *');
  });

  test('throws for text that is not a game', () => {
    expect(() => GameTree.fromPgn('1. e4 e9')).toThrow('invalid-pgn');
    expect(() => GameTree.fromPgn('')).toThrow('invalid-pgn');
    expect(() => GameTree.fromPgn('hello world')).toThrow('invalid-pgn');
    expect(() => GameTree.fromPgn(START_FEN)).toThrow('invalid-pgn');
  });
});
