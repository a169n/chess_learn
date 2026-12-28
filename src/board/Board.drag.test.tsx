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
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import type { ChessboardOptions } from 'react-chessboard';
import { afterEach, beforeEach, describe, expect, onTestFinished, test, vi } from 'vitest';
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

/** How often a test has made the library put new elements in the place of its pieces. */
let drawnAnew = 0;
let drawAgain = () => {};

/** Makes the library draw every piece anew, as it does when it likes: the elements are other ones. */
function redrawPieces(): void {
  drawnAnew += 1;
  act(() => drawAgain());
}

/** The pieces the library draws in place of the ones it was given, while a test says so. */
let drawnInstead: ChessboardOptions['position'] | null = null;

/** Makes the library draw other pieces than it is given (null: the ones it is given again). */
function drawInstead(position: ChessboardOptions['position'] | null): void {
  drawnInstead = position;
  act(() => drawAgain());
}

vi.mock('react-chessboard', async (importOriginal) => ({
  ...(await importOriginal<typeof import('react-chessboard')>()),
  Chessboard: function Chessboard(props: { options: ChessboardOptions }) {
    const [, draw] = useState(0);
    drawAgain = () => draw((times) => times + 1);
    options = props.options;
    const redraw = {
      pieces: written(options.position),
      slides: options.showAnimations === true,
    };
    const last = redraws.at(-1);
    if (last?.pieces !== redraw.pieces || last.slides !== redraw.slides) redraws.push(redraw);
    // What the library draws, as far as the board looks for it: a square for each piece,
    // and in it the part of the piece that takes the focus, with the piece inside.
    const position = (drawnInstead ?? options.position) as Record<string, { pieceType: string }>;
    return Object.entries(position).map(([square, piece]) => (
      <div data-square={square} key={`${square} ${drawnAnew}`}>
        <div role="button" tabIndex={0}>
          <div data-piece={piece.pieceType} />
        </div>
      </div>
    ));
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
  drawnAnew = 0;
  drawnInstead = null;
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

/**
 * What the library keeps of the moment a drag began: the piece, and the handler of the drop
 * that it had then. It calls that one at the end of the drag, whatever it has been given
 * in between.
 */
let begun: { pieceType: string; onPieceDrop: ChessboardOptions['onPieceDrop'] };

function startDrag(square: Square): void {
  const { pieceType } = pieceOn(square);
  act(() => options.onPieceDrag!({ isSparePiece: false, piece: pieceOn(square), square }));
  begun = { pieceType, onPieceDrop: options.onPieceDrop };
}

/** Ends a drag; `to` is null when the piece is let go outside the board. */
function drop(from: Square, to: Square | null): boolean {
  let answer = false;
  act(() => {
    answer = begun.onPieceDrop!({
      piece: { isSparePiece: false, position: from, pieceType: begun.pieceType },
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

const board = () => screen.getByRole('group', { name: 'Chessboard' });
/** The part of a piece that takes the focus. */
const button = (square: Square) =>
  document.querySelector<HTMLElement>(`[data-square="${square}"] [role="button"]`);

/**
 * Picks a piece up with the keyboard: Space on the piece that has the focus. The library
 * starts a drag for that, as it does for a mouse.
 */
function pickUp(from: Square): void {
  act(() => button(from)!.focus());
  fireEvent.keyDown(button(from)!, { key: ' ' });
  startDrag(from);
}

/**
 * Presses a key while the piece on a square has the focus, as it has all the time it is
 * carried. False when the board took the key for itself.
 */
function press(key: string, on: Square): boolean {
  return fireEvent.keyDown(button(on)!, { key });
}

/** The arrow keys that take a piece from one square to another on a board seen from White's side. */
function keysBetween(from: Square, to: Square): string[] {
  const files = to.charCodeAt(0) - from.charCodeAt(0);
  const ranks = Number(to[1]) - Number(from[1]);
  return [
    ...Array<string>(Math.abs(files)).fill(files > 0 ? 'ArrowRight' : 'ArrowLeft'),
    ...Array<string>(Math.abs(ranks)).fill(ranks > 0 ? 'ArrowUp' : 'ArrowDown'),
  ];
}

/**
 * A whole carry with the keyboard: Space on the piece, the arrow keys, and Space to put it
 * down. The library hears nothing of the arrow keys, so for it the piece is put down on
 * the square it was picked up from.
 */
function carry(from: Square, to: Square): void {
  pickUp(from);
  for (const key of keysBetween(from, to)) press(key, from);
  press(' ', from);
  drop(from, from);
}

/**
 * What the board draws of a piece carried with the keyboard: the squares that show the
 * ring of the square it is over, and the squares that show its picture, with the piece.
 */
function drawnOfCarry(): { rings: Square[]; pictures: string[] } {
  const rings: Square[] = [];
  const pictures: string[] = [];
  for (const file of 'abcdefgh') {
    for (const rank of '12345678') {
      const square = `${file}${rank}`;
      const { container, unmount } = render(
        options.squareRenderer!({ piece: null, square, children: null }),
      );
      if (container.querySelector('[data-carried-over]')) rings.push(square);
      const picture = container.querySelector('[data-carried]');
      if (picture) pictures.push(`${picture.getAttribute('data-carried')} on ${square}`);
      unmount();
    }
  }
  return { rings, pictures };
}

/** The square the board draws a piece carried with the keyboard over, if any. */
function carriedOver(): Square | null {
  const { rings } = drawnOfCarry();
  expect(rings.length).toBeLessThan(2);
  return rings[0] ?? null;
}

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

  test('one that ends on its own square is a click on that square, for its owner too', () => {
    // The library takes a press that slips on a piece for a drag, and reports no click.
    const onSquareClick = vi.fn();
    renderBoard({ onSquareClick, onMove: vi.fn() });

    drag('e2', 'e2');
    expect(onSquareClick.mock.calls).toEqual([['e2']]);

    drag('e2', null);
    drag('e2', 'e5');
    drag('e2', 'e4');
    expect(onSquareClick).toHaveBeenCalledTimes(1);
  });

  test('a piece the keyboard picks up and puts down again clicks nothing', () => {
    const onSquareClick = vi.fn();
    renderBoard({ onSquareClick });

    carry('e2', 'e2');

    expect(onSquareClick).not.toHaveBeenCalled();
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

describe('Board: when something changes while a piece is in the air', () => {
  // Any redraw will do: a hint that arrives, a game that ends, a move that is taken back.
  // The piece is put down on the board as it is then, and reported to the owner of then.
  const said = () => screen.getByRole('status').textContent;

  test('a board that can no longer be moved reports nothing', () => {
    const onMove = vi.fn();
    const { update } = renderBoardWith({ onMove });
    startDrag('e2');

    update({ movable: 'none' });
    drop('e2', 'e4');

    expect(onMove).not.toHaveBeenCalled();
    expect(playSound).not.toHaveBeenCalled();
    expect(said()).toBe('Put back on e2.');
  });

  test('neither does one whose owner has taken the moves away', () => {
    const onMove = vi.fn();
    const rook = { fen: '8/8/8/8/3R4/8/8/8', onMove };
    const { update } = renderBoardWith({ ...rook, dests: new Map([['d4', ['a4']]]) });
    startDrag('d4');

    update({ dests: new Map() });
    drop('d4', 'a4');

    expect(onMove).not.toHaveBeenCalled();
  });

  test('the move goes to the owner as it is now, not as it was when the piece was picked up', () => {
    const before = vi.fn();
    const now = vi.fn(() => false);
    const { update } = renderBoardWith({ onMove: before });
    startDrag('e2');

    update({ onMove: now });
    drop('e2', 'e4');

    expect(before).not.toHaveBeenCalled();
    expect(now.mock.calls).toEqual([[{ from: 'e2', to: 'e4' }]]);
    expect(said()).toBe('It cannot go there. Put back on e2.');
  });

  test('a piece that is gone, or has become another one, is not put down', () => {
    const onMove = vi.fn();
    const { update } = renderBoardWith({ onMove });

    startDrag('e2');
    update({ fen: 'rnbqkbnr/pppppppp/8/8/8/8/PPPP1PPP/RNBQKBNR w KQkq - 0 1' });
    drop('e2', 'e4');

    update({ fen: START_FEN });
    startDrag('e2');
    update({ fen: 'rnbqkbnr/pppppppp/8/8/8/8/PPPPQPPP/RNB1KBNR w KQkq - 0 1' });
    // The queen can go to e3 as well: it is not the piece in the learner's hand.
    drop('e2', 'e3');

    expect(onMove).not.toHaveBeenCalled();
  });

  test('a move that the position of now does not allow is not reported', () => {
    const onMove = vi.fn();
    const { update } = renderBoardWith({ onMove });
    startDrag('e2');

    // A black pawn stands on e4 now.
    update({ fen: 'rnbqkbnr/pppp1ppp/8/8/4p3/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1' });
    drop('e2', 'e4');

    expect(onMove).not.toHaveBeenCalled();
  });

  test('a piece carried with the keyboard is put down on the position of now', () => {
    const onMove = vi.fn();
    const { update } = renderBoardWith({ onMove });
    pickUp('e2');
    press('ArrowUp', 'e2');
    press('ArrowUp', 'e2');

    update({ fen: 'rnbqkbnr/pppp1ppp/8/8/4p3/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1' });
    press(' ', 'e2');
    drop('e2', 'e2');

    expect(onMove).not.toHaveBeenCalled();
    expect(carriedOver()).toBeNull();
  });

  test('a finger that slips on a piece in hand puts it down, also where the hand is newer than the position', () => {
    // The library begins a drag with the handler it had when the position last changed: the
    // piece was not in hand then. A tap comes with no press before it.
    renderBoard();
    const { onPieceDrag } = options;
    act(() => options.onSquareClick!({ piece: pieceOn('e2'), square: 'e2' }));
    expect(isSelected('e2')).toBe(true);

    act(() => onPieceDrag!({ isSparePiece: false, piece: pieceOn('e2'), square: 'e2' }));
    begun = { pieceType: 'wP', onPieceDrop: options.onPieceDrop };
    drop('e2', 'e2');

    expect(isSelected('e2')).toBe(false);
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

describe('Board: when the library draws other pieces than it was given', () => {
  // The library moves its pieces by timers of its own and does not stop every one of them
  // when another position comes: a pawn that slides to the last rank and becomes a piece
  // there is drawn by such a timer. When it runs out, the position of that moment is on
  // the board again, whatever has come since. The board looks, once the time of a slide
  // is over, and passes the position again where the library draws another.
  const AFTER_E4 = applyMove(START_FEN, 'e4')!.fen;
  /** Longer than a slide takes with the usual setting (200 ms), and than the board waits after it. */
  const SETTLED = 400;

  test('the position is passed again, once the time of a slide is over', () => {
    vi.useFakeTimers();
    const { update } = renderBoardWith();
    const start = options.position;
    update({ fen: AFTER_E4 });
    const given = options.position;
    expect(given).not.toBe(start);

    // The library has drawn the pieces of the start again.
    drawInstead(start);
    act(() => void vi.advanceTimersByTime(150));
    // A slide takes 200 ms: until then the pieces may be anywhere.
    expect(options.position).toBe(given);

    act(() => void vi.advanceTimersByTime(SETTLED));
    // Another object, so that the library takes it for a new position; the same pieces.
    expect(options.position).not.toBe(given);
    expect(written(options.position)).toBe(written(given));
    expect(options.showAnimations).toBe(true);
  });

  test('nothing is passed again while the library draws what it was given', () => {
    vi.useFakeTimers();
    const { update } = renderBoardWith();
    const start = options.position;

    act(() => void vi.advanceTimersByTime(5000));
    expect(options.position).toBe(start);

    update({ fen: AFTER_E4 });
    const given = options.position;
    act(() => void vi.advanceTimersByTime(5000));
    expect(options.position).toBe(given);
  });

  test('once for a position, however long the library draws another', () => {
    vi.useFakeTimers();
    const { update } = renderBoardWith();
    const start = options.position;
    update({ fen: AFTER_E4 });
    drawInstead(start);

    act(() => void vi.advanceTimersByTime(SETTLED));
    const again = options.position;
    act(() => void vi.advanceTimersByTime(5000));

    expect(options.position).toBe(again);
  });

  test('with the slow setting it waits for the longer slide', () => {
    vi.useFakeTimers();
    updateSettings({ animation: 'slow' });
    const { update } = renderBoardWith();
    const start = options.position;
    update({ fen: AFTER_E4 });
    const given = options.position;
    drawInstead(start);

    // A slide takes 350 ms now.
    act(() => void vi.advanceTimersByTime(340));
    expect(options.position).toBe(given);
    act(() => void vi.advanceTimersByTime(SETTLED));
    expect(options.position).not.toBe(given);
  });

  test('a position that comes meanwhile is looked at in its own time', () => {
    vi.useFakeTimers();
    const { update } = renderBoardWith();
    const start = options.position;
    update({ fen: AFTER_E4 });
    drawInstead(start);
    act(() => void vi.advanceTimersByTime(250));

    // Before the board has looked, the next move is there, and the library draws it.
    update({ fen: applyMove(AFTER_E4, 'e5')!.fen });
    const next = options.position;
    drawInstead(null);
    act(() => void vi.advanceTimersByTime(5000));

    expect(options.position).toBe(next);
  });

  test('a pawn that waits on the last rank for its piece is looked at as it is shown', () => {
    vi.useFakeTimers();
    render(<Game fen={WHITE_PROMOTES} />);

    drag('a7', 'a8');
    const waiting = options.position;
    expect(pieceOn('a8')).toEqual({ pieceType: 'wP' });
    act(() => void vi.advanceTimersByTime(5000));

    // The library draws the pawn on a8, as it was told: nothing is passed again.
    expect(options.position).toBe(waiting);
  });
});

describe('Board: what it says to a screen reader while a piece is carried', () => {
  // The words are the dictionary's. (The library's own announcements, in English, are
  // switched off: see Board.test.tsx.)
  const said = () => screen.getByRole('status').textContent;
  /** The carried piece comes to hang over a square, or the mouse passes over one. */
  function over(square: Square): void {
    act(() => options.onMouseOverSquare!({ piece: pieceOn(square) ?? null, square }));
  }

  test('says which piece was picked up', () => {
    renderBoard();
    expect(said()).toBe('');

    startDrag('g1');

    expect(said()).toBe('Picked up: White knight, g1.');
  });

  test('says each square the piece comes over, and what stands on it', () => {
    // After 1. e4 d5: the pawn on e4 can go on, or take.
    renderBoard({ fen: 'rnbqkbnr/ppp1pppp/8/3p4/4P3/8/PPPP1PPP/RNBQKBNR w KQkq - 0 2' });
    startDrag('e4');

    // It hangs over its own square at first: that is no news.
    over('e4');
    expect(said()).toBe('Picked up: White pawn, e4.');
    over('e5');
    expect(said()).toBe('e5');
    over('d5');
    expect(said()).toBe('Black pawn, d5');
    // Back over the square it came from.
    over('e4');
    expect(said()).toBe('e4');
  });

  test('says nothing of the squares the mouse merely passes over', () => {
    renderBoard();

    over('e4');
    over('e2');

    expect(said()).toBe('');
  });

  test('says so when the piece cannot go where it was put down', () => {
    renderBoard({ onMove: vi.fn() });

    drag('e2', 'e5');

    expect(said()).toBe('It cannot go there. Put back on e2.');
  });

  test('says so when its owner does not take the move', () => {
    renderBoard({ onMove: () => false });

    drag('e2', 'e4');

    expect(said()).toBe('It cannot go there. Put back on e2.');
  });

  test('says that the piece is back when it was let go outside the board or on its own square', () => {
    renderBoard();

    drag('e2', null);
    expect(said()).toBe('Put back on e2.');

    drag('g1', 'g1');
    expect(said()).toBe('Put back on g1.');
  });

  test('says that the piece is back when the carrying was given up with Escape', () => {
    renderBoard();
    startDrag('g1');

    act(() => options.onPieceDragCancel!());

    expect(said()).toBe('Put back on g1.');
  });

  test('after a move that was played it says no more: the squares it named are no news', () => {
    render(<Game fen={START_FEN} />);
    startDrag('g1');
    over('f3');
    expect(said()).toBe('f3');

    drop('g1', 'f3');

    expect(said()).toBe('');
    // Nor does a square the mouse passes over afterwards count as carried over.
    over('e4');
    expect(said()).toBe('');
  });

  test('speaks Russian on a Russian page', () => {
    render(
      <AppShell lang="ru">
        <Board fen={START_FEN} movable="both" />
      </AppShell>,
    );

    startDrag('g1');
    expect(said()).toBe('Выбрана фигура: белый конь, g1.');
    over('h3');
    expect(said()).toBe('h3');
    drop('g1', 'g5');
    expect(said()).toBe('Так пойти нельзя. Фигура возвращена на g1.');
  });
});

describe('Board: where the focus goes after a move made with the keyboard', () => {
  // The piece that was carried is drawn anew on the square it went to, and what had the
  // focus is gone with the old one. Left alone, the focus falls to the page, and the
  // next Tab begins at the top of it.
  test('the piece that was moved has the focus on its new square', async () => {
    render(<Game fen={START_FEN} />);

    carry('g1', 'f3');

    await vi.waitFor(() => expect(button('f3')).toHaveFocus());
  });

  test('also when it took a piece there', async () => {
    render(<Game fen="rnbqkbnr/ppp1pppp/8/3p4/4P3/8/PPPP1PPP/RNBQKBNR w KQkq - 0 2" />);

    carry('e4', 'd5');

    await vi.waitFor(() => expect(button('d5')).toHaveFocus());
  });

  test('a piece that was dragged with the mouse does not get the focus', async () => {
    render(<Game fen={START_FEN} />);

    fireEvent.pointerDown(board());
    drag('g1', 'f3');

    await vi.waitFor(() => expect(button('f3')).not.toBeNull());
    await new Promise((resolve) => setTimeout(resolve, 20));
    expect(document.body).toHaveFocus();
  });

  test('after a promotion chosen with the keyboard the new piece has the focus', async () => {
    render(<Game fen={WHITE_PROMOTES} />);
    carry('a7', 'a8');
    const picker = screen.getByRole('dialog', { name: 'Promote to' });
    await vi.waitFor(() => expect(picker).toHaveFocus());

    fireEvent.keyDown(picker, { key: 'Enter' });

    await vi.waitFor(() => expect(button('a8')).toHaveFocus());
    expect(pieceOn('a8')).toEqual({ pieceType: 'wQ' });
  });

  test('after a promotion given up with Escape the pawn has the focus, back on its square', async () => {
    render(<Game fen={WHITE_PROMOTES} />);
    carry('a7', 'a8');
    const picker = screen.getByRole('dialog', { name: 'Promote to' });
    await vi.waitFor(() => expect(picker).toHaveFocus());

    fireEvent.keyDown(picker, { key: 'Escape' });

    await vi.waitFor(() => expect(button('a7')).toHaveFocus());
    expect(screen.queryByRole('dialog')).toBeNull();
  });

  test('a promotion chosen with the mouse leaves the focus alone', async () => {
    render(<Game fen={WHITE_PROMOTES} />);
    carry('a7', 'a8');
    await vi.waitFor(() => expect(screen.getByRole('dialog')).toHaveFocus());

    await userEvent.click(screen.getByRole('button', { name: 'Rook' }));

    await vi.waitFor(() => expect(pieceOn('a8')).toEqual({ pieceType: 'wR' }));
    await new Promise((resolve) => setTimeout(resolve, 20));
    expect(button('a8')).not.toHaveFocus();
  });

  test('the focus is not taken from where the learner has gone meanwhile', async () => {
    render(
      <>
        <Game fen={START_FEN} />
        <input aria-label="A field beside the board" />
      </>,
    );
    carry('g1', 'f3');
    // The Tab key, pressed at once: the focus is in the field before the piece is drawn.
    const field = screen.getByRole('textbox');
    act(() => field.focus());

    await new Promise((resolve) => setTimeout(resolve, 20));
    expect(field).toHaveFocus();
    // Nor is it taken when the field gives it up a moment later.
    act(() => field.blur());
    redrawPieces();
    await new Promise((resolve) => setTimeout(resolve, 20));
    expect(document.body).toHaveFocus();
  });

  test('a piece that the library draws anew a moment later has the focus again', async () => {
    // The library slides a piece and then puts another element in its place. A piece that
    // got the focus while it was still on its way loses it at that moment.
    render(<Game fen={START_FEN} />);
    carry('g1', 'f3');
    await vi.waitFor(() => expect(button('f3')).toHaveFocus());
    const first = button('f3');

    redrawPieces();
    expect(button('f3')).not.toBe(first);

    await vi.waitFor(() => expect(button('f3')).toHaveFocus());
  });

  test('once the learner has gone on from the piece, the focus is not taken back', async () => {
    render(
      <>
        <Game fen={START_FEN} />
        <input aria-label="A field beside the board" />
      </>,
    );
    carry('g1', 'f3');
    await vi.waitFor(() => expect(button('f3')).toHaveFocus());

    const field = screen.getByRole('textbox');
    act(() => field.focus());
    redrawPieces();
    act(() => field.blur());
    redrawPieces();

    await new Promise((resolve) => setTimeout(resolve, 20));
    expect(document.body).toHaveFocus();
  });

  test('nor after a press of the mouse on the board', async () => {
    render(<Game fen={START_FEN} />);
    carry('g1', 'f3');
    await vi.waitFor(() => expect(button('f3')).toHaveFocus());

    fireEvent.pointerDown(board());
    act(() => button('f3')!.blur());
    redrawPieces();

    await new Promise((resolve) => setTimeout(resolve, 20));
    expect(document.body).toHaveFocus();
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

describe('Board: a piece carried with the keyboard', () => {
  // A piece that has the focus is picked up with Space, carried with the arrow keys and
  // put down with Space. The library starts and ends the carry. What the arrow keys do is
  // the board's own: the library would move the piece 25 px for each press, wherever that
  // is on the board, so a square took three presses on one board and two on another.
  const said = () => screen.getByRole('status').textContent;

  test('each press of an arrow key carries it one square', () => {
    renderBoard();

    pickUp('e2');
    expect(carriedOver()).toBe('e2');

    const over = ['ArrowUp', 'ArrowUp', 'ArrowLeft', 'ArrowRight', 'ArrowRight', 'ArrowDown'].map(
      (key) => {
        press(key, 'e2');
        return carriedOver();
      },
    );
    expect(over).toEqual(['e3', 'e4', 'd4', 'e4', 'f4', 'f3']);
  });

  test('it is put down on the square it was carried to', () => {
    const onMove = vi.fn();
    renderBoard({ onMove });

    carry('e2', 'e4');

    expect(onMove).toHaveBeenCalledTimes(1);
    expect(onMove).toHaveBeenCalledWith({ from: 'e2', to: 'e4' });
    expect(carriedOver()).toBeNull();
  });

  test('wherever the library believes the piece to be', () => {
    const onMove = vi.fn();
    renderBoard({ onMove });
    pickUp('g1');
    for (const key of keysBetween('g1', 'f3')) press(key, 'g1');

    // An older browser draws what is carried somewhere else, and the library goes by that.
    drop('g1', 'h3');

    expect(onMove).toHaveBeenCalledWith({ from: 'g1', to: 'f3' });
  });

  test('at the edge of the board it stays where it is', () => {
    renderBoard();

    pickUp('a2');
    press('ArrowLeft', 'a2');
    expect(carriedOver()).toBe('a2');
    press('ArrowDown', 'a2');
    press('ArrowDown', 'a2');
    expect(carriedOver()).toBe('a1');

    for (let i = 0; i < 9; i++) press('ArrowRight', 'a2');
    for (let i = 0; i < 9; i++) press('ArrowUp', 'a2');
    expect(carriedOver()).toBe('h8');
  });

  test('on a board that is turned round the keys go the way they point', () => {
    renderBoard({ orientation: 'black' });

    pickUp('e2');
    // White's pieces are at the top: down the screen is up the board, and left is towards h.
    press('ArrowDown', 'e2');
    expect(carriedOver()).toBe('e3');
    press('ArrowLeft', 'e2');
    expect(carriedOver()).toBe('f3');
    press('ArrowUp', 'e2');
    press('ArrowRight', 'e2');
    expect(carriedOver()).toBe('e2');
  });

  test('the board draws the piece on the square it is over, and hides the picture of the library', () => {
    // The library draws a carried piece where it believes it to be: for a piece the
    // keyboard carries that is the square it came from, in a place of its own on the
    // screen that does not move with the page.
    renderBoard();
    expect(drawnOfCarry().pictures).toEqual([]);
    expect(board()).not.toHaveAttribute('data-carried-by');

    pickUp('g1');
    expect(drawnOfCarry().pictures).toEqual(['wN on g1']);
    expect(board()).toHaveAttribute('data-carried-by', 'keys');

    for (const key of keysBetween('g1', 'f3')) press(key, 'g1');
    expect(drawnOfCarry().pictures).toEqual(['wN on f3']);

    press(' ', 'g1');
    drop('g1', 'g1');
    expect(drawnOfCarry().pictures).toEqual([]);
    expect(board()).not.toHaveAttribute('data-carried-by');
  });

  test('over a square with a piece on it, the carried piece is drawn as well as that one', () => {
    // After 1. e4 d5: the pawn on e4 is carried over the pawn it can take.
    renderBoard({ fen: 'rnbqkbnr/ppp1pppp/8/3p4/4P3/8/PPPP1PPP/RNBQKBNR w KQkq - 0 2' });

    pickUp('e4');
    press('ArrowUp', 'e4');
    press('ArrowLeft', 'e4');

    expect(drawnOfCarry().pictures).toEqual(['wP on d5']);
    expect(pieceOn('d5')).toEqual({ pieceType: 'bP' });
  });

  test('a piece that is dragged by hand is drawn by the library, as ever', () => {
    renderBoard();

    fireEvent.pointerDown(board());
    startDrag('e2');

    expect(drawnOfCarry()).toEqual({ rings: [], pictures: [] });
    expect(board()).not.toHaveAttribute('data-carried-by');
  });

  test('the square it is over shows the ring, and the library draws none of its own', () => {
    renderBoard();
    const ring = () => (options.dropSquareStyle as Record<string, unknown>)['--over'];
    expect(ring()).toBe('block');

    pickUp('e2');
    press('ArrowUp', 'e2');

    // For the library the piece never left its square: its ring would be there.
    expect(ring()).toBeUndefined();
    expect(carriedOver()).toBe('e3');

    act(() => options.onPieceDragCancel!());
    expect(ring()).toBe('block');
    expect(carriedOver()).toBeNull();
  });

  test('says each square it comes over, and what stands on it', () => {
    // After 1. e4 d5: the pawn on e4 can go on, or take.
    renderBoard({ fen: 'rnbqkbnr/ppp1pppp/8/3p4/4P3/8/PPPP1PPP/RNBQKBNR w KQkq - 0 2' });

    pickUp('e4');
    expect(said()).toBe('Picked up: White pawn, e4.');
    press('ArrowUp', 'e4');
    expect(said()).toBe('e5');
    press('ArrowLeft', 'e4');
    expect(said()).toBe('Black pawn, d5');
    // Back over the square it came from: the piece that stood there is the one in hand.
    press('ArrowRight', 'e4');
    press('ArrowDown', 'e4');
    expect(said()).toBe('e4');
  });

  test('says nothing new at the edge of the board', () => {
    renderBoard();
    pickUp('a2');
    press('ArrowUp', 'a2');
    expect(said()).toBe('a3');

    press('ArrowLeft', 'a2');

    expect(said()).toBe('a3');
  });

  test('the library never hears of the arrow keys, and neither does the page', () => {
    renderBoard();
    const heard = vi.fn();
    document.addEventListener('keydown', heard);

    pickUp('e2');
    heard.mockClear();
    const taken = ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].map(
      (key) => !press(key, 'e2'),
    );

    document.removeEventListener('keydown', heard);
    expect(taken).toEqual([true, true, true, true]);
    expect(heard).not.toHaveBeenCalled();
  });

  test('the keys that put it down and put it back are for the library, and not for the page', () => {
    renderBoard();
    const heard = vi.fn();
    document.addEventListener('keydown', heard);

    pickUp('e2');
    heard.mockClear();
    // False: the page does not scroll with Space.
    for (const key of [' ', 'Enter', 'Escape', 'Tab']) expect(press(key, 'e2')).toBe(false);

    document.removeEventListener('keydown', heard);
    expect(heard).toHaveBeenCalledTimes(4);
  });

  // The library listens for the keys only a moment after the piece is up. On a page that is busy
  // (the pieces of the last move still slide) that moment can be long, and whoever is quick has
  // put the piece down before.
  describe('put down before the library listens', () => {
    const givenUp = vi.fn(() => options.onPieceDragCancel!());
    beforeEach(() => {
      vi.useFakeTimers();
      givenUp.mockClear();
      window.addEventListener('visibilitychange', givenUp);
    });
    afterEach(() => window.removeEventListener('visibilitychange', givenUp));

    test.each([' ', 'Enter', 'Tab'])('the move is played all the same (%j)', (key) => {
      const onMove = vi.fn();
      renderBoard({ onMove });
      pickUp('e2');
      press('ArrowUp', 'e2');
      press('ArrowUp', 'e2');

      press(key, 'e2');
      // What is pressed after that carries it no further.
      press('ArrowLeft', 'e2');
      act(() => void vi.runAllTimers());

      expect(onMove).toHaveBeenCalledTimes(1);
      expect(onMove).toHaveBeenCalledWith({ from: 'e2', to: 'e4' });
      expect(carriedOver()).toBeNull();
      expect(givenUp).toHaveBeenCalledTimes(1);
    });

    test('with Escape it is back on its square', () => {
      const onMove = vi.fn();
      renderBoard({ onMove });
      pickUp('e2');
      press('ArrowUp', 'e2');

      press('Escape', 'e2');
      act(() => void vi.runAllTimers());

      expect(onMove).not.toHaveBeenCalled();
      expect(carriedOver()).toBeNull();
      expect(said()).toBe('Put back on e2.');
      expect(givenUp).toHaveBeenCalledTimes(1);
    });

    test('nothing is done twice where the library has heard the key', () => {
      const onMove = vi.fn();
      renderBoard({ onMove });

      carry('e2', 'e4');
      // The next carry has begun before the board looks after the last one.
      pickUp('g1');
      act(() => void vi.runAllTimers());

      expect(onMove).toHaveBeenCalledTimes(1);
      expect(givenUp).not.toHaveBeenCalled();
      expect(carriedOver()).toBe('g1');
    });
  });

  test('put down where it cannot go, it is back on its square and stays in hand', () => {
    const onMove = vi.fn();
    renderBoard({ onMove });

    carry('e2', 'e5');

    expect(onMove).not.toHaveBeenCalled();
    expect(playSound).toHaveBeenCalledWith('illegal');
    expect(said()).toBe('It cannot go there. Put back on e2.');
    expect(isSelected('e2')).toBe(true);
    expect(carriedOver()).toBeNull();
  });

  test('put down on its own square without a move, it is back in silence', () => {
    const onMove = vi.fn();
    renderBoard({ onMove });

    carry('e2', 'e2');

    expect(onMove).not.toHaveBeenCalled();
    expect(playSound).not.toHaveBeenCalled();
    expect(said()).toBe('Put back on e2.');
  });

  test('given up with Escape, the next piece starts from its own square', () => {
    const onMove = vi.fn();
    renderBoard({ onMove });
    pickUp('e2');
    press('ArrowUp', 'e2');
    press('ArrowUp', 'e2');

    act(() => options.onPieceDragCancel!());
    expect(carriedOver()).toBeNull();
    expect(onMove).not.toHaveBeenCalled();

    carry('g1', 'f3');
    expect(onMove).toHaveBeenCalledTimes(1);
    expect(onMove).toHaveBeenCalledWith({ from: 'g1', to: 'f3' });
  });

  test('a piece dragged with the mouse goes where it is dropped, whatever keys are pressed', () => {
    const onMove = vi.fn();
    renderBoard({ onMove });

    fireEvent.pointerDown(board());
    startDrag('g1');
    press('ArrowLeft', 'g1');
    expect(carriedOver()).toBeNull();
    drop('g1', 'f3');

    expect(onMove).toHaveBeenCalledWith({ from: 'g1', to: 'f3' });
  });

  test('a square the mouse passes over meanwhile does not move it', () => {
    const onMove = vi.fn();
    renderBoard({ onMove });
    pickUp('e2');
    press('ArrowUp', 'e2');
    press('ArrowUp', 'e2');

    // The library reports the square it believes the piece to be over, and every square
    // under the mouse.
    act(() => options.onMouseOverSquare!({ piece: pieceOn('e2'), square: 'e2' }));
    act(() => options.onMouseOverSquare!({ piece: null, square: 'h5' }));

    expect(carriedOver()).toBe('e4');
    expect(said()).toBe('e4');
    press(' ', 'e2');
    drop('e2', 'e2');
    expect(onMove).toHaveBeenCalledWith({ from: 'e2', to: 'e4' });
  });

  test('a king carried two squares castles', () => {
    vi.useFakeTimers();
    render(<Game fen={CAN_CASTLE} />);

    carry('e1', 'g1');
    act(() => void vi.runAllTimers());

    expect(pieceOn('g1')).toEqual({ pieceType: 'wK' });
    expect(pieceOn('f1')).toEqual({ pieceType: 'wR' });
    expect(pieceOn('h1')).toBeUndefined();
  });
});

describe('Board: the arrow keys while a piece is dragged with the mouse', () => {
  // The arrow keys step through a game (GameNav) and scroll the page. Neither may happen
  // under a piece that is in the air.
  const ARROWS = ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'];

  /** Presses a key on the board. False when the board took the key for itself. */
  function press(key: string): boolean {
    return fireEvent.keyDown(board(), { key });
  }

  test('belong to the piece from the moment it is picked up', () => {
    renderBoard();

    startDrag('g1');

    expect(ARROWS.map(press)).toEqual([false, false, false, false]);
  });

  test('belong to it wherever on the page they are pressed', () => {
    // A press of the mouse leaves the focus on no piece: a key then goes to the page.
    const pressed = vi.fn((event: KeyboardEvent) => event.defaultPrevented);
    window.addEventListener('keydown', pressed);
    const pressOnPage = () => ARROWS.forEach((key) => fireEvent.keyDown(document.body, { key }));
    renderBoard();

    startDrag('g1');
    pressOnPage();
    drop('g1', null);
    pressOnPage();
    window.removeEventListener('keydown', pressed);

    // Whoever listens for them hears of them, and sees whether they are taken.
    expect(pressed.mock.results.map(({ value }) => value as boolean)).toEqual([
      ...[true, true, true, true],
      ...[false, false, false, false],
    ]);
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

describe('Board: a second finger while a piece is dragged', () => {
  // The library follows a dragged piece by the pointer events of the document, whichever
  // pointer they are of: a thumb that is lifted anywhere on the page would put the piece
  // down, and one that moves would take it along.
  const KINDS = ['pointermove', 'pointerup', 'pointercancel'] as const;

  /** Sends one event of a pointer. */
  function send(type: string, pointerId: number, on: Element = document.body): void {
    fireEvent(on, new PointerEvent(type, { pointerId, isPrimary: pointerId === 1, bubbles: true }));
  }

  /** What the library would hear of the pointers, written as '1 pointerup'. */
  function listen(): string[] {
    const heard: string[] = [];
    const note = (event: Event) => heard.push(`${(event as PointerEvent).pointerId} ${event.type}`);
    for (const kind of KINDS) document.addEventListener(kind, note);
    onTestFinished(() => {
      for (const kind of KINDS) document.removeEventListener(kind, note);
    });
    return heard;
  }

  test('is not heard until the first one is lifted', () => {
    renderBoard();
    const heard = listen();

    send('pointerdown', 1, button('e2')!);
    for (const kind of KINDS) send(kind, 2);
    expect(heard).toEqual([]);
    send('pointermove', 1);
    startDrag('e2');
    for (const kind of KINDS) send(kind, 2);
    send('pointermove', 1);
    send('pointerup', 1);
    expect(heard).toEqual(['1 pointermove', '1 pointermove', '1 pointerup']);

    heard.length = 0;
    for (const kind of KINDS) send(kind, 2);
    expect(heard).toEqual(['2 pointermove', '2 pointerup', '2 pointercancel']);
  });

  test('is heard again when the browser takes the first one away', () => {
    renderBoard();
    const heard = listen();
    send('pointerdown', 1, button('e2')!);

    send('pointercancel', 1);
    send('pointerup', 2);

    expect(heard).toEqual(['1 pointercancel', '2 pointerup']);
  });

  test('is heard as ever where the first one holds no piece that can be moved', () => {
    renderBoard();
    const heard = listen();
    send('pointerdown', 1, button('e7')!);
    send('pointerup', 2);
    send('pointerup', 1);

    expect(heard).toEqual(['2 pointerup', '1 pointerup']);
  });
});
