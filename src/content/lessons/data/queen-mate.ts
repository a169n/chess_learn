import type { Lesson } from '../schema';

// King and queen against a lone king.
//
// Its shape: what the mate looks like (steps 1 and 2), how the queen shuts the king in
// from a knight's move away and follows it (3 to 6), where to stop so that it is not
// stalemate, and the king's part (7 and 8), and all of it in one line (9).
//
// With a queen up every move wins, so "the best move" is the one that mates soonest.
// Every move and line step stands on a position in which exactly one move does that:
// each was looked up in a table of all positions of these three pieces, and the engine
// report agrees move for move. Steps 5, 6 and 8 follow one corner of the board, step 9
// asks for the whole plan in another.
export const lesson: Lesson = {
  id: 'queen-mate',
  title: { en: 'King and queen mate', ru: 'Мат ферзём', kk: 'Уәзірмен мат' },
  summary: {
    en: 'Shut the lone king in with the queen, bring your own king and give mate on the edge. The one trap on the way is stalemate.',
    ru: 'Ферзь запирает одинокого короля, ваш король подходит на помощь, и вы ставите мат на краю доски. Единственная ловушка на пути — пат.',
    kk: 'Уәзір жалғыз патшаны қамайды, патшаңыз көмекке келеді, мат тақтаның шетінде қойылады. Жолдағы жалғыз тұзақ — пат.',
  },
  steps: [
    {
      type: 'explain',
      title: { en: 'The plan', ru: 'План', kk: 'Жоспар' },
      text: {
        en: `If you play with care, a king and a queen always win against a lone king. But the queen cannot give mate alone: your king has to help. And mate is possible only on the edge, where the enemy king has fewer squares.

The plan: shut the king in with the queen and drive it to the edge, bring your own king, give mate.

This is what you are aiming for: the queen stands right in front of the black king, defended by your own king.`,
        ru: `Король с ферзём выигрывают у одинокого короля, если играть внимательно. Но один ферзь мат не поставит: ему должен помочь ваш король. И мат возможен только на краю доски, где у чужого короля меньше полей.

План такой: запереть чужого короля ферзём и оттеснить на край, подвести своего короля, поставить мат.

На доске — позиция, к которой нужно стремиться. Ферзь стоит вплотную к чёрному королю под защитой вашего.`,
        kk: `Мұқият ойнасаңыз, патша мен уәзір жалғыз патшаны әрдайым жеңеді. Бірақ уәзір жалғыз өзі мат қоя алмайды: оған патшаңыз көмектесуі керек. Мат тек тақтаның шетінде қойылады, өйткені онда қарсылас патшасының жүретін шаршысы аз.

Жоспар мынадай: қарсылас патшасын уәзірмен қамап, шетке ығыстыру, өз патшаңызды жақындату, сосын мат қою.

Тақтада — осы жоспардың соңы: уәзір қара патшаның дәл алдында тұр, оны өз патшаңыз қорғап тұр.`,
      },
      board: { fen: '3k4/3Q4/3K4/8/8/8/8/8' },
    },
    {
      type: 'select',
      // Two mates, one of each kind: next to the king on a defended square, and along
      // the edge. (Qh3+ loses the queen, and Qf5 would be stalemate.)
      board: { fen: '2Q5/8/8/8/5K1k/8/8/8' },
      prompt: {
        en: 'The black king is on the edge, and your king stands opposite it. Select every square on which the queen gives checkmate.',
        ru: 'Чёрный король стоит на краю доски, ваш король — напротив него. Отметьте все поля, с которых ферзь ставит мат.',
        kk: 'Қара патша тақтаның шетінде, ал патшаңыз оның қарсысында тұр. Уәзір қай шаршылардан мат қоя алады? Бәрін белгілеңіз.',
      },
      answer: ['g4', 'h8'],
      hint: {
        en: 'One mate is right next to the king, on a square your king defends. The other is a check along the edge.',
        ru: 'Один мат — вплотную к королю, с поля, которое защищает ваш король. Другой — шах вдоль края доски.',
        kk: 'Бір мат — патшаның дәл қасынан, патшаңыз қорғап тұрған шаршыдан. Екіншісі — тақтаның шетімен берілетін шах.',
      },
      success: {
        en: 'On g4 the queen stands next to the king, defended by your king, and from h8 it gives check along the edge while your king guards g3, g4 and g5.',
        ru: 'На g4 ферзь стоит вплотную к чёрному королю под защитой вашего, а с h8 объявляет шах вдоль края доски, и поля g3, g4 и g5 охраняет ваш король.',
        kk: 'Уәзір g4 шаршысында қара патшаның дәл қасында тұрады, оны патшаңыз қорғайды. Ал h8 шаршысынан ол тақтаның шетімен шах береді, бұл кезде g3, g4 және g5 шаршыларын патшаңыз бақылап тұрады.',
      },
    },
    {
      type: 'explain',
      title: {
        en: "A knight's move away",
        ru: 'На расстоянии хода коня',
        kk: 'Ат жүрісіндей қашықтық',
      },
      text: {
        en: `First shut the king in. Put the queen a **knight's move** away from it: on a square that a knight standing in the king's place could jump to.

From there the queen takes away most of the squares around the king, and the king cannot attack it. The queen's rank and file are two walls that the king cannot cross. Here they are the fourth rank and the f-file: the black king is shut in a box, the top left part of the board.`,
        ru: `Сначала заприте короля. Поставьте ферзя на расстоянии **хода коня** от него: на поле, куда мог бы прыгнуть конь, стоящий на месте короля.

Оттуда ферзь отнимает у короля большую часть соседних полей, а король не может на него напасть. Горизонталь и вертикаль ферзя — две стены, через которые королю не перейти. Здесь это четвёртая горизонталь и вертикаль f: чёрный король заперт в прямоугольнике, в левой верхней части доски.`,
        kk: `Алдымен патшаны қамаңыз. Уәзірді одан **ат жүрісіндей қашықтыққа** қойыңыз: патшаның орнында ат тұрса, сол ат секіре алатын шаршыға.

Уәзір ол жерден патшаның айналасындағы шаршылардың көбін тартып алады, ал патша оған шабуыл жасай алмайды. Уәзір тұрған көлденең жол мен тік жол — патша өте алмайтын екі қабырға. Мұнда олар — 4-көлденең жол мен f тік жолы: қара патша тақтаның сол жақ жоғарғы бөлігіндегі төртбұрышқа қамалды.`,
      },
      board: {
        fen: '8/8/8/3k4/5Q2/8/8/7K',
        arrows: [
          ['f4', 'f8'],
          ['f4', 'a4'],
        ],
      },
    },
    {
      type: 'select',
      board: { fen: '8/8/5k2/3Q4/8/8/1K6/8' },
      prompt: {
        en: "The queen is a knight's move away from the black king. Select every square the king can move to.",
        ru: 'Ферзь стоит на расстоянии хода коня от чёрного короля. Отметьте все поля, на которые может пойти король.',
        kk: 'Уәзір қара патшадан ат жүрісіндей қашықтықта тұр. Патша жүре алатын барлық шаршыны белгілеңіз.',
      },
      answer: ['e7', 'g7', 'g6'],
      hint: {
        en: "The king may not step onto a square the queen attacks. Check the queen's rank, its file and both of its diagonals.",
        ru: 'Король не может встать на поле под боем ферзя. Проверьте горизонталь, вертикаль и обе диагонали ферзя.',
        kk: 'Патша уәзір шабуылдап тұрған шаршыға баса алмайды. Уәзір тұрған көлденең жолды, тік жолды және екі диагональды тексеріңіз.',
      },
      success: {
        en: 'Only three squares are left, and every one of them is nearer to the edge than f6: the king can only step back.',
        ru: 'Осталось всего три поля, и каждое из них ближе к краю доски, чем f6: король может только отступать.',
        kk: 'Үш-ақ шаршы қалды, үшеуі де тақтаның шетіне f6 шаршысынан гөрі жақынырақ: патша тек шегіне алады.',
      },
    },
    {
      type: 'move',
      // Qd5 is the one square a knight's move from c7 that the queen can reach, and the
      // one move that mates in six; every other move takes seven or more.
      board: { fen: '8/2k5/8/8/8/4K3/8/3Q4 w - - 0 1' },
      prompt: {
        en: "Shut the black king in: put your queen a knight's move away from it.",
        ru: 'Заприте чёрного короля: поставьте ферзя на расстоянии хода коня от него.',
        kk: 'Қара патшаны қамаңыз: уәзірді одан ат жүрісіндей қашықтыққа қойыңыз.',
      },
      accept: ['Qd5'],
      wrong: [
        {
          move: 'Qd7+',
          text: {
            en: 'The king simply captures the queen: on d7 it stands next to the king, undefended.',
            ru: 'Король просто возьмёт ферзя: на d7 он стоит рядом с королём, и его никто не защищает.',
            kk: 'Патша уәзірді ала салады: d7 шаршысы патшаның дәл қасында, ал уәзірді онда ешкім қорғамайды.',
          },
        },
        {
          move: 'Qc2+',
          text: {
            en: 'A check does not shut the king in: the king steps aside and is as free as before.',
            ru: 'Шах короля не запирает: он отойдёт в сторону и останется на свободе.',
            kk: 'Шах патшаны қамамайды: ол басқа шаршыға шығып кетеді де, бұрынғыдай еркін жүре береді.',
          },
        },
      ],
      hint: {
        en: 'Picture a knight on c7. Which of the squares it could jump to can your queen reach?',
        ru: 'Представьте на c7 коня. На какое из полей, куда он мог бы прыгнуть, может попасть ваш ферзь?',
        kk: 'Патша тұрған c7 шаршысында ат тұр деп елестетіңіз. Сол ат секіре алатын шаршылардың қайсысына уәзіріңіз бара алады?',
      },
      success: {
        en: 'From d5 the queen holds the d-file and the fifth rank, so the king is left with a small box in the corner: three files wide and three ranks deep.',
        ru: 'С d5 ферзь держит вертикаль d и пятую горизонталь, и королю остаётся маленький квадрат в углу: три вертикали на три горизонтали.',
        kk: 'Уәзір d5 шаршысынан d тік жолын және 5-көлденең жолды бақылап тұр. Патшаға бұрыштағы шағын төртбұрыш қана қалды: үш тік жол мен үш көлденең жол.',
      },
    },
    {
      type: 'move',
      // The queen on c5 is a knight's move from b7 and from a6 alike. Qb4 repeats the
      // king's step and is the one move that mates in four. Qc7 is a knight's move away
      // as well, from the side that lets the king out.
      board: { fen: '8/8/k7/2Q5/4K3/8/8/8 w - - 0 1' },
      prompt: {
        en: "The black king has moved from b7 to a6. Follow it with the queen: leave it even less room, and stay a knight's move away.",
        ru: 'Чёрный король перешёл с b7 на a6. Следуйте за ним ферзём: оставьте ему ещё меньше места, но держитесь на расстоянии хода коня.',
        kk: 'Қара патша b7 шаршысынан a6 шаршысына жүрді. Уәзірмен соңынан еріңіз: патшаға бұдан да аз орын қалдырыңыз, бірақ ат жүрісіндей қашықтықты сақтаңыз.',
      },
      accept: ['Qb4'],
      wrong: [
        {
          move: 'Qc7',
          text: {
            en: "That is a knight's move away too, but from the wrong side: the king runs out to b5 and is free.",
            ru: 'Ферзь и здесь на расстоянии хода коня, но не с той стороны: король убежит на b5 и вырвется на свободу.',
            kk: 'Бұл да ат жүрісіндей қашықтық, бірақ уәзір дұрыс жақта тұрған жоқ: патша b5 шаршысына қашып, босап кетеді.',
          },
        },
        {
          move: 'Qb5+',
          text: {
            en: 'The king captures the queen: b5 is next to it, and the queen is undefended there.',
            ru: 'Король возьмёт ферзя: поле b5 рядом с ним, и ферзя там никто не защищает.',
            kk: 'Патша уәзірді алады: b5 шаршысы патшаның дәл қасында, ал уәзірді онда ешкім қорғамайды.',
          },
        },
      ],
      hint: {
        en: 'Move the queen the way the king has just moved: one square, in the same direction.',
        ru: 'Пойдите ферзём так же, как только что пошёл король: на одно поле в ту же сторону.',
        kk: 'Патша жаңа ғана қалай жүрсе, уәзірмен де солай жүріңіз: сол бағытқа, бір шаршы.',
      },
      success: {
        en: "The queen repeated the king's step, one square down and to the left: now it holds the b-file, and the king has only the a-file left.",
        ru: 'Ферзь повторил шаг короля, на одно поле вниз и влево: теперь он держит вертикаль b, и королю осталась только вертикаль a.',
        kk: 'Уәзір патшаның жүрісін қайталады: бір шаршы төмен және солға. Енді ол b тік жолын бақылап тұр, патшаға тек a тік жолы қалды.',
      },
    },
    {
      type: 'explain',
      title: { en: 'Stop in time', ru: 'Вовремя остановитесь', kk: 'Дер кезінде тоқтаңыз' },
      text: {
        en: `Be careful: this is where wins are thrown away. When the king is in the corner, a queen a knight's move away takes every square from it. Here the king on a8 has no move and is not in check. That is stalemate: a draw.

So once the king cannot leave the edge, the queen has done its work. Leave the queen where it is and bring your king. Do the same whenever the queen cannot make the box any smaller.`,
        ru: `Теперь осторожно: именно здесь упускают победу. Когда король стоит в углу, ферзь на расстоянии хода коня отнимает у него все поля. Здесь королю на a8 ходить некуда, а шаха нет. Это пат — ничья.

Поэтому, когда король уже не может уйти с края доски, ферзь своё дело сделал. Оставьте его на месте и подводите своего короля. Так же поступайте всякий раз, когда ферзём короля больше не потеснить.`,
        kk: `Мұқият болыңыз: жеңісті дәл осы кезде уыстан шығарып алады. Патша бұрышта тұрса, ат жүрісіндей қашықтықтағы уәзір оның барлық шаршысын тартып алады. Мұнда a8 шаршысындағы патшаның жүретін жері жоқ, бірақ шах та жоқ. Бұл — пат, яғни тең ойын.

Сондықтан патша тақтаның шетінен кете алмайтын болса, уәзірдің жұмысы бітті. Оны орнында қалдырып, өз патшаңызды жақындатыңыз. Патшаны уәзірмен бұдан артық қыса алмайтын кез келсе, әрдайым осылай істеңіз.`,
      },
      board: { fen: 'k7/8/1Q6/3K4/8/8/8/8', squares: ['a7', 'b7', 'b8'] },
    },
    {
      type: 'move',
      // Kc6 is the one move that mates in two (Ka7, then Qb7). Qb6 is the stalemate of
      // the step before, and every other move takes three or more.
      board: { fen: 'k7/8/8/3K4/1Q6/8/8/8 w - - 0 1' },
      prompt: {
        en: 'The black king cannot leave the a-file. Find the move that lets you give checkmate on the next move, and take care not to give stalemate.',
        ru: 'Чёрный король не может уйти с вертикали a. Найдите ход, который позволит поставить мат следующим ходом, и не допустите пата.',
        kk: 'Қара патша a тік жолынан кете алмайды. Келесі жүрісте мат қоюға мүмкіндік беретін жүріс табыңыз, бірақ пат болып қалмасын.',
      },
      accept: ['Kc6'],
      wrong: [
        {
          move: 'Qb6',
          text: {
            en: 'Stalemate: the king on a8 is not in check and has no move, so the game is a draw.',
            ru: 'Пат: король на a8 не под шахом, а ходить ему некуда, так что это ничья.',
            kk: 'Пат: a8 шаршысындағы патша шах астында емес, бірақ жүретін жері жоқ, сондықтан партия тең аяқталады.',
          },
        },
        {
          move: 'Kc5',
          text: {
            en: 'Close, but from c5 your king does not defend b7, so the queen cannot give mate there on the next move.',
            ru: 'Почти, но с c5 ваш король не защищает поле b7, и следующим ходом ферзь мата там не поставит.',
            kk: 'Сәл қалды, бірақ патшаңыз c5 шаршысынан b7 шаршысын қорғай алмайды, сондықтан уәзір келесі жүрісте онда мат қоя алмайды.',
          },
        },
        {
          move: 'Kd6',
          text: {
            en: 'Your king has come closer, but from d6 it does not yet defend b7, where the queen wants to give mate.',
            ru: 'Ваш король подошёл ближе, но с d6 он ещё не защищает поле b7, на котором ферзь собирается поставить мат.',
            kk: 'Патшаңыз жақындады, бірақ d6 шаршысынан ол b7 шаршысын әлі қорғай алмайды, ал уәзір матты сол жерде қоймақ.',
          },
        },
      ],
      hint: {
        en: 'The queen will give mate on b7. Where must your king stand to defend it there?',
        ru: 'Мат ферзь поставит на b7. Где должен стоять ваш король, чтобы защитить его там?',
        kk: 'Уәзір матты b7 шаршысында қояды. Оны онда қорғау үшін патшаңыз қай шаршыда тұруы керек?',
      },
      success: {
        en: 'From c6 your king defends b7: Black has only Ka7, and then Qb7 is mate.',
        ru: 'С c6 ваш король защищает поле b7: у чёрных есть только Крa7, и тогда Фb7 — мат.',
        kk: 'Патшаңыз c6 шаршысынан b7 шаршысын қорғап тұр. Қараларда жалғыз жүріс бар — Крa7, содан кейін Фb7 — мат.',
      },
    },
    {
      type: 'line',
      // Mate in four, and the only one: each of White's moves is the single fastest, and
      // each of Black's replies is the only legal move. After 1... Kh8 the knight's move
      // Qf7 would be stalemate.
      board: { fen: '6k1/8/8/8/3K4/8/8/4Q3 w - - 0 1' },
      prompt: {
        en: 'Now do it all yourself: give checkmate in four moves.',
        ru: 'Теперь сделайте всё сами: поставьте мат в четыре хода.',
        kk: 'Енді бәрін өзіңіз жасаңыз: төрт жүрісте мат қойыңыз.',
      },
      moves: ['Qe7', 'Kh8', 'Ke5', 'Kg8', 'Kf6', 'Kh8', 'Qg7#'],
      hint: {
        en: "First shut the king in from a knight's move away. Then walk your king towards it, and leave the queen alone until the mate.",
        ru: 'Сначала заприте короля: ферзь встаёт на расстоянии хода коня. Потом подводите своего короля, а ферзём до самого мата не ходите.',
        kk: 'Алдымен уәзірді ат жүрісіндей қашықтыққа қойып, патшаны қамаңыз. Содан кейін өз патшаңызды жақындатыңыз, ал мат қоятын сәтке дейін уәзірді қозғамаңыз.',
      },
      success: {
        en: 'The queen shut the black king in on two squares, your king came up in two steps, and the queen, defended by the king, gave mate: the whole plan in four moves.',
        ru: 'Ферзь запер чёрного короля на двух полях, ваш король подошёл за два хода, и ферзь под его защитой поставил мат: весь план за четыре хода.',
        kk: 'Уәзір қара патшаны екі шаршыға қамады, патшаңыз екі жүрісте жақындады, содан кейін патша қорғаған уәзір мат қойды: бүкіл жоспар төрт жүрісте орындалды.',
      },
    },
  ],
};
