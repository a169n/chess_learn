import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { DEFAULT_SETTINGS, updateSettings } from '@/storage/settings';
import * as feelings from './taiFeelings';
import { bringToLife as begin, REST_MS, type TaiLifeOptions } from './taiLife';

const PARTS = [
  ...['head', 'near-ear', 'far-ear', 'near-brow', 'far-brow', 'glasses'],
  ...['open', 'arcs', 'squeeze', 'lids', 'lash', 'mouth', 'gasp', 'arm', 'bent', 'gaze'],
  ...['near-eye', 'far-eye', 'near-gem', 'far-gem'],
];
const bringToLife = (svg: SVGSVGElement, options: TaiLifeOptions) =>
  begin(svg, { feelings, ...options });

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
  expect(moved).toEqual(['lids', 'lash', 'lids', 'lash']);
  life.end();
  vi.advanceTimersByTime(60_000);
  expect(moved).toHaveLength(4);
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
  life.react('joy');
  life.look(document.body);
  expect(moved).toEqual([]);
  expect(svg.querySelector<SVGElement>('[data-part="gaze"]')!.style.transform).toBe('');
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

it('that is there anew does not begin with the way that was the last one', () => {
  const ways = [0, 1, 2].map(() => {
    const life = bringToLife(svg, { mood: 'thinking', chance: () => 0 });
    const all = recorded();
    life.settle('pleased');
    life.react('joy');
    life.end();
    return all.join();
  });
  expect(ways[1]).not.toBe(ways[0]);
  expect(ways[2]).not.toBe(ways[1]);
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

const computed = window.getComputedStyle;
/** Everything that is played from now on, with where a part is seen to be in between. */
function playing(places: { [part: string]: string } = {}) {
  const all: { part: string; frames: Keyframe[]; options: KeyframeAnimationOptions }[] = [];
  for (const each of [svg, ...svg.querySelectorAll('g')]) {
    const part = each.getAttribute('data-part') ?? 'body';
    each.animate = ((frames: Keyframe[], options: KeyframeAnimationOptions) => {
      all.push({ part, frames, options });
      return { playState: 'running', cancel: () => {} };
    }) as unknown as typeof each.animate;
  }
  vi.spyOn(window, 'getComputedStyle').mockImplementation((element) => {
    const part = element.getAttribute('data-part');
    return part && places[part]
      ? ({ transform: places[part], opacity: '1' } as CSSStyleDeclaration)
      : computed.call(window, element);
  });
  return all;
}

it('begins the next answer where the last one has got to, and goes on from there', () => {
  const life = bringToLife(svg, { mood: 'thinking', chance: () => 0 });
  const places = { head: 'matrix(1, 0, 0, 1, 3, 5)' };
  const all = playing(places);
  life.settle('worried');
  life.react('alarm');
  // A press: Tai is on the way back, and has not got far when the next move is there.
  life.rest();
  places.head = 'matrix(1, 0, 0, 1, 2, 4)';
  const before = all.length;
  life.settle('sorry');
  life.react('wince');
  const heads = all.slice(before).filter(({ part }) => part === 'head');
  expect(heads).toHaveLength(2);
  // The new answer, and over it what is left of the way back.
  expect(heads[0].options.composite).toBeUndefined();
  expect(heads[1].options).toMatchObject({ composite: 'add', duration: REST_MS });
  expect(heads[1].frames[0].transform).toBe(places.head);
  life.end();
});

it('begins with the mood that is drawn, whoever has drawn it', async () => {
  const life = bringToLife(svg, { mood: 'doubtful', chance: () => 0 });
  const all = playing();
  /** The first place of the ears, which hang by themselves in a mood. */
  const ear = () =>
    all.findLast(({ part, options }) => part === 'near-ear' && !options.composite)!.frames[0]
      .transform;
  life.react('doubt');
  expect(ear()).toContain('rotate(0deg)');
  // Another side is reviewed: a mood is drawn, and nothing is felt.
  life.settle('sorry');
  await Promise.resolve();
  life.react('wince');
  expect(ear()).toContain('rotate(0deg)');
  // With what is felt at once it is the way from the one before.
  life.settle('sly');
  life.react('chance');
  expect(ear()).not.toContain('rotate(0deg)');
  life.end();
});

it('does nothing twice in a row that looks alike, whatever is felt', () => {
  const { REACTIONS } = feelings;
  /** The look of each way, by how long it takes and what moves in it. */
  const lookOf = (feeling: feelings.Feeling, head: string) => {
    for (const [way, reaction] of Object.entries(REACTIONS[feeling])) {
      const { like = `${feeling} ${way}` } = reaction as feelings.Reaction;
      const takes = feelings.reactionTakes(reaction, 'thinking', 'thinking');
      if (JSON.stringify(takes.find(({ part }) => part === 'head')!.frames) === head) return like;
    }
    return 'a small one';
  };
  for (const chance of [0, 0.5, 0.99]) {
    const life = bringToLife(svg, { mood: 'thinking', chance: () => chance });
    let last = '';
    for (const feeling of [
      ...(['doubt', 'not-quite', 'doubt', 'shrug', 'joy', 'nod', 'respect', 'nod', 'joy'] as const),
      ...(['regret', 'not-quite', 'wince', 'comfort', 'pride', 'alarm', 'amazement'] as const),
      ...(['ponder', 'doubt', 'ponder', 'doubt', 'not-quite', 'pride', 'not-quite'] as const),
    ]) {
      const all = playing();
      life.react(feeling);
      const { frames } = all.find(({ part }) => part === 'head')!;
      const written = frames.map(({ offset, transform }) => ({ offset, transform }));
      const look = lookOf(feeling, JSON.stringify(written));
      expect(look).not.toBe('a small one');
      expect(look, feeling).not.toBe(last);
      last = look;
    }
    life.end();
  }
});

it('only blinks where nothing is there to be felt', () => {
  const life = begin(svg, { mood: 'thinking', chance: () => 0 });
  expect(life.react('joy')).toBe(0);
  expect(moved).toEqual([]);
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
