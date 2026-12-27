import { expect, type Page, test } from '@playwright/test';
import { getDict } from '../src/i18n';
import { LOCALES } from '../src/i18n/config';
import { boardReady, clickMove, drawnPieces, fenOf, square, watch, withSettings } from './helpers';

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

/** What there is to do in a puzzle that ends in mate, whatever the number of moves. */
const TASK = /Can you find mate in (one|two)\?/;

/** Opens the page and waits until the opponent has moved. */
async function open(page: Page, path = './en/puzzles/'): Promise<void> {
  await mockPuzzles(page);
  await page.goto(path);
  await expect(status(page)).toContainText(TASK);
}

/** The button for the hint shows the solution next, but not to a double click. */
async function showSolution(page: Page, hint = 'Hint', solution = 'Solution'): Promise<void> {
  await button(page, hint).click();
  await page.waitForTimeout(450);
  await button(page, solution).click();
}

/** The rectangle of an element, in the window. */
async function boxOf(page: Page, id: string) {
  const { x, y, width, height } = (await page.getByTestId(id).boundingBox())!;
  return { x, y, right: x + width, bottom: y + height };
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
    `/chess_learn/en/analysis/?${new URLSearchParams({ fen: TO_SOLVE })}`,
  );

  await button(page, 'Next puzzle').click();
  await expect(status(page)).toContainText(TASK);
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
  // The wrong move stands on the board, and a tap that comes at once does not take it back. The
  // page taps by itself: on a busy machine a tap from here comes too late for that.
  await page.evaluate(() => {
    const said = document.querySelector('[data-testid="status"]')!;
    const observer = new MutationObserver(() => {
      if (!said.textContent?.includes('Not the right move')) return;
      observer.disconnect();
      const tap = { bubbles: true, button: 0, isPrimary: true };
      const square = document.querySelector('[data-testid="board"] [data-square="e7"]')!;
      square.dispatchEvent(new PointerEvent('pointerdown', tap));
      square.dispatchEvent(new PointerEvent('pointerup', tap));
      document.body.dataset.tapped = '';
    });
    observer.observe(said, { subtree: true, childList: true, characterData: true });
  });
  await clickMove(page, 'e2', 'e7');
  await expect(page.locator('body[data-tapped]')).toBeAttached();
  await expect(status(page)).toContainText('Not the right move');
  await expect(page.getByTestId('change')).toHaveText(/\u221216$|\u221215$/);

  await button(page, 'Solution').click();
  await expect(status(page)).toContainText('Watch the moves');
  await expect(status(page)).toContainText('That was the solution');
  await expect.poll(() => drawnPieces(page)).toBe('4R2k/5ppp/8/8/8/8/5PPP/6K1');
  await expect(figure(page, 'Failed')).toHaveText('1');

  // Trying it again changes no figure.
  const rating = await figure(page, 'Rating').textContent();
  await button(page, 'Try again').click();
  await expect(status(page)).toContainText('Can you find mate in two? This is just for practice.');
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

  await button(page, 'Try again').click();
  await expect(status(page)).toContainText('just for practice');
  await clickMove(page, 'a1', 'a7');
  await expect(status(page)).toContainText('Not the right move');
  await expect(change).toHaveCount(0);
  await button(page, 'Try again').click();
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
  await expect(status(page)).toContainText(TASK);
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

test('a double click presses no button that takes the place of another', async ({ page }) => {
  await open(page);
  /** Two real clicks at one point near the left edge, where the next button will be. */
  async function pressTwice(name: string): Promise<void> {
    const box = (await button(page, name).boundingBox())!;
    const [x, y] = [box.x + Math.min(60, box.width / 2), box.y + box.height / 2];
    await page.mouse.click(x, y);
    await page.waitForTimeout(150);
    await page.mouse.click(x, y);
  }
  await solveTwoMoves(page);
  await pressTwice('Next puzzle');
  await expect(status(page)).toContainText(TASK);
  await expect(page.locator('[data-tone="hint"]')).toHaveCount(0);

  // "Solution" becomes "Try again", which would take the solution back.
  await page.waitForTimeout(450);
  await button(page, 'Hint').click();
  await page.waitForTimeout(450);
  await pressTwice('Solution');
  await expect(status(page)).toContainText('Watch the moves');
  await expect(status(page)).toContainText('That was the solution');
});

test('Back and Forward look at the earlier positions, and so do the arrow keys', async ({
  page,
  isMobile,
}) => {
  await open(page);
  await clickMove(page, 'e2', 'e8');
  await expect(status(page)).toContainText('Find the next move.');
  const now = await fenOf(page);
  const [back, forward] = [button(page, 'Back'), button(page, 'Forward')];
  await expect(forward).toBeDisabled();
  for (let step = 0; step < 3; step++) await back.click();
  await expect(page.getByTestId('fen')).toHaveText(TWO_MOVES);
  await expect.poll(() => drawnPieces(page)).toBe(TWO_MOVES.split(' ')[0]);
  await expect(back).toBeDisabled();
  await expect(forward).toBeFocused();

  // An earlier position is only looked at.
  await forward.click();
  await clickMove(page, 'e2', 'e8');
  await expect(page.getByTestId('fen')).toHaveText(TO_SOLVE);

  if (isMobile) {
    await forward.click();
    await forward.click();
  } else {
    await page.keyboard.press('ArrowLeft');
    await expect(page.getByTestId('fen')).toHaveText(TWO_MOVES);
    for (let step = 0; step < 3; step++) await page.keyboard.press('ArrowRight');
  }
  await expect(page.getByTestId('fen')).toHaveText(now);
  await expect(forward).toBeDisabled();
  await expect.poll(() => drawnPieces(page)).toBe(now.split(' ')[0]);
  await clickMove(page, 'e1', 'e8');
  await expect(status(page)).toContainText('Solved!');
});

test('the clock counts to the result and begins again with the next puzzle', async ({ page }) => {
  await page.clock.install();
  await open(page);
  const clock = page.getByTestId('clock');
  await expect(clock).toHaveText(/ 00:0\d$/);
  await page.clock.fastForward('01:05');
  await expect(clock).toHaveText(/ 01:[01]\d$/);
  await solveTwoMoves(page);
  const end = await clock.textContent();
  await page.clock.fastForward('10:00');
  await expect(clock).toHaveText(end!);
  await button(page, 'Next puzzle').click();
  await expect(clock).toHaveText(/ 00:0\d$/);
});

test('the clock draws nothing anew but itself', async ({ page }) => {
  await open(page);
  await page.waitForTimeout(500);
  const changed = await page.evaluate(async () => {
    const seen: string[] = [];
    const observer = new MutationObserver((records) => {
      for (const { target } of records) {
        const element = target instanceof Element ? target : target.parentElement;
        seen.push(element?.closest('[data-testid]')?.getAttribute('data-testid') ?? '?');
      }
    });
    observer.observe(document.querySelector('main')!, {
      subtree: true,
      childList: true,
      characterData: true,
      attributes: true,
    });
    await new Promise((resolve) => setTimeout(resolve, 2500));
    return [...new Set(seen)];
  });
  // Tai looks up from the words to the board once: the eyes alone move, and not with the clock.
  expect(changed.filter((name) => name !== 'tai')).toEqual(['clock']);
});

test('the list of themes opens a theme, and "Back" goes back', async ({ page }) => {
  await open(page);
  await page.getByTestId('theme').click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Choose a theme');
  await expect(page).toHaveURL(/\/en\/puzzles\/#themes$/);
  await expect(page.getByTestId('themes').getByRole('link')).toHaveCount(33);

  await page.getByRole('link', { name: /^Fork/ }).click();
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
  await expect(status(page)).toContainText(TASK);
  await solveTwoMoves(page);
  await expect(figure(page, 'Streak')).toHaveText('2');
});

test('files that do not load are asked for again', async ({ page }) => {
  await mockPuzzles(page);
  await page.route('**/data/puzzles/fork/800.json', (route) => route.abort(), { times: 1 });
  await page.goto('./en/puzzles/?theme=fork');
  await expect(status(page)).toContainText('The puzzles did not load');
  await button(page, 'Retry').click();
  await expect(status(page)).toContainText(TASK);
});

test('the puzzles the site ships are there', async ({ page, baseURL }) => {
  const problems = watch(page, baseURL);
  await page.goto('./ru/puzzles/?theme=mateIn1');
  await expect(status(page)).toContainText('Сможете поставить мат в один ход?');
  await expect(page.getByTestId('theme')).toContainText('Мат в 1 ход');
  await expect(page.getByTestId('board').locator('[data-piece]')).not.toHaveCount(0);
  await showSolution(page, 'Подсказка', 'Решение');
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

  // In Russian this theme has the longest name.
  for (const [width, height] of [
    [1366, 625],
    [1280, 600],
    [900, 700],
  ]) {
    test(`everything stays in reach after the end at ${width}x${height}`, async ({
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

      const [stats, about, bar, board] = [
        await boxOf(page, 'stats'),
        await boxOf(page, 'about'),
        await boxOf(page, 'bar'),
        await boxOf(page, 'board'),
      ];
      expect(about.y).toBeGreaterThanOrEqual(stats.bottom);
      expect(bar.y).toBeGreaterThanOrEqual(about.bottom);
      expect(bar.bottom).toBeLessThanOrEqual(board.bottom + 1);
      // A theme that is reached with the keyboard comes into view between the two.
      const themes = page.getByTestId('about').getByRole('link');
      await page.getByTestId('theme').focus();
      const count = await themes.count();
      for (let index = 0; index < count; index++) {
        while (!(await themes.nth(index).evaluate((link) => link === document.activeElement))) {
          await page.keyboard.press('Tab');
        }
        const box = (await themes.nth(index).boundingBox())!;
        expect(box.y).toBeGreaterThanOrEqual(about.y);
        expect(box.y + box.height).toBeLessThanOrEqual(about.bottom);
      }
    });
  }

  for (const [width, height] of [
    [390, 844],
    [390, 664],
    [360, 640],
  ]) {
    test(`a phone of ${width}x${height} shows it all at once, one part under the other`, async ({
      page,
      isMobile,
    }) => {
      test.skip(!isMobile, 'a computer has the panel beside the board');
      await page.setViewportSize({ width, height });
      await mockPuzzles(page);
      await page.goto('./ru/puzzles/?theme=clearance');
      await expect(page.getByTestId('fen')).toContainText(' w ');
      const parts = async () => {
        const theme = await boxOf(page, 'theme');
        const [said, board, stats, bar] = [
          await boxOf(page, 'status'),
          await boxOf(page, 'board'),
          await boxOf(page, 'stats'),
          await boxOf(page, 'bar'),
        ];
        return { theme, said, board, stats, bar };
      };
      const before = await parts();
      expect(before.said.y).toBeGreaterThanOrEqual(before.theme.bottom);
      expect(before.board.y).toBeGreaterThanOrEqual(before.said.bottom);
      expect([before.board.x, before.board.right]).toEqual([0, width]);
      expect(before.stats.y).toBeGreaterThanOrEqual(before.board.bottom);
      expect(before.bar.y).toBeGreaterThanOrEqual(before.board.bottom);
      expect(before.bar.bottom).toBeCloseTo(height, 0);
      // The results have their place between the board and the bar on a screen of common height.
      if (height > 800) expect(before.bar.y).toBeGreaterThanOrEqual(before.stats.bottom);

      // Everything comes to rest where it was when Tai has something else to say.
      await clickMove(page, 'a1', 'a7');
      await expect(status(page)).toContainText('Неверный ход');
      await expect.poll(parts).toEqual(before);
      await button(page, 'Ещё раз').click();
      await clickMove(page, 'a1', 'a8');
      await expect(button(page, 'Следующая задача')).toBeInViewport({ ratio: 1 });
      await expect.poll(parts).toEqual(before);
      // What comes after the end can be scrolled out from behind the bar.
      const about = page.getByTestId('about');
      await about.evaluate((element) => element.scrollIntoView({ block: 'end' }));
      await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
      expect((await boxOf(page, 'about')).bottom).toBeLessThanOrEqual((await boxOf(page, 'bar')).y);
    });
  }

  // Two phones in a browser that shows its bars, and a small one.
  for (const [width, height] of [
    [390, 664],
    [375, 553],
    [360, 640],
  ]) {
    test(`another puzzle or try brings Tai into view at ${width}x${height}`, async ({
      page,
      isMobile,
    }) => {
      test.skip(!isMobile, 'a computer has everything in view');
      await page.setViewportSize({ width, height });
      await open(page);
      const toTheEnd = () => page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
      await solveTwoMoves(page);
      await expect(page.getByTestId('about')).toBeVisible();
      await toTheEnd();
      await expect(status(page)).not.toBeInViewport({ ratio: 1 });
      await button(page, 'Next puzzle').click();
      await expect(status(page)).toContainText(TASK);
      await expect(status(page)).toBeInViewport({ ratio: 1 });

      await solveTwoMoves(page);
      await toTheEnd();
      await page.getByTestId('about').getByRole('button', { name: 'Try again' }).click();
      await expect(status(page)).toContainText(TASK);
      await expect(status(page)).toBeInViewport({ ratio: 1 });
    });
  }

  test('the whole board stands above the bar at 320x568', async ({ page, isMobile }) => {
    test.skip(!isMobile, 'a computer has the bar beside the board');
    await page.setViewportSize({ width: 320, height: 568 });
    await open(page);
    const firstRank = (await square(page, 'a1').boundingBox())!;
    expect(firstRank.y + firstRank.height).toBeLessThanOrEqual((await boxOf(page, 'bar')).y);
    expect(firstRank.width).toBeGreaterThan(34);
  });

  test('no sideways scrolling at 320 pixels', async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 568 });
    await mockPuzzles(page);
    await page.goto('./ru/puzzles/?theme=clearance');
    await expect(page.getByTestId('fen')).toContainText(' w ');
    expect(await fitsTheWindow(page)).toBe(true);
    await clickMove(page, 'a1', 'a7');
    await expect(status(page)).toContainText('Неверный ход');
    expect(await fitsTheWindow(page)).toBe(true);
    await expect(button(page, 'Вперёд')).toBeInViewport({ ratio: 1 });
    await button(page, 'Решение').click();
    await expect(button(page, 'Следующая задача')).toBeInViewport({ ratio: 1 });
    expect(await fitsTheWindow(page)).toBe(true);
    // The longest texts keep to the bubble, once they have come to rest in it.
    const isInside = () =>
      status(page).evaluate((bubble) => {
        const { top, bottom } = bubble.getBoundingClientRect();
        return [...bubble.children].every((part) => {
          const box = part.getBoundingClientRect();
          return box.top >= top && box.bottom <= bottom;
        });
      });
    await expect.poll(isInside).toBe(true);
    await page.getByTestId('about').getByRole('button', { name: 'Ещё раз' }).click();
    await expect(status(page)).toContainText('Это просто тренировка.');
    await expect.poll(isInside).toBe(true);
  });

  for (const lang of LOCALES) {
    test(`nothing overflows, and the panel is in reach (${lang})`, async ({ page, isMobile }) => {
      await mockPuzzles(page);
      await page.goto(`./${lang}/puzzles/?theme=fork`);
      await expect(page.getByTestId('fen')).toContainText(' w ');
      await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
      await expect(status(page)).toBeInViewport({ ratio: 1 });
      const hint = button(page, getDict(lang).common.actions.hint);
      await expect(hint).toBeInViewport({ ratio: 1 });
      if (isMobile) await expectTouchTargets(page.locator('main').locator('a, button'));
      expect(await fitsTheWindow(page)).toBe(true);

      await clickMove(page, 'a1', 'a8');
      const next = button(page, getDict(lang).puzzles.actions.next);
      await expect(next).toBeInViewport({ ratio: 1 });
      expect(await fitsTheWindow(page)).toBe(true);
      if (isMobile) await expectTouchTargets(page.locator('main').locator('a, button'));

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

test.describe('movement', () => {
  /** Counts what the page animates by script. */
  const countAnimations = (page: Page) =>
    page.addInitScript(() => {
      const own = window as unknown as { played: number };
      own.played = 0;
      const { animate } = Element.prototype;
      Element.prototype.animate = function (...args) {
        own.played += 1;
        return animate.apply(this, args);
      };
    });
  const played = (page: Page) =>
    page.evaluate(() => (window as unknown as { played: number }).played);
  /** Four solved puzzles: the next one brings level 2 and the rank of tai. */
  const almostTai = (page: Page) =>
    page.evaluate(
      () =>
        new Promise<void>((resolve) => {
          const opening = indexedDB.open('chess-learn');
          opening.onsuccess = () => {
            const all = opening.result.transaction('puzzleProfile', 'readwrite');
            const profile = { solved: 4, failed: 0, streak: 4, bestStreak: 4, rating: 860 };
            all.objectStore('puzzleProfile').put(profile, 'profile');
            all.oncomplete = () => {
              opening.result.close();
              resolve();
            };
          };
        }),
    );

  for (const way of ['setting', 'system'] as const) {
    test(`nothing moves where the ${way} says so, and all is told the same`, async ({ page }) => {
      await countAnimations(page);
      if (way === 'setting') await withSettings(page, { animation: 'off' });
      else await page.emulateMedia({ reducedMotion: 'reduce' });
      await open(page);
      await almostTai(page);
      await page.reload();
      await expect(status(page)).toContainText(TASK);
      await solveTwoMoves(page);
      await expect(page.getByTestId('change')).toHaveText(/\+1[2-4]$/);
      await expect(status(page).locator('img')).toHaveAttribute('src', /ranks\/tai\.svg$/);
      expect(await figure(page, 'Rating').textContent()).toMatch(/^87[2-4]$/);
      expect(await played(page)).toBe(0);
    });
  }

  test('a new rank has its moment, which a press ends, and nothing is left of it', async ({
    page,
  }) => {
    await open(page);
    await almostTai(page);
    await page.reload();
    await expect(status(page)).toContainText(TASK);
    await solveTwoMoves(page);
    const picture = status(page).locator('img');
    const width = () => picture.evaluate((image) => image.getBoundingClientRect().width);
    await expect.poll(width).toBeGreaterThan(60);
    await page.keyboard.press('Shift');
    await expect.poll(width).toBe(28);
    // The numbers arrive wherever they were on their way.
    await expect(figure(page, 'Rating')).toHaveText(/^87[2-4]$/);
    await expect(page.getByTestId('stats').locator('[aria-hidden="true"]:not(svg)')).toHaveCount(0);
    expect(await fitsTheWindow(page)).toBe(true);
  });

  test('a new rank is the first thing that is said, with its name beside the picture', async ({
    page,
  }) => {
    await open(page);
    await almostTai(page);
    await page.reload();
    await expect(status(page)).toContainText(TASK);
    // Everything the bubble says from now on, as a screen reader hears it.
    await page.evaluate(() => {
      const own = window as unknown as { heard: string[]; names: string[] };
      own.heard = [];
      own.names = [];
      const said = document.querySelector('[data-testid="status"]')!;
      new MutationObserver(() => {
        const text = said.querySelector('[data-words="text"]')?.textContent ?? '';
        if (own.heard.at(-1) !== text) own.heard.push(text);
        const name = said.querySelector('span[aria-hidden] > b')?.parentElement?.textContent;
        if (name) own.names.push(name);
      }).observe(said, { subtree: true, childList: true, characterData: true });
    });
    await solveTwoMoves(page);
    await expect(figure(page, 'Rating')).toHaveText(/^87[2-4]$/);
    const { heard, names } = await page.evaluate(() => {
      const own = window as unknown as { heard: string[]; names: string[] };
      return { heard: own.heard, names: own.names };
    });
    // Nothing comes between the task and the news.
    expect(heard.at(-2)).toContain('Find the next move.');
    expect(heard.at(-1)).toBe('New rank: tai, the second year!');
    expect(names[0]).toBe('taithe second year');
    // It goes with the picture.
    await expect(status(page).locator('span[aria-hidden] > b')).toHaveCount(0);
  });

  test('the figures of a puzzle do not go on over the next one', async ({ page }) => {
    await open(page);
    await solveTwoMoves(page);
    // The page presses by itself: from here a press may come when all is over.
    const before = await page.evaluate(async () => {
      const name = 'Next puzzle';
      const next = () =>
        [...document.querySelectorAll('button')].find((each) => each.textContent?.includes(name));
      while (!next()) await new Promise((resolve) => requestAnimationFrame(resolve));
      next()!.click();
      return document.querySelector('[data-testid="stats"] dd')!.textContent;
    });
    expect(before).toMatch(/^81[67]$/);
    await expect(status(page)).toContainText('Black to move');
    await expect(page.getByTestId('stats').locator('span[aria-hidden]')).toHaveCount(0);
  });

  test('"Next puzzle" does not wait for the moment of a new rank', async ({ page }) => {
    await open(page);
    await almostTai(page);
    await page.reload();
    await expect(status(page)).toContainText(TASK);
    await solveTwoMoves(page);
    await expect(status(page).locator('img')).toBeVisible();
    await button(page, 'Next puzzle').click();
    await expect(status(page)).toContainText('Black to move', { timeout: 2000 });
    await expect(status(page).locator('img')).toHaveCount(0);
  });
});
