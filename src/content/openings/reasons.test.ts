// @vitest-environment node
import { describe, expect, test } from 'vitest';
import { applyMove, START_FEN } from '@/chess';
import { writeAnswer, type Loss } from './answers';
import { isBadHabit, whyOf } from './reasons';

/** A position after these moves, and moves from it in UCI. */
function at(moves: string) {
  let fen = START_FEN;
  let last;
  for (const san of moves.split(' ').filter(Boolean)) {
    last = applyMove(fen, san)!;
    fen = last.fen;
  }
  const uci = (sans: string) => {
    const line: string[] = [];
    let here = fen;
    for (const san of sans.split(' ')) {
      const played = applyMove(here, san)!;
      line.push(played.uci);
      here = played.fen;
    }
    return { moves: line };
  };
  return { fen, last, uci };
}

/** The reason as the file has it: 'hits:nc6'. */
function reason(moves: string, tried: string, own: string, isGood = false, lost?: Loss) {
  const { fen, last, uci } = at(moves);
  const why = whyOf(fen, uci(tried), uci(own), { isGood, lost }, last);
  return why && writeAnswer({ verdict: 'good', why }).split(' ').at(-1);
}

describe('what is to be said against a move', () => {
  test.each([
    // [the moves before, the move tried and what comes, the move of the line, the reason]
    ['e4 d6 d4', 'Nc6 d5 Ne5', 'Nf6 Nc3', 'hits:nc6'],
    ['e4 e5', 'h4 Nf6 Nc3', 'Nf3 Nc6', 'edge-pawn:nb1'],
    ['e4 e5', 'f3 Nf6 Nc3', 'Nf3 Nc6', 'opens-king'],
    ['e4 e5', 'Qh5 Nc6 Nf3', 'Nf3 Nc6', 'early-queen'],
    ['e4 e5', 'Ke2 Nf6 Nc3', 'Nf3 Nc6', 'king-walks'],
    ['e4 e5 Nf3 Nc6', 'Bd3 Nf6 O-O', 'Bc4 Bc5', 'blocks-pawn:bd3,pd2'],
    ['e4 e5 Nf3 Nc6', 'Ng1 Nf6 Nc3', 'Bc4 Bc5', 'back-home:ng1'],
    ['e4 e5 Nf3 Nc6', 'd3 Nf6 Be2', 'Bc4 Bc5', 'blocks-bishop:bf1'],
    ['e4 e5 Nf3', 'Nh6 Nxe5 d6', 'Nc6 Bc4', 'takes:pe5'],
    ['e4 d5', 'Nc3 dxe4 Nxe4', 'exd5 Qxd5', 'passes-by:pd5'],
    ['e4 e5 Nf3 Nc6 d4 exd4', 'c3 dxc3 Nxc3', 'Nxd4 Nf6', 'no-recapture:pd4'],
    ['e4 e6 d4 d5', 'Nc3 Bb4 e5', 'e5 c5', 'pins:nc3'],
  ])('%s, %s', (moves, tried, own, expected) => {
    expect(reason(moves, tried, own)).toBe(expected);
  });

  test('nothing is said that the move of the line does as well', () => {
    // Both are pawns from the edge.
    expect(reason('e4 e5', 'h4 h6 Nf3', 'a3 h6')).toBeNull();
  });

  test('how something is lost', () => {
    expect(reason('e4 e5', 'Ba6 Nxa6 Nf3', 'Nf3 Nc6', false, 'm')).toBe('gone:ba6');
    expect(reason('e4 e5 Nf3 Nc6', 'Nxe5 Nxe5 d4', 'Bc4 Bc5', false, 'x')).toBe(
      'bad-trade:pe5,ne5',
    );
    expect(reason('f3 e5', 'g4 Qh4#', 'Nc3 Nf6', false, '#')).toBe('mates');
    // The pawn attacks two pieces, and takes one of them.
    const trick = 'e4 e5 Nf3 Nc6 Bc4 Nf6 Nc3 Nxe4';
    expect(reason(trick, 'Nxe4 d5 Bd3 dxe4', 'O-O Nxc3', false, 'm')).toBe('fork:bc4,ne4');
  });

  test('what is good about a good one', () => {
    expect(reason('e4 e5', 'Nc3 Nf6', 'Nf3 Nc6', true)).toBe('out:nc3');
    expect(reason('e4', 'd5 exd5', 'c6 d4', true)).toBe('in-centre');
    expect(reason('e4', 'e6 d4', 'c6 d4', true)).toBe('opens-bishop:bf8');
    expect(reason('e4', 'a6 d4', 'c6 d4', true)).toBeNull();
  });
});

test('moves a beginner is not praised for, whatever the engine says', () => {
  const bad = (moves: string, san: string) => {
    const { fen } = at(moves);
    return isBadHabit(applyMove(fen, san)!, fen);
  };
  for (const san of ['a3', 'h4', 'f3', 'Qh5', 'Ke2']) expect(bad('e4 e5', san), san).toBe(true);
  for (const san of ['Nc3', 'd4', 'Bc4', 'c3']) expect(bad('e4 e5', san), san).toBe(false);
  // A queen that takes, or has to go, has a reason.
  expect(bad('e4 d5 exd5', 'Qxd5')).toBe(false);
  expect(bad('e4 d5 exd5 Qxd5 Nc3', 'Qa5')).toBe(false);
});
