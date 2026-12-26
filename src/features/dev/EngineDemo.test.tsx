import { act, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, test } from 'vitest';
import { answerSearches, stubEngineWorker, type EngineWorkerStub } from '@/engine/testing';
import { EngineDemo } from './EngineDemo';

const START = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';
const AFTER_E4 = 'rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR b KQkq e3 0 1';
const CHECKMATED = 'rnb1kbnr/pppp1ppp/8/4p3/6Pq/5P2/PPPPP2P/RNBQKBNR w KQkq - 1 3';

/** Puts another position into the field and sets it, as a visitor would. */
async function setPosition(fen: string): Promise<void> {
  const field = screen.getByLabelText('Position (FEN)');
  await userEvent.clear(field);
  await userEvent.click(field);
  await userEvent.paste(fen);
  await userEvent.click(screen.getByRole('button', { name: 'Set position' }));
}

let stub: EngineWorkerStub;

afterEach(() => {
  stub.restore();
  window.history.replaceState(null, '', window.location.pathname);
});

describe('EngineDemo', () => {
  test('analyses the start position to depth 10 and prints the best move', async () => {
    stub = stubEngineWorker(
      answerSearches((fen) =>
        fen === START
          ? ['info depth 10 multipv 1 score cp 30 pv e2e4 e7e5 g1f3', 'bestmove e2e4 ponder e7e5']
          : ['bestmove (none)'],
      ),
    );
    render(<EngineDemo lang="en" />);
    expect(screen.getByTestId('bestmove')).toBeEmptyDOMElement();

    await userEvent.click(screen.getByRole('button', { name: 'Analyse' }));
    await waitFor(() => expect(screen.getByTestId('bestmove')).toHaveTextContent(/^e2e4$/));

    expect(stub.engines[0].sent).toEqual([
      'uci',
      'isready',
      'setoption name MultiPV value 1',
      `position fen ${START}`,
      'go depth 10',
    ]);
    expect(screen.getByTestId('fen')).toHaveTextContent(START);
    expect(screen.getByTestId('score')).toHaveTextContent(/^\+0\.3$/);
    expect(screen.getByTestId('line')).toHaveTextContent(/^e2e4 e7e5 g1f3$/);
  });

  test('analyses the position in the address instead, when there is one', async () => {
    window.history.replaceState(null, '', `?fen=${encodeURIComponent(CHECKMATED)}`);
    stub = stubEngineWorker(
      answerSearches((fen) =>
        fen === CHECKMATED ? ['info depth 0 score mate 0', 'bestmove (none)'] : ['bestmove e2e4'],
      ),
    );
    render(<EngineDemo lang="en" />);
    await userEvent.click(screen.getByRole('button', { name: 'Analyse' }));

    // A position with no legal move has no best move, and the page says so.
    await waitFor(() => expect(screen.getByTestId('bestmove')).toHaveTextContent(/^none$/));
    expect(stub.engines[0].sent).toContain(`position fen ${CHECKMATED}`);
    expect(screen.getByTestId('fen')).toHaveTextContent(CHECKMATED);
  });

  test('takes another position from the field, and forgets the last result', async () => {
    stub = stubEngineWorker(
      answerSearches((fen) => (fen === AFTER_E4 ? ['bestmove e7e5'] : ['bestmove e2e4'])),
    );
    render(<EngineDemo lang="en" />);
    await userEvent.click(screen.getByRole('button', { name: 'Analyse' }));
    await waitFor(() => expect(screen.getByTestId('bestmove')).toHaveTextContent('e2e4'));

    await setPosition(`  ${AFTER_E4}  `);
    expect(screen.getByTestId('fen')).toHaveTextContent(AFTER_E4);
    expect(screen.getByTestId('bestmove')).toBeEmptyDOMElement();

    await userEvent.click(screen.getByRole('button', { name: 'Analyse' }));
    await waitFor(() => expect(screen.getByTestId('bestmove')).toHaveTextContent('e7e5'));
  });

  test('an empty field means the start position', async () => {
    stub = stubEngineWorker();
    window.history.replaceState(null, '', `?fen=${encodeURIComponent(CHECKMATED)}`);
    render(<EngineDemo lang="en" />);
    await userEvent.clear(screen.getByLabelText('Position (FEN)'));
    await userEvent.click(screen.getByRole('button', { name: 'Set position' }));

    expect(screen.getByTestId('fen')).toHaveTextContent(START);
  });

  test('stops its engine when the search is over', async () => {
    stub = stubEngineWorker(answerSearches(() => ['bestmove e2e4']));
    render(<EngineDemo lang="en" />);
    await userEvent.click(screen.getByRole('button', { name: 'Analyse' }));
    await waitFor(() => expect(screen.getByTestId('bestmove')).toHaveTextContent('e2e4'));

    expect(stub.engines[0].terminated).toBe(true);
  });

  test('cannot be started twice at once', async () => {
    stub = stubEngineWorker(); // The search ends when the test prints its bestmove.
    render(<EngineDemo lang="en" />);
    const button = screen.getByRole('button', { name: 'Analyse' });
    await userEvent.click(button);

    await waitFor(() => expect(stub.engines[0].sent).toContain('go depth 10'));
    expect(button).toBeDisabled();

    act(() => stub.engines[0].emit('bestmove d2d4'));
    await waitFor(() => expect(screen.getByTestId('bestmove')).toHaveTextContent('d2d4'));
    expect(button).toBeEnabled();
  });

  test('says why when the engine cannot be started, and can be tried again', async () => {
    stub = stubEngineWorker(() => []); // Not even `uci` is answered.
    render(<EngineDemo lang="en" />);
    const button = screen.getByRole('button', { name: 'Analyse' });
    await userEvent.click(button);
    act(() => stub.engines[0].fail(new Error('the engine files did not load')));

    expect(await screen.findByRole('alert')).toHaveTextContent('the engine files did not load');
    expect(screen.getByTestId('bestmove')).toBeEmptyDOMElement();
    expect(button).toBeEnabled();
  });
});

describe('live analysis on the demo page', () => {
  const twoLines = answerSearches((fen) =>
    fen === AFTER_E4
      ? ['info depth 4 multipv 1 score cp 20 pv e7e5 g1f3', 'bestmove e7e5']
      : [
          'info depth 3 multipv 1 score cp 30 pv e2e4 e7e5',
          'info depth 3 multipv 2 score cp 10 pv d2d4 d7d5',
          'bestmove e2e4',
        ],
  );
  const shownLines = (): (string | null)[] =>
    within(screen.getByTestId('live-lines'))
      .queryAllByRole('listitem')
      .map((item) => item.textContent);

  test('is off until it is switched on, then shows what the engine finds', async () => {
    stub = stubEngineWorker(twoLines);
    render(<EngineDemo lang="en" />);
    expect(screen.getByTestId('live-status')).toHaveTextContent('off');
    expect(shownLines()).toEqual([]);
    expect(stub.engines).toHaveLength(0);

    await userEvent.click(screen.getByRole('checkbox', { name: 'Live analysis' }));
    await waitFor(() => expect(screen.getByTestId('live-status')).toHaveTextContent('done'));

    expect(screen.getByTestId('live-depth')).toHaveTextContent(/^3$/);
    expect(shownLines()).toEqual(['+0.3 e2e4 e7e5', '+0.1 d2d4 d7d5']);
    expect(stub.engines[0].sent.slice(2)).toEqual([
      'setoption name MultiPV value 2',
      `position fen ${START}`,
      'go depth 14',
    ]);
  });

  test('follows the position', async () => {
    stub = stubEngineWorker(twoLines);
    render(<EngineDemo lang="en" />);
    await userEvent.click(screen.getByRole('checkbox', { name: 'Live analysis' }));
    await waitFor(() => expect(shownLines()).toHaveLength(2));

    await setPosition(AFTER_E4);
    // Black is to move: the engine's +0.2 for Black is -0.2 for White.
    await waitFor(() => expect(shownLines()).toEqual(['-0.2 e7e5 g1f3']));
    await waitFor(() => expect(screen.getByTestId('live-status')).toHaveTextContent('done'));
    expect(screen.getByTestId('live-depth')).toHaveTextContent(/^4$/);
    expect(stub.engines).toHaveLength(1);
  });

  test('stops the engine when it is switched off', async () => {
    stub = stubEngineWorker(twoLines);
    render(<EngineDemo lang="en" />);
    const toggle = screen.getByRole('checkbox', { name: 'Live analysis' });
    await userEvent.click(toggle);
    await waitFor(() => expect(shownLines()).toHaveLength(2));

    await userEvent.click(toggle);
    expect(screen.getByTestId('live-status')).toHaveTextContent('off');
    expect(shownLines()).toEqual([]);
    await waitFor(() => expect(stub.engines[0].terminated).toBe(true));
  });
});
