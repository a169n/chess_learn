import { describe, expect, it } from 'vitest';
import {
  ACTS,
  anotherOf,
  CLOCK_AFTER,
  gazeTo,
  GLAD,
  GLASSES_AFTER,
  type Idle,
  moodTakes,
  nextAct,
  SORRY,
  type Take,
} from './taiActs';

/** The moods of a puzzle, which have ways of their own to come. */
const MOODS = ['thinking', 'pleased', 'sorry'] as const;
const VARIANTS = {
  thinking: [undefined],
  pleased: [...GLAD.small, ...GLAD.large],
  sorry: SORRY,
};
const CHANGES = [null, ...MOODS].flatMap((from) =>
  MOODS.filter((to) => to !== from && (from || to !== 'thinking')).flatMap((to) =>
    VARIANTS[to].map((variant) => ({
      name: `${from} to ${to} (${variant})`,
      takes: moodTakes(from, to, variant),
    })),
  ),
);

/** Where a transform takes the middle of the face: the same place when it does nothing. */
function moved(transform: string): { x: number; y: number } {
  let point = { x: 30, y: 30 };
  for (const [, name, inside] of [...transform.matchAll(/(\w+)\(([^)]*)\)/g)].reverse()) {
    const [a, b = name === 'scale' ? a : 0] = inside.split(',').map(parseFloat);
    if (name === 'translate') point = { x: point.x + a, y: point.y + b };
    if (name === 'scale') point = { x: point.x * a, y: point.y * b };
    if (name === 'rotate') {
      const [sin, cos] = [Math.sin((a * Math.PI) / 180), Math.cos((a * Math.PI) / 180)];
      point = { x: point.x * cos - point.y * sin, y: point.x * sin + point.y * cos };
    }
  }
  return point;
}
function isRest(transform: unknown): boolean {
  const { x, y } = moved(String(transform));
  return Math.hypot(x - 30, y - 30) < 1e-9;
}

function onlyMovesAndFades(takes: Take[]): boolean {
  const allowed = new Set(['transform', 'opacity', 'offset', 'easing']);
  return takes.every(({ frames }) =>
    frames.every((frame) => Object.keys(frame).every((key) => allowed.has(key))),
  );
}

describe('a change of mood', () => {
  it.each(CHANGES)('$name ends in the pose that is drawn, within 0.6 s', ({ takes }) => {
    expect(takes.length).toBeGreaterThan(0);
    expect(onlyMovesAndFades(takes)).toBe(true);
    for (const { part, frames, ms, delay = 0 } of takes) {
      expect(ms + delay, part).toBeLessThanOrEqual(600);
      // The eyes that close are not to be seen in the end, wherever they are.
      if ((part === 'open' || part === 'arcs') && ms < 100) continue;
      expect(isRest(frames.at(-1)!.transform), `${part}: ${frames.at(-1)!.transform}`).toBe(true);
    }
  });

  it('begins with the ears where they were', () => {
    const ear = moodTakes('thinking', 'sorry', 'droop').find(({ part }) => part === 'near-ear')!;
    // Drawn hanging by 34 degrees to the left, so 34 to the right is upright.
    expect(ear.frames[0].transform).toContain('rotate(34deg)');
  });

  it('closes the eyes before the arcs are there', () => {
    const takes = moodTakes('thinking', 'pleased', 'nod');
    const closing = takes.find(({ part }) => part === 'open')!;
    const arcs = takes.find(({ part }) => part === 'arcs')!;
    const seen = arcs.frames.find(({ opacity }) => opacity === 1)!.offset! * arcs.ms;
    expect(seen).toBeGreaterThanOrEqual(closing.ms);
  });
});

describe('anotherOf', () => {
  it('never gives the last one again', () => {
    for (const chance of [0, 0.3, 0.6, 0.999]) {
      for (const last of GLAD.large) {
        expect(anotherOf(GLAD.large, last, () => chance)).not.toBe(last);
      }
    }
  });
  it('gives the only one there is', () => {
    expect(anotherOf(['a'], 'a', () => 0.5)).toBe('a');
  });
});

describe('nextAct', () => {
  const idle: Idle = { mood: 'thinking', quiet: 0, done: new Set(), last: null, hasClock: true };
  const drawn =
    (...values: number[]) =>
    () =>
      values.shift() ?? 0;

  it('waits between 2 and 7 seconds', () => {
    expect(nextAct(idle, drawn(0, 0)).after).toBe(2200);
    expect(nextAct(idle, drawn(0.9999, 0)).after).toBe(6500);
  });
  it('mostly blinks', () => {
    expect(nextAct(idle, drawn(0.5, 0.3)).act).toBe('blink');
    expect(nextAct(idle, drawn(0.5, 0.6)).act).toBe('blink-twice');
    expect(nextAct(idle, drawn(0.5, 0.7)).act).toBe('breathe');
    expect(nextAct(idle, drawn(0.5, 0.99)).act).toBe('ponder');
  });
  it('does not turn an ear twice in a row', () => {
    expect(nextAct({ ...idle, last: 'near-ear' }, drawn(0.5, 0.87)).act).toBe('blink');
  });
  it('pushes the glasses up after a long think, and later looks at the clock, once each', () => {
    const long = { ...idle, quiet: GLASSES_AFTER };
    expect(nextAct(long, drawn(0, 0)).act).toBe('glasses');
    const longer = { ...idle, quiet: CLOCK_AFTER, done: new Set(['glasses'] as const) };
    expect(nextAct(longer, drawn(0, 0)).act).toBe('clock');
    expect(nextAct({ ...longer, hasClock: false }, drawn(0, 0)).act).toBe('blink');
    expect(nextAct({ ...longer, done: new Set(['glasses', 'clock']) }, drawn(0, 0)).act).toBe(
      'blink',
    );
  });
  it('does not blink with closed eyes, nor wait for anything when glad', () => {
    for (const chance of [0, 0.5, 0.7, 0.99]) {
      const { act } = nextAct({ ...idle, mood: 'pleased', quiet: 1e6 }, drawn(0, chance));
      expect(['breathe', 'near-ear', 'far-ear']).toContain(act);
    }
  });
});

it('the small things end where they began and only move and fade', () => {
  for (const [act, takes] of Object.entries(ACTS)) {
    expect(onlyMovesAndFades(takes), act).toBe(true);
    for (const { part, frames } of takes) {
      const [first, last] = [frames[0], frames.at(-1)!];
      expect(first.transform, `${act} ${part}`).toBe(last.transform);
    }
  }
});

describe('gazeTo', () => {
  it('leaves the pupils nearly where they are for the bubble, at the right', () => {
    const { x, y } = gazeTo('thinking', 100, -10);
    expect(Math.abs(x)).toBeLessThan(0.5);
    expect(Math.abs(y)).toBeLessThan(0.7);
  });
  it('goes to a board at the left, and to one below', () => {
    expect(gazeTo('thinking', -300, 0)).toEqual({ x: -4.1, y: 0.7 });
    expect(gazeTo('sorry', 0, 200)).toEqual({ x: -1.6, y: 0.5 });
  });
  it('stays within the lens however far it is', () => {
    expect(gazeTo('thinking', -1e6, 1e6)).toEqual(gazeTo('thinking', -1, 1));
    expect(gazeTo('thinking', 0, 0)).toEqual({ x: 0, y: 0 });
  });
});
