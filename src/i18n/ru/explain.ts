import type { Color, PieceSymbol } from '@/chess';
import { tieShortWords } from '@/lib/typography';
import type { explain as en } from '../en/explain';
import { plural } from '../plural';

/** The case forms of the names of the pieces, for sentences. */
export const PIECE_CASES: Record<
  PieceSymbol,
  { nominative: string; genitive: string; accusative: string; instrumental: string }
> = {
  k: { nominative: 'король', genitive: 'короля', accusative: 'короля', instrumental: 'королём' },
  q: { nominative: 'ферзь', genitive: 'ферзя', accusative: 'ферзя', instrumental: 'ферзём' },
  r: { nominative: 'ладья', genitive: 'ладьи', accusative: 'ладью', instrumental: 'ладьёй' },
  b: { nominative: 'слон', genitive: 'слона', accusative: 'слона', instrumental: 'слоном' },
  n: { nominative: 'конь', genitive: 'коня', accusative: 'коня', instrumental: 'конём' },
  p: { nominative: 'пешка', genitive: 'пешки', accusative: 'пешку', instrumental: 'пешкой' },
};

// Белые and чёрные are plural in Russian, and so is every verb that goes with them.
const SIDE: Record<Color, { nominative: string; genitive: string }> = {
  w: { nominative: 'белые', genitive: 'белых' },
  b: { nominative: 'чёрные', genitive: 'чёрных' },
};

const OTHER: Record<Color, Color> = { w: 'b', b: 'w' };

const capital = (text: string) => text[0].toUpperCase() + text.slice(1);
const percent = (value: number) => `${Math.round(value)}%`;

/** «мат в 3 хода»: the number stays with its word. */
const mateIn = (n: number) =>
  `мат в ${n}\u00A0${plural('ru', n, { one: 'ход', few: 'хода', many: 'ходов', other: 'хода' })}`;

/** «мат в 1 ход: Фxf7#», «мат в 3 хода, начиная с Фg7+» */
const mateWith = (n: number, san: string | null) =>
  san === null ? mateIn(n) : n === 1 ? `${mateIn(n)}: ${san}` : `${mateIn(n)}, начиная с ${san}`;

/** «упали с 62% до 48%», but «упали со 100%»: the preposition goes with the number as it is read. */
const dropped = (color: Color, from: number, to: number, verb = 'упали') =>
  `шансы ${SIDE[color].genitive} на победу ${verb} ${Math.round(from) === 100 ? 'со' : 'с'} ${percent(from)} до ${percent(to)}.`;

export const explain: typeof en = {
  checkmate: 'Мат: партия окончена.',
  stalemate: (color) =>
    tieShortWords(
      `Это пат: у ${SIDE[color].genitive} нет возможных ходов, и партия заканчивается вничью.`,
    ),
  deadDraw:
    'Этот ход ничего не меняет: ни у\u00A0одной из сторон уже не хватает фигур, чтобы поставить мат.',

  theory: 'Известный дебютный ход.',
  forced: 'Других ходов здесь не было.',
  superb: (color) =>
    tieShortWords(
      `Жертва себя оправдывает: ${SIDE[color].nominative} отдают материал, но сохраняют шансы на победу.`,
    ),
  strong: 'Лучший ход, и\u00A0все остальные заметно слабее.',
  best: 'Лучший ход в\u00A0этой позиции.',
  asGoodAsBest: (san) => tieShortWords(`Ничем не хуже хода, который выбирает движок: ${san}.`),
  stillMates: (san) => tieShortWords(`Этот ход тоже ведёт к мату. Движок выбирает ${san}.`),
  matedAnyway: (san) => tieShortWords(`Мата уже не избежать. Движок выбирает ${san}.`),
  excellent: (san) => tieShortWords(`Почти не уступает лучшему ходу: ${san}.`),
  good: 'Хороший ход.',
  goodThough: (color, from, to) => tieShortWords(`Хороший ход, хотя ${dropped(color, from, to)}`),
  slightlyBetter: (san) => tieShortWords(`Чуть лучше было ${san}.`),
  lostAndAllowsMate: (color, n) =>
    tieShortWords(
      `Позиция ${SIDE[color].genitive} уже была проиграна, а теперь ${SIDE[OTHER[color]].nominative} могут поставить ${mateIn(n)}.`,
    ),
  wonButMissedMate: (color, n, san) =>
    tieShortWords(
      `${capital(SIDE[color].nominative)} по-прежнему выигрывают, но у них был ${mateWith(n, san)}.`,
    ),

  allowsMate: (color, n) =>
    tieShortWords(`Теперь ${SIDE[color].nominative} могут поставить ${mateIn(n)}.`),
  missedMate: (color, n, san) =>
    tieShortWords(`У ${SIDE[color].genitive} был ${mateWith(n, san)}.`),
  hangsPiece: (played, piece, square, reply) =>
    tieShortWords(
      `После ${played} ${PIECE_CASES[piece].nominative} на ${square} остаётся без защиты: ${reply} — и ${piece === 'p' ? 'пешка' : 'фигура'} потеряна.`,
    ),
  losesMaterial: (color, played, piece, reply) =>
    tieShortWords(
      `После ${played} ${SIDE[OTHER[color]].nominative} отвечают ${reply}: ${SIDE[color].nominative} теряют ${PIECE_CASES[piece].accusative} без достаточной компенсации.`,
    ),
  losesNext: (color, played, reply, piece, then) =>
    tieShortWords(
      `После ${played} ${SIDE[color].nominative} отвечают ${reply}, а следующим ходом забирают ${PIECE_CASES[piece].accusative}: ${then}.`,
    ),
  missedWin: (color, piece, san, then) =>
    tieShortWords(
      `${capital(SIDE[color].nominative)} могли выиграть ${PIECE_CASES[piece].accusative}: ${san}, а затем ${then}.`,
    ),
  couldWin: (color, piece) =>
    tieShortWords(
      `${capital(SIDE[color].nominative)} могли выиграть ${PIECE_CASES[piece].accusative}.`,
    ),
  missedCapture: (color, piece, san) =>
    tieShortWords(
      `${capital(SIDE[color].nominative)} упустили взятие ${PIECE_CASES[piece].genitive}${san === null ? '.' : `: ход ${san} выигрывал материал.`}`,
    ),
  wasBetter: 'Был ход лучше: попробуйте его найти.',
  betterMove: (san) => tieShortWords(`Лучше было ${san}.`),
  betterToTakeWith: (piece, san) =>
    tieShortWords(`Брать лучше было ${PIECE_CASES[piece].instrumental}: ${san}.`),
  chances: (color, from, to) => tieShortWords(capital(dropped(color, from, to))),

  tryBest: (san) => tieShortWords(`В этой позиции движок тоже выбирает ${san}.`),
  tryAsGood: (san, best) => tieShortWords(`${san} ничем не хуже лучшего хода: ${best}.`),
  tryGood: (color, san, after, bestSan, best) =>
    tieShortWords(
      `После ${san} шансы ${SIDE[color].genitive} на победу — ${percent(after)}, а после лучшего хода ${bestSan} — ${percent(best)}.`,
    ),
  tryWorse: (color, san, from, to) =>
    tieShortWords(`После ${san} ${dropped(color, from, to, 'упали бы')}`),
};
