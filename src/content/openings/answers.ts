// What the board answers to a move the author has not written about. The engine has rated every
// legal move at every turn of the learner beforehand, and `npm run openings:check` has written it
// down: answers/<id>.json, one line for each position. The trainer loads the file of its opening.
import type { PieceSymbol, Square } from '@/chess';

/** How good a move is beside the one of the line. */
export type Verdict = 'good' | 'playable' | 'bad';

/**
 * What the opponent wins against it: a pawn, something for less (x: a piece for a pawn, a rook for
 * a bishop), a knight or bishop, a rook, the queen, the game.
 */
export type Loss = 'p' | 'x' | 'm' | 'r' | 'q' | '#';

/** A piece a reason speaks of, and where it stands. */
export interface Named {
  piece: PieceSymbol;
  square: Square;
}

/** The kinds of reasons (reasons.ts finds them), with how many pieces each of them names. */
const WHYS = {
  // Against a move: what it does itself, then what the reply does.
  'king-walks': 0,
  'rook-leaves': 0,
  'early-queen': 0,
  'opens-king': 0,
  'blocks-pawn': 2,
  'blocks-bishop': 1,
  'back-home': 1,
  'same-piece': 2,
  'pawn-instead': 1,
  'edge-knight': 0,
  'edge-pawn': 1,
  shield: 0,
  'g-pawn': 0,
  'no-recapture': 1,
  'passes-by': 1,
  'king-stays': 0,
  hits: 1,
  'hits-queen': 1,
  'hits-other': 1,
  pins: 1,
  check: 0,
  takes: 1,
  swaps: 1,
  castles: 0,
  centre: 0,
  develops: 1,
  // How something is lost.
  mates: 0,
  gone: 1,
  'pawn-gone': 1,
  'for-less': 1,
  'bad-trade': 2,
  fork: 2,
  'no-rescue': 1,
  // For a good move.
  castled: 0,
  attacks: 1,
  captures: 1,
  out: 1,
  'in-centre': 0,
  'opens-bishop': 1,
} as const;

export type WhyKind = keyof typeof WHYS;

export interface Why {
  kind: WhyKind;
  what?: Named[];
}

export interface Answer {
  verdict: Verdict;
  /** The opponent's best reply, in SAN. */
  reply?: string;
  lost?: Loss;
  /** The reason that is seen on the board; without one the text is a general one. */
  why?: Why;
}

/**
 * By position (its EPD) and move (SAN): 'g', 'p Nxe4', 'b Qxg5 m gone:bg5', 'p e5 - hits:nf6'.
 * A good move has no reply, because nothing is to be said against it.
 */
export type AnswerFile = Record<string, Record<string, string>>;

const VERDICTS: Record<string, Verdict> = { g: 'good', p: 'playable', b: 'bad' };
const LOSSES = 'pxmrq#';

/** A place that is empty, where something follows it. */
const NOTHING = '-';

function readWhy(text: string | undefined): Why | undefined {
  const [kind, list = ''] = (text ?? '').split(':');
  if (!Object.hasOwn(WHYS, kind)) return undefined;
  const what = list
    .split(',')
    .filter((name) => /^[kqrbnp][a-h][1-8]$/.test(name))
    .map((name) => ({ piece: name[0] as PieceSymbol, square: name.slice(1) }));
  if (what.length !== WHYS[kind as WhyKind]) return undefined;
  return { kind: kind as WhyKind, ...(what.length > 0 && { what }) };
}

const writeWhy = ({ kind, what }: Why) =>
  what ? `${kind}:${what.map(({ piece, square }) => piece + square).join(',')}` : kind;

export function readAnswer(text: string | undefined): Answer | null {
  const [sign = '', reply = NOTHING, lost = NOTHING, reason] = (text ?? '').split(' ');
  if (!Object.hasOwn(VERDICTS, sign)) return null;
  const why = readWhy(reason);
  return {
    verdict: VERDICTS[sign],
    ...(reply !== NOTHING && { reply }),
    ...(LOSSES.includes(lost) && { lost: lost as Loss }),
    ...(why && { why }),
  };
}

export function writeAnswer({ verdict, reply, lost, why }: Answer): string {
  return [verdict[0], reply ?? NOTHING, lost ?? NOTHING, why ? writeWhy(why) : NOTHING]
    .join(' ')
    .replace(/( -)+$/, '');
}

const files = import.meta.glob<AnswerFile>('./answers/*.json', { import: 'default' });

/** The answers of an opening; none when the file cannot be had: the trainer then says less. */
export async function loadAnswers(id: string): Promise<AnswerFile> {
  try {
    return (await files[`./answers/${id}.json`]?.()) ?? {};
  } catch {
    return {};
  }
}
