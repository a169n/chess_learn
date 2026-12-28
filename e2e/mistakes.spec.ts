import { expect, type Locator, type Page, test } from '@playwright/test';
import { getDict } from '../src/i18n';
import { LOCALES, type Lang } from '../src/i18n/config';
import {
  boardReady,
  clickMove,
  fenOf,
  openPgnTab,
  recordedSites,
  square,
  tapMove,
  watch,
  withSettings,
} from './helpers';

// Puzzles from the learner's own mistakes. The game here has one mistake that is beyond doubt: the
// queen goes where the other queen takes her. How long the engine needs is never asked. The other
// tests bring their puzzles along and do without an engine.

const MOVES =
  '1. e4 e5 2. Qh5 Nc6 3. Qg5 Qxg5 4. d3 Qg6 5. Nf3 Nf6 6. Nc3 d6 7. Be2 Be7 8. O-O O-O 0-1';
const GAME = `[Date "2026.03.09"]\n[Result "0-1"]\n\n${MOVES}`;
const AFTER_MISTAKE = 'r1bqkbnr/pppp1ppp/2n5/4p1Q1/4P3/8/PPPP1PPP/RNB1KBNR b KQkq - 3 3';

const TO_SOLVE = '7k/n4ppp/8/8/8/8/5PPP/R5K1 w - - 1 2';
const DAY = 86_400_000;

/** 1. … Kh8, and White wins the knight with 2. Rxa7; 2. Ra6 is good, too. */
function mistake(own: Record<string, unknown> = {}) {
  return {
    ...{ id: '7k/n4ppp/8/8/8/8/5PPP/R5K1 w - -', ask: 'find' },
    ...{ fen: '6k1/n4ppp/8/8/8/8/5PPP/R5K1 b - - 0 1', moves: 'g8h8 a1a7', rest: '' },
    ...{ right: 'a1a7', near: 'a1a6', played: 'g1f1', reply: 'a7b5' },
    ...{ goal: { kind: 'win', piece: 'n' }, games: [['gone', 5]], clean: 0, tries: 0 },
    ...{ dueAt: null, triedAt: null, madeAt: 0, counted: false, away: false },
    ...own,
  };
}

/** Puts these mistakes into the browser, once: what the page makes of them stays. */
async function withMistakes(page: Page, rows: ReturnType<typeof mistake>[]): Promise<void> {
  await page.addInitScript(
    (text) => {
      if (!localStorage.getItem('cl.mistakes.v1')) localStorage.setItem('cl.mistakes.v1', text);
    },
    JSON.stringify({ rows, looked: [], gone: {} }),
  );
}

/** One of several, by the puzzle. */
const QUESTION = /knight/;

const status = (page: Page) => page.getByTestId('status');
const button = (page: Page, name: string) => page.getByRole('button', { name, exact: true });
const collect = (page: Page) => page.getByTestId('collect');
const own = (page: Page) => page.getByTestId('own-mistakes');
const figure = (page: Page, name: string) =>
  page
    .getByTestId('stats')
    .locator('div')
    .filter({ has: page.getByText(name, { exact: true }) })
    .locator('dd');

test.beforeEach(async ({ page }) => {
  await withSettings(page, { reviewDepth: 'fast', sound: false });
});

test('from a review to the solved mistake, and back to the move in the game', async ({
  page,
  baseURL,
  isMobile,
}) => {
  test.setTimeout(180_000);
  const move = isMobile ? tapMove : clickMove;
  const problems = watch(page, baseURL);
  await page.goto('./en/review/');
  await openPgnTab(page);
  await page.getByRole('textbox', { name: /PGN/ }).fill(GAME);
  await button(page, 'Review the game').click();

  // Nobody has said whose game it is.
  await expect(own(page)).toContainText('Which side was yours?', { timeout: 90_000 });
  // On a phone it stands before the figures, or it would be found by nobody.
  const top = async (of: Locator) => (await of.boundingBox())!.y;
  const figures = page.getByRole('table').filter({ hasText: 'Blunder' });
  expect((await top(own(page))) < (await top(figures))).toBe(isMobile);
  await own(page).getByRole('button', { name: 'I had White' }).click();
  // The engine looks again while the report is read, also while another tab of it is open.
  await page.getByRole('tab', { name: 'Moves' }).click();
  await page.getByRole('tab', { name: 'Summary' }).click();
  const solve = { name: 'Solve your mistakes: 1' };
  await expect(own(page).getByRole('link', solve)).toBeVisible({ timeout: 90_000 });
  // After the last key moment it stands in the place of the button that led there.
  const card = page.getByTestId('coach');
  const next = card.getByRole('button', { name: 'Next key moment' });
  await expect(async () => {
    if (await next.isVisible()) await next.click({ timeout: 1000 });
    await expect(card.getByRole('link', solve)).toBeVisible({ timeout: 200 });
  }).toPass({ timeout: 30_000 });
  await page.waitForTimeout(700);
  await card.getByRole('link', solve).click();

  await expect(page).toHaveURL(/\/en\/puzzles\/\?theme=mistakes&game=pgn/);
  await expect(page.getByTestId('fen')).toHaveText(AFTER_MISTAKE);
  await expect(status(page)).toContainText('Black to move');
  await expect(status(page)).toContainText(/g5.*opponent|opponent.*g5/);
  await expect(page.getByTestId('place')).toContainText('1/1');

  await move(page, 'a7', 'a6');
  await expect(status(page)).toContainText('Not the right move');
  // The engine finds the answer to it, and the pieces wait for nothing: they can be taken before.
  await expect(status(page)).not.toContainText('Think of the answer', { timeout: 60_000 });
  await page.waitForTimeout(600);
  await move(page, 'd8', 'g5');
  await expect(status(page)).toContainText('You found it');
  await expect(status(page)).toContainText('It comes back tomorrow.');
  await expect(figure(page, 'Rating')).toHaveText('800');
  await expect(figure(page, 'Failed')).toHaveText('0');

  await page.getByTestId('about').getByRole('link', { name: 'See the game' }).click();
  await expect(page.getByTestId('fen')).toHaveText(AFTER_MISTAKE, { timeout: 90_000 });
  await expect(page.getByTestId('coach-label')).toHaveText('Blunder');
  await page.getByRole('tab', { name: 'Summary' }).click();
  await expect(own(page)).toContainText('They come back on their day.');

  await page.goBack();
  await expect(status(page)).toContainText('You found it');
  await button(page, 'Next puzzle').click();
  await expect(status(page)).toContainText('This game is done');
  expect(problems).toEqual([]);
});

test('a good move goes back, the right one counts once, and the rating stays', async ({
  page,
  isMobile,
}) => {
  const move = isMobile ? tapMove : clickMove;
  await withMistakes(page, [mistake()]);
  await page.goto('./en/puzzles/?theme=mistakes');
  await expect(status(page)).toContainText(QUESTION);
  await expect(page.getByTestId('place')).toContainText('1/1');

  await move(page, 'a1', 'a6');
  await expect(status(page)).toContainText('A good move');
  await expect(page.getByTestId('fen')).toHaveText(TO_SOLVE);
  await expect(status(page)).toContainText('there is better');
  await move(page, 'a1', 'a7');
  await expect(status(page)).toContainText('Correct!');
  await expect(status(page)).toContainText('f1');
  await expect(status(page)).toContainText('It comes back in 3 days.');
  await expect(figure(page, 'Rating')).toHaveText('800');
  await expect(figure(page, 'Streak')).toHaveText('0');
  await expect(figure(page, 'Solved')).toHaveText('1');
  // Its game is not kept here: there is no way to it.
  await expect(page.getByRole('link', { name: 'Analyse' })).toBeVisible();
  await expect(page.getByRole('link', { name: 'See the game' })).toHaveCount(0);

  // It is there after a reload, and is not counted again.
  await page.reload();
  await expect(status(page)).toContainText('Correct!');
  await expect(figure(page, 'Solved')).toHaveText('1');
  await button(page, 'Next puzzle').click();
  await expect(status(page)).toContainText('The next one comes back in 3 days.');
  await expect(page.getByTestId('rest').getByRole('link', { name: 'Other puzzles' })).toBeVisible();
});

test('the move of the game: that is said, and its answer needs no engine', async ({
  page,
  isMobile,
}) => {
  const engine: string[] = [];
  await page.route('**/engine/**', (route) => {
    engine.push(route.request().url());
    return route.abort();
  });
  await withMistakes(page, [mistake()]);
  await page.goto('./en/puzzles/?theme=mistakes');
  await expect(status(page)).toContainText(QUESTION);
  await (isMobile ? tapMove : clickMove)(page, 'g1', 'f1');
  await expect(status(page)).toContainText('Just as in the game');
  await expect(status(page)).toContainText(/knight.*b5/);
  await expect(page.getByTestId('board').locator('svg path[marker-end]')).toHaveCount(1);
  expect(engine).toEqual([]);
});

test('it can be solved with the keyboard alone', async ({ page, isMobile }) => {
  test.skip(isMobile, 'a phone has no keyboard');
  await withMistakes(page, [mistake()]);
  await page.goto('./en/puzzles/?theme=mistakes');
  await expect(status(page)).toContainText(QUESTION);
  await square(page, 'a1').locator('[role="button"]').focus();
  await page.keyboard.press('Space');
  for (let step = 0; step < 6; step++) await page.keyboard.press('ArrowUp');
  await page.keyboard.press('Space');
  await expect(status(page)).toContainText('Correct!');
});

test('a good move by keyboard: the piece goes back and keeps the focus', async ({
  page,
  isMobile,
}) => {
  test.skip(isMobile, 'a phone has no keyboard');
  await withMistakes(page, [mistake()]);
  await page.goto('./en/puzzles/?theme=mistakes');
  await expect(status(page)).toContainText(QUESTION);
  const rook = square(page, 'a1').locator('[role="button"]');
  await rook.focus();
  await page.keyboard.press('Space');
  await expect(square(page, 'a1').locator('[aria-pressed="true"]')).toHaveCount(1);
  for (let step = 0; step < 5; step++) await page.keyboard.press('ArrowUp');
  await page.keyboard.press('Space');
  await expect(status(page)).toContainText('A good move');
  await expect(page.getByTestId('fen')).toHaveText(TO_SOLVE);
  await expect(rook).toBeFocused();
  // It is there to stay, and can be moved at once.
  await page.waitForTimeout(900);
  await expect(rook).toBeFocused();
  await page.keyboard.press('Space');
  for (let step = 0; step < 6; step++) await page.keyboard.press('ArrowUp');
  await page.keyboard.press('Space');
  await expect(status(page)).toContainText('Correct!');
});

test('whoever looks back at a solved puzzle is not carried forward again', async ({
  page,
  isMobile,
}) => {
  await withMistakes(page, [mistake({ rest: 'h7h6 a7b7 h8h7 b7b1' })]);
  await page.goto('./en/puzzles/?theme=mistakes');
  await expect(status(page)).toContainText(QUESTION);
  await (isMobile ? tapMove : clickMove)(page, 'a1', 'a7');
  await expect(status(page)).toContainText('Correct!');
  await button(page, 'Back').click();
  await expect(page.getByTestId('fen')).toHaveText(TO_SOLVE);
  await page.waitForTimeout(2500);
  await expect(page.getByTestId('fen')).toHaveText(TO_SOLVE);
  // Back at the present, what was won is played out.
  await button(page, 'Forward').click();
  await expect(page.getByTestId('fen')).toHaveText(/^8\/5ppk\/7p\/8\/8\/8\/5PPP\/1R4K1 b/);
});

test('every mistake corrected: that is said, and a game is offered', async ({ page }) => {
  await withMistakes(page, [mistake({ clean: 3, tries: 3, triedAt: 1, counted: true })]);
  await page.goto('./en/puzzles/?theme=mistakes');
  await expect(status(page)).toContainText('All mistakes corrected!');
  await expect(page.getByRole('link', { name: 'Look for more' })).toBeVisible();
  await page.getByTestId('rest').getByRole('link', { name: 'Play a game' }).click();
  await expect(page).toHaveURL(/\/en\/play\/$/);
});

test('while puzzles wait there is a way to more games, and to those that are left', async ({
  page,
}) => {
  await withMistakes(page, [mistake()]);
  await page.goto('./en/puzzles/#themes');
  await page.getByRole('link', { name: 'Look for more' }).click();
  await expect(status(page)).toContainText('Where are your games?');

  await page.evaluate(() =>
    sessionStorage.setItem('cl.mistakes.rest', '{"from":"here","name":"","count":6}'),
  );
  await page.goto('./en/puzzles/?theme=mistakes');
  await expect(status(page)).toContainText(QUESTION);
  await page.getByRole('link', { name: 'Looking for mistakes: 6 games left' }).click();
  await expect(status(page)).toContainText('We stopped');
  await expect(button(page, 'Go on')).toBeVisible();
});

test('the name of a player can be corrected letter by letter', async ({ page }) => {
  await page.addInitScript(() =>
    localStorage.setItem('cl.review.usernames.v1', '{"lichess":"learner"}'),
  );
  await page.goto('./en/puzzles/?theme=mistakes');
  const name = page.getByRole('textbox', { name: 'Your name on Lichess' });
  await expect(name).toHaveValue('learner');
  await name.press('End');
  await name.pressSequentially('XY');
  await expect(name).toHaveValue('learnerXY');
  await expect(name).toBeFocused();
  await expect(button(page, 'Lichess')).toHaveAttribute('aria-pressed', 'true');
});

test('a puzzle is put away and brought back; ten are enough for a day', async ({ page }) => {
  const now = Date.now();
  // Ten were tried today, and two more wait.
  const rows = Array.from({ length: 12 }, (_, i) =>
    mistake({ id: `${i}`, ...(i < 10 && { triedAt: now, tries: 1, dueAt: now + DAY }) }),
  );
  await withMistakes(page, rows);
  await page.goto('./en/puzzles/?theme=mistakes');
  await expect(status(page)).toContainText('Enough for today');
  await button(page, 'Solve more').click();
  await expect(status(page)).toContainText(QUESTION);
  await expect(page.getByTestId('place')).toContainText('11/12');
  await clickMove(page, 'a1', 'a7');
  await expect(status(page)).toContainText('Correct!');
  await button(page, 'Put away').click();
  await expect(page.getByTestId('about')).toContainText('You will not see this puzzle again.');
  await expect(status(page)).not.toContainText('It comes back');
  await button(page, 'Bring it back').click();
  await expect(status(page)).toContainText('It comes back in 3 days.');
  await expect(button(page, 'Put away')).toBeVisible();
});

test('the list of themes and the home page say how many wait', async ({ page }) => {
  await withMistakes(page, [mistake(), mistake({ id: 'b' })]);
  await page.goto('./en/');
  await page.getByRole('link', { name: /2 mistakes wait/ }).click();
  await expect(page).toHaveURL(/\/en\/puzzles\/\?theme=mistakes$/);
  await page.getByTestId('theme').click();
  await expect(page.getByTestId('waiting')).toHaveText('2 mistakes wait');
  await page.getByRole('link', { name: /^All themes/ }).click();
  await expect(page.getByTestId('theme')).toContainText('All themes');
});

test('a game of this browser is looked through, and its mistake can be solved', async ({
  page,
}) => {
  test.setTimeout(180_000);
  await page.goto('./en/review/');
  await expect(page.getByRole('tab', { name: 'My games' })).toBeVisible();
  await page.evaluate(
    (pgn) =>
      new Promise<void>((resolve, reject) => {
        const opening = indexedDB.open('chess-learn');
        opening.onerror = () => reject(opening.error);
        opening.onsuccess = () => {
          const saving = opening.result.transaction('games', 'readwrite');
          const players = { white: '', black: '', result: '0-1', meta: { learner: 'white' } };
          const game = { id: 'play:1', pgn, source: 'play', createdAt: 1, ...players };
          saving.objectStore('games').put(game, game.id);
          saving.oncomplete = () => {
            opening.result.close();
            resolve();
          };
        };
      }),
    GAME,
  );
  await page.goto('./en/puzzles/?theme=mistakes');
  await expect(status(page)).toContainText('Where are your games?');
  await expect(button(page, 'This site: 1')).toHaveAttribute('aria-pressed', 'true');
  await button(page, 'Find my mistakes').click();
  await expect(collect(page)).toHaveAttribute('data-at', 'done', { timeout: 120_000 });
  await expect(status(page)).toContainText('1 puzzle came out of 1 game.');
  await collect(page).getByRole('link', { name: 'Solve' }).click();
  await boardReady(page);
  await expect(page.getByTestId('fen')).toHaveText(AFTER_MISTAKE);

  // Once is enough for a game.
  await page.goBack();
  await button(page, 'Take other games').click();
  await expect(button(page, 'This site: 0')).toBeVisible();
  // In the list of games it says that one waits.
  await page.goto('./en/review/');
  await expect(page.getByRole('tabpanel', { name: 'My games' })).toContainText('1 mistake waits');
});

test('Chess.com is asked at the press of the button; without an engine that is said', async ({
  page,
}) => {
  const asked = await recordedSites(page);
  await page.route('**/engine/**', (route) => route.abort());
  await page.goto('./en/puzzles/#themes');
  await page.getByRole('link', { name: /^My mistakes/ }).click();
  await expect(status(page)).toContainText('Where are your games?');
  // There is no game here: the way to the other sites is open already.
  await expect(button(page, 'Chess.com')).toHaveAttribute('aria-pressed', 'true');
  await page.getByRole('textbox', { name: 'Your name on Chess.com' }).fill('learner');
  await button(page, '20').click();
  expect(asked).toEqual([]);
  await button(page, 'Find my mistakes').click();
  await expect(status(page)).toContainText('The engine stopped', { timeout: 60_000 });
  expect(asked.length).toBeGreaterThan(0);
  await expect(button(page, 'Retry')).toBeVisible();
  // Nothing blocks the way to the other puzzles.
  await button(page, 'Take other games').click();
  await page.getByRole('link', { name: 'Other puzzles' }).click();
  await expect(page.getByTestId('theme')).toContainText('All themes');
  await boardReady(page);
  expect(await fenOf(page)).not.toBe('');
});

/** Everything Tai says at a mistake of the learner's own, in its longest forms. */
function allThatIsSaid(lang: Lang): [title: string, text: string][] {
  const { mistakes: t, puzzles } = getDict(lang);
  const { status } = puzzles;
  const move = 'Nd5xf6+';
  const pieces = ['p', 'n', 'b', 'r', 'q'] as const;
  const { find } = t.task;
  const tasks = [
    ...[1, 2, 3].map(find.mate),
    ...pieces.flatMap((piece) => [
      ...find.win.map((ask) => ask(piece)),
      ...find.retake.map((ask) => ask(piece)),
      ...find.save.map((ask) => ask(piece, 'f6')),
      find.given(piece),
      find.saveMany(piece, 'f6'),
    ]),
    ...[find.piece, find.exchange, find.material, find.promote, find.stopMate],
    ...[...t.task.punish.map((ask) => ask(move)), t.task.punishMate(move), t.yourMove],
  ];
  const answers = [
    t.wrongText,
    ...(['mate', 'mateSoon', 'noMate', 'material', 'promotes'] as const).map((why) =>
      t.answer[why](move),
    ),
    ...(['trade', 'afterTrade', 'check', 'quiet', 'nothingWon'] as const).map((why) =>
      t.answer[why](move),
    ),
    ...pieces
      .slice(1)
      .flatMap((piece) => [
        ...[...t.answer.takes, ...t.answer.leaves, ...t.answer.stays].map((say) =>
          say(piece, move),
        ),
        t.answer.loses(piece, move),
      ]),
  ];
  const then = [...t.inGame.map((say) => say(move)), t.opponent.saw, t.opponent.missed];
  then.push(t.opponent.other(move));
  const comes = [t.comes(1), t.comes(3), t.comes(10), t.learnt];
  return [
    ...tasks.map((text): [string, string] => [status.toMove.b, text]),
    [t.near, t.nearText(move)],
    ...answers.flatMap((text): [string, string][] => [
      [status.wrong, text],
      [t.asInGame, text],
    ]),
    ...comes.flatMap((when): [string, string][] => [
      [status.solvedLate, when],
      [status.shown, `${when} ${t.again}`],
      ...then.map((text): [string, string] => [t.solved, `${text} ${when}`]),
    ]),
    [t.rest.day, t.rest.dayText],
    [t.rest.learnt, t.rest.learntText],
    [t.rest.nothing, t.rest.nothingText],
    ...[null, 1, 10].map((days): [string, string] => [t.rest.game, t.rest.gameText(days)]),
    ...[1, 10].map((days): [string, string] => [t.rest.later, t.rest.laterText(days)]),
  ];
}

for (const lang of LOCALES) {
  test(`nothing Tai says moves the board on a narrow phone (${lang})`, async ({ page }) => {
    await withMistakes(page, [mistake()]);
    for (const size of [
      { width: 320, height: 568 },
      { width: 360, height: 640 },
      { width: 390, height: 664 },
    ]) {
      await page.setViewportSize(size);
      await page.goto(`./${lang}/puzzles/?theme=mistakes`);
      await boardReady(page);
      // While the puzzle is loading Tai says nothing, and there is no text to measure.
      await expect(status(page).locator('[data-words="text"]')).toBeVisible();
      const tooLong = await status(page).evaluate((bubble, said) => {
        const [title, text] = ['title', 'text'].map((name) =>
          bubble.querySelector(`[data-words="${name}"]`)!,
        );
        const height = () => Math.round((bubble as HTMLElement).offsetHeight);
        title.textContent = text.textContent = 'A';
        const usual = height();
        return said.filter(([first, second]) => {
          title.textContent = first;
          text.textContent = second;
          return height() > usual;
        });
      }, allThatIsSaid(lang));
      expect(tooLong, `${size.width} px`).toEqual([]);
      await page.goto('about:blank');
    }
  });
}
