// The buttons at the foot of the screen: what the puzzle needs at this moment, and always one
// position back and one forward.
import {
  ChevronLeft,
  ChevronRight,
  Eye,
  LayoutGrid,
  Lightbulb,
  RotateCcw,
  SkipForward,
} from 'lucide-react';
import { type ButtonHTMLAttributes, type ReactNode, type Ref, useEffect, useRef } from 'react';
import { useI18n } from '@/i18n/react';
import { cx } from '@/lib/cx';
import { Button, LinkButton } from '@/ui';
import { puzzlesUrl } from './address';
import styles from './Bar.module.css';
import { type SolverEvent, isOver } from './solver';
import type { TrainerState } from './trainer';
import { follow } from './useAddress';
import type { LookBack } from './useLookBack';

/**
 * How long after "Hint" its button takes no second press: it has become "Solution", which
 * counts as failed, and a double click must not be one.
 */
const SETTLE_MS = 400;

export interface BarProps {
  state: TrainerState;
  look: LookBack;
  act: (event: SolverEvent) => void;
  next: () => void;
  /** The button that leads on, which takes the focus when the one that was pressed is gone. */
  lead: Ref<HTMLElement>;
  /** Gives an element the focus: see useMoveFocus.ts. */
  moveFocus: (element: HTMLElement | null) => void;
}

export function Bar({ state, look, act, next, lead, moveFocus }: BarProps) {
  const { lang, t } = useI18n();
  const words = t.puzzles.actions;
  const { status, solver, source } = state;
  const hintedAt = useRef(-Infinity);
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
    stepped.current = true;
    look.go(step);
  }

  function hint(): void {
    hintedAt.current = performance.now();
    act({ type: 'hint' });
  }
  const solution = () => act({ type: 'solution' });
  function solutionAfterHint(): void {
    if (performance.now() - hintedAt.current > SETTLE_MS) solution();
  }

  const phase = solver?.phase;
  const solutionButton = (
    <BarButton key="solution" icon={<Eye />} onClick={solution}>
      {t.common.actions.solution}
    </BarButton>
  );
  const retryButton = (
    <BarButton
      key="retry"
      icon={<RotateCcw />}
      isLeading={phase === 'wrong'}
      ref={phase === 'wrong' ? leadButton : undefined}
      onClick={() => act({ type: 'retry' })}
    >
      {t.common.actions.retry}
    </BarButton>
  );

  let first: ReactNode;
  if (status === 'failed') {
    first = (
      <Button
        key="again"
        className={styles.large}
        variant="primary"
        icon={<RotateCcw />}
        onClick={next}
        ref={leadButton}
      >
        {t.common.actions.retry}
      </Button>
    );
  } else if (status === 'empty') {
    first = (
      <LinkButton
        key="themes"
        className={styles.large}
        variant="primary"
        icon={<LayoutGrid />}
        href={puzzlesUrl(lang, source, true)}
        onClick={follow}
        ref={lead as Ref<HTMLAnchorElement>}
      >
        {words.themes}
      </LinkButton>
    );
  } else if (solver && isOver(solver)) {
    first = (
      <Button
        key="next"
        className={styles.large}
        variant="primary"
        icon={<SkipForward />}
        onClick={next}
        aria-busy={status === 'loading'}
        ref={leadButton}
      >
        {words.next}
      </Button>
    );
  } else if (phase === 'wrong') {
    first = [retryButton, solutionButton];
  } else if (phase === 'showing') {
    first = retryButton;
  } else {
    // One button that changes, so the focus stays where it is.
    const isHinted = !!solver?.hintSquare;
    first = (
      <BarButton
        key="hint"
        icon={isHinted ? <Eye /> : <Lightbulb />}
        onClick={isHinted ? solutionAfterHint : hint}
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
    <div className={styles.bar} data-testid="bar">
      <div className={styles.buttons}>
        {first}
        <BarButton
          key="back"
          icon={<ChevronLeft />}
          onClick={() => go(-1)}
          disabled={!look.canBack}
          aria-keyshortcuts="ArrowLeft"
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
