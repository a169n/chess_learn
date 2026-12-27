import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { DEFAULT_SETTINGS, updateSettings } from '@/storage/settings';
import { EASE, eased, moves, play, watchMoves } from './motion';

let element: HTMLElement;
let animate: ReturnType<typeof vi.fn>;
beforeEach(() => {
  updateSettings(DEFAULT_SETTINGS);
  element = document.createElement('div');
  animate = vi.fn(() => ({}));
  element.animate = animate as unknown as typeof element.animate;
});
afterEach(() => {
  vi.restoreAllMocks();
  updateSettings(DEFAULT_SETTINGS);
});

const FRAMES = [{ opacity: 0 }, { opacity: 1 }];

it('plays on an element', () => {
  expect(moves()).toBe(true);
  expect(play(element, FRAMES, { duration: 100 })).not.toBeNull();
  expect(animate).toHaveBeenCalledOnce();
  expect(play(null, FRAMES, { duration: 100 })).toBeNull();
});

it('plays nothing with the movement of the pieces switched off, and says when that changes', () => {
  const heard = vi.fn();
  const stop = watchMoves(heard);
  updateSettings({ animation: 'off' });
  expect(heard).toHaveBeenCalledOnce();
  expect(moves()).toBe(false);
  expect(play(element, FRAMES, { duration: 100 })).toBeNull();
  expect(animate).not.toHaveBeenCalled();
  stop();
  updateSettings({ animation: 'fast' });
  expect(heard).toHaveBeenCalledOnce();
});

it('plays nothing for who asks for less motion, nor in a hidden tab', () => {
  const calm = vi.spyOn(window, 'matchMedia').mockReturnValue({ matches: true } as MediaQueryList);
  expect(play(element, FRAMES, { duration: 100 })).toBeNull();
  calm.mockRestore();
  vi.spyOn(document, 'visibilityState', 'get').mockReturnValue('hidden');
  expect(play(element, FRAMES, { duration: 100 })).toBeNull();
});

it('settles at each frame, unless it flies past them', () => {
  const three = [{ opacity: 0 }, { opacity: 1, easing: 'ease-in' }, { opacity: 0 }];
  expect(eased(FRAMES)[0].easing).toBe(EASE.settle);
  expect(eased(three).map(({ easing }) => easing)).toEqual([EASE.both, 'ease-in', EASE.both]);
  expect(eased(three, undefined, 'ease-out')[0].easing).toBe('linear');
});
