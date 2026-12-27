/**
 * The languages of the site: English, Russian and Kazakh (Cyrillic script). Every page lives
 * under `/<lang>/`. This is every language the code knows; what a visitor is offered is
 * `OFFERED_LOCALES`.
 */
export const LOCALES = ['en', 'ru', 'kk'] as const;

export type Lang = (typeof LOCALES)[number];

export const DEFAULT_LANG: Lang = 'en';

/**
 * The one switch for Kazakh. While it is `false` no Kazakh page is built, and neither the
 * language switch, the settings, the 404 page, the root page nor the sitemap names the language;
 * the dictionaries and the lessons are checked all the same.
 */
export const OFFERS_KAZAKH: boolean = true;

/** The languages a visitor can choose: their pages are built and linked to. */
export const OFFERED_LOCALES: readonly Lang[] = LOCALES.filter(
  (lang) => lang !== 'kk' || OFFERS_KAZAKH,
);

export function isLang(value: unknown): value is Lang {
  return (LOCALES as readonly unknown[]).includes(value);
}
