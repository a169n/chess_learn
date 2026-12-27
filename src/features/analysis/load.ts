// Reads what a learner puts into the Load box: a FEN or a PGN, or neither.
import { GameTree, normalizeFen, splitPgn } from '@/chess';

/**
 * Why a text was refused: there is none, it looks like a FEN or a PGN but is not a good
 * one, or it is neither. A game that is written with Russian piece letters, as in Russian
 * books, is told apart: nothing is wrong with its moves.
 */
export type LoadProblem = 'empty' | 'fen' | 'pgn' | 'russianLetters' | 'neither';

export interface LoadedText {
  tree: GameTree;
  /** How many games the text holds. Only the first is loaded. */
  games: number;
  /** Whether that game has variations: they are left out. */
  variations: boolean;
}

export type LoadResult = ({ ok: true } & LoadedText) | { ok: false; problem: LoadProblem };

/** Two ranks or more of piece letters and digits with slashes between them, and no moves. */
const LIKE_FEN = /^[pnbrqk1-8]+(?:\/[pnbrqk0-9]+){2,}/i;
/** A tag, or a word that is a move in English letters: 'e4', 'Nbd7', 'e2-e4', 'exd8=Q+', 'O-O'. */
const LIKE_PGN =
  /^\s*\[\w+\s+"|(?:^|[\s.])(?:[KQRBN]?[a-h]?[1-8]?[-x]?[a-h][1-9](?:=?[QRBN])?|[O0]-[O0](?:-[O0])?)[+#]?[!?]*(?=$|\s)/m;

/** A move of a piece with its Russian letter: 'Кf3', 'Крe7', 'Лad1', 'Фxh7'. */
const RUSSIAN_MOVE = /(?:^|[\s.])(?:Кр|[КФЛС])[a-h]?[1-8]?[-x:]?[a-h][1-8]/;
/** What may stand in a game beside its moves: comments, and lines that hold a tag. */
const BESIDE_MOVES = /\{[^}]*\}?|;.*|^\s*\[.*\]\s*$/gm;

/** The text without the quotation marks round it. */
const unquoted = (text: string) => text.trim().replace(/^["'“”„«]+|["'“”»]+$/g, '');

export function readLoadText(input: string): LoadResult {
  const refused = (problem: LoadProblem): LoadResult => ({ ok: false, problem });
  if (input.trim() === '') return refused('empty');
  const text = unquoted(input);

  // A FEN is also copied together with its name: 'FEN: 4k3/…'.
  const position = unquoted(text.replace(/^\s*fen\b[\s:]*/i, ''));
  // `normalizeFen` gives null for just the texts `validateFen` refuses.
  const fen = normalizeFen(position);
  if (fen !== null) return { ok: true, tree: GameTree.fromFen(fen), games: 1, variations: false };
  if (LIKE_FEN.test(position)) return refused('fen');

  const russian = RUSSIAN_MOVE.test(text.replace(BESIDE_MOVES, ' '));
  if (!russian && !LIKE_PGN.test(text)) return refused('neither');
  try {
    const tree = GameTree.fromPgn(text);
    const games = splitPgn(text);
    const variations = games[0].replace(BESIDE_MOVES, ' ').includes('(');
    return { ok: true, tree, games: games.length, variations };
  } catch {
    return refused(russian ? 'russianLetters' : 'pgn');
  }
}
