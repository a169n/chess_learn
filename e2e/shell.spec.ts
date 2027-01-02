import { expect, type Page, test } from '@playwright/test';
import { switchLanguage } from './helpers';

// The site shell: the root page, the language switch, the header and footer, the 404 page
// and the UI kit page. The site is served under /chess_learn/ (see playwright.config.ts),
// so every path here is relative to that base.

/** Makes every use of localStorage fail, as in a browser that is set to block site data. */
function blockStorage(page: Page) {
  return page.addInitScript(() => {
    Object.defineProperty(window, 'localStorage', {
      get() {
        throw new DOMException('The operation is insecure.', 'SecurityError');
      },
    });
  });
}

/**
 * True when the page is not wider than the window, so nothing sticks out sideways.
 * The width to fit in is the page area, not window.innerWidth: on an emulated phone
 * innerWidth grows to the width of a page that is too wide, and would never be exceeded.
 */
function fitsTheWindow(page: Page) {
  return page.evaluate(() => {
    const root = document.documentElement;
    return root.scrollWidth <= root.clientWidth;
  });
}

test.describe('root page', () => {
  test('root redirects to a language', async ({ page }) => {
    await page.goto('./');
    await expect(page).toHaveURL(/\/chess_learn\/(en|ru|kk)\/$/);
  });

  test('root goes to the language saved by the language switch', async ({ page }) => {
    await page.addInitScript(() => localStorage.setItem('cl.lang', 'ru'));
    await page.goto('./');
    await expect(page).toHaveURL(/\/chess_learn\/ru\/$/);
  });

  test('root ignores a saved value that is not a language of the site', async ({ page }) => {
    await page.addInitScript(() => localStorage.setItem('cl.lang', 'de'));
    await page.goto('./');
    await expect(page).toHaveURL(/\/chess_learn\/en\/$/);
  });

  test('root keeps the query and the hash of the address', async ({ page }) => {
    await page.goto('./?from=share#top');
    await expect(page).toHaveURL(/\/chess_learn\/en\/\?from=share#top$/);
  });

  test('root still redirects when the browser blocks storage', async ({ page }) => {
    await blockStorage(page);
    await page.goto('./');
    await expect(page).toHaveURL(/\/chess_learn\/en\/$/);
  });

  test.describe('in a Russian browser', () => {
    test.use({ locale: 'ru-RU' });

    test('root goes to Russian', async ({ page }) => {
      await page.goto('./');
      await expect(page).toHaveURL(/\/chess_learn\/ru\/$/);
    });

    test('a saved language wins over the browser language', async ({ page }) => {
      await page.addInitScript(() => localStorage.setItem('cl.lang', 'en'));
      await page.goto('./');
      await expect(page).toHaveURL(/\/chess_learn\/en\/$/);
    });
  });

  test.describe('in a Kazakh browser', () => {
    test.use({ locale: 'kk-KZ' });

    test('root goes to Kazakh', async ({ page }) => {
      await page.goto('./');
      await expect(page).toHaveURL(/\/chess_learn\/kk\/$/);
    });
  });

  test.describe('in a browser of another language', () => {
    test.use({ locale: 'de-DE' });

    test('root goes to English', async ({ page }) => {
      await page.goto('./');
      await expect(page).toHaveURL(/\/chess_learn\/en\/$/);
    });
  });

  test.describe('without scripts', () => {
    test.use({ javaScriptEnabled: false });

    test('root shows a link to each language', async ({ page }) => {
      await page.goto('./');
      await expect(page).toHaveURL(/\/chess_learn\/$/);
      await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
      await expect(page.getByRole('link', { name: 'English' })).toHaveAttribute(
        'href',
        '/chess_learn/en/',
      );
      await expect(page.getByRole('link', { name: 'Русский' })).toHaveAttribute(
        'href',
        '/chess_learn/ru/',
      );
      await expect(page.getByRole('link', { name: 'Қазақша' })).toHaveAttribute(
        'href',
        '/chess_learn/kk/',
      );
      expect(await fitsTheWindow(page)).toBe(true);
    });
  });
});

test.describe('language switch', () => {
  test('language switch keeps the page', async ({ page }) => {
    await page.goto('./en/');
    await switchLanguage(page, 'Русский');
    await expect(page).toHaveURL(/\/chess_learn\/ru\/$/);
    await expect(page.locator('html')).toHaveAttribute('lang', 'ru');
  });

  test('it works from Russian to English too', async ({ page }) => {
    await page.goto('./ru/');
    await switchLanguage(page, 'English');
    await expect(page).toHaveURL(/\/chess_learn\/en\/$/);
    await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  });

  test('it keeps a page below the home page, with its query and hash', async ({ page }) => {
    await page.goto('./en/dev/ui/?tab=play#badge');
    await switchLanguage(page, 'Русский');
    await expect(page).toHaveURL(/\/chess_learn\/ru\/dev\/ui\/\?tab=play#badge$/);
  });

  test('the menu names every language and marks the one of the page', async ({ page }) => {
    await page.goto('./ru/puzzles/?theme=fork');
    const menu = page.getByRole('banner').locator('details');
    await expect(menu.getByRole('link')).toHaveCount(0); // Closed, nothing of it is there.
    await menu.locator('summary').click();
    await expect(menu.getByRole('link')).toHaveText(['English', 'Русский', 'Қазақша']);
    await expect(menu.locator('[aria-current]')).toHaveText('Русский');
    await expect(menu.getByRole('link').last()).toHaveAttribute('lang', 'kk');

    // A click anywhere else closes it.
    await page.getByRole('main').click({ position: { x: 5, y: 5 } });
    await expect(menu.getByRole('link')).toHaveCount(0);
  });

  test('the menu works by the keyboard', async ({ page }) => {
    await page.goto('./en/about/');
    const menu = page.getByRole('banner').locator('details');
    await menu.locator('summary').focus();
    await page.keyboard.press('Enter');
    await expect(menu.getByRole('link')).toHaveCount(3);
    await page.keyboard.press('Escape');
    await expect(menu.getByRole('link')).toHaveCount(0);
    await expect(menu.locator('summary')).toBeFocused();

    await page.keyboard.press('Space');
    for (let step = 0; step < 3; step += 1) await page.keyboard.press('Tab');
    await expect(menu.getByRole('link', { name: 'Қазақша' })).toBeFocused();
    await page.keyboard.press('Tab');
    await expect(menu.getByRole('link')).toHaveCount(0); // It closes behind the focus.
    await page.keyboard.press('Shift+Tab');
    await page.keyboard.press('Enter');
    await page.keyboard.press('Tab');
    await page.keyboard.press('Enter');
    await expect(page).toHaveURL(/\/chess_learn\/en\/about\/$/);
  });

  test.describe('without scripts', () => {
    test.use({ javaScriptEnabled: false });

    test('the menu opens and its links work', async ({ page }) => {
      await page.goto('./en/learn/');
      await switchLanguage(page, 'Қазақша');
      await expect(page).toHaveURL(/\/chess_learn\/kk\/learn\/$/);
    });
  });

  test('it still works when the browser blocks storage', async ({ page }) => {
    await blockStorage(page);
    await page.goto('./en/');
    await switchLanguage(page, 'Русский');
    await expect(page).toHaveURL(/\/chess_learn\/ru\/$/);
  });

  test.describe('in a Russian browser', () => {
    test.use({ locale: 'ru-RU' });

    test('the root page goes to the language chosen with the switch', async ({ page }) => {
      await page.goto('./ru/');
      await switchLanguage(page, 'English');
      await expect(page).toHaveURL(/\/chess_learn\/en\/$/);

      await page.goto('./');
      await expect(page).toHaveURL(/\/chess_learn\/en\/$/);
    });
  });
});

test.describe('page head', () => {
  test('pages declare every language', async ({ page }) => {
    await page.goto('./en/');
    await expect(page.locator('link[rel="alternate"][hreflang="kk"]')).toHaveAttribute(
      'href',
      /\/chess_learn\/kk\/$/,
    );
    await expect(page.locator('link[rel="alternate"][hreflang="ru"]')).toHaveAttribute(
      'href',
      /\/chess_learn\/ru\/$/,
    );
    await expect(page.locator('link[rel="alternate"][hreflang="en"]')).toHaveAttribute(
      'href',
      /\/chess_learn\/en\/$/,
    );
    await expect(page.locator('link[rel="alternate"][hreflang="x-default"]')).toHaveAttribute(
      'href',
      /\/chess_learn\/en\/$/,
    );
  });

  test('a Kazakh page says that it is Kazakh', async ({ page }) => {
    await page.goto('./kk/play/');
    await expect(page.locator('html')).toHaveAttribute('lang', 'kk');
    await expect(page.locator('meta[property="og:locale"]')).toHaveAttribute('content', 'kk_KZ');
    const others = page.locator('meta[property="og:locale:alternate"]');
    await expect(others).toHaveCount(2);
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', /\/kk\/play\/$/);
  });

  test('alternate and canonical links are absolute and keep the page', async ({ page }) => {
    await page.goto('./ru/dev/ui/');
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
      'href',
      /^https:\/\/[^/]+\/chess_learn\/ru\/dev\/ui\/$/,
    );
    await expect(page.locator('link[rel="alternate"][hreflang="en"]')).toHaveAttribute(
      'href',
      /^https:\/\/[^/]+\/chess_learn\/en\/dev\/ui\/$/,
    );
  });

  test('each language has its own title and description', async ({ page }) => {
    await page.goto('./en/');
    const englishTitle = await page.title();
    await expect(page.locator('meta[name="description"]')).toHaveAttribute('content', /chess/i);

    await page.goto('./ru/');
    expect(await page.title()).not.toBe(englishTitle);
    await expect(page.locator('meta[name="description"]')).toHaveAttribute('content', /шахмат/i);
  });

  test('a page for developers asks not to be indexed, the home page does not', async ({ page }) => {
    await page.goto('./en/dev/ui/');
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', /noindex/);

    await page.goto('./en/');
    await expect(page.locator('meta[name="robots"]')).toHaveCount(0);
  });
});

test.describe('header and footer', () => {
  test('the header links to the home page, every section and the settings', async ({ page }) => {
    // The openings have a link of their own where there is room for it.
    const isWide = page.viewportSize()!.width >= 1100;
    await page.goto('./en/');
    const header = page.getByRole('banner');

    await expect(header.getByRole('link', { name: 'Tai Chess' })).toHaveAttribute(
      'href',
      '/chess_learn/en/',
    );
    const sections = header.getByRole('navigation').getByRole('link');
    const openings = isWide ? ['Openings'] : [];
    await expect(sections).toHaveText([
      'Learn',
      ...openings,
      'Puzzles',
      'Play',
      'Review',
      'Analysis',
    ]);
    expect(
      await sections.evaluateAll((links) => links.map((link) => link.getAttribute('href'))),
    ).toEqual([
      '/chess_learn/en/learn/',
      ...(isWide ? ['/chess_learn/en/openings/'] : []),
      '/chess_learn/en/puzzles/',
      '/chess_learn/en/play/',
      '/chess_learn/en/review/',
      '/chess_learn/en/analysis/',
    ]);
    await expect(header.getByRole('link', { name: 'Settings' })).toHaveAttribute(
      'href',
      '/chess_learn/en/settings/',
    );
  });

  test('the Russian header is in Russian and links to Russian pages', async ({ page }) => {
    await page.goto('./ru/');
    const header = page.getByRole('banner');

    const sections = header.getByRole('navigation').getByRole('link');
    const openings = page.viewportSize()!.width >= 1100 ? ['Дебюты'] : [];
    await expect(sections).toHaveText(['Уроки', ...openings, 'Задачи', 'Игра', 'Разбор', 'Анализ']);
    await expect(sections.first()).toHaveAttribute('href', '/chess_learn/ru/learn/');
    await expect(header.getByRole('link', { name: 'Настройки' })).toHaveAttribute(
      'href',
      '/chess_learn/ru/settings/',
    );
  });

  test('no section is marked as current on the home page', async ({ page }) => {
    await page.goto('./en/');
    const header = page.getByRole('banner');
    await expect(header.getByRole('navigation').getByRole('link')).toHaveCount(
      page.viewportSize()!.width >= 1100 ? 6 : 5,
    );
    // The menu of the languages marks the language of the page.
    await expect(header.locator('[aria-current]:not([data-lang-switch])')).toHaveCount(0);
  });

  test('the footer has the about link, the source code link and the promise', async ({ page }) => {
    await page.goto('./en/');
    const footer = page.getByRole('contentinfo');

    await expect(footer.getByRole('link', { name: 'About' })).toHaveAttribute(
      'href',
      '/chess_learn/en/about/',
    );
    await expect(footer.getByRole('link', { name: 'Source code' })).toHaveAttribute(
      'href',
      'https://github.com/a169n/chess_learn',
    );
    await expect(footer).toContainText('Free for everyone. No ads, no account needed.');
  });

  test('the Russian footer is in Russian', async ({ page }) => {
    await page.goto('./ru/');
    const footer = page.getByRole('contentinfo');

    await expect(footer.getByRole('link', { name: 'О сайте' })).toHaveAttribute(
      'href',
      '/chess_learn/ru/about/',
    );
    await expect(footer.getByRole('link', { name: 'Исходный код' })).toBeVisible();
    await expect(footer).toContainText('Бесплатно для всех. Без рекламы и без регистрации.');
  });

  test('the skip link is the first stop of the Tab key and leads to the content', async ({
    page,
  }) => {
    await page.goto('./en/');
    await page.keyboard.press('Tab');
    const skip = page.getByRole('link', { name: 'Skip to content' });
    await expect(skip).toBeFocused();
    await expect(skip).toHaveAttribute('href', '#main');
    await expect(page.locator('main#main')).toBeVisible();
  });
});

test.describe('home page', () => {
  // The words of the home page belong to the site-pages work.
  // This checks only that each language gets a heading of its own.
  test('has a heading in the language of the page', async ({ page }) => {
    await page.goto('./en/');
    const heading = page.getByRole('heading', { level: 1 });
    await expect(heading).toHaveText(/[a-z]{3}/i);
    await expect(heading).not.toHaveText(/[а-яё]/i);

    await page.goto('./ru/');
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(/[а-яё]{3}/i);
  });
});

test.describe('404 page', () => {
  test('an unknown address gets the 404 page in every language', async ({ page }) => {
    const response = await page.goto('./no/such/page/');
    expect(response?.status()).toBe(404);

    // The message is there in each language, the Russian part marked as Russian,
    // and each language has a link to its home page.
    const main = page.getByRole('main');
    await expect(main).toContainText(/[a-z]{4}/i);
    await expect(main.locator('[lang="ru"]').first()).toContainText(/[а-яё]{4}/i);
    await expect(main.locator('a[href="/chess_learn/en/"]')).toBeVisible();
    await expect(main.locator('a[href="/chess_learn/ru/"]')).toBeVisible();
    await expect(main.locator('[lang="kk"] a[href="/chess_learn/kk/"]')).toBeVisible();

    await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', /noindex/);
  });
});

test.describe('assets under the base path', () => {
  test('the font is served by the site itself and loads', async ({ page }) => {
    const fonts: { url: string; status: number }[] = [];
    page.on('response', (response) => {
      if (response.url().includes('.woff2')) {
        fonts.push({ url: response.url(), status: response.status() });
      }
    });

    await page.goto('./ru/');
    await page.evaluate(() => document.fonts.ready);

    // Latin and Cyrillic letters are both drawn with Inter.
    expect(
      await page.evaluate(() => document.fonts.check('16px "Inter Variable"', 'ChessУроки')),
    ).toBe(true);
    expect(fonts.length).toBeGreaterThan(0);
    for (const font of fonts) {
      expect(font.status, font.url).toBe(200);
      expect(new URL(font.url).pathname, font.url).toMatch(/^\/chess_learn\//);
    }

    // The Latin and the Cyrillic file are asked for in the head, before the styles need
    // them, and each is fetched once: the page uses the very files it preloaded.
    const preloaded = await page
      .locator('link[rel="preload"][as="font"]')
      .evaluateAll((links) => links.map((link) => (link as HTMLLinkElement).href));
    expect(preloaded).toHaveLength(2);
    for (const href of preloaded) {
      expect(
        fonts.filter((font) => font.url === href),
        href,
      ).toHaveLength(1);
    }
  });

  test('the letters that only Kazakh has are loaded ahead on Kazakh pages alone', async ({
    page,
    baseURL,
  }) => {
    const fonts: string[] = [];
    page.on('request', (request) => {
      if (request.url().includes('.woff2')) fonts.push(request.url());
    });
    const kazakh = () => fonts.filter((url) => url.includes('cyrillic-ext'));
    const preloaded = page.locator('link[rel="preload"][as="font"][href*="cyrillic-ext"]');

    await page.goto('./en/');
    await page.evaluate(() => document.fonts.ready);
    await expect(preloaded).toHaveCount(0);
    expect(kazakh()).toEqual([]);
    // The menu of the languages names Kazakh: the letters come when it is opened.
    await page.getByRole('banner').locator('summary').click();
    await expect.poll(() => kazakh().length).toBe(1);

    fonts.length = 0;
    await page.goto('./kk/');
    await page.evaluate(() => document.fonts.ready);
    await expect(preloaded).toHaveCount(1);
    expect(kazakh().length).toBeLessThanOrEqual(1);
    for (const url of fonts) expect(url.startsWith(`${new URL(baseURL!).origin}/`)).toBe(true);
    expect(
      await page.evaluate(() => document.fonts.check('16px "Inter Variable"', 'ӘҒҚҢӨҰҮҺІ')),
    ).toBe(true);
  });

  test('a page asks nothing of other hosts', async ({ page, baseURL }) => {
    const site = new URL(baseURL!).origin;
    const elsewhere: string[] = [];
    page.on('request', (request) => {
      const url = new URL(request.url());
      if (url.protocol.startsWith('http') && url.origin !== site) elsewhere.push(request.url());
    });

    await page.goto('./en/dev/ui/');
    await expect(page.getByTestId('ui-demo')).toBeVisible();
    await page.evaluate(() => document.fonts.ready);

    expect(elsewhere).toEqual([]);
  });

  test('the icons are served, for a tab and for the screen of a phone', async ({
    page,
    request,
  }) => {
    for (const path of ['./en/', './no/such/page/']) {
      await page.goto(path);
      for (const [link, type] of [
        ['link[rel="icon"][type="image/svg+xml"]', /image\/svg\+xml/],
        ['link[rel="icon"][sizes="32x32"]', /icon/],
        ['link[rel="apple-touch-icon"]', /image\/png/],
      ] as const) {
        const href = await page.locator(link).getAttribute('href');
        expect(href).toMatch(/^\/chess_learn\//);
        const icon = await request.get(href!);
        expect(icon.status(), href!).toBe(200);
        expect(icon.headers()['content-type']).toMatch(type);
      }
    }
  });

  for (const [lang, name, short] of [
    ['en', 'Tai Chess', 'Tai'],
    ['ru', 'Тай Шахмат', 'Тай'],
    ['kk', 'Тай Шахмат', 'Тай'],
  ]) {
    test(`the site can be put on the screen of a phone (${lang})`, async ({ page, request }) => {
      await page.goto(`./${lang}/puzzles/`);
      await expect(page).toHaveTitle(new RegExp(` · ${name}$`));
      await expect(page.locator('meta[name="apple-mobile-web-app-title"]')).toHaveAttribute(
        'content',
        short!,
      );
      const href = await page.locator('link[rel="manifest"]').getAttribute('href');
      const manifest = await (await request.get(href!)).json();
      expect(manifest).toMatchObject({
        name,
        short_name: short,
        lang,
        start_url: `/chess_learn/${lang}/`,
        scope: '/chess_learn/',
        display: 'standalone',
      });
      const theme = await page.locator('meta[name="theme-color"]').getAttribute('content');
      expect(manifest.theme_color).toBe(theme);
      expect(manifest.icons.map(({ purpose }: { purpose: string }) => purpose)).toContain(
        'maskable',
      );
      for (const { src, sizes } of manifest.icons as { src: string; sizes: string }[]) {
        const bytes = await (await request.get(src)).body();
        // The width and the height stand at the start of every PNG file.
        expect(`${bytes.readUInt32BE(16)}x${bytes.readUInt32BE(20)}`).toBe(sizes);
      }
    });
  }
});

const PAGES = ['./en/', './ru/', './kk/', './en/dev/ui/', './ru/dev/ui/', './no/such/page/'];

/** Opens a page and waits until its content is on screen. */
async function open(page: Page, path: string) {
  await page.goto(path);
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
}

test.describe('layout', () => {
  for (const path of PAGES) {
    test(`nothing overflows on ${path}`, async ({ page }) => {
      await open(page, path);
      expect(await fitsTheWindow(page)).toBe(true);
    });
  }

  test('nothing overflows on a phone', async ({ page }) => {
    await open(page, './ru/');
    expect(await fitsTheWindow(page)).toBe(true);
  });

  test.describe('at 360 px wide', () => {
    test.use({ viewport: { width: 360, height: 640 } });

    for (const path of PAGES) {
      test(`nothing overflows on ${path}`, async ({ page }) => {
        await open(page, path);
        expect(await fitsTheWindow(page)).toBe(true);
      });
    }

    test('a select with an option too long for its place is cut to fit', async ({ page }) => {
      await open(page, './ru/dev/ui/');
      const fields = page.getByTestId('demo-fields');
      // Two selects there show a whole sentence: one has a label, the other sits between two buttons.
      await expect(fields.getByRole('combobox', { name: 'Страница не найдена' })).toHaveCount(2);

      /** How far the widest thing in the column of fields sticks out of it at the right, in pixels. */
      const sticksOut = await fields.evaluate((column) => {
        const inside = Array.from(column.querySelectorAll('*'));
        const rightmost = Math.max(
          ...inside.map((element) => element.getBoundingClientRect().right),
        );
        return Math.round(rightmost - column.getBoundingClientRect().right);
      });
      expect(sticksOut).toBeLessThanOrEqual(0);
      expect(await fitsTheWindow(page)).toBe(true);
    });

    test('the header shows the logo, every section, the language switch and the settings', async ({
      page,
    }) => {
      await page.goto('./ru/');
      const header = page.getByRole('banner');

      await expect(header.getByRole('link', { name: 'Тай Шахмат' })).toBeInViewport();
      await expect(header.locator('summary')).toBeInViewport({ ratio: 1 });
      await expect(header.getByRole('link', { name: 'Настройки' })).toBeInViewport();
      for (const name of ['Уроки', 'Задачи', 'Игра', 'Разбор', 'Анализ']) {
        await expect(header.getByRole('link', { name, exact: true })).toBeVisible();
      }
    });
  });

  test.describe('in a wide window, much taller than the page', () => {
    test.use({ viewport: { width: 1280, height: 3000 } });

    test('the header bar is 56 px high', async ({ page }) => {
      await open(page, './en/dev/ui/');
      const header = await page.getByRole('banner').boundingBox();
      expect(header?.height).toBe(56);
    });

    test('the footer sits at the bottom of the window', async ({ page }) => {
      await open(page, './en/dev/ui/');
      const footer = await page.getByRole('contentinfo').boundingBox();
      expect(Math.round(footer!.y + footer!.height)).toBe(3000);
    });
  });
});

test.describe('touch targets', () => {
  test.skip(({ isMobile }) => !isMobile, 'phones only');

  /** Height and width of each element, with a name to recognise it by in a failure. */
  async function sizes(page: Page, selector: string) {
    return page.locator(selector).evaluateAll((elements) =>
      elements.map((element) => {
        // The touch target of a control inside a label is the whole label.
        const target = element.closest('label') ?? element;
        const box = target.getBoundingClientRect();
        const name =
          element.getAttribute('aria-label') ||
          element.textContent?.trim() ||
          element.getAttribute('type') ||
          element.tagName;
        return { name, height: Math.round(box.height), width: Math.round(box.width) };
      }),
    );
  }

  test('every link in the header and the footer is at least 44 px high', async ({ page }) => {
    await page.goto('./ru/');
    await page.getByRole('banner').locator('summary').click();
    // The link to the openings is not shown in a narrow window.
    const links = await sizes(page, 'header :is(a:not(.wide-only), summary), footer a');

    expect(links.length).toBeGreaterThanOrEqual(10);
    for (const link of links) {
      expect(link.height, link.name).toBeGreaterThanOrEqual(44);
      expect(link.width, link.name).toBeGreaterThanOrEqual(44);
    }
  });

  test('every control of the UI kit is at least 44 px high', async ({ page }) => {
    await page.goto('./ru/dev/ui/');
    await expect(page.getByTestId('ui-demo')).toBeVisible();
    // Links inside running text are not separate touch targets.
    const controls = await sizes(
      page,
      '[data-testid="ui-demo"] :is(button, select, input, textarea, a):not([data-prose] *)',
    );

    expect(controls.length).toBeGreaterThan(20);
    for (const control of controls) {
      expect(control.height, control.name).toBeGreaterThanOrEqual(44);
      expect(control.width, control.name).toBeGreaterThanOrEqual(44);
    }
  });
});

test.describe('motion', () => {
  test('animations and transitions stop when the visitor asks for reduced motion', async ({
    page,
  }) => {
    await page.goto('./en/dev/ui/');
    const spinner = page.getByTestId('ui-demo').getByRole('status').first().locator('svg');
    const button = page.getByTestId('demo-primary');
    /** A CSS time such as "0.8s" or "1e-05s", in milliseconds. */
    const ms = (time: string) => parseFloat(time) * 1000;

    expect(ms(await spinner.evaluate((el) => getComputedStyle(el).animationDuration))).toBe(800);
    expect(ms(await button.evaluate((el) => getComputedStyle(el).transitionDuration))).toBe(120);

    await page.emulateMedia({ reducedMotion: 'reduce' });

    expect(ms(await spinner.evaluate((el) => getComputedStyle(el).animationDuration))).toBeLessThan(
      1,
    );
    expect(ms(await button.evaluate((el) => getComputedStyle(el).transitionDuration))).toBeLessThan(
      1,
    );
  });
});

test.describe('in a window shorter than the page', () => {
  test.use({ viewport: { width: 1280, height: 500 } });

  test('the page scrolls, but not behind an open modal', async ({ page }) => {
    await page.goto('./en/dev/ui/');
    await expect(page.getByTestId('ui-demo')).toBeVisible();
    const scrollY = () => page.evaluate(() => window.scrollY);
    await page.mouse.move(640, 20);

    await page.mouse.wheel(0, 200);
    await expect.poll(scrollY).toBe(200);

    await page.getByTestId('demo-open-modal').click();
    await expect(page.getByRole('dialog')).toBeVisible();
    await page.mouse.move(640, 20);
    await page.mouse.wheel(0, 200);
    await page.waitForTimeout(300);
    expect(await scrollY()).toBe(200);

    // Closing the modal gives the page its scrolling back.
    await page.keyboard.press('Escape');
    await page.mouse.wheel(0, 100);
    await expect.poll(scrollY).toBe(300);
  });
});

test.describe('UI kit on a very narrow phone', () => {
  test.use({ viewport: { width: 300, height: 640 } });

  test('a tab that is half out of view comes into view when it is chosen', async ({ page }) => {
    await page.goto('./en/dev/ui/');
    const tabs = page.getByTestId('ui-demo').getByRole('tablist');
    const last = tabs.getByRole('tab').last();

    /** How far the right edge of the last tab sticks out of the row, in pixels. */
    const hidden = () =>
      last.evaluate((tab) => {
        const row = tab.parentElement!.getBoundingClientRect();
        return Math.round(tab.getBoundingClientRect().right - row.right);
      });
    expect(await hidden()).toBeGreaterThan(0);

    // Not a real click: Playwright would scroll the tab into view by itself first.
    await last.dispatchEvent('click');

    await expect(last).toHaveAttribute('aria-selected', 'true');
    expect(await hidden()).toBeLessThanOrEqual(0);
  });
});

test.describe('UI kit in a browser', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('./en/dev/ui/');
    await expect(page.getByTestId('ui-demo')).toBeVisible();
  });

  test('the components are styled with the design tokens', async ({ page }) => {
    const colours = await page.evaluate(() => {
      const style = (testId: string) =>
        getComputedStyle(document.querySelector(`[data-testid="${testId}"]`)!);
      return {
        page: getComputedStyle(document.body).backgroundColor,
        text: getComputedStyle(document.body).color,
        font: getComputedStyle(document.body).fontFamily,
        primary: style('demo-primary').backgroundColor,
        primaryText: style('demo-primary').color,
        secondary: style('demo-secondary').backgroundColor,
      };
    });

    expect(colours).toEqual({
      page: 'rgb(43, 41, 38)', // --bg #2b2926
      text: 'rgb(242, 240, 236)', // --text #f2f0ec
      font: '"Inter Variable", system-ui, sans-serif',
      primary: 'rgb(134, 180, 79)', // --accent #86b44f
      primaryText: 'rgb(28, 36, 16)', // --accent-text #1c2410
      secondary: 'rgb(61, 58, 54)', // --surface-2 #3d3a36
    });
  });

  test('every control has an accessible name', async ({ page }) => {
    const demo = page.getByTestId('ui-demo');
    const roles = [
      'button',
      'link',
      'tab',
      'switch',
      'combobox',
      'slider',
      'textbox',
      'progressbar',
    ] as const;

    for (const role of roles) {
      // The page shows controls of this kind, and none of them is nameless.
      expect(await demo.getByRole(role).count(), role).toBeGreaterThan(0);
      await expect(demo.getByRole(role, { name: /^$/ }), `${role} without a name`).toHaveCount(0);
    }
  });

  test('a button lights up under the mouse, and does not stay lit after a tap', async ({
    page,
    isMobile,
  }) => {
    const button = page.getByTestId('demo-secondary');
    const background = () => button.evaluate((el) => getComputedStyle(el).backgroundColor);
    const atRest = await background();

    if (isMobile) {
      // On a touch screen a hover style would stay on after the tap and look like a pressed button.
      await button.tap();
      await page.waitForTimeout(300);
      expect(await background()).toBe(atRest);
    } else {
      await button.hover();
      await expect.poll(background).not.toBe(atRest);
    }
  });

  test('a modal takes the focus, keeps the Tab key and gives the focus back', async ({ page }) => {
    const opener = page.getByTestId('demo-open-modal');
    await opener.click();
    const dialog = page.getByRole('dialog');
    await expect(dialog).toBeVisible();
    expect(await dialog.evaluate((element) => element.contains(document.activeElement))).toBe(true);

    // More presses than the dialog has controls: the focus must still be inside.
    for (let i = 0; i < 6; i++) await page.keyboard.press('Tab');
    expect(await dialog.evaluate((element) => element.contains(document.activeElement))).toBe(true);

    await page.keyboard.press('Escape');
    await expect(dialog).toBeHidden();
    await expect(opener).toBeFocused();
  });

  test('a modal closes on a click outside it and stays open on a click inside', async ({
    page,
  }) => {
    await page.getByTestId('demo-open-modal').click();
    const dialog = page.getByRole('dialog');

    await dialog.getByRole('heading').click();
    await expect(dialog).toBeVisible();

    await page.mouse.click(5, 5);
    await expect(dialog).toBeHidden();
  });

  test('a toast appears and can be closed', async ({ page }) => {
    await page.getByTestId('demo-toast-success').click();
    // The spinners on the page are status elements too: pick the toast by its words.
    const toast = page.getByRole('status').filter({ hasText: 'Free for everyone' });
    await expect(toast).toBeVisible();

    await toast.getByRole('button', { name: 'Close' }).click();
    await expect(toast).toBeHidden();
  });

  test('a select that its place stretches keeps its arrow inside the list', async ({ page }) => {
    // This one has no label and sits alone in a cell of a grid, which makes it as wide as the cell.
    const list = page.getByTestId('demo-fields').getByRole('combobox', { name: 'Analysis' });
    const arrow = list.locator('xpath=following-sibling::*[1]');
    await expect(list).toBeVisible();
    await expect(arrow).toBeVisible();

    const listBox = (await list.boundingBox())!;
    const arrowBox = (await arrow.boundingBox())!;
    const cellBox = (await page.getByTestId('demo-fields').boundingBox())!;

    expect(arrowBox.x).toBeGreaterThanOrEqual(listBox.x);
    expect(arrowBox.x + arrowBox.width).toBeLessThanOrEqual(listBox.x + listBox.width);
    expect(arrowBox.y).toBeGreaterThanOrEqual(listBox.y);
    expect(arrowBox.y + arrowBox.height).toBeLessThanOrEqual(listBox.y + listBox.height);
    // The list fills the cell it was stretched to.
    expect(Math.round(listBox.width)).toBe(Math.round(cellBox.width));
  });

  test('tabs, toggle, select and slider react', async ({ page }) => {
    const demo = page.getByTestId('ui-demo');

    await demo.getByRole('tab', { name: 'Play' }).click();
    await expect(demo.getByRole('tab', { name: 'Play' })).toHaveAttribute('aria-selected', 'true');
    await page.keyboard.press('ArrowRight');
    await expect(demo.getByRole('tab', { name: 'Review' })).toHaveAttribute(
      'aria-selected',
      'true',
    );

    const toggle = demo.getByRole('switch').first();
    const before = await toggle.isChecked();
    await toggle.click();
    expect(await toggle.isChecked()).toBe(!before);

    const select = demo.getByRole('combobox').first();
    await select.selectOption({ index: 2 });
    expect(await select.evaluate((element: HTMLSelectElement) => element.selectedIndex)).toBe(2);

    const slider = demo.getByRole('slider').first();
    await slider.focus();
    const start = Number(await slider.inputValue());
    await page.keyboard.press('ArrowRight');
    expect(Number(await slider.inputValue())).toBeGreaterThan(start);
  });
});
