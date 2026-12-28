// A game against the computer while it is played: whose move it is, the computer's
// replies, the hints, taking back, resigning, and saving the game when it is over.
//
// The game is the main line of a `GameTree`. The learner can look at earlier positions
// while the game goes on; moves are only made at its end. Everything the screen shows is
// worked out from the game itself, so there is little state here: whether the learner has
// resigned, the hint on the board, and whether the computer has failed to answer.
import { useEffect, useMemo, useRef, useState } from 'react';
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
import { insteadOf } from './sure';
import { useEvaluation } from './useEvaluation';
import { useSure } from './useSure';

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

export type ComputerGame = ReturnType<typeof useComputerGame>;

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
  const over = outcomeOf(tree, setup);
  // The engine starts with the game and not with the first move. This effect stands before
  // the others that use the engine, and the evaluation before the computer's move: they
  // are carried out in this order, and the evaluation takes far less time.
  useEffect(() => keeper.prepare(), [keeper]);
  const score = useEvaluation(keeper, game.fen, setup.evalBar);

  // Tai may ask about the learner's move before the computer answers it. A stalemate is no end
  // before that is known: it may be taken back.
  const before = live.parentId === null ? null : tree.get(live.parentId);
  const sure = useSure({
    keeper,
    initial,
    isFound: origin === 'found',
    live,
    before,
    isOver: over !== null && over.reason !== 'stalemate',
    onNoEngine: () => setFailed(true),
  });
  const { isHeld, asked, question } = sure;
  const open = useMemo(
    () => question && { danger: question.danger, way: question.way },
    // The same question, whether its reason is shown or not.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [question?.danger, question?.way],
  );
  const outcome = isHeld ? null : over;
  const learnersTurn = outcome === null && sideOf(turnOf(live.fen)) === setup.learner;
  const computersTurn = outcome === null && !learnersTurn;
  const thinking = computersTurn && !failed && !isHeld;
  const atLive = game.currentId === live.id;
  const takeBackId = outcome === null ? takeBackFrom(tree, setup.learner) : null;

  // Whether the game is still as it was when this screen opened.
  const untouched = useRef(true);
  /** Whether the learner has done something here, and not only in another tab. */
  const hasPlayed = useRef(false);
  /** Since when the computer has the move; null when the page was opened with it. */
  const since = useRef<number | null>(null);

  /** The computer has the move from now on. */
  function hand(): void {
    hasPlayed.current = true;
    since.current = performance.now();
  }

  /** The sound of a move; the sound of the end when the game is over with it. */
  function sound(node: TreeNode): void {
    if (!node.move) return;
    const end = outcomeOf(tree, setup);
    owesEnd.current =
      sure.isOn && end?.reason === 'stalemate' && sideOf(node.move.color) === setup.learner;
    playSound(end && !owesEnd.current ? 'end' : soundFor(node.move));
  }

  // A stalemate that Tai might have asked about sounds as the end when it stands.
  const owesEnd = useRef(false);
  useEffect(() => {
    if (outcome && owesEnd.current) playSound('end');
    owesEnd.current &&= outcome === null;
  }, [outcome]);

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
    const waits = origin === 'followed' && !hasPlayed.current;
    const answer = waits ? pause(OTHER_TAB_FIRST).then(ask) : ask();
    // What it took to judge the learner's move is part of the time.
    const spent = !sure.isOn || since.current === null ? 0 : performance.now() - since.current;
    Promise.all([answer, pause(Math.max(0, MIN_THINKING - spent))]).then(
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
    if (origin === 'begun' || !untouched.current) saveCurrent({ setup, tree, hints, asked, open });
    untouched.current = false;
    if (!outcome) return;
    const names = { learner: t.play.players.you, computer: t.play.players.computer };
    saved.current = db.games
      .put(toStoredGame({ tree, setup, outcome, names, hints, asked, now: Date.now() }))
      .then(() => clearCurrent(setup.id));
    // As above: `live.id` stands for the tree and the outcome.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [live.id, setup, hints, asked, open, isHeld]);

  // The same game may be open in two tabs. Whichever is played in, the other follows:
  // otherwise it would write its older game over the newer one. A result stays on the
  // screen: that game has been saved, and nothing here writes it any more.
  useEffect(() => {
    if (outcome) return;
    return watchCurrent(() => {
      if (!isCurrent({ setup, tree, hints, asked, open })) onChangedElsewhere(loadCurrent());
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
      sure.hush();
      setHint(hintFrom(move, live.id));
      setHints((count) => count + 1);
    } catch {
      if (!signal.aborted) show(t.play.hintFailed, 'error');
    } finally {
      window.clearTimeout(timer);
      if (!signal.aborted) setSearch('none');
    }
  }

  function playOwn(chosen: BoardMove): boolean {
    hand();
    const node = play(chosen);
    if (!node) return false;
    sure.moved(node.id);
    dropHint();
    sound(node);
    return true;
  }

  /** The learner's move, as the board reports it. */
  function move(chosen: BoardMove): boolean {
    if (!atLive) return false;
    if (question && before && live.move) {
      // Tai has asked, and the pieces answer: the move goes back, or another one is made instead.
      const instead = insteadOf(before.fen, live.move, chosen);
      takeBack();
      return instead === null || playOwn(instead);
    }
    return learnersTurn && playOwn(chosen);
  }

  /** The move stands, whatever Tai has asked. */
  function keep(): void {
    hand();
    goTo(live.id);
    sure.answer(false);
  }

  /** The reason, on the board that it is about. */
  function toggleWhy(): void {
    goTo(live.id);
    // Whoever comes back to it from an earlier position wants to see it.
    if (atLive || !question?.isWhy) sure.toggleWhy();
  }

  function takeBack(): void {
    if (takeBackId === null) return;
    hasPlayed.current = true;
    owesEnd.current = false;
    const { parentId, move } = tree.get(takeBackId);
    if (question) sure.answer(true);
    else if (parentId !== null && move) {
      sure.tookBack({ fen: tree.get(parentId).fen, uci: move.uci });
    }
    dropHint();
    setFailed(false);
    remove(takeBackId);
    if (parentId !== null) goTo(parentId);
  }

  function resign(): void {
    if (outcome) return;
    dropHint();
    goTo(live.id);
    if (question) sure.answer(false);
    // A stalemate that stands has ended the game already.
    if (over) return;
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
    /** "Are you sure?": what is open, what Tai says besides, and what was asked. */
    sure: {
      isOn: sure.isOn,
      question,
      said: sure.said,
      asked,
      keep,
      toggleWhy,
    },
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
