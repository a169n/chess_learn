// Where a screen with a board begins. In a low window (a phone held sideways) the board takes
// the whole height: the page is scrolled to it, past the header of the site and the title of a
// lesson, which are found again by scrolling up. In any other window it is the top of the page.
import { LOW_WINDOW } from './sideBySide';

/** How far down the page the board begins, in px, with what is told above it. */
function topOfBoard(): number {
  const layout = document.querySelector('[data-board-layout]');
  if (!layout) return 0;
  // Something that has just gone wrong is told above the board: that is seen first.
  const before = layout.previousElementSibling;
  const first = before?.matches('[role="alert"]') ? before : layout;
  return Math.max(0, Math.round(first.getBoundingClientRect().top + window.scrollY));
}

const isLow = () => window.matchMedia?.(LOW_WINDOW).matches ?? false;

/** Another view begins: brings its beginning to the top of the window. */
export function scrollToStart(): void {
  window.scrollTo(0, isLow() ? topOfBoard() : 0);
}

/**
 * Keeps a board that has just come, or whose window was turned, in view in a low window.
 * Returns what ends that.
 */
export function keepBoardInView(): () => void {
  const query = window.matchMedia?.(LOW_WINDOW);
  if (!query) return () => {};
  // A page that is loaded again may stand further down already: there it was left.
  if (query.matches && window.scrollY < topOfBoard()) scrollToStart();

  let frame = 0;
  const onTurn = () => {
    cancelAnimationFrame(frame);
    // The new layout has its measures with the next frame. Turned back, the page begins at its
    // top again, unless the visitor had gone on to what stands below the board.
    frame = requestAnimationFrame(() => {
      if (query.matches || window.scrollY <= topOfBoard() + 1) scrollToStart();
    });
  };
  query.addEventListener('change', onTurn);
  return () => {
    query.removeEventListener('change', onTurn);
    cancelAnimationFrame(frame);
  };
}
