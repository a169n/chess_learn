import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, test } from 'vitest';
import { DEFAULT_SETTINGS, updateSettings } from '@/storage';
import { BoardDemo } from './BoardDemo';

const START = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';
const AFTER_E4 = 'rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR b KQkq - 0 1';

afterEach(() => {
  window.history.replaceState(null, '', window.location.pathname);
  updateSettings(DEFAULT_SETTINGS);
  localStorage.clear();
});

/** Opens the page at an address that ends in the given query. */
function open(query = '') {
  window.history.replaceState(null, '', query || window.location.pathname);
  return render(<BoardDemo lang="en" />);
}

function square(name: string): HTMLElement {
  const element = screen.getByTestId('board').querySelector<HTMLElement>(`[data-square="${name}"]`);
  if (!element) throw new Error(`no square ${name}`);
  return element;
}

function click(name: string) {
  return userEvent.click(square(name).querySelector('[data-piece]') ?? square(name));
}

const pieceOn = (name: string) =>
  square(name).querySelector('[data-piece]')?.getAttribute('data-piece') ?? null;
const fen = () => screen.getByTestId('fen').textContent;
const squaresWith = (selector: string) =>
  Array.from(screen.getByTestId('board').querySelectorAll<HTMLElement>('[data-square]'))
    .filter((element) => element.querySelector(selector))
    .map((element) => element.dataset.square)
    .sort();

describe('BoardDemo', () => {
  test('starts from the start position and writes its FEN', () => {
    open();

    expect(fen()).toBe(START);
    expect(screen.getByTestId('board').querySelectorAll('[data-piece]')).toHaveLength(32);
    expect(screen.getByRole('heading', { level: 1 })).toBeVisible();
    // A legal position needs no remark.
    expect(screen.queryByTestId('note')).toBeNull();
  });

  test('plays a move made by two clicks and writes the new FEN', async () => {
    open();

    await click('e2');
    await click('e4');

    expect(fen()).toBe(AFTER_E4);
    expect(squaresWith('[data-last-move]')).toEqual(['e2', 'e4']);
  });

  test('both sides can be moved, each in its turn', async () => {
    open();

    await click('e7');
    await click('e5');
    expect(fen()).toBe(START);

    await click('e2');
    await click('e4');
    await click('e7');
    await click('e5');
    expect(fen()).toBe('rnbqkbnr/pppp1ppp/8/4p3/4P3/8/PPPP1PPP/RNBQKBNR w KQkq - 0 2');
  });

  test('a click on a square the piece cannot go to changes nothing', async () => {
    open();

    await click('e2');
    await click('e5');

    expect(fen()).toBe(START);
  });

  test('starts from the position in the address, written as the chess core writes it', () => {
    // Without the counters, and with a right to castle that the pieces do not allow.
    open(`?fen=${encodeURIComponent('4k3/8/8/8/8/8/8/4K2R w KQ')}`);

    expect(fen()).toBe('4k3/8/8/8/8/8/8/4K2R w K - 0 1');
    expect(pieceOn('h1')).toBe('wR');
  });

  test('asks what a pawn becomes on the last rank', async () => {
    open(`?fen=${encodeURIComponent('8/P7/8/8/8/8/8/k6K w - - 0 1')}`);

    await click('a7');
    await click('a8');
    await userEvent.click(screen.getByRole('button', { name: 'Knight' }));

    expect(fen()).toMatch(/^N7\//);
  });

  test('says so when the position in the address is not legal, and moves nothing', async () => {
    open(`?fen=${encodeURIComponent('8/8/8/8/3R4/8/8/8')}`);

    expect(fen()).toBe('8/8/8/8/3R4/8/8/8');
    expect(pieceOn('d4')).toBe('wR');
    expect(screen.getByTestId('note')).toHaveTextContent(/not a legal position/i);

    await click('d4');
    await click('d8');
    expect(fen()).toBe('8/8/8/8/3R4/8/8/8');
  });

  test('with dests=free a board without kings works: every piece moves in its own way', async () => {
    open(`?fen=${encodeURIComponent('8/8/8/8/3R4/8/8/8')}&dests=free`);

    await click('d4');
    expect(squaresWith('[data-hint="move"]')).toHaveLength(14);
    await click('d8');

    expect(fen()).toMatch(/^3R4\//);
    expect(fen()).toBe('3R4/8/8/8/8/8/8/8');
    // The rook slides there: it has arrived a moment later.
    await waitFor(() => expect(pieceOn('d8')).toBe('wR'));
    expect(pieceOn('d4')).toBeNull();
  });

  test('a free rook stops at a piece of its own and takes one of the other side', async () => {
    open(`?fen=${encodeURIComponent('8/3p4/8/8/3R1P2/8/8/8')}&dests=free`);

    await click('d4');
    // Up the file to the black pawn, which it can take; along the rank to the pawn of its own.
    expect(squaresWith('[data-hint="capture"]')).toEqual(['d7']);
    expect(squaresWith('[data-hint="move"]')).toEqual([
      'a4',
      'b4',
      'c4',
      'd1',
      'd2',
      'd3',
      'd5',
      'd6',
      'e4',
    ]);

    await click('d7');
    expect(fen()).toBe('8/3R4/8/8/5P2/8/8/8');
  });

  test.each([
    ['a knight jumps', '8/8/8/8/3N4/8/8/8', 'd4', ['b3', 'b5', 'c2', 'c6', 'e2', 'e6', 'f3', 'f5']],
    [
      'a bishop goes along the diagonals',
      '8/8/8/8/8/8/8/B7',
      'a1',
      ['b2', 'c3', 'd4', 'e5', 'f6', 'g7', 'h8'],
    ],
    ['a king steps one square', '8/8/8/8/8/8/8/K7', 'a1', ['a2', 'b1', 'b2']],
    ['a pawn on its first square goes one or two forward', '8/8/8/8/8/8/4P3/8', 'e2', ['e3', 'e4']],
    ['a black pawn goes down the board', '8/4p3/8/8/8/8/8/8', 'e7', ['e5', 'e6']],
    ['a pawn that has moved goes one forward', '8/8/8/8/8/4P3/8/8', 'e3', ['e4']],
    ['a pawn is stopped by a piece in front of it', '8/8/8/8/4n3/4P3/8/8', 'e3', []],
  ])('free moves: %s', async (_what, placement, from, squares) => {
    open(`?fen=${encodeURIComponent(placement)}&dests=free`);

    await click(from);

    expect(squaresWith('[data-hint]')).toEqual(squares);
  });

  test('a free queen has the moves of a rook and a bishop', async () => {
    open(`?fen=${encodeURIComponent('8/8/8/8/3Q4/8/8/8')}&dests=free`);

    await click('d4');

    expect(squaresWith('[data-hint="move"]')).toHaveLength(27);
  });

  test('a free pawn takes diagonally, and promotes on the last rank', async () => {
    open(`?fen=${encodeURIComponent('3r4/4P3/8/8/8/8/8/8')}&dests=free`);

    await click('e7');
    expect(squaresWith('[data-hint="capture"]')).toEqual(['d8']);
    expect(squaresWith('[data-hint="move"]')).toEqual(['e8']);

    await click('d8');
    await userEvent.click(screen.getByRole('button', { name: 'Rook' }));
    expect(fen()).toBe('3R4/8/8/8/8/8/8/8');
  });

  test('with movable=none the board is only shown', async () => {
    open('?movable=none');

    await click('e2');
    await click('e4');

    expect(squaresWith('[data-selected]')).toEqual([]);
    expect(fen()).toBe(START);
  });

  test('with movable=white only White can be moved', async () => {
    open('?movable=white');

    await click('e2');
    await click('e4');
    expect(fen()).toBe(AFTER_E4);

    await click('e7');
    expect(squaresWith('[data-selected]')).toEqual([]);
  });

  test('any other value of movable means both sides', async () => {
    open('?movable=everything');

    await click('e2');
    await click('e4');
    await click('e7');
    await click('e5');

    expect(fen()).toMatch(/^rnbqkbnr\/pppp1ppp\/8\/4p3\/4P3\//);
  });

  test('turns the board round', async () => {
    open();
    const first = () =>
      screen.getByTestId('board').querySelector<HTMLElement>('[data-square]')?.dataset.square;
    expect(first()).toBe('a8');

    await userEvent.click(screen.getByRole('button', { name: 'Flip board' }));
    expect(first()).toBe('h1');

    await userEvent.click(screen.getByRole('button', { name: 'Flip board' }));
    expect(first()).toBe('a8');
  });

  test('goes back to where it started', async () => {
    open(`?fen=${encodeURIComponent(AFTER_E4)}`);
    await click('e7');
    await click('e5');
    expect(fen()).not.toBe(AFTER_E4);

    await userEvent.click(screen.getByRole('button', { name: 'Start again' }));

    expect(fen()).toBe(AFTER_E4);
    expect(squaresWith('[data-last-move]')).toEqual([]);
  });

  test('says whose move it is', async () => {
    open();
    const status = () => screen.getByTestId('status');
    expect(status()).toHaveTextContent('White to move');

    await click('e2');
    await click('e4');
    expect(status()).toHaveTextContent('Black to move');
  });

  test('says when the game is over', () => {
    open(
      `?fen=${encodeURIComponent('rnb1kbnr/pppp1ppp/8/4p3/6Pq/5P2/PPPPP2P/RNBQKBNR w KQkq - 1 3')}`,
    );

    expect(screen.getByTestId('status')).toHaveTextContent('Checkmate');
    expect(squaresWith('[data-check]')).toEqual(['e1']);
  });

  test('shows samples of everything that can be drawn on a board, when asked', async () => {
    open();
    const board = screen.getByTestId('board');
    expect(board.querySelectorAll('svg path[marker-end]')).toHaveLength(0);

    await userEvent.click(screen.getByRole('switch', { name: /samples/i }));

    // An arrow in each of the five tones, a square in each of the four, a badge for each
    // of the eleven labels, and a marker.
    expect(board.querySelectorAll('svg path[marker-end]')).toHaveLength(5);
    expect(squaresWith('[data-tone]')).toHaveLength(4);
    expect(squaresWith('[data-badge]')).toHaveLength(11);
    expect(within(board).getAllByTestId('sample-marker').length).toBeGreaterThan(0);
  });

  test('the board speaks the language of the page', () => {
    window.history.replaceState(null, '', window.location.pathname);
    render(<BoardDemo lang="ru" />);

    expect(screen.getByRole('group', { name: 'Шахматная доска' })).toBeInTheDocument();
  });
});
