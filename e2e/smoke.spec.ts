import { expect, test } from '@playwright/test';

// The site is built and served under /chess_learn/ (see playwright.config.ts), so these
// paths are relative to that base.

test('home page is served under the base path', async ({ page }) => {
  const response = await page.goto('./');
  expect(response?.status()).toBe(200);
  await expect(page.locator('html')).toHaveAttribute('lang', /en|ru|kk/);
});

test('engine files are served with the right type', async ({ request }) => {
  const wasm = await request.get('./engine/stockfish-19-lite-single.wasm');
  expect(wasm.status()).toBe(200);
  expect(wasm.headers()['content-type']).toContain('application/wasm');
});
