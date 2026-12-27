// The names of the two players of a saved game, as the page writes them.
import { useI18n } from '@/i18n/react';
import type { StoredGame } from '@/storage';

export function usePlayers({ white, black }: Pick<StoredGame, 'white' | 'black'>): {
  white: string;
  black: string;
  /** Both of them: 'Anna – Boris'. */
  players: string;
} {
  const { unknownPlayer, players } = useI18n().t.review;
  const names = { white: white || unknownPlayer.w, black: black || unknownPlayer.b };
  return { ...names, players: players(names.white, names.black) };
}
