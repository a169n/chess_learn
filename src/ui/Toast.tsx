import { CircleAlert, CircleCheck, Info, X } from 'lucide-react';
import {
  createContext,
  type ReactNode,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import { createPortal } from 'react-dom';
import { useI18n } from '@/i18n/react';
import { cx } from '@/lib/cx';
import { IconButton } from './IconButton';
import styles from './Toast.module.css';

export type ToastKind = 'info' | 'success' | 'error';

interface ToastItem {
  id: number;
  message: string;
  kind: ToastKind;
}

interface Toasts {
  /** Shows a short message at the bottom of the screen for a few seconds. */
  show: (message: string, kind?: ToastKind) => void;
}

/** How many toasts are on screen at once; older ones make room for new ones. */
const MAX_TOASTS = 3;

/** How long a toast stays, in milliseconds. Errors stay longer. */
const LIFETIME: Record<ToastKind, number> = { info: 4000, success: 4000, error: 8000 };

const ICONS = { info: Info, success: CircleCheck, error: CircleAlert };

let nextId = 0;

const ToastContext = createContext<Toasts | null>(null);

/** Keeps the toasts and draws them. `AppShell` puts it around every page component. */
export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const dismiss = useCallback((id: number) => {
    setToasts((list) => list.filter((toast) => toast.id !== id));
  }, []);

  const api = useMemo<Toasts>(
    () => ({
      show(message, kind = 'info') {
        const toast = { id: nextId++, message, kind };
        setToasts((list) => [...list, toast].slice(-MAX_TOASTS));
      },
    }),
    [],
  );

  return (
    <ToastContext.Provider value={api}>
      {children}
      {createPortal(
        // The region is always there, so that screen readers announce what appears in it.
        <div className={styles.viewport} aria-live="polite" data-toasts>
          {toasts.map((toast) => (
            <ToastView key={toast.id} toast={toast} onDismiss={dismiss} />
          ))}
        </div>,
        document.body,
      )}
    </ToastContext.Provider>
  );
}

function ToastView({ toast, onDismiss }: { toast: ToastItem; onDismiss: (id: number) => void }) {
  const { t } = useI18n();
  const { id, kind, message } = toast;
  const Icon = ICONS[kind];

  useEffect(() => {
    const timer = window.setTimeout(() => onDismiss(id), LIFETIME[kind]);
    return () => window.clearTimeout(timer);
  }, [id, kind, onDismiss]);

  return (
    <div role={kind === 'error' ? 'alert' : 'status'} className={cx(styles.toast, styles[kind])}>
      <Icon className={styles.icon} size={20} aria-hidden="true" />
      <span className={styles.message}>{message}</span>
      <IconButton label={t.common.actions.close} onClick={() => onDismiss(id)}>
        <X />
      </IconButton>
    </div>
  );
}

/**
 * Short messages at the bottom of the screen: `const { show } = useToast(); show('FEN copied')`.
 * `kind` is `info` (the default), `success` or `error`. `show` keeps its identity between renders.
 */
export function useToast(): Toasts {
  const toasts = useContext(ToastContext);
  if (!toasts) {
    throw new Error(
      'useToast() was called outside <AppShell>. Wrap the page component in ' +
        '<AppShell lang={lang}> (from @/ui), inside the React component itself.',
    );
  }
  return toasts;
}
