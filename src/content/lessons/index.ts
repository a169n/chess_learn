// The lessons of the course, as the site uses them. Other modules import from
// '@/content/lessons', not from the files here. (validate.ts is for the tests and for
// `npm run lessons:check`; the site does not need it.)
//
// Every file in ./data is a lesson: adding a lesson is adding its file. They are all
// loaded here, so a page that imports this module carries every lesson. A lesson page
// that needs one lesson in the browser gets it from its Astro page as a prop.
import { groupByUnit, inTeachingOrder } from './curriculum';
import type { Lesson, Unit } from './schema';

export { LESSON_ORDER, UNITS } from './curriculum';
export type { LessonOutline } from './curriculum';
export type {
  ChoiceStep,
  CollectStep,
  ExplainStep,
  Lesson,
  LessonBoard,
  LineStep,
  MoveStep,
  SelectStep,
  Step,
  Text,
  Unit,
} from './schema';
export { parseText, plainText } from './text';
export type { TextRun } from './text';

const files = import.meta.glob<{ lesson?: Lesson }>(['./data/*.ts', '!./data/*.test.ts'], {
  eager: true,
});

/** Every lesson that is written, in the order the course teaches them. */
export const LESSONS: Lesson[] = inTeachingOrder(
  Object.values(files).flatMap((file) => file.lesson ?? []),
);

/** The lesson with this id, if it is written. */
export function getLesson(id: string): Lesson | undefined {
  return LESSONS.find((lesson) => lesson.id === id);
}

/** The course map: the units that have lessons, in order, each with its lessons. */
export function lessonsByUnit(): { unit: Unit; lessons: Lesson[] }[] {
  return groupByUnit(LESSONS);
}

/** The lesson to go on with after this one: the next one that is written. */
export function nextLesson(id: string): Lesson | undefined {
  const index = LESSONS.findIndex((lesson) => lesson.id === id);
  return index === -1 ? undefined : LESSONS[index + 1];
}
