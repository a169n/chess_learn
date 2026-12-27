// Answers what happens in a puzzle with a movement on the board, and tells Tai where to look.
// What has happened and where Tai looks is decided in moments.ts.
import { type PointerEvent, type RefObject, useEffect, useLayoutEffect, useRef } from 'react';
import {
  flash,
  glow,
  setUp,
  shakeHead,
  shine,
  type Stop,
  type TaiCues,
  tipKing,
  untilOvertaken,
} from '@/ui';
import {
  feelingAt,
  type Glance,
  glancesFor,
  matedBy,
  type Moment,
  momentOf,
  pieceOf,
} from './moments';
import type { SolverState } from './solver';

/** Whatever the last moment has started and is not over goes with the next one. */
function answer(board: HTMLElement, moment: Moment): Stop[] {
  switch (moment.kind) {
    case 'new':
      setUp(board);
      return [];
    case 'hint':
      glow(board, moment.square);
      return [];
    case 'move': {
      const { move, how } = moment;
      const by = { square: move.to, piece: pieceOf(move) };
      const king = matedBy(move);
      const tips = king ? [tipKing(board, king, by)] : [];
      if (how === 'page') return tips;
      const flashes = flash(board, by.square, by.piece);
      if (how === 'wrong') return [flashes, shakeHead(board, by.square, by.piece)];
      if (how === 'right') return [flashes];
      return [flashes, ...tips, shine(board, { ...by, isWon: how === 'solved' })];
    }
  }
}

export interface MomentsOptions {
  solver: SolverState | null;
  /** What Tai says: Tai looks at the bubble when it is something else. */
  words: string;
  /** An element with the board in it. */
  board: RefObject<HTMLElement | null>;
  tai: RefObject<TaiCues | null>;
}

/** Gives a function for a press on the board: Tai looks where the learner's hand goes. */
export function useMoments({ solver, words, board, tai }: MomentsOptions) {
  const before = useRef<{ solver: SolverState | null; words: string }>({ solver: null, words: '' });
  const stops = useRef<Stop[]>([]);
  const glances = useRef<number[]>([]);
  const forget = useRef<Stop>(null);
  /** The wrong moves in the puzzle that is on the board. */
  const wrongs = useRef(0);

  function lookAround(all: Glance[]): void {
    for (const timer of glances.current) window.clearTimeout(timer);
    glances.current = all.map(({ at, after }) =>
      window.setTimeout(() => {
        const whole = board.current;
        const square = typeof at === 'string' ? null : `[data-square="${at.square}"]`;
        const target = at === 'words' ? null : square ? whole?.querySelector(square) : whole;
        tai.current?.look(target ?? null);
      }, after),
    );
  }

  // Before the change is painted: a colour that is to come up softly must not be there first.
  useLayoutEffect(() => {
    const last = before.current;
    before.current = { solver, words };
    const moment = momentOf(last.solver, solver);
    if (moment && board.current) {
      for (const stop of stops.current) stop();
      stops.current = answer(board.current, moment);
    }
    if (moment || last.words !== words) {
      if (last.solver?.puzzle !== solver?.puzzle) wrongs.current = 0;
      if (moment?.kind === 'move' && moment.how === 'wrong') wrongs.current += 1;
      tai.current?.notice();
      forget.current?.();
      tai.current?.react(feelingAt(moment, solver, wrongs.current));
      // The next press goes first: Tai is at rest in a moment.
      forget.current = untilOvertaken(() => tai.current?.rest());
      lookAround(glancesFor(moment, solver));
    }
  });

  useEffect(
    () => () => {
      for (const stop of stops.current) stop();
      for (const timer of glances.current) window.clearTimeout(timer);
      forget.current?.();
      // An effect that runs twice begins anew.
      stops.current = [];
      glances.current = [];
    },
    [],
  );

  return (event: PointerEvent): void => {
    if (solver?.phase !== 'solving' || !(event.target instanceof Element)) return;
    const square = event.target.closest('[data-square]');
    if (!square) return;
    lookAround([]);
    tai.current?.notice();
    tai.current?.look(square);
  };
}
