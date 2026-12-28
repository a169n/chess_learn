import { readdir } from 'node:fs/promises';
import { expect, type Locator, type Page, test } from '@playwright/test';
import {
  clickMove,
  drawnPieces,
  offCentre,
  openPage,
  square,
  switchLanguage,
  scrollsRoundTai,
  underTai,
  watch,
} from './helpers';
import { puzzles as en } from '../src/i18n/en/puzzles';
import { puzzles as ru } from '../src/i18n/ru/puzzles';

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
  await switchLanguage(page, 'Русский');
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
  // They are the right scripts: the words of the player are in them, in every language.
  expect(code).toContain('Look at the board again');
  expect(code).toContain('Теперь найдите следующий ход');

  // The longest stretch of plain words of every text in the steps of every lesson. (A title may
  // well be in a script: a lesson and a theme of the puzzles can have the same name.)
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
    const { lesson } = (await import(new URL(name, dir).pathname)) as {
      lesson: { steps: unknown };
    };
    collect(lesson.steps);
  }
  expect(texts.length).toBeGreaterThan(10);
  // A lesson may be called what its puzzles are called, and those names are in every script.
  const themes = [en, ru].flatMap(({ themes }) => Object.values(themes).map(({ name }) => name));
  const found = texts.filter((text) => code.includes(text) && !themes.includes(text));
  expect(found).toEqual([]);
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

/** Opens the-rook with its first `steps` steps done. */
async function openRookAt(page: Page, steps: number) {
  await openPage(page, ROOK);
  await page.evaluate(
    (stepIndex) =>
      new Promise<void>((resolve, reject) => {
        const opening = indexedDB.open('chess-learn');
        opening.onerror = () => reject(opening.error);
        opening.onsuccess = () => {
          const database = opening.result;
          const saving = database.transaction('lessons', 'readwrite');
          const row = {
            lessonId: 'the-rook',
            stepIndex,
            completed: false,
            mistakes: 0,
            updatedAt: 1,
          };
          saving.objectStore('lessons').put(row, row.lessonId);
          saving.oncomplete = () => {
            database.close();
            resolve();
          };
        };
      }),
    steps,
  );
  await page.reload();
  await expect(count(page)).toHaveText(`Step ${steps + 1} of 9`);
}

for (const [name, width, height] of [
  ['a phone with the bars of its browser', 390, 664],
  ['a phone held sideways', 844, 390],
  ['a tablet', 768, 1024],
  ['a low window with the panel at the side', 900, 560],
] as const) {
  test(`the answers stay in view above what is said to them: ${name}`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await openRookAt(page, 2);
    const answers = page.getByRole('group', { name: 'Answers' }).getByRole('button');
    const last = answers.last();
    await last.scrollIntoViewIfNeeded();
    // Clear of the buttons that stand at the bottom of the window.
    await last.evaluate((element) => element.scrollIntoView({ block: 'center' }));

    /** The part of the window, or of the panel, between its top and what is said. */
    const inView = async (element: Locator) => {
      const box = (await element.boundingBox())!;
      const dock = (await feedback(page).boundingBox())!;
      const top = width >= 900 || height < 480 ? (await count(page).boundingBox())!.y : 0;
      return box.y >= top && box.y + box.height <= dock.y && dock.y + dock.height <= height;
    };
    await page.getByRole('button', { name: 'One move' }).click();
    await expect(feedback(page)).toContainText('Not this one.');
    for (const answer of await answers.all()) {
      await expect.poll(() => inView(answer)).toBe(true);
    }

    await page.getByRole('button', { name: 'Two moves' }).click();
    await expect(feedback(page)).toContainText('Correct!');
    await expect.poll(() => inView(page.locator('[data-answer="right"]'))).toBe(true);
  });
}

test('Tai comes with an answer and covers no word of it', async ({ page }) => {
  await openRookAt(page, 2);
  const tai = page.getByTestId('answer-tai');
  await expect(tai).toHaveCount(0);
  await page.getByRole('button', { name: 'One move' }).click();
  await expect(tai.getByTestId('tai')).toHaveAttribute('data-mood', /doubtful|sorry|puzzled/);
  await expect.poll(() => underTai(tai)).toEqual([]);
  // A phone held sideways, where a long answer scrolls: a short one does not.
  const { width, height } = page.viewportSize()!;
  await page.setViewportSize({ width: 844, height: 390 });
  await expect.poll(() => scrollsRoundTai(tai)).toBe(0);
  await page.setViewportSize({ width, height });
  await page.getByRole('button', { name: 'Two moves' }).click();
  await expect(tai.getByTestId('tai')).toHaveAttribute('data-mood', /pleased|proud|eager/);
  for (const [width, height] of [
    [320, 568],
    [390, 664],
    [844, 390],
    [1280, 800],
  ]) {
    await page.setViewportSize({ width, height });
    await expect.poll(() => underTai(tai), `${width}x${height}`).toEqual([]);
  }
  // It goes with the answer.
  await next(page).click();
  await expect(tai).toHaveCount(0);
});

test('"Hint" stands in the middle of its button where that has no lamp', async ({ page }) => {
  await page.setViewportSize({ width: 667, height: 375 });
  await openRookAt(page, 4);
  const hint = page.getByRole('button', { name: 'Hint' });
  await expect(hint.locator('svg')).toBeHidden();
  expect(await offCentre(hint)).toBeLessThan(1.5);
});

test('a sign says that the text goes on under the buttons', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 664 });
  await openPage(page, ROOK);
  const sign = page.getByTestId('more-below');
  await expect(sign).toHaveCSS('opacity', '1');
  await page.getByText('About this lesson').scrollIntoViewIfNeeded();
  await expect(sign).toHaveCSS('opacity', '0');
});

for (const [name, width, height] of [
  ['a phone held sideways', 844, 390],
  ['a small phone held sideways', 667, 375],
  ['a small phone', 360, 640],
  ['a phone with the bars of its browser', 390, 664],
] as const) {
  test(`the sign for more text covers no board and hardly any text: ${name}`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await openRookAt(page, 7);
    // As a learner comes to the step: from the one before it.
    await page.getByRole('button', { name: 'Back' }).click();
    await next(page).click();
    await expect(count(page)).toHaveText('Step 8 of 9');

    const sign = page.getByTestId('more-below');
    const expectItSmall = async () => {
      // Where the page has come to rest.
      await page.waitForTimeout(500);
      const board = (await page.getByTestId('board').boundingBox())!;
      const box = (await sign.boundingBox())!;
      const isShown = (await sign.evaluate((element) => getComputedStyle(element).opacity)) > '0';
      const isBeside = box.x >= board.x + board.width;
      if (isShown && !isBeside) expect(box.y).toBeGreaterThanOrEqual(board.y + board.height);
      expect(box.height).toBeLessThanOrEqual(16);
      expect(box.width).toBeLessThanOrEqual(40);
    };
    await expectItSmall();

    await page.getByRole('button', { name: 'Hint' }).click();
    await expect(feedback(page)).toContainText('The knight stands on the same file');
    await expectItSmall();
    await clickMove(page, 'e1', 'e4');
    await expect(feedback(page)).toContainText('The rook stopped one square short');
    await expectItSmall();

    // The step is solved: what is left to read is what was just said.
    await clickMove(page, 'e1', 'e5');
    await expect(feedback(page)).toContainText('Correct!');
    await expect(sign).toHaveCSS('opacity', '0');
  });
}

test('the line above the board and the text under it stand where the board stands', async ({
  page,
}) => {
  for (const [width, height] of [
    [900, 768],
    [1024, 768],
    [1100, 768],
    [1280, 800],
    [1600, 1000],
  ]) {
    await page.setViewportSize({ width, height });
    await openPage(page, ROOK);
    const left = async (selector: string) =>
      page.locator(selector).evaluate((element) => element.getBoundingClientRect().left);
    const board = await left('[data-testid="board"]');
    expect(board).toBeGreaterThanOrEqual(16);
    for (const part of ['[data-lesson-bar]', '.about h2']) {
      expect(Math.abs((await left(part)) - board), `${part} at ${width}`).toBeLessThanOrEqual(1);
    }
  }
});

test('a wrong move made with the keyboard gives the piece back to it', async ({ page }) => {
  await openRookAt(page, 7);
  const focused = () =>
    page.evaluate(
      () => document.activeElement?.closest('[data-square]')?.getAttribute('data-square') ?? null,
    );
  await square(page, 'e1').getByRole('button').focus();
  await page.keyboard.press('Space');
  // The drag library hears the keys a moment after the piece is up.
  await page.waitForTimeout(150);
  for (let i = 0; i < 3; i++) await page.keyboard.press('ArrowUp');
  await page.keyboard.press('Space');
  await expect(feedback(page)).toContainText('The rook stopped one square short');
  await expect.poll(focused).toBe('e4');
  await expect.poll(focused).toBe('e1');
  // And it stays there once the board has come to rest.
  await page.waitForTimeout(600);
  expect(await focused()).toBe('e1');
});

for (const path of [
  './en/learn/',
  './ru/learn/',
  './kk/learn/',
  ROOK,
  './ru/learn/the-rook/',
  './kk/learn/the-rook/',
]) {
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

test('a piece whose picture hangs is drawn all the same, and the picture is asked for again', async ({
  page,
}) => {
  // The first request is never answered and never refused: the browser says nothing about it.
  const asked: string[] = [];
  await page.route('**/pieces/carved/wR.webp*', async (route) => {
    asked.push(new URL(route.request().url()).search);
    if (asked.length > 1) await route.continue();
  });
  await page.goto(ROOK);
  const rook = page.locator('[data-square] [data-piece="wR"]').first();

  await expect(rook.locator('svg')).toBeVisible();

  await expect(rook.locator('img')).toBeVisible({ timeout: 20_000 });
  await expect(rook.locator('svg')).toHaveCount(0);
  expect(asked.slice(0, 2)).toEqual(['', '?1']);
});

test('a step and a lesson can be skipped, and nothing moves', async ({ page }) => {
  await openPage(page, ROOK);
  const skipStep = page.getByRole('button', { name: 'Skip step' });
  await expect(skipStep).toHaveCount(0);
  await next(page).click();
  await expect(skipStep).toBeVisible();
  const places = async () => {
    await page.waitForTimeout(500);
    const board = (await page.getByTestId('board').boundingBox())!;
    const main = (await page.getByRole('button', { name: /Continue|Check/ }).boundingBox())!;
    const bar = (await page.getByRole('progressbar').boundingBox())!;
    // (A phone scrolls the page once in a lesson, after the first answer: see scroll.ts.)
    return [board.width, main.x, main.y, bar.y - board.y, bar.width].map(Math.round);
  };
  const start = await places();
  await skipStep.click();
  await expect(count(page)).toHaveText('Step 3 of 9');
  // A question.
  await page.getByRole('button', { name: 'Two moves' }).click();
  await expect(skipStep).toHaveCount(0);
  await next(page).click();
  await expect(count(page)).toHaveText('Step 4 of 9');
  expect(await places()).toEqual(start);

  await page.getByRole('link', { name: 'Skip lesson' }).filter({ visible: true }).last().click();
  await expect(page).toHaveURL(/\/en\/learn\/the-bishop\/$/);
  await page.goto('./en/learn/');
  await expect(page.locator('[data-lesson="the-rook"]')).toHaveText('Skipped');
  await expect(page.getByRole('link', { name: 'Continue' })).toHaveAttribute('href', /the-bishop/);

  // It is taken up where it was left.
  await openPage(page, ROOK);
  await expect(count(page)).toHaveText('Step 4 of 9');
  await next(page).click();
  await expect.poll(() => savedSteps(page)).toBe(4);
  await page.goto('./en/learn/');
  await expect(page.locator('[data-lesson="the-rook"]')).toHaveText('In progress: step 5');
});
