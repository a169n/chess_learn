import { act, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, test } from 'vitest';
import { answerSearches, stubEngineWorker, type EngineWorkerStub } from '@/engine/testing';
import { EngineDemo } from './EngineDemo';

const START = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';
const CHECKMATED = 'rnb1kbnr/pppp1ppp/8/4p3/6Pq/5P2/PPPPP2P/RNBQKBNR w KQkq - 1 3';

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
    render(<EngineDemo />);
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
    render(<EngineDemo />);
    await userEvent.click(screen.getByRole('button', { name: 'Analyse' }));

    // A position with no legal move has no best move, and the page says so.
    await waitFor(() => expect(screen.getByTestId('bestmove')).toHaveTextContent(/^none$/));
    expect(stub.engines[0].sent).toContain(`position fen ${CHECKMATED}`);
    expect(screen.getByTestId('fen')).toHaveTextContent(CHECKMATED);
  });

  test('stops its engine when the search is over', async () => {
    stub = stubEngineWorker(answerSearches(() => ['bestmove e2e4']));
    render(<EngineDemo />);
    await userEvent.click(screen.getByRole('button', { name: 'Analyse' }));
    await waitFor(() => expect(screen.getByTestId('bestmove')).toHaveTextContent('e2e4'));

    expect(stub.engines[0].terminated).toBe(true);
  });

  test('cannot be started twice at once', async () => {
    stub = stubEngineWorker(); // The search ends when the test prints its bestmove.
    render(<EngineDemo />);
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
    render(<EngineDemo />);
    const button = screen.getByRole('button', { name: 'Analyse' });
    await userEvent.click(button);
    act(() => stub.engines[0].fail(new Error('the engine files did not load')));

    expect(await screen.findByRole('alert')).toHaveTextContent('the engine files did not load');
    expect(screen.getByTestId('bestmove')).toBeEmptyDOMElement();
    expect(button).toBeEnabled();
  });
});
