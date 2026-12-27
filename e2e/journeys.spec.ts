import { expect, test, type Page } from '@playwright/test';
import { getDict } from '../src/i18n';
import { LOCALES } from '../src/i18n/config';
import {
  boardReady,
  clickMove,
  fenOf,
  openPage,
  openPgnTab,
  square,
  switchLanguage,
  watch,
} from './helpers';

// The ways from one section to another. Each section has its own tests; these hold what no
// section can see by itself: what one hands over, the next one takes.

const PATHS = ['learn', 'puzzles', 'play', 'review', 'analysis'] as const;

/** Black's third move allows checkmate. */
const GAME = '[White "Anna"]\n[Black "Boris"]\n\n1. e4 e5 2. Bc4 Nc6 3. Qh5 Nf6 4. Qxf7#';
const AFTER_ERROR = 'r1bqkb1r/pppp1ppp/2n2n2/4p2Q/2B1P3/8/PPPP1PPP/RNB1K1NR w KQkq - 4 4';

const button = (page: Page, name: string | RegExp) => page.getByRole('button', { name });
const main = (page: Page) => page.getByRole('main');

/** Puts one row into a store of the site's database, which a page of the site has made. */
async function save(page: Page, store: string, key: string, row: object): Promise<void> {
  await page.evaluate(
    async ([into, id, value]) => {
      const database = await new Promise<IDBDatabase>((resolve, reject) => {
        const opening = indexedDB.open('chess-learn');
        opening.onsuccess = () => resolve(opening.result);
        opening.onerror = () => reject(opening.error);
      });
      const writing = database.transaction(into as string, 'readwrite');
      writing.objectStore(into as string).put(value, id as string);
      await new Promise((resolve) => (writing.oncomplete = resolve));
      database.close();
    },
    [store, key, row] as const,
  );
}

/** Pastes the game, waits for its report and goes to Black's mistake. */
async function reviewToTheMistake(page: Page): Promise<void> {
  await page.goto('./en/review/');
  await openPgnTab(page);
  await page.getByRole('textbox', { name: /PGN/ }).fill(GAME);
  await button(page, 'Review the game').click();
  await expect(page.getByTestId('coach')).toBeVisible({ timeout: 90_000 });
  await page.getByRole('button', { name: 'Black', exact: true }).click();
  await button(page, 'Next key moment').click();
  await expect(page.getByTestId('fen')).toHaveText(AFTER_ERROR);
}

/** The corner at the bottom left of the board: a1, or h8 when Black is below. */
async function bottomLeft(page: Page): Promise<string> {
  const [a1, h8] = await Promise.all(
    ['a1', 'h8'].map(async (name) => (await square(page, name).boundingBox())!),
  );
  return a1.y > h8.y ? 'a1' : 'h8';
}

test.beforeEach(async ({ page }) => {
  test.setTimeout(120_000);
  // Only on the first page: one of the tests changes them.
  await page.addInitScript(() => {
    const settings = { reviewDepth: 'fast', sound: false, animation: 'off' };
    if (localStorage.getItem('cl.settings.v1') === null) {
      localStorage.setItem('cl.settings.v1', JSON.stringify(settings));
    }
  });
});

for (const lang of LOCALES) {
  test(`home: a link leads to every section, and back (${lang})`, async ({ page, baseURL }) => {
    const problems = watch(page, baseURL);
    for (const path of PATHS) {
      await page.goto(`./${lang}/`);
      const href = `/chess_learn/${lang}/${path}/`;
      await main(page).locator(`a[href="${href}"]`).filter({ visible: true }).first().click();
      await expect(page).toHaveURL((url) => url.pathname === href);
      await expect(main(page).getByRole('heading', { level: 1 })).toBeVisible();
      const section = page
        .getByRole('banner')
        .getByRole('link', { name: getDict(lang).common.nav[path], exact: true });
      await expect(section).toHaveAttribute('aria-current', 'page');
      await page
        .getByRole('banner')
        .getByRole('link', { name: getDict(lang).brand.fullName })
        .click();
      await expect(page).toHaveURL((url) => url.pathname === `/chess_learn/${lang}/`);
    }
    expect(problems).toEqual([]);
  });
}

test('home: the way to the games on Chess.com', async ({ page, baseURL }) => {
  const problems = watch(page, baseURL);
  for (const lang of LOCALES) {
    await page.goto(`./${lang}/`);
    await main(page)
      .getByRole('link', { name: getDict(lang).games.home })
      .click();
    await expect(page.getByRole('tab', { name: 'Chess.com' })).toHaveAttribute(
      'aria-selected',
      'true',
    );
    await expect(main(page).getByRole('textbox')).toBeFocused();
  }
  expect(problems).toEqual([]); // And Chess.com is not asked for anything yet.
});

test('play: a game that is given up is reviewed, by the names of the page', async ({
  page,
  baseURL,
}) => {
  const problems = watch(page, baseURL);
  await page.goto('./en/play/');
  await button(page, 'Start').click();
  await boardReady(page);
  await clickMove(page, 'e2', 'e4');
  await expect(page.getByTestId('spoken')).toHaveText(/^Black .*\.$/, { timeout: 30_000 });
  // A game that waits is offered on the home page.
  await page.goto('./en/');
  await main(page)
    .getByRole('link', { name: /Game in progress/ })
    .click();
  await boardReady(page);
  expect(await fenOf(page)).toContain(' w ');

  await button(page, 'Resign').click();
  await page.getByRole('dialog').getByRole('button', { name: 'Resign' }).click();
  await page.getByRole('dialog').getByRole('link', { name: 'Review this game' }).click();
  await expect(page.getByTestId('coach')).toBeVisible({ timeout: 90_000 });
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(
    'Game review: You against the computer (level 1)',
  );
  await expect(button(page, /^Move 1, White: e4/)).toHaveCount(0); // The figures come first.
  await page.getByRole('tab', { name: 'Moves' }).click();
  await expect(button(page, /^Move 1, White: e4/)).toBeVisible();

  // Played in English, and named in Russian on a Russian page.
  await switchLanguage(page, 'Русский');
  await expect(page.getByTestId('board-below')).toContainText('Вы');
  await expect(page.getByTestId('board-above')).toContainText('Компьютер (уровень 1)');
  await page.goto('./ru/');
  await expect(
    main(page).getByRole('link', { name: 'Вы против компьютера (уровень 1): поражение' }),
  ).toBeVisible();
  expect(problems).toEqual([]);
});

test('review: the analysis board opens at the same move, from the same side', async ({
  page,
  baseURL,
}) => {
  const problems = watch(page, baseURL);
  await reviewToTheMistake(page);
  expect(await bottomLeft(page)).toBe('h8');

  await button(page, 'Open in analysis').click();
  await expect(page).toHaveURL(/\/en\/analysis\/$/);
  await boardReady(page);
  await expect(page.getByTestId('fen')).toHaveText(AFTER_ERROR);
  expect(await bottomLeft(page)).toBe('h8');
  // The rest of the game is there as well.
  await page.keyboard.press('ArrowRight');
  await expect(page.getByTestId('position')).toHaveText('Checkmate: White wins');
  await expect(page.getByTestId('board-below')).toContainText('Boris');
  expect(problems).toEqual([]);
});

test('puzzles: the analysis board has the position of the puzzle, from the learner’s side', async ({
  page,
  baseURL,
}) => {
  const problems = watch(page, baseURL);
  const before = '6k1/5ppp/8/8/8/8/r4PPP/R5K1 w - - 0 1';
  const puzzle = ['black', before, 'g1h1 a2a1', 800, 'fork'];
  await page.route('**/data/puzzles/**', (route) =>
    route.request().url().endsWith('index.json')
      ? route.fulfill({
          json: { bands: [800], counts: { mixed: [1], fork: [1] }, total: 1 },
        })
      : route.fulfill({ json: [puzzle] }),
  );
  await openPage(page, './en/puzzles/');
  const toSolve = '6k1/5ppp/8/8/8/8/r4PPP/R6K b - - 1 1';
  await expect(page.getByTestId('fen')).toHaveText(toSolve);
  await clickMove(page, 'a2', 'a1');
  await expect(page.getByTestId('status')).toContainText('Solved!');

  // The language switch keeps a puzzle that has ended, too.
  await switchLanguage(page, 'Русский');
  await expect(page).toHaveURL(/\/ru\/puzzles\/$/);
  await expect(page.getByTestId('about')).toBeVisible();
  await page.getByTestId('about').getByRole('link', { name: 'Анализ' }).click();
  await expect(page).toHaveURL(/\/ru\/analysis\/\?/);
  await boardReady(page);
  await expect(page.getByTestId('fen')).toHaveText(toSolve);
  expect(await bottomLeft(page)).toBe('h8');
  expect(problems).toEqual([]);
});

test('learn: the end of a lesson with a theme leads to the puzzles of that theme', async ({
  page,
  baseURL,
}) => {
  const problems = watch(page, baseURL);
  await openPage(page, './en/learn/the-fork/');
  const steps = Number(/of (\d+)/.exec(await page.getByText(/^Step 1 of \d+$/).innerText())![1]);
  const row = { lessonId: 'the-fork', stepIndex: steps, completed: true, mistakes: 0 };
  await save(page, 'lessons', 'the-fork', { ...row, updatedAt: 1 });
  await page.reload();
  await page
    .getByTestId('lesson-result')
    .getByRole('link', { name: 'Puzzles on this theme' })
    .click();
  await expect(page).toHaveURL(/\/en\/puzzles\/\?theme=fork$/);
  await expect(page.getByTestId('theme')).toContainText('Fork');
  await expect(page.getByTestId('status')).toContainText(/to move/);
  await expect(page.getByTestId('status')).toContainText(/Can you/);

  // The course goes on behind that lesson.
  await page.goto('./en/learn/');
  await expect(main(page).getByRole('link', { name: 'Continue' })).not.toHaveAttribute(
    'href',
    /the-fork|the-board/,
  );
  expect(problems).toEqual([]);
});

test('settings: other board colours show on the boards of all sections', async ({
  page,
  baseURL,
}) => {
  const problems = watch(page, baseURL);
  await page.goto('./en/settings/');
  await page.getByRole('radio', { name: 'Green' }).check();

  const isGreen = () =>
    expect(square(page, 'a1')).toHaveCSS('background-color', 'rgb(119, 149, 86)');
  for (const path of ['learn/the-rook', 'puzzles', 'analysis', 'play', 'review']) {
    await page.goto(`./en/${path}/`);
    if (path === 'play') await page.getByRole('button', { name: 'Start' }).click();
    if (path === 'review') {
      await openPgnTab(page);
      await page.getByRole('textbox', { name: /PGN/ }).fill(GAME);
      await page.getByRole('button', { name: 'Review the game' }).click();
      await expect(page.getByTestId('coach')).toBeVisible({ timeout: 90_000 });
    }
    await isGreen();
  }
  // The picture on the home page is a board as well.
  await page.goto('./en/');
  await expect(page.locator('[data-hero]')).toHaveCSS('background-image', /119, 149, 86/);
  expect(problems).toEqual([]);
});

test('who never chose a piece set gets the carved pieces, and "Standard" can be chosen again', async ({
  page,
}) => {
  const heroPiece = page.locator('[data-hero] .piece').first();
  const boardPiece = page.getByTestId('settings-preview').locator('[data-square="e1"] img');
  // As it was stored while "Standard" was the default, by a change of any other setting.
  await page.goto('./en/');
  await page.evaluate(() =>
    localStorage.setItem('cl.settings.v1', '{"pieceSet":"standard","sound":false}'),
  );
  await page.reload();
  await expect(heroPiece).toHaveAttribute('src', /\/pieces\/carved\//);
  await page.goto('./en/settings/');
  await expect(page.getByRole('radio', { name: 'Carved' })).toBeChecked();
  await expect(boardPiece).toHaveAttribute('src', /\/pieces\/carved\//);

  await page.getByRole('radio', { name: 'Standard' }).check();
  await page.reload();
  await expect(page.getByRole('radio', { name: 'Standard' })).toBeChecked();
  await expect(boardPiece).toHaveAttribute('src', /\/pieces\/standard\//);
  await page.goto('./en/');
  await expect(heroPiece).toHaveAttribute('src', /\/pieces\/standard\//);
});

test('the language switch keeps the page', async ({ page, baseURL }) => {
  const problems = watch(page, baseURL);
  for (const path of ['', ...PATHS, 'learn/the-rook', 'settings', 'about']) {
    const address = (lang: string) => `/chess_learn/${lang}/${path && `${path}/`}`;
    await page.goto(`./en/${path && `${path}/`}`);
    for (const [lang, name] of [
      ['ru', 'Русский'],
      ['kk', 'Қазақша'],
      ['en', 'English'],
    ] as const) {
      await switchLanguage(page, name);
      await expect(page).toHaveURL((url) => url.pathname === address(lang));
      await expect(page.locator('html')).toHaveAttribute('lang', lang);
    }
  }

  // And what is on it: the move of a review.
  await reviewToTheMistake(page);
  await page.waitForTimeout(500); // The place is kept a moment after the last step.
  await switchLanguage(page, 'Русский');
  await expect(page.getByTestId('coach-label')).toHaveText('Зевок');
  await expect(page.getByTestId('fen')).toHaveText(AFTER_ERROR);
  expect(problems).toEqual([]);
});

test.describe('what the sections have in common', () => {
  test('a picture that does not load leaves the board as it is', async ({ page }) => {
    await page.route('**/pieces/carved/bP.webp', (route) => route.abort());
    await openPage(page, './en/analysis/');
    const board = (await page.getByTestId('board').boundingBox())!;
    const corner = (await square(page, 'h8').boundingBox())!;
    expect(corner.width).toBeCloseTo(board.width / 8, 0);
    expect(corner.x + corner.width).toBeLessThanOrEqual(board.x + board.width + 1);
    // The pawns are drawn by the set that needs no picture.
    await expect(square(page, 'a7').getByRole('img', { name: 'Black pawn, a7' })).toBeVisible();
    await expect(square(page, 'a7').locator('svg')).toBeVisible();
  });

  test('without scripts a section has its title and says what it needs', async ({
    browser,
    baseURL,
  }) => {
    const context = await browser.newContext({ javaScriptEnabled: false });
    const page = await context.newPage();
    for (const path of ['play', 'puzzles', 'review', 'analysis', 'settings', 'learn/the-rook']) {
      await page.goto(new URL(`./ru/${path}/`, baseURL).href);
      await expect(page.getByText(/нужен JavaScript/)).toBeVisible();
      await expect(
        main(page).getByRole('heading', { level: 1 }).filter({ visible: true }),
      ).toHaveCount(1);
    }
    await context.close();
  });

  test('no panel can be scrolled sideways', async ({ page }) => {
    for (const path of ['play', 'puzzles', 'analysis', 'learn/the-rook']) {
      await page.goto(`./ru/${path}/`);
      await expect(main(page).getByRole('heading', { level: 1 }).first()).toBeVisible();
      const panel = page.locator('[data-testid="board-side"] > div');
      // There is none at the start of a game on a phone.
      const scrolls = await panel.evaluateAll((boxes) =>
        boxes.some(
          (box) =>
            box.scrollWidth > box.clientWidth &&
            ['auto', 'scroll'].includes(getComputedStyle(box).overflowX),
        ),
      );
      expect(scrolls, path).toBe(false);
    }
  });

  for (const width of [360, 390]) {
    test(`letters a tenth larger keep the names on the buttons in one line at ${width}`, async ({
      page,
    }) => {
      await page.setViewportSize({ width, height: 740 });
      await page.addInitScript(() => {
        document.addEventListener('DOMContentLoaded', () => {
          document.documentElement.style.fontSize = '110%';
        });
      });
      /** The names in the panel that take a second line or do not fit. */
      const broken = () =>
        main(page).evaluate((root) =>
          [...root.querySelectorAll('button, [role="tab"], label:has([type="radio"])')]
            .filter((control) => control.checkVisibility() && control.textContent.trim() !== '')
            .filter((control) => !control.closest('[data-testid="board"], [data-testid="bar"]'))
            .filter((control) => {
              const walker = document.createTreeWalker(control, NodeFilter.SHOW_TEXT);
              const range = document.createRange();
              while (walker.nextNode()) {
                range.selectNodeContents(walker.currentNode);
                const lines = new Set(
                  [...range.getClientRects()].map(({ top }) => Math.round(top)),
                );
                if (lines.size > 1) return true;
              }
              // A move in a line of the engine reaches out for the finger.
              return !control.closest('ol') && control.scrollWidth > control.clientWidth + 2;
            })
            .map((control) => control.textContent),
        );
      await page.goto('./ru/play/');
      await expect(main(page).getByRole('heading', { level: 1 })).toBeVisible();
      await expect(main(page).getByRole('button', { name: 'Начать' })).toBeVisible();
      expect(await broken()).toEqual([]);
      await main(page).getByRole('button', { name: 'Начать' }).click();
      await expect(main(page).getByRole('button', { name: 'Взять ход назад' })).toBeVisible();
      expect(await broken()).toEqual([]);
      for (const [path, name] of [
        ['analysis', 'Копировать PGN'],
        ['settings', 'Сбросить всё'],
        ['review', 'Показать партии'],
      ]) {
        await page.goto(`./ru/${path}/`);
        await expect(main(page).getByRole('button', { name })).toBeVisible();
        expect(await broken(), path).toEqual([]);
      }
    });
  }

  test('letters twice as large fit on every page', async ({ page }) => {
    await page.addInitScript(() => {
      document.addEventListener('DOMContentLoaded', () => {
        document.documentElement.style.fontSize = '32px';
      });
    });
    for (const path of ['', ...PATHS]) {
      await page.goto(`./ru/${path && `${path}/`}`);
      await expect(main(page).getByRole('heading', { level: 1 }).first()).toBeVisible();
      const { left, right } = await page
        .getByRole('banner')
        .getByRole('link', { name: 'Настройки' })
        .evaluate((link) => link.getBoundingClientRect().toJSON() as DOMRect);
      expect(left).toBeGreaterThan(0);
      const width = await page.evaluate(() => document.documentElement.clientWidth);
      expect(right).toBeLessThanOrEqual(width);
    }
    // Tai's bubble holds what Tai says.
    await page.goto('./ru/puzzles/');
    const status = page.getByTestId('status');
    await expect(status).toContainText('Сможете');
    expect(await status.evaluate((box) => box.scrollHeight <= box.clientHeight + 1)).toBe(true);
  });
});

test.describe('who can play already', () => {
  test('is past the rules with one press on the home page, and can take it back', async ({
    page,
    baseURL,
  }) => {
    const problems = watch(page, baseURL);
    await page.goto('./en/');
    await main(page).getByRole('link', { name: 'I can already play' }).click();
    await expect(page).toHaveURL(/\/en\/learn\/two-rook-mate\/$/);
    await boardReady(page);

    // The home page goes on from there, from its first moment.
    await page.goto('./en/', { waitUntil: 'commit' });
    const first = main(page).getByRole('link').first();
    await expect(first).toHaveText('Continue learning');
    await expect(first).toHaveAttribute('href', /two-rook-mate/);
    await expect(main(page).getByRole('link', { name: 'I can already play' })).toHaveCount(0);
    await expect(main(page).getByRole('link', { name: 'Next lesson Two-rook mate' })).toBeVisible();

    await page.goto('./en/learn/');
    const goOn = main(page).getByRole('link', { name: 'Start', exact: true });
    await expect(goOn).toHaveAttribute('href', /two-rook-mate/);
    await expect(page.locator('[data-status="skipped"]')).toHaveCount(19);
    await expect(main(page).getByText(/^Lessons done: 0 of \d+ · rules skipped$/)).toBeVisible();
    // They stay open.
    await expect(page.locator('a[href$="/learn/the-rook/"]')).toBeVisible();

    await button(page, 'Bring the rules back').click();
    await expect(page.locator('[data-status="skipped"]')).toHaveCount(0);
    await expect(goOn).toHaveAttribute('href', /the-board/);
    await page.goto('./en/');
    await expect(main(page).getByRole('link', { name: 'I can already play' })).toBeVisible();
    expect(problems).toEqual([]);
  });

  test('finds it on the home page also after a look into the first lesson', async ({ page }) => {
    await page.goto('./ru/learn/the-board/');
    await boardReady(page);
    await button(page, 'Продолжить').click();
    await expect(page.getByText(/^Шаг 2 из/)).toBeVisible();

    // The page kept no note yet; the second time the note is there before anything is drawn.
    const known = main(page).getByRole('link', { name: 'Я уже умею играть' });
    await page.goto('./ru/');
    await expect(main(page).getByRole('link', { name: /Начатый урок.*Доска/ })).toBeVisible();
    await expect(known).toBeVisible();
    await page.goto('./ru/', { waitUntil: 'commit' });
    await expect(main(page).getByRole('link').first()).toHaveText('Продолжить обучение');
    await expect(known).toBeVisible();
    await known.click();
    await expect(page).toHaveURL(/\/ru\/learn\/two-rook-mate\/$/);

    await page.goto('./ru/');
    await expect(main(page).getByRole('link').first()).toHaveAttribute('href', /two-rook-mate/);
    await expect(main(page).getByRole('link', { name: /Следующий урок/ })).toBeVisible();
    await expect(known).toHaveCount(0);
    // What was done in the lesson is not hidden.
    await page.goto('./ru/learn/');
    await expect(page.locator('[data-lesson="the-board"]')).toHaveText('Начат: шаг 2');
    await expect(page.locator('[data-status="skipped"]')).toHaveCount(18);
  });

  test('skips them on the course map; it is on the home page after Back too', async ({ page }) => {
    await page.goto('./ru/');
    await main(page).getByRole('link', { name: 'Все уроки' }).click();
    const panel = page.locator('.progress');
    const height = async () => (await panel.boundingBox())!.height;
    await expect(button(page, 'Пропустить правила')).toBeVisible();
    const before = await height();
    await button(page, 'Пропустить правила').click();
    await expect(button(page, 'Вернуть правила')).toBeVisible();
    expect(await height()).toBe(before);
    await page.goBack();
    await expect(main(page).getByRole('link').first()).toHaveAttribute('href', /two-rook-mate/);
  });

  test('is not sent to the lessons from the other sections', async ({ page }) => {
    for (const path of ['puzzles', 'play', 'review', 'analysis']) {
      await page.goto(`./ru/${path}/`);
      await expect(main(page).getByRole('heading', { level: 1 }).first()).toBeVisible();
      await page.waitForLoadState('networkidle');
      await expect(page).toHaveURL((url) => url.pathname === `/chess_learn/ru/${path}/`);
      await expect(main(page).locator('a[href*="/ru/learn/"]')).toHaveCount(0);
      await expect(page.getByRole('dialog')).toHaveCount(0);
    }
  });
});
