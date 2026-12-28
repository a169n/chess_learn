// The result of the review: the accuracy of both players, how many moves of each kind they made,
// the game in a few sentences with what to do next, and when it was played. The learner also
// says here which side is theirs.
import { LabelBadge, useSideBySide } from '@/board';
import { LABELS, START_FEN } from '@/chess';
import { openingOfGame } from '@/content/openings/catalogue';
import type { Color, Label } from '@/chess';
import { numberText } from '@/i18n/format';
import { openingName } from '@/i18n/openingName';
import { useI18n } from '@/i18n/react';
import { cx } from '@/lib/cx';
import { LESSON_ORDER } from '@/content/lessons/curriculum';
import { plainText, textIn } from '@/content/lessons/text';
import { localePath } from '@/lib/paths';
import { sumUp } from '@/review';
import type { GameReview } from '@/review';
import { learnerOf, useSettings } from '@/storage';
import { Button } from '@/ui';
import { OwnMistakes } from './OwnMistakes';
import { MoveWords } from './MoveWords';
import { AskedLine } from './AskedLine';
import { dayOf, tagsOf } from '@/games';
import type { ReviewSide } from './side';
import type { OpenGame } from './ReviewPage';
import styles from './Summary.module.css';
import { usePlayers } from './usePlayers';

const SIDES: ReviewSide[] = ['w', 'b', 'both'];
const COLORS: Color[] = ['w', 'b'];
const ALL_LABELS = Object.keys(LABELS) as Label[];
const ERRORS: Label[] = ['blunder', 'mistake', 'missed', 'inaccuracy'];

export interface SummaryProps {
  game: OpenGame;
  review: GameReview;
  side: ReviewSide;
  /** The learner's side, where it is known. */
  learner: Color | null;
  onSide: (side: ReviewSide) => void;
  /** The learner says which side was theirs. */
  onWhose: (side: Color) => void;
  /** The puzzles from the learner's mistakes could not be worked out. */
  hasNoMistakes: boolean;
}

export function Summary(props: SummaryProps) {
  const { game, review, side, learner, onSide, onWhose, hasNoMistakes } = props;
  const { lang, t } = useI18n();
  const words = t.review.report;
  const names = usePlayers(game.stored);
  const { opening, counts } = review;
  const { result } = game.parsed;
  const date = dayOf(tagsOf(game.stored.pgn).date, lang);
  const nameOf = { w: names.white, b: names.black };
  // The opening on this site for the side the learner had; for either, where nobody knows it.
  const { startFen, moves } = game.parsed;
  const taught =
    startFen === START_FEN &&
    openingOfGame(
      moves.map(({ fen }) => fen),
      learnerOf(game.stored),
    );

  const accuracyOf = (color: Color) => {
    if (!review.moves.some((move) => move.color === color)) return '–';
    const digits = { minimumFractionDigits: 1, maximumFractionDigits: 1 };
    return `${numberText(review.accuracy[color], lang, digits)}%`;
  };
  // Brilliant moves are rare and go before everything else. Then the errors, the worst at the
  // top: in a low window the rest has to be scrolled to. They are listed also where there are
  // none: that is worth knowing. Other labels only where someone earned them.
  const others = ALL_LABELS.filter((label) => !LABELS[label].isError && label !== 'superb');
  const rows = (['superb', ...ERRORS, ...others] as Label[]).filter(
    (label) => LABELS[label].isError || counts.w[label] + counts.b[label] > 0,
  );

  const [{ notation }] = useSettings();
  const { sentences, next } = sumUp(review, side, lang, notation, { learner });
  const lesson = LESSON_ORDER.find(({ id }) => id === next?.lesson);

  // On a phone what comes after the figures is two screens further down: there it goes before them.
  // Beside the board the figures are short of room themselves, and the errors have to be in view.
  const isWide = useSideBySide();
  const ownMistakes = (
    <OwnMistakes
      game={game.stored.id}
      learner={learnerOf(game.stored)}
      hasFailed={hasNoMistakes}
      onSide={onWhose}
    />
  );

  const player = (color: Color) => (
    <div className={styles.player}>
      <span className={styles.name}>
        <span
          className={cx(styles.chip, styles[color])}
          role="img"
          aria-label={words.side[color]}
        />
        <span className={styles.nameText}>{nameOf[color]}</span>
      </span>
      <span className="visually-hidden">{words.accuracy}: </span>
      <strong className={styles.accuracy} data-testid={`accuracy-${color}`}>
        {accuracyOf(color)}
      </strong>
    </div>
  );

  return (
    <div className={styles.summary}>
      <div className={styles.players}>
        {player('w')}
        <span className={styles.between}>
          {result !== '*' && (
            <>
              <span className="visually-hidden">{words.result}: </span>
              <strong className={styles.result}>
                {result === '1/2-1/2' ? '½–½' : result.replace('-', '–')}
              </strong>
            </>
          )}
          {/* It names the two figures beside it. */}
          <span className={styles.caption} aria-hidden="true">
            {words.accuracy}
          </span>
        </span>
        {player('b')}
      </div>
      <div className={styles.side} role="group" aria-label={words.whoseMoments}>
        <span className={styles.caption}>{words.whoseMoments}</span>
        <span className={styles.choices}>
          {SIDES.map((choice) => (
            <Button
              size="sm"
              key={choice}
              aria-pressed={side === choice}
              onClick={() => onSide(choice)}
            >
              {words.whose[choice]}
            </Button>
          ))}
        </span>
      </div>

      {!isWide && ownMistakes}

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

      {sentences.length > 0 && (
        <div className={styles.story} data-testid="review-story">
          <p>
            <MoveWords text={sentences.join(' ')} />
          </p>
          {next && lesson && (
            <p className={styles.next}>
              <span className={styles.caption}>{words.whatNext}:</span>{' '}
              <a href={localePath(lang, `learn/${lesson.id}`)}>
                {words.lesson(plainText(textIn(lesson.title, lang), lang))}
              </a>{' '}
              <a href={`${localePath(lang, 'puzzles')}?theme=${next.theme}`}>
                {words.puzzles(t.puzzles.themes[next.theme].name)}
              </a>
            </p>
          )}
        </div>
      )}

      {isWide && ownMistakes}

      <details className={styles.brilliant}>
        <summary>
          <span aria-hidden="true" className={styles.badge}>
            <LabelBadge label="superb" size={18} />
          </span>
          {words.brilliant.question}
        </summary>
        <p>{words.brilliant.answer}</p>
      </details>

      <AskedLine game={game.stored} className={styles.opening} />
      {opening && (
        <p className={styles.opening}>
          <span className={styles.caption}>{words.opening}:</span> {openingName(opening.name, lang)}{' '}
          ({opening.eco})
        </p>
      )}
      {taught && (
        <p className={styles.learn}>
          <a href={localePath(lang, `openings/${taught.id}`)}>{t.openingTrainer.review}</a>
        </p>
      )}

      <dl className={styles.facts}>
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
