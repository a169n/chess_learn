// The chess core: rules, game tree, notation, PGN, material, review labels and openings.
// It does not touch the DOM. Other modules import from '@/chess', not from the files here.

export type { Color, MoveInput, MoveResult, PieceSymbol, Square } from './types';

export {
  START_FEN,
  applyMove,
  attackers,
  isPromotion,
  kingSquare,
  legalDests,
  normalizeFen,
  pieceAt,
  positionStatus,
  turnOf,
  validateFen,
} from './rules';
export type { PositionStatus } from './rules';

export { GameTree } from './tree';
export type { TreeNode } from './tree';

export { formatSan, moveNumberLabel, sanPiece } from './notation';
export type { NotationStyle } from './notation';

export { parseGame, splitPgn } from './pgn';
export type { ParsedGame } from './pgn';

export { PIECE_VALUE, materialBalance } from './material';

export { LABELS } from './labels';
export type { Label } from './labels';

export { OpeningBook, epdOf, hashEpd, loadOpeningBook } from './openings';
export type { OpeningsData } from './openings';
