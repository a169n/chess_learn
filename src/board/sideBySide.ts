// Where BoardLayout puts the panel beside the board and not under it: in a wide window, and
// in one that is wide enough and low, which is a phone held sideways. The style sheets of the
// screens ask the same question. Their media queries cannot read these, so they repeat them
// word for word, and sideBySide.test.ts holds them to it:
//
//   (min-width: 900px), (min-width: 560px) and (max-height: 480px)            side by side
//   (max-width: 559px), (max-width: 899px) and (min-height: 481px)            one under the other
//   (min-width: 560px) and (max-height: 480px)                                a low window
import { useSyncExternalStore } from 'react';

export const SIDE_BY_SIDE = '(min-width: 900px), (min-width: 560px) and (max-height: 480px)';
export const LOW_WINDOW = '(min-width: 560px) and (max-height: 480px)';

/** Whether the board and the panel stand side by side in this window. */
export const isSideBySide = (): boolean => window.matchMedia?.(SIDE_BY_SIDE).matches ?? true;

const watching = (question: string) => (listener: () => void) => {
  const query = window.matchMedia?.(question);
  query?.addEventListener('change', listener);
  return () => query?.removeEventListener('change', listener);
};
const watchSides = watching(SIDE_BY_SIDE);
const watchHeight = watching(LOW_WINDOW);
const isLow = (): boolean => window.matchMedia?.(LOW_WINDOW).matches ?? false;

/** The same, for a component that puts something else on the page in either case. */
export function useSideBySide(): boolean {
  return useSyncExternalStore(watchSides, isSideBySide);
}

/** Whether it is a low window, for a component that has another place there. */
export function useLowWindow(): boolean {
  return useSyncExternalStore(watchHeight, isLow);
}
