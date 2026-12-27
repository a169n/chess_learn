// A game against the computer while it is played: whose move it is, the computer's
// replies, the hints, taking back, resigning, and saving the game when it is over.
//
// The game is the main line of a `GameTree`. The learner can look at earlier positions
// while the game goes on; moves are only made at its end. Everything the screen shows is
// worked out from the game itself, so there is little state here: whether the learner has
// resigned, the hint on the board, and whether the computer has failed to answer.
import { useEffect, useRef, useState } from 'react';
import { playSound, soundFor, useGameTree, type BoardMove } from '@/board';
import { positionStatus, turnOf } from '@/chess';
import type { TreeNode } from '@/chess';
import { BOT_LEVELS, botMove, hintMove } from '@/engine/bot';
import { useI18n } from '@/i18n/react';
import { db } from '@/storage';
import { useToast } from '@/ui';
import { clearCurrent, isCurrent, loadCurrent, saveCurrent, watchCurrent } from './current';
import type { EngineKeeper } from './engineKeeper';
import {
  legalUciMoves,
  liveNode,
  outcomeOf,
  sideOf,
  takeBackFrom,
  toStoredGame,
  type CurrentGame,
} from './game';
import { useEvaluation } from './useEvaluation';

/** The computer takes at least this long over a move, in milliseconds. */
const MIN_THINKING = 500;

/**
 * How much longer a tab waits before it asks for the reply to a move made in another tab.
 * That tab asks at once, and two engines asked at the same time may answer differently.
 */
const OTHER_TAB_FIRST = 1000;

/** A hint that takes longer than this is said to be looked for, in milliseconds. */
const HINT_WAIT = 200;

/**
 * Where the game on the screen comes from: begun with a button of this page, found when the
 * page was opened, or taken over from another tab that has changed it.
 */
export type GameOrigin = 'begun' | 'found' | 'followed';

/** The pieces other than a queen that a pawn can become. */
type Underpromotion = 'r' | 'b' | 'n';

interface Hint {
  /** The move after which it was asked for: it belongs to that position only. */
  nodeId: string;
  from: string;
  to: string;
  /** The piece for a promotion, when it is not the queen that everyone would take. */
  piece?: Underpromotion;
}

/** The hint that a move of the engine makes. */
function hintFrom(move: string, nodeId: string): Hint {
  const piece = move[4];
  return {
    nodeId,
    from: move.slice(0, 2),
    to: move.slice(2, 4),
    piece: piece === 'r' || piece === 'b' || piece === 'n' ? piece : undefined,
  };
}

const pause = (ms: number) => new Promise<void>((resolve) => window.setTimeout(resolve, ms));

/**
 * `onChangedElsewhere` is told when another tab has gone on with this game or ended it:
 * with the game as it is now, or with null when there is none any more.
 */
export function useComputerGame(
  initial: CurrentGame,
  origin: GameOrigin,
  keeper: EngineKeeper,
  onChangedElsewhere: (game: CurrentGame | null) => void,
) {
  const { t } = useI18n();
  const { show } = useToast();
  const game = useGameTree(initial.tree, 'end');
  const { tree, goTo, play, remove } = game;
  const [setup, setSetup] = useState(initial.setup);
  const [hints, setHints] = useState(initial.hints);
  const [hint, setHint] = useState<Hint | null>(null);
  const [search, setSearch] = useState<'none' | 'begun' | 'long'>('none');
  const [failed, setFailed] = useState(false);

  const live = liveNode(tree);
  const status = positionStatus(live.fen);
  const outcome = outcomeOf(tree, setup);
  const learnersTurn = outcome === null && sideOf(turnOf(live.fen)) === setup.learner;
  const computersTurn = outcome === null && !learnersTurn;
  const thinking = computersTurn && !failed;
  const atLive = game.currentId === live.id;
  const takeBackId = outcome === null ? takeBackFrom(tree, setup.learner) : null;

  // The engine starts with the game and not with the first move. This effect stands before
  // the others that use the engine, and the evaluation before the computer's move: they
  // are carried out in this order, and the evaluation takes far less time.
  useEffect(() => keeper.prepare(), [keeper]);
  const score = useEvaluation(keeper, game.fen, setup.evalBar);

  // Whether the game is still as it was when this screen opened.
  const untouched = useRef(true);

  /** The sound of a move; the sound of the end when the game is over with it. */
  function sound(node: TreeNode): void {
    if (node.move) playSound(outcomeOf(tree, setup) ? 'end' : soundFor(node.move));
  }

  useEffect(() => {
    if (!thinking) return;
    const controller = new AbortController();
    const { signal } = controller;
    const { fen, id } = live;
    const level = BOT_LEVELS[setup.level - 1];
    const ask = () =>
      keeper.ask(
        (engine) => botMove(engine, fen, legalUciMoves(fen), level, Math.random, signal),
        signal,
      );
    // The reply of the other tab, when it comes, opens this screen anew and ends the wait.
    const waits = origin === 'followed' && untouched.current;
    const answer = waits ? pause(OTHER_TAB_FIRST).then(ask) : ask();
    Promise.all([answer, pause(MIN_THINKING)]).then(
      ([move]) => {
        if (signal.aborted) return;
        // The learner may be looking at an earlier position: the reply brings the board
        // back to the game.
        goTo(id);
        const node = play(move);
        if (node) sound(node);
      },
      () => {
        if (!signal.aborted) setFailed(true);
      },
    );
    // The learner has taken the move back, resigned or left: the answer is not wanted.
    return () => controller.abort();
    // `live.id` stands for the game as it is; `sound` reads nothing that changes with it.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [keeper, thinking, live.id]);

  // The game is kept after every change. One that was read from the storage is not written
  // back as it is: another tab may have removed it since, and it would be there again. This
  // effect stands after the one above, which has to know whether anything has changed.
  //
  // A finished game is saved for the review page, and
  // only then let go, so that a page closed in between saves it when it is opened again.
  const saved = useRef<Promise<void>>(Promise.resolve());
  useEffect(() => {
    if (origin === 'begun' || !untouched.current) saveCurrent({ setup, tree, hints });
    untouched.current = false;
    if (!outcome) return;
    const names = { learner: t.play.players.you, computer: t.play.players.computer };
    saved.current = db.games
      .put(toStoredGame({ tree, setup, outcome, names, hints, now: Date.now() }))
      .then(() => clearCurrent(setup.id));
    // As above: `live.id` stands for the tree and the outcome.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [live.id, setup, hints]);

  // The same game may be open in two tabs. Whichever is played in, the other follows:
  // otherwise it would write its older game over the newer one. A result stays on the
  // screen: that game has been saved, and nothing here writes it any more.
  useEffect(() => {
    if (outcome) return;
    return watchCurrent(() => {
      if (!isCurrent({ setup, tree, hints })) onChangedElsewhere(loadCurrent());
    });
  });

  const hintSearch = useRef<AbortController | null>(null);
  useEffect(() => () => hintSearch.current?.abort(), []);

  function dropHint(): void {
    hintSearch.current?.abort();
    hintSearch.current = null;
    setSearch('none');
    setHint(null);
  }

  async function askForHint(): Promise<void> {
    if (!learnersTurn || search !== 'none') return;
    goTo(live.id);
    if (hint) return; // It is on the board already.
    const controller = new AbortController();
    const { signal } = controller;
    hintSearch.current = controller;
    setSearch('begun');
    // As a rule the hint is there at once. While the engine is still loading it is not.
    const timer = window.setTimeout(() => {
      if (!signal.aborted) setSearch('long');
    }, HINT_WAIT);
    try {
      const move = await keeper.ask((engine) => hintMove(engine, live.fen, signal), signal);
      if (signal.aborted || !move) return;
      setHint(hintFrom(move, live.id));
      setHints((count) => count + 1);
    } catch {
      if (!signal.aborted) show(t.play.hintFailed, 'error');
    } finally {
      window.clearTimeout(timer);
      if (!signal.aborted) setSearch('none');
    }
  }

  /** The learner's move, as the board reports it. */
  function move(chosen: BoardMove): boolean {
    if (!learnersTurn || !atLive) return false;
    const node = play(chosen);
    if (!node) return false;
    dropHint();
    sound(node);
    return true;
  }

  function takeBack(): void {
    if (takeBackId === null) return;
    dropHint();
    setFailed(false);
    const before = tree.get(takeBackId).parentId;
    remove(takeBackId);
    if (before !== null) goTo(before);
  }

  function resign(): void {
    if (outcome) return;
    dropHint();
    goTo(live.id);
    setSetup({ ...setup, resigned: true });
    playSound('end');
  }

  return {
    game,
    setup,
    outcome,
    hints,
    /** The hint for the position on the board, if there is one. */
    hint: hint?.nodeId === game.currentId ? hint : null,
    lookingForHint: search !== 'none',
    /** The hint has been looked for so long that it should be said. */
    hintTakesLong: search === 'long',
    /** The evaluation of the position on the board, when the bar is switched on. */
    score,
    learnersTurn,
    computersTurn,
    inCheck: status.inCheck,
    /** The board shows the position the game stands at, not an earlier one. */
    atLive,
    /** The engine could not be started or stopped working: `retry` asks it again. */
    failed: computersTurn && failed,
    canTakeBack: takeBackId !== null,
    move,
    askForHint,
    takeBack,
    resign,
    retry: () => setFailed(false),
    backToGame: () => goTo(live.id),
    /** Settles when the finished game has been saved. */
    whenSaved: () => saved.current,
  };
}
