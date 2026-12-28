// The learner's figures on their way: what is seen of them, not only where they arrive.
import { act, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { I18nProvider } from '@/i18n/react';
import type { Trail } from '@/lib/days';
import type { PuzzleProfile } from '@/storage';
import { overtake } from '@/ui';
import { Results } from './Results';
import { createStopwatch } from './stopwatch';

const watch = createStopwatch();
const BEFORE: PuzzleProfile = { rating: 861, solved: 6, failed: 0, streak: 2, bestStreak: 2 };
const AFTER: PuzzleProfile = { rating: 874, solved: 7, failed: 0, streak: 3, bestStreak: 3 };
const LOST: PuzzleProfile = { ...BEFORE, rating: 846, failed: 1, streak: 0 };

function shown(profile: PuzzleProfile, trail: Trail | null = null) {
  return (
    <I18nProvider lang="en">
      <Results profile={profile} watch={watch} solver={null} trail={trail} />
    </I18nProvider>
  );
}
const line = () => screen.getByTestId('stats').querySelector('dl')!;
const rating = () => line().querySelector('dd')!.textContent;
const note = () => line().querySelector('span[aria-hidden]')?.textContent ?? null;

/** What was asked to move, with how long it waits. */
let played: { delay: number; animation: Animation }[];
beforeEach(() => {
  vi.useFakeTimers();
  played = [];
  Element.prototype.animate = function (_, options) {
    const { delay = 0, duration } = options as { delay?: number; duration: number };
    const animation = {
      currentTime: 0,
      playState: 'running',
      effect: { getComputedTiming: () => ({ delay, endTime: delay + duration }) },
      updatePlaybackRate: vi.fn(),
      cancel: vi.fn(),
    } as unknown as Animation;
    played.push({ delay, animation });
    return animation;
  };
});
afterEach(() => {
  overtake();
  vi.useRealTimers();
  delete (Element.prototype as Partial<Element>).animate;
});
const pass = (ms: number) => act(() => vi.advanceTimersByTime(ms));

test('nothing moves in the figures while the board still answers, and then they count', () => {
  const { rerender } = render(shown(BEFORE));
  rerender(shown(AFTER));
  expect(rating()).toBe('861');
  pass(700);
  expect(rating()).toBe('861');
  for (const { delay } of played) expect(delay).toBeGreaterThanOrEqual(800);
  pass(700);
  expect(rating()).toBe('874');
});

test('the change stands beside the rating, for the eyes alone', () => {
  const { rerender } = render(shown(BEFORE));
  rerender(shown(AFTER));
  expect(note()).toBe('+13');
  rerender(shown({ ...AFTER, rating: 874.2 }));
  expect(line().querySelectorAll('span[aria-hidden]')).toHaveLength(1);
});

test('a mistake is counted sooner, and the flame goes out after it', () => {
  const { rerender } = render(shown(BEFORE));
  rerender(shown(LOST));
  expect(note()).toBe('\u221215');
  const [counts, dies] = played.map(({ delay }) => delay);
  expect(counts).toBeGreaterThanOrEqual(600);
  expect(dies).toBeGreaterThan(counts);
});

test('a press brings all of them to their end', () => {
  const { rerender } = render(shown(BEFORE));
  rerender(shown(AFTER));
  pass(100);
  window.dispatchEvent(new Event('pointerdown'));
  expect(rating()).toBe('874');
  // It had not come yet, and does not come any more.
  expect(note()).toBeNull();
  const [, ...others] = played;
  expect(others).toHaveLength(2);
  for (const { delay, animation } of others) {
    expect(animation.currentTime).toBe(delay);
    expect(animation.updatePlaybackRate).toHaveBeenCalledOnce();
  }
  pass(3000);
  expect(rating()).toBe('874');
});

test('at the puzzle of the day the trail stands where the streak is, and no row that never moves', () => {
  const stats = () => screen.getByTestId('stats').textContent;
  const { rerender } = render(shown(BEFORE, { days: 16, best: 16, rested: false }));
  expect(stats()).toContain('On the trail16 days');
  expect(stats()).toContain('Longest trail16 days');
  expect(stats()).not.toMatch(/Streak|Failed|Best streak/);
  expect(screen.getByTestId('stats').querySelector('.lucide-flame')).toBeNull();
  played = [];
  rerender(shown(BEFORE, { days: 17, best: 17, rested: false }));
  expect(played).toHaveLength(1);
  // One that is over is not spoken of; the longest one stays.
  rerender(shown(BEFORE, { days: 0, best: 17, rested: false }));
  expect(screen.queryByTestId('trail')).toBeNull();
  expect(stats()).toContain('Longest trail17 days');
});
