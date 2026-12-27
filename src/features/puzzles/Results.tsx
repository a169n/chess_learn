// How the learner is doing: the rating and the streak, the clock, the way to the next level,
// and in small print the other figures.
import { Flame } from 'lucide-react';
import { useI18n } from '@/i18n/react';
import { cx } from '@/lib/cx';
import { levelOf } from '@/lib/level';
import type { PuzzleProfile } from '@/storage';
import { Clock, type ClockProps } from './Clock';
import { LevelBadge } from './LevelBadge';
import styles from './Results.module.css';

export function Results({ profile, ...clock }: { profile: PuzzleProfile | null } & ClockProps) {
  const { t } = useI18n();
  const words = t.puzzles.stats;
  const { level, done, needed } = levelOf(profile?.solved ?? 0);
  const show = (value: number | undefined) => (value === undefined ? '…' : Math.round(value));

  return (
    <section className={styles.results} aria-label={words.name} data-testid="stats">
      <dl className={styles.main}>
        <div className={styles.rating}>
          <dt className="visually-hidden">{words.rating}</dt>
          <dd>{show(profile?.rating)}</dd>
        </div>
        <div className={cx(styles.streak, !profile?.streak && styles.cold)}>
          <dt className="visually-hidden">{words.streak}</dt>
          <dd>
            <Flame aria-hidden="true" />
            {show(profile?.streak)}
          </dd>
        </div>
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
          <div className={styles.fill} style={{ width: `${(100 * done) / needed}%` }} />
        </div>
        <div className={styles.next}>
          <LevelBadge level={level + 1} isNext />
        </div>
      </div>
      <dl className={styles.small}>
        <div>
          <dt>{words.solved}</dt>
          <dd>{show(profile?.solved)}</dd>
        </div>
        <div>
          <dt>{words.failed}</dt>
          <dd>{show(profile?.failed)}</dd>
        </div>
        <div>
          <dt>{words.bestStreak}</dt>
          <dd>{show(profile?.bestStreak)}</dd>
        </div>
      </dl>
    </section>
  );
}
