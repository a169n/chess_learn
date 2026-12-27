// A reviewed game in, the puzzles from the learner's own mistakes out.
import { applyMove, type Color, type ParsedGame } from '@/chess';
import type { GameReview } from '@/review';
import type { FoundMistake } from '@/storage';
import { puzzleOf, type Ask } from './question';

/** More would be the same game over and over. */
const MOST = 4;

const ERRORS = ['blunder', 'mistake', 'missed'];

/** So many moves of both sides apart, the same piece on the same square is the same thing to see. */
const CLOSE = 10;

/**
 * Whether two puzzles of a game have one answer: the same move, or the same piece is taken on the
 * same square a few moves later, whatever takes it.
 */
function areAlike(one: FoundMistake, other: FoundMistake): boolean {
  if (one.ask !== other.ask) return false;
  if (one.moves[1] === other.moves[1]) return true;
  const [first, second] = [one, other].map(({ fen, moves }) => {
    const before = applyMove(fen, moves[0]);
    const answer = before && applyMove(before.fen, moves[1]);
    return answer?.captured ? `${answer.captured} ${answer.to}` : null;
  });
  return first !== null && first === second && Math.abs(one.ply - other.ply) <= CLOSE;
}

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
  for (const { move, index } of errors) {
    if (found.length === MOST) break;
    const verdict = await puzzleOf(
      {
        before: game.moves[index - 1] ?? null,
        earlier: game.moves[index - 2] ?? null,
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
    // Counted as the report counts: how many moves have been played with this one.
    const puzzle = { ...verdict.puzzle, ply: index + 1 };
    // The same thing overlooked twice is one puzzle.
    if (!found.some((each) => areAlike(each, puzzle))) found.push(puzzle);
  }
  return found.sort((a, b) => a.ply - b.ply);
}
