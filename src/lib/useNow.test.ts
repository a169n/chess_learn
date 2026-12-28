import { act, renderHook } from '@testing-library/react';
import { afterEach, expect, test, vi } from 'vitest';
import { useNow } from './useNow';

afterEach(() => vi.useRealTimers());

test('a new day begins at midnight, also while the page is open', () => {
  vi.useFakeTimers({ now: new Date(2026, 11, 27, 23, 57) });
  const { result, unmount } = renderHook(useNow);
  const day = () => new Date(result.current).getDate();
  act(() => vi.advanceTimersByTime(2 * 60_000));
  expect(day()).toBe(27);
  act(() => vi.advanceTimersByTime(2 * 60_000));
  expect(day()).toBe(28);
  act(() => vi.advanceTimersByTime(24 * 3_600_000));
  expect(day()).toBe(29);
  unmount();
  expect(vi.getTimerCount()).toBe(0);
});
