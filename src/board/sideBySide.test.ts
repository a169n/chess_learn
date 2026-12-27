// @vitest-environment node
import { globSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { LOW_WINDOW, SIDE_BY_SIDE } from './sideBySide';

const ONE_UNDER_THE_OTHER = '(max-width: 559px), (max-width: 899px) and (min-height: 481px)';

/** The style sheets of what stands on a screen with a board, and the page of a lesson. */
const FILES = [
  'src/board/BoardLayout.module.css',
  'src/board/BoardFallback.module.css',
  ...globSync('src/features/{analysis,learn,play,puzzles,review,dev}/*.css'),
  'src/pages/[lang]/learn/[lesson].astro',
];

/** The question as it was asked before low windows had a layout of their own. */
const OF_THE_WIDTH_ALONE = ['(min-width: 900px)', '(max-width: 899px)'];

/** A small phone held sideways. */
const SMALL = /^\(min-width: 560px\) and \(max-width: \d+px\) and \(max-height: 480px\)$/;

describe('the media queries of the screens with a board', () => {
  it('all ask the same question about where the panel stands', () => {
    const known = [SIDE_BY_SIDE, ONE_UNDER_THE_OTHER, LOW_WINDOW];
    const wrong: string[] = [];
    let right = 0;
    for (const file of FILES) {
      for (const [, query] of readFileSync(file, 'utf8').matchAll(/@media ([^{]*) \{/g)) {
        const text = query.replace(/\s+/g, ' ');
        if (known.includes(text)) right += 1;
        // A dialog is over all of it: for that the height alone counts.
        else if (file.includes('Dialog')) continue;
        // Others may ask for a part of that (the smaller ones of the low windows), not for more.
        else if (
          OF_THE_WIDTH_ALONE.includes(text) ||
          (/48[01]px/.test(text) && !SMALL.test(text))
        ) {
          wrong.push(`${file}: ${text}`);
        }
      }
    }
    expect(right).toBeGreaterThan(20);
    expect(wrong).toEqual([]);
  });
});
