import { defineConfig, devices } from '@playwright/test';

// End-to-end tests run against a production build served under a non-root base path,
// the way GitHub Pages serves the site. Test URLs are relative to it: page.goto('./en/').
const BASE_PATH = '/chess_learn/';

// 4321 is also Astro's own default port. A dev server left running on it makes the run stop at
// once with "Port 4321 is already in use" (strictPort in astro.config.mjs): stop it, with
// `npx astro dev stop` if it runs in the background, or set E2E_PORT to a free port.
// Git worktrees that run their tests at the same time each need their own E2E_PORT. Without
// it, one run finds the other's server, reuses it and tests the other checkout's build.
const port = Number(process.env.E2E_PORT) || 4321;
const baseURL = `http://localhost:${port}${BASE_PATH}`;

export default defineConfig({
  testDir: 'e2e',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  reporter: process.env.CI ? [['list'], ['github']] : 'list',
  use: {
    baseURL,
    trace: 'off',
    // Letters as wide as an ordinary Linux browser draws them. Without it a machine whose
    // fonts are not hinted passes where the letters just fit, and CI fails.
    launchOptions: { args: ['--font-render-hinting=full'] },
  },
  projects: [
    {
      name: 'desktop',
      use: { ...devices['Desktop Chrome'], viewport: { width: 1280, height: 800 } },
    },
    {
      name: 'mobile',
      use: { ...devices['Pixel 7'] },
    },
  ],
  webServer: {
    // --ignore-lock: this server belongs to the test run, so it neither checks nor leaves
    // Astro's lock file for preview servers.
    command: `npm run build && npm run preview -- --port ${port} --ignore-lock`,
    env: {
      BASE_PATH,
      // With accounts, so that the header is tested with its link to them. No test asks a real
      // server: e2e/account.spec.ts answers for this one.
      PUBLIC_SUPABASE_URL: 'https://accounts.test',
      PUBLIC_SUPABASE_KEY: 'sb_publishable_test',
      // Astro starts `astro preview` as a detached background process when it detects an
      // AI coding agent. Playwright must own the process to wait for it and to stop it.
      ASTRO_PREVIEW_BACKGROUND: '0',
    },
    url: baseURL,
    reuseExistingServer: !process.env.CI,
    timeout: 180_000,
  },
});
