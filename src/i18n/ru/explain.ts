import type { Color, PieceSymbol, Square } from '@/chess';
import { tieShortWords } from '@/lib/typography';
import type { Deed } from '@/review/types';
import type { explain as en } from '../en/explain';
import { plural } from '../plural';

/** The case forms of the names of the pieces, for sentences. */
export const PIECE_CASES: Record<
  PieceSymbol,
  Record<'nominative' | 'genitive' | 'dative' | 'accusative' | 'instrumental', string>
> = {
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
};

/** Two pieces of a kind, as they are traded: «меняет слонов». */
const TWO: Record<PieceSymbol, string> = {
  k: 'королей',
  q: 'ферзей',
  r: 'ладьи',
  b: 'слонов',
  n: 'коней',
  p: 'пешки',
};

const isFeminine = (piece: PieceSymbol) => piece === 'r' || piece === 'p';

/** A pawn that is taken may be won back one day; a piece that is taken is lost. */
const isLost = (piece: PieceSymbol) => (piece === 'p' ? '' : ' — и фигура потеряна');

/** «пешку на e5» */
const the = ({ piece, square }: { piece: PieceSymbol; square: Square }) =>
  `${PIECE_CASES[piece].accusative} на ${square}`;

/** What was won or lost: a piece, or no piece's worth exactly. */
const theGain = (piece: PieceSymbol | null) => (piece ? PIECE_CASES[piece].accusative : 'материал');

/** What the better move does, to go on with after «он»: «развивает фигуру». */
function deed(done: Deed): string {
  switch (done.kind) {
    case 'castles':
      return 'делает рокировку';
    case 'other-taker':
      return 'берёт по-другому';
    case 'other-promotion':
      return `превращает пешку в ${PIECE_CASES[done.piece].accusative}`;
    case 'saves':
      if (done.how === 'moves') return `уводит ${PIECE_CASES[done.piece].accusative} из-под удара`;
      return `${done.how === 'defends' ? 'защищает' : 'спасает'} ${the(done)}`;
    case 'takes':
      return `берёт ${the(done)}`;
    case 'takes-back':
      return `отвечает взятием на ${done.square}`;
    case 'trades':
      return done.own === done.piece
        ? `меняет ${TWO[done.own]}`
        : `меняет ${PIECE_CASES[done.own].accusative} на ${PIECE_CASES[done.piece].accusative}`;
    case 'attacks':
      return `нападает ${done.targets.length > 1 ? 'сразу ' : ''}на ${done.targets.map(the).join(' и ')}`;
    case 'pins':
      return `связывает ${the(done)}`;
    case 'answers-check':
      return done.how === 'king' ? 'уводит короля от шаха' : 'закрывает короля от шаха';
    case 'develops':
      return 'развивает фигуру';
    case 'centre':
      return 'занимает центр пешкой';
    case 'controls':
      return `берёт пешкой под контроль поле ${done.square}`;
    case 'opens-way':
      return `открывает дорогу ${PIECE_CASES[done.piece].dative} на ${done.square}`;
    case 'pushes-passed':
      return 'двигает вперёд проходную пешку';
    case 'stops-pawn':
      return `останавливает проходную пешку на ${done.square}`;
    case 'nears-pawn':
      return `приближает короля к проходной пешке на ${done.square}`;
    case 'king-to-centre':
      return 'ведёт короля ближе к центру';
    case 'rook-to-file':
      return done.isOpen
        ? 'ставит ладью на открытую линию'
        : 'ставит ладью на линию, где нет своих пешек';
    case 'checks':
      return 'даёт шах';
    case 'frees':
      return `даёт ${PIECE_CASES[done.piece].dative} больше полей: ${done.to} вместо ${done.from}`;
    case 'prevents':
      return `не допускает ${done.san}`;
  }
}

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

/** «за 3 хода» */
const inMoves = (n: number) =>
  `за ${n}\u00A0${plural('ru', n, { one: 'ход', few: 'хода', many: 'ходов', other: 'хода' })}`;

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
      `После ${played} ${PIECE_CASES[piece].nominative} на ${square} остаётся без защиты: ${reply}${isLost(piece)}.`,
    ),
  leavesPiece: (played, piece, square, reply) =>
    tieShortWords(
      `После ${played} ${PIECE_CASES[piece].nominative} на ${square} остаётся без защитника: ${reply}${isLost(piece)}.`,
    ),
  notSaved: (played, piece, square, reply) =>
    tieShortWords(
      `${capital(PIECE_CASES[piece].nominative)} на ${square} ${isFeminine(piece) ? 'была' : 'был'} под ударом, и ход ${played} ${isFeminine(piece) ? 'её' : 'его'} не спасает: ${reply}.`,
    ),
  notSavedNext: (played, piece, square, [reply, then]) =>
    tieShortWords(
      `${capital(PIECE_CASES[piece].nominative)} на ${square} ${isFeminine(piece) ? 'была' : 'был'} под ударом, и ход ${played} ${isFeminine(piece) ? 'её' : 'его'} не спасает: ${reply}, а затем ${then}.`,
    ),
  losesMaterial: (color, played, piece, reply) =>
    tieShortWords(
      `После ${played} ${SIDE[OTHER[color]].nominative} отвечают ${reply}: ${SIDE[color].nominative} теряют ${theGain(piece)}${piece === null || piece === 'p' ? '' : ' без достаточной компенсации'}.`,
    ),
  losesNext: (color, played, reply, piece, then) =>
    tieShortWords(
      `После ${played} ${SIDE[color].nominative} отвечают ${reply}, а следующим ходом забирают ${PIECE_CASES[piece].accusative}: ${then}.`,
    ),
  losesToFork: (color, played, reply, piece, then) =>
    tieShortWords(
      `После ${played} ${SIDE[color].nominative} отвечают вилкой ${reply}, а следующим ходом забирают ${PIECE_CASES[piece].accusative}: ${then}.`,
    ),
  losesLater: (color, played, piece, n, line) => {
    const wins = `выигрывают ${theGain(piece)}`;
    const start = `После ${played} ${SIDE[color].nominative}`;
    return tieShortWords(
      n === 1
        ? `${start} ${wins}: ${line[0]}.`
        : `${start} ${inMoves(n)} ${wins}${line.length > 1 ? ': ' : ', начиная с '}${line.join(' ')}.`,
    );
  },
  letsThrough: (played, square) =>
    tieShortWords(`После ${played} пешку на ${square} уже не остановить без потерь.`),

  losesTime: (color, played, reply, piece, square) =>
    tieShortWords(
      `После ${played} ${SIDE[color].nominative} выигрывают время: ${reply} с нападением на ${square === null ? PIECE_CASES[piece].accusative : the({ piece, square })}.`,
    ),
  earlyQueen: (color, reply) =>
    tieShortWords(
      `Ферзь вышел рано: ${SIDE[color].nominative} выигрывают время, нападая на него ходом ${reply}.`,
    ),
  opensKing: (color, played, reply) =>
    tieShortWords(
      `Ход ${played} открывает линию к своему королю: ${SIDE[color].nominative} отвечают ${reply}.`,
    ),
  noCastling: (color, played) =>
    tieShortWords(`После ${played} ${SIDE[color].nominative} больше не могут рокироваться.`),
  checkedOut: (color, played, reply) =>
    tieShortWords(
      `После ${played} ${SIDE[color].nominative} отвечают ${reply}: король уходит от шаха и лишается рокировки.`,
    ),
  getsPinned: (color, played, reply, piece, square) =>
    tieShortWords(
      `После ${played} ${SIDE[color].nominative} отвечают ${reply} и связывают ${PIECE_CASES[piece].accusative} на ${square}.`,
    ),
  samePiece: (piece) =>
    tieShortWords(
      `${capital(PIECE_CASES[piece].nominative)} ходит ещё раз, хотя вышли ещё не все кони и слоны.`,
    ),
  tooEarly: (piece) =>
    tieShortWords(
      `Ходить ${PIECE_CASES[piece].instrumental} рано: большинство коней и слонов ещё на исходных местах.`,
    ),
  edgePawn: 'Ход крайней пешкой не развивает фигуру и не занимает центр.',
  edgeKnight: (square, squares) =>
    tieShortWords(`На краю доски у коня мало полей: с ${square} — только ${squares}.`),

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
      `${capital(SIDE[color].nominative)} упустили взятие ${PIECE_CASES[piece].genitive}${san === null ? '.' : piece === 'p' ? `: ${san}.` : `: ход ${san} выигрывал материал.`}`,
    ),
  missedLater: (color, piece, n, san) => {
    const won = `${capital(SIDE[color].nominative)} могли ${n === 1 ? '' : `${inMoves(n)} `}выиграть ${theGain(piece)}`;
    if (san === null) return tieShortWords(`${won}.`);
    return tieShortWords(n === 1 ? `${won}: ${san}.` : `${won}, начиная с ${san}.`);
  },
  missedPromotion: (square, san) =>
    tieShortWords(
      `Пешка на ${square} могла пройти в ферзи${san === null ? '.' : `: первым ходом было ${san}.`}`,
    ),

  wasBetter: 'Был ход лучше: попробуйте его найти.',
  betterMove: (san) => tieShortWords(`Лучше было ${san}.`),
  betterDoes: (san, deeds) =>
    tieShortWords(
      `${san === null ? 'Был ход лучше: он' : `Лучше было ${san}: этот ход`} ${deeds.map(deed).join(' и ')}.`,
    ),
  betterToCastle: (san) =>
    san === null ? 'Лучше была рокировка.' : tieShortWords(`Лучше была рокировка: ${san}.`),
  betterToTakeWith: (piece, isOtherKind, san) =>
    san === null
      ? 'Взять здесь лучше было по-другому.'
      : tieShortWords(
          `Брать лучше было ${isOtherKind ? '' : isFeminine(piece) ? 'другой ' : 'другим '}${PIECE_CASES[piece].instrumental}: ${san}.`,
        ),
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
