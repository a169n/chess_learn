import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { createStopwatch, formatTime } from './stopwatch';

beforeEach(() => {
  vi.useFakeTimers();
});
afterEach(() => {
  vi.useRealTimers();
});

describe('createStopwatch', () => {
  test('counts whole seconds while it runs, and stands still while it does not', () => {
    const watch = createStopwatch();
    expect(watch.seconds()).toBe(0);
    vi.advanceTimersByTime(3000);
    expect(watch.seconds()).toBe(0);
    watch.run(true);
    vi.advanceTimersByTime(1900);
    expect(watch.seconds()).toBe(1);
    watch.run(false);
    vi.advanceTimersByTime(60_000);
    expect(watch.seconds()).toBe(1);
    watch.run(true);
    vi.advanceTimersByTime(100);
    expect(watch.seconds()).toBe(2);
  });

  test('tells a listener once a second, and only while it runs', () => {
    const watch = createStopwatch();
    const heard: number[] = [];
    const stop = watch.subscribe(() => heard.push(watch.seconds()));
    watch.run(true);
    vi.advanceTimersByTime(3500);
    expect(heard).toEqual([1, 2, 3]);
    watch.run(false);
    vi.advanceTimersByTime(5000);
    expect(heard).toEqual([1, 2, 3]);
    watch.run(true);
    stop();
    vi.advanceTimersByTime(5000);
    expect(heard).toEqual([1, 2, 3]);
    expect(vi.getTimerCount()).toBe(0);
  });

  test('begins again with something else to time, and not with the same', () => {
    const watch = createStopwatch();
    const heard = vi.fn();
    watch.subscribe(heard);
    const [first, second] = [{}, {}];
    watch.time(first);
    watch.run(true);
    vi.advanceTimersByTime(2000);
    watch.time(first);
    expect(watch.seconds()).toBe(2);
    heard.mockClear();
    watch.time(second);
    expect(watch.seconds()).toBe(0);
    expect(heard).toHaveBeenCalledTimes(1);
    // It waits to be told to run.
    vi.advanceTimersByTime(2000);
    expect(watch.seconds()).toBe(0);
  });
});

test.each([
  [0, '00:00'],
  [9, '00:09'],
  [75, '01:15'],
  [3599, '59:59'],
  [3600, '1:00:00'],
  [36_061, '10:01:01'],
])('formatTime(%i) is %s', (seconds, text) => {
  expect(formatTime(seconds)).toBe(text);
});
