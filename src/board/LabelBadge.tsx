// The badge of a review label: a disc in the colour of the label with its glyph on it.
// It stands beside a move in a move list, in the corner of a square of the board, and
// wherever else a screen speaks of a label.
import { BookOpen } from 'lucide-react';
import type { CSSProperties } from 'react';
import { LABELS, type Label } from '@/chess';
import { useI18n } from '@/i18n/react';
import styles from './LabelBadge.module.css';

export interface LabelBadgeProps {
  label: Label;
  /**
   * The diameter in pixels. Without it the badge is 20 px wide, or as wide as the custom
   * property `--badge-size` says on an element round it: that is how a square of the
   * board gives its badge a size that grows with the board.
   */
  size?: number;
}

/**
 * A round badge for a label. The name of the label, in the language of the page, is its
 * name for screen readers, so the glyph itself is never read out.
 */
export function LabelBadge({ label, size }: LabelBadgeProps) {
  const { t } = useI18n();
  const { glyph, color } = LABELS[label];
  // Dark on every disc but the red one: white is lost on the yellow and the green ones.
  const ink = label === 'blunder' ? '#fff' : '#1c1b19';
  const style: CSSProperties = { backgroundColor: color, color: ink };
  if (size !== undefined) (style as Record<string, string>)['--badge-size'] = `${size}px`;

  return (
    <span className={styles.badge} role="img" aria-label={t.board.labels[label]} style={style}>
      {/* The glyph of `theory` is the word "book": there is no character for it. */}
      {glyph === 'book' ? <BookOpen aria-hidden="true" /> : glyph}
    </span>
  );
}
