// The board of a line answers as the board of a puzzle does: the square of a move swells with
// light, a wrong piece shakes its head before it goes back, a hint glows, a mated king tips, and
// a line that was played from memory ends with a ring of light.
import { type RefObject, useLayoutEffect, useRef } from 'react';
import { kingSquare, type MoveResult } from '@/chess';
import { flash, glow, shakeHead, shine, type Stop, tipKing } from '@/ui';
import { lastPly, nextPly, type Drill } from './drill';

const pieceOf = ({ color, piece, promotion }: MoveResult) =>
  color + (promotion ?? piece).toUpperCase();

function answer(board: Element, before: Drill, after: Drill): Stop[] {
  const { said, astray, news } = after;
  const last = lastPly(after)?.played;
  if (after.isOver && !before.isOver) {
    if (after.way === 'learn' || !last) return [];
    const isWon = after.slips === 0;
    return [shine(board, { square: last.to, piece: pieceOf(last), isWon })];
  }
  if (news === before.news || !said) return [];
  if (said.kind === 'hint') {
    if (after.hint === 1) glow(board, nextPly(after)!.played.from);
    return [];
  }
  const move = astray?.move ?? last;
  if (!move) return [];
  const by = { square: move.to, piece: pieceOf(move) };
  const stops = [flash(board, by.square, by.piece)];
  const isWrong = said.kind !== 'right' && !said.isGood;
  if (isWrong) stops.push(shakeHead(board, by.square, by.piece));
  const king = move.isCheckmate && kingSquare(move.fen, move.color === 'w' ? 'b' : 'w');
  if (king) stops.push(tipKing(board, king, by));
  return stops;
}

/** `board`: an element with the board in it. */
export function useAnswers(board: RefObject<Element | null>, drill: Drill): void {
  const before = useRef(drill);
  const stops = useRef<Stop[]>([]);
  // Before the change is painted: a colour that is to come up softly must not be there first.
  useLayoutEffect(() => {
    const last = before.current;
    before.current = drill;
    if (last === drill || !board.current) return;
    const isAnswered = drill.news !== last.news || drill.at !== last.at || drill.isOver;
    if (!isAnswered) return;
    for (const stop of stops.current) stop();
    stops.current = answer(board.current, last, drill);
  }, [board, drill]);
  useLayoutEffect(
    () => () => {
      for (const stop of stops.current) stop();
      stops.current = [];
    },
    [],
  );
}
