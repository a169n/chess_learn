// Tai, the coach, and what Tai says: whose move it is and what there is to do, and then how it went.
// The bubble keeps its height whatever stands in it, so that the board under it never moves.
import { Check, Eye, LoaderCircle, Trophy, X } from 'lucide-react';
import { type Ref, useRef } from 'react';
import { useI18n } from '@/i18n/react';
import { cx } from '@/lib/cx';
import { rankImage } from '@/lib/ranks';
import { Tai, type TaiProps } from '@/ui';
import { MoveWords } from '../review/MoveWords';
import { signed } from './figures';
import { type StatusText, moodOf } from './statusText';
import styles from './Talk.module.css';
import { useBubble } from './useBubble';

/** Tai is on the page once, and so is the clock. */
const clock = () => document.querySelector('[data-testid="clock"]');

export interface TalkProps {
  said: StatusText;
  /** By how much the rating has moved, or null when there is nothing to tell. */
  change: number | null;
  /** The heading in the bubble: it takes the focus where no button can. */
  headingRef: Ref<HTMLParagraphElement>;
  /** Solved, and at the first try. */
  isGreat: boolean;
  tai: TaiProps['life'];
}

export function Talk({ said, change, headingRef, isGreat, tai }: TalkProps) {
  const { t } = useI18n();
  const bubble = useRef<HTMLDivElement>(null);
  useBubble(bubble, said, change);
  return (
    <div className={styles.talk}>
      <Tai mood={moodOf(said)} isMuch={isGreat} clock={clock} life={tai} className={styles.tai} />
      <div
        ref={bubble}
        className={cx(styles.bubble, styles[said.tone])}
        role="status"
        data-testid="status"
      >
        <span className="visually-hidden">{t.brand.says} </span>
        {said.rank ? (
          <img
            className={styles.rank}
            src={rankImage(said.rank)}
            alt=""
            width="28"
            height="28"
            data-sign=""
          />
        ) : (
          <Sign sign={said.sign} />
        )}
        <p className={styles.title} ref={headingRef} tabIndex={-1} data-words="title">
          {said.title}
        </p>
        {change !== null && (
          <p
            className={cx(styles.change, change > 0 && styles.up, change < 0 && styles.down)}
            data-testid="change"
            data-words="change"
          >
            <span className="visually-hidden">{t.puzzles.stats.change} </span>
            {signed(change)}
          </p>
        )}
        {said.text && (
          <p className={styles.text} data-words="text">
            <MoveWords text={said.text} onLight />
          </p>
        )}
      </div>
    </div>
  );
}

function Sign({ sign }: { sign: StatusText['sign'] }) {
  if (sign === 'w' || sign === 'b') {
    return (
      <span
        className={cx(styles.side, sign === 'b' && styles.black)}
        aria-hidden="true"
        data-sign=""
      />
    );
  }
  const Icon = { loading: LoaderCircle, right: Check, wrong: X, solution: Eye, none: Trophy }[sign];
  return (
    <span
      className={cx(styles.mark, sign === 'loading' && styles.turning)}
      aria-hidden="true"
      data-sign=""
    >
      <Icon />
    </span>
  );
}
