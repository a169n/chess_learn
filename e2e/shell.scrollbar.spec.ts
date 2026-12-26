import { expect, test } from '@playwright/test';

// One check of the site shell that needs a browser started in its own way: headless
// Chromium hides scrollbars, and this is about a scrollbar that takes room at the side
// of the window, as desktop browsers on Windows and Linux have. Launch options apply to
// a whole file, which is why this is not in shell.spec.ts.
test.use({
  launchOptions: { ignoreDefaultArgs: ['--hide-scrollbars'] },
  viewport: { width: 1280, height: 500 },
});

test('opening a modal does not move the page sideways', async ({ page, isMobile }) => {
  test.skip(isMobile, 'phones draw scrollbars over the page');
  await page.goto('./en/dev/ui/');
  // The page is taller than the window once its components are there.
  await expect(page.getByTestId('ui-demo')).toBeVisible();
  const settings = page.getByRole('banner').getByRole('link', { name: 'Settings' });
  const scrollbar = await page.evaluate(
    () => window.innerWidth - document.documentElement.clientWidth,
  );
  test.skip(scrollbar === 0, 'this browser draws its scrollbar over the page');
  /** Where the link at the right end of the header is, from left to right. */
  const across = async () => {
    const box = await settings.boundingBox();
    return { left: box?.x, width: box?.width };
  };
  const before = await across();

  // The modal stops the page from scrolling, which takes the scrollbar away.
  await page.getByTestId('demo-open-modal').click();
  await expect(page.getByRole('dialog')).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.clientWidth)).toBe(1280);
  expect(await across()).toEqual(before);

  await page.keyboard.press('Escape');
  await expect(page.getByRole('dialog')).toBeHidden();
  expect(await across()).toEqual(before);
});
