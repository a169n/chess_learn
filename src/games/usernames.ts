// The names a learner last looked up on Lichess and on Chess.com, so that they need not be
// typed again. Where the browser has no storage they are forgotten with the page.
export type Site = 'lichess' | 'chesscom';

/** What the two sites are called, in every language. */
export const SITE_NAMES: Record<Site, string> = { chesscom: 'Chess.com', lichess: 'Lichess' };

const KEY = 'cl.review.usernames.v1';

function readAll(): Partial<Record<Site, unknown>> {
  try {
    const data: unknown = JSON.parse(localStorage.getItem(KEY) ?? '{}');
    return typeof data === 'object' && data !== null ? data : {};
  } catch {
    return {};
  }
}

export function lastUsername(site: Site): string {
  const name = readAll()[site];
  return typeof name === 'string' ? name : '';
}

export function rememberUsername(site: Site, name: string): void {
  try {
    localStorage.setItem(KEY, JSON.stringify({ ...readAll(), [site]: name }));
  } catch {
    // Storage is blocked or full.
  }
}
