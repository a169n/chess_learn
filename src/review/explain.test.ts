import { beforeEach, describe, expect, test } from 'vitest';
import { applyMove, LABELS, type Label } from '@/chess';
import { getExplain } from '@/i18n/explain';
import { LOCALES, type Lang } from '@/i18n/config';
import { kazakhLetterProblem } from '@/i18n/kazakhLetters';
import { PIECE_CASES } from '@/i18n/ru/explain';
import { DEFAULT_SETTINGS, updateSettings } from '@/storage';
import { explain, explainTry } from './explain';
import type { Speaker } from './speech';
import type { Deed, MoveReview } from './types';

const START = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';

/** A move by White that was a mistake: Nf3 was better. */
function move(changes: Partial<MoveReview> = {}): MoveReview {
  return {
    ply: 1,
    color: 'w',
    san: 'a3',
    uci: 'a2a3',
    fenBefore: START,
    fenAfter: 'rnbqkbnr/pppppppp/8/8/8/P7/1PPPPPPP/RNBQKBNR b KQkq - 0 1',
    winBefore: 62.4,
    winAfter: 47.6,
    loss: 14.8,
    label: 'mistake',
    accuracy: 50,
    best: { uci: 'g1f3', san: 'Nf3', line: ['Nf3', 'd5'] },
    facts: [{ kind: 'better-move', san: 'Nf3' }],
    deeds: [],
    done: [],
    later: null,
    tooSoon: false,
    answer: null,
    mateIn: null,
    mateBefore: null,
    mateOffer: null,
    gift: null,
    opening: null,
    ...changes,
  };
}

/** The sentence in Latin notation, with the no-break spaces of Russian shown as plain ones. */
function say(lang: Lang, changes: Partial<MoveReview>): string {
  return explain(move(changes), lang, 'latin').replaceAll('\u00A0', ' ');
}

/** For the facts that speak of the piece that has moved: a move of such a piece. */
const movedBy = ([fact]: MoveReview['facts']): Partial<MoveReview> =>
  fact.kind === 'same-piece' || fact.kind === 'too-early'
    ? { san: `${fact.piece.toUpperCase()}a3` }
    : {};

/** Who speaks is of no matter for a sentence without a move or a piece in it. */
const speaker: Speaker = {
  ...{ me: 'b', foe: 'w', color: 'b', san: 'Nf6', piece: 'n', to: 'f6', takes: false },
};

beforeEach(() => updateSettings(DEFAULT_SETTINGS));

describe('what was wrong with a move', () => {
  const cases: [name: string, changes: Partial<MoveReview>, en: string, ru: string][] = [
    [
      'another move was better, and by how much',
      {},
      'White was better, and now the game is level. The better move was Nf3.',
      'Белые стояли лучше, а теперь всё поровну. Лучше было Nf3.',
    ],
    [
      'the same for Black, from 100%',
      { color: 'b', winBefore: 100, winAfter: 71 },
      'Black was winning, and now Black’s lead is not what it was. The better move was Nf3.',
      'Чёрные выигрывали, а теперь перевес у чёрных уже не тот. Лучше было Nf3.',
    ],
    [
      'it allows mate in 1',
      { facts: [{ kind: 'allows-mate', n: 1 }] },
      'Black can now give checkmate in 1 move. Nf3 kept the mate away.',
      'Теперь чёрные могут поставить мат в 1 ход. От мата спасало Nf3.',
    ],
    [
      'it allows mate in 2',
      { color: 'b', facts: [{ kind: 'allows-mate', n: 2 }] },
      'White can now give checkmate in 2 moves. Nf3 kept the mate away.',
      'Теперь белые могут поставить мат в 2 хода. От мата спасало Nf3.',
    ],
    [
      'it misses mate in 1',
      { facts: [{ kind: 'missed-mate', n: 1, san: 'Qxf7#' }] },
      'White had checkmate in 1 move: Qxf7#.',
      'У белых был мат в 1 ход: Qxf7#.',
    ],
    [
      'it misses mate in 5',
      { color: 'b', facts: [{ kind: 'missed-mate', n: 5, san: 'Qh4+' }] },
      'Black had checkmate in 5 moves, starting with Qh4+.',
      'У чёрных был мат в 5 ходов, начиная с Qh4+.',
    ],
    [
      'a piece hangs',
      { facts: [{ kind: 'hangs-piece', piece: 'r', square: 'd4', capturedBy: 'Bxd4' }] },
      'After a3 the rook on d4 is undefended, and Bxd4 wins it. The better move was Nf3.',
      'После a3 ладья d4 остаётся без защиты: Bxd4 — и фигура потеряна. Лучше было Nf3.',
    ],
    [
      'a defended piece is lost',
      { facts: [{ kind: 'loses-material', piece: 'q', after: 'Bxd4' }] },
      'After a3 Black plays Bxd4: White loses the queen and does not get enough for it. The better move was Nf3.',
      'После a3 чёрные отвечают Bxd4: белые теряют ферзя, а взамен получают слишком мало. Лучше было Nf3.',
    ],
    [
      'a capture was missed',
      { facts: [{ kind: 'missed-capture', piece: 'n', san: 'Rxd5' }] },
      'White missed a chance to take the knight: Rxd5 was winning material.',
      'Белые упустили взятие коня: ход Rxd5 выигрывал материал.',
    ],
    [
      'a piece is lost with the second move',
      { facts: [{ kind: 'loses-next', piece: 'r', after: 'Qxg2', then: 'Qxh1+' }] },
      'After a3 Black plays Qxg2 and then takes the rook: Qxh1+. The better move was Nf3.',
      'После a3 чёрные отвечают Qxg2, а следующим ходом забирают ладью: Qxh1+. Лучше было Nf3.',
    ],
    [
      'a piece could have been won in two moves',
      { facts: [{ kind: 'missed-win', piece: 'n', san: 'Qa4+', then: 'Qxg4' }] },
      'White could have won the knight: Qa4+, and then Qxg4.',
      'Белые могли выиграть коня: Qa4+, а затем Qxg4.',
    ],
    [
      'a pawn is lost',
      { facts: [{ kind: 'loses-material', piece: 'p', after: 'Bxe4' }] },
      'After a3 Black plays Bxe4: White loses a pawn. The better move was Nf3.',
      'После a3 чёрные отвечают Bxe4: белые теряют пешку. Лучше было Nf3.',
    ],
    [
      'two facts make two sentences',
      {
        facts: [
          { kind: 'missed-mate', n: 3, san: 'Qg7+' },
          { kind: 'hangs-piece', piece: 'q', square: 'h5', capturedBy: 'Nxh5' },
        ],
      },
      'White had checkmate in 3 moves, starting with Qg7+. After a3 the queen on h5 is undefended, and Nxh5 wins it.',
      'У белых был мат в 3 хода, начиная с Qg7+. После a3 ферзь h5 остаётся без защиты: Nxh5 — и фигура потеряна.',
    ],
    [
      'nothing is known but the numbers',
      { best: null, facts: [] },
      'White was better, and now the game is level.',
      'Белые стояли лучше, а теперь всё поровну.',
    ],
  ];

  test.each(cases)('%s', (_name, changes, en, ru) => {
    // Of an inaccuracy without a reason something else is said: see below.
    const isReason = changes.facts !== undefined && changes.best !== null;
    for (const label of ['inaccuracy', 'mistake', 'blunder', 'missed'] as const) {
      if (label === 'inaccuracy' && !isReason) continue;
      expect(say('en', { ...changes, label })).toBe(en);
      expect(say('ru', { ...changes, label })).toBe(ru);
    }
  });

  test('the right capture with the wrong piece', () => {
    // 6.Qxe4 takes the knight, and dxe4 wins the queen for it.
    const queenTakes: Partial<MoveReview> = {
      san: 'Qxe4',
      uci: 'e2e4',
      fenBefore: 'rnbqk2r/ppp1bppp/8/3pN3/4n3/3P4/PPP1QPPP/RNB1KB1R w KQkq - 2 6',
      fenAfter: 'rnbqk2r/ppp1bppp/8/3pN3/4Q3/3P4/PPP2PPP/RNB1KB1R b KQkq - 0 6',
      label: 'blunder',
      best: { uci: 'd3e4', san: 'dxe4', line: ['dxe4'] },
      facts: [{ kind: 'loses-material', piece: 'q', after: 'dxe4' }],
      deeds: [{ kind: 'other-taker', piece: 'p', isOtherKind: true }],
    };
    expect(say('en', queenTakes)).toBe(
      'After Qxe4 Black plays dxe4: White loses the queen and does not get enough for it. It was better to take with the pawn: dxe4.',
    );
    expect(say('ru', queenTakes)).toBe(
      'После Qxe4 чёрные отвечают dxe4: белые теряют ферзя, а взамен получают слишком мало. Брать лучше было пешкой: dxe4.',
    );
    const noFact = { ...queenTakes, facts: [{ kind: 'better-move' as const, san: 'dxe4' }] };
    expect(say('en', noFact)).toBe('It was better to take with the pawn: dxe4.');
    expect(explain(move(noFact), 'en', 'latin', { hidesBetter: true })).toBe(
      'It was better to take in another way.',
    );
    // The pawn is no «фигура», so the hint names none.
    expect(explain(move(noFact), 'ru', 'latin', { hidesBetter: true })).toBe(
      'Взять здесь лучше было по-другому.',
    );
    const sameKind = {
      deeds: [{ kind: 'other-taker' as const, piece: 'r' as const, isOtherKind: false }],
    };
    expect(say('en', sameKind)).toBe('It was better to take with the other rook: Nf3.');
    expect(say('ru', sameKind)).toBe('Брать лучше было другой ладьёй: Nf3.');
  });

  test('the wrong promotion piece is not the wrong piece to take with', () => {
    const underpromotion: Partial<MoveReview> = {
      san: 'bxa8=N',
      uci: 'b7a8n',
      fenBefore: 'r1bqkb1r/pP1npppp/5n2/8/8/8/PPPP1PPP/RNBQKBNR w KQkq - 1 5',
      fenAfter: 'N1bqkb1r/p2npppp/5n2/8/8/8/PPPP1PPP/RNBQKBNR b KQk - 0 5',
      best: { uci: 'b7a8q', san: 'bxa8=Q', line: ['bxa8=Q'] },
      facts: [{ kind: 'better-move', san: 'bxa8=Q' }],
    };
    expect(say('en', underpromotion)).toBe(
      'White was better, and now the game is level. The better move was bxa8=Q.',
    );
  });

  test('stalemate is named', () => {
    const stalemate: Partial<MoveReview> = {
      fenAfter: '7k/5Q2/6K1/8/8/8/8/8 b - - 1 1',
      label: 'missed',
      best: { uci: 'g5h6', san: 'Kh6', line: ['Kh6'] },
      facts: [{ kind: 'better-move', san: 'Kh6' }],
    };
    expect(say('en', stalemate)).toBe(
      'This is stalemate: Black has no legal move, and the game is a draw. The better move was Kh6.',
    );
    expect(say('ru', stalemate)).toBe(
      'Это пат: у чёрных нет возможных ходов, и партия заканчивается вничью. Лучше было Kh6.',
    );
    expect(say('en', { ...stalemate, facts: [{ kind: 'missed-mate', n: 2, san: 'Kh6' }] })).toBe(
      'This is stalemate: Black has no legal move, and the game is a draw. White had checkmate in 2 moves, starting with Kh6.',
    );
    // A stalemate that saves a lost game is no mistake.
    expect(say('en', { ...stalemate, label: 'best', facts: [] })).toBe(
      'This is stalemate: Black has no legal move, and the game is a draw.',
    );
  });
});

describe('what went wrong, and what the better move does', () => {
  type Facts = MoveReview['facts'];
  const facts: [name: string, facts: Facts, en: string, ru: string][] = [
    [
      'the piece was under attack before',
      [{ kind: 'hangs-piece', piece: 'r', square: 'a8', capturedBy: 'Bxa8', why: 'attacked' }],
      'The rook on a8 was under attack, and a3 does not save it: Bxa8.',
      'Ладья a8 была под ударом, и ход a3 её не спасает: Bxa8.',
    ],
    [
      'the same for a piece with a defender',
      [{ kind: 'loses-material', piece: 'n', after: 'dxe5', attackedOn: 'e5' }],
      'The knight on e5 was under attack, and a3 does not save it: dxe5.',
      'Конь e5 был под ударом, и ход a3 его не спасает: dxe5.',
    ],
    [
      'the same where the opponent has a move to play first',
      [{ kind: 'loses-next', piece: 'q', after: 'Nxc7+', then: 'gxf5', attackedOn: 'f5' }],
      'The queen on f5 was under attack, and a3 does not save it: Nxc7+, and then gxf5.',
      'Ферзь f5 был под ударом, и ход a3 его не спасает: Nxc7+, а затем gxf5.',
    ],
    [
      'a piece is traded, and something else is lost',
      [{ kind: 'loses-material', piece: null, after: 'Qxe3' }],
      'After a3 Black plays Qxe3: White loses material.',
      'После a3 чёрные отвечают Qxe3: белые теряют материал.',
    ],
    [
      'the defender has left',
      [{ kind: 'hangs-piece', piece: 'b', square: 'c4', capturedBy: 'Rxc4', why: 'left' }],
      'After a3 nothing defends the bishop on c4 any more, and Rxc4 wins it.',
      'После a3 слон c4 остаётся без защитника: Rxc4 — и фигура потеряна.',
    ],
    [
      'a fork',
      [{ kind: 'loses-next', piece: 'r', after: 'Nc2+', then: 'Nxa1', isFork: true }],
      'After a3 Black plays Nc2+, a fork, and then takes the rook: Nxa1.',
      'После a3 чёрные отвечают вилкой Nc2+, а следующим ходом забирают ладью: Nxa1.',
    ],
    [
      'a pawn that is lost some moves later',
      [{ kind: 'loses-later', piece: 'p', n: 2, line: ['Nxd3', 'cxd3', 'Nxa5'] }],
      'After a3 Black wins a pawn in 2 moves: Nxd3 cxd3 Nxa5.',
      'После a3 чёрные за 2 хода выигрывают пешку: Nxd3 cxd3 Nxa5.',
    ],
    [
      'at once, and no piece’s worth',
      [{ kind: 'loses-later', piece: null, n: 1, line: ['fxe4'] }],
      'After a3 Black wins material: fxe4.',
      'После a3 чёрные выигрывают материал: fxe4.',
    ],
    [
      'a line that is too long to read is only begun',
      [
        {
          kind: 'loses-later',
          piece: null,
          n: 4,
          line: ['d5', 'e5', 'd4', 'Ne4', 'f5', 'Ng3', 'dxe3'],
        },
      ],
      'After a3 Black wins material in 4 moves, starting with d5.',
      'После a3 чёрные за 4 хода выигрывают материал, начиная с d5.',
    ],
    [
      'a pawn runs',
      [{ kind: 'lets-through', square: 'a4' }],
      'After a3 the pawn on a4 can no longer be stopped without a loss.',
      'После a3 пешку на a4 уже не остановить без потерь.',
    ],
    [
      'the reply attacks the piece that moved',
      [{ kind: 'loses-time', piece: 'n', after: 'd5' }],
      'After a3 Black gains time with d5, which attacks the knight.',
      'После a3 чёрные выигрывают время: d5 с нападением на коня.',
    ],
    [
      'the reply attacks another piece',
      [{ kind: 'loses-time', piece: 'b', square: 'c4', after: 'd5' }],
      'After a3 Black gains time with d5, which attacks the bishop on c4.',
      'После a3 чёрные выигрывают время: d5 с нападением на слона c4.',
    ],
    [
      'the queen is out early',
      [{ kind: 'early-queen', after: 'Nc6' }],
      'The queen came out early: Black gains time with Nc6, which attacks it.',
      'Ферзь вышел рано: чёрные выигрывают время, нападая на него ходом Nc6.',
    ],
    [
      'a line to the king',
      [{ kind: 'opens-king', after: 'Qh4+' }],
      'The move a3 opens a line to White’s own king: Black plays Qh4+.',
      'Ход a3 открывает линию к своему же королю: чёрные отвечают Qh4+.',
    ],
    [
      'castling is lost',
      [{ kind: 'no-castling' }],
      'After a3 White can no longer castle.',
      'После a3 белые больше не могут рокироваться.',
    ],
    [
      'castling is lost to a check',
      [{ kind: 'no-castling', after: 'Qg3+' }],
      'After a3 Black plays Qg3+: the king moves out of check and can no longer castle.',
      'После a3 чёрные отвечают Qg3+: король уходит от шаха и лишается рокировки.',
    ],
    [
      'a pin',
      [{ kind: 'gets-pinned', piece: 'n', square: 'c3', after: 'Bb4' }],
      'After a3 Black plays Bb4, and the knight on c3 is pinned to the king.',
      'После a3 чёрные отвечают Bb4 и связывают коня c3.',
    ],
    [
      'the same piece in the opening',
      [{ kind: 'same-piece', piece: 'b' }],
      'The bishop moves again before all the knights and bishops are out.',
      'Слон ходит ещё раз, хотя вышли ещё не все кони и слоны.',
    ],
    [
      'too early',
      [{ kind: 'too-early', piece: 'r' }],
      'It is early to move the rook: most knights and bishops are still at home.',
      'Ходить ладьёй рано: большинство коней и слонов ещё на исходных местах.',
    ],
    [
      'a pawn on the edge',
      [{ kind: 'edge-pawn' }],
      'A pawn move on the edge neither develops a piece nor takes a place in the centre.',
      'Ход крайней пешкой не развивает фигуру и не занимает центр.',
    ],
    [
      'a knight on the edge',
      [{ kind: 'edge-knight', square: 'h3', squares: 4 }],
      'On the edge a knight controls few squares: only 4 from h3.',
      'На краю доски у коня мало полей: с h3 — только 4.',
    ],
  ];
  const both = (changes: Partial<MoveReview>, options = {}) =>
    (['en', 'ru'] as const).map((lang) =>
      explain(move(changes), lang, 'latin', options).replaceAll('\u00A0', ' '),
    );

  test.each(facts)('%s', (_name, given, en, ru) => {
    expect(both({ facts: given, best: null, ...movedBy(given) })).toEqual([en, ru]);
  });

  test('a chance that was missed, with and without the move', () => {
    const later: Facts = [{ kind: 'missed-later', piece: 'r', n: 3, san: 'f3' }];
    expect(both({ facts: later })).toEqual([
      'White could have won the rook in 3 moves, starting with f3.',
      'Белые могли за 3 хода выиграть ладью, начиная с f3.',
    ]);
    expect(both({ facts: later }, { hidesBetter: true })).toEqual([
      'White could have won the rook in 3 moves.',
      'Белые могли за 3 хода выиграть ладью.',
    ]);
    const queen: Facts = [{ kind: 'missed-promotion', square: 'g5', san: 'h6' }];
    expect(both({ facts: queen })).toEqual([
      'The pawn on g5 could have become a queen: the first move was h6.',
      'Пешка на g5 могла пройти в ферзи: первым ходом было h6.',
    ]);
    expect(both({ facts: queen }, { hidesBetter: true })).toEqual([
      'The pawn on g5 could have become a queen.',
      'Пешка на g5 могла пройти в ферзи.',
    ]);
  });

  const deeds: [deed: Deed, en: string, ru: string][] = [
    [
      { kind: 'saves', piece: 'n', square: 'f5', how: 'moves' },
      'takes the knight out of danger',
      'уводит коня из-под удара',
    ],
    [
      { kind: 'saves', piece: 'p', square: 'e5', how: 'defends' },
      'defends the pawn on e5',
      'защищает пешку e5',
    ],
    [
      { kind: 'saves', piece: 'q', square: 'g5', how: 'other' },
      'saves the queen on g5',
      'спасает ферзя g5',
    ],
    [{ kind: 'takes', piece: 'p', square: 'f7' }, 'takes the pawn on f7', 'берёт пешку f7'],
    [{ kind: 'takes-back', square: 'e4' }, 'takes back on e4', 'отвечает взятием на e4'],
    [{ kind: 'trades', own: 'r', piece: 'r' }, 'trades rooks', 'меняет ладьи'],
    [
      { kind: 'trades', own: 'b', piece: 'n' },
      'trades the bishop for the knight',
      'меняет слона на коня',
    ],
    [
      { kind: 'attacks', targets: [{ piece: 'n', square: 'g5' }] },
      'attacks the knight on g5',
      'нападает на коня g5',
    ],
    [
      {
        kind: 'attacks',
        targets: [
          { piece: 'r', square: 'f7' },
          { piece: 'p', square: 'h6' },
        ],
      },
      'attacks the rook on f7 and the pawn on h6 at once',
      'нападает сразу на ладью f7 и пешку h6',
    ],
    [
      { kind: 'pins', piece: 'n', square: 'c6' },
      'pins the knight on c6 to the king',
      'связывает коня c6',
    ],
    [
      { kind: 'answers-check', how: 'king' },
      'moves the king out of check',
      'уводит короля от шаха',
    ],
    [
      { kind: 'answers-check', how: 'cover' },
      'covers the king from the check',
      'закрывает короля от шаха',
    ],
    [{ kind: 'develops' }, 'develops a piece', 'развивает фигуру'],
    [{ kind: 'centre' }, 'puts a pawn in the centre', 'занимает центр пешкой'],
    [
      { kind: 'controls', square: 'd5' },
      'takes control of d5 with a pawn',
      'берёт пешкой под контроль поле d5',
    ],
    [
      { kind: 'opens-way', piece: 'q', square: 'd1' },
      'opens the way for the queen on d1',
      'открывает дорогу ферзю d1',
    ],
    [
      { kind: 'pushes-passed', square: 'e7' },
      'pushes a passed pawn',
      'двигает вперёд проходную пешку',
    ],
    [
      { kind: 'stops-pawn', square: 'g3' },
      'stops the passed pawn on g3',
      'останавливает проходную пешку g3',
    ],
    [
      { kind: 'nears-pawn', square: 'a4' },
      'brings the king closer to the passed pawn on a4',
      'приближает короля к проходной пешке a4',
    ],
    [
      { kind: 'king-to-centre' },
      'brings the king closer to the centre',
      'ведёт короля ближе к центру',
    ],
    [
      { kind: 'rook-to-file', isOpen: true },
      'puts the rook on an open file',
      'ставит ладью на открытую линию',
    ],
    [
      { kind: 'rook-to-file', isOpen: false },
      'puts the rook on a file free of its own pawns',
      'ставит ладью на линию, где нет своих пешек',
    ],
    [{ kind: 'checks' }, 'gives check', 'даёт шах'],
    [
      { kind: 'frees', piece: 'r', from: 2, to: 5 },
      'gives the rook more room',
      'выводит ладью на простор',
    ],
    [{ kind: 'prevents', san: 'dxe6' }, 'does not allow dxe6', 'не допускает dxe6'],
    [
      { kind: 'other-promotion', piece: 'q' },
      'makes a queen of the pawn',
      'превращает пешку в ферзя',
    ],
  ];

  test.each(deeds.filter(([{ kind }]) => kind !== 'checks'))('%o', (deed, en, ru) => {
    // More room for a piece is only said where the error is a small one.
    const label = deed.kind === 'frees' ? 'inaccuracy' : 'mistake';
    // Named once the answer is shown, and said as a hint before.
    expect(both({ label, deeds: [deed] })).toEqual([
      `Instead, Nf3 ${en}.`,
      `Вместо этого Nf3 ${ru}.`,
    ]);
    expect(both({ label, deeds: [deed] }, { hidesBetter: true })).toEqual([
      `Look for a move that ${en}.`,
      `Поищите ход, который ${ru}.`,
    ]);
  });

  test('two deeds in one sentence, and castling by its name', () => {
    const two: Deed[] = [
      { kind: 'develops' },
      { kind: 'saves', piece: 'p', square: 'e5', how: 'defends' },
    ];
    expect(both({ deeds: two }, { hidesBetter: true })).toEqual([
      'Look for a move that develops a piece and defends the pawn on e5.',
      'Поищите ход, который развивает фигуру и защищает пешку e5.',
    ]);
    const castles = {
      deeds: [{ kind: 'castles' as const }],
      best: { uci: 'e1g1', san: 'O-O', line: ['O-O'] },
    };
    expect(both({ ...castles, facts: [{ kind: 'better-move', san: 'O-O' }] })).toEqual([
      'It was better to castle: O-O.',
      'Лучше была рокировка: O-O.',
    ]);
    expect(
      both({ ...castles, facts: [{ kind: 'better-move', san: 'O-O' }] }, { hidesBetter: true }),
    ).toEqual(['It was better to castle.', 'Лучше была рокировка.']);
  });

  test('beside a fault one deed is said, and none that weighs little', () => {
    const lost: Facts = [{ kind: 'loses-material', piece: 'n', after: 'exd4' }];
    const said = (...deeds: Deed[]) => both({ facts: lost, deeds })[0].split('. ')[1];
    expect(said({ kind: 'develops' }, { kind: 'checks' })).toBe('Instead, Nf3 develops a piece.');
    expect(said({ kind: 'checks' })).toBe('The better move was Nf3.');
  });

  test('while the answer is hidden, a loss is enough, and a habit comes with a hint', () => {
    const hint = { deeds: [{ kind: 'centre' as const }] };
    const hidden = (facts: Facts) => both({ facts, ...hint }, { hidesBetter: true })[0];
    expect(hidden([{ kind: 'loses-material', piece: 'n', after: 'exd4' }])).toBe(
      'After a3 Black plays exd4: White loses the knight and does not get enough for it.',
    );
    expect(hidden([{ kind: 'edge-pawn' }])).toBe(
      'A pawn move on the edge neither develops a piece nor takes a place in the centre. Look for a move that puts a pawn in the centre.',
    );
  });
});

describe('a line under a hidden answer', () => {
  const said = (line: string[], hidesBetter: boolean) =>
    explain(
      move({
        facts: [{ kind: 'loses-later', piece: 'p', n: 2, line }],
        best: { uci: 'd7d5', san: 'Rad8', line: [] },
      }),
      'en',
      'latin',
      { hidesBetter },
    );

  test('is only begun where it has the best move in it', () => {
    const line = ['Nf4', 'Rad8+', 'Nxh5'];
    expect(said(line, true)).toBe('After a3 Black wins a pawn in 2 moves, starting with Nf4.');
    expect(said(line, false)).toContain('in 2 moves: Nf4 Rad8+ Nxh5.');
  });

  test('is whole otherwise, also where the opponent has a move of that name', () => {
    expect(said(['Nf4', 'Kg7', 'Nxh5'], true)).toContain('in 2 moves: Nf4 Kg7 Nxh5.');
    expect(said(['Rad8', 'Kg7', 'Nxh5'], true)).toContain('in 2 moves: Rad8 Kg7 Nxh5.');
  });
});

describe('moves that were fine say what they do', () => {
  const develops: Partial<MoveReview> = {
    ...{ san: 'Nf3', uci: 'g1f3', label: 'best', done: [{ kind: 'develops' }] },
  };
  const mate = (n: number, san: string) => [{ kind: 'missed-mate' as const, n, san }];
  const cases: [name: string, changes: Partial<MoveReview>, en: string, ru: string][] = [
    ['theory', { label: 'theory' }, 'A known opening move.', 'Известный дебютный ход.'],
    [
      'theory, where the opening gets its name',
      { label: 'theory', opening: 'Vienna Game' },
      'A known opening: Vienna Game.',
      'Известный дебют: Vienna Game.',
    ],
    ['forced', { label: 'forced' }, 'This was the only legal move.', 'Других ходов здесь не было.'],
    ['a deed', develops, 'The knight comes out to f3.', 'Конь выходит на f3.'],
    [
      'the same of an excellent and a good move, without a word of the best one',
      { ...develops, label: 'excellent' },
      'The knight comes out to f3.',
      'Конь выходит на f3.',
    ],
    [
      'strong: what it does, and that nothing else did',
      { ...develops, label: 'strong' },
      'The knight comes out to f3. Every other move was clearly worse.',
      'Конь выходит на f3. Все остальные ходы заметно слабее.',
    ],
    [
      'nothing is done at once, but the line goes on',
      {
        label: 'best',
        later: { san: 'Bb2', deed: { kind: 'develops' }, isSoon: true, reply: null },
      },
      'A follow-up is ready: Bb2 develops a piece.',
      'Продолжение уже готово: Bb2 развивает фигуру.',
    ],
    [
      'nothing at all',
      { label: 'best' },
      'A calm move: White is better, as before.',
      'Спокойный ход: белые стоят лучше, как и раньше.',
    ],
    [
      'it leads to mate',
      { label: 'best', winBefore: 100, winAfter: 100, mateIn: 3 },
      'Checkmate can no longer be stopped: at most 3 moves more.',
      'Мата уже не избежать: осталось не больше чем 3 хода.',
    ],
    [
      'mated all the same',
      { label: 'best', winBefore: 0, winAfter: 0, mateIn: -2, mateBefore: -2 },
      'Checkmate can no longer be avoided.',
      'Мата уже не избежать.',
    ],
    [
      'played on in a dead draw',
      { label: 'best', best: null },
      'This move changes nothing: neither side has enough pieces left to give checkmate.',
      'Этот ход ничего не меняет: ни у одной из сторон уже не хватает фигур, чтобы поставить мат.',
    ],
    [
      'labelled good, though there was a mate',
      { label: 'good', winBefore: 100, winAfter: 97, facts: mate(2, 'Qg7+') },
      'White is still winning, but there was checkmate in 2 moves, starting with Qg7+.',
      'Белые по-прежнему выигрывают, но был мат в 2 хода, начиная с Qg7+.',
    ],
    [
      'the same for Black, with a mate in 1',
      { color: 'b', label: 'good', winBefore: 100, winAfter: 97, facts: mate(1, 'Qxf2#') },
      'Black is still winning, but there was checkmate in 1 move: Qxf2#.',
      'Чёрные по-прежнему выигрывают, но был мат в 1 ход: Qxf2#.',
    ],
    [
      'labelled good, though it walks into a mate: the game was lost',
      { label: 'good', winBefore: 2.5, winAfter: 0, facts: [{ kind: 'allows-mate', n: 1 }] },
      'White was already losing, and now Black can give checkmate in 1 move.',
      'Позиция белых уже была проиграна, а теперь чёрные могут поставить мат в 1 ход.',
    ],
    [
      'good, though a piece could be taken',
      {
        ...{ ...develops, label: 'good' },
        facts: [{ kind: 'missed-capture', piece: 'n', san: 'Rxd5' }],
      },
      'The knight comes out to f3. White missed a chance to take the knight: Rxd5 was winning material.',
      'Конь выходит на f3. Белые упустили взятие коня: ход Rxd5 выигрывал материал.',
    ],
    [
      'good, and what it gives up is not held against it',
      {
        ...{ ...develops, label: 'good' },
        facts: [{ kind: 'hangs-piece', piece: 'r', square: 'd4', capturedBy: 'Bxd4' }],
      },
      'The knight comes out to f3.',
      'Конь выходит на f3.',
    ],
    [
      'checkmate',
      { label: 'strong', san: 'Qxf7#' },
      'Checkmate: the game is over.',
      'Мат: партия окончена.',
    ],
  ];

  test.each(cases)('%s', (_name, changes, en, ru) => {
    expect(say('en', changes)).toBe(en);
    expect(say('ru', changes)).toBe(ru);
  });

  test('every deed of a played move has its own sentences', () => {
    const done: Deed[] = [
      ...[{ kind: 'castles' }, { kind: 'develops' }, { kind: 'centre' }, { kind: 'checks' }],
      ...[{ kind: 'king-to-centre' }, { kind: 'connects-rooks' }, { kind: 'gives-air' }],
      { kind: 'takes', piece: 'n', square: 'd5' },
      { kind: 'takes-back', square: 'd5' },
      { kind: 'trades', own: 'b', piece: 'n' },
      { kind: 'saves', piece: 'n', square: 'g1', how: 'moves' },
      { kind: 'attacks', targets: [{ piece: 'q', square: 'd8' }] },
      { kind: 'pins', piece: 'n', square: 'c6' },
      { kind: 'answers-check', how: 'cover' },
      { kind: 'controls', square: 'd5' },
      { kind: 'opens-way', piece: 'b', square: 'f1' },
      { kind: 'pushes-passed', square: 'e6' },
      { kind: 'nears-pawn', square: 'e6' },
      { kind: 'rook-to-file', isOpen: true },
      { kind: 'frees', piece: 'n', from: 2, to: 6 },
      { kind: 'promotes', piece: 'q' },
      { kind: 'guards', piece: 'p', square: 'e4' },
      { kind: 'presses', piece: 'p', square: 'e5' },
    ] as Deed[];
    const plainly = say('en', { label: 'best' });
    for (const deed of done) {
      const said = say('en', { ...develops, done: [deed] });
      expect(said, deed.kind).not.toBe(plainly);
      expect(said).toMatch(/^\p{Lu}.*\.$/u);
    }
    expect(Object.keys(getExplain('en').done).sort()).toEqual(done.map(({ kind }) => kind).sort());
  });
});

describe('a move that loses a piece without being called an error', () => {
  const decided = { label: 'good' as const, winBefore: 4, winAfter: 1 };
  const queen: MoveReview['facts'] = [{ kind: 'loses-material', piece: 'q', after: 'Qxe3' }];

  test('says so first, and that it was lost or is won anyway', () => {
    const done: Deed[] = [{ kind: 'develops' }];
    expect(say('en', { ...decided, facts: queen, done })).toBe(
      'This gives away the queen: Qxe3. The game was lost before.',
    );
    expect(say('ru', { ...decided, facts: queen, done })).toBe(
      'Это отдаёт ферзя: Qxe3. Партия и так была проиграна.',
    );
    expect(say('en', { ...decided, winBefore: 99, winAfter: 96, facts: queen })).toBe(
      'This gives away the queen: Qxe3. The lead is still huge.',
    );
  });

  test('or that the queen could be taken', () => {
    const facts: MoveReview['facts'] = [{ kind: 'missed-capture', piece: 'q', san: 'Nxe4' }];
    expect(say('en', { ...decided, facts })).toBe(
      'The queen could be taken: Nxe4. The game was lost already, but this is always worth a look.',
    );
  });
});

describe('a mate that is coming', () => {
  const mated = (mateIn: number, mateBefore: number | null) =>
    say('en', { label: 'best', winBefore: 1, winAfter: 0, mateIn, mateBefore });

  test('is only called unavoidable where it was coming before', () => {
    expect(mated(-4, -5)).toBe('Checkmate can no longer be avoided.');
    expect(mated(-4, null)).toBe('Black can now give checkmate in 4 moves.');
    expect(mated(-1, -6)).toBe('The mate has come closer: 1 move now, where 6 were possible.');
  });

  test('by a piece that is given up for it', () => {
    const mateOffer = { piece: 'q', reply: 'Nxb8', then: 'Rd8#', isForced: true } as const;
    const offers = { label: 'best', winBefore: 100, winAfter: 100, mateIn: 1, mateOffer } as const;
    expect(say('en', offers)).toBe(
      'The queen is given, and it has to be taken: Nxb8 is met by Rd8#, mate.',
    );
    expect(say('ru', offers)).toBe('Ферзь отдан, и взять его придётся: на Nxb8 следует Rd8# мат.');
  });
});

describe('an error without a reason', () => {
  test('names the strong answer before the better move', () => {
    const answer = { san: 'Rxe7+', takes: 'n' as const };
    expect(say('en', { label: 'blunder', winBefore: 50, winAfter: 10, answer })).toBe(
      'There is Rxe7+ against it, and the game turns Black’s way. The better move was Nf3.',
    );
  });

  test('says that the move was right and came too early', () => {
    const tooSoon = { label: 'inaccuracy', tooSoon: true } as const;
    expect(say('en', tooSoon)).toBe('a3 is the right idea, but first Nf3.');
    expect(explain(move(tooSoon), 'ru', 'latin', { hidesBetter: true })).toBe(
      'Мысль верная, но сначала нужен другой ход.',
    );
  });

  test('names the answer that a later move needs', () => {
    const later: MoveReview['later'] = {
      ...{ san: 'Bg5', deed: { kind: 'develops' }, isSoon: true, reply: 'Nf6' },
    };
    expect(say('en', { label: 'inaccuracy', later })).toBe(
      'A small inaccuracy, no more. Better was Nf3: if Nf6, then Bg5 develops a piece.',
    );
  });

  test('is called small where it is small', () => {
    expect(say('en', { label: 'inaccuracy' })).toBe(
      'A small inaccuracy: both moves can be played, and Nf3 is a little more exact.',
    );
    expect(say('ru', { label: 'inaccuracy' })).toBe(
      'Небольшая неточность: играть можно и так, и так, но Nf3 чуть точнее.',
    );
  });

  test('says what the best line does later on', () => {
    const later: MoveReview['later'] = {
      san: 'O-O',
      deed: { kind: 'castles' },
      isSoon: true,
      reply: null,
    };
    expect(say('en', { label: 'inaccuracy', later })).toBe(
      'A small inaccuracy, no more. The idea of Nf3: next comes O-O, which brings the king to safety.',
    );
    const hidden = explain(move({ label: 'inaccuracy', later }), 'en', 'latin', {
      hidesBetter: true,
    });
    expect(hidden).toBe(
      'A small inaccuracy, no more. The better move has a follow-up, one that brings the king to safety.',
    );
  });

  test('changes little in a game that is decided', () => {
    expect(say('en', { winBefore: 9, winAfter: 1, label: 'inaccuracy' })).toBe(
      'The position was lost already, so this changes little. The engine would try Nf3.',
    );
    expect(say('ru', { winBefore: 99, winAfter: 88, label: 'mistake' })).toBe(
      'Белые всё равно выигрывают, так что это мало что меняет. Проще было Nf3.',
    );
  });
});

describe('a brilliant move', () => {
  const gift = (gain: NonNullable<MoveReview['gift']>['gain']): Partial<MoveReview> => ({
    ...{ san: 'Rxd7', uci: 'd1d7', label: 'superb' },
    gift: { gives: 'r', got: 'n', isTaken: true, gain },
  });

  test('says what was given up and what comes of it', () => {
    expect(say('en', gift({ kind: 'mate', n: 4 }))).toBe(
      'A brilliant move! White gives up the rook for a knight. Whatever comes now, it is checkmate in 4 moves at the latest.',
    );
    expect(say('ru', gift({ kind: 'winsBack', san: 'Bxe7', piece: 'q', isMore: true }))).toBe(
      'Бриллиантовый ход! Белые отдают ладью за коня. Затем Bxe7 забирает ферзя, и возвращается больше, чем было отдано.',
    );
    expect(say('en', gift({ kind: 'keeps', isBehind: false }))).toContain(
      'And it works: the game is level.',
    );
    expect(say('en', gift({ kind: 'keeps', isBehind: false }))).not.toContain('Fewer');
    expect(say('en', gift({ kind: 'promotes', san: 'a8=Q' }))).toContain('a8=Q');
    expect(say('en', gift({ kind: 'checks', sans: ['Bb5+', 'Qe8+'] }))).toContain('Bb5+, Qe8+');
  });

  test('that nobody has to take is not told as if it were taken', () => {
    const offered = (gain: NonNullable<MoveReview['gift']>['gain']) =>
      say('en', {
        ...gift(gain),
        ...{ san: 'Nxe5', uci: 'f3e5', gift: { gives: 'q', got: 'p', isTaken: false, gain } },
      });
    expect(offered({ kind: 'punishes', n: 2 })).toBe(
      'A brilliant move! Nxe5 leaves the queen to be taken. Whoever takes the queen gets checkmate in 2 moves.',
    );
    expect(offered({ kind: 'declined', reply: 'dxe5' })).toBe(
      'A brilliant move! Nxe5 leaves the queen to be taken. But taking the queen does not pay: the best answer is dxe5.',
    );
  });

  test.each(LOCALES)(
    'is called by the word that people look for, whatever the frame (%s)',
    (lang) => {
      const word = { en: /brilliant/i, ru: /бриллиантовый ход/i, kk: /бриллиант жүріс/i }[lang];
      const { gives, offers } = getExplain(lang).superb;
      for (const frame of [...gives, ...offers]) {
        for (const got of ['n', null] as const) {
          expect(frame({ ...speaker, me: 'you', foe: 'opponent' }, { gives: 'b', got })).toMatch(
            word,
          );
        }
      }
    },
  );
});

describe('the learner is spoken to', () => {
  const hangs: MoveReview['facts'] = [
    { kind: 'missed-capture', piece: 'n', san: 'Rxd5' },
    { kind: 'loses-material', piece: 'q', after: 'Bxd4' },
  ];
  const to = (lang: Lang, learner: 'w' | 'b') =>
    explain(move({ facts: hangs }), lang, 'latin', { learner }).replaceAll('\u00A0', ' ');

  test('as «you», and the other side is the opponent', () => {
    expect(to('en', 'w')).toBe(
      'You missed a chance to take the knight: Rxd5 was winning material. After a3 the opponent plays Bxd4: you lose the queen and do not get enough for it.',
    );
    expect(to('en', 'b')).toContain(
      'After a3 you play Bxd4: the opponent loses the queen and does',
    );
    expect(to('ru', 'w')).toBe(
      'Вы упустили взятие коня: ход Rxd5 выигрывал материал. После a3 соперник отвечает Bxd4: вы теряете ферзя, а взамен получаете слишком мало.',
    );
    expect(to('ru', 'b')).toContain('Соперник упустил взятие коня');
    expect(to('kk', 'w')).toContain('Сіз қара атты алмай қалдыңыз');
    expect(to('kk', 'b')).toContain('қарсылас ақ уәзірден айырылады');
  });
});

describe('the words', () => {
  test('mate in N takes the right form of «ход»', () => {
    const t = getExplain('ru');
    const forms = [1, 2, 4, 5, 11, 12, 21, 22, 25].map((n) => t.allowsMate[0](speaker, { n })!);
    expect(forms.map((text) => text.replace(/^.*мат в[ \u00A0]/, ''))).toEqual([
      '1\u00A0ход.',
      '2\u00A0хода.',
      '4\u00A0хода.',
      '5\u00A0ходов.',
      '11\u00A0ходов.',
      '12\u00A0ходов.',
      '21\u00A0ход.',
      '22\u00A0хода.',
      '25\u00A0ходов.',
    ]);
  });

  test('the case forms of the pieces', () => {
    expect(PIECE_CASES).toEqual({
      k: {
        nominative: 'король',
        genitive: 'короля',
        dative: 'королю',
        accusative: 'короля',
        instrumental: 'королём',
      },
      q: {
        nominative: 'ферзь',
        genitive: 'ферзя',
        dative: 'ферзю',
        accusative: 'ферзя',
        instrumental: 'ферзём',
      },
      r: {
        nominative: 'ладья',
        genitive: 'ладьи',
        dative: 'ладье',
        accusative: 'ладью',
        instrumental: 'ладьёй',
      },
      b: {
        nominative: 'слон',
        genitive: 'слона',
        dative: 'слону',
        accusative: 'слона',
        instrumental: 'слоном',
      },
      n: {
        nominative: 'конь',
        genitive: 'коня',
        dative: 'коню',
        accusative: 'коня',
        instrumental: 'конём',
      },
      p: {
        nominative: 'пешка',
        genitive: 'пешки',
        dative: 'пешке',
        accusative: 'пешку',
        instrumental: 'пешкой',
      },
    });
  });

  test('a pawn that is taken is not called lost: it may be won back', () => {
    const fact = { kind: 'hangs-piece', piece: 'p', square: 'd7', capturedBy: 'Qxd7' } as const;
    expect(say('ru', { facts: [fact] })).toContain('без защиты: Qxd7.');
  });

  test('every piece that can be taken is named in both languages', () => {
    const taken = (lang: Lang, piece: 'p' | 'n' | 'b' | 'r' | 'q') =>
      say(lang, { facts: [{ kind: 'missed-capture', piece, san: 'Rxd5' }] });
    for (const [piece, en, ru] of [
      ['p', 'a pawn', 'взятие пешки'],
      ['n', 'the knight', 'взятие коня'],
      ['b', 'the bishop', 'взятие слона'],
      ['r', 'the rook', 'взятие ладьи'],
      ['q', 'the queen', 'взятие ферзя'],
    ] as const) {
      expect(taken('en', piece)).toContain(en);
      expect(taken('ru', piece)).toContain(ru);
    }
  });

  test('the better move is not named where the learner is to look for it', () => {
    const hidden = (lang: Lang, facts: MoveReview['facts']) =>
      explain(move({ facts }), lang, 'latin', { hidesBetter: true }).replaceAll('\u00A0', ' ');
    expect(hidden('en', [{ kind: 'better-move', san: 'Nf3' }])).toBe(
      'White was better, and now the game is level. There was a better move: try to find it.',
    );
    expect(hidden('ru', [{ kind: 'better-move', san: 'Nf3' }])).toBe(
      'Белые стояли лучше, а теперь всё поровну. Был ход лучше: попробуйте его найти.',
    );
    expect(hidden('en', [{ kind: 'allows-mate', n: 1 }])).toBe(
      'Black can now give checkmate in 1 move.',
    );
    expect(hidden('ru', [{ kind: 'missed-mate', n: 3, san: 'Qg7+' }])).toBe(
      'У белых был мат в 3 хода.',
    );
    expect(hidden('ru', [{ kind: 'missed-capture', piece: 'n', san: 'Rxd5' }])).toBe(
      'Белые упустили взятие коня.',
    );
    expect(hidden('en', [{ kind: 'missed-win', piece: 'n', san: 'Qa4+', then: 'Qxg4' }])).toBe(
      'White could have won the knight.',
    );
  });

  test('moves are written in the reader’s notation', () => {
    const better = (lang: Lang) => explain(move(), lang).split('. ')[1];
    expect(better('en')).toBe('The better move was ♘f3.');
    updateSettings({ notation: 'latin' });
    expect(better('en')).toBe('The better move was Nf3.');
    updateSettings({ notation: 'russian' });
    expect(better('ru')).toBe('Лучше было Кf3.');
    // A component passes the setting it is drawn with.
    expect(explain(move(), 'ru', 'figurine')).toContain('♘f3');
  });

  test.each(LOCALES)('every label has one or two sentences (%s)', (lang) => {
    for (const label of Object.keys(LABELS) as Label[]) {
      const text = explain(move({ label }), lang);
      expect(text).toMatch(/^\p{Lu}.*\.$/u);
      expect(text.split(/(?<=\.) /).length).toBeLessThanOrEqual(2);
      // No one-letter word may be left at the end of a line.
      if (lang === 'ru') expect(text).not.toMatch(/(?<![а-яё])[вксоуиа] /i);
    }
  });
});

describe('what came of a move that was tried instead', () => {
  const tried = (
    san: string,
    changes: { accepted: boolean; isBest?: boolean; winAfter: number; reply?: string },
  ) =>
    // The languages whose sentences stand below.
    (['en', 'ru'] as const).map((lang) =>
      explainTry(
        move(),
        {
          move: applyMove(START, san)!,
          isBest: false,
          score: null,
          reply: null,
          loss: 62.4 - changes.winAfter,
          ...changes,
        },
        lang,
        'latin',
      ).replaceAll('\u00A0', ' '),
    );

  test('the best move', () => {
    expect(tried('Nf3', { accepted: true, isBest: true, winAfter: 62.4 })).toEqual([
      'That is it: Nf3 is what the engine plays, too.',
      'Точно: Nf3 играет и движок.',
    ]);
  });

  test('a move that is as good, also when the engine likes it a little more', () => {
    const words = [
      'The engine chose Nf3, but d4 is no worse.',
      'Движок выбрал Nf3, но d4 не хуже.',
    ];
    expect(tried('d4', { accepted: true, winAfter: 62 })).toEqual(words);
    expect(tried('d4', { accepted: true, winAfter: 64 })).toEqual(words);
  });

  test('a move that is a little worse', () => {
    expect(tried('d4', { accepted: true, winAfter: 59.4 })).toEqual([
      'd4 does the job. The engine would choose Nf3, but the difference is small.',
      'd4 справляется. Движок сыграл бы Nf3, но разница невелика.',
    ]);
  });

  test('a move that is not good enough does not give the best one away', () => {
    expect(tried('h4', { accepted: false, winAfter: 50.2, reply: 'd5' })).toEqual([
      'Look at the answer to h4: d5. Then the game is level.',
      'Посмотрите на ответ: на h4 есть d5. Тогда игра равная.',
    ]);
    for (const text of tried('h4', { accepted: false, winAfter: 50.2 })) {
      expect(text).not.toContain('Nf3');
    }
  });

  test('checkmate', () => {
    const mated = applyMove('6k1/5ppp/8/8/8/8/8/R5K1 w - - 0 1', 'Ra8#')!;
    expect(
      explainTry(
        move(),
        {
          move: mated,
          accepted: true,
          isBest: false,
          winAfter: 100,
          score: null,
          reply: null,
          loss: -38,
        },
        'en',
        'latin',
      ),
    ).toBe('The last word: Ra8#, checkmate.');
  });
});

describe('in Kazakh', () => {
  type Facts = MoveReview['facts'];
  const kk = (changes: Partial<MoveReview>, options = {}) =>
    explain(move(changes), 'kk', 'latin', options).replaceAll('\u00A0', ' ');

  const facts: [facts: Facts, said: string][] = [
    [[{ kind: 'allows-mate', n: 1 }], 'Енді қаралар 1 жүрісте мат қоя алады.'],
    [[{ kind: 'missed-mate', n: 1, san: 'Qxf7#' }], 'Ақтар 1 жүрісте мат қоя алатын еді: Qxf7#.'],
    [
      [{ kind: 'missed-mate', n: 3, san: 'Qg7+' }],
      'Ақтар 3 жүрісте мат қоя алатын еді: бірінші жүріс — Qg7+.',
    ],
    [
      [{ kind: 'hangs-piece', piece: 'r', square: 'd4', capturedBy: 'Bxd4' }],
      'a3 жүрісінен кейін d4 турасы қорғаусыз қалады: қаралар оны Bxd4 жүрісімен алады.',
    ],
    [
      [{ kind: 'hangs-piece', piece: 'n', square: 'e5', capturedBy: 'Rxe5' }],
      'a3 жүрісінен кейін e5 шаршысындағы ат қорғаусыз қалады: қаралар оны Rxe5 жүрісімен алады.',
    ],
    [
      [{ kind: 'hangs-piece', piece: 'r', square: 'a8', capturedBy: 'Bxa8', why: 'attacked' }],
      'a8 турасы шабуыл астында еді, a3 жүрісі оны құтқармайды: қаралар оны Bxa8 жүрісімен алады.',
    ],
    [
      [{ kind: 'hangs-piece', piece: 'b', square: 'c4', capturedBy: 'Rxc4', why: 'left' }],
      'a3 жүрісінен кейін c4 пілі қорғаушысынан айырылады: қаралар оны Rxc4 жүрісімен алады.',
    ],
    [
      [{ kind: 'loses-material', piece: 'q', after: 'Bxd4' }],
      'a3 жүрісінен кейін қаралардың жауабы — Bxd4: ақтар ақ уәзірден айырылады, орнына аз алады.',
    ],
    [
      [{ kind: 'loses-material', piece: 'p', after: 'Bxe4' }],
      'a3 жүрісінен кейін қаралардың жауабы — Bxe4: ақтар сарбаздан айырылады.',
    ],
    [
      [{ kind: 'loses-material', piece: 'n', after: 'dxe5', attackedOn: 'e5' }],
      'e5 шаршысындағы ат шабуыл астында еді, a3 жүрісі оны құтқармайды: қаралар оны dxe5 жүрісімен алады.',
    ],
    [
      [{ kind: 'loses-next', piece: 'r', after: 'Qxg2', then: 'Qxh1+' }],
      'a3 жүрісінен кейін қаралар алдымен Qxg2, содан кейін Qxh1+ жүрісімен ақ тураны алады.',
    ],
    [
      [{ kind: 'loses-next', piece: 'r', after: 'Nc2+', then: 'Nxa1', isFork: true }],
      'a3 жүрісінен кейін қаралар Nc2+ жүрісімен шанышқы жасап, келесі жүрісте ақ тураны алады: Nxa1.',
    ],
    [
      [{ kind: 'loses-later', piece: 'p', n: 2, line: ['Nxd3', 'cxd3', 'Nxa5'] }],
      'a3 жүрісінен кейін қаралар 2 жүрісте сарбаз ұтады: Nxd3 cxd3 Nxa5.',
    ],
    [
      [{ kind: 'loses-later', piece: 'n', n: 1, line: ['fxe4'] }],
      'a3 жүрісінен кейін қаралар ақ атты ұтады: fxe4.',
    ],
    [
      [{ kind: 'loses-later', piece: null, n: 4, line: ['d5', 'e5', 'd4', 'Ne4', 'f5', 'Ng3'] }],
      'a3 жүрісінен кейін қаралар 4 жүрісте материал ұтады: бірінші жүріс — d5.',
    ],
    [
      [{ kind: 'lets-through', square: 'a4' }],
      'a3 жүрісінен кейін a4 сарбазын шығынсыз тоқтату енді мүмкін емес.',
    ],
    [
      [{ kind: 'missed-capture', piece: 'n', san: 'Rxd5' }],
      'Ақтар қара атты алмай қалды: Rxd5 жүрісі материал ұтатын еді.',
    ],
    [
      [{ kind: 'missed-capture', piece: 'p', san: 'Rxd5' }],
      'Ақтар қара сарбазды алмай қалды: Rxd5.',
    ],
    [
      [{ kind: 'missed-win', piece: 'n', san: 'Qa4+', then: 'Qxg4' }],
      'Ақтар қара атты ұта алатын еді: алдымен Qa4+, содан кейін Qxg4.',
    ],
    [
      [{ kind: 'missed-later', piece: 'r', n: 3, san: 'f3' }],
      'Ақтар 3 жүрісте қара тураны ұта алатын еді: бірінші жүріс — f3.',
    ],
    [
      [{ kind: 'missed-later', piece: null, n: 1, san: 'f3' }],
      'Ақтар материал ұта алатын еді: f3.',
    ],
    [
      [{ kind: 'missed-promotion', square: 'g5', san: 'h6' }],
      'g5 сарбазы уәзірге айнала алатын еді: бірінші жүріс — h6.',
    ],
    [
      [{ kind: 'loses-time', piece: 'n', after: 'd5' }],
      'a3 жүрісінен кейін қаралар d5 жүрісімен ақ атқа шабуыл жасап, уақыт ұтады.',
    ],
    [
      [{ kind: 'loses-time', piece: 'b', square: 'c4', after: 'd5' }],
      'a3 жүрісінен кейін қаралар d5 жүрісімен c4 піліне шабуыл жасап, уақыт ұтады.',
    ],
    [
      [{ kind: 'early-queen', after: 'Nc6' }],
      'Уәзір ерте шықты: қаралар Nc6 жүрісімен оған шабуыл жасап, уақыт ұтады.',
    ],
    [
      [{ kind: 'opens-king', after: 'Qh4+' }],
      'a3 жүрісі ақтардың өз патшасына жол ашады: қаралар Qh4+ жүрісімен шах береді.',
    ],
    [[{ kind: 'no-castling' }], 'a3 жүрісінен кейін ақтар енді рокировка жасай алмайды.'],
    [
      [{ kind: 'no-castling', after: 'Qg3+' }],
      'a3 жүрісінен кейін қаралар Qg3+ жүрісімен шах береді: патша шахтан қашып, рокировка жасай алмай қалады.',
    ],
    [
      [{ kind: 'gets-pinned', piece: 'n', square: 'c3', after: 'Bb4' }],
      'a3 жүрісінен кейін қаралар Bb4 жүрісімен c3 шаршысындағы атты байлайды: оның артында патша тұр.',
    ],
    [
      [{ kind: 'same-piece', piece: 'b' }],
      'Аттар мен пілдердің бәрі шықпай тұрып, сол піл қайта жүрді.',
    ],
    [
      [{ kind: 'too-early', piece: 'r' }],
      'Турамен жүруге әлі ерте: аттар мен пілдердің көбі орнынан шыққан жоқ.',
    ],
    [
      [{ kind: 'edge-pawn' }],
      'Шеткі сарбаздың жүрісі тасты өрістетпейді, орталықтан да орын алмайды.',
    ],
    [
      [{ kind: 'edge-knight', square: 'h3', squares: 4 }],
      'Тақтаның шетінде ат аз шаршыны бақылайды: h3 шаршысынан — 4 шаршыны ғана.',
    ],
  ];

  test.each(facts)('%j', (given, said) => {
    expect(kk({ facts: given, best: null, ...movedBy(given) })).toBe(said);
  });

  test('a better move, named and to be looked for', () => {
    expect(kk({})).toBe(
      'Ақтардың позициясы жақсырақ еді, енді күш тең. Бұдан Nf3 жүрісі жақсы еді.',
    );
    expect(kk({}, { hidesBetter: true })).toBe(
      'Ақтардың позициясы жақсырақ еді, енді күш тең. Бұдан жақсы жүріс бар еді: соны өзіңіз тауып көріңіз.',
    );
  });

  test('a chance that was missed is told without the move while that is hidden', () => {
    const hidden = (...given: Facts) => kk({ facts: given }, { hidesBetter: true });
    expect(hidden({ kind: 'missed-mate', n: 3, san: 'Qg7+' })).toBe(
      'Ақтар 3 жүрісте мат қоя алатын еді.',
    );
    expect(hidden({ kind: 'missed-win', piece: 'n', san: 'Qa4+', then: 'Qxg4' })).toBe(
      'Ақтар қара атты ұта алатын еді.',
    );
    expect(hidden({ kind: 'missed-capture', piece: 'q', san: 'Rxd5' })).toBe(
      'Ақтар қара уәзірді алмай қалды.',
    );
    expect(hidden({ kind: 'missed-later', piece: 'r', n: 3, san: 'f3' })).toBe(
      'Ақтар 3 жүрісте қара тураны ұта алатын еді.',
    );
    expect(hidden({ kind: 'missed-promotion', square: 'g5', san: 'h6' })).toBe(
      'g5 сарбазы уәзірге айнала алатын еді.',
    );
  });

  const deeds: [deed: Deed, said: string][] = [
    [
      { kind: 'saves', piece: 'n', square: 'f5', how: 'moves' },
      'шабуыл астындағы атты алып кетеді',
    ],
    [{ kind: 'saves', piece: 'p', square: 'e5', how: 'defends' }, 'e5 сарбазын қорғайды'],
    [{ kind: 'saves', piece: 'q', square: 'g5', how: 'other' }, 'g5 уәзірін құтқарады'],
    [{ kind: 'takes', piece: 'p', square: 'f7' }, 'f7 сарбазын алады'],
    [{ kind: 'takes-back', square: 'e4' }, 'e4 шаршысында жауап ретінде тас алады'],
    [{ kind: 'trades', own: 'r', piece: 'r' }, 'тураларды айырбастайды'],
    [{ kind: 'trades', own: 'b', piece: 'n' }, 'пілді атқа айырбастайды'],
    [
      { kind: 'attacks', targets: [{ piece: 'n', square: 'g5' }] },
      'g5 шаршысындағы атқа шабуыл жасайды',
    ],
    [
      {
        kind: 'attacks',
        targets: [
          { piece: 'r', square: 'f7' },
          { piece: 'p', square: 'h6' },
        ],
      },
      'f7 турасына және h6 сарбазына қатар шабуыл жасайды',
    ],
    [{ kind: 'pins', piece: 'n', square: 'c6' }, 'c6 шаршысындағы атты байлайды'],
    [{ kind: 'answers-check', how: 'king' }, 'патшаны шахтан алып кетеді'],
    [{ kind: 'answers-check', how: 'cover' }, 'патшаны шахтан қалқалайды'],
    [{ kind: 'develops' }, 'тасты өрістетеді'],
    [{ kind: 'centre' }, 'орталыққа сарбаз қояды'],
    [{ kind: 'controls', square: 'd5' }, 'd5 шаршысын сарбазбен бақылауға алады'],
    [{ kind: 'opens-way', piece: 'q', square: 'd1' }, 'd1 уәзіріне жол ашады'],
    [{ kind: 'pushes-passed', square: 'e7' }, 'өтетін сарбазбен алға жүреді'],
    [{ kind: 'stops-pawn', square: 'g3' }, 'g3 шаршысындағы өтетін сарбазды тоқтатады'],
    [{ kind: 'nears-pawn', square: 'a4' }, 'патшаны a4 шаршысындағы өтетін сарбазға жақындатады'],
    [{ kind: 'king-to-centre' }, 'патшаны орталыққа жақындатады'],
    [{ kind: 'rook-to-file', isOpen: true }, 'тураны ашық тік жолға қояды'],
    [{ kind: 'rook-to-file', isOpen: false }, 'тураны өз сарбаздары жоқ тік жолға қояды'],
    [{ kind: 'checks' }, 'шах береді'],
    [{ kind: 'frees', piece: 'r', from: 2, to: 5 }, 'тураға кеңістік ашады'],
    [{ kind: 'prevents', san: 'dxe6' }, 'dxe6 жүрісіне жол бермейді'],
    [{ kind: 'other-promotion', piece: 'q' }, 'сарбазды уәзірге айналдырады'],
  ];

  test.each(deeds.filter(([{ kind }]) => kind !== 'checks'))('%j', (deed, said) => {
    // More room for a piece is only said where the error is a small one.
    const label = deed.kind === 'frees' ? 'inaccuracy' : 'mistake';
    expect(kk({ label, deeds: [deed] })).toBe(`Оның орнына Nf3 жүрісі ${said}.`);
    expect(kk({ label, deeds: [deed] }, { hidesBetter: true })).toMatch(/ жүріс іздеп көріңіз\.$/);
  });

  test('two deeds, castling, and another piece to take with', () => {
    const two: Deed[] = [{ kind: 'develops' }, { kind: 'checks' }];
    expect(kk({ deeds: two })).toBe('Оның орнына Nf3 жүрісі тасты өрістетеді әрі шах береді.');
    const castles: Deed[] = [{ kind: 'castles' }];
    expect(kk({ deeds: castles })).toBe('Рокировка жасаған дұрыс еді: Nf3.');
    expect(kk({ deeds: castles }, { hidesBetter: true })).toBe('Рокировка жасаған дұрыс еді.');
    const taker = (isOtherKind: boolean): Partial<MoveReview> => ({
      deeds: [{ kind: 'other-taker', piece: 'r', isOtherKind }],
    });
    expect(kk(taker(true))).toBe('Турамен алған дұрыс еді: Nf3.');
    expect(kk(taker(false))).toBe('Басқа турамен алған дұрыс еді: Nf3.');
    expect(kk(taker(true), { hidesBetter: true })).toBe('Басқа таспен алған дұрыс еді.');
  });

  const fine: [name: string, changes: Partial<MoveReview>, said: string][] = [
    ['theory', { label: 'theory' }, 'Дебюттегі белгілі жүріс.'],
    ['forced', { label: 'forced' }, 'Мұнда жүруге болатын жалғыз жүріс осы еді.'],
    [
      'strong',
      { label: 'strong', san: 'Nf3', uci: 'g1f3', done: [{ kind: 'develops' }] },
      'Ақ ат f3 шаршысына шығады. Қалған жүрістердің бәрі бұдан әлдеқайда нашар.',
    ],
    [
      'nothing to tell',
      { label: 'best' },
      'Сабырлы жүріс: бұрынғыдай, ақтардың позициясы жақсырақ.',
    ],
    [
      'mated anyway',
      { label: 'best', winBefore: 0, winAfter: 0, mateIn: -2, mateBefore: -2 },
      'Маттан енді құтылу мүмкін емес.',
    ],
    [
      'a dead draw',
      { label: 'best', best: null },
      'Бұл жүріс ештеңені өзгертпейді: екі жақта да мат қоюға жететін тас қалмады.',
    ],
    [
      'good, but there was a mate',
      { label: 'good', facts: [{ kind: 'missed-mate', n: 2, san: 'Qg7+' }] },
      'Ақтар әлі де жеңіп тұр, бірақ 2 жүрісте мат қоя алатын еді: бірінші жүріс — Qg7+.',
    ],
    [
      'good, and mated: the game was lost',
      { label: 'good', facts: [{ kind: 'allows-mate', n: 1 }] },
      'Ақтар онсыз да жеңіліп жатқан еді, енді қаралар 1 жүрісте мат қоя алады.',
    ],
    ['checkmate', { label: 'strong', san: 'Qxf7#' }, 'Мат: партия аяқталды.'],
    [
      'stalemate',
      { label: 'best', facts: [], fenAfter: '7k/5Q2/6K1/8/8/8/8/8 b - - 1 1' },
      'Бұл — пат: қаралардың жүретін жүрісі жоқ, партия тең аяқталды.',
    ],
  ];

  test.each(fine)('%s', (_name, changes, said) => {
    expect(kk(changes)).toBe(said);
  });

  test('no ending is glued to a square, a move or a number, and every letter is Kazakh', () => {
    const said = [
      ...facts.map(([given]) => kk({ facts: given })),
      ...deeds.map(([deed]) => kk({ deeds: [deed] })),
      ...fine.map(([, changes]) => kk(changes)),
    ];
    for (const text of said) {
      expect(text).not.toMatch(/[a-h][1-8][+#]?-?\p{Script=Cyrillic}|[\d%]-?\p{Script=Cyrillic}/u);
      expect(kazakhLetterProblem(text)).toBeNull();
      expect(text.split(/(?<=\.) /).length).toBeLessThanOrEqual(2);
    }
  });
});
