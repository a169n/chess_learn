// How a game ended, for the marks at the kings (`ending` of the board). It is worked out in
// this one place, from what the board says and from what the tags of a game say.
import { positionStatus } from './rules';
import type { GameTree } from './tree';
import type { Color } from './types';

/** Why the loser has lost. `other`: the game does not say, or it is none of the three. */
export type LossReason = 'checkmate' | 'resigned' | 'time' | 'other';

export type Ending =
  { winner: Color; reason: LossReason } | { winner: null; reason: 'stalemate' | 'draw' };

/** How the game ended when it is over on this board, whatever its tags say; else null. */
export function endingOnBoard(fen: string): Ending | null {
  const status = positionStatus(fen);
  if (status.isCheckmate) return { winner: status.turn === 'w' ? 'b' : 'w', reason: 'checkmate' };
  if (status.isStalemate) return { winner: null, reason: 'stalemate' };
  return status.isInsufficientMaterial ? { winner: null, reason: 'draw' } : null;
}

/**
 * The reason in a Termination tag. Lichess writes "Time forfeit" and, for a mate, a
 * resignation and an agreed draw alike, "Normal"; Chess.com writes "anna won on time",
 * "anna won by resignation", "anna won - game abandoned". A mate is seen on the board and
 * need not be looked for here.
 */
function lossReason({ Termination = '', White = '', Black = '' }: Record<string, string>) {
  // A player may be called "Timeout".
  let text = Termination;
  for (const name of [White, Black]) if (name) text = text.replace(name, '');
  if (/\btime|врем|уақыт/i.test(text)) return 'time';
  return /resign|^\s*normal\s*$|сда[лв]|беріл/i.test(text) ? 'resigned' : 'other';
}

/** How a game with these tags ended; null when they give no result. */
export function endingInTags(headers: Record<string, string>): Ending | null {
  const { Result: result } = headers;
  if (result === '1/2-1/2') return { winner: null, reason: 'draw' };
  if (result !== '1-0' && result !== '0-1') return null;
  return { winner: result === '1-0' ? 'w' : 'b', reason: lossReason(headers) };
}

/**
 * How the game ended at this place in it; null where it goes on. The tags are about the last
 * position of the main line, and there the board has the first word.
 */
export function endingAt(tree: GameTree, id: string): Ending | null {
  const onBoard = endingOnBoard(tree.get(id).fen);
  if (onBoard) return onBoard;
  const last = tree.mainline().at(-1)?.id ?? tree.rootId;
  return id === last ? endingInTags(tree.headers) : null;
}
