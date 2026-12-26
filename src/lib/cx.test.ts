import { expect, test } from 'vitest';
import { cx } from './cx';

test('joins class names with spaces', () => {
  expect(cx('button', 'primary')).toBe('button primary');
});

test('leaves out everything that is not a class name', () => {
  const active = false as boolean;
  expect(cx('tab', active && 'active', undefined, null, '', 'wide')).toBe('tab wide');
});

test('gives an empty string when there is nothing to join', () => {
  expect(cx()).toBe('');
  expect(cx(false, undefined)).toBe('');
});
