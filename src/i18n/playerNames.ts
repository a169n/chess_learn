// The names of the two players of a game, as a page writes them. A game that was played on
// this site is saved with the words of the language it was played in ('You', 'Computer
// (level 1)'): here they are put into the language of the page. A name that a game does not
// give is the colour.
import type { StoredGame } from '@/storage';
import { LOCALES } from './config';
import { type Dict, getDict } from './index';

const LEVELS = [1, 2, 3, 4, 5, 6, 7, 8];

/** A name this site has given a player, in the language of `t`; any other name as it is. */
export function siteName(name: string, t: Dict): string {
  for (const { you, computer } of LOCALES.map((lang) => getDict(lang).play.players)) {
    if (name === you) return t.play.players.you;
    const level = LEVELS.find((each) => name === computer(each));
    if (level !== undefined) return t.play.players.computer(level);
  }
  return name;
}

export type NamedGame = Pick<StoredGame, 'white' | 'black'> &
  Partial<Pick<StoredGame, 'source' | 'meta'>>;

export interface PlayerNames {
  white: string;
  black: string;
  /** Both of them: 'Anna – Boris', 'You against the computer (level 1)'. */
  players: string;
}

export function playerNames({ white, black, source, meta }: NamedGame, t: Dict): PlayerNames {
  const { unknownPlayer, players } = t.review;
  const names = {
    white: siteName(white, t) || unknownPlayer.w,
    black: siteName(black, t) || unknownPlayer.b,
  };
  const level = source === 'play' && typeof meta?.level === 'number' ? meta.level : null;
  return {
    ...names,
    players: level === null ? players(names.white, names.black) : t.play.players.against(level),
  };
}
