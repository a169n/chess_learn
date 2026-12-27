// At the end of a review: the learner's mistakes in this game as puzzles. They are worked out while
// the report is read, which takes a second or two, and nothing waits for them. Where nobody knows
// which side was the learner's, that is asked: the mistakes of the other one are not theirs.
import { Target } from 'lucide-react';
import { useEffect, useState } from 'react';
import type { Color } from '@/chess';
import type { EnginePool } from '@/engine';
import { useI18n } from '@/i18n/react';
import { localePath } from '@/lib/paths';
import { useNow } from '@/lib/useNow';
import { lookAt, wasLookedAt } from '@/mistakes/look';
import { todayOf } from '@/mistakes/plan';
import type { GameReview } from '@/review';
import { playedAt } from '@/games';
import { areMistakesKept, useMistakes } from '@/storage';
import { Button, LinkButton, Spinner } from '@/ui';
import styles from './OwnMistakes.module.css';
import type { OpenGame } from './ReviewPage';

/**
 * Works out the puzzles of a game that was not looked at yet. It belongs to the report and not to its
 * summary: it goes on while the learner walks through the moves. Returns whether it has failed.
 */
export function useLookForMistakes(
  { stored, parsed }: OpenGame,
  review: GameReview,
  learner: Color | null,
  pool: EnginePool,
): boolean {
  const [hasFailed, setHasFailed] = useState(false);
  useEffect(() => {
    if (!learner || wasLookedAt(stored.id, learner)) return;
    const stopper = new AbortController();
    const at = playedAt(stored.pgn) ?? stored.createdAt;
    lookAt({ id: stored.id, side: learner, at }, parsed, review, pool, stopper.signal).catch(() => {
      if (!stopper.signal.aborted) setHasFailed(true);
    });
    return () => stopper.abort();
  }, [learner, stored.id, stored.pgn, stored.createdAt, parsed, review, pool]);
  return hasFailed;
}

export interface OwnMistakesProps {
  /** The id of the game. */
  game: string;
  /** The learner's side, where it is known. */
  learner: Color | null;
  /** The engine did not run: then there is nothing to say. */
  hasFailed: boolean;
  onSide: (side: Color) => void;
}

export function OwnMistakes({ game, learner, hasFailed, onSide }: OwnMistakesProps) {
  const { lang, t } = useI18n();
  const words = t.mistakes.review;
  const now = useNow();
  const { rows } = useMistakes();

  // Without storage the page of the puzzles would know nothing of them.
  if (hasFailed || !areMistakesKept()) return null;
  if (!learner) {
    return (
      <div className={styles.own} data-testid="own-mistakes">
        <p id="whose-mistakes">{words.whose}</p>
        <div className={styles.sides} role="group" aria-labelledby="whose-mistakes">
          {(['w', 'b'] as const).map((side) => (
            <Button key={side} size="sm" onClick={() => onSide(side)}>
              {words.side[side]}
            </Button>
          ))}
        </div>
      </div>
    );
  }
  const own = rows.filter((row) => !row.away && row.games.some(([id]) => id === game));
  const { waiting } = todayOf(rows, now, { game });
  const isDone = wasLookedAt(game, learner);
  return (
    <div className={styles.own} data-testid="own-mistakes" role="status">
      {!isDone && <Spinner size={18} label={words.looking} />}
      {isDone && waiting > 0 && (
        <LinkButton
          variant="primary"
          icon={<Target />}
          href={`${localePath(lang, 'puzzles')}?theme=mistakes&game=${encodeURIComponent(game)}`}
        >
          {words.solve(waiting)}
        </LinkButton>
      )}
      {isDone && waiting === 0 && <p>{own.length > 0 ? words.later : words.none}</p>}
    </div>
  );
}
