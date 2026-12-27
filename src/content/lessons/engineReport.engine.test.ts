// The engine report with the engine the site ships, and the lesson check as an author
// runs it: `npm run test:engine`.
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { afterAll, beforeAll, describe, expect, test } from 'vitest';
import { Engine } from '@/engine';
import { createNodeTransport } from '@/engine/testing';
import { lesson as theRook } from './data/the-rook';
import { analysedSteps, reportOnStep } from './engineReport';
import type { LineStep, MoveStep, Text } from './schema';

const SOME: Text = { en: 'Some text.', ru: 'Какой-то текст.' };

describe('the engine report, from the real engine', () => {
  let engine: Engine;

  beforeAll(async () => {
    engine = await Engine.create({ transport: createNodeTransport() });
  });

  afterAll(() => {
    engine.terminate();
  });

  test('finds the capture of the model lesson to be its only good move', async () => {
    const [{ number, step }] = analysedSteps(theRook.steps);

    const report = await reportOnStep(engine, step, number);

    expect(report.skipped).toBeUndefined();
    const [position] = report.positions;
    expect(position.best.san).toBe('Rxe5');
    expect(position.accepted).toEqual([
      { san: 'Rxe5', score: position.best.score, loss: 0, byAnyMate: false, matesLater: false },
    ]);
    expect(position.missing).toEqual([]);
  });

  test('scores a position for the learner who plays Black', async () => {
    // Black mates on the first rank. The step accepts a quiet rook move instead, which
    // leaves Black a rook up.
    const step: MoveStep = {
      type: 'move',
      board: { fen: 'r5k1/5ppp/8/8/8/8/1P3PPP/6K1 b - - 0 1', orientation: 'black' },
      prompt: SOME,
      accept: ['Ra2'],
      success: SOME,
    };

    const [position] = (await reportOnStep(engine, step, 1)).positions;

    expect(position.toMove).toBe('b');
    expect(position.best).toEqual({ san: 'Ra1#', score: 'M1', loss: 0 });
    // Black is winning after the quiet move too, so its score is above zero.
    expect(position.accepted.map((move) => move.san)).toEqual(['Ra2']);
    expect(position.accepted[0].score).toMatch(/^(\+\d|M\d)/);
    // The mate is the answer the step misses.
    expect(position.missing).toEqual([
      { san: 'Ra1#', score: 'M1', loss: 0, listedWrong: false, matesLater: false },
    ]);
  });

  test('lists a plain winning move that is as good as the accepted one, where the best move mates', async () => {
    // White mates in two with Qd8+. The step asks for the black queen and accepts the
    // capture with the knight; the capture with the queen wins as much.
    const step: MoveStep = {
      type: 'move',
      board: { fen: '2r3k1/5ppp/q7/8/1N6/3Q4/5PPP/3R2K1 w - - 0 1' },
      prompt: SOME,
      accept: ['Nxa6'],
      success: SOME,
    };

    const [position] = (await reportOnStep(engine, step, 1)).positions;

    expect(position.best).toEqual({ san: 'Qd8+', score: 'M2', loss: 0 });
    expect(position.accepted.map((move) => [move.san, move.matesLater])).toEqual([['Nxa6', true]]);
    expect(position.missing.map((move) => [move.san, move.matesLater])).toEqual([
      ['Qd8+', false],
      ['Qxa6', true],
    ]);
  });

  test('follows a line and knows a forced reply', async () => {
    const step: LineStep = {
      type: 'line',
      board: { fen: '7k/R7/5K2/8/8/8/8/8 w - - 0 1' },
      prompt: SOME,
      moves: ['Kg6', 'Kg8', 'Ra8#'],
      success: SOME,
    };

    const report = await reportOnStep(engine, step, 4);

    expect(report.positions.map((position) => position.lineMove)).toEqual([
      { number: 1, of: 3 },
      { number: 3, of: 3 },
    ]);
    const [first, last] = report.positions;
    expect(first.best).toEqual({ san: 'Kg6', score: 'M2', loss: 0 });
    // Other moves mate as well, but none as fast.
    expect(first.missing).toEqual([]);
    expect(first.reply).toEqual({ san: 'Kg8', forced: true, best: 'Kg8', loss: 0 });
    expect(last.best).toEqual({ san: 'Ra8#', score: 'M1', loss: 0 });
    expect(last.missing).toEqual([]);
  });

  test('gives the same report for a position whatever was searched before it', async () => {
    const [{ number, step }] = analysedSteps(theRook.steps);
    const before = await reportOnStep(engine, step, number);
    await engine.analyse('rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1', {
      depth: 12,
      multipv: 3,
    });
    expect(await reportOnStep(engine, step, number)).toEqual(before);
  });
});

describe('npm run lessons:check', () => {
  const root = fileURLToPath(new URL('../../../', import.meta.url));

  /** Runs the check as `LESSONS=<lessons> npm run lessons:check` does. */
  function check(lessons: string): { status: number | null; output: string } {
    const vitest = fileURLToPath(
      new URL('../../../node_modules/vitest/vitest.mjs', import.meta.url),
    );
    const child = spawnSync(
      process.execPath,
      [vitest, 'run', '--config', 'vitest.lessons.config.ts'],
      { cwd: root, env: { ...process.env, LESSONS: lessons }, encoding: 'utf8', timeout: 50_000 },
    );
    return { status: child.status, output: child.stdout + child.stderr };
  }

  test('passes for the model lesson and prints its engine report', () => {
    const { status, output } = check('the-rook');

    expect(output).toContain('Lesson check: the-rook\n\nPROBLEMS: none');
    // Printed although the check passed: Vitest's own reporters may hide this.
    expect(output).toMatch(
      /the-rook, step \d \(move\), White to move: .+\n {2}engine's best {12}Rxe5 .+\n {2}accepted {17}Rxe5 .+loses {2}0\.0\n {2}possible missing answers: none/,
    );
    expect(output.trimEnd().endsWith('RESULT: the lesson check passed.')).toBe(true);
    expect(status).toBe(0);
  });

  test('fails for a lesson that is not there, and still checks the others', () => {
    const { status, output } = check('the-rook, no-such-lesson');

    expect(output).toContain(
      'PROBLEMS (these fail the check)\n  no-such-lesson: there is no file src/content/lessons/data/no-such-lesson.ts',
    );
    expect(output).toMatch(/the-rook, step \d \(move\)/);
    expect(output.trimEnd()).toMatch(
      /RESULT: the lesson check FAILED\.\n {2}no-such-lesson: 1 problem, listed above$/,
    );
    expect(status).toBe(1);
  });
});
