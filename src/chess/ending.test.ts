import { describe, expect, test } from 'vitest';
import { endingAt, endingInTags, endingOnBoard } from './ending';
import { GameTree } from './tree';

describe('endingOnBoard', () => {
  test.each([
    [
      'a mate',
      'rnb1kbnr/pppp1ppp/8/4p3/6Pq/5P2/PPPPP2P/RNBQKBNR w KQkq - 1 3',
      { winner: 'b', reason: 'checkmate' },
    ],
    ['a stalemate', '7k/5K2/6Q1/8/8/8/8/8 b - - 0 1', { winner: null, reason: 'stalemate' }],
    ['two kings', '7k/5K2/8/8/8/8/8/8 b - - 0 1', { winner: null, reason: 'draw' }],
    ['a game in play', '7k/5K2/8/8/8/8/8/6Q1 w - - 0 1', null],
    ['a drill without kings', '8/8/8/8/8/8/8/R7', null],
  ])('%s', (_, fen, ending) => {
    expect(endingOnBoard(fen)).toEqual(ending);
  });
});

describe('endingInTags', () => {
  const PLAYERS = { White: 'anna', Black: 'boris' };

  test.each([
    ['Time forfeit', 'time'],
    ['anna won on time', 'time'],
    ['anna won by resignation', 'resigned'],
    ['Normal', 'resigned'],
    ['anna won - game abandoned', 'other'],
    ['Rules infraction', 'other'],
    ['', 'other'],
  ])('White wins, "%s": %s', (Termination, reason) => {
    expect(endingInTags({ ...PLAYERS, Result: '1-0', Termination })).toEqual({
      winner: 'w',
      reason,
    });
  });

  test('the name of a player is no reason', () => {
    const headers = { White: 'in time', Black: 'Resigned', Result: '0-1' };
    expect(
      endingInTags({ ...headers, Termination: 'Resigned won - game abandoned' }),
    ).toMatchObject({ winner: 'b', reason: 'other' });
    expect(endingInTags({ ...headers, Termination: 'Resigned won on time' })).toMatchObject({
      reason: 'time',
    });
  });

  test('a draw is a draw, also when a flag fell', () => {
    expect(endingInTags({ Result: '1/2-1/2', Termination: 'Time forfeit' })).toEqual({
      winner: null,
      reason: 'draw',
    });
  });

  test('no result, no ending', () => {
    expect(endingInTags({ Result: '*', Termination: 'Unterminated' })).toBeNull();
    expect(endingInTags({})).toBeNull();
  });
});

describe('endingAt', () => {
  test('the tags speak of the last position of the main line only', () => {
    const tree = GameTree.fromPgn(
      '[Result "1-0"]\n[Termination "Time forfeit"]\n\n1. e4 e5 2. Nf3 1-0',
    );
    const [first, second, third] = tree.mainline().map((node) => node.id);
    expect(endingAt(tree, tree.rootId)).toBeNull();
    expect(endingAt(tree, second)).toBeNull();
    expect(endingAt(tree, third)).toEqual({ winner: 'w', reason: 'time' });
    const aside = tree.addMove(first, 'c5')!;
    expect(endingAt(tree, aside.id)).toBeNull();
  });

  test('a mate stands above the tags, and is one in a variation as well', () => {
    const tree = GameTree.fromPgn('[Result "1-0"]\n\n1. f3 e5 2. g4 d6 1-0');
    const mate = tree.addMove(tree.mainline()[2].id, 'Qh4#')!;
    expect(endingAt(tree, mate.id)).toEqual({ winner: 'b', reason: 'checkmate' });
  });
});
