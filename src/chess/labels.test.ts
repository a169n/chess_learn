import { describe, expect, test } from 'vitest';
import { LABELS, type Label } from './labels';

describe('LABELS', () => {
  // The table in section 5.4 of the design, copied by hand.
  const spec: [label: Label, color: string, isError: boolean][] = [
    ['superb', '#0fc4b4', false],
    ['strong', '#3489ec', false],
    ['best', '#63b52f', false],
    ['excellent', '#63b52f', false],
    ['good', '#8fc451', false],
    ['theory', '#c28e54', false],
    ['forced', '#7f91a7', false],
    ['inaccuracy', '#fcc419', true],
    ['mistake', '#f98b1c', true],
    ['blunder', '#ea2f2c', true],
    ['missed', '#fa7260', true],
  ];

  test.each(spec)('%s has the colour %s', (label, color, isError) => {
    expect(LABELS[label]).toEqual({ color, isError });
  });

  test('has no label outside the design', () => {
    expect(Object.keys(LABELS).sort()).toEqual(spec.map(([label]) => label).sort());
  });

  test('marks the moves that lose something as errors, and no others', () => {
    expect(LABELS.blunder.isError).toBe(true);
    expect(LABELS.best.isError).toBe(false);
    const errors = (Object.keys(LABELS) as Label[]).filter((label) => LABELS[label].isError);
    expect(errors.sort()).toEqual(['blunder', 'inaccuracy', 'missed', 'mistake']);
  });
});
