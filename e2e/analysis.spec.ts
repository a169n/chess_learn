import { expect, test, type Page } from '@playwright/test';
import {
  boardReady,
  clickMove,
  drag,
  drawnPieces,
  fenOf,
  offCentre,
  openPage,
  recordedSites,
  square,
  switchLanguage,
  watch,
  withSettings,
} from './helpers';

// The analysis board (/en/analysis/, /ru/analysis/) with the real engine. The site is
// served under /chess_learn/ (see playwright.config.ts), so every path is relative to it.

const START = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';
const AFTER_E4 = 'rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR b KQkq - 0 1';
const AFTER_E4_C5 = 'rnbqkbnr/pp1ppppp/8/2p5/4P3/8/PPPP1PPP/RNBQKBNR w KQkq - 0 2';
/** White mates in one: Ra8. */
const MATE_IN_ONE = '6k1/5ppp/8/8/8/8/5PPP/R5K1 w - - 0 1';
const PGN = `[White "Greco"]
[Black "Student"]
[Result "1-0"]

1. e4 e5 2. Bc4 Nc6 3. Qh5 Nf6 (3... g6) 4. Qxf7# 1-0`;

/** Fischer against Spassky, Reykjavik 1972, the sixth game: a list far longer than its box. */
const LONG_PGN = `1. c4 e6 2. Nf3 d5 3. d4 Nf6 4. Nc3 Be7 5. Bg5 O-O 6. e3 h6 7. Bh4 b6 8. cxd5 Nxd5
9. Bxe7 Qxe7 10. Nxd5 exd5 11. Rc1 Be6 12. Qa4 c5 13. Qa3 Rc8 14. Bb5 a6 15. dxc5 bxc5 16. O-O Ra7
17. Be2 Nd7 18. Nd4 Qf8 19. Nxe6 fxe6 20. e4 d4 21. f4 Qe7 22. e5 Rb8 23. Bc4 Kh8 24. Qh3 Nf8
25. b3 a5 26. f5 exf5 27. Rxf5 Nh7 28. Rcf1 Qd8 29. Qg3 Re7 30. h4 Rbb7 31. e6 Rbc7 32. Qe5 Qe8
33. a4 Qd8 34. R1f2 Qe8 35. R2f3 Qd8 36. Bd3 Qe8 37. Qe4 Nf6 38. Rxf6 gxf6 39. Rxf6 Kg8 40. Bc4 Kh8
41. Qf4 1-0`;

const analysisPage = (query = '', lang = 'en') => `./${lang}/analysis/${query}`;
const withFen = (fen: string, lang = 'en') => analysisPage(`?fen=${encodeURIComponent(fen)}`, lang);

const button = (page: Page, name: string) => page.getByRole('button', { name, exact: true });
const written = async (page: Page) =>
  ((await page.getByRole('group', { name: 'Moves' }).textContent()) ?? '')
    .replace(/\s+/g, ' ')
    .trim();
const engineSwitch = (page: Page) => page.getByRole('switch', { name: 'Engine' });
const engineLines = (page: Page) => page.getByRole('group', { name: 'Engine lines' });
const arrows = (page: Page) => page.getByTestId('board').locator('svg path[marker-end]');

const fitsTheWindow = (page: Page) =>
  page.evaluate(() => {
    const root = document.documentElement;
    return root.scrollWidth <= root.clientWidth;
  });

async function load(page: Page, text: string): Promise<void> {
  await button(page, 'Load').click();
  await page.getByRole('textbox', { name: 'FEN or PGN' }).fill(text);
  await page.getByRole('dialog').getByRole('button', { name: 'Load' }).click();
}

test('the engine shows a line with a score, an arrow and the depth, and is remembered', async ({
  page,
  baseURL,
}) => {
  test.setTimeout(60_000);
  const problems = watch(page, baseURL);
  await openPage(page, analysisPage());
  await expect(engineSwitch(page)).not.toBeChecked();
  await expect(arrows(page)).toHaveCount(0);

  await engineSwitch(page).click();
  const line = engineLines(page).getByRole('listitem').first();
  await expect(line).toHaveText(/^[+-]?\d+\.\d 1\. /, { timeout: 30_000 });
  await expect(engineLines(page)).toContainText(/Depth ([89]|1\d|2[012])/);
  await expect(arrows(page)).toHaveCount(1);
  await expect(page.getByTestId('board-eval').getByRole('img')).toHaveAccessibleName(
    /^Evaluation: [+-]?\d+\.\d$/,
  );

  // A move of the line is played on the board, and the engine goes on from there.
  await line.getByRole('button').first().click();
  await expect(page.getByTestId('fen')).toContainText(' b ');
  await expect(line).toHaveText(/^[+-]?\d+\.\d 1… /, { timeout: 30_000 });
  await expect(arrows(page)).toHaveCount(1);

  await page.reload();
  await boardReady(page);
  await expect(engineSwitch(page)).toBeChecked();
  await engineSwitch(page).click();
  await expect(engineLines(page)).toContainText('The engine is off');
  await expect(arrows(page)).toHaveCount(0);
  expect(problems).toEqual([]);
});

test('the search ends at depth 22 or with the shortest mate, and the end of the game is told', async ({
  page,
}) => {
  test.setTimeout(90_000);
  await withSettings(page, { analysisLines: 2 });
  await openPage(page, withFen(MATE_IN_ONE));
  await engineSwitch(page).click();
  await expect(engineLines(page).getByRole('listitem').first()).toHaveText(/^M1 1\. .*a8#$/, {
    timeout: 30_000,
  });
  await expect(engineLines(page).locator('[data-busy]')).toHaveCount(0, { timeout: 60_000 });
  await expect(engineLines(page)).toContainText('Depth 22');

  await clickMove(page, 'a1', 'a8');
  await expect(page.getByTestId('position')).toHaveText('Checkmate: White wins');
  await expect(engineLines(page)).toContainText('The game is over here');
  await expect(page.getByTestId('board-eval').getByRole('img')).toHaveAccessibleName(
    'Evaluation: 1-0',
  );
});

test('another move becomes a variation, and the line has its opening name', async ({ page }) => {
  await openPage(page, analysisPage());
  await clickMove(page, 'e2', 'e4');
  await clickMove(page, 'e7', 'e5');
  await button(page, 'Previous move').click();
  await expect(page.getByTestId('fen')).toHaveText(AFTER_E4);
  await clickMove(page, 'c7', 'c5');

  expect(await written(page)).toBe('1. e4 e5 (1… c5)');
  await expect(page.getByTestId('fen')).toHaveText(AFTER_E4_C5);
  await expect(page.getByTestId('opening')).toContainText('Sicilian Defence');

  // The variation goes; the main line stays.
  await button(page, 'Delete from here').click();
  expect(await written(page)).toBe('1. e4 e5');
  await expect(page.getByTestId('fen')).toHaveText(AFTER_E4);
  await button(page, 'Restore').click();
  expect(await written(page)).toBe('1. e4 e5 (1… c5)');
});

test('the keys step through a loaded game and turn the board', async ({ page }) => {
  await openPage(page, analysisPage());
  await load(page, 'neither one nor the other');
  await expect(page.getByRole('alert')).toHaveText('This is neither a FEN nor a PGN.');
  await page.getByRole('textbox', { name: 'FEN or PGN' }).fill(PGN);
  await page.getByRole('dialog').getByRole('button', { name: 'Load' }).click();
  await expect(page.getByRole('dialog')).toHaveCount(0);
  await expect(page.getByTestId('board-below')).toContainText('Greco');
  expect(await fenOf(page)).toBe(START);

  await page.keyboard.press('ArrowRight');
  await expect(page.getByTestId('fen')).toHaveText(AFTER_E4);
  await page.keyboard.press('ArrowDown');
  await expect(page.getByTestId('position')).toHaveText('Checkmate: White wins');
  await page.keyboard.press('ArrowLeft');
  await page.keyboard.press('ArrowUp');
  await expect(page.getByTestId('fen')).toHaveText(START);
  await page.keyboard.press('f');
  await expect(page.getByTestId('board-below')).toContainText('Student');
});

test('the last analysis is there again after the tab was closed', async ({ page, context }) => {
  await openPage(page, './en/analysis/');
  await clickMove(page, 'e2', 'e4');
  await clickMove(page, 'c7', 'c5');
  const fen = await fenOf(page);
  await page.getByRole('button', { name: 'Flip board' }).click();
  await page.close();
  const another = await context.newPage();
  await openPage(another, './ru/analysis/');
  await expect(another.getByTestId('fen')).toHaveText(fen);
  await expect(another.getByTestId('board-below')).toContainText('Чёрные');
});

test('?fen= opens that position, and a game played from there survives a reload', async ({
  page,
}) => {
  await openPage(page, withFen(AFTER_E4));
  await expect(page.getByTestId('fen')).toHaveText(AFTER_E4);
  await expect.poll(() => drawnPieces(page)).toBe(AFTER_E4.split(' ')[0]);
  await clickMove(page, 'c7', 'c5');
  await page.reload();
  await boardReady(page);
  await expect(page.getByTestId('fen')).toHaveText(AFTER_E4_C5);

  // The other language shows the same game; the link opened anew shows its position.
  await switchLanguage(page, 'Русский');
  await expect(page).toHaveURL(/\/ru\/analysis\//);
  await expect(page.getByTestId('fen')).toHaveText(AFTER_E4_C5);
  await page.goto('./ru/');
  await openPage(page, withFen(AFTER_E4, 'ru'));
  await expect(page.getByTestId('fen')).toHaveText(AFTER_E4);
});

test('Back to an earlier position shows that position, not the one analysed last', async ({
  page,
}) => {
  const other = '4k3/7p/8/8/8/8/8/4K3 w - - 0 1';
  await openPage(page, withFen(MATE_IN_ONE));
  await clickMove(page, 'g1', 'f1');
  await expect(page.getByTestId('fen')).toContainText(' b ');
  await page.goto('./en/');
  await openPage(page, withFen(other));
  await expect(page.getByTestId('fen')).toHaveText(other);
  // The game played from the first position was not lost with the link.
  await expect(button(page, 'Restore')).toBeEnabled();

  await page.goBack();
  await page.goBack();
  await boardReady(page);
  await expect(page).toHaveURL(new RegExp(encodeURIComponent(MATE_IN_ONE)));
  await expect(page.getByTestId('fen')).toHaveText(
    // From the browser's memory with the move that was played, or loaded anew without it.
    /^6k1\/5ppp\/8\/8\/8\/8\/5PPP\/R5K1 w|^6k1\/5ppp\/8\/8\/8\/8\/5PPP\/R4K2 b/,
  );
});

/** How far the current move ends below its box, or begins above it; 0 when it is whole. */
const hiddenPart = (page: Page) =>
  page
    .getByRole('group', { name: 'Moves' })
    .locator('[aria-current="true"]')
    .evaluate((move) => {
      let box = move.parentElement!;
      while (!/auto|scroll/.test(getComputedStyle(box).overflowY)) box = box.parentElement!;
      const place = move.getBoundingClientRect();
      const { top } = box.getBoundingClientRect();
      const bottom = top + box.clientHeight;
      return Math.max(0, Math.round(place.bottom - bottom), Math.round(top - place.top));
    });

test('the current move stays in view whatever grows beside the move list', async ({ page }) => {
  test.setTimeout(60_000);
  await openPage(page, analysisPage());
  await load(page, LONG_PGN);
  await page.keyboard.press('ArrowDown');
  await expect(page.getByTestId('opening')).toContainText('Tartakower');
  await expect.poll(() => hiddenPart(page)).toBe(0);

  await engineSwitch(page).click();
  await expect(engineLines(page).getByRole('listitem')).toHaveCount(1, { timeout: 30_000 });
  await expect.poll(() => hiddenPart(page)).toBe(0);
  await button(page, '3 lines').click();
  await expect(engineLines(page).getByRole('listitem')).toHaveCount(3, { timeout: 30_000 });
  await expect.poll(() => hiddenPart(page)).toBe(0);

  await page.reload();
  await boardReady(page);
  await expect(engineLines(page).getByRole('listitem')).toHaveCount(3, { timeout: 30_000 });
  await expect.poll(() => hiddenPart(page)).toBe(0);
});

test('the keys stay with the game after a number of lines was chosen', async ({ page }) => {
  await openPage(page, analysisPage());
  await clickMove(page, 'e2', 'e4');
  await button(page, '3 lines').click();
  await page.keyboard.press('ArrowLeft');
  await expect(page.getByTestId('fen')).toHaveText(START);
  await expect(button(page, '3 lines')).toHaveAttribute('aria-pressed', 'true');
});

test('the piece of a move stands on the line of its letters', async ({ page }) => {
  await openPage(page, analysisPage());
  await load(page, '1. Nf3 Nf6 *');
  const offset = await page.getByRole('button', { name: 'Move 1, White: Nf3' }).evaluate((move) => {
    const middle = ({ top, bottom }: DOMRect) => (top + bottom) / 2;
    const letters = document.createRange();
    const text = document.createTreeWalker(move, NodeFilter.SHOW_TEXT);
    while (text.nextNode()) letters.selectNodeContents(text.currentNode);
    const picture = move.querySelector('svg, img')!;
    return middle(picture.getBoundingClientRect()) - middle(letters.getBoundingClientRect());
  });
  expect(Math.abs(offset)).toBeLessThan(1.5);
});

test('a position that is not legal is told in plain words, and the board works', async ({
  page,
  baseURL,
}) => {
  const problems = watch(page, baseURL);
  await openPage(page, withFen('8/8/8/8/3R4/8/8/8 w - - 0 1'));
  await expect(page.getByRole('alert')).toContainText('starting position');
  await expect(page.getByTestId('fen')).toHaveText(START);
  await page.reload();
  await boardReady(page);
  await expect(page.getByRole('alert')).toContainText('starting position');
  await drag(page, 'e2', 'e4');
  await expect(page.getByTestId('fen')).toHaveText(AFTER_E4);
  expect(problems).toEqual([]);
});

test('a game handed over by another page is loaded once', async ({ page }) => {
  await page.goto('./en/');
  await page.evaluate((pgn) => {
    const game = { pgn, at: 1, orientation: 'black' };
    sessionStorage.setItem('cl.analysis.handed', JSON.stringify(game));
  }, PGN);
  await openPage(page, analysisPage());
  expect(await written(page)).toContain('4. ♕xf7#');
  await expect(page.getByTestId('fen')).toHaveText(AFTER_E4);
  await expect(page.getByTestId('board-below')).toContainText('Student');
  expect(await page.evaluate(() => sessionStorage.getItem('cl.analysis.handed'))).toBeNull();
});

test.describe('copying', () => {
  test.use({ permissions: ['clipboard-read', 'clipboard-write'] });

  test('the position and the game go to the clipboard', async ({ page, isMobile }) => {
    await openPage(page, analysisPage());
    await clickMove(page, 'e2', 'e4');
    await button(page, 'Copy FEN').click();
    await expect(page.getByText('FEN copied')).toBeVisible();
    expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(AFTER_E4);
    await button(page, 'Copy PGN').click();
    const message = page.getByText('PGN copied');
    await expect(message).toBeVisible();
    // On a computer the message lies beside the panel, not over the buttons it came from.
    if (!isMobile) {
      const panel = (await page.getByTestId('board-side').boundingBox())!;
      const toast = (await page.getByRole('status').filter({ has: message }).boundingBox())!;
      expect(toast.x + toast.width).toBeLessThanOrEqual(panel.x);
    }
    expect(await page.evaluate(() => navigator.clipboard.readText())).toBe('1. e4 *');
  });
});

test('works where the browser blocks storage', async ({ page, baseURL }) => {
  const problems = watch(page, baseURL);
  await page.addInitScript(() => {
    for (const name of ['localStorage', 'sessionStorage']) {
      Object.defineProperty(window, name, {
        get() {
          throw new DOMException('The operation is insecure.', 'SecurityError');
        },
      });
    }
  });
  await openPage(page, analysisPage());
  await clickMove(page, 'e2', 'e4');
  await expect(page.getByTestId('fen')).toHaveText(AFTER_E4);
  await engineSwitch(page).click();
  await expect(engineLines(page).getByRole('listitem').first()).toHaveText(/^[+-]?\d/, {
    timeout: 30_000,
  });
  expect(problems).toEqual([]);
});

for (const lang of ['en', 'ru', 'kk']) {
  test(`nothing moves or sticks out when the engine works (${lang})`, async ({ page }) => {
    test.setTimeout(60_000);
    await withSettings(page, { analysisLines: 3 });
    await openPage(page, analysisPage('', lang));
    expect(await fitsTheWindow(page)).toBe(true);
    await page.getByRole('switch').click();
    const rows = page.getByTestId('board-side').getByRole('listitem');
    await expect(rows).toHaveCount(3, { timeout: 30_000 });

    // The places of the board, the move list and the last button, watched over some moves.
    await page.evaluate(() => {
      const seen = new Set<string>();
      Object.assign(window, { seen });
      const look = () => {
        const parts = [
          document.querySelector('[data-testid="board"]')!,
          document.querySelector('[data-testid="opening"]')!,
          document.querySelector('[role="switch"]')!,
        ];
        seen.add(
          parts.map((part) => Math.round(part.getBoundingClientRect().top + scrollY)).join(),
        );
        requestAnimationFrame(look);
      };
      look();
    });
    await clickMove(page, 'e2', 'e4');
    await clickMove(page, 'g8', 'f6');
    await clickMove(page, 'e4', 'e5');
    await expect(arrows(page)).toHaveCount(1, { timeout: 30_000 });
    expect(
      await page.evaluate(() => [...(window as unknown as { seen: Set<string> }).seen]),
    ).toHaveLength(1);
    expect(await fitsTheWindow(page)).toBe(true);
  });
}

test('every control of the page can be hit with a finger', async ({ page, isMobile }) => {
  test.skip(!isMobile, 'a phone only');
  await openPage(page, analysisPage());
  await clickMove(page, 'e2', 'e4');
  await expect(square(page, 'e4').locator('[data-piece]')).toBeVisible();
  const small = await page
    .getByTestId('board-side')
    .locator('button, select')
    .evaluateAll((controls) =>
      controls
        .map((control) => ({ name: control.textContent, box: control.getBoundingClientRect() }))
        .filter(({ box }) => box.width < 44 || box.height < 44)
        .map(({ name }) => name),
    );
  expect(small).toEqual([]);
});

test('a game that was loaded is in view, wherever the button was', async ({ page }) => {
  await openPage(page, analysisPage());
  // On a phone the button is below the first screen, and it gets the focus back.
  await button(page, 'Load').scrollIntoViewIfNeeded();
  await load(page, PGN);
  await expect(button(page, 'Load')).toBeFocused();
  await expect(page.getByTestId('board')).toBeInViewport({ ratio: 1 });
});

test('a game from Chess.com is loaded from the side of the learner', async ({ page }) => {
  const asked = await recordedSites(page);
  await openPage(page, analysisPage());
  await button(page, 'A game from Chess.com or Lichess').click();
  const dialog = page.getByRole('dialog');
  await dialog.getByRole('textbox', { name: /^Chess\.com username/ }).fill('learner');
  expect(asked).toEqual([]);
  await dialog.getByRole('button', { name: 'Show games' }).click();
  await expect(dialog.getByRole('listitem')).toHaveCount(7);
  expect(await fitsTheWindow(page)).toBe(true);
  await dialog
    .getByRole('button', { name: /^Open on the board: .*as Black/ })
    .first()
    .click();
  await expect(dialog).toHaveCount(0);
  await expect(page.getByTestId('board-below')).toContainText('Learner');
  await expect(page.getByTestId('board')).toBeInViewport({ ratio: 1 });

  // The next one is a tap away, and can be reviewed as well.
  await button(page, 'Load').click();
  await expect(dialog.getByRole('tab', { name: 'Chess.com' })).toHaveAttribute(
    'aria-selected',
    'true',
  );
  await dialog.getByRole('button', { name: 'Show games' }).click();
  await dialog
    .getByRole('button', { name: /^Review: / })
    .first()
    .click();
  await expect(page).toHaveURL(/\/en\/review\/\?game=chesscom/);
});

test('on a narrow phone the words stand in the middle of the buttons without a picture', async ({
  page,
}) => {
  await page.setViewportSize({ width: 360, height: 640 });
  await openPage(page, './ru/analysis/');
  for (const name of ['Копировать PGN', 'Копировать FEN']) {
    const button = page.getByRole('button', { name });
    await expect(button.locator('svg')).toBeHidden();
    expect(await offCentre(button), name).toBeLessThan(1.5);
  }
});
