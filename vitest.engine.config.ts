import { defineConfig } from 'vitest/config';

// Engine integration tests: *.engine.test.ts files run the vendored engine in Node.
// They are slow, so they stay out of `npm test` and run with `npm run test:engine`.
export default defineConfig({
  // Resolves the '@/' alias from tsconfig.json, the same way Astro does.
  resolve: { tsconfigPaths: true },
  test: {
    environment: 'node',
    include: ['src/**/*.engine.test.ts'],
    testTimeout: 60_000,
    hookTimeout: 60_000,
  },
});
