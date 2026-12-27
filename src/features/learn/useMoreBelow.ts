// Whether some of a step's text is still hidden under the buttons. A paragraph can end just
// where they begin, and then nothing but a sign says that the text goes on.
import { useEffect, useState, type RefObject } from 'react';

/** Less than this is the space under the last line, in px. */
const SLACK = 4;

/**
 * True while `content` goes on below the top of `dock`. `key` is to change whenever another
 * element becomes the content.
 */
export function useMoreBelow(
  content: RefObject<HTMLElement | null>,
  dock: RefObject<HTMLElement | null>,
  key: unknown,
): boolean {
  const [isMore, setIsMore] = useState(false);

  useEffect(() => {
    const [text, buttons] = [content.current, dock.current];
    if (!text || !buttons) return;
    const look = () => {
      const hidden = text.getBoundingClientRect().bottom - buttons.getBoundingClientRect().top;
      setIsMore(hidden > SLACK);
    };
    look();
    // The page scrolls, or the panel does: `capture` hears of both.
    window.addEventListener('scroll', look, { passive: true, capture: true });
    window.addEventListener('resize', look);
    const observer = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(look);
    observer?.observe(text);
    observer?.observe(buttons);
    return () => {
      window.removeEventListener('scroll', look, { capture: true });
      window.removeEventListener('resize', look);
      observer?.disconnect();
    };
  }, [content, dock, key]);

  return isMore;
}
