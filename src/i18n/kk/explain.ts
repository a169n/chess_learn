import type { Color, PieceSymbol, Square } from '@/chess';
import { typeset } from '@/lib/typography';
import type { Deed } from '@/review/types';
import type { explain as en } from '../en/explain';

type Case = 'base' | 'accusative' | 'dative' | 'ablative' | 'instrumental';

/** The case forms of the names of the pieces, for sentences. */
export const PIECE_CASES: Record<PieceSymbol, Record<Case, string>> = {
  k: {
    base: 'патша',
    accusative: 'патшаны',
    dative: 'патшаға',
    ablative: 'патшадан',
    instrumental: 'патшамен',
  },
  q: {
    base: 'уәзір',
    accusative: 'уәзірді',
    dative: 'уәзірге',
    ablative: 'уәзірден',
    instrumental: 'уәзірмен',
  },
  r: {
    base: 'тура',
    accusative: 'тураны',
    dative: 'тураға',
    ablative: 'турадан',
    instrumental: 'турамен',
  },
  b: {
    base: 'піл',
    accusative: 'пілді',
    dative: 'пілге',
    ablative: 'пілден',
    instrumental: 'пілмен',
  },
  n: {
    base: 'ат',
    accusative: 'атты',
    dative: 'атқа',
    ablative: 'аттан',
    instrumental: 'атпен',
  },
  p: {
    base: 'сарбаз',
    accusative: 'сарбазды',
    dative: 'сарбазға',
    ablative: 'сарбаздан',
    instrumental: 'сарбазбен',
  },
};

/** The same behind a square, where the piece takes the possessive: «e5 сарбазы». */
const ON_SQUARE: Record<
  Exclude<PieceSymbol, 'n'>,
  Record<'base' | 'accusative' | 'dative', string>
> = {
  k: { base: 'патшасы', accusative: 'патшасын', dative: 'патшасына' },
  q: { base: 'уәзірі', accusative: 'уәзірін', dative: 'уәзіріне' },
  r: { base: 'турасы', accusative: 'турасын', dative: 'турасына' },
  b: { base: 'пілі', accusative: 'пілін', dative: 'піліне' },
  p: { base: 'сарбазы', accusative: 'сарбазын', dative: 'сарбазына' },
};

/** «e5 сарбазы», but «e5 шаршысындағы ат»: «e5 аты» would be "the name of e5". */
const on = (
  { piece, square }: { piece: PieceSymbol; square: Square },
  form: 'base' | 'accusative' | 'dative' = 'base',
) =>
  piece === 'n'
    ? `${square} шаршысындағы ${PIECE_CASES.n[form]}`
    : `${square} ${ON_SQUARE[piece][form]}`;

/** Two pieces of a kind, as they are traded: «пілдерді айырбастайды». */
const TWO: Record<PieceSymbol, string> = {
  k: 'патшаларды',
  q: 'уәзірлерді',
  r: 'тураларды',
  b: 'пілдерді',
  n: 'аттарды',
  p: 'сарбаздарды',
};

// The sides are plural nouns; the verb that goes with them has no plural in Kazakh.
const SIDE: Record<Color, Record<'base' | 'genitive' | 'thanTheirs', string>> = {
  w: { base: 'ақтар', genitive: 'ақтардың', thanTheirs: 'ақтардікінен' },
  b: { base: 'қаралар', genitive: 'қаралардың', thanTheirs: 'қаралардікінен' },
};

const OTHER: Record<Color, Color> = { w: 'b', b: 'w' };

/** A piece with its colour: «қара атты». Alone «атты» would also mean "named". */
const colored = (color: Color, piece: PieceSymbol, form: Case) =>
  `${color === 'w' ? 'ақ' : 'қара'} ${PIECE_CASES[piece][form]}`;

/**
 * What `color` wins, before «ұтады»: a piece of the other side, or no piece's worth exactly.
 * There are many pawns: «сарбаз ұтады» is "wins a pawn", whichever it is.
 */
const gain = (color: Color, piece: PieceSymbol | null) => {
  if (piece === null) return 'материал';
  return piece === 'p' ? PIECE_CASES.p.base : colored(OTHER[color], piece, 'accusative');
};

/** What the better move does, to go on with after «ол»: «тас өрістетеді». */
function deed(done: Deed): string {
  switch (done.kind) {
    case 'castles':
      return 'рокировка жасайды';
    case 'other-taker':
      return 'басқа таспен алады';
    case 'other-promotion':
      return `сарбазды ${PIECE_CASES[done.piece].dative} айналдырады`;
    case 'saves':
      if (done.how === 'moves') {
        return `${PIECE_CASES[done.piece].accusative} шабуылдан әкетеді`;
      }
      return `${on(done, 'accusative')} ${done.how === 'defends' ? 'қорғайды' : 'құтқарады'}`;
    case 'takes':
      return `${on(done, 'accusative')} алады`;
    case 'takes-back':
      return `жауап ретінде ${done.square} шаршысындағы тасты алады`;
    case 'trades':
      return done.own === done.piece
        ? `${TWO[done.own]} айырбастайды`
        : `${PIECE_CASES[done.own].accusative} ${PIECE_CASES[done.piece].dative} айырбастайды`;
    case 'attacks':
      return `${done.targets.map((target) => on(target, 'dative')).join(' және ')} ${done.targets.length > 1 ? 'қатар ' : ''}шабуыл жасайды`;
    case 'pins':
      return `${on(done, 'accusative')} байлайды`;
    case 'answers-check':
      return done.how === 'king' ? 'патшаны шахтан әкетеді' : 'патшаны шахтан қалқалайды';
    case 'develops':
      return 'тас өрістетеді';
    case 'centre':
      return 'орталыққа сарбаз қояды';
    case 'controls':
      return `${done.square} шаршысын сарбазбен бақылауға алады`;
    case 'opens-way':
      return `${on(done, 'dative')} жол ашады`;
    case 'pushes-passed':
      return 'өтетін сарбазбен алға жүреді';
    case 'stops-pawn':
      return `${done.square} шаршысындағы өтетін сарбазды тоқтатады`;
    case 'nears-pawn':
      return `патшаны ${done.square} шаршысындағы өтетін сарбазға жақындатады`;
    case 'king-to-centre':
      return 'патшаны орталыққа жақындатады';
    case 'rook-to-file':
      return done.isOpen
        ? 'тураны ашық тік жолға қояды'
        : 'тураны өз сарбаздары жоқ тік жолға қояды';
    case 'checks':
      return 'шах береді';
    case 'frees':
      return `${PIECE_CASES[done.piece].dative} бұрынғы ${done.from} шаршының орнына ${done.to} шаршы ашады`;
    case 'prevents':
      return `${done.san} жүрісіне жол бермейді`;
  }
}

const capital = (text: string) => text[0].toLocaleUpperCase('kk') + text.slice(1);
const percent = (value: number) => `${Math.round(value)}%`;
const set = (text: string) => typeset(text, 'kk');

/** «3 жүрісте»: the number stays with its word, which is the same for every number. */
const inMoves = (n: number) => `${n}\u00A0жүрісте`;

/** What stands behind «мат қоя алатын еді»: «: Фxf7#.», «: бірінші жүріс — Фg7+.» */
const beginning = (n: number, san: string | null) => {
  if (san === null) return '.';
  return n === 1 ? `: ${san}.` : `: бірінші жүріс — ${san}.`;
};

/** «ақтардың жеңу мүмкіндігі», to go on with «62% еді, енді 48%»: no ending on a number. */
const winning = (color: Color) => `${SIDE[color].genitive} жеңу мүмкіндігі`;

export const explain: typeof en = {
  checkmate: 'Мат: партия аяқталды.',
  stalemate: (color) =>
    set(`Бұл — пат: ${SIDE[color].genitive} жүретін жүрісі жоқ, партия тең аяқталды.`),
  deadDraw: 'Бұл жүріс ештеңені өзгертпейді: екі жақта да мат қоюға жететін тас қалмады.',

  theory: 'Дебюттегі белгілі жүріс.',
  forced: 'Бұл жерде басқа жүріс болмады.',
  superb: (color) =>
    `Құрбан ету өзін ақтайды: ${SIDE[color].base} материал береді, бірақ жеңу мүмкіндігі бәрібір ${SIDE[OTHER[color]].thanTheirs} жоғары.`,
  strong: 'Үздік жүріс: қалған жүрістердің бәрі бұдан әлдеқайда нашар.',
  best: 'Осы позициядағы үздік жүріс.',
  asGoodAsBest: (san) => `Шахмат бағдарламасы таңдаған ${san} жүрісінен кем емес.`,
  stillMates: (san) => `Бұл жүріс те матқа апарады. Шахмат бағдарламасы ${san} жүрісін таңдайды.`,
  matedAnyway: (san) =>
    `Енді маттан құтылу мүмкін емес. Шахмат бағдарламасы ${san} жүрісін таңдайды.`,
  excellent: (san) => `Бұл жүріс үздік ${san} жүрісінен сәл ғана кем.`,
  good: 'Жақсы жүріс.',
  goodThough: (color, from, to) =>
    `Жақсы жүріс, бірақ ${winning(color)} сәл азайды: ${percent(from)} еді, енді ${percent(to)}.`,
  slightlyBetter: (san) => `Бұдан ${san} жүрісі сәл жақсырақ еді.`,
  lostAndAllowsMate: (color, n) =>
    `${capital(SIDE[color].base)} онсыз да жеңіліп жатқан еді, енді ${SIDE[OTHER[color]].base} ${inMoves(n)} мат қоя алады.`,
  wonButMissedMate: (color, n, san) =>
    set(
      `${capital(SIDE[color].base)} әлі де жеңіп тұр, бірақ ${inMoves(n)} мат қоя алатын еді${beginning(n, san)}`,
    ),

  allowsMate: (color, n) => `Енді ${SIDE[color].base} ${inMoves(n)} мат қоя алады.`,
  missedMate: (color, n, san) =>
    set(`${capital(SIDE[color].base)} ${inMoves(n)} мат қоя алатын еді${beginning(n, san)}`),
  hangsPiece: (played, piece, square, reply) =>
    `${played} жүрісінен кейін ${on({ piece, square })} қорғаусыз қалады: қарсылас оны ${reply} жүрісімен алады.`,
  leavesPiece: (played, piece, square, reply) =>
    `${played} жүрісінен кейін ${on({ piece, square })} қорғаушысынан айырылады: қарсылас оны ${reply} жүрісімен алады.`,
  notSaved: (played, piece, square, reply) =>
    `${on({ piece, square })} шабуыл астында еді, ${played} жүрісі оны құтқармайды: қарсылас оны ${reply} жүрісімен алады.`,
  notSavedNext: (played, piece, square, [reply, then]) =>
    `${on({ piece, square })} шабуыл астында еді, ${played} жүрісі оны құтқармайды: әуелі ${reply}, содан кейін ${then}.`,
  losesMaterial: (color, played, piece, reply) =>
    set(
      `${played} жүрісінен кейін ${SIDE[OTHER[color]].genitive} жауабы — ${reply}: ${SIDE[color].base} ${piece === null ? 'материалдан айырылады' : `${PIECE_CASES[piece].ablative} ${piece === 'p' ? 'айырылады' : 'айырылып, орнын толтыра алмайды'}`}.`,
    ),
  losesNext: (color, played, reply, piece, then) =>
    `${played} жүрісінен кейін ${SIDE[color].base} ${reply} жүрісін жасап, содан кейін ${then} жүрісімен ${colored(OTHER[color], piece, 'accusative')} алады.`,
  losesToFork: (color, played, reply, piece, then) =>
    `${played} жүрісінен кейін ${SIDE[color].base} ${reply} жүрісімен шанышқы жасап, келесі жүрісте ${colored(OTHER[color], piece, 'accusative')} алады: ${then}.`,
  losesLater: (color, played, piece, n, line) => {
    const start = `${played} жүрісінен кейін ${SIDE[color].base}`;
    const wins = `${gain(color, piece)} ұтады`;
    if (n === 1) return `${start} ${wins}: ${line[0]}.`;
    return set(
      `${start} ${inMoves(n)} ${wins}: ${line.length > 1 ? '' : 'бірінші жүріс — '}${line.join(' ')}.`,
    );
  },
  letsThrough: (played, square) =>
    `${played} жүрісінен кейін ${square} сарбазын шығынсыз тоқтату енді мүмкін емес.`,

  losesTime: (color, played, reply, piece, square) =>
    `${played} жүрісінен кейін ${SIDE[color].base} ${reply} жүрісімен ${square === null ? colored(OTHER[color], piece, 'dative') : on({ piece, square }, 'dative')} шабуыл жасап, уақыт ұтады.`,
  earlyQueen: (color, reply) =>
    `Уәзір ерте шықты: ${SIDE[color].base} ${reply} жүрісімен оған шабуыл жасап, уақыт ұтады.`,
  opensKing: (color, played, reply) =>
    `${played} жүрісі ${SIDE[OTHER[color]].genitive} өз патшасына апаратын сызықты ашады: ${SIDE[color].base} ${reply} жүрісімен шах береді.`,
  noCastling: (color, played) =>
    `${played} жүрісінен кейін ${SIDE[color].base} енді рокировка жасай алмайды.`,
  checkedOut: (color, played, reply) =>
    `${played} жүрісінен кейін ${SIDE[color].base} ${reply} жүрісімен шах береді: патша шахтан қашып, рокировка жасай алмай қалады.`,
  getsPinned: (color, played, reply, piece, square) =>
    `${played} жүрісінен кейін ${SIDE[color].base} ${reply} жүрісімен ${on({ piece, square }, 'accusative')} байлайды: оның артында патша тұр.`,
  samePiece: (piece) =>
    `Аттар мен пілдердің бәрі шықпай тұрып, сол ${PIECE_CASES[piece].base} қайта жүрді.`,
  tooEarly: (piece) =>
    `${capital(PIECE_CASES[piece].instrumental)} жүруге әлі ерте: аттар мен пілдердің көбі орнынан шыққан жоқ.`,
  edgePawn: 'Шеткі сарбаздың жүрісі тас өрістетпейді, орталықтан да орын алмайды.',
  edgeKnight: (square, squares) =>
    set(
      `Тақтаның шетінде ат аз шаршыны бақылайды: ${square} шаршысынан — ${squares} шаршыны ғана.`,
    ),

  missedWin: (color, piece, san, then) =>
    `${capital(SIDE[color].base)} ${colored(OTHER[color], piece, 'accusative')} ұта алатын еді: алдымен ${san}, содан кейін ${then}.`,
  couldWin: (color, piece) =>
    `${capital(SIDE[color].base)} ${colored(OTHER[color], piece, 'accusative')} ұта алатын еді.`,
  missedCapture: (color, piece, san) => {
    const missed = `${capital(SIDE[color].base)} ${colored(OTHER[color], piece, 'accusative')} алмай қалды`;
    if (san === null) return `${missed}.`;
    return piece === 'p' ? `${missed}: ${san}.` : `${missed}: ${san} жүрісі материал ұтатын еді.`;
  },
  missedLater: (color, piece, n, san) =>
    set(
      `${capital(SIDE[color].base)} ${n === 1 ? '' : `${inMoves(n)} `}${gain(color, piece)} ұта алатын еді${beginning(n, san)}`,
    ),
  missedPromotion: (square, san) =>
    set(`${square} сарбазы уәзірге айнала алатын еді${beginning(2, san)}`),

  wasBetter: 'Бұдан жақсы жүріс бар еді: соны өзіңіз тауып көріңіз.',
  betterMove: (san) => `Бұдан ${san} жүрісі жақсы еді.`,
  betterDoes: (san, deeds) =>
    `Бұдан ${san === null ? 'жақсы жүріс бар' : `${san} жүрісі жақсы`} еді: ол ${deeds.map(deed).join(' әрі ')}.`,
  betterToCastle: (san) => `Рокировка жасаған дұрыс еді${san === null ? '' : `: ${san}`}.`,
  betterToTakeWith: (piece, isOtherKind, san) => {
    if (san === null) return 'Басқа таспен алған дұрыс еді.';
    const taker = PIECE_CASES[piece].instrumental;
    return `${isOtherKind ? capital(taker) : `Басқа ${taker}`} алған дұрыс еді: ${san}.`;
  },
  chances: (color, from, to) =>
    `${capital(winning(color))} ${percent(from)} еді, енді ${percent(to)}.`,

  tryBest: (san) => `Осы позицияда шахмат бағдарламасы да ${san} жүрісін таңдайды.`,
  tryAsGood: (san, best) => `${san} жүрісі үздік ${best} жүрісінен кем емес.`,
  tryGood: (color, san, after, bestSan, best) =>
    set(
      `${san} жүрісінен кейін ${winning(color)} — ${percent(after)}, ал үздік ${bestSan} жүрісінен кейін — ${percent(best)}.`,
    ),
  tryWorse: (color, san, from, to) =>
    `${san} жүрісінен кейін ${winning(color)} ${percent(from)} емес, ${percent(to)} болар еді.`,
};
