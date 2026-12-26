// The evaluation bar: a narrow bar beside the board, white from White's end for as much
// of its height as White's chance of winning, with the evaluation written at the end of
// the side that is better.
import { formatScore, scoreWinPercent, type Score } from '@/engine';
import { useI18n } from '@/i18n/react';
import styles from './EvalBar.module.css';

export interface EvalBarProps {
  /**
   * The evaluation from White's side, as the lines of `useAnalysis` have it
   * (`analysis.lines[0]?.score`). null while there is none: the bar then stands at the
   * middle and shows no number.
   */
  score: Score | null;
  /** The side at the bottom of the board, where that side's part of the bar is. Default `white`. */
  orientation?: 'white' | 'black';
}

/**
 * The bar is as tall as the box it is put in and takes its width from itself: the
 * `evalBar` slot of `BoardLayout` makes it as tall as the board. The white part slides to
 * its new height when the evaluation changes.
 */
export function EvalBar({ score, orientation = 'white' }: EvalBarProps) {
  const { t } = useI18n();
  const share = score ? scoreWinPercent(score) : 50;
  const text = score ? formatScore(score) : '';

  return (
    <div
      className={styles.bar}
      role="img"
      aria-label={text ? `${t.board.evaluation}: ${text}` : t.board.evaluation}
      data-orientation={orientation}
    >
      <div className={styles.white} data-part="white" style={{ height: `${share}%` }} />
      {text && (
        // The number stands at the end of the side that is better, on that side's colour.
        <span className={styles.number} data-side={share >= 50 ? 'white' : 'black'}>
          {text}
        </span>
      )}
    </div>
  );
}
