import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { configure, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { answerSearches, stubEngineWorker, type EngineWorkerStub } from '@/engine/testing';
import type { Lang } from '@/i18n/config';
import { handedGame } from '@/lib/handOver';
import { DEFAULT_SETTINGS, db, mistakeBook, updateSettings } from '@/storage';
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
/** How many arrows the board shows. */
const arrows = () => screen.getByTestId('board').querySelectorAll('[marker-end]').length;

const said = () => screen.getByTestId('coach-text').textContent;

function click(name: string) {
  const square = screen.getByTestId('board').querySelector(`[data-square="${name}"]`)!;
  return userEvent.click(square.querySelector('[data-piece]') ?? square);
}

const toPgn = () => userEvent.click(screen.getByRole('tab', { name: 'Paste PGN' }));

async function paste(text: string) {
  await toPgn();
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
    await toPgn();
    await press('Review the game');
    expect(screen.getByRole('alert')).toHaveTextContent('Paste the moves of a game first');
    await paste('1. e4 e5 2. Ke4');
    expect(screen.getByRole('alert')).toHaveTextContent('cannot be read as a game');
    expect(stub.engines).toHaveLength(0);
  });

  test('several games are listed, and the one that is chosen is reviewed', async () => {
    open();
    await paste(`${PGN}\n\n[White "Vera"]\n[Black "Gleb"]\n\n1. d4 d5 *`);
    expect(await screen.findByText('2 games')).toBeVisible();
    await userEvent.click(screen.getByRole('button', { name: /^Review: Vera – Gleb/ }));
    await screen.findByTestId('coach');
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Vera – Gleb');
  });

  test('a game without moves is not kept', async () => {
    open();
    await paste(`[White "Anna"]\n[Black "Boris"]\n\n*\n\n${PGN}`);
    await userEvent.click(
      (await screen.findAllByRole('button', { name: /^Review: Anna – Boris/ }))[0],
    );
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

describe('the learner’s own mistakes', () => {
  const own = () => screen.getByTestId('own-mistakes');

  test('become puzzles once it is known whose they are, and each game once', async () => {
    const { unmount } = await review();
    expect(own()).toHaveTextContent('Which side was yours?');
    expect(mistakeBook().rows).toEqual([]);
    await press('I had Black');
    // White takes the queen: that is what was overlooked.
    const link = await screen.findByRole('link', { name: 'Solve your mistakes: 1' });
    const [row] = mistakeBook().rows;
    expect(row).toMatchObject({ ask: 'punish', moves: ['d8g5', 'f3g5'], right: ['f3g5'] });
    expect(link).toHaveAttribute(
      'href',
      `/en/puzzles/?theme=mistakes&game=${encodeURIComponent(row.games[0][0])}`,
    );

    unmount(); // The page is loaded anew: nothing is looked for again.
    const started = stub.engines.length;
    open();
    await screen.findByRole('link', { name: 'Solve your mistakes: 1' });
    expect(stub.engines).toHaveLength(started);
    // In the list of games it is said, too.
    await press('Another game');
    await userEvent.click(screen.getByRole('tab', { name: 'My games' }));
    expect(await screen.findByText(/1 mistake waits/)).toBeVisible();
  });

  test('who looks at the errors of the other side is not taken for its player', async () => {
    await review();
    await press('Black');
    // The question is still open, and nothing was looked for.
    expect(own()).toHaveTextContent('Which side was yours?');
    expect(mistakeBook().looked).toEqual([]);
    await press('I had Black');
    await screen.findByRole('link', { name: 'Solve your mistakes: 1' });
    await press('White');
    expect(own()).toHaveTextContent('Solve your mistakes: 1');
    expect(mistakeBook()).toMatchObject({
      rows: [{ ask: 'punish' }],
      looked: [expect.stringMatching(/^b /)],
    });
    await waitFor(async () =>
      expect((await db.games.list())[0].meta).toMatchObject({ learner: 'black', reviewSide: 'w' }),
    );
  });

  test('the wrong answer can be taken back, and the keyboard stays at the place', async () => {
    await review();
    // The report begins at its heading; only then the learner goes on from there.
    await waitFor(() => expect(screen.getByRole('heading', { level: 1 })).toHaveFocus());
    screen.getByRole('button', { name: 'I had White' }).focus();
    await userEvent.keyboard('{Enter}');
    expect(own()).toHaveFocus();
    await waitFor(() => expect(own()).toHaveTextContent('No mistake of this game'));
    await press('No, I had Black');
    await screen.findByRole('link', { name: 'Solve your mistakes: 1' });
    expect(own()).toHaveFocus();
  });

  test('are offered after the last key moment, but not to a press that was meant for the next', async () => {
    await review();
    await press('I had Black');
    await screen.findByRole('link', { name: 'Solve your mistakes: 1' });
    const card = within(screen.getByTestId('coach'));
    expect(card.queryByRole('link', { name: /Solve/ })).toBeNull();
    await press('Next key moment');
    const link = card.getByRole('link', { name: 'Solve your mistakes: 1' });
    expect(card.queryByRole('button', { name: /key moment/ })).toBeNull();
    expect(link).toHaveFocus();
    const clock = vi.spyOn(performance, 'now');
    const since = performance.now();
    clock.mockReturnValue(since + 100);
    expect(fireEvent.click(link)).toBe(false);
    clock.mockReturnValue(since + 1000);
    // It would be followed now: that is not for a test.
    link.addEventListener('click', (event) => {
      expect(event.defaultPrevented).toBe(false);
    });
    link.removeAttribute('href');
    expect(fireEvent.click(link)).toBe(true);
    clock.mockRestore();
  });

  test('the side that made none gets no puzzle, and that is said', async () => {
    await review();
    await press('I had White');
    await waitFor(() => expect(own()).toHaveTextContent('No mistake of this game'));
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

  test('names the better move of a key moment at once, with an arrow', async () => {
    await review();
    await press('Next key moment');
    expect(said()).toContain('Nc6');
    expect(button('Show the better line')).toBeEnabled();
    expect(arrows()).toBe(1);
  });

  test('at an error the pieces can be taken as they stand', async () => {
    await review();
    await press('Next key moment');
    expect(fen()).toContain('4p1q1');
    // Not those of the opponent, and not an empty square.
    await click('e4');
    await click('a6');
    expect(fen()).toContain('4p1q1');
    // The move of the game goes back, and the same press picks the knight up.
    await click('b8');
    expect(fen()).toBe(BEFORE_BLUNDER);
    expect(arrows()).toBe(0);
    await click('c6');
    expect(await screen.findByText('The best move!')).toBeVisible();
  });

  test('also with a finger, of whose tap the browser makes no click', async () => {
    const tap = (name: string) => {
      const square = screen.getByTestId('board').querySelector(`[data-square="${name}"]`)!;
      const finger = { identifier: 1, target: square, clientX: 0, clientY: 0 };
      fireEvent.touchStart(square, { touches: [finger], changedTouches: [finger] });
      fireEvent.touchEnd(square, { touches: [], changedTouches: [finger] });
    };
    await review();
    await press('Next key moment');
    tap('e4');
    expect(fen()).toContain('4p1q1');
    tap('b8');
    expect(fen()).toBe(BEFORE_BLUNDER);
    tap('c6');
    expect(await screen.findByText('The best move!')).toBeVisible();
  });

  test('and again after a try that was no better', async () => {
    await review();
    await press('Next key moment');
    await click('f7');
    await click('f6');
    expect(await screen.findByText('Not quite')).toBeVisible();
    await click('d7');
    expect(fen()).toBe(BEFORE_BLUNDER);
    await click('d6');
    expect(await screen.findByText('Good move!')).toBeVisible();
  });

  test('plays the better line and comes back', async () => {
    await review();
    await press('Next key moment');
    await press('Show the better line');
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
    await press('Play another move');
    expect(said()).toMatch(/^Your move\./);
  });
});

describe('who wants to look for the better move first', () => {
  beforeEach(() => updateSettings({ hideBetter: true }));

  test('stands before the error, with the pieces ready, and is not told the answer', async () => {
    await review();
    await press('Next key moment');
    expect(fen()).toBe(BEFORE_BLUNDER);
    expect(said()).not.toContain('Nc6');
    expect(arrows()).toBe(0);
    await click('b8');
    await click('c6');
    expect(await screen.findByText('The best move!')).toBeVisible();
    await press('Back to the game');
    expect(said()).toContain('Nc6');
    expect(arrows()).toBe(1);
  });

  test('sees the error and what went wrong when stepping through the game', async () => {
    await review();
    for (let step = 0; step < 4; step++) await press('Next move');
    expect(screen.getByTestId('coach-label')).toHaveTextContent('Blunder');
    expect(said()).not.toContain('Nc6');
    await press('Show answer');
    await press('Back to the game');
    expect(said()).toContain('Nc6');
  });

  test('is not given the answer by the opponent’s mistake', async () => {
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

describe('Tai', () => {
  const mood = () => screen.getByTestId('tai').getAttribute('data-mood');

  test('feels every error, looks on where both sides are reviewed, and answers a try', async () => {
    await review();
    expect(mood()).toBe('thinking');
    await press('Next key moment');
    expect(screen.getByTestId('coach-label')).toHaveTextContent('Blunder');
    expect(mood()).toBe('worried');
    await press('Play another move');
    expect(mood()).toBe('watching');
    await click('f7');
    await click('f6');
    await screen.findByText('Not quite');
    expect(mood()).toBe('puzzled');
    await press('Try again');
    await click('b8');
    await click('c6');
    await screen.findByText('The best move!');
    expect(mood()).toBe('pleased');
  });

  test('takes the blunder of the opponent for a chance', async () => {
    await review();
    await press('White');
    for (let ply = 0; ply < 4; ply++) await press('Next move');
    expect(screen.getByTestId('coach-label')).toHaveTextContent('Blunder');
    expect(mood()).toBe('sly');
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
    await press('Play another move');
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
    await press('Play another move');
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
  const list = await screen.findByRole('list', { name: 'Saved games' });
  const rows = await within(list).findAllByRole('listitem');
  expect(rows.map((row) => row.textContent.replaceAll('\u00A0', ' '))).toEqual(
    [
      'White – Black9 Mar 2024 · PGN',
      'White – Blackadded 5 Jan, 14:06 · 1 move · PGN',
      'White – Blackadded 5 Jan, 14:05 · 2 moves · PGN',
    ].map((text) => `${text}ReviewOpen on the board`),
  );
  expect(screen.getAllByRole('tab').map((tab) => tab.textContent)[0]).toBe('My games');
});

describe('games from elsewhere', () => {
  const recorded = (name: string) =>
    readFileSync(join(process.cwd(), 'src/games/fixtures', name), 'utf8');
  const MONTHS = 'https://api.chess.com/pub/player/learner/games';
  const answers: Record<string, string> = {
    [`${MONTHS}/archives`]: JSON.stringify({
      archives: ['06', '07', '08', '09', '10', '11', '12'].map((m) => `${MONTHS}/2026/${m}`),
    }),
    [`${MONTHS}/2026/12`]: recorded('chesscom-2026-12.json'),
    [`${MONTHS}/2026/11`]: recorded('chesscom-2026-11.json'),
  };
  /** Chess.com with the games of the player 'learner'. */
  const answer = () =>
    vi
      .mocked(fetch)
      .mockImplementation(async (url) => new Response(answers[url as string] ?? '{}'));

  const field = () => screen.getByRole('textbox', { name: /^Chess\.com username/ });
  async function ask(text: string) {
    await userEvent.clear(field());
    await userEvent.type(field(), text);
    await userEvent.keyboard('{Enter}');
  }

  test('are what a visitor without saved games sees first; nobody is asked yet', async () => {
    open();
    const tab = screen.getByRole('tab', { name: 'Chess.com' });
    expect(tab).toHaveAttribute('aria-selected', 'true');
    expect(screen.getAllByRole('tab')[0]).toBe(tab);
    expect(screen.getByRole('heading', { name: 'Your games from Chess.com' })).toBeVisible();
    expect(fetch).not.toHaveBeenCalled();
  });

  test('the address chooses the site, also where there are saved games', async () => {
    await db.games.put({
      ...{ id: 'a', pgn: PGN, white: 'Anna', black: 'Boris', result: '1-0' },
      ...{ source: 'pgn', createdAt: 1 },
    });
    window.history.replaceState(null, '', '/en/review/?from=lichess');
    open();
    const name = screen.getByRole('textbox', { name: /^Lichess username/, hidden: true });
    await waitFor(() => expect(name).toHaveFocus());
    expect(fetch).not.toHaveBeenCalled();
  });

  test('from the saved games one press brings the newest ones of a known player', async () => {
    answer();
    localStorage.setItem('cl.review.usernames.v1', '{"chesscom":"learner"}');
    await db.games.put({
      ...{ id: 'a', pgn: PGN, white: 'Anna', black: 'Boris', result: '1-0' },
      ...{ source: 'pgn', createdAt: 1 },
    });
    open();
    await userEvent.click(
      await screen.findByRole('button', { name: 'Chess.com: new games of learner' }),
    );
    expect(await screen.findByRole('list', { name: 'Latest games of learner' })).toBeVisible();
  });

  test('a list says how each game went; it can be filtered and goes further back', async () => {
    answer();
    open();
    await ask('https://www.chess.com/member/learner');
    const list = await screen.findByRole('list', { name: 'Latest games of learner' });
    expect(field()).toHaveValue('learner');
    expect(within(list).getAllByRole('listitem')).toHaveLength(7);
    expect(within(list).getAllByText('Lost')).toHaveLength(3);
    expect(screen.getByText(/^1 more game is of another chess variant/)).toBeVisible();
    await press('Lost');
    expect(within(list).getAllByRole('listitem')).toHaveLength(3);
    expect(fetch).toHaveBeenCalledTimes(3);

    // The five months before those have no game, and then there are no more months.
    await press('Show older games');
    await waitFor(() =>
      expect(screen.queryByRole('button', { name: 'Show older games' })).toBeNull(),
    );
    expect(fetch).toHaveBeenCalledTimes(8);
  });

  test('a game goes to the board from the side of the learner', async () => {
    answer();
    const assign = vi.spyOn(window.location, 'assign').mockImplementation(() => undefined);
    open();
    await ask('learner');
    await userEvent.click(
      (await screen.findAllByRole('button', { name: /^Open on the board: .*as Black/ }))[0],
    );
    expect(handedGame()).toMatchObject({ at: 0, orientation: 'black' });
    expect(assign).toHaveBeenCalledWith('/en/analysis/');
    assign.mockRestore();
  });

  test('the link of a game on Chess.com needs one of its players, once', async () => {
    answer();
    open();
    await ask('Look: https://www.chess.com/game/live/186857487618?move=3');
    // Nothing is sent yet: the second field is empty.
    expect(fetch).not.toHaveBeenCalled();
    const who = screen.getByRole('textbox', { name: /^Who played this game/ });
    await userEvent.type(who, '@learner{Enter}');
    expect(await screen.findByText('Here is the game')).toBeVisible();
    expect(screen.getByRole('button', { name: /^Review: .*as Black/ })).toBeVisible();

    await ask('https://www.chess.com/game/live/186857487618');
    expect(await screen.findByText('Here is the game')).toBeVisible();

    await ask('https://www.chess.com/game/live/123456789');
    expect(await screen.findByRole('alert')).toHaveTextContent('in the latest 3 months of play');
    await press('Look further back');
    expect(await screen.findByText(/in the latest 6 months of play/)).toBeVisible();
    await press('Look further back');
    expect(await screen.findByText(/has to be one of the two players/)).toBeVisible();
    expect(screen.queryByRole('button', { name: 'Look further back' })).toBeNull();
  });

  test('what is neither a name nor a link is said, and nobody is asked', async () => {
    open();
    await ask('https://www.chess.com/home');
    expect(await screen.findByRole('alert')).toHaveTextContent('neither a username nor a link');
    expect(fetch).not.toHaveBeenCalled();
  });

  test('when Chess.com does not answer, the file of a month does', async () => {
    vi.useFakeTimers({ toFake: ['Date'], now: new Date(2026, 0, 15) });
    open();
    await ask('learner');
    expect(await screen.findByRole('alert')).toHaveTextContent('Chess.com did not answer');
    const links = screen.getAllByRole('link', { name: /^Download/ });
    expect(links.map((link) => [link.textContent, link.getAttribute('href')])).toEqual([
      ['Download: January 2026', `${MONTHS}/2026/01/pgn`],
      ['Download: December 2025', `${MONTHS}/2025/12/pgn`],
    ]);
    expect(links[0]).toHaveAttribute('target', '_blank');
    const picker = screen.getByLabelText('Open the file', { selector: 'input' });
    // An iPhone does not know the ending .pgn and would let no such file be chosen.
    expect(picker).not.toHaveAttribute('accept');
    await userEvent.upload(
      picker,
      new File([recorded('chesscom-2025-11.pgn')], 'ChessCom_learner_202511.pgn'),
    );
    const list = await screen.findByRole('list', { name: '14 games of Learner' });
    expect(within(list).getAllByText('Won').length).toBeGreaterThan(0);
    expect(screen.getByText(/^1 more game is of another chess variant/)).toBeVisible();
    vi.useRealTimers();

    await press('Paste PGN');
    expect(screen.getByRole('textbox', { name: /PGN/ })).toBeVisible();
  });

  const names = () => localStorage.getItem('cl.review.usernames.v1');
  const openByHand = (text: string, name: string) =>
    userEvent.upload(
      screen.getByLabelText('Open the file', { selector: 'input' }),
      new File([text], name),
    );

  test('a month without games is an empty file, and that is said', async () => {
    open();
    await ask('learner');
    await screen.findAllByRole('link', { name: /^Download/ });
    await openByHand('', 'ChessCom_learner_202612.pgn');
    const said = await screen.findByText(/no games in this file/);
    expect(said).toHaveTextContent('download another month');
    // An empty box is still told what to do with it.
    await paste('');
    expect(await screen.findByText(/^Paste the moves of a game first/)).toBeVisible();
  });

  test('a file with other variants only is told apart from one that is no PGN', async () => {
    open();
    await ask('learner');
    await screen.findAllByRole('link', { name: /^Download/ });
    const game = '[Variant "Chess960"]\n[White "Learner"]\n[Black "Anna"]\n\n1. e4 e5 *';
    await openByHand(`${game}\n\n${game}`, 'ChessCom_learner_202612.pgn');
    expect(await screen.findByText(/^Only standard chess can be opened here/)).toBeVisible();
  });

  test('the name is remembered though Chess.com does not answer', async () => {
    open();
    await ask('learnr'); // Nobody can say yet that there is no such player.
    await screen.findAllByRole('link', { name: /^Download/ });
    expect(names()).toBe('{"chesscom":"learnr"}');
    await ask('learner');
    await screen.findAllByRole('link', { name: /^Download/ });
    // A name that may be right does not take the place of another; the games prove it.
    expect(names()).toBe('{"chesscom":"learnr"}');
    await openByHand(recorded('chesscom-2025-11.pgn'), 'games.pgn');
    await screen.findByRole('list', { name: '14 games of Learner' });
    expect(names()).toBe('{"chesscom":"learner"}');
  });

  test('a player who does not exist is not remembered', async () => {
    vi.mocked(fetch).mockImplementation(async () => new Response('{}', { status: 404 }));
    open();
    await ask('nobody');
    expect(await screen.findByRole('alert')).toHaveTextContent('no player with this name');
    expect(names()).toBeNull();
  });

  test('without internet nothing is offered but to try again', async () => {
    const online = vi.spyOn(navigator, 'onLine', 'get').mockReturnValue(false);
    open();
    await ask('learner');
    expect(await screen.findByRole('alert')).toHaveTextContent('no internet connection');
    expect(screen.queryByRole('link', { name: /^Download/ })).toBeNull();
    expect(screen.queryByRole('button', { name: 'Paste PGN' })).toBeNull();
    online.mockRestore();
    answer();
    await press('Retry');
    expect(await screen.findByRole('list', { name: 'Latest games of learner' })).toBeVisible();
  });

  test('a game saved before anyone knew whose it is learns it from the list', async () => {
    answer();
    const { games } = JSON.parse(recorded('chesscom-2026-11.json')) as {
      games: { url: string; pgn: string }[];
    };
    const { pgn } = games.find((game) => game.url.endsWith('/186857487618'))!;
    open();
    await paste(pgn);
    await screen.findByTestId('coach');
    expect((await db.games.list())[0].meta?.learner).toBeUndefined();
    await press('Another game');

    await userEvent.click(screen.getByRole('tab', { name: 'Chess.com' }));
    await ask('https://www.chess.com/game/live/186857487618');
    await userEvent.type(
      screen.getByRole('textbox', { name: /^Who played this game/ }),
      'learner{Enter}',
    );
    await userEvent.click(await screen.findByRole('button', { name: /^Review: .*as Black/ }));
    await screen.findByTestId('coach');
    expect(screen.getByTestId('board-below')).toHaveTextContent('Learner');
    const saved = await db.games.list();
    expect(saved).toHaveLength(1);
    expect(saved[0].meta?.learner).toBe('black');
  });
});
