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
 */
export function Modal({ open, ...rest }: ModalProps) {
  return open ? <Dialog {...rest} /> : null;
}

/** The dialogs that are open, the newest last. Only that one reacts to the keyboard. */
const openDialogs: HTMLElement[] = [];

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

  // What had the focus before the dialog appeared. Read on the first render, before
  // an element with autoFocus inside the dialog takes the focus.
  const [opener] = useState(() => document.activeElement);

  // The key listener is attached once; it calls the newest onClose through this ref.
  const onCloseRef = useRef(onClose);
  useEffect(() => {
    onCloseRef.current = onClose;
  });

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    openDialogs.push(dialog);
    if (!dialog.contains(document.activeElement)) dialog.focus();
    const unlockScroll = lockScroll();

    function onKeyDown(event: KeyboardEvent) {
      if (openDialogs[openDialogs.length - 1] !== dialog) return;
      if (event.key === 'Escape') {
        event.preventDefault();
        onCloseRef.current();
      } else if (event.key === 'Tab' && dialog) {
        keepTabInside(event, dialog);
      }
    }
    document.addEventListener('keydown', onKeyDown);

    return () => {
      document.removeEventListener('keydown', onKeyDown);
      openDialogs.splice(openDialogs.indexOf(dialog), 1);
      unlockScroll();
      if (opener instanceof HTMLElement && opener.isConnected) opener.focus();
    };
  }, [opener]);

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

/** Tab from the last control goes to the first, Shift+Tab from the first to the last. */
function keepTabInside(event: KeyboardEvent, dialog: HTMLElement) {
  const controls = Array.from(dialog.querySelectorAll<HTMLElement>(FOCUSABLE)).filter(
    (element) => !element.closest('[hidden], [inert]'),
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

/** Stops the page from scrolling; returns the function that lets it scroll again. */
function lockScroll(): () => void {
  const { body, documentElement } = document;
  const overflow = body.style.overflow;
  const paddingRight = body.style.paddingRight;

  // Hiding the scrollbar makes the page wider; pad the page by the same amount so it does not jump.
  const scrollbar =
    documentElement.clientWidth > 0 ? window.innerWidth - documentElement.clientWidth : 0;
  body.style.overflow = 'hidden';
  if (scrollbar > 0) body.style.paddingRight = `${scrollbar}px`;

  return () => {
    body.style.overflow = overflow;
    body.style.paddingRight = paddingRight;
  };
}
