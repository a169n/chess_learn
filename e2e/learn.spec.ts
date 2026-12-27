import { readdir } from 'node:fs/promises';
import { expect, type Page, test } from '@playwright/test';
import { clickMove, drawnPieces, openPage, square, watch } from './helpers';

// The course map and the lesson player, on the model lesson, the-rook. Nothing here depends
// on which other lessons there are. Every step type with every field it can have is tested
// with made-up lessons in src/features/learn/LessonPage.test.tsx.

const ROOK = './en/learn/the-rook/';

const next = (page: Page) => page.getByRole('button', { name: 'Continue' });
const feedback = (page: Page) => page.getByTestId('feedback');
const count = (page: Page) => page.getByTestId('step-count');

/** The card of the-rook on the course map. */
const card = (page: Page) => page.locator('a', { has: page.locator('[data-lesson="the-rook"]') });

/**
 * How many steps of the-rook are saved as done. Saving takes a moment (some 50 ms here), and
 * a test that reloads the page is quicker than that.
 */
const savedSteps = (page: Page) =>
  page.evaluate(
    () =>
      new Promise<number>((resolve, reject) => {
        const opening = indexedDB.open('chess-learn');
        opening.onerror = () => reject(opening.error);
        opening.onsuccess = () => {
          const database = opening.result;
          const reading = database.transaction('lessons').objectStore('lessons').get('the-rook');
          reading.onerror = () => reject(reading.error);
          reading.onsuccess = () => {
            database.close();
            resolve(reading.result?.stepIndex ?? 0);
          };
        };
      }),
  );

async function pick(page: Page, ...names: string[]) {
  for (const name of names) await square(page, name).click();
}

/** Takes the-rook from its first step to its last one, with one mistake in each kind of step. */
async function solveTheRook(page: Page) {
  await expect(count(page)).toHaveText('Step 1 of 9');
  await next(page).click();

  // Collect: three moves that miss the stars, then the right way.
  await expect(count(page)).toHaveText('Step 2 of 9');
  await expect(next(page)).toBeDisabled();
  await clickMove(page, 'b2', 'c2');
  await expect(page.getByTestId('moves-left')).toHaveText('Moves left: 2');
  await clickMove(page, 'c2', 'd2');
  await clickMove(page, 'd2', 'e2');
  await expect(feedback(page)).toContainText('Out of moves.');
  await expect.poll(() => drawnPieces(page)).toBe('8/8/8/8/8/8/1R6/8');
  await clickMove(page, 'b2', 'b6');
  await expect(page.locator('[data-star]')).toHaveCount(1);
  await clickMove(page, 'b6', 'g6');
  await expect(feedback(page)).toContainText('Correct!');
  await next(page).click();

  // Choice.
  await page.getByRole('button', { name: 'One move' }).click();
  await expect(feedback(page)).toContainText('Not this one.');
  await expect(next(page)).toBeDisabled();
  await page.getByRole('button', { name: 'Two moves' }).click();
  await next(page).click();

  await expect(count(page)).toHaveText('Step 4 of 9');
  await next(page).click();

  // Select.
  await pick(page, 'g8', 'g6', 'g5', 'h7', 'f7', 'e7', 'd7');
  await page.getByRole('button', { name: 'Check' }).click();
  await expect(square(page, 'd7').locator('[data-mark-tone="wrong"]')).toBeVisible();
  await pick(page, 'd7');
  await page.getByRole('button', { name: 'Check' }).click();
  await expect(square(page, 'e7').locator('[data-mark-tone="correct"]')).toBeVisible();
  await next(page).click();

  await expect(count(page)).toHaveText('Step 6 of 9');
  await next(page).click();
  await pick(page, 'd6', 'a4');
  await page.getByRole('button', { name: 'Check' }).click();
  await next(page).click();

  // Move: the hint, the wrong move that has words of its own, another one, the right one.
  await page.getByRole('button', { name: 'Hint' }).click();
  await expect(feedback(page)).toContainText('The knight stands on the same file');
  await clickMove(page, 'e1', 'e4');
  await expect(feedback(page)).toContainText('The rook stopped one square short');
  // The rook goes back by itself.
  await expect(square(page, 'e4').locator('[data-mark-tone="wrong"]')).toBeVisible();
  await expect(square(page, 'e4').locator('[data-mark-tone="wrong"]')).toHaveCount(0);
  await expect.poll(() => drawnPieces(page)).toBe('1r6/5pkp/6p1/4n3/8/7P/5PP1/4R1K1');
  await clickMove(page, 'g1', 'h1');
  await expect(feedback(page)).toContainText('try another move');
  // Not waiting for the king to go back is fine too.
  await clickMove(page, 'e1', 'e5');
  await expect(feedback(page)).toContainText('Correct!');
  await next(page).click();

  await clickMove(page, 'a1', 'a5');
  await clickMove(page, 'a5', 'a8');
  await clickMove(page, 'a8', 'e8');
  await expect(feedback(page)).toContainText('Correct!');
  await next(page).click();
}

test('a lesson from its first step to its stars, and done on the course map', async ({
  page,
  baseURL,
}) => {
  test.setTimeout(60_000);
  const problems = watch(page, baseURL);
  await openPage(page, ROOK);
  await solveTheRook(page);

  const result = page.getByTestId('lesson-result');
  await expect(result).toContainText('Lesson complete!');
  // Five mistakes on the way.
  await expect(result).toContainText('5 mistakes');
  await expect(result.locator('[data-stars="1"]')).toBeVisible();

  await expect.poll(() => savedSteps(page)).toBe(9);
  await page.reload();
  await expect(result).toContainText('5 mistakes');

  await result.getByRole('link', { name: 'All lessons' }).click();
  await expect(page.locator('[data-lesson="the-rook"]')).toHaveText('Done');
  expect(problems).toEqual([]);
});

test('a lesson goes on where the learner left it, in the other language too', async ({ page }) => {
  await openPage(page, ROOK);
  await next(page).click();
  await clickMove(page, 'b2', 'b6');
  await clickMove(page, 'b6', 'g6');
  await expect(feedback(page)).toContainText('Correct!');

  // The step is solved: it counts, also without "Continue".
  await expect.poll(() => savedSteps(page)).toBe(2);
  await page.reload();
  await expect(count(page)).toHaveText('Step 3 of 9');
  await page.getByRole('link', { name: 'Русский' }).click();
  await expect(count(page)).toHaveText('Шаг 3 из 9');

  await page.goto('./en/learn/');
  await expect(page.locator('[data-lesson="the-rook"]')).toHaveText('In progress: step 3');
});

test('the Russian pages are in Russian', async ({ page }) => {
  await page.goto('./ru/learn/');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Уроки шахмат');
  await expect(page.locator('[data-lesson="the-rook"]')).toHaveText('Не начат');
  await expect(card(page)).toContainText('Ладья ходит по прямой');
  await card(page).click();

  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Ладья');
  await expect(page.getByTestId('step-text')).toContainText('похожа на крепостную башню');
  await expect(page.getByRole('button', { name: 'Продолжить' })).toBeEnabled();
  await expect(page.locator('[data-lesson-bar]')).not.toContainText(/[a-z]{3}/i);
  await expect(page.getByTestId('step-text')).not.toContainText(/[a-z]{3}/i);
  await expect(page.getByRole('main')).toContainText('Об этом уроке');
});

test('the course map works without scripts', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ javaScriptEnabled: false, baseURL });
  const page = await context.newPage();
  await page.goto('./en/learn/');
  await expect(page.getByRole('heading', { name: 'The rules' })).toBeVisible();
  await card(page).click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('The rook');
  await context.close();
});

test('a lesson works where the browser keeps nothing', async ({ page }) => {
  await page.addInitScript(() => {
    for (const name of ['indexedDB', 'localStorage']) {
      Object.defineProperty(window, name, {
        get() {
          throw new DOMException('The operation is insecure.', 'SecurityError');
        },
      });
    }
  });
  await openPage(page, ROOK);
  await next(page).click();
  await clickMove(page, 'b2', 'b6');
  await clickMove(page, 'b6', 'g6');
  await next(page).click();
  await expect(count(page)).toHaveText('Step 3 of 9');
});

test('no script that a lesson page loads holds a text of a lesson', async ({ page }) => {
  const scripts: Promise<string>[] = [];
  page.on('response', (response) => {
    if (response.request().resourceType() === 'script') scripts.push(response.text());
  });
  await openPage(page, ROOK);
  await page.waitForLoadState('networkidle');
  // The text of the scripts as it is meant: a bundler may write "\u043b" for "л".
  const code = (await Promise.all(scripts))
    .join('\n')
    .replace(/\\u([0-9a-f]{4})/gi, (_all, hex: string) => String.fromCharCode(parseInt(hex, 16)));
  // They are the right scripts: the words of the player are in them, in both languages.
  expect(code).toContain('Look at the board again');
  expect(code).toContain('Теперь найдите следующий ход');

  // The longest stretch of plain words of every text of every lesson.
  const dir = new URL('../src/content/lessons/data/', import.meta.url);
  const files = (await readdir(dir)).filter((name) => name.endsWith('.ts'));
  expect(files.length).toBeGreaterThan(0);
  const texts: string[] = [];
  const collect = (value: unknown): void => {
    if (typeof value === 'string') {
      const [longest] = value.split(/[^\p{L} ]+/u).sort((a, b) => b.length - a.length);
      if (longest.trim().length >= 25) texts.push(longest.trim());
    } else if (typeof value === 'object' && value !== null) {
      Object.values(value).forEach(collect);
    }
  };
  for (const name of files) {
    collect(((await import(new URL(name, dir).pathname)) as { lesson: unknown }).lesson);
  }
  expect(texts.length).toBeGreaterThan(10);
  expect(texts.filter((text) => code.includes(text))).toEqual([]);
});

test('the board and the buttons keep their places whatever is said', async ({ page }) => {
  await openPage(page, ROOK);
  const places = async () => {
    // Where the page has come to rest.
    await page.waitForTimeout(500);
    const board = (await page.getByTestId('board').boundingBox())!;
    const button = (await page.getByRole('button', { name: /Continue|Check/ }).boundingBox())!;
    return [board.y, board.width, button.x, button.y].map(Math.round);
  };
  const window = page.viewportSize()!;
  await next(page).click();
  // The second step begins with what may be the only change: a phone scrolls the header away.
  const start = await places();
  expect(start[3]).toBeLessThan(window.height - 40);

  await clickMove(page, 'b2', 'b6');
  await clickMove(page, 'b6', 'g6');
  await expect(feedback(page)).toContainText('Correct!');
  expect(await places()).toEqual(start);
});

for (const path of ['./en/learn/', './ru/learn/', ROOK, './ru/learn/the-rook/']) {
  test(`nothing is wider than the window on ${path}`, async ({ page }) => {
    for (const width of [page.viewportSize()!.width, 360]) {
      await page.setViewportSize({ width, height: 740 });
      await page.goto(path);
      await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
      await expect(page.locator('[data-status], [data-square]').first()).toBeVisible();
      const [content, view] = await page.evaluate(() => [
        document.documentElement.scrollWidth,
        document.documentElement.clientWidth,
      ]);
      expect(content).toBeLessThanOrEqual(view);
    }
  });
}
