import type { PieceSymbol } from '@/chess';
import { tieShortWords } from '@/lib/typography';
import type { mistakes as en } from '../en/mistakes';
import { plural } from '../plural';

/** «Можно было выиграть коня». */
const WHOM: Record<PieceSymbol, string> = {
  ...{ p: 'пешку', n: 'коня', b: 'слона', r: 'ладью', q: 'ферзя', k: 'короля' },
};
const NOT_ALONE: Record<PieceSymbol, string> = {
  ...{ p: 'не\u00A0только она', n: 'не\u00A0только он', b: 'не\u00A0только он' },
  ...{ r: 'не\u00A0только она', q: 'не\u00A0только он', k: 'не\u00A0только он' },
};
/** «Прошли мимо коня». */
const OF: Record<PieceSymbol, string> = {
  ...{ p: 'пешки', n: 'коня', b: 'слона', r: 'ладьи', q: 'ферзя', k: 'короля' },
};
/** «Не уследил за конём». */
const WITH: Record<PieceSymbol, string> = {
  ...{ p: 'пешкой', n: 'конём', b: 'слоном', r: 'ладьёй', q: 'ферзём', k: 'королём' },
};
/** «Конь успевает уйти», «Слон остался цел». */
const WHO: Record<PieceSymbol, string> = {
  ...{ p: 'Пешка', n: 'Конь', b: 'Слон', r: 'Ладья', q: 'Ферзь', k: 'Король' },
};
const isHers = (piece: PieceSymbol) => piece === 'p' || piece === 'r';
/** «Вашему коню грозит беда». */
const TO_YOURS: Record<PieceSymbol, string> = {
  ...{ p: 'Вашей пешке', n: 'Вашему коню', b: 'Вашему слону', r: 'Вашей ладье' },
  ...{ q: 'Вашему ферзю', k: 'Вашему королю' },
};
/** «Ваш конь под ударом». */
const YOURS: Record<PieceSymbol, string> = {
  ...{ p: 'Ваша пешка', n: 'Ваш конь', b: 'Ваш слон', r: 'Ваша ладья', q: 'Ваш ферзь' },
  k: 'Ваш король',
};
const SAVE: Record<PieceSymbol, string> = {
  ...{ p: 'Спасите её.', n: 'Спасите его.', b: 'Спасите его.', r: 'Спасите её.' },
  ...{ q: 'Спасите его.', k: 'Спасите его.' },
};
const NUMBERS = ['один', 'два', 'три'];

const days = (n: number) =>
  `${n}\u00A0${plural('ru', n, { one: 'день', few: 'дня', many: 'дней', other: 'дня' })}`;
const puzzlesCount = (n: number) =>
  `${n}\u00A0${plural('ru', n, { one: 'задача', few: 'задачи', many: 'задач', other: 'задачи' })}`;
/** «Из 10 партий», «из одной партии». */
const ofGames = (n: number) =>
  `${n}\u00A0${plural('ru', n, { one: 'партии', few: 'партий', many: 'партий', other: 'партий' })}`;
const gamesCount = (n: number) =>
  `${n}\u00A0${plural('ru', n, { one: 'партия', few: 'партии', many: 'партий', other: 'партии' })}`;
const back = (n: number) => (n <= 1 ? 'завтра' : `через ${days(n)}`);

export const mistakes: typeof en = {
  name: 'Мои ошибки',
  card: 'Задачи из ваших партий: места, где вы ошиблись, можно сыграть заново.',
  waiting: (n) =>
    `${n}\u00A0${plural('ru', n, { one: 'ошибка ждёт', few: 'ошибки ждут', many: 'ошибок ждут', other: 'ошибки ждут' })}`,
  place: (n, of) => `${n} из ${of} на сегодня`,

  task: {
    find: {
      mate: (moves) =>
        `Здесь был мат в\u00A0${NUMBERS[moves - 1] ?? moves}\u00A0${plural('ru', moves, { one: 'ход', few: 'хода', many: 'ходов', other: 'хода' })}. Найдите его.`,
      win: [
        (piece) => `Здесь можно было выиграть ${WHOM[piece]}. Как?`,
        (piece) => `В\u00A0партии вы прошли мимо ${OF[piece]}. А\u00A0теперь?`,
        (piece) => `Соперник не уследил за ${WITH[piece]}. Ваш ход!`,
      ],
      given: (piece) => `Соперник только что подставил ${WHOM[piece]}. Видите?`,
      retake: [
        (piece) => `У\u00A0вас только что взяли ${WHOM[piece]}. Чем ответите?`,
        (piece) => `Соперник взял ${isHers(piece) ? 'вашу' : 'вашего'} ${WHOM[piece]}. Что теперь?`,
      ],
      piece: 'Здесь можно было выиграть фигуру. Как?',
      exchange: 'Можно было выиграть ладью за лёгкую фигуру. Как?',
      material: 'Здесь можно было выиграть материал. Как?',
      promote: 'Здесь можно было провести пешку. Как?',
      save: [
        (piece, square) => `${YOURS[piece]} на\u00A0${square} под ударом. ${SAVE[piece]}`,
        (piece, square) => `${TO_YOURS[piece]} на\u00A0${square} грозит беда. Что делать?`,
      ],
      saveMany: (piece, square) =>
        `${YOURS[piece]} на\u00A0${square} под ударом, и\u00A0${NOT_ALONE[piece]}.`,
      stopMate: 'Вам грозит мат. Как защититься?',
    },
    punish: [
      (played) => `Вы сыграли\u00A0${played}. Ответьте за соперника.`,
      (played) => `Чем плох ход\u00A0${played}? Сыграйте за соперника.`,
      (played) => `Ход\u00A0${played}\u00A0— ошибка. Накажите её за соперника.`,
      (played) => `Теперь вы\u00A0— соперник. Как ответить на\u00A0${played}?`,
    ],
    punishMate: (played) => `Вы сыграли\u00A0${played}. Поставьте мат за соперника.`,
  },
  yourMove: 'Так вы сыграли в\u00A0партии.',
  near: 'Хороший ход',
  nearText: (move) => `${move}\u00A0— неплохо, но есть ход сильнее. Ищите дальше.`,
  asInGame: 'Так было и\u00A0в\u00A0партии',
  wrongText: 'Подумайте, что на это ответят.',
  answer: {
    mate: (move) => `На это есть ответ\u00A0${move}, и\u00A0это мат.`,
    mateSoon: (move) => `После\u00A0${move} от мата уже не уйти.`,
    noMate: (move) => `Это не мат: на него ответят\u00A0${move}.`,
    takes: [
      (piece, move) => `Теперь бьют ${WHOM[piece]}:\u00A0${move}.`,
      (piece, move) => `Так теряется ${WHO[piece].toLowerCase()}:\u00A0${move}.`,
    ],
    loses: (piece, move) => `После\u00A0${move} вы теряете ${WHOM[piece]}.`,
    material: (move) => `После\u00A0${move} вы остаётесь в\u00A0минусе.`,
    promotes: (move) => `После\u00A0${move} пешка станет ферзём.`,
    leaves: [
      (piece, move) => `${WHO[piece]} успевает уйти:\u00A0${move}.`,
      (piece, move) => `Вы отпустили ${WHOM[piece]}:\u00A0${move}.`,
    ],
    stays: [
      (piece, move) =>
        `${WHO[piece]} ${isHers(piece) ? 'осталась цела' : 'остался цел'}. Ответ:\u00A0${move}.`,
      (piece, move) => `Так ${WHOM[piece]} не взять: ответ\u00A0${move}.`,
    ],
    trade: (move) => `Это только размен:\u00A0${move}.`,
    afterTrade: (move) => `Сначала размен, а\u00A0потом\u00A0${move}.`,
    check: (move) => `В\u00A0ответ дают шах:\u00A0${move}.`,
    quiet: (move) => `На это есть хороший ответ:\u00A0${move}.`,
    nothingWon: (move) => `Так ничего не выиграть: ответ\u00A0${move}.`,
  },
  solved: 'Верно!',
  inGame: [
    (move) => `В\u00A0партии было\u00A0${move}.`,
    (move) => `Тогда вы сыграли\u00A0${move}.`,
    (move) => `Лучше, чем\u00A0${move}!`,
  ],
  opponent: {
    saw: 'Соперник это тоже увидел.',
    other: (move) => `Соперник нашёл\u00A0${move}, тоже верно.`,
    missed: 'Соперник этого не заметил.',
  },
  comes: (n) => `Вернётся ${back(n)}.`,
  learnt: 'Эта ошибка исправлена.',
  again: 'Попробуйте сами.',

  rest: {
    day: 'На сегодня хватит',
    dayText: 'Остальные подождут до завтра. Или решите ещё.',
    game: 'С\u00A0этой партией всё',
    gameText: (n) =>
      n === null ? 'Можно взяться за другие ошибки.' : `Её ошибки вернутся ${back(n)}.`,
    later: 'Всё решено',
    laterText: (n) => `Следующая ошибка вернётся ${back(n)}.`,
    learnt: 'Все ошибки исправлены!',
    learntText: 'Сыграйте ещё, и\u00A0я поищу новые.',
    nothing: 'Решать пока нечего',
    nothingText: 'Новые задачи появятся из новых партий.',
  },
  actions: {
    more: 'Решать ещё',
    all: 'Все мои ошибки',
    collect: 'Поискать ещё',
    usual: 'Другие задачи',
    game: 'К\u00A0партии',
    play: 'Сыграть партию',
    away: 'Убрать',
    back: 'Вернуть',
  },
  awayText: 'Эта задача больше не придёт.',

  collect: {
    title: 'Где ваши партии?',
    lead: 'Я просмотрю их и\u00A0сделаю из ваших ошибок задачи.',
    leadMore: 'Я просмотрю ещё и\u00A0добавлю новые задачи.',
    from: 'Откуда взять партии',
    here: (n) => `С\u00A0этого сайта: ${n}`,
    name: (site) => `Ваше имя на ${site}`,
    count: 'Сколько последних партий',
    start: 'Найти мои ошибки',
    note: 'Всё считается на вашем устройстве. На телефоне десять партий займут несколько минут.',
    noneHere:
      'Новых ваших партий на этом сайте нет. Сыграйте здесь или возьмите партии с\u00A0другого сайта.',
    asking: (site) => `Берём партии с\u00A0${site}…`,
    reading: 'Ищем ваши партии…',
    progress: (n, of) => `Партия ${n} из ${of}`,
    foundSoFar: (n) => (n === 0 ? 'Пока ничего не нашлось.' : `Уже есть ${puzzlesCount(n)}.`),
    stay: 'Решать можно уже сейчас, только не закрывайте страницу.',
    wait: 'Не закрывайте страницу.',
    solve: 'Решать',
    stop: 'Стоп',
    stopped: 'Остановились',
    left: (n) => `Осталось ещё ${gamesCount(n)}.`,
    goOn: 'Продолжить',
    done: (found, games) =>
      found === 0
        ? `Из ${ofGames(games)} хороших задач не вышло: нет ошибок, на которые есть один ясный ответ.`
        : `Из ${ofGames(games)} ${plural('ru', found, { one: 'вышла', few: 'вышли', many: 'вышло', other: 'вышло' })} ${puzzlesCount(found)}.`,
    doneTitle: 'Готово',
    nothingNew: 'Новых партий там нет: все уже просмотрены.',
    leftOut: (n) =>
      tieShortWords(
        `Ещё ${gamesCount(n)} не ${plural('ru', n, { one: 'подошла', few: 'подошли', many: 'подошло', other: 'подошло' })}: слишком короткие, другие шахматы или неизвестно, кем играли вы.`,
      ),
    more: (n) => `Посмотреть ещё ${n}`,
    other: 'Взять другие партии',
    line: (n, of) => `Ищем ошибки: партия ${n} из ${of}`,
    lineLeft: (n) =>
      `Поиск ошибок: ${plural('ru', n, { one: 'осталась', other: 'осталось' })} ${gamesCount(n)}`,
  },

  review: {
    looking: 'Делаем задачи из ваших ошибок…',
    solve: (n) => `Решить свои ошибки: ${n}`,
    whose: 'Кем играли вы? Из ваших ошибок получатся задачи.',
    side: { w: 'Белыми', b: 'Чёрными' },
    otherSide: { w: 'Нет, белыми', b: 'Нет, чёрными' },
    none: 'Хороших задач из ошибок этой партии не вышло.',
    later: 'Задачи этой партии вы уже решили. Они вернутся в\u00A0свой день.',
  },
};
