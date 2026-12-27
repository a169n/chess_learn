// The bubble answers: it swells a little for a right move and leans for a wrong one, its sign
// pops, and new words come in. The words themselves are there from the start (Talk.tsx).
import { type RefObject, useLayoutEffect, useRef } from 'react';
import { EASE, play, type Stop } from '@/ui';
import { untilOvertaken } from './overtake';
import type { StatusText } from './statusText';
import styles from './Talk.module.css';

const WORDS = 'words';
type Line = 'title' | 'text' | 'change';

/** `from`: how much of a line is there at once. The bubble is never empty but for a new rank. */
function wordsCome(bubble: HTMLElement, lines: Line[], delay = 0, from = 0.3): void {
  lines.forEach((line, place) => {
    play(
      bubble.querySelector(`[data-words="${line}"]`),
      [
        { transform: 'translateY(5px)', opacity: from },
        { transform: 'translateY(0)', opacity: 1 },
      ],
      { id: WORDS, duration: 200, delay: delay + place * 30, fill: 'backwards' },
    );
  });
}

/** The lines that say something else than before. One that says the same stays as it is. */
export function newLines(before: StatusText, after: StatusText): Line[] {
  return (['title', 'text'] as const).filter((line) => before[line] !== after[line]);
}

/**
 * How long a new rank has the stage, in ms, and what happens in that time. Its picture is small
 * at first, as any sign is, until the ring of light on the board fades.
 */
const RANK_MS = 1700;
const at = (ms: number) => ms / RANK_MS;
const WORDS_AT = 1480;

/**
 * A new rank: its picture grows out of its place in the bubble, as high as the bubble is, with
 * light behind it and its name beside it, and goes back there; then the other words come in. Any press
 * brings it to its end.
 */
function rankComes(
  bubble: HTMLElement,
  picture: HTMLElement,
  { name, years }: NonNullable<StatusText['called']>,
): Stop {
  const [all, small] = [bubble.getBoundingClientRect(), picture.getBoundingClientRect()];
  const size = Math.min(all.height * 0.94, 118);
  const large = size / small.width;
  // At the left, where it comes from: the name has the rest of the bubble.
  const middle = size / 2 + 8;
  const x = all.left + middle - (small.left + small.width / 2);
  const y = all.top + all.height / 2 - (small.top + small.height / 2);
  const there = (scale: number) => `translate(${x}px, ${y}px) scale(${scale})`;
  const here = (scale: number) => `translate(0, 0) scale(${scale})`;

  const add = (className: string) => {
    const element = document.createElement('span');
    element.className = className;
    element.setAttribute('aria-hidden', 'true');
    return element;
  };
  const rays = add(styles.rays);
  const width = size * 1.75;
  rays.style.width = rays.style.height = `${width}px`;
  rays.style.left = `${middle - width / 2}px`;
  rays.style.top = `calc(50% - ${width / 2}px)`;
  const label = add(styles.called);
  label.style.left = `${middle + size / 2 + 12}px`;
  label.append(document.createElement('b'), years);
  label.firstElementChild!.textContent = name;

  const grows = play(
    picture,
    [
      { transform: here(0.3), opacity: 0 },
      { transform: here(1.14), opacity: 1, offset: at(170) },
      { transform: here(1), opacity: 1, offset: at(250) },
      { transform: here(1), opacity: 1, offset: at(360) },
      { transform: there(large * 1.05), opacity: 1, offset: at(650) },
      { transform: there(large), opacity: 1, offset: at(760) },
      { transform: there(large), opacity: 1, offset: at(1430) },
      { transform: here(1), opacity: 1 },
    ],
    { duration: RANK_MS, fill: 'backwards' },
  );
  if (!grows) return () => {};
  bubble.append(rays, label);
  play(
    rays,
    [
      { transform: 'rotate(0deg) scale(0.4)', opacity: 0 },
      { transform: 'rotate(8deg) scale(0.4)', opacity: 0, offset: at(560) },
      { transform: 'rotate(20deg) scale(1)', opacity: 1, offset: at(840) },
      { transform: 'rotate(38deg) scale(1)', opacity: 1, offset: at(1340) },
      { transform: 'rotate(44deg) scale(0.6)', opacity: 0, offset: at(1500) },
      { transform: 'rotate(44deg) scale(0.6)', opacity: 0 },
    ],
    { duration: RANK_MS, easing: 'linear', fill: 'both' },
  );
  play(
    label,
    [
      { transform: 'translateX(-10px)', opacity: 0 },
      { transform: 'translateX(-10px)', opacity: 0, offset: at(560), easing: EASE.settle },
      { transform: 'translateX(0)', opacity: 1, offset: at(760) },
      { transform: 'translateX(0)', opacity: 1, offset: at(1400) },
      { transform: 'translateX(0)', opacity: 0, offset: at(1480) },
      { transform: 'translateX(0)', opacity: 0 },
    ],
    { duration: RANK_MS, fill: 'both' },
  );
  // The heading is there from the start, and gives its place to the large picture for a while.
  play(
    bubble.querySelector('[data-words="title"]'),
    [
      { transform: 'translateY(5px)', opacity: 0.3 },
      { transform: 'translateY(0)', opacity: 1, offset: at(200) },
      { transform: 'translateY(0)', opacity: 1, offset: at(400) },
      { transform: 'translateY(0)', opacity: 0, offset: at(520) },
      { transform: 'translateY(5px)', opacity: 0, offset: at(WORDS_AT) },
      { transform: 'translateY(0)', opacity: 1 },
    ],
    { id: WORDS, duration: RANK_MS },
  );
  wordsCome(bubble, ['text', 'change'], WORDS_AT, 0);

  const end = () => {
    forget();
    rays.remove();
    label.remove();
  };
  // From wherever they are, and not by way of the large picture.
  const forget = untilOvertaken(() => {
    const { transform, opacity } = getComputedStyle(picture);
    grows.onfinish = null;
    grows.cancel();
    end();
    play(
      picture,
      [
        { transform, opacity, offset: 0 },
        { transform: here(1), opacity: 1 },
      ],
      {
        duration: 160,
      },
    );
    wordsCome(bubble, ['title', 'text', 'change'], 60, 0);
  });
  grows.onfinish = end;
  return () => {
    end();
    grows.cancel();
  };
}

export function useBubble(
  bubble: RefObject<HTMLElement | null>,
  said: StatusText,
  change: number | null,
): void {
  const before = useRef<{ said: StatusText; change: number | null } | null>(null);
  const stop = useRef<Stop | null>(null);

  useLayoutEffect(() => {
    const last = before.current;
    before.current = { said, change };
    const element = bubble.current;
    // What was there when the page was opened, or left, is no answer to anything.
    if (!last || !element || last.said.sign === 'loading') return;
    const lines = newLines(last.said, said);
    if (lines.length > 0) {
      stop.current?.();
      stop.current = null;
    }
    const sign = element.querySelector<HTMLElement>('[data-sign]');
    const isRank = !!said.called && !last.said.called && sign !== null;
    // Where everything is, is measured before anything moves.
    if (isRank) stop.current = rankComes(element, sign, said.called!);
    else wordsCome(element, lines);
    if (said.tone !== last.said.tone && said.tone !== 'plain') {
      // It swells to the left alone: at the right the panel ends.
      const isWrong = said.tone === 'wrong';
      const [still, most] = isWrong
        ? ['rotate(0deg) scale(1)', 'rotate(-1.2deg) scale(0.985)']
        : ['scale(1)', 'scale(1.022)'];
      const transformOrigin = isWrong ? '0 58%' : '100% 58%';
      play(
        element,
        [
          { transform: still, transformOrigin },
          { transform: most, transformOrigin, offset: 0.4 },
          { transform: still, transformOrigin },
        ],
        { duration: isWrong ? 300 : 260 },
      );
    }
    if (said.sign !== last.said.sign && said.sign !== 'loading' && !isRank) {
      play(
        sign,
        [
          { transform: 'scale(0.3)', opacity: 0 },
          { transform: 'scale(1.16)', opacity: 1, offset: 0.6 },
          { transform: 'scale(1)', opacity: 1 },
        ],
        { duration: 240 },
      );
    }
    if (change !== null && last.change === null && !isRank) {
      play(
        element.querySelector('[data-words="change"]'),
        [
          { transform: 'translateY(6px)', opacity: 0 },
          { transform: 'translateY(0)', opacity: 1 },
        ],
        { duration: 200, delay: 90, fill: 'backwards' },
      );
    }
  }, [bubble, said, change]);

  useLayoutEffect(() => () => stop.current?.(), []);
}
