import { describe, expect, it } from 'vitest';
import {
  type Feeling,
  lengthOf,
  NOTICED,
  type Reaction,
  REACTIONS,
  reactionTakes,
  SMALL,
} from './taiFeelings';
import { type Mood, POSES } from './taiMoods';
import type { Take } from './taiParts';

const MOODS = Object.keys(POSES) as Mood[];
const ALL = Object.entries(REACTIONS).flatMap(([feeling, ways]) =>
  Object.entries(ways).map(([way, reaction]) => ({
    feeling: feeling as Feeling,
    name: `${feeling}: ${way}`,
    reaction: reaction as Reaction,
  })),
);

/** The numbers of a transform; all of them say "as it is drawn" when it does nothing. */
function isRest(transform: unknown): boolean {
  const text = String(transform);
  const turn = /rotate\((-?[\d.]+)deg\)/.exec(text);
  const scale = /scale\((-?[\d.]+), (-?[\d.]+)\)/.exec(text);
  const shift = /^translate\((-?[\d.]+)(?:px)?, (-?[\d.]+)px\)/.exec(text);
  // Turned round a point: there and back again.
  const back = /translate\((-?[\d.]+)px, (-?[\d.]+)px\)$/.exec(text);
  const isBack =
    !!shift && !!back && text !== shift[0] && +shift[1] === -back[1] && +shift[2] === -back[2];
  const isStill = !shift || isBack || (+shift[1] === 0 && +shift[2] === 0);
  return isStill && +(turn?.[1] ?? 0) === 0 && (!scale || (+scale[1] === 1 && +scale[2] === 1));
}
const lastOf = ({ frames }: Take) => frames.at(-1)!;

describe('a reaction', () => {
  it.each(ALL)('$name keeps to its time', ({ feeling, reaction }) => {
    for (const from of MOODS) {
      for (const to of MOODS) {
        const most = feeling === 'alarm' ? 1200 : 900;
        expect(lengthOf(reactionTakes(reaction, from, to))).toBeLessThanOrEqual(most);
      }
    }
  });

  it.each(ALL)('$name comes to rest in every mood as that is drawn', ({ reaction }) => {
    for (const from of MOODS) {
      for (const to of MOODS) {
        for (const take of reactionTakes(reaction, from, to)) {
          const { part } = take;
          const end = lastOf(take);
          // The hoof and the open mouth are gone in the end, wherever they are.
          if (part === 'arm' || part === 'bent' || part === 'gasp') continue;
          if (end.transform !== undefined) {
            expect(isRest(end.transform), `${from} to ${to}, ${part}: ${end.transform}`).toBe(true);
          }
          const { isGlad = false } = POSES[to];
          const isShown = { open: !isGlad, arcs: isGlad, squeeze: false, lash: false };
          if (part in isShown) {
            expect(end.opacity, `${to}, ${part}`).toBe(isShown[part as 'open'] ? 1 : 0);
          }
        }
      }
    }
  });

  it.each(ALL)('$name goes forward in time and only moves and fades', ({ reaction }) => {
    const allowed = new Set(['offset', 'transform', 'opacity', 'easing']);
    for (const { part, frames } of reactionTakes(reaction, 'thinking', 'worried')) {
      const offsets = frames.map(({ offset }) => offset!);
      expect(offsets[0], part).toBe(0);
      expect(offsets.at(-1), part).toBe(1);
      expect([...offsets].sort((a, b) => a - b)).toEqual(offsets);
      for (const frame of frames) {
        expect(Object.keys(frame).filter((key) => !allowed.has(key))).toEqual([]);
        expect(JSON.stringify(frame)).not.toMatch(/NaN|undefined/);
      }
    }
  });

  it('begins where the mood before had the ears', () => {
    const takes = reactionTakes(REACTIONS.chance.prick as Reaction, 'sorry', 'sly');
    // Hanging by 34 degrees, drawn pricked by 10: 44 to the left.
    expect(takes.find(({ part }) => part === 'near-ear')!.frames[0].transform).toContain(
      'rotate(-44deg)',
    );
  });

  it('begins with noticing: the ears go up before anything else happens', () => {
    for (const { feeling, name, reaction } of ALL) {
      if (['nod', 'joy', 'not-quite', 'ponder'].includes(feeling)) continue;
      const ear = reactionTakes(reaction, 'thinking', 'worried').find(
        ({ part }) => part === 'near-ear',
      )!;
      const early = ear.frames.filter(({ offset }) => offset! * ear.ms <= NOTICED + 20 && offset);
      expect(early.length, name).toBeGreaterThan(0);
    }
  });

  it('that is small is short', () => {
    for (const reaction of Object.values(SMALL)) {
      expect(lengthOf(reactionTakes(reaction, 'sorry', 'sorry'))).toBeLessThanOrEqual(400);
    }
  });
});

it('there is more than one way to feel anything, and four to be alarmed', () => {
  for (const [feeling, ways] of Object.entries(REACTIONS)) {
    const all = Object.values(ways).map((way) => JSON.stringify(way));
    expect(new Set(all).size, feeling).toBeGreaterThanOrEqual(feeling === 'alarm' ? 3 : 2);
  }
});

it('a feeling has more than one look, so that none has to follow one like it', () => {
  for (const [feeling, ways] of Object.entries(REACTIONS)) {
    const looks = Object.entries(ways).map(([way, { like = way }]: [string, Reaction]) => like);
    expect(new Set(looks).size, feeling).toBeGreaterThanOrEqual(2);
  }
});

/** What a part is at, frame by frame: the numbers of it. */
const track = (takes: Take[], part: string, what: 'transform' | 'opacity') => {
  const take = takes.find((each) => each.part === part);
  return take?.frames.map((frame) => ({ at: frame.offset! * take.ms, is: String(frame[what]) }));
};

it('eyes are shut with the lashes on the lids, and only then', () => {
  let shut = 0;
  for (const { name, reaction } of ALL) {
    const takes = reactionTakes(reaction, 'thinking', 'worried');
    const lash = track(takes, 'lash', 'opacity');
    const lids = track(takes, 'lids', 'transform')?.filter(({ is }) => is.includes(', 25px')) ?? [];
    expect(!!lash, name).toBe(lids.length > 0);
    for (const { at } of lids) {
      shut += 1;
      expect(lash!.findLast((each) => each.at <= at)!.is, name).toBe('1');
    }
  }
  expect(shut).toBeGreaterThan(10);
});

it('no strip of a lid lies over eyes that are arcs', () => {
  for (const reaction of [REACTIONS.pride.chin, REACTIONS.pride.grow]) {
    // Drawn 10 down: at -10 they are up.
    const takes = reactionTakes(reaction as Reaction, 'thinking', 'proud');
    const [, isArcs, isOpen] = track(takes, 'arcs', 'opacity')!;
    const lids = track(takes, 'lids', 'transform')!;
    const during = lids.filter(({ at }) => at >= isArcs.at && at <= isOpen.at);
    const last = lids.findLast(({ at }) => at <= isArcs.at)!;
    for (const { is } of [last, ...during]) expect(is).toBe('translate(0, -10px)');
  }
});

it('eyes that end closed for gladness do not open again before that', () => {
  const arcs = reactionTakes(REACTIONS.pride.grow as Reaction, 'thinking', 'pleased').find(
    ({ part }) => part === 'arcs',
  )!;
  expect(arcs.frames.map(({ opacity }) => opacity)).toEqual([0, 1, 1]);
});

it('no lids are shut over eyes that are closed for gladness', () => {
  for (const { name, reaction } of ALL) {
    const lids = reactionTakes(reaction, 'thinking', 'pleased').filter(
      ({ part }) => part === 'lids',
    );
    expect(lids, name).toEqual([]);
  }
});

it('from a mood to itself nothing moves without a reason', () => {
  for (const mood of MOODS) {
    const moving = reactionTakes(null, mood, mood).filter(({ part }) => !isEye(part));
    expect(moving, mood).toEqual([]);
  }
});
const isEye = (part: string) => ['open', 'arcs', 'squeeze'].includes(part);
