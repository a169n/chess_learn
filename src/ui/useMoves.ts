// `moves` for components: see motion.ts, which the pages without React use as well.
import { useSyncExternalStore } from 'react';
import { moves, watchMoves } from './motion';

export function useMoves(): boolean {
  return useSyncExternalStore(watchMoves, moves, () => false);
}
