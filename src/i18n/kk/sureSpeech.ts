import type { Color, PieceSymbol } from '@/chess';
import type { Loses, SureSpeech } from '../en/sureSpeech';

// The names of the pieces are in explain.ts as well, which only the review loads.
interface Name {
  who: string;
  what: string;
  /** "… арзан", "… айырыласыз". */
  from: string;
  to: string;
  of: string;
}
const PIECES: Record<PieceSymbol, Name> = {
  k: { who: 'патша', what: 'патшаны', from: 'патшадан', to: 'патшаға', of: 'патшаның' },
  q: { who: 'уәзір', what: 'уәзірді', from: 'уәзірден', to: 'уәзірге', of: 'уәзірдің' },
  r: { who: 'тура', what: 'тураны', from: 'турадан', to: 'тураға', of: 'тураның' },
  b: { who: 'піл', what: 'пілді', from: 'пілден', to: 'пілге', of: 'пілдің' },
  n: { who: 'ат', what: 'атты', from: 'аттан', to: 'атқа', of: 'аттың' },
  p: { who: 'сарбаз', what: 'сарбазды', from: 'сарбаздан', to: 'сарбазға', of: 'сарбаздың' },
};
const cap = (text: string) => text[0].toUpperCase() + text.slice(1);

// A piece is named with its colour: «атты» alone can also be read as "named".
const COLOR: Record<Color, string> = { w: 'ақ', b: 'қара' };
const mine = ({ piece, own }: Pick<Loses, 'piece' | 'own'>, form: keyof Name) =>
  `${COLOR[own]} ${PIECES[piece][form]}`;
const taker = ({ by, own }: Loses) => `${own === 'w' ? 'қара' : 'ақ'} ${PIECES[by].who}`;
const takes = (loses: Loses) => `${cap(taker(loses))} ${mine(loses, 'what')} алады`;

export const sureSpeech: SureSpeech = {
  ask: {
    moved: [
      'Сенімдісіз бе? Компьютер енді нені ала алады?',
      'Асықпаңыз. Сіз барған шаршы қауіпсіз бе?',
      'Анық па? Бұл шаршыға енді кім шабуылдап тұр?',
    ],
    another: [
      'Сенімдісіз бе? Бір тасыңыз шабуыл астында қалды.',
      'Анық па? Компьютер ең алдымен нені алады?',
    ],
    defence: {
      free: 'Асықпаңыз. Тастарыңыздың бәрі қорғалған ба?',
      cheaper: 'Асықпаңыз. Тасыңызды одан арзан тас шабуылдап тұр ма?',
      outnumbered: 'Асықпаңыз. Қорғаушылар жеткілікті ме?',
    },
    fork: [
      'Сенімдісіз бе? Компьютерде қос соққы бар ма?',
      'Асықпаңыз. Бір жүріс бірден екі нысанаға тиеді.',
      'Анық па? Компьютердің қай жүрісі сізге ең қауіпті?',
    ],
    mate: [
      'Сенімдісіз бе? Патшаңыз қауіпсіз бе?',
      'Тағы бір қараңыз. Алдымен патшаңызды тексеріңіз.',
    ],
    mateByCheck: 'Асықпаңыз. Шах берілсе, патшаңыз қайда қашады?',
    queening: [
      'Сенімдісіз бе? Қарсылас сарбазы қайда бара жатыр?',
      'Асықпаңыз. Бір сарбаздың айналуына аз қалды.',
    ],
    stalemate: [
      'Сенімдісіз бе? Компьютердің жүретін жүрісі бар ма?',
      'Асықпаңыз. Компьютерге қандай жүріс қалады?',
    ],
  },
  why: {
    piece: {
      free: [
        (loses) => `${cap(taker(loses))} ${mine(loses, 'what')} тегін алады.`,
        (loses) => `${takes(loses).replace(/алады$/, 'алса')}, қайтарып ала алмайсыз.`,
        (loses) => `${cap(mine(loses, 'who'))} қорғаусыз қалды: оны ${taker(loses)} алады.`,
      ],
      cheaper: [
        (loses) => `${takes(loses)}: айырбас сізге тиімсіз.`,
        ({ by, piece }) => `Қорғаныс құтқармайды: ${PIECES[by].who} ${PIECES[piece].from} арзан.`,
        (loses) => `${cap(mine(loses, 'what'))} беріп, орнына тек ${PIECES[loses.by].who} аласыз.`,
      ],
      little: [
        (loses) => `${takes(loses)}: бір ${PIECES[loses.took].who} үшін бұл қымбат.`,
        (loses) =>
          `${cap(mine(loses, 'what'))} бір ${PIECES[loses.took].to} бересіз бе? Оны ${taker(loses)} алады.`,
        (loses) =>
          `Бір ${PIECES[loses.took].what} аласыз, бірақ ${mine(loses, 'from')} айырыласыз.`,
      ],
      outnumbered: [
        (loses) => `${takes(loses)}: қорғаушы жетпейді.`,
        ({ square }) => `${square} шаршысында шабуылшы қорғаушыдан көп.`,
      ],
    },
    forkByCheck: (own, piece) => `Қос соққы: ${mine({ piece, own }, 'what')} құтқарып үлгермейсіз.`,
    fork: (own, one, other) =>
      `Қос соққы: ${mine({ piece: one, own }, 'who')} мен ${PIECES[other].of} бірінен айырыласыз.`,
    forkOfTwo: 'Қос соққы: екі тастың бірінен айырыласыз.',
    mateNext: 'Компьютер келесі жүрісте мат қояды.',
    mateLater: 'Осы жүрістен мат басталады, одан қашып құтыла алмайсыз.',
    queening: 'Сарбаз уәзірге айналады, оны тоқтата алмайсыз.',
    stalemate: 'Жүретін жүріс жоқ, шах та жоқ: бұл пат, тең ойын.',
  },
  after: {
    piece: {
      free: [
        'Тастарыңыздың бәрі қорғалатын жүріс іздеңіз.',
        'Жүрмес бұрын тексеріңіз: бәрі қорғалған ба?',
        'Алдымен компьютердің жауабын ойлап көріңіз.',
      ],
      cheaper: [
        'Қорғаныс аз: тасты одан арзан тастардан сақтаңыз.',
        'Жүрмес бұрын тексеріңіз: оны арзанырақ тас алмай ма?',
      ],
      little: ['Санап көріңіз: не аласыз, не бересіз?', 'Құны тең болса ғана алыңыз.'],
      outnumbered: [
        'Шабуылшы мен қорғаушыны санап көріңіз.',
        'Қорғаушы жеткілікті болатын жүріс іздеңіз.',
      ],
    },
    fork: 'Қос соққыға жол бермейтін жүріс табыңыз.',
    mate: 'Алдымен патшаңызды қорғаңыз.',
    queening: 'Алдымен сарбазды тоқтатыңыз.',
    stalemate: 'Компьютерге кемінде бір жүріс қалдырыңыз.',
  },
  good: ['Осылай сенімдірек.', 'Міне, енді жақсы.', 'Енді бәрі орнында.'],
  least: 'Осылай жақсырақ, бірақ бір тасты енді құтқара алмайсыз.',
  last: 'Бұл партиядағы соңғы сұрақ осы. Әрі қарай өзіңіз!',
};
