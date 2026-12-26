// The Russian dictionary. Each namespace is typed against its English counterpart
// (`export const common: typeof en = {…}`), so a missing or extra key fails `npm run check`.
//
// Russian copy addresses the reader as «вы» (lowercase), uses the letter «ё», and uses the
// chess terms listed in section 11 of the design document.
import type { en } from '../en';
import { about } from './about';
import { analysis } from './analysis';
import { board } from './board';
import { common } from './common';
import { explain } from './explain';
import { home } from './home';
import { learn } from './learn';
import { play } from './play';
import { puzzles } from './puzzles';
import { review } from './review';
import { settings } from './settings';

export const ru: typeof en = {
  common,
  home,
  board,
  settings,
  play,
  analysis,
  review,
  puzzles,
  learn,
  about,
  explain,
};
