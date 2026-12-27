import { expect, type Locator, type Page, test } from '@playwright/test';
import {
  boardReady,
  clickMove,
  offCentre,
  openPage,
  openPgnTab,
  square,
  withSettings,
} from './helpers';

// A phone held sideways: the board has the height of the window and the panel stands beside
// it, with everything that is needed to go on in view. The sizes are those of a few phones,
// with and without the bars of the browser.
const PHONES = [
  [844, 390],
  [932, 430],
  [740, 360],
  [667, 375],
  [740, 304],
  [844, 340],
  [667, 331],
] as const;

const LANGS = ['en', 'ru', 'kk'] as const;

const board = (page: Page) => page.getByTestId('board');
const panel = (page: Page) => page.getByTestId('board-side');

/** What the page is judged by in every screen: the board whole, the panel at its right. */
async function expectSideBySide(page: Page): Promise<void> {
  await expect(board(page)).toBeInViewport({ ratio: 0.999 });
  const [left, right] = [(await board(page).boundingBox())!, (await panel(page).boundingBox())!];
  const { width, height } = page.viewportSize()!;
  expect(left.y).toBeGreaterThanOrEqual(0);
  expect(left.y + left.height).toBeLessThanOrEqual(height);
  expect(Math.abs(left.width - left.height)).toBeLessThanOrEqual(1);
  // As large as the window allows beside a panel of 300 px.
  expect(left.width).toBeGreaterThanOrEqual(Math.min(height - 17, width - 390));
  expect(right.x).toBeGreaterThanOrEqual(left.x + left.width);
  expect(right.width).toBeGreaterThanOrEqual(290);
  expect(right.x + right.width).toBeLessThanOrEqual(width);
  const [content, view] = await page.evaluate(() => [
    document.documentElement.scrollWidth,
    document.documentElement.clientWidth,
  ]);
  expect(content).toBeLessThanOrEqual(view);
}

/** In view in the window and in the panel, which cuts off what is scrolled out of it. */
async function expectInReach(...controls: Locator[]): Promise<void> {
  for (const control of controls) await expect(control).toBeInViewport({ ratio: 0.99 });
}

const PGN = '1. e4 e5 2. Bc4 Nc6 3. Qh5 Nf6 4. Qxf7# 1-0';

for (const [width, height] of PHONES) {
  test.describe(`${width}x${height}`, () => {
    test.use({ viewport: { width, height } });

    test('play: the choices with Start, then the game with all its buttons', async ({ page }) => {
      await openPage(page, './ru/play/');
      await expectSideBySide(page);
      // All there is to choose, and not only what the first look finds.
      const choices = page.getByTestId('board-side').locator('label');
      await expect(choices).toHaveCount(8 + 3 + 1);
      await expectInReach(page.getByRole('button', { name: 'Начать' }), ...(await choices.all()));
      await page.locator('input[name="color"][value="white"]').check({ force: true });
      await page.getByRole('button', { name: 'Начать' }).click();
      await clickMove(page, 'e2', 'e4');
      await expectSideBySide(page);
      await expectInReach(
        page.getByTestId('status'),
        ...['Подсказка', 'Взять ход назад', 'Сдаться', 'Новая партия', 'Перевернуть доску'].map(
          (name) => page.getByRole('button', { name }),
        ),
      );
      for (const name of ['Подсказка', 'Взять ход назад', 'Сдаться', 'Новая партия']) {
        expect(await offCentre(page.getByRole('button', { name })), name).toBeLessThan(1.5);
      }
    });

    test('puzzles: Tai, the board and the buttons', async ({ page }) => {
      await openPage(page, './ru/puzzles/');
      await expect(page.getByRole('button', { name: 'Подсказка' })).toBeEnabled();
      await expectSideBySide(page);
      await expectInReach(
        page.getByTestId('status'),
        page.getByTestId('theme'),
        page.getByTestId('bar'),
      );
    });

    test('a lesson: the text and the buttons', async ({ page }) => {
      await openPage(page, './ru/learn/the-rook/');
      await expectSideBySide(page);
      await expectInReach(
        page.getByTestId('step-count'),
        page.getByRole('button', { name: 'Продолжить' }),
      );
      await page.getByRole('button', { name: 'Продолжить' }).click();
      await expect(page.getByTestId('step-count')).toHaveText('Шаг 2 из 9');
      await expectSideBySide(page);
    });

    test('an opening: the card, what to do and the buttons', async ({ page }) => {
      await openPage(page, './ru/openings/italian-game/#learn/main');
      await expectSideBySide(page);
      await expectInReach(
        page.getByTestId('move-count'),
        page.getByRole('button', { name: 'Сходите за меня' }),
      );
      await clickMove(page, 'e2', 'e4');
      await expectInReach(page.getByRole('button', { name: 'Дальше' }));
      await openPage(page, './ru/play/?moves=e2e4.e7e5&side=white');
      await expectSideBySide(page);
      await expectInReach(page.getByRole('button', { name: 'Начать' }));
    });

    test('analysis: the buttons that step through the game stay in view', async ({ page }) => {
      await openPage(page, './ru/analysis/');
      await clickMove(page, 'e2', 'e4');
      await expectSideBySide(page);
      const back = page.getByRole('button', { name: 'Предыдущий ход' });
      await expectInReach(back);
      // The rest is scrolled to inside the panel: the board stays.
      await page.getByRole('button', { name: 'Копировать PGN' }).scrollIntoViewIfNeeded();
      await expectInReach(back, page.getByRole('button', { name: 'Копировать PGN' }));
      await expectSideBySide(page);
    });

    test('review: the card and the way through the game', async ({ page }) => {
      test.setTimeout(90_000);
      await withSettings(page, { reviewDepth: 'fast', sound: false });
      await page.goto('./ru/review/');
      await openPgnTab(page);
      await page.getByRole('textbox', { name: /PGN/ }).fill(PGN);
      await page.getByRole('button', { name: 'Разобрать партию' }).click();
      await expect(page.getByTestId('coach')).toBeVisible({ timeout: 60_000 });
      await expectSideBySide(page);
      const next = page.getByRole('button', { name: 'Следующий ключевой момент' });
      await next.scrollIntoViewIfNeeded();
      await next.click();
      await expect(page.getByTestId('coach-label')).toBeInViewport({ ratio: 0.99 });
      await expectSideBySide(page);
      await expectInReach(page.getByRole('button', { name: 'Предыдущий ход' }));
      if (height >= 360)
        await expectInReach(page.getByRole('button', { name: 'Показать вариант' }));
    });
  });
}

for (const lang of LANGS) {
  for (const width of [600, 667]) {
    test(`the header has the name of the site at ${width} px (${lang})`, async ({ page }) => {
      await page.setViewportSize({ width, height: 375 });
      await page.goto(`./${lang}/about/`);
      const banner = page.getByRole('banner');
      const name = (await banner.locator('.site-name svg').boundingBox())!;
      expect(name.width).toBeGreaterThan(30);
      // The sections stand between the name and the menu of the languages, and none is cut off.
      const sections = banner.getByRole('navigation').getByRole('link');
      const first = (await sections.first().boundingBox())!;
      const last = (await sections.last().boundingBox())!;
      const menu = (await banner.locator('summary').boundingBox())!;
      expect(first.x).toBeGreaterThanOrEqual(name.x + name.width);
      expect(last.x + last.width).toBeLessThanOrEqual(menu.x);
      await expect(banner.locator('.site-name svg')).toBeInViewport({ ratio: 0.99 });
    });
  }
}

test('a phone that is turned finds the board, and the header again when it is turned back', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('./en/play/');
  await page.getByRole('button', { name: 'Start' }).click();
  await boardReady(page);
  const banner = page.getByRole('banner');
  await expect(banner).toBeInViewport({ ratio: 1 });
  await page.setViewportSize({ width: 844, height: 390 });
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(0);
  await expectSideBySide(page);
  await expect(square(page, 'h1')).toBeInViewport({ ratio: 1 });
  await page.setViewportSize({ width: 390, height: 844 });
  await expect(banner).toBeInViewport({ ratio: 1 });
});

const scrollY = (page: Page) => page.evaluate(() => Math.round(window.scrollY));

/** The page stands there again. Half a pixel may be lost on the way. */
const expectScrollAt = (page: Page, place: number) =>
  expect.poll(async () => Math.abs((await scrollY(page)) - place)).toBeLessThanOrEqual(1);

async function turnSideways(page: Page): Promise<void> {
  await page.setViewportSize({ width: 664, height: 390 });
  await expect(panel(page)).toBeInViewport({ ratio: 0.99 });
  await expectSideBySide(page);
}

// An iPhone with the bars of its browser: what is under the board is only in view because the
// page was scrolled down to it.
for (const [width, height] of [
  [390, 664],
  [375, 667],
  [360, 640],
] as const) {
  test.describe(`turned sideways and back at ${width}x${height}`, () => {
    test.use({ viewport: { width, height } });

    /** The first lines of the text of the step stand above the buttons. */
    async function expectTextInView(page: Page): Promise<void> {
      await expect
        .poll(async () => {
          const text = (await page.getByTestId('step-text').boundingBox())!;
          const sign = (await page.getByTestId('more-below').boundingBox())!;
          const dock = sign.y + sign.height;
          return text.y >= 0 && text.y + Math.min(text.height, 72) <= dock;
        })
        .toBe(true);
    }

    test('a lesson has its text in view again', async ({ page }) => {
      await openPage(page, './ru/learn/the-rook/');
      const next = page.getByRole('button', { name: 'Продолжить' });
      await next.click();
      await expect(page.getByTestId('step-count')).toHaveText('Шаг 2 из 9');
      await expect.poll(() => scrollY(page)).toBeGreaterThan(100);
      await page.waitForTimeout(500); // The page glides to its place.
      await expectTextInView(page);
      const place = await scrollY(page);

      await turnSideways(page);
      await page.setViewportSize({ width, height });
      await expectScrollAt(page, place);
      await expectTextInView(page);
    });

    test('a step that began sideways has its text in view', async ({ page }) => {
      await openPage(page, './ru/learn/the-rook/');
      await turnSideways(page);
      await page.getByRole('button', { name: 'Продолжить' }).click();
      await expect(page.getByTestId('step-count')).toHaveText('Шаг 2 из 9');
      await page.setViewportSize({ width, height });
      await expectTextInView(page);
    });

    test('a review has the card of the moment where it was', async ({ page }) => {
      test.setTimeout(90_000);
      await withSettings(page, { reviewDepth: 'fast', sound: false });
      await page.goto('./ru/review/');
      await openPgnTab(page);
      await page.getByRole('textbox', { name: /PGN/ }).fill(PGN);
      await page.getByRole('button', { name: 'Разобрать партию' }).click();
      await expect(page.getByTestId('coach')).toBeVisible({ timeout: 60_000 });
      await page.getByRole('button', { name: 'Следующий ключевой момент' }).click();
      const answer = page.getByRole('button', { name: 'Показать вариант' });
      await answer.scrollIntoViewIfNeeded();
      await page.waitForTimeout(150);
      const place = await scrollY(page);
      expect(place).toBeGreaterThan(0);

      await turnSideways(page);
      await page.setViewportSize({ width, height });
      await expectScrollAt(page, place);
      await expect(answer).toBeInViewport({ ratio: 0.99 });
    });
  });
}

test('a phone that is turned back has the coach of the puzzle in view that began sideways', async ({
  page,
}) => {
  const upright = { width: 390, height: 664 };
  await page.setViewportSize(upright);
  await openPage(page, './ru/puzzles/');
  const hint = page.getByRole('button', { name: 'Подсказка' });
  await expect(hint).toBeEnabled();
  await page.evaluate(() => window.scrollTo(0, 1000));
  await expect.poll(() => scrollY(page)).toBeGreaterThan(110);
  await page.waitForTimeout(150); // Nobody turns a phone in the frame in which it scrolls.
  const place = await scrollY(page);

  // The same puzzle: the page stands where it stood.
  await turnSideways(page);
  await page.setViewportSize(upright);
  await expectScrollAt(page, place);

  // The next one begins with what there is to do.
  await turnSideways(page);
  await hint.click();
  await page.waitForTimeout(450); // Not a double click.
  await page.getByRole('button', { name: 'Решение' }).click();
  await page.getByRole('button', { name: 'Следующая задача' }).click({ timeout: 20_000 });
  await expect(hint).toBeEnabled();
  await page.setViewportSize(upright);
  await expect(page.getByTestId('status')).toBeInViewport({ ratio: 0.99 });
});

test('the page keeps clear of the notch and of the bar at the lower edge', async ({ page }) => {
  await page.setViewportSize({ width: 844, height: 390 });
  const client = await page.context().newCDPSession(page);
  await client.send('Emulation.setSafeAreaInsetsOverride', {
    insets: { left: 47, right: 47, bottom: 21 },
  });
  await openPage(page, './en/play/');
  const left = (await board(page).boundingBox())!;
  const right = (await panel(page).boundingBox())!;
  expect(left.x).toBeGreaterThanOrEqual(47);
  expect(left.y + left.height).toBeLessThanOrEqual(390 - 21);
  expect(right.x + right.width).toBeLessThanOrEqual(844 - 47);
  await page.evaluate(() => window.scrollTo(0, 0));
  const logo = (await page.getByRole('banner').getByRole('link').first().boundingBox())!;
  const gear = (await page
    .getByRole('banner')
    .getByRole('link', { name: 'Settings' })
    .boundingBox())!;
  expect(logo.x).toBeGreaterThanOrEqual(47);
  expect(gear.x + gear.width).toBeLessThanOrEqual(844 - 39);
});

for (const [width, height] of [
  [360, 640],
  [390, 664],
  [740, 360],
] as const) {
  test(`a toast covers no button of a dialog at ${width}x${height}`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await page.goto('./ru/settings/');
    await page.getByRole('button', { name: 'Сохранить' }).first().click();
    const toast = page.locator('[data-toasts] > *').first();
    await expect(toast).toBeVisible();
    await page.getByRole('button', { name: 'Сбросить' }).first().click();
    const dialog = page.getByRole('dialog');
    await expect(dialog).toBeVisible();
    await expect(toast).toBeVisible();
    await page.waitForTimeout(300); // They rise to their places.
    const over = (await toast.boundingBox())!;
    const box = (await dialog.boundingBox())!;
    expect(over.y).toBeGreaterThanOrEqual(0);
    expect(over.y + over.height).toBeLessThanOrEqual(box.y);
    expect(box.y + box.height).toBeLessThanOrEqual(height);
    // When the toast has gone the dialog stands where it stood.
    await expect(toast).toHaveCount(0, { timeout: 10_000 });
    expect((await dialog.boundingBox())!.y).toBe(box.y);
  });
}
