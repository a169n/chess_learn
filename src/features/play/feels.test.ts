import { describe, expect, test } from 'vitest';
import type { Danger } from '@/review/dangers';
import { feltAsking, feltAtResult } from './feels';

type Reason = 'checkmate' | 'stalemate' | 'resignation';
const felt = (reason: Reason, winner: 'white' | null, more = 0) => [
  feltAtResult({ reason, winner }, 'white', more),
  feltAtResult({ reason, winner }, 'black', -more),
];

test('Tai is with the learner at every end of a game', () => {
  const feelings = (...end: Parameters<typeof felt>) => felt(...end).map((each) => each.feeling);
  expect(feelings('checkmate', 'white')).toEqual(['joy', 'comfort']);
  expect(feelings('stalemate', null)).toEqual(['shrug', 'shrug']);
  expect(feelings('resignation', 'white')[1]).toBe('ponder');
  // A won game that ends in stalemate is a pity for the one who had won it.
  expect(feelings('stalemate', null, 9)).toEqual(['regret', 'shrug']);
});

test('Tai only smiles at a win', () => {
  const smiles = ['thinking', 'pleased', 'proud', 'eager', 'sly', 'amazed', 'watching'];
  for (const { mood } of [
    felt('checkmate', 'white')[1],
    felt('resignation', 'white')[1],
    ...felt('stalemate', null),
    ...felt('stalemate', null, 9),
  ]) {
    expect(smiles).not.toContain(mood);
  }
});

describe('at the question "Are you sure?"', () => {
  const danger = { kind: 'piece', moves: ['d6e5'] } as Danger;
  const move = { from: 'f3', to: 'd4' };
  const looksAt = (isWhy: boolean) =>
    feltAsking({ danger, isWhy }, move, 0)
      .glances(700)
      .map(({ at }) => (typeof at === 'string' ? at : at.square));

  test('the eyes give nothing away before the reason is asked for', () => {
    expect(looksAt(false)).toEqual(['f3', 'd4', 'words']);
    expect(looksAt(true)).toEqual(['d6', 'e5', 'words']);
  });

  test('two questions in a row leave two different faces', () => {
    const face = (count: number) => feltAsking({ danger, isWhy: false }, move, count).mood;
    expect(face(0)).not.toBe(face(1));
  });
});
