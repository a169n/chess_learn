import { readFileSync } from 'node:fs';
import { expect, test, type Locator, type Page } from '@playwright/test';
import { clickMove, watch } from './helpers';

// The pages around the sections: home, settings, about and 404, and what search engines and
// messengers read. The site is served under /chess_learn/ (see playwright.config.ts).

const LANGS = ['en', 'ru', 'kk'] as const;
const SECTIONS = ['learn', 'puzzles', 'play', 'review', 'analysis'];

function fitsTheWindow(page: Page) {
  return page.evaluate(() => {
    const root = document.documentElement;
    return root.scrollWidth <= root.clientWidth;
  });
}

/** Waits until the home page has opened its database, and with that made its stores. */
async function databaseReady(page: Page) {
  await expect
    .poll(() => page.evaluate(async () => (await indexedDB.databases()).length))
    .toBeGreaterThan(0);
}

/** The famous position stands on the home page where today's puzzle does not load. */
const withoutDay = (page: Page) => page.route('**/data/day/**', (route) => route.abort());

/** Opens the home page and saves a lesson, a puzzle rating and a game, as the sections do. */
async function saveWork(page: Page) {
  await page.goto('./en/');
  await databaseReady(page);
  await page.evaluate(async () => {
    const database = await new Promise<IDBDatabase>((resolve, reject) => {
      const request = indexedDB.open('chess-learn');
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
    const stores = ['lessons', 'puzzleProfile', 'games'];
    const transaction = database.transaction(stores, 'readwrite');
    transaction
      .objectStore('lessons')
      .put(
        { lessonId: 'the-rook', stepIndex: 2, completed: false, mistakes: 0, updatedAt: 1 },
        'the-rook',
      );
    transaction
      .objectStore('puzzleProfile')
      .put({ rating: 845, solved: 3, failed: 1, streak: 1, bestStreak: 2 }, 'profile');
    transaction.objectStore('games').put(
      {
        id: 'g1',
        pgn: '1. e4 *',
        white: 'You',
        black: 'Computer (level 3)',
        result: '1-0',
        source: 'play',
        createdAt: 5,
        meta: { level: 3, learner: 'white' },
      },
      'g1',
    );
    await new Promise((resolve) => (transaction.oncomplete = resolve));
    database.close();
  });
}

test.describe('home page', () => {
  for (const lang of LANGS) {
    test(`links to every section (${lang})`, async ({ page, baseURL }) => {
      const problems = watch(page, baseURL);
      await page.goto(`./${lang}/`);
      const main = page.getByRole('main');
      for (const section of SECTIONS) {
        const href = `/chess_learn/${lang}/${section}/`;
        const links = main.locator(`a[href="${href}"]`).filter({ visible: true });
        await expect(links.first()).toBeVisible();
      }
      // The first thing to do: a lesson.
      await expect(main.getByRole('link').first()).toHaveAttribute(
        'href',
        new RegExp(`^/chess_learn/${lang}/learn/[a-z-]+/$`),
      );
      await expect(main.locator(`a[href="/chess_learn/${lang}/about/"]`)).toBeVisible();
      expect(await fitsTheWindow(page)).toBe(true);
      expect(problems).toEqual([]);
    });
  }

  test('says in the first screen what the site is, and where to start', async ({ page }) => {
    await page.goto('./en/');
    const main = page.getByRole('main');
    for (const part of [
      page.getByRole('heading', { level: 1, name: 'Chess from the first step. Grow with Tai.' }),
      main.getByText('Learn chess for free', { exact: true }),
      main.getByRole('link', { name: 'Start the first lesson' }),
      main.getByText('No ads', { exact: true }),
      main.getByText('No account', { exact: true }).first(),
    ]) {
      await expect(part).toBeInViewport({ ratio: 1 });
    }
  });

  test('plays the answer to its position on the board', async ({ page }) => {
    await withoutDay(page);
    await page.goto('./en/');
    const board = page.getByRole('img', { name: /White to move and mate in two/ });
    await board.scrollIntoViewIfNeeded();
    const rook = board.locator('.rook');
    const top = async () => {
      const [piece, whole] = [(await rook.boundingBox())!, (await board.boundingBox())!];
      return Math.round((8 * (piece.y - whole.y)) / whole.height);
    };
    expect(await top()).toBe(7);
    await page.getByText('Show the answer').click();
    await expect(page.getByText(/the rook mates on d8/)).toBeVisible();
    await expect.poll(top).toBe(0);
    await expect(board.locator('.queen')).toHaveCSS('opacity', '0');
  });

  test('the answer moves nothing but the pieces', async ({ page }) => {
    await withoutDay(page);
    await page.goto('./en/');
    await page.evaluate(() => document.fonts.ready);
    const places = () =>
      page.evaluate(() =>
        ['h1', '.main-action', '.promise', '.hero-board'].map((part) =>
          Math.round(document.querySelector(part)!.getBoundingClientRect().top + scrollY),
        ),
      );
    const before = await places();
    await page.getByText('Show the answer').click();
    await expect(page.getByText(/the rook mates on d8/)).toBeVisible();
    expect(await places()).toEqual(before);
  });

  test('a new visitor gets no "continue"; a learner who comes back does', async ({ page }) => {
    await page.goto('./en/');
    const title = page.getByRole('heading', { name: 'Pick up where you left off' });
    await databaseReady(page);
    await expect(title).toHaveCount(0);

    await saveWork(page);
    await page.reload();
    await expect(title).toBeVisible();
    const main = page.getByRole('main');
    await expect(main.getByRole('link', { name: /^Lesson in progress/ })).toHaveAttribute(
      'href',
      /^\/chess_learn\/en\/learn\/[a-z-]+\/$/,
    );
    await expect(main.getByRole('link', { name: /Your rating: 845/ })).toHaveAttribute(
      'href',
      '/chess_learn/en/puzzles/',
    );
    await expect(
      main.getByRole('link', { name: /You against the computer \(level 3\): won/ }),
    ).toHaveAttribute('href', '/chess_learn/en/review/?game=g1');

    // The first button of the page now leads to the same lesson.
    const nextLesson = await main
      .getByRole('link', { name: /^Lesson in progress/ })
      .getAttribute('href');
    const first = main.getByRole('link').first();
    await expect(first).toHaveText('Continue learning');
    await expect(first).toHaveAttribute('href', nextLesson!);
    await expect(main.getByRole('link', { name: 'Start the first lesson' })).toHaveCount(0);
    expect(await fitsTheWindow(page)).toBe(true);
  });

  test('on the next visit the page keeps the place free, and nothing moves', async ({ page }) => {
    await saveWork(page);
    await page.reload();
    const title = page.getByRole('heading', { name: 'Pick up where you left off' });
    await expect(title).toBeVisible();

    // Hold the scripts back, measure, let them go, measure again.
    let letGo = () => {};
    const held = new Promise<void>((resolve) => (letGo = resolve));
    await page.route('**/_astro/*.js', async (route) => {
      await held;
      await route.continue();
    });
    await page.reload({ waitUntil: 'commit' });
    const cards = page.getByRole('heading', { name: 'What you can do here' });
    await expect(cards).toBeAttached();
    await page.evaluate(() => document.fonts.ready);
    const place = () => cards.evaluate((heading) => heading.getBoundingClientRect().top);
    await expect(title).toHaveCount(0);
    // The right button is there from the start, too.
    const button = page.getByRole('main').getByRole('link').first();
    await expect(button).toHaveText('Continue learning');
    await expect(button).toHaveAttribute('href', /\/en\/learn\/[a-z-]+\/$/);
    const before = await place();
    letGo();
    await expect(title).toBeVisible();
    expect(await place()).toBeCloseTo(before, 0);
  });
});

test.describe('settings', () => {
  const preview = (page: Page) => page.getByTestId('settings-preview');
  const colourOf = (page: Page, name: string) =>
    preview(page)
      .locator(`[data-square="${name}"]`)
      .evaluate((square) => {
        // The colour is on the square or on what the board draws in it.
        const layers = [square, ...square.querySelectorAll('*')];
        return layers.map((layer) => getComputedStyle(layer).backgroundColor).join(' ');
      });
  const BROWN_DARK = 'rgb(181, 136, 99)';

  async function open(page: Page, lang = 'en') {
    await page.goto(`./${lang}/settings/`);
    await expect(preview(page).locator('[data-square="a1"]')).toBeVisible();
  }

  /** Clicks a choice by its picture: the radio button itself is invisible. */
  const choose = (choice: Locator) => choice.click();

  test('new board colours show in the preview and survive a reload', async ({ page }) => {
    await open(page);
    expect(await colourOf(page, 'a1')).not.toContain(BROWN_DARK);
    await choose(page.getByRole('radio', { name: 'Brown' }));
    await expect.poll(() => colourOf(page, 'a1')).toContain(BROWN_DARK);

    await page.reload();
    await expect(page.getByRole('radio', { name: 'Brown' })).toBeChecked();
    await expect.poll(() => colourOf(page, 'a1')).toContain(BROWN_DARK);
  });

  test('the preview is in view beside the setting it shows, also in a low window', async ({
    page,
  }) => {
    for (const viewport of [
      { width: 390, height: 664 }, // a phone with the bars of its browser
      { width: 915, height: 412 }, // a phone held sideways
      { width: 1280, height: 800 },
    ]) {
      await page.setViewportSize(viewport);
      await open(page);
      await page.getByRole('switch', { name: /Letters and numbers/ }).focus();
      const list = page.getByRole('combobox', { name: 'Piece movement' });
      await list.evaluate((element) => element.scrollIntoView({ block: 'end' }));
      await expect(list).toBeInViewport({ ratio: 0.95 }); // a scroll ends on a whole pixel
      await expect(preview(page)).toBeInViewport({ ratio: 1 });
      const notation = page.getByRole('combobox', { name: 'Move notation' });
      await notation.evaluate((element) => element.scrollIntoView({ block: 'center' }));
      await expect(page.getByTestId('notation-sample')).toBeInViewport({ ratio: 1 });
      expect(await fitsTheWindow(page)).toBe(true);
    }
  });

  test('a piece moves on the preview board', async ({ page }) => {
    await open(page);
    const square = (name: string) => preview(page).locator(`[data-square="${name}"]`);
    await square('f3').click();
    await square('e5').click();
    await expect(square('e5').locator('[data-piece="wN"]')).toBeVisible();
    await page.getByRole('button', { name: 'Put the pieces back' }).click();
    await expect(square('f3').locator('[data-piece="wN"]')).toBeVisible();
  });

  test('export, reset, import: a changed setting comes back', async ({ page, baseURL }) => {
    const problems = watch(page, baseURL);
    await saveWork(page);
    await open(page);
    await choose(page.getByRole('radio', { name: 'Blue' }));
    await page.getByRole('combobox', { name: 'Review depth' }).selectOption('deep');

    const downloading = page.waitForEvent('download');
    await page.getByRole('button', { name: 'Export to a file' }).click();
    const download = await downloading;
    expect(download.suggestedFilename()).toMatch(/^tai-chess-\d{4}-\d\d-\d\d\.json$/);
    const file = await download.path();
    expect(JSON.parse(readFileSync(file, 'utf8'))).toMatchObject({
      app: 'chess-learn',
      settings: { boardTheme: 'blue', reviewDepth: 'deep' },
      games: [{ id: 'g1' }],
    });

    await page.getByRole('button', { name: 'Reset everything' }).click();
    const question = page.getByRole('dialog', { name: 'Reset everything?' });
    await question.getByRole('button', { name: 'Reset everything' }).click();
    await expect(page.getByText('Everything has been reset')).toBeVisible();
    await expect(page.getByRole('radio', { name: 'Wood' })).toBeChecked();
    await expect(page.getByRole('combobox', { name: 'Review depth' })).toHaveValue('standard');

    const choosing = page.waitForEvent('filechooser');
    await page.getByRole('button', { name: 'Import from a file' }).click();
    await (
      await choosing
    ).setFiles({
      name: 'copy.json',
      mimeType: 'application/json',
      buffer: readFileSync(file),
    });
    await expect(page.getByText('Your data has been imported')).toBeVisible();
    await expect(page.getByRole('radio', { name: 'Blue' })).toBeChecked();
    await expect(page.getByRole('combobox', { name: 'Review depth' })).toHaveValue('deep');

    await page.goto('./en/');
    await expect(page.getByRole('link', { name: /Your rating: 845/ })).toBeVisible();
    expect(problems).toEqual([]);
  });

  test('a file of another kind is refused in plain words', async ({ page }) => {
    await open(page, 'ru');
    await page.getByTestId('import-file').setInputFiles({
      name: 'photo.json',
      mimeType: 'application/json',
      buffer: Buffer.from('not json'),
    });
    await expect(page.getByRole('main').getByRole('alert')).toContainText('photo.json');
    await expect(page.getByRole('main').getByRole('alert')).toContainText('Ничего не изменилось');
  });

  test('the language links lead to this page, and the root page remembers', async ({ page }) => {
    await open(page);
    await page.getByRole('main').getByRole('link', { name: 'Русский' }).click();
    await expect(page).toHaveURL(/\/chess_learn\/ru\/settings\/$/);
    await expect(page.getByRole('heading', { level: 1, name: 'Настройки' })).toBeVisible();
    await page.goto('./');
    await expect(page).toHaveURL(/\/chess_learn\/ru\/$/);
  });

  test('it works in a browser that blocks storage, and says so', async ({ page }) => {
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
    await expect(page.getByText(/does not let the site save anything/)).toBeVisible();
    await choose(page.getByRole('radio', { name: 'Brown' }));
    await expect.poll(() => colourOf(page, 'a1')).toContain(BROWN_DARK);
    await page.getByRole('button', { name: 'Reset everything' }).click();
    await page.getByRole('dialog').getByRole('button', { name: 'Reset everything' }).click();
    await expect(page.getByRole('radio', { name: 'Wood' })).toBeChecked();
  });

  test('the keyboard moves between the colours', async ({ page }) => {
    await open(page);
    await page.getByRole('radio', { name: 'Green' }).focus();
    await page.keyboard.press('ArrowRight');
    await expect(page.getByRole('radio', { name: 'Brown' })).toBeChecked();
  });

  test('a promotion on the preview board asks for the piece', async ({ page }) => {
    await open(page);
    // `clickMove` looks inside [data-testid="board"], which belongs to BoardLayout.
    await preview(page).evaluate((element) => (element.dataset.testid = 'board'));
    await clickMove(page, 'b7', 'b8');
    await page.getByRole('button', { name: 'Knight', exact: true }).click();
    await expect(
      page.getByTestId('board').locator('[data-square="b8"] [data-piece="wN"]'),
    ).toBeVisible();
  });
});

test.describe('about page', () => {
  for (const lang of LANGS) {
    test(`credits everything it uses, and its own files are there (${lang})`, async ({
      page,
      request,
      baseURL,
    }) => {
      const problems = watch(page, baseURL);
      await page.goto(`./${lang}/about/`);
      const main = page.getByRole('main');
      for (const href of [
        'https://github.com/nmrugg/stockfish.js/tree/v19.0.2',
        'https://github.com/Kadagaden/chess-pieces',
        'https://database.lichess.org/#puzzles',
        'https://github.com/lichess-org/chess-openings',
        'https://rsms.me/inter/',
        'https://github.com/googlefonts/geologica',
        'https://github.com/a169n/chess_learn',
      ]) {
        await expect(main.locator(`a[href="${href}"]`)).toBeVisible();
      }
      for (const [file, text] of [
        ['engine/Copying.txt', 'GNU GENERAL PUBLIC LICENSE'],
        ['fonts/inter/LICENSE.txt', 'SIL OPEN FONT LICENSE'],
        ['fonts/geologica/LICENSE.txt', 'SIL OPEN FONT LICENSE'],
        ['licenses.txt', 'react-chessboard'],
      ]) {
        const href = await main.locator(`a[href$="/${file}"]`).getAttribute('href');
        expect(href).toBe(`/chess_learn/${file}`);
        const response = await request.get(href!);
        expect(response.status()).toBe(200);
        expect(await response.text()).toContain(text);
      }
      await expect(main.locator(`a[href="/chess_learn/${lang}/settings/"]`)).toBeVisible();
      expect(problems).toEqual([]);
    });

    test(`says who Tai is, and shows the six ranks (${lang})`, async ({ page }) => {
      await page.goto(`./${lang}/about/`);
      const main = page.getByRole('main');
      await expect(main.locator('blockquote[lang="kk"]')).toHaveText(
        '«Тай атқа, ат мұратқа жеткізер»',
      );
      await expect(main.locator('q[lang="kk"]')).toContainText('бір жастан асқан');
      const pictures = main.locator('#ranks li img');
      await expect(pictures).toHaveCount(6);
      await main.locator('#ranks').scrollIntoViewIfNeeded();
      await expect
        .poll(() =>
          pictures.evaluateAll((all) =>
            all.every((image) => (image as HTMLImageElement).naturalWidth > 0),
          ),
        )
        .toBe(true);
    });
  }
});

test.describe('404 page', () => {
  test('an unknown address leads back to the site', async ({ page }) => {
    const russian = page.locator('section[lang="ru"]');
    for (const address of ['./en/no-such-page/', './nothing/here/']) {
      const response = await page.goto(address);
      expect(response?.status()).toBe(404);
      await expect(page.getByRole('heading', { level: 1, name: '404' })).toBeVisible();
      await expect(page.getByRole('heading', { name: 'Page not found' })).toBeVisible();
      await expect(russian.getByRole('heading', { name: 'Страница не найдена' })).toBeVisible();
    }
    await russian.getByRole('link', { name: 'На главную' }).click();
    await expect(page).toHaveURL(/\/chess_learn\/ru\/$/);
  });
});

test.describe('for search engines and messengers', () => {
  for (const lang of LANGS) {
    test(`a page has a title, a description and a picture to share (${lang})`, async ({
      page,
      request,
    }) => {
      await page.goto(`./${lang}/about/`);
      const content = (name: string) =>
        page.locator(`meta[property="${name}"]`).getAttribute('content');
      expect(await content('og:title')).toBe(await page.title());
      expect(await content('og:description')).toMatch(lang === 'en' ? /[a-z]{4}/i : /[а-яё]{4}/i);
      const image = await content('og:image');
      expect(image).toMatch(new RegExp(`^https://[^/]+/chess_learn/og-${lang}\\.png$`));
      expect(await content('og:image:alt')).toMatch(/Tai Chess|Тай Шахмат/);

      const file = await request.get(new URL(image!).pathname);
      expect(file.headers()['content-type']).toBe('image/png');
      const bytes = await file.body();
      // The width and the height stand at the start of every PNG file.
      expect([bytes.readUInt32BE(16), bytes.readUInt32BE(20)]).toEqual([1200, 630]);
    });
  }

  test.describe('the root address', () => {
    // As a messenger reads it: the script that sends a visitor on is not run.
    test.use({ javaScriptEnabled: false });

    test('it has a description and a picture to share, too', async ({ page, request }) => {
      await page.goto('./');
      await expect(page).toHaveURL(/\/chess_learn\/$/);
      const content = (name: string) =>
        page.locator(`meta[property="${name}"]`).getAttribute('content');
      expect(await content('og:title')).toBe(await page.title());
      expect(await content('og:url')).toMatch(/^https:\/\/[^/]+\/chess_learn\/$/);
      // Who Tai is, in every language.
      const description = await content('og:description');
      for (const horse of ['young horse', 'жеребёнк', 'жылқы'])
        expect(description).toContain(horse);
      await expect(page.locator('meta[name="description"]')).toHaveAttribute(
        'content',
        description!,
      );
      await expect(page.locator('meta[name="twitter:card"]')).toHaveAttribute(
        'content',
        'summary_large_image',
      );
      expect(await content('og:image:alt')).toContain('young horse');
      const image = await content('og:image');
      expect(image).toMatch(/^https:\/\/[^/]+\/chess_learn\/og\.png$/);
      expect((await request.get(new URL(image!).pathname)).headers()['content-type']).toBe(
        'image/png',
      );
    });
  });

  test('the picture at its old address is still there', async ({ request }) => {
    // Messengers and other sites may have kept links to it.
    expect((await request.get('./og.png')).status()).toBe(200);
  });

  test('the sitemap has the pages of every language and none for developers', async ({
    request,
  }) => {
    const robots = await (await request.get('./robots.txt')).text();
    const index = /^Sitemap: (\S+)$/m.exec(robots)?.[1];
    expect(index).toMatch(/\/chess_learn\/sitemap-index\.xml$/);
    const list = await (await request.get(new URL(index!).pathname)).text();
    const part = /<loc>([^<]+)<\/loc>/.exec(list)?.[1];
    const map = await (await request.get(new URL(part!).pathname)).text();
    const pages = Array.from(map.matchAll(/<loc>([^<]+)<\/loc>/g), ([, page]) =>
      new URL(page!).pathname.replace('/chess_learn/', '/'),
    );
    for (const lang of LANGS) {
      for (const page of ['', 'settings/', 'about/']) expect(pages).toContain(`/${lang}/${page}`);
    }
    expect(pages.filter((page) => page.includes('/dev/'))).toEqual([]);
    for (const lang of LANGS) expect(map).toContain(`hreflang="${lang}"`);
  });
});

test.describe('in a low window', () => {
  // Large phones held sideways, with and without the bars of the browser.
  for (const viewport of [
    { width: 915, height: 412 },
    { width: 932, height: 360 },
  ]) {
    test.describe(`${viewport.width} × ${viewport.height}`, () => {
      test.use({ viewport });

      test('the home page of a learner who comes back keeps its board', async ({ page }) => {
        await saveWork(page);
        for (const lang of LANGS) {
          // Twice: the second visit keeps a place free for what there is to go on with.
          for (let visit = 1; visit <= 2; visit += 1) {
            await page.goto(`./${lang}/`);
            const main = page.getByRole('main');
            await expect(main.locator('a[href$="?game=g1"]')).toBeVisible();
            const board = await main.locator('.hero-board [role="img"]').boundingBox();
            expect(board!.width).toBeGreaterThanOrEqual(240);
            await expect(page.getByRole('heading', { level: 1 })).toBeInViewport({ ratio: 1 });
            await expect(main.getByRole('link').first()).toBeInViewport({ ratio: 1 });
            expect(await fitsTheWindow(page)).toBe(true);
          }
        }
      });
    });
  }
});

test.describe('at 360 px wide', () => {
  test.use({ viewport: { width: 360, height: 640 } });

  for (const lang of LANGS) {
    for (const path of ['', 'settings/', 'about/']) {
      test(`nothing overflows on ${lang}/${path}`, async ({ page }) => {
        await page.goto(`./${lang}/${path}`);
        if (path === 'settings/') await expect(page.getByRole('slider')).toBeVisible();
        expect(await fitsTheWindow(page)).toBe(true);
      });
    }
  }
});
