import { describe, expect, test } from 'vitest';
import { positionsOf, stepOfKey } from './lookBack';
import { positionOf, solve, startPuzzle } from './solver';

const PUZZLE = {
  id: 'aaaaa',
  fen: '2r3k1/5ppp/8/8/8/8/4RPPP/4R1K1 b - - 0 1',
  moves: ['g8h8', 'e2e8', 'c8e8', 'e1e8'],
  rating: 800,
  themes: [],
};

describe('positionsOf', () => {
  test('begins before the opponent has moved and ends with the present', () => {
    const start = startPuzzle(PUZZLE);
    expect(positionsOf(start)).toEqual([{ fen: PUZZLE.fen, lastMove: null }]);
    const played = solve(start, { type: 'step' });
    const right = solve(played, { type: 'move', move: { from: 'e2', to: 'e8' } });
    const shown = positionsOf(right);
    expect(shown.map(({ lastMove }) => lastMove?.uci)).toEqual([undefined, 'g8h8', 'e2e8']);
    expect(shown.at(-1)!.fen).toBe(positionOf(right));
    // A wrong move stands on the board too.
    const wrong = solve(played, { type: 'move', move: { from: 'e2', to: 'e7' } });
    expect(positionsOf(wrong).map(({ lastMove }) => lastMove?.uci)).toEqual([
      undefined,
      'g8h8',
      'e2e7',
    ]);
    expect(positionsOf(wrong).at(-1)!.fen).toBe(positionOf(wrong));
  });
});

describe('stepOfKey', () => {
  function press(key: string, init: KeyboardEventInit = {}, html = '<p></p>'): -1 | 1 | null {
    document.body.innerHTML = html;
    let step: -1 | 1 | null = null;
    const listen = (event: KeyboardEvent) => {
      step = stepOfKey(event);
    };
    window.addEventListener('keydown', listen);
    const target = document.body.querySelector('[data-here]') ?? document.body.firstElementChild!;
    target.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true, ...init }));
    window.removeEventListener('keydown', listen);
    return step;
  }

  test('Left goes back and Right goes forward', () => {
    expect(press('ArrowLeft')).toBe(-1);
    expect(press('ArrowRight')).toBe(1);
    expect(press('ArrowUp')).toBeNull();
  });

  test('leaves alone what is meant for others', () => {
    expect(press('ArrowLeft', { altKey: true })).toBeNull();
    expect(press('ArrowLeft', { shiftKey: true })).toBeNull();
    expect(press('ArrowLeft', {}, '<input>')).toBeNull();
    expect(
      press('ArrowLeft', {}, '<div role="dialog"><button data-here></button></div>'),
    ).toBeNull();
    const used = new KeyboardEvent('keydown', { key: 'ArrowLeft', cancelable: true });
    used.preventDefault();
    expect(stepOfKey(used)).toBeNull();
  });
});
