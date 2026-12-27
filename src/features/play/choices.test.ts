import { afterEach, describe, expect, test, vi } from 'vitest';
import { DEFAULT_CHOICES, loadChoices, saveChoices, sideFor } from './choices';

afterEach(() => localStorage.clear());

describe('the last choices', () => {
  test('are level 1, White and no evaluation bar at first', () => {
    expect(loadChoices()).toEqual({ level: 1, color: 'white', evalBar: false });
  });

  test('come back as they were saved', () => {
    saveChoices({ level: 5, color: 'random', evalBar: true });
    expect(JSON.parse(localStorage.getItem('cl.play.v1')!)).toEqual({
      level: 5,
      color: 'random',
      evalBar: true,
    });
    expect(loadChoices()).toEqual({ level: 5, color: 'random', evalBar: true });
  });

  test('take the default for whatever is not right', () => {
    localStorage.setItem('cl.play.v1', '{"level":12,"color":"black","evalBar":"yes"}');
    expect(loadChoices()).toEqual({ level: 1, color: 'black', evalBar: false });
    localStorage.setItem('cl.play.v1', 'rubbish');
    expect(loadChoices()).toEqual(DEFAULT_CHOICES);
    localStorage.setItem('cl.play.v1', 'null');
    expect(loadChoices()).toEqual(DEFAULT_CHOICES);
  });

  test('do without storage', () => {
    const get = vi.spyOn(localStorage, 'getItem').mockImplementation(() => {
      throw new Error('blocked');
    });
    const set = vi.spyOn(localStorage, 'setItem').mockImplementation(() => {
      throw new Error('blocked');
    });
    expect(() => saveChoices({ level: 5, color: 'white', evalBar: true })).not.toThrow();
    expect(loadChoices()).toEqual(DEFAULT_CHOICES);
    get.mockRestore();
    set.mockRestore();
  });
});

describe('sideFor', () => {
  test('is the side that was chosen, or either one at random', () => {
    expect(sideFor('white', () => 0.9)).toBe('white');
    expect(sideFor('black', () => 0.1)).toBe('black');
    expect(sideFor('random', () => 0.49)).toBe('white');
    expect(sideFor('random', () => 0.5)).toBe('black');
  });
});
