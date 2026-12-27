// The badge of a review label: a disc in the colour of the label with a white sign on it, and
// a cut gem for a brilliant move.
// It stands beside a move in a move list, in the corner of a square of the board, and
// wherever else a screen speaks of a label.
import { useId } from 'react';
import type { CSSProperties } from 'react';
import { LABELS, type Label } from '@/chess';
import { useI18n } from '@/i18n/react';
import styles from './LabelBadge.module.css';
import { SignPaths } from './SignPaths';
import { GEM_MARKS, LABEL_SIGNS } from './signs';

export interface LabelBadgeProps {
  label: Label;
  /**
   * The diameter in pixels. Without it the badge is 20 px wide, or as wide as the custom
   * property `--badge-size` says on an element round it: that is how a square of the
   * board gives its badge a size that grows with the board.
   */
  size?: number;
  /** The gem of a brilliant move gleams once when it appears (not with reduced motion). */
  gleams?: boolean;
}

/** The outline of a cut stone seen from the side: table, crown, girdle and pavilion. */
const GEM = 'M6 2.3h12L23 9 12 22.7 1 9z';

/**
 * The mark of a brilliant move, our own drawing: a cut gem with the two exclamation marks of
 * chess notation on it. It is a shape of its own among the round marks.
 */
function Gem({ color, gleams }: { color: string; gleams: boolean }) {
  const clip = useId();
  return (
    <svg className={styles.gem} viewBox="0 0 24 24" aria-hidden="true">
      <path d={GEM} fill={color} stroke={color} strokeWidth="0.8" strokeLinejoin="round" />
      <g fill="#fff">
        <path d="M6 2.3h12L16.4 9H7.6z" opacity="0.2" />
        <path d="M1 9h6.6L12 22.7z" opacity="0.13" />
      </g>
      <path d="M23 9h-6.6L12 22.7z" fill="#00594f" opacity="0.22" />
      <path d={GEM_MARKS} fill="#fff" />
      {gleams && (
        <>
          <clipPath id={clip}>
            <path d={GEM} />
          </clipPath>
          <g clipPath={`url(#${clip})`}>
            <path className={styles.gleam} d="M-9 -2h4.5l-7 28h-4.5z" fill="#fff" />
          </g>
        </>
      )}
    </svg>
  );
}

/**
 * A round badge for a label. The name of the label, in the language of the page, is its
 * name for screen readers.
 */
export function LabelBadge({ label, size, gleams = false }: LabelBadgeProps) {
  const { t } = useI18n();
  const { color } = LABELS[label];
  const style: CSSProperties = label === 'superb' ? {} : { backgroundColor: color };
  if (size !== undefined) (style as Record<string, string>)['--badge-size'] = `${size}px`;

  return (
    <span
      className={styles.badge}
      role="img"
      aria-label={t.board.labels[label]}
      data-shape={label === 'superb' ? 'gem' : undefined}
      style={style}
    >
      {label === 'superb' ? (
        <Gem color={color} gleams={gleams} />
      ) : (
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <SignPaths sign={LABEL_SIGNS[label]} />
        </svg>
      )}
    </span>
  );
}
