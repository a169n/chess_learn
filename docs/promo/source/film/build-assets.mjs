// Takes the look of the site over into the film: pieces, wood, brand, ranks, Inter. Needed once for every new look.
//   node build-assets.mjs [carved|kaneo|standard]
// (without a name: carved). The pieces and the wood are drawn again by the site's own scripts, only larger, in
// tmp/redraw/; the repository is only read. Writes assets/{pieces,boards,ranks,brand,fonts}/, assets/pieces.json
// (outlines for the cut-outs of the 3D board) and assets/look.json.
import { execFileSync } from 'child_process';
import fs from 'fs'; import path from 'path';
import { chromium } from '@playwright/test';
process.chdir(import.meta.dirname);
const SET = process.argv[2] || 'carved', REPO = path.resolve('../../../..'), T = 'tmp/redraw';
if (!fs.existsSync(`${REPO}/public/pieces/${SET}`)) { console.error('usage: node build-assets.mjs [carved|kaneo|standard]'); process.exit(1); }
for (const d of ['scripts', 'public/boards']) fs.mkdirSync(`${T}/${d}`, { recursive: true });
for (const d of ['pieces', 'boards', 'ranks', 'brand', 'fonts']) { fs.rmSync(`assets/${d}`, { recursive: true, force: true }); fs.mkdirSync(`assets/${d}`, { recursive: true }); }
// a script of the site with larger pictures; it writes next to itself, that is into tmp/redraw/public
const redraw = (name, size, quality) => { let c = fs.readFileSync(`${REPO}/scripts/${name}`, 'utf8'); const q = c.replace(/const SIZE = \d+/, `const SIZE = ${size}`).replace(/const QUALITY = [\d.]+/, `const QUALITY = ${quality}`); if (q === c) throw new Error(`${name}: no SIZE in it, look at the script`); fs.writeFileSync(`${T}/scripts/${name}`, q); execFileSync('node', [`${T}/scripts/${name}`], { stdio: 'inherit' }); };
redraw('build-wood.mjs', 512, 0.92);
for (const k of ['light', 'dark']) fs.copyFileSync(`${T}/public/boards/wood-${k}.webp`, `assets/boards/wood-${k}-2k.webp`);
if (SET === 'carved') { redraw('build-pieces.mjs', 1024, 0.95); for (const f of fs.readdirSync(`${T}/public/pieces/carved`).filter((x) => /^[wb][KQRBNP]\.webp$/.test(x))) fs.copyFileSync(`${T}/public/pieces/carved/${f}`, `assets/pieces/${f}`); }
else for (const f of fs.readdirSync(`${REPO}/public/pieces/${SET}`).filter((x) => x.endsWith('.svg'))) fs.copyFileSync(`${REPO}/public/pieces/${SET}/${f}`, `assets/pieces/${f}`);
for (const f of fs.readdirSync(`${REPO}/public/ranks`)) fs.copyFileSync(`${REPO}/public/ranks/${f}`, `assets/ranks/${f}`);
fs.copyFileSync(`${REPO}/src/brand/long-kk-ru.svg`, 'assets/brand/long-kk-ru.svg');
for (const k of ['latin', 'cyrillic', 'cyrillic-ext']) fs.copyFileSync(`${REPO}/node_modules/@fontsource-variable/inter/files/inter-${k}-wght-normal.woff2`, `assets/fonts/inter-${k}-wght-normal.woff2`);

// The outlines of a picture: marching squares over its opacity `a` (n x n), cut at `level`, between the middles of the
// points. Gives closed rings; a ring runs with the picture at one side, so a hole runs the other way round.
function outlines(a, n, level) {
  const v = (x, y) => (x < 0 || y < 0 || x >= n || y >= n ? 0 : a[y * n + x]), next = new Map(), at = new Map();
  for (let y = -1; y < n; y++) for (let x = -1; x < n; x++) {
    const c = [[x, y], [x + 1, y], [x + 1, y + 1], [x, y + 1]], h = c.map((p) => v(...p)), into = [], out = [];
    for (let i = 0; i < 4; i++) {
      const j = (i + 1) % 4, was = h[i] >= level; if (was === h[j] >= level) continue;
      const k = (level - h[i]) / (h[j] - h[i]), key = [c[i], c[j]].map((p) => p.join()).sort().join(' ');
      at.set(key, [c[i][0] + (c[j][0] - c[i][0]) * k + 0.5, c[i][1] + (c[j][1] - c[i][1]) * k + 0.5]); (was ? out : into).push([i, key]);
    }
    for (const [i, key] of out) next.set(key, into.reduce((b, q) => ((q[0] - i + 4) % 4 < (b[0] - i + 4) % 4 ? q : b))[1]);
  }
  const rings = [];
  while (next.size) { let k = next.keys().next().value; const r = []; while (next.has(k)) { r.push(at.get(k)); const q = next.get(k); next.delete(k); k = q; } rings.push(r); }
  return rings;
}
const signed = (r) => r.reduce((s, q, i) => s + q[0] * r[(i + 1) % r.length][1] - r[(i + 1) % r.length][0] * q[1], 0) / 2, area = (r) => Math.abs(signed(r));
const holds = (r, [x, y]) => { let c = false; for (let i = 0, j = r.length - 1; i < r.length; j = i++) if (r[i][1] > y !== r[j][1] > y && x < ((r[j][0] - r[i][0]) * (y - r[i][1])) / (r[j][1] - r[i][1]) + r[i][0]) c = !c; return c; };
// [[outline, hole ...] ...], as THREE.Shape wants them
const shapesOf = (rings) => { const big = rings.reduce((a, b) => (area(b) > area(a) ? b : a)), way = Math.sign(signed(big)); return rings.filter((r) => Math.sign(signed(r)) === way).map((r) => [r, ...rings.filter((q) => Math.sign(signed(q)) === -way && holds(r, q[0]))]); };

const b2 = await chromium.launch(), p2 = await b2.newPage();
const out = {};
for (const f of fs.readdirSync('assets/pieces').filter((x) => /\.(svg|webp)$/.test(x))) {
  const raw = fs.readFileSync(`assets/pieces/${f}`), svg = f.endsWith('.svg') ? 'data:image/svg+xml;base64,' + Buffer.from(raw.toString('utf8').replace(/height="50mm"/, 'height="400"').replace(/width="50mm"/, 'width="400"')).toString('base64') : 'data:image/webp;base64,' + raw.toString('base64');
  const alpha = await p2.evaluate(async (s) => {
    const i = new Image(); i.src = s; await i.decode();
    const c = document.createElement('canvas'); c.width = c.height = 400; const x = c.getContext('2d'); x.filter = 'blur(1px)'; x.drawImage(i, 0, 0, 400, 400);
    const d = x.getImageData(0, 0, 400, 400).data; return Array.from({ length: 160000 }, (_, k) => d[k * 4 + 3]);
  }, svg);
  const polys = shapesOf(outlines(alpha, 400, 110));
  // the largest outlines, thinned: a point is kept if it is more than .35 px off the line between its neighbours
  const dp = (pts, e) => { if (pts.length < 3) return pts; let m = 0, k = 0; const [a, z] = [pts[0], pts[pts.length - 1]], L = Math.hypot(z[0] - a[0], z[1] - a[1]) || 1e-9;
    for (let i = 1; i < pts.length - 1; i++) { const d = L < 1e-6 ? Math.hypot(pts[i][0] - a[0], pts[i][1] - a[1]) : Math.abs((z[0] - a[0]) * (a[1] - pts[i][1]) - (a[0] - pts[i][0]) * (z[1] - a[1])) / L; if (d > m) { m = d; k = i; } }
    return m > e ? [...dp(pts.slice(0, k + 1), e).slice(0, -1), ...dp(pts.slice(k), e)] : [a, z]; };
  const ring = (r) => { const h = r.length >> 1; return [...dp(r.slice(0, h + 1), 0.35).slice(0, -1), ...dp(r.slice(h), 0.35)].slice(0, -1).map((q) => q.map((v) => +(v / 400).toFixed(5))); };
  out[f.slice(0, 2)] = polys.filter((poly) => area(poly[0]) > 200).map((poly) => poly.filter((r, i) => i === 0 || area(r) > 60).map(ring));
  const all = out[f.slice(0, 2)].flat(2); console.log(f, out[f.slice(0, 2)].length, all.length, 'y', Math.min(...all.map((q) => q[1])), Math.max(...all.map((q) => q[1])), 'x', Math.min(...all.map((q) => q[0])), Math.max(...all.map((q) => q[0])));
}
await b2.close();
fs.writeFileSync('assets/pieces.json', JSON.stringify(out));

// the foot: the lowest point of the pieces, where they stand on the board
const foot = Math.max(...Object.values(out).flat(3).map((q) => q[1]));
fs.writeFileSync('assets/look.json', JSON.stringify({ set: SET, ext: SET === 'carved' ? 'webp' : 'svg', foot, credit: SET === 'kaneo' ? 'Chess pieces: Kaneo by Kadagaden, CC BY 4.0 (outline changed)' : '' }));
console.log(fs.readFileSync('assets/look.json', 'utf8'));
