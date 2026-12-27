// Why a move at a puzzle of the learner's own was wrong, as far as the best answer to it shows: what
// is lost by it, or what was to be won and is not. A move with no reason beside it teaches nobody.
import { PIECE_VALUE, type MoveResult, type PieceSymbol, type Square } from '@/chess';
import type { MistakeGoal } from '@/storage';
import { WORTH, gainOf, spoilsOf } from './gain';

export type Why =
  /** The answer gives mate, or leads to it. */
  | { kind: 'mate' | 'mate-soon' }
  /** The answer takes a piece for good; or it is lost some moves later. */
  | { kind: 'takes' | 'loses'; piece: PieceSymbol }
  /** More is lost than taken, and no single piece stands for it; or a pawn gets through. */
  | { kind: 'material' | 'promotes' }
  /** There was a mate, and this was none. */
  | { kind: 'no-mate' }
  /** The piece that was to be won goes away; or it still stands, and the answer is another move. */
  | { kind: 'leaves' | 'stays'; piece: PieceSymbol }
  /** The answer exchanges something, and what matters is the move behind that. */
  | { kind: 'after-trade'; move: MoveResult }
  /** The wrong move was an exchange and nothing more. */
  | { kind: 'trade' | 'check' }
  /** `isWin`: something was to be won. */
  | { kind: 'quiet'; isWin: boolean };

export interface Prize {
  piece: PieceSymbol;
  square: Square;
}

/**
 * The dearest piece that is taken in these moves by the side that begins, and the square on which it
 * stands before them. null: only pawns.
 */
export function prizeIn(line: readonly MoveResult[]): Prize | null {
  const side = line[0]?.color;
  let at = -1;
  for (const [i, { color, captured }] of line.entries()) {
    if (color !== side || !captured || captured === 'p') continue;
    if (at < 0 || PIECE_VALUE[captured] > PIECE_VALUE[line[at].captured!]) at = i;
  }
  if (at < 0) return null;
  let square = line[at].to;
  for (const { color, from, to } of line.slice(0, at).reverse()) {
    if (color !== side && to === square) square = from;
  }
  return { piece: line[at].captured!, square };
}

const valueOf = ({ captured }: MoveResult) => (captured ? PIECE_VALUE[captured] : 0);

/** What a side loses for good when `line` answers `wrong`. null: less than two pawns. */
function lossIn(wrong: MoveResult, line: MoveResult[]): Why | null {
  const [answer, next] = line;
  const { at, kept } = gainOf(line, answer.color);
  const net = kept - valueOf(wrong);
  if (at < 0 || net < WORTH) return null;
  const upTo = line.slice(0, at + 1);
  if (upTo.some(({ color, promotion }) => color === answer.color && promotion)) {
    return { kind: 'promotes' };
  }
  const { captured } = answer;
  const isRetaken = !!next?.captured && next.to === answer.to;
  if (captured && captured !== 'p' && (at === 0 || !isRetaken)) {
    return { kind: 'takes', piece: captured };
  }
  const piece = spoilsOf([wrong, ...upTo], answer.color);
  if (piece === null) return null;
  const isWhole = piece && (PIECE_VALUE[piece] <= net + 1 || (piece === 'q' && net >= 4));
  return isWhole ? { kind: 'loses', piece } : { kind: 'material' };
}

/** `line`: the best answer to the wrong move and how it goes on. `prize`: what was to be won. */
export function whyWrong(
  wrong: MoveResult,
  line: MoveResult[],
  goal: MistakeGoal,
  prize: Prize | null,
): Why {
  const [answer, next, then] = line;
  if (answer.isCheckmate) return { kind: 'mate' };
  if (line.some(({ color, isCheckmate }) => isCheckmate && color === answer.color)) {
    return { kind: 'mate-soon' };
  }
  // The piece that was to be saved is taken, whatever else happens.
  if (goal.kind === 'save' && answer.captured && valueOf(answer) - valueOf(wrong) >= WORTH) {
    const stands = wrong.from === goal.square ? wrong.to : goal.square;
    if (answer.to === stands) return { kind: 'takes', piece: answer.captured };
  }
  const loss = lossIn(wrong, line);
  if (loss) return loss;
  if (goal.kind === 'mate') return { kind: 'no-mate' };
  const isWin = !['save', 'stop-mate', 'promote'].includes(goal.kind);
  if (isWin && prize && wrong.to !== prize.square) {
    return { kind: answer.from === prize.square ? 'leaves' : 'stays', piece: prize.piece };
  }
  if (answer.captured) {
    const isEven = (one: MoveResult, two?: MoveResult) =>
      two?.to === one.to && !!two.captured && Math.abs(valueOf(one) - valueOf(two)) <= 1;
    if (isEven(answer, next) && then) return { kind: 'after-trade', move: then };
    if (isEven(wrong, answer)) return { kind: 'trade' };
  }
  if (answer.isCheck) return { kind: 'check' };
  return { kind: 'quiet', isWin };
}
