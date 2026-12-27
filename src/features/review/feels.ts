// What Tai feels at each place of the review, how Tai looks at rest there, and where the eyes go.
// Nothing here moves anything: useTaiMoment (@/ui) does, and CoachTai.tsx draws it.
//
// Two rules. Whose move it was decides: the learner's error is felt with them, one of the other
// side is a chance, and at a game of others Tai looks on. And Tai gives nothing away: where the
// answer is kept back, or the next move is a question, the eyes stay off the better move.
import type { Color, Square } from '@/chess';
import type { GameReview, MoveReview } from '@/review';
import type { Feeling, Glance, Mood } from '@/ui';
import { hasAnswer } from './view';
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
const AT: Record<Whose, Record<Told, Feels>> = {
  own: {
    blunder: feels('alarm', 'worried'),
    mistake: feels('wince', 'sorry'),
    missed: feels('regret', 'wistful'),
    inaccuracy: feels('doubt', 'doubtful'),
    strong: feels('pride', 'proud'),
    superb: feels('amazement', 'amazed'),
  },
  foe: {
    blunder: feels('chance', 'sly'),
    mistake: feels('chance', 'sly'),
    missed: feels('chance', 'sly'),
    // Not much of a chance yet: Tai pricks up the ears.
    inaccuracy: feels('chance', 'watching'),
    strong: feels('respect', 'watching'),
    superb: feels('respect', 'watching'),
  },
  any: {
    blunder: feels('alarm', 'worried'),
    mistake: feels('wince', 'doubtful'),
    missed: feels('doubt', 'doubtful'),
    inaccuracy: feels('doubt', 'doubtful'),
    strong: feels('respect', 'proud'),
    superb: feels('amazement', 'amazed'),
  },
};
const CHECKMATE: Record<Whose, Feels> = {
  own: feels('joy', 'pleased'),
  foe: feels('comfort', 'sorry'),
  any: feels('respect', 'pleased'),
};

/** What Tai feels when the learner comes to this place, and the pose Tai comes to rest in. */
export function feltAt({ move, whose, mode, nods }: Scene): Feels {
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
    return accepted ? feels('pride', 'pleased') : feels('not-quite', 'doubtful');
  }
  const { label } = move;
  if (move.san.endsWith('#') && label !== 'superb') return CHECKMATE[whose];
  if (label in AT[whose]) return AT[whose][label as Told];
  return feels(nods ? 'nod' : null, 'thinking');
}

const squares = (uci: string) => ({
  from: uci.slice(0, 2) as Square,
  to: uci.slice(2, 4) as Square,
});

/** Along a move: from where it began to where it ends. */
function along({ from, to }: { from: Square; to: Square }, after: number, ms = 130): Glance[] {
  return [
    { at: { square: from }, after },
    { at: { square: to }, after: after + ms },
  ];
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
