// Whether the visitor is back on a page they just had open. A page that keeps what it showed
// for the tab shows it again then; somebody who follows a link to it gets a new start.
import { isLang } from '@/i18n/config';
import { switchLang } from './paths';

/**
 * Whether the page is the one that was open just before: it was loaded again, reached with
 * the Back button, or opened from itself in the other language.
 */
export function isReturning(type: string | undefined, referrer: string, here: string): boolean {
  if (type === 'reload' || type === 'back_forward') return true;
  try {
    const before = new URL(referrer);
    const now = new URL(here);
    if (before.origin !== now.origin || before.pathname === now.pathname) return false;
    const lang = now.pathname.split('/').find((part) => isLang(part));
    return isLang(lang) && switchLang(before.pathname, lang) === now.pathname;
  } catch {
    return false; // There is no address the page was reached from.
  }
}

/** The same for the page as the browser has it now. */
export function hasReturned(): boolean {
  const [navigation] = performance.getEntriesByType?.('navigation') ?? [];
  const { type } = (navigation ?? {}) as Partial<PerformanceNavigationTiming>;
  return isReturning(type, document.referrer, window.location.href);
}
