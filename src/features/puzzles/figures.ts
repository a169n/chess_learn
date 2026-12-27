// How the learner's figures go from one value to the next, as plain figures.

/**
 * When each of them moves after the learner's move, in ms: one after the other, once the piece has
 * arrived (0.2 s) and the board has answered. A ring of light takes longer than a shaken head.
 */
export const WHEN = {
  solved: { rating: 800, flame: 1080, bar: 1180, shield: 1580 },
  failed: { rating: 620, flame: 900 },
};
/** A new rank has the stage first: see `rankComes` in useBubble.ts. */
export const AFTER_RANK = 900;

export const COUNT_MS = 480;

/** What stands there after `part` (0 to 1) of the time: fast at first, and soft at the end. */
export function countAt(from: number, to: number, part: number): number {
  const left = (1 - Math.min(1, Math.max(0, part))) ** 3;
  return Math.round(to - (to - from) * left);
}

/** '+16', '−3' with a real minus sign, '0'. */
export function signed(change: number): string {
  if (change === 0) return '0';
  return change > 0 ? `+${change}` : `\u2212${-change}`;
}

/** How large the flame burns: a little larger from 3, 5 and 10 solved puzzles in a row. */
export function flameSize(streak: number): number {
  if (streak >= 10) return 1.2;
  if (streak >= 5) return 1.12;
  return streak >= 3 ? 1.06 : 1;
}

/** What the flame does when the streak goes from one number to another. */
export function flameDoes(
  before: number,
  after: number,
): 'lights' | 'grows' | 'burns' | 'dies' | null {
  if (after === before) return null;
  if (after < before) return after === 0 ? 'dies' : null;
  if (before === 0) return 'lights';
  return flameSize(after) > flameSize(before) ? 'grows' : 'burns';
}

export interface Way {
  level: number;
  /** The way to the next level, from 0 to 1. */
  part: number;
}

/** Where the filling of the bar stands for a part of the way: the bar cuts it off at the left. */
export const fillAt = (part: number) => `translateX(${Math.round(part * 1000) / 10 - 100}%)`;

/** A new level fills the bar to its end first, and then it is empty for the next one. */
export function fillFrames(before: Way, after: Way): Keyframe[] {
  const [from, to] = [fillAt(before.part), fillAt(after.part)];
  if (after.level <= before.level) return [{ transform: from }, { transform: to }];
  const full = fillAt(1);
  return [
    { transform: from, opacity: 1, offset: 0 },
    { transform: full, opacity: 1, offset: 0.5 },
    { transform: full, opacity: 1, offset: 0.65 },
    { transform: full, opacity: 0, offset: 0.9 },
    { transform: to, opacity: 0, offset: 0.901 },
    { transform: to, opacity: 1, offset: 1 },
  ];
}
