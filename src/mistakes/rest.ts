// What is left of a search that was stopped, or left with the page: for this tab. It is known before
// the search itself (collect.ts) is loaded, so that a puzzle can say that there is more to look at.
import { NOTHING_YET, type Progress, type Request } from './progress';

const KEY = 'cl.mistakes.rest';

/** null: nothing is left. */
export function keepRest(request: Request | null): void {
  try {
    if (request) sessionStorage.setItem(KEY, JSON.stringify(request));
    else sessionStorage.removeItem(KEY);
  } catch {
    // Then it is not offered again.
  }
}

function restOfBefore(): Request | null {
  try {
    const { from, name, count } = JSON.parse(sessionStorage.getItem(KEY) ?? '{}') as Request;
    return ['here', 'chesscom', 'lichess'].includes(from) &&
      typeof name === 'string' &&
      Number.isInteger(count) &&
      count > 0
      ? { from, name, count }
      : null;
  } catch {
    return null;
  }
}

/** How far the search is when the page is opened. */
export function progressBefore(): Progress {
  const request = restOfBefore();
  return request ? { ...NOTHING_YET, at: 'stopped', request, of: request.count } : NOTHING_YET;
}
