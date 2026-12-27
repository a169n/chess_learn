import { act, render, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, test } from 'vitest';
import { getDict } from '@/i18n';
import { db, DEFAULT_SETTINGS, updateSettings } from '@/storage';
import { HOME_KEY, NEXT_LINK_ID } from './continue';
import { HomeContinue } from './HomeContinue';

const LESSONS = [
  { id: 'the-board', title: 'The board', level: 0 as const },
  { id: 'the-rook', title: 'The rook', level: 1 as const },
];

beforeEach(async () => {
  await db.clear();
  updateSettings(DEFAULT_SETTINGS);
  localStorage.clear();
});
afterEach(() => {
  delete document.documentElement.dataset.continue;
  delete document.documentElement.dataset.course;
  delete document.documentElement.dataset.pastRules;
  document.getElementById(NEXT_LINK_ID)?.remove();
  document.querySelector('[data-skip-rules]')?.remove();
});

async function saveWork() {
  await db.lessons.put({
    lessonId: 'the-board',
    stepIndex: 7,
    completed: true,
    mistakes: 0,
    updatedAt: 1,
  });
  await db.puzzles.saveProfile({ rating: 845, solved: 3, failed: 1, streak: 1, bestStreak: 2 });
  await db.games.put({
    id: 'game 1',
    pgn: '1. e4 *',
    white: 'You',
    black: 'Computer (level 3)',
    result: '1-0',
    source: 'play',
    createdAt: 5,
    meta: { level: 3, learner: 'white' },
  });
}

describe('"Continue" on the home page', () => {
  test('a new visitor sees nothing', async () => {
    // A place kept free for what has been removed since.
    localStorage.setItem(HOME_KEY, '{"count":2,"stage":"begun","lesson":"the-rook"}');
    document.documentElement.dataset.continue = '2';
    document.documentElement.dataset.course = 'begun';
    const { container } = render(<HomeContinue lang="en" lessons={LESSONS} />);
    await waitFor(() => expect(localStorage.getItem(HOME_KEY)).toBeNull());
    expect(container).toBeEmptyDOMElement();
    expect(document.documentElement.dataset.continue).toBeUndefined();
    expect(document.documentElement.dataset.course).toBeUndefined();
  });

  test('the next lesson, the puzzle rating and the last game, each with its address', async () => {
    await saveWork();
    render(<HomeContinue lang="en" lessons={LESSONS} />);
    const link = async (name: RegExp) =>
      (await screen.findByRole('link', { name })).getAttribute('href');
    expect(await link(/Next lesson.*The rook/)).toBe('/en/learn/the-rook/');
    expect(await link(/Puzzles · qulyn.*Your rating: 845/)).toBe('/en/puzzles/');
    expect(await link(/Last game.*You against the computer \(level 3\): won/)).toBe(
      '/en/review/?game=game%201',
    );
  });

  test('it is remembered for the next visit, before which no place is made on the page', async () => {
    await saveWork();
    render(<HomeContinue lang="en" lessons={LESSONS} />);
    await screen.findByText('The rook');
    expect(JSON.parse(localStorage.getItem(HOME_KEY)!)).toEqual({
      count: 3,
      stage: 'begun',
      lesson: 'the-rook',
    });
    // The page was laid out without the place: the board must not change its size now.
    expect(document.documentElement.dataset.continue).toBeUndefined();
  });

  test('a place that was kept free gets its right size', async () => {
    document.documentElement.dataset.continue = '1';
    await saveWork();
    render(<HomeContinue lang="en" lessons={LESSONS} />);
    await screen.findByText('The rook');
    expect(document.documentElement.dataset.continue).toBe('3');
  });

  test('the first button of the page leads on to the next lesson', async () => {
    const link = document.createElement('a');
    link.id = NEXT_LINK_ID;
    document.body.append(link);
    await saveWork();
    render(<HomeContinue lang="en" lessons={LESSONS} />);
    await screen.findByText('The rook');
    expect(document.documentElement.dataset.course).toBe('begun');
    expect(link.getAttribute('href')).toBe('/en/learn/the-rook/');
  });

  test('all lessons done: the page knows it', async () => {
    await saveWork();
    render(<HomeContinue lang="en" lessons={LESSONS.slice(0, 1)} />);
    await screen.findByText(/845/);
    expect(document.documentElement.dataset.course).toBe('done');
  });

  test('the rules are skipped: the page leads to the first lesson after them', async () => {
    updateSettings({ rulesSkipped: true });
    render(<HomeContinue lang="en" lessons={LESSONS} />);
    expect(await screen.findByRole('link', { name: 'Next lesson The rook' })).toHaveAttribute(
      'href',
      '/en/learn/the-rook/',
    );
    expect(document.documentElement.dataset.course).toBe('begun');
  });

  test('who is in the rules can still say that they are known; who is past them is not asked', async () => {
    const page = document.documentElement.dataset;
    const link = document.createElement('a');
    link.dataset.skipRules = 'the-rook';
    document.body.append(link);
    const lessons = [...LESSONS, { id: 'the-fork', title: 'The fork', level: 1 as const }];
    const row = { stepIndex: 1, mistakes: 0 };
    await db.lessons.put({ ...row, lessonId: 'the-rook', completed: true, updatedAt: 1 });
    await db.lessons.put({ ...row, lessonId: 'the-board', completed: false, updatedAt: 2 });
    page.pastRules = '';
    render(<HomeContinue lang="en" lessons={lessons} />);
    await screen.findByText('The board');
    expect(page.course).toBe('begun');
    expect(page.pastRules).toBeUndefined();
    expect(link.getAttribute('href')).toBe('/en/learn/the-fork/');
    expect(link.dataset.skipRules).toBe('the-fork');

    updateSettings({ rulesSkipped: true });
    act(() => void window.dispatchEvent(new Event('pageshow')));
    await screen.findByText('The fork');
    expect(page.pastRules).toBe('');
  });

  test('in Russian', async () => {
    await saveWork();
    render(<HomeContinue lang="ru" lessons={[{ id: 'the-rook', title: 'Ладья', level: 0 }]} />);
    const { continue: words } = getDict('ru').home;
    expect(await screen.findByText(words.rating(845))).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: words.title })).toBeInTheDocument();
  });

  test('a game without names, and a game that is not finished', async () => {
    const game = { id: 'g', pgn: '1. e4 *', white: '', black: '', result: '*', createdAt: 9 };
    await db.games.put({ ...game, source: 'pgn' });
    const { unmount } = render(<HomeContinue lang="en" lessons={LESSONS} />);
    expect(await screen.findByRole('link', { name: 'Last game White – Black' })).toBeVisible();
    unmount();

    localStorage.setItem('cl.play.current', '{"id":"x","level":2,"learner":"black","moves":[]}');
    render(<HomeContinue lang="en" lessons={LESSONS} />);
    const link = await screen.findByRole('link', { name: /Game in progress.*level 2/ });
    expect(link).toHaveAttribute('href', '/en/play/');
    expect(screen.queryByText('Last game')).toBeNull();
  });

  test('it is up to date when the visitor comes back to the page', async () => {
    render(<HomeContinue lang="en" lessons={LESSONS} />);
    await saveWork();
    act(() => {
      window.dispatchEvent(new Event('pageshow'));
    });
    expect(await screen.findByText('The rook')).toBeInTheDocument();
  });
});
