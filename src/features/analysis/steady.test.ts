import { describe, expect, test } from 'vitest';
import type { InfoLine, LiveAnalysis } from '@/engine';
import { bestMove, holdSteady, SETTLED_DEPTH } from './steady';

const A = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';
const B = 'rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR b KQkq - 0 1';

const line = (move: string, depth = SETTLED_DEPTH): InfoLine => ({
  depth,
  multipv: 1,
  score: { type: 'cp', value: 30 },
  pv: [move],
});
const live = (status: LiveAnalysis['status'], depth = 0, lines: InfoLine[] = []): LiveAnalysis => ({
  status,
  depth,
  lines,
});

describe('holdSteady', () => {
  const shown = { fen: A, lines: [line('e2e4')] };

  test('takes the lines once the search is deep enough to be trusted', () => {
    const lines = [line('e2e4')];
    expect(holdSteady(null, live('running', SETTLED_DEPTH - 1, lines), A)).toBeNull();
    expect(holdSteady(null, live('running', SETTLED_DEPTH, lines), A)).toEqual({ fen: A, lines });
  });

  test('keeps the last lines while the search of the next position begins', () => {
    expect(holdSteady(shown, live('running'), B)).toBe(shown);
    expect(holdSteady(shown, live('running', 3, [line('a7a6', 3)]), B)).toBe(shown);
    const next = [line('e7e5')];
    expect(holdSteady(shown, live('running', 12, next), B)).toEqual({ fen: B, lines: next });
  });

  test('a search that is over counts however shallow it was', () => {
    // A position without a legal move is done at once and has no line.
    expect(holdSteady(shown, live('done'), B)).toEqual({ fen: B, lines: [] });
  });

  test('nothing new gives the same object, so that nothing is drawn again', () => {
    expect(holdSteady(shown, live('running', 12, shown.lines), A)).toBe(shown);
  });

  test('forgets everything when the engine is off or has failed', () => {
    expect(holdSteady(shown, live('off'), A)).toBeNull();
    expect(holdSteady(shown, live('error'), A)).toBeNull();
  });
});

describe('bestMove', () => {
  test('is the first move of the best line of this position', () => {
    expect(bestMove({ fen: A, lines: [line('e2e4')] }, A)).toBe('e2e4');
  });

  test('is none for another position, or without a line', () => {
    expect(bestMove({ fen: A, lines: [line('e2e4')] }, B)).toBeNull();
    expect(bestMove({ fen: A, lines: [] }, A)).toBeNull();
    expect(bestMove(null, A)).toBeNull();
  });
});
