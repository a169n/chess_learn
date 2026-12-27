import { describe, expect, test } from 'vitest';
import type { OpeningProgress } from '@/storage';
import { dueTasks, knownLines, nextTask, openingInWork, stateOf, type OpeningCard } from './plan';

const NOW = 1_000_000;
const card = (id: string, lines: string[]): OpeningCard => ({
  id,
  group: 'white',
  name: id,
  recommended: false,
  lines,
});
const row = (id: string, part: Partial<OpeningProgress> = {}): OpeningProgress => ({
  id,
  seen: true,
  clean: 0,
  tries: 0,
  slips: 0,
  dueAt: null,
  updatedAt: 1,
  ...part,
});
const rows = (...list: OpeningProgress[]) =>
  Object.fromEntries(list.map((each) => [each.id, each]));

const known = { clean: 1, tries: 1, dueAt: NOW + 5 };
const due = { clean: 1, tries: 1, dueAt: NOW - 5 };
const missed = { clean: 0, tries: 1, slips: 2, dueAt: NOW + 5 };
const a = card('a', ['main', 'two', 'trap']);
const b = card('b', ['main']);

test('the state of a line', () => {
  expect(stateOf(undefined, NOW)).toBe('new');
  expect(stateOf(row('a/main'), NOW)).toBe('read');
  expect(stateOf(row('a/main', known), NOW)).toBe('known');
  expect(stateOf(row('a/main', missed), NOW)).toBe('missed');
  expect(stateOf(row('a/main', due), NOW)).toBe('due');
});

test('a line that is due is still counted as known', () => {
  expect(knownLines(a, rows(row('a/main', due), row('a/two', known), row('a/trap', missed)))).toBe(
    2,
  );
});

describe('what comes next', () => {
  test('what is due, then what was read, then what is new', () => {
    const saved = rows(row('a/main', due), row('a/two'));
    expect(nextTask(a, saved, NOW)).toMatchObject({ line: 'main', way: 'practise', why: 'due' });
    expect(nextTask(a, rows(row('a/main', known), row('a/two')), NOW)).toMatchObject({
      line: 'two',
      way: 'practise',
    });
    expect(nextTask(a, rows(row('a/main', known)), NOW)).toMatchObject({
      line: 'two',
      way: 'learn',
    });
  });

  test('a line that went with mistakes is offered again: nobody is told that it is known', () => {
    const saved = rows(row('a/main', known), row('a/two', missed), row('a/trap', missed));
    expect(nextTask(a, saved, NOW)).toMatchObject({ line: 'two', way: 'practise', why: 'again' });
    // Not the one that has just been played.
    expect(nextTask(a, saved, NOW, 'two')).toMatchObject({ line: 'trap', why: 'again' });
    expect(nextTask(b, rows(row('b/main', missed)), NOW, 'main')).toBeNull();
    // What is new comes first.
    expect(nextTask(a, rows(row('a/main', missed)), NOW)).toMatchObject({
      line: 'two',
      why: 'new',
    });
    // The list goes on with this opening and does not begin with another.
    const all = rows(...a.lines.map((line) => row(`a/${line}`, missed)));
    expect(openingInWork([a, b], all, NOW)?.id).toBe('a');
    const known3 = rows(...a.lines.map((line) => row(`a/${line}`, known)));
    expect(nextTask(a, known3, NOW)).toBeNull();
  });

  test('of all that is due the longest first; lines that are gone are passed over', () => {
    const saved = rows(
      row('a/main', due),
      row('b/main', { ...due, dueAt: NOW - 50 }),
      row('a/gone', due),
    );
    expect(dueTasks([a, b], saved, NOW).map(({ opening }) => opening)).toEqual(['b', 'a']);
  });

  test('the opening worked on last, while there is something new in it', () => {
    expect(openingInWork([a, b], {}, NOW)).toBeNull();
    expect(openingInWork([a, b], rows(row('a/main', known)), NOW)?.id).toBe('a');
    const later = rows(row('a/main', known), row('b/main', { ...known, updatedAt: 9 }));
    expect(openingInWork([a, b], later, NOW)).toBeNull();
  });
});
