import { describe, expect, test } from 'vitest';
import { puzzlesUrl, readAddress } from './address';

describe('readAddress', () => {
  test.each([
    ['', '', { source: 'mixed', picking: false }],
    ['?theme=fork', '', { source: 'fork', picking: false }],
    ['?theme=fork', '#themes', { source: 'fork', picking: true }],
    ['?a=1&theme=mateIn2', '#other', { source: 'mateIn2', picking: false }],
    // What is no theme of the site gives all of them.
    ['?theme=', '', { source: 'mixed', picking: false }],
    ['?theme=Fork', '', { source: 'mixed', picking: false }],
    ['?theme=toString', '', { source: 'mixed', picking: false }],
  ])('%s%s', (search, hash, address) => {
    expect(readAddress({ search, hash })).toEqual(address);
  });
});

describe('puzzlesUrl', () => {
  test('writes what readAddress reads', () => {
    expect(puzzlesUrl('en', 'mixed')).toBe('/en/puzzles/');
    expect(puzzlesUrl('ru', 'fork')).toBe('/ru/puzzles/?theme=fork');
    expect(puzzlesUrl('ru', 'mixed', true)).toBe('/ru/puzzles/#themes');
    expect(puzzlesUrl('en', 'fork', true)).toBe('/en/puzzles/?theme=fork#themes');
  });
});
