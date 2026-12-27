// From the engine's evaluations to the review of a game. Nothing here asks the engine: the
// same game and evaluations always give the same review.
import { GameTree, LABELS, PIECE_VALUE, legalDests } from '@/chess';
import type { Label, MoveResult, OpeningBook, ParsedGame } from '@/chess';
import { moveAccuracy, scoreWinPercent } from '@/engine';
import { gameAccuracy } from './accuracy';
import { comesLater, deedsOf, doesSomething, laterDeed, playedDeeds } from './deeds';
import { factsOf, mateFor } from './facts';
import { giftOf, mateOfferOf, sacrificed } from './gift';
import { labelOf } from './label';
import { LINE_PLIES, READ_PLIES, bestLine } from './lines';
import { whiteWinAt } from './positions';
import type { Fact, GameReview, MoveReview, PositionEval } from './types';

/**
 * In a position that is bad already little can be lost, and the figures call the loss of a
 * whole piece an inaccuracy. A mate that is let in and a piece that is given away are at
 * least a mistake: a learner has to see them.
 */
const isPlainError = (fact: Fact) =>
  fact.kind === 'allows-mate' || (fact.kind === 'hangs-piece' && fact.piece !== 'p');

/**
 * Where a game is as good as decided, the figures do not move any more: a queen is won or lost
 * for less than a point. A move with such a fact is not called one of the best.
 */
const DECIDED = 10;
const isBigFact = (fact: Fact) => {
  switch (fact.kind) {
    case 'hangs-piece':
    case 'loses-material':
    case 'loses-next':
    case 'missed-capture':
    case 'missed-win':
      return fact.piece !== null && PIECE_VALUE[fact.piece] >= 3;
    default:
      return false;
  }
};

/** How much worse the position has become for the mover, in pawns; 0 beside a mate. */
function pawnsLost(move: MoveResult, before: PositionEval, after: PositionEval): number {
  const [was, is] = [before.lines[0]?.score, after.lines[0]?.score];
  if (was?.type !== 'cp' || is?.type !== 'cp') return 0;
  return ((was.value - is.value) * (move.color === 'w' ? 1 : -1)) / 100;
}

/** How many moves there are; it only matters here whether it is exactly one. */
function countMoves(fen: string, move: MoveResult): number {
  const count = [...legalDests(fen).values()].reduce((sum, squares) => sum + squares.length, 0);
  // `legalDests` lists a promotion once, and it can be made in four ways.
  return move.promotion ? count + 3 : count;
}

/** The engine's first choice at a position with its line in SAN. */
function bestAt(evaluation: PositionEval): MoveReview['best'] {
  const line = bestLine(evaluation, LINE_PLIES);
  if (line.length === 0) return null;
  return { uci: line[0].uci, san: line[0].san, line: line.map((move) => move.san) };
}

/** The strong answer to a move, unless it is a quiet one or has the name of the better move. */
function answerTo([move, ...line]: MoveResult[], best: MoveReview['best']): MoveReview['answer'] {
  const [reply] = line;
  const plain = (san: string) => san.replace(/[+#]/g, '');
  if (!reply || (best && plain(reply.san) === plain(best.san))) return null;
  if (!reply.isCapture && !reply.isCheck && !doesSomething(move.fen, line, move)) return null;
  // A pawn that is taken explains little.
  const takes = reply.captured && reply.captured !== 'p' ? reply.captured : null;
  return { san: reply.san, takes };
}

/** Asks only once, and only when the answer is needed. */
function once<T>(ask: () => T): () => T {
  let answer: { value: T } | null = null;
  return () => (answer ??= { value: ask() }).value;
}

function noCounts(): Record<Label, number> {
  return Object.fromEntries(Object.keys(LABELS).map((label) => [label, 0])) as Record<
    Label,
    number
  >;
}

/**
 * Labels every move of a game and says what it lost and why.
 *
 * `evals` has one evaluation for the position the game starts from and one for the position
 * after each move, in order (see `evaluateGame`); anything else throws. Without a `book` no
 * move is labelled theory and the opening has no name.
 */
export function classifyGame(
  game: ParsedGame,
  evals: PositionEval[],
  book: OpeningBook | null,
): GameReview {
  const fens = game.moves.map((move) => move.fen);
  if (evals.length !== fens.length + 1 || fens.some((fen, i) => evals[i + 1].fen !== fen)) {
    throw new Error('The evaluations are not those of this game');
  }
  const start = GameTree.fromFen(game.startFen);
  const startPly = start.get(start.rootId).ply;
  const whiteWins = evals.map(whiteWinAt);
  const counts = { w: noCounts(), b: noCounts() };

  let inTheory = book !== null;
  const moves = game.moves.map((move, i): MoveReview => {
    const [before, after] = [evals[i], evals[i + 1]];
    const forMover = (whiteWin: number) => (move.color === 'w' ? whiteWin : 100 - whiteWin);
    const winBefore = forMover(whiteWins[i]);
    const winAfter = forMover(whiteWins[i + 1]);
    const best = bestAt(before);
    const second = before.lines[1];
    const previous = game.moves[i - 1];
    inTheory = inTheory && book !== null && book.isBook(move.fen);

    const next = game.moves[i + 1];
    const replied = next && { move: next, after: evals[i + 2] };
    const mateIn = move.isCheckmate ? null : mateFor(move, after);
    const gift = once(() => {
      const offer = sacrificed(before.fen, move, after, replied);
      const found = offer && giftOf(move, after, offer, mateIn);
      // In a game that is all but won a piece that is gone for nothing is no sacrifice.
      const isWaste = found?.gain.kind === 'keeps' && found.gain.isBehind;
      return isWaste && winBefore >= 100 - DECIDED ? null : found;
    });

    const first = labelOf({
      inTheory,
      legalMoves: countMoves(before.fen, move),
      isFirstChoice: best?.uci === move.uci,
      winBefore,
      winAfter,
      leadOverSecond: second ? winBefore - forMover(scoreWinPercent(second.score)) : null,
      isRecapture: move.isCapture && previous?.isCapture === true && previous.to === move.to,
      givesUpMaterial: () => gift() !== null,
    });
    // Of a move that is as good as the best one there is nothing to explain away.
    const { isError } = LABELS[first];
    const isDecided = winBefore <= DECIDED || winBefore >= 100 - DECIDED;
    const isBehind =
      isError ||
      first === 'good' ||
      ((first === 'best' || first === 'excellent') &&
        isDecided &&
        pawnsLost(move, before, after) >= 2);
    const expected = bestLine(before, READ_PLIES);
    const played = [move, ...bestLine(after, READ_PLIES)];
    const deeds =
      isBehind && best && best.uci !== move.uci
        ? deedsOf(before.fen, expected, played, previous)
        : [];
    const found = isBehind
      ? factsOf(move, before, after, {
          deeds: isError ? deeds : [],
          history: game.moves.slice(0, i),
        })
      : [];
    // What the best line loses as well is not worth a word in a game that is decided.
    const isIdle = !isError && isDecided && pawnsLost(move, before, after) < 2;
    const explained = isIdle ? found.filter((fact) => !isBigFact(fact)) : found;
    const isPraised = first === 'best' || first === 'excellent';
    const figured = isPraised && explained.some(isBigFact) ? 'good' : first;
    // Of a move from the book or without a choice there is nothing to say but that.
    const isTold = !isError && figured !== 'theory' && figured !== 'forced';
    const label = figured === 'inaccuracy' && explained.some(isPlainError) ? 'mistake' : figured;
    counts[move.color][label] += 1;

    return {
      ply: startPly + i + 1,
      color: move.color,
      san: move.san,
      uci: move.uci,
      fenBefore: before.fen,
      fenAfter: move.fen,
      winBefore,
      winAfter,
      loss: winBefore - winAfter,
      label,
      accuracy: moveAccuracy(winBefore, winAfter),
      best,
      facts: explained,
      deeds,
      done: isTold ? playedDeeds(before.fen, played, previous) : [],
      later: isError
        ? laterDeed(expected, { instead: played })
        : isTold
          ? laterDeed(played, { isPlayed: true })
          : null,
      tooSoon: isError && comesLater(expected, move),
      answer:
        isError && figured !== 'inaccuracy' && explained.every(({ kind }) => kind === 'better-move')
          ? answerTo(played, best)
          : null,
      mateIn,
      mateBefore: mateFor(move, before),
      mateOffer: isTold && mateIn !== null && mateIn > 0 ? mateOfferOf(move, after) : null,
      gift: figured === 'superb' ? gift() : null,
      opening: figured === 'theory' ? (book?.nameAt(move.fen)?.name ?? null) : null,
    };
  });

  const opening = book?.lastNamed(fens) ?? null;
  return {
    moves,
    accuracy: gameAccuracy(whiteWins, game.moves[0]?.color ?? 'w'),
    counts,
    opening: opening && { ...opening, ply: startPly + opening.ply },
    depth: Math.max(...evals.map((evaluation) => evaluation.depth)),
    evals,
  };
}
