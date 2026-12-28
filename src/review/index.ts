// The review of a game: what every move was worth, and why, in words. No DOM; other modules
// import from '@/review', not from the files here.
//
//     const pool = new EnginePool();                       // from '@/engine'; keep it for the page
//     const cancel = new AbortController();
//     const depth = REVIEW_DEPTH[getSettings().reviewDepth];
//     const book = await loadOpeningBook().catch(() => null);  // no theory without it
//     let evals = await loadEvals(game, depth);            // from an earlier visit
//     if (!evals) {
//       evals = await evaluateGame(game, pool, { depth, onProgress, signal: cancel.signal });
//       await saveEvals(game, depth, evals);
//     }
//     const review = classifyGame(game, evals, book);
//     const told = tellGame(review, lang, settings.notation, { learner });
//     told[3].text;                                        // "The better move was …"
//
// `tellGame` words every move of the game so that a phrase does not come back before the others
// were used (./voice.ts); `explain` tells one move by itself. With a `learner` the text speaks
// to them ("you") and calls the other side the opponent. The words are in @/i18n/explain, their
// shape in ./speech.ts. `sumUp` has the sentences for the end of the review. `Told.teaser` is said
// in place of a text that names the answer to the next question, while that one is open.
//
// What is said of an error comes from two places: `facts`, what was wrong with the
// played move (./facts.ts, and ./habits.ts where nothing is lost at once), and `deeds`, what
// the best move does and the played one does not (./deeds.ts). Of the other moves `done` says
// what they do, and `gift` what a brilliant one gives up and gets (./gift.ts).
//
// `reviewGame` does the work in one call where nothing is kept.
//
// - Cancel: `cancel.abort()` stops the engines within moments and rejects with an
//   `AbortError` (`isAbortError`). `pool.terminate()` also frees their memory: call it when
//   the page is left. `onProgress(0, total)` comes at once, before the engines have loaded.
// - The game comes from `parseGame`, so all its positions are legal. A game without moves
//   gives an empty review: tell the learner instead of starting one.
// - `MoveReview.ply` is `TreeNode.ply` of the position after the move, also for a game that
//   starts from a FEN: the labels of a move list and the badge on the board can be found by it.
// - `review.evals[i]` is the position before `review.moves[i]`, and the last one is where the
//   game ends. For the evaluation bar: `<EvalBar score={scoreAt(e)} result={outcomeAt(e.fen) ??
//   undefined} />`; for the graph: `whiteWinAt(e)`.
// - `move.best.line` is played on the board from `move.fenBefore` with `applyMove` ("Show the
//   better line"); `tryMove` judges a try ("Try again") and `explainTry` puts it in words;
//   `nextKeyMoment` finds the next error or the next brilliant or strong move.
export type { Deed, Fact, GameReview, MoveReview, PositionEval } from './types';
export { classifyGame } from './classify';
export { evaluateGame, reviewGame } from './evaluate';
export type { EvaluateOptions } from './evaluate';
export { outcomeAt, scoreAt, whiteWinAt } from './positions';
export { explain, explainTry } from './explain';
export { sumUp, tellGame } from './tell';
export type { SumUp, Tip, Told } from './tell';
export { tryMove } from './tryAgain';
export type { TryResult } from './tryAgain';
export { isError, isHighlight, keyMoments, nextKeyMoment } from './keyMoments';
export { loadEvals, reviewKey, saveEvals } from './cache';
// For the puzzles from the learner's own mistakes (src/mistakes).
export { asIfToMove, piecesOf, threatTo } from './board';
export { givenUp, playLine } from './lines';
