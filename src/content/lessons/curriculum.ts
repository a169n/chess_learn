// The course: its units and its lessons in teaching order. This is the outline of
// docs/lessons/writing-guide.md (a test compares the two); the lessons themselves are
// the files in ./data, and a lesson that is not written yet is simply not shown.
//
// The titles here are lesson texts like any other: typed with ordinary spaces and shown
// through `parseText`.
//
// This file holds the outline and no lesson, so a script for the browser may import it
// (for the number of lessons, say). The lessons themselves are loaded by './index'.
import { LESSON_TITLES_KK, UNIT_TITLES_KK } from './kazakhTitles';
import type { Text, Unit } from './schema';

/** The title with its Kazakh, when kazakhTitles.ts has it. */
function withKazakh(title: Text, kk: string | undefined): Text {
  return kk === undefined ? title : { ...title, kk };
}

/** What is fixed about a lesson before it is written. */
export interface LessonOutline {
  /** The id is the address of the lesson's page: it never changes. */
  id: string;
  /** The id of the lesson's unit in `UNITS`. */
  unit: string;
  /** The lesson's title; the lesson file repeats it. */
  title: Text;
  /** The puzzle theme the lesson carries, for the lessons that have one. */
  puzzleTheme?: string;
}

const OUTLINE: Unit[] = [
  { id: 'board-and-pieces', level: 0, title: { en: 'Board and pieces', ru: 'Доска и фигуры' } },
  {
    id: 'capture-and-defence',
    level: 0,
    title: { en: 'Capture and defence', ru: 'Взятие и защита' },
  },
  { id: 'check-and-mate', level: 0, title: { en: 'Check and mate', ru: 'Шах и мат' } },
  { id: 'special-moves', level: 0, title: { en: 'Special moves', ru: 'Особые ходы' } },
  {
    id: 'values-and-notation',
    level: 0,
    title: { en: 'Values and notation', ru: 'Ценность фигур и запись ходов' },
  },
  { id: 'real-game', level: 0, title: { en: 'A real game', ru: 'Настоящая партия' } },
  { id: 'basic-mates', level: 1, title: { en: 'Basic checkmates', ru: 'Простые маты' } },
  { id: 'tactics', level: 1, title: { en: 'Tactics', ru: 'Тактика' } },
  {
    id: 'opening-principles',
    level: 1,
    title: { en: 'Opening principles', ru: 'Принципы дебюта' },
  },
  {
    id: 'winning-won-games',
    level: 1,
    title: { en: 'Winning won games', ru: 'Реализация преимущества' },
  },
];

export const UNITS: Unit[] = OUTLINE.map((unit) => ({
  ...unit,
  title: withKazakh(unit.title, UNIT_TITLES_KK[unit.id]),
}));

function lesson(
  unit: string,
  id: string,
  en: string,
  ru: string,
  puzzleTheme?: string,
): LessonOutline {
  const outline: LessonOutline = { id, unit, title: withKazakh({ en, ru }, LESSON_TITLES_KK[id]) };
  if (puzzleTheme) outline.puzzleTheme = puzzleTheme;
  return outline;
}

/** Every lesson of the course, in the order they are taught. */
export const LESSON_ORDER: LessonOutline[] = [
  // Level 0. The rules
  lesson('board-and-pieces', 'the-board', 'The board', 'Доска'),
  lesson('board-and-pieces', 'the-rook', 'The rook', 'Ладья'),
  lesson('board-and-pieces', 'the-bishop', 'The bishop', 'Слон'),
  lesson('board-and-pieces', 'the-queen', 'The queen', 'Ферзь'),
  lesson('board-and-pieces', 'the-king', 'The king', 'Король'),
  lesson('board-and-pieces', 'the-knight', 'The knight', 'Конь'),
  lesson('board-and-pieces', 'the-pawn', 'The pawn', 'Пешка'),
  lesson('capture-and-defence', 'capturing', 'Capturing', 'Взятие'),
  lesson('capture-and-defence', 'attack-and-defence', 'Attack and defence', 'Нападение и защита'),
  lesson('check-and-mate', 'check', 'Check', 'Шах'),
  lesson('check-and-mate', 'checkmate', 'Checkmate', 'Мат', 'mateIn1'),
  lesson('check-and-mate', 'mate-in-one', 'Mate in one', 'Мат в один ход', 'mateIn1'),
  lesson('check-and-mate', 'stalemate-and-draws', 'Stalemate and draws', 'Пат и ничья'),
  lesson('special-moves', 'castling', 'Castling', 'Рокировка'),
  lesson('special-moves', 'en-passant', 'En passant', 'Взятие на проходе'),
  lesson('special-moves', 'promotion', 'Promotion', 'Превращение пешки', 'promotion'),
  lesson(
    'values-and-notation',
    'piece-values',
    'Piece values and fair trades',
    'Ценность фигур и размены',
  ),
  lesson('values-and-notation', 'notation', 'Reading and writing moves', 'Запись ходов'),
  lesson('real-game', 'at-the-board', 'At the board', 'За доской'),

  // Level 1. First tactics and checkmates
  lesson('basic-mates', 'two-rook-mate', 'Two-rook mate', 'Линейный мат'),
  lesson('basic-mates', 'queen-mate', 'King and queen mate', 'Мат ферзём'),
  lesson('basic-mates', 'rook-mate', 'King and rook mate', 'Мат ладьёй'),
  lesson(
    'basic-mates',
    'back-rank-mate',
    'Back-rank mate',
    'Мат по последней горизонтали',
    'backRankMate',
  ),
  lesson('basic-mates', 'mating-patterns', 'First mating patterns', 'Типичные маты', 'mateIn2'),
  lesson('tactics', 'hanging-pieces', 'Hanging pieces', 'Незащищённые фигуры', 'hangingPiece'),
  lesson('tactics', 'the-fork', 'The fork', 'Вилка', 'fork'),
  lesson('tactics', 'the-pin', 'The pin', 'Связка', 'pin'),
  lesson('tactics', 'the-skewer', 'The skewer', 'Линейный удар', 'skewer'),
  lesson(
    'tactics',
    'discovered-attack',
    'Discovered attack',
    'Вскрытое нападение',
    'discoveredAttack',
  ),
  lesson('tactics', 'double-check', 'Double check', 'Двойной шах', 'doubleCheck'),
  lesson(
    'tactics',
    'removing-the-defender',
    'Removing the defender',
    'Уничтожение защиты',
    'capturingDefender',
  ),
  lesson('tactics', 'the-sacrifice', 'The sacrifice', 'Жертва', 'sacrifice'),
  lesson(
    'opening-principles',
    'control-the-centre',
    'Control the centre',
    'Борьба за центр',
    'opening',
  ),
  lesson(
    'opening-principles',
    'develop-your-pieces',
    'Develop your pieces',
    'Развитие фигур',
    'opening',
  ),
  lesson('opening-principles', 'king-safety', 'King safety', 'Безопасность короля', 'exposedKing'),
  lesson(
    'opening-principles',
    'opening-mistakes',
    'Common opening mistakes',
    'Типичные ошибки в дебюте',
    'opening',
  ),
  lesson(
    'winning-won-games',
    'trade-when-ahead',
    'Trade when ahead',
    'Размены при материальном перевесе',
    'endgame',
  ),
  lesson(
    'winning-won-games',
    'the-passed-pawn',
    'The passed pawn',
    'Проходная пешка',
    'advancedPawn',
  ),
];

/** The level a lesson belongs to: 0 for the rules. */
export function levelOf(id: string): Unit['level'] {
  const unit = LESSON_ORDER.find((each) => each.id === id)?.unit;
  return UNITS.find((each) => each.id === unit)?.level ?? 0;
}

/**
 * The lessons of the course among these, in the order they are taught. A lesson whose id
 * the curriculum does not have is no part of the course and is left out. The list that
 * is given stays as it was.
 */
export function inTeachingOrder<T extends { id: string }>(lessons: T[]): T[] {
  const place = (lesson: T) => LESSON_ORDER.findIndex((each) => each.id === lesson.id);
  return lessons.filter((lesson) => place(lesson) !== -1).sort((a, b) => place(a) - place(b));
}

/**
 * The course map of these lessons: the units in order, each with its lessons in teaching
 * order. A unit none of the lessons belongs to is left out.
 */
export function groupByUnit<T extends { id: string }>(
  lessons: T[],
): { unit: Unit; lessons: T[] }[] {
  const unitOf = (lesson: T) => LESSON_ORDER.find((each) => each.id === lesson.id)?.unit;
  const sorted = inTeachingOrder(lessons);
  return UNITS.map((unit) => ({
    unit,
    lessons: sorted.filter((lesson) => unitOf(lesson) === unit.id),
  })).filter((group) => group.lessons.length > 0);
}
