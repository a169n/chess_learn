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
 * Keeps a board that has just come, or whose window was turned, in view in a low window. A
 * window that is turned back stands where it stood before, or at the top of the page where
 * the board came sideways; `onUpright` is called then, for a screen that has gone on meanwhile
 * and knows a better place. Returns what ends all that.
 */
export function keepBoardInView(onUpright?: () => void): () => void {
  const query = window.matchMedia?.(LOW_WINDOW);
  if (!query) return () => {};
  // A page that is loaded again may stand further down already: there it was left.
  if (query.matches && window.scrollY < topOfBoard()) scrollToStart();

  let low = query.matches;
  /** Where the page stood upright. */
  let upright = low ? 0 : window.scrollY;
  /** Sideways the visitor has gone on to what stands below the board. */
  let isPast = false;
  /** From the turn until the page has been brought to its place. */
  let frame = 0;

  const onScroll = () => {
    // A page that is laid out anew moves by itself as well: that is nobody's choice.
    if (frame || query.matches !== low) return;
    if (low) isPast = window.scrollY > topOfBoard() + 1;
    else upright = window.scrollY;
  };
  const onTurn = () => {
    cancelAnimationFrame(frame);
    low = query.matches;
    // The new layout has its measures with the next frame.
    frame = requestAnimationFrame(() => {
      frame = 0;
      if (low) {
        isPast = false;
        scrollToStart();
      } else if (!isPast) {
        window.scrollTo(0, upright);
        onUpright?.();
      }
    });
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  query.addEventListener('change', onTurn);
  return () => {
    window.removeEventListener('scroll', onScroll);
    query.removeEventListener('change', onTurn);
    cancelAnimationFrame(frame);
  };
}
