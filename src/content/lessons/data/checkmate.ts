import type { Lesson } from '../schema';

// Checkmate is check with no way out, so the lesson is built on the three ways out of
// check that the lesson before it taught. What mate is (step 1), the three questions
// that tell it from a check (2), each question on a check that is not mate (3 to 5), a
// check that is mate (6), and three mates to give (7 to 9): a defended queen, a mate
// that outweighs a queen, and one to find among four checks without help.
//
// The positions are made up for this lesson. Steps 2, 3 and 5 show one position on
// purpose: a single detail changes, and with it the answer. The lesson on check has the
// learner get out of check with a move; here the same three ways are questions to ask.
export const lesson: Lesson = {
  id: 'checkmate',
  title: { en: 'Checkmate', ru: 'Мат', kk: 'Мат' },
  summary: {
    en: 'Check with no way out is checkmate, and it ends the game. Three questions tell you whether a check is mate.',
    ru: 'Шах, от которого нет спасения, — это мат: партия окончена. Три вопроса помогут отличить мат от простого шаха.',
    kk: 'Құтылуға болмайтын шах — мат, онымен партия аяқталады. Матты жай шахтан ажыратуға үш сұрақ көмектеседі.',
  },
  puzzleTheme: 'mateIn1',
  steps: [
    {
      type: 'explain',
      title: { en: 'The aim of the game', ru: 'Цель игры', kk: 'Ойынның мақсаты' },
      text: {
        en: `You know three ways out of check: move the king, capture the checking piece, or block the check.

When none of them works, it is **checkmate**, or mate for short. The game is over, and the player who gave mate has won. This is the aim of chess.

Here the rook on h8 gives check. Every square next to the king is attacked: b8 by the same rook, a7 and b7 by the other. Black cannot capture the rook or block the check.`,
        ru: `Вы знаете три способа спастись от шаха: уйти королём, взять фигуру или пешку, объявившую шах, или закрыться.

Если не годится ни один, это **мат**. Партия окончена: выиграл тот, кто поставил мат. В этом цель шахмат.

Здесь ладья с h8 объявила шах. Все поля рядом с королём под боем: b8 — той же ладьи, a7 и b7 — второй. Взять ладью или закрыться чёрным нечем.`,
        kk: `Шахтан құтылудың үш жолын білесіз: патшамен кету, шах берген тасты алу немесе араға тас қойып, шахтың жолын бөгеу.

Үшеуі де мүмкін болмаса, бұл — **мат**. Партия аяқталады, мат қойған ойыншы жеңеді. Шахматтың мақсаты — осы.

Мұнда h8 турасы шах беріп тұр. Патшаның қасындағы барлық шаршы шабуыл астында: b8 шаршысын сол тураның өзі, a7 және b7 шаршыларын екінші тура шабуылдап тұр. Қараларда тураны алатын да, араға қоятын да тас жоқ.`,
      },
      board: {
        fen: 'k6R/6R1/8/8/8/8/6K1/8 b - - 0 1',
        arrows: [
          ['h8', 'a8'],
          ['g7', 'a7'],
        ],
        squares: ['b8', 'a7', 'b7'],
      },
    },
    {
      type: 'explain',
      title: { en: 'Three questions', ru: 'Три вопроса', kk: 'Үш сұрақ' },
      text: {
        en: `Is it checkmate or only check? Ask three questions.

Can the king step to a square that is not attacked? Can the checking piece be captured? Can something step between it and the king?

One yes: only check. Three times no: checkmate.

Here it is no each time. The king's own pawns are in its way, and on f8 or h8 the rook would still attack it. Nothing can capture the rook or get to e8 or f8 to block.`,
        ru: `Мат или только шах? Задайте себе три вопроса.

Может ли король уйти на поле, которое не под боем? Можно ли взять фигуру или пешку, объявившую шах? Можно ли закрыться от шаха?

Хотя бы одно «да» — только шах. Три «нет» — мат.

Здесь все три ответа — «нет». Королю мешают его же пешки, а на f8 и h8 он остался бы под шахом. Взять ладью чёрным нечем, закрыться на e8 или f8 — тоже.`,
        kk: `Мат па, әлде жай шах па? Өзіңізге үш сұрақ қойыңыз.

Патша шабуыл астында емес шаршыға кете ала ма? Шах берген тасты алуға бола ма? Араға тас қоюға бола ма?

Кемінде біреуіне «иә» десеңіз, бұл — жай шах. Үшеуіне де «жоқ» десеңіз, бұл — мат.

Мұнда үш жауап та — «жоқ». Патшаға өз сарбаздары кедергі, ал f8 және h8 шаршыларында ол бәрібір шах астында қалады. Тураны алатын да, e8 немесе f8 шаршысына барып, араға тұратын да тас жоқ.`,
      },
      board: {
        fen: '3R2k1/5ppp/1n6/8/7P/6P1/5PK1/8 b - - 0 1',
        arrows: [['d8', 'g8']],
        squares: ['f8', 'h8'],
      },
    },
    {
      type: 'select',
      title: { en: 'The first question', ru: 'Первый вопрос', kk: 'Бірінші сұрақ' },
      // The board of step 2 with the h-pawn one square further on: Kh7 is the only legal move.
      board: { fen: '3R2k1/5pp1/1n5p/8/7P/6P1/5PK1/8 b - - 0 1' },
      prompt: {
        en: 'The rook gives the same check, but one black pawn has moved a square forward. Select every square the black king can go to now.',
        ru: 'Ладья объявила тот же шах, но одна из чёрных пешек ушла на поле вперёд. Отметьте все поля, на которые теперь может уйти чёрный король.',
        kk: 'Ақ тура тағы да сол шахты беріп тұр, бірақ қара сарбаздардың бірі бір шаршы алға жүрген. Қара патша енді кете алатын барлық шаршыны белгілеңіз.',
      },
      answer: ['h7'],
      hint: {
        en: 'The king needs a square that no white piece attacks. On the eighth rank the rook would still attack it, whichever way it steps.',
        ru: 'Королю нужно поле, которое не под боем. На восьмой горизонтали он останется под шахом ладьи, в какую бы сторону ни шагнул.',
        kk: 'Патшаға ақ тастардың ешқайсысы шабуылдамайтын шаршы керек. Ал 8-көлденең жолда ол қай жаққа жүрсе де, шах астында қалады.',
      },
      success: {
        en: 'The pawn has left h7 and no white piece attacks that square, so the king can go there: this is not mate. On h8 the rook would still attack the king.',
        ru: 'Пешка освободила поле h7, а оно не под боем, поэтому король может туда уйти и мата нет, а вот на h8 он остался бы под шахом ладьи.',
        kk: 'Сарбаз h7 шаршысын босатты, ал оны ақ тастардың ешқайсысы шабуылдамайды. Патша сол шаршыға кете алады, сондықтан бұл — мат емес. Ал h8 шаршысында ол шах астында қалар еді.',
      },
    },
    {
      type: 'choice',
      title: { en: 'The second question', ru: 'Второй вопрос', kk: 'Екінші сұрақ' },
      // The queen has nothing behind her: the bishop is one diagonal off (it looks at h6).
      board: { fen: '5rk1/pp3ppQ/2n5/8/8/8/3B1PPP/6K1 b - - 0 1', arrows: [['h7', 'g8']] },
      prompt: {
        en: 'The white queen gives check from a square next to the king. Is it checkmate?',
        ru: 'Белый ферзь объявил шах, встав вплотную к королю. Это мат?',
        kk: 'Ақ уәзір патшаның дәл қасынан шах берді. Бұл мат па?',
      },
      options: [
        {
          en: 'Yes: the king has no square to go to',
          ru: 'Да: королю некуда уйти',
          kk: 'Иә: патшаның кететін шаршысы жоқ',
        },
        {
          en: 'No: the king can capture the queen',
          ru: 'Нет: король может взять ферзя',
          kk: 'Жоқ: уәзірді патша ала алады',
        },
        {
          en: 'No: the rook can capture the queen',
          ru: 'Нет: ферзя может взять ладья',
          kk: 'Жоқ: уәзірді тура ала алады',
        },
      ],
      answer: 1,
      explain: {
        en: 'No white piece defends the queen: the bishop attacks h6, not h7. So the king simply captures the queen. A piece that gives check from a square next to the king must be defended, or the king captures it.',
        ru: 'Ферзя никто не защищает: слон смотрит на h6, а не на h7. Поэтому король просто берёт ферзя. Фигура, которая объявляет шах вплотную к королю, должна быть защищена, иначе король её возьмёт.',
        kk: 'Уәзірді ақ тастардың ешқайсысы қорғамайды: піл h7 шаршысын емес, h6 шаршысын шабуылдап тұр. Сондықтан патша уәзірді ала салады. Патшаның дәл қасынан шах беретін тас қорғалған болуы керек, әйтпесе патша оны алып қояды.',
      },
    },
    {
      type: 'select',
      title: { en: 'The third question', ru: 'Третий вопрос', kk: 'Үшінші сұрақ' },
      // The board of step 2 with a black bishop added. Its move to f8 is the only legal
      // move, and rook against bishop and knight is about level after it.
      board: { fen: '3R2k1/5ppp/1n6/8/1b5P/6P1/5PK1/8 b - - 0 1' },
      prompt: {
        en: 'The same check once more, but now Black has a bishop as well. The king has no square, and nothing can capture the rook. Select the square where Black can block the check.',
        ru: 'Снова тот же шах, но теперь у чёрных есть ещё и слон. Королю уйти некуда, взять ладью нечем. Отметьте поле, на котором чёрные могут закрыться от шаха.',
        kk: 'Тағы да сол шах, бірақ енді қараларда піл де бар. Патшаның кететін жері жоқ, тураны алатын тас та жоқ. Қаралар шахтан құтылу үшін араға тас қоя алатын шаршыны белгілеңіз.',
      },
      answer: ['f8'],
      hint: {
        en: 'To block, a piece has to land on a square between the rook and the king. Which black piece can reach one in a single move?',
        ru: 'Чтобы закрыться, нужно встать на поле между ладьёй и королём. Какая чёрная фигура попадает на такое поле за один ход?',
        kk: 'Тас тура мен патшаның арасындағы шаршыға тұруы керек. Қай қара тас ондай шаршыға бір жүрісте жетеді?',
      },
      success: {
        en: 'The bishop reaches f8 along its diagonal and stands between the rook and the king, and one way out is enough: this is check, not checkmate.',
        ru: 'Слон по своей диагонали попадает на f8 и встаёт между ладьёй и королём, а одного спасительного хода достаточно: это шах, а не мат.',
        kk: 'Піл өз диагоналі бойымен f8 шаршысына жетіп, тура мен патшаның арасына тұрады. Шахтан құтылудың бір жолы болса да жеткілікті: бұл — мат емес, шах.',
      },
    },
    {
      type: 'choice',
      title: { en: 'Check or checkmate?', ru: 'Шах или мат?', kk: 'Шах па, мат па?' },
      board: { fen: '2b2rk1/pp2Np1p/8/8/8/8/1B3PPP/6K1 b - - 0 1', arrows: [['e7', 'g8']] },
      prompt: {
        en: 'The white knight has just given check. Go through the three questions. What is true?',
        ru: 'Белый конь только что объявил шах. Задайте себе три вопроса. Что верно?',
        kk: 'Ақ ат жаңа ғана шах берді. Өзіңізге сол үш сұрақты қойып көріңіз. Қайсысы дұрыс?',
      },
      options: [
        {
          en: 'The king can step to h8',
          ru: 'Король может уйти на h8',
          kk: 'Патша h8 шаршысына кете алады',
        },
        {
          en: 'The rook can capture the knight',
          ru: 'Ладья может взять коня',
          kk: 'Қара тура ақ атты ала алады',
        },
        { en: 'It is checkmate', ru: 'Это мат', kk: 'Бұл — мат' },
      ],
      answer: 2,
      explain: {
        en: "It is checkmate. The white bishop attacks g7 and h8, and Black's own rook and pawns stand on the other squares around the king. Nothing can capture the knight. And a knight's check cannot be blocked: the knight jumps over other pieces.",
        ru: 'Это мат. Белый слон держит под боем g7 и h8, а на остальных полях вокруг короля стоят его же ладья и пешки. Взять коня чёрным нечем. А от его шаха не закрыться: конь перепрыгивает через фигуры и пешки.',
        kk: 'Бұл — мат. Ақ піл g7 және h8 шаршыларын шабуылдап тұр, ал патшаның айналасындағы қалған шаршыларда өз турасы мен сарбаздары тұр. Ақ атты алатын тас жоқ. Араға тас қою да көмектеспейді: ат басқа тастардың үстінен секіріп өтеді.',
      },
    },
    {
      type: 'move',
      title: { en: 'Give checkmate', ru: 'Поставьте мат', kk: 'Мат қойыңыз' },
      board: { fen: '4r1k1/pp3p1p/5PpQ/8/8/8/PP4PP/6K1 w - - 0 1' },
      prompt: {
        en: 'You play White. Give checkmate in one move.',
        ru: 'Вы играете белыми. Поставьте мат в один ход.',
        kk: 'Сіз ақ таспен ойнайсыз. Бір жүрісте мат қойыңыз.',
      },
      accept: ['Qg7#'],
      anyMate: true,
      wrong: [
        {
          move: 'Qxh7+',
          text: {
            en: 'Nothing defends the queen on h7, so the king captures it.',
            ru: 'На h7 ферзя никто не защищает, и король его возьмёт.',
            kk: 'Уәзір h7 шаршысында қорғаусыз қалады: патша оны алады.',
          },
        },
        {
          move: 'Qf8+',
          text: {
            en: 'Nothing defends the queen on f8: the king or the rook captures it.',
            ru: 'На f8 ферзя никто не защищает: его возьмёт король или ладья.',
            kk: 'Уәзір f8 шаршысында қорғаусыз қалады: оны патша не тура алады.',
          },
        },
        {
          move: 'Qxg6+',
          text: {
            en: 'That is check, but a black pawn captures the queen.',
            ru: 'Это шах, но ферзя возьмёт чёрная пешка.',
            kk: 'Бұл — шах, бірақ уәзірді қара сарбаз алады.',
          },
        },
      ],
      hint: {
        en: 'Give check from a square next to the king, but only from one where the queen is defended.',
        ru: 'Объявите шах вплотную к королю — но только с того поля, где ферзь будет защищён.',
        kk: 'Патшаның дәл қасынан шах беріңіз, бірақ уәзір қорғалған болатын шаршыны таңдаңыз.',
      },
      success: {
        en: "The pawn on f6 defends the queen, so the king cannot capture it, and the queen attacks f8 and h8, while Black's own pawns stand on f7 and h7.",
        ru: 'Ферзя защищает пешка f6, поэтому король не может его взять, поля f8 и h8 под боем ферзя, а на f7 и h7 стоят чёрные пешки.',
        kk: 'Уәзірді f6 сарбазы қорғап тұр, сондықтан патша оны ала алмайды. Уәзір f8 және h8 шаршыларын шабуылдап тұр, ал f7 және h7 шаршыларында қаралардың өз сарбаздары тұр.',
      },
    },
    {
      type: 'move',
      title: {
        en: 'Mate is worth more than a queen',
        ru: 'Мат дороже ферзя',
        kk: 'Мат уәзірден қымбат',
      },
      // Black is ahead (queen and knight against two rooks) and it does not matter. The
      // pawn on g6 shuts the queen's diagonal to e8, so she cannot block on the last rank.
      board: { fen: '6k1/R6p/6p1/7q/4n3/7P/6PK/1R6 w - - 0 1' },
      prompt: {
        en: 'You play White. Black has a queen and you have none, but mate ends the game. Several moves give check; only one of them is mate.',
        ru: 'Вы играете белыми. У чёрных есть ферзь, а у вас нет, но мат заканчивает партию. Шахов здесь несколько, и только один из них — мат.',
        kk: 'Сіз ақ таспен ойнайсыз. Қараларда уәзір бар, сізде жоқ, бірақ мат партияны аяқтайды. Мұнда бірнеше жүріспен шах беруге болады, соның біреуі ғана — мат.',
      },
      accept: ['Rb8#'],
      anyMate: true,
      wrong: [
        {
          move: 'Ra8+',
          text: {
            en: 'That is check, but the rook has left the seventh rank, and the king escapes to f7 or g7.',
            ru: 'Это шах, но ладья ушла с седьмой горизонтали, и король убежит на f7 или g7.',
            kk: 'Бұл — шах, бірақ тура 7-көлденең жолдан кетіп қалды: патша f7 немесе g7 шаршысына қашады.',
          },
        },
        {
          move: 'Rg7+',
          text: {
            en: 'Nothing defends the rook on g7, so the king captures it.',
            ru: 'На g7 ладью никто не защищает, и король её возьмёт.',
            kk: 'Тура g7 шаршысында қорғаусыз қалады: патша оны алады.',
          },
        },
      ],
      hint: {
        en: 'One rook already keeps the king off the seventh rank. It should stay where it is.',
        ru: 'Одна ладья уже не пускает короля на седьмую горизонталь. Пусть она там и стоит.',
        kk: 'Тураларыңыздың бірі патшаны 7-көлденең жолға онсыз да жібермей тұр. Ол орнында тұра берсін.',
      },
      success: {
        en: 'One rook attacks the seventh rank and the other gives check along the eighth, so the king has no square. The black queen can neither capture the rook nor block the check.',
        ru: 'Одна ладья держит под боем седьмую горизонталь, другая объявила шах по восьмой, поэтому королю некуда уйти, а чёрный ферзь не может ни взять ладью, ни закрыть от неё короля.',
        kk: 'Бір тура 7-көлденең жолды шабуылдап тұр, екіншісі 8-көлденең жол бойымен шах берді, сондықтан патшаның кететін жері жоқ. Қара уәзір тураны да ала алмайды, араға да тұра алмайды.',
      },
    },
    {
      type: 'move',
      // Four checks, and every question is needed to sort them: the rook's on d8 is
      // captured, the knight's two let the king out, and the rook's quiet one on h3 mates.
      board: { fen: 'r6k/pp4p1/8/4N3/2B5/3R4/1q3PPP/6K1 w - - 0 1' },
      prompt: {
        en: 'You play White. Give checkmate.',
        ru: 'Вы играете белыми. Поставьте мат.',
        kk: 'Сіз ақ таспен ойнайсыз. Мат қойыңыз.',
      },
      accept: ['Rh3#'],
      anyMate: true,
      wrong: [
        {
          move: 'Rd8+',
          text: {
            en: 'That is check, but the black rook captures your rook.',
            ru: 'Это шах, но чёрная ладья возьмёт вашу.',
            kk: 'Бұл — шах, бірақ тураңызды қара тура алады.',
          },
        },
        {
          move: 'Ng6+',
          text: {
            en: 'That is check, but the king steps to h7.',
            ru: 'Это шах, но король уйдёт на h7.',
            kk: 'Бұл — шах, бірақ патша h7 шаршысына кетеді.',
          },
        },
        {
          move: 'Nf7+',
          text: {
            en: 'On f7 the knight stands in the way of its own bishop, and the king steps to g8 or h7.',
            ru: 'На f7 конь заслонил своего слона, и король уйдёт на g8 или h7.',
            kk: 'Ат f7 шаршысында өз піліңіздің жолын жауып қалды: патша g8 немесе h7 шаршысына кетеді.',
          },
        },
      ],
      hint: {
        en: 'Test every check with the three questions. See which squares around the king are taken from it already.',
        ru: 'Проверьте каждый шах тремя вопросами. Посмотрите, какие поля вокруг короля у него уже отняты.',
        kk: 'Әр шахты үш сұрақпен тексеріңіз. Патшаның айналасындағы қай шаршыларға оның жолы қазірдің өзінде жабық екеніне қараңыз.',
      },
      success: {
        en: "The rook gives check along the h-file and attacks h7, the bishop attacks g8, the king's own pawn stands on g7, and nothing can capture the rook or block the check.",
        ru: 'Ладья объявила шах по вертикали h и держит под боем h7, слон — g8, на g7 стоит чёрная пешка, а взять ладью или закрыться от неё чёрным нечем.',
        kk: 'Тураңыз h тік жолы бойымен шах беріп, h7 шаршысын да шабуылдап тұр. Піл g8 шаршысын шабуылдайды, g7 шаршысында қара сарбаз тұр. Қараларда тураны алатын да, араға қоятын да тас жоқ.',
      },
    },
  ],
};
