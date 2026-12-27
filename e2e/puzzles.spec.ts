import { expect, type Page, test } from '@playwright/test';
import { boardReady, clickMove, drawnPieces, fenOf, square, watch } from './helpers';

// The puzzles page. The puzzle files are replaced by a few known puzzles, except in the test
// that opens a file the site ships.

/** Two moves for White: 1. … Kh8 2. Re8+ Rxe8 3. Rxe8#. */
const TWO_MOVES = '2r3k1/5ppp/8/8/8/8/4RPPP/4R1K1 b - - 0 1';
const TO_SOLVE = '2r4k/5ppp/8/8/8/8/4RPPP/4R1K1 w - - 1 2';
/** One move: 1. … Kh8 2. Ra8#, or the other rook mates. */
const TWO_MATES = '6k1/5ppp/8/8/8/8/1R3PPP/R5K1 b - - 0 1';

const FILES: Record<string, unknown> = {
  'index.json': { bands: [800], counts: { mixed: [2], fork: [1], clearance: [1] }, total: 4 },
  'mixed/800.json': [
    ['two01', TWO_MOVES, 'g8h8 e2e8 c8e8 e1e8', 800, 'mateIn2 backRankMate'],
    ['two02', TWO_MOVES, 'g8h8 e2e8 c8e8 e1e8', 816, 'mateIn2'],
  ],
  'fork/800.json': [['one01', TWO_MATES, 'g8h8 a1a8', 800, 'fork mateIn1']],
  'clearance/800.json': [
    ['long1', TWO_MATES, 'g8h8 a1a8', 800, 'clearance kingsideAttack backRankMate mateIn1 endgame'],
  ],
};

const status = (page: Page) => page.getByTestId('status');
const button = (page: Page, name: string) => page.getByRole('button', { name, exact: true });
const figure = (page: Page, name: string) =>
  page
    .getByTestId('stats')
    .locator('div')
    .filter({ has: page.getByText(name, { exact: true }) })
    .locator('dd');

async function mockPuzzles(page: Page): Promise<void> {
  await page.route('**/data/puzzles/**', (route) => {
    const name = route.request().url().split('data/puzzles/')[1];
    return name in FILES ? route.fulfill({ json: FILES[name] }) : route.fulfill({ status: 404 });
  });
}

/** Opens the page and waits until the opponent has moved. */
async function open(page: Page, path = './en/puzzles/'): Promise<void> {
  await mockPuzzles(page);
  await page.goto(path);
  await expect(status(page)).toContainText('Find the best move.');
}

async function solveTwoMoves(page: Page): Promise<void> {
  await clickMove(page, 'e2', 'e8');
  await expect(status(page)).toContainText('Find the next move.');
  await clickMove(page, 'e1', 'e8');
  await expect(status(page)).toContainText('Solved!');
}

function fitsTheWindow(page: Page): Promise<boolean> {
  return page.evaluate(() => {
    const root = document.documentElement;
    return root.scrollWidth <= root.clientWidth;
  });
}

test('the first move plays itself, the right moves solve it, the rating rises, Next loads another', async ({
  page,
  baseURL,
}) => {
  const problems = watch(page, baseURL);
  await mockPuzzles(page);
  await page.goto('./en/puzzles/');
  await expect(status(page)).toContainText('Black to move');
  expect(await fenOf(page)).toBe(TWO_MOVES);
  await expect(page.getByTestId('fen')).toHaveText(TO_SOLVE);
  await expect(status(page)).toContainText('White to move');
  await expect.poll(() => drawnPieces(page)).toBe(TO_SOLVE.split(' ')[0]);
  await expect(figure(page, 'Rating')).toHaveText('800');
  await expect(page.getByTestId('about')).toHaveCount(0);

  await solveTwoMoves(page);
  await expect(page.getByTestId('change')).toHaveText(/\+1[67]$/);
  await expect(figure(page, 'Rating')).toHaveText(/^81[67]$/);
  await expect(figure(page, 'Streak')).toHaveText('1');
  const about = page.getByTestId('about');
  await expect(about.getByRole('link', { name: 'Mate in 2' })).toBeVisible();
  const lichess = about.getByRole('link', { name: /^two0/ });
  const first = (await lichess.textContent())!.slice(0, 5);
  await expect(lichess).toHaveAttribute('href', `https://lichess.org/training/${first}`);
  await expect(page.getByRole('link', { name: 'Analyse' })).toHaveAttribute(
    'href',
    `/chess_learn/en/analysis/?fen=${encodeURIComponent(TO_SOLVE)}`,
  );

  await button(page, 'Next puzzle').click();
  await expect(status(page)).toContainText('Find the best move.');
  await solveTwoMoves(page);
  await expect(lichess).toBeVisible();
  expect((await lichess.textContent())!.slice(0, 5)).not.toBe(first);
  await expect(figure(page, 'Solved')).toHaveText('2');

  // The results outlive the page, and no puzzle comes twice.
  await page.goto('./en/puzzles/');
  await expect(status(page)).toContainText('No new puzzles here');
  await expect(figure(page, 'Best streak')).toHaveText('2');
  expect(problems).toEqual([]);
});

test('a wrong move shows the failure, and Solution plays the line', async ({ page }) => {
  await open(page);
  await clickMove(page, 'e2', 'e7');
  await expect(status(page)).toContainText('Not the right move');
  await expect(page.getByTestId('change')).toHaveText(/\u221216$|\u221215$/);
  // The wrong move stands on the board, and nothing can be moved.
  await clickMove(page, 'e7', 'e8');
  await expect(status(page)).toContainText('Not the right move');

  await button(page, 'Solution').click();
  await expect(status(page)).toContainText('Watch the moves');
  await expect(status(page)).toContainText('That was the solution');
  await expect.poll(() => drawnPieces(page)).toBe('4R2k/5ppp/8/8/8/8/5PPP/6K1');
  await expect(figure(page, 'Failed')).toHaveText('1');

  // Trying it again changes no figure.
  const rating = await figure(page, 'Rating').textContent();
  await button(page, 'Retry').click();
  await expect(status(page)).toContainText('just for practice');
  await clickMove(page, 'e2', 'e8');
  await expect(status(page)).toContainText('White to move');
  await clickMove(page, 'e1', 'e8');
  await expect(status(page)).toContainText('You found it');
  await expect(figure(page, 'Rating')).toHaveText(rating!);
  await expect(figure(page, 'Solved')).toHaveText('0');
  await expect(page.getByTestId('change')).toHaveCount(0);
});

test('a practice try does not show the change of the rating again', async ({ page }) => {
  await open(page, './en/puzzles/?theme=fork');
  const change = page.getByTestId('change');
  await clickMove(page, 'a1', 'a8');
  await expect(change).toHaveText(/\+16$/);

  await button(page, 'Retry').click();
  await expect(status(page)).toContainText('just for practice');
  await clickMove(page, 'a1', 'a7');
  await expect(status(page)).toContainText('Not the right move');
  await expect(change).toHaveCount(0);
  await button(page, 'Retry').click();
  await clickMove(page, 'a1', 'a8');
  await expect(status(page)).toContainText('You found it');
  await expect(change).toHaveCount(0);
  await expect(figure(page, 'Rating')).toHaveText('816');

  // Nor does a reload bring it back.
  await page.reload();
  await expect(status(page)).toContainText('You found it');
  await expect(change).toHaveCount(0);
});

test('a hint marks the piece to move, and is not forgotten by a reload', async ({ page }) => {
  await open(page, './en/puzzles/?theme=fork');
  await button(page, 'Hint').click();
  await expect(square(page, 'a1').locator('[data-tone="hint"]')).toBeVisible();
  await expect(status(page)).toContainText('a1');

  await page.reload();
  await expect(status(page)).toContainText('Find the best move.');
  // The other rook mates as well: any mate is right on the last move.
  await clickMove(page, 'b2', 'b8');
  await expect(status(page)).toContainText('Solved!');
  await expect(page.getByTestId('change')).toHaveText(/\+8$/);

  // The finished puzzle is still there after a reload, and is not counted again.
  await page.reload();
  await expect(status(page)).toContainText('Solved!');
  await expect(figure(page, 'Rating')).toHaveText('808');
  await expect(button(page, 'Next puzzle')).toBeVisible();
});

test('the list of themes opens a theme, and "Back" goes back', async ({ page }) => {
  await open(page);
  await page.getByTestId('theme').click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Choose a theme');
  await expect(page).toHaveURL(/\/en\/puzzles\/#themes$/);
  await expect(page.getByTestId('themes').getByRole('link')).toHaveCount(33);

  await page.getByRole('link', { name: 'Fork' }).click();
  await expect(page).toHaveURL(/\/en\/puzzles\/\?theme=fork$/);
  await expect(page.getByTestId('theme')).toContainText('Fork');
  await boardReady(page);
  await expect(page.getByTestId('fen')).toContainText('1R3PPP/R5K1 w');

  await page.goBack();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Choose a theme');
  await page.goBack();
  await expect(page.getByTestId('theme')).toContainText('All themes');
  await expect(page.getByTestId('fen')).toHaveText(TO_SOLVE);
});

test('a puzzle can be solved with the keyboard alone', async ({ page, isMobile }) => {
  test.skip(isMobile, 'a phone has no keyboard');
  await open(page, './en/puzzles/?theme=fork');
  await square(page, 'a1').locator('[role="button"]').focus();
  await page.keyboard.press('Space');
  await page.waitForTimeout(100);
  for (let step = 0; step < 7; step++) await page.keyboard.press('ArrowUp');
  await page.keyboard.press('Space');
  await expect(status(page)).toContainText('Solved!');

  for (let presses = 0; presses < 12; presses++) {
    if (await button(page, 'Next puzzle').evaluate((el) => el === document.activeElement)) break;
    await page.keyboard.press('Tab');
  }
  await expect(button(page, 'Next puzzle')).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(status(page)).toContainText('No new puzzles here');
  await expect(page.getByRole('link', { name: 'Choose a theme' })).toBeFocused();
});

test('it works where the browser stores nothing', async ({ page }) => {
  await page.addInitScript(() => {
    for (const name of ['localStorage', 'sessionStorage', 'indexedDB']) {
      Object.defineProperty(window, name, {
        get() {
          throw new DOMException('The operation is insecure.', 'SecurityError');
        },
      });
    }
  });
  await open(page);
  await solveTwoMoves(page);
  await expect(figure(page, 'Solved')).toHaveText('1');
  await button(page, 'Next puzzle').click();
  await expect(status(page)).toContainText('Find the best move.');
  await solveTwoMoves(page);
  await expect(figure(page, 'Streak')).toHaveText('2');
});

test('files that do not load are asked for again', async ({ page }) => {
  await mockPuzzles(page);
  await page.route('**/data/puzzles/fork/800.json', (route) => route.abort(), { times: 1 });
  await page.goto('./en/puzzles/?theme=fork');
  await expect(status(page)).toContainText('The puzzles did not load');
  await button(page, 'Retry').click();
  await expect(status(page)).toContainText('Find the best move.');
});

test('the puzzles the site ships are there', async ({ page, baseURL }) => {
  const problems = watch(page, baseURL);
  await page.goto('./ru/puzzles/?theme=mateIn1');
  await expect(status(page)).toContainText('Найдите лучший ход.');
  await expect(page.getByTestId('theme')).toContainText('Мат в 1 ход');
  await expect(page.getByTestId('board').locator('[data-piece]')).not.toHaveCount(0);
  await button(page, 'Решение').click();
  await expect(status(page)).toContainText('Это было решение');
  expect(problems).toEqual([]);
});

test.describe('layout', () => {
  test('the focus that moves on after a tap has no ring', async ({ page }) => {
    await open(page, './en/puzzles/?theme=fork');
    await clickMove(page, 'a1', 'a8');
    const next = button(page, 'Next puzzle');
    await expect(next).toBeFocused();
    await expect(next).toHaveCSS('outline-style', 'none');
    await page.keyboard.press('Shift');
    await expect(next).toHaveCSS('outline-style', 'solid');
  });

  // In Russian this theme has the longest name, which takes two lines.
  for (const [width, height] of [
    [1366, 625],
    [1280, 600],
    [900, 700],
  ]) {
    test(`the results stay in view after the end at ${width}x${height}`, async ({
      page,
      isMobile,
    }) => {
      test.skip(isMobile, 'a phone has the panel under the board');
      await page.setViewportSize({ width, height });
      await mockPuzzles(page);
      await page.goto('./ru/puzzles/?theme=clearance');
      await expect(page.getByTestId('fen')).toContainText(' w ');
      await clickMove(page, 'a1', 'a8');
      await expect(page.getByTestId('about')).toBeVisible();

      const bottom = (id: string) =>
        page.getByTestId(id).evaluate((element) => element.getBoundingClientRect().bottom);
      expect(await bottom('stats')).toBeLessThanOrEqual((await bottom('board')) + 1);
      // A theme that is reached with the keyboard is not behind the results.
      const themes = page.getByTestId('about').getByRole('link');
      await button(page, 'Следующая задача').focus();
      const count = await themes.count();
      for (let index = 0; index < count; index++) {
        while (!(await themes.nth(index).evaluate((link) => link === document.activeElement))) {
          await page.keyboard.press('Tab');
        }
        const top = (await page.getByTestId('stats').boundingBox())!.y;
        const box = (await themes.nth(index).boundingBox())!;
        expect(box.y + box.height).toBeLessThanOrEqual(top);
      }
    });
  }

  for (const lang of ['en', 'ru']) {
    test(`nothing overflows, and the panel is in reach (${lang})`, async ({ page, isMobile }) => {
      await mockPuzzles(page);
      await page.goto(`./${lang}/puzzles/?theme=fork`);
      await expect(page.getByTestId('fen')).toContainText(' w ');
      await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
      await expect(status(page)).toBeInViewport({ ratio: 1 });
      const solution = button(page, lang === 'en' ? 'Solution' : 'Решение');
      await expect(solution).toBeInViewport({ ratio: 1 });
      expect(await fitsTheWindow(page)).toBe(true);

      await clickMove(page, 'a1', 'a8');
      const next = button(page, lang === 'en' ? 'Next puzzle' : 'Следующая задача');
      await expect(next).toBeInViewport({ ratio: 1 });
      expect(await fitsTheWindow(page)).toBe(true);
      const targets = page.getByTestId('board-side').locator('a, button');
      if (isMobile) await expectTouchTargets(targets);

      await page.getByTestId('theme').click();
      await expect(page.getByTestId('themes')).toBeVisible();
      expect(await fitsTheWindow(page)).toBe(true);
      if (isMobile) await expectTouchTargets(page.locator('main').locator('a, button'));
    });
  }

  async function expectTouchTargets(targets: ReturnType<Page['locator']>): Promise<void> {
    const sizes = await targets.evaluateAll((elements) =>
      elements.map((element) => {
        const { width, height } = element.getBoundingClientRect();
        return { name: element.textContent, width, height };
      }),
    );
    expect(sizes.length).toBeGreaterThan(1);
    for (const { name, width, height } of sizes) {
      expect(width, name ?? '').toBeGreaterThanOrEqual(44);
      expect(height, name ?? '').toBeGreaterThanOrEqual(44);
    }
  }
});
