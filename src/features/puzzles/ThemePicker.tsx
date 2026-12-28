// The learner's rank and the list of themes: the puzzle of the day first, which has a page of its own,
// then the learner's own mistakes, all themes mixed,
// and every theme with its name and what it is about.
// Each is a link to its own address, so it can be opened in a new tab or kept as a bookmark.
import { ArrowLeft, Check } from 'lucide-react';
import { PUZZLE_THEMES } from '@/chess';
import { useI18n } from '@/i18n/react';
import { cx } from '@/lib/cx';
import { dateOf, dayOf } from '@/lib/days';
import { useNow } from '@/lib/useNow';
import type { Progress } from '@/mistakes/progress';
import { useDays } from '@/storage';
import { LinkButton } from '@/ui';
import { collectUrl, dayUrl, puzzlesUrl } from './address';
import { isUnfinished, searchText } from './mistakes/words';
import type { PuzzleSource } from './puzzleData';
import { RankCard } from './RankCard';
import styles from './ThemePicker.module.css';
import { follow } from './useAddress';

export interface ThemePickerProps {
  source: PuzzleSource;
  /** The game whose mistakes are on the board, when it is one game alone. */
  game?: string | null;
  /** How many of the learner's own mistakes there are to solve today. */
  mistakes: number;
  /** How far the search for them is; null as long as there are none: then their card leads to it. */
  search: Progress | null;
  /** How many puzzles the learner has solved; null until that has been read. */
  solved: number | null;
}

export function ThemePicker({ source, game = null, solved, mistakes, search }: ThemePickerProps) {
  const { lang, t } = useI18n();
  const words = t.puzzles;
  const isDaySolved = dateOf(dayOf(useNow())) in useDays();

  const card = (key: Exclude<PuzzleSource, 'day'>) => {
    const isOwn = key === 'mistakes';
    const { name, text } = isOwn
      ? { name: t.mistakes.name, text: t.mistakes.card }
      : key === 'mixed'
        ? words.all
        : words.themes[key];
    const isCurrent = key === source;
    return (
      <li key={key} className={cx((key === 'mixed' || isOwn) && styles.all, isOwn && styles.own)}>
        <a
          className={cx(styles.card, isCurrent && styles.current)}
          href={puzzlesUrl(lang, key)}
          onClick={follow}
          aria-current={isCurrent || undefined}
          data-theme={key}
        >
          <span className={styles.name}>
            {name}
            {isOwn && mistakes > 0 && (
              <span className={styles.count} data-testid="waiting">
                {t.mistakes.waiting(mistakes)}
              </span>
            )}
            {isCurrent && <Check className={styles.check} aria-hidden="true" />}
          </span>
          <span className={styles.text}>{text}</span>
        </a>
        {isOwn && search && (
          <a className={styles.search} href={collectUrl(lang)} onClick={follow}>
            {isUnfinished(search)
              ? searchText(search, t.mistakes.collect)
              : t.mistakes.actions.collect}
          </a>
        )}
      </li>
    );
  };

  return (
    <div className="container">
      <header className={styles.header}>
        <div>
          <h1 className={styles.title} tabIndex={-1}>
            {words.picker.title}
          </h1>
          <p className={styles.lead}>{words.picker.lead}</p>
        </div>
        <LinkButton
          icon={<ArrowLeft />}
          href={puzzlesUrl(lang, source, false, game)}
          onClick={follow}
        >
          {words.picker.back}
        </LinkButton>
      </header>
      <RankCard solved={solved} />
      <ul className={styles.grid} data-testid="themes">
        <li className={styles.all}>
          <a className={styles.card} href={dayUrl(lang)}>
            <span className={styles.name}>
              {t.day.title}
              <span className={styles.count}>{isDaySolved ? t.day.isDone : t.day.isNew}</span>
            </span>
            <span className={styles.text}>{t.day.card}</span>
          </a>
        </li>
        {(['mistakes', 'mixed', ...PUZZLE_THEMES] as const).map(card)}
      </ul>
    </div>
  );
}
