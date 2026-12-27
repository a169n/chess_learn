// Which lesson texts have no translation yet. `npm run lessons:check` prints it; the site does
// not need it.
import type { Lang } from '@/i18n/config';
import { LESSON_ORDER, UNITS } from './curriculum';
import type { Lesson } from './schema';

export interface Missing {
  /** How many texts there are. */
  total: number;
  /** Where the ones without a translation are: 'summary', 'step 3: hint', 'step 4: options 2'. */
  places: string[];
}

function isText(value: object): value is Partial<Record<Lang, string>> {
  return 'en' in value && 'ru' in value;
}

/** Every text inside `value` (a lesson, a step, the units), and those without `lang`. */
export function missingTexts(value: unknown, lang: Lang = 'kk'): Missing {
  const missing: Missing = { total: 0, places: [] };
  const look = (part: unknown, place: string): void => {
    if (typeof part !== 'object' || part === null) return;
    if (isText(part)) {
      missing.total += 1;
      if (!part[lang]?.trim()) missing.places.push(place);
      return;
    }
    for (const [key, child] of Object.entries(part)) {
      if (place === 'steps') look(child, `step ${Number(key) + 1}:`);
      // Members of a list are counted from 1, as the check counts them.
      else look(child, `${place} ${Array.isArray(part) ? Number(key) + 1 : key}`.trim());
    }
  };
  look(value, '');
  return missing;
}

/** 'the-rook: 3 of 31 texts', with the places when the translation has begun. */
function told(name: string, { total, places }: Missing): string {
  const line = `  ${name}: ${places.length} of ${total} texts`;
  return places.length === total ? `${line}, all of them` : `${line} (${places.join('; ')})`;
}

/** What `npm run lessons:check` says about the Kazakh of these lessons and of the course map. */
export function formatMissing(lessons: Lesson[]): string {
  const titles = { units: UNITS, lessons: LESSON_ORDER };
  const all = [
    ...lessons.map((lesson) => ({ name: lesson.id, missing: missingTexts(lesson) })),
    { name: 'curriculum (kazakhTitles.ts)', missing: missingTexts(titles) },
  ];
  const open = all.filter(({ missing }) => missing.places.length > 0);
  if (open.length === 0) return '\nKAZAKH: every text is translated';
  return [
    '',
    'NOT YET IN KAZAKH (shown in Russian; nothing fails on it)',
    ...open.map(({ name, missing }) => told(name, missing)),
  ].join('\n');
}
