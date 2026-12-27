// A line at work: the board, and a panel that always says what the last move did and what is to
// be done now. drill.ts has the rules, useDrill.ts the clock.
import { Check, ChevronLeft, CircleSlash, Lightbulb, RotateCcw, ThumbsUp, X } from 'lucide-react';
import { Fragment, useEffect, useRef, type PointerEvent, type ReactNode } from 'react';
import {
  Board,
  BoardLayout,
  isSideBySide,
  MoveText,
  spokenMove,
  type BoardArrow,
  type BoardProps,
  type SquareTone,
} from '@/board';
import type { Square } from '@/chess';
import { plainText } from '@/content/lessons/text';
import type { AnswerFile, Named, Why } from '@/content/openings/answers';
import type { PlayedLine, Ply } from '@/content/openings/lines';
import type { Opening } from '@/content/openings/schema';
import type { WhyTexts } from '@/i18n/openingWhy/en';
import { useI18n } from '@/i18n/react';
import { cx } from '@/lib/cx';
import { localePath } from '@/lib/paths';
import { Button, IconButton, ProgressBar } from '@/ui';
import { fenOf, isLearnersTurn, lastPly, nextPly, type Drill, type Way } from './drill';
import { arrowsOf, tonesOf } from './drawing';
import styles from './DrillScreen.module.css';
import { DrillTai } from './DrillTai';
import { LineEnd } from './LineEnd';
import panel from './Panel.module.css';
import type { OpeningCard } from './plan';
import { Prose, Sentence } from './Prose';
import { useAnswers } from './useAnswers';
import { useDrill, type DrillControl } from './useDrill';

export interface DrillScreenProps {
  opening: Opening;
  side: 'white' | 'black';
  line: PlayedLine;
  way: Way;
  answers: AnswerFile;
  cards: OpeningCard[];
}

export function DrillScreen({ opening, side, line, way, answers, cards }: DrillScreenProps) {
  const control = useDrill(opening.id, line, way, answers);
  const { drill, act } = control;
  const board = useRef<HTMLDivElement>(null);
  useFocusOfPiece(board, drill);
  useBoardInView(board, drill.at);
  useAnswers(board, drill);
  const taiLooks = useRef<(at: Element) => void>(null);

  // Whoever is quicker than the move that goes back need not wait for it.
  function press({ target }: PointerEvent): void {
    act({ type: 'return' });
    const square = target instanceof Element && target.closest('[data-square]');
    if (square && nextPly(drill)?.byLearner) taiLooks.current?.(square);
  }

  return (
    <div className={panel.drill}>
      <BoardLayout
        board={
          <div ref={board} onPointerDownCapture={press}>
            <Board
              fen={fenOf(drill)}
              orientation={side}
              movable={isLearnersTurn(drill) ? side : 'none'}
              promotion="ask"
              onMove={(move) => act({ type: 'move', move })}
              {...drawnOn(drill, side)}
            />
          </div>
        }
        side={
          drill.isOver ? (
            <LineEnd opening={opening} side={side} control={control} cards={cards} />
          ) : (
            <Panel side={side} control={control} cards={cards} here={opening.id}>
              <DrillTai drill={drill} board={() => board.current} watcher={taiLooks} />
            </Panel>
          )
        }
      />
    </div>
  );
}

/** What is drawn on the position. */
function drawnOn(drill: Drill, side: 'white' | 'black'): Partial<BoardProps> {
  const { astray, said, way, hint, line } = drill;
  const last = lastPly(drill);
  const next = nextPly(drill);
  const fen = fenOf(drill);
  if (astray) {
    const { move, reply } = astray;
    const isGood = said?.kind !== 'hint' && said?.kind !== 'right' && said?.isGood === true;
    return {
      lastMove: move,
      squareTones: { [move.to]: isGood ? 'target' : 'wrong' },
      arrows: reply ? [{ from: reply.from, to: reply.to, tone: 'threat' }] : [],
    };
  }
  const lastMove = last?.played ?? null;
  const badges = last?.move.mistake ? { [last.played.to]: 'mistake' as const } : undefined;
  if (drill.isOver) {
    const { end } = line.line;
    return { lastMove, arrows: arrowsOf(end, fen, side), squareTones: tonesOf(end) };
  }

  let arrows: BoardArrow[] = [];
  let squareTones: Partial<Record<Square, SquareTone>> = {};
  if (way === 'learn' && last) {
    arrows = arrowsOf(last.move, fen, side);
    squareTones = tonesOf(last.move);
  }
  if (last && said?.kind === 'right') squareTones = { ...squareTones, [last.played.to]: 'correct' };
  if (next?.byLearner) {
    const { from, to } = next.played;
    if (hint > 0) squareTones = { ...squareTones, [from]: 'target' };
    if (way === 'learn' || hint === 2) arrows = [...arrows, { from, to, tone: 'best' }];
  }
  return { lastMove, badges, arrows, squareTones };
}

interface PanelProps {
  side: 'white' | 'black';
  control: DrillControl;
  cards: OpeningCard[];
  /** The id of the opening of the page. */
  here: string;
  /** Tai, who stands behind the buttons. */
  children: ReactNode;
}

function Panel({ side, control: { drill, act }, cards, here, children }: PanelProps) {
  const { t } = useI18n();
  const words = t.openingTrainer.drill;
  const { way, line, at, misses, hint } = drill;
  const all = line.plies.length;
  const next = nextPly(drill);
  const last = lastPly(drill);
  const moves = Math.ceil(all / 2);
  const isTurn = next?.byLearner === true;
  // A move that the page has made, for whoever cannot see it.
  const spoken = last && !last.byLearner ? spokenMove(last.played, t) : '';

  return (
    <div className={panel.panel} data-way={way}>
      <div className={panel.header}>
        <LeaveLink />
        <span className={panel.way}>{words.way[way]}</span>
        <div className={panel.bar}>
          <ProgressBar value={at / all} aria-label={words.progress} />
        </div>
        <span className={panel.count} data-testid="move-count">
          {words.count(Math.min(moves, Math.floor(at / 2) + 1), moves)}
        </span>
      </div>
      <MoveStrip
        drill={drill}
        onGoTo={way === 'learn' ? (to) => act({ type: 'goto', at: to }) : null}
      />

      <div className={panel.body} key={at}>
        <div className={styles.card} data-testid="card" data-idle={isTurn ? undefined : ''}>
          {way === 'learn' ? <LearnCard drill={drill} /> : <PractiseCard drill={drill} />}
        </div>
        {isTurn && way === 'learn' && next.move.lead && (
          <div className={styles.lead} data-testid="lead">
            <Prose text={next.move.lead} />
          </div>
        )}
      </div>

      <div className={panel.dock} data-dock="">
        <Feedback drill={drill} cards={cards} here={here} />
        {/* It stands with the buttons, where no text can push it out of the window. */}
        <div className={styles.now} data-idle={isTurn ? undefined : ''}>
          {isTurn && (
            <p data-testid="turn">
              <strong>{words.yourMove}.</strong>{' '}
              {way === 'learn' ? (
                <Sentence text={words.play} move={next.played.san} />
              ) : at < 2 ? (
                words.begin
              ) : (
                words.whatNow
              )}
            </p>
          )}
          {children}
        </div>
        <div className={styles.buttons}>
          {way === 'learn' ? (
            <>
              <IconButton
                label={t.common.actions.back}
                className={styles.square}
                disabled={at === 0}
                onClick={() => act({ type: 'back' })}
              >
                <ChevronLeft aria-hidden="true" />
              </IconButton>
              <Button
                variant={isTurn ? 'secondary' : 'primary'}
                className={styles.main}
                onClick={() => act({ type: 'next' })}
              >
                {isTurn ? words.forMe : next ? words.next : words.finish}
              </Button>
            </>
          ) : (
            <>
              <IconButton
                label={words.restart}
                className={styles.square}
                disabled={at === 0}
                onClick={() => act({ type: 'restart' })}
              >
                <RotateCcw aria-hidden="true" />
              </IconButton>
              <Button
                icon={<Lightbulb />}
                // It comes forward once a try has failed.
                variant={misses > 0 && hint < 2 ? 'primary' : 'secondary'}
                className={styles.main}
                disabled={!isTurn || hint === 2}
                onClick={() => act({ type: 'hint' })}
              >
                {hint === 0 ? t.common.actions.hint : words.showMove}
              </Button>
            </>
          )}
        </div>
      </div>
      <p className="visually-hidden" role="status" data-testid="spoken">
        {spoken}
      </p>
      <span className="visually-hidden" data-testid="fen" aria-hidden="true">
        {fenOf(drill)}
      </span>
      <span hidden data-testid="side">
        {side}
      </span>
    </div>
  );
}

/** Back to the overview with its lines. */
function LeaveLink() {
  const { t } = useI18n();
  const { leave } = t.openingTrainer.drill;
  return (
    <a className={panel.leave} href="#" aria-label={leave} title={leave}>
      <X aria-hidden="true" />
    </a>
  );
}

/** '3. Bc4', '3… Bc5'. */
function NamedMove({ ply }: { ply: Ply }): ReactNode {
  const number = Math.ceil(ply.ply / 2);
  return (
    <>
      {number}
      {ply.ply % 2 === 1 ? '. ' : '… '}
      <MoveText san={ply.played.san} />
    </>
  );
}

/** The card of the last move; before the first one of the line, what the line is about. */
function LearnCard({ drill }: { drill: Drill }) {
  const { lang, t } = useI18n();
  const words = t.openingTrainer.drill;
  const last = lastPly(drill);
  if (!last || drill.at === drill.line.start) {
    const { title, about } = drill.line.line;
    return (
      <>
        <h2 className={styles.title}>{plainText(title[lang], lang)}</h2>
        <Prose text={about} />
      </>
    );
  }
  return (
    <>
      <h2 className={styles.title}>
        <span className={cx(styles.chip, styles[last.played.color])} aria-hidden="true" />
        <span>
          <NamedMove ply={last} />
        </span>
        <span className={styles.by}>
          {last.byLearner ? words.you : words.side[last.played.color]}
        </span>
      </h2>
      <Prose text={last.move.text} />
    </>
  );
}

/** From memory: what the opponent has just done and why. */
function PractiseCard({ drill }: { drill: Drill }) {
  const { lang, t } = useI18n();
  const words = t.openingTrainer.drill;
  const { line, at } = drill;
  const last = lastPly(drill);
  const own = last?.byLearner ? last : line.plies[at - 2];
  const reply = last && !last.byLearner ? last : null;
  return (
    <>
      {at < 2 && (
        <>
          <h2 className={styles.title}>{plainText(line.line.title[lang], lang)}</h2>
          <Prose text={line.line.about} />
        </>
      )}
      {(own || reply) && (
        <p className={styles.exchange}>
          {own && (
            <span className={styles.right}>
              <Check aria-hidden="true" />
              <span>
                <Sentence
                  text={words.right[Math.floor(own.ply / 2) % words.right.length]}
                  move={own.played.san}
                />
              </span>
            </span>
          )}{' '}
          {reply ? (
            <Sentence
              text={at === 1 ? words.begins : words.answered[reply.played.color]}
              move={reply.played.san}
            />
          ) : (
            at < line.plies.length && words.wait
          )}
        </p>
      )}
      {reply && at >= 2 && <Prose text={reply.move.text} />}
    </>
  );
}

/** The moves so far, in one line that scrolls sideways. In learning each leads to its card. */
function MoveStrip({ drill, onGoTo }: { drill: Drill; onGoTo: ((at: number) => void) | null }) {
  const { t } = useI18n();
  const { line, at } = drill;
  const strip = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const box = strip.current;
    const current = box?.querySelector<HTMLElement>('[data-current]');
    // Only the strip moves: `scrollIntoView` would take the page along.
    if (box) box.scrollLeft = current ? current.offsetLeft - box.clientWidth / 2 : 0;
  }, [at]);
  const seen = onGoTo ? line.plies.slice(0, Math.max(at, line.start)) : line.plies.slice(0, at);
  return (
    <div
      ref={strip}
      className={styles.strip}
      role="group"
      aria-label={t.openingTrainer.drill.moves}
      data-testid="moves"
    >
      {seen.map(({ ply, played }) => {
        const current = ply === at ? { 'data-current': '' } : {};
        return (
          <Fragment key={ply}>
            {ply % 2 === 1 && <span className={styles.number}>{(ply + 1) / 2}.</span>}
            {onGoTo ? (
              <button
                type="button"
                className={styles.move}
                aria-current={ply === at ? 'step' : undefined}
                {...current}
                onClick={() => onGoTo(ply)}
              >
                <MoveText san={played.san} />
              </button>
            ) : (
              <span className={styles.move} {...current}>
                <MoveText san={played.san} />
              </span>
            )}{' '}
          </Fragment>
        );
      })}
    </div>
  );
}

/** The sentence for a reason. A kind that names no piece does not look at what it is given. */
const whyText = (texts: WhyTexts, { kind, what = [] }: Why) =>
  texts[kind](...(what as [Named, Named]));

/** What was said to a move that is not of the line, or to the wish for a hint. */
function Feedback({ drill, cards, here }: { drill: Drill; cards: OpeningCard[]; here: string }) {
  const { lang, t } = useI18n();
  const words = t.openingTrainer.drill;
  const { said, news, way, hint } = drill;
  const next = nextPly(drill);

  // Whoever has scrolled up to the head of the page has the buttons below the window: the page
  // comes down to them, but never so far that the board is cut off.
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const dock = box.current?.parentElement;
    if (news === 0 || !dock || isSideBySide()) return;
    const hidden = Math.ceil(dock.getBoundingClientRect().bottom - window.innerHeight);
    const board = document.querySelector('[data-testid="board"]')?.getBoundingClientRect().top ?? 0;
    const step = Math.min(hidden, Math.floor(board));
    if (step > 0) window.scrollBy(0, step);
  }, [news]);
  // The move begins another opening of the site: there is a way to it.
  const opens = said?.kind === 'remark' || said?.kind === 'answer' ? said.opens : null;
  const begun = opens !== here ? cards.find(({ id }) => id === opens) : undefined;
  let tone: 'good' | 'wrong' | 'hint' = 'hint';
  let text: ReactNode = null;
  if (said?.kind === 'remark') {
    tone = said.isGood ? 'good' : 'wrong';
    text = (
      <>
        {said.isGood && <p className={styles.also}>{words.astray.also}</p>}
        <Prose text={said.text} />
      </>
    );
  } else if (said?.kind === 'answer') {
    const { answer, san } = said;
    tone = said.isGood ? 'good' : 'wrong';
    const why = answer?.why;
    const key = !answer
      ? 'unknown'
      : answer.lost === '#'
        ? 'mate'
        : (answer.lost ??
          (answer.verdict !== 'good' && !answer.reply ? 'unknown' : answer.verdict));
    text = (
      <p>
        {begun && said.isGood ? (
          <Sentence text={words.astray.opening} move={san} name={begun.name} />
        ) : (
          <Sentence
            text={why ? whyText(words.why, why) : words.astray[key]}
            move={san}
            reply={answer?.reply}
          />
        )}
      </p>
    );
  }
  // From memory the thought behind the right move comes with the first answer: never only "no".
  const lead = way === 'practise' && said && said.kind !== 'right' ? next?.move.lead : undefined;
  const isShown = text !== null || said?.kind === 'hint';
  const Icon = { good: ThumbsUp, wrong: CircleSlash, hint: Lightbulb }[tone];
  return (
    <div ref={box} role="status" data-testid="feedback">
      {isShown && (
        <div key={news} className={cx(panel.feedback, panel[tone])} data-tone={tone}>
          <span className={panel.sign}>
            <Icon aria-hidden="true" />
          </span>
          <div className={panel.said}>
            {text}
            {begun && (
              <p>
                <a className={styles.toOpening} href={localePath(lang, `openings/${begun.id}`)}>
                  {words.astray.toOpening}
                </a>
              </p>
            )}
            {lead && <Prose text={lead} />}
            {said?.kind === 'hint' && <p>{hint === 2 ? words.hint.move : words.hint.piece}</p>}
          </div>
        </div>
      )}
    </div>
  );
}

/**
 * A new position on a phone: the board is seen whole again, also after its text was read to the end.
 */
function useBoardInView(board: React.RefObject<HTMLDivElement | null>, at: number): void {
  const before = useRef(at);
  useEffect(() => {
    if (before.current === at) return;
    before.current = at;
    if (isSideBySide()) return;
    const top = Math.floor(board.current?.getBoundingClientRect().top ?? 0);
    if (top < 0) window.scrollBy(0, top);
  }, [at, board]);
}

/**
 * The keyboard's place when a move goes back: the piece it was on is drawn anew where it came
 * from, and the focus would fall to the page.
 */
function useFocusOfPiece(board: React.RefObject<HTMLDivElement | null>, { astray }: Drill): void {
  const from = useRef<Square | null>(null);
  useEffect(() => {
    if (astray) {
      const isOnBoard = board.current?.contains(document.activeElement);
      from.current = isOnBoard ? astray.move.from : null;
      return;
    }
    const square = from.current;
    from.current = null;
    if (!square) return;
    // The piece is there once it has slid back.
    const timer = window.setTimeout(() => {
      if (document.activeElement && document.activeElement !== document.body) return;
      board.current
        ?.querySelector<HTMLElement>(`[data-square="${square}"] [role="button"]`)
        ?.focus({ preventScroll: true });
    }, 400);
    return () => window.clearTimeout(timer);
  }, [astray, board]);
}
