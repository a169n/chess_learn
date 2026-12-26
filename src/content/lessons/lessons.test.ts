// @vitest-environment node
// The course as a whole: the curriculum, and every lesson there is.
// (Run in Node: the writing guide is read from disk.)
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { describe, expect, test } from 'vitest';
import { isPuzzleTheme } from '@/chess';
import { LESSON_ORDER, UNITS } from './curriculum';

/** The units as the foundation plan lists them, each with its lessons in teaching order. */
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
function courseOfTheGuide(): { id: string; en: string; ru: string; puzzleTheme?: string }[] {
  const guide = readFileSync(
    fileURLToPath(new URL('../../../docs/lessons/writing-guide.md', import.meta.url)),
    'utf8',
  );
  const course = [];
  for (const line of guide.split('\n')) {
    const lesson = /^\d+\. `([a-z-]+)` — ([^/]+) \/ ([^.]+)\. /.exec(line);
    if (!lesson) continue;
    const [, id, en, ru] = lesson;
    const puzzleTheme = /`puzzleTheme: '(\w+)'`/.exec(line)?.[1];
    course.push(puzzleTheme ? { id, en, ru, puzzleTheme } : { id, en, ru });
  }
  return course;
}

describe('the curriculum', () => {
  test('has the nine units of the plan, in order, with their titles in both languages', () => {
    expect(UNITS).toEqual(
      UNIT_PLAN.map(([id, level, en, ru]) => ({ id, level, title: { en, ru } })),
    );
  });

  test('has 36 lessons, each once', () => {
    expect(LESSON_ORDER).toHaveLength(36);
    expect(new Set(LESSON_ORDER.map((lesson) => lesson.id)).size).toBe(36);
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
    const course = courseOfTheGuide();
    expect(course).toHaveLength(36);
    expect(
      LESSON_ORDER.map(({ id, title, puzzleTheme }) =>
        puzzleTheme ? { id, ...title, puzzleTheme } : { id, ...title },
      ),
    ).toEqual(course);
  });

  test('the first 18 lessons are Level 0 and the other 18 are Level 1', () => {
    const levels = LESSON_ORDER.map(
      (lesson) => UNITS.find((unit) => unit.id === lesson.unit)?.level,
    );
    expect(levels).toEqual([...Array<number>(18).fill(0), ...Array<number>(18).fill(1)]);
  });

  test('names only puzzle themes that exist', () => {
    const themes = LESSON_ORDER.flatMap((lesson) => lesson.puzzleTheme ?? []);
    expect(themes).toHaveLength(18);
    for (const theme of themes) expect(isPuzzleTheme(theme), theme).toBe(true);
  });
});
