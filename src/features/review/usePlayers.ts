// The names of the two players of a saved game, as the page writes them.
import { type NamedGame, type PlayerNames, playerNames } from '@/i18n/playerNames';
import { useI18n } from '@/i18n/react';

export function usePlayers(game: NamedGame): PlayerNames {
  return playerNames(game, useI18n().t);
}
