import { expect, test, type Locator, type Page } from '@playwright/test';
import {
  centre,
  clickMove,
  drag,
  dragTo,
  drawnPieces,
  fenOf,
  openPage,
  square,
  swipe,
  watch,
  withSettings,
} from './helpers';

// The board kit in a real browser, on the page for developers (/en/dev/board/). The site
// is served under /chess_learn/ (see playwright.config.ts), so every path here is relative
// to that base. What a unit test cannot show is tested here: dragging, touch, layout, and
// that the piece images load.

const START = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';
const AFTER_E4 = 'rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR b KQkq - 0 1';
const AFTER_E4_E5 = 'rnbqkbnr/pppp1ppp/8/4p3/4P3/8/PPPP1PPP/RNBQKBNR w KQkq - 0 2';
const WHITE_PROMOTES = '8/P7/8/8/8/8/8/k6K w - - 0 1';
/** Both sides can castle on either side. */
const CAN_CASTLE = 'r3k2r/pppppppp/8/8/8/8/PPPPPPPP/R3K2R w KQkq - 0 1';
/** A drill, not a position: one rook and no kings. */
const LONE_ROOK = '8/8/8/8/3R4/8/8/8';
/** Fool's mate: White is checkmated. */
const WHITE_IS_MATED = 'rnb1kbnr/pppp1ppp/8/4p3/6Pq/5P2/PPPPP2P/RNBQKBNR w KQkq - 1 3';
/** White has a queen and a rook more than Black: far more than ten pawns. */
const WHITE_FAR_AHEAD = 'rnb1kbn1/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQq - 0 1';
/** Black has a queen more than White. */
const BLACK_AHEAD = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNB1KBNR w KQkq - 0 1';

const boardPage = (query = '') => `./en/dev/board/${query}`;
const withFen = (fen: string, more = '') => boardPage(`?fen=${encodeURIComponent(fen)}${more}`);
/**
 * The page with a board and no evaluation bar beside it, as a lesson or a puzzle has it:
 * a drill has nothing for an engine, so the page keeps no place for the bar there.
 */
const pageWithoutBar = boardPage(`?fen=${LONE_ROOK}&dests=free`);

/**
 * Picks a piece up with the keyboard: the focus goes to it, and Space lifts it. The drag
 * library begins to listen for the keys that put the piece down or back a moment after
 * that; one pressed sooner is lost. No hand is that fast, but a test is.
 */
async function pickUp(page: Page, name: string): Promise<void> {
  await square(page, name).getByRole('button').focus();
  await page.keyboard.press('Space');
  await page.waitForTimeout(100);
}

/** Presses a key a number of times. */
async function press(page: Page, key: string, times = 1): Promise<void> {
  for (let i = 0; i < times; i++) await page.keyboard.press(key);
}

/** The square that shows the ring of a piece carried with the keyboard: the one it is over. */
const carriedOver = (page: Page) =>
  page.getByTestId('board').locator('[data-square]:has([data-carried-over])');

/** The piece the drag library draws while a piece is in the air: the only one that is on no square. */
const libraryPicture = (page: Page) =>
  page.getByTestId('board').locator('[data-piece]:not([data-square] *)');

/**
 * The middle of the picture of the piece the keyboard carries. The board draws it itself,
 * and the picture of the drag library is not shown.
 */
async function carriedPicture(page: Page): Promise<{ x: number; y: number }> {
  await expect(libraryPicture(page)).toBeHidden();
  const box = (await page.getByTestId('board').locator('[data-carried] > *').boundingBox())!;
  return { x: box.x + box.width / 2, y: box.y + box.height / 2 };
}

const scrollY = (page: Page) => page.evaluate(() => Math.round(window.scrollY));
const pieceOn = (page: Page, name: string) => square(page, name).locator('[data-piece]');
const selected = (page: Page) => page.getByTestId('board').locator('[data-selected]');
const hints = (page: Page) => page.getByTestId('board').locator('[data-hint]');
const arrows = (page: Page) => page.getByTestId('board').locator('svg path[marker-end]');
/** The pieces that show the ring of the keyboard focus. */
const focusRings = (page: Page) =>
  page.getByTestId('board').locator('[role="button"]:focus-visible');

const moveList = (page: Page) => page.getByRole('group', { name: 'Moves' });
const listedMoves = (page: Page) => moveList(page).getByRole('button');
/** The move list as one line of text. */
const movesWritten = async (page: Page) =>
  ((await moveList(page).textContent()) ?? '').replace(/\s+/g, ' ').trim();
const currentMove = (page: Page) => moveList(page).locator('[aria-current]');
const nav = (page: Page, name: string) =>
  page.getByRole('group', { name: 'Game navigation' }).getByRole('button', { name });
const engineSwitch = (page: Page) => page.getByRole('switch', { name: 'Engine' });
const engineLines = (page: Page) => page.getByRole('group', { name: 'Engine lines' });
const evalBar = (page: Page) => page.getByTestId('board-eval').getByRole('img');

/** True when the page is not wider than the window, so nothing sticks out sideways. */
const fitsTheWindow = (page: Page) =>
  page.evaluate(() => {
    const root = document.documentElement;
    return root.scrollWidth === root.clientWidth;
  });

/** The box of the text inside an element: the text can be wider than the element that holds it. */
const textBox = (locator: Locator) =>
  locator.evaluate((element) => {
    const range = document.createRange();
    range.selectNodeContents(element);
    const { left, right, top, bottom } = range.getBoundingClientRect();
    return { left, right, top, bottom };
  });

/** Switches the engine on and waits until it has looked as deep as this page lets it. */
async function analyse(page: Page): Promise<void> {
  await engineSwitch(page).click();
  await expect(engineLines(page).getByText('Depth 16', { exact: true })).toBeVisible({
    timeout: 45_000,
  });
}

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
    await openPage(page, boardPage(`?fen=${LONE_ROOK}&dests=free`));
    await expect(pieceOn(page, 'd4')).toBeVisible();

    await clickMove(page, 'd4', 'd8');

    await expect(page.getByTestId('fen')).toHaveText(/^3R4\//);
    await expect(pieceOn(page, 'd8')).toHaveAttribute('data-piece', 'wR');
    expect(problems).toEqual([]);
  });

  test('a king in check stands on a red glow', async ({ page }) => {
    await openPage(page, withFen('r1bqkbnr/pppp1Qpp/2n5/4p3/4P3/8/PPPP1PPP/RNB1KBNR b KQkq - 0 3'));

    const glow = square(page, 'e8').locator('[data-check] > span:not([data-texture])').first();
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

  test('while a piece is dragged the arrow keys do not step through the game', async ({ page }) => {
    await openPage(page, boardPage());
    await clickMove(page, 'e2', 'e4');
    await clickMove(page, 'e7', 'e5');

    await dragTo(page, 'g1', 'f3');
    await press(page, 'ArrowLeft', 2);
    await page.waitForTimeout(100);
    expect(await fenOf(page)).toBe(AFTER_E4_E5);
    await page.mouse.up();
    await expect(listedMoves(page)).toHaveText(['e4', 'e5', '♘f3']);

    // With the piece put down, the keys belong to the game again.
    await page.keyboard.press('ArrowLeft');
    await expect(page.getByTestId('fen')).toHaveText(AFTER_E4_E5);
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

  test('a press that slips on a piece is reported as one click on its square', async ({ page }) => {
    await openPage(page, boardPage('?select=on'));
    const e2 = await centre(page, 'e2');

    await page.mouse.move(e2.x, e2.y);
    await page.mouse.down();
    await page.mouse.move(e2.x + 5, e2.y + 4, { steps: 2 });
    await page.mouse.up();

    // A second report would take the mark off again.
    await page.waitForTimeout(100);
    await expect(page.getByTestId('selected')).toHaveText('e2');
  });

  test('a pawn dragged to the last rank stays there while the piece is chosen', async ({
    page,
  }) => {
    await withSettings(page, { animation: 'slow' }); // a move takes 350 ms
    await openPage(page, withFen(WHITE_PROMOTES));

    await drag(page, 'a7', 'a8');

    const picker = page.getByRole('dialog', { name: 'Promote to' });
    await expect(picker).toBeVisible();
    await expect(pieceOn(page, 'a8')).toHaveAttribute('data-piece', 'wP');
    await expect(pieceOn(page, 'a7')).toHaveCount(0);
    expect(await fenOf(page)).toBe(WHITE_PROMOTES);

    await picker.getByRole('button', { name: 'Queen' }).click();
    // The queen stands there at once: the pawn does not linger for the length of a move.
    await expect(pieceOn(page, 'a8')).toHaveAttribute('data-piece', 'wQ', { timeout: 200 });
    expect(await fenOf(page)).toMatch(/^Q7\//);
  });

  test('a king dragged two squares stands there at once, and its rook slides round it', async ({
    page,
  }) => {
    await openPage(page, withFen(CAN_CASTLE));
    // Writes down every piece that is given a style to slide with.
    await page.evaluate(() => {
      const seen: string[] = [];
      (window as unknown as { slides: string[] }).slides = seen;
      new MutationObserver((records) => {
        for (const record of records) {
          const element = record.target as HTMLElement;
          const style = element.getAttribute('style') ?? '';
          if (element.dataset.piece && /transition:\s*transform/.test(style)) {
            seen.push(`${element.dataset.piece} ${style}`);
          }
        }
      }).observe(document.querySelector('[data-testid="board"]')!, {
        attributes: true,
        attributeFilter: ['style'],
        subtree: true,
      });
    });

    await drag(page, 'e1', 'g1');

    await expect(pieceOn(page, 'g1')).toHaveAttribute('data-piece', 'wK');
    await expect(pieceOn(page, 'f1')).toHaveAttribute('data-piece', 'wR');
    await expect(pieceOn(page, 'h1')).toHaveCount(0);
    await expect(page.getByTestId('fen')).toHaveText(
      'r3k2r/pppppppp/8/8/8/8/PPPPPPPP/R4RK1 b kq - 1 1',
    );
    const slides = await page.evaluate(() => (window as unknown as { slides: string[] }).slides);
    // The rook goes two squares to the left in the time of a move; the king was put down.
    expect(slides.length).toBeGreaterThan(0);
    for (const slide of slides) {
      expect(slide).toMatch(/^wR .*transition:\s*transform 200ms/);
      expect(slide).toMatch(/translate\(-\d+(\.\d+)?px, 0px\)/);
    }
  });

  for (const wait of [0, 100, 250]) {
    test(`a castle by dragging that is taken back ${wait} ms later leaves the board as the game has it`, async ({
      page,
    }) => {
      await openPage(page, withFen(CAN_CASTLE));

      await drag(page, 'e1', 'g1');
      if (wait > 0) await page.waitForTimeout(wait);
      await page.keyboard.press('ArrowLeft');

      await expect(page.getByTestId('fen')).toHaveText(CAN_CASTLE);
      // Longer than a move takes to slide: whatever was still on its way has arrived.
      await page.waitForTimeout(500);
      expect(await drawnPieces(page)).toBe('r3k2r/pppppppp/8/8/8/8/PPPPPPPP/R3K2R');
      // The pieces are where they are drawn: the king can be picked up on e1.
      await square(page, 'e1').click();
      await expect(square(page, 'e1').locator('[data-selected]')).toHaveCount(1);
      await expect(hints(page)).toHaveCount(4);
    });
  }

  test('Black castles long by dragging on a board that is turned round, and takes it back at once', async ({
    page,
  }) => {
    await openPage(page, withFen(CAN_CASTLE.replace(' w ', ' b ')));
    // (By the button: the keys listen a moment after the board is on screen.)
    await nav(page, 'Flip board').click();

    await drag(page, 'e8', 'c8');
    await expect(page.getByTestId('fen')).toHaveText(/^2kr3r\//);
    await page.keyboard.press('ArrowLeft');

    await page.waitForTimeout(500);
    expect(await drawnPieces(page)).toBe('r3k2r/pppppppp/8/8/8/8/PPPPPPPP/R3K2R');
  });

  test('a castle by dragging that is deleted at once leaves the board as the game has it', async ({
    page,
  }) => {
    await openPage(page, withFen(CAN_CASTLE));

    await drag(page, 'e1', 'c1');
    await page.getByRole('button', { name: 'Delete from here' }).click();

    await expect(listedMoves(page)).toHaveCount(0);
    await page.waitForTimeout(500);
    expect(await drawnPieces(page)).toBe('r3k2r/pppppppp/8/8/8/8/PPPPPPPP/R3K2R');
  });

  test('with the slow setting too, a castle taken back while the rook slides ends as the game has it', async ({
    page,
  }) => {
    await withSettings(page, { animation: 'slow' });
    await openPage(page, withFen(CAN_CASTLE));

    await drag(page, 'e1', 'g1');
    await page.waitForTimeout(300);
    await page.keyboard.press('ArrowLeft');

    await page.waitForTimeout(800);
    expect(await drawnPieces(page)).toBe('r3k2r/pppppppp/8/8/8/8/PPPPPPPP/R3K2R');
  });

  test('a pawn that takes in passing by a drag stands there, and the pawn it takes is gone at once', async ({
    page,
  }) => {
    await openPage(page, withFen('4k3/8/8/3pP3/8/8/8/4K3 w - d6 0 2'));

    await drag(page, 'e5', 'd6');

    // No waiting for a slide: the board is right the moment the pawn is put down.
    expect(await drawnPieces(page)).toBe('4k3/8/3P4/8/8/8/8/4K3');
    await expect(page.getByTestId('fen')).toHaveText('4k3/8/3P4/8/8/8/8/4K3 b - - 0 2');
  });

  test('a piece dragged while a pawn still slides to the last rank ends where the game has it', async ({
    page,
  }) => {
    // The library slides a pawn that becomes a piece by a timer it does not stop: when it
    // runs out, the position of that moment is drawn again, whatever has come since. A
    // piece that is dropped meanwhile is shown at once, without a timer: that came first.
    // (With the slow setting a slide takes 350 ms, which is time enough for a test's hand.)
    await withSettings(page, { autoQueen: true, animation: 'slow' });
    await openPage(page, withFen(WHITE_PROMOTES));

    await clickMove(page, 'a7', 'a8');
    await drag(page, 'a1', 'b2');

    await expect(page.getByTestId('fen')).toHaveText('Q7/8/8/8/8/8/1k6/7K w - - 1 2');
    await page.waitForTimeout(1500);
    expect(await drawnPieces(page)).toBe('Q7/8/8/8/8/8/1k6/7K');
    // The pieces are where they are drawn: the king can be picked up on b2 a move later.
    await clickMove(page, 'a8', 'a7');
    await square(page, 'b2').click();
    await expect(square(page, 'b2').locator('[data-selected]')).toHaveCount(1);
  });

  test('a piece dragged the moment a step forward shows a promotion ends where the game has it', async ({
    page,
  }) => {
    await withSettings(page, { autoQueen: true, animation: 'slow' });
    await openPage(page, withFen(WHITE_PROMOTES));
    await clickMove(page, 'a7', 'a8');
    await page.waitForTimeout(600);
    await page.keyboard.press('ArrowLeft');
    await expect(page.getByTestId('fen')).toHaveText(WHITE_PROMOTES);
    await page.waitForTimeout(600);

    await page.keyboard.press('ArrowRight');
    await drag(page, 'a1', 'b1');

    await expect(page.getByTestId('fen')).toHaveText('Q7/8/8/8/8/8/8/1k5K w - - 1 2');
    await page.waitForTimeout(1500);
    expect(await drawnPieces(page)).toBe('Q7/8/8/8/8/8/8/1k5K');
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
    // Orange, with a frame: without it the mark looks much like the last move on wood.
    await expect(square(page, 'e4').locator('[data-mark]')).toHaveCSS(
      'box-shadow',
      /rgb\(255, 170, 0\).*inset/,
    );

    await square(page, 'd5').click({ button: 'right', modifiers: ['Alt'] });
    await expect(marks).toHaveCount(2);
    await expect(square(page, 'd5').locator('[data-mark]')).toHaveCSS('box-shadow', 'none');
    await expect(square(page, 'd5').locator('[data-mark]')).toHaveCSS(
      'background-color',
      'rgb(60, 165, 240)',
    );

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

    // Sixteen white pieces, then the page goes on with the first control of the panel.
    for (let i = 0; i < 16; i++) await page.keyboard.press('Tab');
    await expect(engineSwitch(page)).toBeFocused();
  });

  test('the Tab key draws a ring round the piece it stops at', async ({ page }) => {
    await openPage(page, boardPage());
    await page.getByRole('link', { name: 'Settings' }).focus();

    await page.keyboard.press('Tab');

    await expect(focusRings(page)).toHaveCount(1);
    await expect(square(page, 'a2').getByRole('button')).toHaveCSS('outline-style', 'solid');
    // A press of the mouse on the board takes the ring away again.
    await square(page, 'd5').click();
    await expect(focusRings(page)).toHaveCount(0);
  });

  test('a piece that was pressed with the mouse gets no ring from the key that is pressed next', async ({
    page,
  }) => {
    const AFTER_E4_D5 = 'rnbqkbnr/ppp1pppp/8/3p4/4P3/8/PPPP1PPP/RNBQKBNR w KQkq - 0 2';
    await openPage(page, boardPage());
    await clickMove(page, 'e2', 'e4');
    await clickMove(page, 'd7', 'd5');

    // A capture by two clicks: the second click lands on a piece that stays on its square.
    await clickMove(page, 'e4', 'd5');
    await expect(page.getByTestId('fen')).toHaveText(/3P4/);
    await page.keyboard.press('ArrowLeft');
    await expect(page.getByTestId('fen')).toHaveText(AFTER_E4_D5);
    await expect(focusRings(page)).toHaveCount(0);

    // A piece that is picked up and put down again.
    await square(page, 'g1').click();
    await square(page, 'g1').click();
    await page.keyboard.press('ArrowLeft');
    await expect(page.getByTestId('fen')).toHaveText(AFTER_E4);
    await expect(focusRings(page)).toHaveCount(0);

    // A piece of the side that is not to move.
    await square(page, 'd1').click();
    await page.keyboard.press('ArrowRight');
    await expect(page.getByTestId('fen')).toHaveText(AFTER_E4_D5);
    await expect(focusRings(page)).toHaveCount(0);
    // Nothing on the board has the focus: the keys are the page's.
    expect(await page.evaluate(() => document.activeElement?.tagName)).toBe('BODY');
  });

  test('nor does a piece of a board that is only shown', async ({ page }) => {
    await openPage(page, boardPage('?movable=none'));

    await square(page, 'd8').click();
    await page.keyboard.press('ArrowRight');
    await expect(focusRings(page)).toHaveCount(0);

    // The key after the click still does its work: F turns the board round.
    await page.keyboard.press('f');
    await expect(page.getByTestId('board').locator('[data-square]').first()).toHaveAttribute(
      'data-square',
      'h1',
    );
    await expect(focusRings(page)).toHaveCount(0);
  });

  test('the Tab key passes over a board that is only shown', async ({ page }) => {
    await openPage(page, boardPage('?movable=none'));
    await page.getByRole('link', { name: 'Settings' }).focus();

    await page.keyboard.press('Tab');

    await expect(engineSwitch(page)).toBeFocused();
  });

  test('while a piece is carried the arrow keys move the piece, not the game', async ({ page }) => {
    await openPage(page, boardPage());
    await clickMove(page, 'e2', 'e4');
    await clickMove(page, 'e7', 'e5');

    // The knight goes from g1 to f3: two squares up and one to the left.
    await pickUp(page, 'g1');
    await press(page, 'ArrowUp', 2);
    await press(page, 'ArrowLeft');
    await page.keyboard.press('Space');

    // Had the keys stepped back through the game, the knight would have moved in another position.
    await expect(page.getByTestId('fen')).toHaveText(
      'rnbqkbnr/pppp1ppp/8/4p3/4P3/5N2/PPPP1PPP/RNBQKB1R b KQkq - 1 2',
    );
    await expect(listedMoves(page)).toHaveText(['e4', 'e5', '♘f3']);

    // With the piece put down, the keys belong to the game again.
    await page.keyboard.press('ArrowLeft');
    await expect(page.getByTestId('fen')).toHaveText(AFTER_E4_E5);
  });

  test('an arrow key pressed the moment a piece is picked up does not step through the game', async ({
    page,
  }) => {
    await openPage(page, boardPage());
    await clickMove(page, 'e2', 'e4');
    await clickMove(page, 'e7', 'e5');

    // No waiting for anything: the key is the piece's from the moment it is up.
    await square(page, 'g1').getByRole('button').focus();
    await page.keyboard.press('Space');
    await page.keyboard.press('ArrowUp');

    await expect(carriedOver(page)).toHaveAttribute('data-square', 'g2', { timeout: 1000 });
    expect(await fenOf(page)).toBe(AFTER_E4_E5);
    await expect(currentMove(page)).toHaveText('e5');
    // The piece is still in hand, and Escape puts it back.
    await expect(page.getByTestId('board').locator('[data-piece]')).toHaveCount(33);
    await page.waitForTimeout(100);
    await page.keyboard.press('Escape');
    await expect(page.getByTestId('board').locator('[data-piece]')).toHaveCount(32);
    await expect(carriedOver(page)).toHaveCount(0);
    expect(await fenOf(page)).toBe(AFTER_E4_E5);
  });

  test('a piece can be carried with the arrow keys', async ({ page }) => {
    await openPage(page, boardPage());

    await pickUp(page, 'e2');
    await press(page, 'ArrowUp', 2);
    await page.keyboard.press('Space');

    await expect(page.getByTestId('fen')).toContainText('4P3');
  });

  for (const [width, height] of [
    [1280, 800],
    [1000, 560],
  ]) {
    test(`each press of an arrow key carries the piece one square, in a window of ${width} by ${height}`, async ({
      page,
    }) => {
      await page.setViewportSize({ width, height });
      await openPage(page, boardPage());
      const ring = (name: string) =>
        square(page, name)
          .locator('> div')
          .evaluate((cell) => getComputedStyle(cell, '::after').display);
      const over = async (name: string) => {
        await expect(carriedOver(page)).toHaveCount(1);
        await expect(square(page, name).locator('[data-carried-over]')).toHaveCount(1);
        // The piece is drawn on that square, and the square shows the ring.
        const picture = await carriedPicture(page);
        const middle = await centre(page, name);
        expect(Math.abs(picture.x - middle.x)).toBeLessThan(1.5);
        expect(Math.abs(picture.y - middle.y)).toBeLessThan(1.5);
        expect(await ring(name)).toBe('block');
      };

      await pickUp(page, 'g1');
      await over('g1');
      await press(page, 'ArrowUp');
      await over('g2');
      // The square it came from shows no ring now: one ring, on the square it is over.
      expect(await ring('g1')).toBe('none');
      await press(page, 'ArrowUp');
      await over('g3');
      await press(page, 'ArrowLeft');
      await over('f3');
      await press(page, 'ArrowDown');
      await over('f2');
      await press(page, 'ArrowRight', 2);
      await over('h2');
      // At the edge of the board it stays.
      await press(page, 'ArrowRight');
      await over('h2');
      await press(page, 'ArrowUp');
      await press(page, 'ArrowLeft', 2);
      await over('f3');

      await page.keyboard.press('Space');
      await expect(page.getByTestId('fen')).toContainText('5N2');
      await expect(carriedOver(page)).toHaveCount(0);
      expect(await ring('f3')).toBe('none');
    });
  }

  test('on a board that is turned round the arrow keys go the way they point', async ({ page }) => {
    await openPage(page, boardPage());
    await nav(page, 'Flip board').click();
    await expect(page.getByTestId('board').locator('[data-square]').first()).toHaveAttribute(
      'data-square',
      'h1',
    );

    // White's pawns are in the second row from the top now: e4 is two squares down.
    await pickUp(page, 'e2');
    await press(page, 'ArrowDown', 2);
    await expect(carriedOver(page)).toHaveAttribute('data-square', 'e4');
    const picture = await carriedPicture(page);
    const e4 = await centre(page, 'e4');
    expect(Math.abs(picture.x - e4.x)).toBeLessThan(1.5);
    expect(Math.abs(picture.y - e4.y)).toBeLessThan(1.5);
    await page.keyboard.press('Space');

    await expect(page.getByTestId('fen')).toHaveText(AFTER_E4);
  });

  test('in an older browser too a carried piece is drawn where it is', async ({ page }) => {
    await openPage(page, boardPage());
    // Browsers before Chrome 129, Firefox 133 and Safari 18.4 measure `position: fixed`
    // from an element that is a size container: such an element had layout containment
    // there. The drag library draws what is carried with `position: fixed`, measured from
    // the window. Here every size container of the board is given that containment.
    const containers = await page.evaluate(() => {
      let count = 0;
      const board = document.querySelector('[data-testid="board"]')!;
      for (const element of board.querySelectorAll<HTMLElement>('*')) {
        if (getComputedStyle(element).containerType === 'normal') continue;
        element.style.contain = 'layout';
        count += 1;
      }
      return count;
    });
    expect(containers).toBe(1);

    // A piece the keyboard carries.
    await pickUp(page, 'e2');
    const lifted = await carriedPicture(page);
    const e2 = await centre(page, 'e2');
    expect(Math.abs(lifted.x - e2.x)).toBeLessThan(1.5);
    expect(Math.abs(lifted.y - e2.y)).toBeLessThan(1.5);
    await press(page, 'ArrowUp', 2);
    const carried = await carriedPicture(page);
    const e4 = await centre(page, 'e4');
    expect(Math.abs(carried.x - e4.x)).toBeLessThan(1.5);
    expect(Math.abs(carried.y - e4.y)).toBeLessThan(1.5);
    await page.keyboard.press('Space');
    await expect(page.getByTestId('fen')).toHaveText(AFTER_E4);

    // A piece that is dragged with the mouse: its middle is under the pointer.
    await dragTo(page, 'g8', 'f6');
    const f6 = await centre(page, 'f6');
    const dragged = (await libraryPicture(page).boundingBox())!;
    expect(Math.abs(dragged.x + dragged.width / 2 - f6.x)).toBeLessThan(1.5);
    expect(Math.abs(dragged.y + dragged.height / 2 - f6.y)).toBeLessThan(1.5);
    await page.mouse.up();
    await expect(page.getByTestId('fen')).toContainText('5n2');
  });

  test('a piece carried to a part of the board that is outside the window brings it into view', async ({
    page,
  }) => {
    // A window a little too low for the board under the header: the page scrolls under it.
    await page.setViewportSize({ width: 899, height: 481 });
    await openPage(page, boardPage());
    const onItsSquare = async (name: string) => {
      await expect(carriedOver(page)).toHaveAttribute('data-square', name);
      await expect(square(page, name)).toBeInViewport({ ratio: 1 });
      // The picture is on the square, wherever the page has been scrolled to.
      const picture = await carriedPicture(page);
      const middle = await centre(page, name);
      expect(Math.abs(picture.x - middle.x)).toBeLessThan(1.5);
      expect(Math.abs(picture.y - middle.y)).toBeLessThan(1.5);
    };

    // Down to the first rank, which lies below the window.
    await pickUp(page, 'e2');
    await expect(square(page, 'e1')).not.toBeInViewport({ ratio: 1 });
    await press(page, 'ArrowDown');
    await onItsSquare('e1');
    await page.keyboard.press('Escape');
    await expect(carriedOver(page)).toHaveCount(0);

    // Up to the last rank, from the bottom of the page.
    await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
    await pickUp(page, 'e2');
    await expect(square(page, 'e8')).not.toBeInViewport({ ratio: 1 });
    await press(page, 'ArrowUp', 6);
    await onItsSquare('e8');
    await page.keyboard.press('Escape');
    expect(await fenOf(page)).toBe(START);
  });

  test('a press of the mouse ends a carry, and the piece that is pressed is the one in hand', async ({
    page,
  }) => {
    await openPage(page, boardPage());
    await clickMove(page, 'e2', 'e4');
    await pickUp(page, 'e7');
    await press(page, 'ArrowDown');
    await expect(carriedOver(page)).toHaveAttribute('data-square', 'e6');

    await square(page, 'd7').click();

    await expect(carriedOver(page)).toHaveCount(0);
    await expect(square(page, 'd7').locator('[data-selected]')).toHaveCount(1);
    // Enter puts a carried piece down, as Space does: it plays nothing that was forgotten.
    // (Space would scroll the page now.) And a piece can be dragged again.
    await page.keyboard.press('Enter');
    expect(await fenOf(page)).toBe(AFTER_E4);
    await drag(page, 'e7', 'e5');
    await expect(page.getByTestId('fen')).toHaveText(AFTER_E4_E5);
    // The arrow keys are the game's.
    await page.keyboard.press('ArrowLeft');
    await expect(page.getByTestId('fen')).toHaveText(AFTER_E4);

    // The mouse can also take the piece itself, straight from the keyboard.
    await pickUp(page, 'e7');
    await drag(page, 'e7', 'e5');
    await expect(page.getByTestId('fen')).toHaveText(AFTER_E4_E5);
  });

  test('a press beside the board ends a carry too, and what was pressed keeps the focus', async ({
    page,
  }) => {
    await openPage(page, boardPage());
    await pickUp(page, 'e2');
    await press(page, 'ArrowUp', 2);

    await engineSwitch(page).click();

    await expect(carriedOver(page)).toHaveCount(0);
    // The drag library would give the focus back to the piece a moment later.
    await page.waitForTimeout(200);
    await expect(engineSwitch(page)).toBeFocused();
    expect(await fenOf(page)).toBe(START);
    // Space is the switch's: it switches the engine off again and moves no piece.
    await expect(engineSwitch(page)).toBeChecked();
    await page.keyboard.press('Space');
    await expect(engineSwitch(page)).not.toBeChecked();
    expect(await fenOf(page)).toBe(START);
  });

  test('a piece put down with the keyboard where it cannot go is back on its square, still in hand', async ({
    page,
  }) => {
    await openPage(page, boardPage());

    await pickUp(page, 'e2');
    await press(page, 'ArrowUp', 3);
    await page.keyboard.press('Space');

    expect(await fenOf(page)).toBe(START);
    await expect(carriedOver(page)).toHaveCount(0);
    await expect(page.getByTestId('board').locator('[data-piece]')).toHaveCount(32);
    await expect(square(page, 'e2').locator('[data-selected]')).toHaveCount(1);
    await expect(square(page, 'e2').getByRole('button')).toBeFocused();
    // It is picked up again from its own square, not from where it was carried to.
    await page.keyboard.press('Space');
    await page.waitForTimeout(100);
    await expect(carriedOver(page)).toHaveAttribute('data-square', 'e2');
    await press(page, 'ArrowUp');
    await page.keyboard.press('Space');
    await expect(page.getByTestId('fen')).toContainText('8/4P3/PPPP1PPP');
  });

  test('a piece that was carried has the focus on its new square, with its ring', async ({
    page,
  }) => {
    await openPage(page, boardPage());

    await pickUp(page, 'e2');
    await press(page, 'ArrowUp', 2);
    await page.keyboard.press('Space');

    await expect(page.getByTestId('fen')).toHaveText(AFTER_E4);
    await expect(square(page, 'e4').getByRole('button')).toBeFocused();
    await expect(focusRings(page)).toHaveCount(1);
    // The Tab key goes on from there, not from the top of the page: back to Black's
    // pieces, which can be moved now.
    await page.keyboard.press('Shift+Tab');
    await expect(square(page, 'h7').getByRole('button')).toBeFocused();
  });

  test('after a promotion chosen with the keyboard the new piece has the focus', async ({
    page,
  }) => {
    await openPage(page, withFen(WHITE_PROMOTES));

    await pickUp(page, 'a7');
    await press(page, 'ArrowUp');
    await page.keyboard.press('Space');
    await expect(page.getByRole('dialog')).toBeFocused();
    await page.keyboard.press('Enter');

    await expect(page.getByTestId('fen')).toHaveText(/^Q7\//);
    await expect(square(page, 'a8').getByRole('button')).toBeFocused();
    await expect(pieceOn(page, 'a8')).toHaveAttribute('data-piece', 'wQ');
  });

  test('after a promotion given up with Escape the pawn has the focus, back on its square', async ({
    page,
  }) => {
    await openPage(page, withFen(WHITE_PROMOTES));

    await pickUp(page, 'a7');
    await press(page, 'ArrowUp');
    await page.keyboard.press('Space');
    await expect(page.getByRole('dialog')).toBeFocused();
    await page.keyboard.press('Escape');

    await expect(page.getByRole('dialog')).toHaveCount(0);
    await expect(square(page, 'a7').getByRole('button')).toBeFocused();
    expect(await fenOf(page)).toBe(WHITE_PROMOTES);
    // It can be carried again at once.
    await page.keyboard.press('Space');
    await expect(page.getByTestId('board').locator('[data-piece]')).toHaveCount(4);
  });

  test('a picker that was opened with the mouse and is closed with Escape at once gives the pawn the focus too', async ({
    page,
  }) => {
    await openPage(page, withFen(WHITE_PROMOTES));

    // The pawn is still sliding to the last rank when the key comes: the library puts
    // another element in its place when it arrives there, and again when it is back.
    await clickMove(page, 'a7', 'a8');
    await expect(page.getByRole('dialog')).toBeFocused();
    await page.keyboard.press('Escape');

    await expect(page.getByRole('dialog')).toHaveCount(0);
    await expect(pieceOn(page, 'a7')).toHaveAttribute('data-piece', 'wP');
    await expect(square(page, 'a7').getByRole('button')).toBeFocused();
    await page.waitForTimeout(500);
    await expect(square(page, 'a7').getByRole('button')).toBeFocused();
    expect(await fenOf(page)).toBe(WHITE_PROMOTES);
  });

  test('a promotion made with the mouse gives no piece the focus', async ({ page }) => {
    await openPage(page, withFen(WHITE_PROMOTES));

    await clickMove(page, 'a7', 'a8');
    await page.getByRole('dialog').getByRole('button', { name: 'Queen' }).click();

    await expect(page.getByTestId('fen')).toHaveText(/^Q7\//);
    await page.waitForTimeout(300);
    expect(await page.evaluate(() => document.activeElement?.tagName)).toBe('BODY');
    await page.keyboard.press('ArrowLeft');
    await expect(focusRings(page)).toHaveCount(0);
  });

  test('a king carried two squares castles, and a step back at once leaves the board as the game has it', async ({
    page,
  }) => {
    await openPage(page, withFen(CAN_CASTLE));

    await pickUp(page, 'e1');
    await press(page, 'ArrowRight', 2);
    await page.keyboard.press('Space');
    await expect(page.getByTestId('fen')).toHaveText(/R4RK1 b kq/);
    await page.keyboard.press('ArrowLeft');

    await expect(page.getByTestId('fen')).toHaveText(CAN_CASTLE);
    await page.waitForTimeout(500);
    expect(await drawnPieces(page)).toBe('r3k2r/pppppppp/8/8/8/8/PPPPPPPP/R3K2R');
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
      expect(image.url).toMatch(/^\/chess_learn\/pieces\/carved\/[wb][KQRBNP]\.webp$/);
    }
  });

  test('the classic pieces are drawn without fetching anything', async ({ page }) => {
    let fetched = 0;
    page.on('request', (request) => {
      if (request.url().includes('/pieces/')) fetched += 1;
    });
    await page.addInitScript(() =>
      localStorage.setItem('cl.settings.v1', JSON.stringify({ pieceSet: 'classic', look: 2 })),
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

  test.describe('the coordinates and the pieces', () => {
    test.skip(({ isMobile }) => isMobile, 'the window is given its sizes here');

    /** The board as pixels, with its pieces or without them. */
    const picture = async (page: Page) =>
      (await page.getByTestId('board').screenshot({ animations: 'disabled' })).toString('base64');

    /**
     * How much of each coordinate can be seen, in hundredths: of the pixels that have the
     * colour of the letter while there are no pieces, those that keep it when there are.
     */
    async function seen(page: Page): Promise<Record<string, number>> {
      const full = await picture(page);
      const hide = await page.addStyleTag({
        content: '[data-square] [data-piece] { visibility: hidden !important }',
      });
      const bare = await picture(page);
      await hide.evaluate((style) => style.parentNode!.removeChild(style));
      return page.getByTestId('board').evaluate(
        async (board, pictures) => {
          const [shown, alone] = await Promise.all(
            pictures.map(async (data) => {
              const image = new Image();
              image.src = `data:image/png;base64,${data}`;
              await image.decode();
              const canvas = document.createElement('canvas');
              canvas.width = image.width;
              canvas.height = image.height;
              const context = canvas.getContext('2d')!;
              context.drawImage(image, 0, 0);
              return context;
            }),
          );
          const frame = board.getBoundingClientRect();
          const scale = shown.canvas.width / frame.width;
          const shares: Record<string, number> = {};
          for (const letter of board.querySelectorAll<HTMLElement>('[data-coord]')) {
            const box = letter.getBoundingClientRect();
            const at = [box.left - frame.left, box.top - frame.top, box.width, box.height].map(
              (value) => Math.round(value * scale),
            ) as [number, number, number, number];
            const ink = getComputedStyle(letter).color.match(/\d+/g)!.map(Number);
            const [a, b] = [alone, shown].map((context) => context.getImageData(...at).data);
            const isInk = (data: Uint8ClampedArray, from: number) =>
              ink.every((value, k) => Math.abs(data[from + k] - value) < 24);
            let [all, left] = [0, 0];
            for (let from = 0; from < a.length; from += 4) {
              if (!isInk(a, from)) continue;
              all += 1;
              if (isInk(b, from)) left += 1;
            }
            shares[`${letter.dataset.coord} ${letter.textContent}`] =
              all && Math.round((left / all) * 100);
          }
          return shares;
        },
        [full, bare],
      );
    }

    // Queens on the edge file and bishops on the first rank reach into the corners.
    const CROWDED = 'q6k/K7/B7/N7/R7/P7/Q7/1QBQNRB1 w - - 0 1';

    for (const pieceSet of ['carved', 'classic']) {
      for (const width of [1280, 480, 390, 320]) {
        test(`no ${pieceSet} piece hides a coordinate in a window of ${width} px`, async ({
          page,
        }) => {
          await page.setViewportSize({ width, height: 800 });
          await withSettings(page, { pieceSet, look: 2 });
          await openPage(page, withFen(CROWDED));

          const shares = await seen(page);

          expect(Object.keys(shares)).toHaveLength(16);
          for (const [name, share] of Object.entries(shares)) {
            expect(share, name).toBeGreaterThanOrEqual(95);
          }
          // They can be read: no letter is smaller than 11 px.
          const size = await square(page, 'a1')
            .locator('[data-coord="file"]')
            .evaluate((letter) => parseFloat(getComputedStyle(letter).fontSize));
          expect(size).toBeGreaterThanOrEqual(11);
        });
      }
    }
  });

  test('the selected square and the last move are amber on wood and yellow elsewhere', async ({
    page,
  }) => {
    await openPage(page, boardPage());

    await square(page, 'e2').click();
    const highlight = square(page, 'e2')
      .locator('[data-selected] > span:not([data-texture])')
      .first();
    await expect(highlight).toHaveCSS('background-color', 'rgba(202, 145, 45, 0.53)');
    await expect(square(page, 'e4').locator('[data-hint="move"]')).toHaveCSS(
      'background-color',
      'rgba(0, 0, 0, 0.4)',
    );

    await square(page, 'e4').click();
    for (const name of ['e2', 'e4']) {
      await expect(
        square(page, name).locator('[data-last-move] > span:not([data-texture])').first(),
      ).toHaveCSS('background-color', 'rgba(202, 145, 45, 0.53)');
    }

    await page.addInitScript(() =>
      localStorage.setItem('cl.settings.v1', JSON.stringify({ boardTheme: 'green' })),
    );
    await openPage(page, boardPage());
    await square(page, 'e2').click();
    await expect(square(page, 'e2').locator('[data-selected] > span').first()).toHaveCSS(
      'background-color',
      'rgba(255, 255, 0, 0.5)',
    );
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

test.describe('in Russian', () => {
  test('what a screen reader hears about carrying a piece is Russian too', async ({
    page,
    isMobile,
  }) => {
    test.skip(isMobile, 'a keyboard is needed');
    await openPage(page, './ru/dev/board/');
    const board = page.getByTestId('board');
    const pawn = square(page, 'e2').getByRole('button');

    // How a piece is moved: the description of every piece that can be moved, and of no other.
    const help = await pawn.getAttribute('aria-describedby');
    await expect(page.locator(`[id="${help}"]`)).toHaveText(
      'Нажмите пробел, чтобы взять фигуру. Стрелки переносят её на одно поле за нажатие. Пробел ставит фигуру, Escape возвращает её на место.',
    );
    await expect(square(page, 'e7').getByRole('button')).not.toHaveAttribute('aria-describedby');
    // No piece is called "draggable": the screen reader says what it is in its own language.
    await expect(board.locator('[aria-roledescription]')).toHaveCount(0);

    // What is said while a piece is carried. The drag library's own announcements, which
    // are English, are hidden from screen readers and taken out of the page.
    const said = board.getByRole('status');
    const theirs = page.locator('[id^="DndLiveRegion"]');
    await expect(said).toHaveCount(1);
    await expect(theirs).toHaveAttribute('aria-hidden', 'true');
    await expect(theirs).toHaveAttribute('aria-live', 'off');
    await pawn.focus();
    await page.keyboard.press('Space');
    await expect(said).toHaveText('Выбрана фигура: белая пешка, e2.');
    await expect(theirs).toHaveText('');
    await page.waitForTimeout(100);
    // Each press of an arrow key is one square, and each square is said.
    await page.keyboard.press('ArrowUp');
    await expect(said).toHaveText('e3');
    await page.keyboard.press('ArrowUp');
    await expect(said).toHaveText('e4');
    await expect(theirs).toHaveText('');
    await page.keyboard.press('Space');
    await expect(page.getByTestId('fen')).toContainText('4P3');
    // The move itself is heard from the piece, which has the focus on its new square.
    await expect(said).toHaveText('');
    await expect(square(page, 'e4').getByRole('button')).toBeFocused();
    await expect(square(page, 'e4').getByRole('img', { name: 'Белая пешка, e4' })).toBeVisible();

    // A piece that is put down where it cannot go, and one that is put back with Escape.
    await square(page, 'b8').getByRole('button').focus();
    await page.keyboard.press('Space');
    await expect(said).toHaveText('Выбрана фигура: чёрный конь, b8.');
    await page.waitForTimeout(100);
    await page.keyboard.press('ArrowDown');
    await expect(said).toHaveText('Чёрная пешка, b7');
    await page.keyboard.press('Space');
    await expect(said).toHaveText('Так пойти нельзя. Фигура возвращена на b8.');
    await page.keyboard.press('Space');
    await page.waitForTimeout(100);
    await page.keyboard.press('Escape');
    await expect(said).toHaveText('Фигура возвращена на b8.');
    // Nothing of the library's English is left on the page, read out or not.
    await expect(theirs).toHaveText('');
    const written = (await page.locator('body').evaluate((body) => body.textContent)) ?? '';
    expect(written).toContain('Фигура возвращена на b8.');
    expect(written).not.toMatch(/draggable|droppable|press the space bar/i);
  });

  test('the parts round the board speak Russian on the Russian page', async ({ page }) => {
    test.setTimeout(90_000);
    await withSettings(page, { notation: 'russian' });
    await openPage(page, './ru/dev/board/');
    await clickMove(page, 'g1', 'f3');

    // The move list, with the knight written as «К».
    const moves = page.getByRole('group', { name: 'Ходы' });
    await expect(moves.getByRole('button')).toHaveText(['Кf3']);
    await expect(moves.getByRole('button')).toHaveAccessibleName('Ход 1, белые: Кf3');
    // The buttons that step through the game.
    const buttons = page.getByRole('group', { name: 'Навигация по партии' });
    await expect(buttons.getByRole('button', { name: 'Предыдущий ход' })).toBeEnabled();
    await expect(buttons.getByRole('button', { name: 'Перевернуть доску' })).toBeVisible();
    // The players' colours, for screen readers.
    await expect(page.getByTestId('board-below').getByRole('img', { name: 'Белые' })).toBeVisible();
    await expect(
      page.getByTestId('board-above').getByRole('img', { name: 'Чёрные' }),
    ).toBeVisible();

    // The engine: what it is doing, its line in Russian letters, and the bar.
    const engine = page.getByRole('group', { name: 'Варианты движка' });
    await expect(engine.getByText('Движок выключен')).toBeVisible();
    await page.getByRole('switch', { name: 'Engine' }).click();
    await expect(engine.getByText('Глубина 16', { exact: true })).toBeVisible({ timeout: 45_000 });
    await expect(engine.getByRole('listitem').first()).toHaveText(/^[+-]?\d\.\d\s?1…/);
    await expect(page.getByTestId('board-eval').getByRole('img')).toHaveAttribute(
      'aria-label',
      /^Оценка: [+-]?\d\.\d$/,
    );

    // The labels.
    await page.getByRole('switch', { name: 'Samples' }).click();
    await expect(moves.getByRole('img', { name: 'Блестящий ход' })).toBeVisible();
    await expect(page.getByTestId('label-samples').getByText('Зевок')).toBeVisible();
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

test.describe('the game', () => {
  test('move list and arrows keys', async ({ page, baseURL }) => {
    const problems = watch(page, baseURL);
    await openPage(page, boardPage());
    await expect(listedMoves(page)).toHaveCount(0);

    await clickMove(page, 'e2', 'e4');
    await clickMove(page, 'e7', 'e5');
    await expect(listedMoves(page)).toHaveText(['e4', 'e5']);
    expect(await movesWritten(page)).toBe('1. e4 e5');
    await expect(currentMove(page)).toHaveText('e5');

    await page.keyboard.press('ArrowLeft');
    await expect(page.getByTestId('fen')).toHaveText(AFTER_E4);
    await expect(currentMove(page)).toHaveText('e4');
    await expect(pieceOn(page, 'e7')).toHaveAttribute('data-piece', 'bP');
    // The game itself is as it was: only the board has gone back.
    await expect(listedMoves(page)).toHaveCount(2);

    await page.keyboard.press('ArrowUp');
    await expect(page.getByTestId('fen')).toHaveText(START);
    await expect(currentMove(page)).toHaveCount(0);
    await page.keyboard.press('ArrowRight');
    await expect(page.getByTestId('fen')).toHaveText(AFTER_E4);
    await page.keyboard.press('ArrowDown');
    await expect(page.getByTestId('fen')).toHaveText(AFTER_E4_E5);
    expect(problems).toEqual([]);
  });

  test('a click on a move of the list shows the position after it', async ({ page }) => {
    await openPage(page, boardPage());
    await clickMove(page, 'e2', 'e4');
    await clickMove(page, 'e7', 'e5');

    await listedMoves(page).first().click();

    await expect(page.getByTestId('fen')).toHaveText(AFTER_E4);
    await expect(currentMove(page)).toHaveText('e4');
    await expect(page.getByTestId('board').locator('[data-last-move]')).toHaveCount(2);
    await expect(square(page, 'e4').locator('[data-last-move]')).toHaveCount(1);
  });

  test('the buttons step through the game, as far as it goes', async ({ page }) => {
    await openPage(page, boardPage());
    for (const name of ['To the start', 'Previous move', 'Next move', 'To the end']) {
      await expect(nav(page, name)).toBeDisabled();
    }
    await clickMove(page, 'e2', 'e4');
    await clickMove(page, 'e7', 'e5');
    await expect(nav(page, 'Next move')).toBeDisabled();

    await nav(page, 'Previous move').click();
    await expect(page.getByTestId('fen')).toHaveText(AFTER_E4);
    await nav(page, 'To the start').click();
    await expect(page.getByTestId('fen')).toHaveText(START);
    await expect(nav(page, 'Previous move')).toBeDisabled();
    await nav(page, 'Next move').click();
    await expect(page.getByTestId('fen')).toHaveText(AFTER_E4);
    await nav(page, 'To the end').click();
    await expect(page.getByTestId('fen')).toHaveText(AFTER_E4_E5);
    await expect(nav(page, 'To the end')).toBeDisabled();
  });

  test('another move from an earlier position is written as a variation', async ({ page }) => {
    await openPage(page, boardPage());
    await clickMove(page, 'e2', 'e4');
    await clickMove(page, 'e7', 'e5');
    await page.keyboard.press('ArrowLeft');
    await expect(page.getByTestId('fen')).toHaveText(AFTER_E4);

    await clickMove(page, 'c7', 'c5');

    await expect(listedMoves(page)).toHaveText(['e4', 'e5', 'c5']);
    expect(await movesWritten(page)).toBe('1. e4 e5 (1… c5)');
    await expect(currentMove(page)).toHaveText('c5');
    // The main line is still there to step along.
    await page.keyboard.press('ArrowLeft');
    await page.keyboard.press('ArrowRight');
    await expect(page.getByTestId('fen')).toHaveText(AFTER_E4_E5);
  });

  test('the parenthesis that closes a variation keeps clear of the box round the current move', async ({
    page,
    isMobile,
  }) => {
    await openPage(page, boardPage());
    await clickMove(page, 'e2', 'e4');
    await clickMove(page, 'e7', 'e5');
    await page.keyboard.press('ArrowLeft');
    // The last move of a variation is the current one.
    await clickMove(page, 'c7', 'c5');
    await expect(currentMove(page)).toHaveText('c5');
    /** The right edge of the box round the current move, and the left edge of the ")" behind it. */
    const edges = () =>
      currentMove(page).evaluate((move) => {
        const closing = move.parentElement!.nextElementSibling!;
        const text = document.createRange();
        text.selectNodeContents(closing);
        return {
          closing: closing.textContent,
          box: move.querySelector('span')!.getBoundingClientRect().right,
          parenthesis: text.getBoundingClientRect().left,
        };
      });

    const current = await edges();
    expect(current.closing).toBe(')');
    expect(current.parenthesis).toBeGreaterThanOrEqual(current.box);
    // Not far off either: it belongs to the move. (Where a move is 44 px wide for a
    // finger, its letters stand in the middle of those 44 px.)
    expect(current.parenthesis - current.box).toBeLessThan(isMobile ? 12 : 4);
  });

  test('the lines of the running list begin under each other, wherever they are broken', async ({
    page,
    isMobile,
  }) => {
    // Letters for the pieces: every part of the list is then plain text that can be measured.
    await withSettings(page, { notation: 'latin' });
    // A panel narrow enough for several lines.
    if (!isMobile) await page.setViewportSize({ width: 1000, height: 900 });
    await openPage(page, boardPage());
    const game = [
      ['e2', 'e4'],
      ['e7', 'e5'],
      ['g1', 'f3'],
      ['b8', 'c6'],
      ['f1', 'b5'],
      ['a7', 'a6'],
      ['b5', 'a4'],
      ['g8', 'f6'],
      ['e1', 'g1'],
      ['f8', 'e7'],
      ['f1', 'e1'],
      ['b7', 'b5'],
      ['a4', 'b3'],
      ['d7', 'd6'],
      ['c2', 'c3'],
      ['e8', 'g8'],
      ['h2', 'h3'],
      ['c6', 'a5'],
      ['b3', 'c2'],
      ['c7', 'c5'],
      ['d2', 'd4'],
      ['d8', 'c7'],
    ];
    for (const [from, to] of game) await clickMove(page, from, to);
    // Variations here and there, so that lines begin with a parenthesis and with a move as well.
    for (const [after, from, to] of [
      ['Move 2, White: Nf3', 'g8', 'f6'],
      ['Move 4, Black: Nf6', 'd2', 'd3'],
      ['Move 7, White: Bb3', 'c8', 'b7'],
      ['Move 9, Black: Na5', 'd2', 'd4'],
    ]) {
      await moveList(page).getByRole('button', { name: after, exact: true }).click();
      await clickMove(page, from, to);
    }
    await expect(listedMoves(page)).toHaveCount(game.length + 4);

    // Where each line of the list begins: the left edge of the first thing written in it.
    const starts = await moveList(page).evaluate((list) => {
      const written: { left: number; middle: number; text: string }[] = [];
      const texts = document.createTreeWalker(list, NodeFilter.SHOW_TEXT);
      for (let node = texts.nextNode(); node; node = texts.nextNode()) {
        if (!node.textContent?.trim()) continue;
        const range = document.createRange();
        range.selectNodeContents(node);
        const { left, top, bottom } = range.getBoundingClientRect();
        written.push({ left, middle: (top + bottom) / 2, text: node.textContent });
      }
      // What is written on one line has its middle at one height, give or take the
      // difference between the sizes of the letters.
      written.sort((a, b) => a.middle - b.middle);
      const lines: (typeof written)[] = [];
      for (const part of written) {
        const line = lines.at(-1);
        if (line && part.middle - line[0].middle < 10) line.push(part);
        else lines.push([part]);
      }
      return lines.map((line) =>
        line.reduce((first, part) => (part.left < first.left ? part : first)),
      );
    });
    expect(starts.length).toBeGreaterThanOrEqual(4);
    // Lines begin with a number, with a move and with a parenthesis: all three are there.
    const kinds = new Set(starts.map(({ text }) => (/^\d/.test(text) ? 'number' : text[0])));
    expect(kinds.size).toBeGreaterThanOrEqual(2);
    const lefts = starts.map(({ left }) => left);
    expect(Math.max(...lefts) - Math.min(...lefts), JSON.stringify(starts)).toBeLessThanOrEqual(1);
  });

  test('delete from here', async ({ page }) => {
    await openPage(page, boardPage());
    const remove = page.getByRole('button', { name: 'Delete from here' });
    await expect(remove).toBeDisabled();
    await clickMove(page, 'e2', 'e4');
    await clickMove(page, 'e7', 'e5');
    await clickMove(page, 'g1', 'f3');
    await expect(listedMoves(page)).toHaveCount(3);

    await nav(page, 'Previous move').click();
    await expect(currentMove(page)).toHaveText('e5');
    await remove.click();

    await expect(listedMoves(page)).toHaveText(['e4']);
    await expect(page.getByTestId('fen')).toHaveText(AFTER_E4);
    await expect(currentMove(page)).toHaveText('e4');
    await expect(pieceOn(page, 'g1')).toHaveAttribute('data-piece', 'wN');
    // The game goes on from there.
    await clickMove(page, 'c7', 'c5');
    await expect(listedMoves(page)).toHaveText(['e4', 'c5']);
  });

  test('the arrow keys step through the game and never scroll the page', async ({
    page,
    isMobile,
  }) => {
    // A window too low for the page, so that the page could scroll.
    if (!isMobile) await page.setViewportSize({ width: 1280, height: 500 });
    await openPage(page, boardPage());
    expect(
      await page.evaluate(() => document.documentElement.scrollHeight > window.innerHeight),
    ).toBe(true);
    await clickMove(page, 'e2', 'e4');

    // Also where there is nowhere to go: Down at the end of the game.
    for (const key of ['ArrowDown', 'ArrowDown', 'ArrowUp', 'ArrowUp', 'ArrowDown']) {
      await page.keyboard.press(key);
    }

    await expect(page.getByTestId('fen')).toHaveText(AFTER_E4);
    await page.waitForTimeout(300);
    expect(await scrollY(page)).toBe(0);
  });

  test('Shift with an arrow key selects text, as everywhere, and leaves the game where it is', async ({
    page,
    isMobile,
  }) => {
    test.skip(isMobile, 'a keyboard is needed');
    await openPage(page, boardPage());
    await clickMove(page, 'e2', 'e4');
    await clickMove(page, 'e7', 'e5');
    // The reader has selected a line of the panel, to copy it.
    const selection = () => page.evaluate(() => getSelection()!.toString());
    await page.getByTestId('status').evaluate((status) => {
      const range = document.createRange();
      range.selectNodeContents(status);
      getSelection()!.removeAllRanges();
      getSelection()!.addRange(range);
    });
    expect(await selection()).toBe('White to move');

    await page.keyboard.press('Shift+ArrowLeft');

    expect(await selection()).toBe('White to mov');
    expect(await fenOf(page)).toBe(AFTER_E4_E5);
    // Without Shift the key is the game's again.
    await page.keyboard.press('ArrowLeft');
    await expect(page.getByTestId('fen')).toHaveText(AFTER_E4);
  });

  test('the list keeps the current move in view inside its box, and the page stays where it is', async ({
    page,
    isMobile,
  }) => {
    if (!isMobile) await page.setViewportSize({ width: 1280, height: 560 });
    await openPage(page, boardPage());
    // The knights go out and come back, seven times over: 28 moves.
    for (let round = 0; round < 7; round++) {
      await clickMove(page, 'g1', 'f3');
      await clickMove(page, 'g8', 'f6');
      await clickMove(page, 'f3', 'g1');
      await clickMove(page, 'f6', 'g8');
    }
    await expect(listedMoves(page)).toHaveCount(28);

    /** Where the current move is in the box that scrolls, and how far the box and the page have scrolled. */
    const view = () =>
      currentMove(page).evaluate((move) => {
        const box = move.closest('[role="group"]')!.parentElement!;
        const frame = box.getBoundingClientRect();
        const place = move.getBoundingClientRect();
        return {
          overflows: box.scrollHeight > box.clientHeight,
          scrolled: Math.round(box.scrollTop),
          inside: place.top >= frame.top && place.bottom <= frame.bottom,
          page: Math.round(window.scrollY),
        };
      });

    // The list is longer than its box; the last move is in view, the page has not moved.
    const atTheEnd = await view();
    expect(atTheEnd.overflows).toBe(true);
    expect(atTheEnd.scrolled).toBeGreaterThan(0);
    expect(atTheEnd.inside).toBe(true);
    expect(atTheEnd.page).toBe(0);

    // Back at the first move the box has scrolled up again.
    await page.keyboard.press('ArrowUp');
    await page.keyboard.press('ArrowRight');
    await expect(currentMove(page)).toHaveText('♘f3');
    const atTheStart = await view();
    expect(atTheStart.scrolled).toBe(0);
    expect(atTheStart.inside).toBe(true);
    expect(atTheStart.page).toBe(0);
  });

  test('the main line can be shown in two columns', async ({ page }) => {
    await openPage(page, boardPage('?list=mainline'));
    await clickMove(page, 'e2', 'e4');
    await clickMove(page, 'e7', 'e5');
    await clickMove(page, 'g1', 'f3');
    await clickMove(page, 'b8', 'c6');

    await expect(listedMoves(page)).toHaveText(['e4', 'e5', '♘f3', '♘c6']);
    expect(await movesWritten(page)).toBe('1. e4 e5 2. ♘f3 ♘c6');
    const [e4, e5, nf3, nc6] = await listedMoves(page).evaluateAll((moves) =>
      moves.map((move) => move.getBoundingClientRect().toJSON()),
    );
    // White's moves under each other, Black's beside them.
    expect(nf3.x).toBe(e4.x);
    expect(nc6.x).toBe(e5.x);
    expect(e5.y).toBe(e4.y);
    expect(e5.x).toBeGreaterThanOrEqual(e4.x + e4.width);
    expect(nf3.y).toBeGreaterThanOrEqual(e4.y + e4.height);
  });

  test('in the list of two columns a move takes a click anywhere in its half of the row', async ({
    page,
    isMobile,
  }) => {
    await openPage(page, boardPage('?list=mainline'));
    await clickMove(page, 'e2', 'e4');
    await clickMove(page, 'e7', 'e5');
    await clickMove(page, 'g1', 'f3');
    const row = (await moveList(page).locator('[data-row]').first().boundingBox())!;
    const e4 = (await listedMoves(page).nth(0).boundingBox())!;
    const e5 = (await listedMoves(page).nth(1).boundingBox())!;

    // The two moves share the row behind its number: no part of it is nobody's.
    expect(Math.round(e4.x + e4.width)).toBe(Math.round(e5.x));
    expect(Math.round(e5.x + e5.width)).toBe(Math.round(row.x + row.width));

    // Far to the right of the letters "e4", and still White's half.
    const point = { x: e5.x - 12, y: e4.y + e4.height / 2 };
    if (isMobile) await page.touchscreen.tap(point.x, point.y);
    else await page.mouse.click(point.x, point.y);

    await expect(currentMove(page)).toHaveText('e4');
    await expect(page.getByTestId('fen')).toHaveText(AFTER_E4);
    // What is marked is the move as it is written, not the half row.
    const marked = (await currentMove(page).locator('span').first().boundingBox())!;
    expect(marked.x - e4.x).toBeLessThan(2);
    expect(marked.width).toBeLessThan(50);
  });
});

test.describe('the notation', () => {
  test('a figurine is the picture of the piece, from the site itself', async ({ page }) => {
    await openPage(page, boardPage());
    await clickMove(page, 'g1', 'f3');

    const move = listedMoves(page).first();
    // The character is in the text, for screen readers and for copying; the picture shows.
    await expect(move).toHaveText('♘f3');
    await expect(move).toHaveAccessibleName('Move 1, White: Nf3');
    const picture = move.locator('img');
    await expect
      .poll(() =>
        picture.evaluate((image: HTMLImageElement) => image.complete && image.naturalWidth > 0),
      )
      .toBe(true);
    expect(new URL(await picture.evaluate((image: HTMLImageElement) => image.src)).pathname).toBe(
      '/chess_learn/pieces/figurines/wN.svg',
    );
    // It is about as tall as the letters beside it, and the move stays on one line.
    const box = (await picture.boundingBox())!;
    const button = (await move.boundingBox())!;
    expect(box.height).toBeGreaterThan(14);
    expect(box.height).toBeLessThan(26);
    expect(box.width).toBe(box.height);
    expect(box.y).toBeGreaterThanOrEqual(button.y);
    expect(box.y + box.height).toBeLessThanOrEqual(button.y + button.height);
  });

  for (const [notation, written] of [
    ['latin', 'Nf3'],
    ['russian', 'Кf3'],
  ]) {
    test(`with the ${notation} setting the knight's move is written ${written}`, async ({
      page,
    }) => {
      await withSettings(page, { notation });
      await openPage(page, boardPage());
      await clickMove(page, 'g1', 'f3');

      await expect(listedMoves(page)).toHaveText([written]);
      await expect(listedMoves(page).locator('img')).toHaveCount(0);
    });
  }
});

test.describe('the players', () => {
  test('each side has its bar, with the side to move marked and the lead in material shown', async ({
    page,
  }) => {
    await openPage(page, withFen(BLACK_AHEAD));
    const above = page.getByTestId('board-above');
    const below = page.getByTestId('board-below');

    // Black sits at the top and has a queen more; it is White's move.
    await expect(above.getByText('Black', { exact: true })).toBeVisible();
    await expect(above.getByText('+9', { exact: true })).toBeVisible();
    await expect(above.getByText('to move')).toHaveCount(0);
    await expect(below.getByText('White', { exact: true })).toBeVisible();
    await expect(below.getByText(/^\+/)).toHaveCount(0);
    await expect(below.getByText('to move')).toHaveCount(1);

    await clickMove(page, 'e2', 'e4');
    await expect(above.getByText('to move')).toHaveCount(1);
    await expect(below.getByText('to move')).toHaveCount(0);

    // The players change places with the board.
    await nav(page, 'Flip board').click();
    await expect(above.getByText('White', { exact: true })).toBeVisible();
    await expect(below.getByText('Black', { exact: true })).toBeVisible();
    await expect(below.getByText('+9', { exact: true })).toBeVisible();
  });

  test('a bar is one line that ends where the board ends', async ({ page }) => {
    await openPage(page, withFen(BLACK_AHEAD));
    const board = (await page.getByTestId('board').boundingBox())!;

    for (const name of ['board-above', 'board-below']) {
      const bar = (await page.getByTestId(name).boundingBox())!;
      expect(bar.height, name).toBeLessThanOrEqual(48);
      expect(bar.x, name).toBeGreaterThanOrEqual(0);
      expect(bar.x + bar.width, name).toBeLessThanOrEqual(board.x + board.width + 1);
    }
  });
});

test.describe('the engine', () => {
  test.beforeEach(() => {
    test.setTimeout(90_000);
  });

  /** Collects the requests the page makes for the engine's files. */
  function engineRequests(page: Page): string[] {
    const requests: string[] = [];
    page.on('request', (request) => {
      const { pathname } = new URL(request.url());
      if (pathname.includes('/engine/')) requests.push(pathname);
    });
    return requests;
  }

  /** Opens a board the engine must never see and tries everything to start the engine there. */
  async function engineStaysOff(page: Page, baseURL: string | undefined, query: string) {
    const problems = watch(page, baseURL);
    const requests = engineRequests(page);
    await openPage(page, boardPage(query));

    await expect(engineSwitch(page)).toBeDisabled();
    await expect(engineSwitch(page)).not.toBeChecked();
    // Not by force either, and not by moving a piece.
    await engineSwitch(page).click({ force: true });
    await clickMove(page, 'd4', 'd8');

    await expect(engineSwitch(page)).not.toBeChecked();
    await expect(engineLines(page).getByText('The engine is off')).toBeVisible();
    await expect(page.getByTestId('board-eval')).toHaveCount(0);
    await expect(page.getByTestId('note')).toContainText('engine');
    await page.waitForTimeout(500);
    expect(page.workers()).toHaveLength(0);
    expect(requests).toEqual([]);
    expect(problems).toEqual([]);
  }

  test('the engine stays off for a position that is not legal', async ({ page, baseURL }) => {
    // A board without kings whose pieces move freely: the rook does go to d8.
    await engineStaysOff(page, baseURL, `?fen=${LONE_ROOK}&dests=free`);
    await expect(page.getByTestId('fen')).toHaveText(/^3R4\//);
  });

  test('the engine stays off for a board that is not a legal position and cannot be moved', async ({
    page,
    baseURL,
  }) => {
    await engineStaysOff(page, baseURL, `?fen=${LONE_ROOK}`);
    await expect(page.getByTestId('fen')).toHaveText(LONE_ROOK);
  });

  test('the engine stays off for a legal position whose pieces move freely', async ({
    page,
    baseURL,
  }) => {
    // The first free move can lead anywhere: a king can be taken.
    await engineStaysOff(
      page,
      baseURL,
      `?fen=${encodeURIComponent('4k3/8/8/8/3R4/8/8/4K3 w - - 0 1')}&dests=free`,
    );
    await expect(page.getByTestId('fen')).toHaveText(/^3Rk3\//);
  });

  test('nothing starts the engine until it is switched on', async ({ page }) => {
    const requests = engineRequests(page);
    await openPage(page, boardPage());
    await clickMove(page, 'e2', 'e4');
    await page.keyboard.press('ArrowLeft');

    await expect(engineSwitch(page)).toBeEnabled();
    await expect(engineSwitch(page)).not.toBeChecked();
    await expect(engineLines(page).getByText('The engine is off')).toBeVisible();
    await page.waitForTimeout(500);
    expect(page.workers()).toHaveLength(0);
    expect(requests).toEqual([]);
  });

  test('switched on, the engine shows its line, the depth it has reached and the evaluation', async ({
    page,
    baseURL,
  }) => {
    const problems = watch(page, baseURL);
    const requests = engineRequests(page);
    await openPage(page, boardPage());

    await analyse(page);

    const lines = engineLines(page).getByRole('listitem');
    await expect(lines).toHaveCount(1);
    // The evaluation, then the moves behind their numbers, beginning with White's first.
    await expect(lines.first()).toHaveText(/^[+-]?\d\.\d\s?1\.\s?\S+ \S+ 2\./);
    expect(await lines.first().getByRole('button').count()).toBeGreaterThanOrEqual(4);
    await expect(evalBar(page)).toHaveAttribute('aria-label', /^Evaluation: [+-]?\d\.\d$/);
    // The engine came from the site itself, under its base path, and runs in one worker.
    expect(requests).toContain('/chess_learn/engine/stockfish-19-lite-single.js');
    expect(requests).toContain('/chess_learn/engine/stockfish-19-lite-single.wasm');
    expect(page.workers()).toHaveLength(1);
    expect(problems).toEqual([]);

    // Switched off again, it is gone, and the bar is empty.
    await engineSwitch(page).click();
    await expect(engineLines(page).getByText('The engine is off')).toBeVisible();
    await expect(lines).toHaveCount(0);
    await expect(evalBar(page)).toHaveAttribute('aria-label', 'Evaluation');
    await expect(evalBar(page)).toHaveText('');
    await expect.poll(() => page.workers().length).toBe(0);
  });

  test('switching the engine on and off moves neither the board nor the switch', async ({
    page,
  }) => {
    await openPage(page, boardPage());
    /** Where the board is, what stands round it, and the switch that is pressed. */
    const places = async () => {
      const parts = [
        page.getByTestId('board'),
        page.getByTestId('board-eval'),
        page.getByTestId('board-above'),
        page.getByTestId('board-below'),
        page.getByRole('group', { name: 'Game navigation' }),
        engineSwitch(page),
      ];
      const boxes = await Promise.all(parts.map((part) => part.boundingBox()));
      return boxes.map((box) => [box!.x, box!.y, box!.width, box!.height].join(' '));
    };
    const off = await places();
    // The bar is there before the engine is: empty, and as tall as the board.
    const board = (await page.getByTestId('board').boundingBox())!;
    const bar = (await evalBar(page).boundingBox())!;
    expect(Math.round(bar.height)).toBe(Math.round(board.height));
    await expect(evalBar(page)).toHaveText('');

    await engineSwitch(page).click();
    await expect(engineSwitch(page)).toBeChecked();
    expect(await places()).toEqual(off);

    await engineSwitch(page).click();
    await expect(engineSwitch(page)).not.toBeChecked();
    expect(await places()).toEqual(off);
  });

  test('a click on a move of the engine line plays the line that far, and the engine goes on from there', async ({
    page,
  }) => {
    await openPage(page, boardPage());
    await analyse(page);
    const line = engineLines(page).getByRole('listitem').first();
    const first = (await line.getByRole('button').nth(0).textContent())!;
    const second = (await line.getByRole('button').nth(1).textContent())!;

    await line.getByRole('button').nth(1).click();

    await expect(listedMoves(page)).toHaveText([first, second]);
    await expect(currentMove(page)).toHaveText(second);
    // Two moves on, it is White's second move, and the engine's line begins there.
    await expect(page.getByTestId('fen')).toHaveText(/ w \S+ \S+ \d+ 2$/);
    await expect(line).toHaveText(/^[+-]?\d\.\d\s?2\.\s?\S+/, { timeout: 45_000 });
  });

  test('nothing on the page moves while the engine works', async ({ page }) => {
    await withSettings(page, { analysisLines: 3 });
    await openPage(page, boardPage());
    await clickMove(page, 'e2', 'e4');
    /** Where the parts of the page are that stand round and below the engine's lines. */
    const places = () =>
      page.evaluate(() =>
        [
          '[data-testid="board"]',
          '[data-testid="board-eval"]',
          '[data-testid="board-below"]',
          '[role="group"][aria-label="Engine lines"]',
          '[role="group"][aria-label="Game navigation"]',
          '[data-testid="fen"]',
        ].map((selector) => {
          const { x, y, width, height } = document.querySelector(selector)!.getBoundingClientRect();
          return [selector, x, y, width, height].join(' ');
        }),
      );

    // From the moment it is switched on, while it is still loading…
    await engineSwitch(page).click();
    await expect(engineLines(page).locator('[data-empty-row]')).toHaveCount(3);
    const whileLoading = await places();

    // …to the moment it is done, with all three lines there…
    await expect(engineLines(page).getByText('Depth 16', { exact: true })).toBeVisible({
      timeout: 45_000,
    });
    await expect(engineLines(page).getByRole('listitem')).toHaveCount(3);
    expect(await places()).toEqual(whileLoading);

    // …and on through the next position.
    await clickMove(page, 'e7', 'e5');
    await expect(engineLines(page).getByRole('listitem').first()).toHaveText(/^[+-]?\d\.\d\s?2\./, {
      timeout: 45_000,
    });
    expect(await places()).toEqual(whileLoading);
  });

  test('the board can be played on while the engine is at work', async ({ page, isMobile }) => {
    await withSettings(page, { analysisLines: 3 });
    await openPage(page, boardPage());
    await engineSwitch(page).click();
    // The engine has begun: from now on its lines arrive and the page is drawn again and again.
    await expect(engineLines(page).getByText(/^Depth \d+$/)).toBeVisible({ timeout: 45_000 });

    // A piece that was picked up stays in hand through it…
    await square(page, 'e2').click();
    await expect(square(page, 'e2').locator('[data-selected]')).toHaveCount(1);
    await page.waitForTimeout(400);
    await expect(square(page, 'e2').locator('[data-selected]')).toHaveCount(1);
    await square(page, 'e4').click();
    await expect(page.getByTestId('fen')).toHaveText(AFTER_E4);

    // …and so does a piece that is dragged, by the mouse or by a finger.
    if (!isMobile) {
      const from = await centre(page, 'e7');
      const to = await centre(page, 'e5');
      await page.mouse.move(from.x, from.y);
      await page.mouse.down();
      // Slowly, so that the engine's lines change several times on the way.
      for (let step = 1; step <= 10; step++) {
        await page.mouse.move(from.x, from.y + ((to.y - from.y) * step) / 10);
        await page.waitForTimeout(60);
      }
      await page.mouse.up();
    } else {
      await swipe(page, await centre(page, 'e7'), await centre(page, 'e5'));
    }
    await expect(page.getByTestId('fen')).toHaveText(AFTER_E4_E5);
    await expect(engineLines(page).getByText('Depth 16', { exact: true })).toBeVisible({
      timeout: 45_000,
    });
  });

  test('the Tab key shows a move that the row has cut off, and the row goes back when it moves on', async ({
    page,
    isMobile,
  }) => {
    test.skip(isMobile, 'a keyboard is needed');
    await openPage(page, boardPage());
    await analyse(page);
    const line = engineLines(page).getByRole('listitem').first();
    const moves = line.getByRole('button');
    await expect(moves).toHaveCount(8);
    const row = line.locator('[data-moves]');
    const frame = (await row.boundingBox())!;
    /** How much of a move lies inside the row, from 0 to 1. */
    const shown = async (index: number) => {
      const box = (await moves.nth(index).boundingBox())!;
      const inside = Math.min(box.x + box.width, frame.x + frame.width) - Math.max(box.x, frame.x);
      return Math.max(0, inside) / box.width;
    };
    // Eight moves do not fit a row of the panel: the last one is cut off.
    expect(await shown(0)).toBe(1);
    expect(await shown(7)).toBeLessThan(1);

    await moves.nth(0).focus();
    for (let i = 0; i < 7; i++) await page.keyboard.press('Tab');
    await expect(moves.nth(7)).toBeFocused();
    expect(await shown(7)).toBe(1);

    // On to whatever follows the engine's lines: the row begins at its beginning again.
    await page.keyboard.press('Tab');
    await expect(moves.nth(7)).not.toBeFocused();
    expect(await row.evaluate((element) => element.scrollLeft)).toBe(0);
    expect(await shown(0)).toBe(1);
  });

  test('the evaluation bar stands beside the board, as tall as the board, with the number inside it', async ({
    page,
  }) => {
    await openPage(page, withFen(WHITE_FAR_AHEAD));
    await analyse(page);
    const bar = (await evalBar(page).boundingBox())!;
    const board = (await page.getByTestId('board').boundingBox())!;

    expect(Math.abs(bar.height - board.height)).toBeLessThanOrEqual(1);
    expect(Math.abs(bar.y - board.y)).toBeLessThanOrEqual(1);
    expect(bar.x).toBeGreaterThanOrEqual(0);
    expect(bar.x + bar.width).toBeLessThanOrEqual(board.x);
    expect(Math.abs(board.width - board.height)).toBeLessThanOrEqual(1);

    // White is more than ten pawns ahead: nearly all of the bar is white, from the bottom up.
    await expect(evalBar(page)).toHaveAttribute('aria-label', /^Evaluation: \+1\d\.\d$/);
    const white = evalBar(page).locator('[data-part="white"]');
    await expect
      .poll(async () => (await white.boundingBox())!.height / bar.height)
      .toBeGreaterThan(0.9);
    const whiteBox = (await white.boundingBox())!;
    expect(Math.abs(whiteBox.y + whiteBox.height - (bar.y + bar.height))).toBeLessThanOrEqual(1);

    // The number, the widest there is, stands at the bottom and does not stick out of the bar.
    const number = await textBox(evalBar(page).locator('[data-side]'));
    expect(number.left).toBeGreaterThanOrEqual(bar.x);
    expect(number.right).toBeLessThanOrEqual(bar.x + bar.width);
    expect(number.bottom).toBeLessThanOrEqual(bar.y + bar.height);
    expect(number.top).toBeGreaterThan(bar.y + bar.height - 30);
    await expect(evalBar(page).locator('[data-side]')).toHaveCSS('color', 'rgb(51, 49, 45)');
  });

  test('with Black ahead the bar is dark and the number stands at the top', async ({ page }) => {
    await openPage(page, withFen(BLACK_AHEAD));
    await analyse(page);
    const bar = (await evalBar(page).boundingBox())!;

    await expect(evalBar(page)).toHaveAttribute('aria-label', /^Evaluation: -\d+\.\d$/);
    const white = evalBar(page).locator('[data-part="white"]');
    await expect
      .poll(async () => (await white.boundingBox())!.height / bar.height)
      .toBeLessThan(0.2);
    const number = await textBox(evalBar(page).locator('[data-side]'));
    expect(number.top).toBeGreaterThanOrEqual(bar.y);
    expect(number.bottom).toBeLessThan(bar.y + 30);
    await expect(evalBar(page).locator('[data-side]')).toHaveCSS('color', 'rgb(242, 240, 236)');
  });

  test('turned round with the board, the bar has White at the top', async ({ page }) => {
    await openPage(page, withFen(WHITE_FAR_AHEAD));
    await analyse(page);

    await nav(page, 'Flip board').click();

    const bar = (await evalBar(page).boundingBox())!;
    const white = evalBar(page).locator('[data-part="white"]');
    await expect
      .poll(async () => (await white.boundingBox())!.height / bar.height)
      .toBeGreaterThan(0.9);
    expect(Math.abs((await white.boundingBox())!.y - bar.y)).toBeLessThanOrEqual(1);
    const number = await textBox(evalBar(page).locator('[data-side]'));
    expect(number.top).toBeGreaterThanOrEqual(bar.y);
    expect(number.bottom).toBeLessThan(bar.y + 30);
  });

  test('where the game is over the bar shows the result, and the engine says there is nothing to analyse', async ({
    page,
    baseURL,
  }) => {
    const problems = watch(page, baseURL);
    await openPage(page, withFen(WHITE_IS_MATED));

    await engineSwitch(page).click();

    await expect(
      engineLines(page).getByText('The game is over here: there is nothing to analyse.'),
    ).toBeVisible({ timeout: 45_000 });
    await expect(evalBar(page)).toHaveAttribute('aria-label', 'Evaluation: 0-1');
    await expect(evalBar(page).getByText('0-1')).toBeVisible();
    const bar = (await evalBar(page).boundingBox())!;
    const white = evalBar(page).locator('[data-part="white"]');
    await expect.poll(async () => (await white.boundingBox())!.height / bar.height).toBe(0);
    expect(problems).toEqual([]);
  });

  test('on a narrow screen nothing is wider than the screen with the engine at work', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 360, height: 640 });
    await withSettings(page, { analysisLines: 3 });
    await openPage(page, boardPage());
    await clickMove(page, 'e2', 'e4');
    await clickMove(page, 'e7', 'e5');
    await clickMove(page, 'g1', 'f3');

    await analyse(page);

    await expect(engineLines(page).getByRole('listitem')).toHaveCount(3);
    expect(await fitsTheWindow(page)).toBe(true);
    const board = (await page.getByTestId('board').boundingBox())!;
    const bar = (await evalBar(page).boundingBox())!;
    expect(Math.abs(board.width - board.height)).toBeLessThanOrEqual(1);
    expect(bar.x).toBe(0);
    expect(board.x + board.width).toBe(360);
    // Every line is one row: what does not fit is cut off, not wrapped.
    for (const line of await engineLines(page).getByRole('listitem').all()) {
      expect((await line.boundingBox())!.height).toBeLessThanOrEqual(44);
    }
  });
});

test.describe('labels', () => {
  test('every label has a round badge in its colour, and the moves of the list carry them', async ({
    page,
  }) => {
    await openPage(page, boardPage());
    await clickMove(page, 'e2', 'e4');
    await clickMove(page, 'e7', 'e5');

    await page.getByRole('switch', { name: 'Samples' }).click();

    const legend = page.getByTestId('label-samples');
    await expect(legend.getByRole('listitem')).toHaveCount(11);
    const badges = await legend.locator('[role="img"]').evaluateAll((list) =>
      list.map((badge) => {
        const { width, height } = badge.getBoundingClientRect();
        const style = getComputedStyle(badge);
        return { width, height, radius: style.borderRadius, color: style.backgroundColor };
      }),
    );
    expect(badges).toHaveLength(11);
    for (const badge of badges) {
      expect(badge.width).toBe(20);
      expect(badge.height).toBe(20);
      expect(badge.radius).toBe('50%');
    }
    // Strong is blue and a blunder red, as the design says. Superb is a gem, without a disc.
    expect(badges[0].color).toBe('rgba(0, 0, 0, 0)');
    expect(badges[1].color).toBe('rgb(52, 137, 236)');
    expect(badges[9].color).toBe('rgb(234, 47, 44)');

    // In the move list the first move is "superb" and the second "strong", each with its badge.
    await expect(listedMoves(page).nth(0).getByRole('img', { name: 'Superb' })).toBeVisible();
    await expect(listedMoves(page).nth(1).getByRole('img', { name: 'Strong' })).toBeVisible();
    const inList = (await listedMoves(page).nth(0).getByRole('img').boundingBox())!;
    expect(inList.width).toBe(16);
    expect(inList.height).toBe(16);
  });

  test('a badge on the board is 38% of its square wide and stands in the top right corner', async ({
    page,
  }) => {
    await openPage(page, boardPage());
    await page.getByRole('switch', { name: 'Samples' }).click();

    const a8 = (await square(page, 'a8').boundingBox())!;
    const badge = (await square(page, 'a8').locator('[data-badge] > *').boundingBox())!;
    expect(badge.width / a8.width).toBeCloseTo(0.38, 2);
    expect(Math.abs(badge.width - badge.height)).toBeLessThan(0.5);
    expect(a8.x + a8.width - (badge.x + badge.width)).toBeLessThan(a8.width * 0.06);
    expect(badge.y - a8.y).toBeLessThan(a8.height * 0.06);
    expect(badge.y).toBeGreaterThanOrEqual(a8.y);
  });

  test('when the game is over a mark stands on the corner of each king, and stays on the board', async ({
    page,
  }) => {
    // White is mated on e1; the winner's king is at the upper edge, on e8.
    await openPage(page, withFen(WHITE_IS_MATED));
    const lost = page.getByRole('img', { name: 'White is checkmated' });
    const won = page.getByRole('img', { name: 'Black wins' });
    await expect(lost).toBeVisible();
    await expect(won).toBeVisible();

    const e1 = (await square(page, 'e1').boundingBox())!;
    const e8 = (await square(page, 'e8').boundingBox())!;
    // Once it has come to its full size.
    await expect
      .poll(async () => (await lost.boundingBox())!.width / e1.width)
      .toBeCloseTo(0.37, 2);
    const mark = (await lost.boundingBox())!;
    // Its middle is just inside the corner of the square.
    expect(mark.x + mark.width / 2).toBeCloseTo(e1.x + e1.width * 0.95, 0);
    expect(mark.y + mark.height / 2).toBeCloseTo(e1.y + e1.height * 0.05, 0);
    expect((await won.boundingBox())!.y).toBeGreaterThanOrEqual(e8.y - 0.5);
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

  test('a finger that scrolls the page from a board whose squares are tapped taps no square', async ({
    page,
    baseURL,
  }) => {
    const problems = watch(page, baseURL);
    // The board of a lesson that asks for squares: nothing moves, a tap marks a square.
    await openPage(page, boardPage('?movable=none&select=on'));
    const marked = page.getByTestId('board').locator('[data-tone]');
    /** Waits until the page has come to rest after a swipe, and takes it back to the top. */
    const toTheTop = async () => {
      let before = -1;
      await expect
        .poll(async () => {
          const now = await scrollY(page);
          const atRest = now === before;
          before = now;
          return atRest;
        })
        .toBe(true);
      await page.evaluate(() => window.scrollTo(0, 0));
      await expect.poll(() => scrollY(page)).toBe(0);
    };

    // The page moves with the finger, so the finger is lifted over the square it went
    // down on: from an empty square, slowly and fast, and from a piece.
    const e6 = await centre(page, 'e6');
    await swipe(page, e6, { x: e6.x, y: e6.y - 150 });
    await expect.poll(() => scrollY(page)).toBeGreaterThan(50);
    await toTheTop();
    const g3 = await centre(page, 'g3');
    await swipe(page, g3, { x: g3.x, y: g3.y - 260 });
    await expect.poll(() => scrollY(page)).toBeGreaterThan(50);
    await toTheTop();
    const e2 = await centre(page, 'e2');
    await swipe(page, e2, { x: e2.x, y: e2.y - 200 });
    await expect.poll(() => scrollY(page)).toBeGreaterThan(50);
    await toTheTop();
    // A swipe that scrolls nothing is no tap either: down at the top of the page, sideways.
    const c5 = await centre(page, 'c5');
    await swipe(page, c5, { x: c5.x, y: c5.y + 30 });
    await swipe(page, { x: c5.x - 15, y: c5.y }, { x: c5.x + 15, y: c5.y });
    await page.waitForTimeout(300);
    await expect(marked).toHaveCount(0);
    await expect(page.getByTestId('selected')).toHaveText('no square yet');

    // A tap marks its square, and each tap one square.
    await square(page, 'b5').tap();
    await expect(marked).toHaveCount(1);
    await square(page, 'e2').tap();
    await expect(page.getByTestId('selected')).toHaveText('b5 e2');
    await square(page, 'b5').tap();
    await expect(page.getByTestId('selected')).toHaveText('e2');
    expect(problems).toEqual([]);
  });

  test('a finger that slips a little as it taps still taps', async ({ page, baseURL }) => {
    const problems = watch(page, baseURL);
    await openPage(page, boardPage());
    /** A touch that travels a few pixels between going down and coming up. */
    const sloppyTap = async (name: string, dx: number, dy: number) => {
      const { x, y } = await centre(page, name);
      await swipe(page, { x: x - 2, y: y - 2 }, { x: x - 2 + dx, y: y - 2 + dy });
    };

    await sloppyTap('e2', 5, 4);
    await expect(square(page, 'e2').locator('[data-selected]')).toHaveCount(1);
    await sloppyTap('e4', 7, 6);
    await expect(page.getByTestId('fen')).toHaveText(AFTER_E4);
    // A capture, with the finger slipping the other way.
    await sloppyTap('d7', -6, 5);
    await sloppyTap('d5', 6, -5);
    await sloppyTap('e4', 6, -5);
    await sloppyTap('d5', -6, 5);
    await expect(page.getByTestId('fen')).toHaveText(
      'rnbqkbnr/ppp1pppp/8/3P4/8/8/PPPP1PPP/RNBQKBNR b KQkq - 0 2',
    );
    expect(await scrollY(page)).toBe(0);
    expect(problems).toEqual([]);
  });

  for (const slip of [12, 14, 18]) {
    test(`a tap on a piece in which the finger slips ${slip} px leaves the piece in hand`, async ({
      page,
    }) => {
      // More than the board takes for a tap, or nearly: the browser may still take it for
      // one and send the events of a mouse after it, as a second press on the piece.
      await openPage(page, boardPage());
      const e2 = await centre(page, 'e2');

      await swipe(page, e2, { x: e2.x + slip, y: e2.y });
      await page.waitForTimeout(200);
      await expect(square(page, 'e2').locator('[data-selected]')).toHaveCount(1);

      const e4 = await centre(page, 'e4');
      await swipe(page, e4, { x: e4.x - Math.min(slip, 14), y: e4.y });
      await expect(page.getByTestId('fen')).toHaveText(AFTER_E4);
    });
  }

  test('a tap that slips on a piece is reported as one tap on its square', async ({ page }) => {
    await openPage(page, boardPage('?select=on'));
    let marks = 'e2';
    for (const slip of [6, 12]) {
      const e2 = await centre(page, 'e2');
      await swipe(page, e2, { x: e2.x + slip, y: e2.y });
      await page.waitForTimeout(200);
      await expect(page.getByTestId('selected')).toHaveText(marks);
      // The second one takes the mark off.
      marks = 'no square yet';
    }
  });

  test('a second tap in which the finger slips puts the piece down again', async ({ page }) => {
    await openPage(page, boardPage());
    const e2 = await centre(page, 'e2');
    const slippingTap = async () => {
      await swipe(page, e2, { x: e2.x + 12, y: e2.y });
      await page.waitForTimeout(200);
    };

    await slippingTap();
    await expect(selected(page)).toHaveCount(1);
    await slippingTap();
    await expect(selected(page)).toHaveCount(0);
    expect(await fenOf(page)).toBe(START);
  });

  test('a thumb that rests on the page beside the board does not keep a finger from tapping it', async ({
    page,
    baseURL,
  }) => {
    const problems = watch(page, baseURL);
    await openPage(page, boardPage());
    const client = await page.context().newCDPSession(page);
    // Fingers through the DevTools protocol: a start names every finger that is down, an
    // end the fingers that are lifted.
    type Finger = { x: number; y: number; id: number };
    const touch = (type: 'touchStart' | 'touchEnd', touchPoints: Finger[]) =>
      client.send('Input.dispatchTouchEvent', { type, touchPoints });
    // The thumb of the hand that holds the phone, on the bar under the board.
    const bar = (await page.getByTestId('board-below').boundingBox())!;
    const thumb = { x: bar.x + bar.width - 12, y: bar.y + bar.height / 2, id: 1 };
    await touch('touchStart', [thumb]);

    for (const name of ['e2', 'e4']) {
      const finger = { ...(await centre(page, name)), id: 2 };
      await touch('touchStart', [thumb, finger]);
      await touch('touchEnd', [finger]);
    }

    await expect(page.getByTestId('fen')).toHaveText(AFTER_E4);
    await touch('touchEnd', [thumb]);
    await client.detach();
    expect(await scrollY(page)).toBe(0);
    expect(problems).toEqual([]);
  });

  test('a second finger does not take over the piece that the first one drags', async ({
    page,
  }) => {
    await openPage(page, boardPage());
    const client = await page.context().newCDPSession(page);
    // A start and a move name every finger that is down, an end the fingers that are lifted.
    type Finger = { x: number; y: number; id: number };
    const touch = (type: 'touchStart' | 'touchMove' | 'touchEnd', touchPoints: Finger[]) =>
      client.send('Input.dispatchTouchEvent', { type, touchPoints });
    const from = { ...(await centre(page, 'e2')), id: 1 };
    const over = { ...(await centre(page, 'e4')), id: 1 };
    const bar = (await page.getByTestId('board-below').boundingBox())!;
    const places = [
      // A thumb beside the board, and one on the board.
      { x: bar.x + bar.width - 12, y: bar.y + bar.height / 2 },
      await centre(page, 'b6'),
    ];

    await touch('touchStart', [from]);
    for (let step = 1; step <= 6; step++) {
      await touch('touchMove', [{ ...from, y: from.y + ((over.y - from.y) * step) / 6 }]);
    }
    await expect(libraryPicture(page)).toHaveCount(1);
    const picture = () => libraryPicture(page).boundingBox();
    await page.waitForTimeout(100);
    const before = await picture();

    for (const place of places) {
      const second = { ...place, id: 2 };
      await touch('touchStart', [over, second]);
      await touch('touchMove', [over, { ...second, x: second.x - 6 }]);
      await page.waitForTimeout(100);
      expect(await picture()).toEqual(before);
      await touch('touchEnd', [{ ...second, x: second.x - 6 }]);
      await page.waitForTimeout(100);
      // The first finger is still down, and the piece in the air.
      expect(await fenOf(page)).toBe(START);
      expect(await picture()).toEqual(before);
    }

    await touch('touchEnd', [over]);
    await expect(page.getByTestId('fen')).toHaveText(AFTER_E4);
    await client.detach();
  });

  test('a swipe over a board that is played on moves nothing and leaves the console clean', async ({
    page,
    baseURL,
  }) => {
    const problems = watch(page, baseURL);
    await openPage(page, boardPage());

    // A swipe that ends on the square it began on is no tap: the piece in hand stays there.
    await square(page, 'b1').tap();
    await expect(square(page, 'b1').locator('[data-selected]')).toHaveCount(1);
    const d4 = await centre(page, 'd4');
    await swipe(page, { x: d4.x - 18, y: d4.y }, { x: d4.x + 18, y: d4.y });
    await page.waitForTimeout(200);
    await expect(square(page, 'b1').locator('[data-selected]')).toHaveCount(1);

    // Over empty squares; a piece dragged to a square it cannot go to; a piece dragged off
    // the board; a piece of the side that is not to move.
    await swipe(page, await centre(page, 'd5'), await centre(page, 'd3'));
    await swipe(page, await centre(page, 'g1'), await centre(page, 'g5'));
    const e2 = await centre(page, 'e2');
    await swipe(page, e2, { x: e2.x, y: e2.y + 300 });
    await swipe(page, await centre(page, 'e7'), await centre(page, 'e5'));
    await page.waitForTimeout(300);

    expect(await fenOf(page)).toBe(START);
    expect(await scrollY(page)).toBe(0);
    expect(problems).toEqual([]);

    // The board still works: a drag and a tap move.
    await swipe(page, await centre(page, 'e2'), await centre(page, 'e4'));
    await expect(page.getByTestId('fen')).toHaveText(AFTER_E4);
    await square(page, 'e7').tap();
    await square(page, 'e5').tap();
    await expect(page.getByTestId('fen')).toHaveText(AFTER_E4_E5);
    expect(problems).toEqual([]);
  });

  test('a piece carried with a keyboard is drawn on its square, as large as the square', async ({
    page,
  }) => {
    // A phone or a tablet with a keyboard. Under a finger a dragged piece is drawn larger
    // and above the fingertip: a piece the keyboard carries has no finger over it.
    await openPage(page, pageWithoutBar);

    await pickUp(page, 'd4');
    await press(page, 'ArrowUp', 2);
    await press(page, 'ArrowRight');

    await expect(carriedOver(page)).toHaveAttribute('data-square', 'e6');
    await expect(libraryPicture(page)).toBeHidden();
    const picture = (await page.getByTestId('board').locator('[data-carried] > *').boundingBox())!;
    const e6 = (await square(page, 'e6').boundingBox())!;
    expect(Math.abs(picture.width - e6.width)).toBeLessThan(1);
    expect(Math.abs(picture.x - e6.x)).toBeLessThan(1);
    expect(Math.abs(picture.y - e6.y)).toBeLessThan(1);

    // d4 to e6 is no move of a rook: it goes back, and then goes where it can.
    await page.keyboard.press('Space');
    await expect(page.getByTestId('fen')).toHaveText(LONE_ROOK);
    await page.keyboard.press('Space');
    await page.waitForTimeout(100);
    await press(page, 'ArrowUp', 4);
    await page.keyboard.press('Space');
    await expect(page.getByTestId('fen')).toHaveText(/^3R4\//);
    expect(await scrollY(page)).toBe(0);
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

  test('what a finger has to hit in the panel is at least 44 px high and 44 px wide', async ({
    page,
  }) => {
    test.setTimeout(90_000);
    await openPage(page, boardPage());
    await square(page, 'e2').tap();
    await square(page, 'e4').tap();
    await square(page, 'e7').tap();
    await square(page, 'e5').tap();
    await analyse(page);

    const targets = [
      ...(await page.getByRole('group', { name: 'Game navigation' }).getByRole('button').all()),
      ...(await listedMoves(page).all()),
      ...(await engineLines(page).getByRole('button').all()),
      page.getByRole('button', { name: 'Delete from here' }),
      page.getByRole('button', { name: 'Start again' }),
    ];
    expect(targets.length).toBeGreaterThan(10);
    for (const target of targets) {
      const box = (await target.boundingBox())!;
      const name = (await target.getAttribute('aria-label')) ?? (await target.textContent()) ?? '';
      expect(box.height, name).toBeGreaterThanOrEqual(44);
      // A pawn move is two letters: "e4" would be 29 px wide by itself.
      expect(box.width, name).toBeGreaterThanOrEqual(44);
    }
    // No move lies over its neighbour: each has its 44 px to itself.
    for (const moves of [listedMoves(page), engineLines(page).getByRole('button')]) {
      const boxes = await moves.evaluateAll((all) =>
        all.map((move) => move.getBoundingClientRect().toJSON() as DOMRect),
      );
      for (let i = 1; i < boxes.length; i++) {
        if (boxes[i].y === boxes[i - 1].y) {
          expect(boxes[i].x).toBeGreaterThanOrEqual(Math.floor(boxes[i - 1].right));
        }
      }
    }

    // A tap on a move of the list goes to it.
    await listedMoves(page).first().tap();
    await expect(page.getByTestId('fen')).toHaveText(AFTER_E4);
  });

  test('in the list of two columns a pawn move is as easy to hit as any other', async ({
    page,
  }) => {
    await openPage(page, boardPage('?list=mainline'));
    await square(page, 'e2').tap();
    await square(page, 'e4').tap();
    await square(page, 'e7').tap();
    await square(page, 'e5').tap();

    for (const move of await listedMoves(page).all()) {
      const box = (await move.boundingBox())!;
      expect(box.height).toBeGreaterThanOrEqual(44);
      expect(box.width).toBeGreaterThanOrEqual(100);
    }
  });

  test('the buttons that step through the game stand right under the board', async ({ page }) => {
    await openPage(page, boardPage());
    const below = (await page.getByTestId('board-below').boundingBox())!;
    const buttons = (await page.getByRole('group', { name: 'Game navigation' }).boundingBox())!;
    const viewport = page.viewportSize()!;

    // All of them on the screen without scrolling, as wide as the panel.
    expect(buttons.y).toBeGreaterThan(below.y);
    expect(buttons.y + buttons.height).toBeLessThanOrEqual(viewport.height);
    expect(buttons.width).toBeGreaterThan(viewport.width - 40);
  });

  test('the board reaches from edge to edge, with the panel under it', async ({ page }) => {
    await openPage(page, pageWithoutBar);
    const viewport = page.viewportSize()!;
    const board = (await page.getByTestId('board').boundingBox())!;
    const heading = (await page.getByRole('heading', { level: 1 }).boundingBox())!;

    expect(board.x).toBe(0);
    expect(board.width).toBe(viewport.width);
    expect(heading.y).toBeGreaterThan(board.y + board.height);
  });

  test('with an evaluation bar, the bar and the board together reach from edge to edge', async ({
    page,
  }) => {
    await openPage(page, boardPage());
    const viewport = page.viewportSize()!;
    const board = (await page.getByTestId('board').boundingBox())!;
    const bar = (await evalBar(page).boundingBox())!;

    expect(bar.x).toBe(0);
    expect(bar.width).toBe(26);
    expect(board.x).toBe(30);
    expect(board.x + board.width).toBe(viewport.width);
    expect(Math.abs(board.width - board.height)).toBeLessThanOrEqual(1);
    expect(Math.round(bar.height)).toBe(Math.round(board.height));
  });
});

test.describe('layout', () => {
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
      const below = (await page.getByTestId('board-below').boundingBox())!;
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
      const above = (await page.getByTestId('board-above').boundingBox())!;
      const below = (await page.getByTestId('board-below').boundingBox())!;
      const panel = (await page.getByTestId('board-side').boundingBox())!;

      expect(heading.x).toBeGreaterThan(board.x + board.width);
      expect(panel.width).toBe(380);
      expect(panel.x - (board.x + board.width)).toBe(16);
      expect(Math.round(panel.y)).toBe(Math.round(above.y));
      expect(Math.round(panel.y + panel.height)).toBe(Math.round(below.y + below.height));
      // The bars are as wide as the evaluation bar and the board together.
      const bar = (await evalBar(page).boundingBox())!;
      expect(Math.round(above.x)).toBe(Math.round(bar.x));
      expect(Math.round(above.x + above.width)).toBe(Math.round(board.x + board.width));
      expect(Math.round(below.width)).toBe(Math.round(above.width));
    });

    test('without an evaluation bar the bars above and below the board are as wide as the board', async ({
      page,
    }) => {
      await openPage(page, pageWithoutBar);
      const board = (await page.getByTestId('board').boundingBox())!;
      const above = (await page.getByTestId('board-above').boundingBox())!;
      const below = (await page.getByTestId('board-below').boundingBox())!;
      const panel = (await page.getByTestId('board-side').boundingBox())!;

      expect(Math.round(above.x)).toBe(Math.round(board.x));
      expect(Math.round(above.width)).toBe(Math.round(board.width));
      expect(Math.round(below.width)).toBe(Math.round(board.width));
      expect(panel.x - (board.x + board.width)).toBe(16);
      expect(Math.round(panel.y)).toBe(Math.round(above.y));
      expect(Math.round(panel.y + panel.height)).toBe(Math.round(below.y + below.height));
    });

    for (const [width, height, size, withBar] of [
      [1920, 1080, 720, 720], // room to spare: the board stops at 720 px
      [1280, 800, 632, 632], // the height decides: 800 less the header, the space round it and the bars
      // The width decides: 900 less the panel and the space round both; an evaluation bar
      // takes its 28 px and its space of 8 px from the board.
      [900, 1000, 472, 436],
    ]) {
      test(`in a window of ${width} by ${height} the board is ${size} px, and ${withBar} px beside an evaluation bar`, async ({
        page,
      }) => {
        await page.setViewportSize({ width, height });
        for (const [address, expected] of [
          [pageWithoutBar, size],
          [boardPage(), withBar],
        ] as const) {
          await openPage(page, address);

          const board = (await page.getByTestId('board').boundingBox())!;
          expect(Math.round(board.width), address).toBe(expected);
          expect(Math.round(board.height), address).toBe(expected);
          expect(await fitsTheWindow(page), address).toBe(true);
        }
      });
    }

    /** The lower edge of the board, and of the bar under it. */
    const lowerEdges = async (page: Page) => {
      const board = (await page.getByTestId('board').boundingBox())!;
      const below = (await page.getByTestId('board-below').boundingBox())!;
      return {
        size: Math.round(board.width),
        board: Math.round(board.y + board.height),
        bar: Math.round(below.y + below.height),
      };
    };

    for (const [width, height, size] of [
      [1280, 800, 512], // 120 px less than without the title
      [1366, 650, 362],
      [1536, 730, 442],
      [1920, 1080, 720], // room to spare, also with the title
    ]) {
      test(`under a title of 120 px, in a window of ${width} by ${height} the board is ${size} px and ends above the lower edge`, async ({
        page,
      }) => {
        // What the page of a lesson has above its board: a title and a sentence, written
        // into the page itself, before the component with the board is there.
        await page.addInitScript(() => {
          document.addEventListener('DOMContentLoaded', () => {
            const title = document.createElement('div');
            title.id = 'title';
            title.style.cssText = 'height: 120px; padding: 16px 32px';
            title.innerHTML = '<h1>The rook</h1><p>How the rook moves and takes.</p>';
            document.querySelector('main')!.prepend(title);
          });
        });
        await page.setViewportSize({ width, height });
        await openPage(page, boardPage());

        await expect.poll(async () => (await lowerEdges(page)).size).toBe(size);
        const edges = await lowerEdges(page);
        expect(edges.board).toBeLessThanOrEqual(height);
        expect(edges.bar).toBeLessThanOrEqual(height);
        // The panel is still as tall as the board with its bars.
        const above = (await page.getByTestId('board-above').boundingBox())!;
        const panel = (await page.getByTestId('board-side').boundingBox())!;
        expect(Math.round(panel.y)).toBe(Math.round(above.y));
        expect(Math.round(panel.y + panel.height)).toBe(edges.bar);
        expect(await fitsTheWindow(page)).toBe(true);
      });
    }

    test('the board makes room when something is put above it later, and takes it back', async ({
      page,
    }) => {
      await openPage(page, boardPage());
      expect((await lowerEdges(page)).size).toBe(632);

      // A notice that appears above the board while the page is open.
      await page.evaluate(() => {
        const notice = document.createElement('p');
        notice.id = 'notice';
        notice.style.height = '60px';
        notice.textContent = 'A notice';
        document.querySelector('main')!.prepend(notice);
      });
      await expect.poll(async () => (await lowerEdges(page)).size).toBe(572);
      expect((await lowerEdges(page)).bar).toBeLessThanOrEqual(800);

      // It grows: a second line.
      await page.evaluate(() => {
        document.getElementById('notice')!.style.height = '100px';
      });
      await expect.poll(async () => (await lowerEdges(page)).size).toBe(532);
      expect((await lowerEdges(page)).bar).toBeLessThanOrEqual(800);

      await page.evaluate(() => document.getElementById('notice')!.remove());
      await expect.poll(async () => (await lowerEdges(page)).size).toBe(632);
    });

    test('scrolling the page does not change the size of the board', async ({ page }) => {
      await page.setViewportSize({ width: 1280, height: 500 });
      await openPage(page, boardPage());
      const before = (await lowerEdges(page)).size;

      await page.mouse.wheel(0, 200);
      await expect.poll(() => scrollY(page)).toBeGreaterThan(0);
      await page.setViewportSize({ width: 1281, height: 500 });
      await page.waitForTimeout(200);

      expect((await lowerEdges(page)).size).toBe(before);
    });

    test('in a window too low for it the board keeps a usable size', async ({ page }) => {
      await page.setViewportSize({ width: 1280, height: 490 });
      await page.addInitScript(() => {
        document.addEventListener('DOMContentLoaded', () => {
          const title = document.createElement('p');
          title.style.height = '160px';
          document.querySelector('main')!.prepend(title);
        });
      });
      await openPage(page, boardPage());

      const board = (await page.getByTestId('board').boundingBox())!;
      expect(Math.round(board.width)).toBe(280);
    });

    test('below 900 px the panel goes under the board', async ({ page }) => {
      await page.setViewportSize({ width: 899, height: 1200 });
      await openPage(page, pageWithoutBar);

      let board = (await page.getByTestId('board').boundingBox())!;
      const heading = (await page.getByRole('heading', { level: 1 }).boundingBox())!;
      expect(heading.y).toBeGreaterThan(board.y + board.height);
      // The board is as wide as it may get, in the middle of the window.
      expect(Math.round(board.width)).toBe(720);
      expect(Math.round(board.x)).toBe(Math.round((899 - 720) / 2));
      expect(await fitsTheWindow(page)).toBe(true);

      // With an evaluation bar it is the bar and the board together that stand in the middle.
      await openPage(page, boardPage());
      board = (await page.getByTestId('board').boundingBox())!;
      const bar = (await evalBar(page).boundingBox())!;
      expect(Math.round(board.width)).toBe(720);
      expect(Math.round(bar.x)).toBe(Math.round(899 - (board.x + board.width)));
      expect(await fitsTheWindow(page)).toBe(true);
    });

    test('nothing overflows at 360 px', async ({ page }) => {
      await page.setViewportSize({ width: 360, height: 640 });
      await openPage(page, pageWithoutBar);

      let board = (await page.getByTestId('board').boundingBox())!;
      expect(board.x).toBe(0);
      expect(board.width).toBe(360);
      expect(board.height).toBe(360);
      expect(await fitsTheWindow(page)).toBe(true);

      // Nor beside an evaluation bar, which takes its width from the board.
      await openPage(page, boardPage());
      board = (await page.getByTestId('board').boundingBox())!;
      expect((await evalBar(page).boundingBox())!.x).toBe(0);
      expect(board.x + board.width).toBe(360);
      expect(board.width).toBe(330);
      expect(board.height).toBe(330);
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
