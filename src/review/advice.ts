// What a learner can take away from an error: a rule to remember, the lesson that teaches it,
// and to which kind of error it belongs.
import type { PuzzleTheme } from '@/chess';
import type { ErrorGroup, TipId } from './speech';
import type { MoveReview } from './types';

/** The lesson (an id of the course) that teaches a rule; null where none does. */
export const LESSON_OF_TIP: Record<TipId, string | null> = {
  hanging: 'hanging-pieces',
  guard: 'removing-the-defender',
  attacked: 'attack-and-defence',
  count: 'piece-values',
  fork: 'the-fork',
  'two-steps': null,
  captures: 'capturing',
  'their-checks': 'mating-patterns',
  'your-checks': 'mate-in-one',
  tempo: 'develop-your-pieces',
  'early-queen': 'opening-mistakes',
  develop: 'develop-your-pieces',
  'king-safety': 'king-safety',
  pin: 'the-pin',
  centre: 'control-the-centre',
  'passed-pawn': 'the-passed-pawn',
  stalemate: 'stalemate-and-draws',
  'king-endgame': null,
  'rook-file': null,
};

/** What to do next about a kind of error. */
export const NEXT_STEP: Record<ErrorGroup, { lesson: string; theme: PuzzleTheme }> = {
  left: { lesson: 'hanging-pieces', theme: 'hangingPiece' },
  missed: { lesson: 'capturing', theme: 'hangingPiece' },
  'mate-allowed': { lesson: 'mating-patterns', theme: 'mateIn1' },
  'mate-missed': { lesson: 'mate-in-one', theme: 'mateIn2' },
  blow: { lesson: 'the-fork', theme: 'fork' },
  opening: { lesson: 'develop-your-pieces', theme: 'opening' },
  king: { lesson: 'king-safety', theme: 'exposedKing' },
  pawns: { lesson: 'the-passed-pawn', theme: 'advancedPawn' },
  other: { lesson: 'at-the-board', theme: 'middlegame' },
};

/** The rule that would have helped against an error. null where none fits. */
export function tipFor({ facts, deeds }: MoveReview, isStalemate: boolean): TipId | null {
  if (isStalemate) return 'stalemate';
  const [fact] = facts;
  switch (fact?.kind) {
    case 'allows-mate':
      return 'their-checks';
    case 'missed-mate':
      return 'your-checks';
    case 'hangs-piece':
      return fact.why === 'attacked' ? 'attacked' : fact.why === 'left' ? 'guard' : 'hanging';
    case 'loses-material':
      return fact.attackedOn ? 'attacked' : 'count';
    case 'loses-next':
      return fact.attackedOn ? 'attacked' : fact.isFork ? 'fork' : 'two-steps';
    case 'loses-later':
      return fact.n === 1 ? 'count' : 'two-steps';
    case 'lets-through':
    case 'missed-promotion':
      return 'passed-pawn';
    case 'missed-capture':
      return 'captures';
    case 'missed-win':
    case 'missed-later':
      return 'two-steps';
    case 'loses-time':
      return 'tempo';
    case 'early-queen':
      return 'early-queen';
    case 'opens-king':
    case 'no-castling':
      return 'king-safety';
    case 'gets-pinned':
      return 'pin';
    case 'same-piece':
    case 'too-early':
    case 'edge-pawn':
    case 'edge-knight':
      return 'develop';
    default:
      break;
  }
  switch (deeds[0]?.kind) {
    case 'castles':
      return 'king-safety';
    case 'takes':
    case 'takes-back':
      return 'captures';
    case 'saves':
      return 'attacked';
    case 'develops':
      return 'develop';
    case 'centre':
    case 'controls':
      return 'centre';
    case 'pushes-passed':
    case 'stops-pawn':
    case 'nears-pawn':
      return 'passed-pawn';
    case 'king-to-centre':
      return 'king-endgame';
    case 'rook-to-file':
      return 'rook-file';
    default:
      return null;
  }
}

/** The kind of error a move is, for the end of the review. */
export function groupOf({ facts, deeds }: MoveReview): ErrorGroup {
  const [fact] = facts;
  switch (fact?.kind) {
    case 'allows-mate':
      return 'mate-allowed';
    case 'missed-mate':
      return 'mate-missed';
    case 'hangs-piece':
    case 'loses-material':
      return 'left';
    case 'loses-next':
      return fact.attackedOn ? 'left' : 'blow';
    case 'loses-later':
      return 'blow';
    case 'missed-capture':
    case 'missed-win':
    case 'missed-later':
      return 'missed';
    case 'lets-through':
    case 'missed-promotion':
      return 'pawns';
    case 'opens-king':
    case 'no-castling':
      return 'king';
    case 'early-queen':
    case 'same-piece':
    case 'too-early':
    case 'edge-pawn':
    case 'edge-knight':
      return 'opening';
    default:
      break;
  }
  switch (deeds[0]?.kind) {
    case 'takes':
      return 'missed';
    case 'saves':
      return 'left';
    case 'castles':
      return 'king';
    case 'develops':
    case 'centre':
    case 'controls':
      return 'opening';
    case 'pushes-passed':
    case 'stops-pawn':
    case 'nears-pawn':
      return 'pawns';
    default:
      return 'other';
  }
}
