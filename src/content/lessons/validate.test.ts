import { describe, expect, test } from 'vitest';
import type { Lesson, LessonBoard, Step, Text } from './schema';
import {
  lessonNotes,
  minMovesToCollect,
  repeatedBoards,
  sharedBoards,
  validateLesson,
} from './validate';

// A small lesson that is valid and has every kind of step. The tests change one thing
// in a copy of it and expect exactly the problem that the change makes.
const SAMPLE: Lesson = {
  id: 'the-rook',
  title: { en: 'The rook', ru: 'Ладья' },
  summary: { en: 'How the rook moves and captures.', ru: 'Как ходит и как берёт ладья.' },
  steps: [
    {
      type: 'explain',
      title: { en: 'Straight lines', ru: 'По прямой' },
      text: {
        en: 'The **rook** moves in straight lines.\n\nIt cannot jump over other pieces.',
        ru: '**Ладья** ходит по прямой.\n\nПерепрыгивать через другие фигуры она не может.',
      },
      board: {
        fen: '8/8/8/8/3R4/8/8/8',
        arrows: [
          ['d4', 'd8'],
          ['d4', 'h4'],
        ],
        squares: ['d8', 'h4'],
      },
    },
    {
      type: 'collect',
      board: { fen: '8/8/8/8/3R4/8/8/8' },
      piece: 'd4',
      targets: ['d8', 'h8'],
      maxMoves: 2,
      prompt: { en: 'Collect both stars in two moves.', ru: 'Соберите обе звезды за два хода.' },
      success: {
        en: 'The rook went up the file and then along the rank.',
        ru: 'Ладья прошла по вертикали, а потом по горизонтали.',
      },
    },
    {
      type: 'select',
      board: { fen: '8/8/8/8/3N4/8/8/8' },
      prompt: {
        en: 'Select every square this knight can jump to.',
        ru: 'Отметьте все поля, на которые может прыгнуть этот конь.',
      },
      answer: ['b3', 'b5', 'c2', 'c6', 'e2', 'e6', 'f3', 'f5'],
      hint: { en: 'A knight moves in the shape of the letter L.', ru: 'Конь ходит буквой Г.' },
      success: {
        en: 'From the middle of the board a knight reaches eight squares.',
        ru: 'Из центра доски конь достаёт до восьми полей.',
      },
    },
    {
      type: 'choice',
      board: { fen: '8/8/8/8/8/8/8/R7', squares: ['h8'] },
      prompt: {
        en: 'In how many moves can this rook reach h8?',
        ru: 'За сколько ходов эта ладья дойдёт до h8?',
      },
      options: [
        { en: 'One', ru: 'За один' },
        { en: 'Two', ru: 'За два' },
        { en: 'Three', ru: 'За три' },
      ],
      answer: 1,
      explain: {
        en: 'Two: the rook does not move along a diagonal.',
        ru: 'За два: по диагонали ладья не ходит.',
      },
    },
    {
      type: 'move',
      board: { fen: '6k1/5ppp/8/4n3/8/8/5PPP/4R1K1 w - - 0 1' },
      prompt: { en: 'Capture the black knight.', ru: 'Возьмите чёрного коня.' },
      accept: ['Rxe5'],
      wrong: [
        {
          move: 'Re4',
          text: {
            en: 'The rook stopped one square short of the knight.',
            ru: 'Ладья остановилась за одно поле до коня.',
          },
        },
      ],
      hint: {
        en: 'The knight stands on the same file as the rook.',
        ru: 'Конь стоит на одной вертикали с ладьёй.',
      },
      success: {
        en: 'The rook landed on the knight and took it off the board.',
        ru: 'Ладья встала на поле коня и сняла его с доски.',
      },
    },
    {
      type: 'line',
      board: { fen: '7k/R7/5K2/8/8/8/8/8 w - - 0 1' },
      prompt: { en: 'Give checkmate in two moves.', ru: 'Поставьте мат в два хода.' },
      moves: ['Kg6', 'Kg8', 'Ra8#'],
      hint: { en: 'First bring the king closer.', ru: 'Сначала подведите короля.' },
      success: {
        en: 'The king took away the squares and the rook gave checkmate.',
        ru: 'Король отнял у чёрного короля поля, и ладья поставила мат.',
      },
    },
    {
      type: 'move',
      board: { fen: '6k1/5ppp/8/8/8/8/5PPP/3R2K1 w - - 0 1' },
      prompt: { en: 'Give checkmate.', ru: 'Поставьте мат.' },
      accept: ['Rd8#'],
      anyMate: true,
      success: {
        en: 'The king is shut in by its own pawns and has no way out.',
        ru: 'Король заперт своими пешками, и уйти ему некуда.',
      },
    },
  ],
};

// The same lesson under an id of Level 1, where the writing guide gives a puzzle theme.
const LEVEL_ONE: Lesson = {
  ...SAMPLE,
  id: 'the-fork',
  title: { en: 'The fork', ru: 'Вилка' },
  puzzleTheme: 'fork',
};

/** The places of the sample's steps, as the problems count them: from 1. */
const EXPLAIN = 1;
const COLLECT = 2;
const SELECT = 3;
const CHOICE = 4;
const MOVE = 5;
const LINE = 6;
const MATE = 7;

/** A copy of a lesson in which the fields of one step are replaced. */
function withStep(number: number, patch: Record<string, unknown>, lesson: Lesson = SAMPLE): Lesson {
  const steps = lesson.steps.map((step, index) =>
    index === number - 1 ? ({ ...step, ...patch } as Step) : step,
  );
  return { ...lesson, steps };
}

/** A copy of a lesson in which one step shows another board. */
function withBoard(number: number, patch: Partial<LessonBoard>, lesson: Lesson = SAMPLE): Lesson {
  const step = lesson.steps[number - 1] as Step & { board: LessonBoard };
  return withStep(number, { board: { ...step.board, ...patch } }, lesson);
}

const text = (en: string, ru: string): Text => ({ en, ru });

/** One more explain step, without a term in bold, for lessons that need several. */
const NOTE: Step = {
  type: 'explain',
  text: text('A rook is worth more than a knight.', 'Ладья ценнее коня.'),
};

// Drills gone wrong: the square a7 is walled in by white pawns, and the piece on a1 can
// take ten black pawns (the rook) or sixteen (the queen) in any order.
const WALLED_IN = 'PPP5/1PP5/PPP5/8/pppp4/8/pppppp2/R7';
const WALLED_IN_FOR_A_QUEEN = 'PPP5/1PP5/PPP5/pppppppp/8/pppppppp/8/Q7';

/** A copy of the sample with other steps: steps of the sample by their numbers, or new ones. */
function withSteps(...steps: (number | Step)[]): Lesson {
  return {
    ...SAMPLE,
    steps: steps.map((step) => (typeof step === 'number' ? SAMPLE.steps[step - 1] : step)),
  };
}

describe('minMovesToCollect', () => {
  test('counts the moves of the shortest way over every star', () => {
    expect(minMovesToCollect('8/8/8/8/3R4/8/8/8', 'd4', ['d8', 'h8'])).toBe(2);
    expect(minMovesToCollect('8/8/8/8/3R4/8/8/8', 'd4', ['d8'])).toBe(1);
    // Not on one line with the rook: a corner has to be turned first.
    expect(minMovesToCollect('8/8/8/8/3R4/8/8/8', 'd4', ['h8'])).toBe(2);
  });

  test('a star counts only when the piece lands on it', () => {
    // d6 lies on the way to d8, but passing over it collects nothing.
    expect(minMovesToCollect('8/8/8/8/3R4/8/8/8', 'd4', ['d6', 'd8'])).toBe(2);
    expect(minMovesToCollect('8/8/8/8/3R4/8/8/8', 'd4', ['d5', 'd6', 'd7', 'd8'])).toBe(4);
  });

  test('is null when a star cannot be reached', () => {
    // A bishop never leaves the colour of its square.
    expect(minMovesToCollect('8/8/8/8/3B4/8/8/8', 'd4', ['d5'])).toBeNull();
    // A pawn does not go backwards.
    expect(minMovesToCollect('8/8/8/8/3P4/8/8/8', 'd4', ['d3'])).toBeNull();
    // Shut in by its own pawns.
    expect(minMovesToCollect('8/8/8/8/8/8/PP6/RP6', 'a1', ['a8'])).toBeNull();
    // One star can be reached and the other cannot.
    expect(minMovesToCollect('8/8/8/8/3B4/8/8/8', 'd4', ['e5', 'd5'])).toBeNull();
  });

  test('goes round a piece of its own colour', () => {
    expect(minMovesToCollect('8/8/8/3P4/3R4/8/8/8', 'd4', ['d8'])).toBe(3);
  });

  test('takes an enemy piece that stands in the way, when that is shorter', () => {
    expect(minMovesToCollect('8/8/8/3p4/3R4/8/8/8', 'd4', ['d8'])).toBe(2);
    // Past the pawn the file is open, so both stars take three moves and not four.
    expect(minMovesToCollect('8/8/8/p7/8/8/8/R3N3', 'a1', ['a8', 'e8'])).toBe(3);
  });

  test('knows how each piece moves', () => {
    expect(minMovesToCollect('8/8/8/8/8/8/8/N7', 'a1', ['h8'])).toBe(6);
    expect(minMovesToCollect('8/8/8/8/8/8/8/K7', 'a1', ['c3'])).toBe(2);
    expect(minMovesToCollect('8/8/8/8/8/8/4P3/8', 'e2', ['e4', 'e5'])).toBe(2);
    expect(minMovesToCollect('8/8/8/8/8/8/8/Q7', 'a1', ['h8', 'h1'])).toBe(2);
  });

  test('reads a whole FEN as well as its first field', () => {
    expect(minMovesToCollect('8/8/8/8/3R4/8/8/8 w - - 0 1', 'd4', ['d8', 'h8'])).toBe(2);
  });

  test('needs no move when there is no star', () => {
    expect(minMovesToCollect('8/8/8/8/3R4/8/8/8', 'd4', [])).toBe(0);
  });

  test('is null when there is no piece to move or the board or a square cannot be read', () => {
    expect(minMovesToCollect('8/8/8/8/3R4/8/8/8', 'e4', ['e8'])).toBeNull();
    expect(minMovesToCollect('8/8/8/8/3R4/8/8/8', 'e4', [])).toBeNull();
    expect(minMovesToCollect('8/8/8/8/3R4/8/8/8', 'd9', ['d8'])).toBeNull();
    expect(minMovesToCollect('8/8/8/8/3R4/8/8/8', 'd4', ['d9'])).toBeNull();
    expect(minMovesToCollect('not a board', 'd4', ['d8'])).toBeNull();
  });

  test('gives up on a board with more pieces to take than it can look through', () => {
    // The queen can take the sixteen black pawns in any order, which makes 65,536 boards
    // for every square it stands on, and the star on a7 is walled in by white pawns. A
    // search of all of them took seven minutes. (The rook's board, which took nine
    // seconds, is searched in the tests of a collect step.)
    expect(minMovesToCollect(WALLED_IN_FOR_A_QUEEN, 'a1', ['a7', 'h8'])).toBeNull();
  });

  test('still finds a short way among many pieces to take', () => {
    expect(minMovesToCollect(WALLED_IN, 'a1', ['h8', 'h1'])).toBe(2);
    // Through the two pawns on the a-file, or round by h1 and h5: three moves either way.
    expect(minMovesToCollect(WALLED_IN, 'a1', ['a5'])).toBe(3);
  });

  test('finds a long way over eight stars', () => {
    // Each star is a knight's move from the one before it.
    const stars = ['b3', 'c5', 'd7', 'f8', 'h7', 'g5', 'f3', 'h2'];
    expect(minMovesToCollect('8/8/8/8/8/8/8/N7', 'a1', stars)).toBe(8);
  });

  test('finds a way of five moves on a crowded board', () => {
    // The queen can take sixteen pawns, so its fifth move leads to 30,000 boards. The
    // move that collects the last star is found before any of them is looked at.
    const stars = ['h4', 'h6', 'a6', 'a3', 'h3'];
    expect(minMovesToCollect('8/pppppppp/8/8/3Q4/8/pppppppp/8', 'd4', stars)).toBe(5);
    // Thirty pawns all around, and four stars next to the queen.
    const crowded = 'pppppppp/p6p/p1pppp1p/p6p/p2Q3p/p1pppp1p/p6p/pppppppp';
    expect(minMovesToCollect(crowded, 'd4', ['e4', 'e5', 'd5', 'c5'])).toBe(4);
  });
});

describe('validateLesson', () => {
  test('finds nothing wrong with a lesson that follows every rule', () => {
    expect(validateLesson(SAMPLE)).toEqual([]);
    expect(validateLesson(LEVEL_ONE)).toEqual([]);
  });

  test('does not change the lesson it reads', () => {
    const before = JSON.stringify(SAMPLE);
    validateLesson(SAMPLE);
    expect(JSON.stringify(SAMPLE)).toBe(before);
  });

  describe('the lesson itself', () => {
    test.each(['The-Rook', 'the_rook', 'the rook', 'the-rook-', '-the-rook', 'the--rook', ''])(
      'an id that is not kebab-case is reported: "%s"',
      (id) => {
        const problems = validateLesson({ ...SAMPLE, id });
        expect(problems).toContainEqual(expect.stringMatching(/\bid\b.*kebab-case/));
      },
    );

    test('an id that the curriculum does not have is reported', () => {
      expect(validateLesson({ ...SAMPLE, id: 'the-roof' })).toEqual([
        expect.stringMatching(/\bid\b.*"the-roof".*curriculum/),
      ]);
    });

    test('a title other than the one the writing guide gives is reported, for each language', () => {
      expect(validateLesson({ ...SAMPLE, title: text('The Rook', 'Ладья') })).toEqual([
        expect.stringMatching(/English title.*"The rook"/),
      ]);
      expect(validateLesson({ ...SAMPLE, title: text('The rook', 'Ладьи') })).toEqual([
        expect.stringMatching(/Russian title.*"Ладья"/),
      ]);
    });

    test('a puzzle theme that does not exist is reported', () => {
      expect(validateLesson({ ...LEVEL_ONE, puzzleTheme: 'forks' })).toEqual([
        expect.stringMatching(/puzzleTheme.*"forks"/),
      ]);
    });

    test('a puzzle theme other than the one the writing guide gives is reported', () => {
      expect(validateLesson({ ...LEVEL_ONE, puzzleTheme: 'pin' })).toEqual([
        expect.stringMatching(/puzzleTheme.*"fork"/),
      ]);
      const withoutTheme = { ...LEVEL_ONE };
      delete withoutTheme.puzzleTheme;
      expect(validateLesson(withoutTheme)).toEqual([expect.stringMatching(/puzzleTheme.*"fork"/)]);
      expect(validateLesson({ ...SAMPLE, puzzleTheme: 'fork' })).toEqual([
        expect.stringMatching(/puzzleTheme/),
      ]);
    });

    test('fewer than 5 steps are reported', () => {
      expect(validateLesson(withSteps(EXPLAIN, COLLECT, SELECT, MOVE))).toEqual([
        expect.stringMatching(/4 steps.*5 to 12/),
      ]);
      expect(validateLesson(withSteps(EXPLAIN, COLLECT, SELECT, CHOICE, MOVE))).toEqual([]);
    });

    test('more than 12 steps are reported', () => {
      const twelve = [EXPLAIN, COLLECT, SELECT, CHOICE, MOVE, LINE, MATE, COLLECT, SELECT, CHOICE];
      expect(validateLesson(withSteps(...twelve, MOVE, LINE))).toEqual([]);
      expect(validateLesson(withSteps(...twelve, MOVE, LINE, MATE))).toEqual([
        expect.stringMatching(/13 steps.*5 to 12/),
      ]);
    });

    test('a lesson without a list of steps is reported and not read further', () => {
      const broken = { ...SAMPLE, steps: undefined } as unknown as Lesson;
      expect(validateLesson(broken)).toEqual([expect.stringMatching(/steps/)]);
    });

    test('what is not a lesson at all is reported', () => {
      for (const junk of [undefined, null, 'the-rook', 7, []]) {
        expect(validateLesson(junk as unknown as Lesson)).toEqual([
          expect.stringMatching(/lesson/),
        ]);
      }
    });

    test('a field the format does not have is reported', () => {
      const lesson = { ...SAMPLE, level: 0 } as unknown as Lesson;
      expect(validateLesson(lesson)).toEqual([expect.stringMatching(/"level"/)]);
    });
  });

  describe('the order of the steps', () => {
    test('a lesson that does not open with an explain step is reported', () => {
      expect(validateLesson(withSteps(COLLECT, EXPLAIN, SELECT, CHOICE, MOVE))).toEqual([
        expect.stringMatching(/first step.*explain/),
      ]);
    });

    test('two explain steps may open a lesson, three may not', () => {
      expect(validateLesson(withSteps(EXPLAIN, NOTE, COLLECT, SELECT, CHOICE, MOVE))).toEqual([]);
      expect(validateLesson(withSteps(EXPLAIN, NOTE, NOTE, COLLECT, SELECT, CHOICE, MOVE))).toEqual(
        [expect.stringMatching(/opens with 3 explain steps/)],
      );
    });

    test('two explain steps in a row later in the lesson are reported', () => {
      expect(validateLesson(withSteps(EXPLAIN, COLLECT, NOTE, NOTE, SELECT, CHOICE, MOVE))).toEqual(
        [expect.stringMatching(/steps 3 and 4.*explain/)],
      );
      // One explain step between exercises is the normal thing.
      expect(validateLesson(withSteps(EXPLAIN, COLLECT, NOTE, SELECT, NOTE, MOVE))).toEqual([]);
    });

    test('a lesson in which fewer than half of the steps are exercises is reported', () => {
      expect(validateLesson(withSteps(EXPLAIN, NOTE, COLLECT, NOTE, SELECT, NOTE, MOVE))).toEqual([
        expect.stringMatching(/3 of 7 steps are exercises.*half/),
      ]);
      // Exactly half is enough.
      expect(validateLesson(withSteps(EXPLAIN, COLLECT, NOTE, SELECT, NOTE, MOVE))).toEqual([]);
    });

    test('a lesson that ends with an explain step is reported', () => {
      expect(validateLesson(withSteps(EXPLAIN, COLLECT, SELECT, CHOICE, MOVE, NOTE))).toEqual([
        expect.stringMatching(/last step.*exercise/),
      ]);
    });
  });

  describe('a step of any kind', () => {
    test('a kind of step that does not exist is reported', () => {
      expect(validateLesson(withStep(SELECT, { type: 'pick' }))).toEqual([
        expect.stringMatching(/^step 3: .*"pick"/),
      ]);
    });

    test('a step that is not an object is reported', () => {
      const steps = [...SAMPLE.steps];
      steps[2] = 'select' as unknown as Step;
      expect(validateLesson({ ...SAMPLE, steps })).toEqual([expect.stringMatching(/^step 3: /)]);
    });

    test('a field that this kind of step does not have is reported', () => {
      expect(validateLesson(withStep(MOVE, { hints: text('Look.', 'Смотрите.') }))).toEqual([
        expect.stringMatching(/^step 5: .*"hints"/),
      ]);
      expect(validateLesson(withStep(SELECT, { anyMate: true }))).toEqual([
        expect.stringMatching(/^step 3: .*"anyMate"/),
      ]);
    });

    test('a step without its board is reported', () => {
      for (const number of [COLLECT, SELECT, MOVE, LINE]) {
        expect(validateLesson(withStep(number, { board: undefined }))).toEqual([
          expect.stringMatching(new RegExp(`^step ${number}: .*board`)),
        ]);
      }
      // An explain step and a choice may do without one.
      expect(validateLesson(withStep(EXPLAIN, { board: undefined }))).toEqual([]);
      expect(validateLesson(withStep(CHOICE, { board: undefined }))).toEqual([]);
    });
  });

  describe('boards', () => {
    test('a board that cannot be read is reported', () => {
      for (const fen of ['8/8/8/8/3R4/8/8', '8/8/8/8/3R5/8/8/8', '8/8/8/8/3X4/8/8/8', 'rook', '']) {
        expect(validateLesson(withBoard(EXPLAIN, { fen })), fen).toEqual([
          expect.stringMatching(/^step 1: .*board/),
        ]);
      }
      expect(validateLesson(withBoard(CHOICE, { fen: '8/8/8/8/44/8/8/8' }))).toEqual([
        expect.stringMatching(/^step 4: .*board/),
      ]);
    });

    test('a board that is not a legal position is fine where nothing is played by the rules', () => {
      // No kings; written as its first field alone and as a whole FEN.
      for (const number of [EXPLAIN, COLLECT, SELECT, CHOICE]) {
        expect(
          validateLesson(withBoard(number, { fen: '8/8/8/8/3R4/8/8/8' })),
          `${number}`,
        ).toEqual([]);
        expect(
          validateLesson(withBoard(number, { fen: '8/8/8/8/3R4/8/8/8 w - - 0 1' })),
          `${number}`,
        ).toEqual([]);
      }
      // The empty board and a real position are boards too.
      expect(validateLesson(withBoard(EXPLAIN, { fen: '8/8/8/8/8/8/8/8' }))).toEqual([]);
      expect(
        validateLesson(
          withBoard(EXPLAIN, { fen: 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1' }),
        ),
      ).toEqual([]);
    });

    test('an orientation other than white or black is reported', () => {
      expect(
        validateLesson(withBoard(EXPLAIN, { orientation: 'w' as LessonBoard['orientation'] })),
      ).toEqual([expect.stringMatching(/^step 1: .*orientation/)]);
      expect(validateLesson(withBoard(EXPLAIN, { orientation: 'black' }))).toEqual([]);
    });

    test('an arrow or a highlighted square off the board is reported', () => {
      expect(validateLesson(withBoard(EXPLAIN, { arrows: [['d4', 'd9']] }))).toEqual([
        expect.stringMatching(/^step 1: .*"d9".*arrow/),
      ]);
      expect(validateLesson(withBoard(EXPLAIN, { arrows: [['D4', 'd8']] }))).toEqual([
        expect.stringMatching(/^step 1: .*"D4".*arrow/),
      ]);
      expect(validateLesson(withBoard(EXPLAIN, { squares: ['d8', 'i4'] }))).toEqual([
        expect.stringMatching(/^step 1: .*"i4".*square/),
      ]);
    });

    test('an arrow that is not a pair of squares, or goes nowhere, is reported', () => {
      const oneSquare = [['d4']] as unknown as LessonBoard['arrows'];
      expect(validateLesson(withBoard(EXPLAIN, { arrows: oneSquare }))).toEqual([
        expect.stringMatching(/^step 1: .*arrow/),
      ]);
      expect(validateLesson(withBoard(EXPLAIN, { arrows: [['d4', 'd4']] }))).toEqual([
        expect.stringMatching(/^step 1: .*arrow.*d4/),
      ]);
    });

    test('a field a board does not have is reported', () => {
      const board = { fen: '8/8/8/8/3R4/8/8/8', flipped: true } as unknown as LessonBoard;
      expect(validateLesson(withStep(EXPLAIN, { board }))).toEqual([
        expect.stringMatching(/^step 1: .*"flipped"/),
      ]);
    });
  });

  describe('a move step', () => {
    test('a position that is not legal is reported with the reason', () => {
      expect(validateLesson(withBoard(MOVE, { fen: '8/8/8/8/3R4/8/8/8 w - - 0 1' }))).toEqual([
        expect.stringMatching(/^step 5: .*not a legal position.*king/i),
      ]);
      // The side that has just moved is in check.
      expect(validateLesson(withBoard(MOVE, { fen: '4k3/8/8/8/8/8/4R3/4K3 w - - 0 1' }))).toEqual([
        expect.stringMatching(/^step 5: .*not a legal position/),
      ]);
    });

    test('a position that is not written as the chess core writes it is reported', () => {
      // No counters; castling rights the pieces do not allow; a first field alone.
      for (const fen of [
        '6k1/5ppp/8/4n3/8/8/5PPP/4R1K1 w - -',
        '6k1/5ppp/8/4n3/8/8/5PPP/4R1K1 w KQkq - 0 1',
        '6k1/5ppp/8/4n3/8/8/5PPP/4R1K1  w - - 0 1',
      ]) {
        expect(validateLesson(withBoard(MOVE, { fen })), fen).toEqual([
          expect.stringMatching(/^step 5: .*"6k1\/5ppp\/8\/4n3\/8\/8\/5PPP\/4R1K1 w - - 0 1"/),
        ]);
      }
    });

    test('an accepted move that is not legal is reported', () => {
      expect(validateLesson(withStep(MOVE, { accept: ['Qh9'] }))).toEqual([
        expect.stringMatching(/^step 5: .*"Qh9".*not a legal move/),
      ]);
      expect(validateLesson(withStep(MOVE, { accept: ['Rxe5', 'Re8'] }))).toEqual([
        expect.stringMatching(/^step 5: .*"Re8".*not a legal move/),
      ]);
    });

    test('an accepted move that chess.js writes otherwise is reported with its spelling', () => {
      expect(validateLesson(withStep(MATE, { accept: ['Rd8'] }))).toEqual([
        expect.stringMatching(/^step 7: .*"Rd8".*"Rd8#"/),
      ]);
      // Squares instead of SAN, a missing capture sign, a needless file.
      for (const move of ['e1e5', 'Re5', 'Rexe5']) {
        expect(validateLesson(withStep(MOVE, { accept: [move] })), move).toEqual([
          expect.stringMatching(new RegExp(`^step 5: .*"${move}".*"Rxe5"`)),
        ]);
      }
    });

    test('a step that accepts nothing is reported', () => {
      expect(validateLesson(withStep(MOVE, { accept: [] }))).toEqual([
        expect.stringMatching(/^step 5: .*accept/),
      ]);
      expect(validateLesson(withStep(MOVE, { accept: undefined }))).toEqual([
        expect.stringMatching(/^step 5: .*accept/),
      ]);
    });

    test('a move that is accepted twice is reported', () => {
      expect(validateLesson(withStep(MOVE, { accept: ['Rxe5', 'Rxe5'] }))).toEqual([
        expect.stringMatching(/^step 5: .*"Rxe5".*twice/),
      ]);
    });

    test('a wrong move that is not legal, or is written otherwise, is reported', () => {
      const wrong = (move: string) => [{ move, text: text('No.', 'Нет.') }];
      expect(validateLesson(withStep(MOVE, { wrong: wrong('Re9') }))).toEqual([
        expect.stringMatching(/^step 5: .*"Re9".*not a legal move/),
      ]);
      expect(validateLesson(withStep(MATE, { wrong: wrong('Rd7+') }))).toEqual([
        expect.stringMatching(/^step 7: .*"Rd7\+".*"Rd7"/),
      ]);
    });

    test('a wrong move that is also accepted is reported', () => {
      const wrong = [{ move: 'Rxe5', text: text('No.', 'Нет.') }];
      expect(validateLesson(withStep(MOVE, { wrong }))).toEqual([
        expect.stringMatching(/^step 5: .*"Rxe5".*accept/),
      ]);
    });

    test('a wrong move that gives checkmate is reported where any checkmate is accepted', () => {
      // Either rook mates on the last rank; only one of the two moves is listed.
      const step = {
        board: { fen: '6k1/5ppp/8/8/8/8/5PPP/3RR1K1 w - - 0 1' },
        accept: ['Rd8#'],
        wrong: [{ move: 'Re8#', text: text('No.', 'Нет.') }],
      };
      expect(validateLesson(withStep(MATE, step))).toEqual([
        expect.stringMatching(/^step 7: .*"Re8#".*anyMate/),
      ]);
    });

    test('a wrong move that is listed twice is reported', () => {
      const wrong = [
        { move: 'Re4', text: text('No.', 'Нет.') },
        { move: 'Re4', text: text('Not this.', 'Не так.') },
      ];
      expect(validateLesson(withStep(MOVE, { wrong }))).toEqual([
        expect.stringMatching(/^step 5: .*"Re4".*twice/),
      ]);
    });

    test('anyMate where no move gives checkmate is reported', () => {
      expect(validateLesson(withStep(MOVE, { anyMate: true }))).toEqual([
        expect.stringMatching(/^step 5: .*anyMate.*no move gives checkmate/),
      ]);
    });

    test('a position where the learner can give checkmate needs anyMate', () => {
      expect(validateLesson(withStep(MATE, { anyMate: undefined }))).toEqual([
        expect.stringMatching(/^step 7: .*Rd8#.*anyMate/),
      ]);
      // Also when checkmate is not the answer the author had in mind.
      expect(validateLesson(withStep(MATE, { anyMate: false, accept: ['Rd7'] }))).toEqual([
        expect.stringMatching(/^step 7: .*Rd8#.*anyMate/),
      ]);
    });

    test('a promotion counts as the move it is', () => {
      const step = {
        board: { fen: '8/4P1k1/8/8/8/8/8/4K3 w - - 0 1' },
        accept: ['e8=Q', 'e8=R'],
        anyMate: undefined,
      };
      expect(validateLesson(withStep(MATE, step))).toEqual([]);
      expect(validateLesson(withStep(MATE, { ...step, accept: ['e8'] }))).toEqual([
        expect.stringMatching(/^step 7: .*"e8".*not a legal move/),
      ]);
    });

    test('the learner who plays Black sees the board from Black’s side', () => {
      const black = { fen: '4r1k1/5ppp/8/8/4N3/8/5PPP/6K1 b - - 0 1' };
      const step = { board: black, accept: ['Rxe4'], wrong: undefined };
      expect(validateLesson(withStep(MOVE, step))).toEqual([
        expect.stringMatching(/^step 5: .*Black.*orientation: 'black'/),
      ]);
      expect(
        validateLesson(withStep(MOVE, { ...step, board: { ...black, orientation: 'white' } })),
      ).toEqual([expect.stringMatching(/^step 5: .*Black.*orientation: 'black'/)]);
      expect(
        validateLesson(withStep(MOVE, { ...step, board: { ...black, orientation: 'black' } })),
      ).toEqual([]);
    });

    test('the learner who plays White sees the board from White’s side', () => {
      expect(validateLesson(withBoard(MOVE, { orientation: 'black' }))).toEqual([
        expect.stringMatching(/^step 5: .*White.*orientation/),
      ]);
      expect(validateLesson(withBoard(MOVE, { orientation: 'white' }))).toEqual([]);
    });
  });

  describe('a line step', () => {
    test('a line with an even number of moves is reported', () => {
      expect(validateLesson(withStep(LINE, { moves: ['Kg6', 'Kg8'] }))).toEqual([
        expect.stringMatching(/^step 6: .*2 moves.*odd/),
      ]);
    });

    test('a line of one move is reported: that is a move step', () => {
      expect(validateLesson(withStep(LINE, { moves: ['Kg6'] }))).toEqual([
        expect.stringMatching(/^step 6: .*move step/),
      ]);
      expect(validateLesson(withStep(LINE, { moves: [] }))).toEqual([
        expect.stringMatching(/^step 6: .*moves/),
      ]);
    });

    test('a move that is not legal where it is played is reported with its place', () => {
      expect(validateLesson(withStep(LINE, { moves: ['Kg6', 'Kh7', 'Ra8#'] }))).toEqual([
        expect.stringMatching(/^step 6: .*move 2.*"Kh7".*not a legal move/),
      ]);
      // The first move of all.
      expect(validateLesson(withStep(LINE, { moves: ['Kg8', 'Kg8', 'Ra8#'] }))).toEqual([
        expect.stringMatching(/^step 6: .*move 1.*"Kg8".*not a legal move/),
      ]);
    });

    test('a move that chess.js writes otherwise is reported, and the rest is still read', () => {
      expect(validateLesson(withStep(LINE, { moves: ['Kg6', 'Kg8', 'Ra8'] }))).toEqual([
        expect.stringMatching(/^step 6: .*move 3.*"Ra8".*"Ra8#"/),
      ]);
      expect(validateLesson(withStep(LINE, { moves: ['Kg6', 'Kg8+', 'Ra8'] }))).toEqual([
        expect.stringMatching(/^step 6: .*move 2.*"Kg8\+".*"Kg8"/),
        expect.stringMatching(/^step 6: .*move 3.*"Ra8".*"Ra8#"/),
      ]);
    });

    test('a position that is not legal or not in its normal form is reported', () => {
      expect(validateLesson(withBoard(LINE, { fen: '7k/R7/5K2/8/8/8/8/8' }))).toEqual([
        expect.stringMatching(/^step 6: .*not a legal position/),
      ]);
      expect(validateLesson(withBoard(LINE, { fen: '7k/R7/5K2/8/8/8/8/8 w' }))).toEqual([
        expect.stringMatching(/^step 6: .*"7k\/R7\/5K2\/8\/8\/8\/8\/8 w - - 0 1"/),
      ]);
    });

    test('another move that gives checkmate where the learner moves is reported', () => {
      // With a second rook on b7, both rooks mate on the last rank at the end.
      const step = { board: { fen: '7k/RR6/5K2/8/8/8/8/8 w - - 0 1' } };
      expect(validateLesson(withStep(LINE, step))).toEqual([
        expect.stringMatching(/^step 6: at move 1 Ra8# and Rb8# give checkmate, but .*"Kg6"/),
        expect.stringMatching(/^step 6: at move 3 Rb8# gives checkmate as well/),
      ]);
    });

    test('a checkmate the opponent passes by is not the line’s business', () => {
      // After the rook has left the first rank Black could mate on e1; the reply is another move.
      const step = {
        board: { fen: '4r1k1/8/8/8/8/8/6PP/R6K w - - 0 1' },
        moves: ['Ra7', 'Kf8', 'h3'],
      };
      expect(validateLesson(withStep(LINE, step))).toEqual([]);
    });

    test('the board is turned for a learner who plays Black', () => {
      const step = {
        board: { fen: '8/8/8/8/8/5k2/r7/7K b - - 0 1' },
        moves: ['Kg3', 'Kg1', 'Ra1#'],
      };
      expect(validateLesson(withStep(LINE, step))).toEqual([
        expect.stringMatching(/^step 6: .*Black.*orientation: 'black'/),
      ]);
    });
  });

  describe('a collect step', () => {
    test('a piece square without a piece is reported', () => {
      expect(validateLesson(withStep(COLLECT, { piece: 'e4' }))).toEqual([
        expect.stringMatching(/^step 2: .*no piece on e4/),
      ]);
      expect(validateLesson(withStep(COLLECT, { piece: 'd9' }))).toEqual([
        expect.stringMatching(/^step 2: .*"d9".*not a square/),
      ]);
    });

    test('a star on an occupied square is reported', () => {
      const board = { fen: '3p4/8/8/8/3R4/8/8/8' };
      expect(validateLesson(withStep(COLLECT, { board }))).toEqual([
        expect.stringMatching(/^step 2: .*d8.*occupied/),
      ]);
      // The square of the piece itself is occupied as well.
      expect(validateLesson(withStep(COLLECT, { targets: ['d4', 'd8'] }))).toEqual([
        expect.stringMatching(/^step 2: .*d4.*occupied/),
      ]);
    });

    test('a star off the board, a star that is there twice and no star at all are reported', () => {
      expect(validateLesson(withStep(COLLECT, { targets: ['d8', 'h9'] }))).toEqual([
        expect.stringMatching(/^step 2: .*"h9".*not a square/),
      ]);
      expect(validateLesson(withStep(COLLECT, { targets: ['d8', 'd8'] }))).toEqual([
        expect.stringMatching(/^step 2: .*d8.*twice/),
      ]);
      expect(validateLesson(withStep(COLLECT, { targets: [] }))).toEqual([
        expect.stringMatching(/^step 2: .*star/),
      ]);
    });

    test('too few moves for the stars are reported with the fewest that will do', () => {
      expect(validateLesson(withStep(COLLECT, { maxMoves: 1 }))).toEqual([
        expect.stringMatching(/^step 2: .*1 move.*fewest.*2/),
      ]);
    });

    test('one move more than the fewest is allowed, two more are reported', () => {
      expect(validateLesson(withStep(COLLECT, { maxMoves: 3 }))).toEqual([]);
      expect(validateLesson(withStep(COLLECT, { maxMoves: 4 }))).toEqual([
        expect.stringMatching(/^step 2: .*maxMoves.*2.*3/),
      ]);
    });

    test('stars that cannot be reached at all are reported', () => {
      const step = { board: { fen: '8/8/8/8/3B4/8/8/8' }, targets: ['d5'], maxMoves: 3 };
      expect(validateLesson(withStep(COLLECT, step))).toEqual([
        expect.stringMatching(/^step 2: .*cannot be collected at all/),
      ]);
    });

    test('a drill of eight stars is searched to the end before a star is called out of reach', () => {
      // The knight gets to h8 only from f7 or g6, where its own pawns stand. Finding that
      // out takes every board there is: 61 squares, each with any of the other seven stars.
      const step = {
        board: { fen: '8/5P2/6P1/8/8/8/8/N7' },
        piece: 'a1',
        targets: ['b3', 'c5', 'd7', 'f8', 'h7', 'g5', 'f3', 'h8'],
        maxMoves: 8,
      };
      expect(validateLesson(withStep(COLLECT, step))).toEqual([
        expect.stringMatching(/^step 2: .*cannot be collected at all/),
      ]);
    });

    test('a board with too many pieces to take is reported, not searched for minutes', () => {
      const step = {
        board: { fen: WALLED_IN },
        piece: 'a1',
        targets: ['a7', 'h8', 'h1'],
        maxMoves: 3,
      };
      const lesson = withStep(COLLECT, step);
      expect(validateLesson(lesson)).toEqual([
        expect.stringMatching(/^step 2: the stars take more than \d+ moves.*search.*given up/),
      ]);
      // The notes have nothing to add, and do not search for minutes either.
      expect(lessonNotes(lesson)).toEqual([]);
    });

    test('a number of moves that is not a whole number above zero is reported', () => {
      for (const maxMoves of [0, -1, 2.5, '2', undefined]) {
        expect(validateLesson(withStep(COLLECT, { maxMoves })), String(maxMoves)).toEqual([
          expect.stringMatching(/^step 2: .*maxMoves/),
        ]);
      }
    });

    test('a star on the last rank of a pawn is reported: a pawn promotes there', () => {
      const step = { board: { fen: '8/8/3P4/8/8/8/8/8' }, piece: 'd6', targets: ['d7', 'd8'] };
      expect(validateLesson(withStep(COLLECT, step))).toEqual([
        expect.stringMatching(/^step 2: .*pawn.*d8.*last rank/),
      ]);
      expect(validateLesson(withStep(COLLECT, { ...step, targets: ['d7'], maxMoves: 1 }))).toEqual(
        [],
      );
    });

    test('a pawn that can run to its last rank and leave a star behind is reported', () => {
      // The star on d7 is collected by taking the knight and stepping forward. But three
      // moves also take the pawn from e5 straight to e8, where it would have to promote.
      const step = { board: { fen: '8/8/3n4/4P3/8/8/8/8' }, piece: 'e5', targets: ['d7'] };
      expect(validateLesson(withStep(COLLECT, { ...step, maxMoves: 3 }))).toEqual([
        expect.stringMatching(/^step 2: .*pawn.*last rank.*3 moves/),
      ]);
      expect(validateLesson(withStep(COLLECT, { ...step, maxMoves: 2 }))).toEqual([]);
    });

    test('Black’s pawns run down the board', () => {
      // The pawn can take the knight on e2 and go on to e1, with the star on d2 left behind.
      const step = { board: { fen: '8/8/8/8/8/3p4/4N3/8' }, piece: 'd3', targets: ['d2'] };
      expect(validateLesson(withStep(COLLECT, { ...step, maxMoves: 2 }))).toEqual([
        expect.stringMatching(/^step 2: .*pawn.*last rank.*2 moves/),
      ]);
      expect(validateLesson(withStep(COLLECT, { ...step, maxMoves: 1 }))).toEqual([]);
    });

    test('a pawn whose every way to its last rank leads over its last star is fine, also with a move to spare', () => {
      // The step is over when the last star is collected, so the pawn never gets further.
      const one = { board: { fen: '8/8/4P3/8/8/8/8/8' }, piece: 'e6', targets: ['e7'] };
      expect(validateLesson(withStep(COLLECT, { ...one, maxMoves: 2 }))).toEqual([]);
      const two = { board: { fen: '8/8/8/4P3/8/8/8/8' }, piece: 'e5', targets: ['e6', 'e7'] };
      expect(validateLesson(withStep(COLLECT, { ...two, maxMoves: 3 }))).toEqual([]);
      const black = { board: { fen: '8/8/8/8/8/3p4/8/8' }, piece: 'd3', targets: ['d2'] };
      expect(validateLesson(withStep(COLLECT, { ...black, maxMoves: 2 }))).toEqual([]);
      // All the way up the file, by e3 or by e4 at once: e7 is the last star either way.
      const run = {
        board: { fen: '8/8/8/8/8/8/4P3/8' },
        piece: 'e2',
        targets: ['e4', 'e5', 'e6', 'e7'],
      };
      expect(validateLesson(withStep(COLLECT, { ...run, maxMoves: 5 }))).toEqual([]);
    });

    test('a pawn far from its last rank is fine', () => {
      const white = { board: { fen: '8/8/8/8/8/8/4P3/8' }, piece: 'e2', targets: ['e4', 'e5'] };
      expect(validateLesson(withStep(COLLECT, { ...white, maxMoves: 3 }))).toEqual([]);
      const black = { board: { fen: '8/3p4/8/8/8/8/8/8' }, piece: 'd7', targets: ['d5', 'd4'] };
      expect(validateLesson(withStep(COLLECT, { ...black, maxMoves: 3 }))).toEqual([]);
    });

    test('a piece other than a pawn may stand next to the last rank and go there', () => {
      const step = { board: { fen: '8/3R4/8/8/8/8/8/8' }, piece: 'd7', targets: ['d8', 'h8'] };
      expect(validateLesson(withStep(COLLECT, { ...step, maxMoves: 2 }))).toEqual([]);
    });
  });

  describe('a select step', () => {
    test('an empty answer is reported', () => {
      expect(validateLesson(withStep(SELECT, { answer: [] }))).toEqual([
        expect.stringMatching(/^step 3: .*answer/),
      ]);
      expect(validateLesson(withStep(SELECT, { answer: undefined }))).toEqual([
        expect.stringMatching(/^step 3: .*answer/),
      ]);
    });

    test('a square off the board is reported', () => {
      expect(validateLesson(withStep(SELECT, { answer: ['b3', 'j5'] }))).toEqual([
        expect.stringMatching(/^step 3: .*"j5".*not a square/),
      ]);
    });

    test('more than eight squares are reported', () => {
      const answer = ['a1', 'a2', 'a3', 'a4', 'a5', 'a6', 'a7', 'a8', 'b1'];
      expect(validateLesson(withStep(SELECT, { answer }))).toEqual([
        expect.stringMatching(/^step 3: .*9 squares.*eight/),
      ]);
    });

    test('a square that is in the answer twice is reported', () => {
      expect(validateLesson(withStep(SELECT, { answer: ['b3', 'b5', 'b3'] }))).toEqual([
        expect.stringMatching(/^step 3: .*b3.*twice/),
      ]);
    });
  });

  describe('a choice step', () => {
    const option = (n: number) => text(`Answer ${n}`, `Ответ ${n}`);

    test('fewer than two options are reported', () => {
      expect(validateLesson(withStep(CHOICE, { options: [option(1)], answer: 0 }))).toEqual([
        expect.stringMatching(/^step 4: .*1 option.*2 to 4/),
      ]);
    });

    test('more than four options are reported', () => {
      const options = [1, 2, 3, 4].map(option);
      expect(validateLesson(withStep(CHOICE, { options }))).toEqual([]);
      expect(validateLesson(withStep(CHOICE, { options: [...options, option(5)] }))).toEqual([
        expect.stringMatching(/^step 4: .*5 options.*2 to 4/),
      ]);
    });

    test('an answer that is not the place of an option is reported', () => {
      for (const answer of [3, -1, 1.5, '1', undefined]) {
        expect(validateLesson(withStep(CHOICE, { answer })), String(answer)).toEqual([
          expect.stringMatching(/^step 4: .*answer/),
        ]);
      }
      expect(validateLesson(withStep(CHOICE, { answer: 0 }))).toEqual([]);
      expect(validateLesson(withStep(CHOICE, { answer: 2 }))).toEqual([]);
    });

    test('two options that read the same are reported', () => {
      const options = [option(1), option(2), text('Answer 1', 'Другой ответ')];
      expect(validateLesson(withStep(CHOICE, { options }))).toEqual([
        expect.stringMatching(/^step 4: .*options 1 and 3.*same/),
      ]);
    });
  });
});

describe('validateLesson: the texts', () => {
  const RU = 'Ладья ходит по прямой.';
  const EN = 'The rook moves in straight lines.';

  /** Every text of the sample: its name in a problem, where the problem is, and a copy with another text there. */
  const TEXTS: [name: string, where: string, put: (value: unknown) => Lesson][] = [
    ['summary', '', (summary) => ({ ...SAMPLE, summary }) as Lesson],
    ['title', 'step 1: ', (title) => withStep(EXPLAIN, { title })],
    ['text', 'step 1: ', (value) => withStep(EXPLAIN, { text: value })],
    ['prompt', 'step 2: ', (prompt) => withStep(COLLECT, { prompt })],
    ['success text', 'step 2: ', (success) => withStep(COLLECT, { success })],
    ['prompt', 'step 3: ', (prompt) => withStep(SELECT, { prompt })],
    ['hint', 'step 3: ', (hint) => withStep(SELECT, { hint })],
    ['success text', 'step 3: ', (success) => withStep(SELECT, { success })],
    ['prompt', 'step 4: ', (prompt) => withStep(CHOICE, { prompt })],
    [
      'option 2',
      'step 4: ',
      (option) =>
        withStep(CHOICE, {
          options: [text('One', 'За один'), option, text('Three', 'За три')],
        }),
    ],
    ['explanation', 'step 4: ', (explain) => withStep(CHOICE, { explain })],
    ['prompt', 'step 5: ', (prompt) => withStep(MOVE, { prompt })],
    ['hint', 'step 5: ', (hint) => withStep(MOVE, { hint })],
    ['success text', 'step 5: ', (success) => withStep(MOVE, { success })],
    [
      'feedback for Re4',
      'step 5: ',
      (value) => withStep(MOVE, { wrong: [{ move: 'Re4', text: value }] }),
    ],
    ['prompt', 'step 6: ', (prompt) => withStep(LINE, { prompt })],
    ['hint', 'step 6: ', (hint) => withStep(LINE, { hint })],
    ['success text', 'step 6: ', (success) => withStep(LINE, { success })],
  ];

  test.each(TEXTS)('an empty %s is reported for its language (%s)', (name, where, put) => {
    expect(validateLesson(put(text('', RU)))).toEqual([`${where}the English ${name} is empty`]);
    expect(validateLesson(put(text(EN, ' ')))).toEqual([`${where}the Russian ${name} is empty`]);
  });

  test.each(TEXTS)(
    'a %s that is not a text in both languages is reported (%s)',
    (name, where, put) => {
      for (const value of [EN, { en: EN }, { en: EN, ru: 7 }, null, 7]) {
        expect(validateLesson(put(value))).toEqual([
          expect.stringMatching(
            new RegExp(`^${where}the ${name} must be a text in both languages`),
          ),
        ]);
      }
    },
  );

  test('a text that is missing is reported, unless it may be left out', () => {
    expect(validateLesson(withStep(MOVE, { success: undefined }))).toEqual([
      expect.stringMatching(/^step 5: the success text must be a text in both languages/),
    ]);
    expect(validateLesson(withStep(MOVE, { hint: undefined }))).toEqual([]);
    expect(validateLesson(withStep(EXPLAIN, { title: undefined }))).toEqual([]);
  });

  test('Kazakh may be left out, and is checked where it is written', () => {
    const prompt = text('Capture the knight.', 'Возьмите коня.');
    const withKazakh = (kk: unknown) =>
      validateLesson(withStep(MOVE, { prompt: { ...prompt, kk } }));
    expect(withKazakh('Қара атты алыңыз.')).toEqual([]);
    expect(withKazakh('')).toEqual(['step 5: the Kazakh prompt is empty']);
    expect(withKazakh(7)).toEqual(['step 5: the Kazakh prompt is not a text']);
    expect(withKazakh('Capture it.')).toEqual(['step 5: the Kazakh prompt has no Kazakh letters']);
  });

  test('a Kazakh title that the curriculum does not have is reported', () => {
    const title = { ...text('The rook', 'Ладья'), kk: 'Мұнара' };
    expect(validateLesson({ ...SAMPLE, title })).toEqual([
      expect.stringMatching(/^the Kazakh title .*kazakhTitles\.ts/),
    ]);
  });

  test('a text in a language the site does not have is reported', () => {
    const prompt = { en: 'Capture the knight.', ru: 'Возьмите коня.', de: 'Schlage den Springer.' };
    expect(validateLesson(withStep(MOVE, { prompt }))).toEqual([
      expect.stringMatching(/^step 5: .*"de"/),
    ]);
  });

  test('the texts of a step in each other’s place are reported', () => {
    const prompt = text('Возьмите чёрного коня.', 'Capture the black knight.');
    expect(validateLesson(withStep(MOVE, { prompt }))).toEqual([
      'step 5: the English prompt has Cyrillic letters',
      'step 5: the Russian prompt has no Russian letters',
    ]);
  });

  test('an empty title of the lesson is reported once', () => {
    expect(validateLesson({ ...SAMPLE, title: text('', 'Ладья') })).toEqual([
      'the English title is empty',
    ]);
  });

  // A text made only of one letter is as long as it looks and breaks no other rule.
  const LIMITS: [name: string, limit: number, put: (value: unknown) => Lesson][] = [
    ['summary', 140, TEXTS[0][2]],
    ['title', 48, TEXTS[1][2]],
    ['text', 480, TEXTS[2][2]],
    ['prompt', 200, TEXTS[11][2]],
    ['hint', 180, TEXTS[12][2]],
    ['success text', 240, TEXTS[13][2]],
    ['feedback for Re4', 180, TEXTS[14][2]],
    ['option 2', 90, TEXTS[9][2]],
    ['explanation', 280, TEXTS[10][2]],
  ];

  test.each(LIMITS)('a %s of %i characters is fine, one more is reported', (name, limit, put) => {
    expect(validateLesson(put(text('a'.repeat(limit), 'я'.repeat(limit))))).toEqual([]);
    expect(validateLesson(put(text('a'.repeat(limit + 1), 'я'.repeat(limit))))).toEqual([
      expect.stringMatching(
        new RegExp(`the English ${name} is ${limit + 1} characters long; the limit is ${limit}$`),
      ),
    ]);
    expect(validateLesson(put(text('a'.repeat(limit), 'я'.repeat(limit + 1))))).toEqual([
      expect.stringMatching(
        new RegExp(`the Russian ${name} is ${limit + 1} characters long; the limit is ${limit}$`),
      ),
    ]);
  });

  test('a prompt of 201 characters is reported', () => {
    const prompt = text(`${'Move the rook. '.repeat(13)}Now.`, RU);
    expect(prompt.en).toHaveLength(199);
    expect(validateLesson(withStep(COLLECT, { prompt }))).toEqual([]);
    const longer = text(`${prompt.en}..`, RU);
    expect(validateLesson(withStep(COLLECT, { prompt: longer }))).toEqual([
      'step 2: the English prompt is 201 characters long; the limit is 200',
    ]);
  });

  test('formatting other than bold is reported', () => {
    expect(validateLesson(withStep(SELECT, { hint: text('Look at `b3`.', RU) }))).toEqual([
      expect.stringMatching(/^step 3: the English hint has a backtick/),
    ]);
    expect(validateLesson(withStep(SELECT, { hint: text(EN, 'Это **конь.') }))).toEqual([
      expect.stringMatching(/^step 3: the Russian hint has a \*\* without a partner/),
    ]);
  });

  test('a no-break space typed into a text is reported', () => {
    expect(
      validateLesson(withStep(SELECT, { hint: text(EN, 'Конь ходит\u00A0буквой Г.') })),
    ).toEqual([expect.stringMatching(/^step 3: the Russian hint has a no-break space/)]);
  });

  test('bold and line breaks are reported in a title, a summary and an option', () => {
    expect(validateLesson(TEXTS[0][2](text('How the **rook** moves.', RU)))).toEqual([
      expect.stringMatching(/^the English summary has bold marks/),
    ]);
    expect(validateLesson(TEXTS[1][2](text('Straight\nlines', 'По прямой')))).toEqual([
      expect.stringMatching(/^step 1: the English title has a line break/),
    ]);
    expect(validateLesson(TEXTS[9][2](text('Two', '**За два**')))).toEqual([
      expect.stringMatching(/^step 4: the Russian option 2 has bold marks/),
    ]);
  });

  test('a move in notation is reported in a lesson of Level 0, and not later', () => {
    const prompt = text('Play Rxe5.', 'Сыграйте Л:e5.');
    expect(validateLesson(withStep(MOVE, { prompt }))).toEqual([
      expect.stringMatching(/^step 5: the English prompt writes a move in notation \(Rxe5\)/),
      expect.stringMatching(/^step 5: the Russian prompt writes a move in notation \(Л:e5\)/),
    ]);
    expect(validateLesson(withStep(MOVE, { prompt }, LEVEL_ONE))).toEqual([]);
  });

  test('the lesson on notation writes moves in notation, though it is in Level 0', () => {
    const lesson: Lesson = {
      ...withStep(MOVE, { prompt: text('Play Rxe5.', 'Сыграйте Л:e5.') }),
      id: 'notation',
      title: text('Reading and writing moves', 'Запись ходов'),
    };
    expect(validateLesson(lesson)).toEqual([]);
  });

  test('a term that is marked in bold a second time is reported where it comes again', () => {
    const hint = text('A **rook** is not a knight.', 'Это не **ладья**, а конь.');
    expect(validateLesson(withStep(SELECT, { hint }))).toEqual([
      expect.stringMatching(/^step 3: the English hint marks "rook" in bold again.*step 1/),
      expect.stringMatching(/^step 3: the Russian hint marks "ладья" in bold again.*step 1/),
    ]);
  });

  test('a term that is marked twice in one text is reported', () => {
    const value = text('The **rook** is a piece. The **Rook** moves far.', RU);
    expect(validateLesson(withStep(EXPLAIN, { text: value }))).toEqual([
      expect.stringMatching(/^step 1: the English text marks "Rook" in bold again \(the same step/),
    ]);
  });

  test('a term of several words is quoted with the spaces its author typed', () => {
    const hint = text('This is **mate in one move**.', 'Это **мат в один ход**.');
    const success = text('That was **mate in one move**.', 'Вот и **мат в один ход**.');
    expect(validateLesson(withStep(SELECT, { hint, success }))).toEqual([
      expect.stringContaining('the English success text marks "mate in one move" in bold again'),
      expect.stringContaining('the Russian success text marks "мат в один ход" in bold again'),
    ]);
  });

  test('different terms in bold are fine', () => {
    const hint = text('A **knight** jumps.', '**Конь** прыгает.');
    expect(validateLesson(withStep(SELECT, { hint }))).toEqual([]);
  });
});

describe('validateLesson: a lesson file that has not seen the type checker', () => {
  // The check loads lesson files as they are. Whatever a file exports, the answer is a
  // list of problems and never an exception.
  const junk: unknown[] = [undefined, null, 7, NaN, 'text', '', true, [], ['d4'], {}, { en: 7 }];

  /** A step of each kind with one value in the place of all its fields. */
  function stepsOf(value: unknown): unknown[] {
    return ['explain', 'move', 'line', 'collect', 'select', 'choice', value].map((type) => ({
      type,
      title: value,
      text: value,
      board: value,
      prompt: value,
      hint: value,
      success: value,
      explain: value,
      accept: value,
      anyMate: value,
      wrong: value,
      moves: value,
      piece: value,
      targets: value,
      maxMoves: value,
      answer: value,
      options: value,
    }));
  }

  test.each(junk)('answers with problems for steps made of %j', (value) => {
    const lesson = { ...SAMPLE, steps: stepsOf(value) } as unknown as Lesson;
    const problems = validateLesson(lesson);
    expect(problems.length).toBeGreaterThan(0);
    expect(problems.every((problem) => typeof problem === 'string')).toBe(true);
    expect(() => lessonNotes(lesson)).not.toThrow();
    expect(() => repeatedBoards([lesson, SAMPLE])).not.toThrow();
    expect(() => sharedBoards(lesson, [SAMPLE, lesson])).not.toThrow();
    expect(() => sharedBoards(SAMPLE, [lesson])).not.toThrow();
  });

  test.each(junk)('answers with problems for a lesson and boards made of %j', (value) => {
    const lesson = { id: value, title: value, summary: value, puzzleTheme: value, steps: value };
    expect(validateLesson(lesson as unknown as Lesson).length).toBeGreaterThan(0);

    const board = { fen: value, orientation: value, arrows: value, squares: value };
    const boards = { fen: '8/8/8/8/3R4/8/8/8', arrows: [value, [value, value]], squares: [value] };
    const wrong = [value, { move: value, text: value }];
    for (const number of [EXPLAIN, COLLECT, SELECT, CHOICE, MOVE, LINE]) {
      expect(validateLesson(withStep(number, { board })).length).toBeGreaterThan(0);
      expect(() => validateLesson(withStep(number, { board: boards }))).not.toThrow();
    }
    expect(() => validateLesson(withStep(MOVE, { wrong, accept: [value] }))).not.toThrow();
    expect(() => validateLesson(withStep(LINE, { moves: [value, value, value] }))).not.toThrow();
    expect(() =>
      validateLesson(withStep(COLLECT, { targets: [value], piece: value })),
    ).not.toThrow();
    expect(() => validateLesson(withStep(SELECT, { answer: [value] }))).not.toThrow();
    expect(() => validateLesson(withStep(CHOICE, { options: [value, value] }))).not.toThrow();
  });
});

describe('lessonNotes', () => {
  test('has nothing to say about a lesson that follows the writing guide', () => {
    expect(lessonNotes(SAMPLE)).toEqual([]);
  });

  test('says when a lesson has fewer than 6 or more than 10 steps', () => {
    expect(lessonNotes(withSteps(EXPLAIN, COLLECT, SELECT, CHOICE, MOVE))).toEqual([
      expect.stringMatching(/5 steps.*6 to 10/),
    ]);
    const ten = [EXPLAIN, COLLECT, SELECT, CHOICE, MOVE, LINE, MATE, COLLECT, SELECT, CHOICE];
    expect(lessonNotes(withSteps(...ten))).toEqual([]);
    expect(lessonNotes(withSteps(...ten, MOVE))).toEqual([
      expect.stringMatching(/11 steps.*6 to 10/),
    ]);
  });

  test('says when fewer than two thirds of the steps are exercises', () => {
    // 4 of 7 are more than half and less than two thirds.
    expect(lessonNotes(withSteps(EXPLAIN, COLLECT, NOTE, SELECT, NOTE, CHOICE, MOVE))).toEqual([
      expect.stringMatching(/4 of 7.*two thirds/),
    ]);
    // 4 of 6 are exactly two thirds.
    expect(lessonNotes(withSteps(EXPLAIN, COLLECT, NOTE, SELECT, CHOICE, MOVE))).toEqual([]);
  });

  test('says when a collect step takes more than four moves', () => {
    const step = { piece: 'd4', targets: ['d5', 'd6', 'd7', 'd8', 'h8'], maxMoves: 5 };
    expect(lessonNotes(withStep(COLLECT, step))).toEqual([
      expect.stringMatching(/^step 2: .*5 moves.*two to four/),
    ]);
  });

  test('says nothing, and does not fail, about what is not a lesson', () => {
    expect(lessonNotes(undefined as unknown as Lesson)).toEqual([]);
    expect(lessonNotes({ ...SAMPLE, steps: undefined } as unknown as Lesson)).toEqual([]);
  });
});

const ROOK_DRILL = '8/3P2R1/8/8/6B1/8/8/8';
const BISHOP_DRILL = '8/3P2B1/8/8/6R1/8/8/8';
const BACK_RANK = '6k1/5ppp/8/8/8/8/5PPP/3R2K1';
const LONE_ROOK = '8/8/8/8/3R4/8/8/8';

/** A lesson that sets an exercise on each of these boards, one in each step. */
function asking(id: string, ...fens: string[]): Lesson {
  return {
    ...SAMPLE,
    id,
    steps: fens.map((fen) => ({
      type: 'select',
      board: { fen },
      prompt: text('Select the rook.', 'Отметьте ладью.'),
      answer: ['d1'],
      success: text('That is the rook.', 'Это ладья.'),
    })),
  };
}

/** A lesson that only shows these boards, in explain steps. */
function showing(id: string, ...fens: string[]): Lesson {
  return {
    ...SAMPLE,
    id,
    steps: fens.map((fen) => ({
      type: 'explain',
      text: text('A board.', 'Доска.'),
      board: { fen },
    })),
  };
}

describe('repeatedBoards', () => {
  test('finds nothing when every lesson has exercises of its own', () => {
    expect(repeatedBoards([SAMPLE])).toEqual([]);
    expect(repeatedBoards([asking('the-rook', ROOK_DRILL), asking('check', BACK_RANK)])).toEqual(
      [],
    );
    expect(repeatedBoards([])).toEqual([]);
  });

  test('names the lessons and the steps that set an exercise on the same board', () => {
    expect(
      repeatedBoards([
        asking('the-rook', BACK_RANK, ROOK_DRILL),
        asking('the-bishop', BISHOP_DRILL, '8/8/8/8/8/2B5/1P6/K7', ROOK_DRILL),
      ]),
    ).toEqual([
      'the-rook (step 2) and the-bishop (step 3) set an exercise on the same board: 8/3P2R1/8/8/6B1/8/8/8',
    ]);
  });

  test('a board is the same whoever is to move and however much of the FEN is written', () => {
    expect(
      repeatedBoards([
        asking('check', `${BACK_RANK} w - - 0 1`),
        asking('checkmate', `${BACK_RANK} b - - 3 20`),
        asking('mate-in-one', BACK_RANK),
      ]),
    ).toEqual([
      expect.stringMatching(/^check \(step 1\) and checkmate \(step 1\)/),
      expect.stringMatching(/^check \(step 1\) and mate-in-one \(step 1\)/),
    ]);
  });

  test('a lesson may set its exercises on a board of its own as often as it likes', () => {
    expect(repeatedBoards([asking('the-rook', ROOK_DRILL, ROOK_DRILL)])).toEqual([]);
  });

  test('a board that is only shown, in an explain step, is a picture: two lessons may show it', () => {
    // The position after 1. e4: every lesson on the opening has reason to show it.
    const afterE4 = 'rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR';
    expect(
      repeatedBoards([showing('control-the-centre', afterE4), showing('king-safety', afterE4)]),
    ).toEqual([]);
    // Shown in one lesson and asked about in another: that is still one exercise.
    expect(
      repeatedBoards([showing('checkmate', BACK_RANK), asking('back-rank-mate', BACK_RANK)]),
    ).toEqual([]);
    expect(
      repeatedBoards([asking('checkmate', BACK_RANK), showing('back-rank-mate', BACK_RANK)]),
    ).toEqual([]);
  });

  test('a board of one or two pieces is a drill that two authors set up alike', () => {
    const kingAndRook = '8/8/8/8/8/8/8/4K2R';
    expect(
      repeatedBoards([
        asking('the-rook', LONE_ROOK, kingAndRook),
        asking('castling', LONE_ROOK, kingAndRook),
      ]),
    ).toEqual([]);
    // With a third piece on it, a board is somebody's own.
    const withPawn = '8/8/8/8/8/8/7P/4K2R';
    expect(repeatedBoards([asking('castling', withPawn), asking('king-safety', withPawn)])).toEqual(
      [expect.stringMatching(/^castling \(step 1\) and king-safety \(step 1\)/)],
    );
  });

  test('the starting position and the empty board belong to every lesson', () => {
    const start = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';
    expect(
      repeatedBoards([
        asking('the-board', start, '8/8/8/8/8/8/8/8'),
        asking('control-the-centre', start, '8/8/8/8/8/8/8/8'),
      ]),
    ).toEqual([]);
  });

  test('reads lessons whose steps are missing or broken without failing', () => {
    const broken = { ...SAMPLE, id: 'the-bishop', steps: undefined } as unknown as Lesson;
    const odd = {
      ...SAMPLE,
      id: 'the-queen',
      steps: [null, { type: 'explain' }, { type: 'select' }, 7],
    } as unknown as Lesson;
    expect(repeatedBoards([SAMPLE, broken, odd, undefined as unknown as Lesson])).toEqual([]);
  });
});

describe('sharedBoards', () => {
  test('tells a lesson which of its exercises stand on the board of another lesson', () => {
    const rook = asking('the-rook', BACK_RANK, ROOK_DRILL);
    const bishop = asking('the-bishop', BISHOP_DRILL, ROOK_DRILL);
    const check = asking('check', BACK_RANK);
    expect(sharedBoards(rook, [bishop, check])).toEqual([
      'step 1: the exercise stands on the same board as step 1 of check (6k1/5ppp/8/8/8/8/5PPP/3R2K1): two lessons do not set an exercise on one board, so one of the two has to change',
      expect.stringMatching(/^step 2: .*same board as step 2 of the-bishop \(8\/3P2R1\//),
    ]);
  });

  test('tells the other lesson as well, whichever of the two comes first in the course', () => {
    const rook = asking('the-rook', BACK_RANK, ROOK_DRILL);
    const bishop = asking('the-bishop', BISHOP_DRILL, ROOK_DRILL);
    expect(sharedBoards(bishop, [rook])).toEqual([
      expect.stringMatching(/^step 2: .*same board as step 2 of the-rook/),
    ]);
  });

  test('has nothing to say about the lesson itself', () => {
    const rook = asking('the-rook', ROOK_DRILL, ROOK_DRILL);
    expect(sharedBoards(rook, [rook, { ...rook }])).toEqual([]);
    expect(sharedBoards(rook, [])).toEqual([]);
  });

  test('counts what repeatedBoards counts: exercises, on boards of three pieces or more', () => {
    expect(sharedBoards(showing('checkmate', BACK_RANK), [asking('check', BACK_RANK)])).toEqual([]);
    expect(sharedBoards(asking('checkmate', BACK_RANK), [showing('check', BACK_RANK)])).toEqual([]);
    expect(sharedBoards(asking('the-queen', LONE_ROOK), [asking('the-rook', LONE_ROOK)])).toEqual(
      [],
    );
  });

  test('reads what is not a lesson without failing', () => {
    const junk = [undefined, null, 7, { steps: 7 }, { id: 'check', steps: [null, 7] }];
    expect(sharedBoards(SAMPLE, junk as unknown as Lesson[])).toEqual([]);
    expect(sharedBoards(undefined as unknown as Lesson, [SAMPLE])).toEqual([]);
  });
});
