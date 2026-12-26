// The one layout of every screen with a board, so that they all look alike: the board
// with a bar above and below it, an evaluation bar at its left and a panel beside it.
import { useLayoutEffect, useRef, type ReactNode } from 'react';
import { cx } from '@/lib/cx';
import styles from './BoardLayout.module.css';

export interface BoardLayoutProps {
  /** The `<Board>`. It ends up inside `[data-testid="board"]`, where the end-to-end tests look for it. */
  board: ReactNode;
  /** The panel: the move list, the buttons, the text of a lesson. It is `[data-testid="board-side"]`. */
  side: ReactNode;
  /** An evaluation bar at the left of the board, as tall as the board, in `[data-testid="board-eval"]`. */
  evalBar?: ReactNode;
  /** A bar above the board: the player at the top. It is `[data-testid="board-above"]`. */
  above?: ReactNode;
  /** A bar below the board: the player at the bottom. It is `[data-testid="board-below"]`. */
  below?: ReactNode;
}

/**
 * From 900 px wide the board and the panel stand side by side: the board as large as fits
 * in the window under the header without scrolling, up to 720 px, and the panel 380 px
 * wide and as tall as the board with its bars. A panel with more in it than that scrolls
 * inside; give the part that should scroll `flex: 1; min-height: 0; overflow: auto`, and
 * what stands above and below it stays in view.
 *
 * In a narrower window the board takes the full width, from edge to edge of a phone, and
 * the panel follows under it at its own height.
 *
 * The layout expects to be the first thing in `<main>`: it reckons with the header above
 * it and with nothing else.
 */
export function BoardLayout({ board, side, evalBar, above, below }: BoardLayoutProps) {
  const layout = useRef<HTMLDivElement>(null);
  const aboveBar = useRef<HTMLDivElement>(null);
  const belowBar = useRef<HTMLDivElement>(null);
  const hasAbove = above != null;
  const hasBelow = below != null;

  // The height left for the board is the window less the bars above and below it. Only
  // the browser knows how tall those turn out, so their height is measured and handed to
  // the styles, again whenever it changes.
  useLayoutEffect(() => {
    const element = layout.current;
    if (!element) return;
    const bars = [aboveBar.current, belowBar.current].filter((bar) => bar !== null);
    const measure = () => {
      const height = bars.reduce((sum, bar) => sum + bar.getBoundingClientRect().height, 0);
      element.style.setProperty('--board-chrome', `${Math.ceil(height)}px`);
    };
    measure();
    if (typeof ResizeObserver === 'undefined') return;
    const observer = new ResizeObserver(measure);
    for (const bar of bars) observer.observe(bar);
    return () => observer.disconnect();
  }, [hasAbove, hasBelow]);

  return (
    <div className={styles.layout} ref={layout}>
      <div className={cx(styles.stage, evalBar != null && styles.withEval)}>
        {hasAbove && (
          <div className={styles.above} ref={aboveBar} data-testid="board-above">
            {above}
          </div>
        )}
        {evalBar != null && (
          <div className={styles.eval} data-testid="board-eval">
            {evalBar}
          </div>
        )}
        <div className={styles.board} data-testid="board">
          {board}
        </div>
        {hasBelow && (
          <div className={styles.below} ref={belowBar} data-testid="board-below">
            {below}
          </div>
        )}
      </div>
      <div className={styles.side} data-testid="board-side">
        <div className={styles.panel}>{side}</div>
      </div>
    </div>
  );
}
