// Reading and writing localStorage, which may be missing, blocked or full: then nothing
// is found there and nothing is kept, and the page goes on without it.

export function readText(key: string): string | null {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

/** Keeps the text under the key; null removes what is there. */
export function writeText(key: string, text: string | null): void {
  try {
    if (text === null) localStorage.removeItem(key);
    else localStorage.setItem(key, text);
  } catch {
    // It lasts until the page is closed, and no longer.
  }
}

/** Calls the listener when another tab writes or removes the text. Returns what ends that. */
export function watchText(key: string, listener: () => void): () => void {
  function onStorage(event: StorageEvent): void {
    // Without a key when everything was removed at once.
    if (event.key === key || event.key === null) listener();
  }
  window.addEventListener('storage', onStorage);
  return () => window.removeEventListener('storage', onStorage);
}
