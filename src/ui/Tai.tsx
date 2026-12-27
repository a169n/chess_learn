// Tai, the yearling of the site's mark, down to the chest: the coach of the puzzles, who also
// greets on the home page and stands wherever a page has something to say. The same coat, blaze,
// trimmed mane and round glasses as in the mark, a green hoodie, and a ram's horn ornament
// (қошқар мүйіз) on the chest. The head is turned a little to the right, at what Tai says, and the
// face follows how it goes. Tai is decoration: what is said stands in words beside the picture.
//
// Tai blinks, breathes and changes the mood by a movement: taiActs.ts says what moves, taiLife.ts
// plays it on the parts marked with `data-part`. What is drawn here is where every movement ends.
//
// It has no state, so an .astro page can use it without a client directive; LivingTai.astro is the
// one that moves there. The height is given by the class of whoever shows it; the hoodie ends at
// the lower edge, where something should stand.
import { type Ref, useId, useImperativeHandle, useLayoutEffect, useRef } from 'react';
import { cx } from '@/lib/cx';
import styles from './Tai.module.css';
import type { Mood } from './taiActs';
import { bringToLife, type TaiLife } from './taiLife';

export type { Mood } from './taiActs';

// The colours of the mark.
const COAT = '#bd7640';
const NECK = '#98592f';
const SHADE = '#7a4429';
const CREAM = '#f6e7cc';
const MANE = '#5e3221';
const BRUSH = '#96572f';
const LINE = '#2a1c15';
const RIM = '#e0a468';
const LENS = '#fffaf0';

/** The head is large for the shoulders: Tai is young. */
const HEAD = 'translate(-3.3 -1.6) scale(1.1)';

/** The ears go to the sides when Tai is sorry. */
const NEAR_EAR: Partial<Record<Mood, string>> = { sorry: 'rotate(-34 24 19)' };
const FAR_EAR: Partial<Record<Mood, string>> = { sorry: 'rotate(34 43 18)' };

/** The lenses: the far one is a little narrower. */
const NEAR = { cx: 22.4, cy: 31, rx: 8.8, ry: 8.8 };
const FAR = { cx: 44.6, cy: 30.6, rx: 7.8, ry: 8.6 };

/** One of the two horns of the ornament; the other is its reflection. */
const HORN =
  'M0 8V2.5C0-4.5 3.3-7.5 7.2-7.5 10.8-7.5 13-5 13-2 13 .8 11 2.8 8.7 2.8 6.7 2.8 5.2 1.4 5.2-.4';

function Eye({ x, y, size }: { x: number; y: number; size: number }) {
  return (
    <>
      <ellipse cx={x} cy={y} rx={size * 0.94} ry={size} fill={LINE} />
      <circle cx={x + size * 0.34} cy={y - size * 0.4} r={size * 0.36} fill="#fff" />
    </>
  );
}

/** What the glasses show, before their frame is drawn over it. */
function Eyes({ mood }: { mood: Mood }) {
  const id = useId();
  const isGlad = mood === 'pleased';
  return (
    <>
      <g data-part="open" opacity={isGlad ? 0 : undefined}>
        <g data-part="gaze">
          {mood === 'sorry' ? (
            <>
              <Eye x={24} y={32.4} size={5} />
              <Eye x={45.8} y={32} size={4.7} />
            </>
          ) : (
            <>
              <Eye x={24.6} y={30.3} size={5.3} />
              <Eye x={46.2} y={29.9} size={5} />
            </>
          )}
        </g>
      </g>
      {mood === 'thinking' && (
        <g fill={COAT}>
          <path d="M16.9 38q5.5-3.6 11 0a8.8 8.8 0 0 1-11 0z" />
          <path d="M39.9 37.5q4.7-3.6 9.4 0a7.8 8.6 0 0 1-9.4 0z" />
        </g>
      )}
      <g
        data-part="arcs"
        opacity={isGlad ? undefined : 0}
        fill="none"
        stroke={LINE}
        strokeWidth="2.8"
        strokeLinecap="round"
      >
        <path d="M18 33.2c1.2-6 7.9-6 9.1 0" />
        <path d="M41 32.7c1-5.8 6.7-5.8 7.7 0" />
      </g>
      {/* The upper lids wait above the lenses, which cut them off. */}
      <clipPath id={id}>
        <ellipse {...NEAR} />
        <ellipse {...FAR} />
      </clipPath>
      <g clipPath={`url(#${id})`}>
        <g data-part="lids" fill={COAT} stroke={LINE} strokeWidth="2">
          <path d="M11 -4H34V13.6q-11.6 5.4-23 0z" />
          <path d="M35 -4H54V13.2q-9.6 5.2-19 0z" />
        </g>
      </g>
    </>
  );
}

/** Each on its own: they turn round their middles. */
const BROWS: Record<Mood, { near: string; far: string }> = {
  thinking: {
    near: 'M16.9 19.2c2.1-1.8 4.8-2.3 7.3-1.5',
    far: 'M43.8 18.9c1.5-1.3 3.3-1.2 4.6.1',
  },
  pleased: {
    near: 'M16.9 18.4c2.2-2.4 5.1-2.9 7.7-1.6',
    far: 'M43.6 18.7c1.5-1.5 3.5-1.4 4.9.1',
  },
  sorry: {
    near: 'M17.6 20c2.5-.2 4.6-1.3 6.1-3.2',
    far: 'M43.2 16.2c1.2 1.9 2.9 3 5.2 3.3',
  },
};

function Mouth({ mood }: { mood: Mood }) {
  if (mood === 'pleased') {
    return (
      <>
        <path d="M30.3 51.2c4.6 1.5 9.5 1.3 14-.7.2 5-2.8 7.6-6.7 7.7s-7-2.5-7.3-7z" fill={LINE} />
        <path d="M33.4 56.3c1.9-1.8 6.1-2 8.2-.3-2 2.9-6.2 3-8.2.3z" fill="#dd7f6b" />
      </>
    );
  }
  return (
    <path
      d={mood === 'sorry' ? 'M33.4 54.2c2.4-2 6-2.3 8.9-.9' : 'M32.1 53c2.8 2.6 8 2.4 11-1.3'}
      fill="none"
      stroke={LINE}
      strokeWidth="1.9"
      strokeLinecap="round"
    />
  );
}

export interface TaiProps {
  mood: Mood;
  className?: string;
  /** Glad about more than a move: a whole puzzle, a lesson. */
  isMuch?: boolean;
  /** Tai comes with this mood as news, and not as it was left. */
  isNews?: boolean;
  /** What Tai looks at after a long wait. */
  clock?: () => Element | null;
  /** Tells Tai where to look. */
  life?: Ref<Pick<TaiLife, 'look' | 'notice'>>;
}

export function Tai({ mood, className, isMuch = false, isNews = false, clock, life }: TaiProps) {
  const svg = useRef<SVGSVGElement>(null);
  const alive = useRef<TaiLife>(null);
  const felt = useRef<{ mood: Mood | null; isMuch: boolean }>({ mood: null, isMuch: false });
  const clockOf = useRef(clock);

  // The life begins before the first mood is felt, and outlives every mood.
  useLayoutEffect(() => {
    const at = felt.current;
    const own = bringToLife(svg.current!, {
      mood: at.mood ?? 'thinking',
      clock: clockOf.current,
    });
    alive.current = own;
    return () => own.end();
  }, []);
  useLayoutEffect(() => {
    const before = felt.current;
    felt.current = { mood, isMuch };
    if (before.mood === mood && (before.isMuch || !isMuch)) return;
    if (before.mood === null && !isNews) alive.current?.settle(mood);
    // The same mood once more is a larger gladness after a small one.
    else alive.current?.feel(mood, before.mood === mood ? null : before.mood, isMuch);
  }, [mood, isMuch, isNews]);
  useImperativeHandle(life, () => ({
    look: (at) => alive.current?.look(at),
    notice: () => alive.current?.notice(),
  }));

  return (
    <svg
      ref={svg}
      className={cx(styles.tai, className)}
      viewBox="5 0 108 120"
      data-testid="tai"
      data-mood={mood}
      aria-hidden="true"
      focusable="false"
    >
      <g transform="translate(18 2) scale(1.24)">
        {/* The hood, the trimmed mane and the neck, behind the head. */}
        <path d="M6 66C0 52 11 41 33 41s32 11 25 25z" fill="#3f6528" />
        <g transform={HEAD}>
          <path
            d="M13.5 9.3L13.9 11L10.1 11.6L11.3 12.9L7.6 15.6L9.1 16.6L5.6 21.1L7.3 21.9L4.5 27.8L6.2 28.3L4.2 35.4L6 35.7L4.9 43.6L6.8 43.8L6.9 52.2L8.8 52.1L10.4 60.8L22 60L25 15Z"
            fill={BRUSH}
          />
          <path d="M19.5 12C10 15 7 35 12.5 54H22L26 15z" fill={MANE} />
          <path d="M18 15c-5 12-5 27-4.5 43L17 74h33l-3.5-14C44.8 53 44 46 44 40z" fill={NECK} />
          <path
            d="M26.5 45.5c-2.9 4-3.1 8.5-1.3 12.1 2.6 5.3 6.8 8.2 12.2 8.2 4 0 7.4-1.4 9.6-3.8l-2-7z"
            fill={SHADE}
          />
        </g>
        {/* The hoodie, in front of the neck; it reaches below the edge. */}
        <path d="M-6 97C-5.5 82 0 71 10 66.5L33 78l23-11.5C66 71 71.5 82 72 97z" fill="#6f9f3e" />
        <path
          d="M53.8 47.5c0-1.7 1.4-1.9 2.7-1 6.8 5.2 7.8 13.5 3 19.5-6.8 8-16.5 12.5-28 14l1.5-11c10.5-2.5 17.8-9.5 20.8-21.5z"
          fill="#7dac47"
        />
        <path
          d="M11.7 47.5c0-1.7-1.4-1.9-2.7-1-6.8 5.2-7.8 13.5-3 19.5 6.8 8.5 17.8 13.5 30.5 14.5 2.4-4 1.7-8.3-1.8-11.2C22.5 67.5 15 59.5 11.7 47.5z"
          fill="#90be58"
        />
        <g
          transform="translate(33 87.5) scale(.62)"
          fill="none"
          stroke={CREAM}
          strokeWidth="3.4"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d={HORN} />
          <path d={HORN} transform="scale(-1 1)" />
        </g>
        <g transform={HEAD}>
          <g data-part="head">
            {/* The brush of the mane between the ears. */}
            <path
              d="M23.5 17c-1.7-4.5-1.5-8.5.3-12l2.1 1.2L27 2.7l2.4 1.5L30.9.8 33 3 35.1.8l1.5 3.4L39 2.7l1.1 3.5L42.2 5c1.8 3.5 2 7.5.3 12z"
              fill={BRUSH}
            />
            <path
              d="M27.2 14c-1.3-3.2-1.2-5.5 0-7.8l2.1 1.1L31 4.2l2 2 2-2 1.7 3.1 2.1-1.1c1.2 2.3 1.3 4.6 0 7.8z"
              fill={MANE}
            />
            {/* The ears, the head with its blaze, and the tuft over the forehead. */}
            <g transform={FAR_EAR[mood]}>
              <g data-part="far-ear">
                <path
                  d="M39.5 15.5C38.5 9.5 41.5 4.7 47 2.3 52 7.2 52.8 15.5 48.5 24z"
                  fill={COAT}
                />
                <path
                  d="M43.4 13.4c-.2-2.7.9-4.9 3.2-6.4 2.1 2.6 2.3 5.6.6 8.9-1-1.2-2.3-2.1-3.8-2.5z"
                  fill={SHADE}
                />
              </g>
            </g>
            <g transform={NEAR_EAR[mood]}>
              <g data-part="near-ear">
                <path d="M28.5 15.5c.9-6.5-2.7-11.5-9-14.2C14 7 13 16 18 25z" fill={COAT} />
                <path
                  d="M24.8 15c.4-3.9-1.3-7-4.7-9.1-3 3.7-3.2 8-.6 12.6 1.3-1.7 3.2-3 5.3-3.5z"
                  fill={SHADE}
                />
              </g>
            </g>
            <path
              d="M33 11c9 0 14.3 4.3 14.7 12 .2 4.7 0 8 .4 12 .5 5 1.7 9.5 1.7 15-.2 6-5.3 9.8-12 9.8s-11-3-12.2-8.8C24.7 46.5 17.5 44 16.5 36c-.7-5.5.3-9.5.6-14C17.6 14.8 24 11 33 11z"
              fill={COAT}
            />
            <path
              d="M34.5 15.5c.8 3 3.8 4.7 3.9 7.1.1 2.2-1.8 3.4-1.6 7.2.3 5.7 2.2 9.7 5.7 13.7 2.5 2.9 4.9 5 4.8 8.5-.2 4.5-4 7-9.4 7s-9.7-2.5-10.3-7.2c-.4-3.5.8-5.8 2.5-8.6 2.5-4.3 3.1-8.4 2.9-13.9-.2-3.9-2.4-5-2.4-7.2.1-2.4 3-4 3.9-6.6z"
              fill={CREAM}
            />
            <path
              d="M27 12.3C31 9.3 38 9.3 41.8 13c2 2.2 2.2 4.7 1 7-1-1.7-2.2-2.7-3.8-3.3.1 2.8-.9 5.3-3.3 7.3-.3-2.8-1.4-5-3.2-6.5-.7 1.7-1.8 2.8-3.5 3.5.2-1.8-.2-3.3-1-4.5-.9.8-1.9 1.3-3.2 1.5 0-2.3.7-4.3 2.2-5.7z"
              fill={MANE}
            />
            <path
              d="M30.5 13.5c2.2-1.7 5.5-1.6 7.3.2-.5 2.8-.8 5-1.6 7-1-3-2.9-5.5-5.7-7.2z"
              fill={BRUSH}
            />
            {/* The face. */}
            <g data-part="glasses">
              <g fill={LENS} stroke={RIM} strokeWidth="4">
                <ellipse {...FAR} />
                <ellipse {...NEAR} />
              </g>
              <ellipse {...FAR} fill={LENS} />
              <ellipse {...NEAR} fill={LENS} />
              <Eyes mood={mood} />
              <g fill="none" stroke={LINE} strokeWidth="2.4">
                <ellipse {...FAR} />
                <ellipse {...NEAR} />
                <path d="M31 29.1q2.9-2.3 6-.2" />
              </g>
            </g>
            <g fill="none" stroke={LINE} strokeWidth="1.9" strokeLinecap="round">
              <path data-part="near-brow" d={BROWS[mood].near} />
              <path data-part="far-brow" d={BROWS[mood].far} />
            </g>
            <path
              d="M43.3 44.8c1.7.6 2.4 2.3 1.7 4.1-1.8-.2-2.9-1.3-2.7-2.8.1-.7.5-1.2 1-1.3zM31.3 44.8c-1.8.5-2.6 2.3-1.9 4.1 1.8.1 3.1-.9 3-2.5-.1-.8-.5-1.4-1.1-1.6z"
              fill={LINE}
            />
            <g data-part="mouth">
              <Mouth mood={mood} />
            </g>
          </g>
          {/* The arm waits below the edge until the glasses have slipped down. */}
          <g data-part="arm" opacity="0" strokeLinecap="round" fill="none">
            <path d="M5 92C2 76 5 62 13.5 50" stroke="#5a8431" strokeWidth="13.5" />
            <path d="M5 92C2 76 5 62 13.5 50" stroke="#90be58" strokeWidth="11" />
            <path d="M14.6 48.6L17.4 44.4" stroke={COAT} strokeWidth="7.6" />
            <path
              d="M14.8 41.2L22.2 45.4L24.6 38.6Q21.6 35.4 17.6 36.6Z"
              fill="#3a2720"
              stroke="#3a2720"
              strokeWidth="1.6"
              strokeLinejoin="round"
            />
          </g>
        </g>
      </g>
    </svg>
  );
}
