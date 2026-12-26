// Dictionaries: every user-facing string of the site, in each language.
//
//     const t = getDict(lang);        // in an Astro page or component
//     const { lang, t } = useI18n();  // in a React component (see './react')
//     t.common.nav.learn              // 'Learn' or 'Уроки'
import { type Lang, LOCALES } from './config';
import { en } from './en';
import { ru } from './ru';

export { plural, type PluralForms } from './plural';

/** The shape of a dictionary. English defines it; Russian must match it key for key. */
export type Dict = typeof en;

const DICTS: Record<Lang, Dict> = { en, ru };

/** The dictionary of a language. The same language always gives the same object. */
export function getDict(lang: Lang): Dict {
  return DICTS[lang];
}

/** The name of each language in that language, as the language switch shows it. */
export const LANGUAGE_NAMES: Record<Lang, string> = {
  en: 'English',
  ru: 'Русский',
};

/**
 * For a page under `src/pages/[lang]/`: one page per language, with the language as a prop.
 *
 *     export const getStaticPaths = langStaticPaths;
 *     interface Props { lang: Lang }
 *     const { lang } = Astro.props;
 */
export function langStaticPaths(): { params: { lang: Lang }; props: { lang: Lang } }[] {
  return LOCALES.map((lang) => ({ params: { lang }, props: { lang } }));
}
