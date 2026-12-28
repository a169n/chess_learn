// What there is to do once a mistake of the learner's own has been solved or shown: once more, the
// game it is from, the analysis board, and to put it away for good.
import { ChartColumn, Microscope, RotateCcw, Trash2, Undo2 } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useI18n } from '@/i18n/react';
import { localePath } from '@/lib/paths';
import { type MistakePlace, db, putAway, useMistakes } from '@/storage';
import { Button, LinkButton } from '@/ui';
import about from '../AboutPuzzle.module.css';
import type { Puzzle } from '../puzzleData';
import { fenToSolve, learnerColor } from '../solver';
import styles from './Mistakes.module.css';

/** The newest of its games that is still kept here: the puzzle outlives them. */
function useGame(places: MistakePlace[] | undefined): MistakePlace | null {
  const [found, setFound] = useState<{ of: MistakePlace[]; place: MistakePlace } | null>(null);
  useEffect(() => {
    if (!places) return;
    let isGone = false;
    void (async () => {
      for (const place of places) {
        if (!(await db.games.get(place[0]))) continue;
        if (!isGone) setFound({ of: places, place });
        return;
      }
    })();
    return () => {
      isGone = true;
    };
  }, [places]);
  return found && found.of === places ? found.place : null;
}

export function AboutMistake({ puzzle, onRetry }: { puzzle: Puzzle; onRetry: () => void }) {
  const { lang, t } = useI18n();
  const words = t.mistakes;
  const row = useMistakes().rows.find(({ id }) => id === puzzle.id);
  const [places] = useState(row?.games);
  const place = useGame(places);
  const position = new URLSearchParams({ fen: fenToSolve(puzzle) });
  if (learnerColor(puzzle) === 'b') position.set('side', 'black');
  const address = place && new URLSearchParams({ game: place[0], ply: String(place[1]) });

  return (
    <section className={about.about} aria-label={t.puzzles.about.name} data-testid="about">
      <div className={about.buttons}>
        <Button icon={<RotateCcw />} onClick={onRetry}>
          {t.puzzles.actions.again}
        </Button>
        {address && (
          <LinkButton icon={<ChartColumn />} href={`${localePath(lang, 'review')}?${address}`}>
            {words.actions.game}
          </LinkButton>
        )}
        <LinkButton icon={<Microscope />} href={`${localePath(lang, 'analysis')}?${position}`}>
          {t.puzzles.actions.analyse}
        </LinkButton>
        {row && (
          <Button
            icon={row.away ? <Undo2 /> : <Trash2 />}
            onClick={() => putAway(row.id, !row.away)}
          >
            {row.away ? words.actions.back : words.actions.away}
          </Button>
        )}
      </div>
      <p className={styles.away} role="status">
        {row?.away && words.awayText}
      </p>
    </section>
  );
}
