import { expect, type Locator, type Page } from '@playwright/test';

// What every end-to-end test of a screen with a board needs. A screen laid out with
// BoardLayout has its board inside [data-testid="board"]; a screen that shows its position
// as text has it in [data-testid="fen"].

/** The square of that name ('e4') on the board of the page. */
export function square(page: Page, name: string): Locator {
  return page.getByTestId('board').locator(`[data-square="${name}"]`);
}

/** Plays a move by two clicks: on the piece, then on the square it goes to. */
export async function clickMove(page: Page, from: string, to: string): Promise<void> {
  await square(page, from).click();
  await square(page, to).click();
}

/**
 * The position the page shows as text, as it is at this moment. To wait for a position,
 * use `await expect(page.getByTestId('fen')).toHaveText(…)` or `expect.poll(() => fenOf(page))`.
 */
export async function fenOf(page: Page): Promise<string> {
  return (await page.getByTestId('fen').textContent())?.trim() ?? '';
}

/** Opens a page with a board and waits until the board is on screen and can be used. */
export async function openPage(page: Page, path: string): Promise<void> {
  await page.goto(path);
  await expect(square(page, 'a1')).toBeVisible();
}
