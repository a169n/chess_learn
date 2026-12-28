// The learner's figures on their way from one value to the next. The new value stands in the page
// at once, for whoever reads it there; these hooks show the way to it. Each gives a ref for the
// element that moves. `null` is a value that is not known yet: what comes after it is no news.
// `wait` is how much later than usual they move. A press brings all of them to their end.
import { type RefObject, useLayoutEffect, useRef } from 'react';
import { EASE, hurry, play, untilOvertaken, useMoves } from '@/ui';
import {
  COUNT_MS,
  countAt,
  fillFrames,
  flameDoes,
  flameSize,
  signed,
  type Way,
  WHEN,
} from './figures';
import styles from './Results.module.css';

/**
 * Shows the change for a moment at the upper right corner of a figure, for the eyes alone: small,
 * so that it has room there before the next one. Returns the way to end it soon.
 */
function rise(figure: HTMLElement, change: number, delay: number): () => void {
  const note = document.createElement('span');
  note.className = change < 0 ? `${styles.rise} ${styles.fall}` : styles.rise;
  note.setAttribute('aria-hidden', 'true');
  note.textContent = signed(change);
  figure.append(note);
  // What is lost sinks.
  const way = change < 0 ? -1 : 1;
  const shown = play(
    note,
    [
      { transform: `translateY(${way * 6}px)`, opacity: 0 },
      { transform: 'translateY(0)', opacity: 1, offset: 0.2 },
      { transform: 'translateY(0)', opacity: 1, offset: 0.7 },
      { transform: `translateY(${way * -4}px)`, opacity: 0 },
    ],
    { duration: 1200, delay, fill: 'both' },
  );
  if (!shown) note.remove();
  else shown.onfinish = shown.oncancel = () => note.remove();
  return () => {
    // One that has not come yet does not come for the blink of an eye.
    if (Number(shown?.currentTime ?? 0) < delay) note.remove();
    else hurry(shown);
  };
}

/** The rating counts, and by how much it has changed rises beside it. */
export function useRating(rating: number | null, wait: number): RefObject<HTMLElement | null> {
  const element = useRef<HTMLElement>(null);
  const before = useRef<number | null>(null);
  /** The number that is to be seen, which may be on its way. */
  const seen = useRef<number | null>(null);
  const isMoving = useMoves();
  useLayoutEffect(() => {
    const last = before.current;
    before.current = rating;
    const letters = element.current?.firstChild;
    const from = seen.current;
    seen.current = rating;
    if (rating === null || last === null || from === null || !letters) return;
    if (from === rating || !isMoving || document.visibilityState === 'hidden') {
      letters.nodeValue = String(rating);
      return;
    }
    const show = (number: number) => {
      if (seen.current === number && letters.nodeValue === String(number)) return;
      seen.current = number;
      letters.nodeValue = String(number);
    };
    show(from);
    const delay = (rating < last ? WHEN.failed : WHEN.solved).rating + wait;
    const figure = element.current?.parentElement;
    const endNote = last !== rating && figure ? rise(figure, rating - last, delay) : null;
    const start = performance.now() + delay;
    let frame = 0;
    const tick = (now: number) => {
      const part = (now - start) / COUNT_MS;
      if (part >= 0) show(countAt(from, rating, part));
      if (part < 1) frame = requestAnimationFrame(tick);
    };
    const timer = window.setTimeout(() => {
      frame = requestAnimationFrame(tick);
    }, delay);
    const stop = () => {
      window.clearTimeout(timer);
      cancelAnimationFrame(frame);
    };
    const forget = untilOvertaken(() => {
      stop();
      show(rating);
      endNote?.();
    });
    return () => {
      forget();
      stop();
    };
  }, [rating, wait, isMoving]);
  return element;
}

/** What a press hurries. Returns the way to stop it. */
function untilOver(animation: Animation | null): () => void {
  const forget = untilOvertaken(() => hurry(animation));
  return () => {
    forget();
    animation?.cancel();
  };
}

/** The flame lights up, grows with a long streak and goes out. */
export function useFlame(streak: number | null, wait: number): RefObject<SVGSVGElement | null> {
  const flame = useRef<SVGSVGElement>(null);
  const before = useRef<number | null>(null);
  useLayoutEffect(() => {
    const last = before.current;
    before.current = streak;
    const does = last === null || streak === null ? null : flameDoes(last, streak);
    const element = flame.current;
    if (!does || !element || last === null || streak === null) return;
    const size = flameSize(streak);
    // A flame that is lit is there with the number beside it; one that burns waits for its turn.
    const delay = does === 'lights' ? 0 : WHEN.solved.flame + wait;
    if (does === 'dies') {
      // It sinks into itself, over the outline that is there from now on.
      const old = element.cloneNode(true) as SVGSVGElement;
      old.classList.add(styles.dying);
      element.after(old);
      const sinks = play(
        old,
        [
          { transform: `scale(${flameSize(last)})`, opacity: 1 },
          { transform: 'scale(0.7, 0.35)', opacity: 0 },
        ],
        { duration: 420, delay: WHEN.failed.flame, easing: 'ease-in', fill: 'both' },
      );
      if (!sinks) old.remove();
      else sinks.onfinish = sinks.oncancel = () => old.remove();
      return untilOver(sinks);
    }
    const over = does === 'burns' ? 1.1 : 1.3;
    const from = does === 'lights' ? 'scale(0.6, 0.3)' : `scale(${flameSize(last)})`;
    const burns = play(
      element,
      [
        { transform: from, opacity: does === 'lights' ? 0.3 : 1 },
        { transform: `scale(${size * over * 0.94}, ${size * over})`, opacity: 1, offset: 0.45 },
        { transform: `scale(${size})`, opacity: 1 },
      ],
      { duration: does === 'burns' ? 260 : 420, delay, fill: 'backwards', easing: EASE.both },
    );
    return untilOver(burns);
  }, [streak, wait]);
  return flame;
}

/** One more day on the trail: its print is set down, from above, as a hoof is. */
export function usePrint(days: number | null, wait: number): RefObject<HTMLSpanElement | null> {
  const print = useRef<HTMLSpanElement>(null);
  const before = useRef<number | null>(null);
  useLayoutEffect(() => {
    const last = before.current;
    before.current = days;
    if (last === null || days === null || days <= last) return;
    const steps = play(
      print.current,
      [
        { transform: 'translateY(-7px) scale(1.35)', opacity: last === 0 ? 0 : 0.4 },
        { transform: 'translateY(0) scale(0.92)', opacity: 1, offset: 0.6 },
        { transform: 'none', opacity: 1 },
      ],
      { duration: 300, delay: WHEN.solved.flame + wait, fill: 'backwards', easing: EASE.both },
    );
    return untilOver(steps);
  }, [days, wait]);
  return print;
}

/** The bar fills up to where it is, by way of its end when that is a new level. */
export function useWay(
  level: number | null,
  part: number,
  wait: number,
): RefObject<HTMLDivElement | null> {
  const fill = useRef<HTMLDivElement>(null);
  const before = useRef<Way | null>(null);
  useLayoutEffect(() => {
    const last = before.current;
    const now = level === null ? null : { level, part };
    before.current = now;
    if (!last || !now || (last.level === level && last.part === part)) return;
    const isUp = now.level > last.level;
    const fills = play(fill.current, fillFrames(last, now), {
      duration: isUp ? 620 : 420,
      delay: WHEN.solved.bar + wait,
      fill: 'backwards',
    });
    return untilOver(fills);
  }, [level, part, wait]);
  return fill;
}
