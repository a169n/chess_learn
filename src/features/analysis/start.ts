// What the analysis board shows when the page is opened.
import { GameTree, normalizeFen } from '@/chess';
import { handedGame, type HandedGame } from '@/lib/handOver';
import { hasReturned } from '@/lib/returning';
import { savedAnalysis, type PackedGame, type SavedAnalysis } from '@/storage';
import { readLoadText } from './load';
import { unpackGame } from './saved';

/** What the page finds when it is opened. */
export interface Opening {
  /** The query of the address: `?fen=…` asks for a position, `&side=black` for Black below. */
  search: string;
  /** A game another page handed over. */
  handed: HandedGame | null;
  /** The board as this tab last had it or, in a new tab, as it was last left in any. */
  saved: SavedAnalysis | null;
  /** The page was open just before: see `@/lib/returning`. */
  returning: boolean;
}

export interface Start {
  tree: GameTree;
  /** The move the board stands on; undefined for the beginning. */
  at?: string;
  orientation: 'white' | 'black';
  /** What was asked for and could not be shown. */
  problem: 'fen' | 'pgn' | null;
  /** What the address asked for when this game began: see `SavedAnalysis`. */
  asked: string | null;
  /** The game that was kept, when another one is shown in its place: Restore brings it back. */
  before: PackedGame | null;
}

/**
 * A game that was handed over comes first, then the position in the address, then the game
 * that was kept. Whoever comes back to a page with a position in its address (a reload, the
 * Back button) has played on from there: that game is not thrown away for the position it
 * began with. But only one game is kept, and it may have begun at another address since.
 */
export function chooseStart({ search, handed, saved, returning }: Opening): Start {
  const query = new URLSearchParams(search);
  const asked = query.get('fen')?.trim() || null;
  const kept = saved && unpackGame(saved.game);
  const from = (tree = GameTree.fromFen(), problem: Start['problem'] = null): Start => ({
    tree,
    orientation: 'white',
    problem,
    asked,
    before: kept && saved.game.moves.length > 0 ? saved.game : null,
  });

  if (handed) {
    const game = readLoadText(handed.pgn);
    if (!game.ok) return from(undefined, 'pgn');
    const at = game.tree.mainline()[handed.at - 1]?.id;
    return { ...from(game.tree), at, orientation: handed.orientation };
  }

  // Links are also written with underscores for spaces.
  const fen = asked === null ? null : normalizeFen(asked.replaceAll('_', ' '));
  const illegal = asked !== null && fen === null;
  if (kept && (asked === null || (returning && saved.asked === asked))) {
    return {
      ...kept,
      orientation: saved.orientation === 'black' ? 'black' : 'white',
      // The board still stands as it was put there in place of the position asked for.
      problem: illegal && saved.game.moves.length === 0 ? 'fen' : null,
      asked: asked ?? saved.asked ?? null,
      before: null,
    };
  }
  if (illegal) return from(undefined, 'fen');
  if (fen === null) return from();
  const orientation = query.get('side') === 'black' ? 'black' : 'white';
  return { ...from(GameTree.fromFen(fen)), orientation };
}

/** The start for the page as the browser has it now. */
export function readStart(): Start {
  return chooseStart({
    search: window.location.search,
    handed: handedGame(),
    saved: savedAnalysis('tab') ?? savedAnalysis('browser'),
    returning: hasReturned(),
  });
}
