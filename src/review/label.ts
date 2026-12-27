// Which label a move gets. The rules are those of the design (section 5.4), in this order:
// the first that holds decides.
import type { Label } from '@/chess';

/** What the label of a move depends on. Chances of winning are the mover's, 0 to 100. */
export interface MoveFigures {
  /** The position after the move is in the opening book, and so was every one before it. */
  inTheory: boolean;
  /** How many legal moves there were. */
  legalMoves: number;
  /** The move is the engine's first choice. */
  isFirstChoice: boolean;
  winBefore: number;
  winAfter: number;
  /** How much better the engine's first line is than its second. null without a second line. */
  leadOverSecond: number | null;
  /** The move takes on the square where the opponent has just taken. */
  isRecapture: boolean;
  /** Whether the move is a sacrifice. Asked only when the answer matters: it takes some time. */
  givesUpMaterial: () => boolean;
}

/** Above this chance of winning no move is praised for being hard to find. */
const WON = 97;

export function labelOf(move: MoveFigures): Label {
  const { winBefore, winAfter, isFirstChoice, leadOverSecond } = move;
  const loss = winBefore - winAfter;
  if (move.inTheory) return 'theory';
  if (move.legalMoves === 1) return 'forced';
  if (loss <= 2 && winAfter >= 50 && winBefore <= WON && move.givesUpMaterial()) return 'superb';
  if (
    isFirstChoice &&
    leadOverSecond !== null &&
    leadOverSecond >= 10 &&
    !move.isRecapture &&
    winBefore <= WON
  ) {
    return 'strong';
  }
  if (isFirstChoice || loss <= 0.5) return 'best';
  if (loss <= 2) return 'excellent';
  if (loss <= 5) return 'good';
  if (loss <= 10) return 'inaccuracy';
  if (winBefore >= 60 && winAfter >= 40) return 'missed';
  return loss <= 20 ? 'mistake' : 'blunder';
}
