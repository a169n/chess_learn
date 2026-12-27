// What Tai feels while a line is learnt or played from memory, and where the eyes go. Nothing here
// moves anything: DrillTai.tsx does.
//
// Two rules. Tai gives nothing away: from memory the eyes go to the board, never to the move that
// is asked for, until it was found or shown. And Tai is not glad at every right move: a line has
// ten of them, and most are answered by the next one.
import { along, type Feeling, type Glance, type Mood, type TaiMoment } from '@/ui';
import { lastPly, nextPly, type Drill, type Said } from './drill';

export interface DrillMoment extends TaiMoment {
  mood: Mood;
}

type Felt = readonly [feeling: Feeling | null, mood: Mood];

/** A move that is not of the line. How much it costs decides, where that is known. */
function feltAstray(said: Extract<Said, { kind: 'remark' | 'answer' }>): Felt {
  if (said.isGood) return ['respect', 'watching'];
  if (said.kind === 'remark') return ['wince', 'sorry'];
  const { answer } = said;
  if (!answer) return ['not-quite', 'puzzled'];
  const { lost, verdict, why } = answer;
  if (lost === '#' || lost === 'q' || lost === 'r') return ['alarm', 'worried'];
  // A piece given for a pawn or two: the words speak of the piece, whatever it comes to in the end.
  if (why?.kind === 'bad-trade' || why?.kind === 'for-less') return ['wince', 'sorry'];
  if (lost === 'p') return ['doubt', 'doubtful'];
  if (lost) return ['wince', 'sorry'];
  return verdict === 'bad' ? ['doubt', 'worried'] : ['not-quite', 'puzzled'];
}

/**
 * At every second wrong move in one position the face is another one, whatever the first was: the
 * learner has just seen that. It is a patient one.
 */
function feltAgain(felt: Felt, misses: number): Felt {
  const [feeling] = felt;
  if (misses === 0 || misses % 2 === 1 || feeling === 'respect') return felt;
  return [feeling, feeling === 'alarm' || feeling === 'wince' ? 'wistful' : 'calm'];
}

/** A right move: Tai is glad when it took some looking for, and otherwise at two in five. */
function feltRight({ at, way, said, line }: Drill): Felt {
  const { played } = line.plies[at - 1];
  if (played.isCheckmate) return ['joy', 'pleased'];
  // The opponent answers in a moment: only a nod is over by then.
  const isShort = way === 'practise' && at < line.plies.length;
  if (said?.kind === 'right' && said.isLate) return [isShort ? 'nod' : 'joy', 'pleased'];
  switch ((Math.ceil(at / 2) + line.plies.length) % 5) {
    case 1:
      return ['nod', 'pleased'];
    case 3:
      return [isShort ? 'nod' : 'pride', 'proud'];
    default:
      return [null, 'watching'];
  }
}

/** A position of the line. */
function feltAt(drill: Drill): Felt {
  if (drill.said?.kind === 'right') return feltRight(drill);
  const last = lastPly(drill);
  // The board has the sign of a mistake at it, and the text says so.
  if (last && !last.byLearner && last.move.mistake) return ['chance', 'sly'];
  return [null, 'thinking'];
}

function glancesIn(drill: Drill, ms: number): Glance[] {
  const { astray, said, way, hint } = drill;
  const next = nextPly(drill);
  const read = Math.max(600, ms);
  const words = (after: number): Glance => ({ at: 'words', after });
  if (said?.kind === 'hint' && next) {
    const at =
      hint === 2 ? along(next.played, 0, 260) : [{ at: { square: next.played.from }, after: 0 }];
    return [...at, words(read + 200)];
  }
  if (astray) {
    const answered = astray.reply ? along(astray.reply, 340, 200) : [];
    return [{ at: { square: astray.move.to }, after: 0 }, ...answered, words(read + 200)];
  }
  const last = lastPly(drill);
  const followed = last ? along(last.played, 0) : [];
  if (!next?.byLearner) return [...followed, words(read)];
  // In learning the arrow of the move is there, and Tai looks along it when all is said.
  const then: Glance[] =
    way === 'learn' ? along(next.played, read + 1500, 260) : [{ at: 'board', after: read + 1200 }];
  return [...followed, words(read), ...then];
}

/** What there is for Tai to answer now. */
export function momentOf(drill: Drill): DrillMoment {
  const { at, said, news } = drill;
  // What was said to a wrong move stays with the learner after the move has gone back, and so
  // does Tai's face.
  const isAnswer = said !== null && said.kind !== 'right';
  const [feeling, mood] = !isAnswer
    ? feltAt(drill)
    : said.kind === 'hint'
      ? (['ponder', 'thinking'] as const)
      : feltAgain(feltAstray(said), drill.misses);
  return {
    key: isAnswer ? `said ${news}` : `at ${at}`,
    feeling,
    mood,
    isStep: !isAnswer,
    glances: (ms) => glancesIn(drill, ms),
  };
}

/** The line has been gone through to its end. */
export function feltAtEnd({ way, slips }: Drill): { feeling: Feeling; mood: Mood } {
  if (way === 'learn') return { feeling: 'joy', mood: 'pleased' };
  return slips === 0 ? { feeling: 'pride', mood: 'proud' } : { feeling: 'nod', mood: 'pleased' };
}
