// Says what a review found out about a move, in one or two sentences. The words are in the
// `explain` dictionary; here it is decided which of them are said. Every statement comes
// from a fact of the review, from its figures or from the rules of chess.
import { LABELS, formatSan, pieceAt, positionStatus } from '@/chess';
import type { Color, NotationStyle, PieceSymbol, Square } from '@/chess';
import { getDict } from '@/i18n';
import type { Lang } from '@/i18n/config';
import { getSettings } from '@/storage';
import type { TryResult } from './tryAgain';
import type { Fact, MoveReview } from './types';

/**
 * The piece the best move takes with, where the played move takes on the same square with a
 * piece of another kind. null in all other cases.
 */
function betterTaker({ san, uci, best, fenBefore }: MoveReview): PieceSymbol | null {
  if (!best || !san.includes('x') || !best.san.includes('x')) return null;
  if (best.uci.slice(2, 4) !== uci.slice(2, 4)) return null;
  const [taker, played] = [best.uci, uci].map((move) =>
    pieceAt(fenBefore, move.slice(0, 2) as Square),
  );
  return taker && taker.type !== played?.type ? taker.type : null;
}

/**
 * The explanation of a move. It speaks of White and Black, never of "you", because both
 * sides of a game are reviewed.
 *
 * Moves are written in `notation`, by default as the reader's settings say. A component
 * passes `settings.notation` from `useSettings`, so that it is drawn again when that changes.
 *
 * `hidesBetter`: of an error it says what went wrong and not which move was better, so that
 * the learner can look for it.
 */
export function explain(
  move: MoveReview,
  lang: Lang,
  notation: NotationStyle = getSettings().notation,
  { hidesBetter = false }: { hidesBetter?: boolean } = {},
): string {
  const t = getDict(lang).explain;
  const opponent: Color = move.color === 'w' ? 'b' : 'w';
  const text = (san: string) => formatSan(san, notation);

  /** Names the best move; nothing where it is hidden. */
  const better = (san: string): string => {
    if (hidesBetter) return '';
    const taker = betterTaker(move);
    return taker ? t.betterToTakeWith(taker, text(san)) : t.betterMove(text(san));
  };

  const sentence = (fact: Fact): string => {
    switch (fact.kind) {
      case 'allows-mate':
        return t.allowsMate(opponent, fact.n);
      case 'missed-mate':
        return t.missedMate(move.color, fact.n, hidesBetter ? null : text(fact.san));
      case 'hangs-piece':
        return t.hangsPiece(text(move.san), fact.piece, fact.square, text(fact.capturedBy));
      case 'loses-material':
        return t.losesMaterial(move.color, text(move.san), fact.piece, text(fact.after));
      case 'loses-next':
        return t.losesNext(opponent, text(move.san), text(fact.after), fact.piece, text(fact.then));
      case 'missed-win':
        return hidesBetter
          ? t.couldWin(move.color, fact.piece)
          : t.missedWin(move.color, fact.piece, text(fact.san), text(fact.then));
      case 'missed-capture':
        return t.missedCapture(move.color, fact.piece, hidesBetter ? null : text(fact.san));
      case 'better-move':
        // The figures first: said after the better move they would seem to be its doing.
        return [
          t.chances(move.color, move.winBefore, move.winAfter),
          hidesBetter ? t.wasBetter : better(fact.san),
        ].join(' ');
    }
  };

  const sentences = (): string[] => {
    const { best, facts, label } = move;
    if (move.san.endsWith('#')) return [t.checkmate];
    if (positionStatus(move.fenAfter).isStalemate) {
      const stalemate = t.stalemate(opponent);
      if (!LABELS[label].isError || !best) return [stalemate];
      const mate = facts.find((fact) => fact.kind === 'missed-mate');
      return [stalemate, mate ? sentence(mate) : better(best.san)];
    }

    switch (label) {
      case 'theory':
        return [t.theory];
      case 'forced':
        return [t.forced];
      case 'superb':
        return [t.superb(move.color)];
      case 'strong':
        return [t.strong];
      case 'best':
        if (!best) return [t.deadDraw];
        if (best.uci === move.uci) return [t.best];
        // Only a forced mate counts as 100 or 0. The engine may know a quicker one, or a
        // defence that lasts longer, so the two moves are not simply "as good".
        if (move.winBefore === 100 && move.winAfter === 100) return [t.stillMates(text(best.san))];
        if (move.winBefore === 0) return [t.matedAnyway(text(best.san))];
        return [t.asGoodAsBest(text(best.san))];
      case 'excellent':
        return [best ? t.excellent(text(best.san)) : t.good];
      case 'good': {
        if (!best) return [t.good];
        // Next to a mate a loss is this small only where the game was as good as decided, and
        // then nothing is "good" about the move: the mate is what there is to say.
        for (const fact of facts) {
          if (fact.kind === 'allows-mate') {
            return [t.lostAndAllowsMate(move.color, fact.n), better(best.san)];
          }
          if (fact.kind === 'missed-mate') {
            return [t.wonButMissedMate(move.color, fact.n, text(fact.san))];
          }
        }
        // What the move gives away has cost next to nothing: only what was missed is named.
        const missed = facts.find(({ kind }) => kind === 'missed-capture' || kind === 'missed-win');
        if (missed) return [t.good, sentence(missed)];
        return [
          t.goodThough(move.color, move.winBefore, move.winAfter),
          t.slightlyBetter(text(best.san)),
        ];
      }
      default: {
        if (facts.length === 0) return [t.chances(move.color, move.winBefore, move.winAfter)];
        const said = facts.map(sentence);
        // A single fact about the played move leaves room for the move that avoided it.
        const namesBest = facts.some((fact) => 'san' in fact);
        if (said.length === 1 && !namesBest && best) said.push(better(best.san));
        return said;
      }
    }
  };
  return sentences().filter(Boolean).join(' ');
}

/**
 * What came of a move that was tried in place of a reviewed one, in one or two sentences:
 * how much it keeps of what the best move gives. A move that was not accepted is not told
 * what the best one is: the learner may want to go on looking.
 */
export function explainTry(
  reviewed: MoveReview,
  { move, accepted, isBest, winAfter }: TryResult,
  lang: Lang,
  notation: NotationStyle = getSettings().notation,
): string {
  const t = getDict(lang).explain;
  const san = formatSan(move.san, notation);
  if (move.isCheckmate) return t.checkmate;
  if (isBest) return t.tryBest(san);
  const { color, best, winBefore } = reviewed;
  if (!accepted) return t.tryWorse(color, san, winBefore, winAfter);
  if (!best) return t.good;
  const bestSan = formatSan(best.san, notation);
  // The figures are shown as whole numbers: where those are the same, so are the moves.
  return Math.round(winAfter) >= Math.round(winBefore)
    ? t.tryAsGood(san, bestSan)
    : t.tryGood(color, san, winAfter, bestSan, winBefore);
}
