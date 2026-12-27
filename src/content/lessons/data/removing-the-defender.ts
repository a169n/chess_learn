import type { Lesson } from '../schema';

// Its shape: the three ways to remove a defender, each explained on a picture and then
// practised. Capture it (steps 1 to 3), chase it away (4 and 5), lure it away (6 to 8),
// and a last exercise in which the defender guards a mating square (9).
//
// The positions are made up for this lesson. In the exercises that win material the
// learner is behind before the answer and about level after it, so that no other move
// comes close: `LESSONS=removing-the-defender npm run lessons:check` shows the engine's view.
export const lesson: Lesson = {
  id: 'removing-the-defender',
  title: { en: 'Removing the defender', ru: 'Уничтожение защиты', kk: 'Қорғаушыны жою' },
  summary: {
    en: 'One piece guards another? Capture the guard, chase it away or lure it away, and then capture what it defended.',
    ru: 'Одна фигура защищает другую? Возьмите защитника, прогоните или отвлеките его — и заберите то, что он охранял.',
    kk: 'Бір тас екіншісін қорғап тұр ма? Қорғаушыны алыңыз, қуып жіберіңіз немесе алаңдатыңыз, содан кейін ол қорғаған тасты алыңыз.',
  },
  puzzleTheme: 'capturingDefender',
  steps: [
    {
      type: 'explain',
      title: { en: 'Capture the defender', ru: 'Взять защитника', kk: 'Қорғаушыны алу' },
      text: {
        en: `The white rook attacks the bishop on e5, but the knight on c6 defends it: if the rook captured the bishop, the knight would capture the rook, and a rook is worth more.

So White captures the knight first: Bxc6. If Black captures in return, bxc6, nothing defends the bishop any more: Rxe5. If Black saves the bishop, White has won the knight.

This is called **removing the defender**.`,
        ru: `Белая ладья нападает на слона e5, но его защищает конь c6: если ладья возьмёт слона, конь возьмёт ладью, а ладья дороже.

Поэтому белые сначала берут коня: С:c6. Если чёрные возьмут в ответ, b:c6, слона уже никто не защищает: Л:e5. Если чёрные уведут слона, белые выиграли коня.

Этот приём называется **уничтожение защиты**.`,
        kk: `Ақ тура e5 пілін шабуылдап тұр, бірақ пілді c6 шаршысындағы ат қорғайды: тура пілді алса, ат тураны алады, ал тура пілден қымбат.

Сондықтан ақтар алдымен атты алады: С:c6. Қаралар b:c6 жүрісімен жауап берсе, пілді енді ешбір тас қорғамайды: Л:e5. Қаралар пілін алып кетсе, ақтар атты ұтқан болады.

Бұл тәсіл **қорғаушыны жою** деп аталады.`,
      },
      board: {
        fen: 'r5k1/pp3ppp/2n5/1B2b3/8/8/PP2RPPP/6K1',
        arrows: [
          ['e2', 'e5'],
          ['c6', 'e5'],
        ],
      },
    },
    {
      type: 'select',
      board: { fen: 'r5k1/pp3ppp/5n2/3b4/4N3/8/PP3PPP/3R2K1' },
      prompt: {
        en: 'The white rook attacks the bishop on d5. Select the black piece that defends it.',
        ru: 'Белая ладья нападает на слона d5. Отметьте чёрную фигуру, которая его защищает.',
        kk: 'Ақ тура d5 пілін шабуылдап тұр. Пілді қорғап тұрған қара тасты белгілеңіз.',
      },
      answer: ['f6'],
      hint: {
        en: 'Suppose the rook captures the bishop. Which black piece can capture the rook?',
        ru: 'Какая чёрная фигура сможет взять на d5, если ладья возьмёт слона?',
        kk: 'Тура пілді алды делік. Сонда қай қара тас тураны ала алады?',
      },
      success: {
        en: 'The knight on f6 is the only defender: without it, the rook could simply capture the bishop.',
        ru: 'Конь f6 — единственный защитник: не будь его, ладья просто взяла бы слона.',
        kk: 'Жалғыз қорғаушы — f6 шаршысындағы ат: ол болмаса, тура пілді ала салар еді.',
      },
    },
    {
      type: 'line',
      // The board of the step before. White is a bishop down and level after the line.
      // The capture is a check, so Black has no time to save the bishop: gxf6 is the
      // engine's reply as well.
      board: { fen: 'r5k1/pp3ppp/5n2/3b4/4N3/8/PP3PPP/3R2K1 w - - 0 1' },
      prompt: {
        en: 'The same position, and you play White. Remove the defender and win the bishop.',
        ru: 'Та же позиция, вы играете белыми. Уничтожьте защитника и выиграйте слона.',
        kk: 'Позиция сол күйінде, сіз ақ таспен ойнайсыз. Қорғаушыны жойып, пілді ұтыңыз.',
      },
      moves: ['Nxf6+', 'gxf6', 'Rxd5'],
      hint: {
        en: 'The defender is the knight on f6. Which of your pieces can capture it?',
        ru: 'Защитник — конь f6. Какая из ваших фигур может его взять?',
        kk: 'Қорғаушы — f6 шаршысындағы ат. Оны қай тасыңыз ала алады?',
      },
      success: {
        en: 'Your knight captured the defender with check, so Black had no time to save the bishop, and after gxf6 nothing defended it.',
        ru: 'Ваш конь взял защитника с шахом, поэтому увести слона чёрные не успели, а после g:f6 его уже никто не защищал.',
        kk: 'Ақ атыңыз қорғаушыны алып, шах берді, сондықтан қаралар пілін құтқарып үлгермеді, ал g:f6 жүрісінен кейін оны ешбір тас қорғамады.',
      },
    },
    {
      type: 'explain',
      title: { en: 'Chase it away', ru: 'Прогнать защитника', kk: 'Қорғаушыны қуып жіберу' },
      text: {
        en: `The white rook attacks the knight on d5, and the knight on b6 defends it. White cannot capture the defender, but a pawn can attack it: a5.

If the knight on b6 moves away, it no longer defends d5, and the rook captures: Rxd5. If the other knight moves away, the pawn captures on b6. Either way White wins a knight.

A defender that cannot be captured can often be chased away, best of all by a pawn.`,
        ru: `Белая ладья нападает на коня d5, а его защищает конь b6. Взять защитника белым нечем, зато на него может напасть пешка: a5.

Если конь b6 уйдёт, он больше не защитит d5, и ладья возьмёт: Л:d5. Если уйдёт другой конь, пешка возьмёт на b6. В любом случае белые выигрывают коня.

Защитника, которого нельзя взять, часто можно прогнать — лучше всего пешкой.`,
        kk: `Ақ тура d5 шаршысындағы атты шабуылдап тұр, ал оны b6 шаршысындағы ат қорғайды. Ақтар қорғаушыны ала алмайды, бірақ оған сарбазбен шабуыл жасай алады: a5.

b6 шаршысындағы ат кетсе, d5 шаршысы қорғаусыз қалады да, тура ондағы атты алады: Л:d5. Екінші ат кетсе, сарбаз b6 шаршысындағы атты алады. Қалай болғанда да, ақтар бір ат ұтады.

Алуға болмайтын қорғаушыны көбіне қуып жіберуге болады, ең жақсысы — сарбазбен.`,
      },
      board: {
        fen: 'r5k1/p4ppp/1n6/3n4/P7/8/1P3PPP/3R1BK1',
        arrows: [
          ['d1', 'd5'],
          ['b6', 'd5'],
        ],
      },
    },
    {
      type: 'move',
      // White is a knight down for a pawn and level after the move. The bishop on d4
      // stands on a dark square and the rook on a light one, so the bishop cannot hit
      // back at the rook; whatever Black plays, a piece goes for the pawn.
      board: { fen: 'r5k1/pp3ppp/2n5/8/1PPb4/8/P3BPPP/3R2K1 w - - 0 1' },
      prompt: {
        en: 'You play White. Win a piece.',
        ru: 'Вы играете белыми. Выиграйте фигуру.',
        kk: 'Сіз ақ таспен ойнайсыз. Қарсыластың бір тасын ұтыңыз.',
      },
      accept: ['b5'],
      wrong: [
        {
          move: 'Rxd4',
          text: {
            en: 'The knight captures the rook, and you have given a rook for a bishop: deal with the knight first.',
            ru: 'Конь возьмёт в ответ, и вы отдадите ладью за слона: сначала разберитесь с конём.',
            kk: 'Ат тураны алады, сөйтіп сіз піл үшін турадан айырыласыз: алдымен қорғаушы аттан құтылыңыз.',
          },
        },
        {
          move: 'Bf3',
          text: {
            en: 'The bishop attacks the knight, but the knight need not move: Black has time to defend the bishop on d4 again with the rook.',
            ru: 'Слон напал на коня, но уходить коню не обязательно: чёрные успеют ещё раз защитить слона d4 ладьёй.',
            kk: 'Піл атты шабуылдады, бірақ аттың кетуі міндетті емес: қаралар d4 пілін турамен қосымша қорғап үлгереді.',
          },
        },
      ],
      hint: {
        en: 'The bishop on d4 has one defender. You cannot capture that defender, but something cheap can attack it.',
        ru: 'У слона d4 один защитник. Взять этого защитника нечем, но на него можно напасть чем-нибудь недорогим.',
        kk: 'd4 пілінің бір ғана қорғаушысы бар. Оны ала алмайсыз, бірақ оған арзан таспен шабуыл жасауға болады.',
      },
      success: {
        en: 'The pawn attacks the knight, and wherever the knight goes it no longer defends the bishop, so Black must lose one of the two.',
        ru: 'Пешка напала на коня, а куда бы он ни ушёл, слона он больше не защитит, поэтому одну из двух фигур чёрные потеряют.',
        kk: 'Сарбаз атты шабуылдап тұр. Ат қайда кетсе де, пілді енді қорғай алмайды, сондықтан қаралар екеуінің бірінен айырылады.',
      },
    },
    {
      type: 'explain',
      title: { en: 'Lure it away', ru: 'Отвлечь защитника', kk: 'Қорғаушыны алаңдату' },
      text: {
        en: `The white queen attacks the black queen, whose only defender is the king. A king cannot be captured, but it can be lured away.

White gives up the bishop with check: Bxf7+. The king has no other move, so it must capture the bishop and step away from the queen. Now nothing defends the queen: Qxd8.

Luring a defender away from what it guards is called **deflection**.`,
        ru: `Белый ферзь нападает на чёрного, которого защищает только король. Короля взять нельзя, зато его можно отвлечь.

Белые отдают слона с шахом: С:f7+. Другого хода у короля нет: он вынужден взять слона и отойти от ферзя. Теперь ферзя никто не защищает: Ф:d8.

Заставить защитника бросить то, что он охраняет, — это **отвлечение**.`,
        kk: `Ақ уәзір қара уәзірді шабуылдап тұр, ал оны патша ғана қорғайды. Патшаны алуға болмайды, бірақ оны алаңдатуға болады.

Ақтар шах беріп, пілін құрбан етеді: С:f7+. Патшаның басқа жүрісі жоқ: ол пілді алып, уәзірінен алыстауға мәжбүр. Енді уәзірді ешбір тас қорғамайды: Ф:d8.

Қорғаушыны өзі қорғап тұрған тастан алыстату **алаңдату** деп аталады.`,
      },
      board: {
        fen: 'rnbqkb1r/ppp1nppp/8/8/2B5/8/PPP2PPP/RNBQK1NR',
        arrows: [
          ['d1', 'd8'],
          ['e8', 'd8'],
        ],
      },
    },
    {
      type: 'line',
      // White is a rook down and level after the line (a queen against two rooks).
      // Kxh8 is Black's only legal move.
      board: { fen: '5qk1/prr2pp1/8/8/8/Q7/PP3PP1/6KR w - - 0 1' },
      prompt: {
        en: 'You play White. Win the black queen.',
        ru: 'Вы играете белыми. Выиграйте чёрного ферзя.',
        kk: 'Сіз ақ таспен ойнайсыз. Қара уәзірді ұтыңыз.',
      },
      moves: ['Rh8+', 'Kxh8', 'Qxf8+'],
      hint: {
        en: 'Your queen attacks the black queen, whose only defender is the king. Lure the king away.',
        ru: 'Ваш ферзь нападает на чёрного, которого защищает только король. Отвлеките короля.',
        kk: 'Уәзіріңіз қара уәзірді шабуылдап тұр, ал оны патша ғана қорғайды. Патшаны алаңдатыңыз.',
      },
      success: {
        en: "Capturing the rook was the king's only move, and it left the queen without a defender.",
        ru: 'Король был вынужден взять ладью, других ходов у него не было, и ферзь остался без защиты.',
        kk: 'Патшаның тураны алудан басқа жүрісі болмады, сондықтан уәзір қорғаусыз қалды.',
      },
    },
    {
      type: 'line',
      // The same idea for Black, with a rook as the defender. Black is a rook down and
      // level after the line. Rxe1 is White's only legal move: the rook on a1 is shut
      // off by the rook on d1.
      board: { fen: '4r1k1/pp3pp1/5q1p/8/3Q4/8/PP3PPP/R2R2K1 b - - 0 1', orientation: 'black' },
      prompt: {
        en: 'You play Black. Win the white queen.',
        ru: 'Вы играете чёрными. Выиграйте белого ферзя.',
        kk: 'Сіз қара таспен ойнайсыз. Ақ уәзірді ұтыңыз.',
      },
      moves: ['Re1+', 'Rxe1', 'Qxd4'],
      hint: {
        en: 'The white queen is defended by one rook. Which check can only that rook answer?',
        ru: 'Белого ферзя защищает одна ладья. На какой шах может ответить только она?',
        kk: 'Ақ уәзірді бір тура қорғап тұр. Қай шахқа сол тура ғана жауап бере алады?',
      },
      success: {
        en: 'Only the rook on d1 could answer your check, and by capturing on e1 it left the queen without a defender.',
        ru: 'На ваш шах могла ответить только ладья d1, но, взяв на e1, она оставила ферзя без защиты.',
        kk: 'Сіздің шахыңызға d1 турасы ғана жауап бере алды, бірақ ол e1 шаршысындағы тураны алып, уәзірін қорғаусыз қалдырды.',
      },
    },
    {
      type: 'line',
      // The knight on e8 is the only guard of g7. Qxe8 is Black's only legal move, and
      // no other first move mates.
      board: { fen: '4n1k1/pp3p1p/6pQ/1q6/8/8/PBr2PPP/4R1K1 w - - 0 1' },
      prompt: {
        en: 'You play White. Give checkmate in two moves.',
        ru: 'Вы играете белыми. Поставьте мат в два хода.',
        kk: 'Сіз ақ таспен ойнайсыз. Екі жүрісте мат қойыңыз.',
      },
      moves: ['Rxe8+', 'Qxe8', 'Qg7#'],
      hint: {
        en: 'Your queen and bishop both aim at g7, next to the black king. Which black piece could capture the queen there?',
        ru: 'Ваши ферзь и слон вместе нацелены на поле g7 рядом с чёрным королём. Какая чёрная фигура может взять там ферзя?',
        kk: 'Уәзіріңіз бен піліңіз қара патшаның жанындағы g7 шаршысын көздеп тұр. Ол жерде уәзірді қай қара тас ала алады?',
      },
      success: {
        en: 'Your rook captured the only piece that stopped the mate on g7, and the king cannot capture a queen that the bishop defends.',
        ru: 'Ладья взяла единственную фигуру, которая мешала мату на g7, а ферзя под защитой слона король взять не может.',
        kk: 'Тураңыз g7 шаршысындағы матқа кедергі болып тұрған жалғыз тасты алды, ал піл қорғап тұрған уәзірді патша ала алмайды.',
      },
    },
  ],
};
