// A sentence with moves in it. With figurine notation the piece is the same picture that
// the move list has, not a character of whatever font the device has for it.
import { figurineSet, PieceIcon } from '@/board';
import type { PieceCode } from '@/board';
import { cx } from '@/lib/cx';
import { useSettings } from '@/storage';
import styles from './MoveWords.module.css';

const PIECES: Record<string, PieceCode> = { '♔': 'wK', '♕': 'wQ', '♖': 'wR', '♗': 'wB', '♘': 'wN' };

/** `onLight`: the ground is white, as in the bubble of the puzzles; the pieces are then dark. */
export function MoveWords({ text, onLight = false }: { text: string; onLight?: boolean }) {
  const [{ pieceSet }] = useSettings();
  // Every other part is a move with a figurine in it, which stays on one line.
  return text.split(/(\S*[♔♕♖♗♘]\S*)/).map((part, index) => {
    if (index % 2 === 0) return part;
    return (
      <span className={styles.move} key={index}>
        {part.split(/([♔♕♖♗♘])/).map((piece, at) =>
          PIECES[piece] ? (
            <span className={cx(styles.figurine, onLight && styles.dark)} key={at}>
              <span className="visually-hidden">{piece}</span>
              <PieceIcon piece={PIECES[piece]} set={figurineSet(pieceSet)} />
            </span>
          ) : (
            piece
          ),
        )}
      </span>
    );
  });
}
