// Where the page stands on a phone. There the board is as wide as the window and the text of
// the step follows under it, so on many phones not all of it fits under the header of the
// site. The page is then scrolled, as little as it takes, and never past the top of the
// board. From 900 px wide (BoardLayout) everything is in view and nothing is scrolled.

const WIDE = '(min-width: 900px)';

/** The lines of text that must be in view when a lesson is opened, in px. */
const FIRST_LINES = 96;

export interface StepOnPage {
  /** How far the page is scrolled. */
  scroll: number;
  /** The height of the window. */
  view: number;
  /** Where the board begins, from the top of the page. */
  limit: number;
  /** How far down the page the step goes: its text and the buttons under it. */
  need: number;
}

/** How far the page should be scrolled for a step that has just been opened. */
export function scrollForStep({ scroll, view, limit, need }: StepOnPage): number {
  if (scroll > limit) return limit;
  return Math.max(scroll, Math.min(limit, need - view));
}

function scrollPage(to: number, smooth: boolean): void {
  if (Math.abs(to - window.scrollY) < 1) return;
  const calm = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  window.scrollTo({ top: to, behavior: smooth && !calm ? 'smooth' : 'instant' });
}

const isWide = () => window.matchMedia?.(WIDE).matches ?? true;

/** The parts of the screen that matter here. */
export interface StepParts {
  /** The board with the panel. */
  layout: HTMLElement;
  /** The text of the step, with the answers of a question. */
  content: HTMLElement;
  /** The feedback and the buttons, which stay at the bottom of the window. */
  dock: HTMLElement;
}

const onPage = (y: number) => y + window.scrollY;

/** Brings the board and the text of a new step into view. */
export function showStep({ layout, content, dock }: StepParts): void {
  if (isWide()) return;
  const to = scrollForStep({
    scroll: window.scrollY,
    view: window.innerHeight,
    limit: Math.floor(onPage(layout.getBoundingClientRect().top)),
    need: Math.ceil(onPage(content.getBoundingClientRect().bottom) + dock.offsetHeight),
  });
  scrollPage(to, true);
}

/**
 * When the page is opened it stays at its top, with the header and the title, as long as a
 * few lines of the text are in view. On a low window it begins with the title.
 */
export function showFirstStep({ layout, content, dock }: StepParts): void {
  if (isWide() || window.scrollY > 0) return;
  const { top, height } = content.getBoundingClientRect();
  if (top + Math.min(height, FIRST_LINES) <= window.innerHeight - dock.offsetHeight) return;
  const title = document.querySelector('[data-lesson-bar]') ?? layout;
  scrollPage(Math.floor(onPage(title.getBoundingClientRect().top)), false);
}

/** Brings what was just said, and the buttons under it, into view. */
export function showFeedback(dock: HTMLElement): void {
  if (isWide()) return;
  const hidden = dock.getBoundingClientRect().bottom - window.innerHeight;
  if (hidden > 0) scrollPage(window.scrollY + Math.ceil(hidden), true);
}
