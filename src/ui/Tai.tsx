// Tai, the yearling of the site's mark, down to the chest: the coach of the puzzles, who also
// greets on the home page and stands wherever a page has something to say. The same coat, blaze,
// trimmed mane and round glasses as in the mark, a green hoodie, and a ram's horn ornament
// (қошқар мүйіз) on the chest. The head is turned a little to the right, at what Tai says, and the
// face follows how it goes. Tai is decoration: what is said stands in words beside the picture.
//
// Tai blinks and breathes (taiActs.ts), and feels what happens (taiFeelings.ts); taiLife.ts plays it
// on the parts marked with `data-part`. What is drawn here is where every movement ends.
//
// It has no state, so an .astro page can use it without a client directive; LivingTai.astro is the
// one that moves there. The height is given by the class of whoever shows it; the hoodie ends at
// the lower edge, where something should stand.
import { type Ref, useId, useImperativeHandle, useLayoutEffect, useRef } from 'react';
import { cx } from '@/lib/cx';
import styles from './Tai.module.css';
import * as feelings from './taiFeelings';
import { bringToLife, type TaiLife } from './taiLife';
import { GEMS, type Mood, POSES } from './taiMoods';

export type { Mood } from './taiMoods';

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

/** The sleeve of the arm that is bent. */
const BENT = 'M14 134C15 104 13 86 9 72C5 60 2 52 6 43C9 36 14 31 20 28';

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
  const { near, far, lids, isGlad, isPondering } = POSES[mood];
  return (
    <>
      <g data-part="open" opacity={isGlad ? 0 : undefined}>
        <g data-part="gaze">
          <g data-part="near-eye">
            <Eye {...near} />
          </g>
          <g data-part="far-eye">
            <Eye {...far} />
          </g>
        </g>
      </g>
      {isPondering && (
        <g fill={COAT}>
          <path d="M16.9 38q5.5-3.6 11 0a8.8 8.8 0 0 1-11 0z" />
          <path d="M39.9 37.5q4.7-3.6 9.4 0a7.8 8.6 0 0 1-9.4 0z" />
        </g>
      )}
      <g fill="none" stroke={LINE} strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round">
        <g data-part="arcs" opacity={isGlad ? undefined : 0}>
          <path d="M18 33.2c1.2-6 7.9-6 9.1 0" />
          <path d="M41 32.7c1-5.8 6.7-5.8 7.7 0" />
        </g>
        {/* Shut tight, for a moment (taiFeelings.ts). */}
        <g data-part="squeeze" opacity="0">
          <path d="M18.4 27.2L26.6 31.2L18.4 35" />
          <path d="M48.4 26.8L41.2 30.8L48.4 34.6" />
        </g>
      </g>
      {/* What sparkles is mirrored in the glasses. */}
      <g opacity={mood === 'amazed' ? undefined : 0} data-part="near-gem">
        <Gem {...GEMS.near} />
      </g>
      <g opacity={mood === 'amazed' ? undefined : 0} data-part="far-gem">
        <Gem {...GEMS.far} />
      </g>
      {/* The upper lids wait above the lenses, which cut them off. */}
      <clipPath id={id}>
        <ellipse {...NEAR} />
        <ellipse {...FAR} />
      </clipPath>
      <g clipPath={`url(#${id})`}>
        <g transform={lids ? `translate(0 ${lids})` : undefined}>
          <g data-part="lids" fill={COAT} stroke={LINE} strokeWidth="2">
            <path d="M11 -14H34V13.6q-11.6 5.4-23 0z" />
            <path d="M35 -14H54V13.2q-9.6 5.2-19 0z" />
            {/* The lashes, which are seen while the eyes are shut. */}
            <g data-part="lash" opacity="0" fill="none" strokeWidth="2.8" strokeLinecap="round">
              <path d="M17.7 5.6c1.5 5.2 7.9 5.2 9.4 0" />
              <path d="M40.5 5.3c1.3 5 6.9 5 8.2 0" />
            </g>
          </g>
        </g>
      </g>
    </>
  );
}

/** The end of an arm: what looks out of the sleeve. */
function Hoof() {
  return (
    <>
      <path d="M14.6 48.6L17.4 44.4" stroke={COAT} strokeWidth="7.6" />
      <path
        d="M14.8 41.2L22.2 45.4L24.6 38.6Q21.6 35.4 17.6 36.6Z"
        fill="#3a2720"
        stroke="#3a2720"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
    </>
  );
}

function Gem({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <path
        d="M-1.8 -2.6H1.8L3.6 -.6L0 3.4L-3.6 -.6z"
        fill="#19b9a6"
        stroke="#fff"
        strokeWidth="0.9"
        strokeLinejoin="round"
      />
      <path d="M-1.4 -2L0 -.6L-3 -.6z" fill="#fff" opacity="0.75" />
    </g>
  );
}

interface BrowPaths {
  near: string;
  far: string;
}

/** Each on its own: they turn round their middles. The other moods turn those of `thinking`. */
const BROWS: { [mood in Mood]?: BrowPaths } & { thinking: BrowPaths } = {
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

function Brows({ mood }: { mood: Mood }) {
  const own = BROWS[mood];
  const { near, far } = own ?? BROWS.thinking;
  const [nearTurn, nearY, farTurn, farY] = POSES[mood].brows;
  return (
    <g fill="none" stroke={LINE} strokeWidth="1.9" strokeLinecap="round">
      <g transform={own ? undefined : `translate(0 ${nearY}) rotate(${nearTurn} 20.6 18.2)`}>
        <path data-part="near-brow" d={near} />
      </g>
      <g transform={own ? undefined : `translate(0 ${farY}) rotate(${farTurn} 46 18.6)`}>
        <path data-part="far-brow" d={far} />
      </g>
    </g>
  );
}

function Mouth({ mood }: { mood: Mood }) {
  const { mouth, isOpen } = POSES[mood];
  if (!isOpen) {
    return <path d={mouth} fill="none" stroke={LINE} strokeWidth="1.9" strokeLinecap="round" />;
  }
  return (
    <>
      <path d={mouth} fill={LINE} />
      {mood === 'pleased' ? (
        <path d="M33.4 56.3c1.9-1.8 6.1-2 8.2-.3-2 2.9-6.2 3-8.2.3z" fill="#dd7f6b" />
      ) : (
        <path d="M34.6 56.1c1.5-1.4 4.4-1.5 6-.2-1.5 2.4-4.5 2.4-6 .2z" fill="#dd7f6b" />
      )}
    </>
  );
}

export interface TaiProps {
  mood: Mood;
  className?: string;
  /** What Tai looks at after a long wait. */
  clock?: () => Element | null;
  /**
   * Tells Tai where to look, and with `react` what to do about something. A change of the mood is
   * only drawn: useTaiMoment.ts has the rest.
   */
  life?: Ref<TaiCues>;
  /** Tai stands at the right of what is spoken of, and is turned to it. */
  facesLeft?: boolean;
}

/** What a screen may tell Tai to do. */
export type TaiCues = Pick<TaiLife, 'look' | 'notice' | 'react' | 'rest'>;

export function Tai({ mood, className, clock, life, facesLeft = false }: TaiProps) {
  const svg = useRef<SVGSVGElement>(null);
  const alive = useRef<TaiLife>(null);
  const first = useRef({ mood, clock });

  // The life begins before the first mood is drawn, and outlives every mood.
  useLayoutEffect(() => {
    const own = bringToLife(svg.current!, { ...first.current, feelings });
    alive.current = own;
    return () => own.end();
  }, []);
  useLayoutEffect(() => alive.current?.settle(mood), [mood]);
  useImperativeHandle(life, () => ({
    look: (at) => alive.current?.look(at),
    notice: () => alive.current?.notice(),
    react: (feeling, options) => alive.current?.react(feeling, options) ?? 0,
    rest: () => alive.current?.rest(),
  }));
  const { ears, head } = POSES[mood];
  const [turn, x, y] = head;

  return (
    <svg
      ref={svg}
      className={cx(styles.tai, className)}
      viewBox="5 0 108 120"
      data-testid="tai"
      data-mood={mood}
      data-faces={facesLeft ? 'left' : undefined}
      aria-hidden="true"
      focusable="false"
    >
      <g
        transform={facesLeft ? 'translate(100 2) scale(-1.24 1.24)' : 'translate(18 2) scale(1.24)'}
      >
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
          <g transform={turn || x || y ? `translate(${x} ${y}) rotate(${turn} 33 60)` : undefined}>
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
              <g transform={ears[1] ? `rotate(${ears[1]} 43 18)` : undefined}>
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
              <g transform={ears[0] ? `rotate(${-ears[0]} 24 19)` : undefined}>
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
              <Brows mood={mood} />
              <path
                d="M43.3 44.8c1.7.6 2.4 2.3 1.7 4.1-1.8-.2-2.9-1.3-2.7-2.8.1-.7.5-1.2 1-1.3zM31.3 44.8c-1.8.5-2.6 2.3-1.9 4.1 1.8.1 3.1-.9 3-2.5-.1-.8-.5-1.4-1.1-1.6z"
                fill={LINE}
              />
              <g data-part="mouth">
                <Mouth mood={mood} />
              </g>
              {/* It drops open for a moment (taiFeelings.ts). */}
              <ellipse
                data-part="gasp"
                opacity="0"
                cx="37.4"
                cy="54.4"
                rx="3.3"
                ry="4"
                fill={LINE}
              />
            </g>
          </g>
          {/* The arm waits below the edge until it is needed: the glasses have slipped down. */}
          <g data-part="arm" opacity="0" strokeLinecap="round" fill="none">
            <path d="M9 132L5 92C2 76 5 62 13.5 50" stroke="#5a8431" strokeWidth="13.5" />
            <path d="M9 132L5 92C2 76 5 62 13.5 50" stroke="#90be58" strokeWidth="11" />
            <Hoof />
          </g>
          {/* The same arm bent, with the elbow at the side: the hoof goes to the forehead. */}
          <g data-part="bent" opacity="0" strokeLinecap="round" strokeLinejoin="round" fill="none">
            <path d={BENT} stroke="#5a8431" strokeWidth="13.5" />
            <path d={BENT} stroke="#90be58" strokeWidth="11" />
            <g transform="translate(11 -19.6) rotate(26 18 41)">
              <Hoof />
            </g>
          </g>
        </g>
      </g>
    </svg>
  );
}
