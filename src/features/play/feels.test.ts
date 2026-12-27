import { expect, test } from 'vitest';
import { feltAtResult } from './feels';

test('Tai is with the learner at every end of a game', () => {
  const felt = (reason: 'checkmate' | 'stalemate' | 'resignation', winner: 'white' | null) => [
    feltAtResult({ reason, winner }, 'white').feeling,
    feltAtResult({ reason, winner }, 'black').feeling,
  ];
  expect(felt('checkmate', 'white')).toEqual(['joy', 'comfort']);
  expect(felt('stalemate', null)).toEqual(['shrug', 'shrug']);
  expect(felt('resignation', 'white')[1]).toBe('ponder');
});
