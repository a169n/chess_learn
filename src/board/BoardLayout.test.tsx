import { render, screen, within } from '@testing-library/react';
import { afterEach, describe, expect, test, vi } from 'vitest';
import { BoardLayout } from './BoardLayout';

afterEach(() => {
  vi.restoreAllMocks();
});

describe('BoardLayout', () => {
  test('puts the board where every board test looks for it, and the panel beside it', () => {
    render(<BoardLayout board={<p>the board</p>} side={<p>the panel</p>} />);

    expect(within(screen.getByTestId('board')).getByText('the board')).toBeInTheDocument();
    expect(within(screen.getByTestId('board-side')).getByText('the panel')).toBeInTheDocument();
    expect(screen.getByTestId('board')).not.toContainElement(screen.getByText('the panel'));
    expect(screen.getByTestId('board-side')).not.toContainElement(screen.getByText('the board'));
  });

  test('shows what goes above and below the board, in that order round it', () => {
    render(
      <BoardLayout
        board={<p>the board</p>}
        side={<p>the panel</p>}
        above={<p>the opponent</p>}
        below={<p>the learner</p>}
      />,
    );

    expect(within(screen.getByTestId('board-above')).getByText('the opponent')).toBeVisible();
    expect(within(screen.getByTestId('board-below')).getByText('the learner')).toBeVisible();
    const texts = ['the opponent', 'the board', 'the learner', 'the panel'].map((text) =>
      screen.getByText(text),
    );
    for (let i = 1; i < texts.length; i++) {
      // Each comes after the one before it in the document, which is the reading order.
      expect(
        texts[i - 1].compareDocumentPosition(texts[i]) & Node.DOCUMENT_POSITION_FOLLOWING,
      ).toBeTruthy();
    }
  });

  test('has an evaluation bar only when it is given one', () => {
    const { rerender } = render(<BoardLayout board={<p>the board</p>} side={<p>the panel</p>} />);
    expect(screen.queryByTestId('board-eval')).toBeNull();
    // Nor has it bars that it was not given.
    expect(screen.queryByTestId('board-above')).toBeNull();
    expect(screen.queryByTestId('board-below')).toBeNull();

    rerender(
      <BoardLayout board={<p>the board</p>} side={<p>the panel</p>} evalBar={<p>+0.3</p>} />,
    );
    expect(within(screen.getByTestId('board-eval')).getByText('+0.3')).toBeInTheDocument();
    expect(screen.getByTestId('board')).not.toContainElement(screen.getByText('+0.3'));
  });

  test('tells its styles how much room the bars above and below the board take', () => {
    // happy-dom lays nothing out: give the two bars a height.
    vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockImplementation(function (
      this: HTMLElement,
    ) {
      const height =
        this.textContent === 'the opponent' ? 40.5 : this.textContent === 'the learner' ? 48 : 0;
      return { x: 0, y: 0, top: 0, left: 0, right: 0, bottom: height, width: 0, height } as DOMRect;
    });

    const { container, rerender } = render(
      <BoardLayout
        board={<p>the board</p>}
        side={<p>the panel</p>}
        above={<p>the opponent</p>}
        below={<p>the learner</p>}
      />,
    );
    const layout = container.firstElementChild as HTMLElement;
    // 40.5 + 48, rounded up to whole pixels.
    expect(layout.style.getPropertyValue('--board-chrome')).toBe('89px');

    rerender(
      <BoardLayout board={<p>the board</p>} side={<p>the panel</p>} below={<p>the learner</p>} />,
    );
    expect(layout.style.getPropertyValue('--board-chrome')).toBe('48px');

    rerender(<BoardLayout board={<p>the board</p>} side={<p>the panel</p>} />);
    expect(layout.style.getPropertyValue('--board-chrome')).toBe('0px');
  });
});
