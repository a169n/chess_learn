// Draws the pictures of the brand that are not vector drawings, from the site's own files:
//
//   public/og-<language>.png   what messengers and social networks show with a link to the site:
//                              the name, the slogan and Tai behind a chessboard
//   public/og.png              a copy of the English one, at the address of the first months
//   public/favicon.ico         the icon of a browser tab at 16, 32 and 48 px, from favicon.svg
//   public/apple-touch-icon.png, public/icons/   the icon on the screen of a phone
//
// Usage: node scripts/build-brand.mjs     (needs the browser: npx playwright install chromium)
//
// The words come from src/i18n/<language>/brand.ts, which Node reads as it is (types and nothing
// else to strip); the drawings from src/brand/; the colours from src/styles/tokens.css. Everything
// goes into the page as data, so the browser asks no server for anything.
import { chromium } from '@playwright/test';
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { brand as en } from '../src/i18n/en/brand.ts';
import { brand as kk } from '../src/i18n/kk/brand.ts';
import { brand as ru } from '../src/i18n/ru/brand.ts';
import { sloganOf } from '../src/lib/slogan.ts';

const WORDS = { en, ru, kk };
const WIDTH = 1200;
const HEIGHT = 630;
/** The size of a square of the board, in pixels, before it is tilted. */
const SQUARE = 140;
const FILES = 12;
const RANKS = 4;

const at = (path) => fileURLToPath(new URL(`../${path}`, import.meta.url));
const read = (path) => readFileSync(at(path), 'utf8').trim();
const dataUrl = (path, type) => `data:${type};base64,${readFileSync(at(path)).toString('base64')}`;
const save = (path, bytes) => {
  writeFileSync(at(path), bytes);
  console.log(`${path}: ${Math.round(bytes.length / 1024)} kB`);
};

// ---------- The sharing pictures ----------

const font = (script, range) => `@font-face {
  font-family: 'Inter Variable';
  font-weight: 100 900;
  src: url(${dataUrl(`node_modules/@fontsource-variable/inter/files/inter-${script}-wght-normal.woff2`, 'font/woff2')});
  ${range ? `unicode-range: ${range};` : ''}
}`;

// A board seen from its edge: four ranks, the nearest one cut off by the picture.
const board = Array.from({ length: FILES * RANKS }, (_, index) => {
  const file = index % FILES;
  const rank = Math.floor(index / FILES);
  const shift = `${-(file % 4) * SQUARE}px ${-((file * 3 + rank + 2) % 8) * SQUARE}px`;
  const tone = (file + rank) % 2 ? 'light' : 'dark';
  return `<i class="${tone}" style="left:${file * SQUARE}px;top:${rank * SQUARE}px;background-position:${shift}"></i>`;
}).join('');
const woodOf = (tone) => dataUrl(`public/boards/wood-${tone}.webp`, 'image/webp');

const STYLE = `
${read('src/styles/tokens.css')}
${font('cyrillic-ext', 'U+0460-052F')}
${font('cyrillic', 'U+0301, U+0400-045F, U+0490-0491, U+04B0-04B1, U+2116')}
${font('latin')}
* { box-sizing: border-box; margin: 0; }
body { position: relative; width: ${WIDTH}px; height: ${HEIGHT}px; overflow: hidden;
  background: var(--bg); color: var(--text); font-family: var(--font); }
body > * { position: absolute; }
.name { left: 72px; top: 113px; width: auto; height: 94px; }
.words { left: 72px; top: 262px; width: 600px; }
.line { font-size: 46px; font-weight: 650; line-height: 1.26; letter-spacing: -0.015em; text-wrap: balance; }
.line b { color: var(--coat); font-weight: inherit; }
.line b.sentence { display: block; }
.free { margin-top: 24px; color: var(--text-dim); font-size: 32px; font-weight: 500; white-space: nowrap; }
.tai { left: 664px; top: 20px; width: 510px; }
.board { left: 0; right: 0; bottom: 0; height: 134px; overflow: hidden;
  perspective: 1000px; perspective-origin: 50% -150px; background: #895d39; }
.plane { position: absolute; left: -170px; top: 0; width: ${FILES * SQUARE}px; height: ${RANKS * SQUARE}px;
  transform-origin: 50% 0; transform: rotateX(74.5deg); }
.plane i { position: absolute; width: ${SQUARE}px; height: ${SQUARE}px; background-size: ${4 * SQUARE}px ${8 * SQUARE}px; }
.light { background-image: url(${woodOf('light')}); }
.dark { background-image: url(${woodOf('dark')}); }
.pawn { left: 534px; top: 437px; width: 132px; }`;

const drawing = (path, name) => read(path).replace('<svg ', `<svg class="${name}" `);

function sharingPicture(lang) {
  const { before, accent, after, isSentence } = sloganOf(WORDS[lang]);
  return `<!doctype html><html lang="${lang}"><head><meta charset="utf-8"><style>${STYLE}</style></head><body>
${drawing(`src/brand/long-${lang === 'en' ? 'en' : 'kk-ru'}.svg`, 'name')}
<div class="words">
  <p class="line">${before}<b class="${isSentence ? 'sentence' : ''}">${accent}</b>${after}</p>
  <p class="free">${WORDS[lang].share.free}</p>
</div>
${drawing('src/brand/bust.svg', 'tai')}
<div class="board"><div class="plane">${board}</div></div>
<img class="pawn" src="${dataUrl('public/pieces/carved/wP.webp', 'image/webp')}" alt="">
</body></html>`;
}

// ---------- The icons ----------

/** The picture of a phone's icon. The system rounds its corners, so it has none of its own. */
const appIcon = (scale) => `<style>* { margin: 0 } body { background: #f0d9ae; overflow: hidden }
svg { display: block; width: 100vw; height: 100vh; overflow: visible; transform: scale(${scale}) }
</style>${read('src/brand/app-icon.svg')}`;

/** An .ico file that holds PNG pictures: six bytes, sixteen for each picture, the pictures. */
function ico(pictures) {
  const head = Buffer.alloc(6 + 16 * pictures.length);
  head.writeUInt16LE(1, 2);
  head.writeUInt16LE(pictures.length, 4);
  let offset = head.length;
  pictures.forEach(({ size, bytes }, index) => {
    const entry = 6 + 16 * index;
    head.writeUInt8(size, entry);
    head.writeUInt8(size, entry + 1);
    head.writeUInt16LE(1, entry + 4);
    head.writeUInt16LE(32, entry + 6);
    head.writeUInt32LE(bytes.length, entry + 8);
    head.writeUInt32LE(offset, entry + 12);
    offset += bytes.length;
  });
  return Buffer.concat([head, ...pictures.map(({ bytes }) => bytes)]);
}

const browser = await chromium.launch();
try {
  const draw = async (html, width, height = width, options = {}) => {
    const page = await browser.newPage({ viewport: { width, height } });
    await page.setContent(html, { waitUntil: 'load' });
    await page.evaluate('document.fonts.ready');
    const bytes = await page.screenshot(options);
    await page.close();
    return bytes;
  };

  for (const lang of Object.keys(WORDS)) {
    const bytes = await draw(sharingPicture(lang), WIDTH, HEIGHT);
    save(`public/og-${lang}.png`, bytes);
    if (lang === 'en') save('public/og.png', bytes);
  }

  const tab = dataUrl('public/favicon.svg', 'image/svg+xml');
  const sizes = [];
  for (const size of [16, 32, 48]) {
    const html = `<style>* { margin: 0 } img { display: block }</style><img src="${tab}" width="${size}" height="${size}">`;
    sizes.push({ size, bytes: await draw(html, size, size, { omitBackground: true }) });
  }
  save('public/favicon.ico', ico(sizes));

  save('public/apple-touch-icon.png', await draw(appIcon(1), 180));
  save('public/icons/icon-192.png', await draw(appIcon(1), 192));
  save('public/icons/icon-512.png', await draw(appIcon(1), 512));
  // Android may cut a circle of four fifths of the width out of this one.
  save('public/icons/maskable-512.png', await draw(appIcon(0.86), 512));
} finally {
  await browser.close();
}
