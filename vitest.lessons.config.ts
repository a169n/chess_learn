import { defineConfig } from 'vitest/config';
import type { Reporter } from 'vitest/node';

// The check for lesson authors: `LESSONS=the-rook,the-fork npm run lessons:check`
// (without LESSONS: every lesson). Its one file is src/content/lessons/check.lessons.ts,
// which validates the lessons and asks the vendored engine about their positions.

/** An error as a test run reports it. */
interface Failure {
  name?: string;
  message: string;
  stack?: string;
}

/**
 * The check writes its report itself, in the order an author reads it: this prints what
 * it writes as it comes, and at the end says in one line whether the check passed.
 *
 * It stands in for Vitest's own reporters on purpose. They frame every line with the name
 * of the test file, and the one Vitest picks when a coding agent runs it hides what a
 * passing test prints, which here is the whole engine report.
 */
export const checkReporter = (what: string): Reporter => ({
  onUserConsoleLog(log) {
    (log.type === 'stderr' ? process.stderr : process.stdout).write(log.content);
  },

  onTestRunEnd(testModules, unhandledErrors) {
    const failed: string[] = [];
    // A lesson with problems fails with one line that names it; the problems themselves
    // have been printed. Anything else that fails is a fault of the check or the engine
    // and is shown whole.
    const told = (error: Failure, where = ''): string =>
      error.name === 'LessonProblems' ? error.message : `${where}${error.stack || error.message}`;
    for (const testModule of testModules) {
      for (const error of testModule.errors()) failed.push(told(error));
      for (const testCase of testModule.children.allTests('failed')) {
        for (const error of testCase.result().errors ?? []) {
          failed.push(told(error, `${testCase.fullName}: `));
        }
      }
    }
    for (const error of unhandledErrors) failed.push(told(error));

    const result =
      failed.length === 0
        ? `RESULT: the ${what} check passed.`
        : [`RESULT: the ${what} check FAILED.`, ...failed.map((line) => `  ${line}`)].join('\n');
    process.stdout.write(`\n${result}\n`);
  },
});

export default defineConfig({
  // Resolves the '@/' alias from tsconfig.json, the same way Astro does.
  resolve: { tsconfigPaths: true },
  test: {
    environment: 'node',
    include: ['src/content/lessons/check.lessons.ts'],
    reporters: [checkReporter('lesson')],
    // The engine report of the whole course is one test, and it takes minutes.
    testTimeout: 30 * 60_000,
    hookTimeout: 5 * 60_000,
  },
});
