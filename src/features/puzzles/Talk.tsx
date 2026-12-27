// Tai, the coach, and what Tai says: whose move it is and what there is to do, and then how it went.
// The bubble keeps its height whatever stands in it, so that the board under it never moves.
import { Check, Eye, LoaderCircle, Trophy, X } from 'lucide-react';
import type { Ref } from 'react';
import { useI18n } from '@/i18n/react';
import { cx } from '@/lib/cx';
import { rankImage } from '@/lib/ranks';
import { Tai } from '@/ui';
import { type StatusText, moodOf } from './statusText';
import styles from './Talk.module.css';

/** '+16', '−3' with a real minus sign, '0'. */
function signed(change: number): string {
  if (change === 0) return '0';
  return change > 0 ? `+${change}` : `\u2212${-change}`;
}

export interface TalkProps {
  said: StatusText;
  /** By how much the rating has moved, or null when there is nothing to tell. */
  change: number | null;
  /** The heading in the bubble: it takes the focus where no button can. */
  headingRef: Ref<HTMLParagraphElement>;
}

export function Talk({ said, change, headingRef }: TalkProps) {
  const { t } = useI18n();
  return (
    <div className={styles.talk}>
      <Tai mood={moodOf(said)} className={styles.tai} />
      <div className={cx(styles.bubble, styles[said.tone])} role="status" data-testid="status">
        <span className="visually-hidden">{t.brand.says} </span>
        {said.rank ? (
          <img className={styles.rank} src={rankImage(said.rank)} alt="" width="28" height="28" />
        ) : (
          <Sign sign={said.sign} />
        )}
        <p className={styles.title} ref={headingRef} tabIndex={-1}>
          {said.title}
        </p>
        {change !== null && (
          <p
            className={cx(styles.change, change > 0 && styles.up, change < 0 && styles.down)}
            data-testid="change"
          >
            <span className="visually-hidden">{t.puzzles.stats.change} </span>
            {signed(change)}
          </p>
        )}
        {said.text && <p className={styles.text}>{said.text}</p>}
      </div>
    </div>
  );
}

function Sign({ sign }: { sign: StatusText['sign'] }) {
  if (sign === 'w' || sign === 'b') {
    return <span className={cx(styles.side, sign === 'b' && styles.black)} aria-hidden="true" />;
  }
  const Icon = { loading: LoaderCircle, right: Check, wrong: X, solution: Eye, none: Trophy }[sign];
  return (
    <span className={cx(styles.mark, sign === 'loading' && styles.turning)} aria-hidden="true">
      <Icon />
    </span>
  );
}
