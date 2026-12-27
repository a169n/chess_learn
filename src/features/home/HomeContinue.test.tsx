import { act, render, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, test } from 'vitest';
import { getDict } from '@/i18n';
import { db } from '@/storage';
import { COUNT_KEY } from './continue';
import { HomeContinue } from './HomeContinue';

const LESSONS = [
  { id: 'the-board', title: 'The board' },
  { id: 'the-rook', title: 'The rook' },
];

beforeEach(async () => {
  await db.clear();
  localStorage.clear();
});
afterEach(() => {
  delete document.documentElement.dataset.continue;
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
  });
}

describe('"Continue" on the home page', () => {
  test('a new visitor sees nothing', async () => {
    localStorage.setItem(COUNT_KEY, '2'); // a place kept free for what has been removed since
    const { container } = render(<HomeContinue lang="en" lessons={LESSONS} />);
    await waitFor(() => expect(localStorage.getItem(COUNT_KEY)).toBeNull());
    expect(container).toBeEmptyDOMElement();
    expect(document.documentElement.dataset.continue).toBeUndefined();
  });

  test('the next lesson, the puzzle rating and the last game, each with its address', async () => {
    await saveWork();
    render(<HomeContinue lang="en" lessons={LESSONS} />);
    const link = async (name: RegExp) =>
      (await screen.findByRole('link', { name })).getAttribute('href');
    expect(await link(/Next lesson.*The rook/)).toBe('/en/learn/the-rook/');
    expect(await link(/Puzzles.*Your rating: 845/)).toBe('/en/puzzles/');
    expect(await link(/Last game.*You – Computer \(level 3\), 1–0/)).toBe(
      '/en/review/?game=game%201',
    );
    expect(localStorage.getItem(COUNT_KEY)).toBe('3');
    expect(document.documentElement.dataset.continue).toBe('3');
  });

  test('in Russian', async () => {
    await saveWork();
    render(<HomeContinue lang="ru" lessons={[{ id: 'the-rook', title: 'Ладья' }]} />);
    const { continue: words } = getDict('ru').home;
    expect(await screen.findByText(words.rating(845))).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: words.title })).toBeInTheDocument();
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
