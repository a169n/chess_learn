// Reads what a learner puts into the Load box: a FEN or a PGN, or neither.
import { GameTree, normalizeFen, splitPgn } from '@/chess';

/**
 * Why a text was refused: there is none, it looks like a FEN or a PGN but is not a good
 * one, or it is neither.
 */
export type LoadProblem = 'empty' | 'fen' | 'pgn' | 'neither';

export type LoadResult =
  | {
      ok: true;
      tree: GameTree;
      /** How many games the text holds. Only the first is loaded. */
      games: number;
    }
  | { ok: false; problem: LoadProblem };

/** Two ranks or more of piece letters and digits with slashes between them, and no moves. */
const LIKE_FEN = /^[pnbrqk1-8]+(?:\/[pnbrqk0-9]+){2,}/i;
/** A tag, or a word that is a move in English letters: 'e4', 'Nbd7', 'exd8=Q+', 'O-O'. */
const LIKE_PGN =
  /^\s*\[\w+\s+"|(?:^|[\s.])(?:[KQRBN]?[a-h]?[1-8]?x?[a-h][1-9](?:=?[QRBN])?|[O0]-[O0](?:-[O0])?)[+#]?[!?]*(?=$|\s)/m;

export function readLoadText(text: string): LoadResult {
  const refused = (problem: LoadProblem): LoadResult => ({ ok: false, problem });
  if (text.trim() === '') return refused('empty');

  // `normalizeFen` gives null for just the texts `validateFen` refuses.
  const fen = normalizeFen(text);
  if (fen !== null) return { ok: true, tree: GameTree.fromFen(fen), games: 1 };
  if (LIKE_FEN.test(text.trim())) return refused('fen');

  if (!LIKE_PGN.test(text)) return refused('neither');
  try {
    return { ok: true, tree: GameTree.fromPgn(text), games: splitPgn(text).length };
  } catch {
    return refused('pgn');
  }
}
