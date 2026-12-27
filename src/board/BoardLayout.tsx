// The one layout of every screen with a board, so that they all look alike: the board
// with a bar above and below it, an evaluation bar at its left and a panel beside it.
import { useEffectEvent, useLayoutEffect, useRef, type ReactNode } from 'react';
import { cx } from '@/lib/cx';
import styles from './BoardLayout.module.css';
import { keepBoardInView } from './startOfScreen';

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
  /**
   * A phone that was held sideways has been turned upright, and the page stands where it stood
   * before. A screen that has gone on meanwhile can bring what it now shows into view.
   */
  onUpright?: () => void;
}

/**
 * From 900 px wide the board and the panel stand side by side: the board as large as fits
 * in the window without scrolling, up to 720 px and never less than 280 px, and the panel
 * 380 px wide and as tall as the board with its bars. A panel with more in it than that
 * scrolls inside; give the part that should scroll `flex: 1; min-height: 0; overflow: auto`,
 * and what stands above and below it stays in view.
 *
 * In a low window (a phone held sideways, see sideBySide.ts) they stand side by side as well.
 * There the board is as tall as the window, which begins with it (startOfScreen.ts): the page
 * is scrolled past what stands above. The bars above and below the board move to the panel,
 * one at each end of it.
 *
 * In a narrower window the board takes the full width, from edge to edge of a phone, and
 * the panel follows under it at its own height.
 *
 * Whatever stands above the layout on the page (the header, the title of a lesson, a
 * notice) takes its height from the board: the layout finds out how far down the page it
 * begins and fits the board into what is left of the window. Nothing has to be told to
 * it. What stands below it is not reckoned with: put there what may be scrolled to.
 *
 * A screen whose evaluation bar comes and goes should keep the bar's place: an
 * `<EvalBar score={null} />` while there is nothing to show stands at the middle with no
 * number. Without it the board changes its size, or its place, each time the bar does.
 */
export function BoardLayout({ board, side, evalBar, above, below, onUpright }: BoardLayoutProps) {
  const layout = useRef<HTMLDivElement>(null);
  const aboveBar = useRef<HTMLDivElement>(null);
  const belowBar = useRef<HTMLDivElement>(null);
  const hasAbove = above != null;
  const hasBelow = below != null;

  // The height left for the board is the window less what stands above the layout and
  // less the bars above and below the board. Only the browser knows how tall those turn
  // out, so they are measured and handed to the styles, again whenever they change.
  useLayoutEffect(() => {
    const element = layout.current;
    if (!element) return;
    const bars = [aboveBar.current, belowBar.current].filter((bar) => bar !== null);
    const measure = () => {
      const height = bars.reduce((sum, bar) => sum + bar.getBoundingClientRect().height, 0);
      element.style.setProperty('--board-chrome', `${Math.ceil(height)}px`);
      // From the top of the page, not of the window: scrolling must not change it.
      const top = element.getBoundingClientRect().top + window.scrollY;
      element.style.setProperty('--board-top', `${Math.max(0, Math.round(top))}px`);
    };
    measure();

    // Later changes are measured with the next frame, not at the moment they are seen:
    // a size that is set while the browser reports sizes makes it report in circles.
    let frame = 0;
    const measureSoon = () => {
      frame ||= requestAnimationFrame(() => {
        frame = 0;
        measure();
      });
    };
    // A window that changes can move the layout without changing the size of anything
    // that is watched below: where a space on the page depends on the width, say.
    window.addEventListener('resize', measureSoon);
    const observer = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(measureSoon);
    if (observer) {
      for (const bar of bars) observer.observe(bar);
      // Where the layout begins depends on everything before it on the page: on what
      // stands before it and before each box it stands in, and, for something that is
      // put in later, on those boxes themselves.
      for (
        let box: Element | null = element;
        box && box !== document.documentElement;
        box = box.parentElement
      ) {
        if (box !== element) observer.observe(box);
        for (
          let before = box.previousElementSibling;
          before;
          before = before.previousElementSibling
        ) {
          observer.observe(before);
        }
      }
    }
    return () => {
      window.removeEventListener('resize', measureSoon);
      observer?.disconnect();
      cancelAnimationFrame(frame);
    };
  }, [hasAbove, hasBelow]);

  const turned = useEffectEvent(() => onUpright?.());
  useLayoutEffect(() => keepBoardInView(() => turned()), []);

  return (
    <div
      className={cx(styles.layout, evalBar != null && styles.hasEval)}
      ref={layout}
      data-board-layout
      data-testid="board-layout"
    >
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
