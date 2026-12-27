// A list of games to choose from. Each game says who played, how it ended for the learner and
// when it was, and has two buttons: one reviews it, the other puts it on the analysis board.
// A tap beside the buttons does what the page is for (`actions.main`).
import { ChartColumn, Equal, Grid3x3, Minus, Plus } from 'lucide-react';
import { useState } from 'react';
import type { ReactNode } from 'react';
import type { Color } from '@/chess';
import { playerNames } from '@/i18n/playerNames';
import { useI18n } from '@/i18n/react';
import { cx } from '@/lib/cx';
import { outcomeFor } from '@/storage';
import type { Outcome, StoredGame } from '@/storage';
import { Badge, Button } from '@/ui';
import type { BadgeProps } from '@/ui';
import styles from './GameList.module.css';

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
  source?: StoredGame['source'];
  meta?: StoredGame['meta'];
}

export interface GameActions<Game> {
  main: 'review' | 'board';
  onReview: (game: Game) => void;
  onBoard: (game: Game) => void;
}

const MARKS: Record<Outcome, { tone: NonNullable<BadgeProps['tone']>; icon: ReactNode }> = {
  won: { tone: 'ok', icon: <Plus size={14} strokeWidth={3} aria-hidden="true" /> },
  lost: { tone: 'danger', icon: <Minus size={14} strokeWidth={3} aria-hidden="true" /> },
  draw: { tone: 'neutral', icon: <Equal size={14} strokeWidth={3} aria-hidden="true" /> },
  unfinished: { tone: 'neutral', icon: null },
};

/** How many games are shown at first, and how many more each time. */
const PAGE = 20;

/** With fewer games than this the learner sees all of them at a glance. */
const FILTER_FROM = 6;

const FILTERS = ['all', 'lost', 'won'] as const;
type Filter = (typeof FILTERS)[number];

const outcomeOf = ({ learner, result }: GameItem) => learner && outcomeFor(result, learner);

function Row<Game extends GameItem>({
  game,
  details,
  actions,
}: {
  game: Game;
  details: (string | null | undefined)[];
  actions: GameActions<Game>;
}) {
  const { t } = useI18n();
  const words = t.review.game;
  const names = playerNames(game, t);
  const { learner, result, whiteRating, blackRating } = game;
  const outcome = outcomeOf(game);
  const opponent = learner === 'w' ? names.black : names.white;
  const rating = learner === 'w' ? blackRating : whiteRating;
  const known = [learner && words.as[learner], ...details].filter((part) => !!part);
  const ended = result === '1/2-1/2' ? '½–½' : result.replace('-', '–');

  const spoken = [
    learner ? opponent + (rating === undefined ? '' : ` (${rating})`) : names.players,
    ...known,
    outcome ? words.outcome[outcome] : result !== '*' && ended,
  ].filter(Boolean);
  const button = (kind: 'review' | 'board') => (
    <Button
      key={kind}
      size="sm"
      className={cx(styles.action, actions.main === kind && styles.main)}
      icon={kind === 'review' ? <ChartColumn /> : <Grid3x3 />}
      aria-label={t.games[`${kind}Game`](spoken.join(', '))}
      onClick={() => (kind === 'review' ? actions.onReview : actions.onBoard)(game)}
    >
      {t.games[kind]}
    </Button>
  );

  return (
    <li className={styles.game}>
      <span className={styles.names}>
        {learner ? opponent : names.players}
        {learner && rating !== undefined && <span className={styles.rating}> ({rating})</span>}
      </span>
      {outcome ? (
        <span className={styles.result}>
          <Badge tone={MARKS[outcome].tone}>
            {MARKS[outcome].icon}
            {words.outcome[outcome]}
          </Badge>
        </span>
      ) : (
        // Without a result: it may be unfinished, or whoever wrote it down left it out.
        result !== '*' && (
          <span className={styles.result}>
            <Badge>{ended}</Badge>
          </span>
        )
      )}
      {/* A line breaks only behind a dot, never inside a date. */}
      <span className={styles.details}>
        {known.map((part) => String(part).replaceAll(' ', '\u00A0')).join('\u00A0· ')}
      </span>
      <span className={styles.actions}>
        {actions.main === 'review'
          ? [button('review'), button('board')]
          : [button('board'), button('review')]}
      </span>
    </li>
  );
}

export function GameList<Game extends GameItem>({
  games,
  label,
  details,
  actions,
  older,
}: {
  games: Game[];
  /** The name of the list for screen readers. */
  label: string;
  /** What else is known: the day, the time control, the length, in this order. */
  details: (game: Game) => (string | null | undefined)[];
  actions: GameActions<Game>;
  /** Stands under the last game: the way to the games before them. */
  older?: ReactNode;
}) {
  const { t } = useI18n();
  const words = t.games.filter;
  const [shown, setShown] = useState(PAGE);
  const [filter, setFilter] = useState<Filter>('all');
  // Older games have come to the end of the list. They were asked for, so they are seen at once.
  const last = games.at(-1)?.id;
  const [end, setEnd] = useState(last);
  if (end !== last) {
    setEnd(last);
    setShown(shown + PAGE);
  }
  const canFilter = games.length >= FILTER_FROM && games.some((game) => game.learner);
  const listed =
    canFilter && filter !== 'all' ? games.filter((game) => outcomeOf(game) === filter) : games;

  return (
    <div className={styles.box}>
      {canFilter && (
        <div className={styles.filter} role="group" aria-label={words.label}>
          {FILTERS.map((each) => (
            <button
              key={each}
              type="button"
              aria-pressed={filter === each}
              onClick={() => {
                setFilter(each);
                setShown(PAGE);
              }}
            >
              {words[each]}
            </button>
          ))}
        </div>
      )}
      {listed.length === 0 ? (
        <p className={styles.nothing}>{words.nothing}</p>
      ) : (
        <ul className={styles.list} aria-label={label} role="list">
          {listed.slice(0, shown).map((game) => (
            <Row key={game.id} game={game} details={details(game)} actions={actions} />
          ))}
        </ul>
      )}
      {listed.length > shown ? (
        <Button onClick={() => setShown(shown + PAGE)}>{t.review.game.more}</Button>
      ) : (
        older
      )}
    </div>
  );
}
