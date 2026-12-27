import { expect, test } from 'vitest';
import { sloganOf } from './slogan';

test('the coloured part in the middle of a sentence', () => {
  expect(sloganOf({ line: 'one two three', accent: 'two' })).toEqual({
    before: 'one ',
    accent: 'two',
    after: ' three',
    isSentence: false,
  });
});

test('the coloured part as a sentence of its own', () => {
  expect(sloganOf({ line: 'One. Two.', accent: 'Two.' })).toEqual({
    before: 'One. ',
    accent: 'Two.',
    after: '',
    isSentence: true,
  });
});
