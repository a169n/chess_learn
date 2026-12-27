// The colours of the board: the squares of each theme, and the tones of everything that is
// drawn over them. The values come from section 6 of the design document; where it names
// a colour without giving it (green, red, blue), the value here was chosen by eye.
import type { CSSProperties } from 'react';
import type { Square } from '@/chess';
import { withBase } from '@/lib/paths';
import type { Settings } from '@/storage';

export interface BoardTheme {
  light: string;
  dark: string;
  /**
   * The colours of the coordinates on a light and on a dark square. Without them they have
   * the colour of the squares of the other kind.
   */
  coords?: { onLight: string; onDark: string };
  /** What lies over the squares of the last move and of the selected piece; else yellow. */
  mark?: string;
  /** The dots and rings where a piece can go; faint where the squares are plain and light. */
  hint?: string;
  /**
   * Pictures that cover the squares: each a sheet of 4 by 8 pieces, of which a square shows
   * one. The two colours above are what they come to, and what is seen until they are loaded.
   */
  texture?: { light: string; dark: string };
}

/** The square colours of each board theme. */
export const BOARD_THEMES: Record<Settings['boardTheme'], BoardTheme> = {
  wood: {
    light: '#c8a873',
    dark: '#845d38',
    // Large and bold, they need three times the lightness of the square or a third of it.
    coords: { onLight: '#725049', onDark: '#ead5b1' },
    // Amber: it makes the light wood #c99c4e and the dark #ab7932.
    mark: 'rgba(202, 145, 45, 0.53)',
    // The grain hides what is faint.
    hint: 'rgba(0, 0, 0, 0.4)',
    // Drawn by scripts/build-wood.mjs.
    texture: {
      light: withBase('boards/wood-light.webp'),
      dark: withBase('boards/wood-dark.webp'),
    },
  },
  green: { light: '#ebecd0', dark: '#779556' },
  brown: { light: '#f0d9b5', dark: '#b58863' },
  blue: { light: '#dee3e6', dark: '#8ca2ad' },
  grey: { light: '#e6e6e6', dark: '#a0a0a0' },
};

/**
 * The piece of a theme's texture that covers a square, as styles; null for a theme of plain
 * colours. A square has the same piece whichever way the board is turned, and no two squares
 * of a board have the same.
 */
export function squareTexture(theme: BoardTheme, square: Square): CSSProperties | null {
  if (!theme.texture) return null;
  const file = square.charCodeAt(0) - 97;
  const rank = Number(square[1]) - 1;
  return {
    backgroundImage: `url("${(file + rank) % 2 === 0 ? theme.texture.dark : theme.texture.light}")`,
    backgroundPosition: `${(Math.floor(file / 2) * 100) / 3}% ${(rank * 100) / 7}%`,
    backgroundSize: '400% 800%',
  };
}

/** The colours of a theme for the styles of a board (Board.module.css, HeroBoard.astro). */
export function themeColors({
  light,
  dark,
  coords,
  mark,
  hint,
}: BoardTheme): Record<string, string> {
  return {
    '--board-light': light,
    '--board-dark': dark,
    '--coord-on-light': coords?.onLight ?? dark,
    '--coord-on-dark': coords?.onDark ?? light,
    '--board-mark': mark ?? 'rgba(255, 255, 0, 0.5)',
    '--board-hint': hint ?? 'rgba(0, 0, 0, 0.14)',
  };
}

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
