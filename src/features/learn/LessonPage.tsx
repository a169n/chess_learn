// What a lesson page mounts. The page hands it the one lesson it shows: a script of the
// site never holds the lessons (see '@/content/lessons').
import { useEffect, useState } from 'react';
import type { Lesson } from '@/content/lessons/schema';
import type { Lang } from '@/i18n/config';
import { db, type LessonProgress } from '@/storage';
import { AppShell } from '@/ui';
import { LessonPlayer, type NextLesson } from './LessonPlayer';
import { LessonSkeleton } from './LessonSkeleton';

export interface LessonPageProps {
  lang: Lang;
  lesson: Lesson;
  next: NextLesson | null;
}

export function LessonPage({ lang, lesson, next }: LessonPageProps) {
  return (
    <AppShell lang={lang}>
      <SavedLesson lesson={lesson} next={next} />
    </AppShell>
  );
}

/** Opens the lesson once it is known where the learner left it. */
function SavedLesson({ lesson, next }: Omit<LessonPageProps, 'lang'>) {
  const [saved, setSaved] = useState<{ row: LessonProgress | undefined } | null>(null);
  useEffect(() => {
    let isGone = false;
    void db.lessons.get(lesson.id).then((row) => {
      if (!isGone) setSaved({ row });
    });
    return () => {
      isGone = true;
    };
  }, [lesson.id]);

  if (!saved) return <LessonSkeleton />;
  return <LessonPlayer lesson={lesson} saved={saved.row} next={next} />;
}
