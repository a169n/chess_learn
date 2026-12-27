import { useCallback, useEffect, useRef } from 'react';
import { playSound } from '@/board';

/** How long a slider has to rest before its volume is heard, in milliseconds. */
const REST = 120;

/** Lets the learner hear the sound settings: one move, once the slider comes to rest. */
export function useSample(): () => void {
  const timer = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(timer.current), []);
  return useCallback(() => {
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => playSound('move'), REST);
  }, []);
}
