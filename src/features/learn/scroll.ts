// Where the page stands on a phone. There the board is as wide as the window and the text of
// the step follows under it, so that not all of it fits under the header of the site. The
// page is then scrolled down to one place, the same in every step (`restingPlace`): the
// board moves at most once in a lesson, whatever the lengths of its texts. From 900 px wide
// (BoardLayout) everything is in view and nothing is scrolled.

const WIDE = '(min-width: 900px)';

/** The text that must be in view when a lesson is opened, in px: about four lines. */
const FIRST_LINES = 96;

/** The room under the board, in px, in which nearly every step fits with its feedback. */
const ROOM_UNDER_BOARD = 380;

/**
 * How far down the page the window begins while the learner works: with the title of the
 * lesson, or, in a window that is too low for it, with the board. All of it is in px, from
 * the top of the page.
 */
export function restingPlace(at: {
  view: number;
  title: number;
  board: number;
  boardHeight: number;
}): number {
  const room = at.view - (at.board - at.title) - at.boardHeight;
  return room >= ROOM_UNDER_BOARD ? at.title : at.board;
}

/**
 * How far the page should be scrolled for a step that has just been opened. `need` is how
 * far down the page the step goes: its text and the buttons under it.
 */
export function scrollForStep(at: {
  scroll: number;
  view: number;
  rest: number;
  need: number;
}): number {
  const isAllInView = at.need <= at.scroll + at.view;
  return at.scroll <= at.rest && isAllInView ? at.scroll : at.rest;
}

/** The parts of the screen that matter here. */
export interface StepParts {
  /** The board with the panel. */
  layout: HTMLElement;
  /** The text of the step, with the answers of a question. */
  content: HTMLElement;
  /** The feedback and the buttons, which stay at the bottom of the window. */
  dock: HTMLElement;
}

const isWide = () => window.matchMedia?.(WIDE).matches ?? true;

function scrollPage(to: number, smooth: boolean): void {
  if (Math.abs(to - window.scrollY) < 1) return;
  const calm = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  window.scrollTo({ top: to, behavior: smooth && !calm ? 'smooth' : 'instant' });
}

function restOf({ layout }: StepParts): number {
  const onPage = (element: Element) =>
    Math.floor(element.getBoundingClientRect().top + window.scrollY);
  const board = layout.querySelector('[data-testid="board"]');
  const title = document.querySelector('[data-lesson-bar]');
  return restingPlace({
    view: window.innerHeight,
    title: onPage(title ?? layout),
    board: onPage(layout),
    boardHeight: board?.getBoundingClientRect().height ?? 0,
  });
}

/** Brings the board and the text of a new step into view. */
export function showStep(parts: StepParts): void {
  if (isWide()) return;
  const { content, dock } = parts;
  const to = scrollForStep({
    scroll: window.scrollY,
    view: window.innerHeight,
    rest: restOf(parts),
    need: Math.ceil(content.getBoundingClientRect().bottom + window.scrollY + dock.offsetHeight),
  });
  scrollPage(to, true);
}

/**
 * When the page is opened it stays at its top, with the header of the site, as long as a
 * few lines of the text are in view.
 */
export function showFirstStep(parts: StepParts): void {
  if (isWide() || window.scrollY > 0) return;
  const { top, height } = parts.content.getBoundingClientRect();
  const lines = Math.min(height, FIRST_LINES);
  const hidden = top + lines - (window.innerHeight - parts.dock.offsetHeight);
  // On a phone held sideways the board fills the window: scrolling would not help there.
  const rest = restOf(parts);
  if (hidden > 0 && hidden <= rest) scrollPage(rest, false);
}

/**
 * Brings what was just said, and the buttons under it, into view; with `keepText` also the
 * text that it would cover.
 */
export function showFeedback(parts: StepParts, keepText: boolean): void {
  if (isWide()) return;
  if (keepText) return showStep(parts);
  const hidden = Math.ceil(parts.dock.getBoundingClientRect().bottom - window.innerHeight);
  if (hidden > 0) scrollPage(Math.max(window.scrollY + hidden, restOf(parts)), true);
}
