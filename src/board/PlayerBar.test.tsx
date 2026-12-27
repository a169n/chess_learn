import { render, screen } from '@testing-library/react';
import { describe, expect, test } from 'vitest';
import { AppShell } from '@/ui';
import { PlayerBar, type PlayerBarProps } from './PlayerBar';

function renderBar(props: Partial<PlayerBarProps> = {}, lang: 'en' | 'ru' = 'en') {
  return render(
    <AppShell lang={lang}>
      <PlayerBar name="Anna" color="white" {...props} />
    </AppShell>,
  );
}

describe('PlayerBar', () => {
  test('shows the name of the player', () => {
    renderBar({ name: 'Computer (level 3)' });

    expect(screen.getByText('Computer (level 3)')).toBeVisible();
  });

  test('shows +3 when the player is three points of material ahead', () => {
    renderBar({ advantage: 3 });

    expect(screen.getByText('+3')).toBeVisible();
  });

  test.each([0, -3, undefined])('shows no advantage when it is %s', (advantage) => {
    renderBar({ advantage });

    expect(screen.queryByText(/\+|-|\d/)).toBeNull();
  });

  test('says in words what the number means, for screen readers', () => {
    renderBar({ advantage: 9 });

    expect(screen.getByText('Material advantage: 9')).toBeInTheDocument();
  });

  test.each([
    ['white', 'White'],
    ['black', 'Black'],
  ] as const)('a %s player has a chip named %s', (color, name) => {
    renderBar({ color });

    expect(screen.getByRole('img', { name })).toBeInTheDocument();
    expect(screen.getAllByRole('img')).toHaveLength(1);
  });

  test('says whose move it is only for the player to move', () => {
    const { rerender } = renderBar({ active: true });
    expect(screen.getByText('to move')).toBeInTheDocument();

    rerender(
      <AppShell lang="en">
        <PlayerBar name="Anna" color="white" active={false} />
      </AppShell>,
    );
    expect(screen.queryByText('to move')).toBeNull();
  });

  test('is not the player to move unless told so', () => {
    renderBar();

    expect(screen.queryByText('to move')).toBeNull();
  });

  test('speaks Russian on a Russian page', () => {
    renderBar({ color: 'black', advantage: 2, active: true }, 'ru');

    expect(screen.getByRole('img', { name: 'Чёрные' })).toBeInTheDocument();
    expect(screen.getByText('Материальный перевес: 2')).toBeInTheDocument();
    expect(screen.getByText('очередь хода')).toBeInTheDocument();
  });
});
