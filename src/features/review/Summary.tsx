// The result of the review in figures: the accuracy of both players, what the game was, and
// how many moves of each kind they made. The learner also says here which side is theirs.
import { LabelBadge } from '@/board';
import { LABELS } from '@/chess';
import type { Color, Label } from '@/chess';
import { useI18n } from '@/i18n/react';
import { cx } from '@/lib/cx';
import type { GameReview } from '@/review';
import { Button } from '@/ui';
import { dayOf, tagsOf } from './games';
import type { ReviewSide } from './games';
import type { OpenGame } from './ReviewPage';
import styles from './Summary.module.css';
import { usePlayers } from './usePlayers';

const SIDES: ReviewSide[] = ['w', 'b', 'both'];
const COLORS: Color[] = ['w', 'b'];
const ALL_LABELS = Object.keys(LABELS) as Label[];

export interface SummaryProps {
  game: OpenGame;
  review: GameReview;
  side: ReviewSide;
  onSide: (side: ReviewSide) => void;
}

export function Summary({ game, review, side, onSide }: SummaryProps) {
  const { lang, t } = useI18n();
  const words = t.review.report;
  const names = usePlayers(game.stored);
  const { opening, counts } = review;
  const { result } = game.parsed;
  const date = dayOf(tagsOf(game.stored.pgn).date, lang);
  const nameOf = { w: names.white, b: names.black };

  const accuracyOf = (color: Color) => {
    if (!review.moves.some((move) => move.color === color)) return '–';
    const digits = { minimumFractionDigits: 1, maximumFractionDigits: 1 };
    return `${review.accuracy[color].toLocaleString(lang, digits)}%`;
  };
  // Errors are listed also where there are none: that is worth knowing. Other labels only
  // where someone earned them.
  const rows = ALL_LABELS.filter(
    (label) => LABELS[label].isError || counts.w[label] + counts.b[label] > 0,
  );

  return (
    <div className={styles.summary}>
      <div className={styles.players} role="group" aria-label={words.accuracy}>
        {COLORS.map((color) => (
          <div className={styles.player} key={color}>
            <span className={styles.name}>
              <span
                className={cx(styles.chip, styles[color])}
                role="img"
                aria-label={words.side[color]}
              />
              <span className={styles.nameText}>{nameOf[color]}</span>
            </span>
            <strong className={styles.accuracy} data-testid={`accuracy-${color}`}>
              {accuracyOf(color)}
            </strong>
            <span className={styles.caption}>{words.accuracy}</span>
          </div>
        ))}
      </div>

      <div className={styles.side} role="group" aria-label={words.youAre}>
        <span className={styles.caption}>{words.youAre}</span>
        <span className={styles.choices}>
          {SIDES.map((choice) => (
            <Button
              size="sm"
              key={choice}
              aria-pressed={side === choice}
              onClick={() => onSide(choice)}
            >
              {words.side[choice]}
            </Button>
          ))}
        </span>
      </div>

      <table className={styles.counts}>
        <caption className="visually-hidden">{words.counts}</caption>
        <thead>
          <tr>
            <th scope="col">{words.counts}</th>
            {COLORS.map((color) => (
              <th scope="col" key={color}>
                {words.side[color]}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((label) => (
            <tr key={label} data-label={label}>
              <th scope="row">
                <span className={styles.label}>
                  <span aria-hidden="true" className={styles.badge}>
                    <LabelBadge label={label} size={18} />
                  </span>
                  {t.board.labels[label]}
                </span>
              </th>
              {COLORS.map((color) => (
                <td key={color} data-none={counts[color][label] === 0 ? '' : undefined}>
                  {counts[color][label]}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>

      <dl className={styles.facts}>
        <dt>{words.result}</dt>
        <dd>
          {result === '1/2-1/2'
            ? '½–½'
            : result === '*'
              ? t.review.game.outcome.unfinished
              : result.replace('-', '–')}
        </dd>
        <dt>{words.opening}</dt>
        <dd>
          {opening ? `${words.openingName(opening.name)} (${opening.eco})` : words.openingUnknown}
        </dd>
        {date && (
          <>
            <dt>{words.date}</dt>
            <dd>{date}</dd>
          </>
        )}
        <dt>{words.engine}</dt>
        <dd>{words.engineDepth(review.depth)}</dd>
      </dl>
    </div>
  );
}
