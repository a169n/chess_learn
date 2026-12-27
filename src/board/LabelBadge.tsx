// The badge of a review label: a disc in the colour of the label with its glyph on it, and a
// cut gem for a brilliant move.
// It stands beside a move in a move list, in the corner of a square of the board, and
// wherever else a screen speaks of a label.
import { BookOpen } from 'lucide-react';
import { useId } from 'react';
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
  /** The gem of a brilliant move gleams once when it appears (not with reduced motion). */
  gleams?: boolean;
}

/** The outline of a cut stone seen from the side: table, crown, girdle and pavilion. */
const GEM = 'M6.6 2.5h10.800L22.700 9 12 22.300 1.300 9z';

/**
 * The mark of a brilliant move, our own drawing: a cut gem with the two exclamation marks of
 * chess notation on it. It is a shape of its own among the round marks.
 */
function Gem({ color, gleams }: { color: string; gleams: boolean }) {
  const clip = useId();
  return (
    <svg className={styles.gem} viewBox="0 0 24 24" aria-hidden="true">
      <path className={styles.rim} d={GEM} />
      <path d={GEM} fill={color} />
      <g fill="#fff">
        <path d="M6.600 2.500h10.800L15.800 9H8.200z" opacity="0.42" />
        <path d="M6.600 2.500L8.200 9H1.300z" opacity="0.18" />
        <path d="M1.300 9h6.900L12 22.300z" opacity="0.3" />
      </g>
      <path d="M22.700 9h-6.900L12 22.300z" fill="#0b3f39" opacity="0.28" />
      <g fill="#10201e">
        <path d="M7.800 4.300h3.100l-.6 7.900H8.400z" />
        <path d="M13.100 4.300h3.100l-.6 7.900h-1.900z" />
        <circle cx="9.350" cy="14.500" r="1.550" />
        <circle cx="14.650" cy="14.500" r="1.550" />
      </g>
      {gleams && (
        <>
          <clipPath id={clip}>
            <path d={GEM} />
          </clipPath>
          <g clipPath={`url(#${clip})`}>
            <path className={styles.gleam} d="M-9 -2h4.500l-7 28h-4.500z" fill="#fff" />
          </g>
        </>
      )}
    </svg>
  );
}

/**
 * A round badge for a label. The name of the label, in the language of the page, is its
 * name for screen readers, so the glyph itself is never read out.
 */
export function LabelBadge({ label, size, gleams = false }: LabelBadgeProps) {
  const { t } = useI18n();
  const { glyph, color } = LABELS[label];
  // Dark on every disc but the red one: white is lost on the yellow and the green ones.
  const ink = label === 'blunder' ? '#fff' : '#1c1b19';
  const isGem = label === 'superb';
  const style: CSSProperties = isGem ? {} : { backgroundColor: color, color: ink };
  if (size !== undefined) (style as Record<string, string>)['--badge-size'] = `${size}px`;

  return (
    <span
      className={styles.badge}
      role="img"
      aria-label={t.board.labels[label]}
      data-shape={isGem ? 'gem' : undefined}
      style={style}
    >
      {isGem ? (
        <Gem color={color} gleams={gleams} />
      ) : // The glyph of `theory` is the word "book": there is no character for it.
      glyph === 'book' ? (
        <BookOpen aria-hidden="true" />
      ) : (
        glyph
      )}
    </span>
  );
}
