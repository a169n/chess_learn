import { beforeEach, describe, expect, test } from 'vitest';
import { applyMove, LABELS, type Label } from '@/chess';
import { getDict } from '@/i18n';
import { LOCALES, type Lang } from '@/i18n/config';
import { PIECE_CASES } from '@/i18n/ru/explain';
import { DEFAULT_SETTINGS, updateSettings } from '@/storage';
import { explain, explainTry } from './explain';
import type { MoveReview } from './types';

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
    ...changes,
  };
}

/** The sentence in Latin notation, with the no-break spaces of Russian shown as plain ones. */
function say(lang: Lang, changes: Partial<MoveReview>): string {
  return explain(move(changes), lang, 'latin').replaceAll('\u00A0', ' ');
}

beforeEach(() => updateSettings(DEFAULT_SETTINGS));

describe('what was wrong with a move', () => {
  const cases: [name: string, changes: Partial<MoveReview>, en: string, ru: string][] = [
    [
      'another move was better, and by how much',
      {},
      'White’s winning chances fell from 62% to 48%. The better move was Nf3.',
      'Шансы белых на победу упали с 62% до 48%. Лучше было Nf3.',
    ],
    [
      'the same for Black, from 100%',
      { color: 'b', winBefore: 100, winAfter: 71 },
      'Black’s winning chances fell from 100% to 71%. The better move was Nf3.',
      'Шансы чёрных на победу упали со 100% до 71%. Лучше было Nf3.',
    ],
    [
      'it allows mate in 1',
      { facts: [{ kind: 'allows-mate', n: 1 }] },
      'Black can now give checkmate in 1 move. The better move was Nf3.',
      'Теперь чёрные могут поставить мат в 1 ход. Лучше было Nf3.',
    ],
    [
      'it allows mate in 2',
      { color: 'b', facts: [{ kind: 'allows-mate', n: 2 }] },
      'White can now give checkmate in 2 moves. The better move was Nf3.',
      'Теперь белые могут поставить мат в 2 хода. Лучше было Nf3.',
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
      'После a3 ладья на d4 остаётся без защиты: Bxd4 — и фигура потеряна. Лучше было Nf3.',
    ],
    [
      'a defended piece is lost',
      { facts: [{ kind: 'loses-material', piece: 'q', after: 'Bxd4' }] },
      'After a3 Black replies Bxd4: White loses the queen and does not get enough for it. The better move was Nf3.',
      'После a3 чёрные отвечают Bxd4: белые теряют ферзя без достаточной компенсации. Лучше было Nf3.',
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
      'After a3 Black replies Qxg2 and then takes the rook: Qxh1+. The better move was Nf3.',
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
      'After a3 Black replies Bxe4: White loses a pawn and does not get enough for it. The better move was Nf3.',
      'После a3 чёрные отвечают Bxe4: белые теряют пешку без достаточной компенсации. Лучше было Nf3.',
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
      'У белых был мат в 3 хода, начиная с Qg7+. После a3 ферзь на h5 остаётся без защиты: Nxh5 — и фигура потеряна.',
    ],
    [
      'nothing is known but the numbers',
      { best: null, facts: [] },
      'White’s winning chances fell from 62% to 48%.',
      'Шансы белых на победу упали с 62% до 48%.',
    ],
  ];

  test.each(cases)('%s', (_name, changes, en, ru) => {
    for (const label of ['inaccuracy', 'mistake', 'blunder', 'missed'] as const) {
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
    };
    expect(say('en', queenTakes)).toBe(
      'After Qxe4 Black replies dxe4: White loses the queen and does not get enough for it. It was better to take with the pawn: dxe4.',
    );
    expect(say('ru', queenTakes)).toBe(
      'После Qxe4 чёрные отвечают dxe4: белые теряют ферзя без достаточной компенсации. Брать лучше было пешкой: dxe4.',
    );
    const noFact = { ...queenTakes, facts: [{ kind: 'better-move' as const, san: 'dxe4' }] };
    expect(say('en', noFact)).toBe(
      'White’s winning chances fell from 62% to 48%. It was better to take with the pawn: dxe4.',
    );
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
      'White’s winning chances fell from 62% to 48%. The better move was bxa8=Q.',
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

describe('moves that were fine', () => {
  const cases: [name: string, changes: Partial<MoveReview>, en: string, ru: string][] = [
    ['theory', { label: 'theory' }, 'A known opening move.', 'Известный дебютный ход.'],
    ['forced', { label: 'forced' }, 'This was the only legal move.', 'Других ходов здесь не было.'],
    [
      'superb',
      { label: 'superb' },
      'The sacrifice works: White gives up material and still keeps the better chances.',
      'Жертва себя оправдывает: белые отдают материал, но сохраняют шансы на победу.',
    ],
    [
      'strong',
      { label: 'strong' },
      'The best move, and every other move is clearly worse.',
      'Лучший ход, и все остальные заметно слабее.',
    ],
    [
      'best: the first choice',
      { label: 'best', uci: 'g1f3', san: 'Nf3' },
      'The best move in this position.',
      'Лучший ход в этой позиции.',
    ],
    [
      'best: another move, no worse',
      { label: 'best' },
      'As good as the engine’s first choice, Nf3.',
      'Ничем не хуже хода, который выбирает движок: Nf3.',
    ],
    [
      'best: another move that also mates, only later',
      {
        label: 'best',
        winBefore: 100,
        winAfter: 100,
        best: { uci: 'a1a8', san: 'Ra8#', line: [] },
      },
      'This move leads to checkmate too. The engine’s first choice was Ra8#.',
      'Этот ход тоже ведёт к мату. Движок выбирает Ra8#.',
    ],
    [
      'best: another move, and mated all the same',
      { label: 'best', winBefore: 0, winAfter: 0 },
      'Checkmate can no longer be avoided. The engine’s first choice was Nf3.',
      'Мата уже не избежать. Движок выбирает Nf3.',
    ],
    [
      'played on in a dead draw',
      { label: 'best', best: null },
      'This move changes nothing: neither side has enough pieces left to give checkmate.',
      'Этот ход ничего не меняет: ни у одной из сторон уже не хватает фигур, чтобы поставить мат.',
    ],
    [
      'excellent',
      { label: 'excellent' },
      'Almost as good as the best move, Nf3.',
      'Почти не уступает лучшему ходу: Nf3.',
    ],
    [
      'good',
      { label: 'good', winAfter: 59 },
      'A good move, though White’s winning chances fell from 62% to 59%. Slightly better was Nf3.',
      'Хороший ход, хотя шансы белых на победу упали с 62% до 59%. Чуть лучше было Nf3.',
    ],
    [
      'labelled good, though there was a mate',
      {
        label: 'good',
        winBefore: 100,
        winAfter: 97,
        facts: [{ kind: 'missed-mate', n: 2, san: 'Qg7+' }],
      },
      'White is still winning, but there was checkmate in 2 moves, starting with Qg7+.',
      'Белые по-прежнему выигрывают, но у них был мат в 2 хода, начиная с Qg7+.',
    ],
    [
      'the same for Black, with a mate in 1',
      {
        color: 'b',
        label: 'good',
        winBefore: 100,
        winAfter: 97,
        facts: [{ kind: 'missed-mate', n: 1, san: 'Qxf2#' }],
      },
      'Black is still winning, but there was checkmate in 1 move: Qxf2#.',
      'Чёрные по-прежнему выигрывают, но у них был мат в 1 ход: Qxf2#.',
    ],
    [
      'labelled good, though it walks into a mate: the game was lost',
      {
        label: 'good',
        winBefore: 2.5,
        winAfter: 0,
        facts: [{ kind: 'allows-mate', n: 1 }],
      },
      'White was already losing, and now Black can give checkmate in 1 move. The better move was Nf3.',
      'Позиция белых уже была проиграна, а теперь чёрные могут поставить мат в 1 ход. Лучше было Nf3.',
    ],
    [
      'good, though a piece could be taken',
      { label: 'good', facts: [{ kind: 'missed-capture', piece: 'n', san: 'Rxd5' }] },
      'A good move. White missed a chance to take the knight: Rxd5 was winning material.',
      'Хороший ход. Белые упустили взятие коня: ход Rxd5 выигрывал материал.',
    ],
    [
      'good, and what it gives up is not held against it',
      {
        label: 'good',
        winAfter: 59,
        facts: [{ kind: 'hangs-piece', piece: 'r', square: 'd4', capturedBy: 'Bxd4' }],
      },
      'A good move, though White’s winning chances fell from 62% to 59%. Slightly better was Nf3.',
      'Хороший ход, хотя шансы белых на победу упали с 62% до 59%. Чуть лучше было Nf3.',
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
});

describe('the words', () => {
  test('mate in N takes the right form of «ход»', () => {
    const t = getDict('ru').explain;
    const forms = [1, 2, 4, 5, 11, 12, 21, 22, 25].map((n) => t.allowsMate('w', n));
    expect(forms.map((text) => text.replace(/^.*мат в\u00A0/, ''))).toEqual([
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
        accusative: 'короля',
        instrumental: 'королём',
      },
      q: { nominative: 'ферзь', genitive: 'ферзя', accusative: 'ферзя', instrumental: 'ферзём' },
      r: { nominative: 'ладья', genitive: 'ладьи', accusative: 'ладью', instrumental: 'ладьёй' },
      b: { nominative: 'слон', genitive: 'слона', accusative: 'слона', instrumental: 'слоном' },
      n: { nominative: 'конь', genitive: 'коня', accusative: 'коня', instrumental: 'конём' },
      p: { nominative: 'пешка', genitive: 'пешки', accusative: 'пешку', instrumental: 'пешкой' },
    });
  });

  test('a lost pawn is not called a piece in Russian', () => {
    const fact = { kind: 'hangs-piece', piece: 'p', square: 'd7', capturedBy: 'Qxd7' } as const;
    expect(say('ru', { facts: [fact] })).toContain('— и пешка потеряна.');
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
      'White’s winning chances fell from 62% to 48%. There was a better move: try to find it.',
    );
    expect(hidden('ru', [{ kind: 'better-move', san: 'Nf3' }])).toBe(
      'Шансы белых на победу упали с 62% до 48%. Был ход лучше: попробуйте его найти.',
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
  const tried = (san: string, changes: { accepted: boolean; isBest?: boolean; winAfter: number }) =>
    // The languages whose sentences stand below.
    (['en', 'ru'] as const).map((lang) =>
      explainTry(
        move(),
        {
          move: applyMove(START, san)!,
          isBest: false,
          score: null,
          loss: 62.4 - changes.winAfter,
          ...changes,
        },
        lang,
        'latin',
      ).replaceAll('\u00A0', ' '),
    );

  test('the best move', () => {
    expect(tried('Nf3', { accepted: true, isBest: true, winAfter: 62.4 })).toEqual([
      'Nf3 is the engine’s first choice in this position.',
      'В этой позиции движок тоже выбирает Nf3.',
    ]);
  });

  test('a move that is as good, also when the engine likes it a little more', () => {
    const words = ['d4 is as good as the best move, Nf3.', 'd4 ничем не хуже лучшего хода: Nf3.'];
    expect(tried('d4', { accepted: true, winAfter: 62 })).toEqual(words);
    expect(tried('d4', { accepted: true, winAfter: 64 })).toEqual(words);
  });

  test('a move that is a little worse', () => {
    expect(tried('d4', { accepted: true, winAfter: 59.4 })).toEqual([
      'After d4 White’s winning chances are 59%. The best move, Nf3, gives 62%.',
      'После d4 шансы белых на победу — 59%, а после лучшего хода Nf3 — 62%.',
    ]);
  });

  test('a move that is not good enough does not give the best one away', () => {
    expect(tried('h4', { accepted: false, winAfter: 50.2 })).toEqual([
      'After h4 White’s winning chances would fall from 62% to 50%.',
      'После h4 шансы белых на победу упали бы с 62% до 50%.',
    ]);
  });

  test('checkmate', () => {
    const mated = applyMove('6k1/5ppp/8/8/8/8/8/R5K1 w - - 0 1', 'Ra8#')!;
    expect(
      explainTry(
        move(),
        { move: mated, accepted: true, isBest: false, winAfter: 100, score: null, loss: -38 },
        'en',
      ),
    ).toBe('Checkmate: the game is over.');
  });
});
