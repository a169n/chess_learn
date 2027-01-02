// @vitest-environment node
// The course as a whole: the curriculum, and every lesson there is.
// (Run in Node: the writing guide is read from disk.)
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { describe, expect, test } from 'vitest';
import { isPuzzleTheme } from '@/chess';
import { LOCALES } from '@/i18n/config';
import { LESSON_ORDER, UNITS, groupByUnit, inTeachingOrder, levelOf } from './curriculum';
import { LESSON_TITLES_KK, UNIT_TITLES_KK } from './kazakhTitles';
import { LESSONS, getLesson, lessonsByUnit, nextLesson } from './index';
import type { Lesson } from './schema';
import { textProblems } from './textRules';
import { TEXT_LIMITS, repeatedBoards, validateLesson } from './validate';

// The units of the course, each with its lessons in teaching order. The tests count the
// lessons here, so that a new lesson is one more name in this list and no number.
const UNIT_PLAN: [id: string, level: 0 | 1, en: string, ru: string, lessons: string[]][] = [
  [
    'board-and-pieces',
    0,
    'Board and pieces',
    'Доска и фигуры',
    ['the-board', 'the-rook', 'the-bishop', 'the-queen', 'the-king', 'the-knight', 'the-pawn'],
  ],
  [
    'capture-and-defence',
    0,
    'Capture and defence',
    'Взятие и защита',
    ['capturing', 'attack-and-defence'],
  ],
  [
    'check-and-mate',
    0,
    'Check and mate',
    'Шах и мат',
    ['check', 'checkmate', 'mate-in-one', 'stalemate-and-draws'],
  ],
  ['special-moves', 0, 'Special moves', 'Особые ходы', ['castling', 'en-passant', 'promotion']],
  [
    'values-and-notation',
    0,
    'Values and notation',
    'Ценность фигур и запись ходов',
    ['piece-values', 'notation'],
  ],
  ['real-game', 0, 'A real game', 'Настоящая партия', ['at-the-board']],
  [
    'basic-mates',
    1,
    'Basic checkmates',
    'Простые маты',
    ['two-rook-mate', 'queen-mate', 'rook-mate', 'back-rank-mate', 'mating-patterns'],
  ],
  [
    'tactics',
    1,
    'Tactics',
    'Тактика',
    [
      'hanging-pieces',
      'the-fork',
      'the-pin',
      'the-skewer',
      'discovered-attack',
      'double-check',
      'removing-the-defender',
      'the-sacrifice',
    ],
  ],
  [
    'opening-principles',
    1,
    'Opening principles',
    'Принципы дебюта',
    ['control-the-centre', 'develop-your-pieces', 'king-safety', 'opening-mistakes'],
  ],
  [
    'winning-won-games',
    1,
    'Winning won games',
    'Реализация преимущества',
    ['trade-when-ahead', 'the-passed-pawn'],
  ],
];

/**
 * The course as docs/lessons/writing-guide.md lists it, one line for each lesson:
 *
 *     11. `checkmate` — Checkmate / Мат. Check with no way out … `puzzleTheme: 'mateIn1'`.
 */
function courseOfTheGuide() {
  const guide = readFileSync(
    fileURLToPath(new URL('../../../docs/lessons/writing-guide.md', import.meta.url)),
    'utf8',
  );
  const numbers: number[] = [];
  const course: { id: string; en: string; ru: string; puzzleTheme?: string }[] = [];
  for (const line of guide.split('\n')) {
    const lesson = /^(\d+)\. `([a-z-]+)` — ([^/]+) \/ ([^.]+)\. /.exec(line);
    if (!lesson) continue;
    const [, number, id, en, ru] = lesson;
    numbers.push(Number(number));
    const puzzleTheme = /`puzzleTheme: '(\w+)'`/.exec(line)?.[1];
    course.push(puzzleTheme ? { id, en, ru, puzzleTheme } : { id, en, ru });
  }
  return { numbers, course };
}

/** The number of lessons in the units of a level, or in all of them. */
const planned = (level?: 0 | 1) =>
  UNIT_PLAN.filter((unit) => level === undefined || unit[1] === level).flatMap((unit) => unit[4])
    .length;

describe('the curriculum', () => {
  test('has the units of the plan, in order, with their titles in English and Russian', () => {
    const units = UNITS.map(({ title: { en, ru }, ...unit }) => ({ ...unit, title: { en, ru } }));
    expect(units).toEqual(
      UNIT_PLAN.map(([id, level, en, ru]) => ({ id, level, title: { en, ru } })),
    );
  });

  test('has every lesson once', () => {
    expect(LESSON_ORDER).toHaveLength(planned());
    expect(new Set(LESSON_ORDER.map((lesson) => lesson.id)).size).toBe(planned());
  });

  test('puts every lesson into the unit the plan gives it, in teaching order', () => {
    expect(LESSON_ORDER.map(({ id, unit }) => ({ id, unit }))).toEqual(
      UNIT_PLAN.flatMap(([unit, , , , lessons]) => lessons.map((id) => ({ id, unit }))),
    );
  });

  test('every unit of a lesson exists, and every unit has lessons', () => {
    const unitIds = UNITS.map((unit) => unit.id);
    for (const lesson of LESSON_ORDER) expect(unitIds, lesson.id).toContain(lesson.unit);
    for (const id of unitIds) {
      expect(
        LESSON_ORDER.some((lesson) => lesson.unit === id),
        id,
      ).toBe(true);
    }
  });

  test('is the course of the writing guide: the same ids, titles and puzzle themes', () => {
    const { numbers, course } = courseOfTheGuide();
    expect(numbers).toEqual(LESSON_ORDER.map((_, index) => index + 1));
    expect(
      LESSON_ORDER.map(({ id, title: { en, ru }, puzzleTheme }) =>
        puzzleTheme ? { id, en, ru, puzzleTheme } : { id, en, ru },
      ),
    ).toEqual(course);
  });

  test('Level 0 comes first, from the board to a real game, and then Level 1', () => {
    const levels = LESSON_ORDER.map(
      (lesson) => UNITS.find((unit) => unit.id === lesson.unit)?.level,
    );
    expect(levels).toEqual([
      ...Array<number>(planned(0)).fill(0),
      ...Array<number>(planned(1)).fill(1),
    ]);
    expect(LESSON_ORDER.map(({ id }) => levelOf(id))).toEqual(levels);
    expect(LESSON_ORDER[0].id).toBe('the-board');
    expect(LESSON_ORDER[planned(0) - 1].id).toBe('at-the-board');
  });

  test('has titles that a lesson can carry: each passes the rules for a title', () => {
    const rules = { limit: TEXT_LIMITS.title, plain: true, notation: false };
    for (const { id, title } of [...LESSON_ORDER, ...UNITS]) {
      for (const lang of LOCALES) {
        // A title without Kazakh is not translated yet.
        const text = title[lang];
        if (text === undefined) continue;
        expect(textProblems(text, lang, rules), `${id} (${lang})`).toEqual([]);
      }
    }
  });

  test('the Kazakh titles belong to units and lessons that exist', () => {
    const units = UNITS.map((unit) => unit.id);
    const lessons = LESSON_ORDER.map((lesson) => lesson.id);
    for (const id of Object.keys(UNIT_TITLES_KK)) expect(units).toContain(id);
    for (const id of Object.keys(LESSON_TITLES_KK)) expect(lessons).toContain(id);
  });

  test('names only puzzle themes that exist', () => {
    const themes = LESSON_ORDER.flatMap((lesson) => lesson.puzzleTheme ?? []);
    expect(themes.length).toBeGreaterThan(0);
    for (const theme of themes) expect(isPuzzleTheme(theme), theme).toBe(true);
  });
});

describe('lessons in teaching order', () => {
  const ids = (lessons: { id: string }[]) => lessons.map((lesson) => lesson.id);
  const some = (...names: string[]) => names.map((id) => ({ id }));

  test('inTeachingOrder sorts lessons as the curriculum lists them', () => {
    const sorted = inTeachingOrder(some('the-fork', 'notation', 'the-board', 'check', 'the-rook'));
    expect(ids(sorted)).toEqual(['the-board', 'the-rook', 'check', 'notation', 'the-fork']);
  });

  test('lessons the curriculum does not have are left out', () => {
    const sorted = inTeachingOrder(some('zebra', 'the-fork', 'apple', 'the-board'));
    expect(ids(sorted)).toEqual(['the-board', 'the-fork']);
  });

  test('inTeachingOrder leaves the list it is given as it was', () => {
    const given = some('the-fork', 'the-board');
    inTeachingOrder(given);
    expect(ids(given)).toEqual(['the-fork', 'the-board']);
  });

  test('groupByUnit gives the units in order, each with its lessons in order', () => {
    const groups = groupByUnit(some('the-pin', 'check', 'the-rook', 'the-fork', 'the-board'));
    expect(groups.map((group) => [group.unit.id, ids(group.lessons)])).toEqual([
      ['board-and-pieces', ['the-board', 'the-rook']],
      ['check-and-mate', ['check']],
      ['tactics', ['the-fork', 'the-pin']],
    ]);
    expect(groups[0].unit).toBe(UNITS[0]);
  });

  test('groupByUnit leaves out units without lessons and lessons without a unit', () => {
    expect(groupByUnit(some('zebra'))).toEqual([]);
    expect(groupByUnit([])).toEqual([]);
    const groups = groupByUnit(some('zebra', 'castling'));
    expect(groups.map((group) => [group.unit.id, ids(group.lessons)])).toEqual([
      ['special-moves', ['castling']],
    ]);
  });
});

describe('the lessons that are written', () => {
  // Every file in ./data, by its path: './data/the-rook.ts'.
  const files = import.meta.glob<{ lesson?: Lesson }>(['./data/*.ts', '!./data/*.test.ts'], {
    eager: true,
  });
  const names = Object.keys(files).map((path) => path.slice('./data/'.length, -'.ts'.length));

  test('are all the lessons of the course', () => {
    expect([...names].sort()).toEqual(LESSON_ORDER.map((lesson) => lesson.id).sort());
  });

  test.each(Object.entries(files))('%s exports a lesson named after its file', (path, file) => {
    expect(file.lesson?.id).toBe(path.slice('./data/'.length, -'.ts'.length));
  });

  // Every file, also one that LESSONS leaves out because the curriculum does not know it:
  // the validator says so.
  test.each(names.map((name) => [name, files[`./data/${name}.ts`].lesson] as const))(
    'lesson %s is valid',
    (_name, lesson) => {
      expect(validateLesson(lesson as Lesson)).toEqual([]);
    },
  );

  test('every step has a board: the page of one without it shows an empty one', () => {
    const without = LESSONS.flatMap(({ id, steps }) =>
      steps.flatMap((step, index) => (step.board ? [] : `${id}: step ${index + 1}`)),
    );
    expect(without).toEqual([]);
  });

  test('the index has what needs every lesson, and nothing a script for the browser takes', async () => {
    // Whatever imports the index loads every lesson with it, and a bundler cannot leave
    // them out again: a lesson player that took `parseText` or even one type from it
    // would carry the whole course. So those live elsewhere: the types in './schema',
    // the texts in './text', the outline in './curriculum'.
    expect(Object.keys(await import('./index')).sort()).toEqual([
      'LESSONS',
      'getLesson',
      'lessonsByUnit',
      'nextLesson',
    ]);
    // @ts-expect-error The index exports no type: `npm run check` fails here when one comes back.
    const fromIndex: import('./index').Lesson | undefined = undefined;
    expect(fromIndex).toBeUndefined();
  });

  test('LESSONS holds every one of them once, in teaching order', () => {
    const inOrder = LESSON_ORDER.map((lesson) => lesson.id).filter((id) => names.includes(id));
    expect(LESSONS.map((lesson) => lesson.id)).toEqual(inOrder);
    expect(LESSONS).toHaveLength(names.length);
  });

  test('ids are unique and every id is in the curriculum', () => {
    const ids = names.map((name) => files[`./data/${name}.ts`].lesson?.id);
    expect(new Set(ids).size).toBe(ids.length);
    const course = LESSON_ORDER.map((lesson) => lesson.id);
    for (const id of ids) expect(course, String(id)).toContain(id);
  });

  test('the model lesson has 7 to 9 steps and uses explain, collect, select, move and choice', () => {
    const rook = getLesson('the-rook')!;
    expect(rook.steps.length).toBeGreaterThanOrEqual(7);
    expect(rook.steps.length).toBeLessThanOrEqual(9);
    expect(new Set(rook.steps.map((step) => step.type))).toEqual(
      new Set(['explain', 'collect', 'select', 'move', 'choice']),
    );
  });

  test('a copy of the model lesson with a move that cannot be played is reported at its step', () => {
    const rook = getLesson('the-rook')!;
    const number = rook.steps.findIndex((step) => step.type === 'move') + 1;
    const steps = rook.steps.map((step) =>
      step.type === 'move' ? { ...step, accept: ['Qh9'] } : step,
    );
    expect(validateLesson({ ...rook, steps })).toEqual([
      expect.stringMatching(new RegExp(`^step ${number}: "Qh9" .*not a legal move`)),
    ]);
  });

  test('no two lessons set an exercise on the same board', () => {
    expect(repeatedBoards(LESSONS)).toEqual([]);
  });

  test('getLesson finds a lesson by its id', () => {
    expect(getLesson('the-rook')).toBe(files['./data/the-rook.ts'].lesson);
    expect(getLesson('the-rook')?.title).toEqual({ en: 'The rook', ru: 'Ладья', kk: 'Тура' });
    for (const lesson of LESSONS) expect(getLesson(lesson.id)).toBe(lesson);
    expect(getLesson('no-such-lesson')).toBeUndefined();
    expect(getLesson('')).toBeUndefined();
  });

  test('nextLesson is the lesson that follows in LESSONS, and there is none after the last', () => {
    LESSONS.forEach((lesson, index) => {
      expect(nextLesson(lesson.id)).toBe(LESSONS[index + 1]);
    });
    expect(nextLesson('no-such-lesson')).toBeUndefined();
  });

  test('lessonsByUnit is the course map: every lesson once, under its unit', () => {
    const map = lessonsByUnit();
    expect(map.flatMap((group) => group.lessons)).toEqual(LESSONS);
    for (const group of map) {
      expect(group.lessons.length).toBeGreaterThan(0);
      expect(UNITS).toContain(group.unit);
      for (const lesson of group.lessons) {
        expect(LESSON_ORDER.find((each) => each.id === lesson.id)?.unit).toBe(group.unit.id);
      }
    }
    const rook = map.find((group) => group.lessons.some((lesson) => lesson.id === 'the-rook'));
    expect(rook?.unit.id).toBe('board-and-pieces');
  });
});
