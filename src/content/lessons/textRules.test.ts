import { describe, expect, test } from 'vitest';
import { textProblems, type TextRules } from './textRules';

/** A text of a step in Level 1: bold and paragraphs allowed, notation allowed. */
const RICH: TextRules = { limit: 500, plain: false, notation: true };
/** A title or an option. */
const PLAIN: TextRules = { ...RICH, plain: true };
/** A text of a lesson in Level 0, before notation has been taught. */
const IN_WORDS: TextRules = { ...RICH, notation: false };

const en = (text: string, rules = RICH) => textProblems(text, 'en', rules);
const ru = (text: string, rules = RICH) => textProblems(text, 'ru', rules);
const kk = (text: string, rules = RICH) => textProblems(text, 'kk', rules);

describe('texts that follow the writing guide', () => {
  test.each([
    'A **rook** moves in straight lines: forward, backward, left or right.',
    'The rook cannot jump.\n\nA piece in its way stops it.',
    'Move the rook to d8 — the file is open.',
    'It takes two moves: from a1 to a8, then from a8 to h8.',
    'Is the knight defended? No!',
    'Count: 5 - 3 = 2. The well-known rule holds on files a–h and ranks 1–8.',
    'Play Qh5 and then Qxf7#. After 1. e4 e5 White castles: 0-0.',
    'The route is a1 → a8 → h8.',
    '14',
    'e4',
  ])('English: %s', (text) => {
    expect(en(text)).toEqual([]);
  });

  test.each([
    '**Ладья** ходит по прямой: вперёд, назад, влево или вправо.',
    'Перепрыгивать через фигуры и пешки ладья не может.\n\nВсё, что стоит на пути, её останавливает.',
    'Пойдите ладьёй на d8 — вертикаль свободна.',
    'За два хода: с a1 на a8, а оттуда на h8.',
    'Защищён ли конь? Нет!',
    'Вы играете белыми. Возьмите чёрного коня — и ваша ладья окажется в центре.',
    'Сыграйте Фh5, а затем Ф:f7#. После 1. e4 e5 белые делают рокировку: 0-0. Затем Крg1 и e8Ф.',
    'Это «вилка» (так говорят шахматисты), и она выигрывает фигуру.',
    'Поля a1 и h8 лежат на одной диагонали.',
    '14',
    'e4',
    'a1 — h8',
  ])('Russian: %s', (text) => {
    expect(ru(text)).toEqual([]);
  });
});

describe('an empty text', () => {
  test.each(['', '   ', '\n', ' \n\n '])('is reported, and nothing else is: "%s"', (text) => {
    expect(en(text)).toEqual(['is empty']);
    expect(ru(text)).toEqual(['is empty']);
  });
});

describe('characters an author is asked not to type', () => {
  test('a no-break space is reported', () => {
    expect(ru('Ладья стоит в\u00A0центре.')).toEqual([expect.stringMatching(/no-break space/)]);
    expect(en('A rook\u00A0moves.')).toEqual([expect.stringMatching(/no-break space/)]);
  });

  test('a tab is reported', () => {
    expect(en('A rook\tmoves.')).toEqual([expect.stringMatching(/\btab\b/)]);
  });

  test.each([
    ['a zero-width space', '\u200B', 'U+200B'],
    ['a narrow no-break space', '\u202F', 'U+202F'],
    ['a thin space', '\u2009', 'U+2009'],
    ['a soft hyphen', '\u00AD', 'U+00AD'],
    ['a byte order mark', '\uFEFF', 'U+FEFF'],
    ['a line separator', '\u2028', 'U+2028'],
  ])('%s is reported by its number', (_name, character, code) => {
    expect(en(`A rook${character}moves.`)).toEqual([expect.stringContaining(code)]);
  });

  test('line ends are fine, as Unix and as Windows write them', () => {
    expect(en('One line.\nThe same paragraph.\r\n\r\nThe next one.')).toEqual([]);
  });
});

describe('formatting other than bold and paragraphs', () => {
  test('a backtick is reported', () => {
    expect(en('Play `Rd8` now.')).toEqual([expect.stringMatching(/backtick/)]);
  });

  test('an underscore is reported', () => {
    expect(en('This is _very_ strong.')).toEqual([expect.stringMatching(/underscore/)]);
  });

  test('"<" and ">" are reported', () => {
    expect(en('A <b>rook</b> moves.')).toEqual([expect.stringMatching(/"<" or ">"/)]);
    expect(en('A queen > a rook.')).toEqual([expect.stringMatching(/"<" or ">"/)]);
  });

  test('a link is reported', () => {
    expect(en('See [the rules](rules) first.')).toEqual([expect.stringMatching(/link/)]);
  });

  test('a "#" at the start of a line is reported, and nowhere else', () => {
    expect(en('# The rook')).toEqual([expect.stringMatching(/"#"/)]);
    expect(en('The rook.\n  ## How it moves')).toEqual([expect.stringMatching(/"#"/)]);
    expect(en('The sign # means checkmate, as in Qxf7#.')).toEqual([]);
  });

  test('a list is reported', () => {
    expect(en('The rook:\n- moves along files\n- moves along ranks')).toEqual([
      expect.stringMatching(/list/),
    ]);
    expect(en('• One\n• Two')).toEqual([expect.stringMatching(/list/)]);
  });

  test('a "*" that is not half of a ** pair is reported', () => {
    expect(en('A *rook* moves.')).toEqual([expect.stringMatching(/"\*"/)]);
    expect(en('A ***rook*** moves.')).toEqual([expect.stringMatching(/"\*"/)]);
    expect(en('2 * 2')).toEqual([expect.stringMatching(/"\*"/)]);
  });

  test('a ** without a partner is reported', () => {
    expect(en('A **rook moves.')).toEqual([expect.stringMatching(/partner/)]);
    expect(en('A **rook** moves **far.')).toEqual([expect.stringMatching(/partner/)]);
    // Bold does not run over a blank line: each paragraph has its own pairs.
    expect(en('A **rook\n\nmoves** far.')).toEqual([expect.stringMatching(/partner/)]);
  });

  test('bold marks around nothing, or with a space just inside them, are reported', () => {
    expect(en('A **** moves.')).toEqual([expect.stringMatching(/\*\*/)]);
    expect(en('A ** ** moves.')).toEqual([expect.stringMatching(/space/)]);
    expect(en('A ** rook** moves.')).toEqual([expect.stringMatching(/space/)]);
    expect(en('A **rook ** moves.')).toEqual([expect.stringMatching(/space/)]);
    expect(en('A **two-rook mate** wins.\n\nThe **rook**\nmoves.')).toEqual([]);
  });
});

describe('a text that is one plain line: a title, a summary, an option', () => {
  test('bold is reported', () => {
    expect(en('The **rook**', PLAIN)).toEqual([expect.stringMatching(/bold/)]);
  });

  test('a line break is reported', () => {
    expect(en('The rook\nand the bishop', PLAIN)).toEqual([expect.stringMatching(/one line/)]);
    expect(en('The rook\n\nThe bishop', PLAIN)).toEqual([expect.stringMatching(/one line/)]);
  });

  test('one line of plain words is fine', () => {
    expect(en('Piece values and fair trades', PLAIN)).toEqual([]);
    expect(ru('Ценность фигур и размены', PLAIN)).toEqual([]);
  });
});

describe('the language of a text', () => {
  test('Cyrillic letters in an English text are reported', () => {
    expect(en('The rook is called ладья.')).toEqual([expect.stringMatching(/Cyrillic/)]);
    // The Russian letter "с" in place of the Latin "c".
    expect(en('The roсk moves.')).toEqual([expect.stringMatching(/Cyrillic/)]);
  });

  test('a Russian text without Russian letters is reported', () => {
    expect(ru('The rook moves in straight lines.')).toEqual([
      expect.stringMatching(/no Russian letters/),
    ]);
    expect(ru('Two')).toEqual([expect.stringMatching(/no Russian letters/)]);
  });

  test('a text of numbers and squares is the same in every language', () => {
    for (const text of ['14', 'e4', 'a1, h8', 'a1 — h8', '0-0', '1', 'd5 + e5']) {
      expect(ru(text), text).toEqual([]);
      expect(en(text), text).toEqual([]);
    }
  });
});

describe('the length of a text', () => {
  const rules = { ...RICH, limit: 20 };

  test('a text as long as the limit is fine, one character more is reported', () => {
    expect(en('a'.repeat(20), rules)).toEqual([]);
    expect(en('a'.repeat(21), rules)).toEqual(['is 21 characters long; the limit is 20']);
    expect(ru('я'.repeat(20), rules)).toEqual([]);
    expect(ru('я'.repeat(21), rules)).toEqual(['is 21 characters long; the limit is 20']);
  });

  test('counts what the reader sees: no bold marks, a line break as one space', () => {
    // 20 characters on the screen, 27 in the file.
    expect(en('**aaaa** bbbb\n   cccc\nddddd', rules)).toEqual([]);
    expect(en('**aaaa** bbbb\n   cccc\ndddddd', rules)).toEqual([
      'is 21 characters long; the limit is 20',
    ]);
    // A new paragraph counts as one character.
    expect(en('aaaaaaaaaa\n\nbbbbbbbbb', rules)).toEqual([]);
    expect(en('aaaaaaaaaa\n\nbbbbbbbbbb', rules)).toEqual([
      'is 21 characters long; the limit is 20',
    ]);
  });
});

describe('style', () => {
  test('exclamation marks in a row are reported', () => {
    expect(en('Well done!!')).toEqual([expect.stringMatching(/exclamation/)]);
    expect(ru('Отлично!!!')).toEqual([expect.stringMatching(/exclamation/)]);
    expect(en('Well done! Now the bishop!')).toEqual([]);
  });

  test('the chess mark "!!" after a move is such a row, and its author is told that the course has no such mark', () => {
    // Notation is welcome from Level 1 on, but no lesson teaches the marks for good and
    // bad moves, and the guide wants no exclamation marks in a row.
    expect(en('The move Qxh7+!! wins.')).toEqual([expect.stringMatching(/exclamation.*"!!"/)]);
    expect(ru('Ход Ф:h7+!! выигрывает.')).toEqual([expect.stringMatching(/exclamation.*"!!"/)]);
  });

  test('an emoji is reported, a chess piece and an arrow are not', () => {
    expect(en('Well done 🎉')).toEqual([expect.stringMatching(/emoji/)]);
    expect(en('Correct ✅')).toEqual([expect.stringMatching(/emoji/)]);
    expect(ru('Соберите все ⭐')).toEqual([expect.stringMatching(/emoji/)]);
    expect(en('The rook ♖ and the pawn ♟ go a1 → a8. Stars: ★')).toEqual([]);
  });

  test('a long dash without a space on each side is reported', () => {
    expect(en('The rook—a tower—moves.')).toEqual([expect.stringMatching(/long dash/)]);
    expect(en('The rook —a tower.')).toEqual([expect.stringMatching(/long dash/)]);
    expect(ru('Ладья— тяжёлая фигура.')).toEqual([expect.stringMatching(/long dash/)]);
  });

  test('a long dash with its spaces is fine, also at the start and at a line break', () => {
    expect(en('The rook — a tower — moves.')).toEqual([]);
    expect(ru('— Шах, — говорит тренер.')).toEqual([]);
    expect(en('The rook —\na tower.')).toEqual([]);
  });

  test('a hyphen or a short dash between spaces is reported: a long dash belongs there', () => {
    expect(en('The rook - a tower.')).toEqual([expect.stringMatching(/hyphen/)]);
    expect(ru('Ладья - тяжёлая фигура.')).toEqual([expect.stringMatching(/hyphen/)]);
    expect(en('From e4 - to e5.')).toEqual([expect.stringMatching(/hyphen/)]);
    expect(en('The rook – a tower.')).toEqual([expect.stringMatching(/short dash/)]);
    expect(en('The rook -- a tower.')).toEqual([expect.stringMatching(/"--"/)]);
  });

  test('a hyphen inside a word, a minus between numbers and a short dash in a range are fine', () => {
    expect(en('A well-known back-rank mate.')).toEqual([]);
    expect(en('9 - 5 = 4')).toEqual([]);
    expect(en('The files a–h and the ranks 1–8.')).toEqual([]);
    expect(ru('Из-за пешки кто-то не увидел 0-0-0.')).toEqual([]);
  });

  test('a square named in capitals is reported', () => {
    expect(en('Move the rook to D8.')).toEqual([expect.stringMatching(/D8.*d8/)]);
    expect(ru('Пойдите ладьёй на D8.')).toEqual([expect.stringMatching(/D8.*d8/)]);
    // A rook or a bishop told apart by its rank is a move, not a square.
    expect(en('Play R1e2 or B1d2.')).toEqual([]);
  });

  test('words about the screen are reported', () => {
    expect(en('Click the rook.')).toEqual([expect.stringMatching(/"Click"/)]);
    expect(en('Tap the square d8.')).toEqual([expect.stringMatching(/"Tap"/)]);
    expect(en('The Hint button shows the idea.')).toEqual([expect.stringMatching(/"button"/)]);
    expect(en('Press Hint to see the idea.')).toEqual([expect.stringMatching(/"Press"/)]);
    expect(en('Drag the knight to f3.')).toEqual([expect.stringMatching(/"Drag"/)]);
    expect(en('The knight is dragged to f3.')).toEqual([expect.stringMatching(/"dragged"/)]);
    expect(en('Look at the bottom of the screen.')).toEqual([expect.stringMatching(/"screen"/)]);
    expect(ru('Кнопка «Подсказка» покажет идею.')).toEqual([expect.stringMatching(/«Кнопка»/)]);
    expect(ru('Кликните по ладье.')).toEqual([expect.stringMatching(/«Кликните»/)]);
    expect(ru('Посмотрите на экран.')).toEqual([expect.stringMatching(/«экран»/)]);
    expect(ru('Нажмите на коня.')).toEqual([expect.stringMatching(/«Нажмите»/)]);
    expect(ru('Коня выбирают нажатием.')).toEqual([expect.stringMatching(/«нажатием»/)]);
    expect(ru('Перетащите коня на f3.')).toEqual([expect.stringMatching(/«Перетащите»/)]);
    expect(ru('Коня можно перетаскивать.')).toEqual([expect.stringMatching(/«перетаскивать»/)]);
  });

  test('words that only look like them are fine', () => {
    expect(en('The staple of the attack is pressure on the buttoned-up king.')).toEqual([]);
    expect(en('The bishop screened by its pawns is impressive.')).toEqual([]);
    expect(ru('Белые усиливают нажим на центр.')).toEqual([]);
  });
});

describe('moves written in notation', () => {
  test.each([
    ['Play Rd8.', 'Rd8'],
    ['Then Rxd5 wins.', 'Rxd5'],
    ['Nf3+ is check.', 'Nf3+'],
    ['The knight goes Nbd2.', 'Nbd2'],
    ['White plays exd5.', 'exd5'],
    ['Promote with e8=Q.', 'e8=Q'],
    ['Castle: 0-0.', '0-0'],
    ['Castle long: O-O-O.', 'O-O-O'],
    ['Qxf7# ends the game.', 'Qxf7#'],
    ['Then d7+ wins the rook.', 'd7+'],
    ['The rook moves: ♖d8.', '♖d8'],
  ])('are reported in a Level 0 lesson: %s', (text, move) => {
    expect(en(text, IN_WORDS)).toEqual([expect.stringContaining(`(${move})`)]);
    expect(en(text)).toEqual([]);
  });

  test.each([
    ['Сыграйте Лd8.', 'Лd8'],
    ['Теперь К:e5 выигрывает пешку.', 'К:e5'],
    ['Король уходит: Крg1.', 'Крg1'],
    ['Белые берут: e:d5.', 'e:d5'],
    ['Пешка превращается: e8Ф.', 'e8Ф'],
    ['Рокировка: 0-0-0.', '0-0-0'],
    ['Сыграйте Rd8.', 'Rd8'],
  ])('are reported in a Level 0 lesson in Russian: %s', (text, move) => {
    expect(ru(text, IN_WORDS)).toEqual([expect.stringContaining(`(${move})`)]);
    expect(ru(text)).toEqual([]);
  });

  test('squares, files and numbers are not moves', () => {
    for (const text of [
      'Move the rook to d8, from a1 to a8.',
      'The e-file is open. Count: 5 - 3, and 10-0 is no score in chess.',
      'A rook on a1 and a king on e1.',
    ]) {
      expect(en(text, IN_WORDS), text).toEqual([]);
    }
    expect(ru('Пойдите ладьёй на d8, с a1 на a8. Король стоит на e1.', IN_WORDS)).toEqual([]);
  });
});

describe('English spelling', () => {
  test.each([
    ['Control the center.', 'center', 'centre'],
    ['A strong defense.', 'defense', 'defence'],
    ['The color of the square.', 'color', 'colour'],
    ['The neighboring files.', 'neighboring', 'neighbouring'],
    ['A rook maneuver.', 'maneuver', 'manoeuvre'],
    ['Keep practicing.', 'practicing', 'practising'],
    ['The rook traveled far.', 'traveled', 'travelled'],
    ['Your favorite piece.', 'favorite', 'favourite'],
    ['A checkered board.', 'checkered', 'chequered'],
    ['Analyze the position.', 'Analyze', 'Analyse'],
  ])('the American spelling is reported: %s', (text, word, british) => {
    expect(en(text)).toEqual([expect.stringMatching(new RegExp(`"${word}".*"${british}"`))]);
  });

  test('British spelling and words that only look American are fine', () => {
    expect(
      en('In the centre a colourful defence is good practice; the central, defensive rook.'),
    ).toEqual([]);
  });
});

describe('how Russian addresses the reader', () => {
  test.each([
    ['Теперь ты знаешь, как ходит ладья.', 'ты'],
    ['Это твой ход.', 'твой'],
    ['Возьми коня.', 'Возьми'],
    ['Найди лучший ход.', 'Найди'],
    ['Отметь все поля.', 'Отметь'],
    ['Собери обе звезды.', 'Собери'],
    ['Теперь поставь мат.', 'поставь'],
    ['Сделай ход ладьёй.', 'Сделай'],
    ['Объяви шах.', 'Объяви'],
    ['Защити пешку.', 'Защити'],
    ['Сыграй ладьёй на d8.', 'Сыграй'],
    ['Посмотри на коня.', 'Посмотри'],
    ['Подумай, куда прыгнет конь.', 'Подумай'],
    ['Ходи конём.', 'Ходи'],
    ['Бери пешку конём.', 'Бери'],
    ['Ставь коня на f3.', 'Ставь'],
    ['Смотри: конь под боем.', 'Смотри'],
    ['Запомни это правило.', 'Запомни'],
    ['Сначала реши, какая фигура под боем.', 'реши'],
    ['Проверь, защищён ли конь.', 'Проверь'],
    ['Здесь играешь конём.', 'играешь'],
    ['Здесь можешь пойти конём.', 'можешь'],
    ['Так берёшь пешку даром.', 'берёшь'],
    ['Теперь видишь вилку?', 'видишь'],
    ['Так не ошибёшься.', 'ошибёшься'],
  ])('«ты» is reported: %s', (text, word) => {
    expect(ru(text)).toEqual([expect.stringMatching(new RegExp(`«${word}».*«вы»`))]);
  });

  test('«вы» in lowercase is fine, also inside longer words', () => {
    expect(
      ru('Теперь вы знаете ходы ладьи. Возьмите коня, найдите и отметьте поля для защиты.'),
    ).toEqual([]);
    expect(
      ru('Соберите звёзды, поставьте мат, сделайте ход, объявите шах, защитите пешку, сыграйте.'),
    ).toEqual([]);
    expect(
      ru('Посмотрите, подумайте, ходите, берите, ставьте, запомните, решите и проверьте.'),
    ).toEqual([]);
    expect(ru('Чтобы выиграть, нужны мечты и расчёты.')).toEqual([]);
  });

  test('words that end like a verb said to «ты» and are none are fine', () => {
    expect(ru('В защите чёрных есть брешь, и лишь один ход её закрывает.')).toEqual([]);
  });

  test('a saying in quotation marks keeps its «ты»', () => {
    // The rule of the touched piece, as every Russian player knows it.
    expect(ru('Запомните правило: «Тронул — ходи».')).toEqual([]);
    expect(ru('Не торопитесь: «Поспешишь — людей насмешишь».')).toEqual([]);
    // Outside the marks it is the lesson that speaks, and it says «вы».
    expect(ru('Поспешишь — людей насмешишь.')).toEqual([
      expect.stringMatching(/«Поспешишь».*«вы».*«…»/),
    ]);
  });

  test('«Вы» with a capital letter inside a sentence is reported', () => {
    expect(ru('Теперь Вы знаете, как ходит ладья.')).toEqual([
      expect.stringMatching(/«Вы».*lowercase/),
    ]);
    expect(ru('Это, конечно, Ваш ход.')).toEqual([expect.stringMatching(/«Ваш».*lowercase/)]);
    // After a square, a bracket or a dash a sentence goes on as well.
    expect(ru('С поля f3 Вы нападаете на пешку.')).toEqual([
      expect.stringMatching(/«Вы».*lowercase/),
    ]);
    expect(ru('Конь (он под боем) Вам ещё пригодится.')).toEqual([
      expect.stringMatching(/«Вам».*lowercase/),
    ]);
    expect(ru('Ладья под боем — Вы можете её увести.')).toEqual([
      expect.stringMatching(/«Вы».*lowercase/),
    ]);
    expect(ru('Ладья под боем,\nно Ваша пешка её защищает.')).toEqual([
      expect.stringMatching(/«Ваша».*lowercase/),
    ]);
  });

  test('«Вы» at the start of a sentence is fine', () => {
    expect(ru('Вы играете белыми. Вам мат? Нет! Ваш король уходит.')).toEqual([]);
    expect(ru('Ладья под боем.\n\nВы можете её увести.')).toEqual([]);
    expect(ru('Ладья под боем.\nВы можете её увести… Ваш ход (он один). Вам решать.')).toEqual([]);
    // A sentence that somebody says begins with a capital letter wherever it stands.
    expect(ru('— Вы играете белыми, — говорит тренер. — Ваш ход.')).toEqual([]);
    expect(ru('Тренер говорит: «Вы играете белыми».')).toEqual([]);
    expect(ru('**Ваш ход.** Выберите лучший.')).toEqual([]);
  });
});

describe('Russian chess words', () => {
  test.each([
    ['Ладья стоит на угловой клетке.', 'клетке', 'поле'],
    ['На доске 64 клетки.', 'клетки', 'поле'],
    ['Сколько клеток у ладьи?', 'клеток', 'поле'],
    ['Пешка шагнула на одну клеточку.', 'клеточку', 'поле'],
    ['Ладья может съесть пешку.', 'съесть', 'взять'],
    ['Конь съел слона.', 'съел', 'взять'],
    ['Срубите пешку.', 'Срубите', 'взять'],
  ])('a word the guide replaces is reported: %s', (text, word, better) => {
    expect(ru(text)).toEqual([expect.stringMatching(new RegExp(`«${word}».*«${better}»`))]);
  });

  test('the right words are fine', () => {
    expect(ru('Ладья стоит на угловом поле и может взять пешку. Доска клетчатая.')).toEqual([]);
    expect(ru('Съезд шахматистов и подъём пешки.')).toEqual([]);
  });
});

describe('the letter «ё»', () => {
  test.each([
    ['Белые и черные.', 'черные', 'чёрные'],
    ['Ладья берет пешку.', 'берет', 'берёт'],
    ['Пешка бьет наискосок.', 'бьет', 'бьёт'],
    ['Ход конем.', 'конем', 'конём'],
    ['Мат ферзем и ладьей.', 'ферзем', 'ферзём'],
    ['Король идет вперед.', 'идет', 'идёт'],
    ['Ее можно взять.', 'Ее', 'её'],
    ['Есть еще один ход.', 'еще', 'ещё'],
    ['Легкие фигуры.', 'Легкие', 'лёгкие'],
    ['Тяжелая фигура.', 'Тяжелая', 'тяжёлая'],
    ['Темные поля.', 'Темные', 'тёмные'],
    ['Конь не защищен.', 'защищен', 'защищён'],
    ['Незащищенная фигура.', 'Незащищенная', 'незащищённая'],
    ['Четвертая горизонталь.', 'Четвертая', 'четвёртая'],
    ['Трехкратное повторение.', 'Трехкратное', 'трёхкратное'],
    ['Тактический прием.', 'прием', 'приём'],
    ['Спертый мат.', 'Спертый', 'спёртый'],
    ['Вы найдете ход.', 'найдете', 'найдёте'],
    ['Собрано пять звезд.', 'звезд', 'звёзд'],
    ['Все-таки это мат.', 'Все-таки', 'всё-таки'],
    ['Черно-белая доска.', 'Черно-белая', 'чёрно-белая'],
    ['Мат в трех-четырех ходах.', 'трех', 'трёх'],
    ['Конь пошел на f3.', 'пошел', 'пошёл'],
    ['Король ушел от шаха.', 'ушел', 'ушёл'],
    ['Конь нашел поле f3.', 'нашел', 'нашёл'],
    ['Слон шел по диагонали.', 'шел', 'шёл'],
    ['Это сильный маневр конём на f3.', 'маневр', 'манёвр'],
    ['После этого маневра конь стоит в центре.', 'маневра', 'манёвра'],
    ['Конь стоит на своем поле.', 'своем', 'своём'],
    ['На нем стоит конь.', 'нем', 'нём'],
    ['Конь отвлек ладью.', 'отвлек', 'отвлёк'],
    ['Конь нанес двойной удар.', 'нанес', 'нанёс'],
    ['Этот ход привел к мату.', 'привел', 'привёл'],
    ['Белые выиграли путем размена.', 'путем', 'путём'],
    ['Вы подождете один ход.', 'подождете', 'подождёте'],
    ['Так вы нанесете удар.', 'нанесете', 'нанесёте'],
    ['Так вы отвлечете ферзя.', 'отвлечете', 'отвлечёте'],
    ['Как вы назовете этот мат?', 'назовете', 'назовёте'],
    ['Конь отстает в развитии.', 'отстает', 'отстаёт'],
    ['Конь достает до восьми полей.', 'достает', 'достаёт'],
    ['Превращенная пешка.', 'Превращенная', 'превращённая'],
    ['Король пересек доску.', 'пересек', 'пересёк'],
  ])('a word written with «е» for «ё» is reported: %s', (text, word, fixed) => {
    expect(ru(text)).toEqual([expect.stringMatching(new RegExp(`«${word}».*«${fixed}»`))]);
  });

  test('words that are right with «е» are fine', () => {
    expect(
      ru(
        'Все фигуры на месте. Две звезды собраны. Слон нападает на ладью и обладает силой. ' +
          'Король выйдет легко, хотя ему тяжело. Это запрет. Ладье нужна вертикаль. ' +
          'Чернопольный слон. Четверть доски. Берете? Нет: берёте!',
      ),
    ).toEqual([expect.stringMatching(/«Берете».*«берёте»/)]);
    expect(
      ru(
        'Все фигуры на месте. Две звезды собраны. Слон нападает на ладью и обладает силой. ' +
          'Король выйдет легко, хотя ему тяжело. Это запрет. Ладье нужна вертикаль. ' +
          'Чернопольный слон. Четверть доски.',
      ),
    ).toEqual([]);
    // The prefix вы- takes the stress, and with it the «ё»; a few words look like others.
    expect(
      ru(
        'Король вышел в центр, вывел коня из-под удара и вынес все тяготы. Чем маневрировать, ' +
          'всем ясно: сдвоенные пешки ограничены. Это вы узнаете позже и примете к сведению.',
      ),
    ).toEqual([]);
  });
});

describe('Latin and Russian letters that look alike', () => {
  test('a square named with a Russian letter is reported', () => {
    // "е", "с" and "а" below are Russian letters.
    expect(ru('Пойдите пешкой на е4.')).toEqual([expect.stringMatching(/«е4»/)]);
    expect(ru('Слон стоит на с1, а ладья на а1.')).toEqual([expect.stringMatching(/«с1»/)]);
    expect(ru('Сыграйте Фе4.')).toEqual([expect.stringMatching(/«е4»/)]);
    expect(ru('Король уходит: Кре1.')).toEqual([expect.stringMatching(/«е1»/)]);
    expect(ru('Поле Е4.')).toEqual([expect.stringMatching(/«Е4»/)]);
  });

  test('numbers after Russian words and moves in Russian notation are fine', () => {
    expect(ru('Мат в 2 хода. Сыграйте Лad1 или Л1e2, а затем К5f3.')).toEqual([]);
  });

  test('a word that mixes the two alphabets is reported', () => {
    // "c" in the first word and "a" in the second are Latin letters.
    expect(ru('Это cлон.')).toEqual([expect.stringMatching(/«cлон»/)]);
    expect(ru('Это лaдья.')).toEqual([expect.stringMatching(/«лaдья»/)]);
  });

  test('Russian notation, where a Russian piece letter meets a Latin square, is fine', () => {
    expect(ru('Сыграйте Фh5, Крg1, К:e5, Лad1 и e8Ф. Пешка h и h-пешка.')).toEqual([]);
  });
});

describe('Kazakh', () => {
  test.each([
    'Турамен d8 шаршысына жүріңіз.',
    'Мат — ойынның мақсаты. **Шанышқы** — қос соққының бір түрі.',
    '«Сіз ақ таспен ойнайсыз», — дейді бапкер. Сіздің ақ атыңыз қорғаусыз.',
    'Уәзір (ферзь) — ең күшті тас. Эндшпиль, цугцванг, объект.',
    'Фd3 жүрісінен кейін қарсылас Л:e5 жүрісін жасайды.',
    'Басыңызды қатырмаңыз',
    '14',
    'e4',
  ])('a good text passes: %s', (text) => {
    expect(kk(text)).toEqual([]);
  });

  test('the Russian rules for «ё», «ты» and the chess words are not for it', () => {
    // «её» without its dots, a verb in -ешь and «съел» are slips in Russian alone.
    expect(ru('ее')).not.toEqual([]);
    expect(kk('Менің ее деген сөзім')).toEqual([]);
  });

  test.each([
    ['The rook', /has no Kazakh letters/],
    ['Он ходит по диагонали и бьёт так же', /looks like Russian/],
    ['Уазирмен жүріңіз', /«уәзірмен»/],
    ['Тура е4 шаршысында', /square with a Russian letter/], // A Russian «е».
    ['Турa қайда?', /two alphabets/], // A Latin "a".
    ['Бұл "шах" деп аталады', /quotation marks/],
    ['Сен дұрыс таптың', /«Сен» to the reader/],
    ['Енді Сіз жүресіз', /«Сіз» with a capital letter/],
    ['Ферзьмен жүріңіз', /«уәзір»/],
    ['Батырманы табыңыз', /speaks of the screen/],
    ['Тақтаны басыңыз', /speaks of the screen/],
    ['Мат - ойынның мақсаты', /long dash/],
  ])('a slip is reported: %s', (text, problem) => {
    expect(kk(text)).toEqual([expect.stringMatching(problem)]);
  });

  test('moves are told in words until notation has been taught', () => {
    expect(kk('Кf3 жүрісін жасаңыз', IN_WORDS)).toEqual([
      expect.stringMatching(/in notation \(Кf3\).*шаршысына/),
    ]);
  });
});
