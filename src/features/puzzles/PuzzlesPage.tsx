// The puzzles page: a puzzle on the board with its panel, or the list of themes. Which of
// the two, and which theme, is in the address (address.ts). The trainer and
// the clock outlive the change between them: the puzzle is where it was when the list is closed.
import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { playSound, scrollToStart, soundFor } from '@/board';
import type { Lang } from '@/i18n/config';
import { AppShell } from '@/ui';
import { PuzzleScreen } from './PuzzleScreen';
import { createStopwatch } from './stopwatch';
import { ThemePicker } from './ThemePicker';
import { createTrainer } from './trainer';
import { useAddress } from './useAddress';

function Puzzles() {
  const { source, picking } = useAddress();
  const [trainer] = useState(() => createTrainer({ onMove: (move) => playSound(soundFor(move)) }));
  const [watch] = useState(createStopwatch);
  const state = useSyncExternalStore(trainer.subscribe, trainer.getState);

  useEffect(() => trainer.open(source), [trainer, source]);

  // Whoever goes from one view to the other begins at its top, with the heading in focus:
  // the link that led here is gone. A page that has just been loaded leaves both alone.
  const view = useRef<HTMLDivElement>(null);
  const shown = useRef(picking);
  useEffect(() => {
    if (shown.current === picking) return;
    shown.current = picking;
    scrollToStart();
    view.current?.querySelector('h1')?.focus({ preventScroll: true });
  }, [picking]);

  return (
    <div ref={view}>
      {picking ? (
        <ThemePicker source={source} solved={state.profile?.solved ?? null} />
      ) : (
        <PuzzleScreen state={state} trainer={trainer} source={source} watch={watch} />
      )}
    </div>
  );
}

/** The page component: the puzzles inside the site's shell. */
export function PuzzlesPage({ lang }: { lang: Lang }) {
  return (
    <AppShell lang={lang}>
      <Puzzles />
    </AppShell>
  );
}
