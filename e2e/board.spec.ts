import { expect, test, type Page } from '@playwright/test';
import { clickMove, fenOf, openPage, square } from './helpers';

// The board kit in a real browser, on the page for developers (/en/dev/board/). The site
// is served under /chess_learn/ (see playwright.config.ts), so every path here is relative
// to that base. What a unit test cannot show is tested here: dragging, touch, layout, and
// that the piece images load.

const START = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';
const WHITE_PROMOTES = '8/P7/8/8/8/8/8/k6K w - - 0 1';

const boardPage = (query = '') => `./en/dev/board/${query}`;
const withFen = (fen: string, more = '') => boardPage(`?fen=${encodeURIComponent(fen)}${more}`);

/** Collects what must not happen on a page: errors, and requests to other hosts. */
function watch(page: Page, baseURL: string | undefined) {
  const site = new URL(baseURL!).origin;
  const problems: string[] = [];
  page.on('pageerror', (error) => problems.push(`error: ${error.message}`));
  page.on('console', (message) => {
    if (message.type() === 'error') problems.push(`console: ${message.text()}`);
  });
  page.on('request', (request) => {
    const url = new URL(request.url());
    if (url.protocol.startsWith('http') && url.origin !== site) {
      problems.push(`request: ${request.url()}`);
    }
  });
  return problems;
}

async function centre(page: Page, name: string): Promise<{ x: number; y: number }> {
  const box = (await square(page, name).boundingBox())!;
  return { x: box.x + box.width / 2, y: box.y + box.height / 2 };
}

/** Presses a mouse button on one square and moves to another. The button stays down. */
async function dragTo(page: Page, from: string, to: string, button: 'left' | 'right' = 'left') {
  const start = await centre(page, from);
  const end = await centre(page, to);
  await page.mouse.move(start.x, start.y);
  await page.mouse.down({ button });
  await page.mouse.move((start.x + end.x) / 2, (start.y + end.y) / 2, { steps: 5 });
  await page.mouse.move(end.x, end.y, { steps: 5 });
}

/** A whole drag with the mouse, from one square to another. */
async function drag(page: Page, from: string, to: string, button: 'left' | 'right' = 'left') {
  await dragTo(page, from, to, button);
  await page.mouse.up({ button });
}

/** One finger put down at a point, moved to another and lifted, as a touch screen reports it. */
async function swipe(
  page: Page,
  from: { x: number; y: number },
  to: { x: number; y: number },
): Promise<void> {
  const client = await page.context().newCDPSession(page);
  const steps = 10;
  await client.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [from] });
  for (let step = 1; step <= steps; step++) {
    const point = {
      x: from.x + ((to.x - from.x) * step) / steps,
      y: from.y + ((to.y - from.y) * step) / steps,
    };
    await client.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [point] });
    await page.waitForTimeout(16);
  }
  await client.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  await client.detach();
}

const scrollY = (page: Page) => page.evaluate(() => Math.round(window.scrollY));
const pieceOn = (page: Page, name: string) => square(page, name).locator('[data-piece]');
const selected = (page: Page) => page.getByTestId('board').locator('[data-selected]');
const hints = (page: Page) => page.getByTestId('board').locator('[data-hint]');
const arrows = (page: Page) => page.getByTestId('board').locator('svg path[marker-end]');

test.describe('moving', () => {
  test('click to move', async ({ page, baseURL }) => {
    const problems = watch(page, baseURL);
    await openPage(page, boardPage());
    expect(await fenOf(page)).toBe(START);

    await square(page, 'e2').click();
    await expect(square(page, 'e4').locator('[data-hint="move"]')).toBeVisible();
    await expect(square(page, 'e3').locator('[data-hint="move"]')).toBeVisible();
    await expect(hints(page)).toHaveCount(2);

    await square(page, 'e4').click();
    await expect(page.getByTestId('fen')).toContainText('4P3');
    await expect(page.getByTestId('fen')).toContainText(' b ');
    await expect(pieceOn(page, 'e4')).toHaveAttribute('data-piece', 'wP');
    await expect(pieceOn(page, 'e2')).toHaveCount(0);
    await expect(hints(page)).toHaveCount(0);

    // The squares of the move are marked, and the other side moves next.
    await expect(page.getByTestId('board').locator('[data-last-move]')).toHaveCount(2);
    await clickMove(page, 'e7', 'e5');
    await expect(page.getByTestId('fen')).toHaveText(
      'rnbqkbnr/pppp1ppp/8/4p3/4P3/8/PPPP1PPP/RNBQKBNR w KQkq - 0 2',
    );
    expect(problems).toEqual([]);
  });

  test('illegal click does nothing', async ({ page }) => {
    await openPage(page, boardPage());

    await square(page, 'e2').click();
    await expect(selected(page)).toHaveCount(1);
    await square(page, 'e5').click();

    await expect(selected(page)).toHaveCount(0);
    expect(await fenOf(page)).toBe(START);
  });

  test('a capture is shown with a ring, a quiet move with a dot', async ({ page }) => {
    await openPage(page, withFen('rnbqkbnr/ppp1pppp/8/3p4/4P3/8/PPPP1PPP/RNBQKBNR w KQkq - 0 2'));

    await square(page, 'e4').click();

    await expect(square(page, 'd5').locator('[data-hint="capture"]')).toBeVisible();
    await expect(square(page, 'e5').locator('[data-hint="move"]')).toBeVisible();
    // A dot is a third of its square, in the middle of it; a ring is as large as the square.
    const squareBox = (await square(page, 'e5').boundingBox())!;
    const dot = (await square(page, 'e5').locator('[data-hint="move"]').boundingBox())!;
    const ring = (await square(page, 'd5').locator('[data-hint="capture"]').boundingBox())!;
    expect(dot.width / squareBox.width).toBeCloseTo(1 / 3, 1);
    expect(dot.x + dot.width / 2).toBeCloseTo(squareBox.x + squareBox.width / 2, 0);
    expect(ring.width).toBeCloseTo(squareBox.width, 0);

    await square(page, 'd5').click();
    await expect(page.getByTestId('fen')).toHaveText(
      'rnbqkbnr/ppp1pppp/8/3P4/8/8/PPPP1PPP/RNBQKBNR b KQkq - 0 2',
    );
  });

  test('a board without kings works', async ({ page, baseURL }) => {
    const problems = watch(page, baseURL);
    await openPage(page, boardPage('?fen=8/8/8/8/3R4/8/8/8&dests=free'));
    await expect(pieceOn(page, 'd4')).toBeVisible();

    await clickMove(page, 'd4', 'd8');

    await expect(page.getByTestId('fen')).toHaveText(/^3R4\//);
    await expect(pieceOn(page, 'd8')).toHaveAttribute('data-piece', 'wR');
    expect(problems).toEqual([]);
  });

  test('a king in check stands on a red glow', async ({ page }) => {
    await openPage(page, withFen('r1bqkbnr/pppp1Qpp/2n5/4p3/4P3/8/PPPP1PPP/RNB1KBNR b KQkq - 0 3'));

    const glow = square(page, 'e8').locator('[data-check] > span').first();
    await expect(square(page, 'e8').locator('[data-check]')).toHaveCount(1);
    await expect(glow).toHaveCSS('background-image', /radial-gradient\(.*rgba?\(255, 0, 0/);
    await expect(page.getByTestId('board').locator('[data-check]')).toHaveCount(1);
  });

  test('a move slides to its square in 200 ms', async ({ page }) => {
    await openPage(page, boardPage());
    // Writes down every style a piece is given while it moves.
    await page.evaluate(() => {
      const seen: string[] = [];
      (window as unknown as { pieceStyles: string[] }).pieceStyles = seen;
      new MutationObserver((records) => {
        for (const record of records) {
          const element = record.target as HTMLElement;
          if (element.dataset.piece) seen.push(element.getAttribute('style') ?? '');
        }
      }).observe(document.querySelector('[data-testid="board"]')!, {
        attributes: true,
        attributeFilter: ['style'],
        subtree: true,
      });
    });

    await clickMove(page, 'g1', 'f3');
    await expect(pieceOn(page, 'f3')).toHaveAttribute('data-piece', 'wN');

    const styles = await page.evaluate(
      () => (window as unknown as { pieceStyles: string[] }).pieceStyles,
    );
    const sliding = styles.filter((style) => /transition:\s*transform 200ms/.test(style));
    expect(sliding.length).toBeGreaterThan(0);
    // One file to the left and two ranks up: the knight really crosses the board.
    expect(sliding[0]).toMatch(/translate\(-\d+(\.\d+)?px, -\d+(\.\d+)?px\)/);
  });
});

test.describe('dragging with the mouse', () => {
  test.skip(({ isMobile }) => isMobile, 'a mouse is needed');

  test('drag to move', async ({ page, baseURL }) => {
    const problems = watch(page, baseURL);
    await openPage(page, boardPage());

    await dragTo(page, 'g1', 'f3');
    // On its way the piece hangs under the pointer and has left its square.
    await expect(page.getByTestId('board').locator('[data-piece]')).toHaveCount(33);
    await expect(pieceOn(page, 'g1')).toHaveCSS('opacity', '0');
    await expect(square(page, 'g1').locator('[data-selected]')).toHaveCount(1);
    // The square under it, and no other, shows a ring.
    const ring = (name: string) =>
      square(page, name)
        .locator('> div')
        .evaluate((cell) => getComputedStyle(cell, '::after').display);
    await expect.poll(() => ring('f3')).toBe('block');
    expect(await ring('g1')).toBe('none');
    expect(await ring('e4')).toBe('none');
    await page.mouse.up();

    await expect(page.getByTestId('fen')).toContainText('5N2');
    await expect(pieceOn(page, 'f3')).toHaveAttribute('data-piece', 'wN');
    await expect(pieceOn(page, 'f3')).toHaveCSS('opacity', '1');
    await expect(page.getByTestId('board').locator('[data-piece]')).toHaveCount(32);
    expect(await ring('f3')).toBe('none');
    expect(problems).toEqual([]);
  });

  test('a piece dropped on a square it cannot go to is back where it was', async ({ page }) => {
    await openPage(page, boardPage());

    await drag(page, 'e2', 'e5');

    expect(await fenOf(page)).toBe(START);
    await expect(pieceOn(page, 'e2')).toHaveCSS('opacity', '1');
    await expect(pieceOn(page, 'e5')).toHaveCount(0);
    // It stays in hand: a click on one of its squares still moves it.
    await expect(square(page, 'e2').locator('[data-selected]')).toHaveCount(1);
    // (The drag library swallows any click in the first 50 ms after a drop: no hand is that fast.)
    await page.waitForTimeout(100);
    await square(page, 'e4').click();
    await expect(page.getByTestId('fen')).toContainText('4P3');
  });

  test('a piece dropped outside the board is back where it was', async ({ page }) => {
    await openPage(page, boardPage());
    const from = await centre(page, 'e2');

    await page.mouse.move(from.x, from.y);
    await page.mouse.down();
    await page.mouse.move(from.x, from.y - 40, { steps: 3 });
    await page.mouse.move(10, 400, { steps: 5 });
    await page.mouse.up();

    expect(await fenOf(page)).toBe(START);
    await expect(pieceOn(page, 'e2')).toHaveCSS('opacity', '1');
    await expect(page.getByTestId('board').locator('[data-piece]')).toHaveCount(32);
  });

  test('a press that slips a little is still a click', async ({ page }) => {
    await openPage(page, boardPage());
    const e2 = await centre(page, 'e2');
    const slip = async () => {
      await page.mouse.move(e2.x, e2.y);
      await page.mouse.down();
      await page.mouse.move(e2.x + 5, e2.y + 4, { steps: 2 });
      await page.mouse.up();
    };

    await slip();
    await expect(square(page, 'e2').locator('[data-selected]')).toHaveCount(1);
    await expect(hints(page)).toHaveCount(2);

    // The same on a piece that is in hand already puts it down, as a second click does.
    await slip();
    await expect(selected(page)).toHaveCount(0);
    expect(await fenOf(page)).toBe(START);
  });

  test('a pawn dragged to the last rank stays there while the piece is chosen', async ({
    page,
  }) => {
    await openPage(page, withFen(WHITE_PROMOTES));

    await drag(page, 'a7', 'a8');

    const picker = page.getByRole('dialog', { name: 'Promote to' });
    await expect(picker).toBeVisible();
    await expect(pieceOn(page, 'a8')).toHaveAttribute('data-piece', 'wP');
    await expect(pieceOn(page, 'a7')).toHaveCount(0);
    expect(await fenOf(page)).toBe(WHITE_PROMOTES);

    await picker.getByRole('button', { name: 'Queen' }).click();
    // The queen stands there at once: the pawn does not linger for the length of a move.
    expect(await pieceOn(page, 'a8').getAttribute('data-piece')).toBe('wQ');
    expect(await fenOf(page)).toMatch(/^Q7\//);
  });

  test('right-drag draws an arrow', async ({ page }) => {
    await openPage(page, boardPage());
    await expect(arrows(page)).toHaveCount(0);

    await drag(page, 'e2', 'e4', 'right');

    await expect(arrows(page)).toHaveCount(1);
    await expect(arrows(page)).toHaveAttribute('stroke', 'rgb(255, 170, 0)');
    await expect(arrows(page)).toHaveAttribute('opacity', '0.8');
    // Drawing is not moving, and it marks no square.
    expect(await fenOf(page)).toBe(START);
    await expect(page.getByTestId('board').locator('[data-mark]')).toHaveCount(0);

    // A second arrow, with Shift held down, is green; a left click clears both.
    await page.keyboard.down('Shift');
    await drag(page, 'g1', 'f3', 'right');
    await page.keyboard.up('Shift');
    await expect(arrows(page)).toHaveCount(2);
    expect(await arrows(page).nth(1).getAttribute('stroke')).not.toBe('rgb(255, 170, 0)');

    await square(page, 'd5').click();
    await expect(arrows(page)).toHaveCount(0);
  });

  test('a right click marks a square, and a left click clears the marks', async ({ page }) => {
    await openPage(page, boardPage());
    const marks = page.getByTestId('board').locator('[data-mark]');

    await square(page, 'e4').click({ button: 'right' });
    await expect(square(page, 'e4').locator('[data-mark]')).toHaveCSS(
      'background-color',
      'rgb(255, 170, 0)',
    );
    await expect(square(page, 'e4').locator('[data-mark]')).toHaveCSS('opacity', '0.8');

    await square(page, 'd5').click({ button: 'right', modifiers: ['Alt'] });
    await expect(marks).toHaveCount(2);
    expect(
      await square(page, 'd5')
        .locator('[data-mark]')
        .evaluate((element) => getComputedStyle(element).backgroundColor),
    ).not.toBe('rgb(255, 170, 0)');

    await square(page, 'e4').click({ button: 'right' });
    await expect(marks).toHaveCount(1);

    await square(page, 'a5').click();
    await expect(marks).toHaveCount(0);
  });
});

test.describe('with the keyboard', () => {
  test.skip(({ isMobile }) => isMobile, 'a keyboard is needed');

  test('the Tab key stops only at the pieces that can be moved', async ({ page }) => {
    await openPage(page, boardPage());
    await page.getByRole('link', { name: 'Settings' }).focus();

    // It is White's turn: the first stop on the board is the first white piece.
    await page.keyboard.press('Tab');
    await expect(square(page, 'a2').getByRole('button')).toBeFocused();

    // Sixteen white pieces, then the page goes on.
    for (let i = 0; i < 16; i++) await page.keyboard.press('Tab');
    await expect(page.getByRole('button', { name: 'Flip board' })).toBeFocused();
  });

  test('the Tab key passes over a board that is only shown', async ({ page }) => {
    await openPage(page, boardPage('?movable=none'));
    await page.getByRole('link', { name: 'Settings' }).focus();

    await page.keyboard.press('Tab');

    await expect(page.getByRole('button', { name: 'Flip board' })).toBeFocused();
  });

  test('a piece can be carried with the arrow keys', async ({ page }) => {
    await openPage(page, boardPage());
    const board = (await page.getByTestId('board').boundingBox())!;

    await square(page, 'e2').getByRole('button').focus();
    await page.keyboard.press('Space');
    // The drag library moves a piece 25 px for each press: two squares up.
    for (let i = 0; i < Math.round(board.width / 4 / 25); i++) await page.keyboard.press('ArrowUp');
    await page.keyboard.press('Space');

    await expect(page.getByTestId('fen')).toContainText('4P3');
  });
});

test.describe('promotion', () => {
  test('promotion picker', async ({ page, baseURL }) => {
    const problems = watch(page, baseURL);
    await openPage(page, withFen(WHITE_PROMOTES));

    await clickMove(page, 'a7', 'a8');
    const picker = page.getByRole('dialog', { name: 'Promote to' });
    await expect(picker).toBeVisible();
    // Nothing is played until a piece is chosen.
    expect(await fenOf(page)).toBe(WHITE_PROMOTES);

    await picker.getByRole('button', { name: 'Knight' }).click();

    await expect(page.getByTestId('fen')).toHaveText(/^N7\//);
    await expect(picker).toBeHidden();
    await expect(pieceOn(page, 'a8')).toHaveAttribute('data-piece', 'wN');
    expect(problems).toEqual([]);
  });

  test('the picker lies on the promotion square and goes towards the middle', async ({ page }) => {
    await openPage(page, withFen(WHITE_PROMOTES));
    await clickMove(page, 'a7', 'a8');
    const picker = page.getByRole('dialog');

    const within = (a: number, b: number) => expect(Math.abs(a - b)).toBeLessThanOrEqual(1);
    const boxOf = async (name: string) =>
      (await picker.getByRole('button', { name }).boundingBox())!;
    const a8 = (await square(page, 'a8').boundingBox())!;
    const a5 = (await square(page, 'a5').boundingBox())!;

    const queen = await boxOf('Queen');
    within(queen.x, a8.x);
    within(queen.y, a8.y);
    within(queen.width, a8.width);
    within(queen.height, a8.height);
    const bishop = await boxOf('Bishop');
    within(bishop.y, a5.y);
    expect((await boxOf('Cancel')).y).toBeGreaterThan(bishop.y);

    // Each button shows the picture of its piece.
    for (const name of ['Queen', 'Knight', 'Rook', 'Bishop']) {
      const loaded = await picker
        .getByRole('button', { name })
        .locator('img')
        .evaluate((image: HTMLImageElement) => image.complete && image.naturalWidth > 0);
      expect(loaded, name).toBe(true);
    }
  });

  test('seen from the other side the picker hangs from the lower edge', async ({ page }) => {
    await openPage(page, withFen(WHITE_PROMOTES));
    await page.getByRole('button', { name: 'Flip board' }).click();
    await clickMove(page, 'a7', 'a8');
    const picker = page.getByRole('dialog');

    const a8 = (await square(page, 'a8').boundingBox())!;
    const queen = (await picker.getByRole('button', { name: 'Queen' }).boundingBox())!;
    const cancel = (await picker.getByRole('button', { name: 'Cancel' }).boundingBox())!;
    expect(Math.abs(queen.x - a8.x)).toBeLessThanOrEqual(1);
    expect(Math.abs(queen.y - a8.y)).toBeLessThanOrEqual(1);
    expect(cancel.y).toBeLessThan(queen.y);
  });

  test('Escape and a click beside the picker cancel the promotion', async ({ page }) => {
    await openPage(page, withFen(WHITE_PROMOTES));
    const picker = page.getByRole('dialog');

    await clickMove(page, 'a7', 'a8');
    await expect(picker).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(picker).toBeHidden();
    await expect(pieceOn(page, 'a7')).toHaveAttribute('data-piece', 'wP');

    await clickMove(page, 'a7', 'a8');
    await expect(picker).toBeVisible();
    await square(page, 'e4').click({ force: true });
    await expect(picker).toBeHidden();
    expect(await fenOf(page)).toBe(WHITE_PROMOTES);
  });

  test('the Tab key and Enter choose another piece', async ({ page }) => {
    await openPage(page, withFen(WHITE_PROMOTES));

    await clickMove(page, 'a7', 'a8');
    await expect(page.getByRole('dialog')).toBeFocused();
    await page.keyboard.press('Tab');
    await page.keyboard.press('Tab');
    await page.keyboard.press('Tab');
    await expect(page.getByRole('dialog').getByRole('button', { name: 'Rook' })).toBeFocused();
    await page.keyboard.press('Enter');

    await expect(page.getByTestId('fen')).toHaveText(/^R7\//);
  });

  test('Enter promotes to a queen', async ({ page }) => {
    await openPage(page, withFen(WHITE_PROMOTES));

    await clickMove(page, 'a7', 'a8');
    await expect(page.getByRole('dialog')).toBeFocused();
    await page.keyboard.press('Enter');

    await expect(page.getByTestId('fen')).toHaveText(/^Q7\//);
  });

  test('the picker is skipped when the settings promote to a queen at once', async ({ page }) => {
    await page.addInitScript(() =>
      localStorage.setItem('cl.settings.v1', JSON.stringify({ autoQueen: true })),
    );
    await openPage(page, withFen(WHITE_PROMOTES));

    await clickMove(page, 'a7', 'a8');

    await expect(page.getByTestId('fen')).toHaveText(/^Q7\//);
    await expect(page.getByRole('dialog')).toHaveCount(0);
  });
});

test.describe('pieces and colours', () => {
  test('all 32 pieces render', async ({ page }) => {
    const images: { url: string; status: number }[] = [];
    page.on('response', (response) => {
      if (response.url().includes('/pieces/')) {
        images.push({ url: new URL(response.url()).pathname, status: response.status() });
      }
    });
    await openPage(page, boardPage());

    const pieces = page.getByTestId('board').locator('[data-piece]');
    await expect(pieces).toHaveCount(32);
    const board = (await page.getByTestId('board').boundingBox())!;
    for (const box of await pieces.evaluateAll((elements) =>
      elements.map((element) => element.getBoundingClientRect().toJSON()),
    )) {
      // Every piece is as large as a square of the board.
      expect(box.width).toBeCloseTo(board.width / 8, 0);
      expect(box.height).toBeCloseTo(board.width / 8, 0);
    }

    // Each picture has arrived, from the site itself and under its base path.
    await expect
      .poll(() =>
        pieces
          .locator('img')
          .evaluateAll((list) =>
            list.every((image) => (image as HTMLImageElement).naturalWidth > 0),
          ),
      )
      .toBe(true);
    expect(await pieces.locator('img').count()).toBe(32);
    expect(new Set(images.map((image) => image.url)).size).toBe(12);
    for (const image of images) {
      expect(image.status, image.url).toBe(200);
      expect(image.url).toMatch(/^\/chess_learn\/pieces\/kaneo\/[wb][KQRBNP]\.svg$/);
    }
  });

  test('the classic pieces are drawn without fetching anything', async ({ page }) => {
    let fetched = 0;
    page.on('request', (request) => {
      if (request.url().includes('/pieces/')) fetched += 1;
    });
    await page.addInitScript(() =>
      localStorage.setItem('cl.settings.v1', JSON.stringify({ pieceSet: 'classic' })),
    );
    await openPage(page, boardPage());

    const pieces = page.getByTestId('board').locator('[data-piece]');
    await expect(pieces).toHaveCount(32);
    await expect(pieces.locator('svg')).toHaveCount(32);
    const box = (await pieces.first().locator('svg').boundingBox())!;
    const board = (await page.getByTestId('board').boundingBox())!;
    expect(box.width).toBeCloseTo(board.width / 8, 0);
    expect(fetched).toBe(0);
  });

  // Section 6 of the design: the light and the dark square of each theme.
  for (const [theme, light, dark] of [
    ['green', 'rgb(235, 236, 208)', 'rgb(119, 149, 86)'],
    ['brown', 'rgb(240, 217, 181)', 'rgb(181, 136, 99)'],
    ['blue', 'rgb(222, 227, 230)', 'rgb(140, 162, 173)'],
    ['grey', 'rgb(230, 230, 230)', 'rgb(160, 160, 160)'],
  ]) {
    test(`the ${theme} board has its two colours, and coordinates in the other one`, async ({
      page,
    }) => {
      await page.addInitScript(
        (boardTheme) => localStorage.setItem('cl.settings.v1', JSON.stringify({ boardTheme })),
        theme,
      );
      await openPage(page, boardPage());

      // a1 is a dark square and h1 a light one.
      await expect(square(page, 'a1')).toHaveCSS('background-color', dark);
      await expect(square(page, 'h1')).toHaveCSS('background-color', light);
      await expect(square(page, 'a1').locator('[data-coord="rank"]')).toHaveCSS('color', light);
      await expect(square(page, 'a1').locator('[data-coord="file"]')).toHaveCSS('color', light);
      await expect(square(page, 'h1').locator('[data-coord="file"]')).toHaveCSS('color', dark);
      await expect(square(page, 'a8').locator('[data-coord="rank"]')).toHaveCSS('color', dark);
    });
  }

  test('the coordinates stand in the corners of their squares', async ({ page }) => {
    await openPage(page, boardPage());
    const a1 = (await square(page, 'a1').boundingBox())!;
    const rank = (await square(page, 'a1').locator('[data-coord="rank"]').boundingBox())!;
    const file = (await square(page, 'a1').locator('[data-coord="file"]').boundingBox())!;

    await expect(square(page, 'a1').locator('[data-coord="rank"]')).toHaveText('1');
    await expect(square(page, 'a1').locator('[data-coord="file"]')).toHaveText('a');
    // The rank at the top left, the file at the bottom right, both inside the square.
    expect(rank.x - a1.x).toBeLessThan(a1.width / 4);
    expect(rank.y - a1.y).toBeLessThan(a1.height / 4);
    expect(a1.x + a1.width - (file.x + file.width)).toBeLessThan(a1.width / 4);
    expect(a1.y + a1.height - (file.y + file.height)).toBeLessThan(a1.height / 4);
    for (const box of [rank, file]) {
      expect(box.x).toBeGreaterThanOrEqual(a1.x);
      expect(box.y).toBeGreaterThanOrEqual(a1.y);
      expect(box.x + box.width).toBeLessThanOrEqual(a1.x + a1.width);
      expect(box.y + box.height).toBeLessThanOrEqual(a1.y + a1.height);
    }
    await expect(page.getByTestId('board').locator('[data-coord]')).toHaveCount(16);
  });

  test('the selected square and the last move are yellow', async ({ page }) => {
    await openPage(page, boardPage());

    await square(page, 'e2').click();
    const highlight = square(page, 'e2').locator('[data-selected] > span').first();
    await expect(highlight).toHaveCSS('background-color', 'rgba(255, 255, 0, 0.5)');
    await expect(square(page, 'e4').locator('[data-hint="move"]')).toHaveCSS(
      'background-color',
      'rgba(0, 0, 0, 0.14)',
    );

    await square(page, 'e4').click();
    for (const name of ['e2', 'e4']) {
      await expect(square(page, name).locator('[data-last-move] > span').first()).toHaveCSS(
        'background-color',
        'rgba(255, 255, 0, 0.5)',
      );
    }
  });

  test('the Russian page has a Russian board', async ({ page }) => {
    await openPage(page, `./ru/dev/board/?fen=${encodeURIComponent(WHITE_PROMOTES)}`);

    await expect(page.getByRole('group', { name: 'Шахматная доска' })).toBeVisible();
    await expect(
      page.getByTestId('board').getByRole('img', { name: 'Белая пешка, a7' }),
    ).toBeVisible();
    await clickMove(page, 'a7', 'a8');
    const picker = page.getByRole('dialog', { name: 'Превращение пешки' });
    await picker.getByRole('button', { name: 'Ладья' }).click();
    await expect(page.getByTestId('fen')).toHaveText(/^R7\//);
  });
});

test.describe('sounds', () => {
  /** Counts the notes and knocks the page starts. */
  function countSounds(page: Page) {
    return page.addInitScript(() => {
      const counter = window as unknown as { soundsStarted: number };
      counter.soundsStarted = 0;
      const start = AudioScheduledSourceNode.prototype.start;
      AudioScheduledSourceNode.prototype.start = function (...args) {
        counter.soundsStarted += 1;
        return start.apply(this, args);
      };
    });
  }
  const started = (page: Page) =>
    page.evaluate(() => (window as unknown as { soundsStarted: number }).soundsStarted);

  test('a move makes a sound', async ({ page, baseURL }) => {
    const problems = watch(page, baseURL);
    await countSounds(page);
    await openPage(page, boardPage());
    expect(await started(page)).toBe(0);

    await clickMove(page, 'e2', 'e4');

    await expect.poll(() => started(page)).toBeGreaterThan(0);
    expect(problems).toEqual([]);
  });

  test('nothing sounds when sounds are switched off', async ({ page }) => {
    await countSounds(page);
    await page.addInitScript(() =>
      localStorage.setItem('cl.settings.v1', JSON.stringify({ sound: false })),
    );
    await openPage(page, boardPage());

    await clickMove(page, 'e2', 'e4');
    await expect(page.getByTestId('fen')).toContainText('4P3');

    expect(await started(page)).toBe(0);
  });
});

test.describe('on a phone', () => {
  test.skip(({ isMobile }) => !isMobile, 'phones only');

  test('tap to move on a phone without scrolling', async ({ page, baseURL }) => {
    const problems = watch(page, baseURL);
    await openPage(page, boardPage());
    // The page is taller than the screen, so it could scroll.
    expect(
      await page.evaluate(() => document.documentElement.scrollHeight > window.innerHeight),
    ).toBe(true);

    await square(page, 'e2').tap();
    await expect(square(page, 'e4').locator('[data-hint="move"]')).toBeVisible();
    await square(page, 'e4').tap();

    await expect(page.getByTestId('fen')).toContainText('4P3');
    await expect(page.getByTestId('fen')).toContainText(' b ');
    expect(await scrollY(page)).toBe(0);
    expect(problems).toEqual([]);
  });

  test('a piece dragged with a finger moves, and the page does not scroll', async ({ page }) => {
    await openPage(page, boardPage());

    await swipe(page, await centre(page, 'e2'), await centre(page, 'e4'));
    await expect(page.getByTestId('fen')).toContainText('4P3');
    expect(await scrollY(page)).toBe(0);

    // Downwards as well, and from a square with nothing on it.
    await swipe(page, await centre(page, 'd7'), await centre(page, 'd5'));
    await expect(page.getByTestId('fen')).toContainText('3p4');
    const d4 = await centre(page, 'd4');
    await swipe(page, d4, { x: d4.x, y: d4.y - 150 });
    await page.waitForTimeout(300);
    expect(await scrollY(page)).toBe(0);

    // And the proof that a finger can scroll this page at all: over the panel it does.
    const heading = (await page.getByRole('heading', { level: 1 }).boundingBox())!;
    await swipe(page, { x: 200, y: heading.y + 10 }, { x: 200, y: heading.y - 200 });
    await expect.poll(() => scrollY(page)).toBeGreaterThan(50);
  });

  test('a board that is only shown lets the page scroll under the finger', async ({ page }) => {
    await openPage(page, boardPage('?movable=none'));
    const e2 = await centre(page, 'e2');

    // From a piece, up the board.
    await swipe(page, e2, { x: e2.x, y: e2.y - 250 });

    await expect.poll(() => scrollY(page)).toBeGreaterThan(50);
    expect(await fenOf(page)).toBe(START);
  });

  test('the promotion picker is large enough for a finger', async ({ page }) => {
    await openPage(page, withFen(WHITE_PROMOTES));

    await square(page, 'a7').tap();
    await square(page, 'a8').tap();
    const picker = page.getByRole('dialog', { name: 'Promote to' });
    await expect(picker).toBeVisible();

    for (const name of ['Queen', 'Knight', 'Rook', 'Bishop', 'Cancel']) {
      const box = (await picker.getByRole('button', { name }).boundingBox())!;
      expect(box.width, name).toBeGreaterThanOrEqual(44);
      expect(box.height, name).toBeGreaterThanOrEqual(44);
    }

    await picker.getByRole('button', { name: 'Bishop' }).tap();
    await expect(page.getByTestId('fen')).toHaveText(/^B7\//);
  });

  test('the board reaches from edge to edge, with the panel under it', async ({ page }) => {
    await openPage(page, boardPage());
    const viewport = page.viewportSize()!;
    const board = (await page.getByTestId('board').boundingBox())!;
    const heading = (await page.getByRole('heading', { level: 1 }).boundingBox())!;

    expect(board.x).toBe(0);
    expect(board.width).toBe(viewport.width);
    expect(heading.y).toBeGreaterThan(board.y + board.height);
  });
});

test.describe('layout', () => {
  /** True when the page is not wider than the window, so nothing sticks out sideways. */
  const fitsTheWindow = (page: Page) =>
    page.evaluate(() => {
      const root = document.documentElement;
      return root.scrollWidth === root.clientWidth;
    });

  test('the board fits the screen', async ({ page, isMobile }) => {
    await openPage(page, boardPage());
    const viewport = page.viewportSize()!;
    const board = (await page.getByTestId('board').boundingBox())!;

    expect(Math.abs(board.width - board.height)).toBeLessThanOrEqual(1);
    expect(board.width).toBeGreaterThanOrEqual(280);
    expect(board.x).toBeGreaterThanOrEqual(0);
    expect(board.x + board.width).toBeLessThanOrEqual(viewport.width);
    if (!isMobile) {
      // With the bar under it, the board ends above the lower edge of the window.
      const below = (await page.getByText('White', { exact: true }).boundingBox())!;
      expect(board.y + board.height).toBeLessThanOrEqual(viewport.height);
      expect(below.y + below.height).toBeLessThanOrEqual(viewport.height);
      expect(await scrollY(page)).toBe(0);
    }
    expect(await fitsTheWindow(page)).toBe(true);
  });

  test.describe('on a computer', () => {
    test.skip(({ isMobile }) => isMobile, 'a wide window is needed');

    test('the panel stands beside the board, 380 px wide and as tall as the board with its bars', async ({
      page,
    }) => {
      await openPage(page, boardPage());
      const board = (await page.getByTestId('board').boundingBox())!;
      const heading = (await page.getByRole('heading', { level: 1 }).boundingBox())!;
      const above = (await page.getByText('Black', { exact: true }).boundingBox())!;
      const below = (await page.getByText('White', { exact: true }).boundingBox())!;
      const panel = await page
        .getByRole('heading', { level: 1 })
        .evaluate((element) =>
          element.parentElement!.parentElement!.getBoundingClientRect().toJSON(),
        );

      expect(heading.x).toBeGreaterThan(board.x + board.width);
      expect(panel.width).toBe(380);
      expect(panel.x - (board.x + board.width)).toBe(16);
      expect(Math.round(panel.y)).toBe(Math.round(above.y));
      expect(Math.round(panel.y + panel.height)).toBe(Math.round(below.y + below.height));
      // The bars are as wide as the board.
      expect(Math.round(above.width)).toBe(Math.round(board.width));
    });

    for (const [width, height, size] of [
      [1920, 1080, 720], // room to spare: the board stops at 720 px
      [1280, 800, 632], // the height decides: 800 less the header, the space round it and the bars
      [900, 1000, 472], // the width decides: 900 less the panel and the space round both
    ]) {
      test(`in a window of ${width} by ${height} the board is ${size} px`, async ({ page }) => {
        await page.setViewportSize({ width, height });
        await openPage(page, boardPage());

        const board = (await page.getByTestId('board').boundingBox())!;
        expect(Math.round(board.width)).toBe(size);
        expect(Math.round(board.height)).toBe(size);
        expect(await fitsTheWindow(page)).toBe(true);
      });
    }

    test('in a window too low for it the board keeps a usable size', async ({ page }) => {
      await page.setViewportSize({ width: 1280, height: 360 });
      await openPage(page, boardPage());

      const board = (await page.getByTestId('board').boundingBox())!;
      expect(Math.round(board.width)).toBe(280);
    });

    test('below 900 px the panel goes under the board', async ({ page }) => {
      await page.setViewportSize({ width: 899, height: 1200 });
      await openPage(page, boardPage());

      const board = (await page.getByTestId('board').boundingBox())!;
      const heading = (await page.getByRole('heading', { level: 1 }).boundingBox())!;
      expect(heading.y).toBeGreaterThan(board.y + board.height);
      // The board is as wide as it may get, in the middle of the window.
      expect(Math.round(board.width)).toBe(720);
      expect(Math.round(board.x)).toBe(Math.round((899 - 720) / 2));
      expect(await fitsTheWindow(page)).toBe(true);
    });

    test('nothing overflows at 360 px', async ({ page }) => {
      await page.setViewportSize({ width: 360, height: 640 });
      await openPage(page, boardPage());

      const board = (await page.getByTestId('board').boundingBox())!;
      expect(board.x).toBe(0);
      expect(board.width).toBe(360);
      expect(board.height).toBe(360);
      expect(await fitsTheWindow(page)).toBe(true);
    });

    test('a phone held sideways shows the whole board at once', async ({ page }) => {
      await page.setViewportSize({ width: 844, height: 390 });
      await openPage(page, boardPage());

      const board = (await page.getByTestId('board').boundingBox())!;
      expect(Math.abs(board.width - board.height)).toBeLessThanOrEqual(1);
      expect(board.height).toBeLessThanOrEqual(390);
      expect(await fitsTheWindow(page)).toBe(true);
    });
  });
});
