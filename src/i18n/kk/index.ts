// The Kazakh dictionary (қазақша, Cyrillic script). One file per namespace, each of the shape
// of its English counterpart, as in '../ru'.
//
// A file that still begins with the line "// kk: not translated yet" shows the Russian words.
// To translate it, copy the file of the same name from '../ru', keep its type
// (`export const common: typeof en = {…}`), translate the strings, take that line out and take
// the name off the list NOT_TRANSLATED in '../kazakh.test.ts'. docs/lessons/kazakh-guide.md has
// the words and the style.
//
// The noun stays in the singular after a number (5 жүріс), so no string needs `plural`. The
// no-break spaces of the Russian strings (after в, и, с…) have no place in Kazakh ones; one
// belongs before a long dash.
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

export const kk: typeof en = {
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
