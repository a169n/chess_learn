// Tai, looking out from behind an edge: the buttons under a board, a card, the foot of a window.
// Whoever shows it says with `--seen` how much of Tai stands above the edge, and gives the place:
// Tai stands at the right end of the nearest positioned element, on its lower edge. Nothing has to
// make room, and no press ends at Tai.
import { type Ref, useRef } from 'react';
import { cx } from '@/lib/cx';
import styles from './PeekingTai.module.css';
import { Tai, type TaiCues, type TaiProps } from './Tai';
import type { Feeling } from './taiFeelings';
import { type Glance, useTaiMoment } from './useTaiMoment';

export interface PeekingTaiProps extends Pick<TaiProps, 'mood' | 'facesLeft' | 'className'> {
  life: Ref<TaiCues>;
  /** For a screen that sets `data-away` on it where there is no room for Tai at the moment. */
  ref?: Ref<HTMLDivElement>;
  'data-testid'?: string;
}

/** For a screen that says with `useTaiMoment` what happens. */
export function PeekingTai({ className, ref, 'data-testid': testId, ...tai }: PeekingTaiProps) {
  return (
    <div
      ref={ref}
      className={cx(styles.peeking, className)}
      data-testid={testId}
      aria-hidden="true"
    >
      <div className={styles.window}>
        <Tai {...tai} />
      </div>
    </div>
  );
}

export interface ComingTaiProps extends Omit<PeekingTaiProps, 'life' | 'ref'> {
  feeling: Feeling;
  /** false: it was like this when the page was opened, and Tai is only there. */
  isNews?: boolean;
  /** What Tai looks at. */
  words: () => Element | null;
  /** A square to look at first, on the board of the page. */
  square?: string | null;
}

const board = () => document.querySelector('[data-testid="board"]');

/** For a Tai who comes with one thing to feel, and stays as long as that is on the page. */
export function ComingTai({ feeling, isNews = true, words, square, ...rest }: ComingTaiProps) {
  const tai = useRef<TaiCues>(null);
  const glances = (): Glance[] =>
    square
      ? [
          { at: { square }, after: 0 },
          { at: 'words', after: 700 },
        ]
      : [{ at: 'words', after: 0 }];
  useTaiMoment(tai, { key: 'comes', feeling, isNews, glances }, { words, board });
  return <PeekingTai {...rest} life={tai} />;
}
