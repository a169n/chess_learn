// The list of games from a site or a file, with what such a game says about itself.
import type { ReactNode } from 'react';
import { useI18n } from '@/i18n/react';
import { GameList, type GameActions } from './GameList';
import type { ListedGame } from './listed';
import { dayOf, dayText, moveCountOf } from './pgnGames';
import { clockText } from './shared';

export function ListedGames({
  games,
  label,
  actions,
  older,
}: {
  games: ListedGame[];
  label: string;
  actions: GameActions<ListedGame>;
  older?: ReactNode;
}) {
  const { lang, t } = useI18n();
  const words = t.review.game;

  // Asked only for the games that are shown: a file may hold thousands.
  function details({ playedAt, date, event, source, timeControl, pgn }: ListedGame) {
    const clock =
      timeControl &&
      (timeControl.kind === 'clock' ? clockText(timeControl) : words.days(timeControl.days));
    return [
      playedAt === null ? dayOf(date, lang) : dayText(new Date(playedAt), lang),
      source === 'pgn' ? event : null, // A site writes 'Live Chess' or 'rated blitz game' there.
      clock,
      words.moves(moveCountOf(pgn)),
    ];
  }

  return <GameList games={games} label={label} details={details} actions={actions} older={older} />;
}
