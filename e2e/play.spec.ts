import { expect, test, type Page } from '@playwright/test';
import {
  boardReady,
  clickMove,
  drawnPieces,
  fenOf,
  scrollsRoundTai,
  square,
  underTai,
  watch,
} from './helpers';

// A game against the computer, played on the real engine. Its first move waits for the
// engine to load, and several test runs may share the machine: the waits are generous.

const START = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';
const AFTER_E4 = 'rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR';

/** How long the computer may take over a move. */
const REPLY = 15_000;

test.setTimeout(90_000);

const status = (page: Page) => page.getByTestId('status');
const button = (page: Page, name: string) => page.getByRole('button', { name, exact: true });

/** Opens the page and starts a game with the choices that are filled in: level 1, White. */
async function start(page: Page): Promise<void> {
  await page.goto('./en/play/');
  await button(page, 'Start').click();
  await boardReady(page);
  await expect(status(page)).toHaveText('Your move');
}

async function playE4(page: Page): Promise<void> {
  await clickMove(page, 'e2', 'e4');
  await expect(page.getByTestId('fen')).toContainText(/ w /, { timeout: REPLY });
}

async function resign(page: Page): Promise<void> {
  await button(page, 'Resign').click();
  await page.getByRole('dialog').getByRole('button', { name: 'Resign', exact: true }).click();
  await expect(page.getByRole('dialog', { name: 'You lost' })).toBeVisible();
}

/** The games the site has saved in this browser. */
function savedGames(page: Page): Promise<{ id: string; pgn: string; source: string }[]> {
  return page.evaluate(
    () =>
      new Promise((resolve, reject) => {
        const opening = indexedDB.open('chess-learn');
        opening.onerror = () => reject(opening.error);
        opening.onsuccess = () => {
          const all = opening.result.transaction('games').objectStore('games').getAll();
          all.onsuccess = () => {
            opening.result.close();
            resolve(all.result);
          };
          all.onerror = () => reject(all.error);
        };
      }),
  );
}

function fitsTheWindow(page: Page): Promise<boolean> {
  return page.evaluate(() => {
    const root = document.documentElement;
    return root.scrollWidth <= root.clientWidth;
  });
}

test('one click starts a game against level 1, and the computer answers', async ({
  page,
  baseURL,
}) => {
  const problems = watch(page, baseURL);
  await start(page);
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Level 1: First steps');
  expect(await fenOf(page)).toBe(START);

  await clickMove(page, 'e2', 'e4');
  expect(await fenOf(page)).toContain(AFTER_E4);
  await expect(status(page)).toHaveText(/^(Check! )?Your move$/, { timeout: REPLY });
  await expect(page.getByRole('button', { name: /^Move 1, Black/ })).toBeVisible();
  await expect
    .poll(async () => (await drawnPieces(page)) === (await fenOf(page)).split(' ')[0])
    .toBe(true);
  expect(await fitsTheWindow(page)).toBe(true);
  expect(problems).toEqual([]);
});

test('the learner stands at the bottom with Black, and the computer begins', async ({ page }) => {
  await page.goto('./en/play/');
  await page.getByRole('radio', { name: 'Black' }).check();
  await page.getByRole('radio', { name: /^Novice/ }).check();
  await button(page, 'Start').click();
  await boardReady(page);

  const [king, rank8] = [
    await square(page, 'e1').boundingBox(),
    await square(page, 'e8').boundingBox(),
  ];
  expect(rank8!.y).toBeGreaterThan(king!.y);
  await expect(page.getByTestId('board-above')).toContainText('Computer (level 2)');
  await expect(page.getByTestId('board-below')).toContainText('You');
  await expect(page.getByRole('button', { name: /^Move 1, White/ })).toBeVisible({
    timeout: REPLY,
  });
  await expect(status(page)).toHaveText('Your move');
});

test('take back restores the position', async ({ page }) => {
  await start(page);
  await playE4(page);
  await button(page, 'Take back').click();
  await expect(page.getByTestId('fen')).toHaveText(START);
  await expect(button(page, 'Take back')).toBeDisabled();
  // The game goes on from there.
  await clickMove(page, 'd2', 'd4');
  await expect(page.getByRole('button', { name: /^Move 1, Black/ })).toBeVisible({
    timeout: REPLY,
  });
});

test('a hint draws an arrow and says the move', async ({ page }) => {
  await start(page);
  await button(page, 'Hint').click();
  await expect(status(page)).toHaveText(/^Hint: from [a-h][12] to [a-h][34]$/, { timeout: REPLY });
  await expect(
    page.getByTestId('board').locator('marker, polygon, path[marker-end]').first(),
  ).toBeAttached();
});

test('a game goes on after the page was loaded again', async ({ page }) => {
  await start(page);
  await playE4(page);
  const position = await fenOf(page);
  await page.reload();
  await boardReady(page);
  await expect(page.getByTestId('fen')).toHaveText(position);
  await expect(page.getByRole('button', { name: 'Move 1, White: e4' })).toBeVisible();
  await expect(status(page)).toHaveText(/Your move$/);
});

test('a long game that is opened again shows its last move in the list', async ({ page }) => {
  const shuffle = ['g1f3', 'g8f6', 'b1c3', 'b8c6'];
  const pawns = 'a2a3 a7a6 b2b3 b7b6 c3b1 c6b8 h2h3 h7h6 g2g3 g7g6 b1c3 b8c6 c3b1 c6b8 e2e3 e7e6';
  const more = 'd2d3 d7d6 c2c3 c7c6 a3a4 a6a5 h3h4 h6h5 f1g2 f8g7 e1g1 e8g8 f1e1 f8e8';
  const moves = [...shuffle, ...pawns.split(' '), ...more.split(' ')];
  await page.addInitScript(
    (game) => localStorage.setItem('cl.play.current', JSON.stringify(game)),
    { id: 'long', level: 1, learner: 'white', evalBar: false, startedAt: 1, hints: 0, moves },
  );
  await page.goto('./en/play/');
  await boardReady(page);
  const last = page.getByRole('button', { name: 'Move 17, Black: Re8' });
  await expect(last).toHaveAttribute('aria-current', 'true');
  await expect
    .poll(() =>
      last.evaluate((move) => {
        let box = move.parentElement!;
        while (getComputedStyle(box).overflowY !== 'auto') box = box.parentElement!;
        return move.getBoundingClientRect().bottom <= box.getBoundingClientRect().bottom;
      }),
    )
    .toBe(true);
});

test('resign shows the result, and "Review this game" opens the review of that game', async ({
  page,
}) => {
  await start(page);
  await playE4(page);
  await resign(page);
  await expect(page.getByRole('dialog')).toContainText('You resigned.');
  // Behind the dialog the learner's king has the white flag.
  await expect(page.locator('[data-sign="flag"]')).toBeVisible();
  await expect(page.locator('[data-sign="crown"]')).toBeVisible();
  expect(await fitsTheWindow(page)).toBe(true);

  await expect.poll(async () => (await savedGames(page)).length).toBe(1);
  const [game] = await savedGames(page);
  expect(game.source).toBe('play');
  expect(game.pgn).toContain('[White "You"]');
  expect(game.pgn).toContain('[Black "Computer (level 1)"]');
  expect(game.pgn).toContain('[Result "0-1"]');
  expect(game.pgn).toMatch(/1\. e4 \S+ 0-1$/);

  await page.getByRole('dialog').getByRole('link', { name: 'Review this game' }).click();
  await expect(page).toHaveURL(
    (url) => url.pathname === '/chess_learn/en/review/' && url.searchParams.get('game') === game.id,
  );
});

test('a rematch starts at once, and a finished game does not come back', async ({ page }) => {
  await start(page);
  await playE4(page);
  await resign(page);
  await page.getByRole('dialog').getByRole('button', { name: 'Rematch' }).click();
  await expect(page.getByTestId('fen')).toHaveText(START);
  await expect(status(page)).toHaveText('Your move');

  await button(page, 'New game').click();
  await expect(button(page, 'Start')).toBeVisible();
  await page.reload();
  await expect(button(page, 'Start')).toBeVisible();
});

test('the Russian page, with the evaluation bar', async ({ page, baseURL }) => {
  const problems = watch(page, baseURL);
  await page.goto('./ru/play/');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Игра с компьютером');
  await page.getByText('Шкала оценки', { exact: true }).click();
  expect(await fitsTheWindow(page)).toBe(true);
  await button(page, 'Начать').click();
  await boardReady(page);
  await expect(status(page)).toHaveText('Ваш ход');
  await expect(page.getByRole('img', { name: /^Оценка: / })).toBeVisible({ timeout: REPLY });
  await expect(page.getByTestId('board-above')).toContainText('Компьютер (уровень 1)');
  expect(await fitsTheWindow(page)).toBe(true);
  expect(problems).toEqual([]);
});

test('works in a browser that blocks storage', async ({ page }) => {
  await page.addInitScript(() => {
    for (const name of ['localStorage', 'indexedDB']) {
      Object.defineProperty(window, name, {
        get() {
          throw new DOMException('The operation is insecure.', 'SecurityError');
        },
      });
    }
  });
  await start(page);
  await playE4(page);
  await resign(page);
  await page.getByRole('dialog').getByRole('button', { name: 'New game' }).click();
  await expect(button(page, 'Start')).toBeVisible();
});

test('says so when the engine cannot be loaded, and can be asked again', async ({ page }) => {
  await page.route('**/engine/*.js', (route) => route.abort());
  await start(page);
  await clickMove(page, 'e2', 'e4');
  await expect(status(page)).toContainText('The computer is not answering', { timeout: REPLY });
  await page.unroute('**/engine/*.js');
  await button(page, 'Retry').click();
  await expect(page.getByRole('button', { name: /^Move 1, Black/ })).toBeVisible({
    timeout: REPLY,
  });
});

test('Start is on the first screen of a phone', async ({ page, isMobile }) => {
  test.skip(!isMobile, 'phones only');
  await page.setViewportSize({ width: 390, height: 744 });
  await page.goto('./ru/play/');
  await expect(button(page, 'Начать')).toBeInViewport({ ratio: 1 });
});

test('nothing under the status moves while the learner steps through a game', async ({ page }) => {
  const game = { id: 'steps', level: 1, learner: 'white', evalBar: false, startedAt: 1, hints: 0 };
  await page.addInitScript(
    (stored) => localStorage.setItem('cl.play.current', JSON.stringify(stored)),
    { ...game, moves: ['e2e4', 'e7e5', 'g1f3', 'b8c6'] },
  );
  for (const [width, lang, prev, back] of [
    [320, 'en', 'Previous move', 'Back to the game'],
    [320, 'ru', 'Предыдущий ход', 'Вернуться к партии'],
    [360, 'ru', 'Предыдущий ход', 'Вернуться к партии'],
    [375, 'ru', 'Предыдущий ход', 'Вернуться к партии'],
  ] as const) {
    await page.setViewportSize({ width, height: 800 });
    await page.goto(`./${lang}/play/`);
    await boardReady(page);
    const top = async () => (await button(page, prev).boundingBox())!.y;
    await button(page, prev).scrollIntoViewIfNeeded();
    const before = await top();
    await button(page, prev).click();
    await expect(button(page, back)).toBeVisible();
    expect(await top(), `${lang}, ${width} px`).toBeCloseTo(before, 0);
    expect(await fitsTheWindow(page)).toBe(true);
  }
});

test('on a narrow phone the names of the levels stand in one line each', async ({ page }) => {
  for (const width of [320, 360, 375, 390]) {
    await page.setViewportSize({ width, height: 800 });
    await page.goto('./ru/play/');
    await expect(button(page, 'Начать')).toBeVisible();
    await page.evaluate(() => document.fonts.ready);
    const heights = await page
      .locator('label:has(input[name="level"])')
      .evaluateAll((tiles) => tiles.map((tile) => tile.getBoundingClientRect().height));
    expect(heights).toHaveLength(8);
    expect(new Set(heights).size, `${width} px: ${heights}`).toBe(1);
    expect(await fitsTheWindow(page)).toBe(true);
  }
});

test('a second tab follows the game, and does not bring back one that is over', async ({
  page,
  context,
}) => {
  await start(page);
  await playE4(page);
  const other = await context.newPage();
  await other.goto('./en/play/');
  await boardReady(other);
  await expect(other.getByTestId('fen')).toHaveText(await fenOf(page));

  await button(other, 'Take back').click();
  await expect(other.getByTestId('fen')).toHaveText(START);
  await expect(page.getByTestId('fen')).toHaveText(START);

  await playE4(other);
  await expect.poll(async () => (await fenOf(page)) === (await fenOf(other))).toBe(true);
  await resign(other);
  await expect.poll(async () => (await savedGames(other)).length).toBe(1);
  expect((await savedGames(other))[0].pgn).toContain('[Result "0-1"]');
  // The first tab has let go of the game as well: it can only be looked at there.
  await expect(button(page, 'Resign')).toBeHidden();
  await expect.poll(() => page.evaluate(() => localStorage.getItem('cl.play.current'))).toBeNull();
  await page.bringToFront();
  await page.reload();
  await expect(button(page, 'Start')).toBeVisible();
});

test('Tai is not there during a game, and is with the learner at its end', async ({
  page,
  isMobile,
}) => {
  const ends = [
    // Legal's mate, a mate in two for the computer, and a stalemate in ten moves.
    {
      moves: 'e2e4 e7e5 g1f3 d7d6 f1c4 c8g4 b1c3 a7a6 f3e5 g4d1 c4f7 e8e7',
      last: ['c3', 'd5'],
      mood: 'pleased',
    },
    { moves: 'f2f3 e7e5 g2g4 d8h4', last: null, mood: 'sorry' },
    {
      moves:
        'e2e3 a7a5 d1h5 a8a6 h5a5 h7h5 h2h4 a6h6 a5c7 f7f6 c7d7 e8f7 d7b7 d8d3 b7b8 d3h7 b8c8 f7g6',
      last: ['c8', 'e6'],
      // The learner was far ahead.
      mood: 'wistful',
    },
  ];
  await page.goto('./kk/play/');
  for (const { moves, last, mood } of ends) {
    const game = { id: mood, level: 1, learner: 'white', evalBar: false, startedAt: 1, hints: 0 };
    await page.evaluate(
      (stored) => localStorage.setItem('cl.play.current', JSON.stringify(stored)),
      { ...game, moves: moves.split(' ') },
    );
    await page.reload();
    await boardReady(page);
    if (last) {
      await expect(page.getByTestId('tai')).toHaveCount(0);
      await clickMove(page, last[0], last[1]);
    }
    const tai = page.getByRole('dialog').getByTestId('result-tai');
    await expect(tai.getByTestId('tai')).toHaveAttribute('data-mood', mood);
    for (const [width, height] of isMobile
      ? [
          [320, 568],
          [390, 664],
          [667, 375],
          [844, 390],
        ]
      : [[1280, 800]]) {
      await page.setViewportSize({ width, height });
      await expect.poll(() => underTai(tai), `${mood}, ${width}x${height}`).toEqual([]);
      expect(await scrollsRoundTai(tai), `${mood}, ${width}x${height}`).toBe(0);
      expect(await fitsTheWindow(page)).toBe(true);
    }
  }
});
