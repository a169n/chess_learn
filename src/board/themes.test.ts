import { expect, test } from 'vitest';
import { BOARD_THEMES, themeColors } from './themes';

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
  expect(contrast(colors['--coord-on-light'], wood.light)).toBeGreaterThan(4.5);
  expect(contrast(colors['--coord-on-dark'], wood.dark)).toBeGreaterThan(4.5);
});

test('a theme without coordinate colours takes those of its squares', () => {
  const { green } = BOARD_THEMES;
  expect(themeColors(green)).toMatchObject({
    '--coord-on-light': green.dark,
    '--coord-on-dark': green.light,
  });
});
