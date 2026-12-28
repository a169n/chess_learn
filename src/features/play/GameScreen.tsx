// The game: the board, the players, and a panel with the state of the game, its moves and
// what the learner can do. When the game is over a dialog says how it ended; the panel
// then offers the same as the dialog, for whoever closes it to look at the board.
import {
  ChartNoAxesColumn,
  Flag,
  Lightbulb,
  MessageCircleOff,
  Plus,
  RotateCcw,
  Undo2,
} from 'lucide-react';
import { useEffect, useMemo, useRef, useState, type MouseEvent, type PointerEvent } from 'react';
import {
  Board,
  BoardLayout,
  EvalBar,
  GameNav,
  MoveList,
  PlayerBar,
  playSound,
  soundFor,
  spokenMove,
  useLowWindow,
  type BoardArrow,
} from '@/board';
import { matedBy, materialBalance, pieceOf, type GameTree, type MoveResult } from '@/chess';
import { engineRuns } from '@/engine';
import { BOT_LEVELS } from '@/engine/bot';
import type { Dict } from '@/i18n';
import { useI18n } from '@/i18n/react';
import { getSureSpeech, type SureSpeech } from '@/i18n/sureSpeech';
import { localePath } from '@/lib/paths';
import { cx } from '@/lib/cx';
import { updateSettings } from '@/storage';
import { Button, ComingTai, LinkButton, Modal, shine, tipKing, useToast } from '@/ui';
import type { Side } from './choices';
import { clearCurrent } from './current';
import type { EngineKeeper } from './engineKeeper';
import { feltAsking, feltAtResult, feltSaying } from './feels';
import {
  endingFor,
  liveNode,
  otherSide,
  playersOf,
  resultFor,
  sideOf,
  type CurrentGame,
  type Outcome,
} from './game';
import styles from './GameScreen.module.css';
import { SpeakingTai, type Speech } from './SpeakingTai';
import { countsOf, destsWhileAsked, turnOf } from './sure';
import { adviceAfter, waysToAsk, whyNot } from './sureWords';
import { useComputerGame, type ComputerGame, type GameOrigin } from './useComputerGame';
import type { Said } from './useSure';
import { useSureKeys } from './useSureKeys';

/** How long the last move is looked at before the dialog with the result covers it. */
const RESULT_DELAY = 900;

export interface GameScreenProps {
  /** The game to begin or to go on with. Read once: another game is another component. */
  initial: CurrentGame;
  /** Where that game comes from. */
  origin: GameOrigin;
  keeper: EngineKeeper;
  /** Another game at the same level. */
  onRematch: () => void;
  /** Back to the choice of level and colour. */
  onNewGame: () => void;
  /** Another tab has gone on with the game, or ended it (null). */
  onChangedElsewhere: (game: CurrentGame | null) => void;
}

/** A mate on the board: the king tips, and a ring of light comes from the move that won for you. */
function answerMate(board: HTMLElement, move: MoveResult, isWon: boolean): () => void {
  const by = { square: move.to, piece: pieceOf(move) };
  const king = matedBy(move);
  const stops = [king && tipKing(board, king, by), isWon && shine(board, { ...by, isWon: true })];
  return () => {
    for (const stop of stops) if (stop) stop();
  };
}

/** Why the game is over, in a sentence. */
function useReason(outcome: Outcome | null, learner: Side): string {
  const { t } = useI18n();
  const { reasons } = t.play.result;
  if (!outcome) return '';
  if (outcome.reason !== 'checkmate') return reasons[outcome.reason];
  return outcome.winner === learner ? reasons.mateWon : reasons.mateLost;
}

export function GameScreen({
  initial,
  origin,
  keeper,
  onRematch,
  onNewGame,
  onChangedElsewhere,
}: GameScreenProps) {
  const { lang, t } = useI18n();
  const { show } = useToast();
  const play = useComputerGame(initial, origin, keeper, onChangedElsewhere);
  const { game, setup, outcome, hint } = play;
  const { learner } = setup;

  const [orientation, setOrientation] = useState<Side>(learner);
  const [question, setQuestion] = useState<'resign' | 'new' | null>(null);
  const [resultOpen, setResultOpen] = useState(false);
  const heading = useRef<HTMLHeadingElement>(null);
  const told = useRef<HTMLParagraphElement>(null);

  // The button that began the game is gone: the heading takes the focus.
  useEffect(() => {
    if (origin === 'begun') heading.current?.focus({ preventScroll: true });
  }, [origin]);

  // The dialog comes a moment after the last move, so that the mate is seen on the board.
  // Whoever has just resigned need not wait for the news.
  const ended = outcome?.reason;
  useEffect(() => {
    if (!ended) return;
    const delay = ended === 'resignation' ? 0 : RESULT_DELAY;
    const timer = window.setTimeout(() => setResultOpen(true), delay);
    return () => window.clearTimeout(timer);
  }, [ended]);

  const last = liveNode(game.tree).move;
  const reply = last && sideOf(last.color) !== learner ? last : null;

  // A game that is opened at its end has been over for a while.
  const board = useRef<HTMLDivElement>(null);
  const isOver = useRef(outcome !== null);
  const isMate = ended === 'checkmate' && last !== null;
  useEffect(() => {
    if (!isMate || isOver.current || !board.current) return;
    isOver.current = true;
    return answerMate(board.current, last, sideOf(last.color) === learner);
  }, [isMate, last, learner]);

  const reason = useReason(outcome, learner);
  const result = outcome && t.play.result[resultFor(outcome, learner).result];

  const balance = materialBalance(game.fen);
  const names = playersOf(setup, {
    learner: t.play.players.you,
    computer: t.play.players.computer,
  });
  const turn: Side | null = outcome
    ? null
    : play.learnersTurn || play.sure.question
      ? learner
      : otherSide(learner);
  const playerBar = (side: Side) => (
    <PlayerBar
      name={names[side]}
      color={side}
      advantage={side === 'white' ? balance : -balance}
      active={turn === side}
    />
  );

  const { sure } = play;
  const { question: asks, said } = sure;
  const speech = useSpeech(play, last);
  const isLow = useLowWindow();
  const taiLooks = useRef<(at: Element) => void>(null);
  const speaking = <SpeakingTai speech={speech} watcher={taiLooks} />;
  const box = useRef<HTMLDivElement>(null);
  const { back, keep } = useSureKeys({
    isAsking: asks !== null,
    move: last,
    box,
    heading,
    back: play.takeBack,
    keep: sure.keep,
  });

  // The question is about the move on the board: looking back at an earlier one leaves it open.
  const asksHere = asks !== null && play.atLive && last !== null;
  const beforeLast = asksHere ? game.tree.get(liveNode(game.tree).parentId!).fen : null;
  const dests = useMemo(
    () => (beforeLast && last ? destsWhileAsked(beforeLast, last) : undefined),
    [beforeLast, last],
  );

  let arrows: BoardArrow[] | undefined;
  if (hint) arrows = [{ from: hint.from, to: hint.to, tone: 'hint' }];
  else if (asksHere && asks.isWhy) {
    arrows = asks.danger.moves.map((uci) => ({
      from: uci.slice(0, 2),
      to: uci.slice(2, 4),
      tone: 'threat',
    }));
  }

  function press({ target }: PointerEvent): void {
    const square = target instanceof Element && target.closest('[data-square]');
    if (square) taiLooks.current?.(square);
  }

  function stopAsking(): void {
    heading.current?.focus({ preventScroll: true });
    updateSettings({ asksSure: false });
    show(t.sure.isOff);
  }

  // While Tai asks, the answers stand in the place of it.
  let status = play.inCheck ? t.play.status.check : t.play.status.yourMove;
  if (outcome) status = `${result}. ${reason}`;
  else if (play.failed) status = engineRuns() ? t.play.status.failed : t.common.oldBrowser;
  else if (!play.atLive) status = t.play.status.earlier;
  else if (play.computersTurn) status = t.play.status.thinking;
  else if (hint) status = t.play.status.hint(hint.from, hint.to, hint.piece);
  else if (play.hintTakesLong) status = t.play.status.lookingForHint;

  function stepForward(): void {
    const [next] = game.node.children;
    const move = next === undefined ? null : game.tree.get(next).move;
    if (move) playSound(soundFor(move));
    game.next();
  }

  /** Leaves a game that is not over. (A finished one is let go once it has been saved.) */
  function leave(): void {
    clearCurrent();
    onNewGame();
  }

  /** A game that is left in the middle is not kept: that is asked about first. */
  function newGame(): void {
    if (play.canTakeBack) setQuestion('new');
    else leave();
  }

  const reviewUrl = `${localePath(lang, 'review')}?game=${encodeURIComponent(setup.id)}`;
  /** The review page reads the game from storage: it must be there before the page opens. */
  function openReview(event: MouseEvent): void {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    void play.whenSaved().finally(() => window.location.assign(reviewUrl));
  }

  /** The dialog has no icons on them: with icons the three do not fit into one row in Russian. */
  const afterGame = (icons: boolean) => (
    <>
      <Button icon={icons && <Plus />} onClick={onNewGame}>
        {t.play.actions.newGame}
      </Button>
      <Button icon={icons && <RotateCcw />} onClick={onRematch}>
        {t.play.actions.rematch}
      </Button>
      <LinkButton
        variant="primary"
        icon={icons && <ChartNoAxesColumn />}
        href={reviewUrl}
        onClick={openReview}
      >
        {t.play.actions.review}
      </LinkButton>
    </>
  );

  return (
    <>
      <BoardLayout
        above={
          <div className={cx(styles.above, speech && styles.spokenOver)}>
            {playerBar(otherSide(orientation))}
            {isLow && speaking}
          </div>
        }
        below={
          <div className={cx(styles.below, speech && styles.spokenOver)}>
            {playerBar(orientation)}
          </div>
        }
        evalBar={
          setup.evalBar ? (
            <EvalBar
              score={play.score}
              orientation={orientation}
              result={outcome && play.atLive ? (outcome.winner ?? 'draw') : undefined}
            />
          ) : undefined
        }
        board={
          <div ref={board} onPointerDownCapture={press}>
            <Board
              fen={game.fen}
              orientation={orientation}
              movable={outcome || !play.atLive ? 'none' : learner}
              dests={dests}
              onMove={play.move}
              // The hint names a piece: then the learner must be able to choose it.
              promotion={hint?.piece ? 'ask' : 'setting'}
              lastMove={game.lastMove}
              arrows={arrows}
              // The learner's own move, so that the eye finds what Tai asks about.
              squareTones={asksHere ? { [last.to]: 'hint' } : undefined}
              ending={outcome && play.atLive ? endingFor(outcome) : null}
            />
          </div>
        }
        side={
          <div
            className={cx(styles.panel, speech && styles.spokenOver)}
            data-asks-sure={sure.isOn || undefined}
          >
            <h1 className={styles.title} ref={heading} tabIndex={-1}>
              {t.play.levelTitle(setup.level, t.play.levels[setup.level - 1])}
              <span className={styles.rating}>
                {t.play.setup.rating(
                  `${BOT_LEVELS[setup.level - 1].approxRating}${setup.level === BOT_LEVELS.length ? '+' : ''}`,
                )}
              </span>
            </h1>

            <div className={cx(styles.status, asks && styles.asking)} ref={box}>
              {!isLow && speaking}
              <p
                className={asks ? 'visually-hidden' : undefined}
                role="status"
                data-testid="status"
              >
                {asks ? `${speech?.text} ${t.sure.escape}` : status}
              </p>
              {/* What Tai says besides, in a line of its own: it is read once, whatever the game does. */}
              <p className="visually-hidden" role="status" data-testid="said">
                {said && speech?.text}
              </p>
              {asks && (
                <>
                  <Button onClick={back}>{t.sure.actions.back}</Button>
                  <Button onClick={keep}>{t.sure.actions.keep}</Button>
                  <Button variant="ghost" aria-pressed={asks.isWhy} onClick={sure.toggleWhy}>
                    {t.sure.actions.why}
                  </Button>
                </>
              )}
              {play.failed && (
                <Button size="sm" onClick={play.retry}>
                  {t.common.actions.retry}
                </Button>
              )}
              {!outcome && !play.failed && !play.atLive && !asks && (
                <Button size="sm" onClick={play.backToGame}>
                  {t.play.status.backToGame}
                </Button>
              )}
            </div>

            {/* The computer's move, for whoever cannot see it on the board. */}
            <p className="visually-hidden" role="status" data-testid="spoken">
              {reply && spokenMove(reply, t)}
            </p>

            <Moves tree={game.tree} currentId={game.currentId} onSelect={game.goTo} />

            <div className={styles.nav}>
              <GameNav
                onFirst={game.first}
                onPrev={game.prev}
                onNext={stepForward}
                onLast={game.last}
                onFlip={() => setOrientation(otherSide(orientation))}
                canPrev={game.node.parentId !== null}
                canNext={game.node.children.length > 0}
                keyboard
              />
            </div>

            {outcome ? (
              <div className={styles.after}>{afterGame(true)}</div>
            ) : (
              <div className={styles.buttons}>
                {/* No hint can be had while Tai asks: its place is the way to be asked no more. */}
                {asks ? (
                  <Button icon={<MessageCircleOff />} onClick={stopAsking}>
                    {t.sure.actions.off}
                  </Button>
                ) : (
                  <Button
                    icon={<Lightbulb />}
                    onClick={() => void play.askForHint()}
                    disabled={!play.learnersTurn}
                    aria-busy={play.lookingForHint}
                  >
                    {t.common.actions.hint}
                  </Button>
                )}
                <Button icon={<Undo2 />} onClick={play.takeBack} disabled={!play.canTakeBack}>
                  {t.play.actions.takeBack}
                </Button>
                {/* Before the learner's first move there is no game to give up. */}
                <Button
                  icon={<Flag />}
                  onClick={() => setQuestion('resign')}
                  disabled={!play.canTakeBack}
                >
                  {t.play.actions.resign}
                </Button>
                <Button icon={<Plus />} onClick={newGame}>
                  {t.play.actions.newGame}
                </Button>
              </div>
            )}

            {/* For the end-to-end tests: see e2e/helpers.ts. */}
            <span className="visually-hidden" data-testid="fen" aria-hidden="true">
              {game.fen}
            </span>
          </div>
        }
      />

      {/* The computer may end the game while a question is open: the question goes then. */}
      <Modal
        open={question !== null && !outcome}
        onClose={() => setQuestion(null)}
        title={question === 'new' ? t.play.confirmNew.title : t.play.confirmResign.title}
        actions={
          <>
            <Button onClick={() => setQuestion(null)}>{t.play.actions.keepPlaying}</Button>
            {question === 'new' ? (
              <Button variant="primary" onClick={leave}>
                {t.play.actions.newGame}
              </Button>
            ) : (
              <Button variant="danger" onClick={play.resign}>
                {t.play.actions.resign}
              </Button>
            )}
          </>
        }
      >
        <p>{question === 'new' ? t.play.confirmNew.text : t.play.confirmResign.text}</p>
      </Modal>

      <Modal
        open={resultOpen && outcome !== null}
        onClose={() => {
          setResultOpen(false);
          // "Resign", where the focus would go back to, is gone with the game.
          window.setTimeout(() => {
            if (document.activeElement === document.body) {
              heading.current?.focus({ preventScroll: true });
            }
          });
        }}
        title={result}
        actions={afterGame(false)}
      >
        {/* During the game Tai is silent and unseen, for whoever has not asked for "Are you sure?":
            a face at a mistake would be a hint. */}
        <div className={styles.result}>
          <p ref={told}>{reason}</p>
          <p className={styles.facts}>
            {/* No line ends after the hyphen of «4-деңгей». */}
            {names[otherSide(learner)].replaceAll('-', '-\u2060')}. {helpHad(play, t)}
          </p>
          {outcome && (
            <ComingTai
              {...feltAtResult(outcome, learner, learner === 'white' ? balance : -balance)}
              facesLeft
              words={() => told.current}
              data-testid="result-tai"
            />
          )}
        </div>
      </Modal>
    </>
  );
}

/** What help the learner has had, for the result. "No hints" only where Tai has asked nothing. */
function helpHad({ hints, sure }: ComputerGame, { play, sure: words }: Dict): string {
  const { asked, back } = countsOf(sure.asked);
  const said = [];
  if (hints > 0 || asked === 0) said.push(play.result.hints(hints));
  if (asked > 0 || sure.isOn) said.push(words.result(asked, back));
  return said.join(' ');
}

/** What Tai says at the moment, and how; null when Tai is not there. */
function useSpeech({ sure, setup }: ComputerGame, last: MoveResult | null): Speech | null {
  const { lang } = useI18n();
  const words = getSureSpeech(lang);
  const { question, said, asked } = sure;
  if (question && last) {
    const { id, danger, way, isWhy, isNews } = question;
    const ways = waysToAsk(words, danger);
    const own = setup.learner === 'white' ? 'w' : 'b';
    return {
      ...feltAsking(question, last, asked.length),
      key: `asks ${id} ${isWhy}`,
      text: isWhy ? whyNot(words, danger, own, turnOf(asked, danger)) : ways[way % ways.length],
      isNews,
    };
  }
  if (!said) return null;
  return {
    ...feltSaying(said),
    key: `${said.what} ${said.at}`,
    text: wordsFor(words, said),
    isNews: true,
  };
}

function wordsFor(words: SureSpeech, said: Said): string {
  switch (said.what) {
    case 'advice':
      return adviceAfter(words, said, said.turn);
    case 'good':
      return words.good[said.way % words.good.length];
    case 'least':
    case 'last':
      return words[said.what];
  }
}

/** The moves of the game in a box that scrolls. */
function Moves(props: { tree: GameTree; currentId: string; onSelect: (id: string) => void }) {
  const { t } = useI18n();
  const box = useRef<HTMLDivElement>(null);

  // `MoveList` brings the current move into view when it changes. A long game that is
  // opened again is drawn before the board has got its size, and the box shrinks with the
  // board afterwards: then the last move has to be brought back into view.
  useEffect(() => {
    const element = box.current;
    if (!element || typeof ResizeObserver === 'undefined') return;
    const observer = new ResizeObserver(() => {
      const move = element.querySelector('[aria-current="true"]')?.getBoundingClientRect();
      if (!move) return;
      const hidden = move.bottom - element.getBoundingClientRect().bottom;
      if (hidden > 0) element.scrollTop += hidden + 8;
    });
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  const empty = props.tree.get(props.tree.rootId).children.length === 0;
  return (
    <div className={styles.moves} ref={box}>
      {empty && <p className={styles.noMoves}>{t.play.noMoves}</p>}
      <MoveList {...props} mode="mainline" />
    </div>
  );
}
