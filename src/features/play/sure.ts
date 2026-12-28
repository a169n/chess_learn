// "Are you sure?": how often Tai asks during a game, what is kept of it, and what the pieces can
// do while the question is open. How a danger is found is in src/review/danger.ts, when it is looked
// for in useSure.ts. Nothing here touches the page, the storage or the engine.
import { PIECE_VALUE, applyMove, legalDests, type MoveResult, type Square } from '@/chess';
import type { BoardMove } from '@/board';
import { DANGERS, isDanger, type Danger, type DangerKind, type Loss } from '@/review/dangers';

/** So many questions a game, and so many in one position. After "Keep it" so many moves of peace. */
export const MAX_QUESTIONS = 5;
const MAX_HERE = 2;
const PEACE = 2;

/** How long the learner's move may wait for a verdict, in ms. After that the computer replies. */
export const PATIENCE = 600;
/** The question comes when the piece has arrived, in ms after the move: later than any slide. */
export const landingAfter = (slide: number) => Math.max(250, slide + 50);

/** A move of the learner: the position before it, and its number in the game. */
export interface Place {
  fen: string;
  uci: string;
  ply: number;
}

/** A question that was asked and answered. */
export interface Asked extends Place {
  kind: DangerKind;
  loss: Loss | null;
  /** The move was taken back. */
  back: boolean;
  /** Which danger it was, and how much is at stake: not to ask about the same one again. */
  danger: string;
  worth: number;
}

const worthOf = ({ kind, piece }: Danger): number => {
  if (kind === 'mate' || kind === 'stalemate') return 100;
  return kind === 'queening' ? PIECE_VALUE.q - PIECE_VALUE.p : PIECE_VALUE[piece];
};

/** The same danger is the same piece on the same square, attacked from the same one. */
const nameOf = ({ kind, piece, square, moves }: Danger): string =>
  kind === 'mate' ? `mate ${moves[0]}` : `${kind} ${piece} ${square} ${moves.at(-1)?.slice(0, 2)}`;

export const answered = (place: Place, danger: Danger, back: boolean): Asked => ({
  ...place,
  kind: danger.kind,
  loss: danger.loss,
  back,
  danger: nameOf(danger),
  worth: worthOf(danger),
});

/** Whether Tai has asked about this very move in this position. */
export const isAnswered = (asked: Asked[], { fen, uci }: Pick<Place, 'fen' | 'uci'>): boolean =>
  asked.some((each) => each.fen === fen && each.uci === uci);

/** A move that was left at first and is taken back later, with the reply of the computer. */
export const takenBack = (asked: Asked[], { fen, uci }: Pick<Place, 'fen' | 'uci'>): Asked[] =>
  asked.some((each) => !each.back && each.fen === fen && each.uci === uci)
    ? asked.map((each) => (each.fen === fen && each.uci === uci ? { ...each, back: true } : each))
    : asked;

/** How many questions of this kind there were: the sentences about it take turns. */
export const turnOf = (asked: Asked[], { kind, loss }: Pick<Danger, 'kind' | 'loss'>): number =>
  asked.filter((each) => each.kind === kind && each.loss === loss).length;

/** Whether a danger that was found is asked about. */
export function mayAsk(asked: Asked[], place: Place, danger: Danger): boolean {
  if (asked.length >= MAX_QUESTIONS || isAnswered(asked, place)) return false;
  if (asked.filter(({ fen }) => fen === place.fen).length >= MAX_HERE) return false;
  const left = asked.filter(({ back }) => !back);
  if (left.some((each) => each.danger === nameOf(danger))) return false;
  const last = left.at(-1);
  return !last || (place.ply - last.ply) / 2 > PEACE || worthOf(danger) > last.worth;
}

/** The first question did not help: the second one comes with its reason at once. */
export const isSecond = (asked: Asked[], fen: string): boolean =>
  asked.some((each) => each.fen === fen && each.back);

const openerOf = (text: string) => text.split(/[.?!]/)[0];

/**
 * Which of the ways to ask comes next: they take turns, and none begins as the last one did.
 * `count` is how many questions there were before.
 */
export function nextWay(ways: readonly string[], count: number, last: string | null): number {
  const turns = ways.map((_, index) => (count + index) % ways.length);
  return turns.find((way) => !last || openerOf(ways[way]) !== openerOf(last)) ?? turns[0];
}

/* ---------- The pieces while the question is open ---------- */

/**
 * Where the pieces can go while the learner's move waits: as before it, only that the piece that
 * has moved is picked up where it stands now, and may go back as well. No other piece goes to
 * where it stands: a press there picks it up.
 */
export function destsWhileAsked(before: string, move: MoveResult): Map<Square, Square[]> {
  const dests = new Map(legalDests(before));
  const others = dests.get(move.from) ?? [];
  dests.delete(move.from);
  // What has become another piece, or has brought one with it, only goes back.
  const isWhole = !move.promotion && !move.isCastle;
  const rook = move.isCastle ? `${move.to[0] === 'g' ? 'f' : 'd'}${move.to[1]}` : null;
  for (const [from, squares] of dests) {
    const free = squares.filter((square) => square !== move.to && square !== rook);
    dests.set(from, free);
  }
  dests.set(move.to, [move.from, ...(isWhole ? others.filter((to) => to !== move.to) : [])]);
  return dests;
}

/** What the learner has done with the pieces meanwhile: gone back, or another move instead. */
export function insteadOf(before: string, move: MoveResult, chosen: BoardMove): BoardMove | null {
  if (chosen.from !== move.to) return chosen;
  if (chosen.to === move.from) return null;
  const again = { ...chosen, from: move.from };
  return applyMove(before, again) ? again : null;
}

/* ---------- What is kept ---------- */

const isPlace = (value: Record<string, unknown>) =>
  typeof value.fen === 'string' && typeof value.uci === 'string' && typeof value.ply === 'number';

/** Reads the questions of a game in progress; whatever is no question is left out. */
export function readAsked(value: unknown): Asked[] {
  if (!Array.isArray(value)) return [];
  return value.filter(
    (each): each is Asked =>
      typeof each === 'object' &&
      each !== null &&
      isPlace(each) &&
      DANGERS.includes(each.kind) &&
      typeof each.back === 'boolean' &&
      typeof each.danger === 'string' &&
      typeof each.worth === 'number',
  );
}

/** A question that is open: kept as well, so that it is there again after a reload. */
export interface Open {
  danger: Danger;
  /** Which of the ways to ask it is. */
  way: number;
}

export function readOpen(value: unknown): Open | null {
  if (typeof value !== 'object' || value === null) return null;
  const { danger, way } = value as Record<string, unknown>;
  return isDanger(danger) && typeof way === 'number' ? { danger, way } : null;
}

/** What a finished game keeps of it, for its review and for the learner's own mistakes. */
export const keptOf = (asked: Asked[]) =>
  asked.map(({ ply, uci, kind, back }) => ({ ply, uci, kind, back }));

export interface Counts {
  asked: number;
  back: number;
}

export const countsOf = (asked: readonly { back: boolean }[]): Counts => ({
  asked: asked.length,
  back: asked.filter(({ back }) => back).length,
});
