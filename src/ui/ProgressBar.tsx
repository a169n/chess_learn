import { useId } from 'react';
import styles from './ProgressBar.module.css';

export interface ProgressBarProps {
  /** How much is done, from 0 to 1. */
  value: number;
  /** Shown above the bar, for example "Analysing position 23 of 80". */
  label?: string;
}

/** A horizontal bar that fills as work gets done. */
export function ProgressBar({ value, label }: ProgressBarProps) {
  const labelId = useId();
  const percent = Number.isFinite(value) ? Math.round(Math.min(1, Math.max(0, value)) * 100) : 0;

  return (
    <div className={styles.progress}>
      {label ? (
        <span id={labelId} className={styles.label}>
          {label}
        </span>
      ) : null}
      <div
        role="progressbar"
        aria-labelledby={label ? labelId : undefined}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={percent}
        className={styles.track}
      >
        <div className={styles.fill} style={{ width: `${percent}%` }} />
      </div>
    </div>
  );
}
