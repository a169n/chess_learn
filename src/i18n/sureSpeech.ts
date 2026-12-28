// What Tai says around "Are you sure?" during a game, in each language. Like './explain' it is no
// namespace of the dictionaries in './index': those go into the script of every page, and only the
// play page needs these sentences. (The name of the switch and the like are in './*/sure.ts'.)
import type { Lang } from './config';
import { sureSpeech as en, type SureSpeech } from './en/sureSpeech';
import { sureSpeech as kk } from './kk/sureSpeech';
import { sureSpeech as ru } from './ru/sureSpeech';

export type { Loses, SureSpeech } from './en/sureSpeech';

const SPEECH: Record<Lang, SureSpeech> = { en, ru, kk };

export const getSureSpeech = (lang: Lang): SureSpeech => SPEECH[lang];
