// @vitest-environment node
import { describe, expect, test } from 'vitest';
import type { Label } from '@/chess';
import { labelOf, type MoveFigures } from './label';

/** An ordinary move, not the engine's choice, from 55 to `55 - loss`. */
function figures(changes: Partial<MoveFigures> & { loss?: number }): MoveFigures {
  const { loss = 0, ...rest } = changes;
  const winBefore = rest.winBefore ?? 55;
  return {
    inTheory: false,
    legalMoves: 30,
    isFirstChoice: false,
    winBefore,
    winAfter: winBefore - loss,
    leadOverSecond: 3,
    isRecapture: false,
    givesUpMaterial: () => false,
    ...rest,
  };
}

const cases: [name: string, changes: Parameters<typeof figures>[0], label: Label][] = [
  // By what the move loses.
  ['the first choice', { isFirstChoice: true, loss: 0 }, 'best'],
  ['the first choice, though it seems to lose something', { isFirstChoice: true, loss: 7 }, 'best'],
  ['a loss below 0', { loss: -3 }, 'best'],
  ['a loss of 0.5', { loss: 0.5 }, 'best'],
  ['a loss of 0.6', { loss: 0.6 }, 'excellent'],
  ['a loss of 2', { loss: 2 }, 'excellent'],
  ['a loss of 2.1', { loss: 2.1 }, 'good'],
  ['a loss of 5', { loss: 5 }, 'good'],
  ['a loss of 5.1', { loss: 5.1 }, 'inaccuracy'],
  ['a loss of 10', { loss: 10 }, 'inaccuracy'],
  ['a loss of 10.1', { loss: 10.1 }, 'mistake'],
  ['a loss of 20', { loss: 20 }, 'mistake'],
  ['a loss of 20.1', { loss: 20.1 }, 'blunder'],

  // Theory and forced moves come before everything else.
  ['a book move that loses a lot', { inTheory: true, loss: 30 }, 'theory'],
  ['a book move that is the only legal one', { inTheory: true, legalMoves: 1 }, 'theory'],
  [
    'a book move that is a sacrifice',
    { inTheory: true, isFirstChoice: true, givesUpMaterial: () => true },
    'theory',
  ],
  ['the only legal move', { legalMoves: 1, isFirstChoice: true, leadOverSecond: null }, 'forced'],
  ['the only legal move, which loses a lot', { legalMoves: 1, loss: 40 }, 'forced'],
  ['the only legal move, a sacrifice', { legalMoves: 1, givesUpMaterial: () => true }, 'forced'],

  // A chance let slip: more than 10 lost, from 60 or more, to 40 or more.
  ['from 60 to 49', { winBefore: 60, loss: 11 }, 'missed'],
  ['from 95 to 50', { winBefore: 95, loss: 45 }, 'missed'],
  ['from 80 to 40', { winBefore: 80, loss: 40 }, 'missed'],
  ['from 80 to 39', { winBefore: 80, loss: 41 }, 'blunder'],
  ['from 59 to 47', { winBefore: 59, loss: 12 }, 'mistake'],
  ['from 60 to 50: exactly 10 lost', { winBefore: 60, loss: 10 }, 'inaccuracy'],

  // Strong: the first choice, and the second is at least 10 worse.
  ['far ahead of the second line', { isFirstChoice: true, leadOverSecond: 10 }, 'strong'],
  ['not far enough ahead', { isFirstChoice: true, leadOverSecond: 9.9 }, 'best'],
  ['without a second line', { isFirstChoice: true, leadOverSecond: null }, 'best'],
  ['not the first choice', { leadOverSecond: 30 }, 'best'],
  ['a recapture', { isFirstChoice: true, leadOverSecond: 30, isRecapture: true }, 'best'],
  ['at 97', { isFirstChoice: true, leadOverSecond: 30, winBefore: 97 }, 'strong'],
  ['won anyway', { isFirstChoice: true, leadOverSecond: 30, winBefore: 97.1 }, 'best'],

  // Superb: a sacrifice that costs nothing, in a game that is still to be won.
  ['a sacrifice', { givesUpMaterial: () => true, loss: 0.5 }, 'superb'],
  [
    'a sacrifice, the first choice, that seems to cost 2',
    { givesUpMaterial: () => true, isFirstChoice: true, loss: 2 },
    'superb',
  ],
  [
    'a sacrifice where a better move was there',
    { givesUpMaterial: () => true, loss: 0.6 },
    'excellent',
  ],
  [
    'a sacrifice that is also the only strong move',
    { givesUpMaterial: () => true, isFirstChoice: true, leadOverSecond: 30 },
    'superb',
  ],
  ['a sacrifice that costs 2.1', { givesUpMaterial: () => true, loss: 2.1 }, 'good'],
  [
    'the first choice, but it costs 2.1',
    { givesUpMaterial: () => true, isFirstChoice: true, loss: 2.1 },
    'best',
  ],
  ['a sacrifice that leaves 50', { givesUpMaterial: () => true, winBefore: 50 }, 'superb'],
  ['a sacrifice in a worse position', { givesUpMaterial: () => true, winBefore: 49.9 }, 'best'],
  ['a sacrifice at 95', { givesUpMaterial: () => true, winBefore: 95 }, 'superb'],
  ['a sacrifice when all is won', { givesUpMaterial: () => true, winBefore: 95.1 }, 'best'],
  // 16…Qxg1+ with nine pawns more: the queen for a rook, and Qd8 was better.
  [
    'material thrown away',
    { givesUpMaterial: () => true, winBefore: 96.2, loss: 1.5 },
    'excellent',
  ],
];

describe('labelOf', () => {
  test.each(cases)('%s', (_name, changes, label) => {
    expect(labelOf(figures(changes))).toBe(label);
  });
});
