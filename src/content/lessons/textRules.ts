// What a lesson text may look like: the part of docs/lessons/writing-guide.md that a
// program can check, for one text in one language. `validateLesson` runs every text of a
// lesson through `textProblems`.
//
//   - nothing but words: bold in `**` pairs and blank lines between paragraphs, no other
//     formatting, no characters an author cannot see;
//   - the right language, and no longer than its limit;
//   - style: a long dash with a space on each side, no row of exclamation marks, no
//     emoji, squares in lowercase, nothing about the screen, and moves in words until
//     the course has taught notation;
//   - English: British spelling;
//   - Russian: «вы» in lowercase, the chess words of the guide, «ё» where it belongs,
//     and no Latin letter passing for a Russian one or the other way round;
//   - Kazakh: «сіз» in lowercase, the chess words of docs/lessons/kazakh-guide.md, quotation
//     marks «…», and Kazakh letters where they belong (src/i18n/kazakhLetters.ts).
//
// The word lists hold what lessons are likely to say. They catch the usual slips, not
// every one: the rest is for the author and the reviewers.
import type { Lang } from '@/i18n/config';
import { kazakhLetterProblem, kazakhQuoteProblem } from '@/i18n/kazakhLetters';
import { paragraphsOf, plainText } from './text';

export interface TextRules {
  /** The most characters the reader may see. */
  limit: number;
  /** One line without bold: a title, a summary, an option. */
  plain: boolean;
  /** Whether moves may be written in notation: from Level 1 on, and in the lesson on notation. */
  notation: boolean;
}

/** Says what is wrong with a text, as the end of a sentence about it, or null. */
type Rule = (text: string, lang: Lang, rules: TextRules) => string | null;

const CYRILLIC = /[\u0400-\u04FF]/;

/** 'U+00A0': the name of a character nobody can see. */
function codeOf(character: string): string {
  return `U+${(character.codePointAt(0) ?? 0).toString(16).toUpperCase().padStart(4, '0')}`;
}

/** The word as the language quotes it. */
function quote(word: string, lang: Lang): string {
  return lang === 'en' ? `"${word}"` : `«${word}»`;
}

// ---------------------------------------------------------------------------------------
// Characters and formatting

const noBreakSpace: Rule = (text) =>
  text.includes('\u00A0')
    ? 'has a no-break space: type an ordinary space, the site ties short words to the next one itself'
    : null;

const tab: Rule = (text) => (text.includes('\t') ? 'has a tab: type spaces' : null);

// Any other white space than a space and a line end, and the characters that only steer
// how text is laid out (a zero-width space, a soft hyphen, a byte order mark).
const UNSEEN = /[^\S \n\r\t\u00A0]|\p{Cf}/u;

const unseenCharacter: Rule = (text) => {
  const found = UNSEEN.exec(text)?.[0];
  return found
    ? `has an invisible or unusual space character (${codeOf(found)}): type an ordinary space or take it out`
    : null;
};

const ONLY_BOLD = 'bold (**…**) is the only formatting';

const backtick: Rule = (text) => (text.includes('`') ? `has a backtick: ${ONLY_BOLD}` : null);

const underscore: Rule = (text) => (text.includes('_') ? `has an underscore: ${ONLY_BOLD}` : null);

const angleBracket: Rule = (text) =>
  /[<>]/.test(text) ? 'has "<" or ">": a text is plain words, not HTML' : null;

const link: Rule = (text) => (text.includes('](') ? 'has a link: links are not allowed' : null);

const heading: Rule = (text) =>
  /^[ \t]*#/m.test(text) ? 'has a line that starts with "#": headings are not allowed' : null;

const list: Rule = (text) =>
  /^[ \t]*[-•][ \t]/m.test(text) ? 'has a list: write sentences, a list cannot be shown' : null;

const bold: Rule = (text, _lang, rules) => {
  if (!text.includes('*')) return null;
  if (rules.plain) return 'has bold marks: this text is plain, without bold';
  if (/(?<!\*)\*(?!\*)|\*{3,}/.test(text)) {
    return 'has a "*" that is not half of a ** pair: bold is written **like this**';
  }
  for (const paragraph of paragraphsOf(text)) {
    const pieces = paragraph.split('**');
    // Bold does not run from one paragraph into the next, so each has whole pairs.
    if (pieces.length % 2 === 0) return 'has a ** without a partner';
    // Every second piece stands between two marks.
    if (pieces.some((piece, index) => index % 2 === 1 && piece !== piece.trim())) {
      return 'has a space just inside the ** marks: write **word**';
    }
  }
  return null;
};

const oneLine: Rule = (text, _lang, rules) =>
  rules.plain && text.trim().includes('\n') ? 'has a line break: this text is one line' : null;

// ---------------------------------------------------------------------------------------
// Language and length

const language: Rule = (text, lang) => {
  if (lang === 'en') return CYRILLIC.test(text) ? 'has Cyrillic letters' : null;
  // A text of numbers and squares ("14", "e4") reads the same in every language, so
  // only a word of Latin letters shows that the text is not Russian or Kazakh.
  return !CYRILLIC.test(text) && /[A-Za-z]{2}/.test(text)
    ? `has no ${lang === 'ru' ? 'Russian' : 'Kazakh'} letters`
    : null;
};

const length: Rule = (text, lang, rules) => {
  const seen = [...plainText(text, lang)].length;
  return seen > rules.limit ? `is ${seen} characters long; the limit is ${rules.limit}` : null;
};

// ---------------------------------------------------------------------------------------
// Style, in every language

// Also after a move: notation is welcome from Level 1 on, but no lesson teaches the
// marks "!" and "!!" for a good move, so the reader would not know what "Qxh7+!!" says.
const exclamations: Rule = (text) =>
  /!{2,}/.test(text)
    ? 'has exclamation marks in a row: one is enough, and the course does not use the chess mark "!!" for a strong move'
    : null;

// Emoji and other pictures. The chess pawn counts as one in Unicode; the other chess
// pieces, arrows and stars do not, and a text may show them.
const PICTURE = /(?!\u265F)\p{Extended_Pictographic}/u;

const emoji: Rule = (text) => {
  const found = PICTURE.exec(text)?.[0];
  return found ? `has an emoji or a pictogram (${found}): a text is plain words` : null;
};

const doubleHyphen: Rule = (text) =>
  text.includes('--') ? 'has "--": type a long dash (—)' : null;

// A hyphen with a space on each side, unless it is a minus between two numbers.
const hyphenAsDash: Rule = (text) =>
  /(?<!\d) - | - (?!\d)/.test(text)
    ? 'has a hyphen between spaces where a long dash (—) belongs'
    : null;

const shortDash: Rule = (text) =>
  / – /.test(text) ? 'has a short dash (–) between spaces: type a long dash (—)' : null;

const longDash: Rule = (text) =>
  /\S—|—\S/.test(text) ? 'has a long dash (—) without a space on each side' : null;

// A capital A to H and a rank, standing alone. In a move such as "B1d2" a letter follows.
const CAPITAL_SQUARE = /(?<![A-Za-z\u0400-\u04FF0-9])([A-H])([1-8])(?![A-Za-z0-9])/;

const capitalSquare: Rule = (text) => {
  const found = CAPITAL_SQUARE.exec(text);
  return found
    ? `names the square ${found[0]} in capitals: write ${found[1].toLowerCase()}${found[2]}`
    : null;
};

// What is done to a screen and not to a board. Some of these words have a chess sense
// too ("press the attack", "the king is dragged out"): a lesson says that in other words.
// «нажим» is the chess word and is left alone.
const SCREEN_WORDS: Record<Lang, RegExp> = {
  en: /\b(?:click(?:s|ed|ing)?|tap(?:s|ped|ping)?|buttons?|press(?:es|ed|ing)?|drag(?:s|ged|ging)?|screens?)\b/i,
  ru: /(?<![а-яё])(?:кнопк|кликн|клика|щёлкн|щелкн|тапн|экран|нажм|нажат|перетащ|перетаск)[а-яё]*/iu,
  // «Басыңызды» is "your head".
  kk: /(?<!\p{L})(?:(?:батырма|түйме|экран|тышқан|нұқ|түрт|сүйре)\p{L}*|басыңыз(?!\p{L}))/iu,
};
const BOARD_WORDS: Record<Lang, string> = {
  en: '"Move…", "Select…", "Choose…"',
  ru: '«Пойдите…», «Отметьте…», «Выберите…»',
  kk: '«Жүріңіз…», «Белгілеңіз…», «Таңдаңыз…»',
};

const screen: Rule = (text, lang) => {
  const found = SCREEN_WORDS[lang].exec(text)?.[0];
  return found
    ? `speaks of the screen (${quote(found, lang)}): say what to do on the board, as in ${BOARD_WORDS[lang]}`
    : null;
};

// A move in short notation, in Latin or in Russian letters (Kazakh has the same): a piece move, a pawn capture,
// a promotion, castling, a pawn move with a check sign, a figurine with its square.
// A square alone ("d8") is not a move.
const RUSSIAN_PIECE = '(?:Кр|Ф|Л|С|К)';
const NOTATION = new RegExp(
  [
    '(?<![A-Za-z])[KQRBN][a-h]?[1-8]?x?[a-h][1-8](?:=[QRBN])?[+#]?(?![A-Za-z0-9])',
    `(?<!\\p{L})${RUSSIAN_PIECE}[a-h]?[1-8]?:?[a-h][1-8][+#]?`,
    '(?<![\\p{L}0-9])[a-h][x:][a-h][1-8][+#]?',
    `(?<![A-Za-z0-9])[a-h][18]=?(?:[QRBN](?![a-z])|${RUSSIAN_PIECE}(?!\\p{Ll}))[+#]?`,
    '(?<![A-Za-z0-9-])(?:0-0-0|0-0|O-O-O|O-O)(?![A-Za-z0-9-])[+#]?',
    '(?<![A-Za-z0-9])[a-h][1-8][+#]',
    '[\\u2654-\\u265F]x?[a-h][1-8]',
  ].join('|'),
  'u',
);
const IN_WORDS: Record<Lang, string> = {
  en: '"move the rook to d8"',
  ru: '«пойдите ладьёй на d8»',
  kk: '«турамен d8 шаршысына жүріңіз»',
};

const notation: Rule = (text, lang, rules) => {
  const found = rules.notation ? null : NOTATION.exec(text)?.[0];
  return found
    ? `writes a move in notation (${found}): before the lesson on notation, moves are described in words, as in ${IN_WORDS[lang]}`
    : null;
};

// ---------------------------------------------------------------------------------------
// English

/** American spellings a chess lesson is likely to use, each with the British one. */
const BRITISH: Record<string, string> = {
  center: 'centre',
  centers: 'centres',
  centered: 'centred',
  centering: 'centring',
  defense: 'defence',
  defenses: 'defences',
  defenseless: 'defenceless',
  offense: 'offence',
  offenses: 'offences',
  color: 'colour',
  colors: 'colours',
  colored: 'coloured',
  coloring: 'colouring',
  colorful: 'colourful',
  neighbor: 'neighbour',
  neighbors: 'neighbours',
  neighboring: 'neighbouring',
  favor: 'favour',
  favors: 'favours',
  favorite: 'favourite',
  favorable: 'favourable',
  maneuver: 'manoeuvre',
  maneuvers: 'manoeuvres',
  maneuvered: 'manoeuvred',
  maneuvering: 'manoeuvring',
  gray: 'grey',
  practicing: 'practising',
  practiced: 'practised',
  traveling: 'travelling',
  traveled: 'travelled',
  traveler: 'traveller',
  checkered: 'chequered',
  analyze: 'analyse',
  analyzes: 'analyses',
  analyzed: 'analysed',
  analyzing: 'analysing',
  skillful: 'skilful',
};

const spelling: Rule = (text, lang) => {
  if (lang !== 'en') return null;
  for (const word of text.match(/[A-Za-z]+/g) ?? []) {
    const british = Object.hasOwn(BRITISH, word.toLowerCase()) ? BRITISH[word.toLowerCase()] : '';
    if (!british) continue;
    // "Analyze" at the start of a sentence becomes "Analyse".
    const written =
      word[0] === word[0].toLowerCase() ? british : british[0].toUpperCase() + british.slice(1);
    return `spells "${word}" the American way: the lessons use British spelling, "${written}"`;
  }
  return null;
};

// ---------------------------------------------------------------------------------------
// Russian

/** The words of a list typed over several lines. */
function words(list: string): string[] {
  return list.trim().split(/\s+/);
}

// How a text would say «ты» to the reader: the word and its forms, the one-person forms
// of the verbs that prompts and hints begin with, and any verb in the second person
// singular. Such a verb ends in -ешь, -ёшь or -ишь, with or without -ся, and next to
// nothing else does.
const TY = `
  ты тебя тебе тобой тобою
  твой твоя твоё твое твои твоего твоей твоему твою твоих твоим твоими твоём твоем
`;
const TY_IMPERATIVES = `
  пойди возьми найди отметь выбери собери поставь сделай объяви защити сыграй
  ходи бери ставь смотри посмотри подумай запомни
  иди уйди отойди уведи напади ищи реши проверь попробуй покажи назови укажи играй думай
  помни вспомни обрати представь посчитай сосчитай
`;
const INFORMAL = new RegExp(
  `(?<![а-яё])(?:${[...words(TY), ...words(TY_IMPERATIVES)].join('|')}|[а-яё]*(?:[её]шь|ишь)(?:ся)?)(?![а-яё])`,
  'giu',
);
/** The words that end like a verb said to «ты» and are none. */
const NOT_VERBS = new Set(['лишь', 'брешь', 'плешь', 'тишь', 'ишь', 'вишь', 'бишь']);
// What stands in quotation marks is somebody's saying, and a saying keeps its «ты»:
// «Тронул — ходи», «Поспешишь — людей насмешишь».
const QUOTED = /«[^»]*»/g;

const informal: Rule = (text, lang) => {
  if (lang !== 'ru') return null;
  for (const [found] of text.replace(QUOTED, ' ').matchAll(INFORMAL)) {
    if (NOT_VERBS.has(found.toLowerCase())) continue;
    return `says «${found}» to the reader: the lessons address the reader as «вы» (a saying keeps its words inside «…»)`;
  }
  return null;
};

// «Вы» with a capital letter is how a letter addresses one person; a lesson writes «вы».
// The capital is right only where a sentence begins: at the start of the text or of a
// paragraph, after a full stop, a question mark, an exclamation mark or an ellipsis, and
// where somebody's words begin (after an opening quotation mark, or after the dash that
// follows one of the others). Bold marks and an opening bracket may stand in between.
const CAPITAL_YOU =
  /(?<![А-Яа-яЁё])(?:Вы|Вас|Вам|Вами|Ваш(?:а|е|и|у|его|ей|ему|им|ими|их|ем)?)(?![А-Яа-яЁё])/gu;
const START_OF_A_SENTENCE = /(?:^|[.!?…][»"”)\]*]*|\n[ \t]*\n|[«„“"])[ \t\n*([—–]*$/u;

const capitalYou: Rule = (text, lang) => {
  if (lang !== 'ru') return null;
  for (const found of text.matchAll(CAPITAL_YOU)) {
    if (START_OF_A_SENTENCE.test(text.slice(0, found.index))) continue;
    return `writes «${found[0]}» with a capital letter: the lessons write «вы» in lowercase`;
  }
  return null;
};

/** Words the writing guide replaces, each with the word it asks for. */
const REPLACED: [word: RegExp, better: string][] = [
  [/(?<![а-яё])клет(?:к|ок|оч)[а-яё]*/iu, 'поле'],
  [/(?<![а-яё])съе(?:сть|ст|м|шь|д[а-яё]*|л[а-яё]*)(?![а-яё])/iu, 'взять'],
  [/(?<![а-яё])сруб[а-яё]*/iu, 'взять'],
];

const chessWords: Rule = (text, lang) => {
  if (lang !== 'ru') return null;
  for (const [word, better] of REPLACED) {
    const found = word.exec(text)?.[0];
    if (found) return `says «${found}»: the word for it in the lessons is «${better}»`;
  }
  return null;
};

// Words that are always written with «ё» and that lessons use. Left out are the words
// that are right both ways and mean different things: все and всё, звезды and звёзды,
// запрет and запрёт, узнает and узнаёт, чем and чём. Left out as well are the words in
// which the prefix вы- takes the stress and the «ё» with it: вышел, вывел, вынес.
// (маневр is in the dictionaries beside манёвр; the lessons write it one way, with «ё».)
const WITH_YO = `
  её неё ещё всё-таки вперёд причём насчёт вдвоём втроём своё моё чьё трёх четырёх всерьёз
  нём своём моём путём
  ферзём конём королём ладьёй
  приём приёма приёму приёмом приёме приёмы приёмов приёмам приёмами приёмах
  манёвр манёвра манёвру манёвром манёвре манёвры манёвров манёврам манёврами манёврах
  счёт счётом подсчёт расчёт расчёта расчёты расчётов расчётом просчёт учёт учёта учётом
  звёзд звёздам звёздами звёздах звёздочка звёздочки звёздочку звёздочкой звёздочек
  партнёр партнёра партнёру партнёром партнёры партнёров
  идёт идём идёте
  пойдёт пойдём пойдёте придёт придём придёте уйдёт уйдём уйдёте найдёт найдём найдёте
  дойдёт дойдём дойдёте зайдёт перейдёт перейдём перейдёте подойдёт подойдём подойдёте
  обойдёт обойдём пройдёт пройдём пройдёте отойдёт отойдём отойдёте войдёт сойдёт
  найдётся придётся обойдётся
  берёт берём берёте заберёт заберёте соберёт соберём соберёте уберёт уберёте
  разберёт разберём разберёте разберёмся подберёт
  бьёт бьём бьёте побьёт побьём побьёте пробьёт разобьёт добьётся добьётесь добьёмся
  отобьёт собьёт
  даёт даём даёте отдаёт отдаём отдаёте создаёт удаётся сдаётся передаёт задаёт придаёт
  выдаёт остаётся остаёмся остаётесь встаёт встаём встаёте достаётся перестаёт устаёт
  достаёт отстаёт
  нападёт нападём нападёте попадёт попадём попадёте упадёт пропадёт совпадёт
  попадётся попадётесь
  ведёт ведём ведёте приведёт приведём приведёте проведёт проведём проведёте
  уведёт уведём уведёте переведёт переведём переведёте отведёт подведёт заведёт сведёт
  введёт несёт нанесёт нанесём нанесёте принесёт унесёт перенесёт
  ждёт ждём ждёте подождёт подождём подождёте
  начнёт начнём начнёте начнётся
  возьмёт возьмём возьмёте поймёт поймём поймёте займёт займём займёте
  спасёт спасём спасёте назовём назовёт назовёте учтём учтёт растёт живёт
  вернёт вернём вернёте вернётся вернёмся вернётесь шагнёт шагнём шагнёте
  рискнёт рискнёте столкнётся столкнётесь разберётесь
  отвлечёт отвлечём отвлечёте завлечёт привлечёт
  стережёт бережёт прочтёт прочтём прочтёте
  шёл пошёл ушёл нашёл пришёл прошёл подошёл отошёл перешёл дошёл зашёл вошёл сошёл
  обошёл произошёл нашёлся пришёлся обошёлся
  вёл привёл провёл увёл перевёл отвёл подвёл завёл свёл ввёл
  нёс нанёс принёс унёс перенёс
  отвлёк завлёк привлёк увлёк пересёк
  защищён решён спасён лишён окружён побеждён превращён проведён приведён нанесён удалён
  запрещён разрешён завершён освобождён включён заключён учтён отвлечён завлечён
  надёжно серьёзно чётко тяжёл
`;
/** Adjectives with «ё» in the stem, for every ending: чёрный, чёрная, чёрного… */
const STEMS_WITH_YO = {
  hard: `
    чёрн тёмн тяжёл надёжн ненадёжн серьёзн чётн нечётн спёрт защищённ незащищённ отдалённ
    превращённ окружённ определённ напряжённ зелён жёлт четвёрт чёрно-бел
  `,
  soft: 'лёгк чётк далёк',
};
const ENDINGS = {
  hard: ['ый', 'ая', 'ое', 'ые', 'ого', 'ой', 'ому', 'ым', 'ом', 'ыми', 'ых', 'ую'],
  soft: ['ий', 'ая', 'ое', 'ие', 'ого', 'ой', 'ому', 'им', 'ом', 'ими', 'их', 'ую'],
};

/** Each of those words as it looks with «е» typed for «ё», and how it is written. */
const YO = new Map<string, string>();
for (const word of words(WITH_YO)) YO.set(word.replaceAll('ё', 'е'), word);
for (const kind of ['hard', 'soft'] as const) {
  for (const stem of words(STEMS_WITH_YO[kind])) {
    for (const ending of ENDINGS[kind]) {
      YO.set((stem + ending).replaceAll('ё', 'е'), stem + ending);
    }
  }
}

/** The word with its «ё», when it is one of the known words written without. */
function withYo(word: string): string | null {
  const known = YO.get(word);
  if (known) return known;
  // трёхкратный, четырёхходовый: трёх and четырёх at the front of a longer word.
  const compound = /^(тр|четыр)ех(?=[а-яё])/.exec(word);
  return compound ? `${compound[1]}ёх${word.slice(compound[0].length)}` : null;
}

const yo: Rule = (text, lang) => {
  if (lang !== 'ru') return null;
  for (const written of text.match(/[а-яё]+(?:-[а-яё]+)*/giu) ?? []) {
    const word = written.toLowerCase();
    // всё-таки is one word; in кое-кто идёт the parts are looked at one by one.
    for (const part of [word, ...(word.includes('-') ? word.split('-') : [])]) {
      const fixed = withYo(part);
      if (fixed) {
        const shown = part === word ? written : part;
        return `writes «${shown}» without «ё»: «${fixed}»`;
      }
    }
  }
  return null;
};

// A Cyrillic letter and a rank where a square is meant: «е4» typed with the Russian «е»,
// alone or after a piece letter («Фе4», «Кре1»). A piece letter before a rank and a
// file, as in «Л1e2», is a move.
const CYRILLIC_SQUARE = /(?:(?<![\p{Ll}])|(?<=(?<!\p{L})Кр))[а-яёА-ЯЁ][1-8](?![0-9\p{L}])/u;

const cyrillicSquare: Rule = (text, lang) => {
  const found = lang === 'en' ? null : CYRILLIC_SQUARE.exec(text)?.[0];
  return found
    ? `names a square with a Russian letter («${found}»): the files are the Latin letters a to h`
    : null;
};

// A piece letter in front of a Latin file is notation: «Фh5», «Крg1».
const PIECE_BEFORE_FILE = new RegExp(`(?<!\\p{L})${RUSSIAN_PIECE}(?=[a-h])`, 'gu');
const TWO_ALPHABETS = /[a-zа-яё]*(?:[a-z][а-яё]|[а-яё][a-z])[a-zа-яё]*/iu;

const mixedAlphabets: Rule = (text, lang) => {
  if (lang !== 'ru') return null;
  const found = TWO_ALPHABETS.exec(text.replace(PIECE_BEFORE_FILE, ' '))?.[0];
  return found ? `mixes Latin and Russian letters in «${found}»` : null;
};

// ---------------------------------------------------------------------------------------
// Kazakh

const kazakhLetters: Rule = (text, lang) =>
  lang === 'kk' ? kazakhLetterProblem(text.replace(PIECE_BEFORE_FILE, ' ')) : null;

const kazakhQuotes: Rule = (text, lang) => (lang === 'kk' ? kazakhQuoteProblem(text) : null);

const kazakhAddress: Rule = (text, lang) => {
  if (lang !== 'kk') return null;
  const familiar = /(?<!\p{L})(?:сен|сені|сенің|саған|сенде|сенен|сенімен)(?!\p{L})/iu.exec(
    text.replace(QUOTED, ' '),
  )?.[0];
  if (familiar) return `says «${familiar}» to the reader: the lessons address the reader as «сіз»`;
  for (const found of text.matchAll(/(?<!\p{L})Сіз(?:ді|дің|ге|де|ден|бен)?(?!\p{L})/gu)) {
    if (START_OF_A_SENTENCE.test(text.slice(0, found.index))) continue;
    return `writes «${found[0]}» with a capital letter: the lessons write «сіз» in lowercase`;
  }
  return null;
};

/** Words the Kazakh guide replaces. Between brackets they may stand: «уәзір (ферзь)». */
const REPLACED_KK: [word: RegExp, better: string][] = [
  [/(?<!\p{L})корол\p{L}*/iu, 'патша'],
  [/(?<!\p{L})ферз\p{L}*/iu, 'уәзір'],
  [/(?<!\p{L})ладья\p{L}*/iu, 'тура'],
  [/(?<!\p{L})(?:слон|офицер)\p{L}*/iu, 'піл'],
  [/(?<!\p{L})(?:пешка|жаяу)\p{L}*/iu, 'сарбаз'],
  [/(?<!\p{L})фигура\p{L}*/iu, 'тас'],
  [/(?<!\p{L})(?:клетка|поле)\p{L}*/iu, 'шаршы'],
  [/(?<!\p{L})вилка\p{L}*/iu, 'шанышқы'],
  [/(?<!\p{L})қателі[кг]\p{L}*/iu, 'қате'],
];

const kazakhWords: Rule = (text, lang) => {
  if (lang !== 'kk') return null;
  const outside = text.replace(/\([^)]*\)/g, ' ');
  for (const [word, better] of REPLACED_KK) {
    const found = word.exec(outside)?.[0];
    if (found) return `says «${found}»: the word for it in the lessons is «${better}»`;
  }
  return null;
};

// ---------------------------------------------------------------------------------------

const RULES: Rule[] = [
  noBreakSpace,
  tab,
  unseenCharacter,
  backtick,
  underscore,
  angleBracket,
  link,
  heading,
  list,
  bold,
  oneLine,
  language,
  length,
  exclamations,
  emoji,
  doubleHyphen,
  hyphenAsDash,
  shortDash,
  longDash,
  capitalSquare,
  screen,
  notation,
  spelling,
  informal,
  capitalYou,
  chessWords,
  yo,
  cyrillicSquare,
  mixedAlphabets,
  kazakhLetters,
  kazakhQuotes,
  kazakhAddress,
  kazakhWords,
];

/**
 * What is wrong with one text of a lesson in one language. Each problem is the end of a
 * sentence about the text ("is empty", "has a backtick: …"), so that the caller can say
 * which text it is. Empty when the text follows every rule.
 */
export function textProblems(text: string, lang: Lang, rules: TextRules): string[] {
  if (text.trim() === '') return ['is empty'];
  return RULES.flatMap((rule) => rule(text, lang, rules) ?? []);
}
