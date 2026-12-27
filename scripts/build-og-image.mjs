// Draws public/og.png, the picture that messengers and social networks show with a link to the
// site: the logo, the name, the promise in both languages and the position of the home page.
//
// Usage: node scripts/build-og-image.mjs     (needs the browser: npx playwright install chromium)
//
// It is drawn from the site's own files: the logo of public/favicon.svg, the colours of
// src/styles/tokens.css, the font, the pieces in public/pieces/standard/ and the position of
// src/features/home/heroPosition.ts, which Node reads as it is (types and nothing else to strip).
// Everything goes into the page as data, so the browser asks no server for anything.
import { chromium } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { HERO_FEN, HERO_LAST_MOVE, piecesOf } from '../src/features/home/heroPosition.ts';

const WIDTH = 1200;
const HEIGHT = 630;
const SQUARE = 90;

const at = (path) => fileURLToPath(new URL(`../${path}`, import.meta.url));
const read = (path) => readFileSync(at(path), 'utf8');
const dataUrl = (path, type) => `data:${type};base64,${readFileSync(at(path)).toString('base64')}`;

const font = (script) => `@font-face {
  font-family: 'Inter Variable';
  font-weight: 100 900;
  src: url(${dataUrl(`node_modules/@fontsource-variable/inter/files/inter-${script}-wght-normal.woff2`, 'font/woff2')});
  ${script === 'cyrillic' ? 'unicode-range: U+0400-04FF;' : ''}
}`;

/** The left and top edge of a square, in pixels: 'a8' is the first. */
const placeOf = (square) => [
  'abcdefgh'.indexOf(square[0]) * SQUARE,
  (8 - Number(square[1])) * SQUARE,
];
const box = ([left, top]) => `left:${left}px;top:${top}px`;

// The wood of the board: the same piece for each square as `squareTexture` in src/board/themes.ts.
const wood = Array.from({ length: 64 }, (_, index) => {
  const file = index % 8;
  const rank = Math.floor(index / 8);
  const piece = (file * 3 + rank * 5) % 16;
  const shift = [piece % 4, Math.floor(piece / 4)].map((at) => `${(at * 100) / 3}%`).join(' ');
  const tone = (file + rank) % 2 ? 'light' : 'dark';
  return `<i class="${tone}" style="${box([file * SQUARE, (7 - rank) * SQUARE])};background-position:${shift}"></i>`;
});
const woodOf = (tone) => dataUrl(`public/boards/wood-${tone}.webp`, 'image/webp');

const marks = [HERO_LAST_MOVE.from, HERO_LAST_MOVE.to].map(
  (square) => `<i class="mark" style="${box(placeOf(square))}"></i>`,
);
const pieces = piecesOf(HERO_FEN).map(
  ({ piece, column, row }) =>
    `<img style="${box([column * SQUARE, row * SQUARE])}" src="${dataUrl(`public/pieces/standard/${piece}.svg`, 'image/svg+xml')}">`,
);
// The favicon cut to the tower: the tile behind it has the colour of the page.
const logo = read('public/favicon.svg').replace(
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32">',
  '<svg class="logo" viewBox="6.4 4.6 19.2 22.7">',
);

const html = `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><style>
${read('src/styles/tokens.css')}
${font('cyrillic')}
${font('latin')}
* { box-sizing: border-box; margin: 0; }
body { position: relative; width: ${WIDTH}px; height: ${HEIGHT}px; overflow: hidden;
  background: var(--bg); color: var(--text); font-family: var(--font); }
.words { position: absolute; left: 64px; top: 0; bottom: 0; width: 560px;
  display: flex; flex-direction: column; justify-content: center; }
.brand { display: flex; align-items: center; gap: 24px; }
.logo { flex: none; height: 84px; width: 71px; }
h1 { font-size: 68px; font-weight: 750; letter-spacing: -0.03em; line-height: 1; white-space: nowrap; }
.promise { margin-top: 44px; font-size: 38px; font-weight: 650; line-height: 1.25; letter-spacing: -0.015em; }
.promise.second { margin-top: 26px; color: var(--text-dim); font-size: 30px; font-weight: 500; }
.promise b { color: var(--accent-hover); font-weight: inherit; }
/* The board runs off the picture at the top, at the right and at the bottom. */
.board { position: absolute; left: 676px; top: -45px; width: ${SQUARE * 8}px; height: ${SQUARE * 8}px;
  box-shadow: 0 0 60px rgb(0 0 0 / 0.5); }
.board > * { position: absolute; width: ${SQUARE}px; height: ${SQUARE}px; }
.light, .dark { background-size: 400% 400%; }
.light { background-image: url(${woodOf('light')}); }
.dark { background-image: url(${woodOf('dark')}); }
.mark { background: rgb(255 255 0 / 0.5); }
</style></head><body>
<div class="words">
  <div class="brand">${logo}<h1>Chess Learn</h1></div>
  <p class="promise"><b>Learn chess for free.</b><br>No ads, no account.</p>
  <p class="promise second" lang="ru">Шахматы для всех, бесплатно.<br>Без рекламы и\u00A0без регистрации.</p>
</div>
<div class="board">${wood.join('')}${marks.join('')}${pieces.join('')}</div>
</body></html>`;

const browser = await chromium.launch();
try {
  const page = await browser.newPage({ viewport: { width: WIDTH, height: HEIGHT } });
  await page.setContent(html, { waitUntil: 'load' });
  await page.evaluate('document.fonts.ready');
  const image = await page.screenshot({ path: at('public/og.png') });
  console.log(`public/og.png: ${WIDTH} × ${HEIGHT}, ${Math.round(image.length / 1024)} kB`);
} finally {
  await browser.close();
}
