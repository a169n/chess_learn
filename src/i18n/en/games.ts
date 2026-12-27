import { plural } from '../plural';

/** Strings about games that were played elsewhere: Lichess, Chess.com, PGN files. */
export const games = {
  /** On the home page, under the card of the review: a link to the names of the two sites. */
  home: 'Bring your games from Chess.com or Lichess',

  /** `site` is 'Lichess' or 'Chess.com' everywhere below. */
  title: (site: string) => `Your games from ${site}`,
  /** The field: it takes a name or a link. */
  field: (site: string) => `${site} username, or a link to a game`,
  find: 'Show games',
  /** The button when the field holds the link of a game. */
  findOne: 'Find the game',
  /** Under the field. The visitor is promised that nobody is asked before. */
  about: (site: string) =>
    `No password is needed. Your browser asks ${site} only when you press the button.`,
  /** The second field, for the link of a game on Chess.com. */
  who: 'Who played this game? The Chess.com username of either player',
  whoHelp:
    'Chess.com does not give a game out by its link alone, so it is looked for among the games of this player.',
  searching: 'Looking for games…',

  errors: {
    'no-such-player': (site: string) => `${site} has no player with this name.`,
    'no-such-game': (site: string) => `${site} has no such game, or it has no moves yet.`,
    variant: () =>
      'This is a game of another chess variant. Only standard chess can be opened here.',
    'too-many-requests': (site: string) =>
      `${site} has had too many requests. Wait a minute and try again.`,
    offline: () => 'There seems to be no internet connection. Check it and try again.',
    unreachable: (site: string) =>
      `${site} did not answer. That happens where the site is blocked, or when it wants to check your browser first. Try again a little later.`,
    /** What was typed is no name and no link that can be used. */
    unknown: () =>
      'This is neither a username nor a link to a game. A link looks like chess.com/game/live/… or lichess.org/…',
  },
  /** The game of a link is not there. `months` counts only months in which the player played. */
  notThere: (name: string, months: number) =>
    `This game is not among the games of ${name} in the latest ${plural('en', months, { one: 'month', other: `${months} months` })} of play. Check the username, or look further back.`,
  notThereAtAll: (name: string) =>
    `This game is not among the games of ${name}. Check the username: it has to be one of the two players.`,
  searchOlder: 'Look further back',

  none: 'This player has no games of standard chess yet.',
  listOf: (name: string) => `Latest games of ${name}`,
  /** Above the one game a link led to. */
  found: 'Here is the game',
  older: 'Show older games',
  olderFailed: 'The older games could not be loaded. Try again.',

  filter: {
    label: 'Which games to show',
    all: 'All',
    lost: 'Lost',
    won: 'Won',
    nothing: 'None of the games loaded so far.',
  },

  /** The two buttons of a game. The longer ones are read out: `game` says who played. */
  review: 'Review',
  board: 'Open on the board',
  reviewGame: (game: string) => `Review: ${game}`,
  boardGame: (game: string) => `Open on the board: ${game}`,
  notOnBoard:
    'Your browser stores nothing for this site, so the game cannot be taken to the board. Load it there instead.',

  /** Another way, when Chess.com does not answer. */
  byHand: {
    title: 'You can still get the games as a file',
    download:
      'Download a month of games. A Chess.com tab opens; if it asks whether you are human, confirm it. If Chess.com does not open in your browser at all, the file cannot be downloaded either.',
    /** A button: 'December 2026'. */
    month: (month: string) => `Download: ${month}`,
    open: 'Come back here and open the file. An iPhone keeps it in the Files app, under Downloads.',
    openButton: 'Open the file',
  },
  /** How to get one game. */
  oneGame: {
    title: 'Only one game?',
    copy: (site: string) =>
      `Open it on ${site} or in its app, tap Share, then PGN, and copy the text.`,
    paste: 'Paste the text here.',
    button: 'Paste PGN',
  },

  reading: 'Reading the file…',
  /** Above the games of a file or a long text. The name is empty when nobody can say. */
  inFile: (name: string, count: number) =>
    `${count} ${plural('en', count, { one: 'game', other: 'games' })}${name && ` of ${name}`}`,

  /** Under a list: the games of other variants are not in it. */
  leftOut: (count: number) =>
    plural('en', count, {
      one: '1 more game is of another chess variant and cannot be opened here.',
      other: `${count} more games are of other chess variants and cannot be opened here.`,
    }),
  /** A file or a text without a game that can be opened. More of these: `review.paste.errors`. */
  noGames: {
    'empty-file':
      'There are no games in this file. Chess.com gives an empty file for a month in which you did not play: download another month.',
    /** One game or several. */
    variants: 'Only standard chess can be opened here, and this is another variant.',
  },

  /** Above the saved games. */
  more: {
    text: 'Get games you played elsewhere:',
    /** The button of a site: with a name that is known, it asks for the newest games at once. */
    site: (site: string) => `From ${site}`,
    newest: (site: string, name: string) => `${site}: new games of ${name}`,
  },

  /** On the analysis page. */
  loadTab: 'FEN, PGN',
  openFile: 'Open a file',
  fromSites: 'A game from Chess.com or Lichess',
};
