import { describe, expect, test } from 'vitest';
import { dayFrom } from '@/lib/days';
import { collectUrl, dayUrl, puzzlesUrl, readAddress, readDayAddress } from './address';

describe('readAddress', () => {
  test.each([
    ['', '', { source: 'mixed', picking: false }],
    ['?theme=fork', '', { source: 'fork', picking: false }],
    ['?theme=fork', '#themes', { source: 'fork', picking: true }],
    ['?a=1&theme=mateIn2', '#other', { source: 'mateIn2', picking: false }],
    // What is no theme of the site gives all of them.
    ['?theme=', '', { source: 'mixed', picking: false }],
    ['?theme=Fork', '', { source: 'mixed', picking: false }],
    ['?theme=day', '', { source: 'mixed', picking: false }],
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

describe('the page of the puzzle of the day', () => {
  const now = Date.UTC(2027, 0, 5, 12);

  test('writes what it reads', () => {
    expect(dayUrl('ru')).toBe('/ru/puzzles/day/');
    expect(dayUrl('en', null, true)).toBe('/en/puzzles/day/#days');
    expect(dayUrl('kk', '2027-01-04', true)).toBe('/kk/puzzles/day/?date=2027-01-04#days');
    expect(readDayAddress({ search: '?date=2027-01-04', hash: '#days' }, now)).toEqual({
      day: dayFrom('2027-01-04'),
      isWrong: false,
      isCalendar: true,
    });
    expect(readDayAddress({ search: '', hash: '' }, now)).toEqual({
      day: null,
      isWrong: false,
      isCalendar: false,
    });
  });

  test.each(['2027-02-01', '2026-12-27', 'soon', ''])('a date that cannot be: %s', (date) => {
    expect(readDayAddress({ search: `?date=${date}`, hash: '' }, now)).toMatchObject({
      day: null,
      isWrong: true,
    });
  });
});
