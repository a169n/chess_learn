// A puzzle, from top to bottom: the level, the heading and the theme; the coach with what he
// says; the board; the learner's results; the buttons. In a wide window the board stands at
// the left and everything else beside it, in the same order.
import { ChevronRight } from 'lucide-react';
import { useCallback, useEffect, useMemo, useRef } from 'react';
import { Board, BoardLayout, type SquareTone } from '@/board';
import type { Square } from '@/chess';
import { useI18n } from '@/i18n/react';
import { AboutPuzzle } from './AboutPuzzle';
import { puzzlesUrl } from './address';
import { Bar } from './Bar';
import { LevelBadge } from './LevelBadge';
import { levelOf } from './level';
import type { PuzzleSource } from './puzzleData';
import styles from './PuzzleScreen.module.css';
import { Results } from './Results';
import {
  type SolverEvent,
  type SolverState,
  isOver,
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
import { useMoveFocus } from './useMoveFocus';
import { useWideWindow } from './useWideWindow';

/** What the board shows until the first puzzle is there. */
const NO_PIECES = '8/8/8/8/8/8/8/8';

export interface PuzzleScreenProps {
  state: TrainerState;
  trainer: Trainer;
  source: PuzzleSource;
  watch: Stopwatch;
}

/** The colours on the board: the hint, and whether the learner's move was right. */
function tonesOf(solver: SolverState): Partial<Record<Square, SquareTone>> {
  const { phase, hintSquare } = solver;
  const tones: Partial<Record<Square, SquareTone>> = {};
  const last = lastMoveOf(solver);
  if (last && phase === 'wrong') tones[last.to] = 'wrong';
  if (last && (phase === 'replying' || phase === 'solved')) tones[last.to] = 'correct';
  if (hintSquare) tones[hintSquare] = 'hint';
  return tones;
}

export function PuzzleScreen({ state, trainer, source, watch }: PuzzleScreenProps) {
  const { lang, t } = useI18n();
  const words = t.puzzles;
  const isWide = useWideWindow();
  const { status, solver, profile } = state;
  const phase = solver?.phase;
  const puzzle = solver?.puzzle;

  useEffect(() => {
    if (status !== 'ready' || !solver || !waitsForStep(solver)) return;
    const timer = window.setTimeout(() => trainer.dispatch({ type: 'step' }), stepDelay(solver));
    return () => window.clearTimeout(timer);
  }, [status, solver, trainer]);

  // A button that was pressed may be gone the next moment, and the focus with it. It then
  // goes to the button that leads on or, where there is none, to what the coach says.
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
    // What the coach says has the focus only because it was given it here.
    if (!isLost && active !== said.current) return;
    moveFocus(leading.current ?? said.current);
  }, [status, phase, puzzle, moveFocus]);

  function act(event: SolverEvent): boolean {
    hasActed.current = true;
    return trainer.dispatch(event);
  }
  function next(): void {
    hasActed.current = true;
    trainer.next();
  }

  const look = useLookBack(solver);
  const { shown, isBack } = look;
  const tones = useMemo(() => (solver && !isBack ? tonesOf(solver) : undefined), [solver, isBack]);
  const color = puzzle && learnerColor(puzzle) === 'b' ? 'black' : 'white';
  const canMove = status === 'ready' && phase === 'solving' && !isBack;
  const hasEnded = !!solver && isOver(solver) && (status === 'ready' || status === 'loading');

  const { level } = levelOf(profile?.solved ?? 0);
  const top = (
    <div className={styles.top}>
      <header className={styles.header}>
        <span className={styles.level}>
          <LevelBadge level={level} />
          <span className="visually-hidden">{words.level(level)}</span>
        </span>
        <h1 className={styles.title} tabIndex={-1}>
          {words.title}
        </h1>
        <a
          className={styles.theme}
          href={puzzlesUrl(lang, source, true)}
          onClick={follow}
          title={words.chooseTheme}
          data-testid="theme"
        >
          <span className="visually-hidden">{words.theme}: </span>
          <span className={styles.themeName}>
            {source === 'mixed' ? words.all.name : words.themes[source].name}
          </span>
          <ChevronRight aria-hidden="true" />
        </a>
      </header>
      <Talk
        said={statusText(state, words.status, isBack)}
        change={earnedChange(state)}
        headingRef={said}
      />
    </div>
  );
  const bar = (
    <Bar state={state} look={look} act={act} next={next} lead={lead} moveFocus={moveFocus} />
  );

  return (
    <div className={styles.screen}>
      <BoardLayout
        above={isWide ? undefined : top}
        board={
          <Board
            // Another puzzle is another board: its pieces do not slide there from the last one.
            key={puzzle?.id ?? 'none'}
            fen={shown?.fen ?? NO_PIECES}
            orientation={color}
            movable={canMove ? color : 'none'}
            onMove={(move) => act({ type: 'move', move })}
            lastMove={shown?.lastMove}
            squareTones={tones}
            promotion="ask"
          />
        }
        side={
          <div className={styles.panel}>
            {isWide && top}
            <Results profile={profile} watch={watch} solver={solver} />
            {hasEnded && (
              <AboutPuzzle
                puzzle={solver.puzzle}
                source={source}
                onRetry={() => act({ type: 'retry' })}
              />
            )}
            {isWide && bar}
          </div>
        }
      />
      {!isWide && bar}
      {/* For the end-to-end tests: see e2e/helpers.ts. */}
      <span className="visually-hidden" data-testid="fen" aria-hidden="true">
        {shown?.fen}
      </span>
    </div>
  );
}
