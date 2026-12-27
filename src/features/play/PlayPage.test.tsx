import { act, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { getDict } from '@/i18n';
import { answerSearches, stubEngineWorker, type EngineWorkerStub } from '@/engine/testing';
import { db, DEFAULT_SETTINGS, updateSettings } from '@/storage';
import { PlayPage } from './PlayPage';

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
/** While it is false the engine thinks on and on. */
let answering = true;

function script() {
  return answerSearches((fen) => {
    if (!answering) return [];
    const move = REPLIES[fen.split(' ')[0]] ?? 'a7a6';
    return [`info depth 9 multipv 1 score cp 30 pv ${move}`, `bestmove ${move}`];
  });
}

beforeEach(async () => {
  answering = true;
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

async function start() {
  const view = render(<PlayPage lang="en" />);
  await press('Start');
  return view;
}

async function startAndPlay() {
  const view = await start();
  await play('e2', 'e4');
  await waitFor(() => expect(fen()).toBe(AFTER_E4_E5), { timeout: 3000 });
  return view;
}

describe('before a game', () => {
  test('offers eight levels with their ratings and three colours', () => {
    localStorage.clear();
    render(<PlayPage lang="en" />);

    const levels = within(screen.getByRole('group', { name: 'Level' })).getAllByRole('radio');
    expect(levels).toHaveLength(8);
    expect(screen.getByRole('radio', { name: 'First steps approx. 400' })).toBeChecked();
    expect(screen.getByRole('radio', { name: 'Maximum approx. 3000+' })).not.toBeChecked();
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

    await waitFor(() => expect(fen()).toBe(AFTER_E4_E5), { timeout: 3000 });
    expect(Date.now() - moved).toBeGreaterThanOrEqual(450);
    expect(status()).toBe('Your move');
    expect(stub.engines).toHaveLength(1);
  });

  test('the computer begins when the learner has Black', async () => {
    localStorage.setItem('cl.play.v1', '{"level":6,"color":"black","evalBar":false}');
    await start();
    expect(status()).toBe('Computer is thinking…');
    expect(button('Take back')).toBeDisabled();
    await waitFor(() => expect(status()).toBe('Your move'), { timeout: 3000 });
    expect(fen()).toContain('5N2');
  });

  test('take back undoes the move and the reply', async () => {
    await start();
    expect(button('Take back')).toBeDisabled();
    await play('e2', 'e4');
    await waitFor(() => expect(fen()).toBe(AFTER_E4_E5), { timeout: 3000 });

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

  test('looking at an earlier move does not change the game', async () => {
    await startAndPlay();
    await userEvent.click(screen.getByRole('button', { name: 'Move 1, White: e4' }));
    expect(fen()).toBe(AFTER_E4);
    expect(status()).toBe('This is an earlier position');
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
    await waitFor(() => expect(fen()).toBe(AFTER_E4_E5), { timeout: 3000 });
  });

  test('the evaluation bar shows the score when it was asked for', async () => {
    localStorage.setItem('cl.play.v1', '{"level":6,"color":"white","evalBar":true}');
    await start();
    await waitFor(() =>
      expect(screen.getByRole('img', { name: 'Evaluation: +0.3' })).toBeInTheDocument(),
    );
  });

  test('says so when the engine does not start, and tries again when asked', async () => {
    stub.restore();
    stub = stubEngineWorker((command) => {
      if (command === 'uci') queueMicrotask(() => stub.engines.at(-1)!.fail(new Error('no')));
      return [];
    });
    await start();
    await play('e2', 'e4');
    await waitFor(() => expect(status()).toMatch(/not answering/), { timeout: 3000 });
    // The learner is not stuck: the move can be taken back.
    expect(button('Take back')).toBeEnabled();

    stub.restore();
    stub = stubEngineWorker(script());
    await press('Retry');
    expect(status()).toBe('Computer is thinking…');
    await waitFor(() => expect(fen()).toBe(AFTER_E4_E5), { timeout: 3000 });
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
    await waitFor(() => expect(status()).toBe('Your move'), { timeout: 3000 });
    await play('g2', 'g4');
    const result = await screen.findByRole('dialog', { name: 'You lost' }, { timeout: 4000 });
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
    const result = await screen.findByRole('dialog', { name: 'You won' }, { timeout: 3000 });
    expect(result).toHaveTextContent('You gave checkmate.');
    expect(result).toHaveTextContent('Hints used: 3.');
    expect((await db.games.get('g7'))?.result).toBe('0-1');
    expect(localStorage.getItem('cl.play.current')).toBeNull();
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
