// The coach of the puzzles page, our own drawing: the knight of a chess set, with round
// glasses and in a hoodie of the site's green. He looks to the right, at what he says and at
// the board, and his face follows the puzzle. He is decoration: his bubble is what is read.
import styles from './Coach.module.css';
import type { Mood } from './statusText';

const LINE = '#33291f';
const COAT = '#f3e6cb';
const MANE = '#6a452b';
const MOUTH = '#7a5535';

/** The ears go to the sides when he is sorry. */
const NEAR_EAR: Partial<Record<Mood, string>> = { sorry: 'rotate(-24 50 24)' };
const FAR_EAR: Partial<Record<Mood, string>> = { sorry: 'rotate(24 71 22)' };

function Eye({ x, y, size }: { x: number; y: number; size: number }) {
  return (
    <>
      <ellipse cx={x} cy={y} rx={size} ry={size * 1.25} fill={LINE} />
      <circle cx={x + size * 0.35} cy={y - size * 0.5} r={size * 0.36} fill="#fff" />
    </>
  );
}

/** What the glasses show, before their frame is drawn over it. */
function Eyes({ mood }: { mood: Mood }) {
  switch (mood) {
    case 'thinking':
      return (
        <>
          <Eye x={64} y={42} size={4} />
          <Eye x={86.3} y={39.6} size={3.2} />
          <g fill="#d9bf90">
            <path d="M49.6 35a12 12 0 0 1 20.8 0c-7-1.5-14-1.5-20.8 0z" />
            <path d="M75.7 34a9 9 0 0 1 15.6 0c-5-1.3-10.5-1.3-15.6 0z" />
          </g>
        </>
      );
    case 'pleased':
      return (
        <g fill="none" stroke={LINE} strokeWidth="3.1" strokeLinecap="round">
          <path d="M54 43.5c2.5-5.5 9.5-5.5 12 0" />
          <path d="M79 41c1.5-4.5 7.5-4.5 9.5 0" />
        </g>
      );
    case 'sorry':
      return (
        <>
          <Eye x={63} y={45} size={3.8} />
          <Eye x={85.5} y={42} size={3.1} />
        </>
      );
  }
}

const BROWS: Record<Mood, string> = {
  thinking: 'M52 25.5c4-3 10-3.5 15-1.500M77 25.5c2.5-1.7 5-1.7 7.3-.3',
  pleased: 'M51 24.5c4-4 11-4.5 16-1.500M77 24.5c2.3-1.9 4.8-1.9 7 .2',
  sorry: 'M52 27.5c5 .3 10-1.7 14-5M77.5 22.5c1.7 2.3 4 3.9 7.3 4.3',
};

function Mouth({ mood }: { mood: Mood }) {
  if (mood === 'pleased') {
    return (
      <>
        <path d="M82 68.5c7 1.5 14 .5 20-3.5 1 7-3 11.5-9 12-6 .3-10-3-11-8.500z" fill="#7a3b2c" />
        <path d="M86.5 75c3-2.5 8-3 11.5-.8-3 3.2-8 3.6-11.5.8z" fill="#e58f7c" />
      </>
    );
  }
  return (
    <path
      d={mood === 'sorry' ? 'M85.5 75c4-4 10-5.5 15-3.5' : 'M86 72.5c5 1.5 10 .5 14-2'}
      fill="none"
      stroke={MOUTH}
      strokeWidth="2.6"
      strokeLinecap="round"
    />
  );
}

/** As tall as the box he stands in; his hoodie ends at its lower edge. */
export function Coach({ mood }: { mood: Mood }) {
  return (
    <svg
      className={styles.coach}
      viewBox="5 0 108 120"
      data-testid="coach"
      data-mood={mood}
      aria-hidden="true"
      focusable="false"
    >
      {/* The hood, the neck and the mane, behind the head. */}
      <path d="M22 100C17 80 28 67 46 66h22c17 0 27 14 24 34z" fill="#41682a" />
      <path d="M34 104C37 86 33 62 34 44l44 16c-3 14-1 28 5 44z" fill="#dcc497" />
      <path
        d="M52 9C44 8 36 11 31 16c-4 0-7 1-10 4 1 2 2 3 3 5-4 2-7 5-8 9 2 1 3 2 4 4-3 3-5 7-5 11 2 0 3 1 5 2-2 4-3 8-2 12 2-1 4-1 6-1-1 5-1 9 1 13 6-3 12-10 15-20 3-14 8-30 12-46z"
        fill={MANE}
      />
      <path d="M66 20c0-8 3-14 8-17 4 5 5 13 2 20z" fill="#cdb488" transform={FAR_EAR[mood]} />
      {/* The head, with the light coat, and the muzzle on it. */}
      <path
        d="M38 40C38 24 49 14 62 14c12 0 19 7 24 18 4 8 10 14 16 21 5 6 6 14 2 20-4 7-13 9-21 6-5-2-9-3-14-2C51 79 38 62 38 40z"
        fill={COAT}
      />
      <path d="M87 50c7-1 12 0 16 4 4 6 5 13 1 19-4 7-13 9-21 6-7-9-5-24 4-29z" fill="#e6cfa8" />
      <g transform={NEAR_EAR[mood]}>
        <path d="M44 25C40 15 42 6 47 1c8 4 13 12 13 22-5 4-11 5-16 2z" fill={COAT} />
        <path d="M48 22c-2-7-1-12 1-15 4 3 6 9 6 14-2 2-5 2-7 1z" fill="#d99f80" />
      </g>
      <path d="M50 13c9-6 24-3 29 9-6-3-10-2-13 1-5-5-13-5-19-1 0-4 1-7 3-9z" fill={MANE} />
      <ellipse cx="98.5" cy="59.5" rx="2.1" ry="3" fill={MOUTH} transform="rotate(-28 98.5 59.5)" />
      {/* The face. */}
      <circle cx="83.5" cy="38.5" r="9" fill="#fff" />
      <circle cx="60" cy="41" r="12" fill="#fff" />
      <Eyes mood={mood} />
      <g fill="none" stroke={LINE} strokeWidth="3" strokeLinecap="round">
        <circle cx="83.5" cy="38.5" r="9" />
        <circle cx="60" cy="41" r="12" />
        <path d="M71.8 38.5c1-1.7 2-2 3-1.800M48.3 38.5L40 36" />
        <path d={BROWS[mood]} strokeWidth="2.8" />
      </g>
      <Mouth mood={mood} />
      {/* The hoodie, in front of the neck. */}
      <path
        d="M6 120c1-16 10-24 24-27 6 9 16 14 28 14s20-5 25-14c14 3 24 11 26 27z"
        fill="#6c9c3d"
      />
      <path
        d="M30 93c-3-5-3-11 1-15 5 10 14 16 27 16s20-6 23-14c5 3 6 9 2 13-5 9-13 14-25 14s-22-5-28-14z"
        fill="#86b44f"
      />
      <path d="M48 106v14M68 106v14" stroke={COAT} strokeWidth="2.6" strokeLinecap="round" />
    </svg>
  );
}
