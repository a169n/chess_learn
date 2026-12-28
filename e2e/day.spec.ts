import { expect, type Page, test } from '@playwright/test';
import { getDict } from '../src/i18n';
import { LOCALES } from '../src/i18n/config';
import { clickMove, drawnPieces, square, switchLanguage, tapMove, watch } from './helpers';

// The puzzle of the day. The clock of the page is set, so no test asks what day it is; the files of
// the days are replaced by two known puzzles, but for the test that opens the one the site ships.

const ALMATY = '+05:00';
test.use({ timezoneId: 'Asia/Almaty', locale: 'en-GB' });

/** Two moves for White: 1. … Kh8 2. Re8+ Rxe8 3. Rxe8#. */
const TWO_MOVES = '2r3k1/5ppp/8/8/8/8/4RPPP/4R1K1 b - - 0 1';
const TO_SOLVE = '2r4k/5ppp/8/8/8/8/4RPPP/4R1K1';
const row = (n: number) => [
  `day${n}`,
  TWO_MOVES,
  'g8h8 e2e8 c8e8 e1e8',
  900,
  'mateIn2 backRankMate',
  TO_SOLVE,
];

const status = (page: Page) => page.getByTestId('status');
const button = (page: Page, name: string) => page.getByRole('button', { name, exact: true });
const link = (page: Page, name: string) => page.getByRole('link', { name, exact: true });
const figure = (page: Page, name: string) =>
  page
    .getByTestId('stats')
    .locator('div')
    .filter({ has: page.getByText(name, { exact: true }) })
    .locator('dd');
const TASK = 'Can you find mate in two?';
/** The days of the trail among the figures. */
const trail = (page: Page) => page.getByTestId('trail');
/** The learner leaves the tab and comes back to it. */
const comeBack = (page: Page) =>
  page.evaluate(() => document.dispatchEvent(new Event('visibilitychange')));

/** Sets the clock of the page: '2026-12-28', and the hour where the learner is. */
const at = (date: string, time = '09:00') => new Date(`${date}T${time}:00${ALMATY}`);

async function begin(page: Page, date: string, time?: string): Promise<void> {
  await page.clock.install({ time: at(date, time) });
  await page.route('**/data/day/*.json', (route) => {
    const file = Number(/(\d+)\.json$/.exec(route.request().url())![1]);
    return route.fulfill({ json: Array.from({ length: 28 }, (_, i) => row(file * 28 + i)) });
  });
}

/** The days on which the puzzle was solved, before the page is opened for the first time. */
const withDays = (page: Page, days: Record<string, string>) =>
  page.addInitScript((text) => {
    if (!localStorage.getItem('cl.days.v1')) localStorage.setItem('cl.days.v1', text);
  }, JSON.stringify(days));
const keptDays = (page: Page) =>
  page.evaluate(() => JSON.parse(localStorage.getItem('cl.days.v1') ?? '{}') as object);

/** Opens the puzzle and waits until it is the learner's turn. */
async function open(page: Page, query = '', lang = 'en', task = TASK): Promise<void> {
  await page.goto(`./${lang}/puzzles/day/${query}`);
  await expect(status(page)).toContainText(task);
}

async function solve(page: Page, isMobile: boolean): Promise<void> {
  const move = isMobile ? tapMove : clickMove;
  await expect(page.getByTestId('fen')).toContainText(TO_SOLVE);
  await expect.poll(() => drawnPieces(page)).toBe(TO_SOLVE);
  await move(page, 'e2', 'e8');
  await expect(status(page)).toContainText('Find the next move.');
  await expect.poll(() => drawnPieces(page)).toBe('4r2k/5ppp/8/8/8/8/5PPP/4R1K1');
  await move(page, 'e1', 'e8');
}

/** How many solved puzzles are saved. A page that is left at once after the last move may be too quick. */
const savedSolved = (page: Page) =>
  page.evaluate(async () => {
    const database = await new Promise<IDBDatabase>((resolve, reject) => {
      const request = indexedDB.open('chess-learn');
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error!);
    });
    const profile = await new Promise<{ solved: number } | undefined>((resolve) => {
      const request = database
        .transaction('puzzleProfile')
        .objectStore('puzzleProfile')
        .get('profile');
      request.onsuccess = () => resolve(request.result as { solved: number } | undefined);
    });
    database.close();
    return profile?.solved ?? 0;
  });

const fitsTheWindow = (page: Page) =>
  page.evaluate(() => {
    const root = document.documentElement;
    return root.scrollWidth <= root.clientWidth;
  });

test('from the board of the home page to the first print, and back', async ({
  page,
  isMobile,
  baseURL,
}) => {
  const problems = watch(page, baseURL);
  await begin(page, '2026-12-28');
  await page.goto('./en/');
  const figureOf = page.locator('.hero-board');
  await expect(figureOf).toHaveAttribute('data-today', 'there');
  await expect(figureOf).toContainText('Daily puzzle, 28 December. White to move.');
  await expect(page.locator('[data-hello]')).toContainText('Tai, a young horse');
  await expect(page.locator('.daily-done')).toBeHidden();
  await expect(page.locator('.daily-waits')).toBeVisible();
  // The board itself is the way to the puzzle.
  const board = page.locator('[data-hero]');
  await board.scrollIntoViewIfNeeded();
  const box = (await board.boundingBox())!;
  if (isMobile) await page.touchscreen.tap(box.x + box.width / 3, box.y + 40);
  else await page.mouse.click(box.x + box.width / 3, box.y + 40);

  await expect(page).toHaveURL(/\/en\/puzzles\/day\/$/);
  await expect(page).toHaveTitle(/^Daily chess puzzle/);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Daily puzzle');
  await expect(page.getByTestId('theme')).toContainText('28 December');
  await expect(status(page)).toContainText(TASK);
  await expect(page.getByTestId('about')).toHaveCount(0);
  await solve(page, isMobile);
  await expect(status(page)).toContainText('Solved!');
  await expect(status(page)).toContainText('Your first print! The trail begins with it.');
  await expect(status(page).locator('img')).toHaveAttribute('src', /\/way\/print\.svg$/);
  expect(await keptDays(page)).toEqual({ '2026-12-28': 'c' });
  // It is one more solved puzzle, and moves nothing else; no change is shown, also not "0".
  await expect(figure(page, 'Solved')).toHaveText('1');
  await expect(figure(page, 'Rating')).toHaveText('800');
  // The trail stands where the streak is at the other puzzles: no flame with a 0 beside it.
  await expect(trail(page)).toContainText('1 day');
  await expect(page.getByTestId('stats')).not.toContainText(/streak|failed/i);
  await expect(page.getByTestId('change')).toHaveCount(0);
  await expect(link(page, 'More puzzles')).toHaveAttribute('href', '/chess_learn/en/puzzles/');

  await page.goto('./en/');
  await expect(page.locator('[data-hello]')).toHaveText(
    '1 day on the trail. A new puzzle comes tomorrow.',
  );
  await expect(page.locator('.daily-done')).toBeVisible();
  // Nothing else is there to go on with, so no list of it pushes the board down.
  await expect(page.getByRole('heading', { name: 'Pick up where you left off' })).toHaveCount(0);
  await page.getByRole('link', { name: 'Daily puzzle (solved today)' }).click();
  // It stands at its end, and Tai still says so.
  await expect(status(page)).toContainText('Your first print!');
  await page.goto('./en/puzzles/#themes');
  await expect(page.getByTestId('themes').getByRole('link').first()).toContainText('solved today');
  expect(problems).toEqual([]);
});

test('a wrong move, a reload, a hint and the solution cost nothing', async ({ page, isMobile }) => {
  await begin(page, '2026-12-28');
  await open(page);
  await (isMobile ? tapMove : clickMove)(page, 'e2', 'e7');
  await expect(status(page)).toContainText('Not the right move');
  await expect(page.getByTestId('change')).toHaveCount(0);
  await page.reload();
  // The day is still to be had: no word of practice.
  await expect(status(page)).toContainText(TASK);
  await expect(status(page)).not.toContainText('practice');

  await button(page, 'Hint').click();
  await expect(square(page, 'e2').locator('[data-tone="hint"]')).toBeVisible();
  await page.waitForTimeout(450); // Not to a double click.
  await button(page, 'Solution').click();
  await expect(status(page)).toContainText('Now play it yourself, and the day is yours.');
  expect(await keptDays(page)).toEqual({});
  // The large button is the one that brings the day.
  await expect(link(page, 'More puzzles')).toHaveCount(0);
  await page.getByTestId('bar').getByRole('button', { name: 'Try again' }).click();
  await expect(status(page)).toContainText(TASK);
  await solve(page, isMobile);
  // Nobody is told that they have found what they were shown.
  await expect(status(page)).toContainText('You did it!');
  await expect(status(page)).toContainText('Your first print!');
  expect(await keptDays(page)).toEqual({ '2026-12-28': 's' });
  await expect(figure(page, 'Rating')).toHaveText('800');
  await expect(figure(page, 'Solved')).toHaveText('0');
});

test('ten days: what is found, a day of rest, a trail that ends and a new one', async ({
  page,
  isMobile,
}) => {
  test.slow();
  await begin(page, '2026-12-28');
  const said: [date: string, text: string][] = [
    ['2026-12-28', 'Your first print!'],
    ['2026-12-29', '2 days on the trail'],
    ['2026-12-30', '3 days on the trail! Here is a bridle for you.'],
    ['2026-12-31', '4 days on the trail'],
    // The first of January is a day of rest, and a new rank comes before everything else.
    ['2027-01-02', 'New rank: tai'],
    ['2027-01-03', '6 days on the trail'],
    ['2027-01-04', '7 days on the trail! Here is a horseshoe.'],
    ['2027-01-05', '8 days on the trail'],
    // Two days are missed.
    ['2027-01-08', 'Back on the trail! Your longest one, 8 days, stays yours.'],
    ['2027-01-09', '2 days on the trail'],
  ];
  for (const [i, [date, text]] of said.entries()) {
    await page.clock.setSystemTime(at(date));
    await open(page);
    await solve(page, isMobile);
    await expect(status(page)).toContainText(text);
    await expect.poll(() => savedSolved(page)).toBe(i + 1);
  }
  await page.getByTestId('theme').click();
  const calendar = page.getByTestId('calendar');
  await expect(calendar).toContainText('2 days · longest: 8');
  await expect(calendar.locator('[data-found]')).toHaveCount(3);
  await expect(calendar.locator('[data-solved="c"]')).toHaveCount(6);
  await button(page, 'Earlier month').click();
  await expect(calendar.locator('[data-solved="c"]')).toHaveCount(4);
  await expect(button(page, 'Earlier month')).toBeDisabled();
});

test('a day of rest is told as what it is', async ({ page, isMobile }) => {
  await begin(page, '2027-01-07');
  await withDays(page, { '2027-01-03': 'c', '2027-01-04': 's', '2027-01-05': 'c' });
  // Before the puzzle, too, the trail is whole, and Tai says so.
  await page.goto('./en/');
  await expect(page.locator('[data-hello]')).toContainText('3 days');
  await expect(page.locator('[data-hello]')).toContainText('rest');
  await open(page);
  await expect(trail(page)).toContainText('3 days');
  await solve(page, isMobile);
  await expect(status(page)).toContainText(
    'You took a day off, and that is fine. 4 days on the trail!',
  );
});

test('midnight: what was begun stays and counts, what was not gives way', async ({
  page,
  isMobile,
}) => {
  await begin(page, '2026-12-28', '23:50');
  await open(page);
  await button(page, 'Hint').click();
  await page.clock.setSystemTime(at('2026-12-29', '00:10'));
  await comeBack(page);
  // It is there in another language as well, as after a reload (which a page with a clock of the
  // test cannot see as one).
  await switchLanguage(page, 'Русский');
  await expect(page.getByTestId('theme')).toContainText('28 декабря');
  await expect(status(page)).toContainText('Сможете поставить мат');
  await switchLanguage(page, 'English');
  await expect(status(page)).toContainText(TASK);
  await solve(page, isMobile);
  await expect(status(page)).toContainText("1 day on the trail. Today's puzzle is waiting too.");
  expect(await keptDays(page)).toEqual({ '2026-12-28': 's' });
  await link(page, "Today's puzzle").click();
  await expect(page.getByTestId('theme')).toContainText('29 December');
  await expect(status(page)).toContainText(TASK);

  // One that nobody has touched is another one in the morning.
  await page.goto('./en/puzzles/day/');
  await expect(status(page)).toContainText(TASK);
  await page.clock.setSystemTime(at('2026-12-30', '08:00'));
  await comeBack(page);
  await expect(page.getByTestId('theme')).toContainText('30 December');
  await expect(status(page)).toContainText(TASK);
});

test('after a look at the calendar the page still opens the new puzzle on another day', async ({
  page,
  isMobile,
}) => {
  await begin(page, '2027-01-06');
  await withDays(page, { '2027-01-05': 'c' });
  await open(page);
  await page.getByTestId('theme').click();
  await expect(page).toHaveURL(/\/puzzles\/day\/#days$/);
  await link(page, 'Back to the puzzle').click();
  await expect(page).toHaveURL(/\/puzzles\/day\/$/);
  await expect(status(page)).toContainText(TASK);
  await page.clock.setSystemTime(at('2027-01-08'));
  await comeBack(page);
  await expect(page.getByTestId('theme')).toContainText('8 January');

  // The same for a link with the date of today, when that day is over.
  await open(page, '?date=2027-01-08');
  await page.clock.setSystemTime(at('2027-01-11'));
  await comeBack(page);
  await expect(page.getByTestId('theme')).toContainText('11 January');
  await expect(page).toHaveURL(/\/puzzles\/day\/$/);
  await expect(status(page)).toContainText(TASK);

  // One that was begun waits for a day and no longer; a day that was asked for stays.
  await button(page, 'Hint').click();
  await page.clock.setSystemTime(at('2027-01-13'));
  await comeBack(page);
  await expect(page.getByTestId('theme')).toContainText('13 January');
  await open(page, '?date=2027-01-02');
  await page.clock.setSystemTime(at('2027-01-14'));
  await comeBack(page);
  await expect(page.getByTestId('theme')).toContainText('2 January');
  await solve(page, isMobile);
  expect(await keptDays(page)).toEqual({ '2027-01-05': 'c', '2027-01-02': 'l' });
});

test("on to today's puzzle: Tai comes into view with it, and the keys go on", async ({
  page,
  isMobile,
}) => {
  await page.setViewportSize(isMobile ? { width: 390, height: 664 } : { width: 1280, height: 800 });
  await begin(page, '2027-01-05');
  await withDays(page, { '2027-01-02': 'l' });
  await page.goto('./en/puzzles/day/?date=2027-01-02');
  await expect(status(page)).toContainText('Solved!');
  const onward = link(page, "Today's puzzle");
  if (isMobile) {
    await page.evaluate(() => window.scrollTo({ top: 300, behavior: 'instant' }));
    const box = (await onward.boundingBox())!;
    await page.touchscreen.tap(box.x + box.width / 2, box.y + box.height / 2);
  } else {
    await onward.focus();
    await page.keyboard.press('Enter');
  }
  await expect(page.getByTestId('theme')).toContainText('5 January');
  await expect(status(page)).toContainText(TASK);
  await expect(status(page)).toBeInViewport({ ratio: 1 });
  if (!isMobile) {
    expect(await page.evaluate(() => document.activeElement === document.body)).toBe(false);
  }
});

test('the first puzzle of all from a link of the day before: the one of today is the beginning', async ({
  page,
  isMobile,
}) => {
  await begin(page, '2027-01-06');
  await open(page, '?date=2027-01-05');
  await solve(page, isMobile);
  await expect(status(page)).toContainText('There is a new puzzle today, and your trail begins');
  await expect(link(page, "Today's puzzle")).toBeVisible();
});

test('the ordinary puzzle that was begun is still there after a look at the one of the day', async ({
  page,
}) => {
  await begin(page, '2026-12-28');
  await page.goto('./en/puzzles/');
  await button(page, 'Hint').click();
  await expect(status(page)).toContainText('Hint:');
  await open(page);
  await switchLanguage(page, 'Русский');
  // The clock of the test hides that the page is loaded again; a change of the language is seen.
  await expect(status(page)).toContainText('Сможете поставить мат');
  const kept = await page.evaluate(
    () => JSON.parse(sessionStorage.getItem('cl.puzzle.v1')!) as { hinted: boolean; row: string[] },
  );
  expect(kept.hinted).toBe(true);
});

test('an earlier day, a date that is none, and the calendar with Back', async ({
  page,
  isMobile,
}) => {
  await begin(page, '2027-01-05');
  await withDays(page, { '2027-01-04': 'c' });
  await page.goto('./en/puzzles/day/#days');
  const calendar = page.getByTestId('calendar');
  await expect(calendar.locator('[aria-current="date"]')).toHaveAccessibleName(
    /^5.January, today, not solved$/,
  );
  await expect(calendar.getByRole('link', { name: /^4.January, solved/ })).toBeVisible();
  // Tomorrow is no link.
  await expect(calendar.getByTestId('month').getByRole('link')).toHaveCount(5);
  await calendar.getByRole('link', { name: /^2.January/ }).click();
  await expect(page).toHaveURL(/day\/\?date=2027-01-02$/);
  await expect(page.getByTestId('theme')).toContainText('2 January');
  await expect(status(page)).toContainText(TASK);
  await solve(page, isMobile);
  await expect(status(page)).toContainText(/The print for 2.January is in your calendar/);
  expect(await keptDays(page)).toEqual({ '2027-01-04': 'c', '2027-01-02': 'l' });
  await expect(trail(page)).toContainText('1 day');
  await expect(link(page, "Today's puzzle")).toBeVisible();
  await page.goBack();
  await expect(calendar.locator('[data-solved="l"]')).toHaveCount(1);
  await expect(page.getByRole('heading', { level: 1 })).toBeFocused();
  await page.goBack();

  for (const date of ['2027-02-30', '2027-01-09', '2020-01-01', 'x']) {
    await page.goto(`./en/puzzles/day/?date=${date}`);
    await expect(page.getByTestId('theme')).toContainText('5 January');
    await expect(page).toHaveURL(/\/puzzles\/day\/$/);
  }
  // A friend further east is a day ahead: that link opens too, from noon on in Almaty.
  await page.clock.setSystemTime(at('2027-01-05', '16:00'));
  await open(page, '?date=2027-01-06');
  await expect(page.getByTestId('theme')).toContainText('6 January');
});

test('a file that does not load: the famous position, and another try', async ({ page }) => {
  await begin(page, '2026-12-28');
  await page.route('**/data/day/0.json', (route) => route.abort(), { times: 2 });
  await page.goto('./en/');
  const board = page.locator('.hero-board');
  await expect(board).not.toHaveAttribute('data-today');
  await expect(board).toContainText('Paul Morphy');
  await board.locator('summary').click();
  await expect(board).toContainText('The queen');
  await page.goto('./en/puzzles/day/');
  await expect(status(page)).toContainText('The puzzle did not load');
  await button(page, 'Retry').click();
  await expect(status(page)).toContainText(TASK);

  // On the home page it is asked for again when the visitor comes back to the tab.
  await withDays(page, { '2026-12-27': 'c' });
  await page.route('**/data/day/0.json', (route) => route.abort(), { times: 1 });
  await page.goto('./en/');
  await expect(board).not.toHaveAttribute('data-today');
  await expect(page.locator('[data-hello]')).toContainText('Tai, a young horse');
  await comeBack(page);
  await expect(board).toHaveAttribute('data-today', 'there');
  await expect(page.locator('[data-hello]')).not.toContainText('Tai, a young horse');
});

test('where nothing can be saved it works, and the calendar says so', async ({
  page,
  isMobile,
}) => {
  await page.addInitScript(() => {
    for (const name of ['localStorage', 'sessionStorage', 'indexedDB']) {
      Object.defineProperty(window, name, {
        get() {
          throw new DOMException('The operation is insecure.', 'SecurityError');
        },
      });
    }
  });
  await begin(page, '2026-12-28');
  await page.goto('./en/');
  await expect(page.locator('.hero-board')).toHaveAttribute('data-today', 'there');
  await open(page);
  await solve(page, isMobile);
  await expect(status(page)).toContainText('Your first print!');
  await page.getByTestId('theme').click();
  await expect(page.getByTestId('calendar')).toContainText('lets the site save nothing');
  await expect(page.getByTestId('calendar').locator('[data-solved="c"]')).toHaveCount(1);
});

test('sharing says what there is to find and not how', async ({ page, isMobile }) => {
  await page.addInitScript(() => {
    const sent: string[] = [];
    Object.assign(window, { sent });
    const share = async ({ text, url }: ShareData) => void sent.push(`shared ${text} ${url}`);
    const writeText = async (text: string) => void sent.push(`copied ${text}`);
    Object.defineProperty(navigator, 'share', { value: share });
    Object.defineProperty(navigator, 'clipboard', { value: { writeText } });
  });
  await begin(page, '2026-12-28');
  await open(page);
  await solve(page, isMobile);
  await button(page, 'Share').click();
  const sent = () => page.evaluate(() => (window as unknown as { sent: string[] }).sent);
  await expect.poll(sent).toHaveLength(1);
  const [text] = await sent();
  expect(text.replaceAll('\u00A0', ' ')).toContain(
    `${isMobile ? 'shared' : 'copied'} Daily puzzle, 28 December: White to move, mate in 2. I got it on the first try. Can you?`,
  );
  expect(text).toMatch(/ http:\/\/[^ ]+\/chess_learn\/en\/puzzles\/day\/\?date=2026-12-28$/);
  const toast = page.getByText('The text and the link are copied');
  await expect(toast).toHaveCount(isMobile ? 0 : 1);
});

test('with the keyboard alone', async ({ page, isMobile }) => {
  test.skip(isMobile, 'a phone has no keyboard');
  await begin(page, '2026-12-28');
  await open(page);
  const move = async (from: string, steps: number) => {
    await square(page, from).locator('[role="button"]').focus();
    await page.keyboard.press('Space');
    await expect(square(page, from).locator('[aria-pressed="true"]')).toHaveCount(1);
    for (let step = 0; step < steps; step++) await page.keyboard.press('ArrowUp');
    await page.keyboard.press('Space');
  };
  await move('e2', 6);
  await expect(status(page)).toContainText('Find the next move.');
  await move('e1', 7);
  await expect(status(page)).toContainText('Your first print!');
  // What leads on is there for the keys as well.
  await link(page, 'Calendar').focus();
  await page.keyboard.press('Enter');
  await expect(page.getByRole('heading', { level: 1 })).toBeFocused();
  // At the first and the last month the arrow that was pressed can do no more: the other one has the
  // focus.
  await page.clock.setSystemTime(at('2027-01-05'));
  await page.goto('./en/');
  await page.goto('./en/puzzles/day/#days');
  await button(page, 'Earlier month').focus();
  await page.keyboard.press('Enter');
  await expect(button(page, 'Later month')).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(button(page, 'Earlier month')).toBeFocused();
});

test("a day ahead, in a friend's link from further east, has its print", async ({
  page,
  isMobile,
}) => {
  await begin(page, '2027-01-05', '16:00');
  await withDays(page, { '2027-01-04': 'c' });
  await open(page, '?date=2027-01-06');
  await solve(page, isMobile);
  await expect(status(page)).toContainText('2 days on the trail');
  await expect(status(page)).not.toContainText('day off');
  await expect(page.getByTestId('day-end').locator('li svg')).toHaveCount(2);
  await link(page, 'Calendar').click();
  await expect(page.getByTestId('month').locator('[data-solved="c"]')).toHaveCount(2);
});

test('the puzzle the site ships for a day is the one on both pages', async ({ page, baseURL }) => {
  const problems = watch(page, baseURL);
  await page.clock.install({ time: at('2027-03-08') });
  await page.goto('./kk/');
  await expect(page.locator('.hero-board')).toHaveAttribute('data-today', 'there');
  const label = await page.locator('[data-hero]').getAttribute('aria-label');
  await page.locator('.today a').click();
  await expect(status(page)).toContainText(/ (жүреді).*\?/s);
  // As many pieces as the home page tells of, once the opponent's move has come to rest.
  await expect
    .poll(async () => (await drawnPieces(page)).replace(/[\d/]/g, '').length)
    .toBe(label!.split(';').length);
  expect(problems).toEqual([]);
});

test('a link to it has its own title and picture in a messenger', async ({ page, request }) => {
  for (const lang of LOCALES) {
    await page.goto(`./${lang}/puzzles/day/`);
    const content = (name: string) =>
      page.locator(`meta[property="${name}"]`).getAttribute('content');
    expect(await content('og:title')).toContain(getDict(lang).day.metaTitle);
    const image = (await content('og:image'))!;
    expect(image).toMatch(new RegExp(`/og-day-${lang}\\.png$`));
    // Whoever hears the picture hears the words that stand on it.
    expect(await content('og:image:alt')).toContain(getDict(lang).day.card);
    const file = await (await request.get(new URL(image).pathname)).body();
    expect([file.readUInt32BE(16), file.readUInt32BE(20)]).toEqual([1200, 630]);
  }
});

test.describe('without scripts', () => {
  test.use({ javaScriptEnabled: false });
  test('the home page has the famous position with its answer', async ({ page }) => {
    await page.goto('./ru/');
    await expect(page.locator('.hero-board .today')).toBeHidden();
    await expect(page.locator('.hero-board')).toContainText('Пол Морфи');
    await expect(page.locator('.hero-board .piece').first()).toBeVisible();
  });
});

test.describe('on every screen', () => {
  for (const lang of LOCALES) {
    test(`nothing Tai says moves the board, and nothing overflows (${lang})`, async ({ page }) => {
      test.slow();
      const { day, puzzles } = getDict(lang);
      await begin(page, '2027-02-10');
      // The longest that is said: a new trail after a long one.
      const long = Array.from({ length: 28 }, (_, i) => {
        const date = `2027-01-${String(i + 1).padStart(2, '0')}`;
        return [date, 'c'] as const;
      });
      await withDays(page, Object.fromEntries(long));
      for (const [width, height] of [
        [320, 568],
        [390, 664],
        [390, 844],
        [844, 390],
        [1280, 800],
      ]) {
        await page.setViewportSize({ width, height });
        await page.evaluate(() => sessionStorage.clear()).catch(() => {});
        await page.goto('./en/about/');
        await page.evaluate(
          (days) => {
            localStorage.setItem('cl.days.v1', days);
            sessionStorage.clear();
          },
          JSON.stringify(Object.fromEntries(long)),
        );
        await open(page, '', lang, puzzles.status.goal.mate(2));
        const top = async () => (await page.getByTestId('board').boundingBox())!.y;
        const before = await top();
        await clickMove(page, 'e2', 'e8');
        await expect(status(page)).toContainText(puzzles.status.goOn);
        await clickMove(page, 'e1', 'e8');
        await expect(status(page)).toContainText(day.status.again(28));
        expect(await top()).toBeCloseTo(before, 0);
        expect(await fitsTheWindow(page)).toBe(true);
        const share = button(page, day.share.button);
        await share.scrollIntoViewIfNeeded();
        await expect(share).toBeInViewport({ ratio: 1 });
        await page.goto(`./${lang}/puzzles/day/#days`);
        await expect(page.getByTestId('month')).toBeVisible();
        expect(await fitsTheWindow(page)).toBe(true);
        await page.goto(`./${lang}/`);
        await expect(page.locator('.hero-board')).toHaveAttribute('data-today', 'there');
        expect(await fitsTheWindow(page)).toBe(true);
      }
    });
  }

  test('the home board stands still while the puzzle of the day comes', async ({ page }) => {
    await begin(page, '2026-12-28');
    let go = () => {};
    const held = new Promise<void>((resolve) => (go = resolve));
    await page.route('**/data/day/0.json', async (route) => {
      await held;
      await route.fallback();
    });
    await page.goto('./ru/', { waitUntil: 'domcontentloaded' });
    const figureOf = page.locator('.hero-board');
    await expect(figureOf).toHaveAttribute('data-today', 'waits');
    await page.evaluate(() => document.fonts.ready);
    // No other position is seen before.
    await expect(figureOf.locator('.piece').first()).toBeHidden();
    const before = await figureOf.boundingBox();
    go();
    await expect(figureOf).toHaveAttribute('data-today', 'there');
    await expect(figureOf.locator('.piece').first()).toBeVisible();
    expect(await figureOf.boundingBox()).toEqual(before);
  });
});
