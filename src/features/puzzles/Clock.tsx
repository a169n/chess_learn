// The clock beside the rating. It is a component of its own because it changes every second:
// nothing else on the page is drawn anew with it.
import { Clock as ClockIcon } from 'lucide-react';
import { useEffect, useSyncExternalStore } from 'react';
import { useI18n } from '@/i18n/react';
import styles from './Clock.module.css';
import { type SolverState, isOver } from './solver';
import { type Stopwatch, formatTime } from './stopwatch';

/** Whether time counts: from the learner's first turn until the puzzle has its result. */
function isTimed(solver: SolverState): boolean {
  return solver.result === null && solver.phase !== 'intro' && !isOver(solver);
}

export interface ClockProps {
  watch: Stopwatch;
  solver: SolverState | null;
}

export function Clock({ watch, solver }: ClockProps) {
  const { t } = useI18n();
  const seconds = useSyncExternalStore(watch.subscribe, watch.seconds);
  const puzzle = solver?.puzzle ?? null;
  const timed = solver !== null && isTimed(solver);

  useEffect(() => {
    watch.time(puzzle);
    const sync = () => watch.run(timed && document.visibilityState !== 'hidden');
    sync();
    document.addEventListener('visibilitychange', sync);
    return () => {
      document.removeEventListener('visibilitychange', sync);
      // The list of themes is open, or the page is being left: the puzzle waits.
      watch.run(false);
    };
  }, [watch, puzzle, timed]);

  // role="timer" is not read out while it changes.
  return (
    <p className={styles.clock} role="timer" data-testid="clock">
      <ClockIcon aria-hidden="true" />
      <span className="visually-hidden">{t.puzzles.stats.time} </span>
      {formatTime(seconds)}
    </p>
  );
}
