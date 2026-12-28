import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { trailOf } from '@/lib/days';
import { type TodayOptions, showToday } from './today';

const PIECES = [...'kqrbnp'].flatMap((piece) => [
  `w${piece.toUpperCase()}`,
  `b${piece.toUpperCase()}`,
]);
const OPTIONS: TodayOptions = {
  colors: { blue: { '--board-dark': 'navy' } },
  look: 2,
  sets: { carved: '/carved/wK.webp', kaneo: '/kaneo/wK.svg' },
  files: '/data/day/',
  firstDay: 20815,
  listDays: 1092,
  daysAFile: 28,
  daysKey: 'cl.days.v1',
  homeKey: 'cl.home.v1',
  lang: 'ru',
  words: {
    board: 'Board.',
    toMove: { w: 'White.', b: 'Black.' },
    pieceOn: Object.fromEntries(PIECES.map((code) => [code, `${code} on #`])),
    captions: Array.from({ length: 12 }, (_, month) => `Daily, # of ${month + 1}.`),
    solve: 'Solve',
    look: 'Look',
    waits: ['new 0', 'new 1', 'new 2'],
    done: { one: '# день', few: '# дня', many: '# дней', other: '# дня' },
  },
};
// White has just moved the king to h2: Black is to move, and is at the bottom.
const BLACK = ['b', '8/8/8/8/8/8/k7/6K1 w - - 0 1', 'g1h2 a2a1', 900, '', '8/8/8/8/8/8/k6K/8'];
const WHITE = ['w', '7k/8/8/8/8/8/8/K7 b - - 0 1', 'h8g8 a1a2', 900, '', '6k1/8/8/8/8/8/8/K7'];

let rows: unknown[][] | null;
const settle = () => vi.advanceTimersByTimeAsync(1);
const text = (name: string) => document.querySelector(`[data-day="${name}"]`)!.textContent;
const hello = () => document.querySelector('[data-hello]')!.textContent;
const figure = () => document.querySelector('figure')!;
const pieces = () =>
  [...document.querySelectorAll<HTMLImageElement>('.piece')].map(
    ({ dataset, style }) => `${dataset.piece} ${style.left} ${style.top}`,
  );

beforeEach(() => {
  localStorage.clear();
  vi.useFakeTimers({ now: new Date(2026, 11, 29, 9) });
  rows = Array.from({ length: 28 }, (_, i) => (i === 1 ? BLACK : WHITE));
  vi.stubGlobal('fetch', async () => {
    if (!rows) throw new Error('offline');
    return Response.json(rows);
  });
  document.documentElement.removeAttribute('data-day-solved');
  document.body.innerHTML = `
    <p data-hello>Hello!</p>
    <figure>
      <div data-hero>
        <i class="mark before"></i><i class="mark before"></i><i class="mark after"></i>
        <b class="rank">8</b><b class="file">a</b>
        <img class="piece queen x" data-piece="wQ" src="/carved/wQ.webp">
        <img class="piece x" data-piece="bK" src="/carved/bK.webp">
        <img class="piece x" data-piece="wK" src="/carved/wK.webp">
      </div>
      <a><b data-day="caption"></b><b data-day="turn"></b><b data-day="go"></b></a>
    </figure>`;
});
afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
  document.body.innerHTML = '';
});

test("today's puzzle is on the board, seen from the side of the learner", async () => {
  showToday(OPTIONS, trailOf);
  expect(figure().dataset.today).toBe('waits');
  expect(text('caption')).toBe('Daily, 29 of 12.');
  await settle();
  expect(figure().dataset.today).toBe('there');
  expect(pieces()).toEqual(['bK 87.5% 12.5%', 'wK 0% 12.5%']);
  expect(document.querySelector('.queen, .after')).toBeNull();
  expect(document.querySelector('.piece')!.className).toBe('piece x');
  expect(document.querySelector('.rank')!.textContent).toBe('1');
  expect(document.querySelector('.file')!.textContent).toBe('h');
  expect(text('turn')).toBe('Black.');
  expect(document.querySelector('[data-hero]')!.getAttribute('aria-label')).toBe(
    'Board. Black. bK on a2; wK on h2.',
  );
  // Whoever is here for the first time is greeted.
  expect(hello()).toBe('Hello!');
  expect(text('go')).toBe('Solve');
});

test('without the file the famous position stays', async () => {
  rows = null;
  localStorage.setItem('cl.days.v1', '{"2026-12-28":"c"}');
  showToday(OPTIONS, trailOf);
  await settle();
  expect(hello()).toBe('Hello!');
  expect(figure()).not.toHaveAttribute('data-today');
  expect(pieces()).toHaveLength(3);
});

test('Tai says whether it waits or is done', async () => {
  localStorage.setItem('cl.days.v1', '{"2026-12-27":"c","2026-12-28":"s"}');
  showToday(OPTIONS, trailOf);
  expect(hello()).toBe(`new ${(20815 + 1) % 3}`);
  // The page is come back to when the puzzle is solved.
  localStorage.setItem('cl.days.v1', '{"2026-12-27":"c","2026-12-28":"s","2026-12-29":"c"}');
  window.dispatchEvent(new Event('storage'));
  expect(hello()).toBe('3 дня');
  expect(text('go')).toBe('Look');
  expect(document.documentElement).toHaveAttribute('data-day-solved');
});

test('a page that was open overnight has the new one when it is looked at again', async () => {
  showToday(OPTIONS, trailOf);
  await settle();
  vi.setSystemTime(new Date(2026, 11, 30, 8));
  document.dispatchEvent(new Event('visibilitychange'));
  await settle();
  expect(text('caption')).toBe('Daily, 30 of 12.');
  expect(text('turn')).toBe('White.');
  expect(pieces()).toEqual(['bK 75% 0%', 'wK 0% 87.5%']);
});

test('the board has the colours and the pieces that were chosen', async () => {
  localStorage.setItem(
    'cl.settings.v1',
    JSON.stringify({ boardTheme: 'blue', pieceSet: 'kaneo', look: 2, showCoordinates: false }),
  );
  showToday(OPTIONS, trailOf);
  await settle();
  const board = document.querySelector<HTMLElement>('[data-hero]')!;
  expect(board.style.getPropertyValue('--board-dark')).toBe('navy');
  expect(document.querySelector('.piece')!.getAttribute('src')).toBe('/kaneo/bK.svg');
  expect(document.querySelector('.rank')).toBeNull();
});

test('blocked storage and damaged notes leave the page as it is', async () => {
  localStorage.setItem('cl.days.v1', '{broken');
  localStorage.setItem('cl.settings.v1', 'null');
  showToday(OPTIONS, trailOf);
  await settle();
  expect(figure().dataset.today).toBe('there');
  expect(hello()).toBe('Hello!');
});

test('its text stands alone: that is how it is in the page', async () => {
  const copy = new Function(`return (${showToday})`)() as typeof showToday;
  copy(OPTIONS, trailOf);
  await settle();
  expect(figure().dataset.today).toBe('there');
});
