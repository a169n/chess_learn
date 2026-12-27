// The engines at work on a game: how far they are, and the button that stops them. The work
// begins when this is shown and is stopped when it goes away, whatever the reason.
import { useEffect, useEffectEvent, useState } from 'react';
import { loadOpeningBook } from '@/chess';
import { engineRuns, isAbortError } from '@/engine';
import type { EnginePool } from '@/engine';
import { useI18n } from '@/i18n/react';
import { classifyGame, evaluateGame, loadEvals, saveEvals } from '@/review';
import type { GameReview } from '@/review';
import { Button, Card, ProgressBar } from '@/ui';
import type { OpenGame } from './ReviewPage';
import { usePlayers } from './usePlayers';
import styles from './Running.module.css';

export interface RunningProps {
  game: OpenGame;
  depth: number;
  pool: EnginePool;
  onDone: (review: GameReview) => void;
  onCancel: () => void;
}

/** How long a finished analysis waits for the names of the openings, in milliseconds. */
const BOOK_PATIENCE = 5000;

const later = (ms: number) => new Promise<null>((resolve) => setTimeout(resolve, ms, null));

export function Running({ game, depth, pool, onDone, onCancel }: RunningProps) {
  const { t } = useI18n();
  const words = t.review.running;
  const { players } = usePlayers(game.stored);
  // null while it is not known yet whether there is anything to do: the game may be cached.
  const [progress, setProgress] = useState<{ done: number; total: number } | null>(null);
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(1);

  const finish = useEffectEvent(onDone);
  useEffect(() => {
    const stopper = new AbortController();
    const { signal } = stopper;
    const work = async () => {
      // Without the book there is no opening name and no theory; the review is still right.
      const book = loadOpeningBook().catch(() => null);
      let evals = await loadEvals(game.parsed, depth);
      if (signal.aborted) return;
      if (!evals) {
        evals = await evaluateGame(game.parsed, pool, {
          depth,
          signal,
          onProgress: (done, total) => {
            if (!signal.aborted) setProgress({ done, total });
          },
        });
        void saveEvals(game.parsed, depth, evals);
        // Each engine holds much memory; "Try again" starts one of them when it is used.
        pool.terminate();
      }
      const opened = await Promise.race([book, later(BOOK_PATIENCE)]);
      if (!signal.aborted) finish(classifyGame(game.parsed, evals, opened));
    };
    work().catch((error: unknown) => {
      if (signal.aborted || isAbortError(error)) return;
      pool.terminate(); // Another attempt begins with new engines, whatever ailed these.
      setFailed(true);
    });
    return () => stopper.abort();
  }, [game, depth, pool, attempt]);

  function retry() {
    setFailed(false);
    setProgress(null);
    setAttempt((n) => n + 1);
  }

  return (
    <div className="container narrow">
      <Card>
        <div className={styles.running} data-waiting={progress || failed ? undefined : ''}>
          <h1 className={styles.title} tabIndex={-1}>
            {words.title}
          </h1>
          <p className={styles.players}>{players}</p>
          {failed ? (
            <p role="alert">{engineRuns() ? words.failed : t.common.oldBrowser}</p>
          ) : (
            <>
              <ProgressBar
                value={progress ? progress.done / Math.max(1, progress.total) : 0}
                label={
                  progress
                    ? words.progress(Math.min(progress.done + 1, progress.total), progress.total)
                    : t.common.loading
                }
              />
              <p className={styles.note}>{words.note}</p>
            </>
          )}
          <div className={styles.actions}>
            {failed && (
              <Button variant="primary" onClick={retry}>
                {t.common.actions.retry}
              </Button>
            )}
            <Button onClick={onCancel}>{t.common.actions.cancel}</Button>
          </div>
        </div>
      </Card>
    </div>
  );
}
