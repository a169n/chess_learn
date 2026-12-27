// @vitest-environment node
import { describe, expect, test } from 'vitest';
import { lesson as theRook } from './data/the-rook';
import { checkLessons, formatCheck, lessonIds, type LessonFiles } from './lessonCheck';
import type { Lesson, MoveStep } from './schema';

/**
 * Lesson files as `import.meta.glob` gives them to the check: a function for each file
 * that loads its module. An Error stands for a file that cannot be loaded.
 */
function filesOf(modules: Record<string, { lesson?: unknown } | Error>): LessonFiles {
  return Object.fromEntries(
    Object.entries(modules).map(([id, module]) => [
      `./data/${id}.ts`,
      () => (module instanceof Error ? Promise.reject(module) : Promise.resolve(module)),
    ]),
  );
}

// The model lesson once more, as the lesson on the bishop: valid by itself, and every
// exercise of it stands on a board of the-rook.
const TWIN: Lesson = { ...theRook, id: 'the-bishop', title: { en: 'The bishop', ru: 'Слон' } };

// The first five steps of the model lesson: valid, and shorter than the guide asks for.
const SHORT: Lesson = { ...theRook, steps: theRook.steps.slice(0, 5) };

// The model lesson with its capture written without the "x".
const MISSPELT: Lesson = {
  ...theRook,
  steps: theRook.steps.map((step) =>
    step.type === 'move' ? ({ ...step, accept: ['Re5'] } satisfies MoveStep) : step,
  ),
};

describe('lessonIds', () => {
  const files = filesOf({ 'the-fork': {}, zebra: {}, 'the-rook': {}, apple: {} });

  test('are the lessons that LESSONS names, parted by commas or spaces, each once', () => {
    expect(lessonIds('the-rook, the-fork  the-rook,', files)).toEqual(['the-rook', 'the-fork']);
  });

  test('are also a lesson that has no file: the check says so', () => {
    expect(lessonIds('no-such-lesson', files)).toEqual(['no-such-lesson']);
  });

  test('without LESSONS are every lesson file, in teaching order, with the files the course does not know last', () => {
    const all = ['the-rook', 'the-fork', 'apple', 'zebra'];
    expect(lessonIds(undefined, files)).toEqual(all);
    expect(lessonIds('', files)).toEqual(all);
    expect(lessonIds(' , ', files)).toEqual(all);
    expect(lessonIds(undefined, {})).toEqual([]);
  });
});

describe('checkLessons', () => {
  test('finds nothing wrong with a lesson that follows every rule', async () => {
    const files = filesOf({ 'the-rook': { lesson: theRook } });
    expect(await checkLessons(['the-rook'], files)).toEqual({
      checked: [{ id: 'the-rook', lesson: theRook, problems: [], notes: [] }],
      unread: [],
    });
  });

  test('gives the problems of a lesson, and the notes on it', async () => {
    const misspelt = await checkLessons(
      ['the-rook'],
      filesOf({ 'the-rook': { lesson: MISSPELT } }),
    );
    expect(misspelt.checked[0].problems).toEqual([
      'step 8: "Re5" (accept) must be written "Rxe5", as chess.js writes it',
    ]);
    expect(misspelt.checked[0].notes).toEqual([]);

    const short = await checkLessons(['the-rook'], filesOf({ 'the-rook': { lesson: SHORT } }));
    expect(short.checked[0].problems).toEqual([]);
    expect(short.checked[0].notes).toEqual([
      'the lesson has 5 steps; the writing guide asks for 6 to 10',
      '3 of 5 steps are exercises; the writing guide asks for at least two thirds',
    ]);
  });

  test('checks the lessons in the order they are asked for', async () => {
    const files = filesOf({ 'the-bishop': { lesson: SHORT }, 'the-rook': { lesson: theRook } });
    const { checked } = await checkLessons(['the-rook', 'no-such-lesson', 'the-bishop'], files);
    expect(checked.map((each) => each.id)).toEqual(['the-rook', 'no-such-lesson', 'the-bishop']);
  });

  test('a lesson without a file is a problem', async () => {
    const files = filesOf({ 'the-rook': { lesson: theRook } });
    expect((await checkLessons(['no-such-lesson'], files)).checked).toEqual([
      {
        id: 'no-such-lesson',
        lesson: null,
        problems: ['there is no file src/content/lessons/data/no-such-lesson.ts'],
        notes: [],
      },
    ]);
  });

  test('a file that cannot be loaded is a problem, with the reason', async () => {
    const files = filesOf({ 'the-rook': new Error('Unexpected token (12:4)') });
    expect((await checkLessons(['the-rook'], files)).checked).toEqual([
      {
        id: 'the-rook',
        lesson: null,
        problems: [
          'src/content/lessons/data/the-rook.ts cannot be loaded: Unexpected token (12:4)',
        ],
        notes: [],
      },
    ]);
  });

  test.each([{}, { lesson: undefined }, { lesson: 7 }, { lesson: null }])(
    'a file that exports no lesson is a problem: %j',
    async (module) => {
      const { checked } = await checkLessons(['the-rook'], filesOf({ 'the-rook': module }));
      expect(checked).toEqual([
        {
          id: 'the-rook',
          lesson: null,
          problems: ['src/content/lessons/data/the-rook.ts does not export `lesson`'],
          notes: [],
        },
      ]);
    },
  );

  test('a lesson under another id than the name of its file is told so first', async () => {
    const files = filesOf({ 'the-queen': { lesson: MISSPELT } });
    expect((await checkLessons(['the-queen'], files)).checked[0].problems).toEqual([
      'the file is named the-queen.ts, so the id of its lesson must be "the-queen"',
      'step 8: "Re5" (accept) must be written "Rxe5", as chess.js writes it',
    ]);
  });

  describe('exercises on the board of another lesson', () => {
    const files = filesOf({ 'the-rook': { lesson: theRook }, 'the-bishop': { lesson: TWIN } });
    const shared = (other: string) => [
      expect.stringMatching(new RegExp(`^step 5: .*same board as step 5 of ${other} `)),
      expect.stringMatching(new RegExp(`^step 7: .*same board as step 7 of ${other} `)),
      expect.stringMatching(new RegExp(`^step 8: .*same board as step 8 of ${other} `)),
      expect.stringMatching(new RegExp(`^step 9: .*same board as step 9 of ${other} `)),
    ];

    test('are problems of a lesson, also when the other lesson is not being checked', async () => {
      const bishop = await checkLessons(['the-bishop'], files);
      expect(bishop.checked.map((each) => each.id)).toEqual(['the-bishop']);
      expect(bishop.checked[0].problems).toEqual(shared('the-rook'));
      // The one that was written first hears of it as well when it is checked.
      const rook = await checkLessons(['the-rook'], files);
      expect(rook.checked[0].problems).toEqual(shared('the-bishop'));
    });

    test('are problems of both lessons when both are checked', async () => {
      const { checked } = await checkLessons(['the-rook', 'the-bishop'], files);
      expect(checked[0].problems).toEqual(shared('the-bishop'));
      expect(checked[1].problems).toEqual(shared('the-rook'));
    });

    test('come after what is wrong with the lesson itself', async () => {
      const both = filesOf({ 'the-rook': { lesson: MISSPELT }, 'the-bishop': { lesson: TWIN } });
      expect((await checkLessons(['the-rook'], both)).checked[0].problems).toEqual([
        'step 8: "Re5" (accept) must be written "Rxe5", as chess.js writes it',
        ...shared('the-bishop'),
      ]);
    });
  });

  describe('a lesson file that is not being checked', () => {
    test('does not break the check when it cannot be loaded or exports no lesson, and is named', async () => {
      const files = filesOf({
        'the-rook': { lesson: theRook },
        'the-queen': new Error('Unexpected token (3:1)'),
        'the-king': {},
        'the-knight': { lesson: 7 },
      });
      expect(await checkLessons(['the-rook'], files)).toEqual({
        checked: [{ id: 'the-rook', lesson: theRook, problems: [], notes: [] }],
        unread: ['the-king', 'the-knight', 'the-queen'],
      });
    });

    test('is read for its boards only: what is wrong with it is its own business', async () => {
      // Half-written: no texts, no title, and one exercise on a board of the model lesson.
      const draft = {
        id: 'the-queen',
        steps: [{ type: 'select', board: { fen: '8/3P2R1/8/8/6B1/8/8/8' } }],
      };
      const files = filesOf({ 'the-rook': { lesson: theRook }, 'the-queen': { lesson: draft } });
      expect(await checkLessons(['the-rook'], files)).toEqual({
        checked: [
          {
            id: 'the-rook',
            lesson: theRook,
            problems: [expect.stringMatching(/^step 5: .*same board as step 1 of the-queen /)],
            notes: [],
          },
        ],
        unread: [],
      });
    });
  });
});

describe('formatCheck', () => {
  const REMINDER = [
    'Spelling with «ё», the address «вы», British spelling and words about the screen are checked',
    'against word lists, which catch the usual slips and not every one. Proofread the texts.',
  ];

  test('says that there are no problems, and that the word lists do not see everything', async () => {
    const check = await checkLessons(['the-rook'], filesOf({ 'the-rook': { lesson: theRook } }));
    expect(formatCheck(check)).toBe(
      ['Lesson check: the-rook', '', 'PROBLEMS: none', '', ...REMINDER].join('\n'),
    );
  });

  test('lists the problems first, each with its lesson and its step, and then the notes', async () => {
    const files = filesOf({ 'the-rook': { lesson: MISSPELT }, 'the-queen': { lesson: SHORT } });
    const check = await checkLessons(['the-rook', 'the-queen', 'no-such-lesson'], files);
    expect(formatCheck(check)).toBe(
      [
        'Lesson check: the-rook, the-queen, no-such-lesson',
        '',
        'PROBLEMS (these fail the check)',
        '  the-rook, step 8: "Re5" (accept) must be written "Rxe5", as chess.js writes it',
        '  the-queen: the file is named the-queen.ts, so the id of its lesson must be "the-queen"',
        '  no-such-lesson: there is no file src/content/lessons/data/no-such-lesson.ts',
        '',
        'NOTES (what the writing guide asks for beyond that; nothing fails on a note)',
        '  the-queen: the lesson has 5 steps; the writing guide asks for 6 to 10',
        '  the-queen: 3 of 5 steps are exercises; the writing guide asks for at least two thirds',
        '',
        ...REMINDER,
      ].join('\n'),
    );
  });

  test('sets the further lines of a problem in under its first one', async () => {
    const reason = 'Transform failed with 1 error:\nthe-rook.ts:12:4: ERROR: Unexpected "}"\n';
    const files = filesOf({ 'the-rook': new Error(reason) });
    const lines = formatCheck(await checkLessons(['the-rook'], files)).split('\n');
    expect(lines.slice(2, 5)).toEqual([
      'PROBLEMS (these fail the check)',
      '  the-rook: src/content/lessons/data/the-rook.ts cannot be loaded: Transform failed with 1 error:',
      '      the-rook.ts:12:4: ERROR: Unexpected "}"',
    ]);
  });

  test('names the lesson files whose boards could not be compared', async () => {
    const files = filesOf({
      'the-rook': { lesson: theRook },
      'the-queen': new Error('Unexpected token'),
      'the-king': {},
    });
    const lines = formatCheck(await checkLessons(['the-rook'], files)).split('\n');
    expect(lines.slice(2, 4)).toEqual([
      'PROBLEMS: none',
      '  (not compared with the boards of the-king and the-queen: their files cannot be read)',
    ]);
    const one = filesOf({ 'the-rook': { lesson: theRook }, 'the-king': {} });
    expect(formatCheck(await checkLessons(['the-rook'], one)).split('\n')[3]).toBe(
      '  (not compared with the boards of the-king: its file cannot be read)',
    );
  });

  test('says so when there is no lesson to check', async () => {
    expect(
      formatCheck(await checkLessons([], {}))
        .split('\n')
        .slice(0, 3),
    ).toEqual(['Lesson check: no lesson files', '', 'PROBLEMS: none']);
  });
});
