import { expect, test, type Page } from '@playwright/test';
import {
  boardReady,
  clickMove,
  fenOf,
  movesOfTai,
  openPage,
  square,
  switchLanguage,
  underTai,
  watch,
} from './helpers';

// The openings: the list, one opening with its overview, a line learnt and played from memory, and
// the ways to and from them.

const TRAP = 'en/openings/italian-game/#practise/knight-d4-trap';
/** The learner's moves of the shortest line, the trap 3… Nd4. */
const MOVES: [string, string][] = [
  ['e2', 'e4'],
  ['g1', 'f3'],
  ['f1', 'c4'],
  ['f3', 'd4'],
  ['e1', 'g1'],
  ['f1', 'e1'],
  ['c2', 'c3'],
  ['c3', 'd4'],
  ['d2', 'd3'],
];

const turn = (page: Page) => page.getByTestId('turn');
const feedback = (page: Page) => page.getByTestId('feedback');
const isPhone = (page: Page) => page.viewportSize()!.width < 900;

async function noOverflow(page: Page): Promise<void> {
  const over = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  );
  expect(over).toBeLessThanOrEqual(0);
}

test('the lessons lead to the openings, and the list to an opening', async ({ page, baseURL }) => {
  const problems = watch(page, baseURL);
  await page.goto('en/learn/');
  const both = page.getByRole('navigation', { name: 'Course or openings' });
  await both.getByRole('link', { name: 'Openings' }).click();
  await expect(page).toHaveURL(/\/en\/openings\/$/);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Chess openings');
  await expect(both.getByRole('link', { name: 'Openings' })).toHaveAttribute(
    'aria-current',
    'page',
  );
  await noOverflow(page);

  await page.getByRole('link', { name: /Italian Game.*Easy to learn/ }).click();
  await boardReady(page);
  await expect(page.getByRole('link', { name: 'Learn: The quiet game' })).toBeVisible();
  await noOverflow(page);
  expect(problems).toEqual([]);
});

test('the header has the openings where there is room', async ({ page }) => {
  await page.goto('en/openings/');
  const header = page.getByRole('banner').getByRole('navigation');
  const link = header.getByRole('link', { name: 'Openings' });
  if (isPhone(page)) await expect(link).toBeHidden();
  else await expect(link).toHaveAttribute('aria-current', 'page');
  await page.goto('en/');
  await expect(page.getByRole('link', { name: /Openings: every first move/ })).toBeAttached();
});

test('learning: a card for each move, and Back leads out of the line', async ({ page }) => {
  await openPage(page, 'en/openings/italian-game/');
  await page.getByRole('link', { name: 'Learn: The quiet game' }).click();
  await expect(turn(page)).toContainText('Your move');
  await clickMove(page, 'e2', 'e4');
  await expect(page.getByTestId('card')).toContainText('The pawn holds d5 and f5');
  // The card, its button and the board are in the window together, on a phone as well.
  await expect(page.getByTestId('board')).toBeInViewport({ ratio: 0.99 });
  await page.getByRole('button', { name: 'Next' }).click();
  await expect(page.getByTestId('lead')).toContainText('undefended');
  await expect(turn(page)).toContainText(/Your move\. Play .*f3 on the board\./);

  const before = await fenOf(page);
  await clickMove(page, 'd1', 'h5');
  await expect(feedback(page)).toContainText('The queen attacks e5 too');
  await expect.poll(() => fenOf(page)).toBe(before);
  await clickMove(page, 'g1', 'f3');
  await expect(page.getByTestId('card')).toContainText('no free move');

  await page.goBack();
  await expect(page.getByRole('heading', { name: 'The idea' })).toBeVisible();
});

test('from memory to the end: the line comes back in three days', async ({ page }) => {
  test.setTimeout(90_000);
  await openPage(page, TRAP);
  for (const [from, to] of MOVES) {
    await expect(turn(page)).toBeVisible();
    await clickMove(page, from, to);
  }
  const end = page.getByTestId('line-end');
  await expect(end.getByRole('heading', { level: 2 })).toHaveText('From memory, without a mistake');
  await expect(end).toContainText('comes back in 3 days');
  await expect(end.getByRole('link', { name: 'Next line' })).toBeVisible();

  // The list knows it.
  await page.goto('en/openings/');
  const known = page.locator('[data-opening="italian-game"]');
  await expect(known.getByText('Known: 1 of 4 lines')).toBeVisible();
  await expect(known.getByText('4 lines', { exact: true })).toBeHidden();
  await expect(page.getByRole('region', { name: 'What to do now' })).toContainText('Italian Game');

  // Three days later it is due, and one press leads to it.
  await page.clock.setSystemTime(Date.now() + 3 * 86_400_000);
  await page.reload();
  const now = page.getByRole('region', { name: 'What to do now' });
  await expect(now).toContainText('1 line to repeat today');
  await now.getByRole('link', { name: 'Repeat' }).click();
  await expect(page).toHaveURL(/#practise\/knight-d4-trap$/);
  await boardReady(page);
});

test('a slip is explained, a hint helps, and the line comes back tomorrow', async ({ page }) => {
  test.setTimeout(90_000);
  await openPage(page, TRAP);
  for (const [index, [from, to]] of MOVES.entries()) {
    await expect(turn(page)).toBeVisible();
    if (index === 3) {
      await clickMove(page, 'f3', 'e5');
      await expect(feedback(page)).toContainText('This is the trap.');
      await page.getByRole('button', { name: 'Hint' }).click();
      await page.getByRole('button', { name: 'Show the move' }).click();
      await expect(feedback(page)).toContainText('This is the move.');
    }
    await clickMove(page, from, to);
  }
  const end = page.getByTestId('line-end');
  await expect(end.getByRole('heading', { level: 2 })).toHaveText('Done, with 1 slip');
  await expect(end).toContainText('tomorrow');

  // On against the computer: the game begins with the moves of the line.
  await end.getByRole('link', { name: 'Play on against the computer' }).click();
  await expect(page.getByTestId('play-from')).toContainText(
    /Italian Game, after 9\.\sd3\. You have White\. The opponent moves first\./,
  );
  await page.getByRole('button', { name: 'Start' }).click();
  await boardReady(page);
  await expect(page.getByTestId('fen')).toContainText('PP3PPP');
  await expect(page).toHaveURL(/\/en\/play\/$/);
});

test('the openings of the learner’s own games', async ({ page }) => {
  await page.goto('en/openings/');
  await expect(page.getByRole('link', { name: 'Bring games' })).toBeVisible();
  await page.goto('en/review/');
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  await page.evaluate(async () => {
    const database = await new Promise<IDBDatabase>((resolve, reject) => {
      const request = indexedDB.open('chess-learn');
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
    const store = database.transaction('games', 'readwrite').objectStore('games');
    const moves = ['1. e4 e5 2. Nf3 Nc6 3. Bc4 Bc5', '1. e4 d6 2. d4 Nf6 3. Nc3 g6'];
    for (let index = 0; index < 5; index += 1) {
      const isWhite = index < 3;
      const id = `g${index}`;
      const game = { id, white: 'a', black: 'b', result: '1-0', source: 'chesscom', createdAt: 1 };
      const pgn = `[Result "1-0"]\n\n${moves[isWhite ? 0 : 1]} 1-0`;
      store.put({ ...game, pgn, meta: { learner: isWhite ? 'white' : 'black' } }, id);
    }
    await new Promise((resolve) => (store.transaction.oncomplete = resolve));
    database.close();
  });
  await page.goto('en/openings/');
  const own = page.getByRole('region', { name: 'You often play' });
  await expect(own.locator('[data-played="italian-game"]')).toContainText('White · 3 games: 3 won');
  await expect(own).toContainText('Pirc Defence');
  await own.getByRole('link', { name: /Italian Game/ }).click();
  await boardReady(page);
});

test('the review of an Italian game has the way to it', async ({ page }) => {
  test.setTimeout(90_000);
  await page.goto('en/review/');
  await page.getByRole('tab', { name: /PGN/ }).click();
  await page.getByRole('textbox').first().fill('1. e4 e5 2. Nf3 Nc6 3. Bc4 Bc5 4. c3 Nf6 1-0');
  await page
    .getByRole('button', { name: /review/i })
    .first()
    .click();
  const link = page.getByRole('link', { name: 'Learn this opening' });
  await expect(link).toBeAttached({ timeout: 60_000 });
  await expect(link).toHaveAttribute('href', /\/en\/openings\/italian-game\/$/);
});

test('what to do now is always in view, and the board is never cut off', async ({ page }) => {
  test.setTimeout(90_000);
  if (!isPhone(page)) return;
  for (const [width, height] of [
    [390, 664],
    [375, 553],
    [320, 568],
  ]) {
    await page.setViewportSize({ width, height });
    const boardTop = () =>
      page.getByTestId('board').evaluate((board) => board.getBoundingClientRect().top);
    await page.goto('about:blank');
    await openPage(page, 'ru/openings/pirc-defence/#learn/main');
    for (let ply = 0; ply < 8; ply += 1) {
      const isTurn = ply % 2 === 1;
      if (isTurn) await expect(turn(page)).toBeInViewport({ ratio: 1 });
      expect(await boardTop()).toBeGreaterThanOrEqual(-1);
      await page.getByRole('button', { name: isTurn ? 'Сходите за меня' : 'Дальше' }).click();
    }
    await page.goto('about:blank');
    await openPage(page, 'ru/openings/pirc-defence/#practise/main');
    await expect(turn(page)).toBeInViewport({ ratio: 1 });
    await clickMove(page, 'e7', 'e5');
    await expect(feedback(page)).toBeInViewport({ ratio: 1 });
    expect(await boardTop()).toBeGreaterThanOrEqual(-1);
    await expect(turn(page)).toBeInViewport({ ratio: 1 });
    await clickMove(page, 'd7', 'd6');
    await expect(page.getByTestId('card')).toContainText('d4');
    expect(await boardTop()).toBeGreaterThanOrEqual(-1);
  }
});

test('a reload goes on in the middle of the line', async ({ page }) => {
  await openPage(page, 'en/openings/italian-game/#practise/main');
  await clickMove(page, 'e2', 'e4');
  await expect(turn(page)).toBeVisible();
  const before = await fenOf(page);
  await page.reload();
  await boardReady(page);
  expect(await fenOf(page)).toBe(before);
});

test('every language has it, and the smallest phone has the room', async ({ page }) => {
  await openPage(page, 'ru/openings/italian-game/');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Итальянская партия');
  await switchLanguage(page, 'Қазақша');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Итальян партиясы');
  if (!isPhone(page)) return;
  await page.setViewportSize({ width: 320, height: 568 });
  for (const path of ['', '#learn/main', '#practise/fried-liver']) {
    await openPage(page, `kk/openings/italian-game/${path}`);
    await noOverflow(page);
  }
  await page.goto('kk/openings/');
  await noOverflow(page);
});

test('Tai stands behind the buttons at every size and covers no word and no control', async ({
  page,
  isMobile,
}) => {
  test.setTimeout(120_000);
  const sizes = isMobile
    ? [
        [320, 568],
        [375, 553],
        [390, 664],
        [390, 844],
        [667, 375],
        [844, 390],
      ]
    : [
        [1280, 800],
        [1024, 640],
        [768, 1024],
      ];
  const tai = page.getByTestId('drill-tai');
  for (const [width, height] of sizes) {
    const size = `${width}x${height}`;
    await page.setViewportSize({ width, height });
    await page.goto('en/404/');
    await openPage(page, 'kk/openings/london-system/#learn/main');
    let seen = 0;
    const steps = 12;
    for (let ply = 0; ply < steps; ply += 1) {
      await expect.poll(() => underTai(tai), `${size}, move ${ply}`).toEqual([]);
      seen += (await tai.isVisible()) ? 1 : 0;
      await page.locator('[data-dock]').getByRole('button').last().click();
    }
    // Only the smallest windows are too full for Tai now and then.
    expect(seen, size).toBeGreaterThanOrEqual(height < 620 && width < 560 ? steps / 2 : steps);

    await page.goto('en/404/');
    await openPage(page, 'kk/openings/pirc-defence/#practise/main');
    await expect(turn(page)).toBeVisible();
    await clickMove(page, 'e7', 'e5');
    await expect(feedback(page)).toBeInViewport({ ratio: 0.99 });
    await expect(tai).toBeInViewport({ ratio: 1 });
    await expect.poll(() => underTai(tai), `${size}, an answer`).toEqual([]);
    await noOverflow(page);
  }
});

test('a phone that is turned while a card is read has Tai where there is room', async ({
  page,
  isMobile,
}) => {
  test.skip(!isMobile, 'phones only');
  const tai = page.getByTestId('drill-tai');
  await page.setViewportSize({ width: 667, height: 375 });
  // Its first card fills the smallest window.
  await openPage(page, 'kk/openings/against-the-london/#learn/main');
  for (let turn = 0; turn < 3; turn += 1) {
    await expect(tai).toBeVisible();
    await page.setViewportSize({ width: 375, height: 553 });
    await expect.poll(() => underTai(tai), `upright ${turn}`).toEqual([]);
    await page.setViewportSize({ width: 667, height: 375 });
    await expect.poll(() => underTai(tai), `sideways ${turn}`).toEqual([]);
  }
});

test('Tai feels a wrong move, is still with the next press, and the board answers', async ({
  page,
}) => {
  await openPage(page, TRAP);
  const tai = page.getByTestId('drill-tai').getByTestId('tai');
  for (const [from, to] of MOVES.slice(0, 3)) {
    await expect(turn(page)).toBeVisible();
    await clickMove(page, from, to);
  }
  // The opponent walks into a trap: there is a chance, and the board says so with its sign.
  await expect(tai).toHaveAttribute('data-mood', 'sly');
  await clickMove(page, 'f3', 'e5');
  await expect(feedback(page)).toContainText('This is the trap.');
  await expect(tai).toHaveAttribute('data-mood', 'sorry');
  await expect.poll(() => movesOfTai(tai)).toBeGreaterThan(2);
  await expect(square(page, 'e5').locator('[data-tone="wrong"]')).toBeAttached();
  // A piece can be taken at once, whatever Tai and the board are at.
  await square(page, 'f3').click();
  expect(await movesOfTai(tai)).toBe(0);
  await square(page, 'd4').click();
  await expect(page.getByTestId('card')).toContainText('xd4');

  await page.emulateMedia({ reducedMotion: 'reduce' });
  await expect(turn(page)).toBeVisible();
  await clickMove(page, 'a2', 'a3');
  await expect(feedback(page).locator('[data-tone="wrong"]')).toBeVisible();
  expect(await movesOfTai(tai)).toBe(0);
});
