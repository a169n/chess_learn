// The calendar of the puzzles of the day: the trail, what was found on it, and a month with a print
// on each day that was solved. Every day that has begun is a link to its puzzle.
import { ArrowLeft, ChevronLeft, ChevronRight } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { dayText as dateText, monthText, weekdayText } from '@/i18n/format';
import { useI18n } from '@/i18n/react';
import {
  FIRST_DAY,
  THINGS,
  dateOf,
  dayOf,
  daysTo,
  localDate,
  thingImage,
  trailOf,
} from '@/lib/days';
import { areDaysKept, useDays } from '@/storage';
import { IconButton, LinkButton } from '@/ui';
import { dayUrl } from '../address';
import { follow } from '../useAddress';
import { useMoveFocus } from '../useMoveFocus';
import styles from './Calendar.module.css';
import { Print } from './Print';
import { trailDays } from './words';

export interface CalendarProps {
  /** The day whose puzzle is on the board: its month is shown first. */
  day: number;
  /** The address of that puzzle. */
  back: string;
  /** The day of the learner's calendar. */
  today: number;
  /** The learner goes to the puzzle of today. */
  onToday: () => void;
}

/** The months are counted from January of the year 0. */
const monthOf = (date: Date) => date.getFullYear() * 12 + date.getMonth();
/** Noon of a day of such a month; day 0 is the last one of the month before. */
const inMonth = (month: number, day: number) =>
  new Date(Math.floor(month / 12), month % 12, day, 12);

export function Calendar({ day, back, today, onToday }: CalendarProps) {
  const { lang, t } = useI18n();
  const words = t.day.calendar;
  const days = useDays();
  const [month, setMonth] = useState(() => monthOf(localDate(day)));
  // At the first or the last month the arrow that was pressed can do no more: the focus goes to the
  // other one, as it does below the board.
  const earlier = useRef<HTMLButtonElement>(null);
  const later = useRef<HTMLButtonElement>(null);
  const moveFocus = useMoveFocus();
  const pressed = useRef<HTMLButtonElement | null>(null);
  useEffect(() => {
    if (pressed.current?.disabled) {
      moveFocus(pressed.current === earlier.current ? later.current : earlier.current);
    }
    pressed.current = null;
  }, [month, moveFocus]);
  function turn(by: -1 | 1): void {
    pressed.current = by < 0 ? earlier.current : later.current;
    setMonth(month + by);
  }
  // Where the clock is behind the first day of all, today is the first.
  const first = Math.min(FIRST_DAY, today);
  const [from, to] = [monthOf(localDate(first)), monthOf(localDate(today))];

  const { days: length, best } = trailOf(trailDays(days), today);
  const count = inMonth(month + 1, 0).getDate();
  // The week begins on Monday in all three languages.
  const blank = (inMonth(month, 1).getDay() + 6) % 7;

  return (
    <div className={styles.page} data-testid="calendar">
      <header className={styles.header}>
        <div>
          <h1 className={styles.title} tabIndex={-1}>
            {words.title}
          </h1>
          <p className={styles.lead}>
            {length > 0 && <strong>{t.day.inDays(length)}</strong>}
            {length > 0 && best > length && ' · '}
            {best > length && words.best(best)}
            {best === 0 && words.none}
          </p>
        </div>
        <LinkButton icon={<ArrowLeft />} href={back} onClick={follow}>
          {words.back}
        </LinkButton>
      </header>

      <ul className={styles.things} role="list" aria-label={words.found}>
        {THINGS.map((thing) => (
          <li key={thing} data-found={best >= daysTo(thing) || undefined}>
            <img src={thingImage(thing)} alt="" width="48" height="48" />
            <span>{t.day.things[thing].name}</span>
            <small>{t.day.inDays(daysTo(thing))}</small>
          </li>
        ))}
      </ul>

      <section className={styles.month}>
        <div className={styles.head}>
          <IconButton
            label={words.earlier}
            onClick={() => turn(-1)}
            ref={earlier}
            disabled={month <= from}
          >
            <ChevronLeft />
          </IconButton>
          <h2 aria-live="polite">{monthText(inMonth(month, 1), lang)}</h2>
          <IconButton
            label={words.later}
            onClick={() => turn(1)}
            ref={later}
            disabled={month >= to}
          >
            <ChevronRight />
          </IconButton>
        </div>
        <div className={styles.weekdays} aria-hidden="true">
          {Array.from({ length: 7 }, (_, i) => (
            // 28 December 2026 is a Monday.
            <span key={i}>{weekdayText(localDate(FIRST_DAY + i), lang)}</span>
          ))}
        </div>
        <ol className={styles.days} role="list" data-testid="month">
          {Array.from({ length: count }, (_, i) => {
            const date = inMonth(month, i + 1);
            const each = dayOf(date.getTime());
            const how = days[dateOf(each)];
            // The day after today is there when a friend further east has sent it, and it is solved.
            const isOpen = (each >= first && each <= today) || (!!how && each === today + 1);
            const isToday = each === today;
            const label = [
              dateText(date, lang),
              isToday && words.today,
              how ? words.solved[how] : words.notSolved,
            ].filter(Boolean);
            const face = how ? <Print how={how} /> : i + 1;
            return (
              <li key={each} style={i === 0 ? { gridColumnStart: blank + 1 } : undefined}>
                {isOpen ? (
                  <a
                    href={dayUrl(lang, isToday ? null : dateOf(each))}
                    onClick={(event) => {
                      follow(event);
                      if (isToday && event.defaultPrevented) onToday();
                    }}
                    aria-label={label.join(', ')}
                    aria-current={isToday ? 'date' : undefined}
                    data-solved={how}
                  >
                    {face}
                    {how && <small>{i + 1}</small>}
                  </a>
                ) : (
                  <span>{i + 1}</span>
                )}
              </li>
            );
          })}
        </ol>
        <ul className={styles.legend} role="list" aria-hidden="true">
          {(['c', 's', 'l'] as const).map((how) => (
            <li key={how}>
              <Print how={how} />
              {words.legend[how]}
            </li>
          ))}
        </ul>
      </section>

      <div className={styles.notes}>
        <p>{words.rest}</p>
        <p>{words.others}</p>
        <p>{words.reminders}</p>
        {!areDaysKept() && <p className={styles.warning}>{words.notKept}</p>}
      </div>
    </div>
  );
}
