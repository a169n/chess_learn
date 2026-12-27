// The play page: the choice of a level and a colour, then the game. A game that was in
// progress when the page was left is on the board again when it is opened.
import { useEffect, useState } from 'react';
import { GameTree } from '@/chess';
import type { Lang } from '@/i18n/config';
import { AppShell } from '@/ui';
import { loadChoices, saveChoices, sideFor, type Choices } from './choices';
import { loadCurrent } from './current';
import { EngineKeeper } from './engineKeeper';
import type { CurrentGame } from './game';
import { GameScreen } from './GameScreen';
import { StartScreen } from './StartScreen';

/** An id that no other game of this learner has. (`crypto.randomUUID` needs https.) */
function newId(now: number): string {
  return `play-${now.toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}

function begin({ level, color, evalBar }: Choices): CurrentGame {
  const startedAt = Date.now();
  return {
    setup: { id: newId(startedAt), level, learner: sideFor(color), evalBar, startedAt },
    tree: GameTree.fromFen(),
    hints: 0,
  };
}

function PlayScreen() {
  const [keeper] = useState(() => new EngineKeeper());
  const [choices, setChoices] = useState(loadChoices);
  const [current, setCurrent] = useState(loadCurrent);
  // Whether a button of this page led to the screen that is shown.
  const [entered, setEntered] = useState(false);

  useEffect(() => () => keeper.close(), [keeper]);

  function show(game: CurrentGame | null): void {
    setCurrent(game);
    setEntered(true);
    // The next screen begins at its top, wherever this one was scrolled to.
    window.scrollTo(0, 0);
  }

  function start(): void {
    saveChoices(choices);
    show(begin(choices));
  }

  function rematch({ setup }: CurrentGame): void {
    const { level, learner, evalBar } = setup;
    // The same colour again, or the lot again where the lot decided.
    show(begin({ level, evalBar, color: choices.color === 'random' ? 'random' : learner }));
  }

  if (!current) {
    return <StartScreen choices={choices} onChange={setChoices} onStart={start} focus={entered} />;
  }
  return (
    <GameScreen
      key={current.setup.id}
      initial={current}
      keeper={keeper}
      onRematch={() => rematch(current)}
      onNewGame={() => show(null)}
      focus={entered}
    />
  );
}

export function PlayPage({ lang }: { lang: Lang }) {
  return (
    <AppShell lang={lang}>
      <PlayScreen />
    </AppShell>
  );
}
