// The keyboard while Tai asks "Are you sure?": Escape takes the move back, and whoever has answered
// with a key finds the focus where the game goes on, for the buttons of the question are gone then.
import { type RefObject, useEffect, useEffectEvent, useRef } from 'react';

/** What has the Escape key to itself: a dialog, the picker of a promotion, a piece that is carried. */
const BUSY = '[role="dialog"], [data-carried-over], details[open]';

/** How long a piece that goes back is waited for, in ms: a slow device may need long to draw it. */
const RETURNS = 2000;

const pieceOn = (square?: string) =>
  document.querySelector<HTMLElement>(
    `[data-testid="board"] [data-square="${square}"] [role="button"]`,
  );

export function useSureKeys({
  isAsking,
  move,
  box,
  heading,
  back,
  keep,
}: {
  isAsking: boolean;
  /** The move that Tai asks about. */
  move: { from: string; to: string } | null;
  /** The box with the answers. */
  box: RefObject<HTMLElement | null>;
  heading: RefObject<HTMLElement | null>;
  back: () => void;
  keep: () => void;
}) {
  const isInBox = () => box.current?.contains(document.activeElement) ?? false;
  const frame = useRef(0);
  useEffect(() => () => cancelAnimationFrame(frame.current), []);

  function answerBack(): void {
    const wasInBox = isInBox();
    // Whoever has moved with the keyboard still has the focus on the piece.
    const old = document.activeElement;
    const wasOnPiece = pieceOn(move?.to)?.contains(old) ?? false;
    back();
    if (!wasInBox && !wasOnPiece) return;
    if (wasInBox) heading.current?.focus({ preventScroll: true });
    // The piece is drawn anew where it came from, and what had the focus is gone with the old one:
    // once it has slid there, and perhaps once more after that.
    const until = performance.now() + RETURNS;
    let given: HTMLElement | null = null;
    const look = () => {
      const { activeElement } = document;
      const isFree = !activeElement || activeElement === document.body || activeElement === old;
      if (isFree || activeElement === heading.current) {
        given = pieceOn(move?.from);
        given?.focus({ preventScroll: true });
      } else if (activeElement !== given) {
        // The learner has gone elsewhere.
        return;
      }
      if (performance.now() < until) frame.current = requestAnimationFrame(look);
    };
    cancelAnimationFrame(frame.current);
    look();
  }

  function answerKeep(): void {
    const hadFocus = isInBox();
    keep();
    if (hadFocus) heading.current?.focus({ preventScroll: true });
  }

  const onEscape = useEffectEvent(answerBack);
  useEffect(() => {
    if (!isAsking) return;
    // A piece that the mouse or a finger drags goes back with Escape as well.
    let isPressed = false;
    const press = () => (isPressed = true);
    const lift = () => (isPressed = false);
    // Before anyone else hears the key: afterwards the dialog or the carried piece may be gone.
    function onKeyDown(event: KeyboardEvent): void {
      if (event.key !== 'Escape' || event.defaultPrevented || isPressed) return;
      if (document.querySelector(BUSY)) return;
      event.preventDefault();
      onEscape();
    }
    window.addEventListener('keydown', onKeyDown, true);
    window.addEventListener('pointerdown', press, true);
    window.addEventListener('pointerup', lift, true);
    window.addEventListener('pointercancel', lift, true);
    return () => {
      window.removeEventListener('keydown', onKeyDown, true);
      window.removeEventListener('pointerdown', press, true);
      window.removeEventListener('pointerup', lift, true);
      window.removeEventListener('pointercancel', lift, true);
    };
  }, [isAsking]);

  return { back: answerBack, keep: answerKeep };
}
