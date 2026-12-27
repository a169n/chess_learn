// @vitest-environment node
import { describe, expect, test } from 'vitest';
import { Engine } from '@/engine';
import { createFakeTransport, type FakeTransport } from '@/engine/testing';
import { analysedSteps, formatStepReport, reportOnStep, type StepReport } from './engineReport';
import type { LineStep, MoveStep, Step, Text } from './schema';

const SOME: Text = { en: 'Some text.', ru: 'Какой-то текст.' };

// White wins a knight with Rxe5. Black's king is shut in behind its pawns.
const WHITE_WINS_A_KNIGHT = '6k1/5ppp/8/4n3/8/8/5PPP/4R1K1 w - - 0 1';
const AFTER_H3 = '6k1/5ppp/8/4n3/8/7P/5PP1/4R1K1 b - - 0 1';
// Black wins a knight with Rxe4.
const BLACK_WINS_A_KNIGHT = '4r1k1/5ppp/8/8/4N3/8/5PPP/6K1 b - - 0 1';
// Either rook mates on the last rank.
const TWO_MATES = '6k1/5ppp/8/8/8/8/5PPP/3RR1K1 w - - 0 1';
// King and rook mate in two: 1. Kg6 Kg8 (forced) 2. Ra8#.
const MATE_IN_TWO = '7k/R7/5K2/8/8/8/8/8 w - - 0 1';
const MATE_IN_ONE = '6k1/R7/6K1/8/8/8/8/8 w - - 2 2';
// After 1. Ra7 Black could mate on e1.
const LOOSE_BACK_RANK = '4r1k1/8/8/8/8/8/6PP/R6K w - - 0 1';
const AFTER_RA7 = '4r1k1/R7/8/8/8/8/6PP/7K b - - 1 1';
const AFTER_RA7_KF8 = '4rk2/R7/8/8/8/8/6PP/7K w - - 2 2';
// Qf7 would be stalemate.
const STALEMATE_TRAP = '7k/8/8/5Q2/8/8/8/6K1 w - - 0 1';
// White wins the queen with the knight or with the queen, and mates in two with Qd8+.
const QUEEN_OR_MATE = '2r3k1/5ppp/q7/8/1N6/3Q4/5PPP/3R2K1 w - - 0 1';

function moveStep(fen: string, fields: Partial<MoveStep> = {}): MoveStep {
  return { type: 'move', board: { fen }, prompt: SOME, accept: [], success: SOME, ...fields };
}

function lineStep(fen: string, moves: string[]): LineStep {
  return { type: 'line', board: { fen }, prompt: SOME, moves, success: SOME };
}

/**
 * What a scripted engine knows: for each position its lines, best first, each a move in
 * UCI and its score as the engine prints it, from the side to move ('cp 700', 'mate 1').
 */
type Book = Record<string, [move: string, score: string][]>;

/** An engine that answers from the book, with as many lines as it is asked for. */
function engineWith(book: Book): { engine: Promise<Engine>; transport: FakeTransport } {
  let fen = '';
  let multipv = 1;
  const transport = createFakeTransport((command) => {
    if (command.startsWith('position fen ')) fen = command.slice('position fen '.length);
    const option = /^setoption name MultiPV value (\d+)$/.exec(command);
    if (option) multipv = Number(option[1]);
    if (!command.startsWith('go')) return undefined;
    if (!Object.hasOwn(book, fen)) throw new Error(`The test has no lines for ${fen}`);
    const depth = /depth (\d+)/.exec(command)?.[1] ?? '?';
    return [
      ...book[fen]
        .slice(0, multipv)
        .map(
          ([move, score], index) =>
            `info depth ${depth} multipv ${index + 1} score ${score} pv ${move}`,
        ),
      `bestmove ${book[fen][0]?.[0] ?? '(none)'}`,
    ];
  });
  return { engine: Engine.create({ transport }), transport };
}

/** The searches an engine was asked for: the position, the number of lines and the depth. */
function searches(transport: FakeTransport): string[] {
  const asked: string[] = [];
  let fen = '';
  let multipv = '';
  for (const command of transport.sent) {
    if (command.startsWith('position fen ')) fen = command.slice('position fen '.length);
    if (command.startsWith('setoption name MultiPV value ')) multipv = command.split(' ').at(-1)!;
    if (command.startsWith('go')) asked.push(`${fen} | ${multipv} lines | ${command}`);
  }
  return asked;
}

const KNIGHT_LINES: Book = {
  [WHITE_WINS_A_KNIGHT]: [
    ['e1e5', 'cp 700'],
    ['e1e4', 'cp 650'],
    ['e1e3', 'cp 620'],
    ['g1f1', 'cp 100'],
    ['e1d1', 'cp 0'],
  ],
};

describe('analysedSteps', () => {
  test('are the steps in which the learner plays by the rules: move and line', () => {
    const steps: Step[] = [
      { type: 'explain', text: SOME },
      moveStep(WHITE_WINS_A_KNIGHT, { accept: ['Rxe5'] }),
      {
        type: 'select',
        board: { fen: '8/8/8/8/3R4/8/8/8' },
        prompt: SOME,
        answer: ['d8'],
        success: SOME,
      },
      lineStep(MATE_IN_TWO, ['Kg6', 'Kg8', 'Ra8#']),
    ];
    expect(analysedSteps(steps)).toEqual([
      { number: 2, step: steps[1] },
      { number: 4, step: steps[3] },
    ]);
  });

  test('are none for steps that are missing or broken', () => {
    expect(analysedSteps(undefined as unknown as Step[])).toEqual([]);
    expect(analysedSteps([null, 7, { type: 'move' }] as unknown as Step[])).toEqual([
      { number: 3, step: { type: 'move' } },
    ]);
  });
});

describe('reportOnStep: a move step', () => {
  test('gives the best move, the loss of each accepted move and the answers that may be missing', async () => {
    const { engine, transport } = engineWith(KNIGHT_LINES);
    const step = moveStep(WHITE_WINS_A_KNIGHT, {
      accept: ['Rxe5'],
      wrong: [{ move: 'Re4', text: SOME }],
    });

    const report = await reportOnStep(await engine, step, 8);

    expect(report).toEqual({
      step: 8,
      type: 'move',
      positions: [
        {
          fen: WHITE_WINS_A_KNIGHT,
          toMove: 'w',
          best: { san: 'Rxe5', score: '+7.0', loss: 0 },
          accepted: [{ san: 'Rxe5', score: '+7.0', loss: 0, byAnyMate: false, matesLater: false }],
          missing: [
            {
              san: 'Re4',
              score: '+6.5',
              loss: expect.closeTo(1.3078, 3),
              listedWrong: true,
              matesLater: false,
            },
            {
              san: 'Re3',
              score: '+6.2',
              loss: expect.closeTo(2.1947, 3),
              listedWrong: false,
              matesLater: false,
            },
          ],
          more: false,
        },
      ],
    });
    expect(searches(transport)).toEqual([`${WHITE_WINS_A_KNIGHT} | 5 lines | go depth 14`]);
  });

  test('a move that loses 3 points or more is not a missing answer', async () => {
    const { engine } = engineWith({
      [BLACK_WINS_A_KNIGHT]: [
        ['e8e4', 'cp 300'],
        ['e8e5', 'cp 250'],
        ['g8f8', 'cp 100'],
      ],
    });
    const step = moveStep(BLACK_WINS_A_KNIGHT, { accept: ['Rxe4'] });

    const [position] = (await reportOnStep(await engine, step, 1)).positions;

    // 3.6 points separate the two rook moves.
    expect(position.missing).toEqual([]);
  });

  test('scores and losses are the learner’s, also when the learner plays Black', async () => {
    const { engine } = engineWith({
      [BLACK_WINS_A_KNIGHT]: [
        ['e8e4', 'cp 300'],
        ['e8e5', 'cp 250'],
        ['g8f8', 'cp 100'],
      ],
    });
    const step = moveStep(BLACK_WINS_A_KNIGHT, { accept: ['Re5'] });

    const [position] = (await reportOnStep(await engine, step, 1)).positions;

    expect(position.toMove).toBe('b');
    expect(position.best).toEqual({ san: 'Rxe4', score: '+3.0', loss: 0 });
    expect(position.accepted).toEqual([
      {
        san: 'Re5',
        score: '+2.5',
        loss: expect.closeTo(3.5977, 3),
        byAnyMate: false,
        matesLater: false,
      },
    ]);
    // The best move is not accepted: that is the first answer that may be missing.
    expect(position.missing).toEqual([
      { san: 'Rxe4', score: '+3.0', loss: 0, listedWrong: false, matesLater: false },
    ]);
  });

  test('an accepted move outside the engine’s lines is searched by itself, one move deeper in', async () => {
    const { engine, transport } = engineWith({
      ...KNIGHT_LINES,
      // Black to move after h3, a pawn worse: the engine prints Black's score.
      [AFTER_H3]: [['g8f8', 'cp -100']],
    });
    const step = moveStep(WHITE_WINS_A_KNIGHT, { accept: ['Rxe5', 'h3'] });

    const [position] = (await reportOnStep(await engine, step, 1)).positions;

    expect(position.accepted).toEqual([
      { san: 'Rxe5', score: '+7.0', loss: 0, byAnyMate: false, matesLater: false },
      {
        san: 'h3',
        score: '+1.0',
        loss: expect.closeTo(33.8371, 3),
        byAnyMate: false,
        matesLater: false,
      },
    ]);
    expect(searches(transport)).toEqual([
      `${WHITE_WINS_A_KNIGHT} | 5 lines | go depth 14`,
      `${AFTER_H3} | 1 lines | go depth 13`,
    ]);
  });

  test('a forced mate found one move deeper in is counted from the learner’s move', async () => {
    const mateFollows = engineWith({ ...KNIGHT_LINES, [AFTER_H3]: [['g8f8', 'mate -2']] });
    const step = moveStep(WHITE_WINS_A_KNIGHT, { accept: ['h3'] });
    const [winning] = (await reportOnStep(await mateFollows.engine, step, 1)).positions;
    // Black is mated in two after h3: three moves from where the learner stands.
    expect(winning.accepted).toEqual([
      { san: 'h3', score: 'M3', loss: 0, byAnyMate: false, matesLater: false },
    ]);

    const mateThreatens = engineWith({ ...KNIGHT_LINES, [AFTER_H3]: [['e5f3', 'mate 1']] });
    const [losing] = (await reportOnStep(await mateThreatens.engine, step, 1)).positions;
    expect(losing.accepted).toEqual([
      {
        san: 'h3',
        score: '-M1',
        loss: expect.closeTo(92.9397, 3),
        byAnyMate: false,
        matesLater: false,
      },
    ]);
  });

  test('an accepted move that ends the game is rated without the engine', async () => {
    // The engine's lines leave the mate out, as no engine would: the move is rated all the same.
    const mate = engineWith({ [TWO_MATES]: [['g1f1', 'cp 900']] });
    const mating = moveStep(TWO_MATES, { accept: ['Rd8#'] });
    const [won] = (await reportOnStep(await mate.engine, mating, 1)).positions;
    expect(won.accepted).toEqual([
      { san: 'Rd8#', score: 'M1', loss: 0, byAnyMate: false, matesLater: false },
    ]);
    expect(searches(mate.transport)).toHaveLength(1);

    const stalemate = engineWith({ [STALEMATE_TRAP]: [['f5f8', 'mate 1']] });
    const trap = moveStep(STALEMATE_TRAP, { accept: ['Qf7'] });
    const [drawn] = (await reportOnStep(await stalemate.engine, trap, 1)).positions;
    expect(drawn.accepted).toEqual([
      { san: 'Qf7', score: '0.0', loss: 50, byAnyMate: false, matesLater: false },
    ]);
    expect(searches(stalemate.transport)).toHaveLength(1);
  });

  test('with anyMate every checkmate among the lines is accepted', async () => {
    const lines: Book = {
      [TWO_MATES]: [
        ['d1d8', 'mate 1'],
        ['e1e8', 'mate 1'],
        ['g1f1', 'cp 900'],
      ],
    };
    const withAnyMate = moveStep(TWO_MATES, { accept: ['Rd8#'], anyMate: true });
    const [accepting] = (await reportOnStep(await engineWith(lines).engine, withAnyMate, 1))
      .positions;
    expect(accepting.accepted).toEqual([
      { san: 'Rd8#', score: 'M1', loss: 0, byAnyMate: false, matesLater: false },
      { san: 'Re8#', score: 'M1', loss: 0, byAnyMate: true, matesLater: false },
    ]);
    expect(accepting.missing).toEqual([]);

    const without = moveStep(TWO_MATES, { accept: ['Rd8#'] });
    const [refusing] = (await reportOnStep(await engineWith(lines).engine, without, 1)).positions;
    expect(refusing.accepted).toEqual([
      { san: 'Rd8#', score: 'M1', loss: 0, byAnyMate: false, matesLater: false },
    ]);
    expect(refusing.missing).toEqual([
      { san: 'Re8#', score: 'M1', loss: 0, listedWrong: false, matesLater: false },
    ]);
  });

  test('a slower mate, or no mate at all, is not as good as a mate', async () => {
    const lines: Book = {
      [TWO_MATES]: [
        ['d1d8', 'mate 1'],
        ['e1e8', 'mate 1'],
        ['g1h1', 'mate 2'],
        ['g1f1', 'mate 3'],
        // Ten pawns up: in chances of winning that is next to a forced mate.
        ['h2h3', 'cp 2000'],
      ],
    };
    const fastest = moveStep(TWO_MATES, { accept: ['Rd8#'] });
    const [position] = (await reportOnStep(await engineWith(lines).engine, fastest, 1)).positions;
    // Only the other mate in one answers the exercise as well.
    expect(position.missing).toEqual([
      { san: 'Re8#', score: 'M1', loss: 0, listedWrong: false, matesLater: false },
    ]);
    expect(position.more).toBe(false);
  });

  test('says of an accepted move when the best move mates sooner', async () => {
    const lines: Book = {
      [TWO_MATES]: [
        ['d1d8', 'mate 1'],
        ['g1h1', 'mate 2'],
        ['h2h3', 'cp 2000'],
      ],
    };
    const slow = moveStep(TWO_MATES, { accept: ['Kh1', 'h3', 'Rd8#'] });
    const [position] = (await reportOnStep(await engineWith(lines).engine, slow, 1)).positions;
    expect(position.accepted).toEqual([
      { san: 'Kh1', score: 'M2', loss: 0, byAnyMate: false, matesLater: true },
      {
        san: 'h3',
        score: '+20.0',
        loss: expect.closeTo(2.4553, 3),
        byAnyMate: false,
        matesLater: true,
      },
      { san: 'Rd8#', score: 'M1', loss: 0, byAnyMate: false, matesLater: false },
    ]);
    expect(position.missing).toEqual([]);
  });

  test('where the step accepts a move without a mate, the other moves that win as surely may be missing', async () => {
    // The step asks for the queen and its author did not see the mate. A learner who
    // takes the queen with the queen has done what the step's own answer does.
    const lines: Book = {
      [QUEEN_OR_MATE]: [
        ['d3d8', 'mate 2'],
        ['d3a6', 'cp 990'],
        ['b4a6', 'cp 960'],
        ['d3d7', 'cp 620'],
        ['d3d5', 'cp 600'],
      ],
    };
    const step = moveStep(QUEEN_OR_MATE, { accept: ['Nxa6'] });
    const [position] = (await reportOnStep(await engineWith(lines).engine, step, 1)).positions;
    expect(position.best).toEqual({ san: 'Qd8+', score: 'M2', loss: 0 });
    expect(position.accepted).toEqual([
      {
        san: 'Nxa6',
        score: '+9.6',
        loss: expect.closeTo(2.8338, 3),
        byAnyMate: false,
        matesLater: true,
      },
    ]);
    expect(position.missing).toEqual([
      { san: 'Qd8+', score: 'M2', loss: 0, listedWrong: false, matesLater: false },
      {
        san: 'Qxa6',
        score: '+9.9',
        loss: expect.closeTo(2.545, 3),
        listedWrong: false,
        matesLater: true,
      },
    ]);
    expect(position.more).toBe(false);
  });

  test('where the step accepts a slower mate, a move has to mate as fast as that one', async () => {
    const lines: Book = {
      [TWO_MATES]: [
        ['d1d8', 'mate 1'],
        ['e1e8', 'mate 1'],
        ['g1h1', 'mate 2'],
        ['g1f1', 'mate 2'],
        ['h2h3', 'mate 3'],
      ],
    };
    const slow = moveStep(TWO_MATES, { accept: ['Kh1'] });
    const [position] = (await reportOnStep(await engineWith(lines).engine, slow, 1)).positions;
    expect(position.accepted).toEqual([
      { san: 'Kh1', score: 'M2', loss: 0, byAnyMate: false, matesLater: true },
    ]);
    // The mates in one and the other mate in two, but not the mate in three.
    expect(position.missing).toEqual([
      { san: 'Rd8#', score: 'M1', loss: 0, listedWrong: false, matesLater: false },
      { san: 'Re8#', score: 'M1', loss: 0, listedWrong: false, matesLater: false },
      { san: 'Kf1', score: 'M2', loss: 0, listedWrong: false, matesLater: true },
    ]);
    expect(position.more).toBe(false);
  });

  test('an accepted move that loses 3 points or more does not make slower moves answers', async () => {
    const lines: Book = {
      [TWO_MATES]: [
        ['d1d8', 'mate 1'],
        ['e1e8', 'mate 1'],
        ['g1h1', 'mate 2'],
        // Nine pawns up: 3.5 points short of a forced mate.
        ['g1f1', 'cp 900'],
        ['h2h3', 'cp 890'],
      ],
    };
    const odd = moveStep(TWO_MATES, { accept: ['Kf1'] });
    const [position] = (await reportOnStep(await engineWith(lines).engine, odd, 1)).positions;
    expect(position.accepted).toEqual([
      {
        san: 'Kf1',
        score: '+9.0',
        loss: expect.closeTo(3.5098, 3),
        byAnyMate: false,
        matesLater: false,
      },
    ]);
    expect(position.missing.map((move) => move.san)).toEqual(['Rd8#', 'Re8#']);
  });

  test('says that more moves may be answers when all five lines reach what the step accepts', async () => {
    const lines: Book = {
      [QUEEN_OR_MATE]: [
        ['d3d8', 'mate 2'],
        ['d3a6', 'cp 990'],
        ['b4a6', 'cp 960'],
        // Both within 3 points of the mate, as the accepted capture is.
        ['d3d7', 'cp 955'],
        ['d3d5', 'cp 952'],
      ],
    };
    const step = moveStep(QUEEN_OR_MATE, { accept: ['Nxa6'] });
    const [position] = (await reportOnStep(await engineWith(lines).engine, step, 1)).positions;
    expect(position.missing.map((move) => move.san)).toEqual(['Qd8+', 'Qxa6', 'Qd7', 'Qd5']);
    expect(position.more).toBe(true);
  });

  test('when every move loses to a forced mate, only the moves that hold out as long are as good', async () => {
    const lost: Book = {
      [WHITE_WINS_A_KNIGHT]: [
        ['e1e5', 'mate -5'],
        ['e1e4', 'mate -5'],
        ['e1e3', 'mate -3'],
        ['g1f1', 'mate -1'],
      ],
    };
    const step = moveStep(WHITE_WINS_A_KNIGHT, { accept: ['Rxe5'] });
    const [position] = (await reportOnStep(await engineWith(lost).engine, step, 1)).positions;
    expect(position.best).toEqual({ san: 'Rxe5', score: '-M5', loss: 0 });
    expect(position.missing).toEqual([
      { san: 'Re4', score: '-M5', loss: 0, listedWrong: false, matesLater: false },
    ]);
  });

  test('says when all five lines are as good as the best and the position has more moves', async () => {
    const close = engineWith({
      [WHITE_WINS_A_KNIGHT]: [
        ['e1e5', 'cp 60'],
        ['e1e4', 'cp 50'],
        ['e1e3', 'cp 40'],
        ['g1f1', 'cp 35'],
        ['e1d1', 'cp 30'],
      ],
    });
    const step = moveStep(WHITE_WINS_A_KNIGHT, { accept: ['Rxe5'] });
    const [position] = (await reportOnStep(await close.engine, step, 1)).positions;
    expect(position.missing.map((move) => move.san)).toEqual(['Re4', 'Re3', 'Kf1', 'Rd1']);
    expect(position.more).toBe(true);
  });

  test('does not say so when the five lines are all the moves there are', async () => {
    // A king on the edge of the board has five moves.
    const bareKings = '7k/8/8/8/8/8/8/4K3 w - - 0 1';
    const five = engineWith({
      [bareKings]: [
        ['e1e2', 'cp 0'],
        ['e1d2', 'cp 0'],
        ['e1f2', 'cp 0'],
        ['e1d1', 'cp 0'],
        ['e1f1', 'cp 0'],
      ],
    });
    const step = moveStep(bareKings, { accept: ['Ke2'] });
    const [position] = (await reportOnStep(await five.engine, step, 1)).positions;
    expect(position.missing.map((move) => move.san)).toEqual(['Kd2', 'Kf2', 'Kd1', 'Kf1']);
    expect(position.more).toBe(false);
  });

  test('fails when the engine has no line for a position that has moves', async () => {
    const mute = engineWith({ [WHITE_WINS_A_KNIGHT]: [] });
    const step = moveStep(WHITE_WINS_A_KNIGHT, { accept: ['Rxe5'] });
    await expect(reportOnStep(await mute.engine, step, 1)).rejects.toThrow(/no line of play/);
  });

  test('sends the engine the position as the chess core writes it', async () => {
    // "KQkq" though nobody can castle: the engine would read rights into it.
    const written = '6k1/5ppp/8/4n3/8/8/5PPP/4R1K1 w KQkq - 0 1';
    const { engine, transport } = engineWith(KNIGHT_LINES);
    const report = await reportOnStep(await engine, moveStep(written, { accept: ['Rxe5'] }), 1);
    expect(report.positions[0].fen).toBe(WHITE_WINS_A_KNIGHT);
    expect(searches(transport)).toEqual([`${WHITE_WINS_A_KNIGHT} | 5 lines | go depth 14`]);
  });

  test('begins every search with a new game, so that a report does not depend on what was searched before', async () => {
    const { engine, transport } = engineWith({
      ...KNIGHT_LINES,
      [AFTER_H3]: [['g8f8', 'cp -100']],
    });
    await reportOnStep(await engine, moveStep(WHITE_WINS_A_KNIGHT, { accept: ['h3'] }), 1);
    const order = transport.sent.filter((command) => /^(ucinewgame|go)/.test(command));
    expect(order).toEqual(['ucinewgame', 'go depth 14', 'ucinewgame', 'go depth 13']);
  });
});

describe('reportOnStep: a step that is not sound', () => {
  test.each([
    [
      'a board that is not a legal position',
      moveStep('8/8/8/8/3R4/8/8/8 w - - 0 1', { accept: ['Rd8'] }),
    ],
    ['a board that cannot be read', moveStep('not a board', { accept: ['Rd8'] })],
    ['no board at all', { ...moveStep(WHITE_WINS_A_KNIGHT), board: undefined } as unknown as Step],
    [
      'an accepted move that is not legal',
      moveStep(WHITE_WINS_A_KNIGHT, { accept: ['Rxe5', 'Re8'] }),
    ],
    [
      'an accepted move that is written otherwise',
      moveStep(WHITE_WINS_A_KNIGHT, { accept: ['Re5'] }),
    ],
    ['no accepted move', moveStep(WHITE_WINS_A_KNIGHT, { accept: [] })],
    ['a line with a move that is not legal', lineStep(MATE_IN_TWO, ['Kg6', 'Kh7', 'Ra8#'])],
    ['a line with a move that is written otherwise', lineStep(MATE_IN_TWO, ['Kg6', 'Kg8', 'Ra8'])],
    ['a line without moves', lineStep(MATE_IN_TWO, [])],
  ])('with %s is left alone: nothing is sent to the engine', async (_what, step) => {
    const { engine, transport } = engineWith({});
    const report = await reportOnStep(await engine, step, 3);
    expect(report).toEqual({
      step: 3,
      type: step.type,
      positions: [],
      skipped: expect.stringMatching(/\S/),
    });
    expect(transport.sent.filter((command) => command.startsWith('position'))).toEqual([]);
  });
});

describe('reportOnStep: a line step', () => {
  test('reports on every move of the learner and on every reply', async () => {
    const { engine, transport } = engineWith({
      [MATE_IN_TWO]: [
        ['f6g6', 'mate 2'],
        ['a7a8', 'cp 500'],
      ],
      [MATE_IN_ONE]: [['a7a8', 'mate 1']],
    });
    const step = lineStep(MATE_IN_TWO, ['Kg6', 'Kg8', 'Ra8#']);

    const report = await reportOnStep(await engine, step, 6);

    expect(report).toEqual({
      step: 6,
      type: 'line',
      positions: [
        {
          fen: MATE_IN_TWO,
          toMove: 'w',
          lineMove: { number: 1, of: 3 },
          best: { san: 'Kg6', score: 'M2', loss: 0 },
          accepted: [{ san: 'Kg6', score: 'M2', loss: 0, byAnyMate: false, matesLater: false }],
          missing: [],
          more: false,
          // Black has one legal move, so the engine is not asked about it.
          reply: { san: 'Kg8', forced: true, best: 'Kg8', loss: 0 },
        },
        {
          fen: MATE_IN_ONE,
          toMove: 'w',
          lineMove: { number: 3, of: 3 },
          best: { san: 'Ra8#', score: 'M1', loss: 0 },
          accepted: [{ san: 'Ra8#', score: 'M1', loss: 0, byAnyMate: false, matesLater: false }],
          missing: [],
          more: false,
        },
      ],
    });
    expect(searches(transport)).toEqual([
      `${MATE_IN_TWO} | 5 lines | go depth 14`,
      `${MATE_IN_ONE} | 5 lines | go depth 14`,
    ]);
  });

  test('says what the engine would have played in place of a reply that is not forced', async () => {
    const { engine, transport } = engineWith({
      [LOOSE_BACK_RANK]: [['a1a7', 'cp 30']],
      // Black mates on e1; the line lets the king step aside instead.
      [AFTER_RA7]: [['e8e1', 'mate 1']],
      [AFTER_RA7_KF8]: [['h2h3', 'cp 30']],
    });
    const step = lineStep(LOOSE_BACK_RANK, ['Ra7', 'Kf8', 'h3']);

    const [first, second] = (await reportOnStep(await engine, step, 1)).positions;

    // Black gave up a forced mate for a position in which White is a little better.
    expect(first.reply).toEqual({
      san: 'Kf8',
      forced: false,
      best: 'Re1#',
      loss: expect.closeTo(52.7588, 3),
    });
    expect(second.reply).toBeUndefined();
    expect(searches(transport)).toEqual([
      `${LOOSE_BACK_RANK} | 5 lines | go depth 14`,
      `${AFTER_RA7} | 1 lines | go depth 14`,
      `${AFTER_RA7_KF8} | 1 lines | go depth 13`,
      `${AFTER_RA7_KF8} | 5 lines | go depth 14`,
    ]);
  });

  test('a reply that is the engine’s own choice loses nothing', async () => {
    const { engine } = engineWith({
      [LOOSE_BACK_RANK]: [['a1a7', 'cp 30']],
      [AFTER_RA7]: [['g8f8', 'cp -30']],
      [AFTER_RA7_KF8]: [['h2h3', 'cp 30']],
    });
    const step = lineStep(LOOSE_BACK_RANK, ['Ra7', 'Kf8', 'h3']);
    const [first] = (await reportOnStep(await engine, step, 1)).positions;
    expect(first.reply).toEqual({ san: 'Kf8', forced: false, best: 'Kf8', loss: 0 });
  });
});

describe('formatStepReport', () => {
  const MOVE_REPORT: StepReport = {
    step: 8,
    type: 'move',
    positions: [
      {
        fen: WHITE_WINS_A_KNIGHT,
        toMove: 'w',
        best: { san: 'Rxe5', score: '+7.0', loss: 0 },
        accepted: [
          { san: 'Rxe5', score: '+7.0', loss: 0, byAnyMate: false, matesLater: false },
          { san: 'h3', score: '+1.0', loss: 33.8371, byAnyMate: false, matesLater: false },
        ],
        missing: [
          { san: 'Re4', score: '+6.5', loss: 1.3078, listedWrong: true, matesLater: false },
          { san: 'Re3', score: '+6.2', loss: 2.1947, listedWrong: false, matesLater: false },
        ],
        more: false,
      },
    ],
  };

  test('writes a short table for a position: the best move, the accepted moves, what may be missing', () => {
    expect(formatStepReport('the-rook', MOVE_REPORT)).toBe(
      [
        'the-rook, step 8 (move), White to move: 6k1/5ppp/8/4n3/8/8/5PPP/4R1K1 w - - 0 1',
        "  engine's best            Rxe5    +7.0",
        '  accepted                 Rxe5    +7.0   loses  0.0',
        '  accepted                 h3      +1.0   loses 33.8   <- 3 or more: is this an answer?',
        '  possible missing answer  Re4     +6.5   loses  1.3   <- has feedback as a wrong move',
        '  possible missing answer  Re3     +6.2   loses  2.2',
      ].join('\n'),
    );
  });

  test('says so when no answer is missing, and when more moves may be as good', () => {
    const [position] = MOVE_REPORT.positions;
    const none: StepReport = { ...MOVE_REPORT, positions: [{ ...position, missing: [] }] };
    expect(formatStepReport('the-rook', none).split('\n').at(-1)).toBe(
      '  possible missing answers: none',
    );
    const more: StepReport = { ...MOVE_REPORT, positions: [{ ...position, more: true }] };
    expect(formatStepReport('the-rook', more).split('\n').at(-1)).toBe(
      '  (all five lines are good enough for an answer: more moves may be)',
    );
  });

  test('marks a checkmate that anyMate accepts, and names Black when Black is to move', () => {
    const report: StepReport = {
      step: 2,
      type: 'move',
      positions: [
        {
          fen: BLACK_WINS_A_KNIGHT,
          toMove: 'b',
          best: { san: 'Re1#', score: 'M1', loss: 0 },
          accepted: [
            { san: 'Re1#', score: 'M1', loss: 0, byAnyMate: false, matesLater: false },
            { san: 'Qg2#', score: 'M1', loss: 0, byAnyMate: true, matesLater: false },
          ],
          missing: [],
          more: false,
        },
      ],
    };
    expect(formatStepReport('checkmate', report)).toBe(
      [
        'checkmate, step 2 (move), Black to move: 4r1k1/5ppp/8/8/4N3/8/5PPP/6K1 b - - 0 1',
        "  engine's best            Re1#    M1",
        '  accepted                 Re1#    M1     loses  0.0',
        '  accepted                 Qg2#    M1     loses  0.0   <- a checkmate, accepted by anyMate',
        '  possible missing answers: none',
      ].join('\n'),
    );
  });

  test('marks an accepted move that mates later than the best move', () => {
    const report: StepReport = {
      step: 3,
      type: 'move',
      positions: [
        {
          fen: TWO_MATES,
          toMove: 'w',
          best: { san: 'Rd8#', score: 'M1', loss: 0 },
          accepted: [{ san: 'Kh1', score: 'M2', loss: 0, byAnyMate: false, matesLater: true }],
          missing: [{ san: 'Rd8#', score: 'M1', loss: 0, listedWrong: false, matesLater: false }],
          more: false,
        },
      ],
    };
    expect(formatStepReport('checkmate', report).split('\n').slice(1)).toEqual([
      "  engine's best            Rd8#    M1",
      '  accepted                 Kh1     M2     loses  0.0   <- the best move mates sooner',
      '  possible missing answer  Rd8#    M1     loses  0.0',
    ]);
  });

  test('marks a possible missing answer that the best move outmates, like the accepted move it matches', () => {
    const report: StepReport = {
      step: 5,
      type: 'move',
      positions: [
        {
          fen: QUEEN_OR_MATE,
          toMove: 'w',
          best: { san: 'Qd8+', score: 'M2', loss: 0 },
          accepted: [
            { san: 'Nxa6', score: '+9.6', loss: 2.8338, byAnyMate: false, matesLater: true },
          ],
          missing: [
            { san: 'Qd8+', score: 'M2', loss: 0, listedWrong: false, matesLater: false },
            { san: 'Qxa6', score: '+9.9', loss: 2.545, listedWrong: false, matesLater: true },
            { san: 'Qd7', score: '+9.6', loss: 2.8338, listedWrong: true, matesLater: true },
          ],
          more: false,
        },
      ],
    };
    expect(formatStepReport('the-fork', report).split('\n').slice(1)).toEqual([
      "  engine's best            Qd8+    M2",
      '  accepted                 Nxa6    +9.6   loses  2.8   <- the best move mates sooner',
      '  possible missing answer  Qd8+    M2     loses  0.0',
      '  possible missing answer  Qxa6    +9.9   loses  2.5   <- the best move mates sooner',
      '  possible missing answer  Qd7     +9.6   loses  2.8   <- has feedback as a wrong move; the best move mates sooner',
    ]);
  });

  test('writes a table for each move of a line, with the reply under it', () => {
    const report: StepReport = {
      step: 6,
      type: 'line',
      positions: [
        {
          fen: MATE_IN_TWO,
          toMove: 'w',
          lineMove: { number: 1, of: 5 },
          best: { san: 'Kg6', score: 'M2', loss: 0 },
          accepted: [{ san: 'Kg6', score: 'M2', loss: 0, byAnyMate: false, matesLater: false }],
          missing: [],
          more: false,
          reply: { san: 'Kg8', forced: true, best: 'Kg8', loss: 0 },
        },
        {
          fen: LOOSE_BACK_RANK,
          toMove: 'w',
          lineMove: { number: 3, of: 5 },
          best: { san: 'Ra7', score: '+0.3', loss: 0 },
          accepted: [{ san: 'Ra7', score: '+0.3', loss: 0, byAnyMate: false, matesLater: false }],
          missing: [],
          more: false,
          reply: { san: 'Kf8', forced: false, best: 'Re1#', loss: 52.7588 },
        },
      ],
    };
    expect(formatStepReport('rook-mate', report)).toBe(
      [
        'rook-mate, step 6 (line), move 1 of 5, White to move: 7k/R7/5K2/8/8/8/8/8 w - - 0 1',
        "  engine's best            Kg6     M2",
        '  accepted                 Kg6     M2     loses  0.0',
        '  possible missing answers: none',
        '  the reply, move 2        Kg8     forced: the only legal move',
        '',
        'rook-mate, step 6 (line), move 3 of 5, White to move: 4r1k1/8/8/8/8/8/6PP/R6K w - - 0 1',
        "  engine's best            Ra7     +0.3",
        '  accepted                 Ra7     +0.3   loses  0.0',
        '  possible missing answers: none',
        '  the reply, move 4        Kf8     loses 52.8 against Re1#, the reply the engine would play',
      ].join('\n'),
    );
  });

  test('says of a reply the engine agrees with that it is the engine’s choice', () => {
    const report: StepReport = {
      step: 1,
      type: 'line',
      positions: [
        {
          fen: LOOSE_BACK_RANK,
          toMove: 'w',
          lineMove: { number: 1, of: 3 },
          best: { san: 'Ra7', score: '+0.3', loss: 0 },
          accepted: [{ san: 'Ra7', score: '+0.3', loss: 0, byAnyMate: false, matesLater: false }],
          missing: [],
          more: false,
          reply: { san: 'Kf8', forced: false, best: 'Kf8', loss: 0 },
        },
      ],
    };
    expect(formatStepReport('the-fork', report).split('\n').at(-1)).toBe(
      "  the reply, move 2        Kf8     the engine's choice as well",
    );
  });

  test('says why a step was left alone', () => {
    const report: StepReport = {
      step: 4,
      type: 'move',
      positions: [],
      skipped: 'its board is not a legal position',
    };
    expect(formatStepReport('the-rook', report)).toBe(
      'the-rook, step 4 (move): not analysed, because its board is not a legal position',
    );
  });
});
