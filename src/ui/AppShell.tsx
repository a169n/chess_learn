import { Component, type ReactNode } from 'react';
import type { Lang } from '@/i18n/config';
import { I18nProvider, useI18n } from '@/i18n/react';
import styles from './AppShell.module.css';
import { Button } from './Button';
import { ToastProvider } from './Toast';

export interface AppShellProps {
  lang: Lang;
  children: ReactNode;
}

/**
 * What every page component is wrapped in: the page language for `useI18n`, toasts for
 * `useToast`, and a message with a retry button in place of a component that crashed.
 *
 * Use it inside the React component that the page mounts, not in the .astro file:
 *
 *     export function PlayPage({ lang }: { lang: Lang }) {
 *       return (
 *         <AppShell lang={lang}>
 *           <PlayScreen />
 *         </AppShell>
 *       );
 *     }
 *
 * and in the page: `<PlayPage lang={lang} client:only="react" />`. Components nested in an
 * .astro file are separate islands, and React context does not pass from one to another.
 */
export function AppShell({ lang, children }: AppShellProps) {
  return (
    <I18nProvider lang={lang}>
      <ToastProvider>
        <CrashGuard>{children}</CrashGuard>
      </ToastProvider>
    </I18nProvider>
  );
}

/** Catches an error thrown while rendering, so the page shows a message instead of nothing. */
class CrashGuard extends Component<{ children: ReactNode }, { crashed: boolean }> {
  override state = { crashed: false };

  static getDerivedStateFromError() {
    return { crashed: true };
  }

  retry = () => {
    this.setState({ crashed: false });
  };

  override render() {
    return this.state.crashed ? <CrashMessage onRetry={this.retry} /> : this.props.children;
  }
}

function CrashMessage({ onRetry }: { onRetry: () => void }) {
  const { t } = useI18n();
  return (
    <div role="alert" className={styles.crash}>
      <p>{t.common.error}</p>
      <Button onClick={onRetry}>{t.common.actions.retry}</Button>
    </div>
  );
}
