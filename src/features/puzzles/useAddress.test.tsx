import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, expect, test } from 'vitest';
import { follow, useAddress } from './useAddress';

afterEach(() => window.history.replaceState(null, '', '/'));

function Links() {
  const { source } = useAddress();
  return (
    <>
      <p>{source}</p>
      <a href="/en/puzzles/?theme=fork" onClick={follow}>
        Fork
      </a>
    </>
  );
}

test('a link changes the address, and once it is open adds nothing to the history', async () => {
  window.history.replaceState(null, '', '/en/puzzles/');
  render(<Links />);
  const before = window.history.length;
  await userEvent.click(screen.getByRole('link'));
  expect(screen.getByText('fork')).toBeInTheDocument();
  expect(window.history.length).toBe(before + 1);
  await userEvent.click(screen.getByRole('link'));
  expect(window.location.search).toBe('?theme=fork');
  expect(window.history.length).toBe(before + 1);
});

test('a link to another page is left to the browser', async () => {
  window.history.replaceState(null, '', '/en/puzzles/day/');
  render(<Links />);
  const before = window.history.length;
  const clicked = new MouseEvent('click', { bubbles: true, cancelable: true });
  screen.getByRole('link').addEventListener('click', (event) => {
    expect(event.defaultPrevented).toBe(false);
    event.preventDefault(); // The page of the tests has nowhere to go.
  });
  screen.getByRole('link').dispatchEvent(clicked);
  expect(window.history.length).toBe(before);
});
