// The Russian dictionary. Each namespace is typed against its English counterpart
// (`export const common: typeof en = {…}`), so a missing or extra key fails `npm run check`.
//
// Russian copy addresses the reader as «вы» (lowercase), uses the letter «ё», and uses the
// chess terms listed in section 11 of the design document.
//
// A one-letter preposition or conjunction (в, к, с, о, у, и, а) is tied to the word after it
// with a no-break space, written as '\u00A0': 'Учитесь играть в\u00A0шахматы'. After an
// ordinary space the line can break there and leave the letter alone at the end of a line.
// A test checks every string for this. It cannot check the text that a function builds:
// take care of it there yourself.
import type { en } from '../en';
import { about } from './about';
import { account } from './account';
import { analysis } from './analysis';
import { board } from './board';
import { brand } from './brand';
import { common } from './common';
import { day } from './day';
import { games } from './games';
import { home } from './home';
import { learn } from './learn';
import { mistakes } from './mistakes';
import { openingTrainer } from './openingTrainer';
import { play } from './play';
import { puzzles } from './puzzles';
import { review } from './review';
import { settings } from './settings';
import { skip } from './skip';
import { sure } from './sure';

export const ru: typeof en = {
  brand,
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
  account,
  games,
  skip,
  sure,
  openingTrainer,
  mistakes,
  day,
};
