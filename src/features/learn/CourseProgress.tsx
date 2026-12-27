// The learner's progress on the course map. The map itself is part of the page and works
// without any script; this puts the progress on it: a panel at the top with the lesson to
// go on with, and the state of each lesson on its card (`[data-lesson]` in the page).
import { ChevronRight, CircleCheck, CircleDashed, CircleDot, SkipForward } from 'lucide-react';
import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import type { Lang } from '@/i18n/config';
import { useI18n } from '@/i18n/react';
import { cx } from '@/lib/cx';
import { localePath } from '@/lib/paths';
import type { CourseLesson as LessonInCourse } from '@/lib/nextLesson';
import { db, useSettings, type LessonProgress } from '@/storage';
import { AppShell, Button, LinkButton, ProgressBar } from '@/ui';
import styles from './CourseProgress.module.css';
import { courseProgress, statusOf, type LessonStatus } from './progress';

/** What the map knows of a lesson; the title is ready to be shown. */
export interface CourseLesson extends LessonInCourse {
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
  const [{ rulesSkipped }] = useSettings();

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
          rulesSkipped && lesson.level === 0,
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
  const [{ rulesSkipped }, updateSettings] = useSettings();
  const { done, all, begun, next } = courseProgress(lessons, saved, rulesSkipped);
  const isDone = ({ id }: CourseLesson) =>
    saved.some((row) => row.lessonId === id && row.completed);
  const hasRulesLeft = lessons.some((lesson) => lesson.level === 0 && !isDone(lesson));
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
          <p className={styles.title}>{lessons.every(isDone) ? words.allDone : t.skip.map.end}</p>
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
        <ProgressBar
          value={done / all}
          label={(rulesSkipped ? t.skip.map : words).done(done, all)}
        />
      </div>
      {(hasRulesLeft || rulesSkipped) && (
        <div className={styles.rules}>
          {rulesSkipped ? <a href="#level-1">{t.skip.map.after}</a> : <span>{t.skip.map.ask}</span>}
          <Button size="sm" onClick={() => updateSettings({ rulesSkipped: !rulesSkipped })}>
            {rulesSkipped ? t.skip.map.undo : t.skip.map.rules}
          </Button>
        </div>
      )}
    </section>
  );
}

const STATUS_ICONS = {
  new: CircleDashed,
  started: CircleDot,
  done: CircleCheck,
  skipped: SkipForward,
};

function Status({ status }: { status: LessonStatus }) {
  const { t } = useI18n();
  const words = t.learn.map.status;
  const Icon = STATUS_ICONS[status.kind];
  return (
    <span className={styles.status} data-status={status.kind}>
      <Icon aria-hidden="true" />
      {status.kind === 'started'
        ? words.started(status.step)
        : status.kind === 'skipped'
          ? t.skip.map.status
          : words[status.kind]}
    </span>
  );
}
