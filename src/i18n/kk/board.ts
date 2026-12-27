import type { board as en } from '../en/board';

export const board: typeof en = {
  name: 'Шахмат тақтасы',
  pieces: {
    wK: 'Ақ патша',
    wQ: 'Ақ уәзір',
    wR: 'Ақ тура',
    wB: 'Ақ піл',
    wN: 'Ақ ат',
    wP: 'Ақ сарбаз',
    bK: 'Қара патша',
    bQ: 'Қара уәзір',
    bR: 'Қара тура',
    bB: 'Қара піл',
    bN: 'Қара ат',
    bP: 'Қара сарбаз',
  },
  pieceOn: (piece, square) => `${piece}, ${square}`,
  carry: {
    // «Таңдау» and not «алу»: тасты алу is a capture.
    instructions:
      'Тасты таңдау үшін бос орын пернесін басыңыз. Көрсеткі перне оны бір басқанда бір шаршыға апарады. Бос орын пернесі тасты қояды, Escape пернесі оны орнына қайтарады.',
    pickedUp: (piece) => `Таңдалған тас: ${piece[0].toLowerCase()}${piece.slice(1)}.`,
    putBack: (square) => `Тас ${square} шаршысына қайтарылды.`,
    notAllowed: (square) => `Бұлай жүруге болмайды. Тас ${square} шаршысына қайтарылды.`,
  },
  spoken: {
    moves: (piece, from, to, takes) =>
      takes
        ? `${piece} ${from} шаршысынан барып, ${to} шаршысында тас алды`
        : `${piece} ${from} шаршысынан ${to} шаршысына жүрді`,
    castles: {
      short: (color) => `${color === 'w' ? 'Ақтар' : 'Қаралар'} қысқа рокировка жасады`,
      long: (color) => `${color === 'w' ? 'Ақтар' : 'Қаралар'} ұзын рокировка жасады`,
    },
    becomes: (piece) => `енді ол\u00A0— ${piece}`,
    check: 'шах',
    mate: 'мат',
  },
  promotion: {
    title: 'Сарбаз қай тасқа айналады?',
    q: 'Уәзір',
    r: 'Тура',
    b: 'Піл',
    n: 'Ат',
    cancel: 'Бас тарту',
  },
  player: {
    white: 'Ақтар',
    black: 'Қаралар',
    toMove: 'жүру кезегі осы жақта',
    advantage: (points) => `Материалдық артықшылық: ${points}`,
  },
  nav: {
    name: 'Партияны шолу',
    first: 'Басына',
    prev: 'Алдыңғы жүріс',
    next: 'Келесі жүріс',
    last: 'Соңына',
    flip: 'Тақтаны аудару',
  },
  moves: {
    name: 'Жүрістер',
    move: (number, color, san) => `${number}-жүріс, ${color === 'w' ? 'ақтар' : 'қаралар'}: ${san}`,
  },
  evaluation: 'Баға',
  engine: {
    name: 'Бағдарлама ұсынған нұсқалар',
    off: 'Шахмат бағдарламасы өшірулі',
    loading: 'Шахмат бағдарламасы жүктелуде…',
    depth: (depth) => `Тереңдік: ${depth}`,
    failed: 'Шахмат бағдарламасы тоқтап қалды. Оны өшіріп, қайта қосыңыз.',
    gameOver: 'Партия осы жерде аяқталған: талдайтын ештеңе жоқ.',
  },
  labels: {
    superb: 'Тамаша жүріс',
    strong: 'Күшті жүріс',
    best: 'Үздік жүріс',
    excellent: 'Өте жақсы жүріс',
    good: 'Жақсы жүріс',
    theory: 'Теория',
    forced: 'Жалғыз жүріс',
    inaccuracy: 'Дәлсіздік',
    mistake: 'Қате',
    blunder: 'Өрескел қате',
    missed: 'Жіберіп алған мүмкіндік',
  },
};
