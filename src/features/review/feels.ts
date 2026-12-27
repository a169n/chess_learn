// What Tai feels at each place of the review, how Tai looks at rest there, and where the eyes go.
// Nothing here moves anything: useTaiMoment (@/ui) does, and CoachTai.tsx draws it.
//
// Two rules. Whose move it was decides: the learner's error is felt with them, one of the other
// side is a chance, and at a game of others Tai looks on. And Tai gives nothing away: where the
// answer is kept back, or the next move is a question, the eyes stay off the better move.
import type { Color } from '@/chess';
import type { GameReview, MoveReview } from '@/review';
import { along, type Feeling, type Glance, type Mood } from '@/ui';
import { hasAnswer, squares } from './view';
import type { Mode } from './view';

/** Whose move it was: the learner's, their opponent's, or that of someone Tai looks on at. */
export type Whose = 'own' | 'foe' | 'any';

export interface Scene {
  /** The move the game stands on; undefined before the first one. */
  move: MoveReview | undefined;
  whose: Whose;
  mode: Mode;
  /** Tai nods at this one (`nodsIn`). */
  nods: boolean;
  /** How Tai looks at rest after it, where there is more than one way (`facesIn`). */
  face?: Mood;
  /** The better move is not shown: the learner may look for it. */
  hidesBetter: boolean;
  /** The next move is a question that is still open. */
  isBeforeQuestion: boolean;
  /** The best reply to the move. */
  reply: string | null;
}

export interface Feels {
  feeling: Feeling | null;
  mood: Mood;
}

const feels = (feeling: Feeling | null, mood: Mood): Feels => ({ feeling, mood });

type Told = 'blunder' | 'mistake' | 'missed' | 'inaccuracy' | 'strong' | 'superb';
/** The faces in the order in which they fit best: the next one is for two in a row (`facesIn`). */
type Answer = readonly [feeling: Feeling, face: Mood, other?: Mood];
const AT: Record<Whose, Record<Told, Answer>> = {
  own: {
    blunder: ['alarm', 'worried', 'sorry'],
    mistake: ['wince', 'sorry', 'worried'],
    missed: ['regret', 'wistful', 'puzzled'],
    inaccuracy: ['doubt', 'doubtful', 'puzzled'],
    strong: ['pride', 'proud', 'eager'],
    superb: ['amazement', 'amazed'],
  },
  foe: {
    blunder: ['chance', 'sly', 'eager'],
    mistake: ['chance', 'eager', 'sly'],
    missed: ['chance', 'sly', 'eager'],
    // Not much of a chance yet: Tai pricks up the ears.
    inaccuracy: ['chance', 'watching', 'eager'],
    strong: ['respect', 'watching', 'calm'],
    superb: ['respect', 'watching', 'calm'],
  },
  any: {
    blunder: ['alarm', 'worried', 'sorry'],
    mistake: ['wince', 'sorry', 'worried'],
    missed: ['regret', 'wistful', 'puzzled'],
    inaccuracy: ['doubt', 'doubtful', 'puzzled'],
    strong: ['respect', 'proud', 'eager'],
    superb: ['amazement', 'amazed'],
  },
};
const toldAt = ({ label }: MoveReview, whose: Whose): Answer | null =>
  label in AT[whose] ? AT[whose][label as Told] : null;
/** The end of the game; a brilliant mate is brilliant first. */
const isEnd = ({ san, label }: MoveReview) => san.endsWith('#') && label !== 'superb';
const CHECKMATE: Record<Whose, Feels> = {
  own: feels('joy', 'pleased'),
  foe: feels('comfort', 'sorry'),
  any: feels('respect', 'pleased'),
};

/** What Tai feels when the learner comes to this place, and the pose Tai comes to rest in. */
export function feltAt({ move, whose, mode, nods, face }: Scene): Feels {
  if (!move) return feels(null, 'thinking');
  if (mode.kind === 'line') {
    const isOver = mode.at > 0 && mode.at === mode.line.length;
    return isOver ? feels('nod', 'thinking') : feels(null, 'watching');
  }
  if (mode.kind === 'try') {
    if (mode.phase === 'waiting') return feels(null, 'watching');
    if (mode.phase !== 'judged') {
      return feels(null, mode.phase === 'failed' ? 'doubtful' : 'thinking');
    }
    const { isBest, accepted } = mode.result;
    if (isBest) return feels('joy', 'pleased');
    return accepted ? feels('pride', 'pleased') : feels('not-quite', 'puzzled');
  }
  if (isEnd(move)) return CHECKMATE[whose];
  const told = toldAt(move, whose);
  if (told) return feels(told[0], face ?? told[1]);
  return feels(nods ? 'nod' : null, 'thinking');
}

/**
 * Where Tai looks: along the move, at what is said of it, and then once along the arrow of the
 * better move; `ms` is how long the reaction takes.
 */
export function glancesAt(scene: Scene, ms: number): Glance[] {
  const { move, whose, mode, hidesBetter, isBeforeQuestion, reply } = scene;
  const words = (after: number): Glance => ({ at: 'words', after });
  if (!move) return [words(0)];
  if (mode.kind === 'line') {
    if (mode.at === 0) return [{ at: 'board', after: 0 }];
    const isOver = mode.at === mode.line.length;
    return [...along(mode.line[mode.at - 1], 0), ...(isOver ? [words(900)] : [])];
  }
  if (mode.kind === 'try') {
    if (mode.phase === 'waiting') return [words(0), { at: 'board', after: 700 }];
    const to: Glance = { at: { square: mode.move.to }, after: 0 };
    return mode.phase === 'checking' ? [to] : [to, words(Math.max(420, ms * 0.8))];
  }

  const followed = along(squares(move.uci), 0);
  const read = Math.max(600, ms);
  const mayLook = !hidesBetter && !isBeforeQuestion;
  const isFoes = whose === 'foe';
  const better = mayLook && !isFoes && hasAnswer(move) ? move.best!.uci : null;
  if (better) {
    // A chance that has gone by is looked after before anything is read.
    const isMissed = move.label === 'missed' ? along(squares(better), 330) : [];
    return [
      ...followed,
      ...isMissed,
      words(read),
      ...along(squares(better), read + 1100, 260),
      words(read + 2300),
    ];
  }
  if (mayLook && isFoes && hasAnswer(move) && reply) {
    // The sly look at the reply.
    return [...followed, ...along(squares(reply), 380, 160), words(read + 200)];
  }
  return [...followed, words(read)];
}

/**
 * How Tai looks after each move that is felt, by its ply: never as after the one before it, for
 * that is the face the learner has just seen. The same move has the same face when they come back.
 */
export function facesIn(
  { moves }: GameReview,
  whose: (color: Color) => Whose,
): ReadonlyMap<number, Mood> {
  const faces = new Map<number, Mood>();
  let last: Mood | null = null;
  for (const move of moves) {
    const told = isEnd(move) ? null : toldAt(move, whose(move.color));
    if (!told) continue;
    const [, face, other = face]: Answer = told;
    last = face === last ? other : face;
    faces.set(move.ply, last);
  }
  return faces;
}

/**
 * The good moves Tai nods at: now and then, and never at an opponent's. A strong or a brilliant
 * one has an answer of its own.
 */
export function nodsIn({ moves }: GameReview, whose: (color: Color) => Whose): ReadonlySet<number> {
  const nods = new Set<number>();
  let left = 1;
  for (const { ply, label, color, uci } of moves) {
    if (whose(color) === 'foe' || (label !== 'best' && label !== 'excellent')) continue;
    if (left > 0) left -= 1;
    else {
      nods.add(ply);
      left = 1 + ((uci.charCodeAt(2) + uci.charCodeAt(3)) % 3);
    }
  }
  return nods;
}
