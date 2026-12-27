// Tai notices what happens on a screen: the hook that brings Tai.tsx from one moment to
// the next. A screen says what has happened (`TaiMoment`): what Tai feels at it, and where the eyes
// go. Here is when: at once, or, while the learner steps through many of them, once they stay.
//
//     const tai = useRef<TaiCues>(null);
//     useTaiMoment(tai, { key: 'game 12', feeling: 'alarm', isStep: true, glances }, places);
//     return <Tai mood="worried" life={tai} />;
//
// The mood is drawn at once, whatever moves. Any press ends what is going on within 0.15 s.
//
// `useAttention` is the lower half of it, for a screen that finds out only afterwards what has
// happened (the puzzles).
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

/** Along a move: from where it began to where it ends. */
export function along(
  { from, to }: { from: string; to: string },
  after: number,
  ms = 130,
): Glance[] {
  return [
    { at: { square: from }, after },
    { at: { square: to }, after: after + ms },
  ];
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

export interface Attention {
  /** Tai feels something and looks around; both end with the next press. */
  answer: (
    feeling: Feeling | null,
    glances: TaiMoment['glances'],
    options?: Parameters<TaiCues['react']>[1],
  ) => void;
  look: (at: Glance['at']) => void;
  /** Tai looks at something the learner has just touched. */
  watch: (at: Element | null) => void;
  /** No more glances. */
  stop: () => void;
}

/** What Tai is at, as long as nothing else happens. `places` is asked when Tai looks there. */
export function useAttention(tai: RefObject<TaiCues | null>, places: Places): Attention {
  const now = useRef(places);
  const timers = useRef<number[]>([]);
  const forget = useRef<(() => void) | null>(null);

  function stop(): void {
    for (const timer of timers.current) window.clearTimeout(timer);
    timers.current = [];
    forget.current?.();
    forget.current = null;
  }

  function look(at: Glance['at']): void {
    const { words, board } = now.current;
    const target =
      at === 'words'
        ? words()
        : at === 'board'
          ? board()
          : board()?.querySelector(`[data-square="${at.square}"]`);
    tai.current?.look(target ?? null);
  }

  useLayoutEffect(() => {
    now.current = places;
  });
  useEffect(() => stop, []);

  return {
    answer: (feeling, glances, options = {}) => {
      stop();
      const ms = tai.current?.react(feeling, options) ?? 0;
      timers.current = glances(ms).map(({ at, after }) => window.setTimeout(() => look(at), after));
      forget.current = untilOvertaken(() => {
        stop();
        tai.current?.rest();
        look('words');
      });
    },
    look,
    watch: (at) => {
      stop();
      tai.current?.notice();
      tai.current?.look(at);
    },
    stop,
  };
}

/** Gives a function that makes Tai look at something the learner has just touched. */
export function useTaiMoment(
  tai: RefObject<TaiCues | null>,
  moment: TaiMoment,
  places: Places,
): (at: Element | null) => void {
  const { answer, look, watch, stop } = useAttention(tai, places);
  const now = useRef(moment);
  const lastAt = useRef(-Infinity);
  /** The step that was answered last. */
  const answered = useRef<string | null>(null);
  const waits = useRef<number>(undefined);

  useLayoutEffect(() => {
    now.current = moment;
  });

  useLayoutEffect(() => {
    const { key, feeling, isStep = false, isNews = false, glances } = now.current;
    const isFirst = lastAt.current === -Infinity;
    stop();
    window.clearTimeout(waits.current);
    const time = performance.now();
    const isRun = isStep && time - lastAt.current < RUN;
    lastAt.current = time;
    tai.current?.notice();

    const feel = (options: Parameters<TaiCues['react']>[1]) => {
      const isKnown = isStep && answered.current === key;
      if (isStep) answered.current = key;
      answer(isKnown ? null : feeling, glances, options);
    };
    if (isFirst && !isNews) {
      // As it was left: nothing has happened yet.
      if (isStep) answered.current = key;
      look('words');
    } else if (isRun) {
      tai.current?.rest();
      waits.current = window.setTimeout(() => feel({ isLate: true }), STAY);
    } else feel(isFirst ? { isNew: true } : {});
    // eslint-disable-next-line react-hooks/exhaustive-deps -- a moment is what its key says
  }, [moment.key]);

  useEffect(() => () => window.clearTimeout(waits.current), []);

  return (at) => {
    window.clearTimeout(waits.current);
    watch(at);
  };
}
