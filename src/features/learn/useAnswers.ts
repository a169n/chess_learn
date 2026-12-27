// The board of a lesson answers as the board of a puzzle does: the square of a right answer swells
// with light, a wrong piece shakes its head before it goes back, a mated king tips.
import { type RefObject, useLayoutEffect, useRef } from 'react';
import { kingSquare, pieceAt, positionStatus } from '@/chess';
import { flash, shakeHead, type Stop, tipKing } from '@/ui';
import type { StepState } from './player';

export interface Answer {
  /** The squares that have just got the colour of an answer. */
  squares: string[];
  /** The piece that has moved, 'wR', and where to; null where squares were asked for. */
  by: { square: string; piece: string } | null;
  isWrong: boolean;
  /** The square of the king that was mated. */
  mated: string | null;
}

function pieceOn(fen: string, square: string): string | null {
  const piece = pieceAt(fen, square);
  return piece && piece.color + piece.type.toUpperCase();
}

/** What the last action has brought; null when there is nothing to answer. */
export function answerOf(before: StepState, after: StepState): Answer | null {
  const { mark, fen } = after;
  if (mark && mark !== before.mark) {
    const piece = pieceOn(fen, mark.square);
    const by = piece ? { square: mark.square, piece } : null;
    const king =
      mark.tone === 'correct' && positionStatus(fen).isCheckmate
        ? kingSquare(fen, positionStatus(fen).turn)
        : null;
    return {
      squares: [mark.square],
      by,
      isWrong: mark.tone === 'wrong',
      mated: king,
    };
  }
  // A step that asks for squares: all of them are right, or some are wrong.
  if (after.said === before.said) return null;
  const squares = after.phase === 'solved' ? after.picked : after.wrongSquares;
  return squares.length > 0
    ? { squares: [...squares], by: null, isWrong: after.phase !== 'solved', mated: null }
    : null;
}

/** `screen`: an element with the board in it. `index`: which step it is. */
export function useAnswers(
  screen: RefObject<HTMLElement | null>,
  step: StepState,
  index: number,
): void {
  const before = useRef({ step, index });
  const stops = useRef<Stop[]>([]);
  useLayoutEffect(() => {
    const last = before.current;
    before.current = { step, index };
    const board = screen.current;
    const answer = last.index === index && last.step !== step ? answerOf(last.step, step) : null;
    if (!answer || !board) return;
    for (const stop of stops.current) stop();
    const { squares, by, isWrong, mated } = answer;
    stops.current = squares.map((square) => flash(board, square, by?.piece));
    if (by && isWrong) stops.current.push(shakeHead(board, by.square, by.piece));
    if (by && mated) stops.current.push(tipKing(board, mated, by));
  }, [screen, step, index]);
  useLayoutEffect(
    () => () => {
      for (const stop of stops.current) stop();
      stops.current = [];
    },
    [],
  );
}
