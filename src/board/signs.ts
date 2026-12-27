// The signs on the round marks: those of the review labels (LabelBadge.tsx) and those at the
// kings of a finished game (EndMark.tsx). They are our own drawings, as paths and not as
// letters, so that they look the same on every device and sit in the middle of their disc by
// eye. Every sign is drawn in a box of 24 by 24 whose disc fills it: its middle is 12, 12.
import type { Label } from '@/chess';

/** What a sign is made of: areas that are filled, and lines with round ends. */
export interface Sign {
  fill?: string;
  line?: string;
  /** The width of the lines. */
  width?: number;
  /** A thin edge round the sign, darker than its disc: white alone is lost on yellow. */
  edge?: string;
}

/** The dot under a question mark or an exclamation mark. */
const dot = (x: number, y: number, r: number) =>
  `M${x - r} ${y}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0z`;

/** An exclamation mark: a stem that is wider at its head, and its dot. */
const exclamation = (x: number, half = 1.95, r = 1.8) =>
  `M${x - half} 6.2a1.35 1.35 0 0 1 1.35-1.45h${2 * half - 2.7}a1.35 1.35 0 0 1 1.35 1.45l-.5 6.7a${half - 0.5} ${half - 0.5} 0 0 1${1 - 2 * half} 0z` +
  dot(x, 17.5, r);

/** The hook of a question mark. Its dot is filled, not drawn as a line. */
const question = (x: number, half: number) =>
  `M${x - half} 8.9c0-2.1 1.3-3.3 ${half}-3.3s${half} 1.2 ${half} 3.2c0 2.5-${half} 2.6-${half} 4.7`;

/** Every label but `superb`, which is a cut gem and not a disc (LabelBadge.tsx). */
export type DiscLabel = Exclude<Label, 'superb'>;

/** The two exclamation marks on the gem, higher than on a disc: the stone narrows below. */
export const GEM_MARKS = [9.3, 14.7]
  .map((x) => `M${x - 1.8} 4.4h3.6l-.6 7.6a1.2 1.2 0 0 1-2.4 0z${dot(x, 15.5, 1.7)}`)
  .join('');

export const LABEL_SIGNS: Record<DiscLabel, Sign> = {
  strong: { fill: exclamation(12, 2.2, 2.1) },
  best: {
    fill: 'M12 4.3l2.35 4.9 5.35.7-3.95 3.7.98 5.35L12 16.35l-4.73 2.6.98-5.35L4.3 9.9l5.35-.7z',
    line: 'M12 4.3l2.35 4.9 5.35.7-3.95 3.7.98 5.35L12 16.35l-4.73 2.6.98-5.35L4.3 9.9l5.35-.7z',
    width: 1,
  },
  excellent: { line: 'M3.9 12.5l3.4 3.5 6.2-7.3M11.9 15.3l.7.7 7.3-7.8', width: 2.6 },
  good: { line: 'M6.7 12.4l3.7 3.8 7-8.2', width: 3.1 },
  theory: {
    fill: 'M11.25 8.3C9.5 6.9 7.2 6.4 4.7 6.6v9.7c2.5-.2 4.8.3 6.55 1.7zM12.75 8.3c1.75-1.4 4.05-1.9 6.55-1.7v9.7c-2.5-.2-4.8.3-6.55 1.7z',
  },
  forced: { line: 'M6 12h11.5M12.9 7l5 5-5 5', width: 3 },
  inaccuracy: {
    edge: '#cc8b00',
    line: question(8, 2.8),
    fill: dot(8, 17.5, 1.75) + exclamation(16.6),
    width: 2.7,
  },
  mistake: { edge: '#d06f0c', line: question(12, 3.5), fill: dot(12, 17.75, 1.95), width: 3 },
  blunder: {
    line: question(7.5, 2.65) + question(16.5, 2.65),
    fill: dot(7.5, 17.5, 1.75) + dot(16.5, 17.5, 1.75),
    width: 2.7,
  },
  missed: { line: 'M7.5 7.5l9 9M16.5 7.5l-9 9', width: 3.3 },
};

/** The signs at the kings when a game is over. */
export type EndSign = 'crown' | 'mate' | 'flag' | 'clock' | 'cross' | 'half';

export const END_SIGNS: Record<EndSign, Sign> = {
  crown: {
    fill: 'M5 8.3L8.8 11.4 12 6l3.2 5.4L19 8.3l-.7 8.1c-3.9 1.4-8.7 1.4-12.6 0z',
    line: 'M5 8.3L8.8 11.4 12 6l3.2 5.4L19 8.3l-.7 8.1c-3.9 1.4-8.7 1.4-12.6 0z',
    width: 1.1,
  },
  mate: { line: 'M10.3 6.2L8.7 17.8M15.3 6.2l-1.6 11.6M6.7 9.8h11.3M6 14.2h11.3', width: 2.2 },
  flag: {
    line: 'M7.9 6v12.7',
    fill: 'M7.9 5.9c2.1-1.1 3.8-.6 5.2 0 1.5.6 2.9.9 4.9.1v7.3c-2 .8-3.4.5-4.9-.1-1.4-.6-3.1-1.1-5.2 0z',
    width: 2.1,
  },
  clock: { line: 'M5.5 12a6.5 6.5 0 1 0 13 0a6.5 6.5 0 1 0-13 0zM12 8.5V12l2.3 1.9', width: 2.1 },
  cross: { line: 'M7.8 7.8l8.4 8.4M16.2 7.8l-8.4 8.4', width: 3 },
  half: {
    line: 'M5.2 7.3L7.3 5.7v5.9M16.2 5.5L7.6 18.5M13.7 14.3c.1-1.2.9-1.8 2.1-1.8s2 .7 2 1.8c0 1.5-2.5 2.3-4.1 4.1h4.2',
    width: 2.1,
  },
};
