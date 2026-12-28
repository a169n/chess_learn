// Rows for tests. Nothing here is part of the site: import it from test files only.
import { epdOf } from '@/chess';
import type { Mistake } from '@/storage';

/** 1. … Kh8 and White wins the knight: 2. Rxa7. */
const FEN = '6k1/n4ppp/8/8/8/8/5PPP/R5K1 b - - 0 1';
export const TO_SOLVE = '7k/n4ppp/8/8/8/8/5PPP/R5K1 w - - 1 2';

export function mistake(own: Partial<Mistake> = {}): Mistake {
  return {
    ...{ id: epdOf(TO_SOLVE), ask: 'find', fen: FEN, moves: ['g8h8', 'a1a7'], rest: [] },
    ...{ right: ['a1a7'], near: ['a1a6'], played: 'g1f1', reply: ['a7b5'] },
    ...{ goal: { kind: 'win', piece: 'n' }, games: [['game', 5]], clean: 0, tries: 0 },
    ...{ dueAt: null, triedAt: null, madeAt: 0, counted: false, away: false },
    ...own,
  };
}
