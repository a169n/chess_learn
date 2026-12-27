import { describe, expect, test } from 'vitest';
import { nextSquare } from './squares';

describe('nextSquare', () => {
  test('goes one square in the direction of the arrow, as the board is seen', () => {
    expect(nextSquare('e4', 'ArrowUp', 'white')).toBe('e5');
    expect(nextSquare('e4', 'ArrowRight', 'white')).toBe('f4');
    expect(nextSquare('e4', 'ArrowUp', 'black')).toBe('e3');
    expect(nextSquare('e4', 'ArrowRight', 'black')).toBe('d4');
  });

  test('stays on the board', () => {
    expect(nextSquare('a1', 'ArrowLeft', 'white')).toBe('a1');
    expect(nextSquare('a1', 'ArrowDown', 'white')).toBe('a1');
    expect(nextSquare('a1', 'ArrowUp', 'black')).toBe('a1');
    expect(nextSquare('h8', 'ArrowRight', 'white')).toBe('h8');
  });

  test('is null for any other key', () => {
    expect(nextSquare('e4', 'Tab', 'white')).toBeNull();
  });
});
