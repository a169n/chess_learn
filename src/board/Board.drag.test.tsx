// What the board answers when the board library reports a drag. happy-dom lays nothing
// out, so a real drag cannot be made here (e2e/board.spec.ts makes them in a browser).
// Instead the library's component is replaced by one that only keeps the options it is
// given, and the tests call the handlers in them as the library would: `onPieceDrag` when
// a drag starts, `onPieceDrop` when it ends. The answer to a drop matters: true tells the
// library that the piece stays where it was dropped.
import { act, fireEvent, render, screen } from '@testing-library/react';
import type { ChessboardOptions } from 'react-chessboard';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { START_FEN, type Square } from '@/chess';
import { DEFAULT_SETTINGS, updateSettings } from '@/storage';
import { AppShell } from '@/ui';
import { Board, type BoardProps } from './Board';
import { playSound } from './sounds';

let options: ChessboardOptions = {};

vi.mock('react-chessboard', async (importOriginal) => ({
  ...(await importOriginal<typeof import('react-chessboard')>()),
  Chessboard: (props: { options: ChessboardOptions }) => {
    options = props.options;
    return null;
  },
}));

vi.mock('./sounds', async (importOriginal) => ({
  ...(await importOriginal<typeof import('./sounds')>()),
  playSound: vi.fn(),
}));

const WHITE_PROMOTES = '8/P7/8/8/8/8/8/k6K w - - 0 1';

beforeEach(() => {
  options = {};
  vi.mocked(playSound).mockClear();
});

afterEach(() => {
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
  test('a piece dropped where it can go is reported and stays there', () => {
    const onMove = vi.fn();
    renderBoard({ onMove });

    expect(drag('g1', 'f3')).toBe(true);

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

  test('it stays when its owner says so, or says nothing', () => {
    renderBoard({ onMove: () => true });
    expect(drag('e2', 'e4')).toBe(true);
  });

  test('it goes back when nobody is told about moves', () => {
    renderBoard();

    expect(drag('e2', 'e4')).toBe(false);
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

    expect(drag('a7', 'a8')).toBe(true);

    expect(onMove).not.toHaveBeenCalled();
    expect(screen.getByRole('dialog', { name: 'Promote to' })).toBeInTheDocument();
    expect(pieceOn('a8')).toEqual({ pieceType: 'wP' });
    expect(pieceOn('a7')).toBeUndefined();
  });

  test('with promotion to a queen switched on, the drop reports the queen at once', () => {
    const onMove = vi.fn();
    updateSettings({ autoQueen: true });
    renderBoard({ fen: WHITE_PROMOTES, onMove });

    expect(drag('a7', 'a8')).toBe(true);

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

    expect(drag('d4', 'a4')).toBe(false);
    expect(drag('d4', 'd8')).toBe(true);

    expect(onMove).toHaveBeenCalledTimes(1);
    expect(onMove).toHaveBeenCalledWith({ from: 'd4', to: 'd8' });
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
