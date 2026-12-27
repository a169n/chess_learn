// What the review says, in Russian: the frames of src/review/speech.ts. Read the top of that
// file first. The number and the order of the frames are the same in every language. No-break
// spaces after short words are put in where the text is used (`typeset`).
import type { Color, PieceSymbol, Square } from '@/chess';
import type { Explain, Speaker, State, Who } from '@/review/speech';
import type { Deed } from '@/review/types';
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

type Case = 'nominative' | 'genitive' | 'dative' | 'accusative' | 'instrumental';
interface Target {
  piece: PieceSymbol;
  square: Square;
}

const cap = (text: string) => text[0].toUpperCase() + text.slice(1);

const isFeminine = (piece: PieceSymbol) => piece === 'r' || piece === 'p';
/** «был», «была»: the word that goes with a piece. */
const g = (piece: PieceSymbol, masculine: string, feminine: string) =>
  isFeminine(piece) ? feminine : masculine;

const nom = (piece: PieceSymbol) => PIECE_CASES[piece].nominative;
const gen = (piece: PieceSymbol) => PIECE_CASES[piece].genitive;
const dat = (piece: PieceSymbol) => PIECE_CASES[piece].dative;
const acc = (piece: PieceSymbol) => PIECE_CASES[piece].accusative;
const ins = (piece: PieceSymbol) => PIECE_CASES[piece].instrumental;
/** «конь на e5», «коня на e5» */
const on = ({ piece, square }: Target, form: Case = 'nominative') =>
  `${PIECE_CASES[piece][form]} на ${square}`;

// «Белые», «чёрные» and «вы» are plural, «соперник» is not, and the verbs go with them.
const NAME: Record<Who, { nom: string; gen: string; dat: string }> = {
  w: { nom: 'белые', gen: 'белых', dat: 'белым' },
  b: { nom: 'чёрные', gen: 'чёрных', dat: 'чёрным' },
  you: { nom: 'вы', gen: 'вас', dat: 'вам' },
  opponent: { nom: 'соперник', gen: 'соперника', dat: 'сопернику' },
};
const who = (side: Who) => NAME[side].nom;
const Who = (side: Who) => cap(who(side));

/** The verb of a side: «вы берёте», «белые берут», «соперник берёт». */
const v = (side: Who, you: string, they: string, he: string) =>
  side === 'you' ? you : side === 'opponent' ? he : they;
/** In the past «вы» and «белые» go alike: «взяли», «взял». */
const was = (side: Who, they: string, he: string) => (side === 'opponent' ? he : they);

const POSSESSIVE: Record<'you' | Color, Record<Case, [masculine: string, feminine: string]>> = {
  you: {
    nominative: ['ваш', 'ваша'],
    genitive: ['вашего', 'вашей'],
    dative: ['вашему', 'вашей'],
    accusative: ['вашего', 'вашу'],
    instrumental: ['вашим', 'вашей'],
  },
  w: {
    nominative: ['белый', 'белая'],
    genitive: ['белого', 'белой'],
    dative: ['белому', 'белой'],
    accusative: ['белого', 'белую'],
    instrumental: ['белым', 'белой'],
  },
  b: {
    nominative: ['чёрный', 'чёрная'],
    genitive: ['чёрного', 'чёрной'],
    dative: ['чёрному', 'чёрной'],
    accusative: ['чёрного', 'чёрную'],
    instrumental: ['чёрным', 'чёрной'],
  },
};

/** «ваш конь», «чёрная ладья»: the learner's own piece, or a piece by its colour. */
const owned = (side: Who, color: Color, piece: PieceSymbol, form: Case = 'nominative') =>
  `${g(piece, ...POSSESSIVE[side === 'you' ? 'you' : color][form])} ${PIECE_CASES[piece][form]}`;
const mine = (s: Speaker, piece: PieceSymbol, form?: Case) => owned(s.me, s.color, piece, form);
const theirs = (s: Speaker, piece: PieceSymbol, form?: Case) =>
  owned(s.foe, s.color === 'w' ? 'b' : 'w', piece, form);
/** There are many pawns: only a piece is called by its owner. */
const prey = (s: Speaker, piece: PieceSymbol, form?: Case) =>
  piece === 'p' ? PIECE_CASES.p[form ?? 'nominative'] : theirs(s, piece, form);

/** A pawn that is taken may be won back one day; a piece that is taken is lost. */
const isLost = (piece: PieceSymbol) => (piece === 'p' ? '' : ' — и фигура потеряна');

const accGain = (piece: PieceSymbol | null) => (piece ? acc(piece) : 'материал');
const genGain = (piece: PieceSymbol | null) => (piece ? gen(piece) : 'материала');
const nomGain = (piece: PieceSymbol | null) => (piece ? nom(piece) : 'материал');

/** «3 хода»: the number stays with its word. */
const moves = (n: number) =>
  `${n}\u00A0${plural('ru', n, { one: 'ход', few: 'хода', many: 'ходов', other: 'хода' })}`;
const mateIn = (n: number) => `мат в ${moves(n)}`;
const inMoves = (n: number) => `за ${moves(n)}`;

/** «2 раза», «5 раз» */
const times = (n: number) =>
  `${n}\u00A0${plural('ru', n, { one: 'раз', few: 'раза', many: 'раз', other: 'раза' })}`;

const fields = (n: number) =>
  `${n}\u00A0${plural('ru', n, { one: 'поле', few: 'поля', many: 'полей', other: 'поля' })}`;
/** «до 5 полей», «до 21 поля» */
const upTo = (n: number) => `до ${n}\u00A0${plural('ru', n, { one: 'поля', other: 'полей' })}`;

/** «мат в 1 ход: Фxf7#», «мат в 3 хода, начиная с Фg7+» */
const mateWith = (n: number, san: string | null) =>
  san === null ? mateIn(n) : n === 1 ? `${mateIn(n)}: ${san}` : `${mateIn(n)}, начиная с ${san}`;

const colon = (san: string | null) => (san === null ? '' : `: ${san}`);
const starting = (san: string | null) => (san === null ? '' : `, начиная с ${san}`);
/** «Сxd4» or «Кxc7+, а затем gxf5» */
const row = ([first, then]: string[]) => (then ? `${first}, а затем ${then}` : first);

const traded = ({ own, piece }: { own: PieceSymbol; piece: PieceSymbol }) =>
  own === piece ? TWO[own] : `${acc(own)} на ${acc(piece)}`;

const list = (targets: Target[], form: Case = 'nominative', and = ' и ') =>
  targets.map((target) => on(target, form)).join(and);

/** What a move does: «развивает фигуру», and what one can do: «развить фигуру». */
function deed(done: Deed): [does: string, toDo: string] {
  const verb = (does: string, toDo: string, rest: string): [string, string] => [
    `${does} ${rest}`,
    `${toDo} ${rest}`,
  ];
  switch (done.kind) {
    case 'castles':
      return ['прячет короля рокировкой', 'сделать рокировку'];
    case 'other-taker':
      return verb('берёт', 'взять', 'по-другому');
    case 'other-promotion':
    case 'promotes':
      return verb('превращает', 'превратить', `пешку в ${acc(done.piece)}`);
    case 'saves':
      if (done.how === 'moves') return verb('уводит', 'увести', `${acc(done.piece)} из-под удара`);
      return done.how === 'defends'
        ? verb('защищает', 'защитить', on(done, 'accusative'))
        : verb('спасает', 'спасти', on(done, 'accusative'));
    case 'takes':
      return verb('берёт', 'взять', on(done, 'accusative'));
    case 'takes-back':
      return verb('отвечает', 'ответить', `взятием на ${done.square}`);
    case 'trades':
      return verb('меняет', 'разменять', traded(done));
    case 'attacks':
      return verb(
        'нападает',
        'напасть',
        `${done.targets.length > 1 ? 'сразу ' : ''}на ${list(done.targets, 'accusative')}`,
      );
    case 'pins':
      return verb('связывает', 'связать', on(done, 'accusative'));
    case 'answers-check':
      return done.how === 'king'
        ? verb('уводит', 'увести', 'короля от шаха')
        : verb('закрывает', 'закрыть', 'короля от шаха');
    case 'develops':
      return verb('развивает', 'развить', 'фигуру');
    case 'centre':
      return verb('занимает', 'занять', 'центр пешкой');
    case 'controls':
      return verb('берёт', 'взять', `пешкой под контроль поле ${done.square}`);
    case 'opens-way':
      return verb('открывает', 'открыть', `дорогу ${on(done, 'dative')}`);
    case 'pushes-passed':
      return verb('двигает', 'двинуть', 'вперёд проходную пешку');
    case 'stops-pawn':
      return verb('останавливает', 'остановить', `проходную пешку на ${done.square}`);
    case 'nears-pawn':
      return verb('приближает', 'приблизить', `короля к проходной пешке на ${done.square}`);
    case 'king-to-centre':
      return verb('ведёт', 'повести', 'короля ближе к центру');
    case 'rook-to-file':
      return verb(
        'ставит',
        'поставить',
        done.isOpen ? 'ладью на открытую линию' : 'ладью на линию, где нет своих пешек',
      );
    case 'checks':
      return verb('даёт', 'дать', 'шах');
    case 'frees':
      return verb(
        'даёт',
        'дать',
        `${dat(done.piece)} больше полей (${done.to} вместо ${done.from})`,
      );
    case 'prevents':
      return verb('не допускает', 'не допустить', done.san);
    case 'guards':
      return verb('защищает', 'защитить', on(done, 'accusative'));
    case 'presses':
      return verb('давит', 'надавить', `на ${on(done, 'accusative')}`);
    case 'connects-rooks':
      return verb('соединяет', 'соединить', 'ладьи');
    case 'gives-air':
      return verb('открывает', 'открыть', 'королю форточку');
  }
}

const doing = (deeds: Deed[]) => deeds.map((done) => deed(done)[0]).join(' и ');
const toDo = (deeds: Deed[]) => deeds.map((done) => deed(done)[1]).join(' и ');

/** How the game stands for a side, as half a sentence. */
const stands = (side: Who, state: State) =>
  ({
    winning: `${who(side)} ${v(side, 'выигрываете', 'выигрывают', 'выигрывает')}`,
    better: `${who(side)} ${v(side, 'стоите', 'стоят', 'стоит')} лучше`,
    level: 'игра равная',
    worse: `${who(side)} ${v(side, 'стоите', 'стоят', 'стоит')} хуже`,
    lost: side === 'you' ? 'ваша позиция проиграна' : `позиция ${NAME[side].gen} проиграна`,
  })[state];

const stood = (side: Who, state: State) =>
  ({
    winning: `${who(side)} ${was(side, 'выигрывали', 'выигрывал')}`,
    better: `${who(side)} ${was(side, 'стояли', 'стоял')} лучше`,
    level: 'игра была равной',
    worse: `${who(side)} и так ${was(side, 'стояли', 'стоял')} хуже`,
    lost: `у ${NAME[side].gen} и так было проиграно`,
  })[state];

const isBad = (state: State) => state === 'worse' || state === 'lost';

/** The state a move leads to, behind the one it began with. */
const NOW: Record<State, string> = {
  winning: 'победа всё ещё близка',
  better: 'перевес уже не тот',
  level: 'игра равная',
  worse: 'лучше стоит другая сторона',
  lost: 'партия почти проиграна',
};

/** The same state on both sides of the move, only less of it. */
const slipping = (me: Who, foe: Who, state: State) =>
  ({
    winning: `перевес у ${NAME[me].gen} большой, но стал меньше`,
    better: `перевеса у ${NAME[me].gen} стало меньше`,
    level: `чаша весов качнулась в ${foe === 'you' ? 'вашу сторону' : `сторону ${NAME[foe].gen}`}`,
    worse: `${NAME[me].dat} становится ещё труднее`,
    lost: `у ${NAME[me].gen} остаётся всё меньше надежд`,
  })[state];

const change = (me: Who, foe: Who, from: State, to: State) =>
  from === to ? slipping(me, foe, from) : `${stood(me, from)}, а теперь ${NOW[to]}`;

/** What `attacks`: the piece on a square, or the one that has just moved. */
const hit = (piece: PieceSymbol, square: Square | null) =>
  square ? on({ piece, square }, 'accusative') : acc(piece);

const another = (piece: PieceSymbol, isOtherKind: boolean) =>
  `${isOtherKind ? '' : g(piece, 'другим ', 'другой ')}${ins(piece)}`;

export const explain: Explain = {
  checkmate: [
    () => 'Мат: партия окончена.',
    (s) => `${s.san} — это мат. Выхода нет.`,
    (s) => `Мат. ${cap(theirs(s, 'k', 'dative'))} некуда идти.`,
    (s) => `Последнее слово за ${s.san}: мат.`,
  ],
  stalemate: [
    (s) => `Это пат: у ${NAME[s.foe].gen} нет возможных ходов, и партия заканчивается вничью.`,
    (s) => `Пат, а значит ничья: ходить ${NAME[s.foe].dat} нечем, но король не под шахом.`,
    (s) => `Ничья из-за пата: после ${s.san} у ${NAME[s.foe].gen} не осталось ходов.`,
    (s) => `Ходов у ${NAME[s.foe].gen} нет, шаха тоже: это пат, ничья.`,
  ],
  deadDraw: [
    () =>
      'Этот ход ничего не меняет: ни у одной из сторон уже не хватает фигур, чтобы поставить мат.',
    () => 'Это уже ничья: с такими силами мат не поставит никто.',
    () => 'Что ни сыграй, будет ничья: ставить мат больше нечем.',
    () => 'Мат уже невозможен ни для одной из сторон.',
  ],

  theory: [
    (_s, { name }) => (name ? `Известный дебют: ${name}.` : null),
    (_s, { name }) => (name ? `У этого начала есть имя: ${name}.` : null),
    (_s, { name }) => (name ? `С этого хода у дебюта новое имя: ${name}.` : null),
    (_s, { name }) => (name ? `В дебютной книге это называется так: ${name}.` : null),
    (_s, { name }) => (name ? `${name}: так начинают многие партии.` : null),
    (_s, { name }) => (name ? null : 'Известный дебютный ход.'),
    (_s, { name }) => (name ? null : 'Пока всё по дебютной книге.'),
    (_s, { name }) => (name ? null : 'Этой дорогой уже ходили многие.'),
    (s, { name }) => (name ? null : `Дебютная книга хорошо знает ${s.san}.`),
    (_s, { name }) => (name ? null : 'Ничего нового: это ход из дебютной книги.'),
  ],
  forced: [
    () => 'Других ходов здесь не было.',
    () => 'Выбирать не из чего: возможен один ход, и вот он.',
    (s) => `Ничего другого ${NAME[s.me].dat} сыграть было нельзя.`,
    () => 'Любой другой ход здесь против правил.',
    (s) => `Возможно было только ${s.san}.`,
  ],

  allowsMate: [
    (s, { n }) =>
      `Теперь ${who(s.foe)} ${v(s.foe, 'можете', 'могут', 'может')} поставить ${mateIn(n)}.`,
    (s, { n }) => `${s.san} позволяет ${NAME[s.foe].dat} поставить ${mateIn(n)}.`,
    (s, { n }) => `${cap(mine(s, 'k'))} в настоящей опасности: это ${mateIn(n)}.`,
    (_s, { n }) => `Чем теперь грозит ответ? Ни много ни мало — ${mateIn(n)}.`,
    (s, { n }) =>
      `На доске ${mateIn(n)}, и ход за ${s.foe === 'you' ? 'вами' : s.foe === 'opponent' ? 'соперником' : s.foe === 'w' ? 'белыми' : 'чёрными'}.`,
  ],
  missedMate: [
    (s, { n, san }) => `У ${NAME[s.me].gen} был ${mateWith(n, san)}.`,
    (_s, { n, san }) => `Партию можно было закончить, был ${mateWith(n, san)}.`,
    (s, { n, san }) => `${cap(theirs(s, 'k'))} уже попался, был ${mateWith(n, san)}.`,
    (_s, { n, san }) => `Здесь был ${mateWith(n, san)}.`,
    (s, { n, san }) => `${s.san} проходит мимо главного шанса партии. Был ${mateWith(n, san)}.`,
  ],
  hangs: [
    (s, { reply, ...f }) =>
      `После ${s.san} ${on(f)} остаётся без защиты: ${reply}${isLost(f.piece)}.`,
    (s, f) =>
      `${cap(mine(s, f.piece))} на ${f.square} никем не ${g(f.piece, 'защищён', 'защищена')}: ${who(s.foe)} ${v(s.foe, 'забираете', 'забирают', 'забирает')} ${g(f.piece, 'его', 'её')} ходом ${f.reply}.`,
    (s, f) =>
      f.square === s.to
        ? `На ${f.square} ${acc(f.piece)} можно просто взять: ${f.reply}.`
        : `За ${on(f, 'instrumental')} никто не присматривает: ${f.reply}.`,
    (_s, f) =>
      `Что теперь под ударом? ${cap(on(f))}: защиты ${g(f.piece, 'у него', 'у неё')} нет, и следует ${f.reply}.`,
    (s, f) => `${s.san} бросает ${on(f, 'accusative')} на произвол судьбы: ${f.reply}.`,
    (_s, f) => `${f.reply} — вот в чём беда: ${on(f)} под ударом и стоит без защиты.`,
    (s, f) =>
      s.takes && f.square === s.to
        ? null
        : `${cap(on(f))} ${g(f.piece, 'отдан', 'отдана')} даром: ${who(s.foe)} ${v(s.foe, 'играете', 'играют', 'играет')} ${f.reply}.`,
    (_s, f) => `Взгляните на ${on(f, 'accusative')}: защитника нет, а ход ${f.reply} есть.`,
  ],
  leaves: [
    (s, { reply, ...f }) =>
      `После ${s.san} ${on(f)} остаётся без защитника: ${reply}${isLost(f.piece)}.`,
    (s, f) =>
      `${cap(nom(s.piece))} ${g(s.piece, 'защищал', 'защищала')} ${on(f, 'accusative')}. Теперь ${g(f.piece, 'его', 'её')} не защищает никто: ${f.reply}.`,
    (s, f) =>
      `${cap(on(f, 'dative'))} ${nom(s.piece)} ${g(s.piece, 'был нужен', 'была нужна')} на прежнем месте. Теперь следует ${f.reply}.`,
    (s, f) => `${s.san} лишает ${on(f, 'accusative')} последней защиты: ${f.reply}.`,
    (s, f) =>
      `У ${gen(s.piece)} была работа: стеречь ${on(f, 'accusative')}. Теперь следует ${f.reply}.`,
  ],
  notSaved: [
    (s, { line, ...f }) =>
      `${cap(on(f))} ${g(f.piece, 'был', 'была')} под ударом, и ход ${s.san} ${g(f.piece, 'его', 'её')} не спасает: ${row(line)}.`,
    (s, { line, ...f }) =>
      `${cap(mine(s, f.piece))} на ${f.square} ${g(f.piece, 'был', 'была')} в опасности и там же ${g(f.piece, 'остался', 'осталась')}: ${row(line)}.`,
    (s, { line, ...f }) =>
      `${s.san} смотрит в другую сторону, а ${on(f)} под ударом: ${row(line)}.`,
    (_s, { line, ...f }) =>
      `Сначала нужно было спасать ${on(f, 'accusative')}. Теперь следует ${row(line)}.`,
    (s, { line, ...f }) =>
      `${Who(s.foe)} ${was(s.foe, 'целились', 'целился')} в ${on(f, 'accusative')} и ${v(s.foe, 'получаете', 'получают', 'получает')} своё: ${row(line)}.`,
    (_s, { line, ...f }) =>
      `Что было под ударом ещё до этого хода? ${cap(on(f))}. Там ${g(f.piece, 'он и остался', 'она и осталась')}: ${row(line)}.`,
  ],
  losesPiece: [
    (s, { piece, reply }) =>
      `После ${s.san} ${who(s.foe)} ${v(s.foe, 'отвечаете', 'отвечают', 'отвечает')} ${reply}: ${who(s.me)} ${v(s.me, 'теряете', 'теряют', 'теряет')} ${acc(piece)}, а взамен ${v(s.me, 'получаете', 'получают', 'получает')} слишком мало.`,
    (s, { piece, reply }) =>
      `Ходом ${reply} ${who(s.foe)} ${v(s.foe, 'забираете', 'забирают', 'забирает')} ${acc(piece)}, а ${v(s.foe, 'отдаёте', 'отдают', 'отдаёт')} за ${g(piece, 'него', 'неё')} меньше.`,
    (_s, { piece, reply }) => `Защитник у ${gen(piece)} есть, но здесь этого мало: ${reply}.`,
    (s, { piece, reply }) =>
      `${s.san} стоит ${gen(piece)}: после ${reply} вернуть удаётся слишком мало.`,
    (s, { piece, reply }) =>
      `${Who(s.foe)} ${v(s.foe, 'берёте', 'берут', 'берёт')} ${acc(piece)} ходом ${reply} и ${v(s.foe, 'остаётесь', 'остаются', 'остаётся')} в плюсе.`,
    (s, { piece, reply }) =>
      `Посчитайте, что снимут с доски после ${reply}: ${nom(piece)} дороже того, что ${who(s.me)} ${v(s.me, 'получаете', 'получают', 'получает')}.`,
    (_s, { piece, reply }) =>
      `Равный ли размен после ${reply}? Нет, ${nom(piece)} уходит слишком дёшево.`,
    (_s, { piece, reply }) =>
      `Защита есть, а безопасности нет: ${reply} выигрывает ${acc(piece)} за что-то подешевле.`,
  ],
  losesPawn: [
    (s, { reply }) =>
      `После ${s.san} ${who(s.foe)} ${v(s.foe, 'отвечаете', 'отвечают', 'отвечает')} ${reply}: ${who(s.me)} ${v(s.me, 'теряете', 'теряют', 'теряет')} пешку.`,
    (s, { reply }) => `${s.san} стоит пешки: ${reply}.`,
    (s, { reply }) =>
      `${Who(s.foe)} ${v(s.foe, 'подбираете', 'подбирают', 'подбирает')} пешку: ${reply}.`,
    (_s, { reply }) => `После ${reply} пешки уже нет, и вернуть её не удаётся.`,
    (_s, { reply }) => `Всего лишь пешка, но и она на счету: ${reply}.`,
  ],
  losesMaterial: [
    (s, { reply }) =>
      `После ${s.san} ${who(s.foe)} ${v(s.foe, 'отвечаете', 'отвечают', 'отвечает')} ${reply}: ${who(s.me)} ${v(s.me, 'теряете', 'теряют', 'теряет')} материал.`,
    (s, { reply }) =>
      `Взятия, которые начинает ${reply}, заканчиваются в ${s.foe === 'you' ? 'вашу пользу' : `пользу ${NAME[s.foe].gen}`}.`,
    (s, { reply }) => `${s.san} стоит материала: всё начинается с ${reply}.`,
    (s, { reply }) =>
      `${reply} открывает череду взятий, и ${who(s.me)} ${v(s.me, 'выходите', 'выходят', 'выходит')} из неё с потерями.`,
  ],
  losesNext: [
    (s, { reply, piece, then }) =>
      `После ${s.san} ${who(s.foe)} ${v(s.foe, 'отвечаете', 'отвечают', 'отвечает')} ${reply}, а следующим ходом ${v(s.foe, 'забираете', 'забирают', 'забирает')} ${acc(piece)}: ${then}.`,
    (_s, { reply, piece, then }) =>
      `Опасность на ход глубже: ${reply}, а затем ${then}, и ${nom(piece)} ${g(piece, 'взят', 'взята')}.`,
    (s, { reply, piece, then }) => `Сначала ${reply}, и следом падает ${mine(s, piece)}: ${then}.`,
    (s, { reply, piece, then }) =>
      `У ${NAME[s.foe].gen} есть удар в два хода: ${reply}, потом ${then}, и ${gen(piece)} больше нет.`,
    (s, { reply, piece, then }) =>
      `${s.san} не учитывает ${reply}: дальше ${then}, и это стоит ${gen(piece)}.`,
  ],
  losesToFork: [
    (s, { reply, piece, then }) =>
      `После ${s.san} ${who(s.foe)} ${v(s.foe, 'отвечаете', 'отвечают', 'отвечает')} вилкой ${reply}, а следующим ходом ${v(s.foe, 'забираете', 'забирают', 'забирает')} ${acc(piece)}: ${then}.`,
    (_s, { reply, piece, then }) =>
      `${reply} — вилка: две цели сразу, и падает ${nom(piece)}, ${then}.`,
    (s, { reply, piece, then }) =>
      `${s.san} допускает вилку ${reply}. Всё сразу не спасти: ${then} забирает ${acc(piece)}.`,
    (s, { reply, piece, then }) =>
      `Один ход, две цели: ${who(s.foe)} ${v(s.foe, 'делаете', 'делают', 'делает')} вилку ${reply} и ${v(s.foe, 'берёте', 'берут', 'берёт')} ${acc(piece)}, ${then}.`,
  ],
  losesLater: [
    (s, { piece, n, line }) => {
      const start = `После ${s.san} ${who(s.foe)}`;
      const wins = `${v(s.foe, 'выигрываете', 'выигрывают', 'выигрывает')} ${accGain(piece)}`;
      if (n === 1) return `${start} ${wins}: ${line[0]}.`;
      return `${start} ${inMoves(n)} ${wins}${line.length > 1 ? ': ' : ', начиная с '}${line.join(' ')}.`;
    },
    (s, { piece, n, line }) =>
      n === 1
        ? `${line[0]} приносит ${NAME[s.foe].dat} ${accGain(piece)}.`
        : `${s.san} стоит ${genGain(piece)}, только не сразу: нужно ${moves(n)}, и первый из них — ${line[0]}.`,
    (_s, { piece, n, line }) =>
      n > 1 && line.length > 1
        ? `Пройдите вариант ${line.join(' ')}: в конце его ${piece ? `${gen(piece)} уже нет` : 'не хватает материала'}.`
        : null,
    (s, { piece, n, line }) =>
      n === 1
        ? `${s.san} отдаёт ${accGain(piece)}: ${line[0]}.`
        : `Всё начинается с ${line[0]}, а через ${moves(n)} ${NAME[s.me].dat} уже не хватает ${genGain(piece)}.`,
    (s, { piece, n, line }) =>
      `Теперь у ${NAME[s.foe].gen} есть ${line[0]}, и ${n === 1 ? '' : `через ${moves(n)} `}${accGain(piece)} не спасти.`,
  ],
  letsThrough: [
    (s, { square }) => `После ${s.san} пешку на ${square} уже не остановить без потерь.`,
    (s, { square }) =>
      `${cap(theirs(s, 'p'))} на ${square} побежала, и остановить её стоит материала.`,
    (s, { square }) => `${s.san} упускает из виду пешку на ${square}: она идёт в ферзи.`,
    (_s, { square }) =>
      `Далеко ли пешке на ${square} до последней горизонтали? Уже нет: она проходит.`,
  ],

  losesTime: [
    (s, { reply, piece, square }) =>
      `После ${s.san} ${who(s.foe)} ${v(s.foe, 'выигрываете', 'выигрывают', 'выигрывает')} время: ${reply} с нападением на ${hit(piece, square)}.`,
    (_s, { reply, piece, square }) =>
      `${reply} нападает на ${hit(piece, square)}, и следующий ход уходит на спасение.`,
    (s, { reply, piece, square }) =>
      `${cap(hit(piece, square))} можно гонять: ходом ${reply} ${who(s.foe)} ${v(s.foe, 'выигрываете', 'выигрывают', 'выигрывает')} время.`,
    (s, { reply, piece, square }) =>
      `Кто теперь нападёт на ${hit(piece, square)}? ${reply}, и ${NAME[s.me].dat} снова придётся ${g(piece, 'им', 'ею')} ходить.`,
    (s, { reply, piece, square }) =>
      `${reply} с нападением на ${hit(piece, square)}: ${NAME[s.foe].dat} полезный ход, ${NAME[s.me].dat} потерянный.`,
  ],
  earlyQueen: [
    (s, { reply }) =>
      `Ферзь вышел рано: ${who(s.foe)} ${v(s.foe, 'выигрываете', 'выигрывают', 'выигрывает')} время, нападая на него ходом ${reply}.`,
    (_s, { reply }) =>
      `Так рано ферзя только гоняют: ${reply} нападает на него, и ему снова нужно уходить.`,
    (s, { reply }) =>
      `${Who(s.foe)} ${v(s.foe, 'играете', 'играют', 'играет')} ${reply} с нападением на ферзя и ${v(s.foe, 'получаете', 'получают', 'получает')} ход даром.`,
    (_s, { reply }) =>
      `Ферзь мог подождать дома. Теперь ${reply} нападает на него, и ему нужно новое поле.`,
  ],
  opensKing: [
    (s, { reply }) =>
      `Ход ${s.san} открывает линию к своему же королю: ${who(s.foe)} ${v(s.foe, 'отвечаете', 'отвечают', 'отвечает')} ${reply}.`,
    (s, { reply }) =>
      `${cap(nom(s.piece))} ${g(s.piece, 'прикрывал', 'прикрывала')} короля. Теперь ${reply} — это шах.`,
    (s, { reply }) => `За ${ins(s.piece)} стоял король, и ${reply} сразу до него достаёт.`,
    (s, { reply }) => `После ${s.san} король остался на сквозняке: ${reply} — это шах.`,
  ],
  noCastling: [
    (s) =>
      `После ${s.san} ${who(s.me)} больше не ${v(s.me, 'можете', 'могут', 'может')} рокироваться.`,
    () => 'Король пошёл, и рокировки больше не будет.',
    (s) => `Пока ферзи на доске, королю нужна рокировка, а ${s.san} от неё отказывается.`,
    (s) => `Цена хода ${s.san} — рокировка: если король пошёл, делать её уже нельзя.`,
  ],
  checkedOut: [
    (s, { reply }) =>
      `После ${s.san} ${who(s.foe)} ${v(s.foe, 'отвечаете', 'отвечают', 'отвечает')} ${reply}: король уходит от шаха и лишается рокировки.`,
    (_s, { reply }) => `${reply} сгоняет короля с места, и о рокировке можно забыть.`,
    (s, { reply }) =>
      `${s.san} допускает шах ${reply}. Королю приходится идти, и рокировки уже не будет.`,
    (_s, { reply }) => `Один шах, ${reply}, и король сходил раньше, чем успел рокироваться.`,
  ],
  getsPinned: [
    (s, { reply, ...f }) =>
      `После ${s.san} ${who(s.foe)} ${v(s.foe, 'отвечаете', 'отвечают', 'отвечает')} ${reply} и ${v(s.foe, 'связываете', 'связывают', 'связывает')} ${on(f, 'accusative')}.`,
    (_s, { reply, ...f }) =>
      `${reply} связывает ${on(f, 'accusative')}: позади король, и уйти с линии нельзя.`,
    (_s, { reply, ...f }) => `После ${reply} ${on(f)} не может сойти с линии: позади стоит король.`,
    (s, { reply, ...f }) =>
      `${s.san} позволяет ${NAME[s.foe].dat} связать ${on(f, 'accusative')}: ${reply}.`,
  ],
  samePiece: [
    (s) => `${cap(nom(s.piece))} ходит ещё раз, хотя вышли ещё не все кони и слоны.`,
    (s) => `Снова ${g(s.piece, 'тот же', 'та же')} ${nom(s.piece)}, а другие фигуры ещё не ходили.`,
    (s) => `Вторая прогулка ${gen(s.piece)} стоит хода, который нужнее фигурам дома.`,
    (s) => `Какие фигуры ещё дома? Им этот ход нужнее, чем ${dat(s.piece)}.`,
  ],
  tooEarly: [
    (s) => `Ходить ${ins(s.piece)} рано: большинство коней и слонов ещё на исходных местах.`,
    (s) => `${cap(nom(s.piece))} подождёт. Сначала выходят кони и слоны.`,
    (s) => `Лучше наоборот: сначала кони и слоны, а ${nom(s.piece)} потом.`,
    (s) => `${cap(nom(s.piece))} уже в пути, а кони и слоны ещё спят.`,
  ],
  edgePawn: [
    () => 'Ход крайней пешкой не развивает фигуру и не занимает центр.',
    (s) => `${s.san} — ход на краю доски, а фигуры тем временем ждут дома.`,
    () => 'В дебюте борьба идёт за центр, а эта пешка от него далеко.',
    () => 'В начале партии крайняя пешка даёт мало: фигура не вышла, и в центре всё по-прежнему.',
  ],
  edgeKnight: [
    (_s, { square, squares }) =>
      `На краю доски у коня мало полей: с ${square} — только ${squares}.`,
    (_s, { square, squares }) =>
      `С ${square} конь достаёт ${upTo(squares)}, а из середины доски — до восьми.`,
    (_s, { square, squares }) => `Конь любит центр. На ${square} у него всего ${fields(squares)}.`,
    (_s, { square, squares }) =>
      `На ${square} конь работает вполсилы: ему доступно ${fields(squares)}.`,
  ],

  missedCapture: [
    (s, { piece, san }) =>
      `${Who(s.me)} ${was(s.me, 'упустили', 'упустил')} взятие ${gen(piece)}${san === null ? '.' : piece === 'p' ? `: ${san}.` : `: ход ${san} выигрывал материал.`}`,
    (_s, { piece, san }) => `${cap(acc(piece))} можно было взять с выгодой${colon(san)}.`,
    (s, { piece, san }) =>
      `${cap(prey(s, piece))} ${g(piece, 'сам просился', 'сама просилась')} в руки${colon(san)}.`,
    (s, { piece, san }) =>
      `${Who(s.me)} ${was(s.me, 'прошли', 'прошёл')} мимо ${prey(s, piece, 'genitive')}${san === null ? '' : `, а ${g(piece, 'его', 'её')} берёт ${san}`}.`,
    (s, { piece, san }) =>
      `Что здесь можно было взять? ${cap(prey(s, piece, 'accusative'))}${san === null ? ', и с выгодой' : ` ходом ${san}`}.`,
    (s, { piece, san }) =>
      san === null
        ? `Здесь был лёгкий выигрыш материала: ${prey(s, piece)}.`
        : `Материал выигрывало ${san}: этот ход берёт ${prey(s, piece, 'accusative')}.`,
    (s, { piece, san }) =>
      `${s.san} не трогает ${prey(s, piece, 'accusative')}, хотя ${g(piece, 'его', 'её')} можно было взять${san === null ? '' : ` ходом ${san}`}.`,
    (s, { piece, san }) =>
      `Одно взятие было ценнее, чем ${s.san}: ${san === null ? `можно было забрать ${prey(s, piece, 'accusative')}` : `${san} выигрывает ${prey(s, piece, 'accusative')}`}.`,
  ],
  missedWin: [
    (s, { piece, san, then }) =>
      `${Who(s.me)} ${was(s.me, 'могли', 'мог')} выиграть ${acc(piece)}${san === null ? '.' : `: ${san}, а затем ${then}.`}`,
    (_s, { piece, san, then }) =>
      `${cap(acc(piece))} можно было выиграть за два хода${san === null ? '.' : `: ${san}, потом ${then}.`}`,
    (s, { piece, san, then }) =>
      san === null
        ? `До ${theirs(s, piece, 'genitive')} можно было добраться: один ход на подготовку, следующим взятие.`
        : `Сначала ${san}, а затем ${then} забирает ${theirs(s, piece, 'accusative')}.`,
    (s, { piece, san, then }) =>
      `${cap(theirs(s, piece))} ${g(piece, 'был', 'была')} совсем близко${san === null ? ': не хватало одного подготовительного хода.' : `: ${san}, и следом ${then}.`}`,
    (_s, { piece, san, then }) =>
      san === null
        ? `Загляните на ход дальше: там можно выиграть ${acc(piece)}.`
        : `Загляните на ход дальше, чем ${san}: там ${then}, и ${nom(piece)} ${g(piece, 'выигран', 'выиграна')}.`,
  ],
  missedLater: [
    (s, { piece, n, san }) => {
      const won = `${Who(s.me)} ${was(s.me, 'могли', 'мог')} ${n === 1 ? '' : `${inMoves(n)} `}выиграть ${accGain(piece)}`;
      return n === 1 ? `${won}${colon(san)}.` : `${won}${starting(san)}.`;
    },
    (_s, { piece, n, san }) =>
      n === 1
        ? `Здесь можно было выиграть ${accGain(piece)}${colon(san)}.`
        : `Здесь ${inMoves(n)} можно было выиграть ${accGain(piece)}${san === null ? '' : `, и начинает ${san}`}.`,
    (_s, { piece, n, san }) =>
      n === 1
        ? `${san ?? 'Правильный ход'} выигрывает ${accGain(piece)}.`
        : `${san ?? 'Правильный ход'} начинает интересную историю: ${moves(n)}, и ${nomGain(piece)} ${piece ? g(piece, 'выигран', 'выиграна') : 'выигран'}.`,
    (_s, { piece, n, san }) =>
      n === 1
        ? `${cap(accGain(piece))} можно было получить сразу${colon(san)}.`
        : `Здесь стоило посчитать дальше: ${accGain(piece)} можно было выиграть ${inMoves(n)}${starting(san)}.`,
    (s, { piece, n, san }) =>
      n === 1
        ? `${s.san} упускает ${accGain(piece)}: выигрыш был рядом${san === null ? '' : `, ${san}`}.`
        : `${s.san} упускает ${accGain(piece)}: здесь был выигрыш ${inMoves(n)}${starting(san)}.`,
  ],
  missedPromotion: [
    (_s, { square, san }) =>
      `Пешка на ${square} могла пройти в ферзи${san === null ? '.' : `: первым ходом было ${san}.`}`,
    (s, { square, san }) =>
      `${cap(mine(s, 'p'))} на ${square} могла дойти до последней горизонтали${starting(san)}.`,
    (s, { square, san }) =>
      `${s.san} забывает о пешке на ${square}: она шла в ферзи${starting(san)}.`,
    (_s, { square, san }) =>
      `Мог появиться новый ферзь: пешка на ${square} проходит${san === null ? '' : ` после ${san}`}.`,
  ],

  better: [
    (_s, { san, deeds }) =>
      `${san === null ? 'Был ход лучше: он' : `Лучше было ${san}: этот ход`} ${doing(deeds)}.`,
    (_s, { san, deeds }) => `Лучше было ${toDo(deeds)}${colon(san)}.`,
    (_s, { san, deeds }) =>
      san === null
        ? `Здесь было кое-что посильнее: ход, который ${doing(deeds)}.`
        : `Сильнее было ${san}: этот ход ${doing(deeds)}.`,
    (s, { san, deeds }) => `${Who(s.me)} ${was(s.me, 'могли', 'мог')} ${toDo(deeds)}${colon(san)}.`,
    (_s, { san, deeds }) =>
      san === null
        ? `Поищите ход, который ${doing(deeds)}.`
        : `Вместо этого ${san} ${doing(deeds)}.`,
    (_s, { san, deeds }) =>
      `Почему бы не ${toDo(deeds)}?${san === null ? '' : ` Для этого есть ${san}.`}`,
    (_s, { san, deeds }) =>
      `${san === null ? 'Другой ход' : san} даёт больше: ${san === null ? 'он' : 'этот ход'} ${doing(deeds)}.`,
    (_s, { san, deeds }) =>
      san === null
        ? `Движок видит ход, который ${doing(deeds)}.`
        : `Движок предпочитает ${san}: этот ход ${doing(deeds)}.`,
    (_s, { san, deeds }) => `Самое время было ${toDo(deeds)}${colon(san)}.`,
    (s, { san, deeds }) =>
      `${san === null ? 'Верным ходом' : `Ходом ${san}`} ${who(s.me)} ${was(s.me, 'могли', 'мог')} бы ${toDo(deeds)}.`,
    (_s, { san, deeds }) =>
      san === null
        ? `Искать стоило ход, который ${doing(deeds)}.`
        : `Искать стоило ${san}: этот ход ${doing(deeds)}.`,
    (_s, { san, deeds }) => `Здесь стоило ${toDo(deeds)}${colon(san)}.`,
  ],
  betterPlain: [
    (_s, { san }) => (san === null ? 'Был ход лучше: попробуйте его найти.' : `Лучше было ${san}.`),
    (_s, { san }) =>
      san === null ? 'Здесь было кое-что посильнее. Видите?' : `Сильнее было ${san}.`,
    (_s, { san }) =>
      san === null ? 'Другой ход даёт больше: поищите его.' : `${san} даёт больше.`,
    (_s, { san }) =>
      san === null ? 'А что сыграли бы вы?' : `Вместо этого стоило сыграть ${san}.`,
    (_s, { san }) => (san === null ? 'У движка другая идея. Какая?' : `Движок выбирает ${san}.`),
    (_s, { san }) =>
      san === null ? 'Посмотрите ещё раз: есть ход лучше.' : `Правильный ход — ${san}.`,
  ],
  betterToCastle: [
    (_s, { san }) => `Лучше была рокировка${colon(san)}.`,
    (_s, { san }) =>
      `Королю пора было в укрытие: рокировка${san === null ? '' : `, ${san},`} была лучше.`,
    (s, { san }) =>
      `${Who(s.me)} ${was(s.me, 'могли', 'мог')} рокироваться, и момент был подходящий${colon(san)}.`,
    (_s, { san }) => `Сначала рокировка${san === null ? '' : `, ${san}`}, а всё остальное потом.`,
  ],
  betterToTakeWith: [
    (_s, { san, piece, isOtherKind }) =>
      san === null
        ? 'Взять здесь лучше было по-другому.'
        : `Брать лучше было ${another(piece, isOtherKind)}: ${san}.`,
    (_s, { san, piece, isOtherKind }) =>
      san === null
        ? 'Взять было верно, но не так.'
        : `Взять было верно, только ${another(piece, isOtherKind)}: ${san}.`,
    (_s, { san, piece, isOtherKind }) =>
      san === null
        ? 'Взять здесь можно по-разному. Как лучше?'
        : `Из всех взятий лучшее — ${san}, ${another(piece, isOtherKind)}.`,
    (_s, { san, piece, isOtherKind }) =>
      san === null
        ? 'Цель верная, но бить её можно было лучше.'
        : `Цель верная, а бить лучше ${another(piece, isOtherKind)}: ${san}.`,
  ],

  slight: [
    () => 'Небольшая неточность, не больше.',
    () => 'Так тоже можно играть.',
    () => 'Ничего страшного не случилось.',
    () => 'Разница невелика.',
    () => 'Неплохо, но можно точнее.',
  ],
  small: [
    (_s, { san }) =>
      san === null
        ? 'Небольшая неточность: так играть можно, но есть ход поточнее.'
        : `Небольшая неточность: играть можно и так, и так, но ${san} чуть точнее.`,
    (_s, { san }) =>
      `Ничего страшного не случилось. ${san ?? 'Другой ход'} лучше лишь на самую малость.`,
    (s, { san }) =>
      `${s.san} играть можно, но ${san === null ? 'есть кое-что потоньше' : `${san} сохраняет чуть больше`}.`,
    (_s, { san }) =>
      san === null
        ? 'Разница невелика, но она есть: поищите ход потоньше.'
        : `Разница невелика, и она в пользу ${san}.`,
    (_s, { san }) =>
      `От хорошего хода до лучшего здесь один шаг${san === null ? '. Сделаете его?' : `: ${san}.`}`,
  ],
  lostAnyway: [
    (_s, { san }) =>
      `Позиция уже была проиграна, так что это мало что меняет.${san === null ? '' : ` Движок попробовал бы ${san}.`}`,
    (s, { san }) =>
      `Винить этот ход трудно: ${who(s.foe)} и так ${was(s.foe, 'выигрывали', 'выигрывал')}.${san === null ? '' : ` Чуть упорнее было ${san}.`}`,
    (_s, { san }) =>
      `Партия решилась раньше.${san === null ? ' Был только ход, с которым труднее победить.' : ` С ${san} победить было бы чуть труднее.`}`,
    (s, { san }) =>
      `И до ${s.san} всё было проиграно.${san === null ? ' Был только ход поупорнее.' : ` Дольше держалось бы ${san}.`}`,
  ],
  wonAnyway: [
    (s, { san }) =>
      `${Who(s.me)} всё равно ${v(s.me, 'выигрываете', 'выигрывают', 'выигрывает')}, так что это мало что меняет.${san === null ? '' : ` Проще было ${san}.`}`,
    (_s, { san }) =>
      `Победа никуда не делась.${san === null ? ' Был только ход чуть поточнее.' : ` Чуть точнее было ${san}.`}`,
    (s, { san }) =>
      `Ничего не испорчено: у ${NAME[s.me].gen} огромный перевес.${san === null ? ' Хотя был ход и точнее.' : ` Движок сыграл бы ${san}.`}`,
    (_s, { san }) =>
      `С таким перевесом выигрывают многие ходы.${san === null ? ' Один из них был точнее.' : ` Самый точный — ${san}.`}`,
  ],
  swing: [
    (s, { from, to }) => `${cap(change(s.me, s.foe, from, to))}.`,
    (s, { from, to }) => `Это важный момент: ${change(s.me, s.foe, from, to)}.`,
    (s, { from, to }) => `После ${s.san} картина другая: ${change(s.me, s.foe, from, to)}.`,
    (s, { from, to }) => `Цена хода ${s.san}: ${change(s.me, s.foe, from, to)}.`,
  ],
  aim: [
    (_s, { san, next, isSoon, deed: done }) =>
      san === null
        ? `У лучшего хода есть продолжение: оно ${doing([done])}.`
        : `Идея хода ${san}: ${isSoon ? 'следом' : 'чуть позже'} ${next}, и этот ход ${doing([done])}.`,
    (_s, { san, next, isSoon, deed: done }) =>
      san === null
        ? `Здесь был план: сначала ход получше, а ${isSoon ? 'следующий' : 'один из следующих'} ${doing([done])}.`
        : `${san} — часть плана: ${isSoon ? 'затем' : 'позже'} ${next} ${doing([done])}.`,
    (_s, { san, next, isSoon, deed: done }) =>
      san === null
        ? `Движок думает дальше: ${isSoon ? 'его следующий ход' : 'его вариант'} ${doing([done])}.`
        : `Движок играет ${san}, а ${isSoon ? 'затем' : 'вскоре'} ${next}: этот ход ${doing([done])}.`,
    (_s, { san, next, isSoon, deed: done }) =>
      san === null
        ? `Подумайте ${isSoon ? 'на два хода' : 'на несколько ходов'} вперёд: как ${toDo([done])}?`
        : `Лучше было ${san} с прицелом на ${next}: ${isSoon ? 'этот ход' : 'чуть позже он'} ${doing([done])}.`,
    (_s, { san, next, isSoon, deed: done }) =>
      san === null
        ? `Лучший вариант ${isSoon ? 'вскоре' : 'в конце концов'} ${doing([done])}.`
        : `После ${san} есть чего ждать: ${next} ${doing([done])}.`,
  ],

  done: {
    castles: [
      () => 'Король уходит в безопасное место, а ладья вступает в игру.',
      () => 'Рокировка улучшает сразу две фигуры: короля и ладью.',
      (s) =>
        `${Who(s.me)} ${v(s.me, 'рокируетесь', 'рокируются', 'рокируется')}: король покидает центр, пока там не стало жарко.`,
      () => 'Король укрыт, а ладья проснулась.',
    ],
    takes: [
      (s, f) => `${Who(s.me)} ${v(s.me, 'берёте', 'берут', 'берёт')} ${on(f, 'accusative')}.`,
      (s, f) =>
        `${cap(nom(s.piece))} бьёт на ${f.square}, и ${theirs(s, f.piece, 'genitive')} там больше нет.`,
      (s, f) =>
        `${cap(theirs(s, f.piece, 'accusative'))} на ${f.square} можно было взять, и ${who(s.me)} это ${was(s.me, 'заметили', 'заметил')}.`,
      (_s, f) => `${cap(on(f))} уходит с доски.`,
      (s, f) => `У ${NAME[s.foe].gen} ${g(f.piece, 'одним', 'одной')} ${ins(f.piece)} меньше.`,
      (s, f) => `${s.san} забирает ${on(f, 'accusative')}.`,
      (_s, f) => `Взятие, которое стоило увидеть: ${on(f)}.`,
      (s, f) =>
        s.piece === 'p' && f.piece === 'p' ? null : `${cap(on(f))} достаётся ${dat(s.piece)}.`,
    ],
    'takes-back': [
      (s, f) => `${Who(s.me)} ${v(s.me, 'берёте', 'берут', 'берёт')} в ответ на ${f.square}.`,
      (s, f) => `Без ответа не осталось: ${nom(s.piece)} бьёт на ${f.square}.`,
      (s, f) => `${Who(s.foe)} ${was(s.foe, 'взяли', 'взял')} на ${f.square}, и ${who(s.me)} тоже.`,
      (s, f) => `${s.san} сводит счёты на ${f.square}.`,
      (s, f) => `${cap(nom(s.piece))} берёт своё на ${f.square}.`,
    ],
    trades: [
      (s, f) => `${Who(s.me)} ${v(s.me, 'меняете', 'меняют', 'меняет')} ${traded(f)}.`,
      (s, f) =>
        `Равный размен: ${who(s.me)} ${v(s.me, 'отдаёте', 'отдают', 'отдаёт')} ${acc(f.own)} за ${acc(f.piece)}.`,
      (s, f) => `${s.san} предлагает честный размен: ${acc(f.own)} на ${acc(f.piece)}.`,
      (s, f) =>
        `Фигур на доске меньше у обеих сторон: ${who(s.me)} ${v(s.me, 'меняете', 'меняют', 'меняет')} ${traded(f)}.`,
    ],
    saves: [
      (_s, f) =>
        f.how === 'moves'
          ? `${cap(nom(f.piece))} ${g(f.piece, 'был', 'была')} под ударом и вовремя уходит.`
          : `${cap(on(f))} ${g(f.piece, 'был', 'была')} в опасности, а теперь нет.`,
      (s, f) =>
        f.how === 'moves'
          ? `${s.san} уводит ${acc(f.piece)} в безопасное место.`
          : `${s.san} ${f.how === 'defends' ? 'защищает' : 'спасает'} ${on(f, 'accusative')}.`,
      (s, f) =>
        `${Who(s.me)} ${was(s.me, 'заметили', 'заметил')} нападение на ${f.how === 'moves' ? acc(f.piece) : on(f, 'accusative')} и ${v(s.me, 'отвечаете', 'отвечают', 'отвечает')} на него.`,
      (s, f) =>
        `${Who(s.foe)} ${was(s.foe, 'хотели', 'хотел')} забрать ${on(f, 'accusative')}. ${f.how === 'moves' ? `${g(f.piece, 'Его', 'Её')} там уже нет` : 'Теперь не выйдет'}.`,
      (_s, f) =>
        f.how === 'moves'
          ? `Подальше от беды: на ${f.square} ${acc(f.piece)} могли забрать.`
          : `Помощь для ${on(f, 'genitive')} подоспела вовремя.`,
      (s, f) =>
        f.how === 'moves'
          ? `${cap(nom(f.piece))} отходит на ${s.to}, там ${g(f.piece, 'ему', 'ей')} ничто не грозит.`
          : `Сначала главное: ${on(f)} ${g(f.piece, 'был', 'была')} под ударом.`,
      (_s, f) =>
        f.how === 'moves'
          ? `Что здесь было под ударом? ${cap(nom(f.piece))}, но теперь ${g(f.piece, 'его', 'её')} там нет.`
          : `Что здесь было под ударом? ${cap(on(f))}, но теперь ${g(f.piece, 'он', 'она')} в безопасности.`,
    ],
    attacks: [
      (s, f) => `${s.san} нападает на ${list(f.targets, 'accusative')}.`,
      (_s, f) => `Теперь под ударом ${list(f.targets)}.`,
      (s, f) => `Теперь ${NAME[s.foe].dat} нужно спасать ${list(f.targets, 'accusative')}.`,
      (_s, f) => `У этого хода есть угроза: взять ${list(f.targets, 'accusative', ' или ')}.`,
      (s, f) => `${cap(nom(s.piece))} целится в ${list(f.targets, 'accusative')}.`,
      (_s, f) => `${f.targets.length > 1 ? 'Две цели сразу' : 'Новая цель'}: ${list(f.targets)}.`,
      (s, f) =>
        `${Who(s.me)} ${v(s.me, 'охотитесь', 'охотятся', 'охотится')} за ${list(f.targets, 'instrumental')}.`,
    ],
    pins: [
      (s, f) => `${s.san} связывает ${on(f, 'accusative')}.`,
      (_s, f) => `${cap(on(f))} теперь не может сойти с линии: позади король.`,
      (s, f) => `Связка: ${on(f)} стоит между ${ins(s.piece)} и королём.`,
      (s, f) =>
        `${cap(nom(s.piece))} держит ${on(f, 'accusative')} на привязи: ${g(f.piece, 'за ним', 'за ней')} король.`,
    ],
    'answers-check': [
      (_s, f) => (f.how === 'king' ? 'Король уходит от шаха.' : 'Шах закрыт.'),
      (s, f) =>
        f.how === 'king'
          ? `На шах нужно отвечать: король идёт на ${s.to}.`
          : `${cap(nom(s.piece))} встаёт между королём и шахом.`,
      (s, f) =>
        f.how === 'king'
          ? `На ${s.to} шах короля уже не достаёт.`
          : `${cap(nom(s.piece))} заслоняет короля от шаха.`,
      (s, f) =>
        f.how === 'king'
          ? `${s.san} уводит короля из-под шаха.`
          : `${s.san} прикрывает короля, и он остаётся на месте.`,
      (s, f) =>
        f.how === 'king'
          ? `Из полей, что есть у короля, ${s.to} — хорошее.`
          : `Королю не нужно бежать: ${nom(s.piece)} принимает шах на себя.`,
      (_s, f) =>
        f.how === 'king' ? 'Шах позади: король ушёл.' : 'Преграда на пути, и шаха больше нет.',
    ],
    develops: [
      (s) => `${cap(nom(s.piece))} выходит на ${s.to}.`,
      (s) => `Ещё одна фигура в игре: ${nom(s.piece)}.`,
      (s) => `${s.san} вводит ${acc(s.piece)} в игру.`,
      (s) => `${cap(nom(s.piece))} покидает исходное поле, и на ${s.to} ему есть чем заняться.`,
      (s) => `Сил прибавилось: ${nom(s.piece)} уже на ${s.to}.`,
      (s) => `Дома от ${gen(s.piece)} мало толку. На ${s.to} он участвует в игре.`,
    ],
    centre: [
      (s) => `Пешка занимает место в центре, на ${s.to}.`,
      (s) => `${s.san} заявляет права на центр.`,
      (s) => `Пешка на ${s.to} отнимает у ${NAME[s.foe].gen} поля в центре.`,
      (s) => `Центр стоит хода пешкой: ${s.san}.`,
    ],
    controls: [
      (s, f) => `${s.san} берёт под контроль поле ${f.square}.`,
      (_s, f) => `Пешка сбоку присматривает за полем ${f.square}.`,
      (_s, f) => `Пешка следит за полем в центре, ${f.square}.`,
      (_s, f) => `Центр можно держать и со стороны: пешка сторожит ${f.square}.`,
    ],
    'opens-way': [
      (s, f) => `${s.san} открывает дорогу ${on(f, 'dative')}.`,
      (_s, f) => `Теперь ${on(f)} может выйти.`,
      (_s, f) => `${cap(on(f))} ${g(f.piece, 'был заперт', 'была заперта')}. Больше нет.`,
      (_s, f) => `Простор для ${on(f, 'genitive')}: путь открыт.`,
    ],
    'pushes-passed': [
      (s) => `Проходная пешка идёт дальше, на ${s.to}.`,
      (s) => `Ни одна ${theirs(s, 'p')} не остановит ту, что стоит на ${s.to}.`,
      (_s, { left }) =>
        left > 1
          ? `Ещё ${left}\u00A0${plural('ru', left, { one: 'шаг', few: 'шага', many: 'шагов', other: 'шага' })}, и пешка станет ферзём.`
          : 'Ещё шаг, и пешка станет ферзём.',
      (s) => `Проходная пешка рвётся вперёд, и ${s.san} её не держит.`,
      (s) => `${cap(NAME[s.foe].dat)} нельзя спускать глаз с пешки на ${s.to}.`,
      (s) => `Пешка уже на ${s.to}, и последняя горизонталь ближе.`,
    ],
    'nears-pawn': [
      (_s, f) => `Король подходит ближе к проходной пешке на ${f.square}.`,
      (_s, f) => `В эндшпиле король тоже работает: он идёт к пешке на ${f.square}.`,
      (_s, f) => `Каждый шаг на счету, и этот ведёт к пешке на ${f.square}.`,
      (s, f) => `С ${s.to} королю ближе до пешки на ${f.square}.`,
    ],
    'king-to-centre': [
      () => 'Король идёт к центру: в эндшпиле ему там самое место.',
      () => 'Фигур осталось мало, и королю можно выходить.',
      () => 'В эндшпиле король — сильная фигура, и он уже в пути.',
      (s) => `На ${s.to} король ближе к середине доски.`,
    ],
    'rook-to-file': [
      (_s, f) =>
        f.isOpen
          ? 'Ладья встаёт на открытую линию.'
          : 'Ладья встаёт на линию, где нет своих пешек.',
      (s) => `На линии ${s.to[0]} ладье не мешает ни одна своя пешка.`,
      () => 'Ладье нужна свободная дорога, и здесь она есть.',
      (s) => `Ладья занимает линию ${s.to[0]}.`,
    ],
    checks: [
      (s) => `Шах: сначала ${NAME[s.foe].dat} придётся ответить на него.`,
      (s) => `${s.san} — шах, и ${NAME[s.foe].dat} нужно спасать короля.`,
      (s) => `Шахом ${who(s.me)} ${v(s.me, 'держите', 'держат', 'держит')} инициативу.`,
      (s) => `${cap(theirs(s, 'k', 'dative'))} нет покоя: шах.`,
      (s) => `Шах почти не оставляет ${NAME[s.foe].dat} выбора.`,
      (s) => `Шах. Всё, что ${was(s.foe, 'задумали', 'задумал')} ${who(s.foe)}, подождёт.`,
    ],
    frees: [
      (_s, f) => `${cap(nom(f.piece))} теперь достаёт ${upTo(f.to)}, а раньше — ${upTo(f.from)}.`,
      (_s, f) => `Место лучше прежнего: отсюда у ${gen(f.piece)} ${fields(f.to)}, а не ${f.from}.`,
      (s, f) => `${s.san} даёт ${dat(f.piece)} простор.`,
      (_s, f) => `У ${gen(f.piece)} было ${fields(f.from)}. Теперь ${f.to}.`,
      (s, f) => `На ${s.to} у ${gen(f.piece)} больше работы, чем раньше.`,
    ],
    promotes: [
      (_s, f) => `Пешка дошла: теперь это ${nom(f.piece)}.`,
      (s, f) => `${s.san}: с этого хода это ${nom(f.piece)}.`,
      (_s, f) => `Последняя горизонталь, и пешка становится ${ins(f.piece)}.`,
      (s, f) => `У ${NAME[s.me].gen} появляется ${g(f.piece, 'новый', 'новая')} ${nom(f.piece)}.`,
    ],
    guards: [
      (s, f) => `${s.san} даёт ${on(f, 'dative')} защитника.`,
      (s, f) =>
        `${cap(on(f))} ${g(f.piece, 'стоял', 'стояла')} без защиты. Теперь ${g(f.piece, 'его', 'её')} прикрывает ${nom(s.piece)}.`,
      (s, f) => `${cap(nom(s.piece))} теперь присматривает за ${on(f, 'instrumental')}.`,
      (_s, f) => `Лучше до нападения, чем после: ${on(f)} под защитой.`,
      (_s, f) => `У ${on(f, 'genitive')} не было защитника, теперь есть.`,
    ],
    presses: [
      (s, f) => `${cap(nom(s.piece))} теперь смотрит на ${on(f, 'accusative')}.`,
      (s, f) => `${s.san} давит на ${on(f, 'accusative')}.`,
      (s, f) => `Теперь ${NAME[s.foe].dat} нельзя забывать о защите ${on(f, 'genitive')}.`,
      (_s, f) => `${cap(on(f))} под защитой, и теперь без неё нельзя.`,
      (s, f) => `На ${on(f, 'accusative')} смотрит ещё и ${nom(s.piece)}.`,
    ],
    'connects-rooks': [
      () => 'Ладьи теперь видят друг друга, и каждая защищает другую.',
      (s) => `${s.san} освобождает место между ладьями.`,
      () => 'Между ладьями больше никого нет: они работают вместе.',
      () => 'Ладьи соединены.',
    ],
    'gives-air': [
      () => 'У короля появляется форточка на случай шаха по последней горизонтали.',
      (s) => `${s.san} открывает королю форточку.`,
      () => 'Маленький ход с большим смыслом: теперь королю есть куда выйти.',
      () => 'Своё же войско заперло короля. Теперь у него есть свободное поле.',
    ],
  },
  doneAny: [
    (s, { deeds }) => `${s.san} ${doing(deeds)}.`,
    (_s, { deeds }) => `Полезный ход: он ${doing(deeds)}.`,
    (_s, { deeds }) => `Зачем этот ход? Он ${doing(deeds)}.`,
    (s, { deeds }) =>
      `${Who(s.me)} ${v(s.me, 'играете', 'играют', 'играет')} ${s.san}: этот ход ${doing(deeds)}.`,
    (_s, { deeds }) => `Приятно посмотреть: ход ${doing(deeds)}.`,
    (s, { deeds }) => `Смысл хода ${s.san} в том, что он ${doing(deeds)}.`,
    (_s, { deeds }) =>
      `${deeds.length > 1 ? 'Одним ходом два дела: он' : 'Ход с пользой: он'} ${doing(deeds)}.`,
    (s, { deeds }) => `${s.san} сыграно не просто так: этот ход ${doing(deeds)}.`,
  ],
  next: [
    (_s, { next, deed: done }) => `Продолжение уже готово: ${next} ${doing([done])}.`,
    (s, { next, deed: done }) => `Сначала ${s.san}, а следом ${next}: этот ход ${doing([done])}.`,
    (_s, { next, deed: done }) => `Движок продолжил бы ${next}: этот ход ${doing([done])}.`,
    (_s, { next, deed: done }) => `Ход подходит к тому, что дальше: ${next} ${doing([done])}.`,
    (s, { next, deed: done }) =>
      `После этого ${who(s.me)} ${v(s.me, 'можете', 'могут', 'может')} ${toDo([done])}: ${next}.`,
    (_s, { next, deed: done }) => `Это часть плана. Следующий ход, ${next}, ${doing([done])}.`,
  ],
  state: [
    (s, { state }) => `Спокойный ход: ${stands(s.me, state)}, как и раньше.`,
    (s, { state }) => (isBad(state) ? null : `Здесь ничего не отдано: ${stands(s.me, state)}.`),
    (s, { state }) => `${s.san} оставляет всё как было: ${stands(s.me, state)}.`,
    (s, { state }) => `${cap(stands(s.me, state))}, и этот ход ничего не меняет.`,
    (s, { state }) => (isBad(state) ? null : `Фейерверк здесь не нужен: ${stands(s.me, state)}.`),
    (s, { state }) => `Тихий ход. ${cap(stands(s.me, state))}, и всё осталось по-прежнему.`,
    (s, { state }) => `После ${s.san} картина та же: ${stands(s.me, state)}.`,
    (s, { state }) =>
      `${isBad(state) ? 'Хуже не стало' : 'Позиция держится'}: ${stands(s.me, state)}.`,
  ],
  mating: [
    (_s, { n }) => `Мата уже не избежать: осталось не больше чем ${moves(n)}.`,
    (s, { n }) => `${cap(theirs(s, 'k'))} в сети: ${mateIn(n)}.`,
    (_s, { n }) => `Что ни сыграй в ответ, будет ${mateIn(n)}.`,
    (s, { n }) => `${s.san} не выпускает короля: ${mateIn(n)}.`,
    (s, { n }) =>
      `${Who(s.foe)} ${v(s.foe, 'можете', 'могут', 'может')} только тянуть время: ${mateIn(n)}.`,
  ],
  mated: [
    () => 'Мата уже не избежать.',
    (_s, { n }) => `Выхода больше нет: ${mateIn(n)}. Этот ход лишь оттягивает его.`,
    (s, { n }) =>
      `${Who(s.foe)} ${v(s.foe, 'ставите', 'ставят', 'ставит')} ${mateIn(n)} при любой игре.`,
    (s) => `${cap(NAME[s.me].dat)} уже не поможет ни один ход: мат близко.`,
    (_s, { n }) => `Король в сети: до мата не больше чем ${moves(n)}.`,
  ],
  only: [
    () => 'Все остальные ходы заметно слабее.',
    () => 'Ничего похожего по силе здесь не было.',
    (_s, { state }) =>
      ({
        winning: 'Только этот ход держит победу так близко.',
        better: 'Ни один другой ход так не бережёт перевес.',
        level: 'Без него равновесия уже не было бы.',
        worse: 'С другими ходами было бы ещё труднее.',
        lost: 'Остальное было ещё хуже.',
      })[state],
    () => 'Его нужно было найти: другие ходы многое отдают.',
    () => 'Хороший ход был один, и вот он.',
    () => 'Тут нужен острый глаз: остальное намного слабее.',
  ],
  touchBetter: [
    (_s, { san, deeds }) => `Чуть лучше было ${san}: этот ход ${doing(deeds)}.`,
    (_s, { san, deeds }) => `Можно было и ${toDo(deeds)}: ${san}.`,
    (_s, { san, deeds }) => `Движку чуть больше нравится ${san}: этот ход ${doing(deeds)}.`,
    (_s, { san, deeds }) => `Был и другой ход, ${san}: он ${doing(deeds)}.`,
  ],
  wonButMissedMate: [
    (s, { n, san }) =>
      `${Who(s.me)} по-прежнему ${v(s.me, 'выигрываете', 'выигрывают', 'выигрывает')}, но был ${mateWith(n, san)}.`,
    (_s, { n, san }) => `Победа никуда не делась. Быстрее был ${mateWith(n, san)}.`,
    (_s, { n, san }) => `Этого хватает, хотя закончить можно было раньше, был ${mateWith(n, san)}.`,
    (s, { n, san }) => `${s.san} тоже выигрывает, только дольше. Был ${mateWith(n, san)}.`,
  ],
  lostAndAllowsMate: [
    (s, { n }) =>
      `${cap(s.me === 'you' ? 'ваша позиция' : `позиция ${NAME[s.me].gen}`)} уже была проиграна, а теперь ${who(s.foe)} ${v(s.foe, 'можете', 'могут', 'может')} поставить ${mateIn(n)}.`,
    (_s, { n }) => `Партия и раньше была проиграна. Теперь это ${mateIn(n)}.`,
    (s, { n }) => `Спасать было почти нечего, и ${s.san} допускает ${mateIn(n)}.`,
    (s, { n }) =>
      `${Who(s.foe)} и так ${was(s.foe, 'выигрывали', 'выигрывал')}. Теперь всё закончится быстро: ${mateIn(n)}.`,
  ],

  superb: {
    gives: [
      (s, { gives, got }) =>
        `Бриллиантовый ход! ${Who(s.me)} ${v(s.me, 'отдаёте', 'отдают', 'отдаёт')} ${acc(gives)}${got ? ` за ${acc(got)}` : ''}.`,
      (s, { gives }) =>
        `Жертва, и какая: ${who(s.me)} ${v(s.me, 'расстаётесь', 'расстаются', 'расстаётся')} ${gives === 'b' ? 'со' : 'с'} ${ins(gives)}. Бриллиантовый ход!`,
      (s, { gives, got }) =>
        got
          ? `${cap(acc(gives))} за ${acc(got)}? Да, и ${s.san} — бриллиантовый ход!`
          : `${s.san} оставляет ${acc(gives)} под боем, и это бриллиантовый ход!`,
      (s, { gives }) =>
        `${Who(s.me)} ${v(s.me, 'отдаёте', 'отдают', 'отдаёт')} ${acc(gives)} нарочно. Вот он, бриллиантовый ход!`,
    ],
    mate: [
      (_s, { n }) => `Что бы теперь ни сыграли, мат будет самое позднее через ${moves(n)}.`,
      (s, { n }) => `${cap(theirs(s, 'k', 'dative'))} уже не уйти: ${mateIn(n)}.`,
      (s, { n }) => `И взятие ${NAME[s.foe].dat} не помогает: ${mateIn(n)}.`,
      (_s, { n }) => `Награда — сам король: ${mateIn(n)}.`,
    ],
    winsBack: [
      (_s, { san, piece, isMore }) =>
        `Затем ${san} забирает ${acc(piece)}, и ${isMore ? 'возвращается больше, чем было отдано' : 'материал возвращается'}.`,
      (s, { san, piece, isMore }) =>
        `Своё ${who(s.me)} ${v(s.me, 'вернёте', 'вернут', 'вернёт')} ходом ${san}: ${nom(piece)}${isMore ? ', а всего даже больше, чем отдано' : ''}.`,
      (_s, { san, piece }) => `Это только взаймы: позже ${san} забирает ${acc(piece)}.`,
      (_s, { san, piece }) => `Вариант показывает зачем: в конце ${san} выигрывает ${acc(piece)}.`,
    ],
    promotes: [
      (_s, { san }) => `Взамен проходит пешка: ${san}.`,
      (_s, { san }) => `Вся соль в пешке: ${san}, и она становится фигурой.`,
      (s, { san }) => `Пока ${who(s.foe)} ${was(s.foe, 'заняты', 'занят')}, пешка бежит: ${san}.`,
      (_s, { san }) => `Взамен появляется новая фигура: ${san}.`,
    ],
    checks: [
      (s, { sans }) => `Взамен ${theirs(s, 'k', 'dative')} нет покоя: ${sans.join(', ')}.`,
      (s, { sans }) =>
        `За это ${who(s.me)} ${v(s.me, 'получаете', 'получают', 'получает')} атаку на короля: ${sans.join(', ')}.`,
      (s, { sans }) =>
        `Теперь ${who(s.me)} ${v(s.me, 'гоняете', 'гоняют', 'гоняет')} короля: ${sans.join(', ')}.`,
      (_s, { sans }) => `Шахи, которые идут следом, того стоят: ${sans.join(', ')}.`,
    ],
    keeps: [
      (s, { state }) => `И это работает: ${stands(s.me, state)}.`,
      (s, { state }) => `Фигур меньше, и всё равно ${stands(s.me, state)}.`,
      (s, { state }) => `Остальные фигуры делают своё дело: ${stands(s.me, state)}.`,
      (s, { state }) => `По счёту это потеря, а на доске нет: ${stands(s.me, state)}.`,
    ],
  },

  tryBest: [
    (s) => `В этой позиции движок тоже выбирает ${s.san}.`,
    (s) => `Точно: ${s.san} играет и движок.`,
    (s) => `${s.san}, именно так. Лучше нет и у движка.`,
  ],
  tryAsGood: [
    (s, { best }) => `${s.san} ничем не хуже лучшего хода: ${best}.`,
    (s, { best }) => `Ещё один хороший путь: ${s.san} стоит не меньше, чем ${best}.`,
    (s, { best }) => `Движок выбрал ${best}, но ${s.san} не хуже.`,
  ],
  tryGood: [
    (s, { best }) => `${s.san} — хороший ответ. Лучший ход, ${best}, сильнее лишь немного.`,
    (s, { best }) => `Да, ${s.san} играть можно. Чуть лучше ${best}.`,
    (s, { best }) => `${s.san} справляется. Движок сыграл бы ${best}, но разница невелика.`,
  ],
  tryWorse: [
    (s, { reply, state }) =>
      reply
        ? `После ${s.san} следует ${reply}, и ${stands(s.me, state)}.`
        : `Это ход из партии. После него ${stands(s.me, state)}.`,
    (s, { reply, state }) =>
      reply
        ? `Посмотрите на ответ: на ${s.san} есть ${reply}. Тогда ${stands(s.me, state)}.`
        : `${s.san} уже было в партии. Поищите что-нибудь другое.`,
    (s, { reply }) =>
      reply
        ? `${s.san} наталкивается на ${reply}. Есть ход получше.`
        : `Это снова ${s.san}, ход из партии. Есть ход лучше.`,
    (s, { reply, state }) =>
      reply
        ? `${reply} — сильный ответ на ${s.san}: ${stands(s.me, state)}.`
        : `Партия так и пошла, и после этого ${stands(s.me, state)}.`,
  ],

  tips: {
    hanging: 'Перед ходом спросите себя: что теперь под ударом?',
    guard: 'Фигура ушла и перестала защищать. Что она держала?',
    attacked: 'Если на вас напали, сначала разберитесь с этим.',
    count: 'Перед разменом посчитайте, кто возьмёт последним и какой ценой.',
    fork: 'Ищите поля, с которых одна фигура нападает на две.',
    'two-steps': 'Смотрите на ход дальше: что будет после ответа?',
    captures: 'Прежде чем выбрать ход, посмотрите на все взятия.',
    'their-checks': 'Перед ходом проверьте, какие шахи есть у соперника.',
    'your-checks': 'Сначала посмотрите на все шахи: один из них может быть матом.',
    tempo: 'Прежде чем поставить фигуру, спросите: кто на неё нападёт?',
    'early-queen': 'Сначала кони и слоны, потом ферзь.',
    develop: 'В дебюте старайтесь каждым ходом выводить новую фигуру.',
    'king-safety': 'Рокируйтесь пораньше: королю спокойнее, а ладья вступает в игру.',
    pin: 'Следите за линиями к своему королю: фигуру на них могут связать.',
    centre: 'В дебюте боритесь за центр: d4, e4, d5, e5.',
    'passed-pawn': 'Своя проходная должна бежать, а чужую останавливайте вовремя.',
    stalemate: 'Когда выигрываете, проверяйте, есть ли у соперника ход.',
    'king-endgame': 'В эндшпиле король — сильная фигура: пользуйтесь им.',
    'rook-file': 'Ладьям нужны линии без пешек.',
  },

  sum: {
    noErrors: (side) =>
      side === 'both'
        ? 'Ошибок в этой партии не нашлось.'
        : `У ${NAME[side].gen} в этой партии ошибок не нашлось.`,
    onlySmall: (n) =>
      n === 1
        ? 'Серьёзных ошибок нет, только одна небольшая неточность.'
        : `Серьёзных ошибок нет, только небольшие неточности, их ${n}.`,
    cost: {
      left: (move) => `Дороже всего обошлось ${move}: этот ход отдал материал.`,
      missed: (move) => `Дороже всего обошлось ${move}: можно было выиграть материал.`,
      'mate-allowed': (move) => `Дороже всего обошлось ${move}: после него был мат.`,
      'mate-missed': (move) => `Дороже всего обошлось ${move}: здесь был мат.`,
      blow: (move) => `Дороже всего обошлось ${move}: удар пришёл на ход позже.`,
      opening: (move) => `Дороже всего обошлось ${move}, ещё в дебюте.`,
      king: (move) => `Дороже всего обошлось ${move}: королю стало опаснее.`,
      pawns: (move) => `Дороже всего обошлось ${move}: дело было в проходной пешке.`,
      other: (move) => `Дороже всего обошлось ${move}.`,
    },
    often: {
      left: (n) => `Чаще всего (${times(n)}) что-то можно было просто забрать.`,
      missed: (n) => `Чаще всего (${times(n)}) мимо проходил шанс выиграть материал.`,
      'mate-allowed': (n) => `Чаще всего (${times(n)}) открывалась дорога к мату.`,
      'mate-missed': (n) => `Чаще всего (${times(n)}) оставался незамеченным мат.`,
      blow: (n) => `Чаще всего (${times(n)}) опасность была на ход глубже.`,
      opening: (n) => `Чаще всего (${times(n)}) дело было в начале партии: фигуры, центр, время.`,
      king: (n) => `Чаще всего (${times(n)}) дело было в безопасности короля.`,
      pawns: (n) => `Чаще всего (${times(n)}) дело было в проходных пешках.`,
    },
    superb: (n, move) =>
      n === 1
        ? `Лучшее в партии — ${move}, бриллиантовый ход.`
        : `Лучшее в партии — бриллиантовые ходы, их ${n}. Первый из них ${move}.`,
    strong: (n, move) =>
      n === 1
        ? `Что удалось: сильный ход ${move}.`
        : `Что удалось: сильные ходы, их ${n}. Первый из них ${move}.`,
    share: (good, all) => `Лучшие или почти лучшие ходы: ${good} из ${all}.`,
  },
};
