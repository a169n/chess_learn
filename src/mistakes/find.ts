// A reviewed game in, the puzzles from the learner's own mistakes out.
import type { Color, ParsedGame } from '@/chess';
import type { GameReview } from '@/review';
import type { FoundMistake } from '@/storage';
import { puzzleOf, type Ask } from './question';

/** More would be the same game over and over. */
const MOST = 4;

const ERRORS = ['blunder', 'mistake', 'missed'];

/** The dearest mistakes of a side, at most four, in the order of the game. */
export async function mistakesIn(
  game: ParsedGame,
  { moves, evals }: Pick<GameReview, 'moves' | 'evals'>,
  side: Color,
  ask: Ask,
): Promise<FoundMistake[]> {
  const errors = moves
    .map((move, index) => ({ move, index }))
    .filter(({ move }) => move.color === side && ERRORS.includes(move.label))
    .sort((a, b) => b.move.loss - a.move.loss);
  const found: FoundMistake[] = [];
  const answers = new Set<string>();
  for (const { move, index } of errors) {
    if (found.length === MOST) break;
    const verdict = await puzzleOf(
      {
        before: game.moves[index - 1] ?? null,
        start: index === 0 ? null : (game.moves[index - 2]?.fen ?? game.startFen),
        played: game.moves[index],
        fenBefore: move.fenBefore,
        winBefore: move.winBefore,
        winAfter: move.winAfter,
        allowsMate: (move.mateIn ?? 0) < 0,
        answer: evals[index + 1].lines[0]?.pv ?? [],
        next: game.moves[index + 1]?.uci ?? null,
        afterNext: evals[index + 2]?.lines[0]?.pv ?? [],
      },
      ask,
    );
    if (!('puzzle' in verdict)) continue;
    // The same thing overlooked twice is one puzzle.
    const { puzzle } = verdict;
    const answer = `${puzzle.ask} ${puzzle.moves[1]}`;
    if (answers.has(answer)) continue;
    answers.add(answer);
    // Counted as the report counts: how many moves have been played with this one.
    found.push({ ...puzzle, ply: index + 1 });
  }
  return found.sort((a, b) => a.ply - b.ply);
}
