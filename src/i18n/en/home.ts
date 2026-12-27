import { SITE } from '@/site.config';

/** The home page. */
export const home = {
  /** The page title shown in the browser tab and in search results. */
  metaTitle: `${SITE.names.en.full}: free chess lessons, puzzles and game review`,
  description:
    'Learn chess for free with Tai, a young horse in round glasses: lessons, puzzles, games against the computer, game review and an analysis board with a built-in engine. No ads, no accounts.',
  /** Under the slogan (brand.line): what the site is. */
  title: 'Learn chess for free',
  lead: 'Short lessons on a real board, puzzles, games against the computer, and a review that shows your mistakes, the better moves and, nearly always, why.',
  start: 'Start the first lesson',
  /** In place of `start` for a learner who has begun the course, and who has finished it. */
  goOn: 'Continue learning',
  solve: 'Solve puzzles',
  allLessons: 'See all lessons',
  /** The promise in three short lines, under the buttons. */
  promise: { free: 'Free for everyone', ads: 'No ads', account: 'No account' },
  /** The position beside the headline, from a famous game, with its answer. */
  hero: {
    /** For screen readers, before the list of the pieces. */
    board: 'A chess position.',
    task: 'White to move and mate in two.',
    source: 'Paul Morphy found it in Paris in 1858.',
    show: 'Show the answer',
    hide: 'Hide the answer',
    answer:
      'The queen goes to b8 and gives check. The knight has to take her, and the rook mates on d8.',
  },
  /** What a learner who comes back can go on with. */
  continue: {
    title: 'Pick up where you left off',
    lesson: 'Next lesson',
    /** In place of `lesson` when it was begun and is not done. */
    lessonBegun: 'Lesson in progress',
    puzzles: 'Puzzles',
    rating: (rating: number) => `Your rating: ${rating}`,
    game: 'Last game',
    /** In place of `game` when a game against the computer waits to be played on. */
    inPlay: 'Game in progress',
    /** How the game ended for the learner: 'You against the computer (level 1): won'. */
    outcome: { won: 'won', lost: 'lost', draw: 'a draw', unfinished: 'unfinished' },
  },
  cards: {
    title: 'What you can do here',
    learn: 'From how the pieces move to forks, pins and checkmates, one small step at a time.',
    puzzles: 'Find the winning move. Each new puzzle is close to your own level.',
    play: 'Play the computer at one of eight levels, from first steps to full strength.',
    review: 'Bring a game you have played and see where it turned, and which move was better.',
  },
  analysis: {
    text: 'Want to test an idea of your own?',
    link: 'Open the analysis board',
  },
  free: {
    title: 'Free, with nothing held back',
    pay: {
      title: 'Nothing to pay',
      text: 'There is no paid plan. Lessons, puzzles and game reviews have no limits.',
    },
    ads: {
      title: 'No ads, no tracking',
      text: 'The site shows no advertising and collects nothing about its visitors.',
    },
    account: {
      title: 'No account',
      text: 'Your progress is saved in your own browser. You can copy it to a file in the settings.',
    },
    about: 'More about the site',
  },
};
