// A puzzle: the board, and a panel with what is going on, the buttons, what there is to know
// about the puzzle once it has ended, and the learner's results.
import {
  Check,
  ChevronRight,
  ExternalLink,
  Eye,
  Lightbulb,
  Microscope,
  Puzzle as PuzzleIcon,
  RotateCcw,
  SkipForward,
  X,
} from 'lucide-react';
import { type ReactNode, useCallback, useEffect, useMemo, useRef } from 'react';
import { Board, BoardLayout, PieceIcon, type SquareTone } from '@/board';
import type { Square } from '@/chess';
import { useI18n } from '@/i18n/react';
import { cx } from '@/lib/cx';
import { localePath } from '@/lib/paths';
import { useSettings } from '@/storage';
import { Button, LinkButton, Spinner } from '@/ui';
import { puzzlesUrl } from './address';
import type { Puzzle, PuzzleSource } from './puzzleData';
import styles from './PuzzleScreen.module.css';
import {
  type SolverEvent,
  type SolverState,
  fenToSolve,
  isOver,
  lastMoveOf,
  learnerColor,
  positionOf,
  stepDelay,
  waitsForStep,
} from './solver';
import { type StatusText, earnedChange, statusText } from './statusText';
import type { Trainer, TrainerState } from './trainer';
import { follow } from './useAddress';
import { useMoveFocus } from './useMoveFocus';

/** What the board shows until the first puzzle is there. */
const NO_PIECES = '8/8/8/8/8/8/8/8';

export interface PuzzleScreenProps {
  state: TrainerState;
  trainer: Trainer;
  source: PuzzleSource;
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

/** '+16', '−3' with a real minus sign, '0'. */
function signed(change: number): string {
  if (change === 0) return '0';
  return change > 0 ? `+${change}` : `\u2212${-change}`;
}

export function PuzzleScreen({ state, trainer, source }: PuzzleScreenProps) {
  const { lang, t } = useI18n();
  const words = t.puzzles;
  const { status, solver, profile } = state;
  const phase = solver?.phase;
  const puzzle = solver?.puzzle;

  useEffect(() => {
    if (status !== 'ready' || !solver || !waitsForStep(solver)) return;
    const timer = window.setTimeout(() => trainer.dispatch({ type: 'step' }), stepDelay(solver));
    return () => window.clearTimeout(timer);
  }, [status, solver, trainer]);

  // A button that was pressed may be gone the next moment, and the focus with it. It then
  // goes to the button that leads on or, where there is none, to what the panel says.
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
    // What the panel says has the focus only because it was given it here.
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

  const tones = useMemo(() => solver && tonesOf(solver), [solver]);
  const color = puzzle && learnerColor(puzzle) === 'b' ? 'black' : 'white';
  const isEnded = !!solver && isOver(solver);
  const hasEnded = isEnded && (status === 'ready' || status === 'loading');
  const now = statusText(state, words.status);
  const change = earnedChange(state);

  const retry = (
    <Button
      key="retry"
      icon={<RotateCcw />}
      variant={phase === 'wrong' ? 'primary' : 'secondary'}
      ref={phase === 'wrong' ? lead : undefined}
      onClick={() => act({ type: 'retry' })}
    >
      {t.common.actions.retry}
    </Button>
  );

  let buttons: ReactNode;
  if (status === 'failed') {
    buttons = (
      <Button
        key="again"
        className={styles.wide}
        variant="primary"
        icon={<RotateCcw />}
        onClick={next}
        ref={lead}
      >
        {t.common.actions.retry}
      </Button>
    );
  } else if (status === 'empty') {
    buttons = (
      <LinkButton
        key="themes"
        className={styles.wide}
        variant="primary"
        href={puzzlesUrl(lang, source, true)}
        onClick={follow}
        ref={lead}
      >
        {words.actions.themes}
      </LinkButton>
    );
  } else if (hasEnded && puzzle) {
    buttons = (
      <>
        <Button
          key="next"
          className={styles.wide}
          variant="primary"
          icon={<SkipForward />}
          onClick={next}
          aria-busy={status === 'loading'}
          ref={lead}
        >
          {words.actions.next}
        </Button>
        {retry}
        <LinkButton
          key="analyse"
          icon={<Microscope />}
          href={`${localePath(lang, 'analysis')}?fen=${encodeURIComponent(fenToSolve(puzzle))}`}
        >
          {words.actions.analyse}
        </LinkButton>
      </>
    );
  } else {
    buttons = (
      <>
        {phase === 'wrong' || phase === 'showing' ? (
          retry
        ) : (
          <Button
            key="hint"
            icon={<Lightbulb />}
            onClick={() => act({ type: 'hint' })}
            disabled={!solver || solver.hintSquare !== null}
          >
            {t.common.actions.hint}
          </Button>
        )}
        <Button
          key="solution"
          icon={<Eye />}
          onClick={() => act({ type: 'solution' })}
          disabled={!solver || phase === 'showing'}
        >
          {t.common.actions.solution}
        </Button>
      </>
    );
  }

  return (
    <BoardLayout
      board={
        <Board
          // Another puzzle is another board: its pieces do not slide there from the last one.
          key={puzzle?.id ?? 'none'}
          fen={solver ? positionOf(solver) : NO_PIECES}
          orientation={color}
          movable={status === 'ready' && phase === 'solving' ? color : 'none'}
          onMove={(move) => act({ type: 'move', move })}
          lastMove={solver && lastMoveOf(solver)}
          squareTones={tones ?? undefined}
          promotion="ask"
        />
      }
      side={
        <div className={styles.panel}>
          <header className={styles.header}>
            <h1 className={styles.title} tabIndex={-1}>
              {words.title}
            </h1>
            <a
              className={styles.theme}
              href={puzzlesUrl(lang, source, true)}
              onClick={follow}
              data-testid="theme"
            >
              <PuzzleIcon className={styles.themeIcon} aria-hidden="true" />
              <span className={styles.themeName}>
                <span className={styles.themeLabel}>{words.theme}</span>{' '}
                {source === 'mixed' ? words.all.name : words.themes[source].name}
              </span>
              <span className={styles.change}>
                {words.chooseTheme}
                <ChevronRight aria-hidden="true" />
              </span>
            </a>
          </header>

          <section className={cx(styles.status, styles[now.tone])}>
            <Sign sign={now.sign} />
            <div className={styles.said} role="status" data-testid="status">
              <p className={styles.saidTitle} ref={said} tabIndex={-1}>
                {now.title}
              </p>
              {now.text && <p className={styles.saidText}>{now.text}</p>}
            </div>
            {change !== null && (
              <p
                className={cx(styles.points, change > 0 && styles.up, change < 0 && styles.down)}
                data-testid="change"
              >
                <span className="visually-hidden">{words.stats.change} </span>
                {signed(change)}
              </p>
            )}
          </section>

          <div className={styles.buttons}>{buttons}</div>

          {hasEnded && puzzle && <About puzzle={puzzle} source={source} />}

          <dl className={styles.stats} aria-label={words.stats.name} data-testid="stats">
            <Figure name={words.stats.rating} value={profile?.rating} />
            <Figure name={words.stats.streak} value={profile?.streak} />
            <Figure name={words.stats.solved} value={profile?.solved} />
            <Figure name={words.stats.failed} value={profile?.failed} />
            <Figure name={words.stats.bestStreak} value={profile?.bestStreak} />
          </dl>

          {/* For the end-to-end tests: see e2e/helpers.ts. */}
          <span className="visually-hidden" data-testid="fen" aria-hidden="true">
            {solver && positionOf(solver)}
          </span>
        </div>
      }
    />
  );
}

function Sign({ sign }: { sign: StatusText['sign'] }) {
  const [settings] = useSettings();
  switch (sign) {
    case 'w':
    case 'b':
      return (
        <span className={cx(styles.sign, styles.king)}>
          <PieceIcon piece={`${sign}K`} set={settings.pieceSet} />
        </span>
      );
    case 'loading':
      return (
        <span className={styles.sign}>
          <Spinner size={26} />
        </span>
      );
    default: {
      const Icon = { right: Check, wrong: X, solution: Eye, none: PuzzleIcon }[sign];
      return (
        <span className={cx(styles.sign, styles.mark)} aria-hidden="true">
          <Icon />
        </span>
      );
    }
  }
}

function Figure({ name, value }: { name: string; value: number | undefined }) {
  return (
    <div>
      <dt>{name}</dt>
      <dd>{value === undefined ? '…' : Math.round(value)}</dd>
    </div>
  );
}

/** What would have given the solution away: the themes of the puzzle, and where it is from. */
function About({ puzzle, source }: { puzzle: Puzzle; source: PuzzleSource }) {
  const { lang, t } = useI18n();
  const words = t.puzzles;
  return (
    <section className={styles.about} aria-label={words.about.name} data-testid="about">
      {puzzle.themes.length > 0 && (
        <div>
          <h2 className={styles.aboutTitle}>{words.about.themes}</h2>
          <ul className={styles.themes}>
            {puzzle.themes.map((theme) => (
              <li key={theme}>
                {theme === source ? (
                  <span className={styles.current} aria-current="true">
                    {words.themes[theme].name}
                  </span>
                ) : (
                  <LinkButton size="sm" href={puzzlesUrl(lang, theme)} onClick={follow}>
                    {words.themes[theme].name}
                  </LinkButton>
                )}
              </li>
            ))}
          </ul>
        </div>
      )}
      <dl className={styles.facts}>
        <div>
          <dt>{words.about.rating}</dt>
          <dd>{puzzle.rating}</dd>
        </div>
        <div>
          <dt>{words.about.lichess}</dt>
          <dd>
            <a
              className={styles.lichess}
              href={`https://lichess.org/training/${puzzle.id}`}
              target="_blank"
              rel="noopener noreferrer"
            >
              {puzzle.id}
              <ExternalLink aria-hidden="true" />
              <span className="visually-hidden"> ({words.about.newTab})</span>
            </a>
          </dd>
        </div>
      </dl>
    </section>
  );
}
