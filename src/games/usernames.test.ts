import { beforeEach, expect, test, vi } from 'vitest';
import { lastUsername, rememberUsername } from './usernames';

beforeEach(() => localStorage.clear());

test('each site has its own last name', () => {
  expect(lastUsername('lichess')).toBe('');
  rememberUsername('lichess', 'anna');
  rememberUsername('chesscom', 'boris');
  expect(lastUsername('lichess')).toBe('anna');
  expect(lastUsername('chesscom')).toBe('boris');
});

test('what cannot be read or written is no error', () => {
  localStorage.setItem('cl.review.usernames.v1', '{"lichess":5');
  expect(lastUsername('lichess')).toBe('');
  localStorage.setItem('cl.review.usernames.v1', '{"lichess":5}');
  expect(lastUsername('lichess')).toBe('');
  const full = vi.spyOn(localStorage, 'setItem').mockImplementation(() => {
    throw new DOMException('full', 'QuotaExceededError');
  });
  expect(() => rememberUsername('lichess', 'anna')).not.toThrow();
  full.mockRestore();
});
