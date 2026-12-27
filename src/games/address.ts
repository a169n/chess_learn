// Reads what a learner puts into the field for a name on Lichess or Chess.com: the name, the
// address of a player or of a game, or the text the "Share" button of an app gives, which has
// such an address somewhere in it. No DOM.
import type { Color } from '@/chess';
import type { Site } from './usernames';

export type Address =
  | { kind: 'empty' }
  | { kind: 'player'; site: Site; name: string }
  /** `side`: the one the link shows the board from. */
  | { kind: 'game'; site: Site; id: string; side?: Color }
  /** Neither a name nor an address of a player or a game. */
  | { kind: 'unknown' };

const UNKNOWN: Address = { kind: 'unknown' };

/** An address of one of the two sites, with or without 'https://'; its path is caught. */
const LINK =
  /(?:^|[\s("'«<])(?:https?:\/\/)?(?:(?:www|m|api)\.)?(chess\.com|lichess\.org)\/([^\s"'<>»)]*)/i;

const NAME = '[A-Za-z0-9_-]{2,40}';
const CHESSCOM_PLAYER = new RegExp(
  `^(?:member|members/view|games/archive|pub/player)/(${NAME})(?:/|$)`,
  'i',
);
/** The number of a game, or the longer id that stands in PGN files. */
const CHESSCOM_GAME =
  /(?:^|\/)(?:game(?:\/(?:live|daily))?|(?:live|daily)\/game)\/(\d{5,}|[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12})(?:\/|$)/i;

const LICHESS_PLAYER = new RegExp(`^@/(${NAME})(?:/|$)`);
/** Eight signs; the address a player has during the game has four more. */
const LICHESS_GAME =
  /^(?:(?:embed\/)?game\/)?([A-Za-z0-9]{8})(?:[A-Za-z0-9]{4})?(?:\/(white|black))?\/?$/;
/** Pages of Lichess whose names are as long as that. */
const LICHESS_PAGES = ['training', 'analysis', 'practice', 'streamer', 'timeline', 'settings'];

export function readAddress(text: string, site: Site): Address {
  const typed = text.trim();
  if (typed === '') return { kind: 'empty' };

  const link = LINK.exec(typed);
  if (!link) {
    const name = new RegExp(`^@?(${NAME})$`).exec(typed)?.[1];
    return name ? { kind: 'player', site, name } : UNKNOWN;
  }

  // Without what follows the path, and without the full stop of a sentence.
  const path = link[2].replace(/[?#].*$/, '').replace(/[.,;:!]+$/, '');
  if (link[1].toLowerCase() === 'chess.com') {
    // The pages in other languages have the language first: /ru/member/…
    const page = path.replace(/^[a-z]{2}(?:[-_][a-z]{2})?\//i, '');
    const name = CHESSCOM_PLAYER.exec(page)?.[1];
    if (name) return { kind: 'player', site: 'chesscom', name };
    const id = CHESSCOM_GAME.exec(page)?.[1];
    return id ? { kind: 'game', site: 'chesscom', id: id.toLowerCase() } : UNKNOWN;
  }
  const name = LICHESS_PLAYER.exec(path)?.[1];
  if (name) return { kind: 'player', site: 'lichess', name };
  const [, id, side] = LICHESS_GAME.exec(path) ?? [];
  if (!id || LICHESS_PAGES.includes(id)) return UNKNOWN;
  return {
    kind: 'game',
    site: 'lichess',
    id,
    side: side && (side === 'white' ? 'w' : 'b'),
  } as Address;
}
