import { expect, test } from 'vitest';
import type { Square } from '@/chess';
import { BOARD_THEMES, squareTexture, themeColors, TONE_COLORS } from './themes';

type Rgb = [number, number, number];
const rgbOf = (hex: string) => [1, 3, 5].map((at) => parseInt(hex.slice(at, at + 2), 16)) as Rgb;
/** `rgb(…)` or `rgba(…)` laid over a colour. */
function over(film: string, ground: Rgb, opacity = 1): Rgb {
  const [r, g, b, a = 1] = film.match(/[\d.]+/g)!.map(Number);
  return ground.map((below, i) => below + ([r, g, b][i]! - below) * a * opacity) as Rgb;
}
const distance = (a: Rgb, b: Rgb) => Math.hypot(...a.map((value, i) => value - b[i]!));

function luminance(color: string): number {
  const [r, g, b] = [1, 3, 5].map((at) => {
    const part = parseInt(color.slice(at, at + 2), 16) / 255;
    return part <= 0.03928 ? part / 12.92 : ((part + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
function contrast(a: string, b: string): number {
  const [low, high] = [luminance(a), luminance(b)].sort((x, y) => x - y);
  return (high + 0.05) / (low + 0.05);
}

test('the coordinates of the board every learner begins with can be read', () => {
  const { wood } = BOARD_THEMES;
  const colors = themeColors(wood);
  // Bold and never under 11 px, 20 px on a large board: 3 to 1, the rule for large letters.
  expect(contrast(colors['--coord-on-light'], wood.light)).toBeGreaterThan(3);
  expect(contrast(colors['--coord-on-dark'], wood.dark)).toBeGreaterThan(3);
});

test('a theme without coordinate colours takes those of its squares', () => {
  const { green } = BOARD_THEMES;
  expect(themeColors(green)).toMatchObject({
    '--coord-on-light': green.dark,
    '--coord-on-dark': green.light,
  });
});

test('no two squares of the wooden board show the same piece of wood', () => {
  const squares = [...'abcdefgh'].flatMap((file) =>
    [...'12345678'].map((rank) => `${file}${rank}` as Square),
  );
  const shown = squares.map((square) => {
    const texture = squareTexture(BOARD_THEMES.wood, square)!;
    return `${texture.backgroundImage} ${texture.backgroundPosition}`;
  });
  expect(new Set(shown).size).toBe(64);
});

test('the wooden board marks the last move in amber, apart from every tone', () => {
  const { wood, green } = BOARD_THEMES;
  const mark = themeColors(wood)['--board-mark'];
  const marked = [wood.light, wood.dark].map((color) => over(mark, rgbOf(color)));
  // #c99c4e and #ab7932, the colours of the picture the board is made after.
  expect(distance(marked[0]!, [0xc9, 0x9c, 0x4e])).toBeLessThan(4);
  expect(distance(marked[1]!, [0xab, 0x79, 0x32])).toBeLessThan(4);
  // Of a hint this is the frame round its square, the others fill it (Board.module.css).
  for (const [name, tone] of Object.entries(TONE_COLORS)) {
    const opacity = name === 'hint' ? 0.95 : 0.8;
    [wood.light, wood.dark].forEach((color, i) => {
      expect(distance(marked[i]!, over(tone, rgbOf(color), opacity))).toBeGreaterThan(60);
    });
  }
  expect(themeColors(green)['--board-mark']).toBe('rgba(255, 255, 0, 0.5)');
});
