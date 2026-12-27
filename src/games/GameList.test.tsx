import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { expect, test } from 'vitest';
import { AppShell } from '@/ui';
import { GameList, type GameItem } from './GameList';

const games = (from: number, to: number): GameItem[] =>
  Array.from({ length: to - from }, (_, i) => ({
    ...{ id: String(from + i), white: 'Learner', black: `Player${from + i}`, learner: 'w' },
    result: i % 2 ? '1-0' : '0-1',
  }));

function list(items: GameItem[]) {
  const nothing = () => undefined;
  return (
    <AppShell lang="en">
      <GameList
        games={items}
        label="Games"
        details={() => []}
        actions={{ main: 'review', onReview: nothing, onBoard: nothing }}
        older={<button>Older</button>}
      />
    </AppShell>
  );
}
const rows = () => screen.getAllByRole('listitem').length;
const more = () => screen.queryByRole('button', { name: 'Show more' });

test('older games that arrive are seen at once', () => {
  const { rerender } = render(list(games(0, 20)));
  expect(rows()).toBe(20);
  rerender(list(games(0, 40)));
  expect(rows()).toBe(40);
  expect(screen.getByRole('button', { name: 'Older' })).toBeVisible();
  // Also where the list ended in the middle of a page.
  rerender(list(games(0, 45)));
  rerender(list(games(0, 75)));
  expect(rows()).toBe(75);
});

test('a long list is shown a page at a time', async () => {
  render(list(games(0, 45)));
  expect(rows()).toBe(20);
  await userEvent.click(more()!);
  await userEvent.click(more()!);
  expect(rows()).toBe(45);
  expect(more()).toBeNull();
});
