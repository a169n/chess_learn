// Whoever goes from one view of a page to another begins at its top, with the heading in focus: the
// link that led here is gone. A page that has just been loaded leaves both alone.
import { type RefObject, useEffect, useRef } from 'react';
import { scrollToStart } from '@/board';

/** `view`: which one is shown. Returns the ref for the element that they are all in. */
export function useView(view: string): RefObject<HTMLDivElement | null> {
  const box = useRef<HTMLDivElement>(null);
  const shown = useRef(view);
  useEffect(() => {
    if (shown.current === view) return;
    shown.current = view;
    scrollToStart();
    box.current?.querySelector('h1')?.focus({ preventScroll: true });
  }, [view]);
  return box;
}
