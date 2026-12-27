import { plural } from '../plural';

/** Passing over the rules, a lesson or a step. */
export const skip = {
  /** On the home page, beside "Start the first lesson". */
  canPlay: 'I can already play',
  map: {
    ask: 'Do you know how to play?',
    rules: 'Skip the rules',
    /** In place of the two above once the rules are skipped. */
    after: 'Lessons after the rules',
    undo: 'Bring the rules back',
    done: (done: number, all: number) => `Lessons done: ${done} of ${all} · rules skipped`,
    /** The state of a lesson on its card. */
    status: 'Skipped',
    /** Nothing is left to go on with, but something was skipped. */
    end: 'You have come to the end of the course.',
  },
  lesson: 'Skip lesson',
  step: 'Skip step',
  result: {
    /** In place of "Lesson complete!" when nothing was solved. */
    title: 'End of the lesson',
    steps: (n: number) => `${n} ${plural('en', n, { one: 'step', other: 'steps' })} skipped`,
  },
};
