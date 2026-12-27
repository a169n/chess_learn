import { defineConfig } from 'vitest/config';
import { checkReporter } from './vitest.lessons.config.ts';

// The check for authors of openings: `OPENINGS=italian-game npm run openings:check` (without
// OPENINGS: every opening). Its one file is src/content/openings/check.openings.ts.
export default defineConfig({
  resolve: { tsconfigPaths: true },
  test: {
    environment: 'node',
    include: ['src/content/openings/check.openings.ts'],
    reporters: [checkReporter('opening')],
    testTimeout: 60 * 60_000,
  },
});
