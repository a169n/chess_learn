// The address of the page as React state. `follow` is the click handler of a link from one
// view of the page to another: the address changes, and the page is not loaded again. The
// link stays a link, so it can be opened in a new tab. A link to the address that is open does
// nothing: another entry in the history would make "Back" do nothing as well. One that leads to
// another page (from the puzzle of the day to the others) is left to the browser.
import { type MouseEvent, useMemo, useSyncExternalStore } from 'react';
import { type PuzzlesAddress, readAddress } from './address';

const listeners = new Set<() => void>();

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  // "Back" and "Forward", and an address typed by hand that differs in its hash alone.
  window.addEventListener('popstate', listener);
  window.addEventListener('hashchange', listener);
  return () => {
    listeners.delete(listener);
    window.removeEventListener('popstate', listener);
    window.removeEventListener('hashchange', listener);
  };
}

const current = () => window.location.search + window.location.hash;

/** What stands behind the path. The same object as long as it is the same text. */
export function useQuery(): { search: string; hash: string } {
  const address = useSyncExternalStore(subscribe, current);
  return useMemo(() => {
    const [search, hash = ''] = address.split('#');
    return { search, hash: hash && `#${hash}` };
  }, [address]);
}

export function useAddress(): PuzzlesAddress {
  const query = useQuery();
  return useMemo(() => readAddress(query), [query]);
}

export function follow(event: MouseEvent<HTMLAnchorElement>): void {
  if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  if (event.currentTarget.pathname !== window.location.pathname) return;
  event.preventDefault();
  if (event.currentTarget.href === window.location.href) return;
  window.history.pushState(null, '', event.currentTarget.href);
  tell();
}

function tell(): void {
  for (const listener of [...listeners]) listener();
}

/** The same view under another address: "Back" does not stop at the old one. */
export function replaceAddress(url: string): void {
  window.history.replaceState(null, '', url);
  tell();
}
