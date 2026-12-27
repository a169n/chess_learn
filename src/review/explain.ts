// Says what a review found out about a move, in one or two sentences. The words are in the
// `explain` dictionary; here it is decided which of them are said. Every statement comes
// from a fact of the review, from its figures or from the rules of chess.
import { LABELS, formatSan, positionStatus } from '@/chess';
import type { Color, NotationStyle } from '@/chess';
import { getDict } from '@/i18n';
import type { Lang } from '@/i18n/config';
import { getSettings } from '@/storage';
import type { TryResult } from './tryAgain';
import type { Deed, Fact, MoveReview } from './types';

/** So many moves of a line can be read in a sentence. A longer one is only begun. */
const READABLE_LINE = 5;

/** Whether a deed is worth a word beside something that was wrong with the played move. */
const weighs = ({ kind }: Deed) => kind !== 'checks' && kind !== 'frees';

/** The facts that say by themselves what a move has cost. */
const LOSSES: Fact['kind'][] = [
  'allows-mate',
  'hangs-piece',
  'loses-material',
  'loses-next',
  'loses-later',
  'lets-through',
];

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

  const plain = (san: string) => san.replace(/[+#]/g, '');
  /** Whether the mover plays the best move in this line, which the opponent begins. */
  const givesAway = (line: string[]) =>
    line.some((san, i) => i % 2 === 1 && move.best && plain(san) === plain(move.best.san));

  const written = (deed: Deed): Deed =>
    deed.kind === 'prevents' ? { ...deed, san: text(deed.san) } : deed;

  /**
   * Names the best move and says what it does. Where it is hidden only what it does is said,
   * and nothing where that is not known. Behind another sentence one deed is enough.
   */
  const better = (san: string, deeds = move.deeds.filter(weighs).slice(0, 1)): string => {
    const named = hidesBetter ? null : text(san);
    const [first] = deeds;
    if (!first) return named === null ? '' : t.betterMove(named);
    if (first.kind === 'castles') return t.betterToCastle(named);
    if (first.kind === 'other-taker') {
      return t.betterToTakeWith(first.piece, first.isOtherKind, named);
    }
    return t.betterDoes(named, deeds.map(written));
  };

  const sentence = (fact: Fact): string => {
    switch (fact.kind) {
      case 'allows-mate':
        return t.allowsMate(opponent, fact.n);
      case 'missed-mate':
        return t.missedMate(move.color, fact.n, hidesBetter ? null : text(fact.san));
      case 'hangs-piece':
        return {
          attacked: t.notSaved,
          left: t.leavesPiece,
          moved: t.hangsPiece,
        }[fact.why ?? 'moved'](text(move.san), fact.piece, fact.square, text(fact.capturedBy));
      case 'loses-material':
        if (fact.attackedOn && fact.piece) {
          return t.notSaved(text(move.san), fact.piece, fact.attackedOn, text(fact.after));
        }
        return t.losesMaterial(move.color, text(move.san), fact.piece, text(fact.after));
      case 'loses-next':
        if (fact.attackedOn) {
          const line = [fact.after, fact.then].map(text);
          return t.notSavedNext(text(move.san), fact.piece, fact.attackedOn, line);
        }
        return (fact.isFork ? t.losesToFork : t.losesNext)(
          opponent,
          text(move.san),
          text(fact.after),
          fact.piece,
          text(fact.then),
        );
      case 'loses-later': {
        const isShown = fact.line.length <= READABLE_LINE && !(hidesBetter && givesAway(fact.line));
        const line = isShown ? fact.line : fact.line.slice(0, 1);
        return t.losesLater(opponent, text(move.san), fact.piece, fact.n, line.map(text));
      }
      case 'lets-through':
        return t.letsThrough(text(move.san), fact.square);
      case 'missed-later':
        return t.missedLater(move.color, fact.piece, fact.n, hidesBetter ? null : text(fact.san));
      case 'missed-promotion':
        return t.missedPromotion(fact.square, hidesBetter ? null : text(fact.san));
      case 'loses-time':
        return t.losesTime(
          opponent,
          text(move.san),
          text(fact.after),
          fact.piece,
          fact.square ?? null,
        );
      case 'early-queen':
        return t.earlyQueen(opponent, text(fact.after));
      case 'opens-king':
        return t.opensKing(opponent, text(move.san), text(fact.after));
      case 'no-castling':
        return fact.after
          ? t.checkedOut(opponent, text(move.san), text(fact.after))
          : t.noCastling(move.color, text(move.san));
      case 'gets-pinned':
        return t.getsPinned(opponent, text(move.san), text(fact.after), fact.piece, fact.square);
      case 'same-piece':
        return t.samePiece(fact.piece);
      case 'too-early':
        return t.tooEarly(fact.piece);
      case 'edge-pawn':
        return t.edgePawn;
      case 'edge-knight':
        return t.edgeKnight(fact.square, fact.squares);
      case 'missed-win':
        return hidesBetter
          ? t.couldWin(move.color, fact.piece)
          : t.missedWin(move.color, fact.piece, text(fact.san), text(fact.then));
      case 'missed-capture':
        return t.missedCapture(move.color, fact.piece, hidesBetter ? null : text(fact.san));
      case 'better-move':
        // What the better move does says more than the figures. Without it the figures come
        // first: said after the better move they would seem to be its doing.
        if (move.deeds.length > 0) return better(fact.san, move.deeds);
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
        // A single fact about the played move leaves room for the move that avoided it. While
        // that is hidden, what the played move loses is enough to go by.
        const [{ kind }] = facts;
        const namesBest = facts.some((fact) => 'san' in fact);
        const isEnough = hidesBetter && LOSSES.includes(kind);
        if (said.length === 1 && !namesBest && !isEnough && best) said.push(better(best.san));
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
