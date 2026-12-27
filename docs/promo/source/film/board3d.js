// The wooden board in three dimensions: the site's own wood and the site's own pieces as cut-outs with a
// thickness. Board3D.render(view) draws one still picture; it holds no time.
import * as THREE from './vendor/three.module.min.js';

const RAD = Math.PI / 180;
let FOOT = 0.914;           // where a piece stands in its picture
const PIECE = 1.2;            // how large the picture of a piece is, in squares
const THICK = 0.13;
const file = (s) => s.charCodeAt(0) - 97 - 3.5, rank = (s) => 4.5 - Number(s[1]);
const xz = (s) => [file(s), rank(s)];

const img = (src) => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => no(new Error('no picture ' + src)); i.src = src; });

const B = { THREE, xz, PIECE };
const LOOK = B.look = await (await fetch('assets/look.json')).json(); FOOT = LOOK.foot;
// a piece as a picture, whatever kind of file the set has
B.picture = async (code, n) => { const u = `assets/pieces/${code}.${LOOK.ext}`; if (LOOK.ext !== 'svg') return img(u); const s = (await (await fetch(u)).text()).replace(/<svg([^>]*)>/, (m, a) => `<svg${a.replace(/\s(width|height)="[^"]*"/g, '')} width="${n}" height="${n}">`); return img('data:image/svg+xml;base64,' + btoa(unescape(encodeURIComponent(s)))); };
let gl, scene, camera, sun, hemi, fill, pool, board, frame, overlays, glowTex, ringTex, edgeTex;
const kinds = {}, used = {};

function sprite(draw, n = 512) {
  const c = document.createElement('canvas'); c.width = c.height = n;
  draw(c.getContext('2d'), n);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}

B.init = async () => {
  gl = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true, powerPreference: 'low-power' });
  gl.setPixelRatio(1);
  gl.shadowMap.enabled = true; gl.shadowMap.type = THREE.PCFSoftShadowMap;
  gl.outputColorSpace = THREE.SRGBColorSpace;
  gl.toneMapping = THREE.NoToneMapping;
  B.canvas = gl.domElement;
  scene = new THREE.Scene();
  camera = new THREE.PerspectiveCamera(30, 1, 0.1, 80);
  scene.add(camera);
  hemi = new THREE.HemisphereLight('#fff3df', '#6b4a33', 1.35); scene.add(hemi);
  sun = new THREE.DirectionalLight('#ffe9c8', 2.7);
  sun.position.set(-5.5, 9, 3.5); sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048); sun.shadow.radius = 5; sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.02;
  Object.assign(sun.shadow.camera, { left: -6.5, right: 6.5, top: 6.5, bottom: -6.5, near: 1, far: 26 });
  scene.add(sun, sun.target);
  fill = new THREE.DirectionalLight('#ffd9b0', 0.55); fill.position.set(2, 3, 9); scene.add(fill);
  pool = new THREE.SpotLight('#ffe3b0', 0, 12, 14 * RAD, 0.9, 0); scene.add(pool, pool.target);

  // the squares: each shows the piece of wood it has on the site
  const load = async (src) => { const t = new THREE.Texture(await img(src)); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; t.needsUpdate = true; return t; };
  const [light, dark] = [await load('assets/boards/wood-light-2k.webp'), await load('assets/boards/wood-dark-2k.webp')];
  board = new THREE.Group(); scene.add(board);
  for (const [tex, odd] of [[dark, 0], [light, 1]]) {
    const pos = [], uv = [], nor = [], idx = [];
    for (let f = 0; f < 8; f++) for (let r = 0; r < 8; r++) {
      if ((f + r) % 2 !== odd) continue;
      const rows = Math.round((4 * tex.image.height) / tex.image.width), n = 4 * rows, p = rows === 4 ? (f * 3 + r * 5) % 16 : ((r * 4 + (f >> 1)) * 13) % n, h = 1 / rows, u = (p % 4) / 4, v = 1 - (Math.floor(p / 4) + 1) * h, e = 0.0015, k = pos.length / 3;
      const x = f - 4, z = 3 - r;
      pos.push(x, 0, z, x + 1, 0, z, x + 1, 0, z + 1, x, 0, z + 1);
      uv.push(u + e, v + h - e, u + 0.25 - e, v + h - e, u + 0.25 - e, v + e, u + e, v + e);
      nor.push(0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0); idx.push(k, k + 2, k + 1, k, k + 3, k + 2);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setIndex(idx);
    const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ map: tex, roughness: 0.62, metalness: 0 })); m.receiveShadow = true; board.add(m);
  }
  // the frame round the squares
  frame = new THREE.Group(); board.add(frame);
  const wd = dark.clone(); wd.wrapS = wd.wrapT = THREE.RepeatWrapping; wd.repeat.set(0.24, 0.24); wd.needsUpdate = true;
  const fm = new THREE.MeshStandardMaterial({ map: wd, color: '#8d7a6c', roughness: 0.55 });
  const w = 0.34, h = 0.5;
  for (const [sx, sz, x, z] of [[8 + 2 * w, w, 0, 4 + w / 2], [8 + 2 * w, w, 0, -4 - w / 2], [w, 8, 4 + w / 2, 0], [w, 8, -4 - w / 2, 0]]) {
    const m = new THREE.Mesh(new THREE.BoxGeometry(sx, h, sz), fm); m.position.set(x, 0.03 - h / 2, z); m.receiveShadow = m.castShadow = true; frame.add(m);
  }

  // the pieces
  const shapes = await (await fetch('assets/pieces.json')).json();
  for (const code of Object.keys(shapes)) {
    const pic = await B.picture(code, 1024);
    const c = document.createElement('canvas'); c.width = c.height = 1024; const x = c.getContext('2d');
    x.fillStyle = code[0] === 'w' ? '#4b4743' : '#2e2b29'; x.fillRect(0, 0, 1024, 1024); x.drawImage(pic, 0, 0, 1024, 1024);
    const map = new THREE.CanvasTexture(c); map.colorSpace = THREE.SRGBColorSpace; map.anisotropy = 8;
    const P = (q) => new THREE.Vector2(q[0] - 0.5, FOOT - q[1]);
    const sh = shapes[code].map((poly) => { const s = new THREE.Shape(poly[0].map(P)); s.holes = poly.slice(1).map((r) => new THREE.Path(r.map(P))); return s; });
    const g = new THREE.ExtrudeGeometry(sh, { depth: THICK / PIECE, bevelEnabled: false, curveSegments: 1, UVGenerator: {
      generateTopUV: (_, v, a, b, d) => [a, b, d].map((i) => new THREE.Vector2(v[i * 3] + 0.5, 1 - (FOOT - v[i * 3 + 1]))),
      generateSideWallUV: () => [0, 1, 2, 3].map(() => new THREE.Vector2(0, 0)),
    } });
    g.translate(0, 0, -THICK / PIECE / 2);
    const white = code[0] === 'w';
    kinds[code] = { g, m: [
      new THREE.MeshStandardMaterial({ map, roughness: 0.5, emissive: white ? '#ffffff' : '#ffffff', emissiveMap: map, emissiveIntensity: white ? 0.16 : 0.3, transparent: true }),
      new THREE.MeshStandardMaterial({ color: white ? '#cfc4b0' : '#3b3632', roughness: 0.6, transparent: true }),
    ] };
    used[code] = [];
  }

  // light that lies on the wood
  overlays = new THREE.Group(); scene.add(overlays);
  glowTex = sprite((x, n) => { const g = x.createRadialGradient(n / 2, n / 2, 0, n / 2, n / 2, n / 2); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.35, 'rgba(255,255,255,.75)'); g.addColorStop(0.7, 'rgba(255,255,255,.22)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, n, n); });
  edgeTex = sprite((x, n) => { x.strokeStyle = '#fff'; x.lineWidth = n * 0.05; x.strokeRect(n * 0.025, n * 0.025, n * 0.95, n * 0.95); });
  ringTex = sprite((x, n) => { const g = x.createRadialGradient(n / 2, n / 2, n * 0.3, n / 2, n / 2, n * 0.5); g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(0.72, 'rgba(255,255,255,.9)'); g.addColorStop(0.8, 'rgba(255,255,255,.5)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, n, n); });
};

function piece(code, i) {
  const list = used[code];
  while (list.length <= i) {
    const k = kinds[code], m = new THREE.Mesh(k.g, k.m.map((q) => q.clone()));
    m.castShadow = true; m.receiveShadow = true; m.matrixAutoUpdate = false; scene.add(m); list.push(m);
  }
  return list[i];
}
const flat = [];
function overlay(i) {
  while (flat.length <= i) {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 }));
    m.rotation.x = -Math.PI / 2; overlays.add(m); flat.push(m);
  }
  return flat[i];
}

// cam: { target:[x,y,z], elev (degrees above the board), azim, dist, fov, at:[px,py] (where the target is seen), W, H }
B.aim = (cam) => {
  const e = cam.elev * RAD, a = (cam.azim || 0) * RAD, [x, y, z] = cam.target;
  camera.fov = cam.fov; camera.aspect = cam.W / cam.H;
  camera.position.set(x + Math.sin(a) * Math.cos(e) * cam.dist, y + Math.sin(e) * cam.dist, z + Math.cos(a) * Math.cos(e) * cam.dist);
  camera.up.set(0, 1, 0); camera.lookAt(x, y, z); if (cam.roll) camera.rotateZ(cam.roll * RAD);
  const at = cam.at || [cam.W / 2, cam.H / 2];
  camera.setViewOffset(cam.W, cam.H, cam.W / 2 - at[0], cam.H / 2 - at[1], cam.W, cam.H);
  camera.updateProjectionMatrix(); camera.updateMatrixWorld(true);
};
// where a point of the board is seen, in pixels
B.project = (p, cam) => { const v = new THREE.Vector3(...p).project(camera); return [(v.x + 1) / 2 * cam.W, (1 - v.y) / 2 * cam.H]; };
// pixels per square at a point
B.pxPerUnit = (p, cam) => { const v = new THREE.Vector3(...p).applyMatrix4(camera.matrixWorldInverse); return cam.H / 2 / Math.tan(cam.fov * RAD / 2) / -v.z; };

const WHITE = new THREE.Color('#ffffff');
const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), V = new THREE.Vector3(), S3 = new THREE.Vector3(), M2 = new THREE.Matrix4();
// view: { cam, pieces:[{code, x, z, y, roll, yaw, lean, s, sy, alpha, glass:{px,py,h,roll,yaw,pitch,sx,sy}}], lights, tints, board }
B.render = (view) => {
  const { cam } = view, L = view.light || {};
  if (gl.domElement.width !== cam.W || gl.domElement.height !== cam.H) gl.setSize(cam.W, cam.H, false);
  B.aim(cam);
  board.visible = view.board !== false;
  hemi.intensity = 1.35 * (L.all ?? 1) * (L.hemi ?? 1); sun.intensity = 2.7 * (L.all ?? 1); fill.intensity = 0.55 * (L.all ?? 1);
  if (L.pool) { pool.intensity = L.pool.v; pool.position.set(L.pool.x - 1.2, 8, L.pool.z + 1.2); pool.target.position.set(L.pool.x, 0, L.pool.z); pool.target.updateMatrixWorld(); pool.angle = (L.pool.angle || 11) * RAD; } else pool.intensity = 0;
  for (const k of Object.keys(used)) for (const m of used[k]) m.visible = false;
  const n = {};
  // cut-outs lean back towards a high camera, so that they are seen full
  const lean0 = -Math.max(0, cam.elev - (view.upright ?? 34)) * RAD * 0.8;
  for (const p of view.pieces) {
    if (p.alpha === 0) continue;
    const m = piece(p.code, (n[p.code] = (n[p.code] ?? -1) + 1)); m.visible = true;
    const s = PIECE * (p.s ?? 1);
    m.castShadow = !p.noShadow; m.receiveShadow = !p.glass; m.renderOrder = p.glass ? 50 : 0;
    for (const q of m.material) { q.opacity = p.alpha ?? 1; q.depthTest = !(p.glass && p.glass.over); q.color.copy(q.map ? WHITE : kinds[p.code].m[1].color).multiplyScalar(p.glass?.tone ?? 1); q.emissiveIntensity = q.map ? (p.code[0] === 'w' ? 0.16 : 0.3) + (p.lit || 0) : 0; }
    if (p.glass) {
      // hangs before the camera: px, py = middle in pixels, h = height of the piece in pixels
      const g = p.glass, f = cam.H / 2 / Math.tan(cam.fov * RAD / 2), real = PIECE * 0.79, d = real * f / g.h;
      const at = cam.at || [cam.W / 2, cam.H / 2];
      const cx = (g.px - at[0]) / f * d, cy = -(g.py - at[1]) / f * d;
      M.compose(V.set(cx, cy, -d), Q.setFromEuler(E.set(g.pitch || 0, g.yaw || 0, g.roll || 0, 'ZYX')), S3.set(PIECE * (g.sx ?? 1), PIECE * (g.sy ?? 1), PIECE));
      M2.makeTranslation(0, -0.395, 0); M.multiply(M2);
      m.matrix.multiplyMatrices(camera.matrixWorld, M);
    } else {
      M.compose(V.set(p.x, (p.y || 0) + 0.004, p.z), Q.setFromEuler(E.set(p.lean ?? lean0, p.yaw || 0, 0, 'YXZ')), S3.set(s * (p.sx ?? 1), s * (p.sy ?? 1), s));
      if (p.tip) { const o = p.tip; M2.makeTranslation(o.px, 0, 0); M.multiply(M2); M2.makeRotationZ(o.a); M.multiply(M2); M2.makeTranslation(-o.px, 0, 0); M.multiply(M2); }
      m.matrix.copy(M);
    }
    m.matrixWorldNeedsUpdate = true;
  }
  let k = 0; for (const m of flat) m.visible = false;
  for (const o of view.overlays || []) {
    if (!(o.a > 0)) continue;
    const m = overlay(k++), t = m.material; m.visible = true;
    const map = o.kind === 'glow' ? glowTex : o.kind === 'ring' ? ringTex : o.kind === 'edge' ? edgeTex : null; if (t.map !== map) { t.map = map; t.needsUpdate = true; }
    t.color.set(o.color); t.opacity = o.a; t.blending = o.add ? THREE.AdditiveBlending : THREE.NormalBlending;
    m.position.set(o.x, 0.006 + k * 0.0006, o.z); m.scale.set(o.size, o.size * (o.squash || 1), 1); m.renderOrder = 1 + k * 0.01;
  }
  gl.setClearColor(0, 0);
  gl.render(scene, camera);
  return gl.domElement;
};
window.Board3D = B;
window.dispatchEvent(new Event('board3d'));
