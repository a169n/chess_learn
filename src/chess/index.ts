// The chess core: rules, piece movement for drills, game tree, notation, PGN, material,
// endings, review labels, openings and puzzle themes.
// It does not touch the DOM. Other modules import from '@/chess', not from the files here.

export type { Color, MoveInput, MoveResult, PieceSymbol, Square } from './types';

export {
  START_FEN,
  applyMove,
  attackers,
  isPromotion,
  kingSquare,
  legalDests,
  matedBy,
  normalizeFen,
  pieceAt,
  pieceOf,
  positionStatus,
  turnOf,
  validateFen,
} from './rules';
export type { PositionStatus } from './rules';

export { freeDests, movePiece } from './freeMoves';

export { GameTree } from './tree';
export type { TreeNode } from './tree';

export { formatSan, moveNumberLabel, sanPiece } from './notation';
export type { NotationStyle } from './notation';

export { parseGame, splitPgn, splitPgnInSteps } from './pgn';
export type { ParsedGame } from './pgn';

export { PIECE_VALUE, materialBalance } from './material';

export { endingAt, endingInTags, endingOnBoard } from './ending';
export type { Ending, LossReason } from './ending';

export { LABELS } from './labels';
export type { Label } from './labels';

export { OpeningBook, epdOf, hashEpd, loadOpeningBook } from './openings';
export type { OpeningsData } from './openings';

export { PUZZLE_THEMES, isPuzzleTheme } from './puzzleThemes';
export type { PuzzleTheme } from './puzzleThemes';
