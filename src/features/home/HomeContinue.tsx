// "Pick up where you left off" on the home page: the next lesson, the puzzle rating and the
// last game, of what there is in the browser. A new visitor has nothing, and sees nothing.
import { ChevronRight } from 'lucide-react';
import { useEffect, useState } from 'react';
import type { Lang } from '@/i18n/config';
import { useI18n } from '@/i18n/react';
import { cx } from '@/lib/cx';
import { localePath } from '@/lib/paths';
import { db } from '@/storage';
import { AppShell } from '@/ui';
import {
  continueFrom,
  countOf,
  NEXT_LINK_ID,
  rememberHome,
  scoreText,
  stageOf,
  type ContinueItems,
  type HomeLesson,
} from './continue';
import styles from './HomeContinue.module.css';

export interface HomeContinueProps {
  lang: Lang;
  /** Every lesson of the site, in teaching order. */
  lessons: HomeLesson[];
}

export function HomeContinue({ lang, lessons }: HomeContinueProps) {
  return (
    <AppShell lang={lang}>
      <Continue lessons={lessons} />
    </AppShell>
  );
}

function Continue({ lessons }: { lessons: HomeLesson[] }) {
  const { lang, t } = useI18n();
  const shown = useContinueItems(lessons);
  if (!shown || countOf(shown.items) === 0) return null;

  const words = t.home.continue;
  const { lesson, rating, game } = shown.items;
  return (
    <section className={cx(styles.section, shown.isNew && styles.arrives)}>
      <h2 className={styles.title}>{words.title}</h2>
      <ul className={styles.items} role="list">
        {lesson && (
          <Item
            href={localePath(lang, `learn/${lesson.id}`)}
            label={words.lesson}
            text={lesson.title}
          />
        )}
        {rating !== null && (
          <Item
            href={localePath(lang, 'puzzles')}
            label={words.puzzles}
            text={words.rating(rating)}
          />
        )}
        {game && (
          <Item
            href={`${localePath(lang, 'review')}?game=${encodeURIComponent(game.id)}`}
            label={words.game}
            text={words.players(game.white, game.black, scoreText(game.result))}
          />
        )}
      </ul>
    </section>
  );
}

function Item({ href, label, text }: { href: string; label: string; text: string }) {
  return (
    <li>
      <a className={styles.item} href={href}>
        <span className={styles.words}>
          <span className={styles.label}>{label}</span>{' '}
          <span className={styles.text} title={text}>
            {text}
          </span>
        </span>
        <ChevronRight className={styles.arrow} size={20} aria-hidden="true" />
      </a>
    </li>
  );
}

interface Shown {
  items: ContinueItems;
  /** The page kept no place free for the list: it slides open instead of being there at once. */
  isNew: boolean;
}

/** Null until what is saved has been read. */
function useContinueItems(lessons: HomeLesson[]): Shown | null {
  const { lang } = useI18n();
  const [shown, setShown] = useState<Shown | null>(null);

  // Read when the page is opened, and again when the visitor comes back to it with the Back
  // button: the browser may then show the page as it was left.
  useEffect(() => {
    let isGone = false;
    const read = async () => {
      const [saved, profile, games] = await Promise.all([
        db.lessons.all(),
        db.puzzles.profile(),
        db.games.list(),
      ]);
      if (isGone) return;
      const items = continueFrom(lessons, { lessons: saved, profile, games });
      const count = countOf(items);
      const stage = stageOf(lessons, saved);
      const next = items.lesson && localePath(lang, `learn/${items.lesson.id}`);
      rememberHome({ count, stage, lesson: items.lesson?.id ?? null });

      // The rest of the page follows two attributes of <html> (see HomePage.astro). A place
      // kept free for the list now gets its right size. Where none was kept, none is made: it
      // would make the board smaller before the visitor's eyes.
      const page = document.documentElement.dataset;
      const isNew = page.continue === undefined;
      if (count === 0) delete page.continue;
      else if (!isNew) page.continue = String(count);
      if (next) document.getElementById(NEXT_LINK_ID)?.setAttribute('href', next);
      if (stage === 'new') delete page.course;
      else page.course = stage;

      setShown({ items, isNew });
    };
    const readAgain = () => void read();
    void read();
    window.addEventListener('pageshow', readAgain);
    return () => {
      isGone = true;
      window.removeEventListener('pageshow', readAgain);
    };
  }, [lang, lessons]);

  return shown;
}
