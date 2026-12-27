// Draws the wood of the board theme "Wood": public/boards/wood-light.webp and wood-dark.webp.
//
//     node scripts/build-wood.mjs
//
// The grain is computed here from noise with a fixed seed; no photograph and nobody else's
// picture is in it, and the same script draws the same wood again. Each image is a sheet of
// 4 by 4 pieces of wood, each cut from another place: a square of the board shows one of
// them (src/board/themes.ts), so that squares next to each other are not alike. The images are
// drawn in Chromium with Playwright, because Node cannot write WebP by itself.
import { mkdir, writeFile } from 'node:fs/promises';
import { chromium } from '@playwright/test';

const PIECES = 4; // in a row, and rows
const SIZE = 224; // pixels of one piece: a square on a phone is about 150 real pixels wide
const QUALITY = 0.72;

// From the darkest line of the grain to the lightest wood.
const WOODS = {
  light: { seed: 11, colours: ['#a67d45', '#bf9a5e', '#cfae76', '#dcc18e'] },
  dark: { seed: 47, colours: ['#573720', '#754d2d', '#895d3a', '#9c7049'] },
};

/* global document */
/** Runs in the page: draws one sheet and returns it as a data URL. */
function drawSheet({ pieces, size, seed, colours, quality }) {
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
  canvas.width = canvas.height = pieces * size;
  const context = canvas.getContext('2d');
  const image = context.createImageData(canvas.width, canvas.height);
  for (let py = 0; py < canvas.height; py++) {
    for (let px = 0; px < canvas.width; px++) {
      const s = seed + Math.floor(py / size) * pieces + Math.floor(px / size);
      const x = (px % size) / size;
      const y = (py % size) / size;
      // The lines of the grain run from top to bottom and lean and wander a little.
      const lean = (hash(s, 1, 5) - 0.5) * 0.12 * y;
      const wander =
        (noise(x * 2.2, y * 1.3, s) - 0.5) * 0.16 + (noise(x * 6, y * 2.5, s + 50) - 0.5) * 0.03;
      const u = x + lean + wander;
      const bands = noise(u * 7, y * 0.5, s + 100);
      const lines = noise(u * 26, y * 0.9, s + 200);
      const fibres = noise(u * 75, y * 3, s + 300);
      const dust = noise(u * 170, y * 14, s + 400);
      const pores = Math.max(0, noise(u * 95, y * 5, s + 500) - 0.76) * 1.1;
      const tint = (hash(s, 2, 9) - 0.5) * 0.14;
      const t = 0.12 + bands * 0.32 + lines * 0.28 + fibres * 0.24 + dust * 0.12 - pores + tint;
      const at = (py * canvas.width + px) * 4;
      const [r, g, b] = colourAt(t);
      image.data[at] = r;
      image.data[at + 1] = g;
      image.data[at + 2] = b;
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
    pieces: PIECES,
    size: SIZE,
    quality: QUALITY,
  });
  const bytes = Buffer.from(url.split(',')[1], 'base64');
  await writeFile(new URL(`wood-${name}.webp`, folder), bytes);
  console.log(`public/boards/wood-${name}.webp: ${Math.round(bytes.length / 1024)} kB`);
}
await browser.close();
