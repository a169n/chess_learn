import { expect, test } from 'vitest';
import { feltAtAnswer, feltAtEnd } from './feels';

test('the same answer is never felt the same way twice in a row', () => {
  for (const tone of ['right', 'wrong'] as const) {
    for (let index = 0; index < 4; index++) {
      for (let said = 1; said < 4; said++) {
        const { feeling } = feltAtAnswer(tone, index, said);
        // The next try at the same step, and the first one at the next step.
        expect(feltAtAnswer(tone, index, said + 1).feeling).not.toBe(feeling);
        if (said === 1) expect(feltAtAnswer(tone, index + 1, 1).feeling).not.toBe(feeling);
      }
    }
  }
});

test('a hint is thought over, and three stars make proud', () => {
  expect(feltAtAnswer('hint', 2, 1)).toEqual({ feeling: 'ponder', mood: 'thinking' });
  expect(feltAtEnd(3).mood).toBe('proud');
  expect(feltAtEnd(1).mood).toBe('pleased');
  expect(feltAtEnd(0).mood).toBe('thinking');
});
