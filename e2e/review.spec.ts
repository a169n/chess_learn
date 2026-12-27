import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { expect, test, type FileChooser, type Page } from '@playwright/test';
import {
  clickMove,
  drag,
  fenOf,
  openPgnTab,
  recordedSites,
  square,
  switchLanguage,
  tapMove,
  watch,
  withSettings,
} from './helpers';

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

const MONTH_FILE = join(import.meta.dirname, '../src/games/fixtures/chesscom-2025-11.pgn');

test.beforeEach(async ({ page }) => {
  test.setTimeout(120_000);
  await withSettings(page, { reviewDepth: 'fast', sound: false });
});

async function paste(page: Page, pgn: string, submit = 'Review the game'): Promise<void> {
  await openPgnTab(page);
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
  await expect(page.getByTestId('coach-tip')).toContainText(/check/i);
  await expect(page.getByTestId('coach-tip').getByRole('link')).toHaveAttribute(
    'href',
    '/chess_learn/en/learn/mating-patterns/',
  );
  // The badge stands on the square the move went to, and in the move list.
  await expect(square(page, 'f6').locator('[data-badge="blunder"]')).toBeVisible();
  await expect(page.getByRole('button', { name: 'Move 3, Black: Nf6, Blunder' })).toBeVisible();
  // At the last move the kings say how the game ended.
  const crown = page.getByRole('img', { name: 'White wins' });
  await expect(crown).toHaveCount(0);
  await page.getByRole('button', { name: 'To the end' }).click();
  await expect(square(page, 'e1').getByRole('img', { name: 'White wins' })).toBeVisible();
  await expect(square(page, 'e8').getByRole('img', { name: 'Black is checkmated' })).toBeVisible();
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

test('the better line, a move tried again, and the way through the game', async ({
  page,
  isMobile,
}) => {
  await page.goto('./en/review/');
  await paste(page, SCHOLARS_MATE);
  await reportReady(page);
  await page.getByRole('button', { name: 'Next key moment' }).click();

  await page.getByRole('button', { name: 'Show the better line' }).click();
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
  await expect(page.getByTestId('coach-text')).toContainText(/ [A-Z♕♗♘]?[a-h]?[1-8]?x?[a-h][1-8]/);

  // The pieces can be taken as they stand: the move of the game goes back. A move that leaves
  // f7 to its fate is no better than that one.
  await (isMobile ? tapMove : clickMove)(page, 'a7', 'a6');
  await expect(coach(page)).toContainText('Not quite', { timeout: 30_000 });
  await page.getByRole('button', { name: 'Try again' }).click();
  await expect(page.getByTestId('fen')).toHaveText(BEFORE_ERROR);
  await (isMobile ? tapMove : drag)(page, 'g7', 'g6');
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
  await page.getByRole('button', { name: /^Review: Anna – Boris/ }).click();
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
  await page.getByRole('button', { name: 'Show the better line' }).click();
  await expect(coach(page)).toContainText('The better line');
  expect(await places()).toEqual(before);
  await page.getByRole('button', { name: 'Back to the game' }).click();
  await page.getByRole('button', { name: 'Play another move' }).click();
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

for (const lang of ['en', 'ru', 'kk']) {
  test(`without saved games, the button keeps to one line on the narrowest phone (${lang})`, async ({
    page,
  }) => {
    await page.setViewportSize({ width: 320, height: 640 });
    await page.goto(`./${lang}/review/`);
    await page.getByRole('tab').last().click();
    const button = page.getByRole('tabpanel').getByRole('link');
    await expect(button).toHaveAttribute('href', `/chess_learn/${lang}/play/`);
    const lines = await button.evaluate((link) => {
      const range = document.createRange();
      range.selectNodeContents(link);
      const words = Array.from(range.getClientRects()).filter((box) => box.height > 0);
      return Math.max(...words.map((box) => box.bottom)) - Math.min(...words.map((box) => box.top));
    });
    expect(lines).toBeLessThan(30);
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
  const asked = await recordedSites(page);
  await page.goto('./en/review/');
  await page.getByRole('tab', { name: 'Lichess' }).click();
  const name = page.getByRole('textbox', { name: /^Lichess username/ });
  await name.fill('Learner');
  expect(asked).toEqual([]);
  await page.getByRole('button', { name: 'Show games' }).click();

  const game = page.getByRole('list', { name: 'Latest games of Learner' }).getByRole('button', {
    name: /^Review: Player1 \(1737\).*as Black.*10\+0.*21 moves.*Won/,
  });
  await expect(game).toBeVisible();
  expect(asked).toHaveLength(1);
  await fitsTheWindow(page);
  await game.click();
  await reportReady(page);
  // The learner had Black, and so has the bottom of the board.
  await expect(page.getByTestId('board-below')).toContainText('Learner');

  // The name is there the next time, and one press brings the newest games.
  await page.getByRole('button', { name: 'Another game' }).click();
  await expect(game).toBeVisible();
  await page.goto('./en/review/');
  await page.getByRole('button', { name: 'Lichess: new games of Learner' }).click();
  await expect(game).toBeVisible();
  await expect(name).toHaveValue('Learner');
  expect(asked).toHaveLength(2);
});

test('Chess.com is what a new visitor sees first: a list, and a game on the board', async ({
  page,
  baseURL,
}) => {
  const problems = watch(page, baseURL);
  const asked = await recordedSites(page);
  await page.goto('./en/review/');
  await expect(page.getByRole('tab').first()).toHaveText('Chess.com');
  const name = page.getByRole('textbox', { name: /^Chess\.com username/ });
  await expect(name).toBeInViewport();
  expect(asked).toEqual([]);
  expect(problems).toEqual([]);

  await name.fill('nobody');
  await name.press('Enter');
  await expect(page.getByRole('alert')).toContainText('Chess.com has no player with this name.');
  await name.fill('https://www.chess.com/member/learner');
  await name.press('Enter');
  const list = page.getByRole('list', { name: 'Latest games of learner' });
  await expect(list.getByRole('listitem')).toHaveCount(7);
  await expect(page.getByRole('alert')).toHaveCount(0);
  await page.getByRole('button', { name: 'Lost', exact: true }).click();
  await expect(list.getByRole('listitem')).toHaveCount(3);
  await fitsTheWindow(page);

  await list
    .getByRole('button', { name: /^Open on the board: .*as Black/ })
    .first()
    .click();
  await expect(page).toHaveURL(/\/en\/analysis\/$/);
  await expect(page.getByTestId('board-below')).toContainText('Learner');
});

test('the link of a game: on Chess.com with one of its players, on Lichess alone', async ({
  page,
}) => {
  await recordedSites(page);
  await page.goto('./en/review/?from=chesscom');
  const field = page.getByRole('textbox', { name: /^Chess\.com username/ });
  await expect(field).toBeFocused();
  await field.fill('Check this #chess game: https://www.chess.com/game/live/186857487618');
  await page.getByRole('textbox', { name: /^Who played this game/ }).fill('learner');
  await page.getByRole('button', { name: 'Find the game' }).click();
  const found = page.getByRole('list', { name: 'Here is the game' });
  await expect(found.getByRole('listitem')).toHaveCount(1);
  await fitsTheWindow(page);

  await field.fill('https://lichess.org/lkJHPrYa/black');
  await page.getByRole('button', { name: 'Find the game' }).click();
  await expect(found.getByRole('button', { name: /^Review: Player1.*as Black/ })).toBeVisible();
});

test('where Chess.com lets no page in, the file of a month leads to the same list', async ({
  page,
}) => {
  // What its protection answers: a page of its own, without the header that lets us read it.
  await page.route('https://api.chess.com/**', (route) =>
    route.fulfill({
      status: 403,
      contentType: 'text/html',
      body: '<!DOCTYPE html><title>Just a moment...</title>',
    }),
  );
  await page.goto('./ru/review/');
  const name = page.getByRole('textbox', { name: /^Имя на Chess\.com/ });
  await name.fill('learner');
  await name.press('Enter');
  await expect(page.getByRole('alert')).toContainText('Chess.com не ответил');
  await expect(page.getByRole('link', { name: /^Скачать/ })).toHaveCount(2);
  await expect(page.getByRole('link', { name: /^Скачать/ }).first()).toHaveAttribute(
    'href',
    /^https:\/\/api\.chess\.com\/pub\/player\/learner\/games\/\d{4}\/\d\d\/pgn$/,
  );
  await fitsTheWindow(page);

  // A phone may have dropped the page while the visitor was in the tab of the download.
  await page.reload();
  await expect(name).toHaveValue('learner');
  await name.press('Enter');
  const openFile = async (file: Parameters<FileChooser['setFiles']>[0]) => {
    const chooser = page.waitForEvent('filechooser');
    await page.getByRole('button', { name: 'Открыть файл', exact: true }).click();
    await (await chooser).setFiles(file);
  };
  // What Chess.com gives for a month without games.
  await openFile({ name: 'ChessCom_learner_202612.pgn', mimeType: '', buffer: Buffer.alloc(0) });
  await expect(page.getByRole('alert').last()).toContainText('В этом файле нет партий');
  await openFile(MONTH_FILE);
  const list = page.getByRole('list', { name: /^14.партий: Learner$/ });
  await expect(list.getByRole('listitem')).toHaveCount(14);
  await expect(list).toContainText('Поражение');
  await expect(page.getByText(/^Ещё 1.партия в.другую разновидность/)).toBeVisible();
  await fitsTheWindow(page);
  await list
    .getByRole('button', { name: /^Разобрать/ })
    .first()
    .click();
  await reportReady(page);
});

test('a file of five megabytes is read while the page goes on', async ({ page }) => {
  const month = readFileSync(MONTH_FILE, 'utf8');
  // Every game with a link of its own, or it would be one game many times over.
  const text = Array.from({ length: Math.floor((5 * 1024 * 1024) / month.length) }, (_, i) =>
    month.replace(/000[bf]"\]$/gm, `${String(i).padStart(4, '0')}"]`),
  ).join('\n\n');
  await page.goto('./en/review/');
  await openPgnTab(page);
  await page.evaluate(() => {
    // The longest time in which the page could not have answered a finger, once it has the file.
    const pauses = ((window as unknown as { pauses: number[] }).pauses = [] as number[]);
    const begin = () => {
      let before = performance.now();
      setInterval(() => {
        pauses.push(performance.now() - before);
        before = performance.now();
      }, 10);
    };
    document.addEventListener('change', begin, { capture: true, once: true });
  });
  await page.getByLabel('Open a .pgn file').setInputFiles({
    name: 'many.pgn',
    mimeType: '',
    buffer: Buffer.from(text),
  });
  await expect(page.getByRole('listitem').filter({ hasText: 'Player' })).toHaveCount(20, {
    timeout: 60_000,
  });
  const longest = await page.evaluate(() =>
    Math.max(...(window as unknown as { pauses: number[] }).pauses),
  );
  // A few hundredths of a second; far more is allowed for a machine that is busy.
  expect(longest).toBeLessThan(400);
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
  await page.getByRole('button', { name: 'Показать вариант' }).click();
  expect(await small()).toEqual([]);
});

/**
 * Légal's mate: White lets the queen go with the fifth move. No other move of the position comes
 * near it, so that every run of the engine finds it. (13. Rxd7 of Morphy at the opera is one of two
 * good moves, and now and then the engine likes the other one better.)
 */
const LEGAL =
  '[White "Legal"]\n[Black "Saint Brie"]\n\n1. e4 e5 2. Nf3 d6 3. Bc4 Bg4 4. Nc3 a6 5. Nxe5 Bxd1 6. Bxf7+ Ke7 7. Nd5# 1-0';

test('a brilliant move is a stop of the review, with its own mark and its reason', async ({
  page,
}) => {
  await withSettings(page, { reviewDepth: 'standard' });
  await page.goto('./ru/review/');
  await paste(page, LEGAL, 'Разобрать партию');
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
  await expect(page.getByTestId('coach-text')).toContainText(/ферз/i);
  await expect(square(page, 'e5').locator('[data-shape="gem"]')).toBeVisible();
  await fitsTheWindow(page);
});

test('the longest texts keep to the lines of the card on the narrowest phone', async ({
  page,
  isMobile,
}) => {
  test.skip(!isMobile, 'for the phone project');
  await page.setViewportSize({ width: 320, height: 640 });
  await page.goto('./kk/review/');
  await openPgnTab(page);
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

/** Every control of the report, and the board, that something at the place of Tai would cover. */
function coveredByTai(page: Page): Promise<string[]> {
  return page.getByTestId('coach-tai').evaluate((tai) => {
    const own = tai.getBoundingClientRect();
    const all = document.querySelectorAll(
      '[data-view="report"] :is(button, a, [role="slider"], [data-testid="board"], [data-testid="coach-text"], [data-testid="coach-label"])',
    );
    const names = [...all].filter((each) => {
      // What has scrolled out of its box is not there.
      if (each.closest('[role="tabpanel"]')) return false;
      const box = each.getBoundingClientRect();
      const wide = Math.min(own.right, box.right) - Math.max(own.left, box.left);
      const high = Math.min(own.bottom, box.bottom) - Math.max(own.top, box.top);
      return box.width > 0 && wide > 0.5 && high > 0.5;
    });
    return names.map((each) => each.getAttribute('aria-label') ?? each.textContent ?? '');
  });
}

test('Tai stands beside the words at every size, covers nothing and feels the blunder', async ({
  page,
  isMobile,
}) => {
  await page.goto('./kk/review/');
  await openPgnTab(page);
  // A name that would reach under Tai.
  const long = SCHOLARS_MATE.replace(/Anna|Boris/g, 'Константин Константинопольский-Задунайский');
  await page.getByRole('textbox', { name: /PGN/ }).fill(long);
  await page
    .locator('[data-view="start"]')
    .getByRole('button', { name: 'Партияны талдау' })
    .click();
  await reportReady(page);
  const tai = page.getByTestId('coach-tai');
  await expect(tai.getByTestId('tai')).toHaveAttribute('data-mood', 'thinking');
  for (let ply = 0; ply < 6; ply++) await page.keyboard.press('ArrowRight');
  await expect(page.getByTestId('coach-label')).toHaveText('Өрескел қате');
  await expect(tai.getByTestId('tai')).toHaveAttribute('data-mood', 'worried');

  const sizes = isMobile
    ? [
        [320, 568],
        [360, 640],
        [390, 664],
        [667, 375],
        [844, 390],
      ]
    : [
        [1280, 800],
        [1366, 768],
        [1024, 640],
        [1920, 1080],
      ];
  for (const [width, height] of sizes) {
    await page.setViewportSize({ width, height });
    const size = `${width}x${height}`;
    await expect(tai, size).toHaveCount(1);
    await expect.poll(() => coveredByTai(page), size).toEqual([]);
    const box = (await tai.boundingBox())!;
    expect(box.x + box.width, size).toBeLessThanOrEqual(width);
    expect(box.height, size).toBeGreaterThan(40);
    // The name beside Tai ends before it.
    const ends = await tai.evaluate((own) => {
      const name = own.previousElementSibling?.getBoundingClientRect();
      return name ? name.right - own.getBoundingClientRect().left : 0;
    });
    expect(ends, size).toBeLessThanOrEqual(0);
    await fitsTheWindow(page);
  }
});

test('Tai is still at once when the learner goes on, and moves for nobody who does not want it', async ({
  page,
}) => {
  await page.goto('./en/review/');
  await paste(page, SCHOLARS_MATE);
  await reportReady(page);
  const moving = () =>
    page
      .getByTestId('coach-tai')
      .getByTestId('tai')
      .evaluate(
        (tai) =>
          tai.getAnimations({ subtree: true }).filter(({ playState, effect }) => {
            const { duration } = effect!.getComputedTiming();
            // A blink or a breath may come at any time.
            return playState === 'running' && Number(duration) > 500 && Number(duration) < 1500;
          }).length,
      );
  await page.getByRole('button', { name: 'Next key moment' }).click();
  await expect(page.getByTestId('coach-label')).toHaveText('Blunder');
  await expect.poll(moving).toBeGreaterThan(2);
  // The press lands on what it is meant for, whatever Tai is at.
  await page.getByRole('button', { name: 'Show the better line' }).click();
  await expect(coach(page)).toContainText('The better line');
  expect(await moving()).toBe(0);

  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.getByRole('button', { name: 'Back to the game' }).click();
  await page.getByRole('button', { name: 'To the start' }).click();
  await page.getByRole('button', { name: 'Next key moment' }).click();
  await expect(page.getByTestId('coach-tai').getByTestId('tai')).toHaveAttribute(
    'data-mood',
    'worried',
  );
  expect(await moving()).toBe(0);
});
