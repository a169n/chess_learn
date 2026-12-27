// The badge of a level, our own drawing: a shield in two halves with the number on it. Golden
// for the level the learner has, grey for the one that comes next. It is decoration: what it
// says is written beside it for screen readers. At a new level it turns over and shows the number
// on its other side.
import { useLayoutEffect, useRef } from 'react';
import { cx } from '@/lib/cx';
import { EASE, hurry, play } from '@/ui';
import styles from './LevelBadge.module.css';
import { untilOvertaken } from './overtake';

/** The size of the figures, by how many there are. */
const FIGURES = [0, 21, 18, 14];

export interface LevelBadgeProps {
  level: number;
  isNext?: boolean;
  /** False until the learner's figures have been read: what comes with them is no news. */
  isKnown: boolean;
  /** How long it waits until it turns over, in ms. */
  turnsAfter: number;
}

const HALF_TURN = 150;
const turned = (degrees: number) => ({ transform: `perspective(180px) rotateY(${degrees}deg)` });

export function LevelBadge({ level, isNext = false, isKnown, turnsAfter }: LevelBadgeProps) {
  const text = String(level);
  const badge = useRef<SVGSVGElement>(null);
  const figures = useRef<SVGTextElement>(null);
  const before = useRef<number | null>(null);
  useLayoutEffect(() => {
    const last = before.current;
    before.current = isKnown ? level : null;
    if (!isKnown || last === null || level <= last) return;
    const away = play(badge.current, [turned(0), turned(90)], {
      duration: HALF_TURN,
      delay: turnsAfter,
      easing: 'ease-in',
    });
    if (!away) return;
    // The new number stands there already; until the shield shows its edge it is the old one.
    const show = (number: number) => {
      const letters = figures.current?.firstChild;
      if (letters) letters.nodeValue = String(number);
    };
    show(last);
    let isHurried = false;
    let back: Animation | null = null;
    const forget = untilOvertaken(() => {
      isHurried = true;
      hurry(away, 70);
      hurry(back);
    });
    away.onfinish = () => {
      show(level);
      back = play(badge.current, [turned(-90), turned(0)], {
        duration: isHurried ? 110 : 260,
        easing: EASE.settle,
      });
    };
    return () => {
      forget();
      away.onfinish = null;
      away.cancel();
      show(before.current ?? level);
    };
  }, [level, isKnown, turnsAfter]);
  return (
    <svg
      ref={badge}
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
        ref={figures}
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
