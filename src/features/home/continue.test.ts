import { describe, expect, test } from 'vitest';
import type { LessonProgress, PuzzleProfile, StoredGame } from '@/storage';
import {
  continueFrom,
  countOf,
  HOME_KEY,
  lessonPastRules,
  rememberRulesSkipped,
  scoreText,
  stageOf,
} from './continue';

const LESSONS = [
  { id: 'the-board', title: 'The board', level: 0 as const },
  { id: 'the-rook', title: 'The rook', level: 0 as const },
  { id: 'the-bishop', title: 'The bishop', level: 1 as const },
];

const lesson = (lessonId: string, completed: boolean): LessonProgress => ({
  lessonId,
  completed,
  stepIndex: 2,
  mistakes: 0,
  updatedAt: 1,
});
const profile = (patch: Partial<PuzzleProfile> = {}): PuzzleProfile => ({
  rating: 800,
  solved: 0,
  failed: 0,
  streak: 0,
  bestStreak: 0,
  ...patch,
});
const game = (id: string): StoredGame => ({
  id,
  pgn: '1. e4 *',
  white: 'You',
  black: 'Computer (level 1)',
  result: '1-0',
  source: 'play',
  createdAt: 1,
});
const nothing = { lessons: [], profile: profile(), games: [], inPlay: null, rulesSkipped: false };

describe('what the learner can go on with', () => {
  test('nothing is saved: nothing is offered', () => {
    const items = continueFrom(LESSONS, nothing);
    expect(items).toEqual({ lesson: null, puzzles: null, inPlay: null, game: null });
    expect(countOf(items)).toBe(0);
  });

  test('the lesson that was begun, wherever it stands in the course', () => {
    const saved = [lesson('the-bishop', false)];
    expect(continueFrom(LESSONS, { ...nothing, lessons: saved }).lesson).toEqual({
      lesson: LESSONS[2],
      isBegun: true,
    });
  });

  test('no lesson when all are done, or when what is saved is no lesson of the course', () => {
    const all = LESSONS.map(({ id }) => lesson(id, true));
    expect(continueFrom(LESSONS, { ...nothing, lessons: all }).lesson).toBeNull();
    const old = [lesson('a-lesson-of-old', false)];
    expect(continueFrom(LESSONS, { ...nothing, lessons: old }).lesson).toBeNull();
  });

  test('the puzzle rating once a puzzle was tried, as a whole number, and the rank', () => {
    const solved = profile({ rating: 815.6, solved: 1 });
    expect(continueFrom(LESSONS, { ...nothing, profile: solved }).puzzles).toEqual({
      rating: 816,
      rank: 'qulyn',
      mistakes: 0,
    });
    const failed = profile({ rating: 784, failed: 1 });
    expect(continueFrom(LESSONS, { ...nothing, profile: failed }).puzzles?.rating).toBe(784);
    const many = profile({ rating: 900, solved: 60 });
    expect(continueFrom(LESSONS, { ...nothing, profile: many }).puzzles?.rank).toBe('qunan');
  });

  test('the learner’s own mistakes, also before any other puzzle was tried', () => {
    const items = continueFrom(LESSONS, { ...nothing, mistakes: 4 });
    expect(items.puzzles?.mistakes).toBe(4);
    expect(countOf(items)).toBe(1);
  });

  test('the newest game: the list comes newest first', () => {
    const items = continueFrom(LESSONS, { ...nothing, games: [game('new'), game('old')] });
    expect(items.game?.id).toBe('new');
    expect(countOf(items)).toBe(1);
  });

  test('a game that is not finished comes in the place of the last one', () => {
    const items = continueFrom(LESSONS, { ...nothing, games: [game('old')], inPlay: 2 });
    expect(items).toMatchObject({ inPlay: 2, game: null });
    expect(countOf(items)).toBe(1);
  });
});

test('whoever has only solved the puzzles of the days has nothing to go on with', () => {
  const profile = { rating: 800, solved: 4, failed: 0, streak: 0, bestStreak: 0 };
  expect(continueFrom(LESSONS, { ...nothing, profile, days: 5 }).puzzles).toBeNull();
  // One of the others is one, in whatever way it has ended.
  for (const more of [{ solved: 6 }, { failed: 1 }, { bestStreak: 1 }]) {
    const items = continueFrom(LESSONS, { ...nothing, profile: { ...profile, ...more }, days: 5 });
    expect(items.puzzles).not.toBeNull();
  }
});

describe('how far the learner is in the course', () => {
  test('no lesson of the course is saved: the first lesson is still to come', () => {
    expect(stageOf(LESSONS, [], false)).toBe('new');
    expect(stageOf(LESSONS, [lesson('a-lesson-of-old', true)], false)).toBe('new');
  });

  test('some are done, or one was only opened: there is a lesson to go on with', () => {
    expect(stageOf(LESSONS, [lesson('the-board', false)], false)).toBe('begun');
    expect(stageOf(LESSONS, [lesson('the-board', true), lesson('the-rook', true)], false)).toBe(
      'begun',
    );
  });

  test('all are done', () => {
    const all = LESSONS.map(({ id }) => lesson(id, true));
    expect(stageOf(LESSONS, all, false)).toBe('done');
  });

  test('the rules are skipped: it goes on after them, also with nothing done', () => {
    expect(stageOf(LESSONS, [], true)).toBe('begun');
    expect(continueFrom(LESSONS, { ...nothing, rulesSkipped: true }).lesson).toEqual({
      lesson: LESSONS[2],
      isBegun: false,
    });
    expect(stageOf(LESSONS, [lesson('the-bishop', true)], true)).toBe('done');
  });

  test('a site without lessons has nothing that is done', () => {
    expect(stageOf([], [], false)).toBe('new');
  });
});

describe('where "I can already play" leads', () => {
  const past = (saved: LessonProgress[], rulesSkipped = false) =>
    lessonPastRules(COURSE, saved, rulesSkipped);
  const COURSE = [...LESSONS, { id: 'the-queen', title: 'The queen', level: 1 as const }];

  test('to the first lesson after the rules, as long as the course goes on with the rules', () => {
    expect(past([])).toBe('the-bishop');
    expect(past([lesson('the-board', false)])).toBe('the-bishop');
    expect(past([lesson('the-board', true)])).toBe('the-bishop');
  });

  test('past what is done of the lessons after them', () => {
    const begun = { ...lesson('the-board', false), updatedAt: 9 };
    expect(past([lesson('the-bishop', true), begun])).toBe('the-queen');
    expect(past([lesson('the-bishop', true), lesson('the-queen', true), begun])).toBe('the-bishop');
  });

  test('nowhere once the rules are skipped, or behind the learner', () => {
    expect(past([], true)).toBeNull();
    expect(past([lesson('the-board', false)], true)).toBeNull();
    expect(past([lesson('the-rook', true)])).toBeNull();
    expect(past([lesson('the-bishop', false)])).toBeNull();
    expect(past(COURSE.map(({ id }) => lesson(id, true)))).toBeNull();
  });
});

test.each([
  ['1-0', '1–0'],
  ['0-1', '0–1'],
  ['1/2-1/2', '½–½'],
  ['*', ''],
  ['', ''],
])('the result %s is written "%s"', (result, text) => {
  expect(scoreText(result)).toBe(text);
});

test('skipping the rules is remembered for the next visit, beside what was there', () => {
  localStorage.removeItem(HOME_KEY);
  const memory = () => JSON.parse(localStorage.getItem(HOME_KEY)!) as unknown;
  rememberRulesSkipped('the-bishop');
  expect(memory()).toEqual({ count: 1, stage: 'begun', lesson: 'the-bishop' });
  localStorage.setItem(HOME_KEY, '{"count":2,"stage":"new","lesson":null}');
  rememberRulesSkipped('the-bishop');
  expect(memory()).toEqual({ count: 3, stage: 'begun', lesson: 'the-bishop' });
  // The lesson that was begun is one of the two already.
  localStorage.setItem(HOME_KEY, '{"count":2,"stage":"begun","lesson":"the-board"}');
  rememberRulesSkipped('the-bishop');
  expect(memory()).toEqual({ count: 2, stage: 'begun', lesson: 'the-bishop' });
  localStorage.setItem(HOME_KEY, 'damaged');
  rememberRulesSkipped('the-bishop');
  expect(memory()).toEqual({ count: 1, stage: 'begun', lesson: 'the-bishop' });
  localStorage.removeItem(HOME_KEY);
});
