// @vitest-environment node
import { describe, expect, test } from 'vitest';
import { checkLessons, formatCheck, lessonIds, type LessonFiles } from './lessonCheck';
import type { Lesson, Step, Text } from './schema';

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

const text = (en: string, ru: string): Text => ({ en, ru });

// A lesson of six steps that follows every rule. Three of its exercises stand on boards
// that count as somebody's own position: steps 3, 4 and 6.
const ROOK: Lesson = {
  id: 'the-rook',
  title: text('The rook', 'Ладья'),
  summary: text('How the rook moves and captures.', 'Как ходит и как берёт ладья.'),
  steps: [
    {
      type: 'explain',
      text: text('The **rook** moves in straight lines.', '**Ладья** ходит по прямой.'),
      board: { fen: '8/8/8/8/3R4/8/8/8' },
    },
    {
      type: 'collect',
      board: { fen: '8/8/8/8/3R4/8/8/8' },
      piece: 'd4',
      targets: ['d8', 'h8'],
      maxMoves: 2,
      prompt: text('Collect both stars in two moves.', 'Соберите обе звезды за два хода.'),
      success: text(
        'The rook went up the file and then along the rank.',
        'Ладья прошла по вертикали, а потом по горизонтали.',
      ),
    },
    {
      type: 'select',
      board: { fen: '8/3P2R1/8/8/6B1/8/8/8' },
      prompt: text(
        'Select every square this rook can move to.',
        'Отметьте все поля, на которые может пойти эта ладья.',
      ),
      answer: ['g8', 'g6', 'g5', 'h7', 'f7', 'e7'],
      success: text('The pawn and the bishop block the rook.', 'Пешка и слон преграждают ей путь.'),
    },
    {
      type: 'select',
      board: { fen: '8/3p4/3n1p2/8/p2R1P1b/8/8/8' },
      prompt: text(
        'Select every black piece this rook can capture in one move.',
        'Отметьте все чёрные фигуры и пешки, которые эта ладья может взять одним ходом.',
      ),
      answer: ['d6', 'a4'],
      success: text('The rook reaches them in a straight line.', 'До них ладья доходит по прямой.'),
    },
    {
      type: 'choice',
      prompt: text('Can a rook jump over a pawn?', 'Может ли ладья перепрыгнуть через пешку?'),
      options: [text('Yes', 'Да'), text('No', 'Нет')],
      answer: 1,
      explain: text(
        'No: whatever is in its way stops the rook.',
        'Нет: всё, что стоит на пути, останавливает ладью.',
      ),
    },
    {
      type: 'move',
      board: { fen: '6k1/5ppp/8/4n3/8/8/5PPP/4R1K1 w - - 0 1' },
      prompt: text('Capture the black knight.', 'Возьмите чёрного коня.'),
      accept: ['Rxe5'],
      success: text(
        'The rook landed on the knight and took it off the board.',
        'Ладья встала на поле коня и сняла его с доски.',
      ),
    },
  ],
};

// The same lesson once more, as the lesson on the bishop: valid by itself, and its
// exercises stand on the boards of the-rook.
const TWIN: Lesson = { ...ROOK, id: 'the-bishop', title: text('The bishop', 'Слон') };

// Its first five steps and one more: valid, and with fewer exercises than the guide asks for.
const THIN: Lesson = {
  ...ROOK,
  steps: [
    ROOK.steps[0],
    { type: 'explain', text: text('It cannot jump.', 'Перепрыгивать она не умеет.') },
    ...ROOK.steps.slice(1, 4),
  ],
};

// The lesson with its capture written without the "x".
const MISSPELT: Lesson = {
  ...ROOK,
  steps: [...ROOK.steps.slice(0, 5), { ...ROOK.steps[5], accept: ['Re5'] } as Step],
};
const SPELLING = 'step 6: "Re5" (accept) must be written "Rxe5", as chess.js writes it';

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
    const files = filesOf({ 'the-rook': { lesson: ROOK } });
    expect(await checkLessons(['the-rook'], files)).toEqual({
      checked: [{ id: 'the-rook', lesson: ROOK, problems: [], notes: [] }],
      unread: [],
    });
  });

  test('gives the problems of a lesson, and the notes on it', async () => {
    const misspelt = await checkLessons(
      ['the-rook'],
      filesOf({ 'the-rook': { lesson: MISSPELT } }),
    );
    expect(misspelt.checked[0].problems).toEqual([SPELLING]);
    expect(misspelt.checked[0].notes).toEqual([]);

    const thin = await checkLessons(['the-rook'], filesOf({ 'the-rook': { lesson: THIN } }));
    expect(thin.checked[0].problems).toEqual([]);
    expect(thin.checked[0].notes).toEqual([
      'the lesson has 5 steps; the writing guide asks for 6 to 10',
      '3 of 5 steps are exercises; the writing guide asks for at least two thirds',
    ]);
  });

  test('checks the lessons in the order they are asked for', async () => {
    const files = filesOf({ 'the-bishop': { lesson: TWIN }, 'the-rook': { lesson: ROOK } });
    const { checked } = await checkLessons(['the-rook', 'no-such-lesson', 'the-bishop'], files);
    expect(checked.map((each) => each.id)).toEqual(['the-rook', 'no-such-lesson', 'the-bishop']);
  });

  test('a lesson without a file is a problem', async () => {
    const files = filesOf({ 'the-rook': { lesson: ROOK } });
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
      SPELLING,
    ]);
  });

  describe('exercises on the board of another lesson', () => {
    const files = filesOf({ 'the-rook': { lesson: ROOK }, 'the-bishop': { lesson: TWIN } });
    const shared = (other: string) => [
      expect.stringMatching(new RegExp(`^step 3: .*same board as step 3 of ${other} `)),
      expect.stringMatching(new RegExp(`^step 4: .*same board as step 4 of ${other} `)),
      expect.stringMatching(new RegExp(`^step 6: .*same board as step 6 of ${other} `)),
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
        SPELLING,
        ...shared('the-bishop'),
      ]);
    });
  });

  describe('a lesson file that is not being checked', () => {
    test('does not break the check when it cannot be loaded or exports no lesson, and is named', async () => {
      const files = filesOf({
        'the-rook': { lesson: ROOK },
        'the-queen': new Error('Unexpected token (3:1)'),
        'the-king': {},
        'the-knight': { lesson: 7 },
      });
      expect(await checkLessons(['the-rook'], files)).toEqual({
        checked: [{ id: 'the-rook', lesson: ROOK, problems: [], notes: [] }],
        unread: ['the-king', 'the-knight', 'the-queen'],
      });
    });

    test('does not break the check when loading it throws at once', async () => {
      const files: LessonFiles = {
        ...filesOf({ 'the-rook': { lesson: ROOK } }),
        './data/the-queen.ts': () => {
          throw new Error('no such module');
        },
      };
      expect((await checkLessons(['the-rook'], files)).unread).toEqual(['the-queen']);
    });

    test('is read for its boards only: what is wrong with it is its own business', async () => {
      // Half-written: no texts, no title, and one exercise on a board of the other lesson.
      const draft = {
        id: 'the-queen',
        steps: [{ type: 'select', board: { fen: '8/3P2R1/8/8/6B1/8/8/8' } }],
      };
      const files = filesOf({ 'the-rook': { lesson: ROOK }, 'the-queen': { lesson: draft } });
      expect(await checkLessons(['the-rook'], files)).toEqual({
        checked: [
          {
            id: 'the-rook',
            lesson: ROOK,
            problems: [expect.stringMatching(/^step 3: .*same board as step 1 of the-queen /)],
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
    const check = await checkLessons(['the-rook'], filesOf({ 'the-rook': { lesson: ROOK } }));
    expect(formatCheck(check)).toBe(
      ['Lesson check: the-rook', '', 'PROBLEMS: none', '', ...REMINDER].join('\n'),
    );
  });

  test('lists the problems first, each with its lesson and its step, and then the notes', async () => {
    const files = filesOf({ 'the-rook': { lesson: MISSPELT }, 'the-queen': { lesson: THIN } });
    const check = await checkLessons(['the-rook', 'the-queen', 'no-such-lesson'], files);
    expect(formatCheck(check)).toBe(
      [
        'Lesson check: the-rook, the-queen, no-such-lesson',
        '',
        'PROBLEMS (these fail the check)',
        `  the-rook, ${SPELLING}`,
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
      'the-rook': { lesson: ROOK },
      'the-queen': new Error('Unexpected token'),
      'the-king': {},
    });
    const lines = formatCheck(await checkLessons(['the-rook'], files)).split('\n');
    expect(lines.slice(2, 4)).toEqual([
      'PROBLEMS: none',
      '  (not compared with the boards of the-king and the-queen: their files cannot be read)',
    ]);
    const one = filesOf({ 'the-rook': { lesson: ROOK }, 'the-king': {} });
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
