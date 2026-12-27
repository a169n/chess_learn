// The check for lesson authors, run many times while a lesson is written:
//
//     LESSONS=the-rook,the-fork npm run lessons:check
//
// Without LESSONS it checks every lesson file. It prints, in this order:
//   1. the problems of each lesson, each with its lesson and its step: what
//      `validateLesson` finds, and the exercises that stand on a board of another
//      lesson. These, and only these, fail the check;
//   2. notes, where a lesson is outside what the writing guide asks for (`lessonNotes`);
//   3. the texts that have no Kazakh yet (missing.ts);
//   4. the engine report: what the engine the site ships thinks of every move step and
//      every line step (engineReport.ts says how to read it).
// vitest.lessons.config.ts prints all of it as it comes and adds the result.
//
// Each lesson is loaded from its own file, and a lesson file that is not asked for is
// only read for its boards: one that somebody else has left half-written cannot break
// the run (lessonCheck.ts).
import { afterAll, beforeAll, test } from 'vitest';
import { Engine } from '@/engine';
import { createNodeTransport } from '@/engine/testing';
import {
  AS_GOOD,
  REPORT_DEPTH,
  REPORT_LINES,
  analysedSteps,
  formatStepReport,
  reportOnStep,
} from './engineReport';
import { checkLessons, formatCheck, lessonIds, type LessonCheck } from './lessonCheck';
import { formatMissing } from './missing';

/** Every lesson file by its path ('./data/the-rook.ts'), with the function that loads it. */
const files = import.meta.glob<{ lesson?: unknown }>(['./data/*.ts', '!./data/*.test.ts']);

/** What a lesson with problems fails with. The problems are printed in their own list. */
function lessonProblems(id: string, count: number): Error {
  const error = new Error(`${id}: ${count} ${count === 1 ? 'problem' : 'problems'}, listed above`);
  // The reporter knows by this name that the one line is all there is to say.
  error.name = 'LessonProblems';
  return error;
}

const ids = lessonIds(process.env.LESSONS, files);
let check: LessonCheck = { checked: [], unread: [] };
let engine: Engine | undefined;

beforeAll(async () => {
  check = await checkLessons(ids, files);
  console.log(formatCheck(check));
  console.log(formatMissing(check.checked.flatMap(({ lesson }) => lesson ?? [])));
});

afterAll(() => {
  engine?.terminate();
});

for (const id of ids) {
  test(`lesson ${id}`, () => {
    const count = check.checked.find((each) => each.id === id)?.problems.length ?? 0;
    if (count > 0) throw lessonProblems(id, count);
  });
}

test('engine report', async () => {
  const lessons = check.checked.flatMap(({ id, lesson }) => {
    const steps = lesson ? analysedSteps(lesson.steps) : [];
    return steps.length > 0 ? [{ id, steps }] : [];
  });
  if (lessons.length === 0) {
    console.log('\nENGINE REPORT: there is no move step and no line step to look at');
    return;
  }

  console.log(
    [
      '',
      `ENGINE REPORT (depth ${REPORT_DEPTH}, ${REPORT_LINES} lines; it informs, and nothing fails on it)`,
      "Scores are the learner's. A move loses the chances of winning it gives away against the",
      "engine's best move, in points out of 100. A possible missing answer is a move that is not",
      `accepted and loses less than ${AS_GOOD} points. Where the best move mates it must mate as fast as`,
      'well, unless the step accepts a slower mate (then as fast as that) or a move without one.',
    ].join('\n'),
  );
  engine = await Engine.create({ transport: createNodeTransport() });
  for (const { id, steps } of lessons) {
    for (const { number, step } of steps) {
      console.log(`\n${formatStepReport(id, await reportOnStep(engine, step, number))}`);
    }
  }
});
