// Every lesson of the course, loaded: for code that runs while the site is built (the
// frontmatter of an Astro page) and for tests.
//
// Every file in ./data is a lesson: adding a lesson is adding its file. All of them are
// loaded here, and a bundler cannot leave them out again. Whatever imports this module
// carries the whole course, also when it takes one function or one type from it
// (`import { type Lesson } from` keeps the import). So nothing that runs in the browser
// imports it, and it exports nothing but what needs every lesson. A component such as
// the lesson player gets
//   - its lesson from the Astro page, as a prop;
//   - the types of a lesson from './schema';
//   - `parseText` and `plainText` from './text';
//   - `UNITS` and `LESSON_ORDER` from './curriculum'.
// (validate.ts is for the tests and for `npm run lessons:check`; the site does not need
// it.)
import { groupByUnit, inTeachingOrder } from './curriculum';
import type { Lesson, Unit } from './schema';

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
