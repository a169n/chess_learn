// The end of a lesson: Tai, the stars and where to go from here.
import { ChevronRight, LayoutGrid, Puzzle, RotateCcw, Star } from 'lucide-react';
import { useEffect, useRef } from 'react';
import { plainText, textIn } from '@/content/lessons/text';
import { useI18n } from '@/i18n/react';
import { cx } from '@/lib/cx';
import { localePath } from '@/lib/paths';
import { Button, ComingTai, LinkButton, useMoves } from '@/ui';
import { feltAtEnd } from './feels';
import type { NextLesson } from './LessonPlayer';
import styles from './LessonResult.module.css';
import { hasSolvedNothing, starsOf, type LessonAction, type LessonState } from './player';

export interface LessonResultProps {
  state: LessonState;
  next: NextLesson | null;
  /** The page was opened with the result: the lesson was done on an earlier visit. */
  isOpening: boolean;
  act: (action: LessonAction) => boolean;
}

export function LessonResult({ state, next, isOpening, act }: LessonResultProps) {
  const { lang, t } = useI18n();
  const words = t.learn.result;
  const { puzzleTheme } = state.lesson;
  const stars = starsOf(state);
  const isEmpty = hasSolvedNothing(state);
  const { skipped, mistakes } = state;
  const skippedSteps = skipped.length > 0 && t.skip.result.steps(skipped.length);
  const course = localePath(lang, 'learn');
  const isMoving = useMoves();

  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    if (isOpening) return;
    window.scrollTo({ top: 0, behavior: 'instant' });
    heading.current?.focus({ preventScroll: true });
  }, [isOpening]);

  return (
    <div className={styles.screen}>
      <div className={styles.tai}>
        <ComingTai {...feltAtEnd(stars)} isNews={!isOpening} words={() => heading.current} />
      </div>
      <section className={styles.card} data-testid="lesson-result">
        <div
          className={cx(styles.stars, !isOpening && isMoving && styles.news)}
          role="img"
          aria-label={words.stars(stars)}
          data-stars={stars}
        >
          {[1, 2, 3].map((place) => (
            <Star key={place} className={cx(place <= stars && styles.won)} aria-hidden="true" />
          ))}
        </div>
        <h2 ref={heading} tabIndex={-1} className={styles.title}>
          {isEmpty ? t.skip.result.title : words.title}
        </h2>
        <p className={styles.mistakes}>
          {[!isEmpty && words.mistakes(mistakes), skippedSteps].filter(Boolean).join(' · ')}
        </p>

        <div className={styles.actions}>
          {next ? (
            <a className={styles.next} href={localePath(lang, `learn/${next.id}`)}>
              <span className={styles.nextText}>
                <span className={styles.nextLabel}>{words.next}</span>
                <span className={styles.nextTitle}>
                  {plainText(textIn(next.title, lang), lang)}
                </span>
              </span>
              <ChevronRight aria-hidden="true" />
            </a>
          ) : (
            <p className={styles.last}>{words.last}</p>
          )}
          {puzzleTheme && (
            <LinkButton
              href={`${localePath(lang, 'puzzles')}?theme=${encodeURIComponent(puzzleTheme)}`}
              icon={<Puzzle />}
              fullWidth
            >
              {words.puzzles}
            </LinkButton>
          )}
          <LinkButton href={course} icon={<LayoutGrid />} fullWidth>
            {t.learn.player.toCourse}
          </LinkButton>
          <Button
            variant="ghost"
            icon={<RotateCcw />}
            fullWidth
            onClick={() => act({ type: 'restart' })}
          >
            {words.again}
          </Button>
        </div>
      </section>
    </div>
  );
}
