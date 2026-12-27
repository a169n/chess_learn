import { act, configure, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { getDict } from '@/i18n';
import { answerSearches, stubEngineWorker, type EngineWorkerStub } from '@/engine/testing';
import { db, DEFAULT_SETTINGS, updateSettings } from '@/storage';
import { PlayPage } from './PlayPage';

const sounds = vi.hoisted(() => [] as string[]);
vi.mock('@/board', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@/board')>()),
  playSound: (kind: string) => sounds.push(kind),
}));

// These tests wait in real time for the computer's half second and for the dialog with the
// result. On a busy machine that takes far longer than on a quiet one.
vi.setConfig({ testTimeout: 30_000 });
configure({ asyncUtilTimeout: 15_000 });

const START = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';
const AFTER_E4 = 'rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR b KQkq - 0 1';
const AFTER_E4_E5 = 'rnbqkbnr/pppp1ppp/8/4p3/4P3/8/PPPP1PPP/RNBQKBNR w KQkq - 0 2';

/** What the engine plays in each position, by the first field of the FEN. */
const REPLIES: Record<string, string> = {
  'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR': 'g1f3',
  'rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR': 'e7e5',
  'rnbqkbnr/pppp1ppp/8/4p3/4P3/8/PPPP1PPP/RNBQKBNR': 'g1f3',
  'rnbqkbnr/pppppppp/8/8/8/5P2/PPPPP1PP/RNBQKBNR': 'e7e5',
  'rnbqkbnr/pppp1ppp/8/4p3/6P1/5P2/PPPPP2P/RNBQKBNR': 'd8h4',
};

let stub: EngineWorkerStub;
/** The replies of this test: it may add its own. */
let replies: Record<string, string> = {};
/** While it is false the engine thinks on and on. */
let answering = true;

function script() {
  return answerSearches((fen) => {
    if (!answering) return [];
    const move = replies[fen.split(' ')[0]] ?? 'a7a6';
    return [`info depth 9 multipv 1 score cp 30 pv ${move}`, `bestmove ${move}`];
  });
}

beforeEach(async () => {
  answering = true;
  replies = { ...REPLIES };
  sounds.length = 0;
  localStorage.clear();
  await db.clear();
  updateSettings({ ...DEFAULT_SETTINGS, animation: 'off' });
  // A level that plays the engine's own move: nothing here is left to chance.
  localStorage.setItem('cl.play.v1', '{"level":6,"color":"white","evalBar":false}');
  stub = stubEngineWorker(script());
});

afterEach(() => {
  stub.restore();
  vi.restoreAllMocks();
});

const button = (name: string) => screen.getByRole('button', { name });
const press = (name: string) => userEvent.click(button(name));
const fen = () => screen.getByTestId('fen').textContent;
const status = () => screen.getByTestId('status').textContent;

async function play(from: string, to: string) {
  const square = (name: string) => document.querySelector(`[data-square="${name}"]`)!;
  await userEvent.click(square(from));
  await userEvent.click(square(to));
}

/** The page with an unfinished game on it: what it finds there after a reload. */
function open(moves: string[], more: object = {}) {
  localStorage.setItem('cl.play.current', stored(moves, more));
  return render(<PlayPage lang="en" />);
}

function stored(moves: string[], more: object = {}): string {
  const setup = { id: 'g7', level: 6, learner: 'white', evalBar: false, startedAt: 1 };
  return JSON.stringify({ ...setup, hints: 0, ...more, moves });
}

/** What the page sees when another tab has changed or removed the unfinished game. */
function otherTab(text: string | null) {
  if (text === null) localStorage.removeItem('cl.play.current');
  else localStorage.setItem('cl.play.current', text);
  act(() => {
    window.dispatchEvent(new StorageEvent('storage', { key: 'cl.play.current', newValue: text }));
  });
}

async function start() {
  const view = render(<PlayPage lang="en" />);
  await press('Start');
  return view;
}

async function startAndPlay() {
  const view = await start();
  await play('e2', 'e4');
  await waitFor(() => expect(fen()).toBe(AFTER_E4_E5));
  return view;
}

describe('before a game', () => {
  test('offers eight levels with their ratings and three colours', () => {
    localStorage.clear();
    render(<PlayPage lang="en" />);

    const levels = within(screen.getByRole('group', { name: 'Level' })).getAllByRole('radio');
    expect(levels).toHaveLength(8);
    expect(screen.getByRole('radio', { name: 'First steps rating ~400' })).toBeChecked();
    expect(screen.getByRole('radio', { name: 'Maximum rating ~3000+' })).not.toBeChecked();
    expect(screen.getByRole('radio', { name: 'White' })).toBeChecked();
    expect(screen.getByRole('switch', { name: 'Evaluation bar' })).not.toBeChecked();
    expect(stub.engines).toHaveLength(0);
  });

  test('remembers the last choices', async () => {
    const view = render(<PlayPage lang="en" />);
    await userEvent.click(screen.getByRole('radio', { name: /^Casual/ }));
    await userEvent.click(screen.getByRole('radio', { name: 'Black' }));
    await userEvent.click(screen.getByRole('switch', { name: 'Evaluation bar' }));
    await press('Start');
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Level 4: Casual');
    await press('New game');

    view.unmount();
    render(<PlayPage lang="en" />);
    expect(screen.getByRole('radio', { name: /^Casual/ })).toBeChecked();
    expect(screen.getByRole('radio', { name: 'Black' })).toBeChecked();
    expect(screen.getByRole('switch', { name: 'Evaluation bar' })).toBeChecked();
  });

  test('speaks Russian on the Russian page', () => {
    const t = getDict('ru').play;
    render(<PlayPage lang="ru" />);
    expect(screen.getByRole('heading', { level: 1 }).textContent).toBe(t.title);
    expect(screen.getByRole('button', { name: 'Начать' })).toBeInTheDocument();
    expect(t.status.hint('b7', 'a8', 'n')).toBe(
      'Подсказка: с\u00A0b7 на a8, превращение в\u00A0коня',
    );
  });
});

describe('a game', () => {
  test('the computer answers a move, half a second later at the earliest', async () => {
    await start();
    expect(status()).toBe('Your move');
    expect(fen()).toBe(START);

    await play('e2', 'e4');
    const moved = Date.now();
    expect(fen()).toBe(AFTER_E4);
    expect(status()).toBe('Computer is thinking…');

    await waitFor(() => expect(fen()).toBe(AFTER_E4_E5));
    expect(Date.now() - moved).toBeGreaterThanOrEqual(450);
    expect(status()).toBe('Your move');
    expect(stub.engines).toHaveLength(1);
  });

  test('the computer begins when the learner has Black', async () => {
    localStorage.setItem('cl.play.v1', '{"level":6,"color":"black","evalBar":false}');
    await start();
    expect(status()).toBe('Computer is thinking…');
    expect(button('Take back')).toBeDisabled();
    await waitFor(() => expect(status()).toBe('Your move'));
    expect(fen()).toContain('5N2');
  });

  test('take back undoes the move and the reply', async () => {
    await start();
    expect(button('Take back')).toBeDisabled();
    await play('e2', 'e4');
    await waitFor(() => expect(fen()).toBe(AFTER_E4_E5));

    await press('Take back');
    expect(fen()).toBe(START);
    expect(status()).toBe('Your move');
    expect(button('Take back')).toBeDisabled();
  });

  test('take back while the computer is thinking stops it', async () => {
    await start();
    answering = false;
    await play('e2', 'e4');
    await waitFor(() => expect(stub.engines[0].sent.at(-1)).toMatch(/^go/));
    await press('Take back');
    expect(fen()).toBe(START);
    expect(stub.engines[0].sent.at(-1)).toBe('stop');

    // The answer comes all the same, and is not played.
    act(() => stub.engines[0].emit('bestmove e7e5'));
    await new Promise((resolve) => setTimeout(resolve, 600));
    expect(fen()).toBe(START);
  });

  test('a hint is drawn, said in words, counted once, and gone with the next move', async () => {
    await startAndPlay();
    await press('Hint');
    await waitFor(() => expect(status()).toBe('Hint: from g1 to f3'));
    await press('Hint');
    expect(JSON.parse(localStorage.getItem('cl.play.current')!).hints).toBe(1);

    await play('d2', 'd4');
    expect(status()).toBe('Computer is thinking…');
    expect(button('Hint')).toBeDisabled();
  });

  test('a hint is asked for at full strength', async () => {
    await startAndPlay();
    const before = stub.engines[0].sent.length;
    await press('Hint');
    await waitFor(() => expect(status()).toMatch(/^Hint/));
    expect(stub.engines[0].sent.slice(before)).toEqual([
      'setoption name UCI_LimitStrength value false',
      'setoption name MultiPV value 1',
      `position fen ${AFTER_E4_E5}`,
      'go depth 12',
    ]);
  });

  test('a hint that is long in coming says that it is being looked for', async () => {
    await startAndPlay();
    answering = false;
    await press('Hint');
    // At first nothing is said: a hint is there within a moment as a rule.
    expect(status()).toBe('Your move');
    await waitFor(() => expect(status()).toBe('Looking for a hint…'));
    act(() => stub.engines[0].emit('bestmove g1f3'));
    await waitFor(() => expect(status()).toBe('Hint: from g1 to f3'));
  });

  test('says so when no hint can be found', async () => {
    await startAndPlay();
    // The engine of the game breaks off, and no other one starts.
    const [engine] = stub.engines;
    answering = false;
    stub.restore();
    stub = stubEngineWorker((command) => {
      if (command === 'uci') queueMicrotask(() => stub.engines.at(-1)!.fail(new Error('no')));
      return [];
    });
    await press('Hint');
    act(() => engine.fail(new Error('gone')));
    expect(await screen.findByText('No hint could be found. Please try again.')).toBeVisible();
    expect(status()).toBe('Your move');
    expect(button('Hint')).toBeEnabled();
    expect(JSON.parse(localStorage.getItem('cl.play.current')!).hints).toBe(0);
  });

  test('a hint to promote names the piece when it is not a queen, and the board asks', async () => {
    // The pawn stands on b7 and can take the rook on a8.
    const moves = 'a2a4 h7h6 a4a5 h6h5 a5a6 h5h4 a6b7 h4h3';
    updateSettings({ autoQueen: true });
    replies['rnbqkbnr/pPppppp1/8/8/8/7p/1PPPPPPP/RNBQKBNR'] = 'b7a8n';
    open(moves.split(' '));
    await press('Hint');
    await waitFor(() => expect(status()).toBe('Hint: from b7 to a8, promoting to a knight'));
    await play('b7', 'a8');
    await userEvent.click(screen.getByRole('button', { name: 'Knight' }));
    expect(fen()).toContain('Nnbqkbnr/');
  });

  test('a hint to promote to a queen says no more than the squares', async () => {
    replies['rnbqkbnr/pPppppp1/8/8/8/7p/1PPPPPPP/RNBQKBNR'] = 'b7a8q';
    open('a2a4 h7h6 a4a5 h6h5 a5a6 h5h4 a6b7 h4h3'.split(' '));
    await press('Hint');
    await waitFor(() => expect(status()).toBe('Hint: from b7 to a8'));
  });

  test('Flip turns the board and the players round, and nothing else', async () => {
    await start();
    const firstSquare = () => document.querySelector('[data-square]')!.getAttribute('data-square');
    expect(firstSquare()).toBe('a8');
    expect(screen.getByTestId('board-below')).toHaveTextContent('You');
    await press('Flip board');
    expect(firstSquare()).toBe('h1');
    expect(screen.getByTestId('board-above')).toHaveTextContent('You');
    expect(screen.getByTestId('board-below')).toHaveTextContent('Computer (level 6)');
    // The learner still has White.
    await play('e2', 'e4');
    expect(fen()).toBe(AFTER_E4);
  });

  test.each([
    [0.1, 'Your move', 'You'],
    [0.9, 'Computer is thinking…', 'Computer (level 6)'],
  ])('the lot decides about the colour: %s', async (lot, says, white) => {
    localStorage.setItem('cl.play.v1', '{"level":6,"color":"random","evalBar":false}');
    vi.spyOn(Math, 'random').mockReturnValue(lot);
    await start();
    expect(status()).toBe(says);
    // White is whoever stands at the bottom for the learner with White, at the top otherwise.
    const bar = screen.getByTestId(lot < 0.5 ? 'board-below' : 'board-above');
    expect(bar).toHaveTextContent(white);
  });

  test('every move has its sound', async () => {
    replies['rnbqkbnr/ppp1pppp/8/3P4/8/8/PPPP1PPP/RNBQKBNR'] = 'd8d5';
    replies['rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR'] = 'd7d5';
    await start();
    await play('e2', 'e4');
    expect(sounds).toEqual(['move']);
    await waitFor(() => expect(sounds).toEqual(['move', 'move']));
    await play('e4', 'd5');
    await waitFor(() => expect(sounds).toEqual(['move', 'move', 'capture', 'capture']));
    await press('Resign');
    await userEvent.click(
      within(screen.getByRole('dialog')).getByRole('button', { name: 'Resign' }),
    );
    expect(sounds.slice(4)).toEqual(['end']);
  });

  test('looking at an earlier move does not change the game', async () => {
    await startAndPlay();
    await userEvent.click(screen.getByRole('button', { name: 'Move 1, White: e4' }));
    expect(fen()).toBe(AFTER_E4);
    expect(status()).toBe('An earlier position');
    await play('e7', 'e6');
    expect(fen()).toBe(AFTER_E4);

    await press('Back to the game');
    expect(fen()).toBe(AFTER_E4_E5);
    expect(status()).toBe('Your move');
  });

  test('goes on after the page was loaded again, also with the computer to move', async () => {
    const view = await start();
    answering = false;
    await play('e2', 'e4');
    view.unmount();

    answering = true;
    render(<PlayPage lang="en" />);
    expect(fen()).toBe(AFTER_E4);
    await waitFor(() => expect(fen()).toBe(AFTER_E4_E5));
  });

  test('the evaluation bar shows the score when it was asked for', async () => {
    localStorage.setItem('cl.play.v1', '{"level":6,"color":"white","evalBar":true}');
    await start();
    await waitFor(() =>
      expect(screen.getByRole('img', { name: 'Evaluation: +0.3' })).toBeInTheDocument(),
    );
  });

  test('the reply of the computer is told to whoever cannot see it', async () => {
    await startAndPlay();
    expect(screen.getByTestId('spoken')).toHaveTextContent('Black pawn from e7 to e5.');
  });

  test('closing the result after resigning leaves the focus on the page', async () => {
    await startAndPlay();
    await press('Resign');
    await userEvent.click(
      within(screen.getByRole('dialog')).getByRole('button', { name: 'Resign' }),
    );
    await screen.findByRole('dialog', { name: 'You lost' });
    await userEvent.keyboard('{Escape}');
    await waitFor(() => expect(screen.getByRole('heading', { level: 1 })).toHaveFocus());
  });

  test('says so when the engine does not start, and tries again when asked', async () => {
    stub.restore();
    stub = stubEngineWorker((command) => {
      if (command === 'uci') queueMicrotask(() => stub.engines.at(-1)!.fail(new Error('no')));
      return [];
    });
    await start();
    await play('e2', 'e4');
    await waitFor(() => expect(status()).toMatch(/not answering/));
    // The learner is not stuck: the move can be taken back.
    expect(button('Take back')).toBeEnabled();

    stub.restore();
    stub = stubEngineWorker(script());
    await press('Retry');
    expect(status()).toBe('Computer is thinking…');
    await waitFor(() => expect(fen()).toBe(AFTER_E4_E5));
  });
});

describe('the end of a game', () => {
  test('resigning asks first, then says that the game is lost, and saves it', async () => {
    await startAndPlay();
    await press('Resign');
    const question = screen.getByRole('dialog', { name: 'Resign this game?' });
    await userEvent.click(within(question).getByRole('button', { name: 'Keep playing' }));
    expect(status()).toBe('Your move');

    await press('Resign');
    await userEvent.click(
      within(screen.getByRole('dialog')).getByRole('button', { name: 'Resign' }),
    );
    const result = await screen.findByRole('dialog', { name: 'You lost' });
    expect(result).toHaveTextContent('You resigned.');
    expect(result).toHaveTextContent('No hints used.');

    await waitFor(() => expect(localStorage.getItem('cl.play.current')).toBeNull());
    const [game, ...others] = await db.games.list();
    expect(others).toEqual([]);
    expect(game).toMatchObject({
      white: 'You',
      black: 'Computer (level 6)',
      result: '0-1',
      source: 'play',
    });
    expect(game.pgn).toMatch(/1\. e4 e5 0-1$/);
    expect(within(result).getByRole('link', { name: 'Review this game' })).toHaveAttribute(
      'href',
      `/en/review/?game=${game.id}`,
    );
  });

  test('a mate by the computer ends the game', async () => {
    await start();
    await play('f2', 'f3');
    await waitFor(() => expect(status()).toBe('Your move'));
    await play('g2', 'g4');
    const result = await screen.findByRole('dialog', { name: 'You lost' });
    expect(result).toHaveTextContent('The computer gave checkmate.');

    // Once the dialog is closed the panel offers the same.
    await userEvent.click(within(result).getByRole('button', { name: 'Close' }));
    expect(status()).toBe('You lost. The computer gave checkmate.');
    await press('Rematch');
    expect(fen()).toBe(START);
    expect(status()).toBe('Your move');
    expect(await db.games.list()).toHaveLength(1);
  });

  test('a game that ended as the page was closed is saved when it is opened again', async () => {
    localStorage.setItem(
      'cl.play.current',
      JSON.stringify({
        id: 'g7',
        level: 2,
        learner: 'black',
        evalBar: false,
        startedAt: 1,
        hints: 3,
        moves: ['f2f3', 'e7e5', 'g2g4', 'd8h4'],
      }),
    );
    render(<PlayPage lang="en" />);
    const result = await screen.findByRole('dialog', { name: 'You won' });
    expect(result).toHaveTextContent('You gave checkmate.');
    expect(result).toHaveTextContent('Hints used: 3.');
    expect((await db.games.get('g7'))?.result).toBe('0-1');
    expect(localStorage.getItem('cl.play.current')).toBeNull();
  });

  test('a threefold repetition is a draw, and is saved as one', async () => {
    // The computer's next move brings the first position for the third time.
    replies['rnbqkb1r/pppppppp/5n2/8/8/8/PPPPPPPP/RNBQKBNR'] = 'f6g8';
    open('g1f3 g8f6 f3g1 f6g8 g1f3 g8f6'.split(' '));
    await play('f3', 'g1');
    const result = await screen.findByRole('dialog', { name: 'Draw' });
    expect(result).toHaveTextContent('The same position has come up three times.');
    expect(sounds.at(-1)).toBe('end');
    await waitFor(() => expect(localStorage.getItem('cl.play.current')).toBeNull());
    const [game] = await db.games.list();
    expect(game).toMatchObject({ id: 'g7', result: '1/2-1/2', meta: { reason: 'threefold' } });
    expect(game.pgn).toContain('[Result "1/2-1/2"]');
  });

  test('there is nothing to resign before the first move of the learner', async () => {
    await start();
    expect(button('Resign')).toBeDisabled();
    await press('New game');
    expect(button('Start')).toBeInTheDocument();
  });

  test('New game asks before it throws a game away', async () => {
    await startAndPlay();
    await press('New game');
    const question = screen.getByRole('dialog', { name: 'Start a new game?' });
    await userEvent.click(within(question).getByRole('button', { name: 'New game' }));
    expect(button('Start')).toBeInTheDocument();
    expect(localStorage.getItem('cl.play.current')).toBeNull();
    expect(await db.games.list()).toEqual([]);
  });
});

describe('the same game in two tabs', () => {
  test('a move made in the other tab is on the board here', () => {
    open(['e2e4', 'e7e5']);
    otherTab(stored(['e2e4', 'e7e5', 'g1f3', 'b8c6'], { hints: 2 }));
    expect(fen()).toContain('r1bqkbnr/pppp1ppp/2n5/4p3/4P3/5N2/');
    expect(status()).toBe('Your move');
    expect(JSON.parse(localStorage.getItem('cl.play.current')!).hints).toBe(2);
  });

  test('a move taken back in the other tab is taken back here', () => {
    open(['e2e4', 'e7e5']);
    otherTab(stored([]));
    expect(fen()).toBe(START);
  });

  test.each([
    ['goes on', {}],
    ['is over', { resigned: true }],
  ])('a game from the other tab that %s is not written back', async (_, more) => {
    open(['e2e4', 'e7e5']);
    const text = stored(['e2e4', 'e7e5', 'g1f3', 'b8c6'], more);
    const written = vi.spyOn(localStorage, 'setItem');
    otherTab(text);
    expect(fen()).toContain('r1bqkbnr/pppp1ppp/2n5/');
    // The other tab may have removed it by now: written back, it would be there for good.
    expect(written.mock.calls).toEqual([['cl.play.current', text]]);
    if (!('resigned' in more)) return;
    await waitFor(() => expect(localStorage.getItem('cl.play.current')).toBeNull());
    expect((await db.games.list()).map((game) => game.id)).toEqual(['g7']);
  });

  test('the tab that was played in answers first, and this one only when it does not', async () => {
    open([]);
    const before = Date.now();
    otherTab(stored(['e2e4']));
    expect(fen()).toBe(AFTER_E4);
    expect(status()).toBe('Computer is thinking…');
    await waitFor(() => expect(fen()).toBe(AFTER_E4_E5));
    expect(Date.now() - before).toBeGreaterThanOrEqual(950);
  });

  test('a move made here after one from the other tab is answered without the wait', async () => {
    open([]);
    otherTab(stored(['e2e4', 'e7e5']));
    const waits = vi.spyOn(window, 'setTimeout');
    await play('g1', 'f3');
    await waitFor(() => expect(fen()).toMatch(/ w /));
    const delays = waits.mock.calls.map(([, delay]) => delay);
    expect(delays).toContain(500);
    expect(delays).not.toContain(1000);
  });

  test('a game that was ended in the other tab cannot be played on here', async () => {
    open(['e2e4', 'e7e5']);
    otherTab(null);
    expect(button('Start')).toBeInTheDocument();
    expect(localStorage.getItem('cl.play.current')).toBeNull();
    expect(await db.games.list()).toEqual([]);
  });

  test('the result of a finished game stays when the other tab lets the game go', async () => {
    open(['e2e4', 'e7e5']);
    await press('Resign');
    await userEvent.click(
      within(screen.getByRole('dialog')).getByRole('button', { name: 'Resign' }),
    );
    await waitFor(() => expect(localStorage.getItem('cl.play.current')).toBeNull());
    otherTab(null);
    otherTab(stored(['d2d4'], { id: 'next' }));
    expect(screen.getByRole('dialog', { name: 'You lost' })).toBeInTheDocument();
  });

  test('a game that begins in the other tab takes the place of the choices', () => {
    render(<PlayPage lang="en" />);
    otherTab(stored(['e2e4', 'e7e5']));
    expect(fen()).toBe(AFTER_E4_E5);
  });

  test('word of a change that this tab made itself changes nothing', async () => {
    open(['e2e4', 'e7e5']);
    await userEvent.click(screen.getByRole('button', { name: 'Move 1, White: e4' }));
    otherTab(localStorage.getItem('cl.play.current'));
    expect(fen()).toBe(AFTER_E4);
  });
});

describe('playing on from an opening', () => {
  const ask = (search: string) => window.history.replaceState(null, '', `/en/play/${search}`);
  const words = getDict('en').openingTrainer.play;
  afterEach(() => ask(''));

  test('the game begins with the moves of the address, which is then forgotten', async () => {
    ask('?moves=e2e4.e7e5&side=black');
    render(<PlayPage lang="en" />);
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(words.title);
    const from = screen.getByTestId('play-from');
    expect(from).toHaveTextContent(
      'The open game: 1…e5, after 1… e5. You have Black. The opponent moves first.',
    );
    // On a phone, too, the position is seen before the game begins.
    expect(within(from).getByTestId('small-board')).toBeInTheDocument();
    expect(screen.queryByRole('radio', { name: 'White' })).toBeNull();
    await press('Start');
    expect(window.location.search).toBe('');
    // The computer has White and goes on from there.
    await waitFor(() => expect(fen()).toMatch(/^rnbqkbnr\/pppp1ppp\/8\/4p3\/4P3\/5N2/));
    expect(JSON.parse(localStorage.getItem('cl.play.current')!)).toMatchObject({
      learner: 'black',
      moves: ['e2e4', 'e7e5', 'g1f3'],
    });
    // The colour of the opening is no choice for the next game.
    expect(JSON.parse(localStorage.getItem('cl.play.v1')!).color).toBe('white');
  });

  test('a game that waits is not thrown away unasked', async () => {
    ask('?moves=e2e4.e7e5&side=white');
    open(['e2e4']);
    expect(screen.getByTestId('play-from')).toHaveTextContent(words.waiting);
    await press(words.goBack);
    await waitFor(() => expect(screen.getByTestId('fen')).toBeInTheDocument());
    expect(JSON.parse(localStorage.getItem('cl.play.current')!)).toMatchObject({ id: 'g7' });
    expect(window.location.search).toBe('');
  });

  test('moves that cannot be played are passed over', () => {
    ask('?moves=e2e4.e2e4&side=white');
    render(<PlayPage lang="en" />);
    expect(screen.queryByTestId('play-from')).toBeNull();
    expect(button('Start')).toBeInTheDocument();
  });
});
