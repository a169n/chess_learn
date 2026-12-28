import type { Color } from '@/chess';
import type { Thing } from '@/lib/days';
import { plural } from '../plural.ts';

/** 'White to move, mate in 2': what there is to do in a text that is sent to a friend. */
export interface SharedPuzzle {
  /** '28 December' */
  date: string;
  turn: Color;
  /** In how many moves there is mate; null where something else is to be found. */
  mateIn: number | null;
  /** At the first try and without a hint. */
  isClean: boolean;
}

const inDays = (n: number) => `${n} ${plural('en', n, { one: 'day', other: 'days' })}`;
const onTrail = (n: number) => `${inDays(n)} on the trail`;

/** The puzzle of the day and the trail of the days on which it was solved. */
export const day = {
  title: 'Daily puzzle',
  metaTitle: 'Daily chess puzzle',
  description:
    'A new chess puzzle every day, the same for everybody, and a trail that grows with each one you solve. Free, with no account.',
  /** What the sharing picture shows, in words. */
  picture: 'Tai, a young horse in round glasses, at a chessboard, and a question mark.',
  /** Before the date, which leads to the calendar: for screen readers. */
  calendarOf: 'Calendar, this puzzle:',
  card: 'One good puzzle a day, the same for everybody.',
  isNew: 'new today',
  isDone: 'solved today',
  status: {
    loading: "Opening the day's puzzle…",
    unavailable: 'The puzzle did not load',
    shown: 'Now play it yourself, and the day is yours.',
    /**
     * What there is to do where the opponent's queen is taken in the end, and where something else is
     * won that has no one name. One of them is taken, by the date.
     */
    queen: [
      'Can you catch the queen?',
      "The opponent's queen can be won here. Do you see how?",
      'Can you find a way to win the queen?',
    ],
    gain: [
      'There is a strong move here. Can you find it?',
      'Can you find a way to come out ahead?',
    ],
    /** Solved by the learner after a look at the solution: they did not find it, but they can do it. */
    repeated: 'You did it!',
    /** On a day with nothing more to tell. One of them is taken, by the date. */
    more: [
      (n: number) => `${onTrail(n)}. See you tomorrow!`,
      (n: number) => `One more print: ${onTrail(n)}.`,
      (n: number) => `${onTrail(n)}. A new puzzle comes tomorrow.`,
      (n: number) => `${onTrail(n)}. Have a good day!`,
      (n: number) => `Today's print is in its place. ${onTrail(n)}.`,
      (n: number) => `${onTrail(n)}. We are doing well!`,
    ],
    /** On a Sunday, whose puzzle is the hardest of the week. */
    sunday: (n: number) => `${onTrail(n)}. The hardest puzzle of the week is behind you!`,
    /** On a Sunday, with a print on every day of the week. */
    week: (n: number) => `A whole week, all seven days! ${onTrail(n)}.`,
    rested: (n: number) => `You took a day off, and that is fine. ${onTrail(n)}!`,
    again: (best: number) =>
      best > 1
        ? `Back on the trail! Your longest one, ${inDays(best)}, stays yours.`
        : 'Back on the trail! This is its first print.',
    /** Yesterday's puzzle was solved after midnight. */
    waits: (n: number) => `${onTrail(n)}. Today's puzzle is waiting too.`,
    print: (date: string) => `The print for ${date} is in your calendar.`,
    /** The first puzzle of all was that of an earlier day: a friend had sent it. */
    welcome: 'There is a new puzzle today, and your trail begins with it.',
  },
  /** What is found on the trail: its name, and what Tai says when it is. */
  things: {
    print: { name: 'hoofprint', found: () => 'Your first print! The trail begins with it.' },
    bridle: { name: 'bridle', found: (n: number) => `${onTrail(n)}! Here is a bridle for you.` },
    shoe: { name: 'horseshoe', found: (n: number) => `${onTrail(n)}! Here is a horseshoe.` },
    saddle: { name: 'saddle', found: (n: number) => `${onTrail(n)}! Here is a saddle for you.` },
    yurt: { name: 'yurt', found: (n: number) => `${onTrail(n)}! Now you have your own yurt.` },
  } satisfies Record<Thing, { name: string; found: (days: number) => string }>,
  inDays,
  onTrail,
  /** Among the learner's figures: the days are the trail, and this was the longest one. */
  figures: { trail: 'On the trail', longest: 'Longest trail' },
  /** The button that leads on once the puzzle is solved. */
  onward: { more: 'More puzzles', today: "Today's puzzle" },
  share: {
    button: 'Share',
    calendar: 'Calendar',
    text: ({ date, turn, mateIn, isClean }: SharedPuzzle) =>
      `Daily puzzle, ${date}: ${turn === 'w' ? 'White' : 'Black'} to move${mateIn ? `, mate in ${mateIn}` : ''}. ${isClean ? 'I got it on the first try. Can you?' : 'Try it too!'}`,
    copied: 'The text and the link are copied',
    byHand: 'The browser does not let the page copy. Take the link from here:',
  },
  calendar: {
    title: 'Days on the trail',
    back: 'Back to the puzzle',
    best: (n: number) => `longest: ${n}`,
    none: 'Solve the puzzle of a day, and the trail begins.',
    week: 'The last seven days',
    found: 'Found on the trail',
    earlier: 'Earlier month',
    later: 'Later month',
    /** For screen readers: what there is of a day. */
    solved: {
      c: 'solved on the first try',
      s: 'solved with help',
      l: 'solved later',
    },
    notSolved: 'not solved',
    today: 'today',
    legend: { c: 'first try', s: 'with help', l: 'later' },
    rest: 'One day off a week is fine: the trail goes on.',
    others: 'Earlier puzzles leave a print here too. The trail stays as it is.',
    reminders: 'No reminders are sent. A new puzzle is there from midnight.',
    notKept: 'Your browser lets the site save nothing: the prints last as long as this page.',
  },
  home: {
    caption: (date: string) => `Daily puzzle, ${date}.`,
    solve: 'Solve',
    look: 'Look again',
    /**
     * What Tai says to whoever has been here before. One of each list is taken, by the date. Between
     * them comes `goesOn` when there is a trail of two days or more.
     */
    waits: [
      'There is a new puzzle. Shall we try it?',
      'A new day, a new puzzle. Shall we?',
      "Today's puzzle is here. Shall we look?",
    ],
    monday: 'The week begins with an easy puzzle. Shall we?',
    sunday: 'The hardest puzzle of the week is here. Shall we try it?',
    goesOn: [
      (n: number) => `${onTrail(n)}. Today's puzzle is here.`,
      (n: number) => `${onTrail(n)} so far. Shall we go on?`,
      (n: number) => `${onTrail(n)}, and here is a new puzzle.`,
    ],
    /** Yesterday was the day of rest. */
    rested: [
      (n: number) => `Did you have a good rest? The trail is whole: ${inDays(n)}.`,
      (n: number) => `The trail goes on after a rest: ${inDays(n)}. Shall we?`,
    ],
    done: [
      (n: number) => `${onTrail(n)}. A new puzzle comes tomorrow.`,
      (n: number) => `That is all for today: ${onTrail(n)}.`,
      (n: number) => `Today's puzzle is solved. ${onTrail(n)}!`,
      (n: number) => `${onTrail(n)}. How about a lesson now?`,
      (n: number) => `${onTrail(n)}. See you tomorrow!`,
    ],
    /** On a Sunday. */
    doneSunday: (n: number) => `${onTrail(n)}. Tomorrow's is an easy one.`,
  },
};
