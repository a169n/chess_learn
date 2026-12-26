// The board kit: the chessboard and what stands round it. A screen with a board takes its
// parts from '@/board', not from the files here.
export { Board } from './Board';
export type { ArrowTone, BoardArrow, BoardMove, BoardProps, SquareTone } from './Board';

export { BoardLayout } from './BoardLayout';
export type { BoardLayoutProps } from './BoardLayout';

export { PIECE_CODES, PieceIcon, boardPieces, pieceImage } from './pieces';
export type { PieceCode, PieceIconProps, PieceSet } from './pieces';

export { PROMOTION_PIECES, PromotionPicker } from './PromotionPicker';
export type { PromotionPickerProps, PromotionPiece } from './PromotionPicker';

export { playSound, soundFor } from './sounds';
export type { SoundKind } from './sounds';

export { ARROW_COLORS, BOARD_THEMES, TONE_COLORS } from './themes';
export type { BoardTheme } from './themes';
