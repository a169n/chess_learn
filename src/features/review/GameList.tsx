// A list of games to choose from. Each game is one button: who played, how it ended, and
// when it was.
import { useState } from 'react';
import type { Color } from '@/chess';
import { useI18n } from '@/i18n/react';
import { outcomeFor } from '@/storage';
import type { Outcome } from '@/storage';
import { Badge, Button } from '@/ui';
import type { BadgeProps } from '@/ui';
import styles from './GameList.module.css';
import { usePlayers } from './usePlayers';

export interface GameItem {
  id: string;
  /** Empty where the name is not known. */
  white: string;
  black: string;
  whiteRating?: number;
  blackRating?: number;
  /** The side the learner had. The list then names the opponent and says who won. */
  learner: Color | null;
  /** '1-0', '0-1', '1/2-1/2' or '*'. */
  result: string;
  /** The day, the time control, where it is from: what is known, in this order. */
  details: (string | null | undefined)[];
}

const TONES: Record<Outcome, NonNullable<BadgeProps['tone']>> = {
  won: 'ok',
  lost: 'danger',
  draw: 'neutral',
  unfinished: 'neutral',
};

/** How many games are shown at first, and how many more each time. */
const PAGE = 20;

function Row({ item, onChoose }: { item: GameItem; onChoose: () => void }) {
  const words = useI18n().t.review.game;
  const names = usePlayers(item);
  const { learner, result, whiteRating, blackRating } = item;
  const outcome = learner && outcomeFor(result, learner);
  const opponent = learner === 'w' ? names.black : names.white;
  const rating = learner === 'w' ? blackRating : whiteRating;
  const known = [learner && words.as[learner], ...item.details].filter((part) => !!part);
  // A line breaks only behind a dot, never inside a date.
  const details = known.map((part) => String(part).replaceAll(' ', '\u00A0')).join('\u00A0· ');
  const ended = result === '1/2-1/2' ? '½–½' : result.replace('-', '–');

  return (
    <button type="button" className={styles.game} onClick={onChoose}>
      <span className={styles.who}>
        <span className={styles.names}>
          {learner ? opponent : names.players}
          {learner && rating !== undefined && <span className={styles.rating}> ({rating})</span>}
        </span>
        {details && <span className={styles.details}>{details}</span>}
      </span>
      {outcome ? (
        <Badge tone={TONES[outcome]}>{words.outcome[outcome]}</Badge>
      ) : (
        // Without a result: it may be unfinished, or whoever wrote it down left it out.
        result !== '*' && <Badge>{ended}</Badge>
      )}
    </button>
  );
}

export function GameList({
  items,
  label,
  onChoose,
}: {
  items: GameItem[];
  /** The name of the list for screen readers. */
  label: string;
  onChoose: (index: number) => void;
}) {
  const { t } = useI18n();
  const [shown, setShown] = useState(PAGE);
  return (
    <div className={styles.box}>
      <ul className={styles.list} aria-label={label}>
        {items.slice(0, shown).map((item, index) => (
          <li key={item.id}>
            <Row item={item} onChoose={() => onChoose(index)} />
          </li>
        ))}
      </ul>
      {items.length > shown && (
        <Button variant="ghost" onClick={() => setShown(shown + PAGE)}>
          {t.review.game.more}
        </Button>
      )}
    </div>
  );
}
