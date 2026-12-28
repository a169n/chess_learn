// The search for mistakes, for the life of the page: it goes on while its puzzles are solved, and
// stops when the page is left. The review comes with it, so it is loaded when it is needed first.
import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from 'react';
import type { EnginePool } from '@/engine';
import type { Collector, Progress } from '@/mistakes/progress';
import { progressBefore } from '@/mistakes/rest';

type Loaded = typeof import('@/mistakes/collect');

export interface Collecting {
  progress: Progress;
  /** null until it is there. */
  collector: Collector | null;
  /** How many games of this browser can be looked at. */
  countHere: Loaded['gamesHere'] | null;
  /** It could not be loaded; `load` tries again. */
  hasFailed: boolean;
  load: () => void;
}

const never = () => () => {};

export function useCollector(pool: EnginePool): Collecting {
  const [parts, setParts] = useState<{ collector: Collector; countHere: Loaded['gamesHere'] }>();
  const [hasFailed, setHasFailed] = useState(false);
  const [before] = useState(progressBefore);
  const loading = useRef<Promise<void> | null>(null);
  const load = useCallback(() => {
    setHasFailed(false);
    loading.current ??= import('@/mistakes/collect').then(
      ({ createCollector, gamesHere }) => {
        setParts({ collector: createCollector({ pool }), countHere: gamesHere });
      },
      () => {
        loading.current = null;
        setHasFailed(true);
      },
    );
  }, [pool]);
  const collector = parts?.collector ?? null;
  useEffect(() => () => collector?.stop(), [collector]);
  const progress = useSyncExternalStore(
    collector?.subscribe ?? never,
    collector?.getState ?? (() => before),
  );
  return { progress, collector, countHere: parts?.countHere ?? null, hasFailed, load };
}
