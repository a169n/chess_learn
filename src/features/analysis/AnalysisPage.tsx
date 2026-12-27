// The analysis board (/en/analysis/, /ru/analysis/): both sides can be moved, every other
// move that is tried becomes a variation, and the engine says what it thinks of the
// position on the board.
//
// The game lives in `useGameTree`; what is told apart from it here is how it is looked at
// (the side at the bottom, the engine) and the game that Restore brings back. The game and
// the side at the bottom are kept after every change (saved.ts), so that a reload, the other
// language and a visit on another day find them again.
import {
  BookOpen,
  CircleAlert,
  ClipboardCopy,
  Download,
  FolderOpen,
  RotateCcw,
  Trash2,
  Undo2,
  X,
} from 'lucide-react';
import { memo, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Board,
  BoardLayout,
  EngineLines,
  EvalBar,
  GameNav,
  MoveList,
  PlayerBar,
  playSound,
  scrollToStart,
  soundFor,
  useGameTree,
  type BoardArrow,
  type BoardMove,
} from '@/board';
import { endingAt, GameTree, materialBalance, START_FEN, turnOf } from '@/chess';
import type { Lang } from '@/i18n/config';
import { openingName } from '@/i18n/openingName';
import { siteName } from '@/i18n/playerNames';
import { useI18n } from '@/i18n/react';
import { forgetHandedGame } from '@/lib/handOver';
import { saveAnalysis, useSettings, type PackedGame, type Settings } from '@/storage';
import { AppShell, Button, IconButton, Modal, Toggle, useToast } from '@/ui';
import styles from './AnalysisPage.module.css';
import type { LoadedText } from './load';
import { LoadDialog, type LoadTab } from './LoadDialog';
import { describePosition, resultAt } from './position';
import { keepResultTrue } from './result';
import { packGame, readEngineOn, saveEngineOn, unpackGame } from './saved';
import { readStart } from './start';
import { useOpening } from './useOpening';
import { useSteadyAnalysis } from './useSteadyAnalysis';

export function AnalysisPage({ lang }: { lang: Lang }) {
  return (
    <AppShell lang={lang}>
      <AnalysisScreen />
    </AppShell>
  );
}

// The engine reports several times a second. The board and the move list do not change
// then, and drawing them again each time would make a phone slow to answer a finger.
const StillBoard = memo(Board);

const LINE_COUNTS: Settings['analysisLines'][] = [1, 2, 3];

const otherSide = (side: 'white' | 'black') => (side === 'white' ? 'black' : 'white');

async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    return false; // The browser has no clipboard for this page, or does not let it write.
  }
}

function AnalysisScreen() {
  const { lang, t } = useI18n();
  const { show } = useToast();
  const [settings, updateSettings] = useSettings();
  const words = t.analysis;

  const [start] = useState(readStart);
  const game = useGameTree(start.tree, start.at);
  const { tree, play: playOn } = game;
  const playMove = useCallback(
    (move: BoardMove | string) => keepResultTrue(tree, () => playOn(move)),
    [tree, playOn],
  );
  const [orientation, setOrientation] = useState(start.orientation);
  const [problem, setProblem] = useState(start.problem);
  /** The position in the address the game began with: see `SavedScreen`. */
  const [asked, setAsked] = useState(start.asked);
  const [engineOn, setEngineOn] = useState(readEngineOn);
  const [loading, setLoading] = useState(false);
  // The buttons that open the dialog are far down on a phone, and the focus goes back to them
  // when it closes: the board that has just got a game is brought into view after that.
  const [loaded, setLoaded] = useState(0);
  useEffect(() => {
    if (loaded > 0) scrollToStart();
  }, [loaded]);
  /** Where the last game was taken from: the next one is probably there, too. */
  const [loadTab, setLoadTab] = useState<LoadTab>('text');
  /** The game as it was before it was last reset, replaced or cut: Restore brings it back. */
  const [before, setBefore] = useState<PackedGame | null>(start.before);
  /** A text the browser did not let the page copy, for the learner to copy by hand. */
  const [toCopy, setToCopy] = useState<string | null>(null);

  useEffect(forgetHandedGame, []);
  // An empty board, or a position that was only opened, does not take the place of the last
  // analysis, which another day begins with. One that was emptied by hand does.
  const isWorth = useRef(false);
  useEffect(() => {
    const save = () => {
      const analysis = { game: packGame(game.tree, game.currentId), orientation, asked };
      saveAnalysis(analysis, 'tab');
      isWorth.current ||= analysis.game.moves.length > 0;
      if (isWorth.current) saveAnalysis(analysis, 'browser');
    };
    save();
    // The Back button can bring this page back as it was, without loading it. Another
    // analysis may have been saved since then.
    window.addEventListener('pageshow', save);
    return () => window.removeEventListener('pageshow', save);
  }, [game, orientation, asked]);

  // The engine ends its program on a position that is not legal. Every tree on this page
  // starts from a position the chess core accepted and wrote (load.ts, start.ts, saved.ts).
  const { fen } = game;
  const { analysis, linesFen, best } = useSteadyAnalysis(fen, engineOn, settings.analysisLines);
  const arrows = useMemo<BoardArrow[] | undefined>(
    () => (best ? [{ from: best.slice(0, 2), to: best.slice(2, 4), tone: 'best' }] : undefined),
    [best],
  );

  const position = useMemo(() => describePosition(game.tree, game.currentId), [game]);
  const result = useMemo(() => resultAt(linesFen), [linesFen]);
  const ending = useMemo(() => endingAt(game.tree, game.currentId), [game]);
  const opening = useOpening(game);

  const play = useCallback(
    (move: BoardMove): boolean => {
      const played = playMove(move);
      if (!played?.move) return false;
      playSound(soundFor(played.move));
      return true;
    },
    [playMove],
  );

  /** Plays the first moves of a line of the engine, as far as the move that was clicked. */
  function playLine(moves: string[]): void {
    // For a moment after a move the lines are still those of the last position.
    if (linesFen !== fen) return;
    let last = null;
    for (const move of moves) last = playMove(move) ?? last;
    if (last?.move) playSound(soundFor(last.move));
  }

  function stepForward(): void {
    const [next] = game.node.children;
    const move = next === undefined ? null : game.tree.get(next).move;
    if (move) playSound(soundFor(move));
    game.next();
  }

  function switchEngine(on: boolean): void {
    setEngineOn(on);
    saveEngineOn(on);
  }

  /** Puts another game on the board. The one that was there can be brought back. */
  function replaceGame(next: GameTree, at?: string): void {
    setBefore(packGame(tree, game.currentId));
    setProblem(null);
    setAsked(null);
    game.reset(next, at);
    // The address may name the position this game began with: it is not that one any more.
    window.history.replaceState(window.history.state, '', window.location.pathname);
  }

  function load({ tree: next, games, variations }: LoadedText, side?: 'white' | 'black'): void {
    replaceGame(next);
    if (side) setOrientation(side);
    setLoading(false);
    setLoaded((times) => times + 1);
    // What was left out of the text is said, in one message.
    const notes = [
      games > 1 && words.load.firstOf(games),
      variations && words.load.mainLineOnly,
    ].filter(Boolean);
    if (notes.length > 0) show(notes.join(' '));
  }

  function remove(): void {
    setBefore(packGame(tree, game.currentId));
    keepResultTrue(tree, () => game.remove());
  }

  function restore(): void {
    const old = before && unpackGame(before);
    if (old) replaceGame(old.tree, old.at);
  }

  async function copy(text: string, done: string): Promise<void> {
    if (await copyText(text)) show(done, 'success');
    else setToCopy(text);
  }

  function copyPgn(): void {
    const variations = packGame(tree, game.currentId).moves.length > tree.mainline().length;
    void copy(tree.toPgn(), variations ? words.copied.pgnMainLine : words.copied.pgn);
  }

  const root = tree.get(tree.rootId);
  const hasMoves = root.children.length > 0;
  const untouched = !hasMoves && root.fen === START_FEN && Object.keys(tree.headers).length === 0;

  let line = '';
  if (opening) line = openingName(opening.name, lang);
  else if (fen === START_FEN) line = words.startPosition;
  else if (root.fen !== START_FEN) line = words.ownPosition;

  /** Checkmate and stalemate: there is no move to invite the learner to. */
  const stuck = ['whiteWins', 'blackWins', 'stalemate'].includes(position);

  const balance = useMemo(() => materialBalance(fen), [fen]);
  /** Whose move it is; nobody's once the game is over. */
  const toMove = resultAt(fen) ? null : turnOf(fen);
  const playerBar = (color: 'white' | 'black') => {
    const name = game.tree.headers[color === 'white' ? 'White' : 'Black']?.trim();
    return (
      <PlayerBar
        name={name && name !== '?' ? siteName(name, t) : t.board.player[color]}
        color={color}
        advantage={color === 'white' ? balance : -balance}
        active={toMove === (color === 'white' ? 'w' : 'b')}
      />
    );
  };

  // Drawn again only when the game changes: see `StillBoard`.
  const moves = useMemo(
    () => <MoveList tree={game.tree} currentId={game.currentId} onSelect={game.goTo} mode="tree" />,
    [game],
  );

  return (
    <>
      {problem && (
        <div className={styles.notice} role="alert">
          <CircleAlert size={20} aria-hidden="true" />
          <p>{words.problem[problem]}</p>
          <IconButton label={t.common.actions.close} onClick={() => setProblem(null)}>
            <X />
          </IconButton>
        </div>
      )}

      <BoardLayout
        above={playerBar(otherSide(orientation))}
        below={playerBar(orientation)}
        // The bar keeps its place while the engine is off: the board does not move when
        // the engine is switched on.
        evalBar={
          <EvalBar
            score={analysis.lines[0]?.score ?? null}
            orientation={orientation}
            result={result}
          />
        }
        board={
          <StillBoard
            fen={fen}
            orientation={orientation}
            movable="both"
            onMove={play}
            lastMove={game.lastMove}
            arrows={arrows}
            ending={ending}
          />
        }
        side={
          <div className={styles.panel}>
            <div className={styles.head}>
              <h1 className={styles.title}>{words.heading}</h1>
              <p className={styles.position} role="status" data-testid="position">
                {words.position[position]}
              </p>
            </div>

            <section className={styles.engine}>
              <div className={styles.engineHead}>
                <Toggle checked={engineOn} onChange={switchEngine} label={words.engine} />
                {/* Buttons, not a list: a list that has the focus takes the arrow keys, and
                    the game could not be stepped through after a choice. */}
                <div className={styles.lineCount} role="group" aria-label={words.lineCount}>
                  <span aria-hidden="true">{words.lineWord}</span>
                  <span className={styles.counts}>
                    {LINE_COUNTS.map((count) => (
                      <button
                        key={count}
                        type="button"
                        aria-label={words.lines(count)}
                        aria-pressed={count === settings.analysisLines}
                        onClick={() => updateSettings({ analysisLines: count })}
                      >
                        {count}
                      </button>
                    ))}
                  </span>
                </div>
              </div>
              <div className={styles.lines} data-stale={linesFen === fen ? undefined : ''}>
                <EngineLines
                  analysis={analysis}
                  fen={linesFen}
                  onPlay={playLine}
                  multipv={settings.analysisLines}
                />
              </div>
            </section>

            <section className={styles.game}>
              <p className={styles.opening} data-testid="opening">
                <BookOpen size={16} aria-hidden="true" />
                <span className="visually-hidden">{words.opening}: </span>
                <span>
                  {opening && <span className={styles.eco}>{opening.eco}</span>} {line}
                </span>
              </p>
              <div className={styles.moves}>
                {!hasMoves && (
                  <div className={styles.noMoves}>
                    <p>{stuck ? words.noMovePossible : words.noMoves}</p>
                    <Button
                      size="sm"
                      icon={<Download />}
                      onClick={() => {
                        setLoadTab('chesscom');
                        setLoading(true);
                      }}
                    >
                      {t.games.fromSites}
                    </Button>
                  </div>
                )}
                {moves}
              </div>
            </section>

            <div className={styles.nav}>
              <GameNav
                onFirst={game.first}
                onPrev={game.prev}
                onNext={stepForward}
                onLast={game.last}
                onFlip={() => setOrientation(otherSide)}
                canPrev={game.node.parentId !== null}
                canNext={game.node.children.length > 0}
                keyboard
              />
            </div>

            <div className={styles.tools}>
              <Button size="sm" icon={<FolderOpen />} onClick={() => setLoading(true)}>
                {words.actions.load}
              </Button>
              <Button
                size="sm"
                icon={<RotateCcw />}
                title={words.actions.resetHint}
                onClick={() => replaceGame(GameTree.fromFen())}
                disabled={untouched}
              >
                {words.actions.reset}
              </Button>
              <Button
                size="sm"
                icon={<Trash2 />}
                title={words.actions.removeHint}
                onClick={remove}
                disabled={game.node.parentId === null}
              >
                {words.actions.remove}
              </Button>
              <Button
                size="sm"
                icon={<Undo2 />}
                title={words.actions.restoreHint}
                onClick={restore}
                disabled={before === null}
              >
                {words.actions.restore}
              </Button>
              <Button
                size="sm"
                icon={<ClipboardCopy />}
                onClick={() => void copy(fen, words.copied.fen)}
              >
                {words.actions.copyFen}
              </Button>
              <Button size="sm" icon={<ClipboardCopy />} onClick={copyPgn}>
                {words.actions.copyPgn}
              </Button>
            </div>

            {/* For the end-to-end tests: see e2e/helpers.ts. */}
            <span className="visually-hidden" data-testid="fen" aria-hidden="true">
              {fen}
            </span>
          </div>
        }
      />

      {loading && (
        <LoadDialog
          tab={loadTab}
          onTab={setLoadTab}
          onLoad={load}
          onClose={() => setLoading(false)}
        />
      )}

      <Modal
        open={toCopy !== null}
        onClose={() => setToCopy(null)}
        title={words.copyByHand.title}
        actions={<Button onClick={() => setToCopy(null)}>{t.common.actions.close}</Button>}
      >
        <p className={styles.byHand}>{words.copyByHand.text}</p>
        <textarea
          readOnly
          rows={5}
          value={toCopy ?? ''}
          aria-label={words.copyByHand.title}
          autoFocus
          onFocus={(event) => event.currentTarget.select()}
        />
      </Modal>
    </>
  );
}
