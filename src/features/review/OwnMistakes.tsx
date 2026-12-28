// At the end of a review: the learner's mistakes in this game as puzzles. They are worked out while
// the report is read, which takes a second or two, and nothing waits for them. Where nobody knows
// which side was the learner's, that is asked: the mistakes of the other one are not theirs.
import { Target } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import type { Color, ParsedGame } from '@/chess';
import type { EnginePool } from '@/engine';
import { useI18n } from '@/i18n/react';
import { localePath } from '@/lib/paths';
import { useNow } from '@/lib/useNow';
import { lookAt, wasLookedAt } from '@/mistakes/look';
import { todayOf } from '@/mistakes/plan';
import type { GameReview } from '@/review';
import { playedAt } from '@/games';
import { areMistakesKept, useMistakes } from '@/storage';
import type { StoredGame } from '@/storage';
import { Button, LinkButton, Spinner } from '@/ui';
import styles from './OwnMistakes.module.css';

/**
 * Works out the puzzles of a game that was not looked at yet. It belongs to the report and not to its
 * summary: it goes on while the learner walks through the moves. Returns whether it has failed.
 */
export function useLookForMistakes(
  { id, pgn, createdAt }: StoredGame,
  parsed: ParsedGame,
  review: GameReview,
  learner: Color | null,
  pool: EnginePool,
): boolean {
  const [hasFailed, setHasFailed] = useState(false);
  useEffect(() => {
    if (!learner || wasLookedAt(id, learner)) return;
    const stopper = new AbortController();
    const at = playedAt(pgn) ?? createdAt;
    lookAt({ id, side: learner, at }, parsed, review, pool, stopper.signal).catch(() => {
      if (!stopper.signal.aborted) setHasFailed(true);
    });
    return () => stopper.abort();
  }, [learner, id, pgn, createdAt, parsed, review, pool]);
  return hasFailed;
}

/** The puzzles from the learner's mistakes in a game that wait today, and where they are solved. */
export function useWaiting(game: string, learner: Color | null) {
  const { lang } = useI18n();
  const now = useNow();
  const { rows } = useMistakes();
  const isDone = learner !== null && wasLookedAt(game, learner);
  return {
    count: isDone ? todayOf(rows, now, { game }).waiting : 0,
    href: `${localePath(lang, 'puzzles')}?theme=mistakes&game=${encodeURIComponent(game)}`,
    /** Whether they are worked out. */
    isDone,
  };
}

/** Whoever goes through the key moments with quick presses is not to leave the page with the last. */
const NOT_BEFORE = 600;

/** The way to the puzzles after the last key moment, in the place of the button that led there. */
export function SolveMistakes({ count, href, variant }: SolveMistakesProps) {
  const { t } = useI18n();
  const link = useRef<HTMLAnchorElement>(null);
  const since = useRef(0);
  useEffect(() => {
    since.current = performance.now();
    // The button that was pressed is gone: the keyboard goes on from here.
    if (document.activeElement === document.body) link.current?.focus({ preventScroll: true });
  }, []);
  return (
    <LinkButton
      ref={link}
      fullWidth
      variant={variant}
      icon={<Target />}
      href={href}
      onClick={(event) => {
        if (performance.now() - since.current < NOT_BEFORE) event.preventDefault();
      }}
    >
      {t.mistakes.review.solve(count)}
    </LinkButton>
  );
}

export interface SolveMistakesProps {
  count: number;
  href: string;
  variant: 'primary' | 'secondary';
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
  const { t } = useI18n();
  const words = t.mistakes.review;
  const { rows } = useMistakes();
  const { count, href, isDone } = useWaiting(game, learner);

  // Who has pressed the wrong button can still say so.
  const [hasSaid, setHasSaid] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  function say(side: Color) {
    setHasSaid(true);
    // The button that was pressed goes: the keyboard stays where the answer comes.
    box.current?.focus({ preventScroll: true });
    onSide(side);
  }

  // Without storage the page of the puzzles would know nothing of them.
  if (hasFailed || !areMistakesKept()) return null;
  const own = rows.filter((row) => !row.away && row.games.some(([id]) => id === game));
  const other = learner === 'w' ? 'b' : 'w';
  return (
    <div className={styles.own} data-testid="own-mistakes" ref={box} tabIndex={-1}>
      {!learner && (
        <>
          <p id="whose-mistakes">{words.whose}</p>
          <div className={styles.sides} role="group" aria-labelledby="whose-mistakes">
            {(['w', 'b'] as const).map((side) => (
              <Button key={side} size="sm" onClick={() => say(side)}>
                {words.side[side]}
              </Button>
            ))}
          </div>
        </>
      )}
      <div className={styles.found} role="status">
        {learner && !isDone && <Spinner size={18} label={words.looking} />}
        {count > 0 && (
          <LinkButton variant="primary" icon={<Target />} href={href}>
            {words.solve(count)}
          </LinkButton>
        )}
        {isDone && count === 0 && <p>{own.length > 0 ? words.later : words.none}</p>}
        {learner && hasSaid && (
          <Button size="sm" variant="ghost" onClick={() => say(other)}>
            {words.otherSide[other]}
          </Button>
        )}
      </div>
    </div>
  );
}
