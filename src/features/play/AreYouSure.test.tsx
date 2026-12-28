// "Are you sure?" on the play page, with a scripted engine: when it is asked and when not, what an
// answer does, and what happens when the engine is slow, fails or is not there. The judgement
// itself is tested with the real engine (src/review/danger.engine.test.ts).
import { act, configure, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { answerSearches, stubEngineWorker, type EngineWorkerStub } from '@/engine/testing';
import { getDict } from '@/i18n';
import { getSureSpeech } from '@/i18n/sureSpeech';
import { db, DEFAULT_SETTINGS, updateSettings } from '@/storage';
import { PlayPage } from './PlayPage';

const sounds = vi.hoisted(() => [] as string[]);
vi.mock('@/board', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@/board')>()),
  playSound: (kind: string) => sounds.push(kind),
}));

vi.setConfig({ testTimeout: 30_000 });
configure({ asyncUtilTimeout: 15_000 });

const t = { ...getDict('en').sure, ...getSureSpeech('en') };

const OPENING = ['e2e4', 'e7e5', 'g1f3', 'b8c6'];
const HERE = 'r1bqkbnr/pppp1ppp/2n5/4p3/4P3/5N2/PPPP1PPP/RNBQKB1R';
/** The knight goes where a pawn takes it. */
const HANGS = 'r1bqkbnr/pppp1ppp/2n5/4p3/3NP3/8/PPPP1PPP/RNBQKB1R';
const HANGS_ELSEWHERE = 'r1bqkbnr/pppp1ppp/2n5/4p1N1/4P3/8/PPPP1PPP/RNBQKB1R';
const DEVELOPS = 'r1bqkbnr/pppp1ppp/2n5/4p3/4P3/2N2N2/PPPP1PPP/R1BQKB1R';

/** What the engine sees, from the side to move: a score and a line. By the pieces of the FEN. */
const SEES: Record<string, [score: number, line: string]> = {
  [HERE]: [40, 'f1b5 a7a6 b5a4 g8f6'],
  [HANGS]: [320, 'e5d4 d2d3 g8f6 f1e2 f8e7'],
  [HANGS_ELSEWHERE]: [350, 'd8g5 d2d4 g5g6 b1c3 g8f6'],
  [DEVELOPS]: [-30, 'g8f6 f1b5'],
};

let sees: typeof SEES;
let stub: EngineWorkerStub;
/** How the engine answers a look, and how the computer chooses its move. */
let looks: 'at once' | 'never';
let replies: boolean;

const isLook = (go: string) => /depth 12 movetime/.test(go);
const script = () => {
  const search = answerSearches((fen, go) => {
    const [score, line] = sees[fen.split(' ')[0]] ?? [0, fen.includes(' w ') ? 'a2a3' : 'a7a6'];
    if (isLook(go) ? looks === 'never' : !replies) return [];
    const first = isLook(go) ? line.split(' ')[0] : 'h7h6';
    return [`info depth 12 multipv 1 score cp ${score} pv ${line}`, `bestmove ${first}`];
  });
  return (command: string) => (command === 'stop' ? ['bestmove a7a6'] : search(command));
};

beforeEach(async () => {
  sees = { ...SEES };
  looks = 'at once';
  replies = true;
  sounds.length = 0;
  localStorage.clear();
  await db.clear();
  updateSettings({ ...DEFAULT_SETTINGS, animation: 'off', asksSure: true });
  stub = stubEngineWorker(script());
});
afterEach(() => {
  stub.restore();
  vi.restoreAllMocks();
});

const button = (name: string) => screen.getByRole('button', { name });
// The answer and the button of the game have the same name in English: the answer comes first.
const press = (name: string) => userEvent.click(screen.getAllByRole('button', { name })[0]);
const pieces = () => screen.getByTestId('fen').textContent!.split(' ')[0];
const isComputersTurn = () => screen.getByTestId('fen').textContent!.includes(' b ');
const status = () => screen.getByTestId('status').textContent;
const words = () => screen.queryByTestId('sure-words')?.textContent ?? null;
const kept = () => JSON.parse(localStorage.getItem('cl.play.current')!);
const wait = (ms: number) => act(() => new Promise((resolve) => setTimeout(resolve, ms)));
const sent = () => stub.engines.flatMap((engine) => engine.sent);

/** A click on the first square and one on the second. */
async function play(from: string, to: string) {
  for (const name of [from, to]) {
    await userEvent.click(document.querySelector(`[data-square="${name}"]`)!);
  }
}

function open(moves: string[] = OPENING, more: object = {}) {
  const setup = { id: 'g7', level: 6, learner: 'white', evalBar: false, startedAt: 1 };
  localStorage.setItem('cl.play.current', JSON.stringify({ ...setup, hints: 0, ...more, moves }));
  return render(<PlayPage lang="en" />);
}

/** Plays the knight to where it hangs, and waits for the question. */
async function blunder() {
  await play('f3', 'd4');
  await waitFor(() => expect(button(t.actions.keep)).toBeVisible());
}

describe('the question', () => {
  test('comes after a gross mistake, and the computer waits for the answer', async () => {
    open();
    await blunder();
    expect(t.ask.moved).toContain(words());
    expect(status()).toContain(t.escape);
    expect(screen.queryByRole('button', { name: 'Hint' })).toBeNull();
    await wait(900);
    expect(pieces()).toBe(HANGS);
    expect(sent().filter((command) => /^go movetime/.test(command))).toEqual([]);
  });

  test('is not asked after a sound move, which is answered as ever', async () => {
    open();
    await play('b1', 'c3');
    await waitFor(() => expect(isComputersTurn()).toBe(false));
    expect(pieces()).toContain('2n4p');
    expect(words()).toBeNull();
    expect(kept()).not.toHaveProperty('asked');
  });

  test('is never asked while it is switched off, and the engine is not asked either', async () => {
    updateSettings({ asksSure: false });
    open();
    await play('f3', 'd4');
    await waitFor(() => expect(isComputersTurn()).toBe(false));
    expect(screen.queryByTestId('sure-tai')).toBeNull();
    expect(sent().filter((command) => /^go/.test(command) && isLook(command))).toEqual([]);
  });

  test('"Why?" says what happens and shows it, and takes it away again', async () => {
    open();
    await blunder();
    const asks = words();
    await press(t.actions.why);
    expect(words()).toBe('The pawn takes your knight for free.');
    await press(t.actions.why);
    expect(words()).toBe(asks);
  });
});

describe('an answer', () => {
  test('taking back: the move goes, and Tai says what to look for', async () => {
    open();
    await blunder();
    await press(t.actions.back);
    expect(pieces()).toBe(HERE);
    // The words have a line of their own: this one changes with the game, and they are not read again.
    expect(status()).toBe('Your move');
    expect(screen.getByTestId('said')).toHaveTextContent(t.after.piece.free[0]);
    expect(words()).toBe(t.after.piece.free[0]);
    expect(kept()).toMatchObject({
      moves: OPENING,
      asked: [{ ply: 5, uci: 'f3d4', kind: 'piece', back: true }],
    });

    await play('b1', 'c3');
    await waitFor(() => expect(t.good).toContain(words()));
    // The word stays until it is read, and then Tai goes.
    await waitFor(() => expect(isComputersTurn()).toBe(false));
    expect(t.good).toContain(words());
    await waitFor(() => expect(words()).toBeNull());
  });

  test('keeping it: the computer replies, and the same is never asked again', async () => {
    open();
    await blunder();
    await press(t.actions.keep);
    expect(words()).toBeNull();
    expect(status()).toBe('Computer is thinking…');
    await waitFor(() => expect(isComputersTurn()).toBe(false));
    expect(kept().asked).toMatchObject([{ uci: 'f3d4', back: false }]);

    // It is taken back after all, and counts as taken back.
    await press('Take back');
    expect(kept().asked).toMatchObject([{ uci: 'f3d4', back: true }]);
    await play('f3', 'd4');
    await waitFor(() => expect(isComputersTurn()).toBe(false));
    expect(kept().asked).toHaveLength(1);
  });

  test('no praise where a piece is lost all the same: Tai says that', async () => {
    // The bishop has gone where a pawn takes it, and the best move does not save it either.
    const LOST = 'r1bqkb1r/pppp1ppp/B1n2n2/4p3/4P3/5N2/PPPP1PPP/RNBQK2R';
    sees[LOST] = [-300, 'b1c3 b7a6 d2d3 f8b4'];
    sees[LOST.replace('5N2', '8').replace('4P3', '3NP3')] = [650, 'e5d4 d2d3 f8e7 b1d2 e8g8'];
    sees[LOST.replace('5N2', '2N2N2').replace('RNB', 'R1B')] = [310, 'b7a6 d2d3 f8b4 c1d2 e8g8'];
    open([...OPENING, 'f1a6', 'g8f6']);
    await blunder();
    await press(t.actions.back);
    await play('b1', 'c3');
    await waitFor(() => expect(words()).toBe(t.least));
  });

  test('the second bad move there is asked about with its reason at once, a third not at all', async () => {
    open();
    await blunder();
    await press(t.actions.back);
    await play('f3', 'g5');
    await waitFor(() => expect(button(t.actions.keep)).toBeVisible());
    // The second of its kind, and so in other words than the first.
    expect(words()).toBe('The queen takes on g5, and nothing can take back.');
    await press(t.actions.back);
    sees['r1bqkbnr/pppp1ppp/2n5/4p3/4P2N/8/PPPP1PPP/RNBQKB1R'] = [330, 'd8h4 d2d3 g8f6 b1c3 f8b4'];
    await play('f3', 'h4');
    await waitFor(() => expect(isComputersTurn()).toBe(false));
    expect(kept().asked).toHaveLength(2);
    expect(words()).toBeNull();
  });

  test.each([
    ['back to where the piece came from', 'd4', 'f3', HERE],
    ['another move of the same piece', 'd4', 'g1', null],
    ['another piece instead', 'b1', 'c3', DEVELOPS],
  ])('with the pieces: %s', async (_what, from, to, expected) => {
    open();
    await blunder();
    replies = false;
    await play(from, to);
    if (expected) expect(pieces()).toBe(expected);
    else expect(kept().moves).toEqual([...OPENING, 'f3g1']);
    expect(kept().asked).toMatchObject([{ uci: 'f3d4', back: true }]);
  });

  test('Escape takes the move back, but not while a dialog is open', async () => {
    open();
    await blunder();
    await press('Resign');
    await userEvent.keyboard('{Escape}');
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(pieces()).toBe(HANGS);
    await userEvent.keyboard('{Escape}');
    expect(pieces()).toBe(HERE);
  });

  test('the button of the game that takes back is an answer too', async () => {
    open();
    await blunder();
    await userEvent.click(screen.getAllByRole('button', { name: 'Take back' })[1]);
    expect(pieces()).toBe(HERE);
    expect(kept().asked).toMatchObject([{ back: true }]);
  });

  test('looking at an earlier position leaves the question open', async () => {
    open();
    await blunder();
    await press('Previous move');
    expect(pieces()).toBe(HERE);
    expect(t.ask.moved).toContain(words());
    // The reason is about the move: it comes with the board that it is seen on, and stays.
    await press(t.actions.why);
    expect(pieces()).toBe(HANGS);
    expect(words()).toBe('The pawn takes your knight for free.');
    await press('Previous move');
    await press(t.actions.why);
    expect(pieces()).toBe(HANGS);
    expect(words()).toBe('The pawn takes your knight for free.');
    await press('Previous move');
    await press(t.actions.keep);
    expect(pieces()).toBe(HANGS);
    await waitFor(() => expect(isComputersTurn()).toBe(false));
  });

  const FOUR = [1, 2, 3, 4].map((n) => ({
    ...{ fen: `${n}`, uci: 'a1a2', ply: -99, kind: 'mate', loss: null, worth: 1 },
    ...{ back: true, danger: `mate ${n}` },
  }));

  test('after the fifth question Tai says that it was the last', async () => {
    open(OPENING, { asked: FOUR });
    await blunder();
    await press(t.actions.back);
    expect(words()).toBe(t.after.piece.free[0]);
    await play('b1', 'c3');
    expect(words()).toBe(t.last);
    await waitFor(() => expect(isComputersTurn()).toBe(false));
    expect(words()).toBe(t.last);
    await play('a2', 'a3');
    expect(words()).toBeNull();
  });

  test('Tai says so as well when the pieces have answered the fifth', async () => {
    open(OPENING, { asked: FOUR });
    await blunder();
    await play('b1', 'c3');
    expect(kept().asked).toHaveLength(5);
    expect(words()).toBe(t.last);
  });

  test('and when a hint came in between', async () => {
    open(OPENING, { asked: FOUR });
    await blunder();
    await press(t.actions.back);
    await press('Hint');
    await waitFor(() => expect(words()).toBeNull());
    await play('b1', 'c3');
    expect(words()).toBe(t.last);
  });
});

describe('the engine', () => {
  test('that is slow does not keep the computer: no question, and none that comes late', async () => {
    looks = 'never';
    open();
    await play('f3', 'd4');
    expect(status()).toBe('Computer is thinking…');
    await waitFor(() => expect(isComputersTurn()).toBe(false));
    looks = 'at once';
    await wait(500);
    expect(words()).toBeNull();
    expect(kept()).not.toHaveProperty('asked');
  });

  test('that has not looked before the learner moves is waited for, and no longer than that', async () => {
    looks = 'never';
    open();
    await waitFor(() => expect(sent().some(isLook)).toBe(true));
    await play('f3', 'd4');
    looks = 'at once';
    act(() => {
      stub.engines[0].emit('info depth 12 multipv 1 score cp 40 pv f1b5 a7a6');
      stub.engines[0].emit('bestmove f1b5');
    });
    await waitFor(() => expect(t.ask.moved).toContain(words()));
  });

  test('that cannot be loaded leads to what it leads to without the switch', async () => {
    stub.restore();
    stub = stubEngineWorker((command) => {
      if (command === 'uci') queueMicrotask(() => stub.engines.at(-1)!.fail(new Error('no')));
      return [];
    });
    open();
    await play('f3', 'd4');
    await waitFor(() => expect(status()).toMatch(/not answering/));
    // Once when the page was opened and once for the move: not another time for the reply.
    expect(stub.engines).toHaveLength(2);
    expect(words()).toBeNull();
    expect(button('Take back')).toBeEnabled();
  });

  test('is not asked for the reply before the verdict when the move is taken back at once', async () => {
    looks = 'never';
    open();
    await play('f3', 'd4');
    await press('Take back');
    looks = 'at once';
    await wait(900);
    expect(pieces()).toBe(HERE);
    expect(words()).toBeNull();
    expect(sent().filter((command) => /^go movetime/.test(command))).toEqual([]);
  });
});

describe('meanwhile', () => {
  test('the page is loaded again: the question is there, without the engine', async () => {
    const view = open();
    await blunder();
    const asks = words();
    view.unmount();
    looks = 'never';
    render(<PlayPage lang="en" />);
    expect(words()).toBe(asks);
    await press(t.actions.back);
    expect(pieces()).toBe(HERE);
    expect(kept().asked).toHaveLength(1);
    expect(kept()).not.toHaveProperty('open');
  });

  test('a move that was not judged yet when the page was left is judged now', async () => {
    open([...OPENING, 'f3d4']);
    await waitFor(() => expect(t.ask.moved).toContain(words()));
  });

  test('the switch is turned off: the question goes, and the computer replies', async () => {
    open();
    await blunder();
    await press(t.actions.off);
    expect(words()).toBeNull();
    expect(await screen.findByText(t.isOff)).toBeVisible();
    await waitFor(() => expect(isComputersTurn()).toBe(false));
    expect(kept().asked).toMatchObject([{ back: false }]);
  });

  test('the switch was turned off elsewhere before the page is opened again', async () => {
    const view = open();
    await blunder();
    view.unmount();
    updateSettings({ asksSure: false });
    render(<PlayPage lang="en" />);
    expect(words()).toBeNull();
    await waitFor(() => expect(isComputersTurn()).toBe(false));
    expect(kept().asked).toMatchObject([{ back: false }]);
  });

  test('the switch is turned on while the computer thinks: from the next move', async () => {
    updateSettings({ asksSure: false });
    replies = false;
    open();
    await play('f3', 'd4');
    act(() => updateSettings({ asksSure: true }));
    await wait(700);
    expect(words()).toBeNull();
  });

  test('the learner resigns: the question counts, and the result says so', async () => {
    open();
    await blunder();
    await press('Resign');
    await userEvent.click(
      within(screen.getByRole('dialog')).getByRole('button', { name: 'Resign' }),
    );
    const result = await screen.findByRole('dialog', { name: 'You lost' });
    expect(result).toHaveTextContent(t.result(1, 0));
    expect(result).not.toHaveTextContent('No hints used');
    await waitFor(() => expect(localStorage.getItem('cl.play.current')).toBeNull());
    const [game] = await db.games.list();
    expect(game.meta?.sure).toEqual([{ ply: 5, uci: 'f3d4', kind: 'piece', back: false }]);
    expect(game.pgn).toContain('[Assistance "questions 1"]');
  });

  test('a game without a question says that too, where it was switched on', async () => {
    open();
    await press('Resign');
    await userEvent.click(
      within(screen.getByRole('dialog')).getByRole('button', { name: 'Resign' }),
    );
    const result = await screen.findByRole('dialog', { name: 'You lost' });
    expect(result).toHaveTextContent(`No hints used. ${t.result(0, 0)}`);
  });

  test('another tab shows the question as well, and follows the answer', async () => {
    open();
    await blunder();
    const text = localStorage.getItem('cl.play.current')!;
    const tell = (next: string) => {
      localStorage.setItem('cl.play.current', next);
      act(() => {
        const about = { key: 'cl.play.current', newValue: next };
        window.dispatchEvent(new StorageEvent('storage', about));
      });
    };
    // The other tab has taken the move back; then the same question is open there again.
    tell(JSON.stringify({ ...JSON.parse(text), open: undefined, moves: OPENING }));
    expect(pieces()).toBe(HERE);
    expect(words()).toBeNull();
    tell(text);
    expect(t.ask.moved).toContain(words());
    await wait(1300);
    expect(pieces()).toBe(HANGS);
  });

  test('another tab leaves the judging to the one that was played in', async () => {
    open();
    const { moves, ...rest } = kept() ?? {};
    const next = JSON.stringify({ ...rest, moves: [...(moves ?? OPENING), 'f3d4'] });
    localStorage.setItem('cl.play.current', next);
    act(() => {
      window.dispatchEvent(new StorageEvent('storage', { key: 'cl.play.current', newValue: next }));
    });
    await wait(700);
    expect(words()).toBeNull();
    expect(pieces()).toBe(HANGS);
  });
});

describe('a move that ends the game', () => {
  // A stalemate in ten moves, with White far ahead.
  const MOVES =
    'e2e3 a7a5 d1h5 a8a6 h5a5 h7h5 h2h4 a6h6 a5c7 f7f6 c7d7 e8f7 d7b7 d8d3 b7b8 d3h7 b8c8 f7g6';
  const before = '2Q2bnr/4p1pq/5pkr/7p/7P/4P3/PPPP1PP1/RNB1KBNR';
  beforeEach(() => {
    sees[before] = [900, 'c8f8 h7g8'];
  });

  test('a stalemate is no end before the learner has answered', async () => {
    open(MOVES.split(' '));
    await play('c8', 'e6');
    await waitFor(() => expect(t.ask.stalemate).toContain(words()));
    await wait(1100);
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(await db.games.list()).toEqual([]);
    expect(sounds).not.toContain('end');
    await press(t.actions.back);
    expect(pieces()).toBe(before);
    expect(words()).toBe(t.after.stalemate);
  });

  test('a stalemate that is kept is a draw', async () => {
    open(MOVES.split(' '));
    await play('c8', 'e6');
    await waitFor(() => expect(button(t.actions.keep)).toBeVisible());
    await press(t.actions.keep);
    expect(sounds.at(-1)).toBe('end');
    expect(await screen.findByRole('dialog', { name: 'Draw' })).toHaveTextContent(t.result(1, 0));
  });

  test('it needs no engine for that', async () => {
    looks = 'never';
    open(MOVES.split(' '));
    await play('c8', 'e6');
    await waitFor(() => expect(t.ask.stalemate).toContain(words()));
  });

  test('a mate is never asked about', async () => {
    open('e2e4 e7e5 g1f3 d7d6 f1c4 c8g4 b1c3 a7a6 f3e5 g4d1 c4f7 e8e7'.split(' '));
    await play('c3', 'd5');
    expect(await screen.findByRole('dialog', { name: 'You won' })).toHaveTextContent(
      t.result(0, 0),
    );
  });
});
