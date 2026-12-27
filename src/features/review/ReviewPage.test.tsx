import { configure, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { answerSearches, stubEngineWorker, type EngineWorkerStub } from '@/engine/testing';
import type { Lang } from '@/i18n/config';
import { handedGame } from '@/lib/handOver';
import { DEFAULT_SETTINGS, db, updateSettings } from '@/storage';
import { ReviewPage } from './ReviewPage';

// Black's second move gives the queen away; White takes it.
const PGN = '[White "Anna"]\n[Black "Boris"]\n[Result "1-0"]\n\n1. e4 e5 2. Nf3 Qg5 3. Nxg5 1-0';
const BEFORE_BLUNDER = 'rnbqkbnr/pppp1ppp/8/4p3/4P3/5N2/PPPP1PPP/RNBQKB1R b KQkq - 1 2';

/** The best move and the evaluation for the side to move, by the first field of the position. */
const SCRIPT: Record<string, [move: string, score: number]> = {
  'rnbqkbnr/pppp1ppp/8/4p3/4P3/5N2/PPPP1PPP/RNBQKB1R': ['b8c6 f1b5 a7a6', -30],
  'rnb1kbnr/pppp1ppp/8/4p1q1/4P3/5N2/PPPP1PPP/RNBQKB1R': ['f3g5 d7d5 g5f3 d5e4', 900],
  'rnb1kbnr/pppp1ppp/8/4p1N1/4P3/8/PPPP1PPP/RNBQKB1R': ['d7d5 g5f3', -900],
  // After 2…d6 White is hardly better, after 2…f6 much.
  'rnbqkbnr/ppp2ppp/3p4/4p3/4P3/5N2/PPPP1PPP/RNBQKB1R': ['d2d4', 40],
  'rnbqkbnr/pppp2pp/5p2/4p3/4P3/5N2/PPPP1PPP/RNBQKB1R': ['f3e5', 300],
};

const script = answerSearches((fen) => {
  const [moves, score] = SCRIPT[fen.split(' ')[0]] ?? ['', 0];
  return [
    `info depth 14 multipv 1 score cp ${score} pv ${moves || 'a2a3'}`,
    `bestmove ${moves.split(' ')[0] || 'a2a3'}`,
  ];
});

// Whole games are clicked through here: on a busy machine that takes its time.
vi.setConfig({ testTimeout: 30_000 });
configure({ asyncUtilTimeout: 10_000 });

let stub: EngineWorkerStub;

beforeEach(async () => {
  stub = stubEngineWorker(script);
  updateSettings({ ...DEFAULT_SETTINGS, animation: 'off', notation: 'latin', sound: false });
  await db.clear();
  localStorage.clear();
  sessionStorage.clear();
  window.history.replaceState(null, '', '/en/review/');
  // Neither the book of openings nor another site: a test that needs one says so.
  vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new TypeError('no network')));
});

afterEach(() => {
  stub.restore();
  vi.unstubAllGlobals();
});

const open = (lang: Lang = 'en') => render(<ReviewPage lang={lang} />);
const button = (name: string) => screen.getByRole('button', { name });
const press = (name: string) => userEvent.click(button(name));
const fen = () => screen.getByTestId('fen').textContent;
const said = () => screen.getByTestId('coach-text').textContent;

function click(name: string) {
  const square = screen.getByTestId('board').querySelector(`[data-square="${name}"]`)!;
  return userEvent.click(square.querySelector('[data-piece]') ?? square);
}

async function paste(text: string) {
  fireEvent.change(screen.getByRole('textbox', { name: /PGN/ }), { target: { value: text } });
  await press('Review the game');
}

async function review() {
  const page = open();
  await paste(PGN);
  await screen.findByTestId('coach');
  return page;
}

describe('what was pasted', () => {
  test('is refused in plain words when it is no game', async () => {
    open();
    await press('Review the game');
    expect(screen.getByRole('alert')).toHaveTextContent('Paste the moves of a game first');
    await paste('1. e4 e5 2. Ke4');
    expect(screen.getByRole('alert')).toHaveTextContent('cannot be read as a game');
    expect(stub.engines).toHaveLength(0);
  });

  test('several games are listed, and the one that is chosen is reviewed', async () => {
    open();
    await paste(`${PGN}\n\n[White "Vera"]\n[Black "Gleb"]\n\n1. d4 d5 *`);
    expect(screen.getByText('This PGN holds 2 games. Choose one:')).toBeVisible();
    await userEvent.click(screen.getByRole('button', { name: /Vera – Gleb/ }));
    await screen.findByTestId('coach');
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Vera – Gleb');
  });

  test('a game without moves is not kept', async () => {
    open();
    await paste(`[White "Anna"]\n[Black "Boris"]\n\n*\n\n${PGN}`);
    await userEvent.click(screen.getAllByRole('button', { name: /Anna – Boris/ })[0]);
    expect(await screen.findByText(/no moves/)).toBeVisible();
    expect(await db.games.list()).toEqual([]);
  });

  test('a file is read as well', async () => {
    open();
    await userEvent.upload(
      screen.getByLabelText('Open a .pgn file', { selector: 'input' }),
      new File([PGN], 'game.pgn'),
    );
    await screen.findByTestId('coach');
  });
});

describe('the report', () => {
  test('is saved with an address of its own and opens again without the engine', async () => {
    const { unmount } = await review();
    expect(window.location.search).toMatch(/^\?game=pgn%3A/);
    expect(screen.getByTestId('accuracy-b')).toHaveTextContent(/^\d+\.\d%$/);
    expect(await db.games.list()).toHaveLength(1);
    const started = stub.engines.length;

    unmount(); // The page is loaded anew.
    open();
    await screen.findByTestId('coach');
    expect(stub.engines).toHaveLength(started);
  });

  test('goes to the key moment and explains it', async () => {
    await review();
    await press('Next key moment');
    expect(screen.getByTestId('coach-label')).toHaveTextContent('Blunder');
    expect(said()).toContain('Nxg5');
    expect(said()).toMatch(/the queen on g5/i);
    expect(fen()).toContain('4p1q1');
    // There is only this one.
    expect(button('Next key moment')).toBeDisabled();
  });

  test('names the better move of a key moment only once the learner asks for it', async () => {
    await review();
    await press('Next key moment');
    expect(said()).not.toContain('Nc6');
    await press('Show answer');
    await press('Back to the game');
    expect(said()).toContain('Nc6');
    expect(button('Show the better line')).toBeEnabled();
  });

  test('plays the better line and comes back', async () => {
    await review();
    await press('Next key moment');
    await press('Show answer');
    expect(fen()).toBe(BEFORE_BLUNDER);
    await userEvent.click(within(screen.getByTestId('coach')).getByRole('button', { name: 'Bb5' }));
    expect(fen()).toContain('1B2p3');
    fireEvent.keyDown(document.body, { key: 'ArrowLeft' });
    expect(fen()).not.toContain('1B2p3');
    await press('Back to the game');
    expect(fen()).toContain('4p1q1');
  });

  test('the side of the learner turns the board and is remembered', async () => {
    await review();
    await press('White');
    // Who chooses a side is spoken to as its player.
    expect(said()).toContain('You made no mistakes');
    expect(screen.queryByRole('button', { name: 'Next key moment' })).toBeNull();
    await press('Black');
    expect(screen.getByTestId('board-below')).toHaveTextContent('Boris');
    await waitFor(async () =>
      expect((await db.games.list())[0].meta).toMatchObject({ reviewSide: 'b' }),
    );
  });

  test('hands the game over to the analysis page', async () => {
    const assign = vi.spyOn(window.location, 'assign').mockImplementation(() => undefined);
    await review();
    await press('Black');
    await press('Next key moment');
    await press('Open in analysis');
    expect(handedGame()).toEqual({ pgn: PGN, at: 4, orientation: 'black' });
    expect(assign).toHaveBeenCalledWith('/en/analysis/');
    assign.mockRestore();
  });
});

describe('what a learner takes away', () => {
  test('a rule to remember with the lesson that teaches it', async () => {
    await review();
    expect(screen.getByTestId('coach-tip')).toBeEmptyDOMElement();
    await press('Next key moment');
    const tip = within(screen.getByTestId('coach-tip'));
    expect(tip.getByText(/what can be taken now\?/)).toBeVisible();
    expect(tip.getByRole('link', { name: 'Lesson: Hanging pieces' })).toHaveAttribute(
      'href',
      '/en/learn/hanging-pieces/',
    );
  });

  test('the game in a few sentences, with a lesson and puzzles', async () => {
    await review();
    await press('Black');
    const story = within(screen.getByTestId('review-story'));
    expect(story.getByText(/^What cost most was 2….*gave away the queen\./)).toBeVisible();
    expect(story.getByRole('link', { name: /^Puzzles: / })).toHaveAttribute(
      'href',
      '/en/puzzles/?theme=hangingPiece',
    );
  });

  test('a game of the learner speaks to them from the start', async () => {
    await db.games.put({
      ...{ id: 'mine', pgn: PGN, white: 'Anna', black: 'You', result: '1-0' },
      ...{ source: 'play', createdAt: 1, meta: { learner: 'black' } },
    });
    window.history.replaceState(null, '', '/en/review/?game=mine');
    open();
    await screen.findByTestId('coach');
    expect(said()).toContain('You have 1 key moment');
    await press('Next key moment');
    expect(said()).not.toMatch(/White|Black/);
    await press('Try again');
    expect(said()).toMatch(/^Your move\./);
  });
});

test('the opponent’s mistake does not give away the answer to the next question', async () => {
  open();
  await paste('1. e4 e5 2. Nf3 Qg5 3. Nc3 *');
  await screen.findByTestId('coach');
  await press('White');
  for (let step = 0; step < 4; step++) await press('Next move');
  expect(screen.getByTestId('coach-label')).toHaveTextContent('Blunder');
  expect(said()).not.toContain('Nxg5');
  // The learner missed it, sees the answer, and goes back.
  await press('Next move');
  await press('Show answer');
  await press('Back to the game');
  expect(said()).toContain('Nxg5');
  await press('Previous move');
  expect(said()).toContain('Nxg5');
});

describe('a brilliant move', () => {
  const FEN = '3rkb1r/p2nqppp/5n2/1B2p1B1/4P3/1Q6/PPP2PPP/2KR3R w k - 3 13';
  const sacrifice = `[White "Paul"]\n[Black "Karl"]\n[SetUp "1"]\n[FEN "${FEN}"]\n\n13. Rxd7 Rxd7 *`;

  beforeEach(() => {
    stub.restore();
    stub = stubEngineWorker(
      answerSearches((fen) => {
        const [board, turn] = fen.split(' ');
        const isBefore = board === FEN.split(' ')[0];
        const moves = isBefore ? 'd1d7 d8d7 h1d1' : turn === 'b' ? 'd8d7 h1d1 e7e6' : 'h1d1 e7e6';
        const score = turn === 'w' ? 300 : -300;
        return [
          `info depth 14 multipv 1 score cp ${score} pv ${moves}`,
          `bestmove ${moves.split(' ')[0]}`,
        ];
      }),
    );
  });

  test('is a stop of its own, with its mark, and is counted first', async () => {
    open();
    await paste(sacrifice);
    await screen.findByTestId('coach');
    expect(said()).toContain('No mistakes were found here. Look at 1 brilliant move instead.');
    const [first] = within(screen.getByRole('table')).getAllByRole('rowheader');
    expect(first).toHaveTextContent('Superb');
    await press('Next key moment');
    expect(screen.getByTestId('coach-label')).toHaveTextContent('Superb');
    expect(said()).toMatch(/brilliant/i);
    expect(said()).toContain('rook');
    expect(screen.getByTestId('board').querySelector('[data-shape="gem"]')).not.toBeNull();
  });

  test('and it is explained when a move is one', async () => {
    await review();
    expect(screen.getByText('When is a move brilliant?')).toBeVisible();
    expect(screen.getByText(/gives up a piece on purpose/)).toBeInTheDocument();
  });
});

describe('the address', () => {
  /** The skip link of the site and any other link inside the page change only the hash. */
  function followHashLink() {
    window.history.pushState(null, '', '#main');
    fireEvent.popState(window);
  }

  test('a link inside the page leaves the report where it is', async () => {
    await review();
    await press('Next key moment');
    await press('Try again');
    followHashLink();
    // What the page would do, it would do only once the game is read from storage.
    await new Promise((done) => setTimeout(done, 50));
    expect(fen()).toBe(BEFORE_BLUNDER);
    expect(button('Show answer')).toBeVisible();
    window.history.back();
    await new Promise((done) => setTimeout(done, 50));
    expect(button('Show answer')).toBeVisible();
  });

  test('a link inside the page does not start a running analysis again', async () => {
    stub.restore();
    stub = stubEngineWorker(); // These engines start and never answer a search.
    open();
    await paste(PGN);
    await waitFor(() => expect(stub.engines[0]?.sent.some((s) => s.startsWith('go'))).toBe(true));
    const sent = stub.engines[0].sent.length;
    followHashLink();
    await new Promise((done) => setTimeout(done, 50));
    expect(stub.engines[0].sent.slice(sent)).toEqual([]);
    expect(screen.getByText('Analysing position 1 of 6')).toBeVisible();
  });

  test('another game in the address is still opened, and none leads to the start', async () => {
    await review();
    const first = window.location.href;
    window.history.pushState(null, '', '/en/review/');
    fireEvent.popState(window);
    expect(await screen.findByRole('heading', { name: 'Game review' })).toBeVisible();
    window.history.pushState(null, '', first);
    fireEvent.popState(window);
    await screen.findByTestId('coach');
  });

  test('the report opens again at the move it was left at', async () => {
    vi.spyOn(window.location, 'assign').mockImplementation(() => undefined);
    const { unmount } = await review();
    await press('Next key moment');
    await press('Open in analysis');
    unmount(); // The page is loaded anew when the learner comes back to it.
    open();
    await screen.findByTestId('coach');
    expect(fen()).toContain('4p1q1');
    expect(screen.getByTestId('coach-label')).toHaveTextContent('Blunder');

    // So does a reload, a moment after the last step.
    await userEvent.click(button('Next move'));
    await waitFor(() => expect(window.history.state).toMatchObject({ ply: 5 }));
    // A game that is chosen anew begins at its start.
    await press('Another game');
    await userEvent.click(screen.getByRole('tab', { name: 'Paste PGN' }));
    await paste(PGN);
    await screen.findByTestId('coach');
    expect(fen()).toContain('PPPPPPPP/RNBQKBNR w');
    vi.restoreAllMocks();
  });
});

describe('try again', () => {
  beforeEach(async () => {
    await review();
    await press('Next key moment');
    await press('Try again');
  });

  test('shows the position before the move and does not give the answer away', () => {
    expect(fen()).toBe(BEFORE_BLUNDER);
    expect(screen.getByTestId('coach')).not.toHaveTextContent('Nc6');
  });

  test('a move that loses too much is not accepted, and can be tried again', async () => {
    await click('f7');
    await click('f6');
    expect(await screen.findByText('Not quite')).toBeVisible();
    // The opponent's answer tells why, and no figure does.
    expect(said()).toMatch(/Nxe5.*f6/);
    expect(said()).not.toMatch(/%/);
    expect(screen.getByTestId('coach')).not.toHaveTextContent('Nc6');
    await press('Try again');
    expect(fen()).toBe(BEFORE_BLUNDER);
  });

  test('a move that is good enough is accepted', async () => {
    await click('d7');
    await click('d6');
    expect(await screen.findByText('Good move!')).toBeVisible();
    expect(said()).toContain('Nc6');
  });

  test('the best move is known without the engine', async () => {
    const started = stub.engines.length;
    await click('b8');
    await click('c6');
    expect(await screen.findByText('The best move!')).toBeVisible();
    expect(stub.engines).toHaveLength(started);
  });

  test('the answer can be shown at once', async () => {
    await press('Show answer');
    expect(screen.getByTestId('coach')).toHaveTextContent('Nc6');
  });
});

describe('stopping and failing', () => {
  test('Cancel stops the engines and leads back to the start', async () => {
    stub.restore();
    stub = stubEngineWorker(); // These engines start and never answer a search.
    open();
    await paste(PGN);
    expect(await screen.findByText('Analysing position 1 of 6')).toBeVisible();
    await waitFor(() => expect(stub.engines[0].sent.some((s) => s.startsWith('go'))).toBe(true));
    await press('Cancel');
    expect(screen.getByRole('heading', { name: 'Game review' })).toBeVisible();
    expect(window.location.search).toBe('');
    await waitFor(() => expect(stub.engines[0].sent).toContain('stop'));
    // What was pasted is still there.
    expect(screen.getByRole('textbox', { name: /PGN/ })).toHaveValue(PGN);
  });

  test('an engine that breaks is said, and the review can be started again', async () => {
    stub.restore();
    stub = stubEngineWorker();
    open();
    await paste(PGN);
    await waitFor(() => expect(stub.engines[0]?.sent.some((s) => s.startsWith('go'))).toBe(true));
    stub.engines[0].fail(new Error('broken'));
    expect(await screen.findByRole('alert')).toHaveTextContent('The engine stopped');
    stub.restore();
    stub = stubEngineWorker(script);
    await press('Retry');
    await screen.findByTestId('coach');
  });

  test('an address of a game that is not saved here', async () => {
    window.history.replaceState(null, '', '/en/review/?game=gone');
    open();
    expect(await screen.findByRole('alert')).toHaveTextContent('not saved in this browser');
  });

  test('a saved game without moves', async () => {
    await db.games.put({
      id: 'x',
      pgn: '[White "You"]\n\n*',
      white: 'You',
      black: '',
      result: '*',
      source: 'play',
      createdAt: 1,
    });
    window.history.replaceState(null, '', '/en/review/?game=x');
    open();
    expect(await screen.findByRole('alert')).toHaveTextContent('no moves');
  });
});

test('saved games without a date say when they were added and how long they are', async () => {
  const game = { white: '', black: '', result: '*', source: 'pgn' as const };
  const createdAt = new Date(new Date().getFullYear(), 0, 5, 14, 5).getTime();
  await db.games.put({ ...game, id: 'a', pgn: '1. e4 e5 2. Nf3', createdAt });
  await db.games.put({ ...game, id: 'b', pgn: '1. d4', createdAt: createdAt + 60_000 });
  await db.games.put({
    ...game,
    id: 'c',
    pgn: '[Date "2024.03.09"]\n\n1. d4',
    createdAt: createdAt + 120_000,
  });
  open();
  // There are games: they are shown first.
  const rows = await within(await screen.findByRole('list', { name: 'Saved games' })).findAllByRole(
    'button',
  );
  expect(rows.map((row) => row.textContent.replaceAll('\u00A0', ' '))).toEqual([
    'White – Black9 Mar 2024 · PGN',
    'White – Blackadded 5 Jan, 14:06 · 1 move · PGN',
    'White – Blackadded 5 Jan, 14:05 · 2 moves · PGN',
  ]);
});

describe('the import tabs', () => {
  test('nobody is asked before the button is pressed; an error leads to the paste tab', async () => {
    open();
    await userEvent.click(screen.getByRole('tab', { name: 'Chess.com' }));
    expect(fetch).not.toHaveBeenCalled();
    await userEvent.type(screen.getByRole('textbox', { name: 'Chess.com username' }), 'learner');
    await press('Find games');
    expect(await screen.findByRole('alert')).toHaveTextContent('Chess.com could not be reached');
    await userEvent.click(within(screen.getByRole('alert')).getByRole('button'));
    expect(screen.getByRole('textbox', { name: /PGN/ })).toBeVisible();
  });
});
