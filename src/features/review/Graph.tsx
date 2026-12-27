// The evaluation graph: White's chance of winning at each position of the game, as a light
// area on a dark ground, like the evaluation bar laid on its side. A click or a finger on it
// takes the board to that position; the errors are marked in the colours of their labels.
import { useState } from 'react';
import type { PointerEvent } from 'react';
import { LABELS, formatSan, moveNumberLabel } from '@/chess';
import { formatScore } from '@/engine';
import { useI18n } from '@/i18n/react';
import { scoreAt } from '@/review';
import type { GameReview } from '@/review';
import { useSettings } from '@/storage';
import { MoveWords } from './MoveWords';
import styles from './Graph.module.css';
import { graphPoints, plyAt } from './view';

export interface GraphProps {
  review: GameReview;
  /** How many moves have been played at the position on the board. */
  at: number;
  onGo: (moves: number) => void;
  /** The pointer is lifted: the choice is made. Until then the graph must not move under it. */
  onChosen: () => void;
}

export function Graph({ review, at, onGo, onChosen }: GraphProps) {
  const { t } = useI18n();
  const words = t.review.graph;
  const [{ notation }] = useSettings();
  const [pointed, setPointed] = useState<number | null>(null);
  const points = graphPoints(review);
  const last = points.length - 1;

  /** What is at a position: '12… Qxb7' and its evaluation. */
  const nameOf = (index: number) => {
    const move = review.moves[index - 1];
    return move
      ? `${moveNumberLabel(move.ply)}\u00A0${formatSan(move.san, notation)}`
      : words.start;
  };
  const valueOf = (index: number) => {
    const score = scoreAt(review.evals[index]);
    return score ? formatScore(score) : words.chance(Math.round(points[index].white));
  };

  const placeOf = (event: PointerEvent<HTMLElement>) => {
    const box = event.currentTarget.getBoundingClientRect();
    return plyAt((event.clientX - box.left) / Math.max(1, box.width), last);
  };

  const line = points.map(({ x, white }) => `${x},${100 - white}`).join(' ');
  const shown = pointed ?? at;

  return (
    <div
      className={styles.graph}
      data-testid="review-graph"
      // The arrow keys step through the game on the whole page (GameNav), so here too.
      role="slider"
      tabIndex={0}
      aria-label={words.name}
      aria-valuemin={0}
      aria-valuemax={last}
      aria-valuenow={at}
      aria-valuetext={`${nameOf(at)}, ${words.chance(Math.round(points[at].white))}`}
      onPointerDown={(event) => {
        if (event.button !== 0) return;
        event.currentTarget.setPointerCapture(event.pointerId);
        onGo(placeOf(event));
      }}
      onPointerMove={(event) => {
        const place = placeOf(event);
        setPointed(place);
        if (event.buttons & 1 && place !== at) onGo(place);
      }}
      onPointerLeave={() => setPointed(null)}
      onPointerUp={(event) => {
        if (event.pointerType !== 'mouse') setPointed(null);
        if (event.button === 0) onChosen();
      }}
      onPointerCancel={() => setPointed(null)}
    >
      <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
        <polygon className={styles.white} points={`0,100 ${line} 100,100`} />
        <line className={styles.middle} x1="0" y1="50" x2="100" y2="50" />
      </svg>
      <span className={styles.current} style={{ left: `${points[at].x}%` }} />
      {pointed !== null && pointed !== at && (
        <span className={styles.pointed} style={{ left: `${points[pointed].x}%` }} />
      )}
      {points.map(({ x, white, error, isBrilliant }, index) => {
        const label = isBrilliant ? 'superb' : error;
        return (
          label && (
            <span
              className={styles.dot}
              data-error={error ?? undefined}
              data-brilliant={isBrilliant ? '' : undefined}
              data-current={index === at ? '' : undefined}
              key={index}
              style={{ left: `${x}%`, top: `${100 - white}%`, background: LABELS[label].color }}
            />
          )
        );
      })}
      {pointed !== null && (
        <span
          className={styles.tip}
          aria-hidden="true"
          // Kept inside the graph: at the left edge it stands to the right, and the other way round.
          style={{ left: `${points[shown].x}%`, translate: `${-points[shown].x}% 0` }}
        >
          <strong>{valueOf(shown)}</strong> <MoveWords text={nameOf(shown)} />
        </span>
      )}
    </div>
  );
}
