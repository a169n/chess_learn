// Goes through the learner's newest games, one after the other, and collects the mistakes. A game
// is looked at once: a quick review (depth 10 finds the same mistakes as a deeper one), then the
// second look at each error. What is found is kept after every game, so it can be stopped at any
// moment, and what is there can be solved meanwhile.
//
// Chess.com and Lichess are asked when `start` is called for one of them, which is at the press of a
// button, and never otherwise.
import { loadOpeningBook, parseGame, type Color, type OpeningBook } from '@/chess';
import { isAbortError, type EnginePool } from '@/engine';
import {
  ImportError,
  fetchChesscomGames,
  fetchLichessGames,
  moveCountOf,
  playedAt,
  rememberUsername,
  storedFrom,
  type GamePage,
  type ListedGame,
  type Site,
} from '@/games';
import { classifyGame, evaluateGame, loadEvals } from '@/review';
import { db, savedAgain, type StoredGame } from '@/storage';
import { lookAt, sideIn, wasLookedAt } from './look';
import { NOTHING_YET, type Collector, type Progress, type Request } from './progress';

/** Deep enough to find the mistakes: see the design. */
const DEPTH = 10;
/** Reviews that may be there already. */
const DEPTHS = [14, 18, DEPTH];
/** Moves of each side: a shorter game is no game yet. */
const SHORTEST = 6;
/** So many times a site is asked for older games. */
const PAGES = 6;

const FETCH: Record<Site, typeof fetchLichessGames> = {
  lichess: fetchLichessGames,
  chesscom: fetchChesscomGames,
};

interface Candidate {
  stored: StoredGame;
  side: Color;
  at: number;
}

const isStandard = (pgn: string) => {
  const variant = /^\s*\[Variant\s+"([^"]*)"/m.exec(pgn)?.[1];
  return !variant || /^(?:standard|chess|from position)$/i.test(variant);
};
const isUsable = ({ pgn }: StoredGame) => isStandard(pgn) && moveCountOf(pgn) >= SHORTEST;

interface Chosen {
  games: Candidate[];
  leftOut: number;
}

/** The games of this browser that can be looked at and were not yet, the newest first. */
export async function gamesHere(): Promise<Chosen> {
  const games: Candidate[] = [];
  let leftOut = 0;
  for (const stored of await db.games.list()) {
    const side = sideIn(stored);
    if (!side || !isUsable(stored)) leftOut += 1;
    else if (!wasLookedAt(stored.id, side)) {
      games.push({ stored, side, at: playedAt(stored.pgn) ?? stored.createdAt });
    }
  }
  return { games: games.sort((a, b) => b.at - a.at), leftOut };
}

function candidateOf(game: ListedGame): Candidate | null {
  const at = game.playedAt ?? Date.now();
  // Saved under the day it was played: a game that is brought along is not the learner's last one.
  const stored = storedFrom(game, at);
  return stored && game.learner && isUsable(stored) ? { stored, side: game.learner, at } : null;
}

async function gamesOf(
  site: Site,
  { name, count }: Request,
  signal: AbortSignal,
): Promise<Chosen & { hasOlder: boolean }> {
  const games: Candidate[] = [];
  let leftOut = 0;
  let page: GamePage = await FETCH[site](name, { signal });
  rememberUsername(site, name.trim().replace(/^@/, ''));
  for (let asked = 1; ; asked += 1) {
    leftOut += page.others;
    for (const game of page.games) {
      const candidate = candidateOf(game);
      if (!candidate) leftOut += 1;
      else if (!wasLookedAt(candidate.stored.id, candidate.side)) games.push(candidate);
    }
    if (!page.older || games.length > count || asked === PAGES) break;
    page = await page.older({ signal });
  }
  return { games, leftOut, hasOlder: page.older !== null };
}

/** The rest of a collection that was stopped, or left with the page: for this tab. */
const REST = 'cl.mistakes.rest';

function keepRest(request: Request | null): void {
  try {
    if (request) sessionStorage.setItem(REST, JSON.stringify(request));
    else sessionStorage.removeItem(REST);
  } catch {
    // Then it is not offered again.
  }
}

function restOfBefore(): Request | null {
  try {
    const { from, name, count } = JSON.parse(sessionStorage.getItem(REST) ?? '{}') as Request;
    const isKnown = from === 'here' || Object.hasOwn(FETCH, from);
    return isKnown && typeof name === 'string' && Number.isInteger(count) && count > 0
      ? { from, name, count }
      : null;
  } catch {
    return null;
  }
}

export function createCollector({
  pool,
  book = () => loadOpeningBook().catch(() => null),
}: {
  pool: Pick<EnginePool, 'analyseMany' | 'terminate'>;
  /** For tests. */
  book?: () => Promise<OpeningBook | null>;
}): Collector {
  const before = restOfBefore();
  let state: Progress = before
    ? { ...NOTHING_YET, at: 'stopped', request: before, of: before.count }
    : NOTHING_YET;
  let running: AbortController | null = null;
  const listeners = new Set<() => void>();

  function set(patch: Partial<Progress>): void {
    state = { ...state, ...patch };
    for (const listener of [...listeners]) listener();
  }

  async function work(request: Request, signal: AbortSignal): Promise<void> {
    const { from, count } = request;
    const { games, leftOut, hasOlder } =
      from === 'here'
        ? { ...(await gamesHere()), hasOlder: false }
        : await gamesOf(from, request, signal);
    signal.throwIfAborted();
    const chosen = games.slice(0, count);
    const hasMore = hasOlder || games.length > count;
    set({ at: 'running', of: chosen.length, leftOut, hasMore });
    const openings = chosen.length > 0 ? await book() : null;
    for (const [index, { stored, side, at }] of chosen.entries()) {
      signal.throwIfAborted();
      keepRest({ ...request, count: chosen.length - index });
      set({ request: { ...request, count: chosen.length - index }, done: index, part: 0 });
      const parsed = parseGame(stored.pgn);
      if (parsed) {
        let evals = null;
        for (const depth of DEPTHS) evals ??= await loadEvals(parsed, depth);
        evals ??= await evaluateGame(parsed, pool, {
          depth: DEPTH,
          signal,
          // The second look takes about as long again.
          onProgress: (done, total) => {
            if (!signal.aborted) set({ part: (0.6 * done) / Math.max(1, total) });
          },
        });
        signal.throwIfAborted();
        const review = classifyGame(parsed, evals, openings);
        const found = await lookAt({ id: stored.id, side, at }, parsed, review, pool, signal);
        // A game of a site is kept when there is something to go back to.
        if (from !== 'here' && found > 0) {
          await db.games.put(savedAgain(await db.games.get(stored.id), stored));
        }
        signal.throwIfAborted();
        set({ found: state.found + found });
      }
    }
    keepRest(null);
    set({ at: 'done', done: chosen.length, part: 0, request });
  }

  return {
    getState: () => state,
    subscribe(listener) {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
    start(request) {
      running?.abort();
      const stopper = (running = new AbortController());
      set({ ...NOTHING_YET, at: 'asking', request, of: request.count });
      work(request, stopper.signal).catch((error: unknown) => {
        if (stopper.signal.aborted || isAbortError(error)) return;
        const why = error instanceof ImportError ? error.reason : 'engine';
        // Another attempt begins with a new engine, whatever ailed this one.
        if (why === 'engine') pool.terminate();
        set({ at: 'failed', why });
      });
    },
    stop() {
      if (!running || (state.at !== 'asking' && state.at !== 'running')) return;
      running.abort();
      running = null;
      if (state.at === 'asking') {
        keepRest(null);
        set(NOTHING_YET);
      } else {
        set({ at: 'stopped' });
      }
    },
  };
}
