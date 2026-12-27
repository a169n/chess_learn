import js from '@eslint/js';
import astro from 'eslint-plugin-astro';
import reactHooks from 'eslint-plugin-react-hooks';
import { defineConfig, globalIgnores } from 'eslint/config';
import globals from 'globals';
import tseslint from 'typescript-eslint';

export default defineConfig(
  globalIgnores([
    'node_modules/',
    'dist/',
    '.astro/',
    '.worktrees/',
    'playwright-report/',
    'test-results/',
    // Vendored and generated files, served exactly as they are.
    'public/',
    // The sources of the promo film: a program of its own, with vendored and generated files.
    'docs/promo/source/',
  ]),
  js.configs.recommended,
  tseslint.configs.recommended,
  astro.configs.recommended,
  {
    // Astro files are TypeScript: `astro check` finds undefined names there, and this
    // rule would also report global types such as HTMLElementTagNameMap.
    files: ['**/*.astro'],
    rules: { 'no-undef': 'off' },
  },
  {
    // React components and hooks.
    files: ['src/**/*.{ts,tsx}'],
    extends: [reactHooks.configs.flat.recommended],
  },
  {
    // Plain JavaScript here is configuration and scripts, all run by Node.
    files: ['**/*.{js,mjs,cjs}'],
    languageOptions: { globals: globals.node },
  },
  {
    // Declaration files have no other way to pull in generated or global types.
    files: ['**/*.d.ts'],
    rules: { '@typescript-eslint/triple-slash-reference': 'off' },
  },
);
