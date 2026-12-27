import type { Lesson } from '../schema';

// Its shape: what a double check is (steps 1 and 2), why only the king can answer it
// (3 to 5), what that wins (6), and how it mates (7 and 8).
//
// The positions are made up for this lesson. In every exercise the answer is the only
// good move: `LESSONS=double-check npm run lessons:check` shows what the engine says.
export const lesson: Lesson = {
  id: 'double-check',
  title: { en: 'Double check', ru: 'Двойной шах', kk: 'Қос шах' },
  summary: {
    en: 'Two pieces give check at once. Only a king move answers a double check, and when the king has no square, it is mate.',
    ru: 'Шах сразу от двух фигур. От двойного шаха можно только уйти королём, а если уйти некуда — это мат.',
    kk: 'Екі тас қатар шах береді. Қос шахтан тек патшамен кетіп құтылуға болады, ал патшаның баратын жері болмаса, бұл — мат.',
  },
  puzzleTheme: 'doubleCheck',
  steps: [
    {
      type: 'explain',
      title: { en: 'Two checks at once', ru: 'Два шаха сразу', kk: 'Бірден екі шах' },
      text: {
        en: `In a discovered check one piece moves out of the way, and the piece behind it gives check. Sometimes the piece that moves gives check as well.

The white knight stood on e4, the marked square, in front of its rook, and has jumped to f6. Now the knight attacks the black king, and so does the rook on e1. Two pieces give check at once: this is a **double check**.`,
        ru: `При вскрытом шахе одна фигура уходит с линии, а шах объявляет та, что стояла за ней. Бывает, что шах объявляет и сама отошедшая фигура.

Белый конь стоял на отмеченном поле e4, перед своей ладьёй, и прыгнул на f6. Теперь на чёрного короля нападают и конь, и ладья e1. Шах объявили сразу две фигуры — это **двойной шах**.`,
        kk: `Ашық шахта бір тас орнынан кетеді де, артындағы тас шах береді. Кейде кеткен тастың өзі де шах береді.

Ақ ат белгіленген e4 шаршысында, өз турасының алдында тұрған еді, енді f6 шаршысына секірді. Қазір қара патшаны ат та, e1 турасы да шабуылдап тұр. Екі тас қатар шах берді: бұл — **қос шах**.`,
      },
      board: {
        fen: '4k3/8/5N2/8/8/8/8/4R1K1',
        arrows: [
          ['f6', 'e8'],
          ['e1', 'e8'],
        ],
        squares: ['e4'],
      },
    },
    {
      type: 'select',
      // The knight on e5 points at the king's corner and gives no check: the learner has
      // to follow the lines, not pick the pieces that stand nearest.
      board: { fen: 'r2k1b1r/pp3ppp/1B3n2/4N3/8/8/PP3PPP/R2R2K1' },
      prompt: {
        en: 'The white bishop has just moved from d4 to b6. Select the two white pieces that give check to the black king.',
        ru: 'Белый слон только что пошёл с d4 на b6. Отметьте две белые фигуры, которые объявляют шах чёрному королю.',
        kk: 'Ақ піл жаңа ғана d4 шаршысынан b6 шаршысына жүрді. Қара патшаға шах беріп тұрған екі ақ тасты белгілеңіз.',
      },
      answer: ['b6', 'd1'],
      hint: {
        en: 'One piece gives check along a diagonal, the other along a file. Make sure that nothing stands between them and the king.',
        ru: 'Одна фигура объявляет шах по диагонали, другая — по вертикали. Проверьте, что между ними и королём никто не стоит.',
        kk: 'Бір тас диагональ бойымен, екіншісі тік жол бойымен шах береді. Олар мен патшаның арасында ештеңе жоғын тексеріңіз.',
      },
      success: {
        en: 'The bishop gives check along the diagonal and has opened the d-file for the rook. The knight on e5 attacks d7, next to the king, but not the king itself.',
        ru: 'Слон объявил шах по диагонали и открыл вертикаль d для ладьи, а конь e5 держит под боем поле d7 рядом с королём, но на самого короля не нападает.',
        kk: 'Піл диагональ бойымен шах беріп, тураға d тік жолын ашты. e5 шаршысындағы ат патшаның жанындағы d7 шаршысын шабуылдап тұр, бірақ патшаның өзін шабуылдамайды.',
      },
    },
    {
      type: 'explain',
      title: {
        en: 'Only the king can answer',
        ru: 'Отвечать можно только королём',
        kk: 'Тек патшамен құтылуға болады',
      },
      text: {
        en: `A check can be answered in three ways: capture the checking piece, block the check, or move the king.

Here the first two fail. If the pawn on a7 captured the bishop, the rook would still give check. If the knight went to d7, it would block the rook but not the bishop.

So only a king move answers a double check, here to a marked square. If the king has no square, it is checkmate, and that happens often.`,
        ru: `От шаха есть три защиты: взять фигуру, которая его объявила, закрыться от шаха или уйти королём.

Первые две здесь не помогают. Если бы пешка a7 взяла слона, остался бы шах от ладьи. Если бы конь встал на d7, он закрыл бы короля от ладьи, но не от слона.

Значит, на двойной шах отвечают только ходом короля — здесь на одно из отмеченных полей. А если уйти королю некуда, это мат, и так бывает часто.`,
        kk: `Шахтан үш жолмен құтылуға болады: шах берген тасты алу, араға тас қою немесе патшамен кету.

Мұнда алғашқы екеуі көмектеспейді. a7 сарбазы пілді алса, тураның шахы қалады. Ат d7 шаршысына барса, тураның жолын бөгейді, бірақ пілдің жолы ашық қалады.

Сондықтан қос шахтан тек патшамен кетеді: мұнда ол белгіленген шаршылардың біріне барады. Патшаның баратын жері болмаса, бұл — мат, ал ондай жиі болады.`,
      },
      board: {
        fen: 'r2k1b1r/pp3ppp/1B3n2/4N3/8/8/PP3PPP/R2R2K1',
        arrows: [
          ['b6', 'd8'],
          ['d1', 'd8'],
        ],
        squares: ['c8', 'e8', 'e7'],
      },
    },
    {
      type: 'select',
      // Both checking pieces are attacked (the bishop by the rook, the knight by the
      // pawn), and still only the king may move: Ke5 and Ke7 are Black's only legal moves.
      board: { fen: '1r6/p6p/4kp2/6p1/4PN2/1B4P1/7P/3R2K1' },
      prompt: {
        en: 'The white knight has just moved from d5 to f4: double check. Select every square the black king can move to.',
        ru: 'Белый конь только что пошёл с d5 на f4 — двойной шах. Отметьте все поля, на которые может уйти чёрный король.',
        kk: 'Ақ ат жаңа ғана d5 шаршысынан f4 шаршысына жүрді: бұл — қос шах. Қара патша бара алатын барлық шаршыны белгілеңіз.',
      },
      answer: ['e5', 'e7'],
      hint: {
        en: 'Both checking pieces are attacked, but neither may be captured: only the king can move. Check the eight squares around it one by one.',
        ru: 'Обе фигуры, объявившие шах, стоят под боем, но взять их нельзя: ходить может только король. Проверьте по очереди все восемь полей вокруг него.',
        kk: 'Шах берген екі тас та шабуыл астында, бірақ ешқайсысын алуға болмайды: тек патша жүре алады. Оның айналасындағы сегіз шаршыны бір-бірлеп тексеріңіз.',
      },
      success: {
        en: 'The bishop attacks d5 and, behind the king, f7; the white rook attacks d6 and d7, the white pawn attacks f5, and a black pawn stands on f6, so only e5 and e7 are left.',
        ru: 'Слон держит под боем d5 и, за спиной короля, f7; ладья — d6 и d7; белая пешка — f5; на f6 стоит чёрная пешка, поэтому остаются только e5 и e7.',
        kk: 'Піл d5 шаршысын және патшаның артындағы f7 шаршысын, ақ тура d6 және d7 шаршыларын, ақ сарбаз f5 шаршысын шабуылдап тұр. f6 шаршысында қара сарбаз тұр, сондықтан e5 және e7 шаршылары ғана қалады.',
      },
    },
    {
      type: 'move',
      // Black is a rook down before the capture and level after it. Black's rook attacks
      // the rook on f8 as well, and may not take it: that is the point of the step.
      board: { fen: 'r4Rk1/pp4p1/2p4p/8/8/1BN5/PP4PP/6K1 b - - 0 1', orientation: 'black' },
      prompt: {
        en: "You play Black. White's rook has just captured on f8 with double check. Find the best answer.",
        ru: 'Вы играете чёрными. Белая ладья только что взяла на f8 с двойным шахом. Найдите лучший ответ.',
        kk: 'Сіз қара таспен ойнайсыз. Ақ тура жаңа ғана f8 шаршысындағы тасты алып, қос шах берді. Үздік жауапты табыңыз.',
      },
      accept: ['Kxf8'],
      wrong: [
        {
          move: 'Kh7',
          text: {
            en: 'The king has escaped both checks, but now the white rook captures your rook on a8.',
            ru: 'Король ушёл от обоих шахов, но теперь белая ладья возьмёт вашу ладью на a8.',
            kk: 'Патша екі шахтан да құтылды, бірақ енді ақ тура сіздің a8 тураңызды алады.',
          },
        },
      ],
      hint: {
        en: 'Your rook attacks the white rook, but it may not capture: the bishop would still give check. Only the king can move. What stands next to it?',
        ru: 'Ваша ладья нападает на белую, но взять её не может: останется шах от слона. Ходить можно только королём. Посмотрите, что стоит с ним рядом.',
        kk: 'Тураңыз ақ тураны шабуылдап тұр, бірақ оны алуға болмайды: пілдің шахы қалады. Тек патша жүре алады. Оның жанында қай тас тұр?',
      },
      success: {
        en: "A king move can be a capture too: nothing defended the rook on f8, and by capturing it the king also left the bishop's diagonal.",
        ru: 'Ход короля может быть и взятием: ладью f8 никто не защищал, и, взяв её, король заодно ушёл с диагонали слона.',
        kk: 'Патша жүргенде тас та ала алады: f8 шаршысындағы ақ тураны ешбір тас қорғамады, ал оны алған патша піл тұрған диагональдан да кетті.',
      },
    },
    {
      type: 'move',
      // White is a queen down for a knight before the move and level after it. Only d6
      // attacks the queen, and there the knight stands where the rook on d8 could take it.
      board: { fen: '2krq3/pp3ppp/8/8/2N5/8/PP3PPP/2R3K1 w - - 0 1' },
      prompt: {
        en: 'You play White. Win the black queen.',
        ru: 'Вы играете белыми. Выиграйте чёрного ферзя.',
        kk: 'Сіз ақ таспен ойнайсыз. Қара уәзірді ұтыңыз.',
      },
      accept: ['Nd6+'],
      wrong: [
        {
          move: 'Nb6+',
          text: {
            en: 'This is a double check too, but from b6 the knight does not attack the queen.',
            ru: 'Это тоже двойной шах, но с b6 конь не нападает на ферзя.',
            kk: 'Бұл да — қос шах, бірақ ат b6 шаршысынан уәзірді шабуылдамайды.',
          },
        },
      ],
      hint: {
        en: 'A double check can be answered only by a king move. So the knight can give check even from a square that a black piece attacks.',
        ru: 'На двойной шах можно ответить только ходом короля. Значит, конь может объявить шах даже с поля, которое находится под боем чёрной фигуры.',
        kk: 'Қос шахтан тек патшамен кетіп құтылуға болады. Демек, ат қара тас шабуылдап тұрған шаршыдан да шах бере алады.',
      },
      success: {
        en: "The knight attacks the queen and gives double check together with the rook. So Black's rook may not capture the knight: the king has to move, and the knight captures the queen.",
        ru: 'Конь напал на ферзя и вместе с ладьёй c1 объявил двойной шах: взять коня ладьёй чёрные не могут, королю придётся уйти, и конь возьмёт ферзя.',
        kk: 'Ат уәзірді шабуылдап, c1 турасымен бірге қос шах берді. Сондықтан қара тура атты ала алмайды: патша кетуге мәжбүр, сонда ат уәзірді алады.',
      },
    },
    {
      type: 'move',
      // The knight has two double checks. From f6 it shuts the diagonal of its own
      // bishop, and the king gets out to h8.
      board: { fen: '5rk1/ppp2p1p/4q3/8/6N1/8/PBP2P1P/6RK w - - 0 1' },
      prompt: {
        en: 'You play White. Give checkmate in one move.',
        ru: 'Вы играете белыми. Поставьте мат в один ход.',
        kk: 'Сіз ақ таспен ойнайсыз. Бір жүрісте мат қойыңыз.',
      },
      accept: ['Nh6#'],
      anyMate: true,
      wrong: [
        {
          move: 'Nf6+',
          text: {
            en: 'This is a double check, but the knight blocks the diagonal of its own bishop, and the king escapes to h8.',
            ru: 'Это двойной шах, но конь закрыл диагональ собственному слону, и король уходит на h8.',
            kk: 'Бұл — қос шах, бірақ ат өз пілінің диагоналін жауып қалды, сондықтан патша h8 шаршысына қашады.',
          },
        },
        {
          move: 'Ne5+',
          text: {
            en: 'This wins the queen, but there is a checkmate in one move.',
            ru: 'Так вы выиграете ферзя, но здесь есть мат в один ход.',
            kk: 'Бұлай уәзірді ұтасыз, бірақ мұнда бір жүрісте мат бар.',
          },
        },
      ],
      hint: {
        en: 'After a double check only the king can move. Find the double check that leaves it no square.',
        ru: 'После двойного шаха ходить может только король. Найдите такой двойной шах, после которого ему некуда уйти.',
        kk: 'Қос шахтан кейін тек патша жүре алады. Оған бірде-бір шаршы қалдырмайтын қос шахты табыңыз.',
      },
      success: {
        en: 'The black queen could capture the knight or block the rook, but not both at once, and the king has nowhere to go: the bishop on b2 attacks g7 and h8.',
        ru: 'Ферзь мог бы взять коня или закрыть короля от ладьи, но не то и другое сразу, а уйти королю некуда: слон b2 держит под боем поля g7 и h8.',
        kk: 'Қара уәзір атты ала алар еді немесе тураның жолын бөгей алар еді, бірақ екеуін бірден істей алмайды. Патшаның да баратын жері жоқ: g7 және h8 шаршыларын b2 пілі шабуылдап тұр.',
      },
    },
    {
      type: 'line',
      // Of the bishop's nine checks only Bb5+ is a double check. After it Kf8 is Black's
      // only legal move, and Re8 is the only mate.
      board: { fen: 'rnb1k1nr/1pp2ppp/p7/6B1/8/8/PPP1BPPP/R3R1K1 w - - 0 1' },
      prompt: {
        en: 'You play White. Give checkmate in two moves.',
        ru: 'Вы играете белыми. Поставьте мат в два хода.',
        kk: 'Сіз ақ таспен ойнайсыз. Екі жүрісте мат қойыңыз.',
      },
      moves: ['Bb5+', 'Kf8', 'Re8#'],
      hint: {
        en: 'Start with a double check: the king will have only one square. Then look for the mate.',
        ru: 'Начните с двойного шаха: у короля останется одно поле. Потом ищите мат.',
        kk: 'Қос шахтан бастаңыз: патшаға бір ғана шаршы қалады. Содан кейін мат іздеңіз.',
      },
      success: {
        en: 'Because of the double check, the pawn on a6 could not capture the bishop, and the king had to go to f8. Then the rook, defended by the bishop, gave checkmate on e8.',
        ru: 'Из-за двойного шаха пешка a6 не могла взять слона, королю пришлось уйти на f8, и ладья под защитой слона поставила мат на e8.',
        kk: 'Қос шах болғандықтан, a6 сарбазы пілді ала алмады, патша f8 шаршысына кетуге мәжбүр болды. Содан кейін піл қорғап тұрған тура e8 шаршысында мат қойды.',
      },
    },
  ],
};
