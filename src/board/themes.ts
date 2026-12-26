// The colours of the board: the squares of each theme, and the tones of everything that is
// drawn over them. The values come from section 6 of the design document; where it names
// a colour without giving it (green, red, blue), the value here was chosen by eye.
import type { Settings } from '@/storage';

export interface BoardTheme {
  light: string;
  dark: string;
}

/** The square colours of each board theme. */
export const BOARD_THEMES: Record<Settings['boardTheme'], BoardTheme> = {
  green: { light: '#ebecd0', dark: '#779556' },
  brown: { light: '#f0d9b5', dark: '#b58863' },
  blue: { light: '#dee3e6', dark: '#8ca2ad' },
  grey: { light: '#e6e6e6', dark: '#a0a0a0' },
};

const ORANGE = 'rgb(255, 170, 0)';
const GREEN = 'rgb(140, 200, 50)';
const RED = 'rgb(240, 80, 60)';
const BLUE = 'rgb(60, 165, 240)';
const GREY = 'rgb(105, 105, 110)';

/** What an arrow says: the best move, a hint, a threat, the move that was played, or a note. */
export type ArrowTone = 'best' | 'hint' | 'threat' | 'played' | 'info';

/** The colour of each arrow tone. Marks and arrows drawn by the learner use them too. */
export const ARROW_COLORS: Record<ArrowTone, string> = {
  best: GREEN,
  hint: ORANGE,
  threat: RED,
  played: GREY,
  info: BLUE,
};

/** How solid arrows and marks are drawn. */
export const DRAWING_OPACITY = 0.8;

/** What a coloured square says: look here, go here, right, wrong. */
export type SquareTone = 'hint' | 'target' | 'correct' | 'wrong';

/** The colour of each square tone: a hint is orange like a hint arrow, and so on. */
export const TONE_COLORS: Record<SquareTone, string> = {
  hint: ORANGE,
  target: BLUE,
  correct: GREEN,
  wrong: RED,
};

/** The tones a learner can draw in: with no key held down, and with Shift, Ctrl or Alt. */
export type DrawingTone = 'hint' | 'best' | 'threat' | 'info';

/**
 * The tone of a mark or an arrow drawn with these keys held down: orange by default, green
 * with Shift, red with Ctrl, blue with Alt. Alt wins over Shift and Shift over Ctrl, as in
 * the board library, which picks the colour of a drawn arrow itself.
 */
export function drawingTone(keys: {
  shiftKey: boolean;
  ctrlKey: boolean;
  altKey: boolean;
}): DrawingTone {
  if (keys.altKey) return 'info';
  if (keys.shiftKey) return 'best';
  if (keys.ctrlKey) return 'threat';
  return 'hint';
}
