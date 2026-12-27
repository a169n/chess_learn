// Whether the board and the panel stand side by side: BoardLayout puts them so from 900 px.
// The coach stands above the board in a narrower window and in the panel in a wider one, and
// two of him, one of them hidden, would say everything twice.
import { useSyncExternalStore } from 'react';

const WIDE = '(min-width: 900px)';

function subscribe(onChange: () => void): () => void {
  const query = window.matchMedia(WIDE);
  query.addEventListener('change', onChange);
  return () => query.removeEventListener('change', onChange);
}

export function useWideWindow(): boolean {
  return useSyncExternalStore(subscribe, () => window.matchMedia(WIDE).matches);
}
