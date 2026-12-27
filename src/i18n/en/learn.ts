import { plural } from '../plural';

const steps = (n: number) => `${n} ${plural('en', n, { one: 'step', other: 'steps' })}`;

/** Strings of the course map and the lesson player. The lessons bring their own texts. */
export const learn = {
  title: 'Chess lessons',
  description:
    'Free chess lessons for beginners: how the pieces move, check and checkmate, first tactics. Short steps with exercises on a board.',
  lead: 'Short lessons with exercises on a board. The order below suits a beginner, but every lesson is open: start wherever you like.',
  /** The levels of the course, by their numbers in the curriculum. */
  levels: {
    0: {
      title: 'The rules',
      text: 'From the empty board to your first game: how the pieces move and how a game ends.',
    },
    1: {
      title: 'First tactics and checkmates',
      text: 'How to win pieces, give checkmate and start a game well.',
    },
  },
  map: {
    progress: 'Your progress',
    done: (done: number, all: number) => `Lessons done: ${done} of ${all}`,
    /** Above the title of the lesson to go on with. */
    first: 'Begin here',
    next: 'Next lesson',
    /** In place of `next` when it was begun and is not done. */
    begun: 'Lesson in progress',
    start: 'Start',
    allDone: 'You have done every lesson. Well played!',
    toPuzzles: 'Practise with puzzles',
    steps,
    status: {
      new: 'Not started',
      started: (step: number) => `In progress: step ${step}`,
      done: 'Done',
    },
  },
  player: {
    toCourse: 'All lessons',
    about: 'About this lesson',
    needsScripts:
      'The exercises need JavaScript. Switch it on in your browser and reload the page.',
    step: (step: number, all: number) => `Step ${step} of ${all}`,
    progress: 'Lesson progress',
    check: 'Check',
    right: 'Correct!',
    wrong: 'Not this one.',
    hint: 'Hint:',
    /** What is said in every lesson alike: a word in bold, and what to do. */
    remarks: {
      otherMove: ['Not this one.', 'Look at the board again and try another move.'],
      goOn: ['Correct!', 'Now find the next move.'],
      outOfMoves: ['Out of moves.', 'Some stars are left. Try again from the start.'],
      nowhereToGo: ['No way on.', 'Some stars are left. Try again from the start.'],
      wrongSquares: ['Not quite.', 'Take the marks off the squares with a cross and check again.'],
      wrongAndMissing: [
        'Not quite.',
        'Take the marks off the squares with a cross. Some squares are still missing too.',
      ],
      missingSquares: ['Almost!', 'These squares are right, but some are still missing.'],
      otherAnswer: ['Not this one.', 'Think again.'],
    },
    stars: (found: number, all: number) => `Stars: ${found} of ${all}`,
    movesLeft: (n: number) => `Moves left: ${n}`,
    /** The answers of a question, as a group. */
    answers: 'Answers',
    /** Said of an answer that was chosen, for screen readers. */
    isRight: 'correct',
    isWrong: 'wrong',
    /** Choosing squares with the keyboard. */
    squares: {
      name: 'Board: choose squares',
      instructions: 'The arrow keys go from square to square. Space marks a square or clears it.',
      empty: (square: string) => `${square}, empty`,
      picked: 'marked',
      cleared: 'cleared',
      wrong: 'wrong',
    },
  },
  result: {
    title: 'Lesson complete!',
    stars: (stars: number) => `${stars} of 3 stars`,
    mistakes: (n: number) =>
      n === 0 ? 'No mistakes' : `${n} ${plural('en', n, { one: 'mistake', other: 'mistakes' })}`,
    next: 'Next lesson',
    puzzles: 'Puzzles on this theme',
    again: 'Take it again',
    last: 'That was the last lesson of the course.',
  },
};
