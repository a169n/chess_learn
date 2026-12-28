// How the learner is doing: the rating and the streak, the clock, the way to the next level,
// and in small print the other figures. At the puzzle of the day the trail of the days stands where the
// streak is: that puzzle moves no streak, and a flame with a 0 beside "17 days" would only puzzle.
import { Flame } from 'lucide-react';
import { useI18n } from '@/i18n/react';
import { cx } from '@/lib/cx';
import type { Trail } from '@/lib/days';
import { levelOf } from '@/lib/level';
import type { PuzzleProfile } from '@/storage';
import { rankAtLevel } from '@/lib/ranks';
import { Clock, type ClockProps } from './Clock';
import { Print } from './day/Print';
import { AFTER_RANK, fillAt, flameSize, WHEN } from './figures';
import { LevelBadge } from './LevelBadge';
import styles from './Results.module.css';
import { useFlame, usePrint, useRating, useWay } from './useFigures';

export interface ResultsProps extends ClockProps {
  profile: PuzzleProfile | null;
  /** At the puzzle of the day; null at any other. */
  trail: Trail | null;
}

export function Results({ profile, trail, ...clock }: ResultsProps) {
  const { t } = useI18n();
  const words = t.puzzles.stats;
  const { level, done, needed } = levelOf(profile?.solved ?? 0);
  const show = (value: number | undefined) => (value === undefined ? '…' : Math.round(value));
  // The levels at both ends of the bar change with it, one after the other. The picture of a new
  // rank has its moment first.
  const wait = profile && done === 0 && rankAtLevel(level) ? AFTER_RANK : 0;
  const rating = useRating(profile && Math.round(profile.rating), wait);
  const flame = useFlame(profile && profile.streak, wait);
  const print = usePrint(trail && trail.days, wait);
  const fill = useWay(profile && level, done / needed, wait);

  return (
    <section className={styles.results} aria-label={words.name} data-testid="stats">
      <dl className={styles.main}>
        <div className={styles.rating}>
          <dt className="visually-hidden">{words.rating}</dt>
          <dd ref={rating}>{show(profile?.rating)}</dd>
        </div>
        {trail ? (
          // Of a trail that is over nothing is said, and so nothing stands here either.
          trail.days > 0 && (
            <div className={styles.trail} data-testid="trail">
              <dt className="visually-hidden">{t.day.figures.trail}</dt>
              <dd>
                <span ref={print}>
                  <Print how="c" />
                </span>
                {t.day.inDays(trail.days)}
              </dd>
            </div>
          )
        ) : (
          <div className={cx(styles.streak, !profile?.streak && styles.cold)}>
            <dt className="visually-hidden">{words.streak}</dt>
            <dd>
              <Flame
                aria-hidden="true"
                ref={flame}
                style={{ transform: `scale(${flameSize(profile?.streak ?? 0)})` }}
              />
              {show(profile?.streak)}
            </dd>
          </div>
        )}
      </dl>
      <Clock {...clock} />
      <div className={styles.way}>
        <div
          className={styles.track}
          role="progressbar"
          aria-label={words.toLevel(level + 1)}
          aria-valuemin={0}
          aria-valuemax={needed}
          aria-valuenow={done}
          aria-valuetext={words.solvedOf(done, needed)}
          data-testid="to-level"
        >
          <div className={styles.fill} ref={fill} style={{ transform: fillAt(done / needed) }} />
        </div>
        <div className={styles.next}>
          <LevelBadge
            level={level + 1}
            isNext
            isKnown={profile !== null}
            turnsAfter={WHEN.solved.shield + wait}
          />
        </div>
      </div>
      <dl className={styles.small}>
        <div>
          <dt>{words.solved}</dt>
          <dd>{show(profile?.solved)}</dd>
        </div>
        {trail && trail.best > 0 && (
          <div>
            <dt>{t.day.figures.longest}</dt>
            <dd>{t.day.inDays(trail.best)}</dd>
          </div>
        )}
        {!trail && (
          <>
            <div>
              <dt>{words.failed}</dt>
              <dd>{show(profile?.failed)}</dd>
            </div>
            <div>
              <dt>{words.bestStreak}</dt>
              <dd>{show(profile?.bestStreak)}</dd>
            </div>
          </>
        )}
      </dl>
    </section>
  );
}
