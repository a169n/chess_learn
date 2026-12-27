// What an opening's page shows, by its address: '' the overview, '#learn/main' a line that is
// learnt, '#practise/main' one that is played from memory. The Back button so leads to the lines.
import { useSyncExternalStore } from 'react';
import type { Way } from './drill';

export interface Route {
  way: Way;
  line: string;
}

export function readRoute(hash: string, lines: string[]): Route | null {
  const [, way, line] = /^#(learn|practise)\/([a-z0-9-]+)$/.exec(hash) ?? [];
  return way && lines.includes(line) ? { way: way as Way, line } : null;
}

function subscribe(listener: () => void): () => void {
  window.addEventListener('hashchange', listener);
  return () => window.removeEventListener('hashchange', listener);
}

export const useHash = (): string => useSyncExternalStore(subscribe, () => window.location.hash);
