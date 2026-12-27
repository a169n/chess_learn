import { act, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, test, vi } from 'vitest';
import { START_FEN, type Square } from '@/chess';
import { getDict } from '@/i18n';
import { DEFAULT_SETTINGS, updateSettings } from '@/storage';
import { AppShell } from '@/ui';
import { Board, type BoardProps } from './Board';

const AFTER_E4 = 'rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR b KQkq - 0 1';
/** After 1. e4 d5: the pawn on e4 can go to e5 or take on d5. */
const AFTER_E4_D5 = 'rnbqkbnr/ppp1pppp/8/3p4/4P3/8/PPPP1PPP/RNBQKBNR w KQkq - 0 2';
/** After 1. e4 e5 2. Qh5 Nc6 3. Qxf7+: Black is in check. */
const BLACK_IN_CHECK = 'r1bqkbnr/pppp1Qpp/2n5/4p3/4P3/8/PPPP1PPP/RNB1KBNR b KQkq - 0 3';
const WHITE_PROMOTES = '8/P7/8/8/8/8/8/k6K w - - 0 1';
const BLACK_PROMOTES = '7k/8/8/8/8/8/p7/7K b - - 0 1';
/** A drill, not a position: one rook and no kings. */
const LONE_ROOK = '8/8/8/8/3R4/8/8/8';

afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
  updateSettings(DEFAULT_SETTINGS);
  localStorage.clear();
});

function renderBoard(props: Partial<BoardProps> = {}, lang: 'en' | 'ru' = 'en') {
  const first: BoardProps = { fen: START_FEN, ...props };
  const view = render(
    <AppShell lang={lang}>
      <Board {...first} />
    </AppShell>,
  );
  return {
    ...view,
    /** Draws the board again with some props changed, as its owner does after a move. */
    update(next: Partial<BoardProps>) {
      view.rerender(
        <AppShell lang={lang}>
          <Board {...first} {...next} />
        </AppShell>,
      );
    },
  };
}

function square(name: Square): HTMLElement {
  const element = document.querySelector<HTMLElement>(`[data-square="${name}"]`);
  if (!element) throw new Error(`no square ${name}`);
  return element;
}

/** The piece drawn on a square, as the board library names it ('wR'), or null. */
function pieceOn(name: Square): string | null {
  return square(name).querySelector('[data-piece]')?.getAttribute('data-piece') ?? null;
}

/** The squares that hold something matching the selector, in alphabetical order. */
function squaresWith(selector: string): Square[] {
  return Array.from(document.querySelectorAll<HTMLElement>('[data-square]'))
    .filter((element) => element.querySelector(selector))
    .map((element) => element.dataset.square!)
    .sort();
}

const selectedSquares = () => squaresWith('[data-selected]');
const dots = () => squaresWith('[data-hint="move"]');
const rings = () => squaresWith('[data-hint="capture"]');

/** A click as a mouse makes it: on the piece when the square has one. */
function click(name: Square) {
  return userEvent.click(square(name).querySelector('[data-piece]') ?? square(name));
}

interface Point {
  x: number;
  y: number;
}

/**
 * One finger put down on a square and lifted again: no mouse events at all. happy-dom
 * lays nothing out, so every square is a box of no size at the top left corner of the
 * window, and a touch ends on its square when it ends at 0, 0. `cancelable: false` is a
 * touch the browser has taken for itself, to scroll the page with.
 */
function touch(
  name: Square,
  { from = { x: 0, y: 0 }, to = { x: 0, y: 0 }, cancelable = true, finger = 1 } = {} as {
    from?: Point;
    to?: Point;
    cancelable?: boolean;
    finger?: number;
  },
) {
  const down = { identifier: finger, clientX: from.x, clientY: from.y };
  const up = { identifier: finger, clientX: to.x, clientY: to.y };
  fireEvent.touchStart(square(name), { touches: [down], changedTouches: [down] });
  fireEvent.touchEnd(square(name), { touches: [], changedTouches: [up], cancelable });
}

/** A tap as a finger makes it. */
function tap(name: Square) {
  touch(name);
}

function rightClick(name: Square, keys: MouseEventInit = {}) {
  fireEvent.mouseDown(square(name), { button: 2, buttons: 2, ...keys });
  fireEvent.mouseUp(square(name), { button: 2, ...keys });
  fireEvent.contextMenu(square(name));
}

describe('Board: what it shows', () => {
  test('renders a rook on d4 for a board that is not a legal position', () => {
    renderBoard({ fen: LONE_ROOK });

    expect(pieceOn('d4')).toBe('wR');
    expect(document.querySelectorAll('[data-piece]')).toHaveLength(1);
    expect(document.querySelectorAll('[data-square]')).toHaveLength(64);
  });

  test('shows the 32 pieces of the start position on their squares', () => {
    renderBoard();

    expect(document.querySelectorAll('[data-piece]')).toHaveLength(32);
    expect(pieceOn('e1')).toBe('wK');
    expect(pieceOn('d8')).toBe('bQ');
    expect(pieceOn('a2')).toBe('wP');
    expect(pieceOn('g8')).toBe('bN');
    expect(pieceOn('e4')).toBeNull();
  });

  test('reads the pieces from the first field, whatever follows it', () => {
    renderBoard({ fen: '8/8/8/8/3R4/8/8/8 b - - 12 40' });

    expect(pieceOn('d4')).toBe('wR');
    expect(document.querySelectorAll('[data-piece]')).toHaveLength(1);
  });

  test.each(['', 'not a position', '8/8/8/8/3X4/8/8/8', '9/8/8/8/8/8/8/8'])(
    'shows an empty board for text that describes no board: "%s"',
    (fen) => {
      renderBoard({ fen });

      expect(document.querySelectorAll('[data-square]')).toHaveLength(64);
      expect(document.querySelectorAll('[data-piece]')).toHaveLength(0);
      expect(screen.queryByRole('alert')).toBeNull();
    },
  );

  test('has White at the bottom unless it is turned round', () => {
    const { update } = renderBoard();
    const order = () =>
      Array.from(document.querySelectorAll<HTMLElement>('[data-square]')).map(
        (element) => element.dataset.square,
      );

    expect(order()[0]).toBe('a8');
    expect(order()[63]).toBe('h1');

    update({ orientation: 'black' });
    expect(order()[0]).toBe('h1');
    expect(order()[63]).toBe('a8');
  });

  test('names itself and every piece with its square for screen readers', () => {
    renderBoard({ fen: LONE_ROOK });

    const board = screen.getByRole('group', { name: 'Chessboard' });
    expect(within(board).getByRole('img', { name: 'White rook, d4' })).toBeInTheDocument();
  });

  test('names them in Russian on a Russian page', () => {
    renderBoard({ fen: '8/8/8/8/3r4/8/8/8' }, 'ru');
    const t = getDict('ru').board;

    const board = screen.getByRole('group', { name: t.name });
    expect(t.name).toMatch(/[а-яё]/i);
    expect(within(board).getByRole('img', { name: 'Чёрная ладья, d4' })).toBeInTheDocument();
  });
});

describe('Board: the settings', () => {
  // Section 6 of the design: the light and the dark square of each board theme.
  test.each([
    ['wood', '#c8a873', '#845d38'],
    ['green', '#ebecd0', '#779556'],
    ['brown', '#f0d9b5', '#b58863'],
    ['blue', '#dee3e6', '#8ca2ad'],
    ['grey', '#e6e6e6', '#a0a0a0'],
  ] as const)('the %s theme has squares of %s and %s', (boardTheme, light, dark) => {
    updateSettings({ boardTheme });
    renderBoard();

    // a1 is a dark square, h1 a light one.
    expect(square('a1').style.backgroundColor.toLowerCase()).toBe(dark);
    expect(square('h8').style.backgroundColor.toLowerCase()).toBe(dark);
    expect(square('h1').style.backgroundColor.toLowerCase()).toBe(light);
    expect(square('a8').style.backgroundColor.toLowerCase()).toBe(light);
  });

  test('the theme changes at once when the setting does', () => {
    renderBoard();
    expect(square('a1').style.backgroundColor.toLowerCase()).toBe('#845d38');
    expect(square('a1').querySelector('[data-texture]')).not.toBeNull();

    act(() => updateSettings({ boardTheme: 'blue' }));

    expect(square('a1').style.backgroundColor.toLowerCase()).toBe('#8ca2ad');
    expect(square('a1').querySelector('[data-texture]')).toBeNull();
  });

  test('draws the carved pieces unless another set is chosen', () => {
    renderBoard({ fen: LONE_ROOK });
    expect(square('d4').querySelector('img')).toHaveAttribute('src', '/pieces/carved/wR.webp');

    act(() => updateSettings({ pieceSet: 'standard' }));
    expect(square('d4').querySelector('img')).toHaveAttribute('src', '/pieces/standard/wR.svg');

    act(() => updateSettings({ pieceSet: 'kaneo' }));
    expect(square('d4').querySelector('img')).toHaveAttribute('src', '/pieces/kaneo/wR.svg');

    act(() => updateSettings({ pieceSet: 'classic' }));

    expect(square('d4').querySelector('img')).toBeNull();
    expect(square('d4').querySelector('[data-piece] svg')).not.toBeNull();
    expect(pieceOn('d4')).toBe('wR');
  });

  test('writes the coordinates inside the board: ranks at the left, files at the bottom', () => {
    renderBoard();
    const coords = (kind: string) =>
      Array.from(document.querySelectorAll<HTMLElement>(`[data-coord="${kind}"]`)).map(
        (element) => [
          element.closest<HTMLElement>('[data-square]')!.dataset.square,
          element.textContent,
        ],
      );

    expect(coords('rank')).toEqual([
      ['a8', '8'],
      ['a7', '7'],
      ['a6', '6'],
      ['a5', '5'],
      ['a4', '4'],
      ['a3', '3'],
      ['a2', '2'],
      ['a1', '1'],
    ]);
    expect(coords('file')).toEqual([
      ['a1', 'a'],
      ['b1', 'b'],
      ['c1', 'c'],
      ['d1', 'd'],
      ['e1', 'e'],
      ['f1', 'f'],
      ['g1', 'g'],
      ['h1', 'h'],
    ]);
  });

  test('keeps the coordinates at the left and at the bottom when the board is turned round', () => {
    renderBoard({ orientation: 'black' });
    const squaresOf = (kind: string) =>
      Array.from(document.querySelectorAll<HTMLElement>(`[data-coord="${kind}"]`)).map(
        (element) => element.closest<HTMLElement>('[data-square]')!.dataset.square,
      );

    // Seen from Black's side the h-file is at the left and the eighth rank at the bottom.
    expect(squaresOf('rank')).toEqual(['h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'h7', 'h8']);
    expect(squaresOf('file')).toEqual(['h8', 'g8', 'f8', 'e8', 'd8', 'c8', 'b8', 'a8']);
  });

  test('hides the coordinates from screen readers, and all of them when the setting is off', () => {
    renderBoard();
    for (const coord of document.querySelectorAll('[data-coord]')) {
      expect(coord.closest('[aria-hidden="true"]')).not.toBeNull();
    }

    act(() => updateSettings({ showCoordinates: false }));

    expect(document.querySelectorAll('[data-coord]')).toHaveLength(0);
  });

  test('moves a piece across the board in the time the animation setting gives', () => {
    vi.useFakeTimers();
    updateSettings({ animation: 'fast' }); // 120 ms
    const { update } = renderBoard();

    update({ fen: AFTER_E4 });
    expect(pieceOn('e2')).toBe('wP');

    act(() => void vi.advanceTimersByTime(119));
    expect(pieceOn('e2')).toBe('wP');
    expect(pieceOn('e4')).toBeNull();

    act(() => void vi.advanceTimersByTime(1));
    expect(pieceOn('e2')).toBeNull();
    expect(pieceOn('e4')).toBe('wP');
  });

  test('takes 200 ms for a move unless the setting says otherwise', () => {
    vi.useFakeTimers();
    const { update } = renderBoard();

    update({ fen: AFTER_E4 });
    act(() => void vi.advanceTimersByTime(199));
    expect(pieceOn('e4')).toBeNull();

    act(() => void vi.advanceTimersByTime(1));
    expect(pieceOn('e4')).toBe('wP');
  });

  test('puts a piece on its new square at once when animation is switched off', () => {
    updateSettings({ animation: 'off' });
    const { update } = renderBoard();

    update({ fen: AFTER_E4 });

    expect(pieceOn('e2')).toBeNull();
    expect(pieceOn('e4')).toBe('wP');
  });

  test('does not animate for a visitor who asked for reduced motion', () => {
    vi.spyOn(window, 'matchMedia').mockImplementation(
      (query: string) =>
        ({
          matches: query === '(prefers-reduced-motion: reduce)',
          media: query,
          addEventListener: () => {},
          removeEventListener: () => {},
        }) as unknown as MediaQueryList,
    );
    const { update } = renderBoard();

    update({ fen: AFTER_E4 });

    expect(pieceOn('e4')).toBe('wP');
  });
});

describe('Board: moving by clicks', () => {
  test('a click on a piece selects it and shows where it can go', async () => {
    renderBoard({ movable: 'both' });

    await click('e2');

    expect(selectedSquares()).toEqual(['e2']);
    expect(dots()).toEqual(['e3', 'e4']);
    expect(rings()).toEqual([]);
  });

  test('a click on one of those squares reports the move, once', async () => {
    const onMove = vi.fn();
    renderBoard({ movable: 'both', onMove });

    await click('e2');
    expect(onMove).not.toHaveBeenCalled();
    await click('e4');

    expect(onMove).toHaveBeenCalledTimes(1);
    expect(onMove).toHaveBeenCalledWith({ from: 'e2', to: 'e4' });
    expect(selectedSquares()).toEqual([]);
    expect(dots()).toEqual([]);
  });

  test('the board does not move the piece itself: its owner passes the new position', async () => {
    const onMove = vi.fn();
    updateSettings({ animation: 'off' });
    const { update } = renderBoard({ movable: 'both', onMove });

    await click('g1');
    await click('f3');
    expect(pieceOn('g1')).toBe('wN');
    expect(pieceOn('f3')).toBeNull();

    update({ fen: 'rnbqkbnr/pppppppp/8/8/8/5N2/PPPPPPPP/RNBQKB1R b KQkq - 1 1' });
    expect(pieceOn('f3')).toBe('wN');
  });

  test('marks a piece that can be taken with a ring instead of a dot', async () => {
    renderBoard({ fen: AFTER_E4_D5, movable: 'both' });

    await click('e4');

    expect(dots()).toEqual(['e5']);
    expect(rings()).toEqual(['d5']);
  });

  test('a click on a square the piece cannot go to reports nothing and lets go of it', async () => {
    const onMove = vi.fn();
    renderBoard({ movable: 'both', onMove });

    await click('e2');
    await click('e5');

    expect(onMove).not.toHaveBeenCalled();
    expect(selectedSquares()).toEqual([]);
  });

  test('a click on another piece of the same side selects that one instead', async () => {
    const onMove = vi.fn();
    renderBoard({ movable: 'both', onMove });

    await click('e2');
    await click('g1');

    expect(selectedSquares()).toEqual(['g1']);
    expect(dots()).toEqual(['f3', 'h3']);
    expect(onMove).not.toHaveBeenCalled();
  });

  test('a second click on the selected piece lets go of it', async () => {
    renderBoard({ movable: 'both' });

    await click('e2');
    await click('e2');
    expect(selectedSquares()).toEqual([]);
    expect(dots()).toEqual([]);

    await click('e2');
    expect(selectedSquares()).toEqual(['e2']);
  });

  test('a piece that has no move can be picked up, and shows nowhere to go', async () => {
    renderBoard({ movable: 'both' });

    await click('a1');

    expect(selectedSquares()).toEqual(['a1']);
    expect(dots()).toEqual([]);
    expect(rings()).toEqual([]);
  });

  test('only the side to move can be picked up', async () => {
    renderBoard({ movable: 'both' });

    await click('e7');

    expect(selectedSquares()).toEqual([]);
  });

  test('nothing can be picked up unless the board is movable', async () => {
    const onMove = vi.fn();
    renderBoard({ onMove });

    await click('e2');
    await click('e4');

    expect(selectedSquares()).toEqual([]);
    expect(onMove).not.toHaveBeenCalled();
  });

  test('a board movable for one side leaves the other side alone', async () => {
    const onMove = vi.fn();
    const { update } = renderBoard({ fen: AFTER_E4, movable: 'white', onMove });

    // Black is to move, and Black is not ours to move.
    await click('e7');
    expect(selectedSquares()).toEqual([]);
    // White is ours, but it is not White's turn.
    await click('d2');
    expect(selectedSquares()).toEqual([]);

    update({ movable: 'black' });
    await click('e7');
    expect(selectedSquares()).toEqual(['e7']);
    await click('e5');
    expect(onMove).toHaveBeenCalledWith({ from: 'e7', to: 'e5' });
  });

  test('the dots can be switched off in the settings; the moves stay', async () => {
    const onMove = vi.fn();
    updateSettings({ showLegalMoves: false });
    renderBoard({ fen: AFTER_E4_D5, movable: 'both', onMove });

    await click('e4');
    expect(selectedSquares()).toEqual(['e4']);
    expect(dots()).toEqual([]);
    expect(rings()).toEqual([]);

    await click('d5');
    expect(onMove).toHaveBeenCalledWith({ from: 'e4', to: 'd5' });
  });

  test('lets go of the piece when the position changes', async () => {
    const { update } = renderBoard({ movable: 'both' });
    await click('e2');
    expect(selectedSquares()).toEqual(['e2']);

    update({ fen: AFTER_E4 });

    expect(selectedSquares()).toEqual([]);
    expect(dots()).toEqual([]);
  });

  test('does not take the piece up again when the same position comes back', async () => {
    const { update } = renderBoard({ movable: 'both' });
    await click('e2');

    // One move on in a game and back again, as when stepping through its moves.
    update({ fen: AFTER_E4 });
    update({ fen: START_FEN });

    expect(selectedSquares()).toEqual([]);
    expect(dots()).toEqual([]);
  });

  test('works without an onMove: the click is simply not reported', async () => {
    renderBoard({ movable: 'both' });

    await click('e2');
    await click('e4');

    expect(selectedSquares()).toEqual([]);
    expect(pieceOn('e2')).toBe('wP');
  });

  test('a tap selects and a second tap moves, with no mouse at all', () => {
    const onMove = vi.fn();
    renderBoard({ movable: 'both', onMove });

    tap('e2');
    expect(selectedSquares()).toEqual(['e2']);
    expect(dots()).toEqual(['e3', 'e4']);

    tap('e4');
    expect(onMove).toHaveBeenCalledTimes(1);
    expect(onMove).toHaveBeenCalledWith({ from: 'e2', to: 'e4' });
  });

  test('a tap on the selected piece lets go of it', () => {
    renderBoard({ movable: 'both' });

    tap('e2');
    tap('e2');

    expect(selectedSquares()).toEqual([]);
  });

  test('reports every click on a square, movable or not', async () => {
    const onSquareClick = vi.fn();
    renderBoard({ onSquareClick });

    await click('e2');
    await click('d5');

    expect(onSquareClick.mock.calls).toEqual([['e2'], ['d5']]);
  });
});

describe('Board: what counts as a tap', () => {
  // The board library takes every touch that ends over the square it began on for a tap.
  // On a board that is only shown the page scrolls under the finger, and the square moves
  // with it: there a swipe that scrolls the page ends over the square it began on.
  test('a finger put down and lifted taps the square', () => {
    const onSquareClick = vi.fn();
    renderBoard({ onSquareClick });

    touch('b5');

    expect(onSquareClick.mock.calls).toEqual([['b5']]);
  });

  test('a finger that slips a little still taps', () => {
    const onSquareClick = vi.fn();
    renderBoard({ onSquareClick });

    touch('b5', { from: { x: 7, y: 6 } });
    touch('e6', { from: { x: 11, y: 9 } });

    expect(onSquareClick.mock.calls).toEqual([['b5'], ['e6']]);
  });

  test('a finger that travels before it is lifted taps nothing', () => {
    const onSquareClick = vi.fn();
    renderBoard({ onSquareClick });

    touch('b5', { from: { x: 0, y: 30 } });
    touch('e6', { from: { x: 12, y: 12 } });

    expect(onSquareClick).not.toHaveBeenCalled();
  });

  test('the browser makes no click of its own out of any touch it lets the board cancel', () => {
    // A browser counts a finger that slips further than ours as tapping too, and sends the
    // events of a mouse after it: a second press on the square, after the touch.
    renderBoard({ onSquareClick: vi.fn() });
    const finger = { identifier: 1, clientX: 0, clientY: 0 };
    for (const slip of [0, 12, 40]) {
      fireEvent.touchStart(square('b5'), { touches: [finger], changedTouches: [finger] });
      const lifted = { ...finger, clientX: slip };
      const allowed = fireEvent.touchEnd(square('b5'), { touches: [], changedTouches: [lifted] });
      expect(allowed, `a slip of ${slip} px`).toBe(false);
    }
  });

  test('a tap is told before the board looks for the move, a swipe is not', () => {
    const heard: string[] = [];
    renderBoard({
      onTap: (name) => heard.push(`tap ${name}`),
      onSquareClick: (name) => heard.push(`click ${name}`),
    });
    touch('b5');
    touch('e6', { to: { x: 0, y: 40 } });
    touch('e6', { cancelable: false });
    expect(heard).toEqual(['tap b5', 'click b5']);
  });

  test('a touch the browser took to scroll the page with taps nothing', () => {
    const onSquareClick = vi.fn();
    renderBoard({ onSquareClick });

    touch('e6', { cancelable: false });

    expect(onSquareClick).not.toHaveBeenCalled();
  });

  test('a touch under which the page was scrolled taps nothing', () => {
    const onSquareClick = vi.fn();
    renderBoard({ onSquareClick });
    // The finger stays where it is on the screen; the board has moved up by 60 px when it
    // is lifted, and the square with it.
    let top = 100;
    vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockImplementation(
      () => ({ x: 0, y: top, left: 0, right: 0, top, bottom: top, width: 0, height: 0 }) as DOMRect,
    );
    const finger = { identifier: 1, clientX: 0, clientY: 40 };

    fireEvent.touchStart(square('e6'), { touches: [finger], changedTouches: [finger] });
    top = 40;
    fireEvent.touchEnd(square('e6'), { touches: [], changedTouches: [finger] });

    expect(onSquareClick).not.toHaveBeenCalled();
  });

  test('two fingers on the board tap nothing', () => {
    const onSquareClick = vi.fn();
    renderBoard({ onSquareClick });
    const first = { identifier: 1, clientX: 0, clientY: 0 };
    const second = { identifier: 2, clientX: 0, clientY: 0 };

    fireEvent.touchStart(square('b5'), { touches: [first], changedTouches: [first] });
    fireEvent.touchStart(square('e6'), { touches: [first, second], changedTouches: [second] });
    fireEvent.touchEnd(square('e6'), { touches: [first], changedTouches: [second] });
    fireEvent.touchEnd(square('b5'), { touches: [], changedTouches: [first] });

    expect(onSquareClick).not.toHaveBeenCalled();

    // The next single finger taps again.
    touch('d4');
    expect(onSquareClick.mock.calls).toEqual([['d4']]);
  });

  test('a finger that rests on the page beside the board does not keep the board from being tapped', () => {
    // A thumb on the edge of the screen that holds a phone or a tablet.
    const onSquareClick = vi.fn();
    renderBoard({ onSquareClick });
    const thumb = { identifier: 1, clientX: 300, clientY: 500, target: document.body };
    const finger = (name: Square) => ({
      identifier: 2,
      clientX: 0,
      clientY: 0,
      target: square(name),
    });

    for (const name of ['b5', 'e6'] as const) {
      const tapping = finger(name);
      fireEvent.touchStart(square(name), { touches: [thumb, tapping], changedTouches: [tapping] });
      fireEvent.touchEnd(square(name), { touches: [thumb], changedTouches: [tapping] });
    }

    expect(onSquareClick.mock.calls).toEqual([['b5'], ['e6']]);
  });

  test('a second finger on the board still makes the first one no tap', () => {
    const onSquareClick = vi.fn();
    renderBoard({ onSquareClick });
    const first = { identifier: 1, clientX: 0, clientY: 0, target: square('b5') };
    const second = { identifier: 2, clientX: 0, clientY: 0, target: square('e6') };

    fireEvent.touchStart(square('b5'), { touches: [first], changedTouches: [first] });
    fireEvent.touchStart(square('e6'), { touches: [first, second], changedTouches: [second] });
    fireEvent.touchEnd(square('b5'), { touches: [second], changedTouches: [first] });
    fireEvent.touchEnd(square('e6'), { touches: [], changedTouches: [second] });

    expect(onSquareClick).not.toHaveBeenCalled();
  });

  test('a swipe on a board that can be played on selects nothing and moves nothing', () => {
    const onMove = vi.fn();
    renderBoard({ movable: 'both', onMove });

    touch('e2', { from: { x: 0, y: 40 }, cancelable: false });
    expect(selectedSquares()).toEqual([]);

    tap('e2');
    touch('e4', { from: { x: 30, y: 0 }, cancelable: false });
    expect(onMove).not.toHaveBeenCalled();
    expect(selectedSquares()).toEqual(['e2']);
  });
});

describe('Board: moves given by its owner', () => {
  const rookMoves = new Map<Square, Square[]>([['d4', ['d8', 'a4', 'd1']]]);

  test('a board without kings moves by the destinations it is given', async () => {
    const onMove = vi.fn();
    renderBoard({ fen: LONE_ROOK, movable: 'both', dests: rookMoves, onMove });

    await click('d4');
    expect(selectedSquares()).toEqual(['d4']);
    expect(dots()).toEqual(['a4', 'd1', 'd8']);

    await click('d8');
    expect(onMove).toHaveBeenCalledTimes(1);
    expect(onMove).toHaveBeenCalledWith({ from: 'd4', to: 'd8' });
  });

  test('without them a board that is not a legal position cannot be moved', async () => {
    renderBoard({ fen: LONE_ROOK, movable: 'both' });

    await click('d4');

    expect(selectedSquares()).toEqual([]);
  });

  test('they replace the rules of chess: only their pieces move, and only as given', async () => {
    const onMove = vi.fn();
    // The knight may go to e4 and nowhere else; the pawns are not mentioned.
    const dests = new Map<Square, Square[]>([['g1', ['e4']]]);
    renderBoard({ movable: 'both', dests, onMove });

    await click('e2');
    expect(selectedSquares()).toEqual([]);

    await click('g1');
    expect(dots()).toEqual(['e4']);
    await click('f3');
    expect(onMove).not.toHaveBeenCalled();

    await click('g1');
    await click('e4');
    expect(onMove).toHaveBeenCalledWith({ from: 'g1', to: 'e4' });
  });

  test('a destination with a piece of the other side on it gets a ring', async () => {
    const dests = new Map<Square, Square[]>([['d4', ['d5', 'd3']]]);
    renderBoard({ fen: '8/8/8/3p4/3R4/8/8/8', movable: 'both', dests });

    await click('d4');

    expect(rings()).toEqual(['d5']);
    expect(dots()).toEqual(['d3']);
  });

  test('the colour that may move still decides who can be picked up', async () => {
    const dests = new Map<Square, Square[]>([
      ['d4', ['d8']],
      ['d5', ['d6']],
    ]);
    renderBoard({ fen: '8/8/8/3p4/3R4/8/8/8', movable: 'white', dests });

    await click('d5');
    expect(selectedSquares()).toEqual([]);

    await click('d4');
    expect(selectedSquares()).toEqual(['d4']);
  });
});

describe('Board: promotion', () => {
  test('asks what the pawn becomes before it reports the move', async () => {
    const onMove = vi.fn();
    renderBoard({ fen: WHITE_PROMOTES, movable: 'both', onMove });

    await click('a7');
    await click('a8');

    expect(onMove).not.toHaveBeenCalled();
    const picker = screen.getByRole('dialog', { name: 'Promote to' });
    expect(
      within(picker).getByRole('button', { name: 'Queen' }).querySelector('img'),
    ).toHaveAttribute('src', '/pieces/carved/wQ.webp');

    await userEvent.click(within(picker).getByRole('button', { name: 'Knight' }));

    expect(onMove).toHaveBeenCalledTimes(1);
    expect(onMove).toHaveBeenCalledWith({ from: 'a7', to: 'a8', promotion: 'n' });
    expect(screen.queryByRole('dialog')).toBeNull();
  });

  test('shows the pawn on the last rank while the picker is open', async () => {
    updateSettings({ animation: 'off' });
    renderBoard({ fen: WHITE_PROMOTES, movable: 'both' });

    await click('a7');
    await click('a8');

    expect(pieceOn('a8')).toBe('wP');
    expect(pieceOn('a7')).toBeNull();
  });

  test('cancelling reports nothing and puts the pawn back', async () => {
    const onMove = vi.fn();
    updateSettings({ animation: 'off' });
    renderBoard({ fen: WHITE_PROMOTES, movable: 'both', onMove });

    await click('a7');
    await click('a8');
    await userEvent.click(screen.getByRole('button', { name: 'Cancel' }));

    expect(onMove).not.toHaveBeenCalled();
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(pieceOn('a7')).toBe('wP');
    expect(pieceOn('a8')).toBeNull();

    // The pawn can be moved again afterwards.
    await click('a7');
    await click('a8');
    expect(screen.getByRole('dialog')).toBeInTheDocument();
  });

  test('a pawn that takes on the last rank covers the piece it takes until the choice is made', async () => {
    const onMove = vi.fn();
    updateSettings({ animation: 'off' });
    renderBoard({ fen: '1n6/P7/8/8/8/8/8/2k4K w - - 0 1', movable: 'both', onMove });

    await click('a7');
    await click('b8');
    expect(pieceOn('b8')).toBe('wP');

    await userEvent.keyboard('{Escape}');
    expect(pieceOn('b8')).toBe('bN');
    expect(pieceOn('a7')).toBe('wP');
    expect(onMove).not.toHaveBeenCalled();
  });

  test('offers Black the black pieces, hanging from the edge the pawn reaches', async () => {
    const onMove = vi.fn();
    renderBoard({ fen: BLACK_PROMOTES, movable: 'both', onMove });

    await click('a2');
    await click('a1');

    const picker = screen.getByRole('dialog');
    expect(picker).toHaveAttribute('data-edge', 'bottom');
    expect(
      within(picker).getByRole('button', { name: 'Rook' }).querySelector('img'),
    ).toHaveAttribute('src', '/pieces/carved/bR.webp');

    await userEvent.click(within(picker).getByRole('button', { name: 'Rook' }));
    expect(onMove).toHaveBeenCalledWith({ from: 'a2', to: 'a1', promotion: 'r' });
  });

  test('puts the picker where the promotion square is when the board is turned round', async () => {
    renderBoard({ fen: WHITE_PROMOTES, movable: 'both', orientation: 'black' });

    await click('a7');
    await click('a8');

    // Seen from Black's side a8 is the bottom right corner.
    const picker = screen.getByRole('dialog');
    expect(picker).toHaveAttribute('data-edge', 'bottom');
    expect(picker.style.left).toBe('87.5%');
  });

  test('promotes to a queen without asking when that is switched on in the settings', async () => {
    const onMove = vi.fn();
    updateSettings({ autoQueen: true });
    renderBoard({ fen: WHITE_PROMOTES, movable: 'both', onMove });

    await click('a7');
    await click('a8');

    expect(screen.queryByRole('dialog')).toBeNull();
    expect(onMove).toHaveBeenCalledTimes(1);
    expect(onMove).toHaveBeenCalledWith({ from: 'a7', to: 'a8', promotion: 'q' });
  });

  test('asks all the same where its owner wants it so: the answer of a lesson may be a knight', async () => {
    const onMove = vi.fn();
    updateSettings({ autoQueen: true });
    renderBoard({ fen: WHITE_PROMOTES, movable: 'both', promotion: 'ask', onMove });

    await click('a7');
    await click('a8');

    expect(onMove).not.toHaveBeenCalled();
    await userEvent.click(screen.getByRole('button', { name: 'Knight' }));

    expect(onMove).toHaveBeenCalledTimes(1);
    expect(onMove).toHaveBeenCalledWith({ from: 'a7', to: 'a8', promotion: 'n' });
  });

  test('asks in a drill without kings as well', async () => {
    const onMove = vi.fn();
    const dests = new Map<Square, Square[]>([['c7', ['c8']]]);
    renderBoard({ fen: '8/2P5/8/8/8/8/8/8', movable: 'both', dests, onMove });

    await click('c7');
    await click('c8');
    await userEvent.click(screen.getByRole('button', { name: 'Bishop' }));

    expect(onMove).toHaveBeenCalledWith({ from: 'c7', to: 'c8', promotion: 'b' });
  });

  test('a pawn move that is no promotion carries no piece', async () => {
    const onMove = vi.fn();
    renderBoard({ fen: '8/8/P7/8/8/8/8/k6K w - - 0 1', movable: 'both', onMove });

    await click('a6');
    await click('a7');

    expect(screen.queryByRole('dialog')).toBeNull();
    expect(onMove).toHaveBeenCalledWith({ from: 'a6', to: 'a7' });
  });

  test('forgets a picker that was open when the position changes under it', async () => {
    const onMove = vi.fn();
    const { update } = renderBoard({ fen: WHITE_PROMOTES, movable: 'both', onMove });
    await click('a7');
    await click('a8');
    expect(screen.getByRole('dialog')).toBeInTheDocument();

    update({ fen: START_FEN });

    expect(screen.queryByRole('dialog')).toBeNull();
    expect(onMove).not.toHaveBeenCalled();
  });

  test('does not ask again when the position of an abandoned promotion comes back', async () => {
    const onMove = vi.fn();
    const { update } = renderBoard({ fen: WHITE_PROMOTES, movable: 'both', onMove });
    await click('a7');
    await click('a8');
    expect(screen.getByRole('dialog')).toBeInTheDocument();

    update({ fen: START_FEN });
    update({ fen: WHITE_PROMOTES });

    expect(screen.queryByRole('dialog')).toBeNull();
    expect(onMove).not.toHaveBeenCalled();
  });

  test('closes the picker when the board can no longer be moved, and reports nothing', async () => {
    // A game that is resigned while the picker is open: the position stays the same.
    const onMove = vi.fn();
    const { update } = renderBoard({ fen: WHITE_PROMOTES, movable: 'white', onMove });
    await click('a7');
    await click('a8');
    expect(screen.getByRole('dialog')).toBeInTheDocument();

    update({ movable: 'none' });

    expect(screen.queryByRole('dialog')).toBeNull();
    expect(onMove).not.toHaveBeenCalled();
    await waitFor(() => expect(pieceOn('a7')).toBe('wP'));
    expect(pieceOn('a8')).toBeNull();

    // It stays closed when the board can be moved again.
    update({ movable: 'white' });
    expect(screen.queryByRole('dialog')).toBeNull();
  });

  test('closes the picker when the side that may move is no longer the pawn’s', async () => {
    const onMove = vi.fn();
    const { update } = renderBoard({ fen: WHITE_PROMOTES, movable: 'both', onMove });
    await click('a7');
    await click('a8');

    update({ movable: 'black' });

    expect(screen.queryByRole('dialog')).toBeNull();
    expect(onMove).not.toHaveBeenCalled();
  });

  test('closes the picker when its owner no longer lets the pawn go there', async () => {
    const onMove = vi.fn();
    const pawn = '8/4P3/8/8/8/8/8/8';
    const { update } = renderBoard({
      fen: pawn,
      movable: 'both',
      dests: new Map([['e7', ['e8']]]),
      onMove,
    });
    await click('e7');
    await click('e8');
    expect(screen.getByRole('dialog')).toBeInTheDocument();

    update({ dests: new Map() });

    expect(screen.queryByRole('dialog')).toBeNull();
    expect(onMove).not.toHaveBeenCalled();
  });

  test('keeps the picker open while the board is drawn again for another reason', async () => {
    const { update } = renderBoard({ fen: WHITE_PROMOTES, movable: 'both' });
    await click('a7');
    await click('a8');

    update({ orientation: 'black', lastMove: null, arrows: [] });

    expect(screen.getByRole('dialog')).toBeInTheDocument();
  });

  describe('with `promotion` set to never', () => {
    // A drill in which a pawn is walked across the board: it has no pieces to become.
    const pawn = '8/4P3/8/8/8/8/8/8';
    const drill = {
      fen: pawn,
      movable: 'both',
      dests: new Map<Square, Square[]>([['e7', ['e8']]]),
      promotion: 'never',
    } satisfies Partial<BoardProps>;

    test('a pawn that reaches the last rank is reported like any other move', async () => {
      const onMove = vi.fn();
      renderBoard({ ...drill, onMove });

      await click('e7');
      await click('e8');

      expect(screen.queryByRole('dialog')).toBeNull();
      expect(onMove).toHaveBeenCalledTimes(1);
      expect(onMove).toHaveBeenCalledWith({ from: 'e7', to: 'e8' });
    });

    test('also when the settings promote to a queen without asking', async () => {
      updateSettings({ autoQueen: true });
      const onMove = vi.fn();
      renderBoard({ ...drill, onMove });

      await click('e7');
      await click('e8');

      expect(onMove).toHaveBeenCalledWith({ from: 'e7', to: 'e8' });
    });

    test('in a game too, if its owner wants it so', async () => {
      const onMove = vi.fn();
      renderBoard({ fen: WHITE_PROMOTES, movable: 'both', promotion: 'never', onMove });

      await click('a7');
      await click('a8');

      expect(screen.queryByRole('dialog')).toBeNull();
      expect(onMove).toHaveBeenCalledWith({ from: 'a7', to: 'a8' });
    });
  });
});

describe('Board: what its owner can show on it', () => {
  test('marks the two squares of the last move', () => {
    const { update } = renderBoard({ fen: AFTER_E4, lastMove: { from: 'e2', to: 'e4' } });

    expect(squaresWith('[data-last-move]')).toEqual(['e2', 'e4']);

    update({ lastMove: null });
    expect(squaresWith('[data-last-move]')).toEqual([]);
  });

  test('marks the king of the side to move when it is in check', () => {
    const { update } = renderBoard({ fen: BLACK_IN_CHECK });

    expect(squaresWith('[data-check]')).toEqual(['e8']);

    update({ fen: START_FEN });
    expect(squaresWith('[data-check]')).toEqual([]);
  });

  test('shows no check on a board that is not a legal position', () => {
    // A rook faces a king, but with one king only this is a drill, not a position.
    renderBoard({ fen: '4k3/8/8/8/8/8/8/4R3 b - - 0 1' });

    expect(squaresWith('[data-check]')).toEqual([]);
  });

  test('colours the squares it is told to', () => {
    renderBoard({
      squareTones: { e4: 'hint', d5: 'target', a1: 'correct', h8: 'wrong' },
    });

    const tone = (name: Square) =>
      square(name).querySelector('[data-tone]')?.getAttribute('data-tone') ?? null;
    expect(squaresWith('[data-tone]')).toEqual(['a1', 'd5', 'e4', 'h8']);
    expect(tone('e4')).toBe('hint');
    expect(tone('d5')).toBe('target');
    expect(tone('a1')).toBe('correct');
    expect(tone('h8')).toBe('wrong');
  });

  test('puts a label badge on a square', () => {
    renderBoard({ fen: AFTER_E4, badges: { e4: 'blunder' } });

    expect(squaresWith('[data-badge]')).toEqual(['e4']);
    expect(square('e4').querySelector('[data-badge]')).toHaveAttribute('data-badge', 'blunder');
    // The piece is still there, under the badge.
    expect(pieceOn('e4')).toBe('wP');
  });

  test('puts anything its owner likes on a square', () => {
    renderBoard({ fen: LONE_ROOK, markers: { d8: <span data-testid="star">★</span> } });

    expect(within(square('d8')).getByTestId('star')).toHaveTextContent('★');
    expect(document.querySelectorAll('[data-testid="star"]')).toHaveLength(1);
  });

  /** The arrows on the board: the colour and the opacity of each. */
  function drawnArrows(): { color: string | null; opacity: string | null }[] {
    return Array.from(document.querySelectorAll('svg path[marker-end]')).map((path) => ({
      color: path.getAttribute('stroke'),
      opacity: path.getAttribute('opacity'),
    }));
  }

  test('draws its arrows in the colour of their tone, orange by default', () => {
    renderBoard({
      arrows: [
        { from: 'e2', to: 'e4' },
        { from: 'g1', to: 'f3', tone: 'best' },
        { from: 'd8', to: 'h4', tone: 'threat' },
        { from: 'b8', to: 'c6', tone: 'info' },
        { from: 'a2', to: 'a4', tone: 'played' },
        { from: 'h2', to: 'h4', tone: 'hint' },
      ],
    });

    const arrows = drawnArrows();
    expect(arrows).toHaveLength(6);
    // The design gives the orange; every arrow is drawn at 0.8.
    expect(arrows[0].color).toBe('rgb(255, 170, 0)');
    expect(arrows[5].color).toBe('rgb(255, 170, 0)');
    expect(arrows.every((arrow) => arrow.opacity === '0.8')).toBe(true);
    // Five tones, five colours.
    expect(new Set(arrows.map((arrow) => arrow.color)).size).toBe(5);
  });

  test('draws an arrow that is given twice only once', () => {
    renderBoard({
      arrows: [
        { from: 'e2', to: 'e4', tone: 'best' },
        { from: 'e2', to: 'e4', tone: 'hint' },
      ],
    });

    expect(drawnArrows()).toHaveLength(1);
  });
});

describe('Board: marks and arrows drawn by the learner', () => {
  const mark = (name: Square) =>
    square(name).querySelector('[data-mark]')?.getAttribute('data-mark') ?? null;
  const marked = () => squaresWith('[data-mark]');
  const arrowColours = () =>
    Array.from(document.querySelectorAll('svg path[marker-end]')).map((path) =>
      path.getAttribute('stroke'),
    );

  test('a right click marks a square and a second one clears it', () => {
    renderBoard();

    rightClick('e4');
    expect(marked()).toEqual(['e4']);

    rightClick('d5');
    expect(marked()).toEqual(['d5', 'e4']);

    rightClick('e4');
    expect(marked()).toEqual(['d5']);
  });

  test('Shift, Ctrl and Alt give the mark another colour', () => {
    renderBoard();

    rightClick('a1');
    rightClick('b1', { shiftKey: true });
    rightClick('c1', { ctrlKey: true });
    rightClick('d1', { altKey: true });

    expect([mark('a1'), mark('b1'), mark('c1'), mark('d1')]).toEqual([
      'hint',
      'best',
      'threat',
      'info',
    ]);
  });

  test('a right click in another colour changes the mark instead of clearing it', () => {
    renderBoard();

    rightClick('e4');
    rightClick('e4', { shiftKey: true });

    expect(mark('e4')).toBe('best');
  });

  test('a left click anywhere on the board clears the marks', async () => {
    renderBoard();
    rightClick('e4');
    rightClick('d5');

    await click('h8');

    expect(marked()).toEqual([]);
  });

  test('the marks go when the position changes', () => {
    const { update } = renderBoard();
    rightClick('e4');

    update({ fen: AFTER_E4 });

    expect(marked()).toEqual([]);
  });

  test('the marks do not come back with the position', () => {
    const { update } = renderBoard();
    rightClick('e4');

    update({ fen: AFTER_E4 });
    update({ fen: START_FEN });

    expect(marked()).toEqual([]);
  });

  test('the marks stay when the position is given again in other words', () => {
    const { update } = renderBoard();
    rightClick('e4');

    // The same pieces on the same squares: only the move counters differ.
    update({ fen: 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 4 3' });

    expect(marked()).toEqual(['e4']);
  });

  test('pressing on one square and letting go on another draws an arrow and marks nothing', () => {
    renderBoard();

    fireEvent.mouseDown(square('e2'), { button: 2, buttons: 2 });
    fireEvent.mouseOver(square('e4'), { buttons: 2 });
    fireEvent.mouseUp(square('e4'), { button: 2 });

    expect(marked()).toEqual([]);
    expect(arrowColours()).toEqual(['rgb(255, 170, 0)']);
  });

  test('the arrow takes its colour from the keys held down, as a mark does', () => {
    renderBoard();
    const drag = (from: Square, to: Square, keys: MouseEventInit) => {
      fireEvent.mouseDown(square(from), { button: 2, buttons: 2, ...keys });
      fireEvent.mouseOver(square(to), { buttons: 2, ...keys });
      fireEvent.mouseUp(square(to), { button: 2, ...keys });
    };

    drag('a2', 'a4', {});
    drag('b2', 'b4', { shiftKey: true });
    drag('c2', 'c4', { ctrlKey: true });
    drag('d2', 'd4', { altKey: true });

    const colours = arrowColours();
    expect(colours).toHaveLength(4);
    expect(colours[0]).toBe('rgb(255, 170, 0)');
    expect(new Set(colours).size).toBe(4);
  });

  test('a mark and an arrow of the same keys have the same colour', () => {
    renderBoard({
      arrows: [
        { from: 'a2', to: 'a4', tone: 'hint' },
        { from: 'b2', to: 'b4', tone: 'best' },
        { from: 'c2', to: 'c4', tone: 'threat' },
        { from: 'd2', to: 'd4', tone: 'info' },
      ],
    });
    const given = arrowColours();
    fireEvent.mouseDown(square('h2'), { button: 2, buttons: 2, shiftKey: true });
    fireEvent.mouseOver(square('h4'), { buttons: 2, shiftKey: true });
    fireEvent.mouseUp(square('h4'), { button: 2, shiftKey: true });

    // Shift draws in the colour of the "best" tone.
    expect(arrowColours().at(-1)).toBe(given[1]);
  });

  test('nothing can be drawn when drawing is switched off', () => {
    renderBoard({ userDrawing: false });

    rightClick('e4');
    fireEvent.mouseDown(square('e2'), { button: 2, buttons: 2 });
    fireEvent.mouseOver(square('e4'), { buttons: 2 });
    fireEvent.mouseUp(square('e4'), { button: 2 });

    expect(marked()).toEqual([]);
    expect(arrowColours()).toEqual([]);
  });

  test('a right click does not pick up a piece', () => {
    renderBoard({ movable: 'both' });

    rightClick('e2');

    expect(selectedSquares()).toEqual([]);
    expect(marked()).toEqual(['e2']);
  });
});

describe('Board: the Tab key', () => {
  /** The squares whose piece the Tab key stops at. */
  const tabStops = () =>
    Array.from(document.querySelectorAll<HTMLElement>('[data-square] [role="button"]'))
      .filter((piece) => piece.tabIndex === 0)
      .map((piece) => piece.closest<HTMLElement>('[data-square]')!.dataset.square!)
      .sort();

  test('stops at no piece of a board that is only shown', () => {
    renderBoard();

    expect(document.querySelectorAll('[data-square] [role="button"]')).toHaveLength(32);
    expect(tabStops()).toEqual([]);
  });

  test('stops at the pieces that can be moved, and at no others', async () => {
    const { update } = renderBoard({ movable: 'both' });
    const ranks = (...numbers: number[]) =>
      numbers.flatMap((rank) => [...'abcdefgh'].map((file) => `${file}${rank}`)).sort();

    expect(tabStops()).toEqual(ranks(1, 2));

    // After 1. e4 it is Black's turn: the stops change sides, and the pawn that has
    // arrived on e4 a moment later is no stop either.
    update({ fen: AFTER_E4 });
    await waitFor(() => expect(tabStops()).toEqual(ranks(7, 8)));
    await waitFor(() => expect(pieceOn('e4')).toBe('wP'));
    await waitFor(() => expect(tabStops()).toEqual(ranks(7, 8)));

    update({ fen: AFTER_E4, movable: 'white' });
    await waitFor(() => expect(tabStops()).toEqual([]));
  });

  test('stops only at the pieces its owner lets move', () => {
    renderBoard({
      fen: '8/8/8/3p4/3R4/8/8/8',
      movable: 'both',
      dests: new Map([['d4', ['d5']]]),
    });

    expect(tabStops()).toEqual(['d4']);
  });
});

describe('Board: the focus', () => {
  // A browser gives the focus to a piece that is pressed with the mouse, and draws the
  // ring of the keyboard round whatever has the focus when a key is pressed next. The
  // arrow keys step through a game, so a piece that kept the focus of a click would get
  // that ring on a square nobody chose.
  const button = (name: Square) => square(name).querySelector<HTMLElement>('[role="button"]')!;

  test('a piece that is clicked with the mouse does not keep the focus', async () => {
    renderBoard({ movable: 'both' });

    await click('e2');

    expect(selectedSquares()).toEqual(['e2']);
    expect(button('e2')).not.toHaveFocus();
    expect(document.body).toHaveFocus();
  });

  test('nor does a piece that cannot be moved, on a board that is only shown', async () => {
    renderBoard();

    await click('d8');

    expect(button('d8')).not.toHaveFocus();
    expect(document.body).toHaveFocus();
  });

  test('a piece the keyboard has reached keeps the focus', () => {
    renderBoard({ movable: 'both' });

    act(() => button('e2').focus());

    expect(button('e2')).toHaveFocus();
  });

  test('a press of the mouse on the piece that has the focus takes it away', async () => {
    renderBoard({ movable: 'both' });
    act(() => button('e2').focus());

    await click('e2');

    expect(button('e2')).not.toHaveFocus();
  });

  test('a press of the mouse elsewhere on the board takes it away as well', async () => {
    renderBoard({ movable: 'both' });
    act(() => button('e2').focus());

    await click('g1');

    expect(selectedSquares()).toEqual(['g1']);
    expect(document.body).toHaveFocus();
  });

  test('a click on the board takes the focus from a field beside it, as a click anywhere does', async () => {
    render(
      <AppShell lang="en">
        <input aria-label="A field beside the board" />
        <Board fen={START_FEN} movable="both" />
      </AppShell>,
    );
    const field = screen.getByRole('textbox');
    act(() => field.focus());

    // The browser moves the focus to the piece; the board only takes it off the piece.
    await click('e2');

    expect(field).not.toHaveFocus();
    expect(document.body).toHaveFocus();
  });
});

describe('Board: what a screen reader is told about moving a piece', () => {
  // The library that carries the pieces describes each of them in English ("draggable",
  // "To pick up a draggable item, press the space bar…") and announces every step of a
  // carry in English. The board says it all in the language of the page instead.
  const button = (name: Square) => square(name).querySelector<HTMLElement>('[role="button"]')!;
  /** The text a piece points a screen reader to as its description, if it has one. */
  const described = (name: Square): string | null => {
    const id = button(name).getAttribute('aria-describedby');
    return id ? (document.getElementById(id)?.textContent ?? null) : null;
  };

  test('how a piece is moved with the keyboard, in the words of the dictionary', async () => {
    renderBoard({ movable: 'both' });
    const text = getDict('en').board.carry.instructions;

    await waitFor(() => expect(described('e2')).toBe(text));
    expect(text).toMatch(/Space/);
    expect(text).toMatch(/arrow keys/);
    expect(text).toMatch(/Escape/);
  });

  test('in Russian on a Russian page, with nothing of the library’s English left', async () => {
    renderBoard({ movable: 'both' }, 'ru');
    const text = getDict('ru').board.carry.instructions;

    await waitFor(() => expect(described('e2')).toBe(text));
    expect(text).toMatch(/[а-яё]/i);
    expect(text).not.toMatch(/draggable|press|drop/i);
    expect(document.body.textContent).not.toMatch(/draggable|droppable/i);
  });

  test('a piece is not called "draggable": a screen reader names what it is in its own language', async () => {
    renderBoard({ movable: 'both' });

    await waitFor(() => expect(button('e2')).not.toHaveAttribute('aria-roledescription'));
    expect(document.querySelectorAll('[aria-roledescription]')).toHaveLength(0);
  });

  test('only a piece that can be moved is described as one that can', async () => {
    const { update } = renderBoard({ movable: 'both' });
    await waitFor(() => expect(described('e2')).not.toBeNull());
    expect(described('e7')).toBeNull();

    // After 1. e4 it is Black's turn.
    update({ fen: AFTER_E4 });
    await waitFor(() => expect(described('e7')).not.toBeNull());
    expect(described('d2')).toBeNull();
  });

  test('no piece of a board that is only shown is described as one that can be moved', async () => {
    renderBoard();

    await waitFor(() => expect(button('e2')).not.toHaveAttribute('aria-roledescription'));
    expect(document.querySelectorAll('[data-square] [aria-describedby]')).toHaveLength(0);
  });

  test('the announcements of the library are not read out; the board has its own', async () => {
    renderBoard({ movable: 'both' });

    await waitFor(() => expect(document.querySelector('[id^="DndLiveRegion"]')).not.toBeNull());
    const theirs = document.querySelector('[id^="DndLiveRegion"]')!;
    await waitFor(() => expect(theirs).toHaveAttribute('aria-live', 'off'));
    expect(theirs).toHaveAttribute('aria-hidden', 'true');
    expect(theirs).not.toHaveAttribute('role');
    const ours = screen.getByRole('status');
    expect(ours).not.toBe(theirs);
    expect(ours).toHaveAttribute('aria-live', 'assertive');
    expect(ours).toHaveTextContent('');
  });

  test('what the library writes into its own announcements is taken out again', async () => {
    renderBoard({ movable: 'both' }, 'ru');
    await waitFor(() => expect(document.querySelector('[id^="DndLiveRegion"]')).not.toBeNull());
    const theirs = document.querySelector('[id^="DndLiveRegion"]')!;

    // The library writes a text into the element, and later another one into the same node.
    act(() => {
      theirs.textContent = 'Picked up draggable item e2.';
    });
    await waitFor(() => expect(theirs).toHaveTextContent(''));
    act(() => {
      theirs.firstChild!.nodeValue = 'Draggable item e2 was moved over droppable area e3.';
    });
    await waitFor(() => expect(theirs).toHaveTextContent(''));

    expect(document.body.textContent).not.toMatch(/draggable|droppable/i);
    // The board's own words stay where they are.
    expect(screen.getByRole('status')).not.toBe(theirs);
  });
});

describe('Board: a piece in the air that nobody holds any more', () => {
  // The library listens for the end of a drag on the document and on the window. It goes on
  // with one whose board has left the page, and with a carry by keyboard while the learner
  // has turned to the mouse, unless it is told to stop.
  const button = (name: Square) => square(name).querySelector<HTMLElement>('[role="button"]')!;
  const later = () => act(() => new Promise((resolve) => setTimeout(resolve, 20)));
  /** The keys the page is left with: those that nobody has taken. */
  const free = (...codes: string[]) =>
    codes.filter((code) => fireEvent.keyDown(document.body, { code, key: code }));

  const board = () => screen.getByRole('group', { name: 'Chessboard' });
  async function carryWithKeys(name: Square): Promise<void> {
    act(() => button(name).focus());
    fireEvent.keyDown(button(name), { code: 'Space', key: ' ' });
    await later();
    expect(board()).toHaveAttribute('data-carried-by', 'keys');
  }

  test('a board that goes takes no key of the page any more', async () => {
    const onMove = vi.fn();
    const { unmount } = renderBoard({ movable: 'both', onMove });
    await carryWithKeys('e2');

    unmount();

    expect(free('ArrowDown', 'ArrowLeft', 'Space')).toEqual(['ArrowDown', 'ArrowLeft', 'Space']);
    expect(onMove).not.toHaveBeenCalled();
  });

  test('a board that goes lets go of the piece the mouse drags', () => {
    const { unmount } = renderBoard({ movable: 'both' });
    const mouse = { pointerId: 1, isPrimary: true, button: 0 };
    fireEvent.pointerDown(button('e2'), { ...mouse, clientX: 0, clientY: 0 });
    fireEvent.pointerMove(document.body, { ...mouse, clientX: 20, clientY: 0 });
    // While it follows the mouse the library allows no context menu.
    expect(fireEvent.contextMenu(document.body)).toBe(false);

    unmount();

    expect(fireEvent.contextMenu(document.body)).toBe(true);
  });

  test('a press on the board ends a carry with the keyboard, and is a press like any other', async () => {
    const onMove = vi.fn();
    renderBoard({ movable: 'both', onMove });
    await carryWithKeys('e2');
    fireEvent.keyDown(button('e2'), { code: 'ArrowUp', key: 'ArrowUp' });

    await click('d2');

    expect(board()).not.toHaveAttribute('data-carried-by');
    expect(screen.getByRole('status')).toHaveTextContent('Put back on e2.');
    expect(selectedSquares()).toEqual(['d2']);
    expect(free('ArrowDown', 'Space')).toEqual(['ArrowDown', 'Space']);
    expect(onMove).not.toHaveBeenCalled();
  });

  test('so does a press anywhere else on the page, which has the keys from then on', async () => {
    const onMove = vi.fn();
    renderBoard({ movable: 'both', onMove });
    await carryWithKeys('e2');

    await userEvent.click(document.body);

    expect(board()).not.toHaveAttribute('data-carried-by');
    expect(free('ArrowDown', 'Space')).toEqual(['ArrowDown', 'Space']);
    expect(onMove).not.toHaveBeenCalled();
  });
});

describe('Board: several on one page', () => {
  test('two boards keep their squares and their pieces apart', async () => {
    const onMoveFirst = vi.fn();
    const onMoveSecond = vi.fn();
    render(
      <AppShell lang="en">
        <div data-testid="first">
          <Board fen={START_FEN} movable="both" onMove={onMoveFirst} />
        </div>
        <div data-testid="second">
          <Board
            fen={LONE_ROOK}
            movable="both"
            dests={new Map([['d4', ['d8']]])}
            onMove={onMoveSecond}
          />
        </div>
      </AppShell>,
    );
    const second = screen.getByTestId('second');

    const ids = Array.from(document.querySelectorAll('[data-square]')).map((element) => element.id);
    expect(new Set(ids).size).toBe(128);

    await userEvent.click(second.querySelector('[data-square="d4"] [data-piece]')!);
    await userEvent.click(second.querySelector('[data-square="d8"]')!);

    expect(onMoveSecond).toHaveBeenCalledWith({ from: 'd4', to: 'd8' });
    expect(onMoveFirst).not.toHaveBeenCalled();
  });
});
