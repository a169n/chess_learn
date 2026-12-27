// The evaluation bar: a narrow bar beside the board, white from White's end for as much
// of its height as White's chance of winning, with the evaluation written at the end of
// the side that is better.
import { formatScore, scoreWinPercent, type Score } from '@/engine';
import { useI18n } from '@/i18n/react';
import styles from './EvalBar.module.css';

export interface EvalBarProps {
  /**
   * The evaluation from White's side, as the lines of `useAnalysis` have it
   * (`analysis.lines[0]?.score`). null while there is none (the engine is off, say): the
   * bar then keeps its place and is one flat grey without a number. Half white and half
   * black would say that the position is equal.
   *
   * A search that has just begun has no line yet. A screen that passes null for that
   * moment turns the bar grey and back with every move; keep the last score
   * until the next one is there.
   */
  score: Score | null;
  /** The side at the bottom of the board, where that side's part of the bar is. Default `white`. */
  orientation?: 'white' | 'black';
  /**
   * Who has won, when the game is over at this position (checkmate, stalemate, a draw):
   * the engine has no line there. The bar is then all the winner's, or half and half
   * for a draw, and shows the result in place of an evaluation.
   */
  result?: 'white' | 'black' | 'draw';
}

/** The result of a game as it is written everywhere, and how much of the bar is White's then. */
const RESULTS = {
  white: { text: '1-0', share: 100 },
  black: { text: '0-1', share: 0 },
  draw: { text: '½-½', share: 50 },
};

/**
 * The bar is as tall as the box it is put in and takes its width from itself: the
 * `evalBar` slot of `BoardLayout` makes it as tall as the board. The white part slides to
 * its new height when the evaluation changes.
 */
export function EvalBar({ score, orientation = 'white', result }: EvalBarProps) {
  const { t } = useI18n();
  let share = 50;
  let text = '';
  if (result) ({ share, text } = RESULTS[result]);
  else if (score) {
    share = scoreWinPercent(score);
    text = formatScore(score);
  }

  return (
    <div
      className={styles.bar}
      role="img"
      aria-label={text ? `${t.board.evaluation}: ${text}` : t.board.evaluation}
      data-orientation={orientation}
      data-idle={text ? undefined : ''}
    >
      <div className={styles.white} data-part="white" style={{ height: `${share}%` }} />
      {text && (
        // The number stands at the end of the side that is better, on that side's colour.
        <span
          className={styles.number}
          data-side={share >= 50 ? 'white' : 'black'}
          // "+12.4" and "-M12" are set a little smaller, so that they fit the bar.
          data-long={text.length > 4 || /^-M\d\d/.test(text) ? '' : undefined}
        >
          {text}
        </span>
      )}
    </div>
  );
}
