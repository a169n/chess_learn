// How Tai looks in each mood: what Tai.tsx draws, and where the movements begin and end. Turns are
// in degrees, lengths and places are those of the drawing inside the head.

/**
 * How Tai feels. The first three are those of a puzzle; the others were made for the review of a
 * game, but nothing in them speaks of one.
 */
export type Mood =
  | 'thinking'
  | 'pleased'
  | 'sorry'
  /** All ears, before it is known how it goes. */
  | 'watching'
  /** One brow up, the head to one side: is that so? */
  | 'doubtful'
  /** The head to the other side, one ear down: how can that be? */
  | 'puzzled'
  /** Something bad may come of it. */
  | 'worried'
  /** It was so near. */
  | 'wistful'
  /** There is a chance, and Tai has seen it. */
  | 'sly'
  /** Bright eyes, all for it. */
  | 'eager'
  /** Neither glad nor sad. */
  | 'calm'
  | 'proud'
  | 'amazed';

interface EyeAt {
  x: number;
  y: number;
  size: number;
}

export interface Pose {
  /** The turn of the head, and how far it is to the right and down. */
  head: readonly [turn: number, x: number, y: number];
  /** How far each ear hangs to its side; below 0 they are pricked. */
  ears: readonly [near: number, far: number];
  /** The turn of each brow and how far it is down, against those of `thinking`. */
  brows: readonly [near: number, nearY: number, far: number, farY: number];
  near: EyeAt;
  far: EyeAt;
  /** How far the upper lids are down: 25 is shut. */
  lids: number;
  /** The eyes are closed for gladness: two arcs. */
  isGlad?: boolean;
  /** The lower lids are up a little. */
  isPondering?: boolean;
  mouth: string;
  /** Filled, with a tongue. */
  isOpen?: boolean;
}

/** Where the gem of a brilliant move is mirrored in each glass. */
export const GEMS = { near: { x: 25.4, y: 34.4 }, far: { x: 46.7, y: 34 } } as const;

const NEAR: EyeAt = { x: 24.6, y: 30.3, size: 5.3 };
const FAR: EyeAt = { x: 46.2, y: 29.9, size: 5 };
const REST = { head: [0, 0, 0], ears: [0, 0], near: NEAR, far: FAR, lids: 0 } as const;

export const POSES: Record<Mood, Pose> = {
  thinking: {
    ...REST,
    brows: [0, 0, 0, 0],
    isPondering: true,
    mouth: 'M32.1 53c2.8 2.6 8 2.4 11-1.3',
  },
  pleased: {
    ...REST,
    brows: [-0.1, -0.7, 0, -0.7],
    isGlad: true,
    mouth: 'M30.3 51.2c4.6 1.5 9.5 1.3 14-.7.2 5-2.8 7.6-6.7 7.7s-7-2.5-7.3-7z',
    isOpen: true,
  },
  sorry: {
    ...REST,
    ears: [34, 34],
    brows: [-16.1, -0.3, 31.2, -0.3],
    near: { x: 24, y: 32.4, size: 5 },
    far: { x: 45.8, y: 32, size: 4.7 },
    mouth: 'M33.4 54.2c2.4-2 6-2.3 8.9-.9',
  },
  watching: {
    ...REST,
    head: [0, 0, -0.8],
    ears: [-7, -7],
    brows: [0, -1.4, 0, -1.4],
    near: { ...NEAR, size: 5.5 },
    far: { ...FAR, size: 5.2 },
    mouth: 'M33.2 53.4c2.6 1.2 5.9 1 8.4-.5',
  },
  doubtful: {
    ...REST,
    head: [-7, -0.8, 0],
    ears: [4, 13],
    brows: [-10, -3.4, 9, 0.6],
    lids: 5,
    mouth: 'M33 54.9c2.6-1.5 5.9-2.1 9.5-1.6',
  },
  puzzled: {
    ...REST,
    head: [7, 1, 0.2],
    ears: [24, -8],
    brows: [-13, -1.6, -2, -4],
    near: { ...NEAR, size: 5.1 },
    far: { ...FAR, size: 4.8 },
    mouth: 'M34.6 54.1c1.9-1.1 4.3-1 6 .5',
  },
  worried: {
    ...REST,
    head: [0, 0, 0.8],
    ears: [25, 25],
    brows: [-19, -2.6, 30, -2.6],
    near: { x: 24.2, y: 31, size: 4.7 },
    far: { x: 46, y: 30.6, size: 4.4 },
    mouth: 'M32 54.2c1.5-1.9 3-1.9 4.5-.5s3 1.3 4.6-.7',
  },
  wistful: {
    ...REST,
    head: [4, 0.6, 1.4],
    ears: [27, 18],
    brows: [-15, -1.2, 24, -1.2],
    near: { x: 24, y: 31.6, size: 5.5 },
    far: { x: 45.7, y: 31.2, size: 5.2 },
    lids: 9.5,
    mouth: 'M33.8 54.2c2-1.2 5-1.4 7.4-.5',
  },
  sly: {
    ...REST,
    head: [3, 0.4, 0],
    ears: [-10, -10],
    brows: [16, 0.2, -10, -3],
    lids: 11.5,
    mouth: 'M32.2 53.4c4 3 9.6 1.4 12.2-4.2',
  },
  eager: {
    ...REST,
    head: [-4, -0.5, -1.4],
    ears: [-13, -5],
    brows: [-3, -3, 3, -3],
    near: { x: 24.4, y: 30.4, size: 5.7 },
    far: { x: 46, y: 30, size: 5.4 },
    mouth: 'M31 51.9c3.8 4.4 9.8 4.2 13.2-1.1',
  },
  calm: {
    ...REST,
    head: [-3, -0.3, 0.4],
    ears: [13, 9],
    brows: [2, 0.2, -2, 0.2],
    lids: 4,
    mouth: 'M33 53.8c2.7.4 6 .3 8.8-.3',
  },
  proud: {
    ...REST,
    head: [-3, -0.4, -2],
    ears: [-5, -5],
    brows: [-4, -2.2, 4, -2.2],
    lids: 10,
    mouth: 'M30.4 51.4c4 4.6 10.6 4.4 14.2-1.2',
  },
  amazed: {
    ...REST,
    head: [0, 0, -1.6],
    ears: [-9, -9],
    brows: [-3, -3.6, 3, -3.6],
    near: { x: 23.8, y: 30.4, size: 6.3 },
    far: { x: 45.6, y: 30, size: 5.9 },
    mouth: 'M32.2 51.2c3.2 1.1 7.1 1 10.4-.5.2 4.8-2 7.3-5 7.3s-5.2-2.4-5.4-6.8z',
    isOpen: true,
  },
};
