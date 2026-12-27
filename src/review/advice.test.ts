// @vitest-environment node
import { expect, test } from 'vitest';
import { PUZZLE_THEMES } from '@/chess';
import { LESSON_ORDER } from '@/content/lessons/curriculum';
import { LESSON_OF_TIP, NEXT_STEP, groupOf, tipFor } from './advice';
import type { Deed, Fact, MoveReview } from './types';

const move = (facts: Fact[], deeds: Deed[] = []) => ({ facts, deeds }) as unknown as MoveReview;

test('every lesson and every theme that is named exists', () => {
  const ids = LESSON_ORDER.map(({ id }) => id);
  for (const lesson of Object.values(LESSON_OF_TIP)) if (lesson) expect(ids).toContain(lesson);
  for (const { lesson, theme } of Object.values(NEXT_STEP)) {
    expect(ids).toContain(lesson);
    expect(PUZZLE_THEMES).toContain(theme);
  }
});

test('the rule belongs to the kind of error', () => {
  const next: Fact = { kind: 'loses-next', piece: 'r', after: 'Nc2+', then: 'Nxa1' };
  expect(tipFor(move([next]), false)).toBe('two-steps');
  expect(tipFor(move([{ ...next, isFork: true }]), false)).toBe('fork');
  expect(tipFor(move([{ ...next, attackedOn: 'a1' }]), false)).toBe('attacked');
  expect(tipFor(move([{ kind: 'better-move', san: 'O-O' }], [{ kind: 'castles' }]), false)).toBe(
    'king-safety',
  );
  expect(tipFor(move([{ kind: 'better-move', san: 'a4' }]), false)).toBeNull();
  expect(tipFor(move([next]), true)).toBe('stalemate');
});

test('the group belongs to the kind of error', () => {
  expect(groupOf(move([{ kind: 'missed-capture', piece: 'n', san: 'Rxd5' }]))).toBe('missed');
  expect(groupOf(move([{ kind: 'edge-pawn' }]))).toBe('opening');
  expect(groupOf(move([{ kind: 'better-move', san: 'O-O' }], [{ kind: 'castles' }]))).toBe('king');
  expect(groupOf(move([{ kind: 'better-move', san: 'a4' }]))).toBe('other');
});
