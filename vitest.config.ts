import { configDefaults, defineConfig } from 'vitest/config';

// Unit and component tests: every *.test.ts(x) beside the code, run in a browser-like DOM.
// Tests that start the real engine (*.engine.test.ts) run from vitest.engine.config.ts.
export default defineConfig({
  // Resolves the '@/' alias from tsconfig.json, the same way Astro does.
  resolve: { tsconfigPaths: true },
  test: {
    environment: 'happy-dom',
    include: ['src/**/*.test.{ts,tsx}'],
    exclude: [...configDefaults.exclude, '**/*.engine.test.ts', '.worktrees/**', 'e2e/**'],
    setupFiles: ['./vitest.setup.ts'],
    // A busy machine needs longer than the usual five seconds for the heaviest of them.
    testTimeout: 30_000,
  },
});
