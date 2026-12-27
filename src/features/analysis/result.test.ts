import { describe, expect, test } from 'vitest';
import { GameTree } from '@/chess';
import { keepResultTrue } from './result';

const MATE = '[White "Anna"]\n[Result "0-1"]\n\n1. f3 e5 2. g4 Qh4# 0-1';
const LOST = '[Result "0-1"]\n\n1. e4 e5 2. Nf3 0-1';

/** The game with the ids of its main line. */
function game(pgn: string) {
  const tree = GameTree.fromPgn(pgn);
  return { tree, ids: tree.mainline().map((node) => node.id) };
}

describe('keepResultTrue', () => {
  test('a game whose end was replaced has no result', () => {
    const { tree, ids } = game(MATE);
    keepResultTrue(tree, () => tree.remove(ids[1]));
    expect(tree.headers).toEqual({ White: 'Anna', Result: '*' });
    keepResultTrue(tree, () => tree.addMove(ids[0], 'd5'));
    expect(tree.toPgn()).toBe('[White "Anna"]\n[Result "*"]\n\n1. f3 d5 *');
  });

  test('a game that was played on has the result of the board, or none', () => {
    const { tree, ids } = game(LOST);
    keepResultTrue(tree, () => tree.addMove(ids[2], 'Nc6'));
    expect(tree.headers.Result).toBe('*');

    const cut = game(MATE);
    keepResultTrue(cut.tree, () => cut.tree.remove(cut.ids[3]));
    expect(cut.tree.headers.Result).toBe('*');
    keepResultTrue(cut.tree, () => cut.tree.addMove(cut.ids[2], 'Qh4#'));
    expect(cut.tree.headers.Result).toBe('0-1');
  });

  test('the reason of the old result goes with it', () => {
    const { tree, ids } = game('[Result "0-1"]\n[Termination "Time forfeit"]\n\n1. e4 e5 0-1');
    keepResultTrue(tree, () => tree.addMove(ids[1], 'Nf3'));
    expect(tree.headers).toEqual({ Result: '*' });
  });

  test('a stalemate is a draw', () => {
    const tree = GameTree.fromFen('7k/5K2/8/8/8/8/8/6Q1 w - - 0 1');
    tree.headers = { Result: '1-0' };
    keepResultTrue(tree, () => tree.addMove(tree.rootId, 'Qg6'));
    expect(tree.headers.Result).toBe('1/2-1/2');
  });

  test('a variation, or a move that was there, leaves the result alone', () => {
    const { tree, ids } = game(LOST);
    const node = keepResultTrue(tree, () => tree.addMove(ids[0], 'c5'));
    expect(node?.move?.san).toBe('c5');
    keepResultTrue(tree, () => tree.addMove(ids[0], 'e5'));
    keepResultTrue(tree, () => tree.remove(node!.id));
    expect(tree.headers.Result).toBe('0-1');
  });

  test('a game without the tag gets none, and the tags kept elsewhere are not touched', () => {
    const tree = GameTree.fromFen();
    keepResultTrue(tree, () => tree.addMove(tree.rootId, 'e4'));
    expect(tree.headers).toEqual({});

    const other = game(LOST);
    const kept = other.tree.headers;
    keepResultTrue(other.tree, () => other.tree.remove(other.ids[2]));
    expect(kept).toEqual({ Result: '0-1' });
  });
});
