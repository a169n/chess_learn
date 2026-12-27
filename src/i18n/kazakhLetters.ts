// Whether a Kazakh text is typed with Kazakh letters. For the tests of the dictionaries and
// the check of the lessons; the site does not need it.
//
// Three slips look right, or nearly right, on the screen and are wrong all the same:
//   - a letter of another alphabet that looks like the right one: the Latin i and h for і and
//     һ, the Latin schwa for ә, a Cyrillic letter of another language (ӯ for ү);
//   - a Kazakh word typed on a Russian keyboard: «уазир» for «уәзір», «казак» for «қазақ».
//     That can be seen only of a word that is known, so there is a list of frequent ones;
//   - a text that is still Russian: one of some length without a single Kazakh letter.
// The Russian letters ё, ъ, ь, ц, щ and э stand in loan words, and nothing is said of them.

/** The letters that Kazakh has and Russian has not. */
const OWN = 'әғқңөұүһі';
const OWN_LETTER = new RegExp(`[${OWN}]`, 'iu');
const OTHER_CYRILLIC = new RegExp(`(?![а-яё${OWN}])\\p{Script=Cyrillic}`, 'iu');
const MIXED =
  /[\p{L}]*(?:\p{Script=Cyrillic}[\p{Script=Latin}\p{Script=Greek}]|[\p{Script=Latin}\p{Script=Greek}]\p{Script=Cyrillic})[\p{L}]*/u;
const WORD = /\p{Script=Cyrillic}+/gu;

/** What a letter becomes on a keyboard without Kazakh letters. */
const TYPED_AS: Record<string, string> = {
  ...{ ә: 'а', ғ: 'г', қ: 'к', ң: 'н', ө: 'о', ұ: 'у', ү: 'у', һ: 'х', і: 'и' },
};
const typed = (word: string) => [...word].map((letter) => TYPED_AS[letter] ?? letter).join('');

/**
 * Frequent words, as far as their first letters stay the same under every ending. Left out is
 * what would be, or begin, another word without its Kazakh letters: «әр» and «ар», «піл» and
 * «пилот».
 */
const STEMS = `
  қазақ уәзір пілді пілмен пілге пілде жүріс жүріңіз жүреді тақта тақырып шанышқы
  қаралар қарап қараңыз қарсы қорға құрбан қауіп қатесіз қатені қайта
  жеңіс жеңіл ұтыл мүмкін күшті үздік дәлдік дәлсіз көлденең бұрыш
  үшін және бірақ бірінші екінші үшінші төртінші келесі барлық әрбір дейін кейін сіз
  үйрен таңда белгіле көрсет нәтиже деңгей жұлдыз кеңес қадам бастапқы
`
  .trim()
  .split(/\s+/);

/** The Kazakh word that is meant, when `word` is typed without all its Kazakh letters. */
function meant(word: string): string | null {
  const lower = word.toLowerCase();
  const plain = typed(lower);
  if (STEMS.some((stem) => lower.startsWith(stem))) return null;
  const stem = STEMS.find((each) => plain.startsWith(typed(each)));
  return stem ? stem + lower.slice(stem.length) : null;
}

/** A text of this many words has a Kazakh letter somewhere, if it is Kazakh. */
const LONG_ENOUGH = 6;

/**
 * What is wrong with the letters of a Kazakh text, as the end of a sentence about it, or null.
 * Piece letters of notation in front of a square («Аf3») have to be taken out before.
 */
export function kazakhLetterProblem(text: string): string | null {
  const mixed = MIXED.exec(text)?.[0];
  if (mixed) return `mixes the letters of two alphabets in «${mixed}»`;
  const other = OTHER_CYRILLIC.exec(text)?.[0];
  if (other) return `has the letter «${other}», which is not a Kazakh one`;
  const words = text.match(WORD) ?? [];
  for (const word of words) {
    const right = meant(word);
    if (right) return `writes «${word}» without its Kazakh letters: «${right}»`;
  }
  if (words.length >= LONG_ENOUGH && !OWN_LETTER.test(text)) {
    return `has none of the letters ${[...OWN].join(', ')}: it looks like Russian`;
  }
  return null;
}

/** The same about its quotation marks: «…», and “…” for a quotation inside another. */
export function kazakhQuoteProblem(text: string): string | null {
  return /["“”„]/.test(text.replace(/«[^»]*»/g, ' ')) || /["„]/.test(text)
    ? 'has quotation marks that are not «…»'
    : null;
}
