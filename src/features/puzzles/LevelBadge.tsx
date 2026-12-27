// The badge of a level, our own drawing: a shield in two halves with the number on it. Golden
// for the level the learner has, grey for the one that comes next. It is decoration: what it
// says is written beside it for screen readers.
import { cx } from '@/lib/cx';
import styles from './LevelBadge.module.css';

/** The size of the figures, by how many there are. */
const FIGURES = [0, 21, 18, 14];

export function LevelBadge({ level, isNext = false }: { level: number; isNext?: boolean }) {
  const text = String(level);
  return (
    <svg
      className={cx(styles.badge, isNext && styles.next)}
      viewBox="0 0 40 44"
      aria-hidden="true"
      focusable="false"
    >
      <path
        className={styles.edge}
        d="M20 1C14 5 8 6.5 2.5 6.5 2 21 5 34 20 43 35 34 38 21 37.5 6.5 32 6.5 26 5 20 1z"
      />
      <path className={styles.light} d="M20 5.500C15 8.5 10.5 9.7 6.3 10 6.2 21 9 31 20 38.300z" />
      <path
        className={styles.dark}
        d="M20 5.500C25 8.5 29.5 9.7 33.7 10 33.8 21 31 31 20 38.300z"
      />
      <text
        className={styles.figures}
        x="20"
        y="21.5"
        fontSize={FIGURES[Math.min(text.length, 3)]}
        textAnchor="middle"
        dominantBaseline="central"
      >
        {text}
      </text>
    </svg>
  );
}
