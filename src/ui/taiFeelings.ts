// What Tai does when something happens in a game: Tai notices it, is startled, winces, doubts, is
// glad, and comes to rest in a mood (taiMoods.ts). Like taiActs.ts these are plain figures, and
// taiLife.ts plays them.
//
// A reaction is written as in a score: for each part, at which moment (ms) it is where. The places
// are those of the drawing and not the way from the mood that is drawn, so that one reaction can
// come from any mood and lead to any other; `reactionTakes` reckons the rest. A moment without a
// place is the place of the mood it leads to.
//
// All of them begin with noticing: ears and brows go up, and Tai is still for a moment. The eyes
// follow the move meanwhile (`look`), which is not said here.
import { GEMS, type Mood, type Pose, POSES } from './taiMoods';
import {
  arm,
  body,
  eye,
  farBrow,
  farEar,
  head,
  lids,
  nearBrow,
  nearEar,
  type Take,
} from './taiParts';

/** What Tai feels at something that has happened. */
export type Feeling =
  /** At a blunder. */
  | 'alarm'
  /** At a mistake: ouch. */
  | 'wince'
  /** At something that is not quite right. */
  | 'doubt'
  /** At a chance that has gone by. */
  | 'regret'
  /** At an error of the other side. */
  | 'chance'
  /** At a good move, now and then. */
  | 'nod'
  | 'pride'
  | 'amazement'
  /** At a strong move of the other side. */
  | 'respect'
  | 'joy'
  | 'comfort'
  /** A move that was tried is no better. */
  | 'not-quite'
  /** At a hint, or at what is worth a thought: hm, let us see. */
  | 'ponder'
  /** Neither good nor bad: so be it. */
  | 'shrug';

type Keys<Place extends number[]> = readonly (readonly [at: number, ...place: Place | []])[];

export interface Reaction {
  /** How long it takes, noticing included. */
  ms: number;
  /** When the noticing is over. Before that only what is written here for those moments moves. */
  from?: number;
  head?: Keys<[turn: number, x: number, y: number]>;
  ears?: Keys<[near: number, far: number]>;
  brows?: Keys<[near: number, nearY: number, far: number, farY: number]>;
  glasses?: Keys<[turn: number, x: number, y: number]>;
  /** The size of the pupils: 5.3 when nothing is the matter. */
  eyes?: Keys<[size: number]>;
  lids?: Keys<[down: number]>;
  body?: Keys<[wide: number, high: number]>;
  /** The hoof: 0 0 is at the lower rim of the near glass. Before and after it is out of view. */
  arm?: Keys<[turn: number, x: number, y: number]>;
  gem?: Keys<[scale: number]>;
  /** What there is to see of the eyes, from each moment on; in the end those of the mood. */
  eyesAre?: readonly (readonly [at: number, what: 'open' | 'arcs' | 'squeeze'])[];
  /** The mouth hangs open between these moments. */
  gasp?: readonly [from: number, to: number];
}

/** When the noticing is over. */
export const NOTICED = 220;

// prettier-ignore
export const REACTIONS = {
  alarm: {
    /** Tai starts back, and the glasses come after. */
    start: {
      ms: 1080,
      head: [
        [230, 0, 0, -1], [320, -4, -1.4, -4.4], [430, -3, -1, -3.4], [660, -3, -1, -3.2], [860],
      ],
      ears: [[230, -7, -7], [310, -17, -17], [470, 42, 42], [620, 26, 26], [1080]],
      brows: [[230, 0, -1.6, 0, -1.6], [320, -12, -5, 14, -5], [680, -12, -4.6, 14, -4.6], [900]],
      eyes: [[230, 5.5], [310, 3.4], [700, 3.4], [860]],
      glasses: [
        [270, 0, 0, 0], [340, 0, 0, -2.4], [440, 2, 0, 2], [540, 0, 0, -0.4], [620, 0, 0, 0],
      ],
      gasp: [270, 760],
    },
    /** The glasses slip down, and the hoof pushes them up. */
    slip: {
      ms: 1200,
      head: [[230, 0, 0, -1], [360, 2, 0.3, 2.4], [760, 2, 0.3, 2.4], [850, -1, 0, -0.6], [1000]],
      ears: [[230, -7, -7], [380, 44, 40], [560, 30, 30], [900]],
      brows: [
        [230, 0, -1.6, 0, -1.6], [340, -16, -4.8, 20, -4.8], [800, -16, -4.8, 20, -4.8], [980],
      ],
      eyes: [[230, 5.5], [330, 3.7], [780, 3.7], [900]],
      glasses: [
        [250, 0, 0, 0], [420, -6, -1, 5.4], [740, -6, -1, 5.4], [840, 1, 0, -1.2], [930, 0, 0, 0],
      ],
      arm: [
        [400, 0, -4, 60], [680, 0, -1, 6], [740, 0, -1, 6], [840, 0, 0, -0.6], [910, 0, 0, 0],
        [1190, 0, -4, 60],
      ],
      gasp: [280, 700],
    },
    /** The hoof goes to the forehead. */
    palm: {
      ms: 1200,
      head: [[230, 0, 0, -1], [380, 1, 0, 0.4], [480, 8, 1.4, 4.6], [860, 7, 1.2, 4.2], [1080]],
      ears: [[230, -7, -7], [400, 20, 20], [500, 44, 44], [860, 38, 38], [1080]],
      brows: [[230, 0, -1.6, 0, -1.6], [420, -16, -3, 24, -3], [860, -14, 0, 22, 0], [1050]],
      lids: [[380, 0], [480, 21.5], [880, 21.5], [1000]],
      arm: [
        [230, 0, -4, 60], [470, 26, 11, -21], [520, 26, 11, -19], [840, 26, 11, -19.6],
        [1180, 0, -4, 60],
      ],
    },
    /** Tai was about to read on, and looks once more. */
    twice: {
      ms: 1100,
      head: [
        [200, 0, 0, -1], [360, 7, 1.8, 1.4], [430, 7, 1.8, 1.4], [530, -6, -2, -3.8],
        [640, -4, -1.4, -3], [820, -4, -1.4, -3], [1060],
      ],
      ears: [[230, -7, -7], [360, 6, 6], [440, 6, 6], [540, -18, -18], [820, -14, -14], [1060]],
      brows: [
        [230, 0, -1.6, 0, -1.6], [360, 0, 0.4, 0, 0.4], [440, 0, 0.4, 0, 0.4],
        [540, -10, -5, 12, -5], [840, -10, -5, 12, -5], [1040],
      ],
      eyes: [[440, 5.3], [530, 3.4], [840, 3.4], [980]],
      lids: [[230, 0], [310, 21.5], [360, 21.5], [420, 0], [1000, 0], [1100]],
      gasp: [500, 880],
    },
  },
  wince: {
    /** The eyes are shut tight, the head goes between the shoulders. */
    squeeze: {
      ms: 880,
      head: [[230, 0, 0, -0.8], [340, 0, 0, 5], [580, 0, 0, 4.6], [800]],
      ears: [[230, -7, -7], [340, 48, 48], [580, 46, 46], [840]],
      brows: [[230, 0, -1.4, 0, -1.4], [320, 14, 2.4, -14, 2.4], [580, 14, 2.4, -14, 2.4], [760]],
      eyesAre: [[0, 'open'], [270, 'squeeze'], [600, 'open']],
    },
    /** As from something hot: the head goes aside. */
    flinch: {
      ms: 860,
      head: [[230, 0, 0, -0.8], [330, 9, 3, 1.6], [560, 7.6, 2.6, 1.4], [800]],
      ears: [[230, -7, -7], [320, 46, 10], [440, 40, 40], [820]],
      brows: [[230, 0, -1.4, 0, -1.4], [330, -18, -2, 26, -2], [600, -18, -2, 26, -2], [800]],
      eyesAre: [[0, 'open'], [260, 'squeeze'], [460, 'open']],
      glasses: [[250, 0, 0, 0], [340, -3, -1, 1], [520, -3, -1, 1], [700, 0, 0, 0]],
    },
    /** A breath through the teeth, and the eyes close. */
    hiss: {
      ms: 900,
      head: [[230, 0, 0, -0.8], [360, -5, -1.4, -2.2], [540, 3, 0.4, 3], [880]],
      ears: [[230, -7, -7], [420, 20, 20], [560, 44, 44], [880]],
      brows: [[230, 0, -1.4, 0, -1.4], [360, -14, -4.6, 20, -4.6], [560, -10, 0, 16, 0], [860]],
      lids: [[400, 0], [510, 21.5], [660, 21.5], [780]],
      gasp: [250, 470],
    },
  },
  doubt: {
    /** One brow climbs, and the head goes after it. */
    tilt: {
      ms: 760,
      head: [[230, 0, 0, -0.8], [420, -11, -1.4, -0.4], [560, -11, -1.4, -0.4], [760]],
      ears: [[230, -7, -7], [440, 0, 24], [760]],
      brows: [[230, 0, -1.4, 0, -1.4], [330, -14, -5, 10, 0.9], [560, -14, -5, 10, 0.9], [760]],
      lids: [[260, 0], [420, 11], [760]],
    },
    /** First to the one side, then to the other. */
    weigh: {
      ms: 880,
      head: [[220, 0, 0, -0.8], [380, 7, 1, 0], [480, 7, 1, 0], [700, -9, -1, 0], [880]],
      ears: [[230, -7, -7], [380, 14, 0], [480, 14, 0], [700, 2, 16], [880]],
      brows: [
        [230, 0, -1.4, 0, -1.4], [380, 8, 1.6, 6, -3.6], [500, 8, 1.6, 6, -3.6],
        [660, -12, -4.2, 9, 0.9], [880],
      ],
    },
    /** Tai looks closer. */
    peer: {
      ms: 860,
      head: [[230, 0, 0, -0.8], [400, -3, -1.6, 2.6], [640, -3, -1.6, 2.6], [860]],
      ears: [[230, -7, -7], [400, -12, -12], [640, -12, 16], [860]],
      brows: [[230, 0, -1.4, 0, -1.4], [380, 9, 1.8, -8, 1.8], [620, 9, 1.8, -8, 1.8], [800]],
      lids: [[230, 0], [380, 13], [660, 13], [860]],
      glasses: [[230, 0, 0, 0], [400, 0, 0, 1.4], [640, 0, 0, 1.4], [800, 0, 0, 0]],
    },
  },
  regret: {
    /** A deep breath, and out again. */
    sigh: {
      ms: 900,
      head: [[230, 0, 0, -1], [430, -2, -0.4, -2.2], [720, 6, 1, 3.4], [900]],
      ears: [[230, -7, -7], [430, 0, 0], [740, 38, 30], [900]],
      brows: [[230, 0, -1.6, 0, -1.6], [430, -12, -3.6, 18, -3.6], [900]],
      lids: [[230, 0], [430, 7], [640, 16], [780, 16], [900]],
      body: [[230, 1, 1], [430, 1.012, 1.03], [740, 0.995, 0.976], [900]],
      gasp: [470, 720],
    },
    /** The eyes stay with what has gone by; then the head sinks. */
    after: {
      ms: 900,
      head: [
        [230, 0, 0, -1], [380, -5, -1.4, -2.2], [560, -5, -1.4, -2.2], [800, 5, 0.8, 2], [900],
      ],
      ears: [[230, -7, -7], [380, -10, -10], [560, -10, -10], [680, 34, 0], [800, 30, 24], [900]],
      brows: [[230, 0, -1.6, 0, -1.6], [380, -12, -4, 16, -4], [580, -12, -4, 16, -4], [800]],
      eyes: [[230, 5.5], [380, 6.2], [600, 6.2], [800]],
      lids: [[580, 0], [800, 12], [900]],
    },
    /** Tai shakes the head at it slowly, with the eyes shut. */
    shake: {
      ms: 900,
      head: [[230, 0, 0, -1], [370, 2, -2, 1.4], [530, 2, 2.2, 1.6], [690, 3, -1, 1.6], [860]],
      ears: [[230, -7, -7], [420, 36, 30], [860]],
      brows: [[230, 0, -1.6, 0, -1.6], [380, -14, -0.8, 22, -0.8], [860]],
      lids: [[250, 0], [350, 21.5], [700, 21.5], [820]],
    },
  },
  chance: {
    /** Both ears shoot up, and the brows dance. */
    prick: {
      ms: 780,
      head: [[220, 0, 0, 1.4], [310, 0, 0, -3.4], [480, 0, 0, -2.4], [780]],
      ears: [[220, 2, 2], [310, -20, -20], [480, -13, -13], [780]],
      brows: [
        [230, 0, -1.4, 0, -1.4], [330, 0, -5, 0, -5], [440, 0, -1.4, 0, -1.4],
        [550, 0, -4.6, 0, -4.6], [720],
      ],
      lids: [[500, 0], [700]],
    },
    /** Tai leans to it, and the eyes grow narrow. */
    lean: {
      ms: 860,
      head: [[230, 0, 0, -0.8], [430, 8, 2.4, 1], [620, 8, 2.4, 1], [860]],
      ears: [[230, -7, -7], [380, -16, -4], [520, -4, -16], [700, -14, -12], [860]],
      brows: [[230, 0, -1.4, 0, -1.4], [420, 20, 1.6, -14, -4.4], [660, 20, 1.6, -14, -4.4], [860]],
      lids: [[250, 0], [430, 14], [660, 14], [860]],
    },
    /** One ear after the other, and a wink of the one brow. */
    listen: {
      ms: 820,
      head: [[230, 0, 0, -0.8], [360, -5, -0.6, -1.4], [560, -5, -0.6, -1.4], [800]],
      ears: [[230, 0, 0], [330, -20, 4], [450, -12, -20], [620, -14, -14], [820]],
      brows: [
        [230, 0, -1.4, 0, -1.4], [420, 0, -1.4, -12, -5.6], [540, 8, 0, -4, -1.4],
        [660, 14, 0, -12, -4.6], [820],
      ],
      lids: [[420, 0], [600]],
    },
  },
  nod: {
    nod: { ms: 460, from: 0, head: [[170, 2.4, 0.4, 2.6], [300, 0, 0, -0.5], [460]] },
    'long-blink': {
      ms: 520,
      from: 0,
      head: [[220, 1.6, 0.2, 2], [520]],
      lids: [[60, 0], [190, 21.5], [300, 21.5], [430]],
    },
    ear: {
      ms: 480,
      from: 0,
      head: [[180, -4, -0.5, 0.4], [300, -4, -0.5, 0.4], [480]],
      ears: [[160, 0, -12], [320, 0, 5], [480]],
      brows: [[160, -3, -2, 3, -2], [320, -3, -2, 3, -2], [480]],
    },
  },
  pride: {
    /** The chin goes up. */
    chin: {
      ms: 880,
      head: [[220, 0, 0, 1.6], [380, -7, -1.4, -4.6], [640, -7, -1.4, -4.6], [880]],
      ears: [[230, -7, -7], [380, 6, 6], [560, -12, -12], [880]],
      brows: [[230, 0, -1.4, 0, -1.4], [380, -6, -4.6, 6, -4.6], [640, -6, -4.6, 6, -4.6], [880]],
      eyesAre: [[0, 'open'], [300, 'arcs'], [700, 'open']],
    },
    /** The hoof sets the glasses right: just as Tai thought. */
    glasses: {
      ms: 900,
      head: [[230, 0, 0, -0.4], [380, 2, 0.2, 1], [520, -4, -0.6, -2.6], [900]],
      ears: [[230, -7, -7], [520, -13, -13], [900]],
      brows: [[230, 0, -1.4, 0, -1.4], [420, 0, 0, 0, 0], [520, -5, -4.4, 5, -4.4], [900]],
      glasses: [[380, 0, 0, 0.6], [500, 0, 0, -1.8], [600, 0, 0, -1.8], [760, 0, 0, 0]],
      arm: [
        [120, 0, -4, 60], [370, 0, 0, 2.4], [420, 0, 0, 1], [500, 0, 0, -1.8], [600, 0, 0, -1.8],
        [880, 0, -4, 60],
      ],
      lids: [[300, 0], [420, 17], [560, 17], [760]],
    },
    /** Tai grows by a hand. */
    grow: {
      ms: 840,
      head: [[220, 0, 0, 1], [420, 0, 0, -3.4], [600, 0, 0, -3.4], [840]],
      ears: [[230, -7, -7], [400, -16, -16], [560, -3, -3], [840]],
      brows: [[230, 0, -1.4, 0, -1.4], [400, -6, -4, 6, -4], [840]],
      body: [[220, 1, 0.99], [420, 1.02, 1.045], [600, 1.02, 1.045], [840]],
      eyesAre: [[0, 'open'], [260, 'arcs'], [560, 'open']],
    },
  },
  amazement: {
    /** The gem appears in the glasses. */
    gem: {
      ms: 900,
      head: [[230, 0, 0, -0.8], [360, 0, 0, -4], [620, -3, -0.6, -3.4], [900]],
      ears: [[230, -7, -7], [340, -20, -20], [520, -8, -8], [900]],
      brows: [[230, 0, -1.4, 0, -1.4], [350, -4, -6, 4, -6], [700, -4, -5.4, 4, -5.4], [900]],
      eyes: [[230, 5.5], [360, 7], [620, 6.8], [900]],
      gem: [[300, 0], [440, 1.5], [560, 0.9], [680, 1.25], [820]],
      gasp: [260, 620],
    },
    /** Tai jumps, and the glasses with the gem come after. */
    jump: {
      ms: 880,
      head: [[230, 0, 0, 1.8], [370, 2, 0, -6], [500, 1, 0, 1], [600, 0, 0, -2.4], [880]],
      ears: [[230, 4, 4], [370, 16, 16], [500, -22, -22], [640, -6, -6], [880]],
      brows: [[230, 0, -1.4, 0, -1.4], [370, -4, -5.6, 4, -5.6], [880]],
      glasses: [[270, 0, 0, 0], [430, 0, 0, -2.8], [540, 0, 0, 1.6], [640, 0, 0, 0]],
      gem: [[380, 0], [560, 1.5], [700]],
    },
    /** The glasses are pushed up, to see whether it is true. */
    closer: {
      ms: 900,
      head: [[230, 0, 0, -0.8], [420, 4, 2.4, 1.6], [640, 4, 2.4, 1.6], [900]],
      ears: [[230, -7, -7], [380, -16, -16], [640, -16, 6], [900]],
      brows: [[230, 0, -1.4, 0, -1.4], [400, -4, -5.4, 4, -5.4], [900]],
      eyes: [[230, 5.5], [420, 7], [660, 7], [900]],
      glasses: [[380, 0, 0, 1], [480, 0, 0, -1.4], [640, 0, 0, -1.4], [780, 0, 0, 0]],
      arm: [
        [130, 0, -4, 60], [370, 0, 0, 2.4], [480, 0, 0, -1.4], [620, 0, 0, -1.4],
        [890, 0, -4, 60],
      ],
      gem: [[430, 0], [600, 1.5], [760]],
      gasp: [300, 640],
    },
  },
  respect: {
    /** A slow nod with the brows up. */
    nod: {
      ms: 820,
      head: [[230, 0, 0, -1.4], [440, 4, 0.6, 3.6], [560, 4, 0.6, 3.6], [820]],
      ears: [[230, -9, -9], [480, 4, 4], [820]],
      brows: [[230, -3, -4, 3, -4], [620, -3, -3.4, 3, -3.4], [820]],
      lids: [[280, 0], [420, 17], [560, 17], [740]],
    },
    /** As if to whistle. */
    whistle: {
      ms: 820,
      head: [[230, 0, 0, -1.4], [380, -6, -1, -2.4], [620, -6, -1, -2.4], [820]],
      ears: [[230, -7, -7], [360, -16, -16], [620, -4, -4], [820]],
      brows: [[230, 0, -1.4, 0, -1.4], [360, -6, -5.2, 6, -5.2], [620, -6, -5.2, 6, -5.2], [820]],
      eyes: [[230, 5.5], [360, 6.2], [620, 6.2], [820]],
      gasp: [290, 640],
    },
  },
  joy: {
    hop: {
      ms: 760,
      from: 60,
      head: [
        [60, 0, 0, 0], [180, 0, 0, 2], [330, 0, 0, -5], [470, 0, 0, 1.2], [580, 0, 0, -0.8],
        [700],
      ],
      ears: [[60, -6, -6], [180, -10, -10], [330, 20, 20], [470, -18, -18], [640, 4, 4], [760]],
      brows: [[60, 0, -1.4, 0, -1.4], [260, -2, -4, 2, -4], [700]],
      glasses: [[200, 0, 0, 0], [390, 0, 0, -2], [510, 0, 0, 1], [600, 0, 0, 0]],
      eyesAre: [[0, 'open'], [150, 'arcs']],
    },
    sway: {
      ms: 860,
      from: 60,
      head: [[60, 0, 0, 0], [240, -9, -1.2, -1.4], [420, 7, 1, -1], [600, -5, -0.6, -0.8], [800]],
      ears: [[60, -6, -6], [260, 10, -14], [440, -14, 10], [620, 6, -8], [820]],
      brows: [[60, 0, -1.4, 0, -1.4], [220, -2, -3.4, 2, -3.4], [800]],
      eyesAre: [[0, 'open'], [130, 'arcs']],
    },
    nods: {
      ms: 780,
      from: 60,
      head: [
        [60, 0, 0, 0], [200, 4, 0.8, 3.6], [330, -2, -0.2, -1.6], [470, 3, 0.6, 2.6],
        [600, -1, 0, -0.8], [740],
      ],
      ears: [[60, -6, -6], [210, 14, 14], [340, -10, -10], [480, 8, 8], [640, -4, -4], [760]],
      brows: [[60, 0, -1.4, 0, -1.4], [220, -2, -3.6, 2, -3.6], [740]],
      eyesAre: [[0, 'open'], [170, 'arcs']],
    },
  },
  comfort: {
    droop: {
      ms: 820,
      head: [[230, 0, 0, -0.8], [500, 3, 0.4, 3.4], [820]],
      ears: [[230, -7, -7], [440, 40, 40], [600, 30, 30], [820]],
      brows: [[230, 0, -1.4, 0, -1.4], [420, -18, -1.6, 32, -1.6], [820]],
      lids: [[360, 0], [470, 21.5], [560, 21.5], [680]],
    },
    'one-by-one': {
      ms: 860,
      head: [[230, 0, 0, -0.8], [460, -4, -0.6, 1.4], [680, 2, 0.4, 2], [860]],
      ears: [[230, -7, -7], [400, 40, -4], [520, 34, -4], [680, 34, 40], [860]],
      brows: [[230, 0, -1.4, 0, -1.4], [420, -16, -2, 30, -2], [860]],
    },
  },
  'not-quite': {
    /** A small shake of the head. */
    shake: {
      ms: 720,
      from: 60,
      head: [[60, 0, 0, -0.6], [190, -3, -2.2, 0], [330, 1, 2, 0.2], [460, -7, -2, 0], [720]],
      ears: [[60, -4, -4], [220, 16, 4], [360, 4, 16], [720]],
      brows: [[60, 0, -1.4, 0, -1.4], [240, -8, -2.4, 12, -2.4], [720]],
      lids: [[120, 0], [230, 19], [360, 19], [560]],
    },
    /** From one side to the other: hm. */
    hm: {
      ms: 760,
      from: 60,
      head: [[60, 0, 0, -0.6], [230, 6, 0.8, 0.8], [380, 6, 0.8, 0.8], [600, -8.6, -1, 0], [760]],
      ears: [[60, -4, -4], [250, 18, 2], [400, 18, 2], [600, 2, 18], [760]],
      brows: [
        [60, 0, -1.4, 0, -1.4], [240, -8, -3, 14, -3], [400, -8, -3, 14, -3],
        [580, -12, -4.2, 10, 0.9], [760],
      ],
    },
  },
  ponder: {
    /** The hoof goes to the chin. */
    chin: {
      ms: 900,
      from: 60,
      head: [[60, 0, 0, -0.6], [300, -5, -0.8, 0.6], [640, -4, -0.6, 0.4], [900]],
      ears: [[60, -4, -4], [320, 10, -8], [620, 10, -8], [860]],
      brows: [
        [60, 0, -1.4, 0, -1.4], [320, 9, 1.4, 4, -3.2], [640, 9, 1.4, 4, -3.2], [860],
      ],
      lids: [[160, 0], [340, 8], [640, 8], [840]],
      arm: [
        [60, 0, -4, 60], [310, 14, 12, 21], [420, 14, 12, 19.4], [530, 14, 12, 21],
        [640, 14, 12, 20], [890, 0, -4, 60],
      ],
    },
    /** The head goes to one side, and an ear turns after it. */
    aside: {
      ms: 820,
      from: 60,
      head: [[60, 0, 0, -0.6], [280, -9, -1.2, 0], [560, -9, -1.2, 0], [820]],
      ears: [[60, -4, -4], [260, -12, 14], [420, -12, 2], [560, -12, 14], [800]],
      brows: [[60, 0, -1.4, 0, -1.4], [280, -8, -3.6, 8, 0.6], [560, -8, -3.6, 8, 0.6], [800]],
    },
    /** The brows draw together, and then one of them has an idea. */
    frown: {
      ms: 860,
      from: 60,
      head: [[60, 0, 0, -0.6], [260, 3, 0.4, 1.8], [460, 3, 0.4, 1.8], [600, -2, 0, -1.4], [860]],
      ears: [[60, -4, -4], [260, 16, 16], [460, 16, 16], [600, -10, -10], [860]],
      brows: [
        [60, 0, -1.4, 0, -1.4], [260, 13, 2, -12, 2], [460, 13, 2, -12, 2],
        [600, -4, -4.6, 5, -3], [840],
      ],
      lids: [[120, 0], [260, 9], [460, 9], [580, 0], [860]],
    },
  },
  shrug: {
    /** The shoulders go up, the head between them, and down again. */
    shoulders: {
      ms: 860,
      head: [[230, 0, 0, -0.8], [400, -6, -0.8, 5.6], [580, -6, -0.8, 5.6], [800]],
      ears: [[230, -7, -7], [410, 32, 32], [580, 32, 32], [820]],
      brows: [[230, 0, -1.4, 0, -1.4], [390, -10, -5, 14, -5], [600, -10, -5, 14, -5], [820]],
      body: [[230, 1, 1], [400, 1.02, 1.05], [580, 1.02, 1.05], [780]],
      lids: [[260, 0], [400, 9], [600, 9], [820]],
    },
    /** To the one side and to the other: this way or that. */
    'this-or-that': {
      ms: 880,
      head: [
        [230, 0, 0, -0.8], [390, -9, -1.4, 0.6], [480, -9, -1.4, 0.6], [660, 7, 1.2, 0.6], [880],
      ],
      ears: [[230, -7, -7], [390, 4, 20], [480, 4, 20], [660, 20, 4], [880]],
      brows: [
        [230, 0, -1.4, 0, -1.4], [390, -6, -4.4, 8, -4.4], [660, -8, -4, 6, -4.4], [860],
      ],
    },
  },
} as const satisfies Record<Feeling, Record<string, Reaction>>;

/** After the same feeling twice in a row, a small sign of it: the pose says the rest. */
export const SMALL = {
  brows: { ms: 340, from: 0, brows: [[110, -3, -3.4, 3, -3.4], [200, -3, -3.4, 3, -3.4], [340]] },
  ears: { ms: 360, from: 0, ears: [[110, -12, -12], [230, 8, 8], [360]] },
  head: { ms: 340, from: 0, head: [[130, -2.4, -0.4, 1], [340]] },
} as const satisfies Record<string, Reaction>;

/** Nothing but the change from one mood to another. */
const CHANGE: Reaction = { ms: 200, from: 0 };

/** The part of a track that is the noticing, where the reaction does not begin with its own. */
const NOTICE: Reaction = {
  ms: NOTICED,
  head: [
    [110, 0, 0, -1.2],
    [NOTICED, 0, 0, -1.2],
  ],
  ears: [
    [90, -9, -9],
    [NOTICED, -7, -7],
  ],
  brows: [
    [100, 0, -1.8, 0, -1.8],
    [NOTICED, 0, -1.6, 0, -1.6],
  ],
};

type Place = readonly number[];
interface Channel {
  /** The place of the part in a mood. */
  of: (pose: Pose) => Place;
  /** The parts that move, and how each is brought from the place that is drawn to another. */
  parts: { part: Take['part']; to: (place: Place, drawn: Place) => string }[];
}

const less = (a: Place, b: Place) => a.map((each, i) => Math.round((each - b[i]) * 100) / 100);
const by =
  (move: (...by: number[]) => string) =>
  (place: Place, drawn: Place): string =>
    move(...less(place, drawn));
const scaleOf = (is: number, drawn: number) => Math.round((is / drawn) * 1000) / 1000;

const CHANNELS = {
  head: { of: ({ head }) => head, parts: [{ part: 'head', to: by(head) }] },
  ears: {
    of: ({ ears }) => ears,
    parts: [
      { part: 'near-ear', to: ([is], [was]) => nearEar(less([was], [is])[0]) },
      { part: 'far-ear', to: ([, is], [, was]) => farEar(less([is], [was])[0]) },
    ],
  },
  brows: {
    of: ({ brows }) => brows,
    parts: [
      { part: 'near-brow', to: by((near, y) => nearBrow(near, y)) },
      { part: 'far-brow', to: by((_near, _y, far, y) => farBrow(far, y)) },
    ],
  },
  glasses: {
    of: () => [0, 0, 0],
    parts: [
      { part: 'glasses', to: ([turn, x, y]) => `translate(${x}px, ${y}px) rotate(${turn}deg)` },
    ],
  },
  lids: { of: (pose) => [pose.lids], parts: [{ part: 'lids', to: by(lids) }] },
  body: { of: () => [1, 1], parts: [{ part: 'body', to: ([wide, high]) => body(wide, high) }] },
} satisfies Partial<Record<keyof Reaction, Channel>>;

/** The tracks of a part: where it was, then what is written, then the mood that is drawn. */
function trackOf(
  written: Keys<number[]> | undefined,
  {
    was,
    rest,
    notice,
    ms,
    from,
  }: { was: Place; rest: Place; notice?: Keys<number[]>; ms: number; from: number },
): { at: number; place: Place }[] | null {
  const own =
    written?.map(([at, ...place]) => ({ at, place: place.length > 0 ? place : rest })) ?? [];
  const begun = notice?.map(([at, ...place]) => ({ at, place: place as Place })) ?? [];
  const first = own[0]?.at ?? Infinity;
  const keys = [
    { at: 0, place: was },
    ...begun.filter(({ at }) => at < Math.min(first, from)),
    ...own,
  ];
  // What is not written comes to rest once the noticing is over.
  if (own.length === 0) {
    const last = keys.at(-1)!;
    if (last.at > 0) keys.push({ at: from, place: last.place });
    keys.push({ at: Math.min(ms, Math.max(from, 0) + 200), place: rest });
  } else if (keys.at(-1)!.place !== rest) {
    keys.push({ at: Math.max(ms, keys.at(-1)!.at + 1), place: rest });
  }
  return keys.every(({ place }) => place.every((each, i) => each === rest[i])) ? null : keys;
}

/** `shown` from one moment to the next, and nothing in between. */
function steps(ms: number, shown: [at: number, isShown: boolean][]): Keyframe[] {
  return [...shown, [ms, shown.at(-1)![1]] as const].map(([at, isShown]) => ({
    offset: Math.min(1, at / ms),
    opacity: isShown ? 1 : 0,
    easing: 'step-end',
  }));
}

/**
 * The movements of a reaction, from the mood that was drawn before to the one that is drawn now.
 * null: only the change of the mood.
 */
export function reactionTakes(reaction: Reaction | null, before: Mood, now: Mood): Take[] {
  const { ms, from = NOTICED, ...tracks } = reaction ?? CHANGE;
  const [was, rest] = [POSES[before], POSES[now]];
  const takes: Take[] = [];
  const add = (
    part: Take['part'],
    keys: { at: number; place: Place }[],
    to: (place: Place) => string,
  ) => {
    const end = keys.at(-1)!.at;
    takes.push({
      part,
      ms: end,
      frames: keys.map(({ at, place }) => ({ offset: at / end, transform: to(place) })),
    });
  };

  for (const [name, channel] of Object.entries(CHANNELS)) {
    const key = name as keyof typeof CHANNELS;
    // Eyes that are closed for gladness have no lids to shut over them.
    const written = key === 'lids' && rest.isGlad ? undefined : tracks[key];
    const keys = trackOf(written, {
      was: channel.of(was),
      rest: channel.of(rest),
      notice: from > 0 ? NOTICE[key] : undefined,
      ms,
      from,
    });
    if (!keys) continue;
    for (const { part, to } of channel.parts)
      add(part, keys, (place) => to(place, channel.of(rest)));
  }

  for (const side of ['near', 'far'] as const) {
    // The far eye is a little smaller than the near one, whatever is written.
    const { x, y, size } = rest[side];
    const share = size / rest.near.size;
    const keys = trackOf(tracks.eyes, { was: [was.near.size], rest: [rest.near.size], ms, from });
    if (keys) {
      add(`${side}-eye`, keys, ([wide]) => eye(x, y, scaleOf(wide * share, size)));
    }
  }

  const written = tracks.eyesAre ?? (was.isGlad || rest.isGlad ? [[0, 'open'] as const] : null);
  if (written) {
    const last = rest.isGlad ? 'arcs' : 'open';
    // Eyes that are closed for gladness in the end do not open once more before it.
    const eyesAre =
      rest.isGlad && written.at(-2)?.[1] === 'arcs' ? written.slice(0, -1) : [...written];
    if (eyesAre.at(-1)![1] !== last) {
      eyesAre.push([Math.max(from, eyesAre.at(-1)![0]) + 90, last]);
    }
    const end = eyesAre.at(-1)![0] + 40;
    for (const part of ['open', 'arcs', 'squeeze'] as const) {
      takes.push({
        part,
        ms: end,
        frames: steps(
          end,
          eyesAre.map(([at, what]) => [at, what === part]),
        ),
      });
    }
  }
  if (tracks.gasp) {
    const [opens, closes] = tracks.gasp;
    const end = closes + 160;
    const mouth = (sx: number, sy: number) =>
      `translate(37px, 54px) scale(${sx}, ${sy}) translate(-37px, -54px)`;
    takes.push(
      {
        part: 'gasp',
        ms: closes,
        frames: [
          { offset: 0, opacity: 0, transform: mouth(0.6, 0.3), easing: 'step-end' },
          { offset: opens / closes, opacity: 1, transform: mouth(0.6, 0.3) },
          { offset: (opens + 90) / closes, opacity: 1, transform: mouth(1.08, 1.12) },
          { offset: 1 - 90 / closes, opacity: 1, transform: mouth(1, 1) },
          { offset: 1, opacity: 1, transform: mouth(0.7, 0.35) },
        ],
      },
      {
        part: 'mouth',
        ms: end,
        frames: [
          { offset: 0, opacity: 1, transform: mouth(0.62, 0.3) },
          { offset: opens / end, opacity: 1, transform: mouth(0.62, 0.3), easing: 'step-end' },
          {
            offset: (opens + 1) / end,
            opacity: 0,
            transform: mouth(0.7, 0.35),
            easing: 'step-end',
          },
          { offset: closes / end, opacity: 1, transform: mouth(0.7, 0.35) },
          { offset: 1, opacity: 1, transform: mouth(1, 1) },
        ],
      },
    );
  } else if (before !== now) {
    // Small while Tai notices, and then as it is drawn.
    const mouth = (sx: number, sy: number) =>
      `translate(37px, 53px) scale(${sx}, ${sy}) translate(-37px, -53px)`;
    const end = from + 200;
    takes.push({
      part: 'mouth',
      ms: end,
      frames: [
        { offset: 0, transform: mouth(0.7, 0.35) },
        { offset: from / end, transform: mouth(0.7, 0.35) },
        { offset: 1, transform: mouth(1, 1) },
      ],
    });
  }
  if (tracks.gem) {
    const end = tracks.gem.at(-1)![0];
    for (const side of ['near', 'far'] as const) {
      const { x, y } = GEMS[side];
      takes.push({
        part: `${side}-gem`,
        ms: end,
        frames: [
          { offset: 0, opacity: 0, transform: eye(x, y, 1), easing: 'step-end' },
          ...tracks.gem.map(([at, scale = 1]) => ({
            offset: at / end,
            opacity: 1,
            transform: eye(x, y, scale),
          })),
        ],
      });
    }
  }
  if (tracks.arm) {
    const end = tracks.arm.at(-1)![0];
    const keys = tracks.arm.map(([at, turn = 0, x = 0, y = 0]) => ({
      offset: at / end,
      opacity: 1,
      transform: arm(turn, x, y),
    }));
    takes.push({
      part: 'arm',
      ms: end,
      frames: [{ ...keys[0], offset: 0, opacity: 0, easing: 'step-end' }, ...keys],
    });
  }
  return takes;
}

/** How long the longest of them takes. */
export const lengthOf = (takes: readonly Take[]): number =>
  Math.max(0, ...takes.map(({ ms, delay = 0 }) => ms + delay));
