// What the engine has found for a position: what it is doing (off, loading, the depth it
// has reached) and a row for each of its lines, with the evaluation and the first moves.
// The moves come from the engine as UCI text; they are played through from the position
// to be written the way the notation setting says. A click on a move asks the owner to
// play the line up to that move.
import { useMemo, type ReactNode } from 'react';
import { applyMove, moveNumberLabel, turnOf } from '@/chess';
import { engineRuns, formatScore, scoreWinPercent, type LiveAnalysis } from '@/engine';
import { useI18n } from '@/i18n/react';
import { Spinner } from '@/ui';
import styles from './EngineLines.module.css';
import { MoveText, spaced, useMoveName } from './MoveText';

export interface EngineLinesProps {
  /** What `useAnalysis` returns. */
  analysis: LiveAnalysis;
  /** The position that was analysed: the moves of the lines are played from it. */
  fen: string;
  /**
   * Called for a click on a move, with the moves of its line up to that one, as UCI text
   * (`useGameTree().play` takes each of them). Without it the moves are plain text.
   */
  onPlay?: (ucis: string[]) => void;
  /** How many moves of a line are shown. Default 8. */
  maxMoves?: number;
  /**
   * How many lines the engine was asked for, as the `multipv` option of `useAnalysis`.
   * Room is kept for that many while the engine is on, so that nothing below the list
   * moves when the lines arrive. Default 1.
   */
  multipv?: number;
}

/** A move of a line that could be played: how the engine writes it, SAN, and its place in the game. */
interface LineMove {
  uci: string;
  san: string;
  ply: number;
}

/** The number of half-moves played before a position, as a game tree counts them. */
function plyOf(fen: string): number {
  const written = Number(fen.trim().split(/\s+/)[5]);
  const moveNumber = Number.isInteger(written) && written >= 1 ? written : 1;
  return (moveNumber - 1) * 2 + (turnOf(fen) === 'b' ? 1 : 0);
}

/** The first moves of a line, played one after the other. It ends where a move cannot be played. */
function playThrough(fen: string, pv: string[], limit: number): LineMove[] {
  const moves: LineMove[] = [];
  let position = fen;
  let ply = plyOf(fen);
  for (const uci of pv.slice(0, limit)) {
    const played = applyMove(position, uci);
    if (!played) break;
    ply += 1;
    moves.push({ uci, san: played.san, ply });
    position = played.fen;
  }
  return moves;
}

/**
 * The list keeps its height: every line is one row, cut off where the room ends, and the
 * rows for lines that have not arrived yet are there from the start.
 */
export function EngineLines({
  analysis,
  fen,
  onPlay,
  maxMoves = 8,
  multipv = 1,
}: EngineLinesProps) {
  const { t } = useI18n();
  const nameOf = useMoveName();

  const { status, depth, lines } = analysis;
  const rows = useMemo(
    () => lines.map((line) => ({ line, moves: playThrough(fen, line.pv, maxMoves) })),
    [lines, fen, maxMoves],
  );

  const busy = status === 'loading' || status === 'running';
  let said: string;
  if (status === 'off') said = t.board.engine.off;
  else if (status === 'loading') said = t.board.engine.loading;
  else if (status === 'error') said = engineRuns() ? t.board.engine.failed : t.common.oldBrowser;
  // The engine is done and has no line: the position has no legal move.
  else if (status === 'done' && lines.length === 0) said = t.board.engine.gameOver;
  else said = t.board.engine.depth(depth);

  /** The moves of a line, each behind its number where it needs one: the first, and every move by White. */
  const written = (moves: LineMove[]): ReactNode[] =>
    moves.map((move, index) => (
      <span key={index}>
        {(index === 0 || move.ply % 2 === 1) && (
          <>
            <span className={styles.number}>{moveNumberLabel(move.ply)}</span>{' '}
          </>
        )}
        {onPlay ? (
          <button
            type="button"
            className={styles.move}
            aria-label={nameOf(move.ply, move.san)}
            onClick={() => onPlay(moves.slice(0, index + 1).map(({ uci }) => uci))}
          >
            <MoveText san={move.san} />
          </button>
        ) : (
          <span className={styles.move}>
            <MoveText san={move.san} />
          </span>
        )}
      </span>
    ));

  return (
    <div className={styles.engine} role="group" aria-label={t.board.engine.name}>
      <p className={styles.status} role={status === 'error' ? 'alert' : undefined}>
        <span>{said}</span>
        {busy && (
          <span className={styles.busy} data-busy="" aria-hidden="true">
            <Spinner size={14} />
          </span>
        )}
      </p>
      {status !== 'off' && (
        <ol className={styles.lines} data-waiting={busy ? '' : undefined}>
          {rows.map(({ line, moves }) => (
            <li className={styles.line} key={line.multipv}>
              <span
                className={styles.score}
                data-side={scoreWinPercent(line.score) >= 50 ? 'white' : 'black'}
              >
                {formatScore(line.score)}
              </span>{' '}
              <span
                className={styles.moves}
                data-moves=""
                // The Tab key reaches moves that the row has cut off, and the browser scrolls
                // the row sideways to show them. Left alone it would stay scrolled.
                onBlur={(event) => {
                  const row = event.currentTarget;
                  if (!row.contains(event.relatedTarget)) row.scrollLeft = 0;
                }}
              >
                {spaced(written(moves))}
              </span>
            </li>
          ))}
          {/* The rows that wait for their lines. */}
          {Array.from({ length: Math.max(0, multipv - rows.length) }, (_, index) => (
            <li
              className={styles.empty}
              data-empty-row=""
              aria-hidden="true"
              key={`empty ${index}`}
            />
          ))}
        </ol>
      )}
    </div>
  );
}
