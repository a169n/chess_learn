import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, test } from 'vitest';
import {
  answerSearches,
  stubEngineWorker,
  type EngineWorkerStub,
  type FakeScript,
} from '@/engine/testing';
import { DEFAULT_SETTINGS, updateSettings } from '@/storage';
import { BoardDemo } from './BoardDemo';

const START = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';
const AFTER_E4 = 'rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR b KQkq - 0 1';
const AFTER_E4_E5 = 'rnbqkbnr/pppp1ppp/8/4p3/4P3/8/PPPP1PPP/RNBQKBNR w KQkq - 0 2';
/** Fool's mate: White is checkmated. */
const WHITE_IS_MATED = 'rnb1kbnr/pppp1ppp/8/4p3/6Pq/5P2/PPPPP2P/RNBQKBNR w KQkq - 1 3';
/** White has a queen more than Black. */
const QUEEN_UP = '4k3/8/8/8/8/8/8/3QK3 w - - 0 1';

let stub: EngineWorkerStub | undefined;

/** Replaces the browser's Worker with engines that follow `script`. */
function engines(script?: FakeScript): EngineWorkerStub {
  stub = stubEngineWorker(script);
  return stub;
}

afterEach(() => {
  stub?.restore();
  stub = undefined;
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

  test('with select=on a click on a square marks it, and a second click takes the mark off', async () => {
    open('?movable=none&select=on');

    await click('b5');
    await click('e2');
    expect(squaresWith('[data-tone="target"]')).toEqual(['b5', 'e2']);
    expect(screen.getByTestId('selected')).toHaveTextContent('b5 e2');

    await click('b5');
    expect(squaresWith('[data-tone]')).toEqual(['e2']);
    expect(screen.getByTestId('selected')).toHaveTextContent('e2');
    // Marking a square moves nothing.
    expect(fen()).toBe(START);
  });

  test('"Start again" takes the marks off', async () => {
    open('?movable=none&select=on');
    await click('b5');

    await userEvent.click(screen.getByRole('button', { name: 'Start again' }));

    expect(squaresWith('[data-tone]')).toEqual([]);
  });

  test('without select=on a click marks no square', async () => {
    open('?movable=none');

    await click('b5');

    expect(squaresWith('[data-tone]')).toEqual([]);
    expect(screen.queryByTestId('selected')).toBeNull();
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

/** Plays moves on the board, each by a click on the piece and one on the square it goes to. */
async function play(...moves: [from: string, to: string][]) {
  for (const [from, to] of moves) {
    await click(from);
    await click(to);
  }
}

const moveList = () => screen.getByRole('group', { name: 'Moves' });
/** The move list as one line of text. */
const movesWritten = () => (moveList().textContent ?? '').replace(/\s+/g, ' ').trim();
const button = (name: string) => screen.getByRole('button', { name });
const engineSwitch = () => screen.getByRole('switch', { name: 'Engine' });
const engineLines = () => screen.getByRole('group', { name: 'Engine lines' });

describe('BoardDemo: the game', () => {
  test('lists the moves as they are played', async () => {
    updateSettings({ notation: 'latin' });
    open();
    expect(movesWritten()).toBe('');

    await play(['e2', 'e4'], ['e7', 'e5'], ['g1', 'f3']);

    expect(movesWritten()).toBe('1. e4 e5 2. Nf3');
    expect(within(moveList()).getByRole('button', { current: true })).toHaveTextContent('Nf3');
  });

  test('says where the moves will be listed while there are none', async () => {
    open();
    expect(screen.getByText('The moves of the game will be listed here.')).toBeVisible();

    await play(['e2', 'e4']);
    expect(screen.queryByText('The moves of the game will be listed here.')).toBeNull();

    await userEvent.click(button('Start again'));
    expect(screen.getByText('The moves of the game will be listed here.')).toBeVisible();
  });

  test('a click on a move of the list shows the position after it', async () => {
    open();
    await play(['e2', 'e4'], ['e7', 'e5']);

    await userEvent.click(within(moveList()).getByRole('button', { name: 'Move 1, White: e4' }));

    expect(fen()).toBe(AFTER_E4);
    expect(squaresWith('[data-last-move]')).toEqual(['e2', 'e4']);
    // The game is still whole.
    expect(within(moveList()).getAllByRole('button')).toHaveLength(2);
  });

  test('the buttons under the list step through the game', async () => {
    open();
    await play(['e2', 'e4'], ['e7', 'e5']);

    await userEvent.click(button('Previous move'));
    expect(fen()).toBe(AFTER_E4);
    await userEvent.click(button('To the start'));
    expect(fen()).toBe(START);
    expect(button('Previous move')).toBeDisabled();
    await userEvent.click(button('Next move'));
    expect(fen()).toBe(AFTER_E4);
    await userEvent.click(button('To the end'));
    expect(fen()).toBe(AFTER_E4_E5);
    expect(button('Next move')).toBeDisabled();
  });

  test('the arrow keys step through the game, and F turns the board', async () => {
    open();
    await play(['e2', 'e4'], ['e7', 'e5']);

    fireEvent.keyDown(document.body, { key: 'ArrowLeft' });
    expect(fen()).toBe(AFTER_E4);
    fireEvent.keyDown(document.body, { key: 'ArrowUp' });
    expect(fen()).toBe(START);
    fireEvent.keyDown(document.body, { key: 'ArrowDown' });
    expect(fen()).toBe(AFTER_E4_E5);

    const first = () =>
      screen.getByTestId('board').querySelector<HTMLElement>('[data-square]')?.dataset.square;
    fireEvent.keyDown(document.body, { key: 'f' });
    expect(first()).toBe('h1');
  });

  test('another move from an earlier position becomes a variation', async () => {
    updateSettings({ notation: 'latin' });
    open();
    await play(['e2', 'e4'], ['e7', 'e5']);
    await userEvent.click(button('Previous move'));

    await play(['c7', 'c5']);

    expect(movesWritten()).toBe('1. e4 e5 (1… c5)');
    expect(fen()).toBe('rnbqkbnr/pp1ppppp/8/2p5/4P3/8/PPPP1PPP/RNBQKBNR w KQkq - 0 2');
  });

  test('"Delete from here" removes the current move and what follows it', async () => {
    updateSettings({ notation: 'latin' });
    open();
    await play(['e2', 'e4'], ['e7', 'e5'], ['g1', 'f3']);
    await userEvent.click(button('Previous move'));

    await userEvent.click(button('Delete from here'));

    expect(movesWritten()).toBe('1. e4');
    expect(fen()).toBe(AFTER_E4);
    expect(within(moveList()).getByRole('button', { current: true })).toHaveTextContent('e4');
  });

  test('there is nothing to delete at the start of the game', async () => {
    open();
    expect(button('Delete from here')).toBeDisabled();

    await play(['e2', 'e4']);
    expect(button('Delete from here')).toBeEnabled();

    await userEvent.click(button('To the start'));
    expect(button('Delete from here')).toBeDisabled();
  });

  test('"Start again" empties the list', async () => {
    open();
    await play(['e2', 'e4'], ['e7', 'e5']);

    await userEvent.click(button('Start again'));

    expect(movesWritten()).toBe('');
    expect(fen()).toBe(START);
  });

  test('a board that is not a legal position has no game to list either', () => {
    open(`?fen=${encodeURIComponent('8/8/8/8/3R4/8/8/8')}`);

    expect(screen.queryByRole('group', { name: 'Moves' })).toBeNull();
    expect(screen.queryByText('The moves of the game will be listed here.')).toBeNull();
    expect(screen.queryByRole('button', { name: 'Delete from here' })).toBeNull();
    expect(button('Flip board')).toBeEnabled();
  });

  test('a board whose pieces move freely has no game to list', async () => {
    open(`?fen=${encodeURIComponent('8/8/8/8/3R4/8/8/8')}&dests=free`);
    await play(['d4', 'd8']);

    expect(screen.queryByRole('group', { name: 'Moves' })).toBeNull();
    expect(screen.queryByRole('button', { name: 'Delete from here' })).toBeNull();
    // The board can still be turned round.
    expect(button('Flip board')).toBeEnabled();
    expect(button('Previous move')).toBeDisabled();
  });
});

describe('BoardDemo: the way the moves are listed', () => {
  test('with list=mainline the moves stand in rows, and variations are left out', async () => {
    updateSettings({ notation: 'latin' });
    open('?list=mainline');
    await play(['e2', 'e4'], ['e7', 'e5'], ['g1', 'f3'], ['b8', 'c6']);
    await userEvent.click(button('To the start'));
    await play(['d2', 'd4']);

    expect(movesWritten()).toBe('1. e4 e5 2. Nf3 Nc6');
    expect(moveList().querySelectorAll('[data-row]')).toHaveLength(2);
  });

  test('any other value of list means the tree', async () => {
    updateSettings({ notation: 'latin' });
    open('?list=columns');
    await play(['e2', 'e4']);
    await userEvent.click(button('To the start'));
    await play(['d2', 'd4']);

    expect(movesWritten()).toBe('1. e4 (1. d4)');
  });
});

describe('BoardDemo: the players', () => {
  const above = () => screen.getByTestId('board-above');
  const below = () => screen.getByTestId('board-below');

  test('Black sits above the board and White below it, and they change places with the board', async () => {
    open();
    expect(within(above()).getByText('Black')).toBeVisible();
    expect(within(above()).getByRole('img', { name: 'Black' })).toBeInTheDocument();
    expect(within(below()).getByText('White')).toBeVisible();
    expect(within(below()).getByRole('img', { name: 'White' })).toBeInTheDocument();

    await userEvent.click(button('Flip board'));

    expect(within(above()).getByText('White')).toBeVisible();
    expect(within(below()).getByText('Black')).toBeVisible();
  });

  test('the player to move is marked, and the mark goes over with the move', async () => {
    open();
    expect(within(below()).getByText('to move')).toBeInTheDocument();
    expect(within(above()).queryByText('to move')).toBeNull();

    await play(['e2', 'e4']);

    expect(within(above()).getByText('to move')).toBeInTheDocument();
    expect(within(below()).queryByText('to move')).toBeNull();
  });

  test('nobody is to move when the game is over', () => {
    open(`?fen=${encodeURIComponent(WHITE_IS_MATED)}`);

    expect(screen.queryByText('to move')).toBeNull();
  });

  test('the side that has more material shows by how much', () => {
    open(`?fen=${encodeURIComponent(QUEEN_UP)}`);

    expect(within(below()).getByText('+9')).toBeVisible();
    expect(within(above()).queryByText(/\+/)).toBeNull();
  });

  test('neither side shows a lead when the material is level', () => {
    open();

    expect(screen.queryByText(/^\+\d/)).toBeNull();
  });
});

describe('BoardDemo: the engine', () => {
  /** An engine that finds the same two lines in every position it is asked about. */
  const TWO_LINES = answerSearches(() => [
    'info depth 12 multipv 1 score cp 30 pv e2e4 e7e5 g1f3',
    'bestmove e2e4 ponder e7e5',
  ]);
  const searched = () =>
    (stub?.engines ?? []).flatMap((engine) =>
      engine.sent.filter((command) => command.startsWith('position fen ')),
    );

  test('is off until it is switched on, and nothing starts it', async () => {
    engines(TWO_LINES);
    open();
    await play(['e2', 'e4']);

    expect(engineSwitch()).not.toBeChecked();
    expect(within(engineLines()).getByText('The engine is off')).toBeVisible();
    expect(stub?.engines).toHaveLength(0);
  });

  test('the evaluation bar keeps its place while the engine is off, and shows nothing', async () => {
    // A bar that came and went with the engine would move the board, and the switch
    // that was just pressed, each time.
    engines(TWO_LINES);
    open();
    const bar = () => within(screen.getByTestId('board-eval')).getByRole('img');

    expect(bar()).toHaveAccessibleName('Evaluation');
    expect(bar()).toHaveTextContent('');

    await userEvent.click(engineSwitch());
    await within(engineLines()).findByText('Depth 12');
    expect(bar()).toHaveAccessibleName('Evaluation: +0.3');

    await userEvent.click(engineSwitch());
    expect(bar()).toHaveAccessibleName('Evaluation');
    expect(bar()).toHaveTextContent('');
  });

  test('with the engine off the bar does not say who has won either', () => {
    open(`?fen=${encodeURIComponent(WHITE_IS_MATED)}`);

    expect(within(screen.getByTestId('board-eval')).getByRole('img')).toHaveAccessibleName(
      'Evaluation',
    );
  });

  test('switched on, it analyses the position and shows its line, the depth and the evaluation', async () => {
    engines(TWO_LINES);
    open();

    await userEvent.click(engineSwitch());

    expect(await within(engineLines()).findByText('Depth 12')).toBeVisible();
    expect(within(engineLines()).getByRole('listitem')).toHaveTextContent('+0.3 1. e4 e5 2. ♘f3');
    expect(
      within(screen.getByTestId('board-eval')).getByRole('img', { name: 'Evaluation: +0.3' }),
    ).toBeInTheDocument();
    expect(searched()).toEqual([`position fen ${START}`]);
  });

  test('gives the engine the position as the chess core writes it, not as it came', async () => {
    engines(TWO_LINES);
    // Without the counters, and with a right to castle that the pieces do not allow.
    open(`?fen=${encodeURIComponent('4k3/8/8/8/8/8/8/4K2R w KQ')}`);

    await userEvent.click(engineSwitch());

    await waitFor(() =>
      expect(searched()).toEqual(['position fen 4k3/8/8/8/8/8/8/4K2R w K - 0 1']),
    );
  });

  test('follows the game: after a move it analyses the new position', async () => {
    engines(TWO_LINES);
    open();
    await userEvent.click(engineSwitch());
    await within(engineLines()).findByText('Depth 12');

    await play(['e2', 'e4']);

    await waitFor(() =>
      expect(searched()).toEqual([`position fen ${START}`, `position fen ${AFTER_E4}`]),
    );
  });

  test('a click on a move of the line plays the line up to that move', async () => {
    updateSettings({ notation: 'latin' });
    engines(TWO_LINES);
    open();
    await userEvent.click(engineSwitch());
    await within(engineLines()).findByText('Depth 12');

    await userEvent.click(within(engineLines()).getByRole('button', { name: 'Move 1, Black: e5' }));

    expect(fen()).toBe(AFTER_E4_E5);
    expect(movesWritten()).toBe('1. e4 e5');
  });

  test('switched off again, it stops and the evaluation bar is empty again', async () => {
    engines(TWO_LINES);
    open();
    await userEvent.click(engineSwitch());
    await within(engineLines()).findByText('Depth 12');

    await userEvent.click(engineSwitch());

    expect(within(engineLines()).getByText('The engine is off')).toBeVisible();
    expect(within(engineLines()).queryByRole('listitem')).toBeNull();
    expect(screen.queryByRole('img', { name: /Evaluation: / })).toBeNull();
    await waitFor(() => expect(stub?.engines[0].terminated).toBe(true));
  });

  test('asks for as many lines as the settings say, and keeps room for them', async () => {
    updateSettings({ analysisLines: 3 });
    engines(); // It never answers: the search goes on.
    open();

    await userEvent.click(engineSwitch());

    await waitFor(() => expect(stub?.engines[0].sent).toContain('setoption name MultiPV value 3'));
    expect(engineLines().querySelectorAll('[data-empty-row]')).toHaveLength(3);
  });

  test('the evaluation stays while the engine starts on the next position', async () => {
    // It answers for the starting position and then says nothing more.
    engines(
      answerSearches((position) =>
        position === START
          ? ['info depth 12 multipv 1 score cp 30 pv e2e4 e7e5', 'bestmove e2e4']
          : [],
      ),
    );
    open();
    await userEvent.click(engineSwitch());
    await within(engineLines()).findByText('Depth 12');

    await play(['e2', 'e4']);
    await waitFor(() => expect(searched()).toContain(`position fen ${AFTER_E4}`));

    // The lines of the old position are gone; the bar has not jumped back to the middle.
    expect(within(engineLines()).queryByRole('listitem')).toBeNull();
    expect(screen.getByRole('img', { name: 'Evaluation: +0.3' })).toBeInTheDocument();
  });

  test('where the game is over the bar shows the result and the lines say why there are none', async () => {
    engines(answerSearches(() => ['bestmove (none)']));
    open(`?fen=${encodeURIComponent(WHITE_IS_MATED)}`);

    await userEvent.click(engineSwitch());

    expect(
      await within(engineLines()).findByText('The game is over here: there is nothing to analyse.'),
    ).toBeVisible();
    expect(screen.getByRole('img', { name: 'Evaluation: 0-1' })).toBeInTheDocument();
  });

  test.each([
    ['a board whose pieces move freely', '?fen=8/8/8/8/3R4/8/8/8&dests=free'],
    ['a legal position whose pieces move freely', '?dests=free'],
    ['a board that is not a legal position', '?fen=8/8/8/8/3R4/8/8/8'],
  ])(
    'stays off for %s: the switch cannot be used and no engine is started',
    async (_what, query) => {
      engines(TWO_LINES);
      open(query);

      expect(engineSwitch()).toBeDisabled();
      await userEvent.click(engineSwitch());
      fireEvent.click(engineSwitch());

      expect(engineSwitch()).not.toBeChecked();
      expect(within(engineLines()).getByText('The engine is off')).toBeVisible();
      expect(screen.queryByTestId('board-eval')).toBeNull();
      expect(stub?.engines).toHaveLength(0);
    },
  );

  test('says why the engine cannot be switched on there', () => {
    open('?fen=8/8/8/8/3R4/8/8/8&dests=free');

    expect(screen.getByTestId('note')).toHaveTextContent(/engine/i);
  });
});

describe('BoardDemo: more samples', () => {
  test('with the samples on, the moves of the list carry labels and every label is named', async () => {
    open();
    await play(['e2', 'e4'], ['e7', 'e5']);
    expect(within(moveList()).queryByRole('img')).toBeNull();

    await userEvent.click(screen.getByRole('switch', { name: /samples/i }));

    expect(within(moveList()).getAllByRole('img')).toHaveLength(2);
    const legend = screen.getByTestId('label-samples');
    expect(within(legend).getAllByRole('listitem')).toHaveLength(11);
    expect(within(legend).getByText('Missed chance')).toBeVisible();
  });

  test('the labels are named in the language of the page', async () => {
    window.history.replaceState(null, '', window.location.pathname);
    render(<BoardDemo lang="ru" />);

    await userEvent.click(screen.getByRole('switch', { name: /samples/i }));

    expect(within(screen.getByTestId('label-samples')).getByText('Зевок')).toBeVisible();
  });
});
