import { act, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import {
  answerSearches,
  stubEngineWorker,
  type EngineWorkerStub,
  type FakeScript,
} from '@/engine/testing';
import type { Lang } from '@/i18n/config';
import { getDict } from '@/i18n';
import { handedGame, handOver } from '@/lib/handOver';
import { DEFAULT_SETTINGS, getSettings, updateSettings } from '@/storage';
import { AnalysisPage } from './AnalysisPage';

const START = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';
const AFTER_E4 = 'rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR b KQkq - 0 1';
const KINGS = '4k3/8/8/8/8/8/8/4K2R w K - 0 1';

let stub: EngineWorkerStub | undefined;

/** Replaces the browser's Worker with engines that follow `script`. */
function engines(script?: FakeScript): EngineWorkerStub {
  stub = stubEngineWorker(script);
  return stub;
}

beforeEach(() => {
  // What is drawn is asserted at once: no piece is on its way.
  updateSettings({ animation: 'off', sound: false });
  // The opening book.
  vi.stubGlobal('fetch', () =>
    Promise.resolve(
      Response.json({
        names: {
          'rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR b KQkq -': ['B00', "King's Pawn Game"],
          'rnbqkbnr/pp1ppppp/8/2p5/4P3/8/PPPP1PPP/RNBQKBNR w KQkq -': ['B20', 'Sicilian Defense'],
        },
        book: [],
      }),
    ),
  );
});

afterEach(() => {
  stub?.restore();
  stub = undefined;
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
  window.history.replaceState(null, '', window.location.pathname);
  updateSettings(DEFAULT_SETTINGS);
  localStorage.clear();
  sessionStorage.clear();
});

function open(query = '', lang: Lang = 'en') {
  window.history.replaceState(null, '', query || window.location.pathname);
  return render(<AnalysisPage lang={lang} />);
}

const squareOf = (name: string) =>
  screen.getByTestId('board').querySelector<HTMLElement>(`[data-square="${name}"]`)!;

// Plain clicks: `userEvent` walks round the whole board for each one, which takes long.
function move(from: string, to: string) {
  for (const name of [from, to]) {
    fireEvent.click(squareOf(name).querySelector('[data-piece]') ?? squareOf(name));
  }
}

const fen = () => screen.getByTestId('fen').textContent;
const button = (name: string) => screen.getByRole('button', { name });
const written = () =>
  (screen.getByRole('group', { name: 'Moves' }).textContent ?? '').replace(/\s+/g, ' ').trim();
const engineSwitch = () => screen.getByRole('switch', { name: 'Engine' });
const engineLines = () => screen.getByRole('group', { name: 'Engine lines' });

/** Opens the Load dialog, puts a text into it and presses Load. */
function load(text: string) {
  fireEvent.click(button('Load'));
  const dialog = screen.getByRole('dialog');
  fireEvent.change(within(dialog).getByRole('textbox'), { target: { value: text } });
  fireEvent.click(within(dialog).getByRole('button', { name: 'Load' }));
}

describe('the board', () => {
  test('starts from the start position with the engine off', () => {
    open();
    expect(fen()).toBe(START);
    expect(screen.getByRole('heading', { level: 1, name: 'Analysis' })).toBeVisible();
    expect(screen.getByTestId('position')).toHaveTextContent('White to move');
    expect(engineSwitch()).not.toBeChecked();
    expect(screen.queryByRole('alert')).toBeNull();
    expect(button('Delete from here')).toBeDisabled();
    expect(button('Reset')).toBeDisabled();
    expect(button('Restore')).toBeDisabled();
  });

  test('both sides move, another move is a variation, and the opening is named', async () => {
    open();
    move('e2', 'e4');
    move('e7', 'e5');
    fireEvent.click(button('Previous move'));
    move('c7', 'c5');

    expect(written()).toBe('1. e4 e5 (1… c5)');
    await waitFor(() =>
      expect(screen.getByTestId('opening')).toHaveTextContent('Opening: B20 Sicilian Defence'),
    );
    // In the other line only the first position has a name.
    fireEvent.click(button('Move 1, Black: e5'));
    expect(screen.getByTestId('opening')).toHaveTextContent("B00 King's Pawn Game");
  });

  test('says how the game ended', () => {
    open();
    load('1. f3 e5 2. g4 Qh4# 0-1');
    fireEvent.keyDown(document.body, { key: 'ArrowDown' });
    expect(screen.getByTestId('position')).toHaveTextContent('Checkmate: Black wins');
    expect(screen.getByRole('img', { name: 'Evaluation: 0-1' })).toBeInTheDocument();
  });
});

describe('Reset, Delete from here and Restore', () => {
  test('a move is deleted with what follows it, and comes back', () => {
    open();
    load('1. e4 e5 2. Nf3 Nc6 *');
    fireEvent.click(button('Move 1, Black: e5'));
    fireEvent.click(button('Delete from here'));
    expect(written()).toBe('1. e4');
    expect(fen()).toBe(AFTER_E4);

    fireEvent.click(button('Restore'));
    expect(written()).toBe('1. e4 e5 2. ♘f3 ♘c6');
    expect(fen()).toContain(' w KQkq - 0 2');
  });

  test('Reset goes back to the start position, and Restore undoes it both ways', () => {
    open(`?fen=${encodeURIComponent(KINGS)}`);
    expect(fen()).toBe(KINGS);
    fireEvent.click(button('Reset'));
    expect(fen()).toBe(START);
    // The address no longer promises another position.
    expect(window.location.search).toBe('');

    fireEvent.click(button('Restore'));
    expect(fen()).toBe(KINGS);
    fireEvent.click(button('Restore'));
    expect(fen()).toBe(START);
  });
});

describe('Load', () => {
  test('a PGN shows its moves and its players', () => {
    open();
    load('[White "Anna"]\n[Black "?"]\n\n1. d4 d5 2. c4 *');
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(fen()).toBe(START);
    expect(written()).toBe('1. d4 d5 2. c4');
    expect(screen.getByTestId('board-below')).toHaveTextContent('Anna');
    expect(screen.getByTestId('board-above')).toHaveTextContent('Black');
  });

  test('a text that is neither is refused in plain words, and the board stays', () => {
    open();
    move('e2', 'e4');
    load('hello');
    expect(screen.getByRole('alert')).toHaveTextContent('This is neither a FEN nor a PGN.');
    expect(fen()).toBe(AFTER_E4);

    // The message goes as soon as the text changes.
    fireEvent.change(screen.getByRole('textbox'), { target: { value: KINGS } });
    expect(screen.queryByRole('alert')).toBeNull();
    fireEvent.keyDown(screen.getByRole('textbox'), { key: 'Enter', ctrlKey: true });
    expect(fen()).toBe(KINGS);
  });

  test('says that the variations were left out, in one message with the rest', () => {
    open();
    load('1. e4 e5 (1... c5) 2. Nf3 *');
    expect(written()).toBe('1. e4 e5 2. ♘f3');
    expect(screen.getByText(/^Only the main line was loaded/)).toBeVisible();
    load('1. e4 e5 (1... c5) 1-0\n\n1. d4 d5 0-1');
    expect(screen.getByText(/^The text has 2 games\. .* Only the main line was/)).toBeVisible();
  });

  test('a position without a move does not invite the learner to move', () => {
    open();
    expect(screen.getByText(/^Move a piece of either colour/)).toBeVisible();
    load('7k/5KQ1/8/8/8/8/8/8 b - - 0 1');
    expect(screen.getByTestId('position')).toHaveTextContent('Checkmate: White wins');
    expect(screen.queryByText(/^Move a piece of either colour/)).toBeNull();
    expect(screen.getByText(/^Load another position or a game/)).toBeVisible();
  });

  test('says that only the first of several games was taken', () => {
    open();
    load('1. e4 e5 1-0\n\n1. d4 d5 0-1');
    expect(written()).toBe('1. e4 e5');
    expect(screen.getByText('The text has 2 games. The first one is on the board.')).toBeVisible();
  });
});

describe('Load: a file', () => {
  const upload = (text: string) =>
    userEvent.upload(
      screen.getByLabelText('Open a file', { selector: 'input' }),
      new File([text], 'games.pgn'),
    );

  test('with one game puts it on the board', async () => {
    open();
    fireEvent.click(button('Load'));
    await upload('[White "Anna"]\n\n1. d4 d5 *');
    await waitFor(() => expect(written()).toBe('1. d4 d5'));
    expect(screen.queryByRole('dialog')).toBeNull();
  });

  test('with several lists them; one that cannot be read is told', async () => {
    open();
    fireEvent.click(button('Load'));
    await upload('[White "Anna"]\n\n1. d4 d5 *\n\n[White "Vera"]\n\n1. e4 e4 *');
    fireEvent.click(await screen.findByRole('button', { name: /^Open on the board: Vera/ }));
    expect(screen.getByRole('alert')).toHaveTextContent('This looks like a PGN');
    fireEvent.click(screen.getByRole('button', { name: /^Open on the board: Anna/ }));
    expect(written()).toBe('1. d4 d5');
  });
});

describe('opening the page', () => {
  test('a position in the address that is not legal is told, and the start is shown', () => {
    open('?fen=8/8/8/8/8/8/8/8+w+-+-+0+1');
    expect(fen()).toBe(START);
    expect(screen.getByRole('alert')).toHaveTextContent('not a legal one');
    fireEvent.click(button('Close'));
    expect(screen.queryByRole('alert')).toBeNull();
  });

  test('the game of this tab can be brought back when a link has taken its place', () => {
    const first = open();
    move('e2', 'e4');
    first.unmount();
    const second = open('?fen=rubbish');
    expect(fen()).toBe(START);
    fireEvent.click(button('Restore'));
    expect(fen()).toBe(AFTER_E4);
    second.unmount();
  });

  test('another day begins with the last analysis, not with a position that was only opened', () => {
    const first = open();
    move('e2', 'e4');
    first.unmount();
    sessionStorage.clear(); // The tab is closed.
    const second = open(`?fen=${encodeURIComponent(KINGS)}`);
    expect(fen()).toBe(KINGS);
    second.unmount();
    sessionStorage.clear();
    const third = open();
    expect(fen()).toBe(AFTER_E4);
    // A board that was emptied by hand stays empty.
    fireEvent.click(button('Reset'));
    third.unmount();
    sessionStorage.clear();
    open();
    expect(fen()).toBe(START);
  });

  test('a page the Back button brings back as it was is the one a reload finds', () => {
    open(`?fen=${encodeURIComponent(KINGS)}`);
    move('h1', 'h7');
    const own = sessionStorage.getItem('cl.analysis.current');
    // Another analysis in the same tab, while this page is kept by the browser.
    sessionStorage.setItem('cl.analysis.current', 'null');
    window.dispatchEvent(new Event('pageshow'));
    expect(sessionStorage.getItem('cl.analysis.current')).toBe(own);
    expect(JSON.parse(own!)).toMatchObject({ asked: KINGS });
  });

  test('a PGN from another page is loaded once', () => {
    handOver({ pgn: '1. c4 e5 *', at: 1, orientation: 'black' });
    open();
    expect(written()).toBe('1. c4 e5');
    expect(fen()).toContain('/2P5/');
    expect(screen.getByTestId('board-below')).toHaveTextContent('Black');
    expect(handedGame()).toBeNull();
  });

  test('the game, its place and the side at the bottom are there again', () => {
    const first = open();
    move('e2', 'e4');
    move('e7', 'e5');
    fireEvent.click(button('Previous move'));
    fireEvent.click(button('Flip board'));
    first.unmount();

    open();
    expect(written()).toBe('1. e4 e5');
    expect(fen()).toBe(AFTER_E4);
    expect(screen.getByTestId('board-below')).toHaveTextContent('Black');
  });
});

describe('copying', () => {
  test('the position and the main line go to the clipboard', async () => {
    const user = userEvent.setup();
    open();
    move('e2', 'e4');
    await user.click(button('Copy FEN'));
    expect(await navigator.clipboard.readText()).toBe(AFTER_E4);
    expect(await screen.findByText('FEN copied')).toBeVisible();
    await user.click(button('Copy PGN'));
    expect(await navigator.clipboard.readText()).toBe('1. e4 *');
    expect(await screen.findByText('PGN copied')).toBeVisible();

    // PGN is written without variations: that is said, not left to be found out.
    await user.click(button('To the start'));
    move('d2', 'd4');
    await user.click(button('Copy PGN'));
    expect(await screen.findByText(/variations are not in it/)).toBeVisible();
  });

  test('the PGN of a loaded game that was changed does not claim its old result', async () => {
    const user = userEvent.setup();
    open();
    load('[Result "0-1"]\n\n1. f3 e5 2. g4 Qh4# 0-1');
    fireEvent.click(button('Move 1, Black: e5'));
    fireEvent.click(button('Delete from here'));
    move('d7', 'd5');
    await user.click(button('Copy PGN'));
    expect(await navigator.clipboard.readText()).toBe('[Result "*"]\n\n1. f3 d5 *');

    fireEvent.click(button('Restore'));
    await user.click(button('Copy PGN'));
    expect(await navigator.clipboard.readText()).toBe('[Result "0-1"]\n\n1. f3 e5 2. g4 Qh4# 0-1');
  });

  test('where the browser refuses, the text is shown to be copied by hand', async () => {
    vi.spyOn(navigator.clipboard, 'writeText').mockRejectedValue(new Error('denied'));
    open();
    fireEvent.click(button('Copy FEN'));
    const dialog = await screen.findByRole('dialog', { name: 'Copy the text' });
    expect(within(dialog).getByRole('textbox')).toHaveValue(START);
  });
});

describe('the engine', () => {
  const ANSWERS: Record<string, string[]> = {
    [START]: ['info depth 22 multipv 1 score cp 30 pv e2e4 e7e5 g1f3', 'bestmove e2e4'],
    [AFTER_E4]: ['info depth 22 multipv 1 score cp 80 pv e7e5 g1f3', 'bestmove e7e5'],
  };
  const answers = answerSearches((position) => ANSWERS[position] ?? ['bestmove (none)']);

  test('shows its line, the score and an arrow, and is remembered', async () => {
    engines(answers);
    const first = open();
    fireEvent.click(engineSwitch());
    await waitFor(() => expect(engineLines()).toHaveTextContent('Depth 22'));
    expect(engineLines()).toHaveTextContent('+0.3');
    expect(screen.getByRole('img', { name: 'Evaluation: +0.3' })).toBeInTheDocument();
    expect(screen.getByTestId('board').querySelector('svg path[marker-end]')).not.toBeNull();
    expect(stub!.engines[0].sent).toContain('go depth 22');
    first.unmount();

    open();
    expect(engineSwitch()).toBeChecked();
    await waitFor(() => expect(engineLines()).toHaveTextContent('Depth 22'));
  });

  test('a click on a move of its line plays the line up to that move', async () => {
    engines(answers);
    open();
    fireEvent.click(engineSwitch());
    await waitFor(() => expect(engineLines()).toHaveTextContent('Depth 22'));
    fireEvent.click(within(engineLines()).getByRole('button', { name: 'Move 1, Black: e5' }));
    expect(written()).toBe('1. e4 e5');
  });

  test('after a move the last lines and score stay until the engine has new ones', async () => {
    // The engine says nothing about the second position until it is told to.
    engines(answerSearches((position) => (position === START ? ANSWERS[START] : [])));
    open();
    fireEvent.click(engineSwitch());
    await waitFor(() => expect(engineLines()).toHaveTextContent('Depth 22'));
    move('e2', 'e4');

    const bar = () => screen.getByTestId('board-eval').querySelector('[role="img"]');
    expect(bar()).toHaveAccessibleName('Evaluation: +0.3');
    expect(engineLines()).toHaveTextContent('+0.3');
    // The arrow belonged to the last position, and so do the moves of the line.
    expect(screen.getByTestId('board').querySelector('svg path[marker-end]')).toBeNull();
    fireEvent.click(within(engineLines()).getByRole('button', { name: 'Move 1, Black: e5' }));
    expect(fen()).toBe(AFTER_E4);

    // Something shallow changes nothing yet, once the second search has begun.
    await waitFor(() =>
      expect(stub!.engines[0].sent.filter((command) => command.startsWith('go'))).toHaveLength(2),
    );
    act(() => stub!.engines[0].emit('info depth 2 multipv 1 score cp -400 pv a7a6'));
    expect(bar()).toHaveAccessibleName('Evaluation: +0.3');
    // The depth is said for the lines that are shown, not for the search that has begun.
    await act(() => new Promise((resolve) => setTimeout(resolve, 200)));
    expect(engineLines()).toHaveTextContent('Depth 22');
    act(() => ANSWERS[AFTER_E4].forEach((line) => stub!.engines[0].emit(line)));
    await waitFor(() => expect(bar()).toHaveAccessibleName('Evaluation: -0.8'));
  });

  test('the keys still step through the game after a number of lines was chosen', async () => {
    const user = userEvent.setup();
    open();
    move('e2', 'e4');
    await user.click(button('3 lines'));
    expect(button('3 lines')).toHaveFocus();
    await user.keyboard('{ArrowLeft}');
    expect(fen()).toBe(START);
    expect(getSettings().analysisLines).toBe(3);
    await user.keyboard('f');
    expect(screen.getByTestId('board-below')).toHaveTextContent('Black');
  });

  test('the number of lines is the setting', async () => {
    engines(answers);
    open();
    fireEvent.click(button('3 lines'));
    expect(getSettings().analysisLines).toBe(3);
    expect(button('3 lines')).toHaveAttribute('aria-pressed', 'true');
    expect(button('1 line')).toHaveAttribute('aria-pressed', 'false');
    fireEvent.click(engineSwitch());
    await waitFor(() => expect(stub!.engines[0].sent).toContain('setoption name MultiPV value 3'));
  });
});

test('speaks Russian', async () => {
  const t = getDict('ru').analysis;
  open('', 'ru');
  expect(screen.getByRole('heading', { level: 1, name: 'Анализ' })).toBeVisible();
  expect(screen.getByTestId('position')).toHaveTextContent('Ход белых');
  move('e2', 'e4');
  await waitFor(() =>
    expect(screen.getByTestId('opening')).toHaveTextContent('Дебют королевской пешки'),
  );
  for (const name of Object.values(t.actions).slice(0, 6)) {
    expect(screen.getByRole('button', { name })).toBeVisible();
  }
});
