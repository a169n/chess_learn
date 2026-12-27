import { expect, test } from 'vitest';
import type { StatusText } from './statusText';
import { newLines } from './useBubble';

const said = (title: string, text: string): StatusText => ({
  sign: 'w',
  title,
  text,
  tone: 'plain',
});

test('only the line that says something else comes in', () => {
  const before = said('White to move', 'Can you mate in one?');
  expect(newLines(before, said('White to move', 'Look at the piece on e2.'))).toEqual(['text']);
  expect(newLines(before, said('Solved!', 'No mistakes.'))).toEqual(['title', 'text']);
  expect(newLines(before, { ...before })).toEqual([]);
});
