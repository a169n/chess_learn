// The dictionary for React components. `AppShell` (src/ui) puts the provider around
// every page component, so components only need the hook:
//
//     const { lang, t } = useI18n();
import { createContext, type ReactNode, useContext, useMemo } from 'react';
import type { Lang } from './config';
import { type Dict, getDict } from './index';

interface I18n {
  lang: Lang;
  t: Dict;
}

const I18nContext = createContext<I18n | null>(null);

export function I18nProvider({ lang, children }: { lang: Lang; children: ReactNode }) {
  const value = useMemo<I18n>(() => ({ lang, t: getDict(lang) }), [lang]);
  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

/**
 * The language of the page and its dictionary. The returned object stays the same
 * between renders until the language changes.
 */
export function useI18n(): I18n {
  const value = useContext(I18nContext);
  if (!value) {
    throw new Error(
      'useI18n() was called outside <I18nProvider>. Wrap the page component in ' +
        '<AppShell lang={lang}> (from @/ui), inside the React component itself: ' +
        'a provider in an .astro file does not reach components in another island.',
    );
  }
  return value;
}
