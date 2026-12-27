// What Tai does, as plain figures: which part of the drawing (Tai.tsx) moves how, and when it is
// time for the next small thing. Nothing here knows of a page; taiLife.ts plays it.
//
// Every take ends in the pose the drawing has. A change of mood is drawn at once, and the takes
// begin with each part where it was in the mood before. Lengths and places are those of the
// drawing inside the head.
import { EASE } from './motion';

/** How Tai feels. */
export type Mood = 'thinking' | 'pleased' | 'sorry';

export type Part =
  | 'body'
  | 'head'
  | 'near-ear'
  | 'far-ear'
  | 'near-brow'
  | 'far-brow'
  | 'glasses'
  | 'open'
  | 'arcs'
  | 'lids'
  | 'mouth'
  | 'arm';

export interface Take {
  part: Part;
  frames: Keyframe[];
  ms: number;
  delay?: number;
  easing?: string;
}

/** Turns, and stretches, a part round a point of the drawing. */
function round(x: number, y: number, turn: number, sx = 1, sy = 1): string {
  return `translate(${x}px, ${y}px) rotate(${turn}deg) scale(${sx}, ${sy}) translate(${-x}px, ${-y}px)`;
}
const nearEar = (turn: number, sx = 1) => round(24, 19, turn, sx);
const farEar = (turn: number, sx = 1) => round(43, 18, turn, sx);
const head = (turn: number, x = 0, y = 0) => `translate(${x}px, ${y}px) ${round(33, 60, turn)}`;
const nearBrow = (turn: number, y = 0) => `translate(0, ${y}px) ${round(20.6, 18.2, turn)}`;
const farBrow = (turn: number, y = 0) => `translate(0, ${y}px) ${round(46, 18.6, turn)}`;
const eyes = (sy: number) => round(33, 32, 0, 1, sy);
const mouth = (sx: number, sy: number) => round(37, 52, 0, sx, sy);

const at = (offset: number, transform: string, easing?: string): Keyframe =>
  easing ? { offset, transform, easing } : { offset, transform };

/* ---------- The moods ---------- */

/** How each mood holds the parts that turn, in degrees; the brows also in their height. */
const POSE: Record<Mood, { ears: number; near: number; far: number; brows: number }> = {
  thinking: { ears: 0, near: -11.6, far: 1.2, brows: 0 },
  pleased: { ears: 0, near: -11.7, far: 1.2, brows: -0.7 },
  sorry: { ears: 34, near: -27.7, far: 32.4, brows: -0.3 },
};

/** The ways to be glad: small ones for a move, larger ones for a whole puzzle. */
export const GLAD = {
  small: ['nod', 'ears', 'brows'],
  large: ['tilt', 'hop', 'proud', 'nods'],
} as const;
export type Glad = (typeof GLAD)['small' | 'large'][number];
const GLAD_TAKES: Record<Glad, Take[]> = {
  nod: [
    { part: 'head', ms: 300, frames: [at(0, head(0)), at(0.4, head(2.2, 0.4, 2)), at(1, head(0))] },
  ],
  ears: [
    {
      part: 'near-ear',
      ms: 320,
      delay: 60,
      frames: [at(0, nearEar(0)), at(0.4, nearEar(-13)), at(0.75, nearEar(5)), at(1, nearEar(0))],
    },
    {
      part: 'far-ear',
      ms: 320,
      delay: 140,
      frames: [at(0, farEar(0)), at(0.4, farEar(12)), at(0.75, farEar(-4)), at(1, farEar(0))],
    },
  ],
  brows: [
    {
      part: 'near-brow',
      ms: 340,
      frames: [at(0, nearBrow(0)), at(0.4, nearBrow(-4, -2)), at(1, nearBrow(0))],
    },
    {
      part: 'far-brow',
      ms: 340,
      frames: [at(0, farBrow(0)), at(0.4, farBrow(4, -2)), at(1, farBrow(0))],
    },
    {
      part: 'head',
      ms: 280,
      delay: 40,
      frames: [at(0, head(0)), at(0.4, head(0, 0, 1.2)), at(1, head(0))],
    },
  ],
  tilt: [
    {
      part: 'head',
      ms: 460,
      frames: [at(0, head(0)), at(0.35, head(-6, -0.6)), at(0.6, head(-6, -0.6)), at(1, head(0))],
    },
    {
      part: 'far-ear',
      ms: 300,
      delay: 120,
      frames: [at(0, farEar(0)), at(0.45, farEar(10)), at(1, farEar(0))],
    },
  ],
  hop: [
    {
      part: 'head',
      ms: 420,
      frames: [
        at(0, head(0)),
        at(0.2, head(0, 0, 1.4)),
        at(0.5, head(0, 0, -3)),
        at(0.8, head(0, 0, 0.7)),
        at(1, head(0)),
      ],
    },
    // The glasses come down a moment later than the head.
    {
      part: 'glasses',
      ms: 420,
      delay: 50,
      frames: [
        at(0, 'translate(0, 0)'),
        at(0.5, 'translate(0, -1.3px)'),
        at(0.8, 'translate(0, 0.5px)'),
        at(1, 'translate(0, 0)'),
      ],
    },
  ],
  proud: [
    {
      part: 'head',
      ms: 600,
      frames: [
        at(0, head(0)),
        at(0.35, head(-3, -0.6, -2)),
        at(0.7, head(-3, -0.6, -2)),
        at(1, head(0)),
      ],
    },
    {
      part: 'near-ear',
      ms: 380,
      delay: 60,
      frames: [at(0, nearEar(0)), at(0.4, nearEar(8)), at(1, nearEar(0))],
    },
    {
      part: 'far-ear',
      ms: 380,
      delay: 60,
      frames: [at(0, farEar(0)), at(0.4, farEar(-8)), at(1, farEar(0))],
    },
  ],
  nods: [
    {
      part: 'head',
      ms: 520,
      frames: [
        at(0, head(0)),
        at(0.25, head(2.2, 0.4, 2)),
        at(0.5, head(0, 0, -0.3)),
        at(0.72, head(1.4, 0.2, 1.3)),
        at(1, head(0)),
      ],
    },
  ],
};

export const SORRY = ['droop', 'one-by-one', 'shake'] as const;
export type Sorry = (typeof SORRY)[number];

export type Variant = Glad | Sorry;

/** The change from one mood to another, or into the first one (`from` null). */
export function moodTakes(from: Mood | null, to: Mood, variant?: Variant): Take[] {
  const takes: Take[] = [];
  const was = POSE[from ?? 'thinking'];
  const is = POSE[to];
  const ears = was.ears - is.ears;
  const lag = variant === 'one-by-one' ? 110 : 0;
  // The ears hang to the sides: the near one to the left, the far one to the right.
  if (ears !== 0) {
    const over = -Math.sign(ears) * 5;
    takes.push(
      {
        part: 'near-ear',
        ms: 260,
        frames: [at(0, nearEar(-ears)), at(0.7, nearEar(-over)), at(1, nearEar(0))],
      },
      {
        part: 'far-ear',
        ms: 260,
        delay: lag,
        frames: [at(0, farEar(ears)), at(0.7, farEar(over)), at(1, farEar(0))],
      },
    );
  } else if (to === 'pleased' && variant !== 'ears' && variant !== 'proud') {
    takes.push(
      {
        part: 'near-ear',
        ms: 260,
        frames: [at(0, nearEar(-6)), at(0.5, nearEar(6)), at(1, nearEar(0))],
      },
      {
        part: 'far-ear',
        ms: 260,
        frames: [at(0, farEar(6)), at(0.5, farEar(-6)), at(1, farEar(0))],
      },
    );
  }
  if (from !== null && variant !== 'brows') {
    const lift = was.brows - is.brows;
    takes.push(
      {
        part: 'near-brow',
        ms: 200,
        frames: [at(0, nearBrow(was.near - is.near, lift)), at(1, nearBrow(0))],
      },
      {
        part: 'far-brow',
        ms: 200,
        frames: [at(0, farBrow(was.far - is.far, lift)), at(1, farBrow(0))],
      },
    );
  }
  if (from !== null && (from === 'pleased') !== (to === 'pleased')) {
    // The eyes close to arcs, or the arcs open to eyes: one is gone before the other is there.
    const [closes, opens] =
      to === 'pleased' ? (['open', 'arcs'] as const) : (['arcs', 'open'] as const);
    takes.push(
      {
        part: closes,
        ms: 90,
        easing: 'ease-in',
        frames: [
          { opacity: 1, transform: eyes(1) },
          { opacity: 1, transform: eyes(0.15) },
        ],
      },
      {
        part: opens,
        ms: 240,
        frames: [
          { offset: 0, opacity: 0, transform: eyes(0.2) },
          { offset: 0.37, opacity: 0, transform: eyes(0.2) },
          { offset: 0.38, opacity: 1, transform: eyes(0.3) },
          { offset: 0.75, opacity: 1, transform: eyes(1.08) },
          { offset: 1, opacity: 1, transform: eyes(1) },
        ],
      },
    );
  }
  if (from !== null) {
    takes.push({
      part: 'mouth',
      ms: 220,
      frames: [at(0, mouth(0.85, 0.35)), at(0.65, mouth(1.04, 1.08)), at(1, mouth(1, 1))],
    });
  }
  if (to === 'pleased' && variant && variant in GLAD_TAKES)
    takes.push(...GLAD_TAKES[variant as Glad]);
  if (to === 'sorry') {
    takes.push(
      variant === 'shake'
        ? {
            part: 'head',
            ms: 320,
            frames: [
              at(0, head(0)),
              at(0.25, head(-1.2, -1.3)),
              at(0.6, head(1, 1.1)),
              at(1, head(0)),
            ],
          }
        : {
            part: 'head',
            ms: 320,
            frames: [at(0, head(0)), at(0.45, head(1.2, 0, 1.6)), at(1, head(0))],
          },
    );
  }
  return takes;
}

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

const LID = 'translate(0, 0)';
const SHUT = 'translate(0, 20px)';

export const ACTS: Record<Act, Take[]> = {
  blink: [
    {
      part: 'lids',
      ms: 190,
      easing: 'linear',
      frames: [at(0, LID), at(0.35, SHUT), at(0.5, SHUT), at(1, LID)],
    },
  ],
  'blink-twice': [
    {
      part: 'lids',
      ms: 430,
      easing: 'linear',
      frames: [
        at(0, LID),
        at(0.16, SHUT),
        at(0.24, SHUT),
        at(0.44, LID),
        at(0.56, LID),
        at(0.7, SHUT),
        at(0.78, SHUT),
        at(1, LID),
      ],
    },
  ],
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

/** The middle of the near lens, and where the pupil is in it when Tai looks at the bubble. */
const LENS = { x: 22.4, y: 31 };
const PUPIL: Record<Mood, { x: number; y: number }> = {
  thinking: { x: 24.6, y: 30.3 },
  pleased: { x: 24.6, y: 30.3 },
  sorry: { x: 24, y: 32.4 },
};
const REACH = 1.9;

/** How far the pupils go to look at something that is `dx` to the right and `dy` below. */
export function gazeTo(mood: Mood, dx: number, dy: number): { x: number; y: number } {
  const far = Math.hypot(dx, dy);
  if (far === 0) return { x: 0, y: 0 };
  const to = { x: LENS.x + (REACH * dx) / far, y: LENS.y + (REACH * dy) / far };
  const tenth = (n: number) => Math.round(n * 10) / 10 + 0;
  return { x: tenth(to.x - PUPIL[mood].x), y: tenth(to.y - PUPIL[mood].y) };
}
