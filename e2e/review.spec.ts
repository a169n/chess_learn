import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { expect, test, type Page } from '@playwright/test';
import { clickMove, fenOf, square, switchLanguage, watch, withSettings } from './helpers';

// The game review with the real engine. The evaluations of two runs differ a little, so the
// tests use games whose errors are beyond doubt and never name a figure. Lichess and
// Chess.com are never asked: their answers are recorded ones.

/** Black's third move allows checkmate. */
const SCHOLARS_MATE = `[White "Anna"]
[Black "Boris"]
[Date "2024.03.09"]
[Result "1-0"]

1. e4 e5 2. Bc4 Nc6 3. Qh5 Nf6 4. Qxf7# 1-0`;

const BEFORE_ERROR = 'r1bqkbnr/pppp1ppp/2n5/4p2Q/2B1P3/8/PPPP1PPP/RNB1K1NR b KQkq - 3 3';
const AFTER_ERROR = 'r1bqkb1r/pppp1ppp/2n2n2/4p2Q/2B1P3/8/PPPP1PPP/RNB1K1NR w KQkq - 4 4';

/** Long enough to be cancelled before it is done. */
const LONG_GAME =
  '1. e4 c5 2. Bc4 d6 3. d3 Nc6 4. c3 Nf6 5. Nf3 Bg4 6. Nbd2 g6 7. h3 Bxf3 8. Nxf3 Bg7 9. Ng5 O-O 10. Qb3 Ne5 11. Bd5 Nxd5 12. Qxd5 e6 13. Qxb7 Nxd3+ 14. Ke2 Nxc1+ 15. Rhxc1 Rb8 16. Qxa7 Rxb2+ 17. Kf1 Qxg5 18. Rd1 Bxc3 19. Rac1 Bd4 20. a4 Rxf2+ 21. Ke1 Qe3# 0-1';

const fixture = (name: string) =>
  readFileSync(join(import.meta.dirname, '../src/features/review/imports/fixtures', name), 'utf8');

test.beforeEach(async ({ page }) => {
  test.setTimeout(120_000);
  await withSettings(page, { reviewDepth: 'fast', sound: false });
});

async function paste(page: Page, pgn: string, submit = 'Review the game'): Promise<void> {
  await page.getByRole('textbox', { name: /PGN/ }).fill(pgn);
  await page.getByRole('button', { name: submit }).click();
}

const coach = (page: Page) => page.getByTestId('coach');

/** Waits for the report on a game: the engine has to load and to look at every position. */
async function reportReady(page: Page): Promise<void> {
  await expect(coach(page)).toBeVisible({ timeout: 90_000 });
}

async function fitsTheWindow(page: Page): Promise<void> {
  const { scrollWidth, clientWidth } = await page.evaluate(() => ({
    scrollWidth: document.documentElement.scrollWidth,
    clientWidth: document.documentElement.clientWidth,
  }));
  expect(scrollWidth).toBeLessThanOrEqual(clientWidth);
}

test('a pasted game is analysed, and its errors are explained', async ({ page, baseURL }) => {
  const problems = watch(page, baseURL);
  await page.goto('./en/review/');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Game review');
  await fitsTheWindow(page);

  await paste(page, SCHOLARS_MATE);
  await expect(page.getByRole('progressbar')).toBeVisible();
  await expect(page.getByText(/^Analysing position \d+ of 7$/)).toBeVisible({ timeout: 30_000 });
  await reportReady(page);

  await expect(page.getByTestId('accuracy-w')).toHaveText(/^\d+\.\d%$/);
  await expect(page.getByTestId('accuracy-b')).toHaveText(/^\d+\.\d%$/);
  await expect(page.getByTestId('board-side')).toContainText("Bishop's Opening");
  await fitsTheWindow(page);

  await page.getByRole('button', { name: 'Next key moment' }).click();
  await expect(page.getByTestId('fen')).toHaveText(AFTER_ERROR);
  await expect(page.getByTestId('coach-label')).toHaveText('Blunder');
  await expect(page.getByTestId('coach-text')).toContainText(/checkmate in 1 move/);
  await expect(page.getByTestId('coach-text')).not.toContainText('%');
  // A rule to take away, and the lesson that goes with it.
  await expect(page.getByTestId('coach-tip')).toContainText('look at the checks');
  await expect(page.getByTestId('coach-tip').getByRole('link')).toHaveAttribute(
    'href',
    '/chess_learn/en/learn/mating-patterns/',
  );
  // The badge stands on the square the move went to, and in the move list.
  await expect(square(page, 'f6').locator('[data-badge="blunder"]')).toBeVisible();
  await expect(page.getByRole('button', { name: 'Move 3, Black: Nf6, Blunder' })).toBeVisible();
  await fitsTheWindow(page);
  expect(problems).toEqual([]);
});

test('the same in Russian', async ({ page, baseURL }) => {
  const problems = watch(page, baseURL);
  await page.goto('./ru/review/');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Разбор партии');
  await fitsTheWindow(page);
  await paste(page, SCHOLARS_MATE, 'Разобрать партию');
  await reportReady(page);
  await expect(page.getByTestId('accuracy-w')).toHaveText(/^\d+,\d%$/);

  await page.getByRole('button', { name: 'Следующий ключевой момент' }).click();
  await expect(page.getByTestId('coach-label')).toHaveText('Зевок');
  await expect(page.getByTestId('coach-text')).toContainText(/мат в.1.ход/);
  await fitsTheWindow(page);
  expect(problems).toEqual([]);
});

test('the better line, a move tried again, and the way through the game', async ({ page }) => {
  await page.goto('./en/review/');
  await paste(page, SCHOLARS_MATE);
  await reportReady(page);
  await page.getByRole('button', { name: 'Next key moment' }).click();

  await page.getByRole('button', { name: 'Show answer' }).click();
  await expect(coach(page)).toContainText('The better line');
  // The line plays by itself. Its moves are marked as they come, and the last one stays.
  const lineMoves = coach(page).getByTestId('coach-text').getByRole('button');
  await expect(coach(page).locator('[aria-current="true"]')).toBeVisible();
  // A move that is chosen stops it there: Black's first one, which is not that of the game.
  await lineMoves.first().click();
  await expect(lineMoves.first()).toHaveAttribute('aria-current', 'true');
  await expect(page.getByTestId('fen')).toHaveText(/ w /);
  await expect(page.getByTestId('fen')).not.toHaveText(AFTER_ERROR);
  await page.keyboard.press('ArrowLeft');
  await expect(page.getByTestId('fen')).toHaveText(BEFORE_ERROR);
  await page.getByRole('button', { name: 'Back to the game' }).click();
  await expect(page.getByTestId('fen')).toHaveText(AFTER_ERROR);
  // Now that it has been seen, the better move is named.
  await expect(page.getByTestId('coach-text')).toContainText(/ [A-Z♕♗♘]?[a-h]?[1-8]?x?[a-h][1-8]/);

  // A move that leaves f7 to its fate is no better than the one from the game.
  await page.getByRole('button', { name: 'Try again' }).click();
  await expect(page.getByTestId('fen')).toHaveText(BEFORE_ERROR);
  await clickMove(page, 'a7', 'a6');
  await expect(coach(page)).toContainText('Not quite', { timeout: 30_000 });
  await page.getByRole('button', { name: 'Try again' }).click();
  await clickMove(page, 'g7', 'g6');
  await expect(coach(page)).toContainText(/The best move!|Good move!/, { timeout: 30_000 });

  // The keys go through the game, and that ends the try.
  await page.keyboard.press('ArrowUp');
  expect(await fenOf(page)).toContain('PPPPPPPP/RNBQKBNR w KQkq - 0 1');
  await page.keyboard.press('ArrowRight');
  expect(await fenOf(page)).toContain('4P3');
  await expect(coach(page)).not.toContainText('Find a better move');

  // So does the graph: its right end is the end of the game.
  const graph = page.getByTestId('review-graph');
  const box = (await graph.boundingBox())!;
  await graph.click({ position: { x: box.width - 2, y: 20 } });
  await expect(page.getByTestId('coach-text')).toContainText(/checkmate/i);
});

test('a reload, the Back button and the language switch keep the game', async ({ page }) => {
  await page.goto('./en/review/');
  await paste(page, SCHOLARS_MATE);
  await reportReady(page);
  await expect(page).toHaveURL(/\/en\/review\/\?game=/);

  // The evaluations are saved: the engine is not needed again.
  await page.route('**/engine/**', (route) => route.abort());
  await page.reload();
  await reportReady(page);

  await page.goBack();
  await expect(page.getByRole('heading', { name: 'Game review', exact: true })).toBeVisible();
  await page.getByRole('tab', { name: 'My games' }).click();
  await page.getByRole('button', { name: /Anna – Boris/ }).click();
  await reportReady(page);

  await expect(page.getByTestId('board-below')).toContainText('Anna');
  await page.getByRole('button', { name: 'Flip board' }).click();
  await switchLanguage(page, 'Русский');
  await reportReady(page);
  await expect(page).toHaveURL(/\/ru\/review\/\?game=/);
  // The board stays as it was turned.
  await expect(page.getByTestId('board-below')).toContainText('Boris');
  await page.reload();
  await reportReady(page);
  await expect(page.getByTestId('board-below')).toContainText('Boris');
});

test('nothing jumps while the game is clicked through, and the board stays in view', async ({
  page,
}) => {
  await page.goto('./en/review/');
  await paste(page, SCHOLARS_MATE);
  await reportReady(page);
  // From the top of the page, wherever it is scrolled to.
  const places = () =>
    page.evaluate(() =>
      ['[data-testid="review-graph"]', '[role="tabpanel"][data-tab="moves"]'].map((name) =>
        Math.round(document.querySelector(name)!.getBoundingClientRect().top + window.scrollY),
      ),
    );
  await page.getByRole('tab', { name: 'Moves' }).click();
  // Before the first move the card of a laptop leaves the summary more room.
  await page.getByRole('button', { name: /^Move 1, White: e4/ }).click();
  await expect(page.getByTestId('coach-label')).toHaveText('Theory');
  const before = await places();
  await page.getByRole('button', { name: /^Move 1, Black: e5/ }).click();
  expect(await places()).toEqual(before);
  await expect(page.getByTestId('board')).toBeInViewport({ ratio: 0.99 });
  await page.getByRole('button', { name: 'Move 3, Black: Nf6, Blunder' }).click();
  await expect(page.getByTestId('coach-label')).toHaveText('Blunder');
  expect(await places()).toEqual(before);
  await expect(page.getByTestId('board')).toBeInViewport({ ratio: 0.99 });
  await page.getByRole('button', { name: 'Show answer' }).click();
  await expect(coach(page)).toContainText('The better line');
  expect(await places()).toEqual(before);
  await page.getByRole('button', { name: 'Back to the game' }).click();
  await page.getByRole('button', { name: 'Try again' }).click();
  await expect(coach(page)).toContainText('Find a better move');
  expect(await places()).toEqual(before);
});

test('the skip link and the way back from the analysis page keep the place', async ({ page }) => {
  await page.goto('./en/review/');
  await paste(page, SCHOLARS_MATE);
  await reportReady(page);
  await page.getByRole('button', { name: 'Next key moment' }).click();
  await expect(page.getByTestId('fen')).toHaveText(AFTER_ERROR);

  await page.getByRole('link', { name: 'Skip to content' }).focus();
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(/#main$/);
  await expect(page.getByTestId('coach-label')).toHaveText('Blunder');
  await expect(page.getByTestId('fen')).toHaveText(AFTER_ERROR);

  await page.getByRole('button', { name: 'Open in analysis' }).click();
  await expect(page).toHaveURL(/\/en\/analysis\/$/);
  await page.goBack();
  await reportReady(page);
  await expect(page.getByTestId('fen')).toHaveText(AFTER_ERROR);
});

for (const [width, height] of [
  [1280, 800],
  [1366, 768],
]) {
  test(`all kinds of errors and the longest words are in view at ${width}x${height}`, async ({
    page,
    isMobile,
  }) => {
    test.skip(isMobile, 'a phone has the panel under the board');
    await page.setViewportSize({ width, height });
    await page.goto('./ru/review/');
    await paste(page, SCHOLARS_MATE, 'Разобрать партию');
    await reportReady(page);
    const table = page.locator('[data-view="report"] [role="tabpanel"]');
    const bottom = await table.evaluate((box) => box.getBoundingClientRect().bottom);
    for (const label of ['blunder', 'mistake', 'missed', 'inaccuracy']) {
      const row = (await table.locator(`[data-label="${label}"]`).boundingBox())!;
      expect(row.y + row.height, label).toBeLessThanOrEqual(bottom);
    }
    // One of the longest explanations: both of its sentences are long ones.
    const grown = await page.getByTestId('coach-text').evaluate((text) => {
      const before = text.clientHeight;
      text.textContent =
        'После exd8=Ф+ чёрные отвечают Крxd8, а следующим ходом забирают ферзя: Лxg7+. ' +
        'Белые упустили взятие ладьи: ход Фxa8+ выигрывал материал.';
      const panel = document.querySelector('[data-testid="board-side"] > div')!;
      return [text.clientHeight - before, panel.scrollHeight - panel.clientHeight];
    });
    expect(grown).toEqual([0, 0]);
  });
}

test('Cancel stops the analysis and leads back to the start', async ({ page }) => {
  await withSettings(page, { reviewDepth: 'deep' });
  await page.goto('./en/review/');
  await paste(page, LONG_GAME);
  await expect(page.getByText(/^Analysing position \d+ of 42$/)).toBeVisible({ timeout: 30_000 });
  await page.getByRole('button', { name: 'Cancel' }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'Game review' })).toBeVisible();
  await expect(page.getByRole('progressbar')).toHaveCount(0);
  await expect(page).toHaveURL(/\/en\/review\/$/);
});

test('a game from Lichess', async ({ page }) => {
  const asked: string[] = [];
  await page.route('https://lichess.org/**', async (route) => {
    asked.push(route.request().url());
    await route.fulfill({
      contentType: 'application/x-ndjson',
      headers: { 'access-control-allow-origin': '*' },
      body: fixture('lichess-games.ndjson'),
    });
  });
  await page.goto('./en/review/');
  await page.getByRole('tab', { name: 'Lichess' }).click();
  await page.getByRole('textbox', { name: 'Lichess username' }).fill('Learner');
  expect(asked).toEqual([]);
  await page.getByRole('button', { name: 'Find games' }).click();

  const game = page.getByRole('list', { name: 'Latest games of Learner' }).getByRole('button', {
    name: /Player1 \(1737\).*as Black.*10\+0.*Won/,
  });
  await expect(game).toBeVisible();
  expect(asked).toHaveLength(1);
  await fitsTheWindow(page);
  await game.click();
  await reportReady(page);
  // The learner had Black, and so has the bottom of the board.
  await expect(page.getByTestId('board-below')).toContainText('Learner');

  // The name is there the next time.
  await page.getByRole('button', { name: 'Another game' }).click();
  await expect(game).toBeVisible();
  await page.reload();
  await page.getByRole('tab', { name: 'Lichess' }).click();
  await expect(page.getByRole('textbox', { name: 'Lichess username' })).toHaveValue('Learner');
});

test('Chess.com: a player who is not there, and a list of games', async ({ page }) => {
  const answer = (body: string, status = 200) => ({
    status,
    contentType: 'application/json',
    headers: { 'access-control-allow-origin': '*' },
    body,
  });
  await page.route('https://api.chess.com/**', async (route) => {
    const url = route.request().url();
    const months = 'https://api.chess.com/pub/player/learner/games';
    if (!url.includes('/learner/')) await route.fulfill(answer('{"code":0}', 404));
    else if (url.endsWith('/archives')) {
      const archives = [`${months}/2026/11`, `${months}/2026/12`];
      await route.fulfill(answer(JSON.stringify({ archives })));
    } else await route.fulfill(answer(fixture(`chesscom-2026-${url.slice(-2)}.json`)));
  });
  await page.goto('./en/review/');
  await page.getByRole('tab', { name: 'Chess.com' }).click();
  const name = page.getByRole('textbox', { name: 'Chess.com username' });
  await name.fill('nobody');
  await name.press('Enter');
  await expect(page.getByRole('alert')).toContainText('Chess.com has no player with this name.');
  await name.fill('learner');
  await name.press('Enter');
  const list = page.getByRole('list', { name: 'Latest games of learner' });
  await expect(list.getByRole('button').first()).toBeVisible();
  await expect(page.getByRole('alert')).toHaveCount(0);
});

test('works where the browser stores nothing', async ({ page }) => {
  await page.addInitScript(() => {
    for (const name of ['localStorage', 'sessionStorage', 'indexedDB']) {
      Object.defineProperty(window, name, {
        get() {
          throw new DOMException('The operation is insecure.', 'SecurityError');
        },
      });
    }
  });
  await page.goto('./en/review/');
  await paste(page, SCHOLARS_MATE);
  await reportReady(page);
  await page.getByRole('button', { name: 'Next key moment' }).click();
  await expect(page.getByTestId('fen')).toHaveText(AFTER_ERROR);
  await page.getByRole('button', { name: 'Open in analysis' }).click();
  await expect(page).toHaveURL(/\/en\/analysis\/\?fen=/);
});

test('on a phone every control can be hit with a finger', async ({ page, isMobile }) => {
  test.skip(!isMobile, 'for the phone project');
  await page.goto('./ru/review/');
  const small = () =>
    page.getByRole('main').evaluate((main) =>
      [...main.querySelectorAll('button, select, input:not([hidden]), a, textarea')]
        .filter((control) => control.getClientRects().length > 0)
        .filter((control) => !control.closest('[data-testid="board"]'))
        .map((control) => ({ name: control.textContent, box: control.getBoundingClientRect() }))
        .filter(({ box }) => box.height < 43.5 || box.width < 43.5)
        .map(({ name }) => name),
    );
  expect(await small()).toEqual([]);
  await paste(page, SCHOLARS_MATE, 'Разобрать партию');
  await reportReady(page);
  expect(await small()).toEqual([]);
  await page.getByRole('button', { name: 'Следующий ключевой момент' }).click();
  expect(await small()).toEqual([]);
  await page.getByRole('button', { name: 'Показать ответ' }).click();
  expect(await small()).toEqual([]);
});

/** Morphy at the opera: White gives up a rook with the thirteenth move, and it wins. */
const OPERA =
  '[White "Paul Morphy"]\n[Black "Duke Karl"]\n\n1. e4 e5 2. Nf3 d6 3. d4 Bg4 4. dxe5 Bxf3 5. Qxf3 dxe5 6. Bc4 Nf6 7. Qb3 Qe7 8. Nc3 c6 9. Bg5 b5 10. Nxb5 cxb5 11. Bxb5+ Nbd7 12. O-O-O Rd8 13. Rxd7 Rxd7 14. Rd1 Qe6 15. Bxd7+ Nxd7 16. Qb8+ Nxb8 17. Rd8# 1-0';

test('a brilliant move is a stop of the review, with its own mark and its reason', async ({
  page,
}) => {
  await withSettings(page, { reviewDepth: 'standard' });
  await page.goto('./ru/review/');
  await paste(page, OPERA, 'Разобрать партию');
  await reportReady(page);
  const summary = page.locator('[role="tabpanel"][data-tab="summary"]');
  await expect(summary.locator('tbody tr').first()).toHaveAttribute('data-label', 'superb');
  await expect(page.getByTestId('review-story')).toContainText('бриллиантов');
  await summary.getByText('Когда ход называют бриллиантовым?').click();
  await expect(summary.getByText(/нарочно отдаёт фигуру/)).toBeVisible();

  await page.getByRole('button', { name: 'Белых' }).click();
  const next = page.getByRole('button', { name: 'Следующий ключевой момент' });
  for (let stop = 0; stop < 12; stop++) {
    await next.click();
    if ((await page.getByTestId('coach-label').textContent()) === 'Блестящий ход') break;
  }
  await expect(page.getByTestId('coach-label')).toHaveText('Блестящий ход');
  await expect(page.getByTestId('coach-text')).toContainText(/бриллиантовый ход/i);
  await expect(page.getByTestId('coach-text')).toContainText('ладь');
  await expect(square(page, 'd7').locator('[data-shape="gem"]')).toBeVisible();
  await fitsTheWindow(page);
});

test('the longest texts keep to the lines of the card on the narrowest phone', async ({
  page,
  isMobile,
}) => {
  test.skip(!isMobile, 'for the phone project');
  await page.setViewportSize({ width: 320, height: 640 });
  await page.goto('./kk/review/');
  await page.getByRole('textbox', { name: /PGN/ }).fill(LONG_GAME);
  await page
    .locator('[data-view="start"]')
    .getByRole('button', { name: 'Партияны талдау' })
    .click();
  await reportReady(page);
  const graph = () =>
    page.getByTestId('review-graph').evaluate((box) => box.getBoundingClientRect().top + scrollY);
  await page.keyboard.press('ArrowRight');
  const before = await graph();
  for (let ply = 2; ply <= 41; ply++) {
    await page.keyboard.press('ArrowRight');
    expect(await graph(), (await page.getByTestId('coach-text').textContent()) ?? '').toBe(before);
  }
});
