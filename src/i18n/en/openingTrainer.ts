import { openingWhy } from '../openingWhy/en';
import { plural } from '../plural';

const lines = (n: number) => `${n} ${plural('en', n, { one: 'line', other: 'lines' })}`;
const days = (n: number) => (n === 1 ? 'tomorrow' : `in ${n} days`);

/**
 * The section "Openings". The openings bring their own texts (src/content/openings). In a text,
 * {move} and {reply} stand for moves: they are drawn in the notation of the settings.
 */
export const openingTrainer = {
  name: 'Openings',
  title: 'Chess openings',
  description:
    'Free chess openings for beginners: the idea, every move explained on the board, traps and typical mistakes. Then play the lines from memory.',
  lead: 'The first moves of a game with a reason for each. Go through a line, then play it from memory: it comes back after a few days, so that it stays with you.',
  switch: { label: 'Course or openings', course: 'Course', openings: 'Openings' },
  groups: {
    white: { title: 'Playing White', text: 'You choose the opening, and Black answers.' },
    'black-e4': { title: 'Black against 1. e4', text: 'The first move you will meet most often.' },
    'black-d4': {
      title: 'Black against 1. d4',
      text: 'Slower games: a plan matters more here than a quick attack.',
    },
  },
  level: { 1: 'Easy to learn', 2: 'Takes some practice', 3: 'Much to know' },
  recommended: 'Good to begin with',
  known: (known: number, all: number) =>
    known === 0 ? lines(all) : `Known: ${known} of ${lines(all)}`,
  panel: {
    label: 'What to do now',
    due: (n: number) => `${lines(n)} to repeat today`,
    dueText: 'A few minutes, and they stay in your head.',
    repeat: 'Repeat',
    first: 'Begin here',
    begin: 'Begin',
    inWork: 'You are learning',
    goOn: 'Go on',
  },
  games: {
    title: 'You often play',
    side: { w: 'White', b: 'Black' },
    score: (games: number, won: number, lost: number) =>
      `${games} ${plural('en', games, { one: 'game', other: 'games' })}: ${won} won, ${lost} lost`,
    learn: 'Learn it here',
    none: 'No page for it here yet',
    bring:
      'Bring your games from Chess.com or Lichess, and this page will say which openings you play.',
    bringLink: 'Bring games',
  },
  page: {
    toAll: 'All openings',
    about: 'About this opening',
  },
  overview: {
    you: { white: 'You play White', black: 'You play Black' },
    idea: 'The idea',
    pick: 'Choose a thought, and the board shows it.',
    plans: 'What each side wants',
    white: 'White',
    black: 'Black',
    lines: 'Lines',
    learn: 'Learn',
    practise: 'From memory',
    trap: 'Trap',
    main: 'Main line',
    state: {
      new: 'New',
      read: 'Read. Now try it from memory',
      known: (n: number) => `You know it. Comes back ${days(n)}`,
      missed: 'Not quite there: comes back tomorrow',
      due: 'To repeat today',
    },
    start: { new: 'Learn', practise: 'From memory', due: 'Repeat', again: 'Once more' },
    allKnown: 'You know every line of this opening.',
    playOn: 'Play it against the computer',
  },
  drill: {
    way: { learn: 'Learning', practise: 'From memory' },
    count: (move: number, all: number) => `Move ${move} of ${all}`,
    progress: 'How far the line has come',
    moves: 'Moves of the line',
    side: { w: 'White', b: 'Black' },
    you: 'You',
    yourMove: 'Your move',
    play: 'Play {move} on the board.',
    whatNow: 'What do you play?',
    begin: 'Make your first move.',
    wait: 'The opponent is about to move.',
    /** The learner has Black. */
    begins: 'White begins with {move}.',
    answered: { w: 'White answers {move}.', b: 'Black answers {move}.' },
    right: ['Right: {move}.', 'Yes, {move}.', 'Exactly, {move}.'],
    next: 'Next',
    finish: 'To the end of the line',
    forMe: 'Play it for me',
    showMove: 'Show the move',
    restart: 'From the start',
    leave: 'To the lines',
    /** To a move that is not the one of the line. */
    astray: {
      good: '{move} is a good move as well, no mistake. Only this line goes another way.',
      playable:
        '{move} can be played, and the opponent answers {reply}. But this position asks for something else first.',
      bad: 'After {move} and {reply} your game gets harder: the main thing is still undone.',
      p: 'After {move} comes {reply}, and you lose a pawn.',
      x: 'After {move} comes {reply}, and you give away more than you get.',
      m: 'After {move} comes {reply}, and you lose a piece.',
      r: 'After {move} comes {reply}, and you lose a rook’s worth.',
      q: 'After {move} comes {reply}, and you lose your queen’s worth.',
      mate: 'After {move} comes {reply}, and you are mated soon.',
      /** Before what the author says of another good move. */
      also: 'Also a good move.',
      /** {name}: an opening of this site that begins with the move. */
      opening: '{move} is good too: that is how another opening begins, the one called “{name}”.',
      toOpening: 'Look at that opening',
      unknown: '{move} is not the move of this line.',
    },
    why: openingWhy,
    hint: { piece: 'The marked piece moves.', move: 'This is the move. Play it.' },
  },
  end: {
    read: 'You have gone through the line',
    readText: 'Now play it from memory: that is how it stays.',
    clean: 'From memory, without a mistake',
    slips: (n: number) => `Done, with ${n} ${plural('en', n, { one: 'slip', other: 'slips' })}`,
    comesBack: (n: number) => `The line comes back ${days(n)}.`,
    comesBackSoon: 'The line comes back tomorrow, while it is still fresh.',
    aim: 'What to aim for now',
    practise: 'Now from memory',
    next: 'Next line',
    nextDue: 'Next one to repeat',
    playOn: 'Play on against the computer',
    again: 'Once more',
    analyse: 'Analysis board',
  },
  home: 'Openings: every first move explained',
  review: 'Learn this opening',
  play: {
    title: 'Play on from the opening',
    text: {
      white: 'You have White.',
      black: 'You have Black.',
    },
    /** Behind the name of the opening: 'Pirc Defence, after 10… Nfd7.' */
    after: 'after {place}',
    /** For a game that went into none of our openings. */
    position: 'The position',
    first: { you: 'You move first.', opponent: 'The opponent moves first.' },
    waiting: 'You have a game that is not finished. If you start this one, it is gone.',
    goBack: 'Back to that game',
  },
};
