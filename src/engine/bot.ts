// The computer as an opponent: eight levels, and how each of them chooses its move.
//
// Levels 1 to 5 do not play the engine's best move. The engine lists several candidate
// moves with a short search, and one of them is drawn by lot: the better a move, the more
// likely. Now and then the computer plays any legal move, and the two lowest levels
// overlook a mate in one. So it makes the mistakes a person of that level makes, and not
// perfect moves with a disaster in between. Levels 6 and 7 use the engine's own limit on
// its strength, whose lowest setting is 1320; level 8 is the engine without a limit.
//
// The levels were set against each other: in matches of 12 to 32 games each of the levels 4
// to 7 lost to the next one (13 of 32, 4 of 14, 3 of 12). `uciElo` is the engine's own scale,
// not the rating shown to the learner.
//
// It is not part of '@/engine' (index.ts): import it from '@/engine/bot'.
import type { Engine } from './engine';
import { scoreWinPercent, toWhite } from './score';
import type { InfoLine } from './uci';

export interface BotLevel {
  /** 1 to 8. */
  level: number;
  /** About how strong it plays, on the scale of online ratings. */
  approxRating: number;
  depth?: number;
  /** Thinking time in milliseconds. */
  movetime?: number;
  /** How many candidate moves the engine lists. */
  multipv: number;
  /**
   * How freely it chooses among them, in points of winning chances: a move that is this
   * much worse than the best is played about a third as often. 0: always the best.
   */
  temperature: number;
  /** How often it plays any legal move, from 0 to 1. */
  randomMove: number;
  /** How often it overlooks a mate in one, from 0 to 1. */
  mateBlindness: number;
  /** The rating the engine limits itself to. It then plays the engine's own move. */
  uciElo?: number;
}

/** Levels that play the engine's own move: nothing is left to chance. */
const ENGINE_CHOICE = { multipv: 1, temperature: 0, randomMove: 0, mateBlindness: 0 };

export const BOT_LEVELS: BotLevel[] = [
  {
    level: 1,
    approxRating: 400,
    depth: 4,
    multipv: 12,
    temperature: 30,
    randomMove: 0.25,
    mateBlindness: 0.5,
  },
  {
    level: 2,
    approxRating: 600,
    depth: 5,
    multipv: 10,
    temperature: 20,
    randomMove: 0.15,
    mateBlindness: 0.25,
  },
  {
    level: 3,
    approxRating: 800,
    depth: 6,
    multipv: 8,
    temperature: 12,
    randomMove: 0.08,
    mateBlindness: 0,
  },
  {
    level: 4,
    approxRating: 1000,
    depth: 7,
    multipv: 6,
    temperature: 8,
    randomMove: 0.04,
    mateBlindness: 0,
  },
  {
    level: 5,
    approxRating: 1300,
    depth: 6,
    multipv: 5,
    temperature: 7,
    randomMove: 0.03,
    mateBlindness: 0,
  },
  { level: 6, approxRating: 1700, movetime: 400, uciElo: 2000, ...ENGINE_CHOICE },
  { level: 7, approxRating: 2100, movetime: 600, uciElo: 2400, ...ENGINE_CHOICE },
  { level: 8, approxRating: 3000, depth: 18, movetime: 2000, ...ENGINE_CHOICE },
];

/** How deep the engine looks for a hint, and for the evaluation bar. */
export const HINT_DEPTH = 12;

function anyOf(moves: string[], rng: () => number): string {
  return moves[Math.min(moves.length - 1, Math.floor(rng() * moves.length))];
}

/**
 * Chooses a move for a level that plays by lot. `lines` are the engine's candidates with
 * their scores from the side of the player to move, as the engine itself gives them.
 * (`AnalysisResult.lines` has them from White's side: `botMove` turns them round.)
 * `legalMoves` are all legal moves in UCI form; the move returned is always one of them.
 */
export function pickMove(
  lines: InfoLine[],
  legalMoves: string[],
  level: BotLevel,
  rng: () => number,
): string {
  if (rng() < level.randomMove) return anyOf(legalMoves, rng);

  let candidates = lines
    .filter((line) => legalMoves.includes(line.pv[0]))
    .map(({ pv, score }) => ({
      move: pv[0],
      win: scoreWinPercent(score),
      mates: score.type === 'mate' && score.value > 0,
      matesAtOnce: score.type === 'mate' && score.value === 1,
    }))
    // The best first. A mate at once comes before a mate that takes longer.
    .sort((a, b) => b.win - a.win || Number(b.matesAtOnce) - Number(a.matesAtOnce));
  if (candidates.length === 0) return anyOf(legalMoves, rng);

  if (candidates[0].matesAtOnce) {
    const others = candidates.filter((candidate) => !candidate.mates);
    if (others.length > 0 && rng() < level.mateBlindness) candidates = others;
  }

  const [best] = candidates;
  if (candidates.length === 1 || level.temperature <= 0) return best.move;

  const weights = candidates.map(({ win }) => Math.exp(-(best.win - win) / level.temperature));
  let left = rng() * weights.reduce((sum, weight) => sum + weight, 0);
  for (const [index, weight] of weights.entries()) {
    left -= weight;
    if (left < 0) return candidates[index].move;
  }
  return best.move;
}

/**
 * Sets the strength for every search asked for from now on. All searches of a game run on
 * one engine, so each says what strength it wants: a hint after a move of level 6 must not
 * be a hint of level 6.
 */
function setStrength(engine: Engine, elo?: number): void {
  engine.setOption('UCI_LimitStrength', elo !== undefined);
  if (elo !== undefined) engine.setOption('UCI_Elo', elo);
}

/**
 * The computer's move, in UCI form. `fen` must be a legal position as the chess core
 * writes it, and `legalMoves` all its legal moves, of which there must be one at least.
 * Rejects as `Engine.analyse` does: with an `AbortError` when `signal` aborts.
 */
export async function botMove(
  engine: Engine,
  fen: string,
  legalMoves: string[],
  level: BotLevel,
  rng: () => number = Math.random,
  signal?: AbortSignal,
): Promise<string> {
  setStrength(engine, level.uciElo);
  const { depth, movetime, multipv } = level;
  const { lines, bestmove } = await engine.analyse(fen, { depth, movetime, multipv, signal });
  // With one line there is nothing to choose from: the engine's own move is played. At a
  // limited strength it is not always the first move of that line.
  if (multipv === 1 && bestmove !== null && legalMoves.includes(bestmove)) return bestmove;
  // The lines come with scores from White's side; the choice is made from the mover's.
  const turn = fen.split(' ')[1] === 'b' ? 'b' : 'w';
  const fromMover = lines.map((line) => ({ ...line, score: toWhite(line.score, turn) }));
  return pickMove(fromMover, legalMoves, level, rng);
}

/** The best move in a position at full strength, in UCI form; null when there is none. */
export async function hintMove(
  engine: Engine,
  fen: string,
  signal?: AbortSignal,
): Promise<string | null> {
  setStrength(engine);
  return (await engine.analyse(fen, { depth: HINT_DEPTH, signal })).bestmove;
}

/** How a position stands at full strength, from White's side; null when the game is over there. */
export async function evaluate(engine: Engine, fen: string, signal?: AbortSignal) {
  setStrength(engine);
  const { lines } = await engine.analyse(fen, { depth: HINT_DEPTH, signal });
  return lines[0]?.score ?? null;
}

/** The longest a look at a position may take, in milliseconds: a slow phone stops sooner. */
const LOOK_MS = 400;

/**
 * What the engine sees in a position at a glance, at full strength: its line and its score, from
 * White's side. For what has to be known while a game waits.
 */
export async function lookAt(engine: Engine, fen: string, signal?: AbortSignal) {
  setStrength(engine);
  const limits = { depth: HINT_DEPTH, movetime: LOOK_MS };
  const { lines, depth } = await engine.analyse(fen, { ...limits, signal });
  return { fen, depth, lines: lines.map(({ score, pv }) => ({ score, pv })) };
}
