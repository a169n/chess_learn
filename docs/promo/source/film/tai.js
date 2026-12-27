// Tai, drawn from the paths of src/ui/Tai.tsx (nothing redrawn), with every part of the face free to move,
// and two white wings of our own after public/ranks/tulpar.svg. Tai.draw(ctx, pose) is a still picture.
(function () {
  const C = { COAT: '#bd7640', NECK: '#98592f', SHADE: '#7a4429', CREAM: '#f6e7cc', MANE: '#5e3221', BRUSH: '#96572f', LINE: '#2a1c15', RIM: '#e0a468', LENS: '#fffaf0' };
  const P = (d) => new Path2D(d);
  const NEAR = [22.4, 31, 8.8, 8.8], FAR = [44.6, 30.6, 7.8, 8.6];
  const el = ([cx, cy, rx, ry]) => { const p = new Path2D(); p.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2); return p; };
  const D = {
    hood: P('M6 66C0 52 11 41 33 41s32 11 25 25z'),
    brush: P('M13.5 9.3L13.9 11L10.1 11.6L11.3 12.9L7.6 15.6L9.1 16.6L5.6 21.1L7.3 21.9L4.5 27.8L6.2 28.3L4.2 35.4L6 35.7L4.9 43.6L6.8 43.8L6.9 52.2L8.8 52.1L10.4 60.8L22 60L25 15Z'),
    mane: P('M19.5 12C10 15 7 35 12.5 54H22L26 15z'),
    neck: P('M18 15c-5 12-5 27-4.5 43L17 74h33l-3.5-14C44.8 53 44 46 44 40z'),
    jaw: P('M26.5 45.5c-2.9 4-3.1 8.5-1.3 12.1 2.6 5.3 6.8 8.2 12.2 8.2 4 0 7.4-1.4 9.6-3.8l-2-7z'),
    body: P('M-6 97C-5.5 82 0 71 10 66.5L33 78l23-11.5C66 71 71.5 82 72 97z'),
    hoodR: P('M53.8 47.5c0-1.7 1.4-1.9 2.7-1 6.8 5.2 7.8 13.5 3 19.5-6.8 8-16.5 12.5-28 14l1.5-11c10.5-2.5 17.8-9.5 20.8-21.5z'),
    hoodL: P('M11.7 47.5c0-1.7-1.4-1.9-2.7-1-6.8 5.2-7.8 13.5-3 19.5 6.8 8.5 17.8 13.5 30.5 14.5 2.4-4 1.7-8.3-1.8-11.2C22.5 67.5 15 59.5 11.7 47.5z'),
    horn: P('M0 8V2.5C0-4.5 3.3-7.5 7.2-7.5 10.8-7.5 13-5 13-2 13 .8 11 2.8 8.7 2.8 6.7 2.8 5.2 1.4 5.2-.4'),
    crest1: P('M23.5 17c-1.7-4.5-1.5-8.5.3-12l2.1 1.2L27 2.7l2.4 1.5L30.9.8 33 3 35.1.8l1.5 3.4L39 2.7l1.1 3.5L42.2 5c1.8 3.5 2 7.5.3 12z'),
    crest2: P('M27.2 14c-1.3-3.2-1.2-5.5 0-7.8l2.1 1.1L31 4.2l2 2 2-2 1.7 3.1 2.1-1.1c1.2 2.3 1.3 4.6 0 7.8z'),
    earF: P('M39.5 15.5C38.5 9.5 41.5 4.7 47 2.3 52 7.2 52.8 15.5 48.5 24z'), earF2: P('M43.4 13.4c-.2-2.7.9-4.9 3.2-6.4 2.1 2.6 2.3 5.6.6 8.9-1-1.2-2.3-2.1-3.8-2.5z'),
    earN: P('M28.5 15.5c.9-6.5-2.7-11.5-9-14.2C14 7 13 16 18 25z'), earN2: P('M24.8 15c.4-3.9-1.3-7-4.7-9.1-3 3.7-3.2 8-.6 12.6 1.3-1.7 3.2-3 5.3-3.5z'),
    head: P('M33 11c9 0 14.3 4.3 14.7 12 .2 4.7 0 8 .4 12 .5 5 1.7 9.5 1.7 15-.2 6-5.3 9.8-12 9.8s-11-3-12.2-8.8C24.7 46.5 17.5 44 16.5 36c-.7-5.5.3-9.5.6-14C17.6 14.8 24 11 33 11z'),
    blaze: P('M34.5 15.5c.8 3 3.8 4.7 3.9 7.1.1 2.2-1.8 3.4-1.6 7.2.3 5.7 2.2 9.7 5.7 13.7 2.5 2.9 4.9 5 4.8 8.5-.2 4.5-4 7-9.4 7s-9.7-2.5-10.3-7.2c-.4-3.5.8-5.8 2.5-8.6 2.5-4.3 3.1-8.4 2.9-13.9-.2-3.9-2.4-5-2.4-7.2.1-2.4 3-4 3.9-6.6z'),
    tuft: P('M27 12.3C31 9.3 38 9.3 41.8 13c2 2.2 2.2 4.7 1 7-1-1.7-2.2-2.7-3.8-3.3.1 2.8-.9 5.3-3.3 7.3-.3-2.8-1.4-5-3.2-6.5-.7 1.7-1.8 2.8-3.5 3.5.2-1.8-.2-3.3-1-4.5-.9.8-1.9 1.3-3.2 1.5 0-2.3.7-4.3 2.2-5.7z'),
    tuft2: P('M30.5 13.5c2.2-1.7 5.5-1.6 7.3.2-.5 2.8-.8 5-1.6 7-1-3-2.9-5.5-5.7-7.2z'),
    near: el(NEAR), far: el(FAR), bridge: P('M31 29.1q2.9-2.3 6-.2'),
    lidN: P('M16.9 38q5.5-3.6 11 0a8.8 8.8 0 0 1-11 0z'), lidF: P('M39.9 37.5q4.7-3.6 9.4 0a7.8 8.6 0 0 1-9.4 0z'),
    joyN: P('M18 33.2c1.2-6 7.9-6 9.1 0'), joyF: P('M41 32.7c1-5.8 6.7-5.8 7.7 0'),
    nose: P('M43.3 44.8c1.7.6 2.4 2.3 1.7 4.1-1.8-.2-2.9-1.3-2.7-2.8.1-.7.5-1.2 1-1.3zM31.3 44.8c-1.8.5-2.6 2.3-1.9 4.1 1.8.1 3.1-.9 3-2.5-.1-.8-.5-1.4-1.1-1.6z'),
    grin: P('M30.3 51.2c4.6 1.5 9.5 1.3 14-.7.2 5-2.8 7.6-6.7 7.7s-7-2.5-7.3-7z'), tongue: P('M33.4 56.3c1.9-1.8 6.1-2 8.2-.3-2 2.9-6.2 3-8.2.3z'),
  };
  // brows and mouth: [start, curve] as numbers, so that one mood can pass into another
  const BROW = { // near: mx my, c 6 numbers; far: the same
    thinking: [[16.9, 19.2, 2.1, -1.8, 4.8, -2.3, 7.3, -1.5], [43.8, 18.9, 1.5, -1.3, 3.3, -1.2, 4.6, 0.1]],
    pleased: [[16.9, 18.4, 2.2, -2.4, 5.1, -2.9, 7.7, -1.6], [43.6, 18.7, 1.5, -1.5, 3.5, -1.4, 4.9, 0.1]],
    sorry: [[17.6, 20, 2.5, -0.2, 4.6, -1.3, 6.1, -3.2], [43.2, 16.2, 1.2, 1.9, 2.9, 3, 5.2, 3.3]],
  };
  const MOUTH = { thinking: [32.1, 53, 2.8, 2.6, 8, 2.4, 11, -1.3], sorry: [33.4, 54.2, 2.4, -2, 6, -2.3, 8.9, -0.9] };
  const mix = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k);
  const line = (x, [mx, my, a, b, c, d, e, f]) => { x.beginPath(); x.moveTo(mx, my); x.bezierCurveTo(mx + a, my + b, mx + c, my + d, mx + e, my + f); x.stroke(); };
  const rot = (x, a, px, py) => { x.translate(px, py); x.rotate((a * Math.PI) / 180); x.translate(-px, -py); };

  // One feather, its root at 0,0, along +x, `L` long.
  function feather(x, L, w, tint = '#ffffff', edge = '#c3cce6') {
    x.beginPath(); x.moveTo(0, -w * 0.28); x.bezierCurveTo(L * 0.35, -w * 0.62, L * 0.8, -w * 0.6, L, -w * 0.02);
    x.bezierCurveTo(L * 0.9, w * 0.5, L * 0.45, w * 0.62, 0, w * 0.34); x.closePath();
    x.fillStyle = tint; x.fill(); x.lineWidth = 0.75; x.strokeStyle = edge; x.lineJoin = 'round'; x.stroke();
  }
  // A wing at the left of the hood: fans open from the shoulder. o = 0 folded behind the back, 1 open.
  function wing(x, o, flap = 0) {
    const rows = [ // the long feathers, the middle ones, the small ones
      { n: 8, a: [198, 122], L: [30, 62], w: 10.5, tint: ['#eef1fa', '#ffffff'], d: 0 },
      { n: 7, a: [202, 126], L: [19, 41], w: 9.5, tint: ['#f6f8fd', '#ffffff'], d: 0.06 },
      { n: 6, a: [206, 130], L: [11, 23], w: 8.5, tint: ['#ffffff', '#ffffff'], d: 0.1 },
    ];
    for (const r of rows) for (let i = 0; i < r.n; i++) {
      const k = i / (r.n - 1), oo = o + (o - 1) * r.d * 0; // all rows end together
      const open = r.a[0] + (r.a[1] - r.a[0]) * Math.pow(k, 0.92) + flap * (4 + 6 * k), shut = 262 - k * 14;
      const a = shut + (open - shut) * oo, L = (r.L[0] + (r.L[1] - r.L[0]) * Math.sin(Math.min(1, k * 1.12) * Math.PI * 0.5)) * (0.5 + 0.5 * Math.min(1.04, oo));
      x.save(); x.rotate((-(a) * Math.PI) / 180 + Math.PI * 2); x.translate(1.5, 0); feather(x, L, r.w, r.tint[i % 2]); x.restore();
    }
  }

  // The one feather that falls: a curved shaft and a vane with two notches.
  function plume(x) {
    const v = new Path2D('M0 1.2C3-1.6 7-4.6 13-5.2c5-.5 9.500 1.200 12.500 3.600-2.600.700-4 1.200-5.400 2.200l1.500.900c-2.700 1.600-4.600 2-6.500 2.200l.900 1.300C11.500 6 5.500 5 2 2.300Z');
    x.fillStyle = '#ffffff'; x.fill(v); x.shadowColor = 'transparent'; x.lineWidth = 0.7; x.strokeStyle = '#aab6da'; x.lineJoin = 'round'; x.stroke(v);
    x.lineCap = 'round'; x.lineWidth = 0.8; x.beginPath(); x.moveTo(-3, 2.2); x.quadraticCurveTo(9, 0.6, 21, -1.2); x.stroke();
  }
  const Tai = { C, feather, plume, NEAR, FAR };
  // From the drawing of the head to the picture (viewBox 5 0 108 120), and to the page.
  const HEAD = [1.1, -3.3, -1.6];
  Tai.place = (o) => { const k = o.h / 120, m = o.mirror ? -1 : 1; return { k, m, x: o.x, y: o.y }; }; // x = middle of the breast, y = lower edge
  // where a point of the head (in the units of the drawing) is seen on the page
  Tai.at = (o, px, py) => {
    const { k, m } = Tai.place(o); const a = ((o.turn || 0) * Math.PI) / 180;
    let hx = px * HEAD[0] + HEAD[1], hy = py * HEAD[0] + HEAD[2] + (o.nod || 0);
    const dx = hx - 33, dy = hy - 62; hx = 33 + dx * Math.cos(a) - dy * Math.sin(a); hy = 62 + dx * Math.sin(a) + dy * Math.cos(a);
    const vx = 18 + 1.24 * hx, vy = 2 + 1.24 * hy;
    return [o.x + m * (vx - 58.92) * k, o.y + (vy - 120) * k];
  };
  // o: x, y, h, mirror; mood weights sorry 0..1, joy 0..1 (eyes), grin 0..1 (mouth); look [dx,dy] of the pupils
  // from the middle of the lenses; lid 0..1 (blink), low 0..1 (lower lids), ears [near, far] in degrees,
  // turn, nod (head), breath, brow (up, near one), wings 0..1, flap, squint 0..1
  Tai.draw = (x, o) => {
    const { k, m } = Tai.place(o), sorry = o.sorry || 0, joy = o.joy || 0, grin = o.grin || 0, breath = o.breath || 0;
    x.save();
    x.translate(o.x, o.y); x.scale(m * k, k); x.translate(-58.92, -120); x.translate(18, 2); x.scale(1.24, 1.24);
    x.lineCap = 'round'; x.lineJoin = 'round';
    if (o.wings > 0) {
      for (const s of [1, -1]) { x.save(); x.translate(33 + s * -21, 71 - breath * 0.4); x.scale(s, 1); wing(x, s === 1 ? o.wings : (o.wingsR ?? o.wings), o.flap || 0); x.restore(); }
    }
    const head = () => { x.translate(0, (o.nod || 0) - breath * 0.35); rot(x, o.turn || 0, 33, 62); x.translate(HEAD[1], HEAD[2]); x.scale(HEAD[0], HEAD[0]); };
    const body = () => { x.translate(0, -breath * 0.5); x.translate(33, 97); x.scale(1 + breath * 0.008, 1 + breath * 0.006); x.translate(-33, -97); };
    x.save(); body(); x.fillStyle = '#3f6528'; x.fill(D.hood); x.restore();
    x.save(); head();
    for (const [c, d] of [['BRUSH', 'brush'], ['MANE', 'mane'], ['NECK', 'neck'], ['SHADE', 'jaw']]) { x.fillStyle = C[c]; x.fill(D[d]); }
    x.restore();
    x.save(); body();
    x.fillStyle = '#6f9f3e'; x.fill(D.body); x.fillStyle = '#7dac47'; x.fill(D.hoodR); x.fillStyle = '#90be58'; x.fill(D.hoodL);
    x.save(); x.translate(33, 87.5); x.scale(0.62, 0.62); x.strokeStyle = C.CREAM; x.lineWidth = 3.4; x.stroke(D.horn); x.scale(-1, 1); x.stroke(D.horn); x.restore();
    x.restore();

    x.save(); head();
    x.fillStyle = C.BRUSH; x.fill(D.crest1); x.fillStyle = C.MANE; x.fill(D.crest2);
    const [en, ef] = o.ears || [0, 0];
    x.save(); rot(x, 34 * sorry + ef, 43, 18); x.fillStyle = C.COAT; x.fill(D.earF); x.fillStyle = C.SHADE; x.fill(D.earF2); x.restore();
    x.save(); rot(x, -34 * sorry + en, 24, 19); x.fillStyle = C.COAT; x.fill(D.earN); x.fillStyle = C.SHADE; x.fill(D.earN2); x.restore();
    x.fillStyle = C.COAT; x.fill(D.head); x.fillStyle = C.CREAM; x.fill(D.blaze); x.fillStyle = C.MANE; x.fill(D.tuft); x.fillStyle = C.BRUSH; x.fill(D.tuft2);
    // the glasses and what they show
    x.fillStyle = C.LENS; x.strokeStyle = C.RIM; x.lineWidth = 4;
    for (const e of [D.far, D.near]) { x.fill(e); x.stroke(e); }
    for (const e of [D.far, D.near]) x.fill(e);
    const look = o.look || [2.2, -0.7], size = 5.3 - 0.3 * sorry, lid = Math.min(1, Math.max(0, o.lid || 0)), sq = o.squint || 0;
    [[D.near, NEAR, size, 1, D.lidN, D.joyN], [D.far, FAR, size * 0.943, 0.76, D.lidF, D.joyF]].forEach(([shape, L, s, kx, low, arc]) => {
      x.save(); x.clip(shape);
      if (joy < 0.5) {
        const ex = L[0] + look[0] * kx + (o.cross || 0) * (L === NEAR ? 1 : -1), ey = L[1] + look[1];
        x.fillStyle = C.LINE; x.beginPath(); x.ellipse(ex, ey, s * 0.94, s, 0, 0, 7); x.fill();
        x.fillStyle = '#fff'; x.beginPath(); x.arc(ex + s * 0.34 * m, ey - s * 0.4, s * 0.36, 0, 7); x.fill();
        const lo = Math.max(o.low || 0, sq * 1.6), up = Math.max(lid, sq * 0.36, Math.min(1, joy * 2));
        if (lo > 0) { x.save(); x.fillStyle = C.COAT; const top = L[1] + 9.2 - lo * 3.9; x.beginPath(); x.moveTo(L[0] - 10, top + 2); x.quadraticCurveTo(L[0], top - 1.6, L[0] + 10, top + 2); x.lineTo(L[0] + 10, L[1] + 12); x.lineTo(L[0] - 10, L[1] + 12); x.fill(); x.restore(); }
        if (up > 0) {
          const y = L[1] - 9.4 + up * 14.6; x.fillStyle = C.COAT; x.beginPath(); x.moveTo(L[0] - 11, L[1] - 12); x.lineTo(L[0] - 11, y - 1); x.quadraticCurveTo(L[0], y + 2.6 * up, L[0] + 11, y - 1); x.lineTo(L[0] + 11, L[1] - 12); x.fill();
          if (up > 0.3) { x.strokeStyle = C.LINE; x.lineWidth = 1.5; x.beginPath(); x.moveTo(L[0] - 11, y - 1); x.quadraticCurveTo(L[0], y + 2.6 * up, L[0] + 11, y - 1); x.stroke(); }
        }
      } else { x.strokeStyle = C.LINE; x.lineWidth = 2.8; x.stroke(arc); }
      x.restore();
    });
    x.strokeStyle = C.LINE; x.lineWidth = 2.4; x.stroke(D.far); x.stroke(D.near); x.stroke(D.bridge);
    x.lineWidth = 1.9;
    let bn = mix(BROW.thinking[0], BROW.sorry[0], sorry), bf = mix(BROW.thinking[1], BROW.sorry[1], sorry);
    bn = mix(bn, BROW.pleased[0], Math.max(joy, grin * 0.6)); bf = mix(bf, BROW.pleased[1], Math.max(joy, grin * 0.6));
    bn[1] -= o.brow || 0; bf[1] -= o.browF || 0; line(x, bn); line(x, bf);
    x.fillStyle = C.LINE; x.fill(D.nose);
    if (grin > 0.02) {
      x.save(); x.translate(37.4, 51.4); x.scale(0.72 + 0.28 * grin, Math.max(0.12, grin)); x.translate(-37.4, -51.4); x.fillStyle = C.LINE; x.fill(D.grin); x.clip(D.grin); x.fillStyle = '#dd7f6b'; x.fill(D.tongue); x.restore();
    } else line(x, mix(MOUTH.thinking, MOUTH.sorry, sorry));
    x.restore();
    x.restore();
  };
  globalThis.Tai = Tai;
})();
