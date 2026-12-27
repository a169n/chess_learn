// Draws the piece set "Carved": the twelve pictures in public/pieces/carved/, and the figurines
// that stand for it in lines of moves, in public/pieces/figurines/.
//
//     node scripts/build-pieces.mjs
//
// The shapes are those of the classic printed chess diagram, drawn here by hand. Their proportions
// follow a picture of another site's board that the owner of this site supplied and wanted his
// board to look like; no file, pixel or path of it is used. The light and the grain of the wood
// are computed from noise with a fixed seed, so the same script draws the same pieces again.
//
// A piece is a list of carved parts, from the back to the front. Every part gets the light for
// itself: bright at its upper left edge, dark at its lower right one, as if each were turned
// or cut on its own. The pictures are drawn in Chromium with Playwright, because Node cannot
// write WebP by itself.
import { mkdir, writeFile } from 'node:fs/promises';
import { chromium } from '@playwright/test';

/** Pixels of a picture: a square of 120 px on a screen with two pixels to each has 240. */
const SIZE = 288;
/** The picture is drawn larger by this and made smaller at the end: its edges are smoother. */
const OVER = 3;
const QUALITY = 0.86;

/** The width of an outline, in hundredths of a square, as all measures of the shapes are. */
const LINE = 1.6;

// From the lit edge of a part to the one in shadow: how far along, and the colour there.
const WOODS = {
  w: {
    ramp: [
      [0, '#fffaf4'],
      [0.12, '#fbf2e7'],
      [0.28, '#f9e9d7'],
      [0.44, '#f5dec7'],
      [0.57, '#e6d0b9'],
      [0.7, '#cfbba5'],
      [0.82, '#bdaa96'],
      [1, '#ad9b88'],
    ],
    under: ['#b9a898', '#ad9b8b'],
    grain: 0.035,
    line: '#0b0907',
  },
  b: {
    ramp: [
      [0, '#948f8b'],
      [0.1, '#7e7874'],
      [0.22, '#696360'],
      [0.36, '#5b5552'],
      [0.52, '#48423f'],
      [0.7, '#332d2b'],
      [1, '#191614'],
    ],
    under: ['#2d2927', '#1e1a18'],
    grain: 0.085,
    line: '#060504',
  },
};

/** The same path on the other side of the middle line: only absolute M, L, C and Z. */
const mirrored = (path) =>
  path.replace(/(-?[\d.]+),(-?[\d.]+)/g, (_, x, y) => `${+(100 - x).toFixed(2)},${y}`);

const circle = (x, y, r) =>
  `M ${x - r},${y} A ${r} ${r} 0 1 1 ${x + r},${y} A ${r} ${r} 0 1 1 ${x - r},${y} Z`;

/** A cross without a foot: two strokes with round ends. */
const cross = (x, top, bottom, bar, half) => [
  { stroke: `M ${x},${top} L ${x},${bottom}`, width: 3.3 },
  { stroke: `M ${x - half},${bar} L ${x + half},${bar}`, width: 3.3 },
];

/** The foot of the king and the queen: a band, a wider one, and the oval seen from below. */
const foot = (top, waist, arch) => [
  {
    fill: `M ${top} C 40,${arch[0]} 60,${arch[0]} ${mirrored(top)} L ${mirrored(waist)}
           C 60,${arch[1]} 40,${arch[1]} ${waist} Z`,
  },
  {
    fill: `M ${waist} C 40,${arch[1]} 60,${arch[1]} ${mirrored(waist)} L 78.6,84.3
           C 63,79 37,79 21.4,84.3 Z`,
  },
  { fill: 'M 21.4,84.3 C 37,79 63,79 78.6,84.3 C 62,90.4 38,90.4 21.4,84.3 Z', under: true },
];

const LOBE = `M 50,60.7 L 50,50.5 C 48.6,45.4 45.2,39.8 42.9,34.4 C 40.6,30.6 35.2,29.2 28.4,29.2
  C 17.2,29.2 9.9,37.2 9.9,47.1 C 9.9,55.8 14.9,61.9 23,64.1 C 31.6,61.7 40.6,60.7 50,60.7 Z`;

const FOOT_OF_BISHOP = `M 50,76.5 C 50,85.4 46.4,89 38.6,89 C 32,89 28.8,87.2 23.8,87.2
  C 20,87.2 17.4,87.9 15.2,89.2 L 10.7,81.1 C 14,79 18.8,78.4 22.4,78.4
  C 28,78.4 31.8,80.7 37.2,80.7 C 41,80.7 43.4,78.6 45.2,74.6 Z`;

/** Where the gaps between the spikes of the queen's crown end, and its two outer corners. */
const GAPS = [
  [21.8, 63.6],
  [31.2, 56],
  [43.3, 54.8],
  [56.7, 54.8],
  [68.8, 56],
  [78.2, 63.6],
];
const TIPS = [
  [14.4, 29],
  [32, 22.4],
  [50, 20.6],
  [68, 22.4],
  [85.6, 29],
];

const PIECES = {
  P: [
    {
      fill: `M 23.6,89 C 23.6,80.4 26.4,75.2 33.4,69.8 C 39,65.4 41.7,61.2 41.7,53.6 L 58.3,53.6
             C 58.3,61.2 61,65.4 66.6,69.8 C 73.6,75.2 76.4,80.4 76.4,89 Z`,
      shade: 0.07,
    },
    {
      fill: `M 33,54 C 31.6,54 31.3,53 31.6,51.6 C 32.6,47.4 36.2,45 41,45 L 59,45
             C 63.8,45 67.4,47.4 68.4,51.6 C 68.7,53 68.4,54 67,54 Z`,
    },
    { fill: circle(50, 31, 14.2) },
  ],
  R: [
    { fill: 'M 20.4,80 L 79.6,80 L 79.6,89 L 20.4,89 Z' },
    { fill: 'M 27.3,70.3 L 72.7,70.3 L 72.7,80 L 27.3,80 Z' },
    { fill: 'M 34.7,62.8 L 65.3,62.8 L 72.7,70.3 L 27.3,70.3 Z' },
    { fill: 'M 34.7,40.6 L 65.3,40.6 L 65.3,62.8 L 34.7,62.8 Z' },
    { fill: 'M 25,33 L 75,33 L 65.3,40.6 L 34.7,40.6 Z', shade: 0.24 },
    {
      fill: `M 25,17.2 L 35.4,17.2 L 35.4,23.3 L 44.4,23.3 L 44.4,17.2 L 55.6,17.2 L 55.6,23.3
             L 64.6,23.3 L 64.6,17.2 L 75,17.2 L 75,33 L 25,33 Z`,
    },
  ],
  B: [
    { fill: FOOT_OF_BISHOP },
    { fill: mirrored(FOOT_OF_BISHOP) },
    { fill: 'M 39.6,60 C 46,58.7 54,58.7 60.4,60 L 65.7,73 C 56,69.2 44,69.2 34.3,73 Z' },
    { fill: 'M 34.3,73 C 44,69.2 56,69.2 65.7,73 C 56,76 44,76 34.3,73 Z', under: true },
    {
      fill: `M 50,21.6 C 47.2,25.4 43.2,28.4 38,31.6 C 32.3,35.2 29.2,40.2 29.2,46.6
             C 29.2,53 32.8,57.6 39.6,60 C 46,58.7 54,58.7 60.4,60 C 67.2,57.6 70.8,53 70.8,46.6
             C 70.8,40.2 67.7,35.2 62,31.6 C 56.8,28.4 52.8,25.4 50,21.6 Z`,
      light: 0.12,
    },
    { fill: circle(50, 16.4, 5.4) },
    ...cross(50, 38.1, 49.6, 43.8, 5.9),
  ],
  N: [
    {
      // The mane and the back of the neck.
      fill: `M 43.9,20.6 C 66,22.4 80.2,47.6 80.2,89 L 62.5,89 L 43.9,33 Z`,
    },
    {
      // The head, the chest and the front of the neck.
      fill: `M 29.7,89 C 29.7,76 42.6,72.4 47.1,62.2 C 48.9,58.4 49.4,54.6 48.7,50.4
             C 44.1,54 38.6,56 33.5,58.8 C 29.5,61 28.1,65.4 24.9,67.4 C 21.7,69.4 18.3,68.2 17.9,65.2
             C 14.5,65.4 11.8,62.4 12,58 C 12.2,52 17.7,45.6 21.3,38.6 C 23.6,34.2 25.1,29.8 26.8,25.8
             C 26.2,21 27.6,16.2 30.2,11.8 C 33.3,14.2 35.6,17.4 36.9,20.8 C 38.4,17.4 40.5,14.6 43.3,12.2
             C 44.9,16 45.2,20 44.7,24.4 C 55.5,32.6 62.9,46 65,61.4 C 66.3,71.4 66.2,80.6 65.6,89 Z`,
      light: 0.05,
    },
    { stroke: 'M 53.4,33.2 C 58.2,31.6 62.3,31.8 66.5,33.8' },
    { stroke: 'M 59.5,43.4 C 64.2,42.8 68.6,44 72.8,47.2' },
    { stroke: 'M 63.3,54.8 C 68,55 72.6,57.4 76.6,62' },
    { stroke: 'M 65.4,67.2 C 70.1,68.2 74.7,71.6 78.7,77.2' },
    { stroke: 'M 44.3,38.4 C 46,42.4 47.9,46.2 48.7,50.4', width: 1.7 },
    { dot: 'M 28,36.4 C 28.9,32.6 32.3,30.6 35.9,31.6 C 35.2,35.6 31.8,37.8 28,36.4 Z' },
    { dot: 'M 15.4,58.4 C 16,55.8 17.9,54.6 19.6,55.2 C 19.6,57.8 17.7,59.6 15.4,58.4 Z' },
    { stroke: 'M 17.9,65.2 C 20.5,64.8 22.8,63.4 24.4,61.4', width: 1.7 },
  ],
  Q: [
    // The spikes are cut from one piece of wood: each has light of its own, but no line parts
    // them below the gaps.
    ...TIPS.map((tip, i) => {
      const [left, right] = [GAPS[i], GAPS[i + 1]];
      return {
        fill: `M ${left} L ${tip} L ${right} L ${Math.min(75, right[0] + 1)},65 L ${Math.max(25, left[0])},65 Z`,
        ridge: [tip, [(left[0] + right[0]) / 2, 62]],
        bare: true,
      };
    }),
    { stroke: `M ${GAPS[0]} ${TIPS.map((tip, i) => `L ${tip} L ${GAPS[i + 1]}`).join(' ')}` },
    {
      fill: `M 21.9,64.2 L 23.8,58.8 C 27.6,61.8 33.4,61.4 36.4,55.4 C 39.6,59 46.6,59 50,54.7
             C 53.4,59 60.4,59 63.6,55.4 C 66.6,61.4 72.4,61.8 76.2,58.8 L 78.1,64.2 L 75.2,69
             C 60,63 40,63 24.8,69 Z`,
      shade: 0.1,
    },
    ...foot('24.8,69', '24.9,75.2', [63, 70]),
    ...[
      [13.2, 25.3],
      [31, 18.7],
      [50, 16.6],
      [69, 18.7],
      [86.8, 25.3],
    ].map(([x, y]) => ({ fill: circle(x, y, 5.4) })),
  ],
  K: [
    ...cross(50, 12, 26, 17.4, 5.7),
    {
      fill: `M 50,51 C 48,44.4 43.2,38.4 43.2,32.6 C 43.2,28.6 46,26 50,26
             C 54,26 56.8,28.6 56.8,32.6 C 56.8,38.4 52,44.4 50,51 Z`,
    },
    { fill: LOBE },
    { fill: mirrored(LOBE) },
    ...foot('23.2,64.1', '24.6,73.4', [59.6, 69.4]),
  ],
};

/**
 * The figurines in lines of moves: the same silhouettes in one light colour, with the few lines
 * that can still be told apart at the size of a letter. `light` is what the silhouette has to
 * have besides the parts of the piece.
 */
const FIGURINES = {
  K: {
    light: ['M 50,8 L 50,32', 'M 39,17.4 L 61,17.4'],
    dark: [
      'M 50,66 L 50,50 C 45.5,42 42.5,37 42,31',
      'M 50,50 C 54.5,42 57.5,37 58,31',
      'M 24,73.4 C 40,69 60,69 76,73.4',
    ],
  },
  Q: { light: [], dark: ['M 23,69.4 C 40,63.4 60,63.4 77,69.4'] },
  R: { light: [], dark: ['M 26,36.4 L 74,36.4', 'M 28,71.4 L 72,71.4'] },
  B: {
    light: [],
    dark: ['M 50,34.5 L 50,53.5', 'M 40.5,44 L 59.5,44', 'M 37,62.6 C 46,60.6 54,60.6 63,62.6'],
  },
  N: { light: [], dark: ['M 27.5,37.4 L 34,33', 'M 52,32 C 62,44 66,60 65.6,90'] },
};

/** One figurine as an SVG file. */
function figurine(kind) {
  const { light, dark } = FIGURINES[kind];
  const paths = (list) => list.map((d) => `<path d="${d.replace(/\s+/g, ' ')}"/>`).join('');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="2 3 96 96" stroke-linecap="round" stroke-linejoin="round"><g fill="#f7efe5" stroke="#f7efe5" stroke-width="2.5">${paths(
    PIECES[kind].filter(({ fill }) => fill).map(({ fill }) => fill),
  )}</g><g fill="none" stroke="#f7efe5" stroke-width="8">${paths(light)}</g><g fill="none" stroke="#2a2622" stroke-width="5.5">${paths(dark)}</g></svg>\n`;
}

/* global document, Path2D, OffscreenCanvas */
/** Runs in the page: draws one piece and returns it as a data URL. */
function drawPiece({ parts, wood, line, size, over, quality, seed }) {
  const full = size * over;
  const unit = full / 100;
  const hash = (x, y) => {
    let h = Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ Math.imul(seed, 2147378919);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  };
  const smooth = (t) => t * t * (3 - 2 * t);
  const noise = (x, y) => {
    const x0 = Math.floor(x);
    const y0 = Math.floor(y);
    const fx = smooth(x - x0);
    const fy = smooth(y - y0);
    const top = hash(x0, y0) * (1 - fx) + hash(x0 + 1, y0) * fx;
    const bottom = hash(x0, y0 + 1) * (1 - fx) + hash(x0 + 1, y0 + 1) * fx;
    return top * (1 - fy) + bottom * fy;
  };
  const rgb = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
  const ramp = wood.ramp.map(([at, colour]) => [at, rgb(colour)]);
  const colourAt = (t) => {
    const at = Math.min(1, Math.max(0, t));
    let i = 1;
    while (ramp[i][0] < at) i++;
    const [from, a] = ramp[i - 1];
    const [to, b] = ramp[i];
    const share = (at - from) / (to - from);
    return a.map((value, k) => value + (b[k] - value) * share);
  };
  const under = wood.under.map(rgb);

  /** Fine lines that rise a little to the right, with broader ones between them; about 0. */
  const grainAt = (x, y) => {
    const along = x * 0.97 - y * 0.22;
    const across = y * 0.97 + x * 0.22 + (noise(x * 0.03, y * 0.03) - 0.5) * 2.5;
    const fine = noise(along * 0.13, across * 2) - 0.5;
    const finer = noise(along * 0.28 + 40, across * 3.6 + 40) - 0.5;
    const broad = noise(along * 0.04 + 90, across * 0.35 + 90) - 0.5;
    // Scratched and not printed: here the lines are strong, there they are nearly gone.
    const strength = 0.25 + 1.6 * noise(along * 0.06 + 20, across * 0.4 + 60) ** 1.3;
    return (fine + finer) * strength + broad * 0.35;
  };

  const layer = () => {
    const canvas = new OffscreenCanvas(full, full);
    const context = canvas.getContext('2d', { willReadFrequently: true });
    return { canvas, context };
  };
  const { canvas: sheet, context: out } = layer();

  /** The part as a lit piece of wood, without its outline. */
  const carve = (part) => {
    const { canvas, context } = layer();
    context.scale(unit, unit);
    context.fill(new Path2D(part.fill));
    const image = context.getImageData(0, 0, full, full);
    const { data } = image;
    // The mask made soft falls off at the edges of the part: where to, says how it is lit there.
    const { canvas: softCanvas, context: soft } = layer();
    soft.filter = `blur(${1.7 * unit}px)`;
    soft.drawImage(canvas, 0, 0);
    const blurred = soft.getImageData(0, 0, full, full).data;
    softCanvas.width = 0;

    let [left, top, right, bottom] = [full, full, 0, 0];
    for (let y = 0; y < full; y++) {
      for (let x = 0; x < full; x++) {
        if (!data[(y * full + x) * 4 + 3]) continue;
        left = Math.min(left, x);
        right = Math.max(right, x);
        top = Math.min(top, y);
        bottom = Math.max(bottom, y);
      }
    }
    const width = right - left;
    const height = bottom - top;
    const heightAt = (x, y) =>
      blurred[
        (Math.min(full - 1, Math.max(0, y)) * full + Math.min(full - 1, Math.max(0, x))) * 4 + 3
      ] / 255;
    const step = Math.round(0.5 * unit);
    for (let y = Math.max(0, top); y <= bottom; y++) {
      for (let x = left; x <= right; x++) {
        const at = (y * full + x) * 4;
        if (!data[at + 3]) continue;
        const u = (x - left) / width;
        const v = (y - top) / height;
        const grain = grainAt(x / unit, y / unit);
        let colour;
        if (part.under) {
          colour = under[0].map((value, k) => value + (under[1][k] - value) * (0.3 * u + 0.7 * v));
        } else {
          // The slope of the edge towards the light, which comes from the upper left.
          const slope =
            (heightAt(x + step, y) - heightAt(x - step, y)) * 0.86 +
            (heightAt(x, y + step) - heightAt(x, y - step)) * 0.5;
          // A narrow part is turned less far away from the light than a wide one.
          const turn = Math.min(1, 0.5 + width / (60 * unit));
          let t = 0.48 + (u * 0.9 + v * 0.16 - 0.53) * turn;
          if (part.ridge) {
            // A spike has two faces: the light one ends in shadow at the ridge between them.
            const [[x0, y0], [x1, y1]] = part.ridge;
            const off = x / unit - (x0 + ((x1 - x0) * (y / unit - y0)) / (y1 - y0));
            t += (off < 0 ? 0.17 : -0.2) * Math.max(0, 1 - Math.abs(off) / 6);
          }
          t += part.shade ?? 0;
          t -= part.light ?? 0;
          t -= slope * (slope > 0 ? 0.55 : 0.3);
          colour = colourAt(t);
        }
        const tint = 1 + grain * wood.grain * 2;
        for (let k = 0; k < 3; k++) data[at + k] = Math.min(255, colour[k] * tint);
      }
    }
    context.putImageData(image, 0, 0);
    return canvas;
  };

  const inUnits = (draw) => {
    out.save();
    out.scale(unit, unit);
    draw();
    out.restore();
  };
  out.strokeStyle = out.fillStyle = wood.line;
  for (const part of parts) {
    if (part.fill) out.drawImage(carve(part), 0, 0);
    if (part.bare) continue;
    inUnits(() => {
      if (part.dot) {
        out.fill(new Path2D(part.dot));
        return;
      }
      out.lineCap = part.stroke ? 'round' : 'butt';
      out.lineWidth = part.width ?? line;
      const path = new Path2D(part.fill ?? part.stroke);
      // Right angles keep their corners, sharper ones are rounded off.
      out.lineJoin = 'round';
      out.stroke(path);
      out.lineJoin = 'miter';
      out.miterLimit = 1.6;
      if (part.fill) out.stroke(path);
    });
  }

  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = size;
  const context = canvas.getContext('2d');
  context.imageSmoothingQuality = 'high';
  context.drawImage(sheet, 0, 0, size, size);
  return canvas.toDataURL('image/webp', quality);
}

const folder = new URL('../public/pieces/carved/', import.meta.url);
await mkdir(folder, { recursive: true });
const browser = await chromium.launch();
const page = await browser.newPage();
let total = 0;
for (const [colour, wood] of Object.entries(WOODS)) {
  for (const [index, [kind, parts]] of Object.entries(PIECES).entries()) {
    const url = await page.evaluate(drawPiece, {
      parts,
      wood,
      line: LINE,
      size: SIZE,
      over: OVER,
      quality: QUALITY,
      seed: (colour === 'w' ? 20 : 60) + index,
    });
    const bytes = Buffer.from(url.split(',')[1], 'base64');
    total += bytes.length;
    await writeFile(new URL(`${colour}${kind}.webp`, folder), bytes);
  }
}
await browser.close();
console.log(`public/pieces/carved/: 12 pictures, ${Math.round(total / 1024)} kB`);

const small = new URL('../public/pieces/figurines/', import.meta.url);
await mkdir(small, { recursive: true });
for (const kind of Object.keys(FIGURINES)) {
  await writeFile(new URL(`w${kind}.svg`, small), figurine(kind));
}
console.log('public/pieces/figurines/: 5 drawings for lines of moves');
