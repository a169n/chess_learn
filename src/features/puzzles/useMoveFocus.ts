// Moves the focus for the learner, without the ring round it when they tap or click. A browser
// draws the ring wherever a script puts the focus on a touch screen, where it looks like a
// border that has strayed. `focus({ focusVisible: false })` would do the same, but not every
// browser knows it, so the element is marked until a key is pressed or the focus has left it.
import { useCallback, useEffect, useRef } from 'react';

const MARK = 'data-quiet-focus';

/** The styles hide the outline of `[data-quiet-focus]`. */
export function useMoveFocus(): (element: HTMLElement | null) => void {
  const usesPointer = useRef(false);
  const marked = useRef<HTMLElement>(null);

  useEffect(() => {
    const unmark = () => {
      marked.current?.removeAttribute(MARK);
      marked.current = null;
    };
    const onPointer = () => {
      usesPointer.current = true;
    };
    const onKey = () => {
      usesPointer.current = false;
      unmark();
    };
    const onFocusOut = (event: FocusEvent) => {
      if (event.target === marked.current) unmark();
    };
    // On the way down: the board keeps some of these events to itself.
    window.addEventListener('pointerdown', onPointer, true);
    window.addEventListener('keydown', onKey, true);
    window.addEventListener('focusout', onFocusOut, true);
    return () => {
      window.removeEventListener('pointerdown', onPointer, true);
      window.removeEventListener('keydown', onKey, true);
      window.removeEventListener('focusout', onFocusOut, true);
    };
  }, []);

  return useCallback((element) => {
    if (!element) return;
    if (usesPointer.current) {
      element.setAttribute(MARK, '');
      marked.current = element;
    }
    element.focus({ preventScroll: true });
  }, []);
}
