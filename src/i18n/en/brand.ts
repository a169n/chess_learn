// This file is also read by scripts/build-brand.mjs in Node, so what it imports has its ending.
import { SITE } from '../../site.config.ts';
import { plural } from '../plural.ts';

/** The words of the brand: the names, the slogan, what Tai says, the ranks, who Tai is. */
export const brand = {
  /** The name of the site and of its horse: the header, the name under an icon on a phone. */
  name: SITE.names.en.short,
  fullName: SITE.names.en.full,
  /**
   * The slogan: the headline of the home page and the sharing picture. This is the one place to
   * change it; then run `node scripts/build-brand.mjs` to draw the picture again.
   */
  line: 'Chess from the first step. Grow with Tai.',
  /** The part of `line` that is written in the colour of Tai's coat. It has to stand in it. */
  accent: 'Grow with Tai.',
  share: {
    /** The small line of the sharing picture. */
    free: 'Free, no ads, no account',
    /** Beside a link to the root address, which has no language: one after the other in all of them. */
    intro: 'Learn chess for free with Tai, a young horse in round glasses.',
    /** What the sharing picture shows; the name and the slogan come after it. */
    picture: 'Tai, a young horse in round glasses and a green hoodie, behind a chessboard.',
  },
  /** Beside Tai at the board of the home page. */
  hello: 'Hi! I’m Tai, a young horse in glasses. Let’s learn together.',
  /** Before every bubble of the puzzles, for screen readers. */
  says: 'Tai says:',
  /** The learner's rank goes by the number of solved puzzles: see src/lib/ranks.ts. */
  ranks: {
    qulyn: { name: 'qulyn', years: 'the first year' },
    tai: { name: 'tai', years: 'the second year' },
    qunan: { name: 'qunan', years: 'the third year' },
    donen: { name: 'dönen', years: 'the fourth year' },
    besti: { name: 'besti', years: 'the fifth year' },
    tulpar: { name: 'tulpar', years: 'the winged horse of legends' },
  },
  rank: {
    title: 'Your rank',
    /** In the bubble, at most two lines: the level it came with is on the badge above. */
    reached: (name: string, years: string) => `New rank: ${name}, ${years}!`,
    next: (name: string, puzzles: number) =>
      `Next: ${name}, after ${puzzles} more ${plural('en', puzzles, { one: 'puzzle', other: 'puzzles' })}`,
    last: 'There is no higher rank.',
    more: 'What the ranks mean',
    start: 'from the start',
    from: (puzzles: number) => `from ${puzzles} solved puzzles`,
  },
  about: {
    title: 'Meet Tai',
    who: 'Tai is a young horse in round glasses and a green hoodie, who is learning chess as you are. Tai says hello on the home page, gives you the puzzles and is glad when you solve one. You grow together.',
    word: 'The word is Kazakh: a tai is a horse that is past one year and not yet two.',
    /** In Kazakh on every page. */
    definition: 'Тай\u00A0— бір жастан асқан, екі жасқа толмаған жылқы.',
    notThai: 'It has nothing to do with Thailand or with Thai chess, which is a game of its own.',
    /** In Kazakh on every page. */
    proverb: 'Тай атқа, ат мұратқа жеткізер',
    meaning:
      'A Kazakh proverb: a yearling brings you to a horse, and a horse to your goal. Small steps lead far. And «ат», a horse, is also what Kazakh calls the knight in chess.',
    ranksTitle: 'The ages of a horse',
    ranksText:
      'Kazakh has a word for each year of a young horse. Here they are your ranks: the more puzzles you solve, the older your horse. A tulpar is not an age: it is the winged horse of the legends.',
  },
  credits: {
    title: 'The letters of the name: Geologica',
    text: 'The name of the site is drawn with the letters of this typeface by the Geologica Project Authors. Tai and the pictures of the ranks are our own drawings.',
  },
};
