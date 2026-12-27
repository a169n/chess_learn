import { render, screen } from '@testing-library/react';
import { describe, expect, test } from 'vitest';
import type { Ending } from '@/chess';
import type { Lang } from '@/i18n/config';
import { AppShell } from '@/ui';
import { Board, type BoardProps } from './Board';

// The kings on g1 and h8: the black one stands in a corner of the board.
const FEN = '7k/8/8/8/8/8/8/6K1 w - - 0 1';

function renderBoard(ending: Ending | null, more: Partial<BoardProps> = {}, lang: Lang = 'en') {
  const { container } = render(
    <AppShell lang={lang}>
      <Board fen={FEN} ending={ending} {...more} />
    </AppShell>,
  );
  const mark = (square: string) => container.querySelector(`[data-square="${square}"] [data-sign]`);
  return {
    container,
    /** The sign on a square and what a screen reader calls it. */
    at: (square: string) => [
      mark(square)?.getAttribute('data-sign'),
      mark(square)?.getAttribute('aria-label'),
    ],
  };
}

describe('the marks at the end of a game', () => {
  test.each([
    ['checkmate', 'mate', 'Black is checkmated'],
    ['resigned', 'flag', 'Black resigned'],
    ['time', 'clock', 'Black ran out of time'],
    ['other', 'cross', 'Black lost'],
  ] as const)('White wins, %s', (reason, sign, name) => {
    const { at } = renderBoard({ winner: 'w', reason });
    expect(at('g1')).toEqual(['crown', 'White wins']);
    expect(at('h8')).toEqual([sign, name]);
  });

  test('the crown is Black’s when Black wins', () => {
    const { at } = renderBoard({ winner: 'b', reason: 'resigned' });
    expect(at('h8')).toEqual(['crown', 'Black wins']);
    expect(at('g1')).toEqual(['flag', 'White resigned']);
  });

  test.each([
    ['draw', 'Draw'],
    ['stalemate', 'Stalemate: a draw'],
  ] as const)('%s: a half at both kings', (reason, name) => {
    const { at } = renderBoard({ winner: null, reason });
    expect(at('g1')).toEqual(['half', name]);
    expect(at('h8')).toEqual(['half', name]);
  });

  test('speaks the language of the page', () => {
    renderBoard({ winner: 'w', reason: 'time' }, {}, 'kk');
    expect(screen.getByRole('img', { name: 'Ақтар жеңді' })).toBeInTheDocument();
    expect(screen.getByRole('img', { name: 'Қаралардың уақыты бітті' })).toBeInTheDocument();
  });

  test('there are none while the game goes on', () => {
    expect(renderBoard(null).container.querySelector('[data-sign]')).toBeNull();
  });

  test('stays on the board at its edges, whichever way it is turned', () => {
    const classes = (orientation: 'white' | 'black', square: string) => {
      const { container } = renderBoard({ winner: 'w', reason: 'time' }, { orientation });
      return container.querySelector(`[data-square="${square}"] [data-sign]`)!.parentElement!
        .className;
    };
    expect(classes('white', 'h8')).toMatch(/atRightEdge.*atTopEdge/);
    expect(classes('white', 'g1')).not.toMatch(/Edge/);
    expect(classes('black', 'h8')).not.toMatch(/Edge/);
    expect(classes('black', 'g1')).toMatch(/atTopEdge/);
    expect(classes('black', 'g1')).not.toMatch(/atRightEdge/);
  });

  test('a label on the square of the king gives way to it', () => {
    const { container } = renderBoard(
      { winner: 'w', reason: 'time' },
      { badges: { g1: 'best', a1: 'good' } },
    );
    expect(container.querySelector('[data-badge="best"]')!.className).toMatch(/besideEnd/);
    expect(container.querySelector('[data-badge="good"]')!.className).not.toMatch(/besideEnd/);
  });
});
