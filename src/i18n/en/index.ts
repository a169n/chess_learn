// The English dictionary. It defines the shape of every dictionary: the Russian one in
// '../ru' is typed against it, so a string missing there is a type error.
//
// One file per namespace, each exporting one object. Values are strings, or functions
// where a number or a name goes into the sentence:
//
//     movesLeft: (n: number) => `${n} ${plural('en', n, { one: 'move', other: 'moves' })} left`,
//
// A dictionary file that needs `plural` imports it from '../plural', never from '../index'
// (which imports the dictionaries, so that would be a cycle).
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

export const en = {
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
