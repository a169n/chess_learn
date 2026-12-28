// The buttons at the foot of the screen: what the puzzle needs at this moment, and always one
// position back and one forward.
import {
  ChevronLeft,
  ChevronRight,
  Eye,
  LayoutGrid,
  Lightbulb,
  Plus,
  RotateCcw,
  Search,
  SkipForward,
} from 'lucide-react';
import { type ButtonHTMLAttributes, type ReactNode, type Ref, useEffect, useRef } from 'react';
import { useI18n } from '@/i18n/react';
import { cx } from '@/lib/cx';
import { Button, LinkButton, useMoves } from '@/ui';
import { useMistakes } from '@/storage';
import { collectUrl, puzzlesUrl } from './address';
import styles from './Bar.module.css';
import { restOf } from './mistakes/words';
import { type SolverEvent, isOver } from './solver';
import type { TrainerState } from './trainer';
import { follow } from './useAddress';
import type { LookBack } from './useLookBack';
import { useSettle } from './useSettle';

/** Which buttons stand at the head of the bar. */
type Shows = 'again' | 'themes' | 'next' | 'wrong' | 'showing' | 'hint' | 'hinted';

function showsFor({ status, solver }: TrainerState): Shows {
  if (status === 'failed') return 'again';
  if (status === 'empty') return 'themes';
  if (!solver) return 'hint';
  if (isOver(solver)) return 'next';
  if (solver.phase === 'wrong' || solver.phase === 'showing') return solver.phase;
  return solver.hintSquare ? 'hinted' : 'hint';
}

export interface BarProps {
  state: TrainerState;
  now: number;
  look: LookBack;
  act: (event: SolverEvent) => void;
  next: () => void;
  /** Ten more of the learner's own mistakes. */
  more: () => void;
  /**
   * At the end of a puzzle that has no next one of its kind, that of the day: where the way goes on,
   * or `retry` when it is to be played first. `onFollow` when that is another puzzle on this screen.
   */
  onward?: { href: string; name: string; onFollow?: () => void } | 'retry' | null;
  /** The button that leads on, which takes the focus when the one that was pressed is gone. */
  lead: Ref<HTMLElement>;
  /** Gives an element the focus: see useMoveFocus.ts. */
  moveFocus: (element: HTMLElement | null) => void;
}

export function Bar(props: BarProps) {
  const { state, now, look, act, next, more, onward, lead, moveFocus } = props;
  const { lang, t } = useI18n();
  const words = t.puzzles.actions;
  const { status, solver, source } = state;
  const { rows } = useMistakes();
  const rest = source === 'mistakes' && status === 'empty' ? restOf(state, rows, now) : null;
  const shows = showsFor(state);

  const { isSettling, press } = useSettle(shows);
  const isStill = !useMoves();

  // A ref for any element serves for a button and for a link.
  const leadButton = lead as Ref<HTMLButtonElement>;

  // At either end the arrow that was pressed can do no more: the focus goes to the other one.
  const back = useRef<HTMLButtonElement>(null);
  const forward = useRef<HTMLButtonElement>(null);
  const stepped = useRef(false);
  useEffect(() => {
    if (!stepped.current) return;
    stepped.current = false;
    const pressed = look.canBack ? forward.current : back.current;
    const other = look.canBack ? back.current : forward.current;
    if (pressed?.disabled) moveFocus(other);
  }, [look, moveFocus]);
  function go(step: -1 | 1): void {
    if (isSettling()) return;
    stepped.current = true;
    look.go(step);
  }

  const hint = () => press(() => act({ type: 'hint' }));
  const solution = () => press(() => act({ type: 'solution' }));
  const retry = () => press(() => act({ type: 'retry' }));
  const goOn = () => press(next);
  const solutionButton = (
    <BarButton key="solution" icon={<Eye />} onClick={solution}>
      {t.common.actions.solution}
    </BarButton>
  );
  const retryButton = (
    <BarButton
      key="retry"
      icon={<RotateCcw />}
      isLeading={shows === 'wrong'}
      ref={shows === 'wrong' ? leadButton : undefined}
      onClick={retry}
    >
      {words.again}
    </BarButton>
  );

  let first: ReactNode;
  if (shows === 'again') {
    first = (
      <Button
        key="again"
        className={styles.large}
        variant="primary"
        icon={<RotateCcw />}
        onClick={goOn}
        ref={leadButton}
      >
        {t.common.actions.retry}
      </Button>
    );
  } else if (rest === 'day') {
    first = (
      <Button
        key="more"
        className={styles.large}
        variant="primary"
        icon={<Plus />}
        onClick={() => press(more)}
        ref={leadButton}
      >
        {t.mistakes.actions.more}
      </Button>
    );
  } else if (shows === 'themes') {
    const [icon, href, name] =
      rest === null
        ? [<LayoutGrid key="icon" />, puzzlesUrl(lang, source, true), words.themes]
        : rest === 'game'
          ? [<SkipForward key="icon" />, puzzlesUrl(lang, 'mistakes'), t.mistakes.actions.all]
          : [<Search key="icon" />, collectUrl(lang), t.mistakes.actions.collect];
    first = (
      <LinkButton
        key="themes"
        className={styles.large}
        variant="primary"
        icon={icon}
        href={href}
        onClick={(event) => {
          if (isSettling()) event.preventDefault();
          else follow(event);
        }}
        ref={lead as Ref<HTMLAnchorElement>}
      >
        {name}
      </LinkButton>
    );
  } else if (shows === 'next' && onward === 'retry') {
    first = (
      <Button
        key="play"
        className={styles.large}
        variant="primary"
        icon={<RotateCcw />}
        onClick={retry}
        ref={leadButton}
      >
        {words.again}
      </Button>
    );
  } else if (shows === 'next' && onward && onward !== 'retry') {
    first = (
      <LinkButton
        key="onward"
        className={styles.large}
        variant="primary"
        icon={<SkipForward />}
        href={onward.href}
        onClick={(event) => {
          if (isSettling()) {
            event.preventDefault();
            return;
          }
          follow(event);
          // Not when it was opened in another tab: then nothing begins here.
          if (event.defaultPrevented) onward.onFollow?.();
        }}
        ref={lead as Ref<HTMLAnchorElement>}
      >
        {onward.name}
      </LinkButton>
    );
  } else if (shows === 'next') {
    first = (
      <Button
        key="next"
        className={styles.large}
        variant="primary"
        icon={<SkipForward />}
        onClick={goOn}
        aria-busy={status === 'loading'}
        ref={leadButton}
      >
        {words.next}
      </Button>
    );
  } else if (shows === 'wrong') {
    first = [retryButton, solutionButton];
  } else if (shows === 'showing') {
    first = retryButton;
  } else {
    // One button that changes, so the focus stays where it is.
    const isHinted = shows === 'hinted';
    first = (
      <BarButton
        key="hint"
        icon={isHinted ? <Eye /> : <Lightbulb />}
        onClick={isHinted ? solution : hint}
        disabled={!solver}
        // A key that is held down presses the button over and over.
        onKeyDown={(event) => {
          if (event.repeat && event.key === 'Enter') event.preventDefault();
        }}
      >
        {isHinted ? t.common.actions.solution : t.common.actions.hint}
      </BarButton>
    );
  }

  return (
    <div className={styles.bar} data-testid="bar" data-still={isStill || undefined}>
      <div className={styles.buttons}>
        {first}
        <BarButton
          key="back"
          icon={<ChevronLeft />}
          onClick={() => go(-1)}
          disabled={!look.canBack}
          aria-keyshortcuts="ArrowLeft"
          data-stays=""
          ref={back}
        >
          {words.back}
        </BarButton>
        <BarButton
          key="forward"
          icon={<ChevronRight />}
          onClick={() => go(1)}
          disabled={!look.canForward}
          isLeading={look.isBack}
          aria-keyshortcuts="ArrowRight"
          data-stays=""
          ref={forward}
        >
          {words.forward}
        </BarButton>
      </div>
    </div>
  );
}

/** An icon with its name under it. */
function BarButton({
  icon,
  isLeading = false,
  children,
  ...rest
}: ButtonHTMLAttributes<HTMLButtonElement> & {
  icon: ReactNode;
  /** It is there whatever the others are. */
  'data-stays'?: '';
  /** The one that leads on is in the colour of the site. */
  isLeading?: boolean;
  ref?: Ref<HTMLButtonElement>;
}) {
  return (
    <button type="button" className={cx(styles.button, isLeading && styles.leading)} {...rest}>
      <span className={styles.icon} aria-hidden="true">
        {icon}
      </span>
      {children}
    </button>
  );
}
