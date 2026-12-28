// The board kit: the chessboard and what stands round it. A screen with a board takes its
// parts from '@/board', not from the files here.
export { Board } from './Board';
export type { ArrowTone, BoardArrow, BoardMove, BoardProps, SquareTone } from './Board';

export { BoardFallback } from './BoardFallback';
export type { BoardFallbackProps } from './BoardFallback';

export { BoardLayout } from './BoardLayout';
export type { BoardLayoutProps } from './BoardLayout';

export { EngineLines } from './EngineLines';
export type { EngineLinesProps } from './EngineLines';

export { EvalBar } from './EvalBar';
export type { EvalBarProps } from './EvalBar';

export { GameNav } from './GameNav';
export type { GameNavProps } from './GameNav';

export { LabelBadge } from './LabelBadge';
export type { LabelBadgeProps } from './LabelBadge';

export { MoveList } from './MoveList';
export type { MoveListProps } from './MoveList';

export { MoveText } from './MoveText';
export type { MoveTextProps } from './MoveText';

export {
  PIECE_CODES,
  PieceIcon,
  boardPieces,
  figurineSet,
  holdPieces,
  loadPieces,
  pieceImage,
} from './pieces';
export type { PieceCode, PieceIconProps, PieceSet } from './pieces';

export { PlayerBar } from './PlayerBar';
export type { PlayerBarProps } from './PlayerBar';

export { PROMOTION_PIECES, PromotionPicker } from './PromotionPicker';
export type { PromotionPickerProps, PromotionPiece } from './PromotionPicker';

export { playSound, soundFor } from './sounds';
export type { SoundKind } from './sounds';

export { ARROW_COLORS, BOARD_THEMES, TONE_COLORS, squareTexture, themeColors } from './themes';
export type { BoardTheme } from './themes';

export { isSideBySide, useLowWindow, useSideBySide } from './sideBySide';
export { scrollToStart } from './startOfScreen';

export { spokenMove } from './spokenMove';
export type { SpokenMove } from './spokenMove';

export { useGameTree } from './useGameTree';
export type { GameTreeState } from './useGameTree';
