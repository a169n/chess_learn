import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { expect, type Locator, type Page } from '@playwright/test';

// What every end-to-end test of a screen with a board needs.
//
// A screen laid out with BoardLayout has its board inside [data-testid="board"]: `square`,
// `clickMove`, `drag` and `boardReady` find it there. `fenOf` reads [data-testid="fen"]:
// a screen whose tests ask for the position must write the FEN it shows into an element
// with that test id. It need not be seen (class "visually-hidden" will do), but it must
// be there.

/** Goes to this page in another language ('Русский'), by the menu in the header. */
export async function switchLanguage(page: Page, name: string): Promise<void> {
  const header = page.getByRole('banner');
  await header.locator('summary').click();
  await header.getByRole('link', { name, exact: true }).click();
}

/** The tab of the review page that takes a PGN, in every language. */
export async function openPgnTab(page: Page): Promise<void> {
  await page.getByRole('tab', { name: /PGN/ }).click();
}

const recorded = (name: string) =>
  readFileSync(join(import.meta.dirname, '../src/games/fixtures', name), 'utf8');

/**
 * Lichess and Chess.com with their recorded answers, for a player called 'learner': no test
 * asks the real ones. Returns the addresses that were asked, as they come.
 */
export async function recordedSites(page: Page): Promise<string[]> {
  const asked: string[] = [];
  const answer = (body: string, status = 200) => ({
    status,
    contentType: 'application/json',
    headers: { 'access-control-allow-origin': '*' },
    body,
  });
  await page.route('https://lichess.org/**', async (route) => {
    asked.push(route.request().url());
    const games = recorded('lichess-games.ndjson');
    const isOne = route.request().url().includes('/game/export/lkJHPrYa');
    await route.fulfill(answer(isOne ? games.split('\n')[0] : games));
  });
  await page.route('https://api.chess.com/**', async (route) => {
    const url = route.request().url();
    asked.push(url);
    const months = 'https://api.chess.com/pub/player/learner/games';
    if (!url.startsWith(months)) return route.fulfill(answer('{"code":0}', 404));
    if (!url.endsWith('/archives')) {
      return route.fulfill(answer(recorded(`chesscom-2026-${url.slice(-2)}.json`)));
    }
    const archives = [`${months}/2026/11`, `${months}/2026/12`];
    return route.fulfill(answer(JSON.stringify({ archives })));
  });
  return asked;
}

export interface Point {
  x: number;
  y: number;
}

/** The square of that name ('e4') on the board of the page. */
export function square(page: Page, name: string): Locator {
  return page.getByTestId('board').locator(`[data-square="${name}"]`);
}

/** The middle of a square, in the window. */
export async function centre(page: Page, name: string): Promise<Point> {
  const box = (await square(page, name).boundingBox())!;
  return { x: box.x + box.width / 2, y: box.y + box.height / 2 };
}

/** Plays a move by two clicks: on the piece, then on the square it goes to. */
export async function clickMove(page: Page, from: string, to: string): Promise<void> {
  await square(page, from).click();
  await square(page, to).click();
}

/** The same with a finger. The board answers a touch otherwise than the clicks of a mouse. */
export async function tapMove(page: Page, from: string, to: string): Promise<void> {
  for (const name of [from, to]) {
    const { x, y } = await centre(page, name);
    await page.touchscreen.tap(x, y);
  }
}

/**
 * The position the page shows as text, as it is at this moment. To wait for a position,
 * use `await expect(page.getByTestId('fen')).toHaveText(…)` or `expect.poll(() => fenOf(page))`.
 */
export async function fenOf(page: Page): Promise<string> {
  return (await page.getByTestId('fen').textContent())?.trim() ?? '';
}

/**
 * The pieces as the board draws them at this moment, written as the first field of a FEN.
 * It is what the learner sees, whatever the page believes: a board that is right draws
 * the position it was given, so this equals the first field of `fenOf(page)` once a move
 * has come to rest.
 */
export async function drawnPieces(page: Page): Promise<string> {
  return page.getByTestId('board').evaluate((board) => {
    const ranks: string[] = [];
    for (let rank = 8; rank >= 1; rank--) {
      let text = '';
      let empty = 0;
      for (const file of 'abcdefgh') {
        const piece = board
          .querySelector(`[data-square="${file}${rank}"] [data-piece]`)
          ?.getAttribute('data-piece');
        if (piece) {
          text += (empty || '') + (piece[0] === 'w' ? piece[1] : piece[1].toLowerCase());
          empty = 0;
        } else {
          empty += 1;
        }
      }
      ranks.push(text + (empty || ''));
    }
    return ranks.join('/');
  });
}

/**
 * Waits until the board is on screen and can be used. `openPage` does it for a page that
 * shows its board at once; a page that shows it later (after "Start", once a game is
 * chosen) is opened with `page.goto` and waits here when the board is due.
 */
export async function boardReady(page: Page): Promise<void> {
  await expect(square(page, 'a1')).toBeVisible();
}

/** Opens a page with a board and waits until the board is on screen and can be used. */
export async function openPage(page: Page, path: string): Promise<void> {
  await page.goto(path);
  await boardReady(page);
}

/**
 * Collects what must not happen on a page: errors, messages in the console that are
 * errors, and requests to other hosts. Call it before the page is opened, and expect the
 * list to be empty at the end of the test.
 */
export function watch(page: Page, baseURL: string | undefined): string[] {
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

/** Sets some of the learner's settings before the page loads. */
export async function withSettings(page: Page, settings: Record<string, unknown>): Promise<void> {
  await page.addInitScript(
    (stored) => localStorage.setItem('cl.settings.v1', JSON.stringify(stored)),
    settings,
  );
}

/** Presses a mouse button on one square and moves to another. The button stays down. */
export async function dragTo(
  page: Page,
  from: string,
  to: string,
  button: 'left' | 'right' = 'left',
): Promise<void> {
  const start = await centre(page, from);
  const end = await centre(page, to);
  await page.mouse.move(start.x, start.y);
  await page.mouse.down({ button });
  await page.mouse.move((start.x + end.x) / 2, (start.y + end.y) / 2, { steps: 5 });
  await page.mouse.move(end.x, end.y, { steps: 5 });
}

/** A whole drag with the mouse, from one square to another. */
export async function drag(
  page: Page,
  from: string,
  to: string,
  button: 'left' | 'right' = 'left',
): Promise<void> {
  await dragTo(page, from, to, button);
  await page.mouse.up({ button });
}

/**
 * One finger put down at a point, moved to another and lifted, as a touch screen reports
 * it: a drag when it begins on a piece that can be moved, a swipe that scrolls the page
 * where the page lets it. For the mobile project (Chromium only).
 */
export async function swipe(page: Page, from: Point, to: Point): Promise<void> {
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

/** How far the words of a button stand from its middle, in px. */
export function offCentre(button: Locator): Promise<number> {
  return button.evaluate((element) => {
    const words = document.createRange();
    words.selectNode(
      [...element.childNodes].find((node) => node.nodeType === Node.TEXT_NODE && node.textContent)!,
    );
    const [text, box] = [words.getBoundingClientRect(), element.getBoundingClientRect()];
    return Math.abs((text.left + text.right) / 2 - (box.left + box.right) / 2);
  });
}

/**
 * What stands under Tai: every word, line by line, every control and the board. A text that goes on
 * under the dock of a phone is not there. `tai`: the element that PeekingTai draws.
 */
export function underTai(tai: Locator): Promise<string[]> {
  return tai.evaluate((element) => {
    if (element.hasAttribute('data-away')) return [];
    const own = element.getBoundingClientRect();
    const dock = element.closest('[data-dock]');
    // What lies behind a window of its own is behind Tai as well.
    const page = element.closest('[role="dialog"]') ?? document.body;
    const top = dock?.getBoundingClientRect().top ?? Infinity;
    const isUnder = (box: DOMRect, inside: Element) => {
      let bottom = dock?.contains(inside) ? box.bottom : Math.min(box.bottom, top);
      let start = box.top;
      // Nor is what a box that scrolls cuts off, above its edge or below it.
      for (let around: Element | null = inside; around; around = around.parentElement) {
        if (getComputedStyle(around).overflowY !== 'auto') continue;
        const edge = around.getBoundingClientRect();
        bottom = Math.min(bottom, edge.bottom);
        start = Math.max(start, edge.top);
      }
      const wide = Math.min(own.right, box.right) - Math.max(own.left, box.left);
      const high = Math.min(own.bottom, bottom) - Math.max(own.top, start);
      // The lines of a text are taller than its letters.
      return box.width > 1 && wide > 1 && high > 4;
    };
    const found: string[] = [];
    const walker = document.createTreeWalker(page, NodeFilter.SHOW_TEXT);
    while (walker.nextNode()) {
      const text = walker.currentNode;
      const parent = text.parentElement!;
      if (!text.textContent?.trim() || parent.closest('.visually-hidden, script, style')) continue;
      // Nor is what is not seen: the name of a player that gives its row to what Tai says.
      if (!parent.checkVisibility({ opacityProperty: true })) continue;
      const range = document.createRange();
      range.selectNodeContents(text);
      const lines = [...range.getClientRects()];
      if (lines.some((line) => isUnder(line, parent))) found.push(text.textContent);
    }
    for (const each of page.querySelectorAll('button, a, [data-testid="board"]')) {
      // A link of the menu that is shut is not there.
      if (!each.checkVisibility()) continue;
      if (isUnder(each.getBoundingClientRect(), each)) found.push(each.outerHTML.slice(0, 80));
    }
    return found;
  });
}

/**
 * What of Tai is behind an edge must not count as something to scroll to: how much there is to
 * scroll, in px, in the boxes around Tai that would.
 */
export function scrollsRoundTai(tai: Locator): Promise<number> {
  return tai.evaluate((element) => {
    let most = 0;
    for (let around = element.parentElement; around; around = around.parentElement) {
      if (getComputedStyle(around).overflowY !== 'auto') continue;
      const { scrollHeight, clientHeight, scrollWidth, clientWidth } = around;
      most = Math.max(most, scrollHeight - clientHeight, scrollWidth - clientWidth);
    }
    return most;
  });
}

/** How many movements of Tai are under way. A blink or a breath may come at any time. */
export function movesOfTai(tai: Locator): Promise<number> {
  return tai.evaluate(
    (svg) =>
      svg.getAnimations({ subtree: true }).filter(({ playState, effect }) => {
        const duration = Number(effect!.getComputedTiming().duration);
        return playState === 'running' && duration > 500 && duration < 1500;
      }).length,
  );
}
