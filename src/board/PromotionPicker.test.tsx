import { act, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type { ReactNode } from 'react';
import { afterEach, describe, expect, test, vi } from 'vitest';
import { getDict } from '@/i18n';
import { DEFAULT_SETTINGS, updateSettings } from '@/storage';
import { AppShell } from '@/ui';
import { PromotionPicker } from './PromotionPicker';

function renderInShell(ui: ReactNode, lang: 'en' | 'ru' = 'en') {
  return render(<AppShell lang={lang}>{ui}</AppShell>);
}

afterEach(() => {
  updateSettings(DEFAULT_SETTINGS);
  localStorage.clear();
});

describe('PromotionPicker', () => {
  const nothing = () => {};

  test('offers four pieces and cancel', () => {
    renderInShell(
      <PromotionPicker
        color="w"
        square="a8"
        orientation="white"
        onPick={nothing}
        onCancel={nothing}
      />,
    );

    const picker = screen.getByRole('dialog', { name: 'Promote to' });
    const buttons = within(picker).getAllByRole('button');
    // The queen comes first: it is the piece that is nearly always wanted.
    const names = ['Queen', 'Knight', 'Rook', 'Bishop', 'Cancel'];
    expect(buttons).toHaveLength(names.length);
    names.forEach((name, index) => expect(buttons[index]).toHaveAccessibleName(name));
  });

  test.each([
    ['Queen', 'q'],
    ['Knight', 'n'],
    ['Rook', 'r'],
    ['Bishop', 'b'],
  ])('reports the piece that was chosen: %s', async (name, piece) => {
    const onPick = vi.fn();
    const onCancel = vi.fn();
    renderInShell(
      <PromotionPicker
        color="w"
        square="a8"
        orientation="white"
        onPick={onPick}
        onCancel={onCancel}
      />,
    );

    await userEvent.click(screen.getByRole('button', { name }));

    expect(onPick).toHaveBeenCalledTimes(1);
    expect(onPick).toHaveBeenCalledWith(piece);
    expect(onCancel).not.toHaveBeenCalled();
  });

  test('cancels from its cancel button', async () => {
    const onPick = vi.fn();
    const onCancel = vi.fn();
    renderInShell(
      <PromotionPicker
        color="w"
        square="a8"
        orientation="white"
        onPick={onPick}
        onCancel={onCancel}
      />,
    );

    await userEvent.click(screen.getByRole('button', { name: 'Cancel' }));

    expect(onCancel).toHaveBeenCalledTimes(1);
    expect(onPick).not.toHaveBeenCalled();
  });

  test('cancels on Escape', async () => {
    const onCancel = vi.fn();
    renderInShell(
      <PromotionPicker
        color="w"
        square="a8"
        orientation="white"
        onPick={nothing}
        onCancel={onCancel}
      />,
    );

    await userEvent.keyboard('{Escape}');

    expect(onCancel).toHaveBeenCalledTimes(1);
  });

  test('cancels on a click beside it, on the board', async () => {
    const onPick = vi.fn();
    const onCancel = vi.fn();
    renderInShell(
      <PromotionPicker
        color="w"
        square="a8"
        orientation="white"
        onPick={onPick}
        onCancel={onCancel}
      />,
    );

    await userEvent.click(screen.getByTestId('promotion-backdrop'));

    expect(onCancel).toHaveBeenCalledTimes(1);
    expect(onPick).not.toHaveBeenCalled();
  });

  test('takes the focus, so that Enter alone promotes to a queen', async () => {
    const onPick = vi.fn();
    renderInShell(
      <PromotionPicker
        color="b"
        square="e1"
        orientation="white"
        onPick={onPick}
        onCancel={nothing}
      />,
    );

    expect(screen.getByRole('dialog')).toHaveFocus();
    await userEvent.keyboard('{Enter}');

    expect(onPick).toHaveBeenCalledTimes(1);
    expect(onPick).toHaveBeenCalledWith('q');
  });

  test('the Tab key goes through the pieces, and Enter chooses the one it is on', async () => {
    const onPick = vi.fn();
    renderInShell(
      <PromotionPicker
        color="w"
        square="a8"
        orientation="white"
        onPick={onPick}
        onCancel={nothing}
      />,
    );

    await userEvent.tab();
    expect(screen.getByRole('button', { name: 'Queen' })).toHaveFocus();
    await userEvent.tab();
    expect(screen.getByRole('button', { name: 'Knight' })).toHaveFocus();
    await userEvent.keyboard('{Enter}');

    // The knight, and not the queen as well.
    expect(onPick).toHaveBeenCalledTimes(1);
    expect(onPick).toHaveBeenCalledWith('n');
  });

  test('gives the focus back to where it was when it goes away', () => {
    const { rerender } = render(
      <AppShell lang="en">
        <button>Before</button>
      </AppShell>,
    );
    screen.getByRole('button', { name: 'Before' }).focus();

    rerender(
      <AppShell lang="en">
        <button>Before</button>
        <PromotionPicker
          color="w"
          square="a8"
          orientation="white"
          onPick={nothing}
          onCancel={nothing}
        />
      </AppShell>,
    );
    expect(screen.getByRole('dialog')).toHaveFocus();

    rerender(
      <AppShell lang="en">
        <button>Before</button>
      </AppShell>,
    );
    expect(screen.getByRole('button', { name: 'Before' })).toHaveFocus();
  });

  test('shows the pieces of the side that promotes, in the chosen piece set', () => {
    const { unmount } = renderInShell(
      <PromotionPicker
        color="b"
        square="e1"
        orientation="white"
        onPick={nothing}
        onCancel={nothing}
      />,
    );
    const pictures = () =>
      ['Queen', 'Knight', 'Rook', 'Bishop'].map((name) =>
        screen.getByRole('button', { name }).querySelector('img')?.getAttribute('src'),
      );
    expect(pictures()).toEqual([
      '/pieces/standard/bQ.svg',
      '/pieces/standard/bN.svg',
      '/pieces/standard/bR.svg',
      '/pieces/standard/bB.svg',
    ]);
    unmount();

    renderInShell(
      <PromotionPicker
        color="w"
        square="e8"
        orientation="white"
        onPick={nothing}
        onCancel={nothing}
      />,
    );
    expect(pictures()[0]).toBe('/pieces/standard/wQ.svg');
    act(() => updateSettings({ pieceSet: 'classic' }));
    // The classic set is drawn, not fetched.
    expect(screen.getByRole('button', { name: 'Queen' }).querySelector('svg')).not.toBeNull();
  });

  test('speaks Russian on a Russian page', () => {
    renderInShell(
      <PromotionPicker
        color="w"
        square="a8"
        orientation="white"
        onPick={nothing}
        onCancel={nothing}
      />,
      'ru',
    );
    const t = getDict('ru').board.promotion;

    const picker = screen.getByRole('dialog', { name: t.title });
    expect(t.title).toMatch(/[а-яё]/i);
    for (const name of [t.q, t.n, t.r, t.b, t.cancel]) {
      expect(name).toMatch(/[а-яё]/i);
      expect(within(picker).getByRole('button', { name })).toBeInTheDocument();
    }
    expect(t.q).toBe('Ферзь');
    expect(t.n).toBe('Конь');
    expect(t.r).toBe('Ладья');
    expect(t.b).toBe('Слон');
  });

  // Where the picker stands on the board: over the promotion square, towards the middle.
  test.each([
    // square, orientation, column from the left, the edge it hangs from
    ['a8', 'white', 0, 'top'],
    ['h8', 'white', 7, 'top'],
    ['c1', 'white', 2, 'bottom'],
    ['a8', 'black', 7, 'bottom'],
    ['c1', 'black', 5, 'top'],
  ] as const)(
    'on %s seen from the %s side it stands in column %i at the %s',
    (square, orientation, column, edge) => {
      renderInShell(
        <PromotionPicker
          color={square[1] === '8' ? 'w' : 'b'}
          square={square}
          orientation={orientation}
          onPick={nothing}
          onCancel={nothing}
        />,
      );

      const picker = screen.getByRole('dialog');
      expect(picker).toHaveAttribute('data-edge', edge);
      expect(picker.style.left).toBe(`${column * 12.5}%`);
    },
  );
});
