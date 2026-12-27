// The learner's rank and the list of themes: every theme with its name and what it is about, and all of them mixed.
// Each is a link to its own address, so it can be opened in a new tab or kept as a bookmark.
import { ArrowLeft, Check } from 'lucide-react';
import { PUZZLE_THEMES } from '@/chess';
import { useI18n } from '@/i18n/react';
import { cx } from '@/lib/cx';
import { LinkButton } from '@/ui';
import { puzzlesUrl } from './address';
import type { PuzzleSource } from './puzzleData';
import { RankCard } from './RankCard';
import styles from './ThemePicker.module.css';
import { follow } from './useAddress';

export interface ThemePickerProps {
  source: PuzzleSource;
  /** How many puzzles the learner has solved; null until that has been read. */
  solved: number | null;
}

export function ThemePicker({ source, solved }: ThemePickerProps) {
  const { lang, t } = useI18n();
  const words = t.puzzles;

  const card = (key: PuzzleSource) => {
    const { name, text } = key === 'mixed' ? words.all : words.themes[key];
    const isCurrent = key === source;
    return (
      <li key={key} className={cx(key === 'mixed' && styles.all)}>
        <a
          className={cx(styles.card, isCurrent && styles.current)}
          href={puzzlesUrl(lang, key)}
          onClick={follow}
          aria-current={isCurrent || undefined}
          data-theme={key}
        >
          <span className={styles.name}>
            {name}
            {isCurrent && <Check className={styles.check} aria-hidden="true" />}
          </span>
          <span className={styles.text}>{text}</span>
        </a>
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
        <LinkButton icon={<ArrowLeft />} href={puzzlesUrl(lang, source)} onClick={follow}>
          {words.picker.back}
        </LinkButton>
      </header>
      <RankCard solved={solved} />
      <ul className={styles.grid} data-testid="themes">
        {(['mixed', ...PUZZLE_THEMES] as const).map(card)}
      </ul>
    </div>
  );
}
