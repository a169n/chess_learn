// «Тот же ход» / «Сол баяғы жүріс»: the picture. Every frame is a function of t; every time comes from score.js.
// Scenes of the board: board3d.js. Tai: tai.js. Screens: photographs of the site made by record.mjs.
const { SCORE, Tai, G, Studio } = globalThis;
const { ev, REPEAT } = SCORE;
const Q = new URLSearchParams(location.search);
const LANG = Q.get('lang') === 'kk' ? 'kk' : 'ru';
const WIDE = SCORE.W > SCORE.H, W = SCORE.W, H = SCORE.H;
const F = 1 / 30;                                  // a frame
const GROUND = '#2b2926', INK = '#f2f0ec', CARAMEL = '#e6b071', GREEN = '#86b44f', GREEN_INK = '#1c2410', SOFT = '#b8b4ad';
const rgba = (a) => `rgba(43,41,38,${a})`;

// ---- time ------------------------------------------------------------------------------------------------
const cl = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const pr = (t, a, b) => cl((t - a) / (b - a));
const mix = (a, b, k) => a + (b - a) * k;
const mixA = (a, b, k) => a.map((v, i) => mix(v, b[i], k));
function bez(x1, y1, x2, y2) { // cubic-bezier as in CSS
  const f = (a, b, s) => ((1 - 3 * b + 3 * a) * s + (3 * b - 6 * a)) * s * s + 3 * a * s;
  return (x) => { if (x <= 0) return 0; if (x >= 1) return 1; let lo = 0, hi = 1, s = x; for (let i = 0; i < 30; i++) { s = (lo + hi) / 2; if (f(x1, x2, s) < x) lo = s; else hi = s; } return f(y1, y2, s); };
}
const E = { slide: bez(0.3, 0, 0.2, 1), cam: bez(0.65, 0, 0.35, 1), words: bez(0.2, 0.9, 0.2, 1), fly: bez(0.5, 0, 0.9, 0.6), out: (p) => 1 - Math.pow(1 - p, 3), in2: (p) => p * p, in3: (p) => p * p * p,
  back: (p, o = 0.08) => { if (p >= 1) return 1; const s = o * 21.25; return 1 + (s + 1) * Math.pow(p - 1, 3) + s * Math.pow(p - 1, 2); } };
const jolt = (t, t0, amp) => (t < t0 - 1e-6 || t > t0 + 6 * F ? [0, 0] : (() => { const n = Math.round((t - t0) / F), k = amp * Math.exp(-n / 1.8); return [k * (n % 2 ? -0.5 : 0.35), k * (n % 2 ? -0.7 : 1)]; })());

// ---- the frame: everything is laid out for 1080x1920; the wide film shows the same stage at the right ----
const ST = WIDE ? { k: 0.93, from: [540, 1040], to: [1372, 540] } : { k: 1, from: [0, 0], to: [0, 0] };
const sx = (x) => (x - ST.from[0]) * ST.k + ST.to[0], sy = (y) => (y - ST.from[1]) * ST.k + ST.to[1];
const stage = (x, fn) => { x.save(); x.translate(ST.to[0], ST.to[1]); x.scale(ST.k, ST.k); x.translate(-ST.from[0], -ST.from[1]); fn(); x.restore(); };
const ground = (x) => { x.fillStyle = GROUND; x.fillRect(-20, -20, W + 40, H + 40); };
// the camera of the board: `f` = focal length in pixels of the portrait frame, `at` = where the target is seen
const lens = (c, dx = 0, dy = 0) => ({ ...c, W, H, at: [sx(c.at[0]) + (WIDE ? dx : 0), sy(c.at[1]) + (WIDE ? dy : 0)], fov: (2 * Math.atan(H / 2 / (c.f * ST.k)) * 180) / Math.PI });

// ---- pictures --------------------------------------------------------------------------------------------
const pic = {}, meta = {};
const PIECES = {};
const canvas = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
const scratch = {}; const layer = (n) => { const c = (scratch[n] ||= canvas(W, H)), x = c.getContext('2d'); x.setTransform(1, 0, 0, 1, 0, 0); x.globalAlpha = 1; x.globalCompositeOperation = 'source-over'; x.filter = 'none'; x.clearRect(0, 0, W, H); return [c, x]; };

// ---- words -----------------------------------------------------------------------------------------------
const GEO = (px) => `800 ${px}px Geologica`;
function setType(x, font, px, track = -0.02) { x.font = font; x.letterSpacing = `${(px * track).toFixed(2)}px`; x.textBaseline = 'alphabetic'; x.textAlign = 'left'; }
// a line with *caramel* parts; returns its width
function typeLine(x, s, px, X, Y) {
  setType(x, GEO(px), px); let on = false, at = X;
  for (const part of s.split('*')) { if (part) { x.fillStyle = on ? CARAMEL : INK; x.fillText(part, at, Y); at += x.measureText(part).width; } on = !on; }
  return at - X;
}
const WT = { x: 80, top: 272 };
const wordsById = Object.fromEntries(SCORE.words.map((w) => [w.id, w]));
function words(x, t, id, o = {}) {
  const w = wordsById[id]; if (t < w.t - 1e-6 || t >= w.end - 1e-6) return;
  const lines = w[LANG], px = w.px[LANG] * (o.k || 1) * (WIDE ? 0.78 : 1), lh = px * 1.06;
  const n = lines.length, X = o.x ?? (WIDE ? 96 : WT.x), top = o.y ?? (WIDE ? 540 - (n * lh) / 2 : WT.top);
  const out = o.stay ? 1 : 1 - pr(t, w.end - 3 * F, w.end - F * 0.5);
  lines.forEach((s, i) => {
    const t0 = w.at ? w.at[i] : w.t + i * 3 * F, p = pr(t, t0 - F, t0 + 4 * F); if (p <= 0) return;
    const e = E.words(p); x.globalAlpha = Math.min(1, p * 1.6) * out;
    typeLine(x, s, px, X, top + px * 0.86 + i * lh + (1 - e) * 40);
  });
  x.globalAlpha = 1;
}
// dark ground under the words, at the top of a picture (at the left of the wide one)
function shade(x, a = 1) {
  const g = WIDE ? x.createLinearGradient(0, 0, 1080, 0) : x.createLinearGradient(0, 0, 0, 700);
  g.addColorStop(0, rgba(0.98 * a)); g.addColorStop(0.55, rgba(0.9 * a)); g.addColorStop(0.78, rgba(0.36 * a)); g.addColorStop(1, rgba(0));
  x.fillStyle = g; x.fillRect(0, 0, WIDE ? 1080 : W, WIDE ? H : 700);
  const b = x.createLinearGradient(0, H - (WIDE ? 160 : 420), 0, H); b.addColorStop(0, rgba(0)); b.addColorStop(1, rgba(0.85)); x.fillStyle = b; x.fillRect(0, H - 420, W, 420);
}

// ==== the board in three dimensions =======================================================================
const B3 = () => globalThis.Board3D;
const START = 'rn1qkbnr/ppp2ppp/3p4/4p3/2B1P1b1/5N2/PPPP1PPP/RNBQK2R';
const setup = (fen) => { const m = {}; fen.split('/').forEach((r, i) => { let f = 0; for (const c of r) { if (+c) f += +c; else { m['abcdefgh'[f] + (8 - i)] = (c < 'a' ? 'w' : 'b') + c.toUpperCase(); f++; } } }); return m; };
const list = (m) => Object.entries(m).map(([s, code]) => { const [x, z] = B3().xz(s); return { code, x, z, s: 1, sq: s }; });
const between = (a, b, k) => { const p = B3().xz(a), q = B3().xz(b); return { x: mix(p[0], q[0], k), z: mix(p[1], q[1], k) }; };
const land = (t, t0) => (t >= t0 - 1e-6 && t < t0 + 2 * F - 1e-6 ? { sy: 0.92, sx: 1.05 } : t >= t0 && t < t0 + 4 * F ? { sy: 0.97, sx: 1.02 } : {});

const CAM_MOVE = { target: [0.1, 0, 0.35], elev: 45, azim: -6, dist: 15.7, f: 2650, at: [560, 1030] };
const CAM_HIGH = { target: [0, 0, 0.2], elev: 66, azim: 0, dist: 20.4, f: 2650, at: [540, 1080] };
const WM = [44, 20];
const push = (c, k) => ({ ...c, dist: c.dist * (1 - k) });

// S1, and the same again in S6: u = time since the shot began. `again`: c3 and a6 have been played.
function moveView(u, again) {
  const m = theMoveTimes, k = pr(u, 0, 2), bis = pr(u, m.bishopGo, m.bishopHits);
  const cam = push(CAM_MOVE, 0.015 * k + 0.0);
  // the camera is drawn after the bishop a little, and comes to rest while she flies
  const d = E.cam(pr(u, m.bishopGo + 0.06, m.bishopHits + 0.22)); cam.at = [cam.at[0] + 34 * d, cam.at[1] - 48 * d];
  const j = jolt(u, m.smack, 14); cam.at = [cam.at[0] + j[0], cam.at[1] + j[1]];
  const P = setup(START); delete P.f3; delete P.g4; if (again) { delete P.b1; P.c3 = 'wN'; delete P.a7; P.a6 = 'bP'; }
  if (u >= m.bishopHits - 1e-6) delete P.d1;
  const ps = list(P);
  if (u >= m.knightLands - 1e-6) { const p = ps.find((q) => q.sq === 'e5'), g = pr(u, m.pawnGone[0] - F, m.pawnGone[1]); p.alpha = 1 - g; p.s = 1 - 0.3 * g; }
  const e5 = B3().xz('e5'), fall = pr(u, 0, m.knightLands);
  // before u = 0 (only in S6) the knight comes from f3 through the air
  ps.push({ code: 'wN', ...(u < 0 ? liftAt(u + REPEAT) : { x: e5[0], z: e5[1], y: HANG * (1 - E.in2(fall)) }), ...land(u, m.knightLands) });
  ps.push({ code: 'bB', ...between('g4', 'd1', bez(0.45, 0, 0.75, 0.6)(bis)), ...land(u, m.bishopHits) });
  let queen = null;
  if (u >= m.bishopHits - 1e-6) {
    const LC = lens(cam, ...WM); B3().aim(LC);
    const q = B3().xz('d1'), from = B3().project([q[0], 0.42, q[1]], LC), h0 = B3().pxPerUnit([q[0], 0.42, q[1]], LC) * 0.948;
    const p = pr(u, m.queenFly[0], m.queenFly[1]), e = E.fly(p), hit = [WIDE ? W * 0.64 : 540, WIDE ? 540 : 1010], big = WIDE ? 640 : 720;
    const s = pr(u, m.slide[0], m.slide[1]), arc = Math.sin(Math.PI * p) * -60;
    const slip = s > 0 ? 30 * s + (WIDE ? 1050 : 1420) * Math.pow(s, 2.6) : 0;
    const after = Math.round((u - m.smack) / F), flat = u >= m.smack - 1e-6 ? (after <= 1 ? [1.1, 0.93] : after <= 3 ? [1.03, 0.98] : [1, 1]) : [1, 1];
    queen = { code: 'wQ', noShadow: p >= 0.7, glass: {
      px: mix(from[0], hit[0], e) + j[0] * 1.2, py: mix(from[1], hit[1], e) + arc + slip + j[1] * 1.2, h: h0 * Math.pow(big / h0, E.fly(p)),
      roll: -(Math.PI * 2 * mix(p, e, 0.6)) - 0.11 * p - 0.13 * E.in2(s), yaw: 0.95 * Math.sin(Math.PI * p) * (p < 1 ? 1 : 0), pitch: p < 1 ? mix(((LC.elev - Math.max(0, LC.elev - 34) * 0.8) * Math.PI) / 180, 0, E.out(pr(p, 0, 0.6))) : 0, sx: flat[0], sy: flat[1],
      tone: p < 1 ? mix(1, 0.72, pr(p, 0, 0.3)) : 1, // turned to the lamp she would burn out to a pale yellow-green
    } };
  }
  return { cam: lens(cam, ...WM), pieces: ps, queen, flat: u >= m.smack - 1e-6 };
}
const theMoveTimes = SCORE.theMove(0);
// S6: from f3 up, over the pawn on e4, to rest above e5 exactly in the first frame of S1. t = time of the film
const HANG = 1.35, UP = bez(0.3, 0, 0.3, 1), OVER = bez(0.5, 0, 0.3, 1);
function liftAt(t) { const p = pr(t, ev.s6.lift[0], ev.s6.lift[1]), at = between('f3', 'e5', OVER(p)); return { ...at, y: HANG * UP(p) + 0.32 * Math.sin(Math.PI * p) * (1 - p) }; }

// The camera's own blur: the middle of `n` moments while the shutter is open.
function blurred(view, t, n, open = 0.6) {
  if (n <= 1) return B3().render(view(t));
  // added up in full numbers: a canvas that lays 36 pictures over each other rounds 36 times and turns the wood grey-green
  const [c, x] = layer('blur'), y = (scratch.read ||= canvas(W, H).getContext('2d', { willReadFrequently: true })), sum = (scratch.sum ||= new Float32Array(W * H * 4)); sum.fill(0);
  for (let i = 0; i < n; i++) { const r = B3().render(view(t + ((i + 0.5) / n - 0.5) * F * open)); y.globalCompositeOperation = 'copy'; y.drawImage(r, 0, 0); const D = y.getImageData(0, 0, W, H).data;
    for (let k = 0; k < D.length; k += 4) { const a = D[k + 3]; if (!a) continue; const q = a / 255; sum[k] += D[k] * q; sum[k + 1] += D[k + 1] * q; sum[k + 2] += D[k + 2] * q; sum[k + 3] += a; } }
  const I = x.createImageData(W, H), D = I.data; for (let k = 0; k < D.length; k += 4) { const a = sum[k + 3]; if (!a) continue; const q = 255 / a; D[k] = sum[k] * q; D[k + 1] = sum[k + 1] * q; D[k + 2] = sum[k + 2] * q; D[k + 3] = a / n; }
  x.putImageData(I, 0, 0); return c;
}
function theMove(x, u, again) {
  ground(x);
  const m = theMoveTimes, inside = (a, b) => u > a - 1e-6 && u < b - 1e-6;
  const withQueen = (v) => (v.queen && !v.flat ? { ...v, pieces: [...v.pieces, v.queen] } : v);
  const n = inside(m.bishopGo + F, m.bishopHits + F * 0.5) ? 12 : inside(m.queenFly[0] + F, m.smack - F * 0.5) ? (u > m.queenFly[0] + 0.25 ? 36 : 16) /* so many that the balls of her crown leave a trace and no row of balls */ : inside(F, m.knightLands - F * 0.5) ? 3 : u < -F ? 10 : 1;
  // the shutter never opens over a hit
  const lo = u < 0 ? -9 : n > 1 ? [m.bishopGo, m.bishopHits, m.queenFly[0]].filter((q) => q <= u + 1e-6).pop() ?? 0 : 0, hi = [m.knightLands, m.bishopHits, m.smack].find((q) => q > u + 1e-6) ?? 9;
  const board = blurred((s) => withQueen(moveView(cl(s, lo, hi - 1e-4), again)), u, n);
  const v = moveView(u, again);
  if (v.flat) { // she is on the glass: the eye goes to her, the board behind grows soft
    const k = pr(u, m.smack - F, m.smack + 3 * F); x.filter = `blur(${(7 * k).toFixed(1)}px) brightness(${1 - 0.24 * k})`; x.drawImage(board, 0, 0); x.filter = 'none'; shade(x);
    glass(x, u - m.smack);
    const q = B3().render({ cam: v.cam, board: false, pieces: [{ ...v.queen, noShadow: true }], light: { all: 0.74 } });
    x.save(); x.shadowColor = 'rgba(12,9,7,.5)'; x.shadowBlur = 46; x.shadowOffsetX = 20; x.shadowOffsetY = 26; x.drawImage(q, 0, 0); x.restore();
    streaks(x, u - m.smack);
  } else {
    x.drawImage(board, 0, 0); shade(x);
    if (v.queen) { const p = pr(u, m.queenFly[0], m.queenFly[1]); if (p > 0.35) { // near the glass she passes before the dark at the top
      const q = blurred((s) => { const w = moveView(cl(s, lo, hi - 1e-4), again); return { cam: w.cam, board: false, pieces: w.queen ? [{ ...w.queen, noShadow: true }] : [] }; }, u, n); x.drawImage(q, 0, 0); } }
  }
}
// the pane of glass shows itself for a moment: a ring where she hit, and the light on it
function glass(x, s) {
  const p = pr(s, 0, 0.5); if (p >= 1) return; const cx = WIDE ? W * 0.64 : 540, cy = WIDE ? 540 : 1010;
  x.save(); x.globalAlpha = 0.34 * (1 - p); x.strokeStyle = '#fff'; x.lineWidth = 3 + 16 * (1 - p); x.filter = 'blur(5px)'; x.beginPath(); x.ellipse(cx, cy, 330 + 420 * E.out(p), 330 + 420 * E.out(p), 0, 0, 7); x.stroke(); x.restore();
}
function streaks(x, s) {
  const a = 0.13 * (1 - pr(s, 0.1, 0.7)); if (a <= 0) return; x.save(); x.globalAlpha = a; x.fillStyle = '#fff';
  for (const [u, w] of [[W * 0.16, 120], [W * 0.3, 40]]) { x.beginPath(); x.moveTo(u + 420, 0); x.lineTo(u + 420 + w, 0); x.lineTo(u + w - 260, H); x.lineTo(u - 260, H); x.fill(); } x.restore();
}

// S6: position A seen from above; the horse comes out first; down into the first frame of the film.
function setView(t) {
  const s = ev.s6, d = E.cam(pr(t, s.descent[0], s.descent[1]));
  const c = { target: mixA(CAM_HIGH.target, CAM_MOVE.target, d), elev: mix(CAM_HIGH.elev, CAM_MOVE.elev, d), azim: mix(CAM_HIGH.azim, CAM_MOVE.azim, d), dist: mix(CAM_HIGH.dist, CAM_MOVE.dist, d), f: CAM_MOVE.f, at: mixA(CAM_HIGH.at, CAM_MOVE.at, d) };
  if (!WIDE) c.at = [c.at[0] + 128 * E.cam(pr(t, 14.95, 15.3)) * (1 - E.cam(pr(t, 15.6, 16.25))), c.at[1]]; // a look to the left: Black answers there, a7-a6
  const P = setup(START); delete P.b1; delete P.a7; delete P.f3; const ps = list(P); ps.push({ code: 'wN', ...liftAt(t) });
  const j = pr(t, s.nc3[0], s.nc3[1]), at = between('b1', 'c3', E.slide(j)), y = 1.25 * Math.sin(Math.PI * Math.pow(j, 0.85));
  ps.push({ code: 'wN', ...at, y, ...land(t, s.nc3[1]) });
  ps.push({ code: 'bP', ...between('a7', 'a6', E.slide(pr(t, s.a6[0], s.a6[1]))) });
  const dim = E.cam(pr(t, 14.25, 14.7)) * (1 - E.cam(pr(t, 15.5, 16.3)));
  return { cam: lens(c, ...WM), pieces: ps, light: { all: 1 - 0.5 * dim, pool: { v: 15 * dim, x: at.x, z: at.z, angle: 9 } } };
}

// S6: the net. Bxf7+, Ke7, the leap, mate.
const NET = 'rn1qkbnr/1pp2Bpp/p2p4/4N3/4P3/2N5/PPPP1PPP/R1BbK2R';
const CAM_KING = { target: [0.2, 0, -1.7], elev: 40, azim: 7, dist: 13.1, f: 2650, at: [700, 850] };
const CAM_MATE = { target: [0.35, 0, -1.55], elev: 50, azim: 0, dist: 12.2, f: 2650, at: [530, 1060] };
function netView(t) {
  const s = ev.s6, P = setup(NET); delete P.e8; delete P.c3; delete P.f7; const ps = list(P);
  const b = Math.pow(pr(t, s.boardCut - F, s.bxf7), 1.5), gone = pr(t, s.bxf7 - F, s.bxf7 + 2 * F), kin = pr(t, s.ke7 - 0.27, s.ke7);
  if (gone < 1) { const [px, pz] = B3().xz('f7'); ps.push({ code: 'bP', x: px, z: pz, s: 1 - 0.3 * gone, alpha: 1 - gone }); }
  ps.push({ code: 'wB', ...between('c4', 'f7', b), ...land(t, s.bxf7), sq: 'f7' });
  ps.push({ code: 'bK', ...between('e8', 'e7', bez(0.5, 0, 0.3, 1)(kin)), ...land(t, s.ke7), sq: 'e7' });
  const up = pr(t, s.leap[0], s.leapTop), dn = pr(t, s.leapTop, s.leap[1]), y = 3.9 * (dn > 0 ? 1 - Math.pow(dn, 2.6) : 1 - Math.pow(1 - up, 2.6));
  const way = pr(t, s.leap[0], s.leap[1]), at = between('c3', 'd5', way < 1 ? 0.5 - 0.5 * Math.cos(Math.PI * way) : 1);
  const tilt = t < s.leap[1] ? 0.2 * Math.sin(Math.PI * 2 * way) : 0;
  ps.push({ code: 'wN', ...at, y, ...land(t, s.mate), sq: 'd5', tip: { px: 0, a: -tilt } });
  // the camera goes up with the horse, hangs, and comes down with it
  const lift = dn > 0 ? y / 3.9 : E.cam(pr(t, s.leap[0] - 0.06, s.leapTop)), mate = E.cam(pr(t, s.leap[0], s.leapTop + 0.1)), after = pr(t, s.mate, ev.s6.reviewCut);
  const c = { target: mixA(CAM_KING.target, CAM_MATE.target, mate), elev: mix(CAM_KING.elev, CAM_MATE.elev, mate), azim: mix(CAM_KING.azim, CAM_MATE.azim, mate), dist: mix(CAM_KING.dist * (1 - 0.02 * pr(t, s.boardCut, s.leap[0])), CAM_MATE.dist, mate), f: 2650, at: mixA(CAM_KING.at, CAM_MATE.at, mate) };
  c.target = [mix(c.target[0], at.x, 0.94 * lift), c.target[1] + (3.9 * 0.95 + 0.35) * lift, mix(c.target[2], at.z, 0.94 * lift)]; c.elev += 12 * lift; c.dist -= 5.4 * lift; c.at = [c.at[0], c.at[1] - 90 * lift];
  c.dist *= 1 - 0.02 * after;
  const j = jolt(t, s.mate, 10); c.at = [c.at[0] + j[0], c.at[1] + j[1]];
  const ov = [], put = (kind, sq, o) => { const [x, z] = B3().xz(sq); ov.push({ kind, x, z, ...o }); };
  if (t >= s.mate - 1e-6) {
    const u = t - s.mate, r = pr(u, 0, 0.55);
    // pale gold laid over the wood, and a little amber light: light alone turns the pale squares lemon green
    if (r < 1) { const size = 1.2 + 6.4 * E.out(r); put('ring', 'd5', { color: '#ffe9b4', a: 0.95 * Math.pow(1 - r, 0.7), size }); put('ring', 'd5', { color: '#ff8a2c', a: 0.5 * (1 - r), add: true, size }); }
    put('glow', 'd5', { color: '#ffd28a', a: 0.55 * (1 - pr(u, 0, 0.5)), add: true, size: 3 });
    for (const n of s.net) { const p = pr(t, n.t - F, n.t + 4 * F); if (p <= 0) continue;
      for (const q of n.squares) { const size = 0.62 + 0.34 * E.back(p, 0.12); put('square', q, { color: '#9ad957', a: (q === 'e7' ? 0.4 : 0.78) * p, size }); put('edge', q, { color: '#eaffc4', a: 0.9 * p, size }); }
      const pc = ps.find((q) => q.sq === n.piece); if (pc) pc.lit = 0.34 * Math.exp(-Math.max(0, t - n.t) / 0.2); }
    put('glow', 'e7', { color: '#ff1e10', a: 0.95 * pr(u, 0, 2 * F), size: 1.62 });
  } else if (t < s.ke7 - 0.2) put('glow', 'e8', { color: '#ff1e10', a: 0.8 * pr(t, s.bxf7 - F, s.bxf7 + 2 * F) * (1 - pr(t, s.ke7 - 0.3, s.ke7 - 0.2)), size: 1.62 });
  return { cam: lens(c, 70, 24), pieces: ps, overlays: ov, light: { all: t >= s.mate - 1e-6 ? 1 + 0.35 * Math.exp(-(t - s.mate) / 0.12) : 1 - 0.18 * lift } };
}
function net(x, t) {
  ground(x); const s = ev.s6, fast = t < s.bxf7 - F * 0.5 || (t > s.leap[0] && t < s.leap[0] + 0.2) || (t > s.leapTop + 0.1 && t < s.mate - F * 0.5);
  x.drawImage(blurred((q) => netView(cl(q, s.boardCut - F, t < s.bxf7 - 1e-6 ? s.bxf7 - 1e-4 : t < s.mate - 1e-6 ? s.mate - 1e-4 : 99)), t, fast ? 12 : 1, t < s.bxf7 ? 0.3 : 0.6), 0, 0);
  shade(x, mix(0.75, 1, pr(t, s.mate - F, s.mate)));
  if (WIDE) { const g = x.createLinearGradient(0, 0, 900, 0); g.addColorStop(0, rgba(1)); g.addColorStop(0.8, rgba(1)); g.addColorStop(1, rgba(0)); x.globalAlpha = pr(t, s.mate - F, s.mate); x.fillStyle = g; x.fillRect(0, 0, 900, H); x.globalAlpha = 1; } // the pawn on a6 stood at the very end of the words
}

// ==== Tai ==================================================================================================
const breath = (t) => Math.sin((t * Math.PI * 2) / 2.6);
const blink = (t, t0) => { const u = t - t0; return u < 0 || u > 6.5 * F ? 0 : u < 2 * F ? u / (2 * F) : u < 3 * F ? 1 : 1 - (u - 3 * F) / (3.5 * F); };
// light from the left: warm at one side, dark at the other and at the table
function paintTai(x, o, q = {}) {
  const [c, y] = layer('tai'); y.setTransform(x.getTransform()); Tai.draw(y, o);
  y.setTransform(1, 0, 0, 1, 0, 0); y.globalCompositeOperation = 'source-atop';
  const m = x.getTransform(), X = (v) => m.a * v + m.e, Y = (v) => m.d * v + m.f, k = o.h / 900;
  const g = y.createLinearGradient(X(o.x - 330 * k), Y(o.y - 700 * k), X(o.x + 330 * k), Y(o.y - 420 * k));
  g.addColorStop(0, 'rgba(255,214,140,.20)'); g.addColorStop(0.38, 'rgba(255,214,140,0)'); g.addColorStop(0.6, 'rgba(30,14,6,0)'); g.addColorStop(1, 'rgba(30,14,6,.26)');
  y.fillStyle = g; y.fillRect(0, 0, W, H);
  if (!q.free) { const b = y.createLinearGradient(0, Y(o.y - 200 * k), 0, Y(o.y)); b.addColorStop(0, 'rgba(24,16,8,0)'); b.addColorStop(1, 'rgba(24,16,8,.5)'); y.fillStyle = b; y.fillRect(0, 0, W, H); }
  x.save(); x.setTransform(1, 0, 0, 1, 0, 0); if (q.shadow) { x.shadowColor = 'rgba(0,0,0,.45)'; x.shadowBlur = 34; x.shadowOffsetY = 12; } x.drawImage(c, 0, 0); x.restore();
}
// The light behind Tai is counted point by point and dithered with a fixed grain, one for the brightness (every point)
// and one for the colour (every 2x2 points, because a film keeps colour in half the size). A canvas gradient over a dark
// ground makes rings, olive and reddish, and the apps that press the film again make them worse.
const NOISE = (() => { let a = 20261227; const rnd = () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; const n = new Float32Array(W * H); for (let i = 0; i < n.length; i++) n[i] = (rnd() - rnd()) * 1.5; n.colour = [0, 1].map(() => { const c = new Float32Array((W >> 1) * (H >> 1)); for (let i = 0; i < c.length; i++) c[i] = (rnd() - rnd()) * 2.6; return c; }); return n; })();
const rooms = {};
function room(x, warm = 1) {
  const key = warm.toFixed(4);
  if (rooms.key !== key) {
    const c = (rooms.c ||= canvas(W, H)), y = c.getContext('2d'), I = (rooms.I ||= y.createImageData(W, H)), D = I.data, cx = sx(150), cy = sy(620), R = 1050 * ST.k, g = [43, 41, 38];
    for (let j = 0, i = 0; j < H; j++) for (let k = 0; k < W; k++, i++) {
      const q = Math.min(1, Math.hypot(k - cx, j - cy) / R), u = q < 0.5 ? q * 2 : q * 2 - 1, a = warm * (q < 0.5 ? 0.26 - 0.17 * u : 0.09 * (1 - u) * (1 - u * 0.35)), n = NOISE[i], q2 = (j >> 1) * (W >> 1) + (k >> 1), nr = NOISE.colour[0][q2], nb = NOISE.colour[1][q2], e = 1; // one colour from the middle to the edge
      D[i * 4] = g[0] + (200 + 30 * e - g[0]) * a + n + nr; D[i * 4 + 1] = g[1] + (140 + 36 * e - g[1]) * a + n - 0.42 * nr - 0.16 * nb; D[i * 4 + 2] = g[2] + (84 + 29 * e - g[2]) * a + n + nb; D[i * 4 + 3] = 255;
    }
    y.putImageData(I, 0, 0); rooms.key = key;
  }
  x.drawImage(rooms.c, 0, 0);
}
// the table is the board seen from low; the queen falls on it. p: how far the camera has drawn back
const TABLE = { target: [0, 0, -4.34], elev: 15, azim: 0, dist: 14, f: 1950, at: [540, 1330] };
const TABLE_FAR = { target: [0, 0, -4.34], elev: 5.2, azim: 0, dist: 21, f: 1950, at: [540, 1196] };
const tableCam = (p) => ({ target: TABLE.target, elev: mix(TABLE.elev, TABLE_FAR.elev, p), azim: 0, dist: mix(TABLE.dist, TABLE_FAR.dist, p), f: TABLE.f, at: mixA(TABLE.at, TABLE_FAR.at, p) });
// she drops from above, lands on her foot, tips to the left and rolls a little on her side
function queenOnTable(t, q) {
  const HALF = 0.27, from = q.queenLands - 0.2, fall = pr(t, from, q.queenLands);
  if (t < from) return null;
  const p = { code: 'wQ', x: 2.06 + 0.1 * (1 - fall), z: -1.9, s: 1.5, y: 7.5 * (1 - E.in2(fall)), lean: 0, yaw: 0, ...land(t, q.queenLands) };
  if (t < q.queenTips) { const w = pr(t, q.queenLands, q.queenTips); p.tip = { px: -HALF, a: 0.13 * Math.sin(w * Math.PI * 0.6) }; if (w <= 0) p.tip.a = 0; }
  else { const D = q.queenStill - q.queenTips, u = t - q.queenTips, hit = D * 0.52, LIE = 1.255; // down in half the time, then the roll
    const a = u < hit ? mix(0.123, LIE, E.in2(u / hit)) : LIE - 0.16 * Math.sin(((u - hit) / (D - hit)) * Math.PI) * (u < D ? 1 : 0) * (1 - 0.25 * pr(u, hit, D));
    p.tip = { px: -HALF, a }; }
  return p;
}
const TAI = { x: 470, y: 1422, h: 850 }; // the ears keep clear of the second line of the words
const ear = (t, t0) => (t < t0 ? 0 : Math.exp(-(t - t0) / 0.12) * Math.sin((t - t0) * 34)); // a small shiver that dies
function taiShot(x, t, again) {
  const q = again ? ev.s6 : ev.s2, o = { ...TAI, breath: breath(t), low: 1, look: [2.2, -0.7] };
  if (!again) {
    const d = E.out(pr(t, q.eyesDown - F, q.eyesDown + 2 * F)), u = E.out(pr(t, q.eyesUp - F, q.eyesUp + 2 * F)), s = E.back(pr(t, q.earsFall - F, q.earsFall + 4 * F), 0.12);
    o.look = mixA(mixA([2.2, -0.7], [2.1, 3.4], d), [0.35, 0.5], u); o.sorry = s; o.low = 1 - d; o.lid = blink(t, q.blink - 2 * F) + 0.16 * d * (1 - u);
    o.nod = 1.3 * d * (1 - 0.7 * u) - 0.9 * Math.exp(-Math.pow((t - q.queenLands - 0.07) / 0.05, 2)); o.turn = 1.2 * d * (1 - u);
    const st = ear(t, q.queenLands), f = ear(t, q.earsFall + 3 * F); o.ears = [-7 * st - 5 * f, 7 * st + 5 * f];
  } else { // Tai does nothing. That is the joke.
    const v = E.out(pr(t, q.eyesToViewer - F, q.eyesToViewer + F)); o.look = mixA([2.2, -0.7], [0.35, -0.1], v); o.brow = 0.85 * E.out(pr(t, q.browUp - F, q.browUp + 3 * F)); o.low = 1;
  }
  const lensIn = again ? 0 : pr(t, q.lensIn, q.lensDone);
  let Z = 1, cx = 0, cy = 0, r = 0; const near = Tai.at(o, Tai.NEAR[0], Tai.NEAR[1]);
  const R0 = Tai.NEAR[2] * 1.1 * 1.24 * (o.h / 120), full = (WIDE ? 1130 / ST.k : 1130);
  if (!again) { r = R0 * Math.pow(full / R0, bez(0.5, 0, 0.75, 0.75)(lensIn)); Z = r / R0; }
  const goal = WIDE ? [(W / 2 - ST.to[0]) / ST.k + ST.from[0], (H / 2 - ST.to[1]) / ST.k + ST.from[1]] : [540, 960], g = E.cam(lensIn);
  cx = mix(near[0], goal[0], g); cy = mix(near[1], goal[1], g);
  room(x);
  stage(x, () => {
    x.translate(cx, cy); x.scale(Z, Z); x.translate(-near[0], -near[1]);
    paintTai(x, o);
    x.translate(near[0], near[1]); x.scale(1 / Z, 1 / Z); x.translate(-cx, -cy);
    // the table before Tai
    const [c, y] = layer('table'); const p = queenOnTable(t, q);
    y.drawImage(blurred((s) => { const k = queenOnTable(cl(s, 0, t < q.queenLands - 1e-6 ? q.queenLands - 1e-4 : 99), q); return { cam: lens(tableCam(0)), upright: 90, pieces: k ? [k] : [], light: { all: 0.92 } }; }, t, t < q.queenLands - 1e-6 && p ? 36 : 1), 0, 0);
    x.save(); x.translate(cx, cy); x.scale(Z, Z); x.translate(-near[0], -near[1]); x.translate(ST.from[0], ST.from[1]); x.scale(1 / ST.k, 1 / ST.k); x.translate(-ST.to[0], -ST.to[1]);
    x.imageSmoothingQuality = 'high'; x.drawImage(c, 0, 0);
    if (!WIDE) { const b = x.createLinearGradient(0, 1560, 0, H); b.addColorStop(0, rgba(0)); b.addColorStop(1, rgba(0.92)); x.fillStyle = b; x.fillRect(-10, 1560, W + 20, H - 1540); }
    x.restore();
  });
  if (!again && t > q.lensIn - 3 * F) { // the next screen, already seen in the glass: the lens becomes the frame
    const X = sx(cx), Y = sy(cy), RR = r * ST.k, a = pr(t, q.lensIn - 2 * F, q.lensIn + 2 * F), s = Math.min(1, RR / 1130);
    x.save(); x.globalAlpha = a; x.beginPath(); x.arc(X, Y, RR - 1.2 * Z * (o.h / 120), 0, 7); x.clip();
    x.translate(X, Y); x.scale(s, s); x.translate(-W / 2, -H / 2); x.fillStyle = GROUND; x.fillRect(-W, -H, 3 * W, 3 * H); review(x, SCORE.ev.s3.cut);
    x.restore();
    const sh = (1 - pr(t, q.lensIn, q.lensDone)) * a; if (sh > 0) { x.save(); x.beginPath(); x.arc(X, Y, RR, 0, 7); x.clip(); x.globalAlpha = 0.28 * sh; x.fillStyle = '#fff'; x.translate(X, Y); x.rotate(-0.6); x.fillRect(-RR * 0.62, -RR * 1.2, RR * 0.26, RR * 2.4); x.fillRect(-RR * 0.22, -RR * 1.2, RR * 0.09, RR * 2.4); x.restore(); }
  }
  if (!again) { words(x, t, 'minus'); words(x, t, 'happens'); } else words(x, t, 'again');
}

// ==== screens of the site ==================================================================================
// A sheet: the part of a photograph between css rows y0 and y1, `S` pixels for one css pixel, css point c at p.
function sheet(x, name, { S, c, p, y0, y1, r = 36, glow = 0, x0 = 0, x1 = 390 }) {
  const im = pic[name], d = im.width / 390, X = (v) => p[0] + (v - c[0]) * S, Y = (v) => p[1] + (v - c[1]) * S;
  const bx = X(x0), by = Y(y0), bw = (x1 - x0) * S, bh = (y1 - y0) * S;
  x.save();
  x.save(); x.shadowColor = 'rgba(0,0,0,.55)'; x.shadowBlur = 70; x.shadowOffsetY = 26; x.fillStyle = '#262421'; x.beginPath(); x.roundRect(bx, by, bw, bh, r); x.fill(); x.restore();
  if (glow > 0) { x.save(); x.shadowColor = `rgba(230,176,113,${0.75 * glow})`; x.shadowBlur = 150; x.fillStyle = '#262421'; x.beginPath(); x.roundRect(bx, by, bw, bh, r); x.fill(); x.restore(); }
  x.beginPath(); x.roundRect(bx, by, bw, bh, r); x.clip(); x.imageSmoothingQuality = 'high';
  x.drawImage(im, x0 * d, y0 * d, (x1 - x0) * d, (y1 - y0) * d, bx, by, bw, bh);
  x.restore();
  x.save(); x.strokeStyle = 'rgba(255,255,255,.09)'; x.lineWidth = 2; x.beginPath(); x.roundRect(bx + 1, by + 1, bw - 2, bh - 2, Array.isArray(r) ? r.map((v) => v - 1) : Math.max(0, r - 1)); x.stroke(); x.restore();
  return { X, Y, S };
}
const cell = (b, s) => [b[0] + ((s.charCodeAt(0) - 97) * b[2]) / 8, b[1] + ((8 - Number(s[1])) * b[3]) / 8, b[2] / 8];
// a piece on its way, as the site slides it
function mover(x, M, board, code, a, b, k) { const p = cell(board, a), q = cell(board, b), e = E.slide(k), w = p[2] * M.S; x.drawImage(PIECES[code], M.X(mix(p[0], q[0], e)), M.Y(mix(p[1], q[1], e)), w, w); }

// S3: the review
function review(x, t) {
  ground(x); const s = ev.s3, m = meta['review-lose'], k = E.cam(pr(t, s.sheetGrow[0], s.sheetGrow[1]));
  stage(x, () => {
    const yc = WIDE ? 745 : 650, S = mix(2.46, WIDE ? 2.5 : 2.9, k), M = sheet(x, 'review-lose', { S, c: [195, mix(m.board[1], m.card[1], k)], p: [540, mix(572, yc, k)], y0: m.board[1] - 1, y1: m.card[1] + m.card[3] + 9 });
    const g = x.createLinearGradient(0, yc - 130, 0, yc - 2); g.addColorStop(0, rgba(1)); g.addColorStop(0.75, rgba(1)); g.addColorStop(1, rgba(0)); x.globalAlpha = k; x.fillStyle = g; x.fillRect(-200, yc - 130, 1500, 128); x.fillStyle = GROUND; x.fillRect(-200, -100, 1500, yc - 29); x.globalAlpha = 1;
    // the words stand on their own ground: the board goes under it before it can touch a letter
    if (!WIDE && k > 0) { const h = x.createLinearGradient(0, 552, 0, 600); h.addColorStop(0, rgba(1)); h.addColorStop(1, rgba(0)); x.globalAlpha = pr(k, 0, 0.015); x.fillStyle = h; x.fillRect(-10, -10, W + 20, 612); x.globalAlpha = 1; }
    { const yb = M.Y(m.card[1] + m.card[3]) + 3; x.globalAlpha = k; x.fillStyle = GROUND; x.fillRect(-200, yb, 1500, 700); if (WIDE) { const l = M.X(m.card[0]) - 3, q = M.X(m.card[0] + m.card[2]) + 3; x.fillRect(-200, 500, l + 200, 1500); x.fillRect(q, 500, 1500 - q, 1500); } x.globalAlpha = 1; }
    // one stroke of a marker under the words that matter; the buttons below step back meanwhile
    { const a = 0.76 * pr(t, s.underline[0] - 4 * F, s.underline[0] + 3 * F), yt = M.Y(m.below); if (a > 0) { x.globalAlpha = a; x.fillStyle = cardColour; x.fillRect(M.X(m.card[0]) + 4, yt, m.card[2] * S - 8, M.Y(m.card[1] + m.card[3]) - 8 - yt); x.globalAlpha = 1; } }
    const p = pr(t, s.underline[0], s.underline[1]);
    if (p > 0) { const w = m.words, total = w.reduce((q, r) => q + r[2], 0); let left = total * bez(0.35, 0, 0.3, 1)(p); x.fillStyle = CARAMEL;
      for (const [rx, ry, rw, rh] of w) { const L = Math.min(rw, left); if (L <= 0) break; left -= rw; const X0 = M.X(rx) - 4, X1 = M.X(rx + L) + (L === rw ? 4 : 0), Y = M.Y(ry + rh) + 4;
        x.beginPath(); x.moveTo(X0, Y + 3); x.quadraticCurveTo((X0 + X1) / 2, Y - 3, X1, Y); x.lineTo(X1, Y + 7); x.quadraticCurveTo((X0 + X1) / 2, Y + 9, X0, Y + 9); x.fill(); } }
  });
  words(x, t, 'review');
}

// S4: the lesson about the horse
function lesson(x, t) {
  ground(x); const s = ev.s4, m = meta.lesson, b = m.board, S = 2.2, rise = (1 - E.words(pr(t, s.cut - F, s.cut + 7 * F))) * 26;
  const st = t < s.star1 - 0.2 ? ['lesson-0'] : t < s.star1 - 1e-6 ? ['lesson-0h', 'c2', 'e3', s.star1] : t < s.star2 - 0.2 ? ['lesson-1'] : t < s.star2 - 1e-6 ? ['lesson-1h', 'e3', 'f5', s.star2] : ['lesson-2'];
  stage(x, () => {
    x.translate(0, rise);
    const M = sheet(x, st[0], { S, c: [195, 102], p: [510, 566], y0: 102, y1: 690 });
    if (st[1]) mover(x, M, b, 'wN', st[1], st[2], pr(t, st[3] - 0.2, st[3]));
    { const g = x.createLinearGradient(0, 1598, 0, 1636); g.addColorStop(0, rgba(0)); g.addColorStop(1, rgba(1)); x.fillStyle = g; x.fillRect(-20, 1598, 1120, 362); }
    // the green card comes up out of the page; Tai, before the empty corner, is lifted by it
    const v = E.back(pr(t, s.verdict - 5 * F, s.verdict + 2 * F), 0.06), cardY = mix(1700, WIDE ? 1332 : 1386, v), taiY = Math.min(1520, cardY + 14), CS = 2.4; // the card is as wide as the page: nothing of Tai's lower edge looks out beside it
    const k = st[1] ? E.slide(pr(t, st[3] - 0.2, st[3])) : 0, spot = (q) => { const c = cell(b, q); return [M.X(c[0] + c[2] / 2), M.Y(c[1] + c[2] / 2)]; };
    const see = st[1] ? mixA(spot(st[1]), spot(st[2]), k) : spot(t < s.star1 ? 'c2' : t < s.star2 ? 'e3' : 'f5');
    const o = { x: 786, y: taiY, h: 352, mirror: true, breath: breath(t + 0.4), low: 0.3 };
    const eye = Tai.at(o, 33, 31), d = Math.hypot(see[0] - eye[0], see[1] - eye[1]); let look = [(-(see[0] - eye[0]) / d) * 3, ((see[1] - eye[1]) / d) * 2.6];
    const to = E.out(pr(t, s.taiLooksUp - F, s.taiLooksUp + 2 * F)); look = mixA(look, [0.3, 0], to);
    o.look = look; o.grin = E.back(pr(t, s.verdict - F, s.verdict + 4 * F), 0.1); o.joy = pr(t, s.taiLooksUp + 2 * F, s.taiLooksUp + 5 * F); o.nod = -0.8 * Math.sin(Math.PI * pr(t, s.verdict - F, s.verdict + 6 * F));
    for (const h of [s.star1, s.star2]) { const z = ear(t, h); o.ears = [(o.ears?.[0] || 0) - 5 * z, (o.ears?.[1] || 0) + 5 * z]; } o.lid = blink(t, 6.95);
    paintTai(x, o, { shadow: true, free: true });
    if (v > 0) { const c = m.praise, im = pic['lesson-2'], q = im.width / 390, w = c[2] * CS, X = 510 - w / 2, h = 216, K = 5.6, y0 = c[1] + 8, ch = 32; // only its first word: nobody reads the rest in half a second
      { const b = cardY + h, g = x.createLinearGradient(0, b - 60, 0, b - 4); g.addColorStop(0, rgba(0)); g.addColorStop(1, rgba(1)); x.fillStyle = g; x.fillRect(-60, b - 60, 1200, 600); } // nothing of the page looks out under the card
      const card = () => { x.beginPath(); x.roundRect(X, cardY, w, h, 8 * CS); }; x.save(); x.shadowColor = 'rgba(0,0,0,.6)'; x.shadowBlur = 40; x.shadowOffsetY = 8; card(); x.fillStyle = praiseColour; x.fill(); x.restore(); card(); x.strokeStyle = '#5f8a3a'; x.lineWidth = 3; x.stroke();
      const pw = m.praiseEnd - c[0] - 8; x.drawImage(im, (c[0] + 8) * q, y0 * q, pw * q, ch * q, X + (w - pw * K) / 2, cardY + h / 2 - (ch * K) / 2, pw * K, ch * K); }
  });
  words(x, t, 'lesson');
}

// S5: the puzzles
const SLIDE = 0.2;
function puzzleState(t) {
  const s = ev.s5, z = SCORE.puzzles.filter((p) => t >= p.t - 1e-6).pop();
  if (z.id !== 'MkTnq') { const a = z.move.slice(0, 2), b = z.move.slice(2); return t < z.solved - SLIDE ? [z, `${z.id}-0`] : t < z.solved - 1e-6 ? [z, `${z.id}-0-h`, 'wN', a, b, pr(t, z.solved - SLIDE, z.solved)] : [z, `${z.id}-end`]; }
  const before = (q) => t < q - 1e-6, step = (plate, code, a, b, hit, d = SLIDE) => [z, plate, code, a, b, pr(t, hit - d, hit)];
  const take = s.wrongQueen + 0.1;
  if (before(take)) return step('MkTnq-pre-h', 'bB', 'g4', 'd1', take, 0.16);
  if (before(s.bxf7 - SLIDE)) return [z, 'MkTnq-0']; if (before(s.bxf7)) return step('MkTnq-0-h', 'wB', 'c4', 'f7', s.bxf7);
  if (before(s.ke7 - SLIDE)) return [z, 'MkTnq-check']; if (before(s.ke7)) return step('MkTnq-check-h', 'bK', 'e8', 'e7', s.ke7);
  if (before(s.mate - SLIDE)) return [z, 'MkTnq-1']; if (before(s.mate)) return step('MkTnq-1-h', 'wN', 'c3', 'd5', s.mate);
  return [z, 'MkTnq-end'];
}
const TASKS = { ru: (n) => (n % 10 > 1 && n % 10 < 5 && (n % 100 < 12 || n % 100 > 14) ? 'задачи' : 'задач'), kk: () => 'есеп' };
const PAST_1000 = (() => { for (let i = 11 * 30; i < 12.5 * 30; i++) if (SCORE.counterAt(i / 30) >= 1000) return i / 30; return 12.5; })();
function counter(x, t) {
  const n = SCORE.counterAt(t); if (n === null) return;
  const done = SCORE.puzzles.filter((p) => t >= p.solved - 1e-6), z = done[done.length - 1] || SCORE.puzzles[0], hit = done.length ? z.solved : z.t - 5 * F, k = WIDE ? 0.86 : 1;
  const bump = 1 + (!done.length ? 0 : z.count === 1500 ? 0.12 : 0.07) * Math.exp(-(t - hit) / 0.07), px = 170 * k, X = WIDE ? 96 : 80, Y = WIDE ? 490 : 390;
  setType(x, GEO(px), px); const wd = (c) => x.measureText(c).width, digits = String(n).split(''), slot = Math.max(...[...'0123456789'].map(wd)) - 0.02 * px;
  // every digit has the cell of the widest, the 1 its own narrow one; the word stands behind the full number of
  // cells and does not move with the single digits. It glides once, when the fourth digit comes
  const room3 = [0, slot, 2 * slot, 3 * slot][Math.min(3, digits.length)], room4 = wd('1') + 3 * slot, room = t < 11 ? room3 : mix(3 * slot, room4, E.out(pr(t, PAST_1000 - 3 * F, PAST_1000 + F)));
  const word = X + room + 26 * k + (digits.length < 3 ? 6 * k : 0);
  x.save(); x.translate(X, Y); x.scale(bump, bump); x.fillStyle = INK; let at = 0; for (const c of digits) { const w = c !== '1' ? slot : at === 0 ? wd('1') : (wd('1') + slot) / 2; x.fillText(c, at + (w - wd(c)) / 2, 0); at += w; }
  x.restore(); x.fillStyle = INK; setType(x, GEO(70 * k), 70 * k); x.fillText(TASKS[LANG](n), word + room * (bump - 1), Y);
  const rk = { tai: 'tai', kunan: 'qunan', donen: 'donen', besti: 'besti', tulpar: 'tulpar' }[z.rank], out = 1 - pr(t, ev.s5.left - 3 * F, ev.s5.left - F);
  const fresh = z.id !== 'BvSRV'; // Tai is a tai from the first frame of the scene
  if (out > 0) { const p = fresh ? pr(t, hit - F, hit + 4 * F) : 1, e = E.words(p), R = 112 * k, ry = Y + 27 * k + (1 - e) * 26; x.globalAlpha = Math.min(1, p * 1.6) * out; const q = R * mix(0.8, 1, E.back(p, 0.1)); x.drawImage(pic[`rank-${rk}`], X + R / 2 - q / 2, ry + R / 2 - q / 2, q, q);
    x.fillStyle = CARAMEL; setType(x, GEO(76 * k), 76 * k); x.fillText(z[LANG], X + 138 * k, ry + 82 * k); x.globalAlpha = 1; }
}
function puzzles(x, t) {
  ground(x); const s = ev.s5, [z, plate, code, a, b, k] = puzzleState(t), m = meta[z.id];
  const big = z.id === 'MkTnq' && t >= s.mate - 1e-6 ? Math.exp(-(t - s.mate) / 0.35) : 0, hit = t >= z.solved - 1e-6 ? Math.exp(-(t - z.solved) / 0.06) : 0;
  stage(x, () => {
    const S = 2.0 * (1 + 0.012 * (big + hit * 0.5)), M = sheet(x, plate, { S, c: [195, 400], p: [540, 1068], y0: 140, y1: 659, r: [36, 36, 9, 9], glow: 0.3 * hit + 0.7 * big });
    if (plate === 'MkTnq-check-h') { const c = cell(m.board, 'e8'), q = pic['MkTnq-1'], d = q.width / 390; x.drawImage(q, c[0] * d, c[1] * d, c[2] * d, c[2] * d, M.X(c[0]), M.Y(c[1]), c[2] * S, c[2] * S); } // the king takes the red light with him
    if (code) mover(x, M, m.board, code, a, b, k);
  });
  counter(x, t); words(x, t, 'left', { y: WIDE ? 540 : 430 });
  const dark = pr(t, s.lightDown[0], s.lightDown[1] - F); if (dark > 0) { x.fillStyle = `rgba(0,0,0,${E.in2(dark)})`; x.fillRect(0, 0, W, H); }
}

// S6: the review again. The knight on e5 carries the red ?? it had at 4.0, then the gem lands on it: the same move, first a
// blunder, now brilliant. Nine whole squares round it (d6-f4), so that no piece is cut; below, the name of the move.
// The badges are the site's own drawings (src/board/signs.ts, LabelBadge.tsx), only larger than on the site.
const GEM = 'M6 2.3h12L23 9 12 22.7 1 9z';
const dotOf = (a, y, r) => `M${a - r} ${y}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0z`, hook = (a, h) => `M${a - h} 8.9c0-2.1 1.3-3.3 ${h}-3.3s${h} 1.2 ${h} 3.2c0 2.5-${h} 2.6-${h} 4.7`;
const SIGN = { gem: new Path2D(GEM), light: new Path2D('M6 2.3h12L16.4 9H7.6z'), side: new Path2D('M1 9h6.6L12 22.7z'), dark: new Path2D('M23 9h-6.6L12 22.7z'),
  marks: new Path2D([9.3, 14.7].map((a) => `M${a - 1.8} 4.4h3.6l-.6 7.6a1.2 1.2 0 0 1-2.4 0z${dotOf(a, 15.5, 1.7)}`).join('')), hooks: new Path2D(hook(7.5, 2.65) + hook(16.5, 2.65)), dots: new Path2D(dotOf(7.5, 17.5, 1.75) + dotOf(16.5, 17.5, 1.75)) };
function badge(x, kind, cx, cy, d, ray = -1) {
  const k = (d * (kind === 'gem' ? 1.14 : 1)) / 24; x.save(); x.translate(cx, cy); x.scale(k, k); x.translate(-12, -12);
  x.save(); x.shadowColor = 'rgba(0,0,0,.45)'; x.shadowBlur = d * 0.12; x.shadowOffsetY = d * 0.05;
  if (kind !== 'gem') { x.fillStyle = '#ea2f2c'; x.beginPath(); x.arc(12, 12, 12, 0, 7); x.fill(); x.restore(); x.strokeStyle = x.fillStyle = '#fff'; x.lineWidth = 2.7; x.lineCap = x.lineJoin = 'round'; x.stroke(SIGN.hooks); x.fill(SIGN.dots); }
  else {
    x.fillStyle = x.strokeStyle = '#0fc4b4'; x.lineWidth = 0.8; x.lineJoin = 'round'; x.fill(SIGN.gem); x.restore(); x.fillStyle = x.strokeStyle = '#0fc4b4'; x.lineWidth = 0.8; x.lineJoin = 'round'; x.stroke(SIGN.gem);
    x.fillStyle = 'rgba(255,255,255,.2)'; x.fill(SIGN.light); x.fillStyle = 'rgba(255,255,255,.13)'; x.fill(SIGN.side); x.fillStyle = 'rgba(0,89,79,.22)'; x.fill(SIGN.dark); x.fillStyle = '#fff'; x.fill(SIGN.marks);
    if (ray > 0 && ray < 1) { x.clip(SIGN.gem); x.translate(44 * ray, 0); x.fillStyle = 'rgba(255,255,255,.75)'; x.fill(new Path2D('M-9 -2h4.5l-7 28h-4.5z')); }
  }
  x.restore();
}
const star = (x, a, b, r) => { if (r <= 0) return; x.beginPath(); for (let i = 0; i < 8; i++) { const q = (i * Math.PI) / 4, l = i % 2 ? r * 0.16 : r; x.lineTo(a + Math.cos(q) * l, b + Math.sin(q) * l); } x.closePath(); x.fill(); };
function brilliant(x, t) {
  ground(x); const s = ev.s6, u = t - s.gem, won = u >= -1e-6, name = won ? 'review-win' : 'review-lose', m = meta[name], win = meta['review-win'], im = pic[name], d = im.width / 390;
  const B = WIDE ? 790 : 860, X0 = WIDE ? 145 : 80, Y0 = WIDE ? 526 : 440, q = B / 3;
  const j = jolt(t, s.gem, 9), grow = 1 + 0.012 * pr(t, s.gem, s.wingsCut);
  stage(x, () => {
    const at = [X0 + q * 1.78, Y0 + q * 1.22], size = q * 0.6; // the middle of the badge as on the site, half as large again
    x.save(); x.translate(X0 + B / 2 + j[0], Y0 + B / 2 + j[1]); x.scale(grow, grow); x.translate(-X0 - B / 2, -Y0 - B / 2);
    x.save(); x.shadowColor = 'rgba(0,0,0,.55)'; x.shadowBlur = 70; x.shadowOffsetY = 26; x.fillStyle = '#262421'; x.beginPath(); x.roundRect(X0, Y0, B, B, 34); x.fill(); x.restore();
    x.save(); x.beginPath(); x.roundRect(X0, Y0, B, B, 34); x.clip(); x.imageSmoothingQuality = 'high';
    const c = cell(m.board, 'd6'); x.drawImage(im, c[0] * d, c[1] * d, 3 * c[2] * d, 3 * c[2] * d, X0, Y0, B, B);
    if (won) { // light goes out from the stone over the wood
      const p = pr(u, 0, 0.5), a = Math.pow(1 - p, 1.3); x.globalCompositeOperation = 'screen';
      const R = q * (1.1 + 0.5 * p), g = x.createRadialGradient(...at, 0, ...at, R); g.addColorStop(0, `rgba(190,255,246,${0.16 + 0.6 * a})`); g.addColorStop(0.5, `rgba(120,226,216,${0.05 + 0.27 * a})`); g.addColorStop(1, 'rgba(120,226,216,0)'); x.fillStyle = g; x.fillRect(X0, Y0, B, B);
      x.globalCompositeOperation = 'source-over'; if (p < 1) for (const [late, w] of [[0, 30], [0.09, 12]]) { const e = pr(u, late, late + 0.42); if (e <= 0 || e >= 1) continue; x.strokeStyle = `rgba(222,255,250,${0.9 * Math.pow(1 - e, 0.8)})`; x.lineWidth = 3 + w * (1 - e); x.beginPath(); x.arc(...at, q * (0.3 + 1.9 * E.out(e)), 0, 7); x.stroke(); }
    }
    x.restore();
    if (u < -1e-6) badge(x, 'blunder', ...at, size);
    const fall = pr(u, -2 * F, 0); // it comes down from the viewer, sinks in a little and springs back
    if (fall > 0) { x.save(); x.globalAlpha = won ? 1 : 0.35 + 0.65 * fall; badge(x, 'gem', ...at, size * (won ? 1 + 0.34 * Math.exp(-u / 0.085) * Math.cos((u / 0.2) * Math.PI * 2) : mix(2.8, 1.5, E.in2(fall))), pr(t, s.gleam[0], s.gleam[1])); x.restore(); }
    if (won) { x.fillStyle = '#fff'; for (const [a, b, t0, r] of [[0.52, -0.34, 0.1, 0.17], [-0.5, -0.36, 0.17, 0.12], [0.6, 0.3, 0.27, 0.13], [-0.36, 0.44, 0.4, 0.1]]) star(x, at[0] + a * q, at[1] + b * q, r * q * Math.sin(Math.PI * pr(u, t0, t0 + 0.27))); }
    x.restore();
    const h = m.head, lw = win.label + 2, own = m.label + 2, T2 = (B - 90) / lw, hh = h[3] * T2 + 72, y = Y0 + B + 28, bump = won ? 1 + 0.05 * Math.exp(-u / 0.06) : 1;
    x.save(); x.translate(X0 + B / 2, y + hh / 2); x.scale(bump, bump); x.translate(-X0 - B / 2, -y - hh / 2);
    x.fillStyle = cardColour; x.save(); x.shadowColor = 'rgba(0,0,0,.55)'; x.shadowBlur = 70; x.shadowOffsetY = 26; x.beginPath(); x.roundRect(X0, y, B, hh, 34); x.fill(); x.restore(); x.strokeStyle = 'rgba(255,255,255,.12)'; x.lineWidth = 2; x.stroke();
    x.imageSmoothingQuality = 'high'; const from = won ? 27 : -3; x.drawImage(im, (h[0] + from) * d, (h[1] - 2) * d, (own - 1 - from) * d, (h[3] + 4) * d, X0 + 45 + (from + 1) * T2, y + 36 - 2 * T2, (own - 1 - from) * T2, (h[3] + 4) * T2);
    if (won) badge(x, 'gem', X0 + 45 + (h[4] + h[6] / 2 + 1 - h[0]) * T2, y + 36 + (h[5] + h[7] / 2 - h[1]) * T2, 24 * T2); x.restore(); // the same large stone as on the board, in the place of the small one of the site
  });
  words(x, t, 'still', { stay: true });
}
let cardColour = '#33302d', praiseColour = '#3a4a2a';

// S6-S7: wings, and the name
function finale(x, t) {
  const s = ev.s6, e = ev.s7, back = E.cam(pr(t, e.start - 2 * F, e.start + 0.5));
  room(x, mix(1, 0.75, back));
  const o = { x: mix(500, 500, back), y: mix(1390, 1212, back), h: mix(760, 512, back), breath: breath(t), low: 0.6 };
  // she looks at the wing at the left of the picture, then at us
  const a = E.out(pr(t, s.taiLooksAtWing - F, s.taiLooksAtWing + 2 * F)), b = E.out(pr(t, s.taiLooksBack - F, s.taiLooksBack + 2 * F));
  const open = E.back(pr(t, s.wings[0] - F, s.wings[1]), 0.08), fold = E.cam(pr(t, e.wingsFold, e.wingsFold + 0.4)); o.wings = Math.max(0.001, open * (1 - fold)); o.flap = 1.2 * Math.sin((t - 23) * 3.1) * (1 - fold);
  o.look = mixA(mixA([0.35, 0], [-3.2, 0.9], a), [0.35, 0], b); o.turn = -2.2 * a * (1 - b); o.grin = 0; o.lid = blink(t, 23.72) + blink(t, 25.0) + blink(t, 25.85);
  o.brow = 1.1 * a * (1 - b * 0.6); o.browF = 0.6 * a * (1 - b);
  o.nod = -1.1 * Math.sin(Math.PI * pr(t, s.wings[0], s.wings[1] + 0.1)) + 0.7 * Math.sin(Math.PI * pr(t, e.wingsFold, e.wingsFold + 0.35));
  const near = pr(t, e.featherLands - 0.5, e.featherLands), sq = E.out(pr(t, e.squint - F, e.squint + 3 * F));
  o.look = mixA(o.look, [0.6, 3.1], E.cam(near)); o.cross = 1.9 * E.cam(near); o.squint = sq; o.brow += -0.5 * sq; const w1 = ear(t, e.featherLands); o.ears = [-6 * w1 - 2.5 * Math.exp(-Math.pow((t - 24.9) / 0.06, 2)), 6 * w1];
  const cam = lens(tableCam(back)); cam.at = [cam.at[0], cam.at[1]];
  stage(x, () => paintTai(x, o));
  const q = { code: 'wQ', x: mix(2.05, 2.35, back), z: mix(-2.2, -3.4, back), s: 1.5, lean: 0, yaw: 0 };
  x.drawImage(B3().render({ cam, upright: 90, pieces: [q], light: { all: 0.95 } }), 0, 0);
  if (!WIDE) { const y0 = mix(1560, 1204, back), y1 = mix(1920, 1236, back), g = x.createLinearGradient(0, y0, 0, y1); g.addColorStop(0, rgba(0)); g.addColorStop(1, rgba(mix(0.92, 1, back))); x.fillStyle = g; x.fillRect(0, y0, W, H - y0); }
  else { const g = x.createLinearGradient(520, 0, 1030, 0); g.addColorStop(0, rgba(0)); g.addColorStop(0.42, rgba(0.95 * back)); g.addColorStop(0.62, rgba(0.9 * back)); g.addColorStop(1, rgba(0)); // it comes in softly from above, or its upper edge is seen as a line beside the table
    const [c, y] = layer('side'), v = y.createLinearGradient(0, sy(1190) - 110, 0, sy(1190) + 10); y.fillStyle = g; y.fillRect(0, 0, 1030, H); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, '#000'); y.globalCompositeOperation = 'destination-in'; y.fillStyle = v; y.fillRect(0, 0, W, H); x.drawImage(c, 0, 0); }
  // one white feather
  stage(x, () => {
    if (t >= e.featherFalls - 1e-6) {
      const p = pr(t, e.featherFalls, e.featherLands), n = Tai.at(o, 37, 40.6), ph = p * Math.PI * 3, sway = Math.sin(ph) * 120 * Math.pow(1 - p, 0.8), fx = n[0] + 215 * Math.pow(1 - p, 1.3) + sway, fy = mix(n[1] - 250, n[1], mix(p, E.in2(p), 0.2)) + Math.cos(ph * 2) * 12 * (1 - p);
      const an = p < 1 ? mix(-0.5 * Math.cos(ph) - 0.15, -0.12, E.in2(p)) : -0.12 + 0.07 * w1, k = (o.h / 120) * 1.24;
      x.save(); x.translate(fx, fy); x.rotate(an); x.scale(k * 1.12, k * 1.12); x.translate(-12, 0); x.shadowColor = 'rgba(40,20,8,.5)'; x.shadowBlur = 10; x.shadowOffsetY = 6; x.globalAlpha = pr(p, 0, 0.1); Tai.plume(x); x.restore();
    }
  });
  words(x, t, 'tulpar', WIDE ? { k: 0.84 } : {}); // the wide one: clear of the wing
  nameCard(x, t);
}
function nameCard(x, t) {
  const e = ev.s7, L = WIDE ? { x: 96, w: 700, name: 250, line: 430, px: 0.8, plate: 640, small: 802, addr: 884, apx: 46, spx: 42 } : { x: 80, w: 900, name: 286, line: 478, px: 1, plate: 1250, small: 1417, addr: 1499, apx: 64, spx: 44 };
  const come = (t0) => { const p = pr(t, t0 - F, t0 + 4 * F); return [Math.min(1, p * 1.6), (1 - E.words(p)) * 40]; };
  let [a, d] = come(e.name); if (a > 0) { x.globalAlpha = a; x.drawImage(pic.name, L.x, L.name + d, L.w, (L.w * 24) / 149.8); x.globalAlpha = 1; }
  const w = wordsById.slogan; w[LANG].forEach((s, i) => { [a, d] = come(w.t + i * 3 * F); if (a > 0) { x.globalAlpha = a; const px = (WIDE ? 58 : 72); typeLine(x, s, px, L.x, L.line + px * 0.86 + i * px * 1.16 + d); x.globalAlpha = 1; } });
  [a, d] = come(e.plate); if (a > 0) { const s = wordsById.plate[LANG][0], px = 72 * L.px; setType(x, GEO(px), px); const tw = x.measureText(s).width, h = 112 * L.px; x.globalAlpha = a; x.save(); x.shadowColor = 'rgba(0,0,0,.35)'; x.shadowBlur = 24; x.shadowOffsetY = 8; x.fillStyle = GREEN; x.beginPath(); x.roundRect(L.x, L.plate + d, tw + 72 * L.px, h, 26 * L.px); x.fill(); x.restore(); x.fillStyle = GREEN_INK; x.fillText(s, L.x + 36 * L.px, L.plate + d + h / 2 + px * 0.345); x.globalAlpha = 1; }
  [a, d] = come(e.small); if (a > 0) { x.globalAlpha = a; setType(x, `600 ${L.spx}px InterV`, L.spx, -0.005); x.fillStyle = '#d6d1c8'; x.fillText(wordsById.small[LANG][0], L.x, L.small + d); x.globalAlpha = 1; }
  [a, d] = come(e.address); if (a > 0) { x.globalAlpha = a; setType(x, `600 ${L.apx}px InterV`, L.apx, -0.015); x.fillStyle = INK; x.fillText(wordsById.address[LANG][0], L.x, L.addr + d); x.globalAlpha = 1; }
}

// ---- the poster: the question the film answers -------------------------------------------------------------
function poster(x) {
  room(x, 1.25); const low = WIDE ? 0 : 66, o = { x: 450, y: 1372 + low, h: 900, sorry: 1, look: [2.1, 3.3], nod: 1.2, turn: 1 };
  stage(x, () => paintTai(x, o));
  const q = { queenLands: 0, queenTips: 0.13, queenStill: 0.4 };
  const p = queenOnTable(9, q); x.drawImage(B3().render({ cam: lens({ ...tableCam(0), at: [540, 1310 + low] }), upright: 90, pieces: [{ ...p, s: 1.75, x: 2.0, z: -2.1 }], light: { all: 1 } }), 0, 0);
  if (!WIDE) { const g = x.createLinearGradient(0, 1430 + low, 0, 1590 + low); g.addColorStop(0, rgba(0)); g.addColorStop(1, rgba(1)); x.fillStyle = g; x.fillRect(0, 1430 + low, W, 500); }
  stage(x, () => { const X = 872, Y = 1010 + low, R = 104; x.save(); x.shadowColor = 'rgba(0,0,0,.5)'; x.shadowBlur = 40; x.shadowOffsetY = 12; x.fillStyle = '#ea2f2c'; x.beginPath(); x.arc(X, Y, R, 0, 7); x.fill(); x.restore(); setType(x, '800 124px InterV', 124, -0.04); x.fillStyle = '#fff'; x.textAlign = 'center'; x.fillText('??', X - 3, Y + 45); x.textAlign = 'left'; });
  const s = WIDE ? wordsById.minus[LANG][0].split(' ') : wordsById.minus[LANG], px = WIDE ? 128 : 130; s.forEach((v, i) => typeLine(x, v, px, WIDE ? 120 : 80, (WIDE ? 420 : 285) + px * 0.86 + i * px * 1.02));
  x.drawImage(pic.name, WIDE ? 120 : 80, WIDE ? 800 : 1640, 470, (470 * 24) / 149.8);
}

// ---- which scene ------------------------------------------------------------------------------------------
function draw(x, t) {
  if (Q.has('poster')) return poster(x);
  const s6 = ev.s6;
  if (t < ev.s2.cut - 1e-6) { theMove(x, t, false); words(x, t, 'pretty', WIDE ? { k: 0.93 } : {}); words(x, t, 'minus'); }
  else if (t < ev.s3.cut - 1e-6) taiShot(x, t, false);
  else if (t < ev.s4.cut - 1e-6) review(x, t);
  else if (t < ev.s5.cut - 1e-6) lesson(x, t);
  else if (t < s6.cut - 1e-6) puzzles(x, t);
  else if (t < s6.descent[1] - 1e-6) { ground(x); x.drawImage(blurred(setView, t, t > s6.lift[0] ? 10 : 1), 0, 0); shade(x); words(x, t, 'board'); words(x, t, 'first', !WIDE && LANG === 'kk' ? { y: 250 } : {}); /* two lines: they keep clear of the crowns behind them */ }
  else if (t < s6.taiCut - 1e-6) { theMove(x, t - REPEAT, true); words(x, t, 'same'); words(x, t, 'again'); }
  else if (t < s6.boardCut - 1e-6) taiShot(x, t, true);
  else if (t < s6.reviewCut - 1e-6) { net(x, t); words(x, t, 'mate', WIDE ? { k: 0.66 } : { y: 286 }); }
  else if (t < s6.wingsCut - 1e-6) brilliant(x, t); // its words: inside
  else finale(x, t);
}

// ---- start ------------------------------------------------------------------------------------------------
async function init() {
  if (!globalThis.Board3D) await new Promise((r) => addEventListener('board3d', r, { once: true }));
  await Board3D.init();
  const face = async (fam, file, weight, range) => { const f = new FontFace(fam, `url(${file})`, { weight, unicodeRange: range }); document.fonts.add(f); await f.load(); };
  const R = { latin: 'U+0000-00FF,U+2000-206F,U+20AC,U+2212', cyrillic: 'U+0301,U+0400-045F,U+0490-0491,U+04B0-04B1,U+2116', 'cyrillic-ext': 'U+0460-048F,U+0492-04AF,U+04B2-052F' };
  for (const [k, r] of Object.entries(R)) { await face('Geologica', `fonts/geologica-${k}-800-normal.woff2`, '800', r); await face('InterV', `assets/fonts/inter-${k}-wght-normal.woff2`, '100 900', r); }
  const get = async (n, src) => { pic[n] = await Studio.loadImage(src); };
  const svg = async (src, w, h) => { let s = await (await fetch(src)).text(); s = s.replace(/<svg([^>]*)>/, (m, a) => `<svg${a.replace(/\s(width|height)="[^"]*"/g, '')} width="${w}" height="${h}">`); return Studio.loadImage('data:image/svg+xml;base64,' + btoa(unescape(encodeURIComponent(s)))); };
  const states = ['review-lose', 'review-win', 'lesson-0', 'lesson-0h', 'lesson-1', 'lesson-1h', 'lesson-2', 'MkTnq-pre-h', 'MkTnq-check', 'MkTnq-check-h', 'MkTnq-1', 'MkTnq-1-h', ...SCORE.puzzles.flatMap((p) => [`${p.id}-0`, `${p.id}-0-h`, `${p.id}-end`])];
  await Promise.all([...states.map((n) => get(n, `assets/shots/${LANG}/${n}.png`)), ...['review-lose', 'review-win', 'lesson', ...SCORE.puzzles.map((p) => p.id)].map(async (n) => { meta[n] = await (await fetch(`assets/shots/${LANG}/${n}.json`)).json(); })]);
  for (const r of ['tai', 'qunan', 'donen', 'besti', 'tulpar']) pic[`rank-${r}`] = await svg(`assets/ranks/${r}.svg`, 384, 384);
  for (const c of ['wN', 'wB', 'bB', 'bK']) PIECES[c] = await Board3D.picture(c, 400);
  pic.name = await svg('assets/brand/long-kk-ru.svg', 1800, 288);
  { const c = canvas(1, 1), y = c.getContext('2d'), im = pic['review-win'], d = im.width / 390, m = meta['review-win']; y.drawImage(im, (m.card[0] + m.card[2] - 20) * d, (m.head[1] + 4) * d, 1, 1, 0, 0, 1, 1); cardColour = `rgb(${[...y.getImageData(0, 0, 1, 1).data].slice(0, 3)})`;
    // where the name of the move ends and the move itself begins (`5. Nxe5`): the widest gap in the line after the badge
    const dots = (n, x0, y0, w, h) => { const im = pic[n], d = im.width / 390, W1 = Math.round(w * d), H1 = Math.round(h * d), z = canvas(W1, H1).getContext('2d'); z.drawImage(im, x0 * d, y0 * d, W1, H1, 0, 0, W1, H1); const px = z.getImageData(0, 0, W1, H1).data, at = (i, j) => (j * W1 + i) * 4, base = px[at(W1 - 1, 0)]; return { d, W1, H1, px, ink: (i, j) => Math.abs(px[at(i, j)] - base) > 40 }; };
    const runs = (n, m, busy) => { const o = []; let from = -1; for (let i = 0; i < n; i++) if (busy(i)) { if (from >= 0) o.push([from / m, i / m]); from = -1; } else if (from < 0) from = i; return o; }; // the empty places between ink
    for (const n of ['review-win', 'review-lose']) { const g = meta[n], h = g.head, x0 = h[4] + h[6] + 14, D = dots(n, x0, h[1], h[0] + h[2] - x0, h[3]), gaps = runs(D.W1, D.d, (i) => { for (let j = 0; j < D.H1; j++) if (D.ink(i, j)) return true; return false; }); const wide = gaps.reduce((a, b) => (b[1] - b[0] > a[1] - a[0] ? b : a), [0, 0]); g.label = wide[1] ? x0 + wide[0] + 1 - h[0] : h[2]; }
    { // where the text of the blunder ends and the buttons begin: the first wide gap between the lines
      const g = meta['review-lose'], y0 = 672, D = dots('review-lose', g.card[0] + 12, y0, 60, g.card[1] + g.card[3] - y0 - 4), r = runs(D.H1, D.d, (j) => { for (let i = 0; i < D.W1; i++) if (D.ink(i, j)) return true; return false; }).find((v) => v[0] > 1 && v[1] - v[0] > 14); g.below = r ? y0 + r[0] + 7 : g.card[1] + g.card[3]; }
    { // the first word of the praise («Верно!», «Дұрыс!»): up to the first gap as wide as a space
      const c = meta.lesson.praise, x0 = c[0] + 48, D = dots('lesson-2', x0, c[1] + 12, c[2] - 60, 24), r = runs(D.W1, D.d, (i) => { for (let j = 0; j < D.H1; j++) if (D.ink(i, j)) return true; return false; }).find((v) => v[0] > 6 && v[1] - v[0] > 2.6); meta.lesson.praiseEnd = x0 + r[0] + 1; praiseColour = `rgb(${[...D.px].slice((D.W1 - 1) * 4, (D.W1 - 1) * 4 + 3)})`; }
  }
}
Studio.film({ draw, init, fadeOut: 0, post: { paper: 0, grain: 0.013, vignette: 0, bloom: 0 } });
window.seek = (t) => window.renderAt(t, 'none', 1);
