import { tieShortWords } from '@/lib/typography';
import type { review as en } from '../en/review';
import { plural } from '../plural';

export const review: typeof en = {
  title: 'Разбор партии',
  description:
    'Бесплатный разбор партий без ограничений: вставьте PGN или загрузите партию с\u00A0Lichess или Chess.com, узнайте точность игры и\u00A0разберите каждую ошибку.',
  lead: 'Движок проверит каждый ход, покажет переломные моменты и\u00A0ходы, которые были лучше, и\u00A0почти всегда объяснит почему. Бесплатно и\u00A0без ограничений: разбирайте сколько угодно партий.',

  unknownPlayer: { w: 'Белые', b: 'Чёрные' },
  players: (white, black) => `${white}\u00A0— ${black}`,

  tabs: {
    paste: 'PGN',
    lichess: 'Lichess',
    chesscom: 'Chess.com',
    mine: 'Мои партии',
  },

  depth: {
    label: 'Глубина разбора',
    fast: 'Быстро (10)',
    standard: 'Обычно (14)',
    deep: 'Глубоко (18)',
    hint: 'Чем глубже анализ, тем он точнее и\u00A0тем дольше идёт. Всё считается на вашем устройстве.',
  },

  paste: {
    label: 'Ходы партии (PGN)',
    placeholder: '1. e4 e5 2. Nf3 Nc6 3. Bb5 …',
    file: 'Открыть файл .pgn',
    help: 'PGN\u00A0— это запись партии текстом. Её можно скопировать на любом шахматном сайте.',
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
    added: (moment) => `добавлена ${moment}`,
    source: { play: 'Сыграна здесь', pgn: 'PGN', lichess: 'Lichess', chesscom: 'Chess.com' },
  },

  game: {
    as: { w: 'за белых', b: 'за чёрных' },
    outcome: { won: 'Победа', lost: 'Поражение', draw: 'Ничья', unfinished: 'Не окончена' },
    moves: (n) =>
      `${n}\u00A0${plural('ru', n, { one: 'ход', few: 'хода', many: 'ходов', other: 'хода' })}`,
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
    tabs: { summary: 'Итоги', moves: 'Ходы' },
    side: { w: 'Белые', b: 'Чёрные' },
    whoseMoments: 'Смотреть ходы',
    whose: { w: 'Белых', b: 'Чёрных', both: 'Все' },
    accuracy: 'Точность',
    result: 'Результат',
    opening: 'Дебют',
    date: 'Дата',
    engine: 'Движок',
    engineDepth: (depth) => `Глубина ${depth}`,
    counts: 'Оценки ходов',
    whatNext: 'Что делать дальше',
    lesson: (title) => `Урок: ${title}`,
    puzzles: (theme) => `Задачи: ${theme}`,
    brilliant: {
      question: 'Когда ход называют бриллиантовым?',
      answer:
        'Блестящий, или бриллиантовый, ход (!!) нарочно отдаёт фигуру, остаётся при этом лучшим и\u00A0не ухудшает вашу позицию. В\u00A0партии, которая и\u00A0так выиграна, это не считается, и\u00A0размен тоже. Такие ходы редки: в\u00A0большинстве партий их нет.',
    },
  },

  graph: {
    name: 'Шансы белых на победу',
    start: 'Начало партии',
    chance: (percent) => `Белые ${percent}%`,
  },

  coach: {
    name: 'Об этом ходе',
    start: 'Начало партии',
    moments: (errors, strong, superb, whose) => {
      const side = {
        you: 'У вас',
        opponent: 'У соперника',
        w: 'У белых',
        b: 'У чёрных',
        both: 'В партии',
      }[whose];
      const good = strong + superb;
      const n = errors + good;
      const forms = (one: string, few: string, many: string, other: string) => ({
        ...{ one, few, many, other },
      });
      const count = (each: number, words: ReturnType<typeof forms>) =>
        each === 0 ? [] : [`${each}\u00A0${plural('ru', each, words)}`];
      const goodMoves = [
        ...count(strong, forms('сильный ход', 'сильных хода', 'сильных ходов', 'сильного хода')),
        ...count(
          superb,
          forms(
            'бриллиантовый ход',
            'бриллиантовых хода',
            'бриллиантовых ходов',
            'бриллиантового хода',
          ),
        ),
      ];
      if (errors === 0) {
        return tieShortWords(
          `${side} ошибок не нашлось. ${good === 0 ? 'Пройдите по ходам и посмотрите, что удалось.' : `Зато есть ${goodMoves.join(' и ')}: взгляните на ${good === 1 ? 'него' : 'них'}.`}`,
        );
      }
      const kinds = [...count(errors, forms('ошибка', 'ошибки', 'ошибок', 'ошибки')), ...goodMoves];
      const listed = `${kinds.slice(0, -1).join(', ')} и ${kinds.at(-1)}`;
      return tieShortWords(
        `${side} ${n}\u00A0${plural('ru', n, { one: 'ключевой момент', few: 'ключевых момента', many: 'ключевых моментов', other: 'ключевого момента' })}${good === 0 ? '' : `: ${listed}`}. Перейдите к первому или просто листайте ходы.`,
      );
    },
    remember: 'Запомните:',
    showLine: 'Показать вариант',
    tryAgain: 'Попробовать снова',
    next: 'Следующий ключевой момент',
    firstAgain: 'К\u00A0первому ключевому моменту',
    lineTitle: 'Лучший вариант',
    lineText: 'Движок продолжил бы так:',
    replay: 'Показать снова',
    back: 'Вернуться к\u00A0партии',
    tryTitle: 'Найдите ход лучше',
    tryText: (who, played) =>
      tieShortWords(
        `${{ w: 'Ход белых', b: 'Ход чёрных', you: 'Ваш ход', opponent: 'Ход соперника' }[who]}. В партии было ${played}. Сделайте на доске ход получше.`,
      ),
    checking: (san) => `Проверяем ${san}…`,
    showAnswer: 'Показать ответ',
    verdict: { best: 'Лучший ход!', good: 'Хороший ход!', wrong: 'Пока не то' },
    failed: 'Движок не ответил. Попробуйте сделать ход ещё раз.',
  },
};
