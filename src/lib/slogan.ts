// The slogan in the pieces that are set differently: the headline of the home page and the
// sharing picture (scripts/build-brand.mjs, which reads this file in Node).

export interface Slogan {
  before: string;
  accent: string;
  after: string;
  /** The coloured part is a sentence of its own, and gets a line of its own. */
  isSentence: boolean;
}

export function sloganOf({ line, accent }: { line: string; accent: string }): Slogan {
  const [before = '', after = ''] = line.split(accent);
  return { before, accent, after, isSentence: /[.!?]\s*$/.test(before) };
}
