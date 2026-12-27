// What an opening of the catalogue is called in the language of the page.
import type { Lang } from '@/i18n/config';
import { openingName } from '@/i18n/openingName';
import { typeset } from '@/lib/typography';
import type { CatalogueEntry } from './catalogue';

export function nameOf({ name }: CatalogueEntry, lang: Lang): string {
  return typeof name === 'string' ? openingName(name, lang) : typeset(name[lang], lang);
}
