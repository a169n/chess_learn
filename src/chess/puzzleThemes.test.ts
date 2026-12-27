import { describe, expect, test } from 'vitest';
import * as chess from '@/chess';
import { PUZZLE_THEMES, isPuzzleTheme } from './puzzleThemes';

test("the themes are part of what '@/chess' offers", () => {
  expect(chess.PUZZLE_THEMES).toBe(PUZZLE_THEMES);
  expect(chess.isPuzzleTheme).toBe(isPuzzleTheme);
});

describe('PUZZLE_THEMES', () => {
  test('has 32 themes, each once', () => {
    expect(PUZZLE_THEMES).toHaveLength(32);
    expect(new Set(PUZZLE_THEMES).size).toBe(32);
  });

  test('names the themes as the Lichess puzzle database does', () => {
    // The puzzle files are built from that database by these names: a name that differs
    // by one letter finds no puzzles.
    expect([...PUZZLE_THEMES]).toEqual([
      'mateIn1',
      'mateIn2',
      'mateIn3',
      'fork',
      'pin',
      'skewer',
      'discoveredAttack',
      'doubleCheck',
      'hangingPiece',
      'trappedPiece',
      'deflection',
      'attraction',
      'sacrifice',
      'backRankMate',
      'smotheredMate',
      'promotion',
      'advancedPawn',
      'capturingDefender',
      'intermezzo',
      'xRayAttack',
      'quietMove',
      'defensiveMove',
      'zugzwang',
      'clearance',
      'interference',
      'exposedKing',
      'kingsideAttack',
      'endgame',
      'pawnEndgame',
      'rookEndgame',
      'opening',
      'middlegame',
    ]);
  });
});

describe('isPuzzleTheme', () => {
  test('knows the themes', () => {
    expect(isPuzzleTheme('fork')).toBe(true);
    expect(isPuzzleTheme('mateIn1')).toBe(true);
    expect(isPuzzleTheme('middlegame')).toBe(true);
  });

  test('refuses everything else', () => {
    expect(isPuzzleTheme('forks')).toBe(false);
    expect(isPuzzleTheme('Fork')).toBe(false);
    expect(isPuzzleTheme('matein1')).toBe(false);
    expect(isPuzzleTheme(' fork')).toBe(false);
    expect(isPuzzleTheme('')).toBe(false);
  });

  test('is not fooled by the names every object has', () => {
    expect(isPuzzleTheme('toString')).toBe(false);
    expect(isPuzzleTheme('constructor')).toBe(false);
    expect(isPuzzleTheme('length')).toBe(false);
  });
});
