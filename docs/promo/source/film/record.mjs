// Takes the pictures of the real site for the film.
//   node record.mjs <site folder> <scene|all> [ru|kk|both]
// <site folder> holds the built site as `chess_learn/` (../builds/site after build-site.sh).
// Scenes: review-lose  review-win  lesson  BvSRV  yqurd  nmW5w  sF9CC  MkTnq
// Every scene writes assets/shots/<lang>/<scene>-<state>.png and <scene>.json (places in CSS pixels).
// A state "…-h" is the same screen with the piece that is about to move taken off, so that the film
// can draw that piece on its way. Nothing else on a screen is touched.
import http from 'http';
import fs from 'fs';
import path from 'path';
import { chromium } from '@playwright/test';
const HERE = import.meta.dirname;
const [site, sceneArg = 'all', langArg = 'both'] = process.argv.slice(2);
if (!site) { console.error('usage: node record.mjs <site folder> <scene|all> [ru|kk|both]'); process.exit(1); }
const ROOT = fs.realpathSync(site);
const LANGS = langArg === 'both' ? ['ru', 'kk'] : [langArg];

const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.webp': 'image/webp', '.woff2': 'font/woff2', '.wasm': 'application/wasm', '.ico': 'image/x-icon', '.webmanifest': 'application/manifest+json' };
const srv = http.createServer((q, r) => {
  let f = path.join(ROOT, path.posix.normalize(decodeURIComponent(q.url.split('?')[0])));
  if (fs.existsSync(f) && fs.statSync(f).isDirectory()) f = path.join(f, 'index.html');
  if (!f.startsWith(ROOT) || !fs.existsSync(f)) { r.writeHead(404); return r.end(); }
  r.writeHead(200, { 'Content-Type': MIME[path.extname(f)] || 'application/octet-stream' });
  fs.createReadStream(f).pipe(r);
});
await new Promise((r) => srv.listen(0, '127.0.0.1', r));
const BASE = `http://127.0.0.1:${srv.address().port}/chess_learn/`;
const browser = await chromium.launch();

async function open(lang, { height = 844, dsf = 4, profile = null, lesson = null, settings = {} } = {}) {
  const c = await browser.newContext({ viewport: { width: 390, height }, deviceScaleFactor: dsf, isMobile: true, hasTouch: true, colorScheme: 'dark' });
  await c.addInitScript((s) => localStorage.setItem('cl.settings.v1', JSON.stringify(s)), { sound: false, ...settings });
  const p = await c.newPage();
  await p.goto(`${BASE}${lang}/about/`);
  await p.evaluate(async ([prof, les]) => {
    await new Promise((r) => {
      const o = indexedDB.open('chess-learn', 1);
      o.onupgradeneeded = () => { for (const n of ['lessons', 'puzzleProfile', 'puzzleAttempts', 'games', 'reviews']) if (!o.result.objectStoreNames.contains(n)) o.result.createObjectStore(n); };
      o.onsuccess = () => {
        const t = o.result.transaction(['lessons', 'puzzleProfile'], 'readwrite');
        if (prof) t.objectStore('puzzleProfile').put(prof, 'profile');
        if (les) t.objectStore('lessons').put(les, les.lessonId);
        t.oncomplete = () => { o.result.close(); r(); };
      };
    });
  }, [profile, lesson]);
  return p;
}
const dir = (lang) => { const d = path.join(HERE, 'assets/shots', lang); fs.mkdirSync(d, { recursive: true }); return d; };
const sq = (p, n) => p.getByTestId('board').locator(`[data-square="${n}"]`);
const box = async (l) => { const b = await l.first().boundingBox(); return b && [b.x, b.y, b.width, b.height].map((v) => +v.toFixed(2)); };
const boardBox = async (p) => { const a = await box(sq(p, 'a8')), h = await box(sq(p, 'h1')); return [a[0], a[1], h[0] + h[2] - a[0], h[1] + h[3] - a[1]]; };
async function shot(p, lang, name, hide = null) {
  if (hide) await p.addStyleTag({ content: `[data-square="${hide}"] [data-piece]{visibility:hidden!important}` }).then((h) => (p.__h = h));
  await p.screenshot({ path: path.join(dir(lang), `${name}.png`) });
  if (hide) { await p.__h.evaluate((e) => e.remove()); }
}
const save = (lang, scene, o) => fs.writeFileSync(path.join(dir(lang), `${scene}.json`), JSON.stringify(o, null, 1));
const text = async (l) => (await l.innerText()).replace(/\s+/g, ' ').trim();
// The places of the lines of the words `re` inside an element (for the line drawn under them).
const wordRects = (l, src) => l.evaluate((el, src) => {
  const w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT), nodes = []; let s = '';
  while (w.nextNode()) { nodes.push([w.currentNode, s.length]); s += w.currentNode.data; }
  const m = new RegExp(src).exec(s); if (!m) return null;
  const at = (i) => { let k = nodes.length - 1; while (k > 0 && nodes[k][1] > i) k--; return [nodes[k][0], i - nodes[k][1]]; };
  const r = document.createRange(); r.setStart(...at(m.index)); r.setEnd(...at(m.index + m[0].length - 1)); r.setEnd(r.endContainer, r.endOffset + 1);
  return [...r.getClientRects()].map((b) => [b.x, b.y, b.width, b.height]);
}, src);

const NAMES = { ru: ['Тай', 'Соперник'], kk: ['Тай', 'Қарсылас'] };
// The words that get the line under them: BEST says in one phrase that the queen is taken; WHY is what is taken if no
// game of ENDINGS brings such a phrase (whole phrases only: «уәзірдің қорғаушысы» alone would say the contrary).
const BEST = { ru: '((чёрные|белые)\\s+)?(теряют|теряете|забирают|берут|выигрывают)\\s+ферзя', kk: '(ақ\\s+)?уәзір(ді\\s+(ала(ды|сыз)|алып,\\s+пайдада\\s+қала(ды|сыз))|(ден|інен)\\s+айырыла(ды|сыз))' };
const WHY = { ru: '(выигрывает|отдают|отдаёте)\\s+ферзя|ферзь\\s+(дороже|уходит)[^.:]*|Защитник\\s+у\\s+ферзя\\s+есть,\\s+но\\s+здесь\\s+этого\\s+мало', kk: 'бірақ\\s+мұнда\\s+ол\\s+жеткіліксіз|уәзір\\s+тым\\s+арзанға\\s+кетеді' };
// The site chooses its words by the moves of the whole game: the same game always gets the same sentence. So the lost
// game is played to its end in several ways; what the film shows (the board after 4. Nxe5) is the same in all of them.
const ENDINGS = ['5. Bxf7+ Ke7 6. Kxd1 dxe5', '5. Bxf7+ Ke7 6. Kxd1', '5. Bxf7+ Ke7', '5. Kxd1 dxe5', '5. Kxd1 dxe5 6. Nc3 Nf6', '5. Kxd1 dxe5 6. d3 Nf6', '5. Kxd1 dxe5 6. Re1 Nf6', '5. Kxd1 dxe5 6. d3 Nc6', '5. Kxd1 dxe5 6. Re1 Nc6', '5. Kxd1 dxe5 6. Bxf7+ Kxf7', '5. Bxf7+ Ke7 6. Kxd1 Kxf7', '5. Kxd1'];
const GAMES = {
  'review-lose': ['0-1', '1. e4 e5 2. Nf3 d6 3. Bc4 Bg4 4. Nxe5 Bxd1 … 0-1', 7],
  'review-win': ['1-0', '1. e4 e5 2. Nf3 d6 3. Bc4 Bg4 4. Nc3 a6 5. Nxe5 Bxd1 6. Bxf7+ Ke7 7. Nd5# 1-0', 9],
};
async function review(lang, scene) {
  const [res, moves, ply] = GAMES[scene], [w, b] = NAMES[lang];
  const lose = scene === 'review-lose'; let second = null; // an ending whose sentence is good enough
  for (let tries = 0; tries <= ENDINGS.length; tries++) {
    const last = tries === ENDINGS.length; if (last && second === null) break;
    const p = await open(lang, { height: 1180, dsf: scene === 'review-win' ? 5 : 4, settings: { reviewDepth: 'fast' } });
    await p.goto(`${BASE}${lang}/review/`);
    await p.getByRole('tab', { name: /PGN/ }).click();
    await p.getByRole('textbox', { name: /PGN/ }).fill(`[White "${w}"]\n[Black "${b}"]\n[Result "${res}"]\n\n${moves.replace('…', ENDINGS[last ? second : tries % ENDINGS.length])}`);
    await p.locator('[role=tabpanel][data-tab]:not([hidden]) button[type=submit]').click();
    const coach = p.getByTestId('coach');
    await coach.waitFor({ timeout: 200000 });
    for (let i = 0; i < ply; i++) { await p.keyboard.press('ArrowRight'); await p.waitForTimeout(260); }
    await p.waitForTimeout(900);
    const said = await text(coach);
    console.log(lang, scene, '|', said);
    if (/%|шанс|мүмкіндігі/i.test(said)) { console.log('  a text with percentages, never in the film'); await p.context().close(); continue; }
    const mark = !lose ? null : new RegExp(BEST[lang]).test(said) ? BEST[lang] : WHY[lang];
    if (lose && !last && mark === WHY[lang]) { if (second === null && new RegExp(mark).test(said)) second = tries; console.log('  it does not say plainly that the queen is taken, another ending'); await p.context().close(); continue; }
    if (!lose && !/!!|Блестящий|Тамаша/.test(said)) { console.log('  not the brilliant move, again'); await p.context().close(); continue; }
    const o = { board: await boardBox(p), card: await box(coach), said, words: lose ? await wordRects(coach, mark) : null };
    // the line of the label: from the badge to the end of the move
    o.head = await coach.evaluate((el) => { const b = el.querySelector('[role=img]'), r = b.getBoundingClientRect(); let q = b.parentElement; while (q.getBoundingClientRect().width < 120) q = q.parentElement; const rr = document.createRange(); rr.selectNodeContents(q); const z = rr.getBoundingClientRect(); return [z.x, z.y, z.width, z.height, r.x, r.y, r.width, r.height]; });
    await shot(p, lang, scene);
    save(lang, scene, o);
    await p.context().close();
    return;
  }
  throw new Error(`${scene} ${lang}: the text did not come`);
}

async function lesson(lang) {
  const p = await open(lang, { height: 960, lesson: { lessonId: 'the-knight', stepIndex: 1, completed: false, mistakes: 0, updatedAt: 1 } });
  await p.goto(`${BASE}${lang}/learn/the-knight/`);
  await sq(p, 'c2').waitFor(); await p.waitForTimeout(1200);
  const o = { board: await boardBox(p) };
  await shot(p, lang, 'lesson-0h', 'c2');
  await shot(p, lang, 'lesson-0');
  await sq(p, 'c2').click(); await sq(p, 'e3').click(); await p.waitForTimeout(700);
  await shot(p, lang, 'lesson-1h', 'e3'); await shot(p, lang, 'lesson-1');
  await sq(p, 'e3').click(); await sq(p, 'f5').click(); await p.waitForTimeout(1200);
  await shot(p, lang, 'lesson-2h', 'f5'); await shot(p, lang, 'lesson-2');
  // the green card with the praise
  const card = await p.evaluateHandle(() => {
    const t = [...document.querySelectorAll('main *, body *')].filter((e) => /^(Верно!|Дұрыс!)/.test(e.textContent.trim()));
    let e = t[t.length - 1]; while (e && getComputedStyle(e).borderTopWidth === '0px') e = e.parentElement; return e;
  });
  o.praise = await box({ first: () => card.asElement() });
  console.log(lang, 'lesson', await card.evaluate((e) => e.innerText), JSON.stringify(o));
  save(lang, 'lesson', o);
  await p.context().close();
}

const PZ = {
  BvSRV: ['mateIn1', '700', 760, 'e4d6', 4], yqurd: ['mateIn1', '800', 850, 'e5f7', 49],
  nmW5w: ['mateIn1', '600', 680, 'f4g6', 224], sF9CC: ['mateIn1', '700', 800, 'h4g6', 524],
  MkTnq: ['mateIn2', '1500', 1560, 'c4f7 c3d5', 1499],
};
async function puzzle(lang, id) {
  const [theme, band, rating, mv, solved] = PZ[id];
  const row = JSON.parse(fs.readFileSync(path.join(ROOT, `chess_learn/data/puzzles/${theme}/${band}.json`))).filter((x) => x[0] === id);
  const p = await open(lang, { profile: { rating, solved, failed: 0, streak: 3, bestStreak: 3 } });
  await p.route(new RegExp(`data/puzzles/${theme}/\\d+\\.json`), (x) => x.fulfill({ json: row }));
  const o = { puzzle: row[0], states: [] };
  const ply = row[0][2].split(' ');
  // The board shows the position before a move of the opponent only for a moment. While `__hold` is set the
  // longer timers of the page wait, so that the moment can be photographed.
  if (id === 'MkTnq') await p.addInitScript(() => {
    const real = window.setTimeout.bind(window), q = []; window.__hold = true;
    window.setTimeout = (f, ms, ...a) => real(ms >= 250 ? () => (window.__hold ? q.push(() => f(...a)) : f(...a)) : f, ms, ...(ms >= 250 ? [] : a));
    window.__go = () => q.splice(0).forEach((f) => f());
  });
  await p.goto(`${BASE}${lang}/puzzles/?theme=${theme}`);
  await sq(p, 'e4').waitFor();
  const from = ply[0].slice(0, 2), to = ply[0].slice(2, 4);
  const has = (s) => sq(p, s).locator('[data-piece]').first().getAttribute('data-piece').catch(() => null);
  const pieces = () => p.getByTestId('board').evaluate((b) => Object.fromEntries([...b.querySelectorAll('[data-square]')].map((s) => [s.dataset.square, s.querySelector('[data-piece]')?.dataset.piece]).filter((x) => x[1])));
  const free = async (sqr) => { for (let i = 0; i < 60 && (await pieces())[sqr]; i++) { await p.evaluate(() => window.__go()); await p.waitForTimeout(60); } await p.waitForTimeout(900); };
  if (id === 'MkTnq') {
    await p.waitForTimeout(1500);
    o.pre = await pieces();
    console.log('  before', o.pre[from], o.pre[to]);
    await shot(p, lang, `${id}-pre-h`, from); await shot(p, lang, `${id}-pre`);
    await free(from);
  } else await p.waitForTimeout(2200);
  o.board = await boardBox(p);
  o.first = await pieces();
  let k = 0;
  for (const m of mv.split(' ')) {
    const a = m.slice(0, 2), b = m.slice(2, 4);
    await shot(p, lang, `${id}-${k}-h`, a); await shot(p, lang, `${id}-${k}`);
    await sq(p, a).click(); await sq(p, b).click();
    await p.waitForTimeout(1500);
    k++;
    if (id === 'MkTnq' && k === 1) {
      const at = ply[2].slice(0, 2); // the king has not answered yet
      o.check = await pieces();
      console.log('  after the check', at, o.check[at]);
      await shot(p, lang, `${id}-check-h`, at); await shot(p, lang, `${id}-check`);
      await free(at);
    }
  }
  await shot(p, lang, `${id}-end-h`, mv.slice(-2)); await shot(p, lang, `${id}-end`);
  o.last = await pieces();
  console.log(lang, id, (await text(p.locator('main'))).slice(0, 150));
  save(lang, id, o);
  await p.context().close();
}

const SCENES = { 'review-lose': (l) => review(l, 'review-lose'), 'review-win': (l) => review(l, 'review-win'), lesson, ...Object.fromEntries(Object.keys(PZ).map((id) => [id, (l) => puzzle(l, id)])) };
for (const s of sceneArg === 'all' ? Object.keys(SCENES) : sceneArg.split(',')) {
  if (!SCENES[s]) throw new Error(`no scene ${s}; there are ${Object.keys(SCENES).join(', ')}`);
  for (const l of LANGS) await SCENES[s](l);
}
await browser.close(); srv.close();
