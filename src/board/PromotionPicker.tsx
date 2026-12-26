// The picker that asks what a pawn becomes on the last rank. It lies over the board, on
// the promotion square and the three squares beside it towards the middle, as on chess.com.
import { X } from 'lucide-react';
import { useEffect, useRef, type MouseEvent } from 'react';
import type { Color, Square } from '@/chess';
import { useI18n } from '@/i18n/react';
import { useSettings } from '@/storage';
import { PieceIcon, type PieceCode } from './pieces';
import styles from './PromotionPicker.module.css';

/** What a pawn can become, in the order the picker offers the pieces. */
export const PROMOTION_PIECES = ['q', 'n', 'r', 'b'] as const;

export type PromotionPiece = (typeof PROMOTION_PIECES)[number];

export interface PromotionPickerProps {
  /** The side whose pawn promotes. */
  color: Color;
  /** The square the pawn arrives on. */
  square: Square;
  /** The side at the bottom of the board. */
  orientation: 'white' | 'black';
  onPick: (piece: PromotionPiece) => void;
  /** Called for the cancel button, the Escape key and a click on the board beside the picker. */
  onCancel: () => void;
}

/** The browser's own menu has no business on the board. */
function noMenu(event: MouseEvent): void {
  event.preventDefault();
}

/**
 * Four pieces to choose from and a way out. It is placed inside the board (an element
 * that is `position: relative` and as large as the board) and covers the whole of it, so
 * that nothing else on the board can be clicked until the choice is made.
 */
export function PromotionPicker({
  color,
  square,
  orientation,
  onPick,
  onCancel,
}: PromotionPickerProps) {
  const { t } = useI18n();
  const [settings] = useSettings();
  const queen = useRef<HTMLButtonElement>(null);

  // The focus goes to the queen, so that Enter is enough for the usual choice, and back
  // to where it was when the picker goes away.
  useEffect(() => {
    const before = document.activeElement;
    queen.current?.focus({ preventScroll: true });
    return () => {
      if (before instanceof HTMLElement && before.isConnected) {
        before.focus({ preventScroll: true });
      }
    };
  }, []);

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent): void {
      if (event.key === 'Escape') onCancel();
    }
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [onCancel]);

  // Where the promotion square is on the screen: its column from the left, and whether
  // it is in the upper or the lower half. The picker hangs from that edge of the board.
  const file = square.charCodeAt(0) - 97;
  const column = orientation === 'white' ? file : 7 - file;
  const upperHalf = Number(square[1]) > 4 === (orientation === 'white');
  const names = t.board.promotion;

  return (
    <>
      <div
        className={styles.backdrop}
        data-testid="promotion-backdrop"
        onClick={onCancel}
        onContextMenu={noMenu}
      />
      <div
        role="dialog"
        aria-label={names.title}
        className={styles.picker}
        data-edge={upperHalf ? 'top' : 'bottom'}
        style={{ left: `${column * 12.5}%` }}
        onContextMenu={noMenu}
      >
        {PROMOTION_PIECES.map((piece) => (
          <button
            key={piece}
            ref={piece === 'q' ? queen : undefined}
            type="button"
            className={styles.option}
            aria-label={names[piece]}
            title={names[piece]}
            onClick={() => onPick(piece)}
          >
            <PieceIcon
              piece={`${color}${piece.toUpperCase()}` as PieceCode}
              set={settings.pieceSet}
            />
          </button>
        ))}
        <button
          type="button"
          className={styles.cancel}
          aria-label={names.cancel}
          title={names.cancel}
          onClick={onCancel}
        >
          <X aria-hidden="true" />
        </button>
      </div>
    </>
  );
}
