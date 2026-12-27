// What the board does when the board library reports a drag. happy-dom lays nothing
// out, so a real drag cannot be made here (e2e/board.spec.ts makes them in a browser).
// Instead the library's component is replaced by one that only keeps the options it is
// given, and the tests call the handlers in them as the library would: `onPieceDrag` when
// a drag starts, `onPieceDrop` when it ends.
//
// The library takes an answer to a drop: true would tell it that the piece stays where it
// was dropped. The board always answers false and says itself where the piece stands,
// with the position it passes and by switching the sliding off for that one redraw.
import { act, fireEvent, render, screen } from '@testing-library/react';
import { useState } from 'react';
import type { ChessboardOptions } from 'react-chessboard';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { applyMove, START_FEN, type Square } from '@/chess';
import { DEFAULT_SETTINGS, updateSettings } from '@/storage';
import { AppShell } from '@/ui';
import { Board, type BoardMove, type BoardProps } from './Board';
import { playSound } from './sounds';

let options: ChessboardOptions = {};
/** Every redraw of the board as the library was given it: the pieces, and whether they slide. */
let redraws: { pieces: string; slides: boolean }[] = [];

/** The pieces of a position as text, square by square in alphabetical order: 'e1:wK g1:wN'. */
function written(position: ChessboardOptions['position']): string {
  return Object.entries(position as Record<string, { pieceType: string }>)
    .map(([square, piece]) => `${square}:${piece.pieceType}`)
    .sort()
    .join(' ');
}

vi.mock('react-chessboard', async (importOriginal) => ({
  ...(await importOriginal<typeof import('react-chessboard')>()),
  Chessboard: (props: { options: ChessboardOptions }) => {
    options = props.options;
    const redraw = {
      pieces: written(options.position),
      slides: options.showAnimations === true,
    };
    const last = redraws.at(-1);
    if (last?.pieces !== redraw.pieces || last.slides !== redraw.slides) redraws.push(redraw);
    return null;
  },
}));

vi.mock('./sounds', async (importOriginal) => ({
  ...(await importOriginal<typeof import('./sounds')>()),
  playSound: vi.fn(),
}));

const WHITE_PROMOTES = '8/P7/8/8/8/8/8/k6K w - - 0 1';
/** White can castle on either side. */
const CAN_CASTLE = 'r3k2r/pppppppp/8/8/8/8/PPPPPPPP/R3K2R w KQkq - 0 1';
/** White's pawn on e5 can take the pawn on d5 in passing. */
const EN_PASSANT = '4k3/8/8/3pP3/8/8/8/4K3 w - d6 0 2';

beforeEach(() => {
  options = {};
  redraws = [];
  vi.mocked(playSound).mockClear();
});

afterEach(() => {
  vi.useRealTimers();
  updateSettings(DEFAULT_SETTINGS);
  localStorage.clear();
});

function renderBoard(props: Partial<BoardProps> = {}) {
  return render(
    <AppShell lang="en">
      <Board fen={START_FEN} movable="both" {...props} />
    </AppShell>,
  );
}

/** The same, with a way to pass other props later, as an owner does. */
function renderBoardWith(props: Partial<BoardProps> = {}) {
  const view = renderBoard(props);
  return {
    update(next: Partial<BoardProps>) {
      view.rerender(
        <AppShell lang="en">
          <Board fen={START_FEN} movable="both" {...props} {...next} />
        </AppShell>,
      );
    },
  };
}

/**
 * A screen with a game on it: it plays the moves the board reports by the rules of chess
 * and passes the new position back in the same update. With `refuse` it takes no move.
 * "Take back" shows the position it started with.
 */
function Game({ fen: first, refuse = false }: { fen: string; refuse?: boolean }) {
  const [fen, setFen] = useState(first);
  function play(move: BoardMove): boolean {
    const played = refuse ? null : applyMove(fen, move);
    if (played) setFen(played.fen);
    return played !== null;
  }
  return (
    <AppShell lang="en">
      <Board fen={fen} movable="both" onMove={play} />
      <button type="button" onClick={() => setFen(first)}>
        Take back
      </button>
    </AppShell>
  );
}

/** The piece on a square as the library names it when it reports a drag. */
function pieceOn(square: Square) {
  const position = options.position as Record<string, { pieceType: string }>;
  return position[square];
}

function startDrag(square: Square): void {
  act(() => options.onPieceDrag!({ isSparePiece: false, piece: pieceOn(square), square }));
}

/** Ends a drag; `to` is null when the piece is let go outside the board. */
function drop(from: Square, to: Square | null): boolean {
  let answer = false;
  act(() => {
    answer = options.onPieceDrop!({
      piece: { isSparePiece: false, position: from, pieceType: pieceOn(from).pieceType },
      sourceSquare: from,
      targetSquare: to,
    });
  });
  return answer;
}

function drag(from: Square, to: Square | null): boolean {
  startDrag(from);
  return drop(from, to);
}

/** Whether the board draws a square as selected. */
function isSelected(square: Square): boolean {
  const { container, unmount } = render(
    options.squareRenderer!({ piece: null, square, children: null }),
  );
  const selected = container.querySelector('[data-selected]') !== null;
  unmount();
  return selected;
}

const canDrag = (square: Square) =>
  options.canDragPiece!({ isSparePiece: false, piece: pieceOn(square), square });

describe('Board: the end of a drag', () => {
  test('a piece dropped where it can go is reported, once and in silence', () => {
    const onMove = vi.fn();
    renderBoard({ onMove });

    drag('g1', 'f3');

    expect(onMove).toHaveBeenCalledTimes(1);
    expect(onMove).toHaveBeenCalledWith({ from: 'g1', to: 'f3' });
    expect(playSound).not.toHaveBeenCalled();
  });

  test('it goes back when its owner refuses the move', () => {
    const onMove = vi.fn(() => false);
    renderBoard({ onMove });

    expect(drag('g1', 'f3')).toBe(false);

    expect(onMove).toHaveBeenCalledTimes(1);
    expect(isSelected('g1')).toBe(false);
  });

  test('it goes back when nobody is told about moves', () => {
    renderBoard();

    expect(drag('e2', 'e4')).toBe(false);
  });

  test('the library is never told that a dropped piece stays', () => {
    // Told so, it moves the rook of a castle by a timer it never stops (see `place`).
    renderBoard({ onMove: () => true });
    expect(drag('e2', 'e4')).toBe(false);
    expect(drag('g1', 'f3')).toBe(false);

    render(<Game fen={CAN_CASTLE} />);
    expect(drag('e1', 'g1')).toBe(false);
  });

  test('dropped where it cannot go it goes back, with the sound of a move that is not allowed', () => {
    const onMove = vi.fn();
    renderBoard({ onMove });

    expect(drag('e2', 'e5')).toBe(false);

    expect(onMove).not.toHaveBeenCalled();
    expect(playSound).toHaveBeenCalledTimes(1);
    expect(playSound).toHaveBeenCalledWith('illegal');
    // It stays in hand.
    expect(isSelected('e2')).toBe(true);
  });

  test('let go outside the board it goes back in silence and stays in hand', () => {
    const onMove = vi.fn();
    renderBoard({ onMove });

    expect(drag('e2', null)).toBe(false);

    expect(onMove).not.toHaveBeenCalled();
    expect(playSound).not.toHaveBeenCalled();
    expect(isSelected('e2')).toBe(true);
  });

  test('a drag picks the piece up, and one that ends on its own square leaves it in hand', () => {
    renderBoard();
    expect(isSelected('e2')).toBe(false);

    startDrag('e2');
    expect(isSelected('e2')).toBe(true);

    expect(drop('e2', 'e2')).toBe(false);
    expect(isSelected('e2')).toBe(true);
    expect(playSound).not.toHaveBeenCalled();
  });

  test('a second drag that ends on its own square puts the piece down, as a second click does', () => {
    renderBoard();
    drag('e2', 'e2');
    expect(isSelected('e2')).toBe(true);

    expect(drag('e2', 'e2')).toBe(false);

    expect(isSelected('e2')).toBe(false);
  });

  test('dragging another piece takes that one in hand instead', () => {
    renderBoard();
    drag('e2', 'e2');

    startDrag('g1');

    expect(isSelected('g1')).toBe(true);
    expect(isSelected('e2')).toBe(false);
  });

  test('a pawn dropped on the last rank stays there while the picker asks, and nothing is reported yet', () => {
    const onMove = vi.fn();
    renderBoard({ fen: WHITE_PROMOTES, onMove });

    drag('a7', 'a8');

    expect(onMove).not.toHaveBeenCalled();
    expect(screen.getByRole('dialog', { name: 'Promote to' })).toBeInTheDocument();
    expect(pieceOn('a8')).toEqual({ pieceType: 'wP' });
    expect(pieceOn('a7')).toBeUndefined();
  });

  test('with promotion to a queen switched on, the drop reports the queen at once', () => {
    const onMove = vi.fn();
    updateSettings({ autoQueen: true });
    renderBoard({ fen: WHITE_PROMOTES, onMove });

    drag('a7', 'a8');

    expect(onMove).toHaveBeenCalledWith({ from: 'a7', to: 'a8', promotion: 'q' });
    expect(screen.queryByRole('dialog')).toBeNull();
  });

  test('a drop follows the moves its owner gives, not the rules of chess', () => {
    const onMove = vi.fn();
    renderBoard({
      fen: '8/8/8/8/3R4/8/8/8',
      dests: new Map([['d4', ['d8']]]),
      onMove,
    });

    drag('d4', 'a4');
    expect(onMove).not.toHaveBeenCalled();
    drag('d4', 'd8');

    expect(onMove).toHaveBeenCalledTimes(1);
    expect(onMove).toHaveBeenCalledWith({ from: 'd4', to: 'd8' });
  });
});

describe('Board: where a dropped piece stands', () => {
  // A piece that was dropped stands on its square already. The board shows the position
  // its owner passes in answer without sliding anything, for that one redraw.
  test('the position after the move is shown at once, and after that moves slide again', () => {
    vi.useFakeTimers();
    render(<Game fen={START_FEN} />);
    const before = redraws.length;

    drag('g1', 'f3');

    const [after, ...more] = redraws.slice(before);
    expect(after.slides).toBe(false);
    expect(after.pieces).toContain('f3:wN');
    expect(after.pieces).not.toContain('g1:');
    expect(more).toEqual([]);

    act(() => void vi.runAllTimers());
    expect(redraws.slice(before)).toEqual([after, { pieces: after.pieces, slides: true }]);
  });

  test('a king dropped two squares away stands there at once, and then its rook slides to it', () => {
    vi.useFakeTimers();
    render(<Game fen={CAN_CASTLE} />);
    const before = redraws.length;

    drag('e1', 'g1');

    // First the king alone, put down: the rook has not moved yet.
    const [king, ...more] = redraws.slice(before);
    expect(king.slides).toBe(false);
    expect(king.pieces).toContain('g1:wK');
    expect(king.pieces).toContain('h1:wR');
    expect(king.pieces).not.toContain('e1:');
    expect(king.pieces).not.toContain('f1:');
    expect(more).toEqual([]);

    // Then the position of the game, with sliding on: the library moves the rook.
    act(() => void vi.runAllTimers());
    const [, rook, ...rest] = redraws.slice(before);
    expect(rook.slides).toBe(true);
    expect(rook.pieces).toContain('g1:wK');
    expect(rook.pieces).toContain('f1:wR');
    expect(rook.pieces).not.toContain('h1:');
    expect(rest).toEqual([]);
  });

  test('the same on the other side, for Black', () => {
    vi.useFakeTimers();
    render(<Game fen={CAN_CASTLE.replace(' w ', ' b ')} />);
    const before = redraws.length;

    drag('e8', 'c8');
    act(() => void vi.runAllTimers());

    const [king, rook] = redraws.slice(before);
    expect(king).toMatchObject({ slides: false });
    expect(king.pieces).toContain('c8:bK');
    expect(king.pieces).toContain('a8:bR');
    expect(rook).toMatchObject({ slides: true });
    expect(rook.pieces).toContain('c8:bK');
    expect(rook.pieces).toContain('d8:bR');
    expect(rook.pieces).not.toContain('a8:');
  });

  test('a pawn that takes in passing stands there, and the pawn it took is gone at once', () => {
    vi.useFakeTimers();
    render(<Game fen={EN_PASSANT} />);
    const before = redraws.length;

    drag('e5', 'd6');

    const [after, ...more] = redraws.slice(before);
    expect(after).toEqual({ pieces: 'd6:wP e1:wK e8:bK', slides: false });
    expect(more).toEqual([]);
  });

  test('a pawn that becomes a queen without being asked is a queen at once', () => {
    vi.useFakeTimers();
    updateSettings({ autoQueen: true });
    render(<Game fen={WHITE_PROMOTES} />);
    const before = redraws.length;

    drag('a7', 'a8');

    const [after, ...more] = redraws.slice(before);
    expect(after.slides).toBe(false);
    expect(after.pieces).toContain('a8:wQ');
    expect(more).toEqual([]);
  });

  test('a pawn dropped on the last rank does not slide there, and neither does the piece it becomes', () => {
    vi.useFakeTimers();
    render(<Game fen={WHITE_PROMOTES} />);
    const before = redraws.length;

    drag('a7', 'a8');
    expect(redraws.slice(before)).toEqual([{ pieces: 'a1:bK a8:wP h1:wK', slides: false }]);
    act(() => void vi.runAllTimers());

    fireEvent.click(screen.getByRole('button', { name: 'Knight' }));
    expect(redraws.at(-1)).toEqual({ pieces: 'a1:bK a8:wN h1:wK', slides: false });
    act(() => void vi.runAllTimers());
    expect(redraws.at(-1)).toEqual({ pieces: 'a1:bK a8:wN h1:wK', slides: true });
  });

  test('a piece whose move is refused changes nothing, and the next position slides as ever', () => {
    vi.useFakeTimers();
    render(<Game fen={START_FEN} refuse />);
    const before = redraws.length;

    drag('g1', 'f3');
    act(() => void vi.runAllTimers());

    expect(redraws.slice(before)).toEqual([]);
    expect(redraws.at(-1)?.slides).toBe(true);
  });

  test('with an owner that plays the move later, the piece slides when the position comes', () => {
    vi.useFakeTimers();
    const { update } = renderBoardWith({ onMove: () => true });
    const before = redraws.length;

    drag('g1', 'f3');
    act(() => void vi.runAllTimers());
    update({ fen: applyMove(START_FEN, 'Nf3')!.fen });

    const after = redraws.slice(before).at(-1)!;
    expect(after.slides).toBe(true);
    expect(after.pieces).toContain('f3:wN');
  });

  test('a castle that is taken back before its rook has set off ends on the position before it', () => {
    vi.useFakeTimers();
    render(<Game fen={CAN_CASTLE} />);
    const start = redraws.at(-1)!.pieces;

    drag('e1', 'g1');
    fireEvent.click(screen.getByRole('button', { name: 'Take back' }));
    act(() => void vi.advanceTimersByTime(1000));

    expect(redraws.at(-1)).toEqual({ pieces: start, slides: true });
  });
});

describe('Board: which pieces can be dragged', () => {
  test('the pieces of the side to move, and no others', () => {
    renderBoard();

    expect(canDrag('e2')).toBe(true);
    expect(canDrag('a1')).toBe(true);
    expect(canDrag('e7')).toBe(false);
  });

  test('none on a board that is only shown', () => {
    renderBoard({ movable: 'none' });

    expect(options.allowDragging).toBe(false);
    expect(canDrag('e2')).toBe(false);
  });

  test('none while the promotion picker is open', () => {
    renderBoard({ fen: WHITE_PROMOTES });
    expect(canDrag('h1')).toBe(true);

    drag('a7', 'a8');

    expect(canDrag('h1')).toBe(false);
    expect(canDrag('a8')).toBe(false);
  });

  test('a dragged piece never makes the page scroll', () => {
    renderBoard();

    expect(options.allowAutoScroll).toBe(false);
  });
});

describe('Board: the arrow keys while a piece is carried', () => {
  // A piece that has the focus is picked up with Space and carried with the arrow keys.
  // The library that does it starts to listen for them a moment after the piece is up;
  // until then nobody would stop the page from scrolling, or the game from stepping back
  // (GameNav listens for the same keys).
  const ARROWS = ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'];

  /** Presses a key on the board. False when the board took the key for itself. */
  function press(key: string): boolean {
    return fireEvent.keyDown(screen.getByRole('group', { name: 'Chessboard' }), { key });
  }

  test('belong to the piece from the moment it is picked up', () => {
    renderBoard();

    startDrag('g1');

    expect(ARROWS.map(press)).toEqual([false, false, false, false]);
  });

  test("are nobody's on the board while nothing is carried", () => {
    renderBoard();

    expect(ARROWS.map(press)).toEqual([true, true, true, true]);
  });

  test('are given back when the piece is put down', () => {
    renderBoard({ onMove: vi.fn() });

    drag('g1', 'f3');

    expect(ARROWS.map(press)).toEqual([true, true, true, true]);
  });

  test('are given back when the piece goes back to its square', () => {
    renderBoard();

    drag('g1', 'g5');
    expect(press('ArrowLeft')).toBe(true);

    drag('g1', null);
    expect(press('ArrowLeft')).toBe(true);
  });

  test('are given back when the carrying is given up with Escape', () => {
    renderBoard();
    startDrag('g1');

    act(() => options.onPieceDragCancel!());

    expect(ARROWS.map(press)).toEqual([true, true, true, true]);
  });

  test('a carry that was given up leaves the piece in hand, and a tap puts it down', () => {
    renderBoard();
    startDrag('g1');
    act(() => options.onPieceDragCancel!());
    expect(isSelected('g1')).toBe(true);

    // A tap comes with no press before it.
    act(() => options.onSquareClick!({ piece: pieceOn('g1'), square: 'g1' }));

    expect(isSelected('g1')).toBe(false);
  });

  test('no other key is taken while a piece is carried', () => {
    renderBoard();

    startDrag('g1');

    expect(['f', ' ', 'Enter', 'Escape', 'Tab'].map(press)).toEqual([true, true, true, true, true]);
  });
});
