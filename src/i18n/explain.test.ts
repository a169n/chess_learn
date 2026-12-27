// @vitest-environment node
// Every sentence the review can say, in every language: each frame with many things to talk
// about, said by and to everybody.
import { describe, expect, test } from 'vitest';
import type { PieceSymbol } from '@/chess';
import type { Frame, Speaker, State, TipId, Why } from '@/review/speech';
import type { Deed } from '@/review/types';
import { LOCALES } from './config';
import { getExplain } from './explain';
import { kazakhLetterProblem, kazakhQuoteProblem } from './kazakhLetters';

const PIECES: PieceSymbol[] = ['q', 'r', 'b', 'n', 'p'];
const STATES: State[] = ['winning', 'better', 'level', 'worse', 'lost'];

const speakers: Speaker[] = [
  { me: 'you', foe: 'opponent', color: 'w', san: 'Xa1', piece: 'n', to: 'c3', takes: false },
  { me: 'opponent', foe: 'you', color: 'b', san: 'Xa1', piece: 'r', to: 'd8', takes: false },
  { me: 'w', foe: 'b', color: 'w', san: 'Xa1', piece: 'p', to: 'e4', takes: true },
  { me: 'b', foe: 'w', color: 'b', san: 'Xa1', piece: 'q', to: 'd4', takes: true },
];

const DEEDS: Deed[] = [
  ...(
    [
      'castles',
      'develops',
      'centre',
      'checks',
      'king-to-centre',
      'connects-rooks',
      'gives-air',
    ] as const
  ).map((kind) => ({ kind })),
  ...PIECES.flatMap((piece): Deed[] => [
    { kind: 'takes', piece, square: 'd5' },
    { kind: 'trades', own: piece, piece },
    { kind: 'trades', own: 'b', piece },
    { kind: 'saves', piece, square: 'd5', how: 'moves' },
    { kind: 'saves', piece, square: 'd5', how: 'defends' },
    { kind: 'saves', piece, square: 'd5', how: 'other' },
    { kind: 'attacks', targets: [{ piece, square: 'd5' }] },
    {
      kind: 'attacks',
      targets: [
        { piece, square: 'd5' },
        { piece: 'p', square: 'e6' },
      ],
    },
    { kind: 'pins', piece, square: 'd5' },
    { kind: 'opens-way', piece, square: 'd5' },
    { kind: 'guards', piece, square: 'd5' },
    { kind: 'presses', piece, square: 'd5' },
    { kind: 'promotes', piece },
    { kind: 'other-promotion', piece },
    { kind: 'frees', piece, from: 1, to: 21 },
  ]),
  { kind: 'takes-back', square: 'd5' },
  { kind: 'answers-check', how: 'king' },
  { kind: 'answers-check', how: 'cover' },
  { kind: 'controls', square: 'd5' },
  { kind: 'pushes-passed', square: 'd5' },
  { kind: 'stops-pawn', square: 'd5' },
  { kind: 'nears-pawn', square: 'd5' },
  { kind: 'rook-to-file', isOpen: true },
  { kind: 'rook-to-file', isOpen: false },
  { kind: 'prevents', san: 'Yb2' },
];

/** The move that is the answer: it must not be in a hint. */
const ANSWER = 'Zh8';

const pieces = <T extends object>(more: T) => PIECES.map((piece) => ({ piece, ...more }));
const orNone = <T extends object>(more: T) => [...pieces(more), { piece: null, ...more }];
const named = <T extends object>(abouts: T[]) => abouts.map((about) => ({ ...about, san: ANSWER }));
const withDeed = (more: object) => DEEDS.map((deed) => ({ deed, ...more }));
const counts = [1, 2, 5];
const inN = <T extends object>(abouts: T[]) =>
  counts.flatMap((n) => abouts.map((a) => ({ ...a, n })));

/** What each list of frames may be given to talk about. */
const ABOUTS: Record<string, object[]> = {
  theory: [{ name: 'Vienna' }, { name: null }],
  allowsMate: inN([{}]),
  missedMate: named(inN([{}])),
  hangs: [...pieces({ square: 'd4', reply: 'Yb2' }), ...pieces({ square: 'c3', reply: 'Yb2' })],
  leaves: pieces({ square: 'd4', reply: 'Yb2' }),
  notSaved: [
    ...pieces({ square: 'd4', line: ['Yb2'] }),
    ...pieces({ square: 'd4', line: ['Yb2', 'Yb3'] }),
  ],
  losesPiece: pieces({ reply: 'Yb2' }),
  walksInto: [
    ...(['q', 'r', 'b', 'n'] as const).flatMap((piece) =>
      [['p'], ['n'], ['b', 'p'], ['n', 'p']].map((by) => ({
        piece,
        square: 'c3',
        by,
        reply: 'Yb2',
      })),
    ),
  ],
  losesNext: pieces({ reply: 'Yb2', then: 'Yb3' }),
  losesToFork: pieces({ reply: 'Yb2', then: 'Yb3' }),
  losesLater: [
    ...orNone({ n: 1, line: ['Yb2'] }),
    ...orNone({ n: 2, line: ['Yb2', 'Ya7', 'Yb3'] }),
    ...orNone({ n: 5, line: ['Yb2'] }),
  ],
  letsThrough: [{ square: 'a6' }],
  losesTime: [...pieces({ square: 'd4', reply: 'Yb2' }), ...pieces({ square: null, reply: 'Yb2' })],
  getsPinned: pieces({ square: 'd4', reply: 'Yb2' }),
  edgeKnight: [2, 3, 4].map((squares) => ({ square: 'a6', squares })),
  missedCapture: named(pieces({})),
  missedWin: named(pieces({ then: 'Yb3' })),
  missedLater: named(inN(orNone({}))),
  missedPromotion: named([{ square: 'a6' }]),
  better: named([...DEEDS.map((deed) => ({ deeds: [deed] })), { deeds: DEEDS.slice(0, 2) }]),
  betterPlain: named([{}]),
  savesFromMate: named([{}]),
  betterToCastle: named([{}]),
  betterToTakeWith: named([...pieces({ isOtherKind: true }), ...pieces({ isOtherKind: false })]),
  small: named([{}]),
  lostAnyway: named([{}]),
  wonAnyway: named([{}]),
  swing: STATES.flatMap((from) => STATES.map((to) => ({ from, to }))),
  aim: named([
    ...withDeed({ next: 'Yb2', isSoon: true }),
    ...withDeed({ next: 'Yb2', isSoon: false }),
  ]),
  answer: [
    ...STATES.flatMap((from) => STATES.map((to) => ({ reply: 'Yb2', takes: null, from, to }))),
    ...PIECES.map((takes) => ({ reply: 'Yb2', takes, from: 'level', to: 'worse' })),
  ],
  aimAfter: named(withDeed({ next: 'Yb2', reply: 'Yb3' })),
  tooSoon: named([{}]),
  doneAny: [...DEEDS.map((deed) => ({ deeds: [deed] })), { deeds: DEEDS.slice(1, 3) }],
  next: withDeed({ next: 'Yb2' }),
  nextAfter: withDeed({ next: 'Yb2', reply: 'Yb3' }),
  state: STATES.map((state) => ({ state })),
  givesAnyway: [true, false].flatMap((isLost) => [
    ...orNone({ got: null, line: ['Yb2'], isLost, isBare: isLost }),
    ...orNone({ got: 'n', line: ['Yb2', 'Yb3'], isLost, isBare: false }),
  ]),
  missedAnyway: named(
    [true, false].flatMap((isLost) => [
      ...pieces({ then: null, isLost, isBare: false }),
      ...pieces({ then: 'Yb3', isLost, isBare: isLost }),
    ]),
  ),
  mating: inN([{}]),
  matingOffer: inN(
    [true, false].flatMap((isForced) => pieces({ reply: 'Yb2', then: 'Yb3', isForced })),
  ),
  mated: inN([{}]),
  hastens: inN([{ was: 7 }]),
  only: STATES.map((state) => ({ state })),
  touchBetter: DEEDS.map((deed) => ({ san: 'Yb2', deeds: [deed] })),
  wonButMissedMate: named(inN([{}])),
  lostAndAllowsMate: inN([{}]),
  'superb.gives': PIECES.flatMap((gives) => [null, ...PIECES].map((got) => ({ gives, got }))),
  'superb.offers': PIECES.map((gives) => ({ gives, got: null })),
  'superb.punishes': inN(PIECES.map((gives) => ({ gives }))),
  'superb.declined': PIECES.map((gives) => ({ gives, reply: 'Yb2' })),
  'superb.mate': inN([{}]),
  'superb.winsBack': [true, false].flatMap((isMore) => pieces({ san: 'Yb2', isMore })),
  'superb.checks': [{ sans: ['Yb2', 'Yb3'] }],
  'superb.keeps': STATES.flatMap((state) => [true, false].map((isBehind) => ({ state, isBehind }))),
  teaser: [{ isError: true }, { isError: false }],
  tryAsGood: [{ best: 'Yb2' }],
  tryGood: [{ best: 'Yb2' }],
  tryWorse: STATES.flatMap((state) => ['Yb2', null].map((reply) => ({ reply, state }))),
};

interface Sentence {
  path: string;
  text: string;
  /** The same as a hint, for a sentence with a better move in it. */
  hint: string | null;
}

/** Every list of frames of a dictionary with its name. */
function listsOf(lang: (typeof LOCALES)[number]): [name: string, frames: Frame[]][] {
  const { superb, done, ...lists } = getExplain(lang);
  return [
    // The rules and the end of the review are no lists of frames.
    ...Object.entries(lists).filter(([, frames]) => Array.isArray(frames)),
    ...Object.entries(done).map(([name, frames]) => [`done.${name}`, frames]),
    ...Object.entries(superb).map(([name, frames]) => [`superb.${name}`, frames]),
  ] as [string, Frame[]][];
}

function aboutsOf(name: string): object[] {
  if (!name.startsWith('done.')) return ABOUTS[name] ?? [{ reply: 'Yb2', san: 'Yb2' }];
  return DEEDS.filter(({ kind }) => name === `done.${kind}`).flatMap((deed) => [
    { ...deed, left: 1 },
    { ...deed, left: 3 },
  ]);
}

function sentences(lang: (typeof LOCALES)[number]): Sentence[] {
  return listsOf(lang).flatMap(([name, frames]) =>
    frames.flatMap((frame, at) =>
      aboutsOf(name).flatMap((about) =>
        speakers.flatMap((speaker): Sentence[] => {
          const text = frame(speaker, about);
          if (text === null) return [];
          const isNamed = 'san' in about && about.san === ANSWER;
          const hint = isNamed ? frame(speaker, { ...about, san: null }) : null;
          return [{ path: `${name}/${at}`, text, hint }];
        }),
      ),
    ),
  );
}

describe.each(LOCALES)('what the review can say (%s)', (lang) => {
  const all = sentences(lang);

  test('every list has at least four frames, and the same number as in English', () => {
    const english = new Map(listsOf('en').map(([name, frames]) => [name, frames.length]));
    for (const [name, frames] of listsOf(lang)) {
      const isTry = name.startsWith('try');
      expect(frames.length, name).toBeGreaterThanOrEqual(isTry ? 3 : 4);
      expect(frames.length, name).toBe(english.get(name));
    }
  });

  test('every frame can be said', () => {
    const said = new Set(all.map(({ path }) => path));
    for (const [name, frames] of listsOf(lang)) {
      frames.forEach((_frame, at) => expect(said).toContain(`${name}/${at}`));
    }
  });

  test('is whole sentences without figures of the chances', () => {
    for (const { path, text, hint } of all) {
      for (const said of [text, hint]) {
        if (said === null) continue;
        // A move or a square may stand first.
        expect(said, path).toMatch(/^(\p{Lu}|[a-h][1-8] |[a-h] ).*[.?!]$/su);
        expect(said, path).not.toMatch(/%|undefined|null|NaN|\[object| {2}|[.,:]{2}| [.,:?]/);
        expect(said.split(/(?<=[.?!]) /).length, path).toBeLessThanOrEqual(3);
      }
    }
  });

  test('raises its voice only for a brilliant move', () => {
    for (const { path, text } of all) {
      if (!path.startsWith('superb.')) expect(text, path).not.toContain('!');
    }
  });

  test('never names the answer in a hint', () => {
    const hints = all.filter(({ hint }) => hint !== null);
    expect(hints.length).toBeGreaterThan(100);
    for (const { path, hint } of hints) expect(hint, path).not.toContain(ANSWER);
  });

  test('two frames of a list are not one sentence', () => {
    for (const [name, frames] of listsOf(lang)) {
      const [about] = aboutsOf(name);
      const said = frames.map((frame) => frame(speakers[0], about)).filter((text) => text !== null);
      expect(new Set(said).size, name).toBe(said.length);
    }
  });
});

test('Kazakh is typed with Kazakh letters, and no ending is glued to a move or a number', () => {
  const words = new Set<string>();
  for (const { path, text, hint } of sentences('kk')) {
    for (const said of [text, hint ?? '']) {
      for (const word of said.replace(/[XYZ][a-h]\d/g, '').split(' ')) words.add(word);
      expect(kazakhQuoteProblem(said), path).toBeNull();
      expect(said, path).not.toMatch(/[a-h][1-8]-?\p{Script=Cyrillic}|\d-?\p{Script=Cyrillic}/u);
    }
  }
  // Every word once: there are thousands of sentences, and few words.
  expect(kazakhLetterProblem([...words].join(' '))).toBeNull();
});

describe.each(LOCALES)('the end of the review (%s)', (lang) => {
  const { sum } = getExplain(lang);

  test('always says why the dearest move was dear', () => {
    const whys: Why[] = [
      ...[null, ...PIECES].flatMap((piece): Why[] => [
        { kind: 'lost', piece },
        { kind: 'missed', piece },
        { kind: 'blow', piece, isSoon: true },
        { kind: 'blow', piece, isSoon: false },
      ]),
      ...counts.flatMap((n): Why[] => [
        { kind: 'mate-allowed', n },
        { kind: 'mate-missed', n },
      ]),
      ...[{ kind: 'opening' } as const, { kind: 'king' } as const, { kind: 'pawns' } as const],
      { kind: 'answer', reply: 'Yb2' },
      ...STATES.map((to): Why => ({ kind: 'turned', to, foe: 'you' })),
    ];
    for (const why of whys) {
      const said = sum.cost('9…\u00A0Xa1', why);
      expect(said).toMatch(/Xa1: .{8,}\.$/);
      expect(said).not.toMatch(/undefined|null|\[object/);
    }
  });

  test('says whose pieces and chances they were', () => {
    for (const say of Object.values(sum.often)) {
      const said = [2, 3].map((n) => say({ n, isMost: n > 2, who: 'you' }));
      expect(new Set(said).size).toBe(2);
      expect(said.join(' ')).not.toMatch(/undefined|null/);
    }
    const left = (who: 'you' | 'opponent') => sum.often.left({ n: 3, isMost: true, who });
    expect(left('you')).not.toBe(left('opponent'));
  });

  test('names the moves that went well, and counts the rest', () => {
    expect(sum.strong(['13. Xa1', '20. Yb2'], 3)).toMatch(/13\. Xa1, 20\. Yb2 .*3/);
    expect(sum.strong(['13. Xa1'], 0)).toContain('13. Xa1.');
  });
});

test('the rules to remember fit two lines of the card', () => {
  for (const lang of LOCALES) {
    for (const [id, tips] of Object.entries(getExplain(lang).tips)) {
      expect(tips.length, id).toBe(getExplain('en').tips[id as TipId].length);
      for (const tip of tips) {
        expect(tip.length, `${lang} ${tip}`).toBeLessThanOrEqual(66);
        expect(tip).toMatch(/[.?]$/);
      }
    }
  }
});
