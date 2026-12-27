import { describe, expect, test } from 'vitest';
import { collectUrl, puzzlesUrl, readAddress } from './address';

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
    ['?theme=mistakes', '', { source: 'mistakes' }],
    ['?theme=mistakes', '#collect', { source: 'mistakes', collecting: true }],
    ['?theme=mistakes&game=lichess%3Aabc', '', { source: 'mistakes', game: 'lichess:abc' }],
    // Only the learner's own mistakes have a game, and a place to look for more.
    ['?theme=fork&game=a', '#collect', { source: 'fork' }],
  ])('%s%s', (search, hash, address) => {
    const nothing = { game: null, picking: false, collecting: false };
    expect(readAddress({ search, hash })).toEqual({ ...nothing, ...address });
  });
});

describe('puzzlesUrl', () => {
  test('writes what readAddress reads', () => {
    expect(puzzlesUrl('en', 'mixed')).toBe('/en/puzzles/');
    expect(puzzlesUrl('ru', 'fork')).toBe('/ru/puzzles/?theme=fork');
    expect(puzzlesUrl('ru', 'mixed', true)).toBe('/ru/puzzles/#themes');
    expect(puzzlesUrl('en', 'fork', true)).toBe('/en/puzzles/?theme=fork#themes');
    expect(collectUrl('kk')).toBe('/kk/puzzles/?theme=mistakes#collect');
    const url = puzzlesUrl('en', 'mistakes', false, 'pgn:a&b');
    expect(readAddress({ search: url.slice(url.indexOf('?')), hash: '' }).game).toBe('pgn:a&b');
  });
});
