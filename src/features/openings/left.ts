// The place in a line, kept for the tab: a phone drops a page in the background and loads it again,
// and the learner goes on where the board stood. Whoever leaves the line, or opens it anew,
// begins at its beginning.
import { hasReturned } from '@/lib/returning';
import type { Place, Way } from './drill';

const KEY = 'cl.drill.v1';

export const nameOfDrill = (opening: string, line: string, way: Way) => `${opening}/${line}/${way}`;

const isCount = (value: unknown): value is number =>
  Number.isSafeInteger(value) && Number(value) >= 0;

/** Where this line was left, on a page that has been loaded again. */
export function placeLeft(name: string): Place | null {
  try {
    if (!hasReturned()) return null;
    const saved = JSON.parse(sessionStorage.getItem(KEY) ?? 'null') as Record<string, unknown>;
    if (saved?.name !== name) return null;
    const { at, slips, misses, hint } = saved;
    if (!isCount(at) || !isCount(slips) || !isCount(misses)) return null;
    return { at, slips, misses, hint: hint === 1 || hint === 2 ? hint : 0 };
  } catch {
    return null;
  }
}

export function keepPlace(name: string, place: Place | null): void {
  try {
    if (place) sessionStorage.setItem(KEY, JSON.stringify({ name, ...place }));
    else sessionStorage.removeItem(KEY);
  } catch {
    // The browser keeps nothing: the line begins anew then.
  }
}
