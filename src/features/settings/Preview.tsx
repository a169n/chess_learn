// The board on the settings page. It is a real one: a piece can be picked up to see the dots
// and to hear a move, and the pawn on b7 is one step from promotion.
import { RotateCcw } from 'lucide-react';
import { useCallback, useState } from 'react';
import { Board, MoveText, playSound, soundFor, type BoardMove } from '@/board';
import { applyMove, type Square } from '@/chess';
import { useI18n } from '@/i18n/react';
import { Card, IconButton } from '@/ui';
import styles from './Preview.module.css';

interface Position {
  fen: string;
  lastMove: { from: Square; to: Square };
}

const START: Position = {
  fen: 'r1b1k2r/1P3ppp/2n2q2/3p4/3P4/2N2N2/5PPP/R2QKB1R w KQkq - 0 1',
  lastMove: { from: 'd8', to: 'f6' },
};

/** The position after a move, or null when it cannot be played. */
function after(position: Position, move: BoardMove): Position | null {
  const result = applyMove(position.fen, move);
  return result && { fen: result.fen, lastMove: { from: result.from, to: result.to } };
}

/** The move that shows how fast the pieces go. */
const SHOWN = after(START, { from: 'f3', to: 'e5' }) ?? START;

export interface PreviewState {
  position: Position;
  /** Plays the learner's move. Returns false when it is not one. */
  play: (move: BoardMove) => boolean;
  reset: () => void;
  /** Moves a piece, so that a new speed is seen at once. */
  showSpeed: () => void;
}

export function usePreview(): PreviewState {
  const [position, setPosition] = useState(START);
  const { fen } = position;

  const play = useCallback(
    (move: BoardMove) => {
      const result = applyMove(fen, move);
      if (!result) return false;
      playSound(soundFor(result));
      setPosition({ fen: result.fen, lastMove: { from: result.from, to: result.to } });
      return true;
    },
    [fen],
  );
  const reset = useCallback(() => setPosition(START), []);
  // From the first position the knight goes out; from any other, everything goes home.
  const showSpeed = useCallback(
    () => setPosition((current) => (current === START ? SHOWN : START)),
    [],
  );
  return { position, play, reset, showSpeed };
}

/** The preview as a card of its own, for a window with room beside the settings. */
export function Preview({ preview }: { preview: PreviewState }) {
  const { t } = useI18n();
  return (
    <Card title={t.settings.preview.title} actions={<ResetButton preview={preview} />}>
      <PreviewSquares preview={preview} />
      <p className={styles.hint}>{t.settings.preview.hint}</p>
    </Card>
  );
}

/** The preview without a card, to stand among the settings it shows. */
export function PreviewBoard({ preview }: { preview: PreviewState }) {
  const { t } = useI18n();
  return (
    <div>
      <PreviewSquares preview={preview} />
      <div className={styles.foot}>
        <p className={styles.hint}>{t.settings.preview.hint}</p>
        <ResetButton preview={preview} />
      </div>
    </div>
  );
}

function PreviewSquares({ preview: { position, play } }: { preview: PreviewState }) {
  return (
    <div className={styles.board} data-testid="settings-preview">
      <Board fen={position.fen} movable="both" onMove={play} lastMove={position.lastMove} />
    </div>
  );
}

function ResetButton({ preview: { position, reset } }: { preview: PreviewState }) {
  const { t } = useI18n();
  return (
    <IconButton label={t.settings.preview.reset} onClick={reset} disabled={position === START}>
      <RotateCcw />
    </IconButton>
  );
}

/** A few moves, written in the chosen notation. */
export function NotationSample() {
  const { t } = useI18n();
  return (
    <p className={styles.notation}>
      <span className={styles.label}>{t.settings.preview.notation}</span>{' '}
      <span className={styles.moves} data-testid="notation-sample">
        <MoveText san="Nf3" /> · <MoveText san="Bb5+" /> · <MoveText san="Qxd5" />
      </span>
    </p>
  );
}
