import { expect, test, type Page } from '@playwright/test';
import { switchLanguage } from './helpers';

// The engine runs in a Web Worker that fetches its .wasm file. These tests prove that both
// load under the base path (see playwright.config.ts) and show what the engine does with
// positions at the edges, in a real browser.

const AFTER_E4 = 'rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR b KQkq e3 0 1';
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

test('live analysis shows the lines, follows the position and stops when switched off', async ({
  page,
}) => {
  const errors = uncaughtErrors(page);
  await page.goto('./en/dev/engine/');
  const toggle = page.getByRole('checkbox', { name: 'Live analysis' });
  const status = page.getByTestId('live-status');
  const lines = page.getByTestId('live-lines').getByRole('listitem');
  await expect(status).toHaveText('off');

  await toggle.check();
  await expect(status).toHaveText('done', { timeout: 30_000 });
  await expect(page.getByTestId('live-depth')).toHaveText('14');
  await expect(lines).toHaveCount(2);
  // A score and a first move by White: a pawn or a knight leaves its first two ranks.
  await expect(lines.first()).toHaveText(/^[+-]?\d+\.\d [a-h][12][a-h][34] /);

  await page.getByLabel('Position (FEN)').fill(AFTER_E4);
  await page.getByRole('button', { name: 'Set position' }).click();
  await expect(page.getByTestId('fen')).toHaveText(AFTER_E4);
  await expect(status).toHaveText('done', { timeout: 30_000 });
  await expect(page.getByTestId('live-depth')).toHaveText('14');
  // Now the first move is Black's.
  await expect(lines.first()).toHaveText(/^[+-]?\d+\.\d [a-h][78][a-h][56] /);

  await toggle.uncheck();
  await expect(status).toHaveText('off');
  await expect(lines).toHaveCount(0);
  expect(errors).toEqual([]);
});

test('the engine page exists in every language and is kept out of search engines', async ({
  page,
}) => {
  for (const lang of ['en', 'ru', 'kk']) {
    const response = await page.goto(`./${lang}/dev/engine/`);
    expect(response?.status()).toBe(200);
    await expect(page.locator('html')).toHaveAttribute('lang', lang);
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', /noindex/);
  }
});

test('the engine page stands in the site layout, and the language switch keeps it with its position', async ({
  page,
}) => {
  await page.goto(`./en/dev/engine/?fen=${encodeURIComponent(AFTER_E4)}`);
  // The site's header and footer are around the page, and its one <main> is the layout's.
  await expect(page.getByRole('banner')).toBeVisible();
  await expect(page.getByRole('contentinfo')).toBeVisible();
  await expect(page.getByRole('main')).toHaveCount(1);
  await expect(page.getByRole('main').getByRole('heading', { level: 1 })).toHaveText('Engine demo');

  await switchLanguage(page, 'Русский');
  await expect(page).toHaveURL(/\/chess_learn\/ru\/dev\/engine\/\?fen=/);
  await expect(page.locator('html')).toHaveAttribute('lang', 'ru');
  await expect(page.getByTestId('fen')).toHaveText(AFTER_E4);
});

test('nothing on the engine page is wider than the screen', async ({ page }) => {
  await page.goto('./en/dev/engine/');
  await page.getByRole('checkbox', { name: 'Live analysis' }).check();
  await expect(page.getByTestId('live-status')).toHaveText('done', { timeout: 30_000 });

  // Not window.innerWidth: on a phone it grows with a page that is too wide, and hides it.
  const { scrollWidth, clientWidth } = await page.evaluate(() => ({
    scrollWidth: document.documentElement.scrollWidth,
    clientWidth: document.documentElement.clientWidth,
  }));
  expect(scrollWidth).toBeLessThanOrEqual(clientWidth);
});
