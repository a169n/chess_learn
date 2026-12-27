import type { PieceSymbol } from '@/chess';
import type { Named } from '@/content/openings/answers';
import type { WhyTexts } from './en';

type Case = 'base' | 'accusative' | 'dative' | 'ablative';

const NAME: Record<PieceSymbol, Record<Case, string>> = {
  k: { base: 'патша', accusative: 'патшаны', dative: 'патшаға', ablative: 'патшадан' },
  q: { base: 'уәзір', accusative: 'уәзірді', dative: 'уәзірге', ablative: 'уәзірден' },
  r: { base: 'тура', accusative: 'тураны', dative: 'тураға', ablative: 'турадан' },
  b: { base: 'піл', accusative: 'пілді', dative: 'пілге', ablative: 'пілден' },
  n: { base: 'ат', accusative: 'атты', dative: 'атқа', ablative: 'аттан' },
  p: { base: 'сарбаз', accusative: 'сарбазды', dative: 'сарбазға', ablative: 'сарбаздан' },
};
/** Behind a square the piece takes the possessive: «e5 сарбазы». */
const OF: Record<Exclude<PieceSymbol, 'n'>, Record<Case, string>> = {
  k: { base: 'патшасы', accusative: 'патшасын', dative: 'патшасына', ablative: 'патшасынан' },
  q: { base: 'уәзірі', accusative: 'уәзірін', dative: 'уәзіріне', ablative: 'уәзірінен' },
  r: { base: 'турасы', accusative: 'турасын', dative: 'турасына', ablative: 'турасынан' },
  b: { base: 'пілі', accusative: 'пілін', dative: 'піліне', ablative: 'пілінен' },
  p: { base: 'сарбазы', accusative: 'сарбазын', dative: 'сарбазына', ablative: 'сарбазынан' },
};
/** «e5 аты» would be "the name of e5". */
const on = ({ piece, square }: Named, form: Case = 'base') =>
  piece === 'n' ? `${square} шаршысындағы ${NAME.n[form]}` : `${square} ${OF[piece][form]}`;
const capital = (text: string) => text[0].toLocaleUpperCase('kk') + text.slice(1);

export const openingWhy: WhyTexts = {
  'king-walks': () => '{move} жүрісінен кейін рокировка жасай алмайсыз: патшаңыз орталықта қалады.',
  'rook-leaves': () => 'Тура орнынан кетті, енді ол жаққа рокировка жасауға болмайды.',
  'early-queen': () =>
    'Уәзір аттар мен пілдерден бұрын шықты: қарсылас оған шабуыл жасай жүріп, өз тастарын өрістетеді.',
  'opens-king': () =>
    'f сарбазы патшаңызды қалқалап тұрған еді. {move} жүрісінен кейін патшаға апаратын диагональ ашық.',
  'blocks-pawn': (piece, pawn) =>
    `${piece.square} шаршысындағы ${NAME[piece.piece].base} ${on(pawn, 'dative')} кедергі болады: ол енді орталыққа шыға алмайды.`,
  'blocks-bishop': ({ square }) => `Бұл сарбаз ${square} пілінің жолын жабады.`,
  'back-home': ({ piece }) =>
    `${capital(NAME[piece].base)} шыққан жеріне қайтады: уақыт кетті, ал тақтада жаңа ештеңе жоқ.`,
  'same-piece': ({ piece }, home) =>
    `${capital(NAME[piece].base)} қайтадан жүреді, ал ${on(home)} әлі бір рет те жүрген жоқ.`,
  'pawn-instead': (home) =>
    `{move} — сарбаздың жүрісі, ал ${on(home)} әлі орнында тұр. Қарсыластың жауабы: {reply}.`,
  'edge-knight': () =>
    'Тақтаның шетінен ат төрт шаршыдан артық көрмейді, ал орталықтан сегіз шаршыны көреді.',
  'edge-pawn': (home) =>
    `Шеткі сарбаз орталыққа да, тастарға да көмектеспейді: ${on(home)} әлі орнында тұр.`,
  shield: () => 'Бұл сарбаз патшаңызды қалқалап тұрған еді, ал сарбаздар артқа жүрмейді.',
  'g-pawn': () => 'g сарбазы тым алға кетті, енді бұл қанатта патшаңыз жасырына алмайды.',
  'no-recapture': ({ piece }) =>
    `Қарсылас жаңа ғана ${NAME[piece].accusative} алды, ал {move} жүрісі оның орнын толтырмайды.`,
  'passes-by': ({ piece }) =>
    `Мұнда ${NAME[piece].accusative} алуға болатын еді, ал {move} жүрісі бұл мүмкіндікті жіберіп алады.`,
  'king-stays': () => '{move} жүрісі күте тұрады: патшаңыз әлі тақтаның ортасында тұр.',
  hits: ({ piece }) =>
    `{reply} жүрісі ${NAME[piece].dative} бірден шабуыл жасайды, сондықтан ол қайтадан жүруі керек.`,
  'hits-queen': () =>
    'Уәзір ол жерде тұра алмайды: {reply} жүрісі оған шабуыл жасайды, сіз бір жүріс жоғалтасыз.',
  'hits-other': (piece) =>
    `{reply} жүрісі ${on(piece, 'dative')} шабуыл жасайды, келесі жүрісіңіз оны құтқаруға кетеді.`,
  pins: (piece) => `{reply} жүрісі ${on(piece, 'accusative')} байлайды: оның артында патшаңыз тұр.`,
  check: () => '{reply} жүрісінен кейін өз жоспарыңызды қоя тұрып, шахтан қорғанасыз.',
  takes: (piece) => `Қарсыластың жауабы: {reply}. Сонда ${on(piece)} тақтадан кетеді.`,
  swaps: (piece) => `Қарсылас ${on(piece, 'accusative')} бірден айырбастайды: {reply}.`,
  castles: () =>
    '{reply} жүрісінен кейін қарсыластың патшасы қауіпсіз жерде, ал сіздікі әлі орталықта.',
  centre: () => '{move} жүрісінен кейін қарсылас орталыққа сарбазын кедергісіз қояды: {reply}.',
  develops: (home) =>
    `Қарсылас {reply} жүрісімен жаңа тасын шығарады, ал ${on(home)} әлі орнында тұр.`,
  mates: () => '{move} жүрісіне жауап: {reply}. Бұл — мат.',
  gone: (piece) =>
    `{move} жүрісінен кейін {reply} болады, сонда ${on(piece, 'ablative')} айырыласыз.`,
  'pawn-gone': ({ square }) => `{reply} жүрісі ${square} сарбазын тегін алады.`,
  'for-less': ({ piece }) =>
    `{reply} жүрісінен кейін ${NAME[piece].ablative} айырыласыз, ал орнына одан аз аласыз.`,
  'bad-trade': (got, given) =>
    `${capital(NAME[got.piece].base)} үшін ${NAME[given.piece].accusative} бердіңіз: {reply}.`,
  fork: (first, second) =>
    first.piece === 'k'
      ? `{reply} — шанышқы: патшаға шах, әрі ${on(second)} шабуыл астында.`
      : `{reply} жүрісі ${on(first, 'dative')} және ${on(second, 'dative')} қатар шабуыл жасайды: екеуін бірдей құтқара алмайсыз.`,
  'no-rescue': (piece) =>
    `{reply} жүрісі ${on(piece, 'dative')} шабуыл жасайды, оны құтқару енді мүмкін емес.`,
  castled: () =>
    'Рокировка мұнда да жақсы: патша қауіпсіз жерге кетеді. Бұл нұсқада басқа жүріс қаралады.',
  attacks: (piece) =>
    `{move} жүрісі де жақсы: ${on(piece)} шабуыл астында қалады. Бірақ мұнда басқа жүріс қаралады.`,
  captures: ({ piece }) =>
    `${capital(NAME[piece].accusative)} алуға да болады, бұл қате емес. Бұл нұсқа басқа жолмен жүреді.`,
  out: ({ piece }) =>
    `{move} жүрісі де жақсы: ${NAME[piece].base} ойынға кіреді. Бұл нұсқада оның орнында басқа жүріс бар.`,
  'in-centre': () => '{move} жүрісі де жақсы: сарбаз орталыққа шығады. Тек бұл — басқа нұсқа.',
  'opens-bishop': ({ square }) =>
    `{move} жүрісі де жақсы: ${square} піліне жол ашылады. Бірақ бұл нұсқаның жоспары басқа.`,
};
