// Says what a review found out about a move, in one or two sentences. The words are in the
// `explain` dictionary; here it is decided which of them are said. Every statement comes
// from a fact of the review, from its figures or from the rules of chess.
import { LABELS, formatSan, positionStatus } from '@/chess';
import type { Color, NotationStyle } from '@/chess';
import { getDict } from '@/i18n';
import type { Lang } from '@/i18n/config';
import { getSettings } from '@/storage';
import type { TryResult } from './tryAgain';
import type { Fact, MoveReview } from './types';

/**
 * The explanation of a move. It speaks of White and Black, never of "you", because both
 * sides of a game are reviewed.
 *
 * Moves are written in `notation`, by default as the reader's settings say. A component
 * passes `settings.notation` from `useSettings`, so that it is drawn again when that changes.
 */
export function explain(
  move: MoveReview,
  lang: Lang,
  notation: NotationStyle = getSettings().notation,
): string {
  const t = getDict(lang).explain;
  const opponent: Color = move.color === 'w' ? 'b' : 'w';
  const text = (san: string) => formatSan(san, notation);

  const sentence = (fact: Fact): string => {
    switch (fact.kind) {
      case 'allows-mate':
        return t.allowsMate(opponent, fact.n);
      case 'missed-mate':
        return t.missedMate(move.color, fact.n, text(fact.san));
      case 'hangs-piece':
        return t.hangsPiece(fact.piece, fact.square, text(fact.capturedBy));
      case 'loses-material':
        return t.losesMaterial(move.color, fact.piece, text(fact.after));
      case 'missed-capture':
        return t.missedCapture(move.color, fact.piece, text(fact.san));
      case 'better-move':
        return t.betterMoveBy(move.color, text(fact.san), move.winBefore, move.winAfter);
    }
  };

  const sentences = (): string[] => {
    const { best, facts, label } = move;
    if (move.san.endsWith('#')) return [t.checkmate];
    if (positionStatus(move.fenAfter).isStalemate) {
      const stalemate = t.stalemate(opponent);
      if (!LABELS[label].isError || !best) return [stalemate];
      const mate = facts.find((fact) => fact.kind === 'missed-mate');
      return [stalemate, mate ? sentence(mate) : t.betterMove(text(best.san))];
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
        // What the move gives away has cost next to nothing: only what was missed is named.
        const missed = facts.find(
          ({ kind }) =>
            kind === 'allows-mate' || kind === 'missed-mate' || kind === 'missed-capture',
        );
        if (missed) return [t.good, sentence(missed)];
        if (!best) return [t.good];
        return [
          t.good,
          t.slightlyBetter(move.color, text(best.san), move.winBefore, move.winAfter),
        ];
      }
      default: {
        if (facts.length === 0) return [t.chances(move.color, move.winBefore, move.winAfter)];
        const said = facts.map(sentence);
        // A single fact about the played move leaves room for the move that avoided it.
        const namesBest = facts.some((fact) => 'san' in fact);
        if (said.length === 1 && !namesBest && best) said.push(t.betterMove(text(best.san)));
        return said;
      }
    }
  };
  return sentences().join(' ');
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
