// What the analysis board shows when the page is opened.
import { GameTree, normalizeFen } from '@/chess';
import { isLang } from '@/i18n/config';
import { switchLang } from '@/lib/paths';
import { readLoadText } from './load';
import { readScreen, unpackGame, type SavedScreen } from './saved';

/** Where another page leaves a PGN before it leads here. It is read once. */
const HANDED_PGN = 'cl.analysis.pgn';

/** What the page finds when it is opened. */
export interface Opening {
  /** The query of the address: `?fen=…` asks for a position. */
  search: string;
  /** A game another page handed over. */
  pgn: string | null;
  /** The board as this tab last had it. */
  saved: SavedScreen | null;
  /** The page was open just before: see `isReturning`. */
  returning: boolean;
}

export interface Start {
  tree: GameTree;
  /** The move the board stands on; undefined for the beginning. */
  at?: string;
  orientation: 'white' | 'black';
  /** What was asked for and could not be shown. */
  problem: 'fen' | 'pgn' | null;
}

/**
 * A game that was handed over comes first, then the position in the address, then the game
 * this tab had. Whoever comes back to the page with a position in its address (a reload)
 * has played on from there: that game is not thrown away for the position it began with.
 */
export function chooseStart({ search, pgn, saved, returning }: Opening): Start {
  const from = (tree = GameTree.fromFen(), problem: Start['problem'] = null): Start => ({
    tree,
    orientation: 'white',
    problem,
  });

  if (pgn !== null) {
    const game = readLoadText(pgn);
    return game.ok ? from(game.tree) : from(undefined, 'pgn');
  }

  const asked = new URLSearchParams(search).get('fen')?.trim();
  if (!asked || returning) {
    const game = saved && unpackGame(saved.game);
    if (game)
      return {
        ...from(game.tree),
        ...game,
        orientation: saved.orientation === 'black' ? 'black' : 'white',
      };
  }
  if (!asked) return from();
  const fen = normalizeFen(asked);
  return fen === null ? from(undefined, 'fen') : from(GameTree.fromFen(fen));
}

/**
 * Whether the page is the one that was open just before: it was loaded again, reached with
 * the Back button, or opened from itself in the other language.
 */
export function isReturning(type: string | undefined, referrer: string, here: string): boolean {
  if (type === 'reload' || type === 'back_forward') return true;
  try {
    const before = new URL(referrer);
    const now = new URL(here);
    if (before.origin !== now.origin || before.pathname === now.pathname) return false;
    const lang = now.pathname.split('/').find((part) => isLang(part));
    return isLang(lang) && switchLang(before.pathname, lang) === now.pathname;
  } catch {
    return false; // There is no address the page was reached from.
  }
}

function handedPgn(): string | null {
  try {
    return sessionStorage.getItem(HANDED_PGN);
  } catch {
    return null;
  }
}

/** Takes the game another page handed over out of storage, once it is on the board. */
export function forgetHandedPgn(): void {
  try {
    sessionStorage.removeItem(HANDED_PGN);
  } catch {
    // Without storage nothing was handed over.
  }
}

/** The start for the page as the browser has it now. */
export function readStart(): Start {
  const [navigation] = performance.getEntriesByType?.('navigation') ?? [];
  return chooseStart({
    search: window.location.search,
    pgn: handedPgn(),
    saved: readScreen(),
    returning: isReturning(
      (navigation as PerformanceNavigationTiming | undefined)?.type,
      document.referrer,
      window.location.href,
    ),
  });
}
