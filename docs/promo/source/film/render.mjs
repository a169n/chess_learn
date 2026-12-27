// Makes pictures and films out of index.html.
//   node render.mjs still <lang> <format> <t …>          tmp/still-<lang>-<t>.png
//   node render.mjs sheet <lang> <format> [from to step] [cols]   tmp/sheet-….jpg (every half second)
//   node render.mjs video <lang> <format> [pages=2]       out/<name>.mp4 (with ../audio/music.wav if it is there)
//   node render.mjs frames <lang> <format> <from> <to>  draw only these seconds again (after a scene was recorded anew), then encode
//   node render.mjs encode <lang> <format>            the film again from the pictures that are there
//   node render.mjs poster <lang> <format>
import { createRequire } from 'module';
import http from 'http'; import fs from 'fs'; import path from 'path'; import { execFileSync } from 'child_process';
import { chromium } from '@playwright/test';
const PAGES = Math.min(3, Number(process.env.PAGES) || 2); // browser pages at once; PAGES=3 on a free machine
const HERE = import.meta.dirname; process.chdir(HERE);
const SCORE = createRequire(import.meta.url)('./score.js');
const [mode, lang = 'ru', format = '9x16', ...rest] = process.argv.slice(2);
const OUT = path.join(HERE, '../out'); fs.mkdirSync(OUT, { recursive: true }); fs.mkdirSync('tmp', { recursive: true });
const FF = process.env.FFMPEG || 'ffmpeg', MIME = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.woff2': 'font/woff2', '.ttf': 'font/ttf' };
const srv = http.createServer((q, r) => { const f = path.join(HERE, path.posix.normalize(decodeURIComponent(q.url.split('?')[0]))); if (!f.startsWith(HERE) || !fs.existsSync(f)) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'Content-Type': MIME[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r); });
await new Promise((r) => srv.listen(0, '127.0.0.1', r));
const WIDE = format === '16x9', SIZE = WIDE ? { width: 1920, height: 1080 } : { width: 1080, height: 1920 };
const browsers = [];
async function page(extra = '') {
  const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }); browsers.push(b);
  const p = await b.newPage({ viewport: SIZE });
  p.on('pageerror', (e) => console.error('page:', e.stack || e)); p.on('console', (m) => { if (m.type() === 'error' && !/404|^font failed/.test(m.text())) /* the engine's own fonts are left out here, the film draws no word with them */ console.error('page:', m.text()); });
  await p.goto(`http://127.0.0.1:${srv.address().port}/index.html?lang=${lang}&format=${format}${extra}`);
  await p.waitForFunction(() => window.READY === true, null, { timeout: 120000 });
  return p;
}
const grab = async (p, t, fmt = 'jpeg', scale = 1) => { const u = await p.evaluate(([t, f, s]) => { if (f !== 'jpeg') return window.renderAt(t, f, s); window.renderAt(t, 'none', s); return document.getElementById('c').toDataURL('image/jpeg', 1); }, [t, fmt, scale]); /* 1: colour in full size, nothing thrown away before the film is pressed */ return Buffer.from(u.slice(u.indexOf(',') + 1), 'base64'); };
const NAME = `tai-promo-${lang}${WIDE ? '-wide' : ''}`;
async function pool(ts, n, fn, extra) { let i = 0; await Promise.all(Array.from({ length: Math.min(n, ts.length) }, async () => { const p = await page(extra); while (i < ts.length) { const k = i++; await fn(p, ts[k], k); } })); }

if (mode === 'frames') { // e.g. frames ru 9x16 3.5 6.5  and  frames ru 9x16 22 23
  const [a, b] = rest.map(Number), dir = `tmp/frames-${NAME}`, list = []; for (let i = Math.round(a * SCORE.FPS); i < Math.min(SCORE.FRAMES, Math.round(b * SCORE.FPS)); i++) list.push(i);
  await pool(list, PAGES, async (p, i) => fs.writeFileSync(`${dir}/${String(i).padStart(4, '0')}.jpg`, await grab(p, i / SCORE.FPS, 'jpeg'))); console.log(dir, list.length, 'pictures');
} else if (mode === 'still') await pool(rest.map(Number), 2, async (p, t) => { fs.writeFileSync(`tmp/still-${lang}-${t}.png`, await grab(p, t, 'png')); });
else if (mode === 'sheet') {
  const [a = 0, b = SCORE.DURATION, step = 0.5, cols = 8] = rest.map(Number), ts = []; for (let t = a; t < b - 1e-6; t += step) ts.push(Math.round(t * 30) / 30);
  const dir = fs.mkdtempSync('tmp/sh-');
  await pool(ts, PAGES, async (p, t, k) => { fs.writeFileSync(`${dir}/${String(k).padStart(3, '0')}.jpg`, await grab(p, t, 'jpeg')); });
  const out = `tmp/sheet-${lang}-${format}-${a}-${b}.jpg`, w = WIDE ? 480 : 270;
  execFileSync(FF, ['-v', 'error', '-y', '-i', `${dir}/%03d.jpg`, '-vf', `scale=${w}:-2,tile=${cols}x${Math.ceil(ts.length / cols)}:padding=6:color=white`, '-frames:v', '1', '-q:v', '3', out]);
  fs.rmSync(dir, { recursive: true }); console.log(out, ts.length);
} else if (mode === 'poster') { const p = await page('&poster=1'); fs.writeFileSync(`${OUT}/${NAME}-poster.png`, await grab(p, 0, 'png')); }
else if (mode === 'video' || mode === 'encode') { // encode: the pictures of the last `video` once more
  const N = SCORE.FRAMES, pages = Math.min(3, Number(rest[0]) || PAGES), dir = `tmp/frames-${NAME}`; if (mode === 'video') { fs.rmSync(dir, { recursive: true, force: true }); fs.mkdirSync(dir, { recursive: true }); }
  const t0 = Date.now(); let done = 0;
  if (mode === 'video') await pool(Array.from({ length: N }, (_, i) => i), pages, async (p, i) => { fs.writeFileSync(`${dir}/${String(i).padStart(4, '0')}.jpg`, await grab(p, i / SCORE.FPS, 'jpeg')); if (++done % 60 === 0) console.log(`${NAME} ${done}/${N} ${((Date.now() - t0) / 1000).toFixed(0)}s`); });
  const wav = path.join(HERE, '../audio/music.wav'), snd = fs.existsSync(wav);
  // the soft light behind Tai needs more bits than the rest, or it breaks into rings; the film must stay under 15 MB
  const e = SCORE.ev, fr = (t) => Math.round(t * SCORE.FPS), zones = [[e.s2.cut, e.s3.cut], [e.s6.taiCut, e.s6.boardCut], [e.s6.wingsCut, SCORE.DURATION]].map(([a, b]) => `${fr(a)},${fr(b) - 1},b=1.6`).join('/');
  let crf = 22, size; // the carved wood is rich in detail: below this the film is over 15 MB
  do { execFileSync(FF, ['-v', 'error', '-y', '-framerate', String(SCORE.FPS), '-i', `${dir}/%04d.jpg`, ...(snd ? ['-i', wav, '-map', '0:v', '-map', '1:a', '-c:a', 'aac', '-b:a', '192k', '-ar', '48000'] : []),
    '-vf', 'scale=in_range=full:in_color_matrix=bt601:out_range=tv:out_color_matrix=bt709:flags=lanczos+accurate_rnd+full_chroma_int+full_chroma_inp,format=yuv420p', '-c:v', 'libx264', '-preset', 'slow', '-profile:v', 'high', '-level', '4.1', '-refs', '4', /* old phones play this */ '-crf', String(crf), '-aq-mode', '3', '-x264-params', `chroma-qp-offset=-6:deadzone-inter=8:deadzone-intra=6:no-dct-decimate=1:zones=${zones}`, '-maxrate', '12M', '-bufsize', '24M', '-g', '60', '-pix_fmt', 'yuv420p', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-colorspace', 'bt709', '-color_range', 'tv',
    '-metadata', 'title=Tai Chess', '-metadata', `comment=${JSON.parse(fs.readFileSync('assets/look.json', 'utf8')).credit}`, '-t', String(SCORE.DURATION), '-movflags', '+faststart', `${OUT}/${NAME}.part.mp4`]);
    size = fs.statSync(`${OUT}/${NAME}.part.mp4`).size; console.log(`crf ${crf}: ${(size / 1e6).toFixed(1)} MB`); crf += size > 17e6 ? 2 : 1; } while (size > 14.8e6 && crf < 26);
  fs.renameSync(`${OUT}/${NAME}.part.mp4`, `${OUT}/${NAME}.mp4`); // the old film stays until the new one is whole
  console.log(`${OUT}/${NAME}.mp4`, (fs.statSync(`${OUT}/${NAME}.mp4`).size / 1e6).toFixed(1), 'MB', snd ? 'with sound' : 'SILENT', ((Date.now() - t0) / 1000).toFixed(0) + 's');
}
for (const b of browsers) await b.close(); srv.close();
