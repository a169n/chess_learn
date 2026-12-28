import { expect, test, type Page } from '@playwright/test';
import { getDict } from '../src/i18n';
import type { Lang } from '../src/i18n/config';
import { getSureSpeech } from '../src/i18n/sureSpeech';
import {
  boardReady,
  centre,
  clickMove,
  drag,
  fenOf,
  scrollsRoundTai,
  square,
  tapMove,
  underTai,
  watch,
  withSettings,
} from './helpers';

// "Are you sure?" in a game against the computer, with the real engine. The learner's move waits
// 600 ms for a verdict, and on a busy machine that may be too short: here it waits as long as it
// takes (`patient`). That it does wait no longer is tested in src/features/play/AreYouSure.test.tsx.

test.setTimeout(90_000);
const REPLY = 20_000;

/** 1. e4 e5 2. Nf3 Nc6 3. Bc4 Nf6 4. Nc3 Bc5: now 5. Nd4 gives the knight to a pawn. */
const MOVES = 'e2e4 e7e5 g1f3 b8c6 f1c4 g8f6 b1c3 f8c5'.split(' ');
const HERE = 'r1bqk2r/pppp1ppp/2n2n2/2b1p3/2B1P3/2N2N2/PPPP1PPP/R1BQK2R w';
const HANGS = 'r1bqk2r/pppp1ppp/2n2n2/2b1p3/2BNP3/2N5/PPPP1PPP/R1BQK2R b';

/** The question about it, as a game keeps it while it is open. */
const DANGER = {
  kind: 'piece',
  piece: 'n',
  square: 'd4',
  moves: ['e5d4'],
  by: 'p',
  isCheck: false,
  mateIn: 0,
  isMoved: true,
  loss: 'free',
  took: null,
  other: null,
};
const OPEN = { moves: [...MOVES, 'f3d4'], open: { danger: DANGER, way: 0 } };

const textsOf = (lang: Lang) => ({ ...getDict(lang).sure, ...getSureSpeech(lang) });

const SIZES = {
  desktop: [
    [1280, 800],
    [1024, 640],
  ],
  mobile: [
    [320, 568],
    [390, 664],
    [390, 844],
    [667, 375],
    [844, 390],
  ],
};
const sizesFor = (isMobile: boolean) => SIZES[isMobile ? 'mobile' : 'desktop'];

const button = (page: Page, name: string) =>
  page.getByRole('button', { name, exact: true }).first();
const words = (page: Page) => page.getByTestId('sure-words');
const kept = (page: Page) =>
  page.evaluate(() => JSON.parse(localStorage.getItem('cl.play.current') ?? 'null'));

async function patient(page: Page): Promise<void> {
  await page.addInitScript(() => {
    const later = window.setTimeout.bind(window);
    const patience = (ms?: number) => (ms === 600 ? 60_000 : ms);
    Object.assign(window, {
      setTimeout: (work: () => void, ms?: number, ...rest: unknown[]) =>
        later(work, patience(ms), ...rest),
    });
  });
}

/** Opens the page with a game that is under way. */
async function open(page: Page, lang: Lang, game: object = {}, asksSure = true): Promise<void> {
  await patient(page);
  await withSettings(page, { asksSure });
  await page.addInitScript(
    (stored) => {
      // Once: after a reload the game is the one that was played on.
      if (sessionStorage.getItem('begun')) return;
      sessionStorage.setItem('begun', 'yes');
      localStorage.setItem('cl.play.current', JSON.stringify(stored));
    },
    {
      ...{ id: 'sure', level: 1, learner: 'white', evalBar: false, startedAt: 1, hints: 0 },
      moves: MOVES,
      ...game,
    },
  );
  await page.goto(`./${lang}/play/`);
  await boardReady(page);
}

/** By mouse on a computer, by finger on a phone: the board tells them apart. */
const playMove = (page: Page, isMobile: boolean, from: string, to: string) =>
  (isMobile ? tapMove : clickMove)(page, from, to);

const press = async (page: Page, isMobile: boolean, name: string) => {
  if (!isMobile) return button(page, name).click();
  await button(page, name).scrollIntoViewIfNeeded();
  const box = (await button(page, name).boundingBox())!;
  await page.touchscreen.tap(box.x + box.width / 2, box.y + box.height / 2);
};

test('asked and taken back: the game goes on from before the mistake', async ({
  page,
  baseURL,
  isMobile,
}) => {
  const problems = watch(page, baseURL);
  const t = textsOf('ru');
  await open(page, 'ru');
  await playMove(page, isMobile, 'f3', 'd4');
  await expect(words(page)).toBeVisible({ timeout: REPLY });
  expect(t.ask.moved).toContain(await words(page).textContent());
  await expect(page.getByTestId('sure-tai').getByTestId('tai')).toHaveAttribute(
    'data-mood',
    /doubtful|puzzled/,
  );
  // The learner's own move is marked, and nothing says yet where the danger is.
  await expect(square(page, 'd4').locator('[data-tone="hint"]')).toBeAttached();
  const arrows = page.getByTestId('board').locator('[marker-end]');
  await expect(arrows).toHaveCount(0);

  await press(page, isMobile, t.actions.why);
  await expect(words(page)).toHaveText('Пешка возьмёт коня, а взять в ответ нечем.');
  await expect(arrows).toHaveCount(1);

  // The computer waits for as long as it takes.
  await page.waitForTimeout(1200);
  expect(await fenOf(page)).toContain(HANGS);
  await press(page, isMobile, t.actions.back);
  await expect(page.getByTestId('fen')).toContainText(HERE);
  await expect(words(page)).toHaveText(t.after.piece.free[0]);

  // Castling is a good move here: a word of Tai, the reply, and Tai is gone.
  await playMove(page, isMobile, 'e1', 'g1');
  await expect(page.getByTestId('fen')).toContainText(/ w /, { timeout: REPLY });
  await expect(page.getByTestId('sure-tai')).toHaveCount(0);
  expect((await kept(page)).asked).toMatchObject([{ uci: 'f3d4', kind: 'piece', back: true }]);
  expect(problems).toEqual([]);
});

test('asked and left: the computer replies, and the game keeps it', async ({ page, isMobile }) => {
  const t = textsOf('kk');
  await open(page, 'kk');
  await playMove(page, isMobile, 'f3', 'd4');
  await expect(words(page)).toBeVisible({ timeout: REPLY });
  await press(page, isMobile, t.actions.keep);
  await expect(words(page)).toHaveCount(0);
  await expect(page.getByTestId('fen')).toContainText(/ w /, { timeout: REPLY });
  expect(await kept(page)).toMatchObject({ asked: [{ uci: 'f3d4', back: false }] });
  expect((await kept(page)).moves).toHaveLength(MOVES.length + 2);
});

test('never asked while it is switched off, as it is at first', async ({ page, isMobile }) => {
  await page.goto('./en/play/');
  await expect(page.getByRole('switch', { name: getDict('en').sure.setting })).not.toBeChecked();
  await open(page, 'en', {}, false);
  await playMove(page, isMobile, 'f3', 'd4');
  await expect(page.getByTestId('fen')).toContainText(/ w /, { timeout: REPLY });
  await expect(page.getByTestId('tai')).toHaveCount(0);
  expect(await kept(page)).not.toHaveProperty('asked');
});

test('the pieces answer as well, at once', async ({ page, isMobile }) => {
  await open(page, 'en', OPEN);
  await expect(words(page)).toBeVisible();
  // Back to where it came from.
  if (isMobile) await tapMove(page, 'd4', 'f3');
  else await drag(page, 'd4', 'f3');
  await expect(page.getByTestId('fen')).toContainText(HERE);
  await expect(words(page)).toHaveText(getSureSpeech('en').after.piece.free[0]);
});

test('another piece moves in the place of the first one', async ({ page, isMobile }) => {
  await open(page, 'en', OPEN);
  await expect(words(page)).toBeVisible();
  await playMove(page, isMobile, 'd2', 'd3');
  await expect(page.getByRole('button', { name: 'Move 5, White: d3' })).toBeVisible();
  await expect(page.getByTestId('fen')).toContainText(/ w /, { timeout: REPLY });
  expect((await kept(page)).moves[MOVES.length]).toBe('d2d3');
});

test('a press on the piece that has moved picks it up, whatever was picked up before', async ({
  page,
  isMobile,
}) => {
  // The queen on d1 sees d4, where the knight stands.
  await open(page, 'en', {
    moves: 'e2e4 e7e5 g1f3 b8c6 d2d4 e5d4 f1c4 g8f6 f3d4'.split(' '),
    open: { danger: { ...DANGER, moves: ['c6d4'], by: 'n' }, way: 0 },
  });
  await expect(words(page)).toBeVisible();
  const asked = await fenOf(page);
  await playMove(page, isMobile, 'd1', 'd4');
  await page.waitForTimeout(400);
  expect(await fenOf(page)).toBe(asked);
  // The knight is in the hand now.
  const back = await centre(page, 'f3');
  if (isMobile) await page.touchscreen.tap(back.x, back.y);
  else await page.mouse.click(back.x, back.y);
  await expect(page.getByTestId('fen')).not.toContainText(asked.split(' ')[0]);
  expect((await kept(page)).asked).toMatchObject([{ uci: 'f3d4', back: true }]);
});

test('by keyboard: Escape, the answers and the pieces', async ({ page, isMobile }) => {
  test.skip(isMobile, 'a keyboard');
  const t = textsOf('en');
  await open(page, 'en', OPEN);
  await expect(page.getByTestId('status')).toContainText(t.escape);
  // A dialog has the key to itself.
  await button(page, 'Resign').click();
  await page.keyboard.press('Escape');
  await expect(page.getByRole('dialog')).toHaveCount(0);
  await expect(page.getByTestId('fen')).toContainText(HANGS);
  // The focus is where the move by keyboard has left it: it goes back with the piece.
  const piece = (name: string) => square(page, name).locator('[role="button"]');
  await piece('d4').focus();
  await page.keyboard.press('Escape');
  await expect(page.getByTestId('fen')).toContainText(HERE);
  await expect(piece('f3')).toBeFocused();

  // The same move is not asked about again: the bishop goes to a6, where another pawn takes it.
  await piece('c4').focus();
  for (const key of ['Space', 'ArrowLeft', 'ArrowLeft', 'ArrowUp', 'ArrowUp', 'Space']) {
    await page.keyboard.press(key);
  }
  await expect(button(page, t.actions.keep)).toBeVisible({ timeout: REPLY });
  // The focus stays with the piece. While it is in the air Escape only puts it back.
  await expect(piece('a6')).toBeFocused();
  // It is the second one here, and comes with its reason.
  await expect(words(page)).toHaveText('The pawn takes on a6, and nothing can take back.');
  await page.keyboard.press('Space');
  await expect(page.locator('[data-carried-over]')).toBeAttached();
  await page.keyboard.press('Escape');
  await expect(page.locator('[data-carried-over]')).toHaveCount(0);
  await expect(page.getByTestId('fen')).toContainText(/ b /);

  await button(page, t.actions.back).focus();
  await page.keyboard.press('Enter');
  await expect(page.getByTestId('fen')).toContainText(HERE);
  // The button is gone: the keyboard goes on with the piece that has come back.
  await expect(piece('c4')).toBeFocused();
});

test('a question that is open is there again after a reload', async ({ page, isMobile }) => {
  await open(page, 'en');
  await playMove(page, isMobile, 'f3', 'd4');
  await expect(words(page)).toBeVisible({ timeout: REPLY });
  const asked = await words(page).textContent();
  await page.reload();
  await boardReady(page);
  await expect(words(page)).toHaveText(asked!);
  await press(page, isMobile, getDict('en').sure.actions.back);
  await expect(page.getByTestId('fen')).toContainText(HERE);
  expect((await kept(page)).asked).toHaveLength(1);
});

test('it can be switched off from the question', async ({ page, isMobile }) => {
  const t = textsOf('en');
  await open(page, 'en', OPEN);
  await press(page, isMobile, t.actions.off);
  await expect(page.getByText(t.isOff)).toBeVisible();
  await expect(page.getByTestId('fen')).toContainText(/ w /, { timeout: REPLY });
  await page.goto('./en/settings/');
  // (The settings of this test are written before every page: what was saved is read here.)
  await expect(page.getByRole('switch', { name: t.setting })).toBeVisible();
});

test('a stalemate may be taken back; one that is kept is a draw', async ({ page, isMobile }) => {
  const t = textsOf('ru');
  const moves =
    'e2e3 a7a5 d1h5 a8a6 h5a5 h7h5 h2h4 a6h6 a5c7 f7f6 c7d7 e8f7 d7b7 d8d3 b7b8 d3h7 b8c8 f7g6';
  await open(page, 'ru', { moves: moves.split(' ') });
  await playMove(page, isMobile, 'c8', 'e6');
  await expect(words(page)).toBeVisible({ timeout: REPLY });
  expect(t.ask.stalemate).toContain(await words(page).textContent());
  await press(page, isMobile, t.actions.keep);
  const result = page.getByRole('dialog', { name: 'Ничья' });
  await expect(result).toContainText(t.result(1, 0));

  await result.getByRole('link', { name: 'Разобрать партию' }).click();
  await expect(page.getByTestId('asked')).toHaveText(t.review(1, 0), { timeout: 60_000 });
});

test('nothing moves when Tai comes, and nothing is covered', async ({ page, isMobile }) => {
  const boxes = () =>
    page.evaluate(() => {
      const box = (element: Element) => {
        const { left, top, width, height } = element.getBoundingClientRect();
        return [left, top + scrollY, width, height].map(Math.round).join(' ');
      };
      const side = document.querySelector('[data-testid="board-side"]')!;
      const status = side.querySelector('[data-testid="status"]')!.parentElement!;
      return {
        board: box(document.querySelector('[data-testid="board"]')!),
        above: box(document.querySelector('[data-testid="board-above"]')!),
        below: box(document.querySelector('[data-testid="board-below"]')!),
        status: box(status),
        heading: box(side.querySelector('h1')!),
        // Those of the game: the answers stand in the box of the status.
        buttons: [...side.querySelectorAll('button')]
          .filter((each) => !status.contains(each) && !each.closest('ol, table'))
          .slice(-9)
          .map(box),
        page: document.documentElement.scrollHeight,
        wide: document.documentElement.scrollWidth - document.documentElement.clientWidth,
      };
    });
  for (const lang of ['kk', 'ru'] as const) {
    await open(page, lang);
    for (const [width, height] of sizesFor(isMobile)) {
      const what = `${lang}, ${width}x${height}`;
      await page.setViewportSize({ width, height });
      const show = async (game: object) => {
        await page.evaluate((more) => {
          const stored = JSON.parse(localStorage.getItem('cl.play.current')!);
          localStorage.setItem('cl.play.current', JSON.stringify({ ...stored, ...more }));
        }, game);
        await page.reload();
        await boardReady(page);
        await page.evaluate(() => document.fonts.ready);
      };
      // The same number of moves in the list, with the question and without.
      await show({ moves: [...MOVES, 'e1g1'], open: undefined, learner: 'black' });
      await expect(words(page)).toHaveCount(0);
      const before = await boxes();
      await show({ ...OPEN, learner: 'white' });
      await expect(words(page)).toBeVisible();
      expect(await boxes(), what).toEqual({
        ...before,
        // Black is at the bottom there: only the names change their places.
        above: before.above,
        below: before.below,
      });
      const tai = page.getByTestId('sure-tai');
      await expect.poll(() => underTai(tai), what).toEqual([]);
      expect(before.wide, what).toBe(0);
    }
  }
});

test('every text of Tai fits into its place', async ({ page, isMobile }) => {
  for (const lang of ['kk', 'ru', 'en'] as const) {
    const t = textsOf(lang);
    const all = [
      ...Object.values(t.ask).flat(),
      ...Object.values(t.ask.defence),
      ...(['q', 'r', 'b', 'n'] as const).flatMap((piece) => [
        ...(['k', 'q', 'r', 'b', 'n', 'p'] as const).flatMap((by) =>
          Object.values(t.why.piece)
            .flat()
            .map((say) => say({ by, piece, own: 'b', square: 'e5', took: 'p' })),
        ),
        t.why.forkByCheck('b', piece),
        ...(['q', 'r', 'b', 'n'] as const).map((other) => t.why.fork('b', piece, other)),
      ]),
      ...[t.why.forkOfTwo, t.why.mateNext, t.why.mateLater, t.why.queening, t.why.stalemate],
      ...Object.values(t.after.piece).flat(),
      ...[t.after.fork, t.after.mate, t.after.queening, t.after.stalemate],
      ...[...t.good, t.least, t.last],
    ].filter((text) => typeof text === 'string');
    await open(page, lang, OPEN);
    for (const [width, height] of [...sizesFor(isMobile), ...(isMobile ? [[568, 320]] : [])]) {
      await page.setViewportSize({ width, height });
      await expect(words(page)).toBeVisible();
      await page.evaluate(() => document.fonts.ready);
      const tooLarge = await words(page).evaluate((place, texts) => {
        const line = place.querySelector('span')!;
        const [own, room] = [line.textContent, place.getBoundingClientRect()];
        const found = texts.filter((text) => {
          line.textContent = text;
          const box = line.getBoundingClientRect();
          return box.height > room.height + 1 || box.right > room.right + 1;
        });
        line.textContent = own;
        return found;
      }, all);
      expect(tooLarge, `${lang}, ${width}x${height}`).toEqual([]);
      // The three answers in one line, whole.
      const answers = await page
        .getByTestId('status')
        .locator('..')
        .getByRole('button')
        .evaluateAll((buttons) =>
          buttons.map((each) => {
            const { left, right, height } = each.getBoundingClientRect();
            const box = each.parentElement!.getBoundingClientRect();
            const isWhole = each.scrollWidth <= each.clientWidth && right <= box.right;
            return isWhole && left >= box.left && height >= (innerWidth < 900 ? 44 : 32);
          }),
        );
      expect(answers, `${lang}, ${width}x${height}`).toEqual([true, true, true]);
      expect(await scrollsRoundTai(page.getByTestId('sure-tai'))).toBe(0);
    }
  }
});

test('the switch before a game is the one of the settings, and Start is in view', async ({
  page,
  isMobile,
}) => {
  const name = getDict('ru').sure.setting;
  await page.goto('./ru/play/');
  await page.getByText(name, { exact: true }).click();
  await expect(page.getByRole('switch', { name })).toBeChecked();
  await page.goto('./ru/settings/');
  await expect(page.getByRole('switch', { name })).toBeChecked();
  for (const lang of ['ru', 'kk'] as const) {
    for (const [width, height] of sizesFor(isMobile)) {
      await page.setViewportSize({ width, height });
      await page.goto(`./${lang}/play/`);
      const start = button(page, getDict(lang).play.setup.start);
      await expect(start, `${lang}, ${width}x${height}`).toBeInViewport({ ratio: 1 });
      // The switch is seen without scrolling on every phone of today, and nobody has to look for it.
      if (height < 640 && width < 560) continue;
      const label = page.getByText(getDict(lang).sure.setting, { exact: true });
      const [seen, foot] = [(await label.boundingBox())!, (await start.boundingBox())!];
      if (width < 560) {
        expect(seen.y + seen.height / 2, `${lang}, ${width}x${height}`).toBeLessThan(foot.y - 12);
      }
    }
  }
});

test('what the Tab key comes to before a game is not under the button', async ({
  page,
  isMobile,
}) => {
  test.skip(isMobile, 'a keyboard');
  for (const [width, height] of [
    [390, 664],
    [700, 600],
  ]) {
    await page.setViewportSize({ width, height });
    await page.goto('./ru/play/');
    await page.getByRole('radio').first().focus();
    for (let stop = 0; stop < 4; stop += 1) {
      const covered = await page.evaluate(() => {
        const { left, right, top, bottom } = document.activeElement!.getBoundingClientRect();
        const foot = document.querySelector('button[type="submit"]')!.parentElement!;
        const isStart = foot.contains(document.activeElement);
        return !isStart && left < right && top >= 0
          ? Math.max(0, bottom - foot.getBoundingClientRect().top)
          : 0;
      });
      expect(covered, `${width}x${height}, stop ${stop}`).toBe(0);
      await page.keyboard.press('Tab');
    }
  }
});
