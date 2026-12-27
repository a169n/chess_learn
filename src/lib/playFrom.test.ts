import { expect, test } from 'vitest';
import { playFromPath, readPlayFrom } from './playFrom';

test('the moves go through the address and come back', () => {
  const from = { moves: ['e2e4', 'e7e5', 'a7a8q'], side: 'black' as const };
  const path = playFromPath('ru', from);
  expect(path).toBe('/ru/play/?moves=e2e4.e7e5.a7a8q&side=black');
  expect(readPlayFrom(path.slice(path.indexOf('?')))).toEqual(from);
});

test.each(['', '?moves=', '?moves=e4', '?moves=e2e4.x', '?side=black'])(
  'nothing in "%s"',
  (search) => {
    expect(readPlayFrom(search)).toBeNull();
  },
);
