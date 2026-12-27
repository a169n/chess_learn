import { render, screen } from '@testing-library/react';
import { describe, expect, test } from 'vitest';
import type { Score } from '@/engine';
import { AppShell } from '@/ui';
import { EvalBar, type EvalBarProps } from './EvalBar';

function renderBar(props: Partial<EvalBarProps> = {}, lang: 'en' | 'ru' = 'en') {
  return render(
    <AppShell lang={lang}>
      <EvalBar score={null} {...props} />
    </AppShell>,
  );
}

const bar = () => screen.getByRole('img');

/** How much of the bar is white, in hundredths of its height. */
function whiteShare(): number {
  const part = bar().querySelector<HTMLElement>('[data-part="white"]');
  if (!part) throw new Error('the bar has no white part');
  expect(part.style.height).toMatch(/^[\d.]+%$/);
  return parseFloat(part.style.height);
}

const cp = (value: number): Score => ({ type: 'cp', value });
const mate = (value: number): Score => ({ type: 'mate', value });

describe('EvalBar', () => {
  test('shows +1.3 for 130 centipawns, with the white part taller than half', () => {
    renderBar({ score: cp(130) });

    expect(screen.getByText('+1.3')).toBeVisible();
    // White's chance of winning at +1.3 by the Lichess formula, worked out by hand.
    expect(whiteShare()).toBeCloseTo(61.74, 1);
  });

  test('shows M3 for a mate in three by White, and is white all over', () => {
    renderBar({ score: mate(3) });

    expect(screen.getByText('M3')).toBeVisible();
    expect(whiteShare()).toBe(100);
  });

  test('shows -M2 for a mate in two by Black, and has no white left', () => {
    renderBar({ score: mate(-2) });

    expect(screen.getByText('-M2')).toBeVisible();
    expect(whiteShare()).toBe(0);
  });

  test('is told apart from an equal position while there is no evaluation', () => {
    renderBar({ score: null });
    expect(bar()).toHaveAttribute('data-idle');
    expect(bar()).toHaveAccessibleName('Evaluation');
  });

  test.each([{ score: cp(0) }, { score: null, result: 'draw' as const }])(
    'is not idle with an evaluation or a result (%j)',
    (props) => {
      renderBar(props);
      expect(bar()).not.toHaveAttribute('data-idle');
    },
  );

  test('is half white for an equal position', () => {
    renderBar({ score: cp(0) });

    expect(screen.getByText('0.0')).toBeVisible();
    expect(whiteShare()).toBe(50);
  });

  test('the white part is shorter than half when Black is better', () => {
    renderBar({ score: cp(-250) });

    expect(screen.getByText('-2.5')).toBeVisible();
    expect(whiteShare()).toBeCloseTo(28.49, 1);
  });

  test('without a score it stands at the middle and shows no number', () => {
    renderBar({ score: null });

    expect(whiteShare()).toBe(50);
    expect(bar()).toHaveTextContent('');
  });

  test.each([
    [cp(130), 'white'],
    [cp(0), 'white'],
    [mate(1), 'white'],
    [cp(-10), 'black'],
    [mate(-4), 'black'],
  ] as const)('the number for %o stands in the part of %s', (score, side) => {
    renderBar({ score });

    expect(bar().querySelector('[data-side]')).toHaveAttribute('data-side', side);
  });

  test.each([
    [cp(130), '+1.3', false],
    [cp(-990), '-9.9', false],
    [mate(-9), '-M9', false],
    [cp(1240), '+12.4', true],
    [cp(-1000), '-10.0', true],
    [mate(-12), '-M12', true],
  ] as const)('the number for %o, %s, is marked as a long one: %s', (score, text, long) => {
    renderBar({ score });

    // The styles set a long number smaller, so that it fits the width of the bar.
    expect(screen.getByText(text).hasAttribute('data-long')).toBe(long);
  });

  test('White is at the bottom unless the board is turned round', () => {
    const { rerender } = renderBar({ score: cp(130) });
    expect(bar()).toHaveAttribute('data-orientation', 'white');

    rerender(
      <AppShell lang="en">
        <EvalBar score={cp(130)} orientation="black" />
      </AppShell>,
    );
    expect(bar()).toHaveAttribute('data-orientation', 'black');
    // Turning the board does not change who is better.
    expect(whiteShare()).toBeCloseTo(61.74, 1);
    expect(screen.getByText('+1.3')).toBeVisible();
  });

  test('tells screen readers what it is and what it shows', () => {
    const { rerender } = renderBar({ score: mate(-2) });
    expect(screen.getByRole('img', { name: 'Evaluation: -M2' })).toBeInTheDocument();

    rerender(
      <AppShell lang="en">
        <EvalBar score={null} />
      </AppShell>,
    );
    expect(screen.getByRole('img', { name: 'Evaluation' })).toBeInTheDocument();
  });

  test.each([
    ['white', '1-0', 100, 'white'],
    ['black', '0-1', 0, 'black'],
    ['draw', '½-½', 50, 'white'],
  ] as const)(
    'when the game is over and %s has it, the bar shows %s',
    (result, text, share, side) => {
      // The engine has nothing to say about a position without a move.
      renderBar({ score: null, result });

      expect(screen.getByText(text)).toBeVisible();
      expect(whiteShare()).toBe(share);
      expect(bar().querySelector('[data-side]')).toHaveAttribute('data-side', side);
      expect(screen.getByRole('img', { name: `Evaluation: ${text}` })).toBeInTheDocument();
    },
  );

  test('the result of a game that is over counts, not an evaluation that is still about', () => {
    renderBar({ score: mate(1), result: 'white' });

    expect(screen.getByText('1-0')).toBeVisible();
    expect(screen.queryByText('M1')).toBeNull();
    expect(whiteShare()).toBe(100);
  });

  test('is named in Russian on a Russian page', () => {
    renderBar({ score: cp(30) }, 'ru');

    expect(screen.getByRole('img', { name: 'Оценка: +0.3' })).toBeInTheDocument();
  });
});
