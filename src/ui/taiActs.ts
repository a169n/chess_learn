// The small things Tai does by the way, as plain figures: which part of the drawing (Tai.tsx) moves
// how, and when it is time for the next one. What Tai does when something happens is in
// taiFeelings.ts. Nothing here knows of a page; taiLife.ts plays it.
//
// Every take ends in the pose the drawing has. Lengths and places are those of the drawing inside
// the head.
import { EASE } from './motion';
import { type Mood, POSES } from './taiMoods';
import { farBrow, farEar, head, lids, nearBrow, nearEar, type Take } from './taiParts';

export type { Mood } from './taiMoods';
export type { Part, Take } from './taiParts';

const at = (offset: number, transform: string, easing?: string): Keyframe =>
  easing ? { offset, transform, easing } : { offset, transform };

/** One of `all`, never the one that was there last. `chance` gives a number from 0 up to 1. */
export function anotherOf<T>(all: readonly T[], last: T | null, chance: () => number): T {
  const others = all.filter((each) => each !== last);
  const from = others.length > 0 ? others : all;
  return from[Math.min(from.length - 1, Math.floor(chance() * from.length))];
}

/* ---------- The small things in between ---------- */

export type Act =
  | 'blink'
  | 'blink-twice'
  | 'breathe'
  | 'near-ear'
  | 'far-ear'
  | 'ponder'
  /** The glasses have slipped down: Tai pushes them up. */
  | 'glasses'
  /** A look at the clock. The eyes do that: `look` in taiLife.ts. */
  | 'clock';

const LID = lids(0);
const DOWN = 25;
const SHUT = lids(DOWN);

/** The lids go down and up again, with the lashes on them; `shut`: from when to when each time. */
function blink(ms: number, shut: [from: number, to: number][]): Take[] {
  const way = 0.2;
  return [
    {
      part: 'lids',
      ms,
      easing: 'linear',
      frames: [
        at(0, LID),
        ...shut.flatMap(([from, to], i) => [
          ...(i > 0 ? [at(from - way * 0.7, LID)] : []),
          at(from, SHUT),
          at(to, SHUT),
          ...(i < shut.length - 1 ? [at(to + way, LID)] : []),
        ]),
        at(1, LID),
      ],
    },
    {
      part: 'lash',
      ms,
      easing: 'step-end',
      frames: [
        { offset: 0, opacity: 0 },
        ...shut.flatMap(([from, to]) => [
          { offset: from - 0.06, opacity: 1 },
          { offset: to + 0.06, opacity: 0 },
        ]),
        { offset: 1, opacity: 0 },
      ],
    },
  ];
}

export const ACTS: Record<Act, Take[]> = {
  blink: blink(190, [[0.35, 0.5]]),
  'blink-twice': blink(430, [
    [0.16, 0.24],
    [0.7, 0.78],
  ]),
  breathe: [
    {
      part: 'body',
      ms: 2800,
      easing: EASE.both,
      frames: [at(0, 'scale(1, 1)'), at(0.42, 'scale(1.004, 1.012)'), at(1, 'scale(1, 1)')],
    },
  ],
  'near-ear': [
    {
      part: 'near-ear',
      ms: 520,
      frames: [
        at(0, nearEar(0)),
        at(0.3, nearEar(-24, 0.64)),
        at(0.62, nearEar(-24, 0.64)),
        at(1, nearEar(0)),
      ],
    },
  ],
  'far-ear': [
    {
      part: 'far-ear',
      ms: 520,
      frames: [
        at(0, farEar(0)),
        at(0.3, farEar(22, 0.64)),
        at(0.62, farEar(22, 0.64)),
        at(1, farEar(0)),
      ],
    },
  ],
  ponder: [
    {
      part: 'near-brow',
      ms: 1300,
      frames: [
        at(0, nearBrow(0)),
        at(0.18, nearBrow(-5, -1.7)),
        at(0.8, nearBrow(-5, -1.7)),
        at(1, nearBrow(0)),
      ],
    },
    {
      part: 'head',
      ms: 1300,
      frames: [
        at(0, head(0)),
        at(0.25, head(-2.4, -0.3)),
        at(0.78, head(-2.4, -0.3)),
        at(1, head(0)),
      ],
    },
  ],
  glasses: [
    {
      part: 'glasses',
      ms: 1500,
      frames: [
        at(0, 'translate(0, 0) rotate(0deg)', 'ease-in'),
        at(0.28, 'translate(-0.6px, 2.6px) rotate(-1.2deg)'),
        at(0.5, 'translate(-0.6px, 2.6px) rotate(-1.2deg)', EASE.settle),
        at(0.62, 'translate(0, -0.7px) rotate(0deg)'),
        at(0.72, 'translate(0, 0) rotate(0deg)'),
        at(1, 'translate(0, 0) rotate(0deg)'),
      ],
    },
    {
      part: 'arm',
      ms: 1500,
      frames: [
        { offset: 0, opacity: 0, transform: 'translate(-4px, 60px)' },
        { offset: 0.2, opacity: 1, transform: 'translate(-4px, 60px)', easing: EASE.settle },
        { offset: 0.48, opacity: 1, transform: 'translate(0, 3.4px)' },
        { offset: 0.5, opacity: 1, transform: 'translate(0, 3.4px)', easing: EASE.settle },
        { offset: 0.62, opacity: 1, transform: 'translate(0, 0)' },
        { offset: 0.7, opacity: 1, transform: 'translate(0, 0)', easing: 'ease-in' },
        { offset: 1, opacity: 1, transform: 'translate(-4px, 60px)' },
      ],
    },
  ],
  clock: [
    {
      part: 'near-brow',
      ms: 1200,
      frames: [
        at(0, nearBrow(0)),
        at(0.15, nearBrow(-4, -1.5)),
        at(0.85, nearBrow(-4, -1.5)),
        at(1, nearBrow(0)),
      ],
    },
    {
      part: 'far-brow',
      ms: 1200,
      frames: [
        at(0, farBrow(0)),
        at(0.15, farBrow(4, -1.5)),
        at(0.85, farBrow(4, -1.5)),
        at(1, farBrow(0)),
      ],
    },
  ],
};

/** A small thing in a mood: lids that are half down have less far to go. */
export function actTakes(act: Act, mood: Mood): Take[] {
  const { lids: down } = POSES[mood];
  if (down === 0) return ACTS[act];
  return ACTS[act].map((take) => {
    if (take.part !== 'lids') return take;
    const frames = take.frames.map((frame) =>
      frame.transform === SHUT ? { ...frame, transform: lids(DOWN - down) } : frame,
    );
    return { ...take, frames };
  });
}

/** After how much quiet, in ms, Tai pushes the glasses up, and looks at the clock. */
export const GLASSES_AFTER = 40_000;
export const CLOCK_AFTER = 90_000;

export interface Idle {
  mood: Mood;
  /** How long nothing has happened, in ms. */
  quiet: number;
  /** What was done in that time. */
  done: ReadonlySet<Act>;
  last: Act | null;
  /** There is a clock to look at. */
  hasClock: boolean;
}

/** The next small thing, and in how many ms. `chance` gives a number from 0 up to 1. */
export function nextAct(
  { mood, quiet, done, last, hasClock }: Idle,
  chance: () => number,
): { act: Act; after: number } {
  const after = Math.round(2200 + 4300 * chance());
  if (mood === 'thinking' && quiet + after >= GLASSES_AFTER && !done.has('glasses')) {
    return { act: 'glasses', after };
  }
  if (hasClock && mood === 'thinking' && quiet + after >= CLOCK_AFTER && !done.has('clock')) {
    return { act: 'clock', after };
  }
  // Closed eyes do not blink.
  const pool: [Act, number][] =
    mood === 'pleased'
      ? [
          ['breathe', 0.6],
          ['near-ear', 0.2],
          ['far-ear', 0.2],
        ]
      : [
          ['blink', 0.52],
          ['blink-twice', 0.12],
          ['breathe', 0.2],
          ['near-ear', 0.07],
          ['far-ear', 0.05],
          ['ponder', 0.04],
        ];
  let rest = chance();
  const act = pool.find(([, share]) => (rest -= share) < 0)?.[0] ?? pool[0][0];
  // An ear that turns twice in a row is a tic. A blink never is.
  return { act: act === last && act !== 'blink' ? pool[0][0] : act, after };
}

/* ---------- The eyes ---------- */

/** The middle of the near lens. Where the pupil is in it is said by the mood. */
const LENS = { x: 22.4, y: 31 };
const REACH = 1.9;

/** How far the pupils go to look at something that is `dx` to the right and `dy` below. */
export function gazeTo(mood: Mood, dx: number, dy: number): { x: number; y: number } {
  const far = Math.hypot(dx, dy);
  if (far === 0) return { x: 0, y: 0 };
  const to = { x: LENS.x + (REACH * dx) / far, y: LENS.y + (REACH * dy) / far };
  const tenth = (n: number) => Math.round(n * 10) / 10 + 0;
  const { near } = POSES[mood];
  return { x: tenth(to.x - near.x), y: tenth(to.y - near.y) };
}
