// The page of the puzzle of the day: the puzzle screen with the puzzle of one date, or the calendar.
// Which date, and which of the two, is in the address (../address.ts).
import { useEffect, useState, useSyncExternalStore } from 'react';
import { playSound, soundFor } from '@/board';
import type { Lang } from '@/i18n/config';
import { useI18n } from '@/i18n/react';
import { dateOf, dayFrom, dayOf } from '@/lib/days';
import { hasReturned } from '@/lib/returning';
import { useNow } from '@/lib/useNow';
import { dayBook } from '@/storage';
import { AppShell } from '@/ui';
import { dayUrl, readDayAddress } from '../address';
import { PuzzleScreen } from '../PuzzleScreen';
import { keptPuzzle } from '../session';
import { isOver } from '../solver';
import { createStopwatch } from '../stopwatch';
import { type TrainerState, createTrainer } from '../trainer';
import { replaceAddress, useQuery } from '../useAddress';
import { useView } from '../useView';
import { Calendar } from './Calendar';

/**
 * The day whose puzzle was begun before midnight and is not solved yet, when the page is loaded again
 * after that; null otherwise.
 */
function begunBefore(): number | null {
  const kept = keptPuzzle();
  if (kept?.source !== 'day' || !kept.date || !kept.isOnTime || kept.end) return null;
  const isTouched = kept.hinted || kept.result !== null;
  return isTouched && !dayBook()[kept.date] && hasReturned() ? dayFrom(kept.date) : null;
}

/** Whether another puzzle may take the place of the one on the board: nothing is lost with it. */
function mayGo({ solver }: TrainerState): boolean {
  if (!solver || isOver(solver)) return true;
  return solver.moves.length <= 1 && !solver.hinted && !solver.result;
}

function Day() {
  const { lang } = useI18n();
  const now = useNow();
  const today = dayOf(now);
  const { day: asked, isWrong, isCalendar } = readDayAddress(useQuery(), now);
  const [trainer] = useState(() => createTrainer({ onMove: (move) => playSound(soundFor(move)) }));
  const [watch] = useState(createStopwatch);
  const state = useSyncExternalStore(trainer.subscribe, trainer.getState);

  // The day that is open where the address names none. It does not change at midnight, before the
  // eyes of somebody who is thinking: only when the learner comes back to the page.
  const [own, setOwn] = useState(() => begunBefore() ?? today);
  useEffect(() => {
    const comeBack = () => {
      if (document.visibilityState !== 'hidden' && mayGo(trainer.getState())) {
        setOwn(dayOf(Date.now()));
      }
    };
    const comeFromMemory = (event: PageTransitionEvent) => {
      if (event.persisted) comeBack();
    };
    document.addEventListener('visibilitychange', comeBack);
    window.addEventListener('pageshow', comeFromMemory);
    return () => {
      document.removeEventListener('visibilitychange', comeBack);
      window.removeEventListener('pageshow', comeFromMemory);
    };
  }, [trainer]);

  const day = asked ?? own;
  useEffect(() => trainer.open('day', null, dateOf(day)), [trainer, day]);
  // A date that is none, or that has not come yet, is not left standing over another puzzle.
  useEffect(() => {
    if (isWrong) replaceAddress(dayUrl(lang, null, isCalendar));
  }, [isWrong, isCalendar, lang]);

  const box = useView(isCalendar ? 'calendar' : 'puzzle');
  // The puzzle stays as it is while the calendar is looked at.
  const back = dayUrl(lang, asked === null ? null : dateOf(asked));

  return (
    <div ref={box}>
      {isCalendar ? (
        <Calendar day={day} back={back} today={today} />
      ) : (
        <PuzzleScreen state={state} trainer={trainer} source="day" watch={watch} now={now} />
      )}
    </div>
  );
}

/** The page component: the puzzle of the day inside the site's shell. */
export function DayPage({ lang }: { lang: Lang }) {
  return (
    <AppShell lang={lang}>
      <Day />
    </AppShell>
  );
}
