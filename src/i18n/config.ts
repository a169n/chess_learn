/** The languages of the site. Every page lives under `/<lang>/`. */
export const LOCALES = ['en', 'ru'] as const;

export type Lang = (typeof LOCALES)[number];

export const DEFAULT_LANG: Lang = 'en';

export function isLang(value: unknown): value is Lang {
  return (LOCALES as readonly unknown[]).includes(value);
}
