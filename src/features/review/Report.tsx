// The report on a reviewed game: the board with the game on it, the graph, the moves with
// their badges and the card that explains the move the board stands on. The board can also
// play the engine's better line, or be handed to the learner to try a move again; going to
// any move of the game ends that.
import { ArrowLeft, Microscope } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import type { MouseEvent, PointerEvent } from 'react';
import { flushSync } from 'react-dom';
import {
  Board,
  BoardLayout,
  EvalBar,
  GameNav,
  MoveList,
  PlayerBar,
  playSound,
  soundFor,
  useGameTree,
  useLowWindow,
  useSideBySide,
} from '@/board';
import type { BoardMove } from '@/board';
import {
  GameTree,
  applyMove,
  endingAt,
  endingOnBoard,
  materialBalance,
  pieceAt,
  turnOf,
} from '@/chess';
import type { Color } from '@/chess';
import type { EnginePool } from '@/engine';
import { useI18n } from '@/i18n/react';
import { handOver } from '@/lib/handOver';
import { localePath } from '@/lib/paths';
import { isError, keyMoments, nextKeyMoment, scoreAt, tellGame, tryMove } from '@/review';
import type { GameReview } from '@/review';
import { db, learnerOf, useSettings } from '@/storage';
import type { StoredGame } from '@/storage';
import { Button, Tabs } from '@/ui';
import { CoachCard } from './CoachCard';
import { CoachTai } from './CoachTai';
import { facesIn, nodsIn } from './feels';
import type { Whose } from './feels';
import { Graph } from './Graph';
import styles from './Report.module.css';
import type { OpenGame } from './ReviewPage';
import { useLookForMistakes, useWaiting } from './OwnMistakes';
import { Summary } from './Summary';
import { sideOfReview } from './side';
import type { ReviewSide } from './side';
import { savePlace, savedPlace } from './place';
import { usePlayers } from './usePlayers';
import { betterLine, boardView, hasAnswer } from './view';
import type { Mode } from './view';

/** How long each position of the better line stands before the next move, in milliseconds. */
const LINE_STEP = 1000;

/** How long the reader stands at a move before it is remembered, in milliseconds. */
const PLACE_DELAY = 350;

const GAME: Mode = { kind: 'game' };

export interface ReportProps {
  game: OpenGame;
  review: GameReview;
  pool: EnginePool;
  /** Leaves the report for the start tabs. */
  onLeave: () => void;
}

export function Report({ game, review, pool, onLeave }: ReportProps) {
  const { lang, t } = useI18n();
  const words = t.review.report;
  const names = usePlayers(game.stored);
  const [stored, setStored] = useState(game.stored);

  const [firstTree] = useState(() => {
    const read = GameTree.fromPgn(stored.pgn);
    // Games against the computer that were saved before 27 December 2026 do not say how they
    // ended: without a mate on the board, by resigning.
    if (stored.source === 'play') read.headers.Termination ??= 'Normal';
    return read;
  });
  /** The ids of the positions: the first one, then the one after each move. */
  const ids = useMemo(
    () => [firstTree.rootId, ...firstTree.mainline().map((node) => node.id)],
    [firstTree],
  );
  const [firstPlace] = useState(() => savedPlace(stored.id, review.moves.length));
  const tree = useGameTree(firstTree, ids[firstPlace.ply]);
  const labels = useMemo(
    () => new Map(review.moves.map((move, i) => [ids[i + 1], move.label])),
    [review, ids],
  );
  /** How many moves have been played at the position the game stands on. */
  const at = ids.indexOf(tree.currentId);
  const move = review.moves[at - 1];

  const [mode, setMode] = useState<Mode>(GAME);
  const [side, setSide] = useState<ReviewSide>(() => sideOfReview(stored));
  // Who has chosen a side is taken for its player, unless the game says who was who.
  const learner = learnerOf(stored) ?? (side === 'both' ? null : side);
  // For the puzzles from their mistakes it has to be known: a look at the errors of the other side
  // makes nobody its player.
  const whose = learnerOf(stored);
  const hasNoMistakes = useLookForMistakes(stored, game.parsed, review, whose, pool);
  const own = useWaiting(stored.id, whose);
  const [{ notation, hideBetter }] = useSettings();
  /** What is said of every move. It is told for the whole game, so that it does not repeat. */
  const told = useMemo(
    () => tellGame(review, lang, notation, { learner }),
    [review, lang, notation, learner],
  );
  const hasTips = told.some(({ tip }) => tip !== null);
  // Seen from the side that is reviewed, until the learner turns the board.
  const [bottom, setBottom] = useState<Color>(firstPlace.bottom ?? (side === 'b' ? 'b' : 'w'));
  const flipped = bottom === 'b';
  const orientation = flipped ? 'black' : 'white';
  // Not at every step: whoever holds an arrow key down takes dozens in a second.
  useEffect(() => {
    const timer = window.setTimeout(() => savePlace(stored.id, { ply: at, bottom }), PLACE_DELAY);
    return () => window.clearTimeout(timer);
  }, [stored.id, at, bottom]);
  // Until the learner chooses, the figures come first and the moves once the game is under way.
  const [chosenTab, setChosenTab] = useState<'summary' | 'moves' | null>(null);
  const tab = chosenTab ?? (at === 0 ? 'summary' : 'moves');

  // What was better is shown at once, with an arrow. Who wants to look for it first says so in
  // the settings: then the errors of the side that is reviewed are questions, and the answer
  // is shown once the learner asks for it or has found it.
  const [answered, setAnswered] = useState<ReadonlySet<number>>(new Set());
  /** Whether the move after so many is a question that is still open. */
  const isOpen = (moves: number) => {
    const asked = review.moves[moves - 1];
    return (
      hideBetter &&
      asked !== undefined &&
      hasAnswer(asked) &&
      !answered.has(moves) &&
      (side === 'both' || side === asked.color)
    );
  };
  const hidesBetter = isOpen(at);

  const view = useMemo(
    () => boardView(review, at - 1, mode, hidesBetter),
    [review, at, mode, hidesBetter],
  );

  // --- Going through the game ---

  /** The question to the engine about a try, while it is being answered. */
  const asking = useRef<AbortController>(null);
  useEffect(() => () => asking.current?.abort(), []);

  function show(next: Mode) {
    asking.current?.abort();
    setMode(next);
  }

  /** Goes to the position after so many moves. */
  function goTo(moves: number) {
    show(GAME);
    const target = Math.min(review.moves.length, Math.max(0, moves));
    // Only a step forward sounds like the move it makes.
    const played = target > at ? tree.tree.get(ids[target]).move : null;
    if (played) playSound(soundFor(played));
    tree.goTo(ids[target]);
  }

  /** On a phone the card is below the board: what is shown on the board must be in view. */
  const boardBox = useRef<HTMLDivElement>(null);
  const revealBoard = () => boardBox.current?.scrollIntoView({ block: 'nearest' });

  const moments = keyMoments(review, side);
  const whoseMoves =
    side === 'both' || learner === null ? side : side === learner ? 'you' : 'opponent';
  const hasErrors = review.moves.some(isError);
  const nextMoment = nextKeyMoment(review, side, move?.ply ?? 0);
  const round = nextMoment !== null && move !== undefined && nextMoment.ply <= move.ply;

  function goToNextMoment() {
    if (!nextMoment) return;
    const moves = review.moves.indexOf(nextMoment) + 1;
    goTo(moves);
    // A question is asked on the board before the error, and the pieces are ready for an answer.
    if (isOpen(moves)) show({ kind: 'try', phase: 'waiting' });
    revealBoard();
  }

  // --- The better line ---

  function showLine() {
    if (!move) return;
    setAnswered(new Set(answered).add(at));
    show({ kind: 'line', line: betterLine(move), at: 0, playing: true });
    revealBoard();
  }

  /** Stands at a place in the line; it goes on from there only when it plays by itself. */
  function lineAt(place: number, playing = false) {
    if (mode.kind !== 'line') return;
    if (place > mode.at) playSound(soundFor(mode.line[place - 1]));
    setMode({ ...mode, at: place, playing });
  }

  useEffect(() => {
    if (mode.kind !== 'line' || !mode.playing || mode.at >= mode.line.length) return;
    const timer = window.setTimeout(() => {
      playSound(soundFor(mode.line[mode.at]));
      setMode({ ...mode, at: mode.at + 1 });
    }, LINE_STEP);
    return () => window.clearTimeout(timer);
  }, [mode]);

  // --- Try again ---

  function beginTry() {
    show({ kind: 'try', phase: 'waiting' });
    revealBoard();
  }

  // At an error the pieces can be taken as they stand: the move of the game goes back, and that
  // very press picks the piece up. The same after a try that was no better.
  const canRetake =
    move !== undefined &&
    hasAnswer(move) &&
    (mode.kind === 'game' ||
      (mode.kind === 'try' &&
        (mode.phase === 'failed' || (mode.phase === 'judged' && !mode.result.accepted))));

  function retakeAt(square: string) {
    if (!canRetake || pieceAt(view.fen, square)?.color !== move.color) return;
    flushSync(() => show({ kind: 'try', phase: 'waiting' }));
  }

  const squareOf = ({ target }: MouseEvent | PointerEvent) =>
    target instanceof Element ? target.closest<HTMLElement>('[data-square]') : null;

  function retake(event: MouseEvent | PointerEvent) {
    const square = squareOf(event);
    if (square) retakeAt(square.dataset.square!);
  }

  /** A mouse takes a piece as soon as it is pressed; a finger may only want to scroll the page. */
  function pressed(event: PointerEvent) {
    if (event.pointerType === 'mouse' && event.button === 0) retake(event);
    const square = squareOf(event);
    if (square && (canRetake || view.movable !== 'none')) taiLooks.current?.(square);
  }

  function judge(input: BoardMove): boolean {
    const tried = move && applyMove(move.fenBefore, input);
    if (!move || !tried) return false;
    playSound(soundFor(tried));
    show({ kind: 'try', phase: 'checking', move: tried });
    const stopper = (asking.current = new AbortController());
    const { signal } = stopper;
    const engine = {
      analyse: async (fen: string, options: { depth?: number; multipv?: number }) =>
        (await pool.analyseMany([fen], options, undefined, signal))[0],
    };
    tryMove(move, input, engine, { signal }).then(
      (result) => {
        if (signal.aborted || !result) return;
        if (result.accepted) setAnswered((before) => new Set(before).add(at));
        setMode({ kind: 'try', phase: 'judged', move: tried, result });
      },
      () => {
        if (!signal.aborted) setMode({ kind: 'try', phase: 'failed', move: tried });
      },
    );
    return true;
  }

  // --- Tai ---

  const taiLooks = useRef<(at: Element) => void>(null);
  const isBeside = useSideBySide();
  const isLow = useLowWindow();
  /** Where both sides are reviewed Tai looks on. */
  const whoseIs = (color: Color): Whose =>
    side === 'both' || learner === null ? 'any' : color === learner ? 'own' : 'foe';
  const nods = nodsIn(review, whoseIs);
  const faces = facesIn(review, whoseIs);
  const tai = (
    <CoachTai
      scene={{
        move,
        whose: move ? whoseIs(move.color) : 'any',
        mode,
        nods: move !== undefined && nods.has(move.ply),
        face: move && faces.get(move.ply),
        hidesBetter,
        isBeforeQuestion: isOpen(at + 1),
        reply: review.moves[at]?.best?.uci ?? null,
      }}
      at={at}
      board={() => boardBox.current}
      watcher={taiLooks}
    />
  );

  // --- The rest ---

  /** Turns the board. It is remembered at once: the next click may lead to the other language. */
  function seeFrom(color: Color) {
    setBottom(color);
    savePlace(stored.id, { ply: at, bottom: color });
  }

  function chooseSide(next: ReviewSide) {
    setSide(next);
    seeFrom(next === 'b' ? 'b' : 'w');
    save({ reviewSide: next });
  }

  function save(meta: StoredGame['meta']) {
    const next = { ...stored, meta: { ...stored.meta, ...meta } };
    setStored(next);
    void db.games.put(next);
  }

  /** The learner says which side was theirs. The report is about that side from then on. */
  function sayWhose(color: Color) {
    setSide(color);
    seeFrom(color);
    save({ learner: color === 'w' ? 'white' : 'black', reviewSide: color });
  }

  function openInAnalysis() {
    savePlace(stored.id, { ply: at, bottom });
    // Without storage the game cannot be handed over, but the position can.
    const position = new URLSearchParams({ fen: view.fen, side: orientation });
    const isHanded = handOver({ pgn: stored.pgn, at, orientation });
    window.location.assign(localePath(lang, 'analysis') + (isHanded ? '' : `?${position}`));
  }

  const balance = materialBalance(view.fen);
  const player = (color: 'white' | 'black') => {
    const rating = game.parsed.headers[color === 'white' ? 'WhiteElo' : 'BlackElo'];
    return (
      <PlayerBar
        name={names[color]}
        rating={/^\d+$/.test(rating ?? '') ? rating : undefined}
        color={color}
        advantage={color === 'white' ? balance : -balance}
        active={view.movable !== 'none' && turnOf(view.fen) === color[0]}
      />
    );
  };

  // The tags of the game speak of the game; what is tried or shown beside it ends on the board.
  const ending = useMemo(
    () => (mode.kind === 'game' ? endingAt(tree.tree, tree.currentId) : endingOnBoard(view.fen)),
    [mode, tree, view.fen],
  );

  const inLine = mode.kind === 'line' ? mode : null;
  return (
    <>
      <h1 className="visually-hidden" tabIndex={-1}>
        {words.title(names.players)}
      </h1>
      <BoardLayout
        above={
          <div className={styles.player}>
            {player(flipped ? 'white' : 'black')}
            {isLow && tai}
          </div>
        }
        below={
          <div className={styles.player}>
            {player(orientation)}
            {!isBeside && tai}
          </div>
        }
        evalBar={<EvalBar score={view.score} result={view.result} orientation={orientation} />}
        board={
          <div
            ref={boardBox}
            className={styles.board}
            data-retake={canRetake ? move.color : undefined}
            onPointerDownCapture={pressed}
            onClickCapture={retake}
          >
            <Board
              fen={view.fen}
              orientation={orientation}
              lastMove={view.lastMove}
              badges={view.badges}
              arrows={view.arrows}
              ending={ending}
              squareTones={view.tones}
              movable={view.movable}
              promotion="ask"
              onTap={retakeAt}
              onMove={judge}
            />
          </div>
        }
        side={
          <div className={styles.panel}>
            <div className={styles.nav}>
              <GameNav
                keyboard
                onFirst={() => (inLine ? lineAt(0) : goTo(0))}
                onPrev={() => (inLine ? lineAt(inLine.at - 1) : goTo(at - 1))}
                onNext={() => (inLine ? lineAt(inLine.at + 1) : goTo(at + 1))}
                onLast={() => (inLine ? lineAt(inLine.line.length) : goTo(review.moves.length))}
                onFlip={() => seeFrom(flipped ? 'w' : 'b')}
                canPrev={inLine ? inLine.at > 0 : at > 0}
                canNext={inLine ? inLine.at < inLine.line.length : at < review.moves.length}
              />
            </div>
            <div className={styles.coach}>
              <CoachCard
                move={move}
                told={told[at - 1]}
                learner={learner}
                hidesBetter={hidesBetter}
                teases={isOpen(at + 1)}
                whose={whoseMoves}
                score={scoreAt(review.evals[at])}
                mode={mode}
                moments={{
                  errors: moments.filter(isError).length,
                  strong: moments.filter(({ label }) => label === 'strong').length,
                  superb: moments.filter(({ label }) => label === 'superb').length,
                }}
                hasErrors={hasErrors}
                hasTips={hasTips}
                next={
                  !nextMoment || (nextMoment === move && mode.kind === 'game')
                    ? null
                    : round
                      ? 'round'
                      : 'on'
                }
                onNext={goToNextMoment}
                own={own}
                onShowLine={showLine}
                onLineAt={lineAt}
                onTry={beginTry}
                onBack={() => show(GAME)}
              />
            </div>
            <div className={styles.graph}>
              <Graph review={review} at={at} onGo={goTo} onChosen={revealBoard} />
              {isBeside && !isLow && tai}
            </div>
            <div className={styles.tabs}>
              <Tabs
                tabs={[
                  { id: 'summary', label: words.tabs.summary },
                  { id: 'moves', label: words.tabs.moves },
                ]}
                active={tab}
                onChange={(id) => setChosenTab(id === 'moves' ? 'moves' : 'summary')}
              />
              <div
                className={styles.content}
                role="tabpanel"
                aria-label={words.tabs[tab]}
                data-tab={tab}
              >
                {tab === 'summary' ? (
                  <Summary
                    game={{ ...game, stored }}
                    review={review}
                    side={side}
                    learner={learner}
                    onSide={chooseSide}
                    onWhose={sayWhose}
                    hasNoMistakes={hasNoMistakes}
                  />
                ) : (
                  <MoveList
                    tree={tree.tree}
                    currentId={tree.currentId}
                    onSelect={(id) => {
                      goTo(ids.indexOf(id));
                      revealBoard();
                    }}
                    labels={labels}
                  />
                )}
              </div>
            </div>
            <div className={styles.tools}>
              <Button size="sm" variant="ghost" icon={<ArrowLeft />} onClick={onLeave}>
                {words.another}
              </Button>
              <Button size="sm" icon={<Microscope />} onClick={openInAnalysis}>
                {words.openInAnalysis}
              </Button>
            </div>
            {/* For the end-to-end tests: see e2e/helpers.ts. */}
            <span className="visually-hidden" data-testid="fen" aria-hidden="true">
              {view.fen}
            </span>
          </div>
        }
      />
    </>
  );
}
