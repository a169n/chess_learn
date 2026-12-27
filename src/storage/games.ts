// What a saved game says about the learner.
import type { Color } from '@/chess';
import type { StoredGame } from './db';

/** The side the learner had, where the game says so. The play page writes it the same way. */
export function learnerOf(game: StoredGame): Color | null {
  if (game.meta?.learner === 'white') return 'w';
  return game.meta?.learner === 'black' ? 'b' : null;
}

/**
 * A chosen game as it is to be saved: one that is saved already keeps what is known about it.
 * It may have come before anyone knew whose it is, pasted say; then it learns that now.
 */
export function savedAgain(saved: StoredGame | undefined, chosen: StoredGame): StoredGame {
  if (!saved) return chosen;
  if (learnerOf(saved) || !learnerOf(chosen)) return saved;
  return { ...saved, meta: { ...saved.meta, learner: chosen.meta?.learner } };
}

export type Outcome = 'won' | 'lost' | 'draw' | 'unfinished';

/** How a game ended for one side. */
export function outcomeFor(result: string, side: Color): Outcome {
  if (result === '1/2-1/2') return 'draw';
  if (result !== '1-0' && result !== '0-1') return 'unfinished';
  return (result === '1-0') === (side === 'w') ? 'won' : 'lost';
}
