import { describe, expect, test } from 'vitest';
import { parseBestMove, parseInfo } from './uci';

describe('parseInfo', () => {
  test('reads the depth, line number, score, moves, nodes and speed', () => {
    expect(
      parseInfo(
        'info depth 12 seldepth 18 multipv 1 score cp 34 nodes 1200 nps 800000 time 15 pv e2e4 e7e5 g1f3',
      ),
    ).toEqual({
      depth: 12,
      multipv: 1,
      score: { type: 'cp', value: 34 },
      pv: ['e2e4', 'e7e5', 'g1f3'],
      nodes: 1200,
      nps: 800000,
    });
  });

  test('reads a mate score, negative when the side to move is being mated', () => {
    expect(parseInfo('info depth 5 multipv 2 score mate -3 pv h7h8')?.score).toEqual({
      type: 'mate',
      value: -3,
    });
    expect(parseInfo('info depth 5 multipv 2 score mate -3 pv h7h8')?.multipv).toBe(2);
  });

  test('a line that does not number itself is line 1', () => {
    expect(parseInfo('info depth 9 score cp 12 pv e2e4')?.multipv).toBe(1);
  });

  test('reads the score of a bound line and says which bound it is', () => {
    const lower = parseInfo('info depth 9 score cp 12 lowerbound pv e2e4');
    expect(lower?.score).toEqual({ type: 'cp', value: 12 });
    expect(lower?.bound).toBe('lower');
    expect(lower?.pv).toEqual(['e2e4']);

    // What the engine prints when a search is stopped in the middle of a depth.
    const upper = parseInfo(
      'info depth 15 seldepth 29 multipv 1 score cp -36 upperbound nodes 186328 nps 514718 hashfull 62 time 362 pv a7a6 b5a4',
    );
    expect(upper?.score).toEqual({ type: 'cp', value: -36 });
    expect(upper?.bound).toBe('upper');
    expect(upper?.nodes).toBe(186328);
  });

  test('an exact score has no bound', () => {
    expect(parseInfo('info depth 9 score cp 12 pv e2e4')).not.toHaveProperty('bound');
  });

  test('skips the win, draw and loss numbers', () => {
    expect(
      parseInfo('info depth 10 multipv 1 score cp 29 wdl 77 908 15 nodes 100 nps 1000 pv e2e4'),
    ).toEqual({
      depth: 10,
      multipv: 1,
      score: { type: 'cp', value: 29 },
      pv: ['e2e4'],
      nodes: 100,
      nps: 1000,
    });
  });

  test('keeps promotion moves as they are', () => {
    expect(parseInfo('info depth 4 score cp 900 pv a7a8q b7b8n')?.pv).toEqual(['a7a8q', 'b7b8n']);
  });

  test('does not mind extra spaces', () => {
    expect(parseInfo('  info  depth 3   score cp 5  pv  e2e4  e7e5 ')).toEqual({
      depth: 3,
      multipv: 1,
      score: { type: 'cp', value: 5 },
      pv: ['e2e4', 'e7e5'],
    });
  });

  test('returns null for text lines, whatever the text says', () => {
    expect(parseInfo('info string NNUE evaluation using nn-61e7af4bb97d')).toBeNull();
    expect(parseInfo('info string depth 3 score cp 10 pv e2e4')).toBeNull();
  });

  test('returns null for a line without a score or without moves', () => {
    // Printed for a side that is checkmated: there is no move to report.
    expect(parseInfo('info depth 0 score mate 0')).toBeNull();
    expect(parseInfo('info depth 10 currmove e2e4 currmovenumber 1')).toBeNull();
    expect(parseInfo('info depth 3 multipv 1 pv e2e4')).toBeNull();
    expect(parseInfo('info depth 3 score cp 10 pv')).toBeNull();
  });

  test('returns null when a number is not a number', () => {
    expect(parseInfo('info depth x score cp 10 pv e2e4')).toBeNull();
    expect(parseInfo('info depth 3 score cp ten pv e2e4')).toBeNull();
    expect(parseInfo('info depth 3 score points 10 pv e2e4')).toBeNull();
  });

  test('returns null for lines that are not info lines', () => {
    expect(parseInfo('bestmove e2e4 ponder e7e5')).toBeNull();
    expect(parseInfo('readyok')).toBeNull();
    expect(parseInfo('information depth 3 score cp 10 pv e2e4')).toBeNull();
    expect(parseInfo('')).toBeNull();
  });
});

describe('parseBestMove', () => {
  test('reads the move and leaves out the expected reply', () => {
    expect(parseBestMove('bestmove e2e4 ponder e7e5')).toEqual({ bestmove: 'e2e4' });
    expect(parseBestMove('bestmove a7a8q')).toEqual({ bestmove: 'a7a8q' });
    expect(parseBestMove('  bestmove g1f3  ')).toEqual({ bestmove: 'g1f3' });
  });

  test('a position with no legal move has no best move', () => {
    expect(parseBestMove('bestmove (none)')).toEqual({ bestmove: null });
    expect(parseBestMove('bestmove 0000')).toEqual({ bestmove: null });
    expect(parseBestMove('bestmove')).toEqual({ bestmove: null });
  });

  test('returns null for any other line', () => {
    expect(parseBestMove('info depth 12 score cp 34 pv e2e4')).toBeNull();
    expect(parseBestMove('bestmovee2e4')).toBeNull();
    expect(parseBestMove('')).toBeNull();
  });
});
