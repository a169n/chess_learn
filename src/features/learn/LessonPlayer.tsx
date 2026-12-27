// The lesson player: the board of a step with its panel, and the result at the end.
//
// On a wide screen the panel stands beside the board. On a phone the board stays at the top,
// in the same place in every step, its text follows, and the buttons stay at the bottom of
// the window with whatever was just said above them (scroll.ts). A text of another length
// so never moves the board or the buttons.
import { Check, ChevronDown, ChevronLeft, Lightbulb, Star, X } from 'lucide-react';
import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type MouseEvent,
} from 'react';
import { BoardLayout, isSideBySide, spokenMove, type SpokenMove } from '@/board';
import { pieceAt } from '@/chess';
import type { ChoiceStep, Lesson, Step, Text } from '@/content/lessons/schema';
import { plainText, textIn } from '@/content/lessons/text';
import { useI18n } from '@/i18n/react';
import { cx } from '@/lib/cx';
import { localePath } from '@/lib/paths';
import { Button, ComingTai, IconButton, LinkButton, ProgressBar, useMoves } from '@/ui';
import { feltAtAnswer } from './feels';
import styles from './LessonPlayer.module.css';
import { LessonResult } from './LessonResult';
import { LessonText } from './LessonText';
import {
  canCheck,
  canContinue,
  canSkip,
  hintOf,
  type LessonAction,
  type LessonState,
  type SavedLesson,
  type StepState,
} from './player';
import { showAnswers, showFeedback, showFirstStep, showStep } from './scroll';
import { StepBoard } from './StepBoard';
import { useAnswers } from './useAnswers';
import { useLesson } from './useLesson';
import { useMoreBelow } from './useMoreBelow';
import { leaveLesson, useSkipLink } from './useSkipLink';

/** Two presses closer than this may be one double click, in ms: the browsers' own measure. */
const DOUBLE_CLICK_MS = 500;

export interface NextLesson {
  id: string;
  title: Text;
}

export interface LessonPlayerProps {
  lesson: Lesson;
  /** What was saved of this lesson on an earlier visit. */
  saved: SavedLesson | undefined;
  /** The lesson that comes after this one, where there is one. */
  next: NextLesson | null;
}

export function LessonPlayer({ lesson, saved, next }: LessonPlayerProps) {
  const { state, act } = useLesson(lesson, saved);
  // Until the learner has done something, the page has only just been opened, and what it
  // shows must not take the focus.
  const [first] = useState(state);
  const isOpening = state === first;
  useSkipLink(lesson.id, state.step === null);

  if (!state.step) {
    return <LessonResult state={state} next={next} isOpening={isOpening} act={act} />;
  }
  return <StepScreen state={state} step={state.step} next={next} isOpening={isOpening} act={act} />;
}

interface StepScreenProps {
  state: LessonState;
  step: StepState;
  next: NextLesson | null;
  isOpening: boolean;
  act: (action: LessonAction) => boolean;
}

/** The move that was last played for the opponent, while the learner is to answer it. */
function replyOf(task: Step, { phase, played, lastMove, fen }: StepState): SpokenMove | null {
  if (task.type !== 'line' || phase !== 'ready' || played === 0 || !lastMove) return null;
  const moved = pieceAt(fen, lastMove.to);
  return (
    moved && { ...lastMove, san: task.moves[played - 1], piece: moved.type, color: moved.color }
  );
}

function StepScreen({ state, step, next, isOpening, act }: StepScreenProps) {
  const { lang, t } = useI18n();
  const words = t.learn.player;
  const { index, lesson } = state;
  const task = lesson.steps[index];
  const all = lesson.steps.length;
  const hint = hintOf(task);
  const reply = replyOf(task, step);
  const nextHref = localePath(lang, next ? `learn/${next.id}` : 'learn');
  const isStill = !useMoves();

  const screen = useRef<HTMLDivElement>(null);
  useAnswers(screen, step, index);
  const content = useRef<HTMLDivElement>(null);
  const dock = useRef<HTMLDivElement>(null);
  const shownIndex = useRef<number | null>(null);
  /** The step began beside the board, where the page is not scrolled for it. */
  const beganBeside = useRef(false);

  // A new step: its board and its text come into view, and the keyboard and a screen reader
  // go on from the text. When the page is opened the focus stays where it is.
  useLayoutEffect(() => {
    if (!screen.current || !content.current || !dock.current) return;
    const parts = { layout: screen.current, content: content.current, dock: dock.current };
    if (shownIndex.current === index) return;
    shownIndex.current = index;
    beganBeside.current = isSideBySide();
    if (isOpening) {
      showFirstStep(parts);
    } else {
      content.current.focus({ preventScroll: true });
      showStep(parts);
    }
  }, [index, isOpening]);

  /** A phone is held upright again: a step that began sideways comes into view as any other. */
  function placeStep(): void {
    if (!beganBeside.current || !screen.current || !content.current || !dock.current) return;
    beganBeside.current = false;
    const parts = { layout: screen.current, content: content.current, dock: dock.current };
    showStep(parts, false);
  }

  useEffect(() => {
    if (step.said === 0 || !screen.current || !content.current || !dock.current) return;
    const parts = { layout: screen.current, content: content.current, dock: dock.current };
    // A wrong answer leaves the other answers to choose from, and the right one is what the
    // explanation is about: they stay in view.
    const answers = content.current.querySelectorAll('[data-answer]');
    if (answers.length === 0) return showFeedback(parts);
    const right = content.current.querySelector('[data-answer="right"]');
    showAnswers(parts, right ?? answers[0], right ?? answers[answers.length - 1]);
  }, [step.said]);

  // Once a step is solved, what is left to read is what was just said to the answer.
  const isMoreBelow = useMoreBelow(content, dock, index) && step.phase !== 'solved';

  // "Check" and "Continue" are one button: there is only ever one next thing to do, and the
  // focus of the keyboard stays on it.
  const mayGoOn = canContinue(state);
  const asksCheck =
    task.type === 'select' && step.phase !== 'solved' && !(mayGoOn && step.picked.length === 0);

  // The squares that are marked have just been checked. The button waits for others and is
  // not `disabled`: it would lose the focus.
  const isChecked = asksCheck && step.checked;

  // The second half of a double click must not skip what is said to "Check", nor a whole
  // step. Someone who clicks quickly through a lesson is let through all the same.
  const pressedAt = useRef(-Infinity);
  function press(event: MouseEvent, action: LessonAction): void {
    if (event.detail > 1 && event.timeStamp - pressedAt.current < DOUBLE_CLICK_MS) return;
    pressedAt.current = event.timeStamp;
    act(action);
  }

  return (
    <div
      ref={screen}
      className={cx(styles.screen, !task.board && styles.noBoard)}
      data-still={isStill || undefined}
    >
      <BoardLayout
        onUpright={placeStep}
        board={<StepBoard key={index} task={task} step={step} act={act} />}
        side={
          <div className={styles.panel}>
            <div className={styles.header}>
              <span className={styles.count} data-testid="step-count">
                {words.step(index + 1, all)}
              </span>
              <div className={styles.bar}>
                <ProgressBar
                  value={(index + (step.phase === 'solved' ? 1 : 0)) / all}
                  aria-label={words.progress}
                />
              </div>
              {/* It keeps its place where there is nothing to skip. */}
              <button
                type="button"
                className={styles.skip}
                style={{ visibility: canSkip(state) ? undefined : 'hidden' }}
                onClick={(event) => press(event, { type: 'skip' })}
                onKeyDown={keepSinglePress}
              >
                {t.skip.step}
              </button>
            </div>

            <div className={styles.body} key={index}>
              <div ref={content} className={styles.content} tabIndex={-1} data-testid="step-text">
                {task.title && (
                  <h2 className={styles.title}>{plainText(textIn(task.title, lang), lang)}</h2>
                )}
                <div className={styles.text}>
                  <LessonText text={task.type === 'explain' ? task.text : task.prompt} />
                </div>
                {task.type === 'collect' && (
                  <Counters
                    found={task.targets.length - step.stars.length}
                    all={task.targets.length}
                    movesLeft={step.movesLeft}
                  />
                )}
                {task.type === 'choice' && <Options task={task} step={step} act={act} />}
              </div>
            </div>

            <div ref={dock} className={styles.dock} data-dock="">
              <div
                className={cx(styles.more, isMoreBelow && styles.isMore)}
                aria-hidden="true"
                data-testid="more-below"
              >
                <ChevronDown />
              </div>
              <FeedbackLine step={step} answers={state.answers} />
              <div className={styles.buttons}>
                <IconButton
                  label={t.common.actions.back}
                  className={styles.back}
                  disabled={index === 0}
                  onClick={() => act({ type: 'back' })}
                >
                  <ChevronLeft aria-hidden="true" />
                </IconButton>
                <div className={styles.hint}>
                  {hint && (
                    <Button
                      icon={<Lightbulb />}
                      fullWidth
                      disabled={step.phase === 'solved'}
                      onClick={() => act({ type: 'hint' })}
                    >
                      {t.common.actions.hint}
                    </Button>
                  )}
                  {/* A step to read has no hint, and its place is free. */}
                  {task.type === 'explain' && index < all - 1 && (
                    <LinkButton
                      variant="ghost"
                      fullWidth
                      className={styles.skipLesson}
                      href={nextHref}
                      onClick={(event) => leaveLesson(event, lesson.id, nextHref)}
                    >
                      {t.skip.lesson}
                    </LinkButton>
                  )}
                </div>
                <Button
                  variant="primary"
                  className={styles.main}
                  disabled={asksCheck ? !canCheck(step) && !isChecked : !mayGoOn}
                  aria-disabled={isChecked || undefined}
                  onClick={(event) => press(event, { type: asksCheck ? 'check' : 'continue' })}
                  onKeyDown={keepSinglePress}
                >
                  {asksCheck ? words.check : t.common.actions.continue}
                </Button>
              </div>
            </div>
            {/* The opponent's reply, for whoever cannot see it on the board. */}
            <p className="visually-hidden" role="status" data-testid="spoken">
              {reply && spokenMove(reply, t)}
            </p>
            <span className="visually-hidden" data-testid="fen" aria-hidden="true">
              {step.fen}
            </span>
          </div>
        }
      />
    </div>
  );
}

/** A key that is held down presses a button once: it must not run through the steps. */
function keepSinglePress(event: KeyboardEvent): void {
  if (event.repeat) event.preventDefault();
}

const FEEDBACK_ICONS = { right: Check, wrong: X, hint: Lightbulb };

/** The feedback line. It is there from the start, so that a screen reader hears what comes into it. */
function FeedbackLine({ step, answers }: { step: StepState; answers: LessonState['answers'] }) {
  const { t } = useI18n();
  const words = t.learn.player;
  const { feedback } = step;
  const Icon = feedback && FEEDBACK_ICONS[feedback.tone];
  const line = useRef<HTMLDivElement>(null);
  return (
    <div role="status" data-testid="feedback" ref={line}>
      {feedback && Icon && (
        <div
          key={step.said}
          className={cx(styles.feedback, styles[feedback.tone])}
          data-tone={feedback.tone}
        >
          {/* Tai comes with the answer and stands behind the edge of its box. */}
          <div className={styles.coach}>
            <ComingTai
              {...feltAtAnswer(feedback.tone, answers)}
              words={() => line.current}
              square={step.mark?.square}
              data-testid="answer-tai"
            />
            <span className={styles.sign}>
              <Icon aria-hidden="true" />
            </span>
          </div>
          <div className={styles.said}>
            {feedback.text && <LessonText text={feedback.text} lead={words[feedback.tone]} />}
            {feedback.say && (
              <p>
                <strong>{words.remarks[feedback.say][0]}</strong> {words.remarks[feedback.say][1]}
              </p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

function Counters({ found, all, movesLeft }: { found: number; all: number; movesLeft: number }) {
  const { t } = useI18n();
  const words = t.learn.player;
  return (
    <ul className={styles.counters}>
      <li>
        <Star className={styles.starIcon} aria-hidden="true" />
        {words.stars(found, all)}
      </li>
      <li data-testid="moves-left">{words.movesLeft(movesLeft)}</li>
    </ul>
  );
}

interface OptionsProps {
  task: ChoiceStep;
  step: StepState;
  act: (action: LessonAction) => boolean;
}

function Options({ task, step, act }: OptionsProps) {
  const { lang, t } = useI18n();
  const words = t.learn.player;
  const isSolved = step.phase === 'solved';
  return (
    <div className={styles.options} role="group" aria-label={words.answers}>
      {task.options.map((option, place) => {
        const isRight = isSolved && place === task.answer;
        const isWrong = step.wrongOptions.includes(place);
        return (
          <button
            key={place}
            type="button"
            className={cx(styles.option, isRight && styles.isRight, isWrong && styles.isWrong)}
            data-answer={isRight ? 'right' : isWrong ? 'wrong' : 'open'}
            // Not `disabled`: the option that was just chosen would lose the focus.
            aria-disabled={isSolved || isWrong || undefined}
            onClick={() => act({ type: 'choose', option: place })}
          >
            <span>{plainText(textIn(option, lang), lang)}</span>
            <span className={styles.verdict}>
              {isRight && <Check aria-hidden="true" />}
              {isWrong && <X aria-hidden="true" />}
              {(isRight || isWrong) && (
                <span className="visually-hidden">{isRight ? words.isRight : words.isWrong}</span>
              )}
            </span>
          </button>
        );
      })}
    </div>
  );
}
