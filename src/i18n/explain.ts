// What the review says about moves, in each language. It is no namespace of the dictionaries in
// './index': those go into the script of every page, and only the review needs these sentences.
// Their shape and what a frame is: src/review/speech.ts.
import type { Explain } from '@/review/speech';
import type { Lang } from './config';
import { explain as en } from './en/explain';
import { explain as kk } from './kk/explain';
import { explain as ru } from './ru/explain';

const EXPLAIN: Record<Lang, Explain> = { en, ru, kk };

export const getExplain = (lang: Lang): Explain => EXPLAIN[lang];
