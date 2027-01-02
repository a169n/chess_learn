import { SITE } from '@/site.config';

/** The about page: the promise, privacy, credits and licences, the source code. What it says of
    Tai is in ./brand.ts. */
export const about = {
  title: 'About the site',
  description: `Who Tai is and what the Kazakh word for a young horse means, what ${SITE.names.en.full} promises, what it knows about you, and whose work it is built on.`,
  lead: `${SITE.names.en.full} is for anyone who wants to learn chess, in Kazakh, Russian or English, on a computer or on a phone.`,
  promise: {
    title: 'The promise',
    text: 'Everything here is free for everyone. There is no paid plan, no trial period and no limit on lessons, puzzles, games or reviews. There are no ads, and you never need an account.',
  },
  privacy: {
    title: 'Your privacy',
    points: {
      nobody:
        'The site has no accounts, sets no cookies and keeps no statistics about its visitors.',
      withAccounts:
        'You need no account. If you make one, your email address and a scrambled form of your password are kept by the service Supabase, and your browser keeps you signed in. The site sets no cookies and keeps no statistics about its visitors.',
      browser:
        'Your settings, progress and games are saved in your own browser and are not sent anywhere.',
      engine: 'The chess engine runs on your own device, so your games are reviewed there too.',
      lose: 'If you clear the data of your browser, your progress is gone. Some browsers also remove it by themselves when you have not visited a site for a while. Keep a copy in a file from time to time.',
      imports:
        'Games are fetched from Lichess or Chess.com only when you ask for it. That site then sees the username you typed and your IP address.',
      host: 'The pages are hosted by GitHub Pages. Like any host, GitHub sees the IP address a request comes from.',
    },
    settings: 'Save a copy in the settings',
    github: 'GitHub privacy statement',
  },
  credits: {
    title: 'Credits and licences',
    intro: 'The site is built on work that other people share freely. Thank you.',
    license: (name: string) => `Licence: ${name}`,
    source: 'Source',
    exactSource: 'Source of this exact version',
    engine: {
      title: 'Chess engine: Stockfish 19',
      text: 'It analyses positions, reviews games and plays as the computer. The site uses the lite single-threaded build of Stockfish.js, unchanged.',
    },
    pieces: {
      title: 'Pieces: Carved, and Kaneo by Kadagaden',
      text: 'The Carved set and the wood of the board are our own drawing. The Standard set is Kaneo with a softer outline and a king drawn for this site. The Kaneo set is unchanged, and Classic comes with the library react-chessboard.',
    },
    puzzles: {
      title: 'Puzzles: the Lichess puzzle database',
      text: 'Puzzles from real games, collected and rated by Lichess and its players. The site uses a selection of them.',
    },
    openings: {
      title: 'Opening names: Lichess chess-openings',
      text: 'The names of the openings and the moves that lead to them.',
    },
    font: {
      title: 'Font: Inter by Rasmus Andersson',
      text: 'The typeface of every page.',
    },
    libraries: {
      title: 'Libraries',
      text: 'React, react-chessboard, chess.js, idb, Lucide, auth-js, Astro and the smaller packages they bring with them.',
      link: 'All libraries with their licences',
    },
  },
  source: {
    title: 'Source code',
    text: 'The code of the site is open, under the MIT licence. You can read it, change it and run a copy of your own. If you find a mistake in a lesson or on a page, please report it.',
    code: 'Source code on GitHub',
    report: 'Report a mistake',
  },
};
