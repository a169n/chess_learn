// What there is to do and to know once a puzzle has ended: try it again, analyse it, its
// themes, its rating and where it is from. Before the end this would give the solution away.
import { ExternalLink, Microscope, RotateCcw } from 'lucide-react';
import type { ReactNode } from 'react';
import { useI18n } from '@/i18n/react';
import { localePath } from '@/lib/paths';
import { Button, LinkButton } from '@/ui';
import styles from './AboutPuzzle.module.css';
import { puzzlesUrl } from './address';
import type { Puzzle, PuzzleSource } from './puzzleData';
import { fenToSolve, learnerColor } from './solver';
import { follow } from './useAddress';

export interface AboutPuzzleProps {
  puzzle: Puzzle;
  source: PuzzleSource;
  onRetry: () => void;
  /** What stands at the head of it: of the puzzle of the day the days and a way to share it. */
  children?: ReactNode;
}

export function AboutPuzzle({ puzzle, source, onRetry, children }: AboutPuzzleProps) {
  const { lang, t } = useI18n();
  const words = t.puzzles;
  const position = new URLSearchParams({ fen: fenToSolve(puzzle) });
  if (learnerColor(puzzle) === 'b') position.set('side', 'black');
  return (
    <section className={styles.about} aria-label={words.about.name} data-testid="about">
      {children}
      <div className={styles.buttons}>
        <Button icon={<RotateCcw />} onClick={onRetry}>
          {words.actions.again}
        </Button>
        <LinkButton icon={<Microscope />} href={`${localePath(lang, 'analysis')}?${position}`}>
          {words.actions.analyse}
        </LinkButton>
      </div>
      {puzzle.themes.length > 0 && (
        <div>
          <h2 className={styles.title}>{words.about.themes}</h2>
          <ul className={styles.themes}>
            {puzzle.themes.map((theme) => (
              <li key={theme}>
                {theme === source ? (
                  <span className={styles.current} aria-current="true">
                    {words.themes[theme].name}
                  </span>
                ) : (
                  <LinkButton size="sm" href={puzzlesUrl(lang, theme)} onClick={follow}>
                    {words.themes[theme].name}
                  </LinkButton>
                )}
              </li>
            ))}
          </ul>
        </div>
      )}
      <dl className={styles.facts}>
        <div>
          <dt>{words.about.rating}</dt>
          <dd>{puzzle.rating}</dd>
        </div>
        <div>
          <dt>{words.about.lichess}</dt>
          <dd>
            <a
              className={styles.lichess}
              href={`https://lichess.org/training/${puzzle.id}`}
              target="_blank"
              rel="noopener noreferrer"
            >
              {puzzle.id}
              <ExternalLink aria-hidden="true" />
              <span className="visually-hidden"> ({words.about.newTab})</span>
            </a>
          </dd>
        </div>
      </dl>
    </section>
  );
}
