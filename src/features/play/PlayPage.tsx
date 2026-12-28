// The play page: the choice of a level and a colour, then the game. A game that was in
// progress when the page was left is on the board again when it is opened.
import { useEffect, useState } from 'react';
import { GameTree, positionStatus } from '@/chess';
import { openingOfGame } from '@/content/openings/catalogue';
import { nameOf } from '@/content/openings/name';
import type { Lang } from '@/i18n/config';
import { useI18n } from '@/i18n/react';
import { readPlayFrom, type PlayFrom } from '@/lib/playFrom';
import { AppShell } from '@/ui';
import { loadChoices, saveChoices, sideFor, type Choices } from './choices';
import { loadCurrent, watchCurrent } from './current';
import { EngineKeeper } from './engineKeeper';
import { liveNode, outcomeOf, type CurrentGame } from './game';
import { GameScreen } from './GameScreen';
import { StartScreen } from './StartScreen';
import type { GameOrigin } from './useComputerGame';

/** An id that no other game of this learner has. (`crypto.randomUUID` needs https.) */
function newId(now: number): string {
  return `play-${now.toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}

/** `tree` is the beginning of the game, where some of it has been played already. */
function begin(
  { level, color, evalBar }: Choices,
  tree: GameTree = GameTree.fromFen(),
): CurrentGame {
  const startedAt = Date.now();
  return {
    setup: { id: newId(startedAt), level, learner: sideFor(color), evalBar, startedAt },
    tree,
    hints: 0,
    asked: [],
    open: null,
  };
}

/** The game with the moves of the address; null when they cannot be played or end it. */
function treeFrom({ moves }: PlayFrom): GameTree | null {
  const tree = GameTree.fromFen();
  let at = tree.rootId;
  for (const move of moves) {
    const node = tree.addMove(at, move);
    if (!node) return null;
    at = node.id;
  }
  return positionStatus(liveNode(tree).fen).legalMoveCount > 0 ? tree : null;
}

/** What another page has sent the learner here to play on from: see `@/lib/playFrom`. */
function askedFor(): { tree: GameTree; side: PlayFrom['side'] } | null {
  const from = readPlayFrom(window.location.search);
  const tree = from && treeFrom(from);
  return tree ? { tree, side: from.side } : null;
}

function PlayScreen() {
  const { lang } = useI18n();
  const [keeper] = useState(() => new EngineKeeper());
  const [choices, setChoices] = useState(loadChoices);
  const [current, setCurrent] = useState(loadCurrent);
  // The position to play on from. A game that waits is not thrown away for it without asking.
  const [asked, setAsked] = useState(askedFor);
  // How the page came to the screen that is shown: with a button ('begun') or without.
  const [origin, setOrigin] = useState<GameOrigin>('found');
  // How often another tab has changed what is shown here.
  const [changes, setChanges] = useState(0);

  useEffect(() => () => keeper.close(), [keeper]);

  /** The address has done its work: a reload finds the game and not the question. */
  function forgetAsked(): void {
    setAsked(null);
    window.history.replaceState(null, '', window.location.pathname);
  }

  function show(game: CurrentGame | null): void {
    if (asked) forgetAsked();
    setCurrent(game);
    setOrigin('begun');
    // The next screen begins at its top, wherever this one was scrolled to.
    window.scrollTo(0, 0);
  }

  /** Shows what another tab has made of the game. The page stays as it was scrolled. */
  function follow(game: CurrentGame | null): void {
    setCurrent(game);
    setOrigin('followed');
    setChanges((count) => count + 1);
  }

  // A game that is begun in another tab is shown here too: a second one begun beside it
  // would take its place. (While a game is on the screen, that screen does the watching.)
  useEffect(() => {
    if (current || asked) return;
    return watchCurrent(() => {
      const game = loadCurrent();
      if (game && !outcomeOf(game.tree, game.setup)) follow(game);
    });
  }, [current, asked]);

  function start(): void {
    if (asked) {
      // The colour is that of the opening, and no choice for the next game.
      saveChoices({ ...choices, color: loadChoices().color });
      return show(begin({ ...choices, color: asked.side }, asked.tree));
    }
    saveChoices(choices);
    show(begin(choices));
  }

  function rematch({ setup }: CurrentGame): void {
    const { level, learner, evalBar } = setup;
    // The same colour again, or the lot again where the lot decided.
    show(begin({ level, evalBar, color: choices.color === 'random' ? 'random' : learner }));
  }

  if (asked) {
    const { move, fen } = liveNode(asked.tree);
    const path = asked.tree.mainline();
    const opening = openingOfGame(
      path.map((node) => node.fen),
      asked.side === 'white' ? 'w' : 'b',
    );
    return (
      <StartScreen
        choices={{ ...choices, color: asked.side }}
        onChange={setChoices}
        onStart={start}
        focus={false}
        from={{
          fen,
          lastMove: move,
          name: opening && nameOf(opening, lang),
          onBack: current ? forgetAsked : null,
        }}
      />
    );
  }
  if (!current) {
    return (
      <StartScreen
        choices={choices}
        onChange={setChoices}
        onStart={start}
        focus={origin === 'begun'}
      />
    );
  }
  return (
    <GameScreen
      key={`${current.setup.id} ${changes}`}
      initial={current}
      origin={origin}
      keeper={keeper}
      onRematch={() => rematch(current)}
      onNewGame={() => show(null)}
      onChangedElsewhere={follow}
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
