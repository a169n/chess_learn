// Below the board once the puzzle of the day has ended: the last seven days as prints, a way to send
// the puzzle to a friend, and the calendar.
import { CalendarDays, Share2 } from 'lucide-react';
import { useState } from 'react';
import { dayText as dateText, weekdayText } from '@/i18n/format';
import { useI18n } from '@/i18n/react';
import { dateOf, dayFrom, daysTo, localDate, thingImage } from '@/lib/days';
import type { DayBook } from '@/storage';
import { Button, LinkButton, useToast } from '@/ui';
import { dayUrl } from '../address';
import type { SolverState } from '../solver';
import { follow } from '../useAddress';
import styles from './DayEnd.module.css';
import { Print } from './Print';
import { share } from './share';
import { foundOn, shareText } from './words';

export interface DayEndProps {
  solver: SolverState;
  /** The date of the puzzle. */
  date: string;
  days: DayBook;
  /** The day of the learner's calendar. */
  today: number;
  /** The address of the calendar. */
  calendar: string;
}

export function DayEnd({ solver, date, days, today, calendar }: DayEndProps) {
  const { lang, t } = useI18n();
  const { show } = useToast();
  const words = t.day;
  /** The address, for the learner to copy by hand. */
  const [toCopy, setToCopy] = useState<string | null>(null);

  const found = foundOn(date, days);
  const isSolved = date in days;
  // The seven days up to today, or to that of the puzzle when it is an old one. That of a friend
  // further east can be solved a day ahead: then its print is there as well.
  const newest = dateOf(today + 1) in days ? today + 1 : today;
  const last = today - dayFrom(date)! < 7 ? newest : dayFrom(date)!;

  async function send(): Promise<void> {
    const text = shareText(solver, { t, lang, date, isClean: days[date] === 'c' });
    const url = new URL(dayUrl(lang, date), window.location.href).href;
    const shared = await share(text, url);
    if (shared === 'copied') show(words.share.copied, 'success');
    setToCopy(shared === 'refused' ? url : null);
  }

  return (
    <section className={styles.end} aria-label={words.calendar.title} data-testid="day-end">
      {/* How long the trail is stands among the figures. What was found with this puzzle is here also
          when a new rank had the bubble. */}
      {found && (
        <p className={styles.trail}>
          <img src={thingImage(found)} alt="" width="28" height="28" />
          {words.things[found].name} · {words.inDays(daysTo(found))}
        </p>
      )}
      <ol className={styles.week} role="list" aria-label={words.calendar.week}>
        {Array.from({ length: 7 }, (_, i) => {
          const day = last - 6 + i;
          const how = days[dateOf(day)];
          const state = how ? words.calendar.solved[how] : words.calendar.notSolved;
          return (
            <li key={day} data-today={day === today || undefined}>
              <span aria-hidden="true">{weekdayText(localDate(day), lang)}</span>
              {how ? <Print how={how} /> : <i className={styles.none} />}
              <span className="visually-hidden">
                {dateText(localDate(day), lang)}: {state}
              </span>
            </li>
          );
        })}
      </ol>
      <div className={styles.buttons}>
        {isSolved && (
          <Button icon={<Share2 />} onClick={() => void send()}>
            {words.share.button}
          </Button>
        )}
        <LinkButton icon={<CalendarDays />} href={calendar} onClick={follow}>
          {words.share.calendar}
        </LinkButton>
      </div>
      {toCopy && (
        <label className={styles.copy}>
          {words.share.byHand}
          <input
            readOnly
            value={toCopy}
            onFocus={(event) => event.currentTarget.select()}
            data-testid="to-copy"
          />
        </label>
      )}
    </section>
  );
}
