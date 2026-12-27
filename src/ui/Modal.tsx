import { X } from 'lucide-react';
import { type MouseEvent, type ReactNode, useEffect, useId, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { useI18n } from '@/i18n/react';
import { IconButton } from './IconButton';
import styles from './Modal.module.css';

export interface ModalProps {
  open: boolean;
  /** Called on Escape, on the close button and on a click outside the dialog. */
  onClose: () => void;
  title: ReactNode;
  children: ReactNode;
  /** Buttons at the bottom, the main one last. */
  actions?: ReactNode;
}

/**
 * A dialog over the page. While it is open the page behind it does not scroll and the
 * Tab key stays inside it. The focus moves into the dialog when it opens (to an element
 * with `autoFocus`, if there is one) and back to where it was when it closes.
 *
 * A dialog may open another one on top of itself, or close as the next one opens (a
 * question, then its result). The page stays still until the last of them has closed, and
 * the focus then goes back to the page, to where it was before the first one opened.
 */
export function Modal({ open, ...rest }: ModalProps) {
  return open ? <Dialog {...rest} /> : null;
}

interface OpenDialog {
  element: HTMLElement;
  /** Where the focus goes when the dialog closes: to the first of these still on the page. */
  returnFocusTo: HTMLElement[];
}

/** The dialogs that are open, the newest last. Only that one reacts to the keyboard. */
const openDialogs: OpenDialog[] = [];

const FOCUSABLE = [
  'a[href]',
  'button:not([disabled])',
  'input:not([disabled])',
  'select:not([disabled])',
  'textarea:not([disabled])',
  '[tabindex]:not([tabindex="-1"])',
].join(',');

function Dialog({ onClose, title, children, actions }: Omit<ModalProps, 'open'>) {
  const { t } = useI18n();
  const titleId = useId();
  const dialogRef = useRef<HTMLDivElement>(null);
  const pressedOutside = useRef(false);

  // Where the focus goes back to when the dialog closes. Read on the first render, before
  // an element with autoFocus inside the dialog takes the focus.
  const [returnFocusTo] = useState(placesToReturnFocusTo);

  // The key listener is attached once; it calls the newest onClose through this ref.
  const onCloseRef = useRef(onClose);
  useEffect(() => {
    onCloseRef.current = onClose;
  });

  useEffect(() => {
    const element = dialogRef.current;
    if (!element) return;

    const dialog: OpenDialog = { element, returnFocusTo };
    openDialogs.push(dialog);
    if (!element.contains(document.activeElement)) element.focus();
    lockScroll();

    function onKeyDown(event: KeyboardEvent) {
      if (openDialogs[openDialogs.length - 1] !== dialog) return;
      if (event.key === 'Escape') {
        event.preventDefault();
        onCloseRef.current();
      } else if (event.key === 'Tab') {
        keepTabInside(event, dialog.element);
      }
    }
    document.addEventListener('keydown', onKeyDown);

    return () => {
      document.removeEventListener('keydown', onKeyDown);
      // A dialog that closes under another one leaves the focus in the one on top.
      const wasOnTop = openDialogs[openDialogs.length - 1] === dialog;
      openDialogs.splice(openDialogs.indexOf(dialog), 1);
      if (openDialogs.length === 0) unlockScroll();
      if (wasOnTop) returnFocusTo.find((place) => place.isConnected)?.focus();
    };
  }, [returnFocusTo]);

  useEffect(() => {
    const backdrop = dialogRef.current?.parentElement;
    return backdrop ? keepBelowToasts(backdrop) : undefined;
  }, []);

  // A click closes the dialog only when it both starts and ends outside it, so that
  // selecting text with the mouse and letting go outside does not close it.
  function onMouseDown(event: MouseEvent) {
    pressedOutside.current = event.target === event.currentTarget;
  }
  function onClick(event: MouseEvent) {
    if (pressedOutside.current && event.target === event.currentTarget) onClose();
    pressedOutside.current = false;
  }

  return createPortal(
    <div className={styles.backdrop} onMouseDown={onMouseDown} onClick={onClick}>
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        tabIndex={-1}
        className={styles.dialog}
      >
        <header className={styles.header}>
          <h2 id={titleId} className={styles.title}>
            {title}
          </h2>
          <IconButton label={t.common.actions.close} onClick={onClose}>
            <X />
          </IconButton>
        </header>
        <div className={styles.body}>{children}</div>
        {actions != null ? <footer className={styles.actions}>{actions}</footer> : null}
      </div>
    </div>,
    document.body,
  );
}

/**
 * Where a dialog that opens now gives the focus back when it closes: to the element that
 * has the focus now. That element may be gone by then if it is inside another dialog (the
 * "Yes" button of a question that closes as the next dialog opens). The next choices are
 * the dialog it was in, if that one is still open, and then the places that dialog would
 * have given the focus back to.
 */
function placesToReturnFocusTo(): HTMLElement[] {
  const active = document.activeElement;
  if (!(active instanceof HTMLElement)) return [];
  const around = openDialogs.find((dialog) => dialog.element.contains(active));
  return around ? [active, around.element, ...around.returnFocusTo] : [active];
}

/**
 * While a dialog is open on a small screen the toasts stand at its upper edge
 * (Toast.module.css). The dialog leaves them the room they take, and keeps it free when they
 * have gone: its buttons must not move under the finger.
 */
function keepBelowToasts(backdrop: HTMLElement): (() => void) | undefined {
  const toasts = document.querySelector('[data-toasts]');
  if (!toasts) return;
  let room = 0;
  const look = () => {
    const { top, height } = toasts.getBoundingClientRect();
    if (toasts.childElementCount === 0 || top > 0 || height <= room) return;
    room = Math.ceil(height);
    backdrop.style.setProperty('--toast-room', `${room}px`);
  };
  look();
  if (typeof ResizeObserver === 'undefined') return;
  const observer = new ResizeObserver(look);
  observer.observe(toasts);
  return () => observer.disconnect();
}

/** Tab from the last control goes to the first, Shift+Tab from the first to the last. */
function keepTabInside(event: KeyboardEvent, dialog: HTMLElement) {
  // The Tab key skips a control with a negative tabIndex, such as a tab that is not selected.
  const controls = Array.from(dialog.querySelectorAll<HTMLElement>(FOCUSABLE)).filter(
    (element) => element.tabIndex >= 0 && !element.closest('[hidden], [inert]'),
  );
  const first = controls[0];
  const last = controls[controls.length - 1];
  if (!first || !last) {
    event.preventDefault();
    dialog.focus();
    return;
  }

  const active = document.activeElement;
  const outside = !dialog.contains(active);
  if (
    event.shiftKey ? active === first || active === dialog || outside : active === last || outside
  ) {
    event.preventDefault();
    (event.shiftKey ? last : first).focus();
  }
}

/** The styles the page had before the dialogs stopped it from scrolling; null while it scrolls. */
let pageBeforeLock: { overflow: string; paddingRight: string } | null = null;

/**
 * Stops the page from scrolling. Every dialog calls this when it opens, and all of them
 * share the one lock: the page scrolls again only when the last dialog has closed
 * (see `unlockScroll`), in whatever order they close.
 */
function lockScroll() {
  if (pageBeforeLock) return;
  const { body, documentElement } = document;
  pageBeforeLock = { overflow: body.style.overflow, paddingRight: body.style.paddingRight };

  // Hiding the scrollbar makes the page wider; pad the page by the same amount so it does not jump.
  const scrollbar =
    documentElement.clientWidth > 0 ? window.innerWidth - documentElement.clientWidth : 0;
  body.style.overflow = 'hidden';
  if (scrollbar > 0) body.style.paddingRight = `${scrollbar}px`;
}

/** Lets the page scroll again, as it did before the first dialog opened. */
function unlockScroll() {
  if (!pageBeforeLock) return;
  document.body.style.overflow = pageBeforeLock.overflow;
  document.body.style.paddingRight = pageBeforeLock.paddingRight;
  pageBeforeLock = null;
}
