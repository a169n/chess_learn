// Tai beside a line at work: looks out from behind the buttons, next to what is to be done now and
// under what was just said. That place is the same all the time, and it takes no room from the
// words: the line over the buttons is there anyway. What Tai feels is in feels.ts.
import { type Ref, useEffect, useImperativeHandle, useLayoutEffect, useRef } from 'react';
import { PeekingTai, type TaiCues, useTaiMoment } from '@/ui';
import type { Drill } from './drill';
import { momentOf } from './feels';

export interface DrillTaiProps {
  drill: Drill;
  /** An element with the board in it. */
  board: () => Element | null;
  /** Gives a function for a press on the board: Tai looks where the learner's hand goes. */
  watcher: Ref<(at: Element) => void>;
}

const words = () =>
  document.querySelector('[data-testid="feedback"] > *') ??
  document.querySelector('[data-testid="card"]');

/** A line of the text that Tai may stand beside: its end is kept free (DrillScreen.module.css). */
const LINE = 22;

/**
 * In the smallest windows Tai looks over the edge of the dock while there is nothing to do. The
 * words go first: where more than the last line of them reaches there, Tai is away.
 */
function isCrowded(tai: Element, board: Element | null): boolean {
  const dock = tai.closest('[data-dock]')?.getBoundingClientRect();
  const card = document.querySelector('[data-testid="card"]')?.getBoundingClientRect();
  if (!dock || !card) return false;
  const above = dock.top - tai.getBoundingClientRect().top;
  if (above < LINE) return false;
  // A board that is cut off comes back into view in a moment (useBoardInView).
  const cut = Math.min(0, board?.getBoundingClientRect().top ?? 0);
  return card.bottom - cut > window.innerHeight - dock.height - above + LINE;
}

export function DrillTai({ drill, board, watcher }: DrillTaiProps) {
  const tai = useRef<TaiCues>(null);
  const { mood, ...moment } = momentOf(drill);
  const look = useTaiMoment(tai, moment, { words, board });
  useImperativeHandle(watcher, () => look);

  const place = useRef<HTMLDivElement>(null);
  const makeRoom = () =>
    place.current?.toggleAttribute('data-away', isCrowded(place.current, board()));
  useLayoutEffect(() => {
    makeRoom();
    // eslint-disable-next-line react-hooks/exhaustive-deps -- the board is always the same
  }, [drill]);
  // A phone that is turned lays the card out anew while the learner reads it. Every position has a
  // card of its own.
  useEffect(() => {
    if (typeof ResizeObserver === 'undefined') return;
    const observer = new ResizeObserver(makeRoom);
    const around = [
      document.documentElement,
      document.querySelector('[data-testid="card"]'),
      place.current?.closest('[data-dock]'),
      board(),
    ];
    for (const each of around) if (each) observer.observe(each);
    window.addEventListener('resize', makeRoom);
    return () => {
      observer.disconnect();
      window.removeEventListener('resize', makeRoom);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- the board is always the same
  }, [drill.at]);
  return <PeekingTai ref={place} mood={mood} facesLeft life={tai} data-testid="drill-tai" />;
}
