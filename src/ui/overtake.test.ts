import { afterEach, expect, test, vi } from 'vitest';
import { overtake, untilOvertaken } from './overtake';

afterEach(overtake);

test.each([
  ['a press', () => window.dispatchEvent(new Event('pointerdown'))],
  ['a key', () => window.dispatchEvent(new Event('keydown'))],
  ['what happens next', overtake],
])('%s ends all that is on its way, once', (_, happens) => {
  const ends = [vi.fn(), vi.fn()];
  for (const end of ends) untilOvertaken(end);
  happens();
  happens();
  for (const end of ends) expect(end).toHaveBeenCalledOnce();
});

test('what is over by itself hears of no press', () => {
  const end = vi.fn();
  const other = vi.fn();
  const forget = untilOvertaken(end);
  untilOvertaken(other);
  forget();
  window.dispatchEvent(new Event('pointerdown'));
  expect(end).not.toHaveBeenCalled();
  expect(other).toHaveBeenCalledOnce();
});
