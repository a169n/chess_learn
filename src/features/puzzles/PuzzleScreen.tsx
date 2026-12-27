// A puzzle, from top to bottom: the level, the heading and the theme; Tai with what Tai
// says; the board; the learner's results; the buttons. In a wide window the board stands at
// the left and everything else beside it, in the same order.
import { ChevronRight } from 'lucide-react';
import { type PointerEvent, useCallback, useEffect, useLayoutEffect, useMemo, useRef } from 'react';
import { flushSync } from 'react-dom';
import {
  Board,
  BoardLayout,
  isSideBySide,
  spokenMove,
  type SquareTone,
  useSideBySide,
} from '@/board';
import { type Square, formatSan } from '@/chess';
import { useI18n } from '@/i18n/react';
import { levelOf } from '@/lib/level';
import { localePath } from '@/lib/paths';
import { rankAtLevel, rankImage, rankOf } from '@/lib/ranks';
import type { Pool } from '@/mistakes/look';
import type { Today } from '@/mistakes/plan';
import type { Progress } from '@/mistakes/progress';
import { useMistakes, useSettings } from '@/storage';
import { LinkButton, type TaiLife } from '@/ui';
import { AboutPuzzle } from './AboutPuzzle';
import { collectUrl, puzzlesUrl } from './address';
import { Bar } from './Bar';
import { AFTER_RANK, WHEN } from './figures';
import { LevelBadge } from './LevelBadge';
import { AboutMistake } from './mistakes/AboutMistake';
import own from './mistakes/Mistakes.module.css';
import { useReply } from './mistakes/useReply';
import { isUnfinished, mistakeText, restOf, searchText } from './mistakes/words';
import { overtake } from './overtake';
import type { PuzzleSource } from './puzzleData';
import styles from './PuzzleScreen.module.css';
import { Results } from './Results';
import {
  type SolverEvent,
  type SolverState,
  isOver,
  isPastEnd,
  lastMoveOf,
  learnerColor,
  stepDelay,
  waitsForStep,
} from './solver';
import { earnedChange, statusText } from './statusText';
import type { Stopwatch } from './stopwatch';
import { Talk } from './Talk';
import type { Trainer, TrainerState } from './trainer';
import { follow } from './useAddress';
import { useLookBack } from './useLookBack';
import { useMoments } from './useMoments';
import { useMoveFocus } from './useMoveFocus';
import { usePieceFocus } from './mistakes/usePieceFocus';

/** What the board shows until the first puzzle is there. */
const NO_PIECES = '8/8/8/8/8/8/8/8';

export interface PuzzleScreenProps {
  state: TrainerState;
  trainer: Trainer;
  source: PuzzleSource;
  watch: Stopwatch;
  /** For the learner's own mistakes: the engine, the day, and how far the search for more is. */
  pool: Pool;
  today: Today;
  now: number;
  search: Progress;
}

/** The colours on the board: the hint, and whether the learner's move was right. */
function tonesOf(solver: SolverState): Partial<Record<Square, SquareTone>> {
  const { phase, hintSquare } = solver;
  const tones: Partial<Record<Square, SquareTone>> = {};
  const last = lastMoveOf(solver);
  if (last && phase === 'wrong') tones[last.to] = 'wrong';
  const isAnswer = phase === 'replying' || (phase === 'solved' && !isPastEnd(solver));
  if (last && isAnswer) tones[last.to] = 'correct';
  if (hintSquare) tones[hintSquare] = 'hint';
  return tones;
}

/** Whether the last move on the board was played by the page: the opponent's, or the solution's. */
function playsItself(solver: SolverState): boolean {
  const { phase, puzzle } = solver;
  const last = lastMoveOf(solver);
  if (!last) return false;
  if (phase === 'showing' || phase === 'shown' || isPastEnd(solver)) return true;
  return phase === 'solving' && last.color !== learnerColor(puzzle);
}

/** How long a wrong move stands, at the least: the second tap of two in a row is not an answer. */
const WRONG_STANDS_MS = 500;

/** Which puzzle of the day it is: the one on the board counts from its beginning. */
function placeIn({ done, total }: Today, { status, solver }: TrainerState): number | null {
  if (status === 'empty' || !solver?.puzzle.own || total === 0) return null;
  return Math.min(total, solver.result ? Math.max(1, done) : done + 1);
}

export function PuzzleScreen(props: PuzzleScreenProps) {
  const { state, trainer, source, watch, pool, today, now, search } = props;
  const { lang, t } = useI18n();
  const words = t.puzzles;
  const isWide = useSideBySide();
  const { status, solver, profile } = state;
  const phase = solver?.phase;
  const puzzle = solver?.puzzle;

  const look = useLookBack(solver);
  const { shown, isBack } = look;

  // Once a puzzle is solved the learner may look back: what goes on behind it waits for them.
  const isHeld = phase === 'solved' && isBack;
  useEffect(() => {
    if (status !== 'ready' || !solver || !waitsForStep(solver) || isHeld) return;
    const timer = window.setTimeout(() => trainer.dispatch({ type: 'step' }), stepDelay(solver));
    return () => window.clearTimeout(timer);
  }, [status, solver, trainer, isHeld]);

  // A button that was pressed may be gone the next moment, and the focus with it. It then
  // goes to the button that leads on or, where there is none, to what Tai says.
  // Before the learner has done anything the page leaves the focus alone.
  const moveFocus = useMoveFocus();
  const hasActed = useRef(false);
  const leading = useRef<HTMLElement>(null);
  const lead = useCallback((element: HTMLElement | null) => {
    leading.current = element;
  }, []);
  const said = useRef<HTMLParagraphElement>(null);
  useEffect(() => {
    if (!hasActed.current) return;
    const active = document.activeElement;
    const isLost = !active || active === document.body || active.matches(':disabled');
    // What Tai says has the focus only because it was given it here.
    if (!isLost && active !== said.current) return;
    moveFocus(leading.current ?? said.current);
  }, [status, phase, puzzle, moveFocus]);

  // Another puzzle, or another try, begins with what there is to do. On a low phone the learner
  // has scrolled down to the buttons under the board: Tai comes back into view. That is settled
  // before anything is painted: a phone may be turned in the moment after.
  const begins = useRef(false);
  const beganBeside = useRef(false);
  const start = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    if (!begins.current || status === 'loading') return;
    begins.current = false;
    beganBeside.current = isSideBySide();
    const isCalm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    // "nearest" leaves the page alone where Tai can be seen.
    start.current?.scrollIntoView({ block: 'nearest', behavior: isCalm ? 'auto' : 'smooth' });
  }, [status, phase, puzzle]);

  /** The same for one that began on a phone held sideways, which is held upright again. */
  function placeStart(): void {
    if (beganBeside.current) start.current?.scrollIntoView({ block: 'nearest' });
    beganBeside.current = false;
  }

  function act(event: SolverEvent): boolean {
    hasActed.current = true;
    overtake();
    if (event.type === 'retry') begins.current = true;
    return trainer.dispatch(event);
  }

  // In the lessons a wrong move goes back by itself. Here it stands for as long as the learner
  // looks at it, and a touch on the board takes it back: that touch then picks a piece up, as
  // any other does, so the board has to be ready for it at once.
  const wrongSince = useRef(0);
  useEffect(() => {
    if (phase === 'wrong') wrongSince.current = performance.now();
  }, [phase]);
  function takeBack(event: PointerEvent): void {
    if (isBack || event.button !== 0) return;
    // A good move goes back by itself, and at once when the learner goes on.
    if (phase === 'near') flushSync(() => act({ type: 'step' }));
    if (phase !== 'wrong') return;
    if (performance.now() - wrongSince.current < WRONG_STANDS_MS) return;
    flushSync(() => act({ type: 'retry' }));
  }
  function next(): void {
    hasActed.current = true;
    overtake();
    begins.current = true;
    trainer.next();
  }

  const tones = useMemo(() => (solver && !isBack ? tonesOf(solver) : undefined), [solver, isBack]);
  const color = puzzle && learnerColor(puzzle) === 'b' ? 'black' : 'white';
  const canMove = status === 'ready' && phase === 'solving' && !isBack;
  const hasEnded = !!solver && isOver(solver) && (status === 'ready' || status === 'loading');

  const { level, done } = levelOf(profile?.solved ?? 0);
  const isRank = done === 0 && rankAtLevel(level) !== null;
  // The picture of a rank that the next puzzle may bring is there when it is needed.
  const ahead = rankOf(profile?.solved ?? 0);
  const comes = ahead.left === 1 ? ahead.next : null;
  useEffect(() => {
    if (comes) new Image().src = rankImage(comes);
  }, [comes]);

  const reply = useReply(solver, pool);
  const { rows } = useMistakes();
  const [{ notation }] = useSettings();
  const say = (san: string) => formatSan(san, notation);
  const text =
    mistakeText(state, { t, rows, now, say, reply, isBack }) ??
    statusText(state, t, isBack && shown ? shown.fen : null);
  const arrows = useMemo(
    () =>
      reply && !isBack
        ? [{ from: reply.move.from, to: reply.move.to, tone: 'threat' as const }]
        : [],
    [reply, isBack],
  );
  // What happens on the board is answered there and by Tai's eyes.
  const board = useRef<HTMLDivElement>(null);
  usePieceFocus(solver, board, moveFocus);
  const tai = useRef<Pick<TaiLife, 'look' | 'notice'>>(null);
  const watchHand = useMoments({ solver, words: `${text.title} ${text.text}`, board, tai });

  const isOwn = source === 'mistakes';
  const theme = isOwn
    ? t.mistakes.name
    : source === 'mixed'
      ? words.all.name
      : words.themes[source].name;
  const place = isOwn ? placeIn(today, state) : null;
  const top = (
    <div className={styles.top} ref={start}>
      <header className={styles.header}>
        <span className={styles.level}>
          <LevelBadge
            level={level}
            isKnown={profile !== null}
            turnsAfter={WHEN.solved.shield + 240 + (isRank ? AFTER_RANK : 0)}
          />
          <span className="visually-hidden">{words.level(level)}</span>
        </span>
        <h1 className={styles.title} tabIndex={-1}>
          {words.title}
        </h1>
        <a
          className={styles.theme}
          href={puzzlesUrl(lang, source, true, state.game)}
          onClick={follow}
          title={theme}
          data-testid="theme"
        >
          <span className="visually-hidden">{words.theme}: </span>
          <span className={styles.themeName}>{theme}</span>
          {place !== null && (
            <span className={styles.place} data-testid="place">
              <span aria-hidden="true">
                {place}/{today.total}
              </span>
              <span className="visually-hidden">{t.mistakes.place(place, today.total)}</span>
            </span>
          )}
          <ChevronRight aria-hidden="true" />
        </a>
      </header>
      <Talk
        said={text}
        change={earnedChange(state)}
        headingRef={said}
        isGreat={phase === 'solved' && !solver?.isPractice && !!solver?.result?.solved}
        tai={tai}
      />
    </div>
  );
  const bar = (
    <Bar
      state={state}
      now={now}
      look={look}
      act={act}
      next={next}
      more={() => {
        hasActed.current = true;
        begins.current = true;
        trainer.more();
      }}
      lead={lead}
      moveFocus={moveFocus}
    />
  );

  return (
    <div className={styles.screen}>
      <BoardLayout
        onUpright={placeStart}
        above={isWide ? undefined : top}
        board={
          <div
            className={styles.board}
            ref={board}
            onPointerDownCapture={(event) => {
              takeBack(event);
              watchHand(event);
            }}
          >
            <Board
              // Another puzzle is another board: its pieces do not slide there from the last one.
              key={puzzle?.id ?? 'none'}
              fen={shown?.fen ?? NO_PIECES}
              orientation={color}
              movable={canMove ? color : 'none'}
              onMove={(move) => act({ type: 'move', move })}
              lastMove={shown?.lastMove}
              arrows={arrows}
              squareTones={tones}
              promotion="ask"
            />
          </div>
        }
        side={
          <div className={styles.panel}>
            {isWide && top}
            <Results profile={profile} watch={watch} solver={solver} />
            {hasEnded && solver.puzzle.own && (
              <AboutMistake
                key={solver.puzzle.id}
                puzzle={solver.puzzle}
                onRetry={() => act({ type: 'retry' })}
              />
            )}
            {hasEnded && !solver.puzzle.own && (
              <AboutPuzzle
                puzzle={solver.puzzle}
                source={source}
                onRetry={() => act({ type: 'retry' })}
              />
            )}
            {isOwn && status === 'empty' && (
              <div className={own.links} data-testid="rest">
                {today.waiting > 0 && (
                  <LinkButton href={collectUrl(lang)} onClick={follow}>
                    {t.mistakes.actions.collect}
                  </LinkButton>
                )}
                {restOf(state, rows, now) === 'learnt' && (
                  <LinkButton href={localePath(lang, 'play')}>{t.mistakes.actions.play}</LinkButton>
                )}
                <LinkButton href={puzzlesUrl(lang, 'mixed')} onClick={follow}>
                  {t.mistakes.actions.usual}
                </LinkButton>
              </div>
            )}
            {isOwn && isUnfinished(search) && (
              <a className={own.line} href={collectUrl(lang)} onClick={follow}>
                {searchText(search, t.mistakes.collect)}
              </a>
            )}
            {isWide && bar}
          </div>
        }
      />
      {!isWide && bar}
      {/* The moves that play themselves, for whoever cannot see them on the board. */}
      <p className="visually-hidden" role="status" data-testid="spoken">
        {solver && playsItself(solver) && spokenMove(lastMoveOf(solver)!, t)}
      </p>
      {/* For the end-to-end tests: see e2e/helpers.ts. */}
      <span className="visually-hidden" data-testid="fen" aria-hidden="true">
        {shown?.fen}
      </span>
    </div>
  );
}
