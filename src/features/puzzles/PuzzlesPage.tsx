// The puzzles page: a puzzle on the board with its panel, the list of themes, or the search for the
// learner's own mistakes. Which of them, and which theme, is in the address (address.ts). The
// trainer, the clock and the search outlive the change between them: the puzzle is where it was when
// the list is closed.
import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { playSound, scrollToStart, soundFor } from '@/board';
import { EnginePool } from '@/engine';
import type { Lang } from '@/i18n/config';
import { useI18n } from '@/i18n/react';
import { useNow } from '@/lib/useNow';
import { todayOf } from '@/mistakes/plan';
import { useMistakes } from '@/storage';
import { AppShell } from '@/ui';
import { collectUrl } from './address';
import { Collect } from './mistakes/Collect';
import { useCollector } from './mistakes/useCollector';
import { PuzzleScreen } from './PuzzleScreen';
import { createStopwatch } from './stopwatch';
import { ThemePicker } from './ThemePicker';
import { createTrainer } from './trainer';
import { replaceAddress, useAddress } from './useAddress';

function Puzzles() {
  const { lang } = useI18n();
  const { source, game, picking, collecting } = useAddress();
  const [trainer] = useState(() => createTrainer({ onMove: (move) => playSound(soundFor(move)) }));
  const [watch] = useState(createStopwatch);
  const state = useSyncExternalStore(trainer.subscribe, trainer.getState);

  // One engine: it looks for mistakes, and for the answer to a wrong move at one of them. It is
  // started when it is needed.
  const [pool] = useState(() => new EnginePool(1));
  useEffect(() => () => pool.terminate(), [pool]);
  const search = useCollector(pool);
  const { rows } = useMistakes();
  const hasOwn = rows.some(({ away }) => !away);
  const now = useNow();
  const today = todayOf(rows, now, { game, limit: state.limit });

  useEffect(() => trainer.open(source, game), [trainer, source, game]);

  // Whoever has no mistakes yet is asked where the games are. The puzzle that is on the board stays
  // there, also when it was the last one and has been put away.
  const isOnBoard = state.source === 'mistakes' && state.solver !== null;
  const isAsked = source === 'mistakes' && !hasOwn && !isOnBoard;
  const view = picking ? 'themes' : collecting || isAsked ? 'collect' : 'puzzle';

  // New ones have been found since nothing was left.
  const hasNew = state.source === 'mistakes' && state.status === 'empty' && today.next.length > 0;
  useEffect(() => {
    if (view === 'puzzle' && hasNew) trainer.next();
  }, [view, hasNew, trainer]);

  // Whoever goes from one view to the other begins at its top, with the heading in focus:
  // the link that led here is gone. A page that has just been loaded leaves both alone.
  const box = useRef<HTMLDivElement>(null);
  const shown = useRef(view);
  useEffect(() => {
    if (shown.current === view) return;
    shown.current = view;
    scrollToStart();
    box.current?.querySelector('h1')?.focus({ preventScroll: true });
  }, [view]);

  return (
    <div ref={box}>
      {view === 'themes' && (
        <ThemePicker
          source={source}
          game={game}
          solved={state.profile?.solved ?? null}
          mistakes={todayOf(rows, now).next.length}
          search={hasOwn ? search.progress : null}
        />
      )}
      {view === 'collect' && (
        <Collect
          collecting={search}
          waiting={todayOf(rows, now).waiting}
          hasOwn={hasOwn}
          onStart={() => replaceAddress(collectUrl(lang))}
        />
      )}
      {view === 'puzzle' && (
        <PuzzleScreen
          state={state}
          trainer={trainer}
          source={source}
          watch={watch}
          pool={pool}
          today={today}
          now={now}
          search={search.progress}
        />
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
