// The buttons that step through the moves of a game: to the start, one move back, one
// move on, to the end, and one that turns the board round. With `keyboard` the arrow
// keys and the F key do the same.
import { ArrowDownUp, ChevronFirst, ChevronLast, ChevronLeft, ChevronRight } from 'lucide-react';
import { useEffect, type ReactNode } from 'react';
import { useI18n } from '@/i18n/react';
import { cx } from '@/lib/cx';
import styles from './GameNav.module.css';

export interface GameNavProps {
  onFirst: () => void;
  onPrev: () => void;
  onNext: () => void;
  onLast: () => void;
  /** Turns the board round. Without it there is neither a button nor a key for that. */
  onFlip?: () => void;
  /** Whether there is a move to go back to: false at the start of the game. */
  canPrev: boolean;
  /** Whether there is a move to go on to: false at the end of the line. */
  canNext: boolean;
  /**
   * Whether the keys work too: Left and Right for one move, Up for the start, Down for
   * the end, F for turning the board. Default false. Switch it on for one `GameNav` on a
   * page only.
   */
  keyboard?: boolean;
}

type Step = 'first' | 'prev' | 'next' | 'last' | 'flip';

/** What a key asks for, or null when it is none of ours. */
function stepOf(event: KeyboardEvent): Step | null {
  switch (event.key) {
    case 'ArrowLeft':
      return 'prev';
    case 'ArrowRight':
      return 'next';
    case 'ArrowUp':
      return 'first';
    case 'ArrowDown':
      return 'last';
  }
  if (event.key.toLowerCase() === 'f') return 'flip';
  // A keyboard that types other letters has no "f": there it is the key in the place of
  // F, which on a Russian keyboard types «а».
  if (event.code === 'KeyF' && !/^[a-z]$/i.test(event.key)) return 'flip';
  return null;
}

/** The kinds of `<input>` that do nothing with a letter or an arrow key. */
const INPUTS_WITHOUT_KEYS = ['checkbox', 'button', 'submit', 'reset'];

/** Whether a key pressed there is meant for the place it was pressed in. */
function belongsElsewhere(target: EventTarget | null): boolean {
  if (!(target instanceof Element)) return false;
  // A dialog that is open has the keyboard to itself, and so has anything to type into.
  if (target.closest('[role="dialog"]')) return true;
  if (target.closest('textarea, select, [contenteditable]:not([contenteditable="false"])')) {
    return true;
  }
  // A text field, a slider and a group of radio buttons use these keys; a switch does not.
  const input = target.closest('input');
  return input !== null && !INPUTS_WITHOUT_KEYS.includes(input.type);
}

/** The key that does what a button does: how the tooltip writes it, and how ARIA names it. */
interface Shortcut {
  shown: string;
  aria: string;
}

const SHORTCUTS = {
  first: { shown: '↑', aria: 'ArrowUp' },
  prev: { shown: '←', aria: 'ArrowLeft' },
  next: { shown: '→', aria: 'ArrowRight' },
  last: { shown: '↓', aria: 'ArrowDown' },
  flip: { shown: 'F', aria: 'F' },
} satisfies Record<Step, Shortcut>;

function NavButton({
  label,
  shortcut,
  onClick,
  disabled = false,
  className,
  children,
}: {
  label: string;
  /** The key that does the same, while the keys work: the tooltip names it. */
  shortcut: Shortcut | null;
  onClick: () => void;
  disabled?: boolean;
  className?: string;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      className={cx(styles.button, className)}
      aria-label={label}
      aria-keyshortcuts={shortcut?.aria}
      title={shortcut ? `${label} (${shortcut.shown})` : label}
      disabled={disabled}
      onClick={onClick}
    >
      {children}
    </button>
  );
}

/**
 * A row of buttons as wide as the box it is put in. The keys are ignored where they mean
 * something else: in a text field, a list or a slider, in an open dialog, with Alt, Ctrl
 * or Cmd held down (those belong to the browser), an arrow key with Shift held down (it
 * selects text), and when another part of the page has already used the key. The arrow
 * keys it takes do not scroll the page.
 */
export function GameNav({
  onFirst,
  onPrev,
  onNext,
  onLast,
  onFlip,
  canPrev,
  canNext,
  keyboard = false,
}: GameNavProps) {
  const { t } = useI18n();

  useEffect(() => {
    if (!keyboard) return;
    function onKeyDown(event: KeyboardEvent): void {
      if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey) return;
      if (belongsElsewhere(event.target)) return;
      const step = stepOf(event);
      if (step === null || (step === 'flip' && !onFlip)) return;
      // Shift with an arrow key selects text. (Shift with F is only a capital F.)
      if (event.shiftKey && step !== 'flip') return;
      // The key is taken even where there is nowhere to go: Down at the end of the game
      // must not scroll the page when everywhere else it jumps to the end.
      event.preventDefault();
      if (step === 'flip') onFlip?.();
      else if (step === 'first' && canPrev) onFirst();
      else if (step === 'prev' && canPrev) onPrev();
      else if (step === 'next' && canNext) onNext();
      else if (step === 'last' && canNext) onLast();
    }
    // On the window, so that it comes after everything on the page that listens for keys
    // and can see whether the key has been used (a piece carried across the board with
    // the arrow keys, a row of tabs).
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [keyboard, onFirst, onPrev, onNext, onLast, onFlip, canPrev, canNext]);

  const shortcut = (step: Step) => (keyboard ? SHORTCUTS[step] : null);

  return (
    <div className={styles.nav} role="group" aria-label={t.board.nav.name}>
      <NavButton
        label={t.board.nav.first}
        shortcut={shortcut('first')}
        onClick={onFirst}
        disabled={!canPrev}
      >
        <ChevronFirst aria-hidden="true" />
      </NavButton>
      <NavButton
        label={t.board.nav.prev}
        shortcut={shortcut('prev')}
        onClick={onPrev}
        disabled={!canPrev}
      >
        <ChevronLeft aria-hidden="true" />
      </NavButton>
      <NavButton
        label={t.board.nav.next}
        shortcut={shortcut('next')}
        onClick={onNext}
        disabled={!canNext}
      >
        <ChevronRight aria-hidden="true" />
      </NavButton>
      <NavButton
        label={t.board.nav.last}
        shortcut={shortcut('last')}
        onClick={onLast}
        disabled={!canNext}
      >
        <ChevronLast aria-hidden="true" />
      </NavButton>
      {onFlip && (
        <NavButton
          label={t.board.nav.flip}
          shortcut={shortcut('flip')}
          onClick={onFlip}
          className={styles.flip}
        >
          <ArrowDownUp aria-hidden="true" />
        </NavButton>
      )}
    </div>
  );
}
