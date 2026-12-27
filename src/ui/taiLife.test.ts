import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { DEFAULT_SETTINGS, updateSettings } from '@/storage/settings';
import { bringToLife } from './taiLife';

const PARTS = [
  ...['head', 'near-ear', 'far-ear', 'near-brow', 'far-brow', 'glasses'],
  ...['open', 'arcs', 'lids', 'mouth', 'arm', 'gaze'],
];
let svg: SVGSVGElement;
/** The parts that have moved, in order. */
let moved: string[];

beforeEach(() => {
  vi.useFakeTimers();
  // Whoever has no IntersectionObserver is taken for someone who sees Tai.
  vi.stubGlobal('IntersectionObserver', undefined);
  updateSettings(DEFAULT_SETTINGS);
  moved = [];
  document.body.innerHTML = `<svg>${PARTS.map((part) => `<g data-part="${part}"></g>`).join('')}</svg>`;
  svg = document.querySelector('svg')!;
  for (const part of [svg, ...svg.querySelectorAll('g')]) {
    part.animate = (() => {
      moved.push(part.getAttribute('data-part') ?? 'body');
      return { playState: 'finished' };
    }) as unknown as typeof part.animate;
  }
});
afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
  updateSettings(DEFAULT_SETTINGS);
});

it('blinks now and then, and stops when it ends', () => {
  const life = bringToLife(svg, { mood: 'thinking', chance: () => 0 });
  vi.advanceTimersByTime(2100);
  expect(moved).toEqual([]);
  vi.advanceTimersByTime(2400);
  expect(moved).toEqual(['lids', 'lids']);
  life.end();
  vi.advanceTimersByTime(60_000);
  expect(moved).toHaveLength(2);
});

it('waits for nothing in a hidden tab, nor where nothing is to move', () => {
  const seen = vi.spyOn(document, 'visibilityState', 'get').mockReturnValue('hidden');
  const life = bringToLife(svg, { mood: 'thinking', chance: () => 0 });
  expect(vi.getTimerCount()).toBe(0);
  seen.mockReturnValue('visible');
  document.dispatchEvent(new Event('visibilitychange'));
  expect(vi.getTimerCount()).toBe(1);
  updateSettings({ animation: 'off' });
  expect(vi.getTimerCount()).toBe(0);
  life.feel('pleased', 'thinking');
  life.look(document.body);
  expect(moved).toEqual([]);
  expect(svg.querySelector<SVGElement>('[data-part="gaze"]')!.style.transform).toBe('');
  life.end();
});

it('is glad in another way each time', () => {
  const life = bringToLife(svg, { mood: 'thinking', chance: () => 0 });
  const ways: string[] = [];
  for (let puzzle = 0; puzzle < 4; puzzle++) {
    moved = [];
    life.feel('pleased', 'thinking', true);
    ways.push(moved.join());
    life.feel('thinking', 'pleased');
  }
  for (let puzzle = 1; puzzle < 4; puzzle++) expect(ways[puzzle]).not.toBe(ways[puzzle - 1]);
  life.end();
});

it('pushes the glasses up once in a long think, and again only after something has happened', () => {
  const life = bringToLife(svg, { mood: 'thinking', chance: () => 0 });
  vi.advanceTimersByTime(60_000);
  expect(moved.filter((part) => part === 'arm')).toHaveLength(1);
  life.notice();
  vi.advanceTimersByTime(60_000);
  expect(moved.filter((part) => part === 'arm')).toHaveLength(2);
  life.end();
});
