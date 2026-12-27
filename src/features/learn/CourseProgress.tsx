// The learner's progress on the course map. The map itself is part of the page and works
// without any script; this puts the progress on it: a panel at the top with the lesson to
// go on with, and the state of each lesson on its card (`[data-lesson]` in the page).
import { ChevronRight, CircleCheck, CircleDashed, CircleDot } from 'lucide-react';
import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import type { Lang } from '@/i18n/config';
import { useI18n } from '@/i18n/react';
import { cx } from '@/lib/cx';
import { localePath } from '@/lib/paths';
import { db, type LessonProgress } from '@/storage';
import { AppShell, LinkButton, ProgressBar } from '@/ui';
import styles from './CourseProgress.module.css';
import { courseProgress, statusOf, type LessonStatus } from './progress';

/** What the map knows of a lesson; the title is ready to be shown. */
export interface CourseLesson {
  id: string;
  title: string;
  steps: number;
}

export interface CourseProgressProps {
  lang: Lang;
  /** Every lesson on the map, in teaching order. */
  lessons: CourseLesson[];
}

export function CourseProgress({ lang, lessons }: CourseProgressProps) {
  return (
    <AppShell lang={lang}>
      <Overlay lessons={lessons} />
    </AppShell>
  );
}

function Overlay({ lessons }: { lessons: CourseLesson[] }) {
  const [saved, setSaved] = useState<LessonProgress[] | null>(null);

  // Read when the map is opened, and again whenever the learner comes back to it: with the
  // Back button of the browser, or from a lesson in another tab.
  useEffect(() => {
    let isGone = false;
    const read = async () => {
      const rows = await db.lessons.all();
      if (!isGone) setSaved(rows);
    };
    const readAgain = () => {
      if (document.visibilityState === 'visible') void read();
    };
    void read();
    window.addEventListener('pageshow', readAgain);
    document.addEventListener('visibilitychange', readAgain);
    return () => {
      isGone = true;
      window.removeEventListener('pageshow', readAgain);
      document.removeEventListener('visibilitychange', readAgain);
    };
  }, []);

  if (!saved) return <ContinuePanel lessons={lessons} saved={[]} isPending />;
  return (
    <>
      <ContinuePanel lessons={lessons} saved={saved} />
      {lessons.map((lesson) => {
        const place = document.querySelector(`[data-lesson="${lesson.id}"]`);
        const status = statusOf(
          saved.find((row) => row.lessonId === lesson.id),
          lesson.steps,
        );
        return place && createPortal(<Status status={status} />, place, lesson.id);
      })}
    </>
  );
}

interface ContinuePanelProps {
  lessons: CourseLesson[];
  saved: LessonProgress[];
  /** What is saved is not known yet: the panel holds its place and says nothing. */
  isPending?: boolean;
}

function ContinuePanel({ lessons, saved, isPending = false }: ContinuePanelProps) {
  const { lang, t } = useI18n();
  const words = t.learn.map;
  const { done, begun, next } = courseProgress(lessons, saved);
  return (
    <section className={cx(styles.panel, isPending && styles.pending)} aria-label={words.progress}>
      <div className={styles.text}>
        {next ? (
          <>
            <p className={styles.label}>
              {next.isBegun ? words.begun : begun ? words.next : words.first}
            </p>
            <p className={styles.title}>{next.lesson.title}</p>
          </>
        ) : (
          <p className={styles.title}>{words.allDone}</p>
        )}
      </div>
      <LinkButton
        className={styles.button}
        variant="primary"
        size="lg"
        href={next ? localePath(lang, `learn/${next.lesson.id}`) : localePath(lang, 'puzzles')}
      >
        {next ? (begun ? t.common.actions.continue : words.start) : words.toPuzzles}
        <ChevronRight aria-hidden="true" />
      </LinkButton>
      <div className={styles.progress}>
        <ProgressBar value={done / lessons.length} label={words.done(done, lessons.length)} />
      </div>
    </section>
  );
}

const STATUS_ICONS = { new: CircleDashed, started: CircleDot, done: CircleCheck };

function Status({ status }: { status: LessonStatus }) {
  const { t } = useI18n();
  const words = t.learn.map.status;
  const Icon = STATUS_ICONS[status.kind];
  return (
    <span className={styles.status} data-status={status.kind}>
      <Icon aria-hidden="true" />
      {status.kind === 'started' ? words.started(status.step) : words[status.kind]}
    </span>
  );
}
