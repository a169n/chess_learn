// Tai notices what happens on a screen: the hook that brings Tai.tsx from one moment to
// the next. A screen says what has happened (`TaiMoment`): what Tai feels at it, and where the eyes
// go. Here is when: at once, or, while the learner steps through many of them, once they stay.
//
//     const tai = useRef<TaiCues>(null);
//     useTaiMoment(tai, { key: 'game 12', feeling: 'alarm', isStep: true, glances }, places);
//     return <Tai mood="worried" life={tai} />;
//
// The mood is drawn at once, whatever moves. Any press ends what is going on within 0.15 s.
import { type RefObject, useEffect, useLayoutEffect, useRef } from 'react';
import { untilOvertaken } from './overtake';
import type { TaiCues } from './Tai';
import type { Feeling } from './taiFeelings';

export interface Glance {
  /** What Tai says, the whole board, or a square of it. */
  at: 'words' | 'board' | { square: string };
  /** After how many ms. */
  after: number;
}

export interface TaiMoment {
  /** Another key is another moment. */
  key: string;
  feeling: Feeling | null;
  /**
   * One of many that the learner goes through. Of those that follow quickly Tai only takes the
   * pose, and answers the one the learner stays at. Coming back to it from something that was no
   * step (a better line, a try) is no news.
   */
  isStep?: boolean;
  /**
   * It has happened just now, although Tai was not there before: the end of a game brings Tai with
   * it. Read where Tai comes only; otherwise what is there when a screen opens is no news.
   */
  isNews?: boolean;
  /** Where Tai looks, one after the other; `ms` is how long the reaction takes. */
  glances: (ms: number) => Glance[];
}

export interface Places {
  words: () => Element | null;
  /** An element with the board in it. */
  board: () => Element | null;
}

/** Steps that come faster than this, in ms, are a run. */
export const RUN = 220;
/** How long the learner has to stay after a run, in ms. */
export const STAY = RUN;

/** Gives a function that makes Tai look at something the learner has just touched. */
export function useTaiMoment(
  tai: RefObject<TaiCues | null>,
  moment: TaiMoment,
  places: Places,
): (at: Element | null) => void {
  const now = useRef({ moment, places });
  const state = useRef({
    lastAt: -Infinity,
    /** The step that was answered last. */
    answered: null as string | null,
    timers: [] as number[],
    forget: null as (() => void) | null,
  });

  function stop(): void {
    const { timers, forget } = state.current;
    for (const timer of timers) window.clearTimeout(timer);
    state.current.timers = [];
    forget?.();
    state.current.forget = null;
  }

  function look(at: Glance['at']): void {
    const { words, board } = now.current.places;
    const target =
      at === 'words'
        ? words()
        : at === 'board'
          ? board()
          : board()?.querySelector(`[data-square="${at.square}"]`);
    tai.current?.look(target ?? null);
  }

  useLayoutEffect(() => {
    now.current = { moment, places };
  });

  useLayoutEffect(() => {
    const { moment } = now.current;
    const own = state.current;
    const isFirst = own.lastAt === -Infinity;
    stop();
    const time = performance.now();
    const isRun = !!moment.isStep && time - own.lastAt < RUN;
    own.lastAt = time;
    tai.current?.notice();

    const answer = (isLate: boolean) => {
      const isNews = !moment.isStep || own.answered !== moment.key;
      if (moment.isStep) own.answered = moment.key;
      const feeling = isNews ? moment.feeling : null;
      const ms = tai.current?.react(feeling, { isLate }) ?? 0;
      own.timers = moment
        .glances(ms)
        .map(({ at, after }) => window.setTimeout(() => look(at), after));
      own.forget = untilOvertaken(() => {
        stop();
        tai.current?.rest();
        look('words');
      });
    };
    if (isFirst && !moment.isNews) {
      // As it was left: nothing has happened yet.
      if (moment.isStep) own.answered = moment.key;
      look('words');
    } else if (isRun) {
      tai.current?.rest();
      own.timers = [window.setTimeout(() => answer(true), STAY)];
    } else answer(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- a moment is what its key says
  }, [moment.key]);

  useEffect(() => stop, []);

  return (at) => {
    stop();
    tai.current?.notice();
    tai.current?.look(at);
  };
}
