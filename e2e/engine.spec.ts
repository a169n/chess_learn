import { expect, test, type Page } from '@playwright/test';

// The engine runs in a Web Worker that fetches its .wasm file. These tests prove that both
// load under the base path (see playwright.config.ts) and show what the engine does with
// positions at the edges, in a real browser.

const CHECKMATED = 'rnb1kbnr/pppp1ppp/8/4p3/6Pq/5P2/PPPPP2P/RNBQKBNR w KQkq - 1 3';
const NO_KINGS = '8/8/8/8/3R4/8/8/8 w - - 0 1';

/** Collects errors that nothing on the page caught. */
function uncaughtErrors(page: Page): string[] {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  return errors;
}

test.beforeEach(() => {
  test.setTimeout(60_000);
});

test('the engine analyses the start position in the browser', async ({ page }) => {
  const errors = uncaughtErrors(page);
  await page.goto('./en/dev/engine/');
  await page.getByRole('button', { name: 'Analyse' }).click();

  await expect(page.getByTestId('bestmove')).toHaveText(/^[a-h][1-8][a-h][1-8]$/, {
    timeout: 30_000,
  });
  await expect(page.getByTestId('depth')).toHaveText('10');
  expect(errors).toEqual([]);
});

test('a position with no legal move has no best move', async ({ page }) => {
  const errors = uncaughtErrors(page);
  await page.goto(`./en/dev/engine/?fen=${encodeURIComponent(CHECKMATED)}`);
  await page.getByRole('button', { name: 'Analyse' }).click();

  await expect(page.getByTestId('bestmove')).toHaveText('none', { timeout: 30_000 });
  expect(errors).toEqual([]);
});

test('a position the engine cannot search is refused with its reason', async ({ page }) => {
  const errors = uncaughtErrors(page);
  await page.goto(`./en/dev/engine/?fen=${encodeURIComponent(NO_KINGS)}`);
  await page.getByRole('button', { name: 'Analyse' }).click();

  await expect(page.getByRole('alert')).toContainText('Incorrect number of kings', {
    timeout: 30_000,
  });
  await expect(page.getByTestId('bestmove')).toBeEmpty();
  expect(errors).toEqual([]);
});

test('gives up on an engine whose .wasm file does not load, instead of waiting for ever', async ({
  page,
}) => {
  // The worker says nothing at all when its .wasm file cannot be fetched: no line, no error.
  await page.clock.install();
  await page.route('**/engine/*.wasm', (route) => route.abort());
  await page.goto('./en/dev/engine/');
  const button = page.getByRole('button', { name: 'Analyse' });
  await button.click();
  await expect(page.getByTestId('status')).toHaveText('The engine is thinking…');

  await page.clock.fastForward(31_000); // Half a minute of silence later.

  await expect(page.getByRole('alert')).toContainText('did not start');
  await expect(page.getByTestId('bestmove')).toBeEmpty();
  await expect(button).toBeEnabled();
});

test('the engine page exists in both languages and is kept out of search engines', async ({
  page,
}) => {
  for (const lang of ['en', 'ru']) {
    const response = await page.goto(`./${lang}/dev/engine/`);
    expect(response?.status()).toBe(200);
    await expect(page.locator('html')).toHaveAttribute('lang', lang);
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', /noindex/);
  }
});
