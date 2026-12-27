// The bubble answers: it swells a little for a right move and leans for a wrong one, its sign
// pops, and new words come in. The words themselves are there from the start (Talk.tsx).
import { type RefObject, useLayoutEffect, useRef } from 'react';
import { EASE, play, type Stop } from '@/ui';
import type { StatusText } from './statusText';
import styles from './Talk.module.css';

const WORDS = 'words';

/** `from`: how much of them is there at once. The bubble is never empty but for a new rank. */
function wordsCome(bubble: HTMLElement, delay = 0, from = 0.3): void {
  bubble.querySelectorAll('[data-words]').forEach((line, place) => {
    play(
      line,
      [
        { transform: 'translateY(5px)', opacity: from },
        { transform: 'translateY(0)', opacity: 1 },
      ],
      { id: WORDS, duration: 200, delay: delay + place * 30, fill: 'backwards' },
    );
  });
}

/** How long the picture of a new rank has the stage, in ms. */
const RANK_MS = 1500;

/**
 * A new rank: its picture grows out of its place in the bubble, as high as the bubble is, with
 * light behind it, and goes back there; then the words come in. Any press brings it to its end.
 */
function rankComes(bubble: HTMLElement, picture: HTMLElement): Stop {
  const [all, small] = [bubble.getBoundingClientRect(), picture.getBoundingClientRect()];
  const size = Math.min(all.height * 1.04, 124);
  const large = size / small.width;
  const x = all.left + all.width / 2 - (small.left + small.width / 2);
  const y = all.top + all.height / 2 - (small.top + small.height / 2);
  const there = (scale: number) => `translate(${x}px, ${y}px) scale(${scale})`;

  const rays = document.createElement('span');
  rays.className = styles.rays;
  rays.setAttribute('aria-hidden', 'true');
  const width = size * 1.75;
  rays.style.width = rays.style.height = `${width}px`;
  rays.style.left = `calc(50% - ${width / 2}px)`;
  rays.style.top = `calc(50% - ${width / 2}px)`;

  const played = [
    play(
      picture,
      [
        { transform: 'translate(0, 0) scale(0.4)', opacity: 0, easing: EASE.settle },
        { transform: there(large * 1.07), opacity: 1, offset: 0.25, easing: EASE.both },
        { transform: there(large), opacity: 1, offset: 0.36 },
        { transform: there(large), opacity: 1, offset: 0.72, easing: EASE.both },
        { transform: 'translate(0, 0) scale(1)', opacity: 1 },
      ],
      { duration: RANK_MS, easing: 'linear', fill: 'backwards' },
    ),
    play(
      rays,
      [
        { transform: 'rotate(0deg) scale(0.4)', opacity: 0 },
        { transform: 'rotate(8deg) scale(0.4)', opacity: 0, offset: 0.12 },
        { transform: 'rotate(20deg) scale(1)', opacity: 1, offset: 0.36 },
        { transform: 'rotate(42deg) scale(1)', opacity: 1, offset: 0.66 },
        { transform: 'rotate(52deg) scale(0.6)', opacity: 0, offset: 0.84 },
        { transform: 'rotate(52deg) scale(0.6)', opacity: 0 },
      ],
      { duration: RANK_MS, easing: 'linear', fill: 'both' },
    ),
  ];
  if (!played[0]) return () => {};
  bubble.append(rays);
  wordsCome(bubble, RANK_MS * 0.86, 0);

  // Brought to the end quickly, not cut off.
  const hurry = () => {
    for (const animation of played) animation?.updatePlaybackRate(7);
    wordsCome(bubble, 60, 0);
    forget();
  };
  const forget = () => {
    window.removeEventListener('pointerdown', hurry, true);
    window.removeEventListener('keydown', hurry, true);
  };
  window.addEventListener('pointerdown', hurry, true);
  window.addEventListener('keydown', hurry, true);
  played[0].onfinish = () => {
    forget();
    rays.remove();
  };
  return () => {
    forget();
    for (const animation of played) animation?.cancel();
    rays.remove();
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
    const isNew = last.said.title !== said.title || last.said.text !== said.text;
    if (isNew) {
      stop.current?.();
      stop.current = null;
    }
    const sign = element.querySelector<HTMLElement>('[data-sign]');
    if (said.rank && !last.said.rank && sign) {
      stop.current = rankComes(element, sign);
      return;
    }
    if (isNew) wordsCome(element);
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
    if (said.sign !== last.said.sign && said.sign !== 'loading') {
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
    if (change !== null && last.change === null) {
      play(
        element.querySelector('[data-testid="change"]'),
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
