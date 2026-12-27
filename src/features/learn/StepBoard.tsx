// The board of a step: the position with everything the step shows on it, and whatever the
// learner may do there. Right and wrong squares carry a tick or a cross besides their
// colour.
import { Check, Star, X } from 'lucide-react';
import { useId, useRef, useState, type KeyboardEvent, type ReactNode } from 'react';
import { Board, type BoardProps, type PieceCode, type SquareTone } from '@/board';
import { freeDests, pieceAt, turnOf, type Square } from '@/chess';
import type { Step } from '@/content/lessons/schema';
import { useI18n } from '@/i18n/react';
import { cx } from '@/lib/cx';
import { FocusKeeper } from './FocusKeeper';
import type { LessonAction, StepState } from './player';
import { nextSquare } from './squares';
import styles from './StepBoard.module.css';

export interface StepBoardProps {
  task: Step;
  step: StepState;
  act: (action: LessonAction) => boolean;
}

export function StepBoard({ task, step, act }: StepBoardProps) {
  const start = task.board;
  if (!start) {
    // The board of a step that has none keeps the place, so that nothing moves.
    return (
      <div className={styles.unused} inert>
        <Board fen={step.fen} userDrawing={false} />
      </div>
    );
  }

  const orientation = start.orientation ?? 'white';
  const isReady = step.phase === 'ready';
  // Arrows and marked squares belong to the position the step begins with.
  const isAtStart = step.lastMove === null;
  const { tones, markers } = drawnOn(task, step, isAtStart ? (start.squares ?? []) : []);

  const shown: BoardProps = {
    fen: step.fen,
    orientation,
    lastMove: step.lastMove,
    arrows: isAtStart ? start.arrows?.map(([from, to]) => ({ from, to })) : undefined,
    squareTones: tones,
    markers,
  };
  const onMove: BoardProps['onMove'] = (move) => act({ type: 'move', move });

  // A learner who is quicker than the wrong move goes back need not wait for it: the press
  // takes it back first and then picks up what it was meant for.
  const takeBack = () => act({ type: 'return' });
  // In a `collect` step the piece goes back to where it began.
  const goesBackTo = step.before && (step.before.piece ?? step.lastMove?.from ?? null);

  switch (task.type) {
    case 'move':
    case 'line': {
      const side = turnOf(step.fen) === 'w' ? 'white' : 'black';
      return (
        <FocusKeeper goesBackTo={goesBackTo} onPointerDownCapture={takeBack}>
          <Board {...shown} movable={isReady ? side : 'none'} onMove={onMove} promotion="ask" />
        </FocusKeeper>
      );
    }
    case 'collect': {
      const color = step.piece && pieceAt(step.fen, step.piece)?.color;
      const dests = new Map(step.piece ? [[step.piece, freeDests(step.fen, step.piece)]] : []);
      return (
        <FocusKeeper goesBackTo={goesBackTo} onPointerDownCapture={takeBack}>
          <Board
            {...shown}
            movable={isReady && color ? (color === 'w' ? 'white' : 'black') : 'none'}
            dests={dests}
            onMove={onMove}
            promotion="never"
          />
        </FocusKeeper>
      );
    }
    case 'select':
      return (
        <SelectBoard
          shown={shown}
          step={step}
          orientation={orientation}
          onToggle={(square) => act({ type: 'toggle', square })}
        />
      );
    default:
      return <Board {...shown} />;
  }
}

function Mark({ tone }: { tone: 'correct' | 'wrong' }) {
  const Icon = tone === 'correct' ? Check : X;
  return (
    <span className={cx(styles.mark, styles[tone])} data-mark-tone={tone}>
      <Icon aria-hidden="true" />
    </span>
  );
}

/** The colours and the signs on the squares of the board. */
function drawnOn(task: Step, step: StepState, highlighted: Square[]) {
  const tones: Partial<Record<Square, SquareTone>> = {};
  const markers: Partial<Record<Square, ReactNode>> = {};
  const answer = (square: Square, tone: 'correct' | 'wrong') => {
    tones[square] = tone;
    markers[square] = <Mark tone={tone} />;
  };

  for (const square of highlighted) tones[square] = 'hint';
  for (const square of step.stars) {
    markers[square] = <Star className={styles.star} data-star="" aria-hidden="true" />;
  }
  if (task.type === 'select') {
    for (const square of step.picked) {
      if (step.phase === 'solved') answer(square, 'correct');
      else if (step.wrongSquares.includes(square)) answer(square, 'wrong');
      else tones[square] = 'target';
    }
  }
  if (step.mark) answer(step.mark.square, step.mark.tone);
  return { tones, markers };
}

interface SelectBoardProps {
  shown: BoardProps;
  step: StepState;
  orientation: 'white' | 'black';
  onToggle: (square: Square) => boolean;
}

/**
 * The board of a step that asks for squares. Clicks and taps are the board's own. For the
 * keyboard the whole board is one stop of the Tab key: the arrow keys lead a frame from
 * square to square and Space marks the square in it.
 */
function SelectBoard({ shown, step, orientation, onToggle }: SelectBoardProps) {
  const { t } = useI18n();
  const words = t.learn.player.squares;
  const helpId = useId();
  const [cursor, setCursor] = useState<Square | null>(null);
  // The square whose mark was just taken off with the keyboard.
  const [cleared, setCleared] = useState<Square | null>(null);
  const last = useRef<Square>(orientation === 'white' ? 'e4' : 'e5');
  const isOpen = step.phase === 'ready';

  function name(square: Square): string {
    const piece = pieceAt(step.fen, square);
    if (!piece) return words.empty(square);
    const code = `${piece.color}${piece.type.toUpperCase()}` as PieceCode;
    return t.board.pieceOn(t.board.pieces[code], square);
  }

  function handleKeyDown(event: KeyboardEvent): void {
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    if (event.key === ' ' || event.key === 'Enter') {
      event.preventDefault();
      if (cursor === null) setCursor(last.current);
      else if (!event.repeat) {
        setCleared(step.picked.includes(cursor) ? cursor : null);
        onToggle(cursor);
      }
      return;
    }
    const to = nextSquare(cursor ?? last.current, event.key, orientation);
    if (to === null) return;
    event.preventDefault();
    // The first key only shows where the frame is.
    const next = cursor === null ? last.current : to;
    last.current = next;
    setCursor(next);
    setCleared(null);
  }

  let state = '';
  if (cursor !== null) {
    if (step.wrongSquares.includes(cursor)) state = `, ${words.wrong}`;
    else if (step.picked.includes(cursor)) state = `, ${words.picked}`;
    else if (cleared === cursor) state = `, ${words.cleared}`;
  }

  const markers = { ...shown.markers };
  if (cursor !== null) {
    markers[cursor] = (
      <>
        {markers[cursor]}
        <span className={styles.cursor} data-cursor="" />
      </>
    );
  }

  return (
    <div
      className={cx(styles.select, isOpen && styles.open)}
      // Arrow keys reach the page from a screen reader only in an application.
      role="application"
      aria-label={words.name}
      aria-describedby={helpId}
      tabIndex={isOpen ? 0 : -1}
      onKeyDown={isOpen ? handleKeyDown : undefined}
      onBlur={() => setCursor(null)}
      onMouseDown={() => setCursor(null)}
    >
      <span id={helpId} hidden>
        {words.instructions}
      </span>
      <Board
        {...shown}
        markers={markers}
        onSquareClick={(square) => {
          last.current = square;
          onToggle(square);
        }}
      />
      <span className="visually-hidden" aria-live="assertive" data-testid="cursor">
        {cursor === null ? '' : name(cursor) + state}
      </span>
    </div>
  );
}
