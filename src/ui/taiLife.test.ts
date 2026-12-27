import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { DEFAULT_SETTINGS, updateSettings } from '@/storage/settings';
import { bringToLife } from './taiLife';

const PARTS = [
  ...['head', 'near-ear', 'far-ear', 'near-brow', 'far-brow', 'glasses'],
  ...['open', 'arcs', 'squeeze', 'lids', 'mouth', 'gasp', 'arm', 'gaze'],
  ...['near-eye', 'far-eye', 'near-gem', 'far-gem'],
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

/** What a feeling moved, with all its frames: two ways are never the same. */
function recorded(): string[] {
  const all: string[] = [];
  for (const part of [svg, ...svg.querySelectorAll('g')]) {
    part.animate = ((frames: Keyframe[]) => {
      all.push(`${part.getAttribute('data-part')} ${JSON.stringify(frames)}`);
      return { playState: 'finished', cancel: () => {} };
    }) as unknown as typeof part.animate;
  }
  return all;
}

it('never answers twice in a row in the same way, and the third time only a little', () => {
  for (const chance of [0, 0.4, 0.99]) {
    const life = bringToLife(svg, { mood: 'thinking', chance: () => chance });
    life.settle('worried');
    const ways: string[] = [];
    const lengths: number[] = [];
    for (let error = 0; error < 5; error++) {
      const all = recorded();
      lengths.push(life.react('alarm'));
      ways.push(all.join());
    }
    for (let error = 1; error < 5; error++) expect(ways[error]).not.toBe(ways[error - 1]);
    expect(Math.min(...lengths.slice(0, 2))).toBeGreaterThan(900);
    expect(Math.max(...lengths.slice(2))).toBeLessThan(400);
    // Something else in between, and the next one is a real one again.
    life.react('chance');
    expect(life.react('alarm')).toBeGreaterThan(900);
    life.end();
  }
});

it('comes to rest from wherever it is as soon as something else begins', () => {
  const played: { ms: number; frames: Keyframe[]; cancel: () => void }[] = [];
  const cancel = vi.fn();
  for (const part of [svg, ...svg.querySelectorAll('g')]) {
    part.animate = ((frames: Keyframe[], { duration }: { duration: number }) => {
      played.push({ ms: duration, frames, cancel });
      return { playState: 'running', cancel };
    }) as unknown as typeof part.animate;
  }
  const life = bringToLife(svg, { mood: 'thinking', chance: () => 0 });
  life.settle('worried');
  life.react('alarm');
  const before = played.length;
  life.rest();
  expect(cancel).toHaveBeenCalledTimes(before);
  const rest = played.slice(before);
  expect(rest).toHaveLength(before);
  for (const { ms } of rest) expect(ms).toBeLessThanOrEqual(150);
  // Once is enough.
  life.rest();
  expect(played).toHaveLength(2 * before);
  life.end();
});

it('looks to the other side in the mirror', () => {
  const life = bringToLife(svg, { mood: 'thinking', chance: () => 0 });
  const target = document.createElement('i');
  target.getBoundingClientRect = () => new DOMRect(-300, 0, 10, 10);
  const pupils = svg.querySelector<SVGElement>('[data-part="gaze"]')!;
  life.look(target);
  const straight = pupils.style.transform;
  svg.dataset.faces = 'left';
  life.look(target);
  expect(parseFloat(straight.slice('translate('.length))).toBeLessThan(-3);
  expect(parseFloat(pupils.style.transform.slice('translate('.length))).toBeGreaterThan(-1);
  life.end();
});
