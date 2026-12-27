// What Tai does when something happens in a game: Tai notices it, is startled, winces, doubts, is
// glad, and comes to rest in a mood (taiMoods.ts). Like taiActs.ts these are plain figures, and
// taiLife.ts plays them.
//
// A reaction is written as in a score: for each part, at which moment (ms) it is where. The places
// are those of the drawing and not the way from the mood that is drawn, so that one reaction can
// come from any mood and lead to any other; `reactionTakes` reckons the rest. A moment without a
// place is the place of the mood it leads to.
//
// All of them begin with noticing: the head comes up, ears and brows with it, the eyes grow wide,
// and Tai is still for a moment (NOTICE). A score only says what is otherwise. The eyes follow the
// move meanwhile (`look`), which is not said here.
import { GEMS, type Mood, type Pose, POSES } from './taiMoods';
import {
  arm,
  bent,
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
  /**
   * What the eye takes it for. Those that look alike have the same word here, whatever is felt:
   * they never follow each other (`wayOf` in taiLife.ts).
   */
  like?: string;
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
  /** The arm that is bent, with the hoof at the forehead. Before and after it is out of view. */
  bent?: Keys<[turn: number, x: number, y: number]>;
  /** The hoof: 0 0 is at the lower rim of the near glass. Before and after it is out of view. */
  arm?: Keys<[turn: number, x: number, y: number]>;
  gem?: Keys<[scale: number]>;
  /** What there is to see of the eyes, from each moment on; in the end those of the mood. */
  eyesAre?: readonly (readonly [at: number, what: 'open' | 'arcs' | 'squeeze'])[];
  /** The mouth hangs open between these moments. */
  gasp?: readonly [from: number, to: number];
}

/** When the noticing is over. */
export const NOTICED = 160;

/** The upper lids are down, with the dark line of the lashes on them. */
const SHUT = 25;
/** From here on the eyes count as shut. */
const NEARLY_SHUT = 20;

// prettier-ignore
export const REACTIONS = {
  alarm: {
    /** Tai starts back, and the glasses come after. */
    start: {
      ms: 1020,
      head: [
        [260, -4, -1.4, -4.4], [370, -3, -1, -3.4], [600, -3, -1, -3.2], [800],
      ],
      ears: [[250, -17, -17], [410, 42, 42], [560, 26, 26], [1020]],
      brows: [[260, -12, -5, 14, -5], [620, -12, -4.6, 14, -4.6], [840]],
      eyes: [[250, 3.4], [640, 3.4], [800]],
      glasses: [
        [210, 0, 0, 0], [280, 0, 0, -2.4], [380, 2, 0, 2], [480, 0, 0, -0.4], [560, 0, 0, 0],
      ],
      gasp: [210, 700],
    },
    /** The glasses slip down, and the hoof pushes them up. */
    slip: {
      like: 'hoof at the glasses',
      ms: 1140,
      head: [[300, 2, 0.3, 2.4], [700, 2, 0.3, 2.4], [790, -1, 0, -0.6], [940]],
      ears: [[320, 44, 40], [500, 30, 30], [840]],
      brows: [
        [280, -16, -4.8, 20, -4.8], [740, -16, -4.8, 20, -4.8], [920],
      ],
      eyes: [[270, 3.7], [720, 3.7], [840]],
      glasses: [
        [190, 0, 0, 0], [360, -6, -1, 5.4], [680, -6, -1, 5.4], [780, 1, 0, -1.2], [870, 0, 0, 0],
      ],
      arm: [
        [340, 0, -4, 60], [620, 0, -1, 6], [680, 0, -1, 6], [780, 0, 0, -0.6], [850, 0, 0, 0],
        [1130, 0, -4, 60],
      ],
      gasp: [220, 640],
    },
    /** The hoof goes to the forehead. */
    palm: {
      ms: 1140,
      head: [[320, 1, 0, 0.4], [420, 8, 1.4, 4.6], [800, 7, 1.2, 4.2], [1020]],
      ears: [[340, 20, 20], [440, 44, 44], [800, 38, 38], [1020]],
      brows: [[360, -16, -3, 24, -3], [800, -14, 0, 22, 0], [990]],
      lids: [[320, 0], [420, SHUT], [820, SHUT], [940]],
      bent: [
        [150, 0, -12, 74], [410, 0, 0, -1.6], [470, 0, 0, 0.6], [780, 0, 0, 0], [1120, 0, -12, 74],
      ],
    },
    /** Tai was about to read on, and looks once more. */
    twice: {
      ms: 1040,
      head: [
        [300, 7, 1.8, 1.4], [370, 7, 1.8, 1.4], [470, -6, -2, -3.8],
        [580, -4, -1.4, -3], [760, -4, -1.4, -3], [1000],
      ],
      ears: [[300, 6, 6], [380, 6, 6], [480, -18, -18], [760, -14, -14], [1000]],
      brows: [
        [300, 0, 0.4, 0, 0.4], [380, 0, 0.4, 0, 0.4],
        [480, -10, -5, 12, -5], [780, -10, -5, 12, -5], [980],
      ],
      eyes: [[380, 5.3], [470, 3.4], [780, 3.4], [920]],
      lids: [[250, SHUT], [300, SHUT], [360, 0], [940, 0], [1040]],
      gasp: [440, 820],
    },
  },
  wince: {
    /** The eyes are shut tight, the head goes between the shoulders. */
    squeeze: {
      ms: 820,
      head: [[280, 0, 0, 5], [520, 0, 0, 4.6], [740]],
      ears: [[280, 48, 48], [520, 46, 46], [780]],
      brows: [[260, 14, 2.4, -14, 2.4], [520, 14, 2.4, -14, 2.4], [700]],
      eyesAre: [[0, 'open'], [210, 'squeeze'], [540, 'open']],
    },
    /** As from something hot: the head goes aside. */
    flinch: {
      ms: 800,
      head: [[270, 9, 3, 1.6], [500, 7.6, 2.6, 1.4], [740]],
      ears: [[260, 46, 10], [380, 40, 40], [760]],
      brows: [[270, -18, -2, 26, -2], [540, -18, -2, 26, -2], [740]],
      eyesAre: [[0, 'open'], [200, 'squeeze'], [400, 'open']],
      glasses: [[190, 0, 0, 0], [280, -3, -1, 1], [460, -3, -1, 1], [640, 0, 0, 0]],
    },
    /** A breath through the teeth, and the eyes close. */
    hiss: {
      like: 'sinks with shut eyes',
      ms: 840,
      head: [[300, -5, -1.4, -2.2], [480, 3, 0.4, 3], [820]],
      ears: [[360, 20, 20], [500, 44, 44], [820]],
      brows: [[300, -14, -4.6, 20, -4.6], [500, -10, 0, 16, 0], [800]],
      lids: [[340, 0], [450, SHUT], [600, SHUT], [720]],
      gasp: [190, 410],
    },
  },
  doubt: {
    /** One brow climbs, and the head goes after it. */
    tilt: {
      like: 'head to one side',
      ms: 700,
      head: [[360, -11, -1.4, -0.4], [500, -11, -1.4, -0.4], [700]],
      ears: [[380, 0, 24], [700]],
      brows: [[270, -14, -5, 10, 0.9], [500, -14, -5, 10, 0.9], [700]],
      lids: [[200, 0], [360, 7], [700]],
    },
    /** First to the one side, then to the other. */
    weigh: {
      like: 'from side to side',
      ms: 820,
      head: [[320, 7, 1, 0], [420, 7, 1, 0], [640, -9, -1, 0], [820]],
      ears: [[320, 14, 0], [420, 14, 0], [640, 2, 16], [820]],
      brows: [
        [320, 8, 1.6, 6, -3.6], [440, 8, 1.6, 6, -3.6],
        [600, -12, -4.2, 9, 0.9], [820],
      ],
    },
    /** Tai looks closer, over the glasses that slip down the nose. */
    peer: {
      ms: 820,
      head: [[340, -3, 1.4, 4], [580, -3, 1.4, 4], [820]],
      ears: [[340, -13, -13], [460, -13, 14], [580, -13, -9], [820]],
      brows: [[320, -4, -3.4, 4, -3.4], [580, -4, -3.4, 4, -3.4], [780]],
      eyes: [[340, 6.5], [600, 6.5], [800]],
      lids: [[600, 0], [800]],
      glasses: [[170, 0, 0, 0], [340, -1, -0.4, 2.2], [580, -1, -0.4, 2.2], [740, 0, 0, 0]],
    },
  },
  regret: {
    /** A deep breath, and out again. */
    sigh: {
      ms: 840,
      head: [[370, -2, -0.4, -2.2], [660, 6, 1, 3.4], [840]],
      ears: [[370, 0, 0], [680, 38, 30], [840]],
      brows: [[370, -12, -3.6, 18, -3.6], [840]],
      lids: [[370, 7], [580, 16], [720, 16], [840]],
      body: [[170, 1, 1], [370, 1.012, 1.03], [680, 0.995, 0.976], [840]],
      gasp: [410, 660],
    },
    /** The eyes stay with what has gone by; then the head sinks. */
    after: {
      ms: 840,
      head: [
        [320, -5, -1.4, -2.2], [500, -5, -1.4, -2.2], [740, 5, 0.8, 2], [840],
      ],
      ears: [[320, -10, -10], [500, -10, -10], [620, 34, 0], [740, 30, 24], [840]],
      brows: [[320, -12, -4, 16, -4], [520, -12, -4, 16, -4], [740]],
      eyes: [[320, 6.2], [540, 6.2], [740]],
      lids: [[520, 0], [740, 12], [840]],
    },
    /** Tai shakes the head at it slowly, with the eyes shut. */
    shake: {
      like: 'shakes the head',
      ms: 840,
      head: [[310, 2, -2, 1.4], [470, 2, 2.2, 1.6], [630, 3, -1, 1.6], [800]],
      ears: [[360, 36, 30], [800]],
      brows: [[320, -14, -0.8, 22, -0.8], [800]],
      lids: [[190, 0], [290, SHUT], [640, SHUT], [760]],
    },
  },
  chance: {
    /** Both ears shoot up, and the brows dance. */
    prick: {
      ms: 720,
      head: [[160, 0, 0, 1.4], [250, 0, 0, -3.4], [420, 0, 0, -2.4], [720]],
      ears: [[160, 2, 2], [250, -20, -20], [420, -13, -13], [720]],
      brows: [
        [270, 0, -5, 0, -5], [380, 0, -1.4, 0, -1.4],
        [490, 0, -4.6, 0, -4.6], [660],
      ],
      lids: [[440, 0], [640]],
    },
    /** Tai leans to it, and the eyes grow narrow. */
    lean: {
      ms: 800,
      head: [[370, 8, 2.4, 1], [560, 8, 2.4, 1], [800]],
      ears: [[320, -16, -4], [460, -4, -16], [640, -14, -12], [800]],
      brows: [[360, 20, 1.6, -14, -4.4], [600, 20, 1.6, -14, -4.4], [800]],
      lids: [[190, 0], [370, 14], [600, 14], [800]],
    },
    /** One ear after the other, and a wink of the one brow. */
    listen: {
      ms: 760,
      head: [[300, -5, -0.6, -1.4], [500, -5, -0.6, -1.4], [740]],
      ears: [[160, 0, 0], [270, -20, 4], [390, -12, -20], [560, -14, -14], [760]],
      brows: [
        [360, 0, -1.4, -12, -5.6], [480, 8, 0, -4, -1.4],
        [600, 14, 0, -12, -4.6], [760],
      ],
      lids: [[360, 0], [540]],
    },
  },
  nod: {
    nod: { like: 'nod', ms: 460, from: 0, head: [[170, 2.4, 0.4, 2.6], [300, 0, 0, -0.5], [460]] },
    'long-blink': {
      like: 'nod',
      ms: 520,
      from: 0,
      head: [[220, 1.6, 0.2, 2], [520]],
      lids: [[60, 0], [190, SHUT], [300, SHUT], [430]],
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
      ms: 820,
      head: [[160, 0, 0, 1.6], [320, -7, -1.4, -4.6], [580, -7, -1.4, -4.6], [820]],
      ears: [[320, 6, 6], [500, -12, -12], [820]],
      brows: [[320, -6, -4.6, 6, -4.6], [580, -6, -4.6, 6, -4.6], [820]],
      eyesAre: [[0, 'open'], [240, 'arcs'], [640, 'open']],
    },
    /** The hoof sets the glasses right: just as Tai thought. */
    glasses: {
      like: 'hoof at the glasses',
      ms: 840,
      head: [[320, 2, 0.2, 1], [460, -4, -0.6, -2.6], [840]],
      ears: [[460, -13, -13], [840]],
      brows: [[360, 0, 0, 0, 0], [460, -5, -4.4, 5, -4.4], [840]],
      glasses: [[320, 0, 0, 0.6], [440, 0, 0, -1.8], [540, 0, 0, -1.8], [700, 0, 0, 0]],
      arm: [
        [90, 0, -4, 60], [310, 0, 0, 2.4], [360, 0, 0, 1], [440, 0, 0, -1.8], [540, 0, 0, -1.8],
        [820, 0, -4, 60],
      ],
      lids: [[240, 0], [360, 17], [500, 17], [700]],
    },
    /** Tai grows by a hand. */
    grow: {
      ms: 780,
      head: [[160, 0, 0, 1], [360, 0, 0, -3.4], [540, 0, 0, -3.4], [780]],
      ears: [[340, -16, -16], [500, -3, -3], [780]],
      brows: [[340, -6, -4, 6, -4], [780]],
      body: [[160, 1, 0.99], [360, 1.02, 1.045], [540, 1.02, 1.045], [780]],
      eyesAre: [[0, 'open'], [200, 'arcs'], [500, 'open']],
    },
  },
  amazement: {
    /** The gem appears in the glasses. */
    gem: {
      ms: 840,
      head: [[300, 0, 0, -4], [560, -3, -0.6, -3.4], [840]],
      ears: [[280, -20, -20], [460, -8, -8], [840]],
      brows: [[290, -4, -6, 4, -6], [640, -4, -5.4, 4, -5.4], [840]],
      eyes: [[300, 7], [560, 6.8], [840]],
      gem: [[240, 0], [380, 1.5], [500, 0.9], [620, 1.25], [760]],
      gasp: [200, 560],
    },
    /** Tai jumps, and the glasses with the gem come after. */
    jump: {
      ms: 820,
      head: [[160, 0, 0, 1.8], [310, 2, 0, -6], [440, 1, 0, 1], [540, 0, 0, -2.4], [820]],
      ears: [[160, 4, 4], [310, 16, 16], [440, -22, -22], [580, -6, -6], [820]],
      brows: [[310, -4, -5.6, 4, -5.6], [820]],
      glasses: [[210, 0, 0, 0], [370, 0, 0, -2.8], [480, 0, 0, 1.6], [580, 0, 0, 0]],
      gem: [[320, 0], [500, 1.5], [640]],
    },
    /** The glasses are pushed up, to see whether it is true. */
    closer: {
      like: 'hoof at the glasses',
      ms: 840,
      head: [[360, 4, 2.4, 1.6], [580, 4, 2.4, 1.6], [840]],
      ears: [[320, -16, -16], [580, -16, 6], [840]],
      brows: [[340, -4, -5.4, 4, -5.4], [840]],
      eyes: [[360, 7], [600, 7], [840]],
      glasses: [[320, 0, 0, 1], [420, 0, 0, -1.4], [580, 0, 0, -1.4], [720, 0, 0, 0]],
      arm: [
        [90, 0, -4, 60], [310, 0, 0, 2.4], [420, 0, 0, -1.4], [560, 0, 0, -1.4],
        [830, 0, -4, 60],
      ],
      gem: [[370, 0], [540, 1.5], [700]],
      gasp: [240, 580],
    },
  },
  respect: {
    /** A slow nod with the brows up. */
    nod: {
      like: 'nod',
      ms: 760,
      head: [[380, 4, 0.6, 3.6], [500, 4, 0.6, 3.6], [760]],
      ears: [[420, 4, 4], [760]],
      brows: [[160, -3, -4, 3, -4], [560, -3, -3.4, 3, -3.4], [760]],
      lids: [[220, 0], [360, 17], [500, 17], [680]],
    },
    /** As if to whistle. */
    whistle: {
      ms: 760,
      head: [[320, -6, -1, -2.4], [560, -6, -1, -2.4], [760]],
      ears: [[300, -16, -16], [560, -4, -4], [760]],
      brows: [[300, -6, -5.2, 6, -5.2], [560, -6, -5.2, 6, -5.2], [760]],
      eyes: [[300, 6.2], [560, 6.2], [760]],
      gasp: [230, 580],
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
      like: 'from side to side',
      ms: 860,
      from: 60,
      head: [[60, 0, 0, 0], [240, -9, -1.2, -1.4], [420, 7, 1, -1], [600, -5, -0.6, -0.8], [800]],
      ears: [[60, -6, -6], [260, 10, -14], [440, -14, 10], [620, 6, -8], [820]],
      brows: [[60, 0, -1.4, 0, -1.4], [220, -2, -3.4, 2, -3.4], [800]],
      eyesAre: [[0, 'open'], [130, 'arcs']],
    },
    nods: {
      like: 'nod',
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
      like: 'sinks with shut eyes',
      ms: 760,
      head: [[440, 3, 0.4, 3.4], [760]],
      ears: [[380, 40, 40], [540, 30, 30], [760]],
      brows: [[360, -18, -1.6, 32, -1.6], [760]],
      lids: [[300, 0], [410, SHUT], [500, SHUT], [620]],
    },
    'one-by-one': {
      ms: 800,
      head: [[400, -4, -0.6, 1.4], [620, 2, 0.4, 2], [800]],
      ears: [[340, 40, -4], [460, 34, -4], [620, 34, 40], [800]],
      brows: [[360, -16, -2, 30, -2], [800]],
    },
  },
  'not-quite': {
    /** A small shake of the head. */
    shake: {
      like: 'shakes the head',
      ms: 720,
      from: 60,
      head: [[60, 0, 0, -0.6], [190, -3, -2.2, 0], [330, 1, 2, 0.2], [460, -7, -2, 0], [720]],
      ears: [[60, -4, -4], [220, 16, 4], [360, 4, 16], [720]],
      brows: [[60, 0, -1.4, 0, -1.4], [240, -8, -2.4, 12, -2.4], [720]],
      lids: [[120, 0], [230, SHUT], [360, SHUT], [560]],
    },
    /** An ear flicks, and the hoof sets the glasses right: hm. */
    hm: {
      like: 'hoof at the glasses',
      ms: 860,
      from: 60,
      head: [[60, 0, 0, -0.6], [320, 3, 0.4, 1.8], [460, 5, 0.6, -0.4], [640, 5, 0.6, -0.4], [860]],
      ears: [
        [60, -4, -4], [200, 0, 0], [280, 26, 0], [370, -4, 0], [460, 22, 0], [560, 0, 4], [860],
      ],
      brows: [
        [60, 0, -1.4, 0, -1.4], [320, 6, 0.8, -6, 0.8], [460, -6, -3.6, 8, -2], [640, -6, -3.6, 8, -2],
        [860],
      ],
      glasses: [[180, 0, 0, 0], [320, -2, 0, 1.8], [460, 0, 0, -1.6], [600, 0, 0, -1.6], [740, 0, 0, 0]],
      arm: [
        [60, 0, -4, 60], [310, 0, 0, 3.2], [350, 0, 0, 2.2], [460, 0, 0, -1.6], [600, 0, 0, -1.6],
        [850, 0, -4, 60],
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
      like: 'head to one side',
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
      ms: 800,
      head: [[340, -6, -0.8, 5.6], [520, -6, -0.8, 5.6], [740]],
      ears: [[350, 32, 32], [520, 32, 32], [760]],
      brows: [[330, -10, -5, 14, -5], [540, -10, -5, 14, -5], [760]],
      body: [[170, 1, 1], [340, 1.02, 1.05], [520, 1.02, 1.05], [720]],
      lids: [[200, 0], [340, 9], [540, 9], [760]],
    },
    /** To the one side and to the other: this way or that. */
    'this-or-that': {
      like: 'from side to side',
      ms: 820,
      head: [
        [330, -9, -1.4, 0.6], [420, -9, -1.4, 0.6], [600, 7, 1.2, 0.6], [820],
      ],
      ears: [[330, 4, 20], [420, 4, 20], [600, 20, 4], [820]],
      brows: [
        [330, -6, -4.4, 8, -4.4], [600, -8, -4, 6, -4.4], [800],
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
    [70, 0, 0, -3],
    [NOTICED, 0, 0, -2.8],
  ],
  ears: [
    [70, -17, -17],
    [NOTICED, -15, -15],
  ],
  brows: [
    [70, 0, -3.4, 0, -3.4],
    [NOTICED, 0, -3.2, 0, -3.2],
  ],
  eyes: [
    [70, 6.3],
    [NOTICED, 6.2],
  ],
  lids: [
    [70, 0],
    [NOTICED, 0],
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
    ...begun.filter(({ at }) => at < first && at <= from),
    ...own,
  ];
  // What is not written comes to rest once the noticing is over.
  if (own.length === 0) {
    keys.push({ at: Math.min(ms, Math.max(from, 0) + 200), place: rest });
  } else if (keys.at(-1)!.place !== rest) {
    keys.push({ at: Math.max(ms, keys.at(-1)!.at + 1), place: rest });
  }
  return keys.every(({ place }) => place.every((each, i) => each === rest[i])) ? null : keys;
}

/** What is written of the lids, and what goes without saying. */
function lidsOf({ lids, eyesAre }: Partial<Reaction>, rest: Pose): Reaction['lids'] {
  // Eyes that are closed for gladness have no lids to shut over them.
  if (rest.isGlad) return undefined;
  if (lids || !eyesAre) return lids;
  // Nor does a strip of them stay over the arcs, or over eyes that are shut tight.
  const opens = eyesAre.at(-1)![0];
  return [[opens, 0], [opens + 180]];
}

/** The lashes are seen while the eyes are shut: they come down with the lids. */
function lashesOf(keys: { at: number; place: Place }[]): Take | null {
  const isShut = keys.map(({ place: [down] }) => down >= NEARLY_SHUT);
  if (!isShut.includes(true)) return null;
  const ms = keys.at(-1)!.at;
  const shown: [number, boolean][] = [[0, isShut[0]]];
  for (let i = 1; i < keys.length; i++) {
    if (isShut[i] === isShut[i - 1]) continue;
    const [from, to] = [keys[i - 1].at, keys[i].at];
    shown.push([from + (to - from) * (isShut[i] ? 0.55 : 0.08), isShut[i]]);
  }
  return { part: 'lash', ms, frames: steps(ms, shown) };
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
    const written = key === 'lids' ? lidsOf(tracks, rest) : tracks[key];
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
    const lash = key === 'lids' && lashesOf(keys);
    if (lash) takes.push(lash);
  }

  for (const side of ['near', 'far'] as const) {
    // The far eye is a little smaller than the near one, whatever is written.
    const { x, y, size } = rest[side];
    const share = size / rest.near.size;
    const keys = trackOf(tracks.eyes, {
      was: [was.near.size],
      rest: [rest.near.size],
      notice: from > 0 ? NOTICE.eyes : undefined,
      ms,
      from,
    });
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
  for (const part of ['arm', 'bent'] as const) {
    const track = tracks[part];
    if (!track) continue;
    const end = track.at(-1)![0];
    const keys = track.map(([at, turn = 0, x = 0, y = 0]) => ({
      offset: at / end,
      opacity: 1,
      transform: part === 'arm' ? arm(turn, x, y) : bent(turn, x, y),
    }));
    takes.push({
      part,
      ms: end,
      frames: [{ ...keys[0], offset: 0, opacity: 0, easing: 'step-end' }, ...keys],
    });
  }
  return takes;
}

/** How long the longest of them takes. */
export const lengthOf = (takes: readonly Take[]): number =>
  Math.max(0, ...takes.map(({ ms, delay = 0 }) => ms + delay));
