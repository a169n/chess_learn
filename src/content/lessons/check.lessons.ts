// The check for lesson authors, run many times while a lesson is written:
//
//     LESSONS=the-rook,the-fork npm run lessons:check
//
// Without LESSONS it checks every lesson file. It prints, in this order:
//   1. the problems `validateLesson` finds, each with its lesson and its step: these, and
//      only these, fail the check;
//   2. notes, where a lesson is outside what the writing guide asks for (`lessonNotes`);
//   3. the engine report: what the engine the site ships thinks of every move step and
//      every line step (engineReport.ts says how to read it).
// vitest.lessons.config.ts prints all of it as it comes and adds the result.
//
// Only the lessons that are asked for are loaded, each from its own file, so a lesson
// that somebody else has left half-written cannot break the run.
import { afterAll, beforeAll, test } from 'vitest';
import { Engine } from '@/engine';
import { createNodeTransport } from '@/engine/testing';
import { LESSON_ORDER } from './curriculum';
import {
  AS_GOOD,
  REPORT_DEPTH,
  REPORT_LINES,
  analysedSteps,
  formatStepReport,
  reportOnStep,
} from './engineReport';
import type { Lesson } from './schema';
import { lessonNotes, validateLesson } from './validate';

const FOLDER = 'src/content/lessons/data';

/** Every lesson file by its path ('./data/the-rook.ts'), with the function that loads it. */
const files = import.meta.glob<{ lesson?: unknown }>(['./data/*.ts', '!./data/*.test.ts']);

/** The lessons to check: the ones LESSONS names, or else every lesson file in teaching order. */
function lessonIds(): string[] {
  const named = (process.env.LESSONS ?? '').split(/[\s,]+/).filter(Boolean);
  if (named.length > 0) return [...new Set(named)];
  const order = LESSON_ORDER.map((lesson) => lesson.id);
  // A file the curriculum does not know is checked as well, last: it has a problem to hear of.
  const place = (id: string): number => (order.includes(id) ? order.indexOf(id) : order.length);
  return Object.keys(files)
    .map((path) => path.slice('./data/'.length, -'.ts'.length))
    .sort((a, b) => place(a) - place(b) || (a < b ? -1 : 1));
}

interface Checked {
  id: string;
  /** The lesson, when its file could be loaded and exports one. */
  lesson: Lesson | null;
  problems: string[];
  notes: string[];
}

async function check(id: string): Promise<Checked> {
  const unread = (problem: string): Checked => ({
    id,
    lesson: null,
    problems: [problem],
    notes: [],
  });
  const path = `./data/${id}.ts`;
  if (!Object.hasOwn(files, path)) return unread(`there is no file ${FOLDER}/${id}.ts`);

  let lesson: unknown;
  try {
    lesson = (await files[path]()).lesson;
  } catch (error) {
    const reason = error instanceof Error ? error.message : String(error);
    return unread(`${FOLDER}/${id}.ts cannot be loaded: ${reason}`);
  }
  if (typeof lesson !== 'object' || lesson === null) {
    return unread(`${FOLDER}/${id}.ts does not export \`lesson\``);
  }

  const problems = validateLesson(lesson as Lesson);
  if ((lesson as Lesson).id !== id) {
    problems.unshift(`the file is named ${id}.ts, so the id of its lesson must be "${id}"`);
  }
  return { id, lesson: lesson as Lesson, problems, notes: lessonNotes(lesson as Lesson) };
}

/**
 * A problem or a note with its lesson: "the-rook, step 3: …" or "the-rook: …". What a
 * file that cannot be loaded says runs over several lines: they are set in under it.
 */
function told(id: string, text: string): string {
  const [first, ...rest] = text.trimEnd().split('\n');
  const line = first.startsWith('step ') ? `  ${id}, ${first}` : `  ${id}: ${first}`;
  return [line, ...rest.map((more) => `      ${more}`)].join('\n');
}

/** What a lesson with problems fails with. The problems are printed in their own list. */
function lessonProblems(id: string, count: number): Error {
  const error = new Error(`${id}: ${count} ${count === 1 ? 'problem' : 'problems'}, listed above`);
  // The reporter knows by this name that the one line is all there is to say.
  error.name = 'LessonProblems';
  return error;
}

const ids = lessonIds();
const checked: Checked[] = [];
let engine: Engine | undefined;

beforeAll(async () => {
  for (const id of ids) checked.push(await check(id));

  const problems = checked.flatMap((each) => each.problems.map((text) => told(each.id, text)));
  const notes = checked.flatMap((each) => each.notes.map((text) => told(each.id, text)));
  const lines = [
    ids.length > 0 ? `Lesson check: ${ids.join(', ')}` : 'Lesson check: no lesson files',
    '',
    ...(problems.length > 0
      ? ['PROBLEMS (these fail the check)', ...problems]
      : ['PROBLEMS: none']),
  ];
  if (notes.length > 0) {
    lines.push('', 'NOTES (what the writing guide asks for beyond that; nothing fails on a note)');
    lines.push(...notes);
  }
  console.log(lines.join('\n'));
});

afterAll(() => {
  engine?.terminate();
});

for (const id of ids) {
  test(`lesson ${id}`, () => {
    const count = checked.find((each) => each.id === id)?.problems.length ?? 0;
    if (count > 0) throw lessonProblems(id, count);
  });
}

test('engine report', async () => {
  const lessons = checked.flatMap(({ id, lesson }) => {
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
