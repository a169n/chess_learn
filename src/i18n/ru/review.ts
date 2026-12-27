import { tieShortWords } from '@/lib/typography';
import type { review as en } from '../en/review';
import { plural } from '../plural';

/** The families of openings: the part of a name before the colon. */
const OPENINGS: Record<string, string> = {
  'Alekhine Defense': 'Защита Алехина',
  'Amar Opening': 'Дебют Амара',
  "Anderssen's Opening": 'Дебют Андерсена',
  'Barnes Opening': 'Дебют Барнса',
  'Benko Gambit': 'Волжский гамбит',
  'Benko Gambit Accepted': 'Принятый волжский гамбит',
  'Benko Gambit Declined': 'Отказанный волжский гамбит',
  'Benoni Defense': 'Защита Бенони',
  'Bird Opening': 'Дебют Берда',
  "Bishop's Opening": 'Дебют слона',
  'Blackmar-Diemer Gambit': 'Гамбит Блэкмара — Димера',
  'Blackmar-Diemer Gambit Accepted': 'Принятый гамбит Блэкмара — Димера',
  'Blackmar-Diemer Gambit Declined': 'Отказанный гамбит Блэкмара — Димера',
  'Blumenfeld Countergambit': 'Контргамбит Блюменфельда',
  'Blumenfeld Countergambit Accepted': 'Принятый контргамбит Блюменфельда',
  'Bogo-Indian Defense': 'Защита Боголюбова',
  'Caro-Kann Defense': 'Защита Каро — Канн',
  'Catalan Opening': 'Каталонское начало',
  'Center Game': 'Центральный дебют',
  'Center Game Accepted': 'Центральный дебют',
  'Clemenz Opening': 'Дебют Клеменца',
  'Colle System': 'Система Колле',
  'Czech Defense': 'Чешская защита',
  'Danish Gambit': 'Северный гамбит',
  'Danish Gambit Accepted': 'Принятый северный гамбит',
  'Danish Gambit Declined': 'Отказанный северный гамбит',
  'Dutch Defense': 'Голландская защита',
  'Elephant Gambit': 'Слоновый гамбит',
  'English Defense': 'Английская защита',
  'English Opening': 'Английское начало',
  'Englund Gambit': 'Гамбит Энглунда',
  'Englund Gambit Declined': 'Отказанный гамбит Энглунда',
  'Four Knights Game': 'Дебют четырёх коней',
  'French Defense': 'Французская защита',
  'Grob Opening': 'Дебют Гроба',
  'Grünfeld Defense': 'Защита Грюнфельда',
  'Hippopotamus Defense': 'Защита гиппопотама',
  'Indian Defense': 'Индийская защита',
  'Italian Game': 'Итальянская партия',
  "King's Gambit": 'Королевский гамбит',
  "King's Gambit Accepted": 'Принятый королевский гамбит',
  "King's Gambit Declined": 'Отказанный королевский гамбит',
  "King's Indian Attack": 'Староиндийское начало',
  "King's Indian Defense": 'Староиндийская защита',
  "King's Knight Opening": 'Дебют королевского коня',
  "King's Pawn Game": 'Дебют королевской пешки',
  "King's Pawn Opening": 'Дебют королевской пешки',
  'Latvian Gambit': 'Латышский гамбит',
  'Latvian Gambit Accepted': 'Принятый латышский гамбит',
  'London System': 'Лондонская система',
  'Mieses Opening': 'Дебют Мизеса',
  'Mikenas Defense': 'Защита Микенаса',
  'Modern Defense': 'Современная защита',
  'Neo-Grünfeld Defense': 'Защита Нео-Грюнфельда',
  'Nimzo-Indian Defense': 'Защита Нимцовича',
  'Nimzo-Larsen Attack': 'Дебют Нимцовича — Ларсена',
  'Nimzowitsch Defense': 'Дебют Нимцовича',
  'Owen Defense': 'Защита Оуэна',
  "Petrov's Defense": 'Русская партия',
  'Philidor Defense': 'Защита Филидора',
  'Pirc Defense': 'Защита Пирца — Уфимцева',
  'Polish Defense': 'Польская защита',
  'Polish Opening': 'Дебют Сокольского',
  'Ponziani Opening': 'Дебют Понциани',
  'Portuguese Opening': 'Португальское начало',
  "Queen's Gambit": 'Ферзевый гамбит',
  "Queen's Gambit Accepted": 'Принятый ферзевый гамбит',
  "Queen's Gambit Declined": 'Отказанный ферзевый гамбит',
  "Queen's Indian Defense": 'Новоиндийская защита',
  "Queen's Pawn": 'Дебют ферзевых пешек',
  "Queen's Pawn Game": 'Дебют ферзевых пешек',
  'Richter-Veresov Attack': 'Дебют Вересова',
  'Ruy Lopez': 'Испанская партия',
  'Réti Opening': 'Дебют Рети',
  'Saragossa Opening': 'Сарагосское начало',
  'Scandinavian Defense': 'Скандинавская защита',
  'Scotch Game': 'Шотландская партия',
  'Semi-Slav Defense': 'Полуславянская защита',
  'Semi-Slav Defense Accepted': 'Принятая полуславянская защита',
  'Sicilian Defense': 'Сицилианская защита',
  'Slav Defense': 'Славянская защита',
  'St. George Defense': 'Защита святого Георгия',
  'Tarrasch Defense': 'Защита Тарраша',
  'Three Knights Opening': 'Дебют трёх коней',
  'Torre Attack': 'Атака Торре',
  'Trompowsky Attack': 'Атака Тромповского',
  'Van Geet Opening': 'Дебют Ван Геета',
  "Van't Kruijs Opening": 'Дебют Вант-Крюйса',
  'Vienna Gambit': 'Венский гамбит',
  'Vienna Game': 'Венская партия',
  'Ware Opening': 'Дебют Уэйра',
  'Zukertort Opening': 'Дебют Цукерторта',
};

export const review: typeof en = {
  title: 'Разбор партии',
  description:
    'Бесплатный разбор партий без ограничений: вставьте PGN или загрузите партию с\u00A0Lichess или Chess.com, узнайте точность игры и\u00A0разберите каждую ошибку.',
  lead: 'Движок проверит каждый ход, покажет переломные моменты и\u00A0объяснит ошибки. Бесплатно и\u00A0без ограничений: разбирайте сколько угодно партий.',

  unknownPlayer: { w: 'Белые', b: 'Чёрные' },
  players: (white, black) => `${white}\u00A0— ${black}`,

  tabs: {
    name: 'Откуда взять партию',
    paste: 'Вставить PGN',
    lichess: 'Lichess',
    chesscom: 'Chess.com',
    mine: 'Мои партии',
  },

  depth: {
    label: 'Глубина анализа',
    fast: 'Быстро (10)',
    standard: 'Обычно (14)',
    deep: 'Глубоко (18)',
    hint: 'Чем глубже анализ, тем он точнее и\u00A0тем дольше идёт. Всё считается на вашем устройстве.',
  },

  paste: {
    label: 'Ходы партии (PGN)',
    placeholder: '1. e4 e5 2. Nf3 Nc6 3. Bb5 …',
    file: 'Открыть файл .pgn',
    submit: 'Разобрать партию',
    several: (n) =>
      tieShortWords(
        `Здесь ${n}\u00A0${plural('ru', n, { one: 'партия', few: 'партии', many: 'партий', other: 'партии' })}. Выберите одну:`,
      ),
    errors: {
      empty: 'Сначала вставьте ходы партии или откройте файл.',
      'too-long':
        'Текст слишком длинный: больше 5\u00A0миллионов знаков. Скопируйте из него только нужную партию.',
      unreadable:
        'Не удалось прочитать партию. Проверьте, что это запись в\u00A0формате PGN и\u00A0что все ходы в\u00A0ней возможны.',
      'no-moves': 'В\u00A0этой партии нет ходов, разбирать нечего.',
      file: 'Не удалось прочитать файл. Попробуйте ещё раз или вставьте его текст.',
    },
  },

  imports: {
    username: { lichess: 'Имя на Lichess', chesscom: 'Имя на Chess.com' },
    submit: 'Найти партии',
    searching: 'Ищем партии…',
    about: {
      lichess:
        'Покажем 20\u00A0последних партий. Браузер обращается к\u00A0lichess.org, только когда вы нажимаете кнопку.',
      chesscom:
        'Покажем 20\u00A0последних партий. Браузер обращается к\u00A0chess.com, только когда вы нажимаете кнопку. В\u00A0некоторых странах этот сайт может быть недоступен.',
    },
    errors: {
      'no-such-player': (site) => `На ${site} нет игрока с\u00A0таким именем.`,
      'too-many-requests': (site) =>
        `${site} получил слишком много запросов. Подождите минуту и\u00A0попробуйте снова.`,
      unreachable: (site) => `Не удалось связаться с\u00A0${site}.`,
    },
    pasteInstead: 'Можно скопировать там PGN партии и\u00A0вставить его сюда.',
    pasteButton: 'Вставить PGN',
    none: 'У\u00A0этого игрока пока нет партий в\u00A0обычные шахматы.',
    listOf: (name) => `Последние партии: ${name}`,
  },

  mine: {
    name: 'Сохранённые партии',
    empty:
      'Здесь пока пусто. Сыграйте с\u00A0компьютером или разберите партию: она сохранится здесь.',
    play: 'Сыграть партию',
    source: { play: 'Сыграна здесь', pgn: 'PGN', lichess: 'Lichess', chesscom: 'Chess.com' },
  },

  game: {
    as: { w: 'за белых', b: 'за чёрных' },
    outcome: { won: 'Победа', lost: 'Поражение', draw: 'Ничья', unfinished: 'Не окончена' },
    days: (n) =>
      `${n}\u00A0${plural('ru', n, { one: 'день', few: 'дня', many: 'дней', other: 'дня' })} на ход`,
    more: 'Показать ещё',
  },

  notices: {
    'not-found': 'Этой партии нет в\u00A0памяти браузера. Вставьте её ходы, чтобы разобрать.',
    unreadable: 'Не удалось прочитать ходы этой партии.',
    'no-moves': 'В\u00A0этой партии нет ходов, разбирать нечего.',
  },

  running: {
    title: 'Разбираем партию',
    progress: (n, total) => `Анализ позиции ${n} из ${total}`,
    note: 'Не закрывайте страницу. Разбор сохранится, и\u00A0в\u00A0следующий раз партия откроется сразу.',
    failed: 'Движок остановился, не закончив разбор.',
  },

  report: {
    title: (players) => `Разбор партии: ${players}`,
    another: 'Другая партия',
    openInAnalysis: 'Открыть в\u00A0анализе',
    tabs: { name: 'Отчёт', summary: 'Итоги', moves: 'Ходы' },
    youAre: 'Ваша сторона',
    side: { w: 'Белые', b: 'Чёрные', both: 'Обе' },
    accuracy: 'Точность',
    result: 'Результат',
    opening: 'Дебют',
    openingUnknown: 'Без названия',
    openingName: (name) => {
      const family = name.split(/[:,]/)[0];
      return OPENINGS[family] ? tieShortWords(OPENINGS[family]) : name;
    },
    date: 'Дата',
    engine: 'Движок',
    engineDepth: (depth) => `Глубина ${depth}`,
    counts: 'Оценки ходов',
    label: 'Оценка',
  },

  graph: {
    name: 'Шансы белых на победу',
    start: 'Начало партии',
    chance: (percent) => `Белые ${percent}%`,
  },

  coach: {
    name: 'Об этом ходе',
    start: 'Начало партии',
    moments: (n) =>
      n === 0
        ? 'Ошибок здесь не нашлось. Пройдите по ходам и\u00A0посмотрите, что удалось.'
        : tieShortWords(
            `${plural('ru', n, { one: 'Найден', few: 'Найдено', many: 'Найдено', other: 'Найдено' })} ${n}\u00A0${plural('ru', n, { one: 'ключевой момент', few: 'ключевых момента', many: 'ключевых моментов', other: 'ключевого момента' })}. Перейдите к первому или просто листайте ходы.`,
          ),
    showLine: 'Показать вариант',
    tryAgain: 'Попробовать снова',
    next: 'Следующий ключевой момент',
    firstAgain: 'К\u00A0первому ключевому моменту',
    lineTitle: 'Лучший вариант',
    lineText: 'Движок продолжил бы так:',
    replay: 'Показать снова',
    back: 'Вернуться к\u00A0партии',
    tryTitle: 'Найдите ход лучше',
    tryText: (color, played) =>
      tieShortWords(
        `Ход ${color === 'w' ? 'белых' : 'чёрных'}. В партии было ${played}. Сделайте на доске ход получше.`,
      ),
    checking: (san) => `Проверяем ${san}…`,
    showAnswer: 'Показать ответ',
    verdict: { best: 'Лучший ход!', good: 'Хороший ход!', wrong: 'Пока не то' },
    failed: 'Движок не ответил. Попробуйте сделать ход ещё раз.',
  },
};
