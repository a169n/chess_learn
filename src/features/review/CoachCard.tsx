// The card that speaks about the move on the board: its label and why it got it, the better
// line while that is played, and the word on a move the learner tries.
//
// The two buttons of an error keep their places while they change their meaning (the first
// shows something, the second begins or ends a try), and "Next key moment" is always the
// last: whoever presses it several times in a row finds it where it was. After the last key moment
// the learner's own mistakes as puzzles take its place, where there are any. What stands above
// or below the card stays in place too: the card keeps room for the two buttons and for the
// longest explanations also where it needs neither.
import { ArrowRight, Lightbulb } from 'lucide-react';
import { Fragment } from 'react';
import type { ReactNode } from 'react';
import { LabelBadge, MoveText } from '@/board';
import { formatSan, moveNumberLabel } from '@/chess';
import { formatScore } from '@/engine';
import type { Score } from '@/engine';
import { useI18n } from '@/i18n/react';
import { LESSON_ORDER } from '@/content/lessons/curriculum';
import { plainText, textIn } from '@/content/lessons/text';
import { localePath } from '@/lib/paths';
import { explainTry } from '@/review';
import type { MoveReview, Told } from '@/review';
import type { Color } from '@/chess';
import type { Who } from '@/review/speech';
import { useSettings } from '@/storage';
import { Button, Spinner } from '@/ui';
import styles from './CoachCard.module.css';
import { MoveWords } from './MoveWords';
import { SolveMistakes } from './OwnMistakes';
import { hasAnswer } from './view';
import type { Mode } from './view';

export interface CoachCardProps {
  /** The move the game stands on; undefined before the first one. */
  move: MoveReview | undefined;
  /** What is said of it. */
  told: Told | undefined;
  /** The learner's side, where it is known: they are spoken to. */
  learner: Color | null;
  /** The move is an error whose better move the learner may look for: it is not named. */
  hidesBetter: boolean;
  /** The next move is a question whose answer this text would give away. */
  teases: boolean;
  /** Whose moves are reviewed; `you` where they are the learner's own. */
  whose: Who | 'both';
  /** The evaluation after it. */
  score: Score | null;
  mode: Mode;
  /** The key moments of the reviewed side: errors, and good moves worth a stop. */
  moments: { errors: number; strong: number; superb: number };
  /** The game has errors, so that some of its moves have the two buttons of an error. */
  hasErrors: boolean;
  /** Some moves of the game come with a rule to remember: the card keeps room for it. */
  hasTips: boolean;
  /** Where "Next key moment" leads: on, or round to the first one. null: nowhere else. */
  next: 'on' | 'round' | null;
  onNext: () => void;
  /** The learner's mistakes in this game that can be solved as puzzles today. */
  own: { count: number; href: string };
  onShowLine: () => void;
  /** Goes to a place in the line that is shown. */
  onLineAt: (at: number) => void;
  onTry: () => void;
  onBack: () => void;
}

export function CoachCard(props: CoachCardProps) {
  const { move, told, learner, hidesBetter, whose, score, mode, moments, hasErrors, next } = props;
  const { lang, t } = useI18n();
  const words = t.review.coach;
  const [{ notation, animation }] = useSettings();
  const say = (text: string) => <MoveWords text={text} />;
  const written = (ply: number, san: string) =>
    `${moveNumberLabel(ply)}\u00A0${formatSan(san, notation)}`;

  let title: ReactNode = words.start;
  let text: ReactNode = words.moments(moments.errors, moments.strong, moments.superb, whose);
  let buttons: { label: string; onClick: () => void; main?: boolean }[] = [];
  const showLine = { label: words.showLine, onClick: props.onShowLine };
  const answer = { label: words.showAnswer, onClick: props.onShowLine };
  const tryOther = { label: words.tryOther, onClick: props.onTry };
  const tryAgain = { label: words.tryAgain, onClick: props.onTry };
  const back = { label: words.back, onClick: props.onBack };

  if (move && mode.kind === 'game') {
    title = (
      <>
        {/* The name of the label stands beside it. */}
        <span className={styles.badge} aria-hidden="true">
          <LabelBadge
            label={move.label}
            size={move.label === 'superb' ? 20 : 24}
            key={move.ply}
            gleams={animation !== 'off'}
          />
        </span>
        <span className={styles.label} data-testid="coach-label">
          {t.board.labels[move.label]}
        </span>
        <span className={styles.move}>
          {moveNumberLabel(move.ply)} <MoveText san={move.san} />
        </span>
        {score && <span className={styles.score}>{formatScore(score)}</span>}
      </>
    );
    text = told && say((props.teases && told.teaser) || (hidesBetter ? told.hidden : told.text));
    if (hasAnswer(move)) buttons = [hidesBetter ? answer : showLine, tryOther];
  } else if (move && mode.kind === 'line') {
    title = words.lineTitle;
    text = (
      <>
        <span className={styles.lineText}>{words.lineText} </span>
        {mode.line.map(({ san, color }, index) => {
          const ply = move.ply + index;
          return (
            <Fragment key={index}>
              <span className={styles.item}>
                {(index === 0 || color === 'w') && (
                  <span className={styles.number}>{moveNumberLabel(ply)} </span>
                )}
                <button
                  type="button"
                  className={styles.lineMove}
                  aria-current={mode.at === index + 1 ? 'true' : undefined}
                  onClick={() => props.onLineAt(index + 1)}
                >
                  <MoveText san={san} />
                </button>
              </span>{' '}
            </Fragment>
          );
        })}
      </>
    );
    buttons = [{ label: words.replay, onClick: props.onShowLine }, back];
  } else if (move && mode.kind === 'try') {
    title = words.tryTitle;
    const mover = learner ? (learner === move.color ? 'you' : 'opponent') : move.color;
    text = say(words.tryText(mover, written(move.ply, move.san)));
    buttons = [answer, back];
    if (mode.phase === 'checking') {
      text = (
        <span className={styles.checking}>
          <Spinner size={18} />
          <span>{say(words.checking(formatSan(mode.move.san, notation)))}</span>
        </span>
      );
    } else if (mode.phase === 'failed') {
      text = words.failed;
      buttons = [answer, { ...tryAgain, main: true }];
    } else if (mode.phase === 'judged') {
      const { result } = mode;
      const verdict = result.isBest ? 'best' : result.accepted ? 'good' : 'wrong';
      title = (
        <span className={styles.verdict} data-verdict={verdict}>
          {words.verdict[verdict]}
        </span>
      );
      text = say(explainTry(move, result, lang, notation, { learner }));
      buttons = result.accepted ? [showLine, back] : [answer, { ...tryAgain, main: true }];
    }
  }
  const tip = mode.kind === 'line' ? null : (told?.tip ?? null);
  const lesson = LESSON_ORDER.find(({ id }) => id === tip?.lesson);
  const waiting = mode.kind === 'try' && !(mode.phase === 'judged' && mode.result.accepted);
  const variant = waiting ? 'secondary' : 'primary';
  const hasMoments = moments.errors + moments.strong + moments.superb > 0;
  const leadsToOwn = next !== 'on' && props.own.count > 0;

  return (
    <section
      className={styles.card}
      aria-label={words.name}
      data-testid="coach"
      data-start={move ? undefined : ''}
    >
      <div className={styles.said} aria-live="polite" aria-atomic="true">
        <h2 className={styles.title}>{title}</h2>
        <p className={styles.text} data-testid="coach-text">
          {text}
        </p>
      </div>
      {(hasErrors || buttons.length > 0) && (
        <div className={styles.buttons}>
          {buttons.map(({ label, onClick, main }, index) => (
            <Button size="sm" key={index} variant={main ? 'primary' : undefined} onClick={onClick}>
              {label}
            </Button>
          ))}
        </div>
      )}
      {hasMoments && !leadsToOwn && (
        <Button
          fullWidth
          variant={variant}
          icon={<ArrowRight />}
          disabled={next === null}
          onClick={props.onNext}
        >
          {next === 'round' ? words.firstAgain : words.next}
        </Button>
      )}
      {hasMoments && leadsToOwn && <SolveMistakes {...props.own} variant={variant} />}
      {props.hasTips && (
        <div className={styles.tip} aria-live="polite" aria-atomic="true" data-testid="coach-tip">
          {tip && (
            <p>
              <Lightbulb aria-hidden="true" />
              <span className="visually-hidden">{words.remember} </span>
              {tip.text}{' '}
              {lesson && (
                <a href={localePath(lang, `learn/${lesson.id}`)}>
                  {t.review.report.lesson(plainText(textIn(lesson.title, lang), lang))}
                </a>
              )}
            </p>
          )}
        </div>
      )}
    </section>
  );
}
