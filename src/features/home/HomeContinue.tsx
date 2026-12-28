// "Pick up where you left off" on the home page: the next lesson, the puzzles with the
// learner's rank and rating, and the last game or the one that is not finished, of what there is in the browser. A new visitor has nothing, and sees nothing.
import { ChevronRight } from 'lucide-react';
import { useEffect, useState } from 'react';
import type { Lang } from '@/i18n/config';
import type { Dict } from '@/i18n';
import { playerNames } from '@/i18n/playerNames';
import { useI18n } from '@/i18n/react';
import { levelInPlay } from '@/lib/currentGame';
import { cx } from '@/lib/cx';
import { localePath } from '@/lib/paths';
import { rankImage } from '@/lib/ranks';
import { todayOf } from '@/mistakes/plan';
import {
  dayBook,
  db,
  getSettings,
  learnerOf,
  mistakeBook,
  outcomeFor,
  type StoredGame,
} from '@/storage';
import { AppShell } from '@/ui';
import {
  continueFrom,
  countOf,
  lessonPastRules,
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
  const { lesson, puzzles, inPlay, game } = shown.items;
  return (
    <section className={cx(styles.section, shown.isNew && styles.arrives)}>
      <h2 className={styles.title}>{words.title}</h2>
      <ul className={styles.items} role="list">
        {lesson && (
          <Item
            href={localePath(lang, `learn/${lesson.lesson.id}`)}
            label={lesson.isBegun ? words.lessonBegun : words.lesson}
            text={lesson.lesson.title}
          />
        )}
        {puzzles && (
          <Item
            href={localePath(lang, 'puzzles') + (puzzles.mistakes > 0 ? '?theme=mistakes' : '')}
            picture={rankImage(puzzles.rank)}
            label={`${words.puzzles} · ${t.brand.ranks[puzzles.rank].name}`}
            text={
              puzzles.mistakes > 0
                ? t.mistakes.waiting(puzzles.mistakes)
                : words.rating(puzzles.rating)
            }
          />
        )}
        {inPlay !== null && (
          <Item
            href={localePath(lang, 'play')}
            label={words.inPlay}
            text={t.play.players.against(inPlay)}
          />
        )}
        {game && (
          <Item
            href={`${localePath(lang, 'review')}?game=${encodeURIComponent(game.id)}`}
            label={words.game}
            text={gameText(game, t)}
          />
        )}
      </ul>
    </section>
  );
}

/** Who played and how it ended: in words where the game says which side the learner had. */
function gameText(game: StoredGame, t: Dict): string {
  const { players } = playerNames(game, t);
  const learner = learnerOf(game);
  if (learner) return `${players}: ${t.home.continue.outcome[outcomeFor(game.result, learner)]}`;
  const score = scoreText(game.result);
  return score ? `${players}, ${score}` : players;
}

interface ItemProps {
  href: string;
  /** The address of a picture that says nothing the words do not. */
  picture?: string;
  label: string;
  text: string;
}

function Item({ href, picture, label, text }: ItemProps) {
  return (
    <li>
      <a className={styles.item} href={href}>
        {picture && <img className={styles.picture} src={picture} alt="" width="44" height="44" />}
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
      const { rulesSkipped } = getSettings();
      const items = continueFrom(lessons, {
        lessons: saved,
        profile,
        games,
        inPlay: levelInPlay(),
        rulesSkipped,
        mistakes: todayOf(mistakeBook().rows, Date.now()).next.length,
        days: Object.keys(dayBook()).length,
      });
      const count = countOf(items);
      const stage = stageOf(lessons, saved, rulesSkipped);
      const next = items.lesson?.lesson.id ?? null;
      rememberHome({ count, stage, lesson: next });

      // The rest of the page follows three attributes of <html> (see HomePage.astro). A place
      // kept free for the list now gets its right size. Where none was kept, none is made: it
      // would make the board smaller before the visitor's eyes.
      const page = document.documentElement.dataset;
      const isNew = page.continue === undefined;
      if (count === 0) delete page.continue;
      else if (!isNew) page.continue = String(count);
      if (next) {
        document
          .getElementById(NEXT_LINK_ID)
          ?.setAttribute('href', localePath(lang, `learn/${next}`));
      }
      if (stage === 'new') delete page.course;
      else page.course = stage;
      const past = lessonPastRules(lessons, saved, rulesSkipped);
      if (past) {
        delete page.pastRules;
        const link = document.querySelector<HTMLElement>('[data-skip-rules]');
        link?.setAttribute('href', localePath(lang, `learn/${past}`));
        link?.setAttribute('data-skip-rules', past);
      } else page.pastRules = '';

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
