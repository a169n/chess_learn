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
  home: (n) => `Ждут ваши ошибки: ${n}`,
  place: (n, of) => `${n} из ${of} на сегодня`,

  task: {
    find: {
      mate: (moves) =>
        `Здесь был мат в\u00A0${NUMBERS[moves - 1] ?? moves}\u00A0${plural('ru', moves, { one: 'ход', few: 'хода', many: 'ходов', other: 'хода' })}. Найдите его.`,
      win: (piece) => `Здесь можно было выиграть ${WHOM[piece]}. Как?`,
      piece: 'Здесь можно было выиграть фигуру. Как?',
      exchange: 'Можно было выиграть ладью за лёгкую фигуру. Как?',
      material: 'Здесь можно было выиграть материал. Как?',
      promote: 'Здесь можно было провести пешку. Как?',
      save: (piece, square) => `${YOURS[piece]} на\u00A0${square} под ударом. ${SAVE[piece]}`,
      saveMany: (piece, square) =>
        `${YOURS[piece]} на\u00A0${square} под ударом, и\u00A0${NOT_ALONE[piece]}.`,
      stopMate: 'Вам грозит мат. Как защититься?',
    },
    punish: (played) => `Вы сыграли\u00A0${played}. Ответьте за соперника.`,
    punishMate: (played) => `Вы сыграли\u00A0${played}. Поставьте мат за соперника.`,
  },
  yourMove: 'Так вы сыграли в\u00A0партии.',
  near: 'Хороший ход',
  nearText: (move) => `${move}\u00A0— неплохо, но есть ход сильнее. Ищите дальше.`,
  asInGame: 'Так было и\u00A0в\u00A0партии',
  wrongText: 'Подумайте, что на это ответят.',
  answer: {
    mate: (move) => `На это есть ответ\u00A0${move}, и\u00A0это мат.`,
    takes: (piece, move) => `Теперь бьют ${WHOM[piece]}:\u00A0${move}.`,
    check: (move) => `В\u00A0ответ дают шах:\u00A0${move}.`,
    quiet: (move) => `Лучший ответ\u00A0—\u00A0${move}. Попробуйте другой ход.`,
  },
  solved: 'Верно!',
  inGame: [
    (move) => `В\u00A0партии было\u00A0${move}.`,
    (move) => `Тогда вы сыграли\u00A0${move}.`,
    (move) => `Лучше, чем\u00A0${move}!`,
  ],
  opponent: {
    saw: 'Соперник это тоже увидел.',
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
    learnt: 'Решать пока нечего',
    learntText: 'Новые задачи появятся из новых партий.',
  },
  actions: {
    more: 'Решать ещё',
    all: 'Все мои ошибки',
    collect: 'Поискать ещё',
    usual: 'Другие задачи',
    game: 'К\u00A0партии',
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
  },

  review: {
    looking: 'Делаем задачи из ваших ошибок…',
    solve: (n) => `Решить свои ошибки: ${n}`,
    whose: 'Кем играли вы? Из ваших ошибок получатся задачи.',
    side: { w: 'Белыми', b: 'Чёрными' },
    none: 'Хороших задач из ошибок этой партии не вышло.',
    later: 'Задачи этой партии вы уже решили. Они вернутся в\u00A0свой день.',
  },
};
