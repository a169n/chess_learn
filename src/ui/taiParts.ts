// The parts of the drawing of Tai (Tai.tsx) that move, and how each is moved: turned and
// stretched round a point of the drawing inside the head.
export type Part =
  | 'body'
  | 'head'
  | 'near-ear'
  | 'far-ear'
  | 'near-brow'
  | 'far-brow'
  | 'glasses'
  | 'open'
  | 'near-eye'
  | 'far-eye'
  | 'arcs'
  | 'squeeze'
  | 'near-gem'
  | 'far-gem'
  | 'lids'
  | 'lash'
  | 'mouth'
  | 'gasp'
  | 'arm'
  | 'bent';

export interface Take {
  part: Part;
  frames: Keyframe[];
  ms: number;
  delay?: number;
  easing?: string;
}

/** Turns, and stretches, a part round a point of the drawing. */
export function round(x: number, y: number, turn: number, sx = 1, sy = 1): string {
  return `translate(${x}px, ${y}px) rotate(${turn}deg) scale(${sx}, ${sy}) translate(${-x}px, ${-y}px)`;
}
export const nearEar = (turn: number, sx = 1) => round(24, 19, turn, sx);
export const farEar = (turn: number, sx = 1) => round(43, 18, turn, sx);
export const head = (turn: number, x = 0, y = 0) =>
  `translate(${x}px, ${y}px) ${round(33, 60, turn)}`;
export const nearBrow = (turn: number, y = 0) => `translate(0, ${y}px) ${round(20.6, 18.2, turn)}`;
export const farBrow = (turn: number, y = 0) => `translate(0, ${y}px) ${round(46, 18.6, turn)}`;
export const eye = (x: number, y: number, size: number) => round(x, y, 0, size, size);
export const lids = (y: number) => `translate(0, ${y}px)`;
/** Turned round the hoof. */
export const arm = (turn: number, x: number, y: number) =>
  `translate(${x}px, ${y}px) ${round(18, 41, turn)}`;
/** Turned round the elbow. */
export const bent = (turn: number, x: number, y: number) =>
  `translate(${x}px, ${y}px) ${round(4, 52, turn)}`;
export const body = (sx: number, sy: number) => `scale(${sx}, ${sy})`;
