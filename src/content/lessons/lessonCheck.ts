// What `npm run lessons:check` finds out about lessons before it asks the engine: which
// lessons to check, their problems and notes, and the text that tells an author of them.
// check.lessons.ts runs this with the real lesson files; it is not part of the site.
//
// Each lesson is loaded from its own file. A lesson file that is not being checked is
// loaded too, for one thing only: no two lessons set an exercise on the same board, and
// that shows only when a lesson is held against the others. Such a file may be
// half-written or broken: then it is passed over and named, and the check goes on.
import { LESSON_ORDER } from './curriculum';
import type { Lesson } from './schema';
import { lessonNotes, sharedBoards, validateLesson } from './validate';

/**
 * Every lesson file by its path ('./data/the-rook.ts'), with the function that loads it:
 * what `import.meta.glob` gives for the files in ./data.
 */
export type LessonFiles = Record<string, () => Promise<{ lesson?: unknown }>>;

/** What the check found out about one lesson. */
export interface Checked {
  id: string;
  /** The lesson, when its file could be loaded and exports one. */
  lesson: Lesson | null;
  /** What fails the check, in the words of `validateLesson`: "step 3: …" or "…". */
  problems: string[];
  /** Where the lesson is outside what the writing guide asks for (`lessonNotes`). */
  notes: string[];
}

export interface LessonCheck {
  /** The lessons that were asked for, in that order. */
  checked: Checked[];
  /**
   * The ids of lesson files that were not asked for and cannot be read, in the order of
   * the alphabet: the boards of the checked lessons were not compared with theirs.
   */
  unread: string[];
}

const FOLDER = 'src/content/lessons/data';
const PREFIX = './data/';
const SUFFIX = '.ts';

function pathOf(id: string): string {
  return PREFIX + id + SUFFIX;
}

function idOf(path: string): string {
  return path.slice(PREFIX.length, -SUFFIX.length);
}

/**
 * The lessons to check: the ones `named` lists (the LESSONS variable, ids parted by
 * commas or spaces), or else every lesson file in teaching order.
 */
export function lessonIds(named: string | undefined, files: LessonFiles): string[] {
  const names = (named ?? '').split(/[\s,]+/).filter(Boolean);
  if (names.length > 0) return [...new Set(names)];
  const order = LESSON_ORDER.map((lesson) => lesson.id);
  // A file the curriculum does not know is checked as well, last: it has a problem to hear of.
  const place = (id: string): number => (order.includes(id) ? order.indexOf(id) : order.length);
  return Object.keys(files)
    .map(idOf)
    .sort((a, b) => place(a) - place(b) || (a < b ? -1 : 1));
}

/** What a lesson file exports as `lesson`; throws what loading the file throws. */
async function load(files: LessonFiles, id: string): Promise<unknown> {
  return (await files[pathOf(id)]()).lesson;
}

function isLesson(value: unknown): value is Lesson {
  return typeof value === 'object' && value !== null;
}

/** Checks one lesson by itself. */
async function checkOne(id: string, files: LessonFiles): Promise<Checked> {
  const unread = (problem: string): Checked => ({
    id,
    lesson: null,
    problems: [problem],
    notes: [],
  });
  if (!Object.hasOwn(files, pathOf(id))) return unread(`there is no file ${FOLDER}/${id}.ts`);

  let lesson: unknown;
  try {
    lesson = await load(files, id);
  } catch (error) {
    const reason = error instanceof Error ? error.message : String(error);
    return unread(`${FOLDER}/${id}.ts cannot be loaded: ${reason}`);
  }
  if (!isLesson(lesson)) return unread(`${FOLDER}/${id}.ts does not export \`lesson\``);

  const problems = validateLesson(lesson);
  if (lesson.id !== id) {
    problems.unshift(`the file is named ${id}.ts, so the id of its lesson must be "${id}"`);
  }
  return { id, lesson, problems, notes: lessonNotes(lesson) };
}

/**
 * Checks the lessons with these ids, each from its own file among `files`: what
 * `validateLesson` and `lessonNotes` say of it, and which of its exercises stand on the
 * board of an exercise in another lesson file, whether that one is being checked or not.
 * Never throws for what a lesson file holds or fails to hold.
 */
export async function checkLessons(ids: string[], files: LessonFiles): Promise<LessonCheck> {
  const checked: Checked[] = [];
  for (const id of ids) checked.push(await checkOne(id, files));

  // The other lesson files, for their boards alone. One that cannot be loaded, or exports
  // no lesson, is somebody's unfinished work: it is passed over.
  const rest = Object.keys(files)
    .map(idOf)
    .filter((id) => !ids.includes(id))
    .sort();
  const exported = await Promise.all(
    rest.map((id) =>
      load(files, id).then(
        (lesson) => lesson,
        () => undefined,
      ),
    ),
  );
  const others = exported.filter(isLesson);
  const unread = rest.filter((_id, index) => !isLesson(exported[index]));

  const lessons = [...checked.flatMap((each) => each.lesson ?? []), ...others];
  for (const each of checked) {
    if (each.lesson) each.problems.push(...sharedBoards(each.lesson, lessons));
  }
  return { checked, unread };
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

/** 'a', 'a and b', 'a, b and c'. */
function listed(names: string[]): string {
  return names.length < 2
    ? names.join('')
    : `${names.slice(0, -1).join(', ')} and ${names[names.length - 1]}`;
}

/**
 * What the check tells an author before the engine report: the problems first, each with
 * its lesson and its step, then the notes, then what the check cannot see.
 */
export function formatCheck({ checked, unread }: LessonCheck): string {
  const problems = checked.flatMap((each) => each.problems.map((text) => told(each.id, text)));
  const notes = checked.flatMap((each) => each.notes.map((text) => told(each.id, text)));
  const ids = checked.map((each) => each.id);
  const lines = [
    ids.length > 0 ? `Lesson check: ${ids.join(', ')}` : 'Lesson check: no lesson files',
    '',
    ...(problems.length > 0
      ? ['PROBLEMS (these fail the check)', ...problems]
      : ['PROBLEMS: none']),
  ];
  if (unread.length > 0) {
    const theirs = unread.length === 1 ? 'its file' : 'their files';
    lines.push(`  (not compared with the boards of ${listed(unread)}: ${theirs} cannot be read)`);
  }
  if (notes.length > 0) {
    lines.push('', 'NOTES (what the writing guide asks for beyond that; nothing fails on a note)');
    lines.push(...notes);
  }
  // A check that finds nothing reads as if everything had been looked at.
  lines.push(
    '',
    'Spelling with «ё», the address «вы», British spelling and words about the screen are checked',
    'against word lists, which catch the usual slips and not every one. Proofread the texts.',
  );
  return lines.join('\n');
}
