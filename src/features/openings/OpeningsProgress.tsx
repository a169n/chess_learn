// What the learner has done, on the list of openings: one panel with what to do now, the openings
// of the learner's own games, and on each card how much of it is known (`[data-opening]` in the page).
import { ChevronRight } from 'lucide-react';
import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { loadOpeningBook } from '@/chess';
import { openingName } from '@/i18n/openingName';
import type { Lang } from '@/i18n/config';
import { useI18n } from '@/i18n/react';
import { localePath } from '@/lib/paths';
import { db, learnerOf, useOpeningRows } from '@/storage';
import { AppShell, LinkButton } from '@/ui';
import { openingsOf, type PlayedOpening } from './fromGames';
import styles from './OpeningsProgress.module.css';
import {
  dueTasks,
  hashOf,
  knownLines,
  nextTask,
  openingInWork,
  type OpeningCard,
  type Task,
} from './plan';

export interface OpeningsProgressProps {
  lang: Lang;
  /** Every opening that is written, in the order of the list. */
  openings: OpeningCard[];
}

export function OpeningsProgress({ lang, openings }: OpeningsProgressProps) {
  return (
    <AppShell lang={lang}>
      <Overlay openings={openings} />
    </AppShell>
  );
}

const linkTo = (lang: Lang, { opening, way, line }: Task) =>
  localePath(lang, `openings/${opening}`) + hashOf(way, line);

function Overlay({ openings }: { openings: OpeningCard[] }) {
  const { t } = useI18n();
  const rows = useOpeningRows();
  return (
    <>
      <NowPanel openings={openings} />
      <OwnGames openings={openings} />
      {openings.map((card) => {
        const place = document.querySelector(`[data-opening="${card.id}"]`);
        if (!place) return null;
        const known = knownLines(card, rows);
        return (
          known > 0 &&
          createPortal(
            <span className={styles.known} data-known>
              {t.openingTrainer.known(known, card.lines.length)}
            </span>,
            place,
            card.id,
          )
        );
      })}
    </>
  );
}

/** The one thing to do now: repeat what is due, go on with an opening, or begin with the first. */
function NowPanel({ openings }: { openings: OpeningCard[] }) {
  const { lang, t } = useI18n();
  const words = t.openingTrainer.panel;
  const rows = useOpeningRows();
  const [now] = useState(() => Date.now());
  const due = dueTasks(openings, rows, now);
  const inWork = openingInWork(openings, rows, now);
  const first = openings.find((card) => card.recommended && nextTask(card, rows, now));

  let label: string;
  let title: string;
  let href: string;
  let button: string;
  if (due.length > 0) {
    label = words.dueText;
    title = words.due(due.length);
    href = linkTo(lang, due[0]);
    button = words.repeat;
  } else if (inWork) {
    label = words.inWork;
    title = inWork.name;
    href = localePath(lang, `openings/${inWork.id}`);
    button = words.goOn;
  } else if (first) {
    label = words.first;
    title = first.name;
    href = localePath(lang, `openings/${first.id}`);
    button = words.begin;
  } else {
    return null;
  }
  return (
    <section className={styles.now} aria-label={words.label}>
      <div className={styles.text}>
        <p className={styles.label}>{label}</p>
        <p className={styles.title}>{title}</p>
      </div>
      <LinkButton className={styles.button} variant="primary" size="lg" href={href}>
        {button}
        <ChevronRight aria-hidden="true" />
      </LinkButton>
    </section>
  );
}

/** How many of them are shown. */
const MOST = 3;

function OwnGames({ openings }: { openings: OpeningCard[] }) {
  const { lang, t } = useI18n();
  const words = t.openingTrainer.games;
  const [played, setPlayed] = useState<PlayedOpening[] | null>(null);
  const [hasGames, setHasGames] = useState(true);

  useEffect(() => {
    let isGone = false;
    void (async () => {
      const games = (await db.games.list()).filter((game) => learnerOf(game));
      if (isGone) return;
      setHasGames(games.length > 0);
      if (games.length === 0) return;
      const known = (id: string) => openings.some((card) => card.id === id);
      // The names of what is not here come from the book; without it there are fewer of them.
      const book = await loadOpeningBook().catch(() => null);
      if (!isGone) setPlayed(openingsOf(games, book, known));
    })();
    return () => {
      isGone = true;
    };
  }, [openings]);

  if (!hasGames) {
    return (
      <p className={styles.bring}>
        {words.bring}{' '}
        <a href={`${localePath(lang, 'review')}?from=chesscom`}>
          {words.bringLink}
          <ChevronRight size={16} aria-hidden="true" />
        </a>
      </p>
    );
  }
  if (!played || played.length === 0) return null;
  return (
    <section className={styles.games} aria-labelledby="own-openings">
      <h2 id="own-openings">{words.title}</h2>
      <ul className={styles.list} role="list">
        {played.slice(0, MOST).map(({ side, games, won, lost, id, family }) => {
          const card = openings.find((each) => each.id === id);
          const text = (
            <>
              <span className={styles.name}>
                {card ? card.name : openingName(family ?? '', lang)}
              </span>
              <span className={styles.score}>
                {words.side[side]} · {words.score(games, won, lost)}
              </span>
            </>
          );
          return (
            <li key={`${side} ${id ?? family}`} data-played={id ?? family}>
              {card ? (
                <a className={styles.played} href={localePath(lang, `openings/${card.id}`)}>
                  {text}
                  <span className={styles.learn}>
                    {words.learn}
                    <ChevronRight size={16} aria-hidden="true" />
                  </span>
                </a>
              ) : (
                <div className={styles.played}>
                  {text}
                  <span className={styles.none}>{words.none}</span>
                </div>
              )}
            </li>
          );
        })}
      </ul>
    </section>
  );
}
