// Draws the wood of the board theme "Wood": public/boards/wood-light.webp and wood-dark.webp.
//
//     node scripts/build-wood.mjs
//
// The grain is computed here from noise with a fixed seed; no photograph and nobody else's
// picture is in it, and the same script draws the same wood again. Each image is a sheet of
// 4 by 8 pieces of wood, each cut from another place: a square of the board shows one of them
// (src/board/themes.ts), and as a board has 32 squares of each colour, no two squares are
// alike. The images are drawn in Chromium with Playwright, because Node cannot write WebP by
// itself.
import { mkdir, writeFile } from 'node:fs/promises';
import { chromium } from '@playwright/test';

const COLUMNS = 4;
const ROWS = 8;
const SIZE = 224; // pixels of one piece: more than a square of 90 px has on a screen with two to each
const QUALITY = 0.72;

// From the darkest line of the grain to the lightest wood. `tint` is how far a patch may turn
// from red to green, and `warmth` how much blue the dark streaks lose, in steps of a colour channel.
const WOODS = {
  light: {
    seed: 11,
    colours: ['#ab8445', '#bb965a', '#c9aa75', '#d5bb8e', '#e0c9a4'],
    tint: 2.5,
    warmth: 34,
  },
  dark: {
    seed: 47,
    colours: ['#663f1f', '#764c26', '#865f3b', '#946b4a', '#a57b5c'],
    tint: 2.5,
    warmth: 14,
  },
};

/* global document */
/** Runs in the page: draws one sheet and returns it as a data URL. */
function drawSheet({ columns, rows, size, seed, colours, tint, warmth, quality }) {
  const hash = (x, y, s) => {
    let h = Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ Math.imul(s, 2147483647 - 104729);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  };
  const smooth = (t) => t * t * (3 - 2 * t);
  const noise = (x, y, s) => {
    const x0 = Math.floor(x);
    const y0 = Math.floor(y);
    const fx = smooth(x - x0);
    const fy = smooth(y - y0);
    const top = hash(x0, y0, s) * (1 - fx) + hash(x0 + 1, y0, s) * fx;
    const bottom = hash(x0, y0 + 1, s) * (1 - fx) + hash(x0 + 1, y0 + 1, s) * fx;
    return top * (1 - fy) + bottom * fy;
  };
  const rgb = colours.map((c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16)));
  const colourAt = (t) => {
    const at = Math.min(0.9999, Math.max(0, t)) * (rgb.length - 1);
    const i = Math.floor(at);
    return [0, 1, 2].map((k) => rgb[i][k] + (rgb[i + 1][k] - rgb[i][k]) * (at - i));
  };

  const canvas = document.createElement('canvas');
  canvas.width = columns * size;
  canvas.height = rows * size;
  const context = canvas.getContext('2d');
  const image = context.createImageData(canvas.width, canvas.height);
  for (let py = 0; py < canvas.height; py++) {
    for (let px = 0; px < canvas.width; px++) {
      const s = seed + (Math.floor(py / size) * columns + Math.floor(px / size)) * 13;
      const x = (px % size) / size;
      const y = (py % size) / size;
      // The lines of the grain run from top to bottom, lean a little and hardly wander.
      const lean = (hash(s, 1, 5) - 0.5) * 0.24 * y * (0.3 + noise(x * 1.5, 0, s + 20));
      const wander =
        (noise(x * 1.6, y * 0.9, s) - 0.5) * 0.06 + (noise(x * 5, y * 2, s + 50) - 0.5) * 0.014;
      const u = x + lean + wander;
      // From the broad to the fine; each is about 0.
      const patches = noise(u * 3.4, y * 1.6, s + 100) - 0.5;
      const bands = noise(u * 10, y * 0.6, s + 150) - 0.5;
      const lines = noise(u * 30, y * 0.8, s + 200) - 0.5;
      const fibres = noise(u * 62, y * 1.6, s + 300) - 0.5;
      const threads = noise(u * 118, y * 4, s + 350) - 0.5;
      const dust = noise(px * 0.6, py * 0.5, s + 400) - 0.5;
      // Fine dark dashes: the pores, cut lengthwise.
      const pore = Math.max(0, noise(u * 105, y * 24, s + 450) - 0.77) * 1.3;
      // A few streaks that are darker than the rest and fade out at both ends.
      const streak = Math.max(0, noise(u * 13, y * 0.9, s + 500) - 0.74) * 0.9;
      const t =
        0.52 +
        patches * 0.3 +
        bands * 0.17 +
        lines * 0.25 +
        fibres * 0.24 +
        threads * 0.22 +
        dust * 0.35 -
        pore -
        streak +
        (hash(s, 2, 9) - 0.5) * 0.07;
      const turn = (noise(u * 2, y * 1.7, s + 600) - 0.5) * 2 * tint;
      // What is dark is warmer, too: it has less blue.
      const warm = (streak - bands * 0.15 - patches * 0.1) * warmth;
      const at = (py * canvas.width + px) * 4;
      const [r, g, b] = colourAt(t);
      image.data[at] = r + turn * 0.6 + warm * 0.2;
      image.data[at + 1] = g - turn * 0.4;
      image.data[at + 2] = b - warm;
      image.data[at + 3] = 255;
    }
  }
  context.putImageData(image, 0, 0);
  return canvas.toDataURL('image/webp', quality);
}

const folder = new URL('../public/boards/', import.meta.url);
await mkdir(folder, { recursive: true });
const browser = await chromium.launch();
const page = await browser.newPage();
for (const [name, wood] of Object.entries(WOODS)) {
  const url = await page.evaluate(drawSheet, {
    ...wood,
    columns: COLUMNS,
    rows: ROWS,
    size: SIZE,
    quality: QUALITY,
  });
  const bytes = Buffer.from(url.split(',')[1], 'base64');
  await writeFile(new URL(`wood-${name}.webp`, folder), bytes);
  console.log(`public/boards/wood-${name}.webp: ${Math.round(bytes.length / 1024)} kB`);
}
await browser.close();
