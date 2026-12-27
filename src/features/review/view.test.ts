// @vitest-environment node
import { describe, expect, test } from 'vitest';
import { classifyGame } from '@/review';
import { evalsFor, gameOf, win } from '@/review/testing';
import { betterLine, boardView, hasAnswer, graphPoints, plyAt } from './view';

// 1. e4 e5 2. Nf3 Qg5 3. Nxg5: Black's second move loses the queen.
const game = gameOf('1. e4 e5 2. Nf3 Qg5 3. Nxg5');
const evals = evalsFor(game, {
  0: [[win(52), 'e2e4 e7e5']],
  1: [[win(52), 'e7e5 g1f3']],
  2: [[win(52), 'g1f3 b8c6']],
  3: [[win(53), 'b8c6 f1b5 a7a6']],
  4: [[win(95), 'f3g5 d7d5']],
  5: [[win(95), 'd7d5 d2d4']],
});
const review = classifyGame(game, evals, null);
const error = review.moves[3];

test('the game used here has its blunder where it is expected', () => {
  expect(error.label).toBe('blunder');
});

test('only an error has an answer to look for: of any other move the better one is named', () => {
  expect(hasAnswer(error)).toBe(true);
  expect(hasAnswer({ ...error, label: 'good' })).toBe(false);
  expect(hasAnswer({ ...error, best: null })).toBe(false);
});

describe('boardView of the game', () => {
  test('before the first move there is nothing but the position', () => {
    expect(boardView(review, -1, { kind: 'game' })).toMatchObject({
      fen: game.startFen,
      lastMove: null,
      badges: {},
      arrows: [],
      movable: 'none',
      score: win(52),
      result: undefined,
    });
  });

  test('a good move has its badge and no arrow', () => {
    const view = boardView(review, 0, { kind: 'game' });
    expect(view.fen).toBe(game.moves[0].fen);
    expect(view.lastMove).toEqual({ from: 'e2', to: 'e4' });
    expect(view.badges).toEqual({ e4: 'best' });
    expect(view.arrows).toEqual([]);
  });

  test('an error has an arrow for the better move as well', () => {
    const view = boardView(review, 3, { kind: 'game' });
    expect(view.badges).toEqual({ g5: 'blunder' });
    expect(view.arrows).toEqual([{ from: 'b8', to: 'c6', tone: 'best' }]);
    expect(view.score).toEqual(win(95));
    // Unless the learner is to look for it.
    expect(boardView(review, 3, { kind: 'game' }, true)).toEqual({ ...view, arrows: [] });
  });
});

describe('boardView of the better line', () => {
  const line = betterLine(error);

  test('the line is played from the position before the move', () => {
    expect(line.map((move) => move.san)).toEqual(['Nc6', 'Bb5', 'a6']);
    const start = boardView(review, 3, { kind: 'line', line, at: 0, playing: true });
    expect(start).toMatchObject({
      fen: error.fenBefore,
      lastMove: { from: 'g1', to: 'f3' },
      badges: {},
      arrows: [],
      movable: 'none',
      score: win(53),
    });
    const second = boardView(review, 3, { kind: 'line', line, at: 2, playing: true });
    expect(second.fen).toBe(line[1].fen);
    expect(second.lastMove).toEqual({ from: 'f1', to: 'b5' });
  });
});

describe('boardView of a try', () => {
  test('waiting: the position before the move, for the side that made it, with no hint', () => {
    expect(boardView(review, 3, { kind: 'try', phase: 'waiting' })).toMatchObject({
      fen: error.fenBefore,
      movable: 'black',
      badges: {},
      arrows: [],
      score: win(53),
    });
  });

  test('a judged try stands on the board and cannot be moved', () => {
    const [move] = betterLine(error);
    const result = {
      move,
      accepted: true,
      isBest: true,
      winAfter: 47,
      score: null,
      reply: null,
      loss: 0,
    };
    const view = boardView(review, 3, { kind: 'try', phase: 'judged', move, result });
    expect(view.fen).toBe(move.fen);
    expect(view.movable).toBe('none');
    expect(view.tones).toEqual({ c6: 'correct' });
    expect(view.score).toEqual(win(53)); // The best move keeps the evaluation.
    const wrong = { ...result, accepted: false, isBest: false, score: win(90) };
    expect(
      boardView(review, 3, { kind: 'try', phase: 'judged', move, result: wrong }).score,
    ).toEqual(win(90));
    expect(
      boardView(review, 3, { kind: 'try', phase: 'judged', move, result: wrong }).tones,
    ).toEqual({ c6: 'wrong' });
  });
});

test('where the game is over the bar shows the result', () => {
  const mated = gameOf('1. f3 e5 2. g4 Qh4#');
  const done = classifyGame(mated, evalsFor(mated, { 0: [[win(50), '']] }), null);
  expect(boardView(done, 3, { kind: 'game' })).toMatchObject({ score: null, result: 'black' });
});

describe('the graph', () => {
  test('has a point for each position, with the error on it', () => {
    const points = graphPoints(review);
    expect(points.map((point) => Math.round(point.white))).toEqual([52, 52, 52, 53, 95, 95]);
    expect(points[0].x).toBe(0);
    expect(points[5].x).toBe(100);
    expect(points.map((point) => point.error)).toEqual([null, null, null, null, 'blunder', null]);
    expect(points.some((point) => point.isBrilliant)).toBe(false);
  });

  test('a place on it is the nearest position', () => {
    expect(plyAt(0, 5)).toBe(0);
    expect(plyAt(0.29, 5)).toBe(1);
    expect(plyAt(0.31, 5)).toBe(2);
    expect(plyAt(1.4, 5)).toBe(5);
    expect(plyAt(-1, 5)).toBe(0);
  });
});
