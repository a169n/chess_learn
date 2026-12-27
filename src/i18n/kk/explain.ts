// What the review says, in Kazakh: the frames of src/review/speech.ts. Read the top of that
// file first, and docs/lessons/kazakh-guide.md for the words. The number and the order of the
// frames are the same in every language. No ending is glued to a move or a square: a noun
// behind it carries the ending (`жүрісі`, `шаршысы`).
import type { Color, PieceSymbol, Square } from '@/chess';
import type { Explain, Speaker, State, Who } from '@/review/speech';
import type { Deed } from '@/review/types';

type Case = 'base' | 'genitive' | 'accusative' | 'dative' | 'ablative' | 'instrumental';

/** The endings of a word in the order of `Case`, put behind its stem. */
const forms = (stem: string, ...ends: [string, string, string, string, string, string]) => ({
  base: stem + ends[0],
  genitive: stem + ends[1],
  accusative: stem + ends[2],
  dative: stem + ends[3],
  ablative: stem + ends[4],
  instrumental: stem + ends[5],
});

/** The case forms of the names of the pieces, for sentences. */
export const PIECE_CASES: Record<PieceSymbol, Record<Case, string>> = {
  k: forms('патша', '', 'ның', 'ны', 'ға', 'дан', 'мен'),
  q: forms('уәзір', '', 'дің', 'ді', 'ге', 'ден', 'мен'),
  r: forms('тура', '', 'ның', 'ны', 'ға', 'дан', 'мен'),
  b: forms('піл', '', 'дің', 'ді', 'ге', 'ден', 'мен'),
  n: forms('ат', '', 'тың', 'ты', 'қа', 'тан', 'пен'),
  p: forms('сарбаз', '', 'дың', 'ды', 'ға', 'дан', 'бен'),
};

/** The learner's own pieces: «атыңыз». */
const YOURS: Record<PieceSymbol, Record<Case, string>> = {
  k: forms('патшаңыз', '', 'дың', 'ды', 'ға', 'дан', 'бен'),
  q: forms('уәзіріңіз', '', 'дің', 'ді', 'ге', 'ден', 'бен'),
  r: forms('тураңыз', '', 'дың', 'ды', 'ға', 'дан', 'бен'),
  b: forms('піліңіз', '', 'дің', 'ді', 'ге', 'ден', 'бен'),
  n: forms('атыңыз', '', 'дың', 'ды', 'ға', 'дан', 'бен'),
  p: forms('сарбазыңыз', '', 'дың', 'ды', 'ға', 'дан', 'бен'),
};

/** A piece behind a square, where it takes the possessive: «e5 сарбазы». */
const ON_SQUARE: Record<Exclude<PieceSymbol, 'n'>, Record<Case, string>> = {
  k: forms('патшасы', '', 'ның', 'н', 'на', 'нан', 'мен'),
  q: forms('уәзірі', '', 'нің', 'н', 'не', 'нен', 'мен'),
  r: forms('турасы', '', 'ның', 'н', 'на', 'нан', 'мен'),
  b: forms('пілі', '', 'нің', 'н', 'не', 'нен', 'мен'),
  p: forms('сарбазы', '', 'ның', 'н', 'на', 'нан', 'мен'),
};

interface Target {
  piece: PieceSymbol;
  square: Square;
}

/** «e5 сарбазы», but «e5 шаршысындағы ат»: «e5 аты» would be "the name of e5". */
const on = ({ piece, square }: Target, form: Case = 'base') =>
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

// The sides are plural nouns; the verb that goes with them has no plural in Kazakh. The verb
// that goes with «сіз» has an ending of its own.
type SideCase = 'base' | 'genitive' | 'dative' | 'locative' | 'ablative' | 'also' | 'turn';
const NAME: Record<Who, Record<SideCase, string>> = {
  w: {
    base: 'ақтар',
    genitive: 'ақтардың',
    dative: 'ақтарға',
    locative: 'ақтарда',
    ablative: 'ақтардан',
    also: 'ақтар да',
    turn: 'ақтардікі',
  },
  b: {
    base: 'қаралар',
    genitive: 'қаралардың',
    dative: 'қараларға',
    locative: 'қараларда',
    ablative: 'қаралардан',
    also: 'қаралар да',
    turn: 'қаралардікі',
  },
  you: {
    base: 'сіз',
    genitive: 'сіздің',
    dative: 'сізге',
    locative: 'сізде',
    ablative: 'сізден',
    also: 'сіз де',
    turn: 'сіздікі',
  },
  opponent: {
    base: 'қарсылас',
    genitive: 'қарсыластың',
    dative: 'қарсыласқа',
    locative: 'қарсыласта',
    ablative: 'қарсыластан',
    also: 'қарсылас та',
    turn: 'қарсыластікі',
  },
};

/** A square stays as it is at the head of a sentence: «e5 сарбазы…». */
const cap = (text: string) =>
  /^[a-h][1-8] /.test(text) ? text : text[0].toLocaleUpperCase('kk') + text.slice(1);
const who = (side: Who, form: SideCase = 'base') => NAME[side][form];
const Who = (side: Who, form: SideCase = 'base') => cap(who(side, form));
/** The verb of a side: «сіз аласыз», «ақтар алады». The same for what belongs to it. */
const v = (side: Who, you: string, other: string) => (side === 'you' ? you : other);

const other = (color: Color): Color => (color === 'w' ? 'b' : 'w');

/** A piece with its colour: «қара атты», «ақ атыңызды». Alone «атты» would also mean "named". */
const owned = (side: Who, color: Color, piece: PieceSymbol, form: Case) =>
  `${color === 'w' ? 'ақ' : 'қара'} ${(side === 'you' ? YOURS : PIECE_CASES)[piece][form]}`;
const mine = (s: Speaker, piece: PieceSymbol, form: Case = 'base') =>
  owned(s.me, s.color, piece, form);
const theirs = (s: Speaker, piece: PieceSymbol, form: Case = 'base') =>
  owned(s.foe, other(s.color), piece, form);
/** The piece that has moved. */
const moved = (s: Speaker, form: Case = 'base') => mine(s, s.piece, form);

/**
 * What a side wins, before «ұтады»: a piece of the other side, or no piece's worth exactly.
 * There are many pawns: «сарбаз ұтады» is "wins a pawn", whichever it is.
 */
const gain = (piece: PieceSymbol | null, name: (piece: PieceSymbol) => string) => {
  if (piece === null) return 'материал';
  return piece === 'p' ? 'сарбаз' : name(piece);
};

/** «және» between inserted values. */
const list = (targets: Target[], form: Case = 'base', and = ' және ') =>
  targets.map((target) => on(target, form)).join(and);

const traded = ({ own, piece }: { own: PieceSymbol; piece: PieceSymbol }) =>
  own === piece ? TWO[own] : `${PIECE_CASES[own].accusative} ${PIECE_CASES[piece].dative}`;

/** «рокировка жасайды», «рокировка жасауға», «рокировка жасайтын» */
type DeedForms = [does: string, toDo: string, doing: string];

/** What a move does. */
function deed(done: Deed): DeedForms {
  const verb = (before: string, ...ends: DeedForms): DeedForms => [
    `${before} ${ends[0]}`,
    `${before} ${ends[1]}`,
    `${before} ${ends[2]}`,
  ];
  const take: DeedForms = ['алады', 'алуға', 'алатын'];
  const lead: DeedForms = ['алып кетеді', 'алып кетуге', 'алып кететін'];
  const make: DeedForms = ['жасайды', 'жасауға', 'жасайтын'];
  const put: DeedForms = ['қояды', 'қоюға', 'қоятын'];
  const open: DeedForms = ['ашады', 'ашуға', 'ашатын'];
  const defend: DeedForms = ['қорғайды', 'қорғауға', 'қорғайтын'];
  const near: DeedForms = ['жақындатады', 'жақындатуға', 'жақындататын'];
  switch (done.kind) {
    case 'castles':
      return ['патшаны қауіпсіз жерге алып кетеді', 'рокировка жасауға', 'рокировка жасайтын'];
    case 'other-taker':
      return verb('басқа таспен', ...take);
    case 'other-promotion':
    case 'promotes':
      return verb(
        `сарбазды ${PIECE_CASES[done.piece].dative}`,
        ...(['айналдырады', 'айналдыруға', 'айналдыратын'] as DeedForms),
      );
    case 'saves':
      if (done.how === 'moves') {
        return verb(`шабуыл астындағы ${PIECE_CASES[done.piece].accusative}`, ...lead);
      }
      return done.how === 'defends'
        ? verb(on(done, 'accusative'), ...defend)
        : verb(on(done, 'accusative'), 'құтқарады', 'құтқаруға', 'құтқаратын');
    case 'takes':
      return verb(on(done, 'accusative'), ...take);
    case 'takes-back':
      return verb(`${done.square} шаршысында жауап ретінде тас`, ...take);
    case 'trades':
      return verb(traded(done), 'айырбастайды', 'айырбастауға', 'айырбастайтын');
    case 'attacks':
      return verb(
        `${list(done.targets, 'dative')} ${done.targets.length > 1 ? 'қатар ' : ''}шабуыл`,
        ...make,
      );
    case 'pins':
      return verb(on(done, 'accusative'), 'байлайды', 'байлауға', 'байлайтын');
    case 'answers-check':
      return done.how === 'king'
        ? verb('патшаны шахтан', ...lead)
        : verb('патшаны шахтан', 'қалқалайды', 'қалқалауға', 'қалқалайтын');
    case 'develops':
      return verb('тасты', 'өрістетеді', 'өрістетуге', 'өрістететін');
    case 'centre':
      return verb('орталыққа сарбаз', ...put);
    case 'controls':
      return verb(`${done.square} шаршысын сарбазбен бақылауға`, ...take);
    case 'opens-way':
      return verb(`${on(done, 'dative')} жол`, ...open);
    case 'pushes-passed':
      return verb('өтетін сарбазбен алға', 'жүреді', 'жүруге', 'жүретін');
    case 'stops-pawn':
      return verb(
        `${done.square} шаршысындағы өтетін сарбазды`,
        ...(['тоқтатады', 'тоқтатуға', 'тоқтататын'] as DeedForms),
      );
    case 'nears-pawn':
      return verb(`патшаны ${done.square} шаршысындағы өтетін сарбазға`, ...near);
    case 'king-to-centre':
      return verb('патшаны орталыққа', ...near);
    case 'rook-to-file':
      return verb(
        done.isOpen ? 'тураны ашық тік жолға' : 'тураны өз сарбаздары жоқ тік жолға',
        ...put,
      );
    case 'checks':
      return verb('шах', 'береді', 'беруге', 'беретін');
    case 'frees':
      return verb(
        `${PIECE_CASES[done.piece].dative} бұрынғы ${done.from} шаршының орнына ${done.to} шаршы`,
        ...open,
      );
    case 'prevents':
      return verb(`${done.san} жүрісіне жол`, 'бермейді', 'бермеуге', 'бермейтін');
    case 'guards':
      return verb(on(done, 'accusative'), ...defend);
    case 'presses':
      return verb(`${on(done, 'dative')} қысым`, ...make);
    case 'connects-rooks':
      return verb('тураларды бір-бірімен', 'қосады', 'қосуға', 'қосатын');
    case 'gives-air':
      return verb('патшаға қашатын шаршы', ...open);
  }
}

const doing = (deeds: Deed[]) => deeds.map((done) => deed(done)[0]).join(' әрі ');
/** «тасты өрістетуге», before «болады» */
const toDo = (deeds: Deed[]) => deeds.map((done) => deed(done)[1]).join(' әрі ');
/** «тасты өрістететін», before «жүріс» */
const that = (deeds: Deed[]) => deeds.map((done) => deed(done)[2]).join(' әрі ');
/** «тасты өрістету»: the same as `toDo` without its ending. */
const theDeed = (deeds: Deed[]) => deeds.map((done) => deed(done)[1].slice(0, -2)).join(' әрі ');

/** «3 жүрісте»: the number stays with its word, which is the same for every number. */
const inMoves = (n: number) => `${n}\u00A0жүрісте`;

/** What stands behind «мат қоя алатын еді»: «: Фxf7#.», «: бірінші жүріс — Фg7+.» */
const beginning = (n: number, san: string | null) => {
  if (san === null) return '.';
  return n === 1 ? `: ${san}.` : `: бірінші жүріс — ${san}.`;
};

const colon = (san: string | null) => (san === null ? '' : `: ${san}`);
/** «Bxa8» or «Nxc7+, содан кейін gxf5» */
const row = ([first, then]: string[]) => (then ? `${first}, содан кейін ${then}` : first);

/** How the game stands for a side, as half a sentence. */
const stands = (side: Who, state: State) =>
  ({
    winning: `${who(side)} жеңіп ${v(side, 'тұрсыз', 'тұр')}`,
    better: `${who(side, 'genitive')} ${v(side, 'позицияңыз', 'позициясы')} жақсырақ`,
    level: 'күш тең',
    worse: `${who(side, 'genitive')} ${v(side, 'позицияңыз', 'позициясы')} нашарлау`,
    lost: `${who(side, 'genitive')} ${v(side, 'позицияңыз', 'позициясы')} жеңіліске жақын`,
  })[state];

const stood = (side: Who, state: State) =>
  ({
    winning: `${who(side)} жеңіп тұрған ${v(side, 'едіңіз', 'еді')}`,
    better: `${who(side, 'genitive')} ${v(side, 'позицияңыз', 'позициясы')} жақсырақ еді`,
    level: 'күш тең еді',
    worse: `${who(side, 'genitive')} ${v(side, 'позицияңыз', 'позициясы')} онсыз да нашар еді`,
    lost: `${who(side, 'genitive')} ${v(side, 'позицияңыз', 'позициясы')} онсыз да жеңіліске жақын еді`,
  })[state];

const isBad = (state: State) => state === 'worse' || state === 'lost';

/** The state a move leads to, behind the one it began with. */
const NOW: Record<State, string> = {
  winning: 'жеңіс әлі де жақын',
  better: 'артықшылық бұрынғыдай емес',
  level: 'күш тең',
  worse: 'қарсы жақтың позициясы жақсырақ',
  lost: 'партия жеңіліске жақын',
};

/** The same state on both sides of the move, only less of it. */
const slipping = (me: Who, foe: Who, state: State) =>
  ({
    winning: `${who(me, 'genitive')} ${v(me, 'артықшылығыңыз', 'артықшылығы')} әлі үлкен, бірақ азайды`,
    better: `${who(me, 'genitive')} ${v(me, 'артықшылығыңыз', 'артықшылығы')} азайды`,
    level: `таразы ${who(foe, 'genitive')} ${v(foe, 'жағыңызға', 'жағына')} ауды`,
    worse: `${who(me, 'dative')} бұрынғыдан да қиын болды`,
    lost: `${who(me, 'locative')} үміт азайып барады`,
  })[state];

const change = (me: Who, foe: Who, from: State, to: State) =>
  from === to ? slipping(me, foe, from) : `${stood(me, from)}, енді ${NOW[to]}`;

/** What is attacked: the piece on a square, or the one that has just moved. */
const hit = (s: Speaker, piece: PieceSymbol, square: Square | null, form: Case) =>
  square ? on({ piece, square }, form) : mine(s, piece, form);

const taker = (piece: PieceSymbol, isOtherKind: boolean) =>
  `${isOtherKind ? '' : 'басқа '}${PIECE_CASES[piece].instrumental}`;

const answer = (s: Speaker) => `${who(s.foe, 'genitive')} ${v(s.foe, 'жауабыңыз', 'жауабы')}`;

/** A particle that follows the last sound of the word: «ат та», «піл де». */
const TOO: Record<PieceSymbol, string> = { k: 'да', q: 'де', r: 'да', b: 'де', n: 'та', p: 'да' };

export const explain: Explain = {
  checkmate: [
    () => 'Мат: партия аяқталды.',
    (s) => `${s.san} — бұл мат. Енді құтылу мүмкін емес.`,
    (s) => `Мат. ${cap(theirs(s, 'k', 'genitive'))} баратын жері жоқ.`,
    (s) => `Соңғы жүріс — ${s.san}: мат.`,
  ],
  stalemate: [
    (s) =>
      `Бұл — пат: ${who(s.foe, 'genitive')} жүретін ${v(s.foe, 'жүрісіңіз', 'жүрісі')} жоқ, партия тең аяқталды.`,
    (s) =>
      `Пат, демек ойын тең: ${who(s.foe)} жүре ${v(s.foe, 'алмайсыз', 'алмайды')}, бірақ ${v(s.foe, 'патшаңыз', 'патшасы')} шах астында емес.`,
    (s) =>
      `Пат болып, партия тең аяқталды: ${s.san} жүрісінен кейін ${who(s.foe, 'locative')} жүріс қалмады.`,
    (s) => `${Who(s.foe, 'locative')} жүріс те жоқ, шах та жоқ: бұл — пат, тең ойын.`,
  ],
  deadDraw: [
    () => 'Бұл жүріс ештеңені өзгертпейді: екі жақта да мат қоюға жететін тас қалмады.',
    () => 'Бұл енді тең ойын: мұндай таспен ешкім мат қоя алмайды.',
    () => 'Қалай жүрсе де, ойын тең болады: мат қоятын тас қалмады.',
    () => 'Енді екі жақ та мат қоя алмайды.',
  ],

  theory: [
    (_s, { name }) => (name ? `Белгілі дебют: ${name}.` : null),
    (_s, { name }) => (name ? `Бұл бастаудың өз атауы бар: ${name}.` : null),
    (_s, { name }) => (name ? `Осы жүрістен кейін шыққаны — ${name}.` : null),
    (_s, { name }) => (name ? `Дебют кітабында бұл былай аталады: ${name}.` : null),
    (_s, { name }) => (name ? `${name}: көп партия осылай басталады.` : null),
    (_s, { name }) => (name ? null : 'Дебюттегі белгілі жүріс.'),
    (_s, { name }) => (name ? null : 'Әзірге бәрі дебют кітабындағыдай.'),
    (_s, { name }) => (name ? null : 'Бұл жолмен бұрын да көп ойыншы жүрген.'),
    (s, { name }) => (name ? null : `Дебют кітабы ${s.san} жүрісін жақсы біледі.`),
    (_s, { name }) => (name ? null : 'Жаңалық жоқ: бұл — дебют кітабындағы жүріс.'),
  ],
  forced: [
    () => 'Мұнда жүруге болатын жалғыз жүріс осы еді.',
    () => 'Таңдау болған жоқ: бір ғана жүріс мүмкін, ол — осы.',
    (s) => `${Who(s.me, 'locative')} басқа жүріс болған жоқ.`,
    () => 'Мұнда басқа жүрістің бәрі ережеге қайшы.',
    (s) => `Тек ${s.san} жүрісі ғана мүмкін еді.`,
  ],

  allowsMate: [
    (s, { n }) => `Енді ${who(s.foe)} ${inMoves(n)} мат қоя ${v(s.foe, 'аласыз', 'алады')}.`,
    (s, { n }) =>
      `${s.san} жүрісі ${who(s.foe, 'dative')} ${inMoves(n)} мат қоюға мүмкіндік береді.`,
    (s, { n }) => `${cap(mine(s, 'k', 'dative'))} нағыз қауіп төнді: ${inMoves(n)} мат.`,
    (_s, { n }) => `Енді қандай қауіп бар? Ең үлкені: ${inMoves(n)} мат.`,
    (s, { n }) => `Тақтада ${inMoves(n)} мат тұр, ал кезек — ${who(s.foe, 'turn')}.`,
  ],
  missedMate: [
    (s, { n, san }) =>
      `${Who(s.me)} ${inMoves(n)} мат қоя алатын ${v(s.me, 'едіңіз', 'еді')}${beginning(n, san)}`,
    (_s, { n, san }) =>
      `Партияны аяқтауға болатын еді, ${inMoves(n)} мат бар еді${beginning(n, san)}`,
    (s, { n, san }) =>
      `${cap(theirs(s, 'k'))} торға түскен еді, ${inMoves(n)} мат қоюға болатын еді${beginning(n, san)}`,
    (_s, { n, san }) => `Мұнда ${inMoves(n)} мат бар еді${beginning(n, san)}`,
    (s, { n, san }) =>
      `${s.san} жүрісі партиядағы ең үлкен мүмкіндікті жіберіп алады. Мұнда ${inMoves(n)} мат бар еді${beginning(n, san)}`,
  ],
  hangs: [
    (s, { reply, ...f }) =>
      `${s.san} жүрісінен кейін ${on(f)} қорғаусыз қалады: ${who(s.foe)} оны ${reply} жүрісімен ${v(s.foe, 'аласыз', 'алады')}.`,
    (s, f) =>
      `${f.square} шаршысындағы ${mine(s, f.piece, 'accusative')} ешкім қорғамайды, ${who(s.foe)} оны ${f.reply} жүрісімен ${v(s.foe, 'аласыз', 'алады')}.`,
    (s, f) =>
      f.square === s.to
        ? `${f.square} шаршысында ${mine(s, f.piece, 'accusative')} жай ғана алуға болады: ${f.reply}.`
        : `Енді ${on(f, 'accusative')} ешкім күзетпейді: ${f.reply}.`,
    (_s, f) => `Енді не шабуыл астында? ${cap(on(f))}: қорғаушысы жоқ, жауабы — ${f.reply}.`,
    (s, f) => `${s.san} жүрісі ${on(f, 'accusative')} тағдырдың еркіне тастайды: ${f.reply}.`,
    (_s, f) => `Бар мәселе ${f.reply} жүрісінде: ${on(f)} шабуыл астында әрі қорғаусыз.`,
    (s, f) =>
      s.takes && f.square === s.to
        ? null
        : `${cap(on(f))} тегін беріледі: ${who(s.foe)} ${f.reply} жүрісін ${v(s.foe, 'жасайсыз', 'жасайды')}.`,
    (_s, f) => `${cap(on(f, 'dative'))} қараңыз: қорғаушысы жоқ, ал ${f.reply} жүрісі бар.`,
  ],
  leaves: [
    (s, { reply, ...f }) =>
      `${s.san} жүрісінен кейін ${on(f)} қорғаушысынан айырылады: ${who(s.foe)} оны ${reply} жүрісімен ${v(s.foe, 'аласыз', 'алады')}.`,
    (s, f) =>
      `${cap(moved(s))} ${on(f, 'accusative')} қорғап тұрған еді. Енді оны ешкім қорғамайды: ${f.reply}.`,
    (s, f) =>
      `${cap(on(f, 'dative'))} ${moved(s)} бұрынғы орнында керек еді. Енді ${f.reply} жүрісі бар.`,
    (s, f) => `${s.san} жүрісі ${on(f, 'accusative')} соңғы қорғаушысынан айырады: ${f.reply}.`,
    (s, f) =>
      `${cap(moved(s, 'genitive'))} жұмысы бар еді: ${on(f, 'accusative')} күзету. Енді ${f.reply} жүрісі бар.`,
  ],
  notSaved: [
    (s, { line, ...f }) =>
      line.length > 1
        ? `${cap(on(f))} шабуыл астында еді, ${s.san} жүрісі оны құтқармайды: ${row(line)}.`
        : `${cap(on(f))} шабуыл астында еді, ${s.san} жүрісі оны құтқармайды: ${who(s.foe)} оны ${line[0]} жүрісімен ${v(s.foe, 'аласыз', 'алады')}.`,
    (_s, { line, ...f }) =>
      `${cap(on(f, 'dative'))} қауіп төніп тұрған еді, әлі де солай: ${row(line)}.`,
    (s, { line, ...f }) =>
      `${s.san} жүрісі басқа жаққа қарайды, ал ${on(f)} шабуыл астында: ${row(line)}.`,
    (_s, { line, ...f }) =>
      `Алдымен ${on(f, 'accusative')} құтқару керек еді. Енді жауабы — ${row(line)}.`,
    (s, { line, ...f }) =>
      `${Who(s.foe)} ${on(f, 'accusative')} көздеп тұрған ${v(s.foe, 'едіңіз', 'еді')}, енді ${v(s.foe, 'дегеніңізге жетесіз', 'дегеніне жетеді')}: ${row(line)}.`,
    (_s, { line, ...f }) =>
      `Осы жүріске дейін не шабуыл астында еді? ${cap(on(f))}. Ол сол күйі қалды: ${row(line)}.`,
  ],
  losesPiece: [
    (s, { piece, reply }) =>
      `${s.san} жүрісінен кейін ${answer(s)} — ${reply}: ${who(s.me)} ${mine(s, piece, 'ablative')} ${v(s.me, 'айырыласыз', 'айырылады')}, орнына аз ${v(s.me, 'аласыз', 'алады')}.`,
    (s, { piece, reply }) =>
      `${Who(s.foe)} ${reply} жүрісімен ${mine(s, piece, 'accusative')} ${v(s.foe, 'аласыз', 'алады')}, ал орнына бұдан арзанын ${v(s.foe, 'бересіз', 'береді')}.`,
    (s, { piece, reply }) =>
      `${cap(mine(s, piece, 'genitive'))} қорғаушысы бар, бірақ мұнда ол жеткіліксіз: ${reply}.`,
    (s, { piece, reply }) =>
      `${s.san} жүрісінің құны — ${mine(s, piece)}: ${reply} жүрісінен кейін орнына тым аз қайтады.`,
    (s, { piece, reply }) =>
      `${Who(s.foe)} ${reply} жүрісімен ${mine(s, piece, 'accusative')} алып, пайдада ${v(s.foe, 'қаласыз', 'қалады')}.`,
    (s, { piece, reply }) =>
      `${reply} жүрісінен кейін не алынатынын санап көріңіз: ${mine(s, piece)} орнына алынғаннан қымбат.`,
    (s, { piece, reply }) =>
      `${reply} жүрісінен кейінгі айырбас тең бе? Жоқ, ${mine(s, piece)} тым арзанға кетеді.`,
    (s, { piece, reply }) =>
      `Қорғаныс бар, бірақ ол құтқармайды: ${reply} жүрісі ${mine(s, piece, 'accusative')} арзанырақ тасқа ұтады.`,
  ],
  losesPawn: [
    (s, { reply }) =>
      `${s.san} жүрісінен кейін ${answer(s)} — ${reply}: ${who(s.me)} сарбаздан ${v(s.me, 'айырыласыз', 'айырылады')}.`,
    (s, { reply }) => `${s.san} жүрісінің құны — бір сарбаз: ${reply}.`,
    (s, { reply }) =>
      `${Who(s.foe)} ${reply} жүрісімен сарбазды алып ${v(s.foe, 'кетесіз', 'кетеді')}.`,
    (_s, { reply }) => `${reply} жүрісінен кейін бір сарбаз кем, оны қайтару мүмкін емес.`,
    (_s, { reply }) => `Бар болғаны сарбаз, бірақ ол да есепте: ${reply}.`,
  ],
  losesMaterial: [
    (s, { reply }) =>
      `${s.san} жүрісінен кейін ${answer(s)} — ${reply}: ${who(s.me)} материалдан ${v(s.me, 'айырыласыз', 'айырылады')}.`,
    (s, { reply }) =>
      `${reply} жүрісінен басталатын айырбас ${who(s.foe, 'genitive')} ${v(s.foe, 'пайдаңызға', 'пайдасына')} аяқталады.`,
    (s, { reply }) => `${s.san} жүрісінің құны — материал: бәрі ${reply} жүрісінен басталады.`,
    (s, { reply }) =>
      `${reply} жүрісінен кейін тастар бірінен соң бірі алынады, соңында ${who(s.me, 'locative')} материал кем.`,
  ],
  losesNext: [
    (s, { reply, piece, then }) =>
      `${s.san} жүрісінен кейін ${who(s.foe)} алдымен ${reply}, содан кейін ${then} жүрісімен ${mine(s, piece, 'accusative')} ${v(s.foe, 'аласыз', 'алады')}.`,
    (s, { reply, piece, then }) =>
      `Қауіп бір жүріс тереңде: алдымен ${reply}, келесі ${then} жүрісі ${mine(s, piece, 'accusative')} алады.`,
    (s, { reply, piece, then }) =>
      `Алдымен ${reply}, одан кейін кезек ${mine(s, piece, 'dative')} келеді: ${then}.`,
    (s, { reply, piece, then }) =>
      `${Who(s.foe, 'locative')} екі жүрістік соққы бар: ${reply}, сосын ${then}, ${mine(s, piece)} алынады.`,
    (s, { reply, piece, then }) =>
      `${s.san} жүрісі ${reply} жауабын ескермейді: одан кейін ${then} жүрісі ${mine(s, piece, 'accusative')} алады.`,
  ],
  losesToFork: [
    (s, { reply, piece, then }) =>
      `${s.san} жүрісінен кейін ${who(s.foe)} ${reply} жүрісімен шанышқы жасап, келесі жүрісте ${mine(s, piece, 'accusative')} ${v(s.foe, 'аласыз', 'алады')}: ${then}.`,
    (s, { reply, piece, then }) =>
      `${reply} — шанышқы: қатар екі нысана, алынатыны — ${mine(s, piece)}, ${then}.`,
    (s, { reply, piece, then }) =>
      `${s.san} жүрісі шанышқыға жол береді: ${reply}. Бәрін құтқару мүмкін емес, ${then} жүрісі ${mine(s, piece, 'accusative')} алады.`,
    (s, { reply, piece, then }) =>
      `Бір жүріс, екі нысана. ${Who(s.foe)} ${reply} жүрісімен шанышқы жасап, ${mine(s, piece, 'accusative')} ${v(s.foe, 'аласыз', 'алады')}: ${then}.`,
  ],
  losesLater: [
    (s, { piece, n, line }) => {
      const start = `${s.san} жүрісінен кейін ${who(s.foe)}`;
      const wins = `${gain(piece, (each) => mine(s, each, 'accusative'))} ${v(s.foe, 'ұтасыз', 'ұтады')}`;
      if (n === 1) return `${start} ${wins}: ${line[0]}.`;
      return `${start} ${inMoves(n)} ${wins}: ${line.length > 1 ? '' : 'бірінші жүріс — '}${line.join(' ')}.`;
    },
    (s, { piece, n, line }) => {
      const lost = gain(piece, (each) => mine(s, each));
      return n === 1
        ? `${line[0]} жүрісі ${who(s.foe, 'dative')} ${lost} әкеледі.`
        : `${s.san} жүрісінің құны — ${lost}, бірақ бірден емес: ${n}\u00A0жүріс керек, біріншісі — ${line[0]}.`;
    },
    (s, { piece, n, line }) =>
      n > 1 && line.length > 1
        ? `Мына нұсқаны қараңыз: ${line.join(' ')}. Соңында ${who(s.me, 'locative')} ${gain(piece, (each) => `бір ${PIECE_CASES[each].base}`)} кем болады.`
        : null,
    (s, { piece, n, line }) =>
      n === 1
        ? `${s.san} жүрісі ${gain(piece, (each) => mine(s, each, 'accusative'))} беріп қояды: ${line[0]}.`
        : `Бәрі ${line[0]} жүрісінен басталады, ${n}\u00A0жүрістен кейін ${who(s.me, 'locative')} ${gain(piece, (each) => `бір ${PIECE_CASES[each].base}`)} кем болады.`,
    (s, { piece, n, line }) =>
      `Енді ${who(s.foe, 'locative')} ${line[0]} жүрісі бар, ол ${n === 1 ? '' : `${inMoves(n)} `}${gain(piece, (each) => mine(s, each, 'accusative'))} ұтады.`,
  ],
  letsThrough: [
    (s, { square }) =>
      `${s.san} жүрісінен кейін ${square} сарбазын шығынсыз тоқтату енді мүмкін емес.`,
    (s, { square }) =>
      `${Who(s.foe, 'genitive')} ${square} ${v(s.foe, 'сарбазыңыз', 'сарбазы')} алға кетті: оны тоқтату үшін материал беру керек.`,
    (s, { square }) =>
      `${s.san} жүрісі ${square} сарбазын назардан тыс қалдырады: ол уәзір болуға бара жатыр.`,
    (_s, { square }) =>
      `${square} сарбазы соңғы көлденең жолдан алыс па? Жоқ, енді ол өтіп кетеді.`,
  ],

  losesTime: [
    (s, { reply, piece, square }) =>
      `${s.san} жүрісінен кейін ${who(s.foe)} ${reply} жүрісімен ${hit(s, piece, square, 'dative')} шабуыл жасап, уақыт ${v(s.foe, 'ұтасыз', 'ұтады')}.`,
    (s, { reply, piece, square }) =>
      `${reply} жүрісі ${hit(s, piece, square, 'dative')} шабуыл жасайды, келесі жүріс қашуға кетеді.`,
    (s, { reply, piece, square }) =>
      `${cap(hit(s, piece, square, 'accusative'))} қуалауға болады: ${who(s.foe)} ${reply} жүрісімен уақыт ${v(s.foe, 'ұтасыз', 'ұтады')}.`,
    (s, { reply, piece, square }) =>
      `Енді ${hit(s, piece, square, 'dative')} не шабуыл жасайды? ${reply} жүрісі, сондықтан онымен тағы жүруге тура келеді.`,
    (s, { reply, piece, square }) =>
      `${reply} жүрісі ${hit(s, piece, square, 'dative')} шабуыл жасайды: бұл — ${who(s.foe, 'dative')} пайдалы, ${who(s.me, 'dative')} артық жүріс.`,
  ],
  earlyQueen: [
    (s, { reply }) =>
      `Уәзір ерте шықты: ${who(s.foe)} ${reply} жүрісімен оған шабуыл жасап, уақыт ${v(s.foe, 'ұтасыз', 'ұтады')}.`,
    (_s, { reply }) =>
      `Тым ерте шыққан уәзірді қуалай береді: ${reply} жүрісі оған шабуыл жасайды, ол тағы кетуі керек.`,
    (s, { reply }) =>
      `${Who(s.foe)} ${reply} жүрісімен уәзірге шабуыл жасап, тегін бір жүріс ${v(s.foe, 'аласыз', 'алады')}.`,
    (_s, { reply }) =>
      `Уәзір орнында күте тұрса болатын еді. Енді ${reply} жүрісінен кейін оған жаңа шаршы керек.`,
  ],
  opensKing: [
    (s, { reply }) =>
      `${s.san} жүрісі ${who(s.me, 'genitive')} өз ${v(s.me, 'патшаңызға', 'патшасына')} жол ашады: ${who(s.foe)} ${reply} жүрісімен шах ${v(s.foe, 'бересіз', 'береді')}.`,
    (s, { reply }) => `${cap(moved(s))} патшаны қалқалап тұрған еді. Енді ${reply} — шах.`,
    (s, { reply }) =>
      `${cap(moved(s, 'genitive'))} артында патша тұрған еді, ${reply} жүрісі оған бірден жетеді.`,
    (s, { reply }) => `${s.san} жүрісінен кейін патша ашықта қалды: ${reply} — шах.`,
  ],
  noCastling: [
    (s) =>
      `${s.san} жүрісінен кейін ${who(s.me)} енді рокировка жасай ${v(s.me, 'алмайсыз', 'алмайды')}.`,
    () => 'Патша жүрді, енді рокировка болмайды.',
    (s) =>
      `Уәзірлер тақтада тұрғанда патшаға рокировка керек, ал ${s.san} жүрісі одан бас тартады.`,
    (s) => `${s.san} жүрісінің құны — рокировка: патша бір рет жүрсе, оны жасауға болмайды.`,
  ],
  checkedOut: [
    (s, { reply }) =>
      `${s.san} жүрісінен кейін ${who(s.foe)} ${reply} жүрісімен шах ${v(s.foe, 'бересіз', 'береді')}: патша шахтан қашып, рокировка жасай алмай қалады.`,
    (_s, { reply }) => `${reply} жүрісі патшаны орнынан қозғайды, енді рокировка болмайды.`,
    (s, { reply }) =>
      `${s.san} жүрісі ${reply} шахына жол береді. Патша жүруі керек, сондықтан рокировка болмайды.`,
    (_s, { reply }) => `Бір ғана шах, ${reply}, және патша рокировка жасап үлгермей қалды.`,
  ],
  getsPinned: [
    (s, { reply, ...f }) =>
      `${s.san} жүрісінен кейін ${who(s.foe)} ${reply} жүрісімен ${on(f, 'accusative')} ${v(s.foe, 'байлайсыз', 'байлайды')}: оның артында патша тұр.`,
    (_s, { reply, ...f }) =>
      `${reply} жүрісі ${on(f, 'accusative')} байлайды: артында патша тұрғандықтан, ол сызықтан шыға алмайды.`,
    (_s, { reply, ...f }) =>
      `${reply} жүрісінен кейін ${on(f)} сызықтан шыға алмайды: артында патша тұр.`,
    (s, { reply, ...f }) =>
      `${s.san} жүрісі ${who(s.foe, 'dative')} ${on(f, 'accusative')} байлауға мүмкіндік береді: ${reply}.`,
  ],
  samePiece: [
    (s) => `Аттар мен пілдердің бәрі шықпай тұрып, сол ${PIECE_CASES[s.piece].base} қайта жүрді.`,
    (s) => `Тағы да сол ${PIECE_CASES[s.piece].base}, ал басқа тастар әлі қозғалған жоқ.`,
    (s) => `${cap(moved(s))} екінші рет жүрді, ал бұл жүріс орнында тұрған тастарға керегірек еді.`,
    (s) => `Қай тастар әлі орнында? Бұл жүріс ${moved(s, 'dative')} қарағанда соларға керегірек.`,
  ],
  tooEarly: [
    (s) =>
      `${cap(PIECE_CASES[s.piece].instrumental)} жүруге әлі ерте: аттар мен пілдердің көбі орнынан шыққан жоқ.`,
    (s) => `${cap(moved(s))} күте тұрады. Алдымен аттар мен пілдер шығады.`,
    (s) => `Керісінше дұрысырақ: алдымен аттар мен пілдер, ${PIECE_CASES[s.piece].base} — кейін.`,
    (s) => `${cap(moved(s))} жолға шықты, ал аттар мен пілдер әлі ұйықтап жатыр.`,
  ],
  edgePawn: [
    () => 'Шеткі сарбаздың жүрісі тасты өрістетпейді, орталықтан да орын алмайды.',
    (s) => `${s.san} — тақтаның шетіндегі жүріс, ал тастар орнында күтіп тұр.`,
    () => 'Дебютте күрес орталық үшін жүреді, ал бұл сарбаз одан алыс.',
    () => 'Партияның басында шеткі сарбаздың пайдасы аз: тас шықпады, орталық сол күйінде.',
  ],
  edgeKnight: [
    (_s, { square, squares }) =>
      `Тақтаның шетінде ат аз шаршыны бақылайды: ${square} шаршысынан — ${squares} шаршыны ғана.`,
    (_s, { square, squares }) =>
      `${square} шаршысынан ат ${squares} шаршыға жетеді, ал тақтаның ортасынан — сегіз шаршыға.`,
    (_s, { square, squares }) =>
      `Ат орталықты жақсы көреді. ${square} шаршысынан оған бар болғаны ${squares} шаршы ашық.`,
    (_s, { square, squares }) =>
      `${square} шаршысында ат жарты күшпен жұмыс істейді: ол ${squares} шаршыға ғана жетеді.`,
  ],

  missedCapture: [
    (s, { piece, san }) => {
      const missed = `${Who(s.me)} ${theirs(s, piece, 'accusative')} алмай ${v(s.me, 'қалдыңыз', 'қалды')}`;
      if (san === null) return `${missed}.`;
      return piece === 'p' ? `${missed}: ${san}.` : `${missed}: ${san} жүрісі материал ұтатын еді.`;
    },
    (s, { piece, san }) =>
      `${cap(theirs(s, piece, 'accusative'))} пайдамен алуға болатын еді${colon(san)}.`,
    (s, { piece, san }) => `${cap(theirs(s, piece))} өзі сұранып тұр еді${colon(san)}.`,
    (s, { piece, san }) =>
      `${Who(s.me)} ${theirs(s, piece, 'genitive')} жанынан өтіп ${v(s.me, 'кеттіңіз', 'кетті')}${san === null ? '' : `, ал оны ${san} жүрісі алады`}.`,
    (s, { piece, san }) =>
      `Мұнда нені алуға болатын еді? ${cap(theirs(s, piece, 'accusative'))}${san === null ? ', әрі пайдамен' : `, ${san} жүрісімен`}.`,
    (s, { piece, san }) =>
      san === null
        ? `Мұнда материал ұтуға болатын еді: ${theirs(s, piece)}.`
        : `${san} жүрісі материал ұтатын еді: ол ${theirs(s, piece, 'accusative')} алады.`,
    (s, { piece, san }) =>
      `${s.san} жүрісі ${theirs(s, piece, 'dative')} тимейді, ал оны ${san === null ? '' : `${san} жүрісімен `}алуға болатын еді.`,
    (s, { piece, san }) =>
      `${s.san} жүрісінен пайдалырақ бір жүріс бар еді: ${san === null ? `${theirs(s, piece, 'accusative')} алуға болатын` : `${san} жүрісі ${theirs(s, piece, 'accusative')} ұтады`}.`,
  ],
  missedWin: [
    (s, { piece, san, then }) =>
      `${Who(s.me)} ${theirs(s, piece, 'accusative')} ұта алатын ${v(s.me, 'едіңіз', 'еді')}${san === null ? '.' : `: алдымен ${san}, содан кейін ${then}.`}`,
    (s, { piece, san, then }) =>
      `${cap(theirs(s, piece, 'accusative'))} екі жүрісте ұтуға болатын еді${san === null ? '.' : `: ${san}, сосын ${then}.`}`,
    (s, { piece, san, then }) =>
      san === null
        ? `${cap(theirs(s, piece, 'dative'))} жетуге болатын еді: бір жүріс дайындыққа, келесісі алуға.`
        : `Алдымен ${san}, содан кейін ${then} жүрісі ${theirs(s, piece, 'accusative')} алады.`,
    (s, { piece, san, then }) =>
      `${cap(theirs(s, piece))} тым жақын еді: ${san === null ? 'бір дайындық жүрісі ғана жетпеді.' : `${san}, келесі жүрісте ${then}.`}`,
    (s, { piece, san, then }) =>
      san === null
        ? `Бір жүріс әрі қараңыз: сонда ${theirs(s, piece, 'accusative')} ұтуға болады.`
        : `${san} жүрісінен бір жүріс әрі қараңыз: ${then} жүрісі ${theirs(s, piece, 'accusative')} алады.`,
  ],
  missedLater: [
    (s, { piece, n, san }) =>
      `${Who(s.me)} ${n === 1 ? '' : `${inMoves(n)} `}${gain(piece, (each) => theirs(s, each, 'accusative'))} ұта алатын ${v(s.me, 'едіңіз', 'еді')}${beginning(n, san)}`,
    (s, { piece, n, san }) =>
      `Мұнда ${n === 1 ? '' : `${inMoves(n)} `}${gain(piece, (each) => theirs(s, each, 'accusative'))} ұтуға болатын еді${beginning(n, san)}`,
    (s, { piece, n, san }) => {
      const won = gain(piece, (each) => theirs(s, each, 'accusative'));
      const right = san === null ? 'Дұрыс жүріс' : `${san} жүрісі`;
      return n === 1
        ? `${right} ${won} ұтады.`
        : `${right} қызық нұсқаны бастайды: ${inMoves(n)} ${won} ұтуға болады.`;
    },
    (s, { piece, n, san }) => {
      const won = gain(piece, (each) => theirs(s, each, 'accusative'));
      return n === 1
        ? `${cap(won)} бірден ұтуға болатын еді${beginning(n, san)}`
        : `Мұнда әрі қарай есептеген жөн еді: ${inMoves(n)} ${won} ұтуға болады${beginning(n, san)}`;
    },
    (s, { piece, n, san }) =>
      `${s.san} жүрісі мүмкіндікті жіберіп алады: ${n === 1 ? '' : `${inMoves(n)} `}${gain(piece, (each) => theirs(s, each, 'accusative'))} ұтуға болатын еді${beginning(n, san)}`,
  ],
  missedPromotion: [
    (_s, { square, san }) => `${square} сарбазы уәзірге айнала алатын еді${beginning(2, san)}`,
    (s, { square, san }) =>
      `${Who(s.me, 'genitive')} ${square} ${v(s.me, 'сарбазыңыз', 'сарбазы')} соңғы көлденең жолға жете алатын еді${beginning(2, san)}`,
    (s, { square, san }) =>
      `${s.san} жүрісі ${square} сарбазын ұмытады. Ол уәзір бола алатын еді${beginning(2, san)}`,
    (_s, { square, san }) =>
      `Жаңа уәзір пайда болуы мүмкін еді: ${square} сарбазы ${san === null ? '' : `${san} жүрісінен кейін `}өтіп кетеді.`,
  ],

  better: [
    (_s, { san, deeds }) =>
      `Бұдан ${san === null ? 'жақсы жүріс бар' : `${san} жүрісі жақсы`} еді: ол ${doing(deeds)}.`,
    (_s, { san, deeds }) => `${cap(theDeed(deeds))} дұрысырақ еді${colon(san)}.`,
    (_s, { san, deeds }) =>
      san === null
        ? `Мұнда ${that(deeds)} күштірек жүріс бар еді.`
        : `${san} жүрісі күштірек еді: ол ${doing(deeds)}.`,
    (s, { san, deeds }) => `${Who(s.me, 'dative')} ${toDo(deeds)} болатын еді${colon(san)}.`,
    (_s, { san, deeds }) =>
      san === null
        ? `${cap(that(deeds))} жүріс іздеп көріңіз.`
        : `Оның орнына ${san} жүрісі ${doing(deeds)}.`,
    (_s, { san, deeds }) =>
      `${cap(theDeed(deeds))} қалай?${san === null ? '' : ` Ол үшін ${san} жүрісі бар.`}`,
    (_s, { san, deeds }) =>
      `${san === null ? 'Басқа жүріс' : `${san} жүрісі`} көбірек береді: ол ${doing(deeds)}.`,
    (_s, { san, deeds }) =>
      san === null
        ? `Шахмат бағдарламасы ${that(deeds)} жүрісті көріп тұр.`
        : `Шахмат бағдарламасы ${san} жүрісін қалайды: ол ${doing(deeds)}.`,
    (_s, { san, deeds }) => `${cap(toDo(deeds))} ең қолайлы сәт еді${colon(san)}.`,
    (s, { san, deeds }) =>
      `${san === null ? 'Дұрыс жүріспен' : `${san} жүрісімен`} ${who(s.me, 'dative')} ${toDo(deeds)} болар еді.`,
    (_s, { san, deeds }) =>
      san === null
        ? `${cap(that(deeds))} жүрісті іздеу керек еді.`
        : `Іздейтін жүріс — ${san}: ол ${doing(deeds)}.`,
    (_s, { san, deeds }) => `Мұнда ${theDeed(deeds)} керек еді${colon(san)}.`,
  ],
  betterPlain: [
    (_s, { san }) =>
      san === null
        ? 'Бұдан жақсы жүріс бар еді: соны өзіңіз тауып көріңіз.'
        : `Бұдан ${san} жүрісі жақсы еді.`,
    (_s, { san }) =>
      san === null
        ? 'Мұнда күштірек жүріс бар еді. Көріп тұрсыз ба?'
        : `${san} жүрісі күштірек еді.`,
    (_s, { san }) =>
      san === null ? 'Басқа жүріс көбірек береді: соны іздеңіз.' : `${san} жүрісі көбірек береді.`,
    (_s, { san }) =>
      san === null ? 'Ал сіз қалай жүрер едіңіз?' : `Оның орнына ${san} жүрісін жасаған дұрыс еді.`,
    (_s, { san }) =>
      san === null
        ? 'Шахмат бағдарламасының ойы басқа. Қандай?'
        : `Шахмат бағдарламасы ${san} жүрісін таңдайды.`,
    (_s, { san }) =>
      san === null ? 'Тағы бір қараңыз: бұдан жақсы жүріс бар.' : `Дұрыс жүріс — ${san}.`,
  ],
  betterToCastle: [
    (_s, { san }) => `Рокировка жасаған дұрыс еді${colon(san)}.`,
    (_s, { san }) =>
      `Патша қауіпсіз жерге баратын кез еді: рокировка${san === null ? '' : `, ${san},`} жақсырақ болатын.`,
    (s, { san }) =>
      `${Who(s.me)} рокировка жасай алатын ${v(s.me, 'едіңіз', 'еді')}, сәті де келіп тұрған${colon(san)}.`,
    (_s, { san }) => `Алдымен рокировка${san === null ? '' : `, ${san}`}, қалғаны кейін.`,
  ],
  betterToTakeWith: [
    (_s, { san, piece, isOtherKind }) =>
      san === null
        ? 'Басқа таспен алған дұрыс еді.'
        : `${cap(taker(piece, isOtherKind))} алған дұрыс еді: ${san}.`,
    (_s, { san, piece, isOtherKind }) =>
      san === null
        ? 'Тасты алу дұрыс еді, бірақ бұлай емес.'
        : `Тасты алу дұрыс еді, бірақ ${taker(piece, isOtherKind)}: ${san}.`,
    (_s, { san, piece, isOtherKind }) =>
      san === null
        ? 'Мұнда тасты әртүрлі алуға болады. Қайсысы жақсы?'
        : `Тасты ${taker(piece, isOtherKind)} алған ең жақсысы: ${san}.`,
    (_s, { san, piece, isOtherKind }) =>
      san === null
        ? 'Нысана дұрыс, бірақ оны жақсырақ алуға болатын еді.'
        : `Нысана дұрыс, бірақ оны ${taker(piece, isOtherKind)} алған жақсы: ${san}.`,
  ],

  slight: [
    () => 'Кішкентай дәлсіздік, одан артық емес.',
    () => 'Бұлай да жүруге болады.',
    () => 'Қорқынышты ештеңе болған жоқ.',
    () => 'Айырмасы аз.',
    () => 'Жаман емес, бірақ дәлірек жүруге болады.',
  ],
  small: [
    (_s, { san }) =>
      san === null
        ? 'Кішкентай дәлсіздік: бұлай жүруге болады, бірақ дәлірек жүріс бар.'
        : `Кішкентай дәлсіздік: екі жүріс те жарайды, бірақ ${san} жүрісі сәл дәлірек.`,
    (_s, { san }) =>
      `Қорқынышты ештеңе болған жоқ. ${san === null ? 'Басқа жүріс' : `${san} жүрісі`} сәл ғана жақсырақ.`,
    (s, { san }) =>
      `${s.san} жүрісі жарайды, бірақ ${san === null ? 'одан сәл жақсырағы бар' : `${san} жүрісі сәл көбірек сақтайды`}.`,
    (_s, { san }) =>
      san === null
        ? 'Айырмасы аз, бірақ бар: дәлірек жүрісті іздеңіз.'
        : `Айырмасы аз, ол ${san} жүрісінің пайдасына.`,
    (_s, { san }) =>
      `Жақсы жүріс пен үздік жүрістің арасы жақын${san === null ? '. Үздігін таба аласыз ба?' : `: ${san}.`}`,
  ],
  lostAnyway: [
    (_s, { san }) =>
      `Позиция онсыз да жеңіліске жақын еді, сондықтан бұл көп нәрсені өзгертпейді.${san === null ? '' : ` Шахмат бағдарламасы ${san} жүрісін жасар еді.`}`,
    (s, { san }) =>
      `Бұл жүрісті кінәлау қиын: ${who(s.foe)} онсыз да жеңіп жатқан ${v(s.foe, 'едіңіз', 'еді')}.${san === null ? '' : ` ${san} жүрісі сәл табандырақ еді.`}`,
    (_s, { san }) =>
      `Партия бұрын шешілген еді.${san === null ? ' Тек жеңуді сәл қиындататын жүріс бар еді.' : ` ${san} жүрісінен кейін жеңу сәл қиынырақ болар еді.`}`,
    (s, { san }) =>
      `${s.san} жүрісіне дейін де жеңіліс жақын еді.${san === null ? ' Тек табандырақ жүріс бар еді.' : ` ${san} жүрісі ұзағырақ шыдар еді.`}`,
  ],
  wonAnyway: [
    (s, { san }) =>
      `${Who(s.me)} бәрібір жеңіп ${v(s.me, 'тұрсыз', 'тұр')}, сондықтан бұл көп нәрсені өзгертпейді.${san === null ? '' : ` ${san} жүрісі қарапайымырақ еді.`}`,
    (_s, { san }) =>
      `Жеңіс еш жаққа кеткен жоқ.${san === null ? ' Тек сәл дәлірек жүріс бар еді.' : ` ${san} жүрісі сәл дәлірек еді.`}`,
    (s, { san }) =>
      `Ештеңе бүлінген жоқ: ${who(s.me, 'genitive')} ${v(s.me, 'артықшылығыңыз', 'артықшылығы')} өте үлкен.${san === null ? ' Дегенмен дәлірек жүріс бар еді.' : ` Шахмат бағдарламасы ${san} жүрісін жасар еді.`}`,
    (_s, { san }) =>
      `Мұндай артықшылықта көп жүріс жеңіске апарады.${san === null ? ' Солардың бірі дәлірек еді.' : ` Ең дәлі — ${san}.`}`,
  ],
  swing: [
    (s, { from, to }) => `${cap(change(s.me, s.foe, from, to))}.`,
    (s, { from, to }) => `Бұл — маңызды сәт: ${change(s.me, s.foe, from, to)}.`,
    (s, { from, to }) =>
      `${s.san} жүрісінен кейін көрініс басқа: ${change(s.me, s.foe, from, to)}.`,
    (s, { from, to }) => `${s.san} жүрісінің құны: ${change(s.me, s.foe, from, to)}.`,
  ],
  aim: [
    (_s, { san, next, isSoon, deed: done }) =>
      san === null
        ? `Жақсырақ жүрістің жалғасы бар: ол ${doing([done])}.`
        : `${san} жүрісінің ойы мынадай: ${isSoon ? 'одан кейін' : 'сәл кейінірек'} ${next} жүрісі ${doing([done])}.`,
    (_s, { san, next, isSoon, deed: done }) =>
      san === null
        ? `Мұнда жоспар бар еді: алдымен жақсырақ жүріс, ${isSoon ? 'келесісі' : 'кейінгілердің бірі'} ${doing([done])}.`
        : `${san} — жоспардың бір бөлігі: ${isSoon ? 'содан кейін' : 'кейінірек'} ${next} жүрісі ${doing([done])}.`,
    (_s, { san, next, isSoon, deed: done }) =>
      san === null
        ? `Шахмат бағдарламасы әрі қарай ойлайды: ${isSoon ? 'келесі жүрісі' : 'оның нұсқасы'} ${doing([done])}.`
        : `Шахмат бағдарламасы ${san} жүрісін жасайды, ${isSoon ? 'содан кейін' : 'көп ұзамай'} ${next} жүрісі ${doing([done])}.`,
    (_s, { san, next, isSoon, deed: done }) =>
      san === null
        ? `${isSoon ? 'Екі' : 'Бірнеше'} жүріс алға ойлаңыз: ${theDeed([done])} үшін не керек?`
        : `${next} жүрісін көздеп, ${san} жүрісін жасаған дұрыс еді: ${isSoon ? 'ол' : 'ол сәл кейінірек'} ${doing([done])}.`,
    (_s, { san, next, isSoon, deed: done }) =>
      san === null
        ? `Үздік нұсқа ${isSoon ? 'көп ұзамай' : 'соңында'} ${doing([done])}.`
        : `${san} жүрісінен кейін күтетін нәрсе бар: ${next} жүрісі ${doing([done])}.`,
  ],

  done: {
    castles: [
      () => 'Патша қауіпсіз жерге кетеді, ал тура ойынға қосылады.',
      () => 'Рокировка бірден екі тасты жақсартады: патша мен тураны.',
      (s) =>
        `${Who(s.me)} рокировка ${v(s.me, 'жасайсыз', 'жасайды')}: патша орталықтан дер кезінде кетеді.`,
      () => 'Патша тасада, ал тура оянды.',
    ],
    takes: [
      (s, f) => `${Who(s.me)} ${on(f, 'accusative')} ${v(s.me, 'аласыз', 'алады')}.`,
      (s, f) =>
        `${cap(moved(s))} ${f.square} шаршысында алады: онда енді ${theirs(s, f.piece)} жоқ.`,
      (s, f) =>
        `${cap(on(f, 'accusative'))} алуға болатын еді, ${who(s.me)} мұны ${v(s.me, 'байқадыңыз', 'байқады')}.`,
      (_s, f) => `${cap(on(f))} тақтадан кетеді.`,
      (s, f) => `${Who(s.foe, 'locative')} бір ${PIECE_CASES[f.piece].base} кем.`,
      (s, f) => `${s.san} жүрісі ${on(f, 'accusative')} алады.`,
      (_s, f) => `Көзден таса қалмады: ${on(f)}.`,
      (s, f) =>
        s.piece === 'p' && f.piece === 'p' ? null : `${cap(on(f))} ${moved(s, 'dative')} бұйырды.`,
    ],
    'takes-back': [
      (s, f) =>
        `${Who(s.me)} ${f.square} шаршысында жауап ретінде тас ${v(s.me, 'аласыз', 'алады')}.`,
      (s, f) => `Жауапсыз қалған жоқ: ${moved(s)} ${f.square} шаршысында алады.`,
      (s, f) =>
        `${Who(s.foe)} ${f.square} шаршысында ${v(s.foe, 'алдыңыз', 'алды')}, ${who(s.me, 'also')} ${v(s.me, 'алдыңыз', 'алды')}.`,
      (s, f) => `${s.san} жүрісі ${f.square} шаршысында есеп айырысады.`,
      (s, f) => `${cap(moved(s))} ${f.square} шаршысында қарымтасын алады.`,
    ],
    trades: [
      (s, f) => `${Who(s.me)} ${traded(f)} ${v(s.me, 'айырбастайсыз', 'айырбастайды')}.`,
      (s, f) =>
        `Тең айырбас: ${who(s.me)} ${mine(s, f.own, 'accusative')} беріп, ${theirs(s, f.piece, 'accusative')} ${v(s.me, 'аласыз', 'алады')}.`,
      (s, f) => `${s.san} жүрісі ${traded(f)} тең айырбастауды ұсынады.`,
      (s, f) =>
        `Екі жақта да тас азайды: ${who(s.me)} ${traded(f)} ${v(s.me, 'айырбастайсыз', 'айырбастайды')}.`,
    ],
    saves: [
      (s, f) =>
        f.how === 'moves'
          ? `${cap(moved(s))} шабуыл астында еді, ол дер кезінде кетті.`
          : `${cap(on(f))} қауіпте еді, енді олай емес.`,
      (s, f) =>
        f.how === 'moves'
          ? `${s.san} жүрісі ${moved(s, 'accusative')} қауіпсіз жерге алып кетеді.`
          : `${s.san} жүрісі ${on(f, 'accusative')} ${f.how === 'defends' ? 'қорғайды' : 'құтқарады'}.`,
      (s, f) =>
        `${Who(s.me)} ${f.how === 'moves' ? moved(s, 'dative') : on(f, 'dative')} жасалған шабуылды байқап, жауап ${v(s.me, 'бересіз', 'береді')}.`,
      (s, f) =>
        `${Who(s.foe)} ${on(f, 'accusative')} алмақ ${v(s.foe, 'болдыңыз', 'болды')}. ${f.how === 'moves' ? 'Ол енді онда жоқ' : `Енді оны ала ${v(s.foe, 'алмайсыз', 'алмайды')}`}.`,
      (s, f) =>
        f.how === 'moves'
          ? `Қауіптен аулақ: ${f.square} шаршысында ${moved(s, 'accusative')} алып қою мүмкін еді.`
          : `${cap(on(f, 'dative'))} көмек дер кезінде келді.`,
      (s, f) =>
        f.how === 'moves'
          ? `${cap(moved(s))} ${s.to} шаршысына шегінеді, онда оған қауіп жоқ.`
          : `Алдымен ең маңыздысы: ${on(f)} шабуыл астында еді.`,
      (s, f) =>
        `Мұнда не шабуыл астында еді? ${f.how === 'moves' ? `${cap(moved(s))}, бірақ ол енді онда жоқ` : `${cap(on(f))}, бірақ енді ол қауіпсіз`}.`,
    ],
    attacks: [
      (s, f) => `${s.san} жүрісі ${list(f.targets, 'dative')} шабуыл жасайды.`,
      (_s, f) => `Енді ${list(f.targets)} шабуыл астында.`,
      (s, f) => `Енді ${who(s.foe, 'dative')} ${list(f.targets, 'accusative')} құтқару керек.`,
      (_s, f) =>
        `Бұл жүріс қауіп төндіреді: ${list(f.targets, 'accusative', ' немесе ')} алуы мүмкін.`,
      (s, f) => `${cap(moved(s))} ${list(f.targets, 'accusative')} көздейді.`,
      (_s, f) =>
        `${f.targets.length > 1 ? 'Бірден екі нысана' : 'Жаңа нысана'}: ${list(f.targets)}.`,
      (s, f) => `${Who(s.me)} ${list(f.targets, 'accusative')} аңдып ${v(s.me, 'тұрсыз', 'тұр')}.`,
    ],
    pins: [
      (s, f) => `${s.san} жүрісі ${on(f, 'accusative')} байлайды.`,
      (_s, f) => `${cap(on(f))} енді сызықтан шыға алмайды: артында патша тұр.`,
      (s, f) => `Байлам: ${on(f)} ${moved(s)} мен патшаның арасында тұр.`,
      (s, f) => `${cap(moved(s))} ${on(f, 'accusative')} жібермейді: артында патша тұр.`,
    ],
    'answers-check': [
      (_s, f) => (f.how === 'king' ? 'Патша шахтан кетеді.' : 'Шахтың жолы жабылды.'),
      (s, f) =>
        f.how === 'king'
          ? `Шахқа жауап беру керек: патша ${s.to} шаршысына барады.`
          : `${cap(moved(s))} патша мен шахтың арасына тұрады.`,
      (s, f) =>
        f.how === 'king'
          ? `${s.to} шаршысында патшаға шах жетпейді.`
          : `${cap(moved(s))} патшаны шахтан қалқалайды.`,
      (s, f) =>
        f.how === 'king'
          ? `${s.san} жүрісі патшаны шахтан алып кетеді.`
          : `${s.san} жүрісі патшаны қалқалайды, ол орнында қала алады.`,
      (s, f) =>
        f.how === 'king'
          ? `Патша бара алатын шаршылардың ішінде ${s.to} — жақсысы.`
          : `Патшаға қашудың керегі жоқ: ${moved(s)} шахтың жолын жабады.`,
      (_s, f) =>
        f.how === 'king' ? 'Шах артта қалды: патша кетті.' : 'Жолда кедергі тұр, енді шах жоқ.',
    ],
    develops: [
      (s) => `${cap(moved(s))} ${s.to} шаршысына шығады.`,
      (s) => `Ойында тағы бір тас бар: ${moved(s)}.`,
      (s) => `${s.san} жүрісі ${moved(s, 'accusative')} ойынға қосады.`,
      (s) => `${cap(moved(s))} бастапқы шаршысынан шықты, ${s.to} шаршысында оған жұмыс бар.`,
      (s) => `Күш қосылды: ${moved(s)} енді ${s.to} шаршысында.`,
      (s) => `Орнында тұрған тастан пайда аз. ${s.to} шаршысында ${moved(s)} ойынға қатысады.`,
    ],
    centre: [
      (s) => `Сарбаз орталықтан орын алады: ${s.to}.`,
      (s) => `${s.san} жүрісі орталықтан өз үлесін алады.`,
      (s) => `${s.to} сарбазы ${who(s.foe, 'ablative')} орталықтағы шаршыларды тартып алады.`,
      (s) => `Орталық үшін сарбазбен жүрген дұрыс: ${s.san}.`,
    ],
    controls: [
      (s, f) => `${s.san} жүрісі ${f.square} шаршысын бақылауға алады.`,
      (_s, f) => `Сарбаз ${f.square} шаршысын бүйірден бақылап тұр.`,
      (_s, f) => `Сарбаз орталықтағы ${f.square} шаршысын күзетеді.`,
      (_s, f) => `Орталықты жанынан да ұстауға болады: сарбаз ${f.square} шаршысын бақылайды.`,
    ],
    'opens-way': [
      (s, f) => `${s.san} жүрісі ${on(f, 'dative')} жол ашады.`,
      (_s, f) => `Енді ${on(f)} шыға алады.`,
      (_s, f) => `${cap(on(f))} қамалып тұрған еді. Енді олай емес.`,
      (_s, f) => `${cap(on(f, 'genitive'))} жолы енді ашық.`,
    ],
    'pushes-passed': [
      (s) => `Өтетін сарбаз әрі қарай жүреді: ${s.to}.`,
      (s) => `${s.to} сарбазын бірде-бір ${theirs(s, 'p')} тоқтата алмайды.`,
      (_s, { left }) => `Сарбаз тағы ${left === 1 ? 'бір' : left} шаршы жүрсе, уәзір болады.`,
      (s) => `Өтетін сарбаз алға ұмтылады, ${s.san} жүрісі соған жол береді.`,
      (s) => `${Who(s.foe, 'dative')} ${s.to} сарбазынан көз алмау керек.`,
      (s) => `Сарбаз енді ${s.to} шаршысында, соңғы көлденең жол жақындады.`,
    ],
    'nears-pawn': [
      (_s, f) => `Патша ${f.square} шаршысындағы өтетін сарбазға жақындайды.`,
      (_s, f) => `Эндшпильде патша да жұмыс істейді: ол ${f.square} сарбазына бара жатыр.`,
      (_s, f) => `Әр жүріс есепте, ал бұл жүріс ${f.square} сарбазына жақындатады.`,
      (s, f) => `Патша ${s.to} шаршысынан ${f.square} сарбазына тезірек жетеді.`,
    ],
    'king-to-centre': [
      () => 'Патша орталыққа барады: эндшпильде оның орны сонда.',
      () => 'Тас аз қалды, енді патша шыға алады.',
      () => 'Эндшпильде патша — күшті тас, ол жолға шықты.',
      (s) => `${s.to} шаршысында патша тақтаның ортасына жақынырақ.`,
    ],
    'rook-to-file': [
      (s, f) =>
        `${cap(moved(s))} ${f.isOpen ? 'ашық тік жолға' : 'өз сарбаздары жоқ тік жолға'} тұрады.`,
      (s) => `${s.to[0]} тік жолында тураға өз сарбаздары кедергі болмайды.`,
      () => 'Тураға бос жол керек, мұнда ол бар.',
      (s) => `${cap(moved(s))} ${s.to[0]} тік жолын алады.`,
    ],
    checks: [
      (s) => `Шах: ${who(s.foe, 'dative')} алдымен соған жауап беру керек.`,
      (s) => `${s.san} — шах, ${who(s.foe, 'dative')} патшаны құтқару керек.`,
      (s) =>
        `${Who(s.me)} шах беріп, ойынды өз ${v(s.me, 'қолыңызда ұстайсыз', 'қолында ұстайды')}.`,
      (s) => `${cap(theirs(s, 'k', 'dative'))} тыным жоқ: шах.`,
      (s) => `Шах ${who(s.foe, 'dative')} көп таңдау қалдырмайды.`,
      (s) =>
        `Шах. ${Who(s.foe, 'genitive')} басқа ${v(s.foe, 'жоспарыңыз', 'жоспары')} күте тұрады.`,
    ],
    frees: [
      (s, f) => `${cap(moved(s))} енді ${f.to} шаршыға жетеді, бұрын ${f.from} шаршыға жететін.`,
      (s, f) =>
        `Жақсырақ орын: осы жерден ${moved(s, 'dative')} ${f.to} шаршы ашық, бұрын ${f.from} еді.`,
      (s) => `${s.san} жүрісі ${moved(s, 'dative')} кеңістік береді.`,
      (s, f) => `${cap(moved(s, 'dative'))} ${f.from} шаршы ғана ашық еді. Енді ${f.to}.`,
      (s) => `${s.to} шаршысында ${moved(s, 'genitive')} мүмкіндігі бұрынғыдан көп.`,
    ],
    promotes: [
      (_s, f) => `Сарбаз жетті: енді ол — ${PIECE_CASES[f.piece].base}.`,
      (s, f) => `${s.san}: осы жүрістен бастап ол — ${PIECE_CASES[f.piece].base}.`,
      (_s, f) => `Соңғы көлденең жолда сарбаз ${PIECE_CASES[f.piece].dative} айналады.`,
      (s, f) => `${Who(s.me, 'locative')} жаңа ${PIECE_CASES[f.piece].base} пайда болады.`,
    ],
    guards: [
      (s, f) => `${s.san} жүрісі ${on(f, 'dative')} қорғаушы береді.`,
      (s, f) => `${cap(on(f))} қорғаусыз тұрған еді. Енді оны ${moved(s)} қорғайды.`,
      (s, f) => `${cap(moved(s))} енді ${on(f, 'accusative')} күзетеді.`,
      (_s, f) => `Шабуылды күтпей қорғаған жақсы: енді ${on(f)} қорғалған.`,
      (_s, f) => `${cap(on(f, 'genitive'))} қорғаушысы жоқ еді, енді бар.`,
    ],
    presses: [
      (s, f) => `${cap(moved(s))} енді ${on(f, 'dative')} қарап тұр.`,
      (s, f) => `${s.san} жүрісі ${on(f, 'dative')} қысым жасайды.`,
      (s, f) => `Енді ${who(s.foe, 'dative')} ${on(f, 'genitive')} қорғанысын ұмытуға болмайды.`,
      (_s, f) => `${cap(on(f))} қорғалған, енді ол қорғаныссыз қалмауы керек.`,
      (s, f) => `Енді ${on(f, 'dative')} ${moved(s)} ${TOO[s.piece]} қарап тұр.`,
    ],
    'connects-rooks': [
      () => 'Туралар енді бірін-бірі көреді, әрқайсысы екіншісін қорғайды.',
      (s) => `${s.san} жүрісі туралардың арасын босатады.`,
      () => 'Туралардың арасында енді ештеңе жоқ: олар бірге жұмыс істейді.',
      () => 'Екі тура енді бірін-бірі қорғап тұр.',
    ],
    'gives-air': [
      () => 'Соңғы көлденең жолда шах берілсе, енді патшаның қашатын шаршысы бар.',
      (s) => `${s.san} жүрісі патшаға қашатын шаршы ашады.`,
      () => 'Кішкентай жүрістің мәні үлкен: енді патшаның шығатын жері бар.',
      () => 'Патшаны өз тастары қамап тұрған еді. Енді оның бос шаршысы бар.',
    ],
  },
  doneAny: [
    (s, { deeds }) => `${s.san} жүрісі ${doing(deeds)}.`,
    (_s, { deeds }) => `Пайдалы жүріс: ол ${doing(deeds)}.`,
    (_s, { deeds }) => `Бұл жүріс не үшін керек? Ол ${doing(deeds)}.`,
    (s, { deeds }) =>
      `${Who(s.me)} ${s.san} жүрісін ${v(s.me, 'жасайсыз', 'жасайды')}: ол ${doing(deeds)}.`,
    (_s, { deeds }) => `Қарауға жағымды: бұл жүріс ${doing(deeds)}.`,
    (s, { deeds }) => `${s.san} жүрісінің мәні мынада: ол ${doing(deeds)}.`,
    (_s, { deeds }) =>
      `${deeds.length > 1 ? 'Бір жүріспен екі іс' : 'Бұл жүрістің пайдасы бар'}: ол ${doing(deeds)}.`,
    (s, { deeds }) => `${s.san} жүрісі бекер жасалған жоқ: ол ${doing(deeds)}.`,
  ],
  next: [
    (_s, { next, deed: done }) => `Жалғасы дайын: ${next} жүрісі ${doing([done])}.`,
    (s, { next, deed: done }) => `Алдымен ${s.san}, содан кейін ${next}: ол ${doing([done])}.`,
    (_s, { next, deed: done }) =>
      `Шахмат бағдарламасы ${next} жүрісімен жалғастырар еді: ол ${doing([done])}.`,
    (_s, { next, deed: done }) =>
      `Бұл жүріс алдағы ойға сай келеді: ${next} жүрісі ${doing([done])}.`,
    (s, { next, deed: done }) =>
      `Бұдан кейін ${who(s.me, 'dative')} ${toDo([done])} болады: ${next}.`,
    (_s, { next, deed: done }) =>
      `Бұл — жоспардың бір бөлігі. Келесі ${next} жүрісі ${doing([done])}.`,
  ],
  state: [
    (s, { state }) => `Сабырлы жүріс: бұрынғыдай, ${stands(s.me, state)}.`,
    (s, { state }) => (isBad(state) ? null : `Мұнда ештеңе берілген жоқ: ${stands(s.me, state)}.`),
    (s, { state }) => `${s.san} жүрісі бәрін сол күйінде қалдырады: ${stands(s.me, state)}.`,
    (s, { state }) => `${cap(stands(s.me, state))}, бұл жүріс ештеңені өзгертпейді.`,
    (s, { state }) => (isBad(state) ? null : `Мұнда асығудың керегі жоқ: ${stands(s.me, state)}.`),
    (s, { state }) => `Тыныш жүріс. ${cap(stands(s.me, state))}, бәрі бұрынғыдай.`,
    (s, { state }) => `${s.san} жүрісінен кейін көрініс өзгерген жоқ: ${stands(s.me, state)}.`,
    (s, { state }) =>
      `${isBad(state) ? 'Бұдан нашарлаған жоқ' : 'Позиция берік'}: ${stands(s.me, state)}.`,
  ],
  mating: [
    (_s, { n }) => `Маттан енді құтылу мүмкін емес: ең көбі ${n}\u00A0жүріс қалды.`,
    (s, { n }) => `${cap(theirs(s, 'k'))} торға түсті: ${inMoves(n)} мат.`,
    (_s, { n }) => `Қалай жауап берсе де, ${inMoves(n)} мат болады.`,
    (s, { n }) => `${s.san} жүрісі патшаны шығармайды: ${inMoves(n)} мат.`,
    (s, { n }) => `${Who(s.foe)} тек уақыт соза ${v(s.foe, 'аласыз', 'алады')}: ${inMoves(n)} мат.`,
  ],
  mated: [
    () => 'Маттан енді құтылу мүмкін емес.',
    (_s, { n }) => `Енді шығар жол жоқ: ${inMoves(n)} мат. Бұл жүріс оны кешіктіреді ғана.`,
    (s, { n }) =>
      `Қандай жүріс жасалса да, ${who(s.foe)} ${inMoves(n)} мат ${v(s.foe, 'қоясыз', 'қояды')}.`,
    (s) => `${Who(s.me, 'dative')} енді ешбір жүріс көмектеспейді: мат жақын.`,
    (_s, { n }) => `Патша торда: матқа дейін ең көбі ${n}\u00A0жүріс қалды.`,
  ],
  only: [
    () => 'Қалған жүрістердің бәрі бұдан әлдеқайда нашар.',
    () => 'Күші жағынан бұған жететін басқа жүріс болған жоқ.',
    (_s, { state }) =>
      ({
        winning: 'Жеңісті осындай жақын ұстайтын жалғыз жүріс — осы.',
        better: 'Басқа ешбір жүріс артықшылықты бұлай сақтамайды.',
        level: 'Бұл жүріс болмаса, теңдік бұзылар еді.',
        worse: 'Басқа жүрістерден кейін бұдан да қиын болар еді.',
        lost: 'Қалғандары бұдан да нашар еді.',
      })[state],
    () => 'Оны табу керек еді: басқа жүрістерден кейін көп нәрсе жоғалады.',
    () => 'Жақсы жүріс біреу ғана еді, ол — осы.',
    () => 'Мұнда қырағы көз керек: қалғаны әлдеқайда әлсіз.',
  ],
  touchBetter: [
    (_s, { san, deeds }) => `${san} жүрісі сәл жақсырақ еді: ол ${doing(deeds)}.`,
    (_s, { san, deeds }) => `Мұнда тағы бір нәрсе істеуге болатын еді, ${theDeed(deeds)}: ${san}.`,
    (_s, { san, deeds }) =>
      `Шахмат бағдарламасына ${san} жүрісі сәл көбірек ұнайды: ол ${doing(deeds)}.`,
    (_s, { san, deeds }) => `${san} жүрісі де бар еді: ол ${doing(deeds)}.`,
  ],
  wonButMissedMate: [
    (s, { n, san }) =>
      `${Who(s.me)} әлі де жеңіп ${v(s.me, 'тұрсыз', 'тұр')}, бірақ ${inMoves(n)} мат қоя алатын ${v(s.me, 'едіңіз', 'еді')}${beginning(n, san)}`,
    (_s, { n, san }) =>
      `Жеңіс еш жаққа кеткен жоқ. Тезірек жолы да бар еді, ${inMoves(n)} мат${beginning(n, san)}`,
    (_s, { n, san }) =>
      `Осы да жетеді, бірақ ертерек аяқтауға болатын еді, ${inMoves(n)} мат${beginning(n, san)}`,
    (s, { n, san }) =>
      `${s.san} жүрісі де жеңіске апарады, тек ұзағырақ. Мұнда ${inMoves(n)} мат бар еді${beginning(n, san)}`,
  ],
  lostAndAllowsMate: [
    (s, { n }) =>
      `${Who(s.me)} онсыз да жеңіліп жатқан ${v(s.me, 'едіңіз', 'еді')}, енді ${who(s.foe)} ${inMoves(n)} мат қоя ${v(s.foe, 'аласыз', 'алады')}.`,
    (_s, { n }) => `Партия бұрын да жеңіліске жақын еді. Енді ${inMoves(n)} мат.`,
    (s, { n }) =>
      `Құтқаратын нәрсе аз қалған еді, ал ${s.san} жүрісі матқа жол береді: ${inMoves(n)}.`,
    (s, { n }) =>
      `${Who(s.foe)} онсыз да жеңіп жатқан ${v(s.foe, 'едіңіз', 'еді')}. Енді бәрі тез бітеді: ${inMoves(n)} мат.`,
  ],

  superb: {
    gives: [
      (s, { gives, got }) =>
        `Бриллиант жүріс! ${Who(s.me)} ${got ? `${theirs(s, got)} үшін ` : ''}${mine(s, gives, 'accusative')} ${v(s.me, 'бересіз', 'береді')}.`,
      (s, { gives }) =>
        `Міне, нағыз құрбан ету: ${who(s.me)} ${mine(s, gives, 'accusative')} ${v(s.me, 'аямайсыз', 'аямайды')}. Бриллиант жүріс!`,
      (s, { gives, got }) =>
        got
          ? `${cap(theirs(s, got))} үшін ${mine(s, gives, 'accusative')} беру керек пе? Иә, ${s.san} — бриллиант жүріс!`
          : `${s.san} жүрісі ${mine(s, gives, 'accusative')} шабуыл астында қалдырады, бұл — бриллиант жүріс!`,
      (s, { gives }) =>
        `${Who(s.me)} ${mine(s, gives, 'accusative')} әдейі ${v(s.me, 'бересіз', 'береді')}. Міне, бриллиант жүріс!`,
    ],
    mate: [
      (_s, { n }) => `Енді қалай жүрсе де, ең көбі ${inMoves(n)} мат болады.`,
      (s, { n }) => `${cap(theirs(s, 'k'))} енді құтыла алмайды: ${inMoves(n)} мат.`,
      (s, { n }) => `Тасты алу да ${who(s.foe, 'dative')} көмектеспейді: ${inMoves(n)} мат.`,
      (_s, { n }) => `Сыйы — патшаның өзі: ${inMoves(n)} мат.`,
    ],
    winsBack: [
      (s, { san, piece, isMore }) =>
        `Содан кейін ${san} жүрісі ${theirs(s, piece, 'accusative')} алады, ${isMore ? 'берілгеннен көбі қайтады' : 'материал қайтады'}.`,
      (s, { san, piece, isMore }) =>
        `${Who(s.me)} ${v(s.me, 'өзіңіздікін', 'өзінікін')} ${san} жүрісімен ${v(s.me, 'қайтарасыз', 'қайтарады')}: ${theirs(s, piece)}${isMore ? ', барлығы берілгеннен көп' : ''}.`,
      (s, { san, piece }) =>
        `Бұл — қарызға ғана: кейін ${san} жүрісі ${theirs(s, piece, 'accusative')} алады.`,
      (s, { san, piece }) =>
        `Себебін нұсқа көрсетеді: соңында ${san} жүрісі ${theirs(s, piece, 'accusative')} ұтады.`,
    ],
    promotes: [
      (_s, { san }) => `Есесіне сарбаз өтеді: ${san}.`,
      (_s, { san }) => `Бар мәні сарбазда: ${san} жүрісімен ол басқа тасқа айналады.`,
      (s, { san }) =>
        `${Who(s.foe)} басқамен айналысып ${v(s.foe, 'жатқаныңызда', 'жатқанда')}, сарбаз алға жүреді: ${san}.`,
      (_s, { san }) => `Есесіне жаңа тас пайда болады: ${san}.`,
    ],
    checks: [
      (s, { sans }) => `Есесіне ${theirs(s, 'k', 'dative')} тыным жоқ: ${sans.join(', ')}.`,
      (s, { sans }) =>
        `Осының есесіне ${who(s.me)} патшаға шабуыл ${v(s.me, 'жасайсыз', 'жасайды')}: ${sans.join(', ')}.`,
      (s, { sans }) =>
        `Енді ${who(s.me)} патшаны ${v(s.me, 'қуалайсыз', 'қуалайды')}: ${sans.join(', ')}.`,
      (_s, { sans }) => `Одан кейінгі шахтар соған тұрады: ${sans.join(', ')}.`,
    ],
    keeps: [
      (s, { state }) => `Бұл ақталады: ${stands(s.me, state)}.`,
      (s, { state }) => `Тас азайды, бірақ бәрібір ${stands(s.me, state)}.`,
      (s, { state }) => `Қалған тастар өз ісін істейді: ${stands(s.me, state)}.`,
      (s, { state }) => `Санасаңыз, бұл — шығын, ал тақтада олай емес: ${stands(s.me, state)}.`,
    ],
  },

  tryBest: [
    (s) => `Осы позицияда шахмат бағдарламасы да ${s.san} жүрісін таңдайды.`,
    (s) => `Дәл өзі: шахмат бағдарламасы да ${s.san} жүрісін жасайды.`,
    (s) => `${s.san}, дәл солай. Шахмат бағдарламасы да бұдан жақсысын таппады.`,
  ],
  tryAsGood: [
    (s, { best }) => `${s.san} жүрісі үздік ${best} жүрісінен кем емес.`,
    (s, { best }) => `Тағы бір жақсы жол: ${s.san} жүрісі ${best} жүрісіндей күшті.`,
    (s, { best }) =>
      `Шахмат бағдарламасы ${best} жүрісін таңдады, бірақ ${s.san} жүрісі одан кем емес.`,
  ],
  tryGood: [
    (s, { best }) => `${s.san} — жақсы жауап. Үздік ${best} жүрісі сәл ғана күштірек.`,
    (s, { best }) => `Иә, ${s.san} жүрісі жарайды. ${best} жүрісі сәл жақсырақ.`,
    (s, { best }) =>
      `${s.san} жүрісі жеткілікті. Шахмат бағдарламасы ${best} жүрісін жасар еді, бірақ айырмасы аз.`,
  ],
  tryWorse: [
    (s, { reply, state }) =>
      reply
        ? `${s.san} жүрісінен кейінгі жауап — ${reply}, сонда ${stands(s.me, state)}.`
        : `Бұл — партиядағы жүріс. Одан кейін ${stands(s.me, state)}.`,
    (s, { reply, state }) =>
      reply
        ? `Жауабына қараңыз: ${s.san} жүрісіне қарсы ${reply} бар. Сонда ${stands(s.me, state)}.`
        : `${s.san} жүрісі партияда жасалған. Басқасын іздеңіз.`,
    (s, { reply }) =>
      reply
        ? `${s.san} жүрісіне қарсы ${reply} жүрісі бар. Бұдан жақсысы табылады.`
        : `Бұл — тағы да ${s.san}, партиядағы жүріс. Бұдан жақсысы бар.`,
    (s, { reply, state }) =>
      reply
        ? `${reply} — ${s.san} жүрісіне күшті жауап: ${stands(s.me, state)}.`
        : `Партияда да осылай болған, содан кейін ${stands(s.me, state)}.`,
  ],

  tips: {
    hanging: 'Жүрер алдында өзіңізден сұраңыз: енді не шабуыл астында?',
    guard: 'Тас орнынан кетсе, қорғауын да тоқтатады. Ол нені қорғап тұр еді?',
    attacked: 'Сізге шабуыл жасалса, алдымен соны шешіңіз.',
    count: 'Айырбас алдында санап алыңыз: соңғы болып кім алады?',
    fork: 'Бір тас екі тасқа шабуыл жасайтын шаршыларды іздеңіз.',
    'two-steps': 'Бір жүріс әрі қараңыз: жауаптан кейін не болады?',
    captures: 'Жүріс таңдамас бұрын алуға болатын тастың бәрін қараңыз.',
    'their-checks': 'Жүрер алдында қарсыластың қандай шах бере алатынын тексеріңіз.',
    'your-checks': 'Алдымен барлық шахты қараңыз: бірі мат болуы мүмкін.',
    tempo: 'Тасты қоймас бұрын сұраңыз: оған не шабуыл жасай алады?',
    'early-queen': 'Алдымен аттар мен пілдер, содан кейін уәзір.',
    develop: 'Дебютте әр жүрісте жаңа тас шығаруға тырысыңыз.',
    'king-safety': 'Рокировканы ертерек жасаңыз: патша тынышырақ, тура ойынға қосылады.',
    pin: 'Патшаңызға баратын сызықтарды бақылаңыз: ондағы тас байланып қалуы мүмкін.',
    centre: 'Дебютте орталық үшін күресіңіз: d4, e4, d5, e5.',
    'passed-pawn': 'Өз өтетін сарбазыңыз алға жүрсін, ал қарсыластікін дер кезінде тоқтатыңыз.',
    stalemate: 'Жеңіп тұрсаңыз, қарсыласта жүріс бар ма, соны тексеріңіз.',
    'king-endgame': 'Эндшпильде патша — күшті тас: оны пайдаланыңыз.',
    'rook-file': 'Тураларға сарбазсыз тік жолдар керек.',
  },

  sum: {
    noErrors: (side) =>
      side === 'both'
        ? 'Бұл партияда қате табылмады.'
        : `${Who(side)} бұл партияда қате жіберген ${v(side, 'жоқсыз', 'жоқ')}.`,
    onlySmall: (n) => `Үлкен қате жоқ, тек ${n}\u00A0кішкентай дәлсіздік бар.`,
    cost: {
      left: (move) => `Ең қымбатқа түскені — ${move}: бұл жүріс материал берді.`,
      missed: (move) => `Ең қымбатқа түскені — ${move}: материал ұтуға болатын еді.`,
      'mate-allowed': (move) => `Ең қымбатқа түскені — ${move}: одан кейін мат бар еді.`,
      'mate-missed': (move) => `Ең қымбатқа түскені — ${move}: мұнда мат бар еді.`,
      blow: (move) => `Ең қымбатқа түскені — ${move}: соққы бір жүріс кейін келді.`,
      opening: (move) => `Ең қымбатқа түскені — ${move}, бұл әлі дебют болатын.`,
      king: (move) => `Ең қымбатқа түскені — ${move}: патшаға қауіп көбейді.`,
      pawns: (move) => `Ең қымбатқа түскені — ${move}: мәселе өтетін сарбазда еді.`,
      other: (move) => `Ең қымбатқа түскені — ${move}.`,
    },
    often: {
      left: (n) => `Ең жиі (${n}\u00A0рет) бір тасты жай ғана алуға болатын еді.`,
      missed: (n) => `Ең жиі (${n}\u00A0рет) материал ұту мүмкіндігі өтіп кетті.`,
      'mate-allowed': (n) => `Ең жиі (${n}\u00A0рет) матқа жол ашылды.`,
      'mate-missed': (n) => `Ең жиі (${n}\u00A0рет) мат байқалмай қалды.`,
      blow: (n) => `Ең жиі (${n}\u00A0рет) қауіп бір жүріс тереңде болды.`,
      opening: (n) =>
        `Ең жиі (${n}\u00A0рет) мәселе партияның басында болды: тастар, орталық, уақыт.`,
      king: (n) => `Ең жиі (${n}\u00A0рет) мәселе патшаның қауіпсіздігінде болды.`,
      pawns: (n) => `Ең жиі (${n}\u00A0рет) мәселе өтетін сарбаздарда болды.`,
    },
    superb: (n, move) =>
      n === 1
        ? `Партияның ең жақсы сәті — ${move}, бриллиант жүріс.`
        : `Партияның ең жақсы сәттері — ${n}\u00A0бриллиант жүріс, біріншісі ${move}.`,
    strong: (n, move) =>
      n === 1
        ? `Жақсы шыққаны: күшті жүріс ${move}.`
        : `Жақсы шыққаны: ${n}\u00A0күшті жүріс, біріншісі ${move}.`,
    share: (good, all) => `Үздік немесе соған жақын жүріс: ${good} (барлығы ${all}).`,
  },
};
