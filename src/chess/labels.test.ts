import { describe, expect, test } from 'vitest';
import { LABELS, type Label } from './labels';

describe('LABELS', () => {
  // The table in section 5.4 of the design, copied by hand.
  const spec: [label: Label, glyph: string, color: string, isError: boolean][] = [
    ['superb', '!!', '#26a69a', false],
    ['strong', '!', '#4f8fd0', false],
    ['best', '★', '#7fb347', false],
    ['excellent', '✓', '#8fbf5a', false],
    ['good', '✓', '#9bb08a', false],
    ['theory', 'book', '#a98a62', false],
    ['forced', '→', '#8c8a86', false],
    ['inaccuracy', '?!', '#e8b93a', true],
    ['mistake', '?', '#e8923a', true],
    ['blunder', '??', '#d64541', true],
    ['missed', '×', '#e06c5a', true],
  ];

  test.each(spec)('%s has the glyph %s and the colour %s', (label, glyph, color, isError) => {
    expect(LABELS[label]).toEqual({ glyph, color, isError });
  });

  test('has no label outside the design', () => {
    expect(Object.keys(LABELS).sort()).toEqual(spec.map(([label]) => label).sort());
  });

  test('marks the moves that lose something as errors, and no others', () => {
    expect(LABELS.blunder.glyph).toBe('??');
    expect(LABELS.blunder.isError).toBe(true);
    expect(LABELS.best.isError).toBe(false);
    const errors = (Object.keys(LABELS) as Label[]).filter((label) => LABELS[label].isError);
    expect(errors.sort()).toEqual(['blunder', 'inaccuracy', 'missed', 'mistake']);
  });
});
