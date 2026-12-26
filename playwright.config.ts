import { defineConfig, devices } from '@playwright/test';

// End-to-end tests run against a production build served under a non-root base path,
// the way GitHub Pages serves the site. Test URLs are relative to it: page.goto('./en/').
const BASE_PATH = '/chess_learn/';

// Git worktrees that run their tests at the same time each need their own port.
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
      // Astro starts `astro preview` as a detached background process when it detects an
      // AI coding agent. Playwright must own the process to wait for it and to stop it.
      ASTRO_PREVIEW_BACKGROUND: '0',
    },
    url: baseURL,
    reuseExistingServer: !process.env.CI,
    timeout: 180_000,
  },
});
