import type { Lesson } from '../schema';

// Stalemate first, because it is the draw a beginner gives away: what it is (step 1),
// telling it from mate and from a position that still has a move (2 and 3), and giving
// mate where one tempting move stalemates (4). Then the other draws, each explained and
// then used: too little material and agreement (5 and 6), repetition and the fifty-move
// rule (7 and 8), a question over all of them (9). The last exercise goes back to the
// main point, without help: mate, not stalemate (10).
//
// The positions are made up for this lesson. No pawn in them is near promotion, which
// the course has not taught yet.
export const lesson: Lesson = {
  id: 'stalemate-and-draws',
  title: { en: 'Stalemate and draws', ru: 'Пат и ничья', kk: 'Пат және тең ойын' },
  summary: {
    en: 'No check and no move left is stalemate: a draw. How else a game is drawn, and how not to throw a win away.',
    ru: 'Шаха нет, а ходить нечем — это пат, то есть ничья. Какие ещё бывают ничьи и как не упустить выигрыш.',
    kk: 'Шах жоқ, жүретін жүріс те жоқ — бұл пат, яғни тең ойын. Партия тағы қалай тең аяқталады, жеңісті қалай уыстан шығармауға болады?',
  },
  steps: [
    {
      type: 'explain',
      title: { en: 'Stalemate', ru: 'Пат', kk: 'Пат' },
      text: {
        en: `Not every game has a winner: a game can also end in a **draw**.

The strangest draw is **stalemate**: the player to move is not in check, but has no move that the rules allow.

Here it is Black's move. The king is not in check, but the queen attacks every square around it: a draw, although White has an extra queen.

So when you are winning, take care to leave your opponent a move, or to give check.`,
        ru: `Не в каждой партии есть победитель: бывает и **ничья**.

Самая неожиданная ничья — **пат**: шаха нет, но у того, чья очередь ходить, нет ни одного хода, разрешённого правилами.

Здесь ход чёрных. Шаха королю нет, но все поля вокруг него под боем ферзя: ничья, хотя у белых лишний ферзь.

Поэтому, когда вы выигрываете, следите, чтобы у соперника оставался ход, — или объявляйте шах.`,
        kk: `Әр партияда жеңімпаз бола бермейді: **тең ойын** да болады.

Ең тосын тең ойын — **пат**: кезегі келген ойыншының патшасы шах астында емес, бірақ ереже бойынша жүретін бірде-бір жүрісі жоқ.

Мұнда қаралар жүреді. Патша шах астында емес, бірақ айналасындағы барлық шаршыны уәзір шабуылдап тұр. Ақтардың бір уәзірі артық болса да, бұл — тең ойын.

Сондықтан жеңіп бара жатсаңыз, қарсыласыңызға жүретін жүріс қалдырыңыз немесе шах беріңіз.`,
      },
      board: {
        fen: '7k/5Q2/8/4K3/8/8/8/8 b - - 0 1',
        squares: ['g8', 'g7', 'h7'],
      },
    },
    {
      type: 'choice',
      title: {
        en: 'Mate, stalemate or neither?',
        ru: 'Мат, пат или ни то ни другое?',
        kk: 'Мат па, пат па, әлде екеуі де емес пе?',
      },
      // The pawns are there for the second half of the rule: nothing else can move either.
      board: { fen: 'k7/2Q5/5p2/3K1P2/8/8/8/8 b - - 0 1' },
      prompt: {
        en: "It is Black's move. What has happened?",
        ru: 'Ход чёрных. Что произошло на доске?',
        kk: 'Қаралар жүреді. Тақтада не болды?',
      },
      options: [
        { en: 'Checkmate: White has won', ru: 'Мат: белые выиграли', kk: 'Мат: ақтар жеңді' },
        {
          en: 'Nothing yet: Black can move the pawn',
          ru: 'Пока ничего: чёрные могут пойти пешкой',
          kk: 'Әзірге ештеңе: қаралар сарбазбен жүре алады',
        },
        {
          en: 'Stalemate: the game is a draw',
          ru: 'Пат: партия закончилась вничью',
          kk: 'Пат: партия тең аяқталды',
        },
      ],
      answer: 2,
      explain: {
        en: 'The king is not in check, and the queen attacks all three squares next to it. The pawn cannot move either: a white pawn stands right in front of it. Black has no move at all, so it is stalemate.',
        ru: 'Шаха королю нет, а все три поля рядом с ним под боем ферзя. Пешка тоже не может пойти: прямо перед ней стоит белая пешка. Ходить чёрным нечем — значит, это пат.',
        kk: 'Патша шах астында емес, бірақ қасындағы үш шаршыны да уәзір шабуылдап тұр. Сарбаз да жүре алмайды: дәл алдында ақ сарбаз тұр. Қараларда бірде-бір жүріс жоқ, демек, бұл — пат.',
      },
    },
    {
      type: 'select',
      title: { en: 'Is there a move?', ru: 'Есть ли ход?', kk: 'Жүріс бар ма?' },
      board: { fen: '7k/8/2p3K1/p7/P1B5/8/8/8 b - - 0 1' },
      prompt: {
        en: "It is Black's move, and the king has no square to go to. Is it stalemate? Select every black piece or pawn that can still move.",
        ru: 'Ход чёрных, и королю идти некуда. Пат ли это? Отметьте все чёрные фигуры и пешки, которые ещё могут сделать ход.',
        kk: 'Қаралар жүреді, ал патшаның баратын шаршысы жоқ. Бұл пат па? Әлі жүре алатын барлық қара тасты белгілеңіз.',
      },
      answer: ['c6'],
      hint: {
        en: 'A pawn moves straight forward if the square in front of it is empty. For a black pawn, forward is towards the first rank.',
        ru: 'Пешка идёт прямо вперёд, если поле перед ней свободно. Для чёрной пешки «вперёд» — это в сторону первой горизонтали.',
        kk: 'Алдындағы шаршы бос болса, сарбаз алға жүреді. Қара сарбаз үшін «алға» — 1-көлденең жолға қарай.',
      },
      success: {
        en: 'The pawn on c6 can step to c5, so Black has a move and must make it: it is stalemate only when nothing at all can move.',
        ru: 'Пешка c6 может пойти на c5, значит, ход у чёрных есть, и его придётся сделать: пат бывает, только когда ходить совсем нечем.',
        kk: 'Қаралардың c6 сарбазы c5 шаршысына жүре алады. Демек, оларда жүріс бар, соны жасауға міндетті: пат бірде-бір тас жүре алмағанда ғана болады.',
      },
    },
    {
      type: 'move',
      title: {
        en: 'Do not throw the win away',
        ru: 'Не упустите выигрыш',
        kk: 'Жеңісті уыстан шығармаңыз',
      },
      board: { fen: 'k7/2K5/7Q/6p1/6P1/8/8/8 w - - 0 1' },
      prompt: {
        en: 'You play White and you have an extra queen. Give checkmate in one move. Take care: one tempting queen move gives stalemate instead.',
        ru: 'Вы играете белыми, и у вас лишний ферзь. Поставьте мат в один ход. Осторожно: один заманчивый ход ферзём приводит к пату.',
        kk: 'Сіз ақ таспен ойнайсыз, бір уәзіріңіз артық. Бір жүрісте мат қойыңыз. Абай болыңыз: уәзірдің қызықтырып тұрған бір жүрісі патқа апарады.',
      },
      accept: ['Qa6#'],
      anyMate: true,
      wrong: [
        {
          move: 'Qb6',
          text: {
            en: 'Stalemate: the black king is not in check and has no square, the black pawn is blocked, and so the game is a draw.',
            ru: 'Пат: шаха чёрному королю нет, идти ему некуда, а чёрная пешка упёрлась в вашу, поэтому это ничья.',
            kk: 'Пат: қара патша шах астында емес, бірақ баратын шаршысы жоқ. Қара сарбаздың да жолы жабық, сондықтан партия тең аяқталды.',
          },
        },
        {
          move: 'Qc6+',
          text: {
            en: 'That is check, but the king steps to a7.',
            ru: 'Это шах, но король уйдёт на a7.',
            kk: 'Бұл — шах, бірақ патша a7 шаршысына кетеді.',
          },
        },
        {
          move: 'Qh1+',
          text: {
            en: 'That is check, but the king steps to a7.',
            ru: 'Это шах, но король уйдёт на a7.',
            kk: 'Бұл — шах, бірақ патша a7 шаршысына кетеді.',
          },
        },
      ],
      hint: {
        en: 'Mate needs a check. Your king already attacks b7 and b8: find the check that takes a7 from the black king as well.',
        ru: 'Для мата нужен шах. Ваш король уже держит под боем b7 и b8 — найдите шах, который отнимет у чёрного короля ещё и поле a7.',
        kk: 'Мат қою үшін шах керек. Патшаңыз b7 және b8 шаршыларын шабуылдап тұр. Енді қара патшаны a7 шаршысына да жібермейтін шах табыңыз.',
      },
      success: {
        en: 'The queen gives check along the a-file and attacks a7, and your king attacks b7 and b8, so it is mate. If the black king were shut in without a check, it would be stalemate.',
        ru: 'Ферзь объявил шах по вертикали a и держит под боем a7, а ваш король — b7 и b8, поэтому это мат, а если бы король был заперт без шаха, получился бы пат.',
        kk: 'Уәзір a тік жолы бойымен шах беріп, a7 шаршысын да шабуылдап тұр, ал b7 және b8 шаршыларын патшаңыз шабуылдайды: бұл — мат. Қара патша шахсыз қамалып қалса, пат болар еді.',
      },
    },
    {
      type: 'explain',
      title: {
        en: 'Too little to give mate',
        ru: 'Нечем поставить мат',
        kk: 'Мат қоюға тас жетпесе',
      },
      text: {
        en: `A game is also a draw when neither side has enough left to give mate.

King against king is the simplest case. A king with one bishop or one knight cannot mate a lone king either. The game is a draw at once.

With a queen, a rook or even one pawn left, the game normally goes on.

Players can also agree to a draw: one offers it, the other accepts.`,
        ru: `Ничья бывает и тогда, когда обеим сторонам уже нечем поставить мат.

Самый простой случай — король против короля. Король с одним слоном или одним конём тоже не поставит мат одинокому королю. Партия сразу заканчивается вничью.

А пока на доске есть ферзь, ладья или хотя бы пешка, игра обычно продолжается.

Ещё игроки могут согласиться на ничью: один предлагает, другой соглашается.`,
        kk: `Екі жақта да мат қоюға жететін тас қалмаса, партия тең аяқталады.

Ең қарапайым жағдай — патшаға қарсы патша. Патша бір пілмен немесе бір атпен де жалғыз патшаға мат қоя алмайды. Мұндайда партия бірден тең аяқталады.

Ал тақтада уәзір, тура немесе тіпті бір сарбаз қалса, ойын әдетте жалғаса береді.

Ойыншылар тең ойынға өзара келісе де алады: бірі ұсынады, екіншісі келіседі.`,
      },
      board: { fen: '8/8/8/3k4/8/3K2B1/8/8 w - - 0 1' },
    },
    {
      type: 'move',
      title: { en: 'Which piece to capture', ru: 'Что взять', kk: 'Қай тасты алу керек' },
      // Both captures are legal: neither white piece defends the other. Taking the rook
      // leaves king and bishop, a draw on the spot; taking the bishop leaves a won game.
      board: { fen: '8/8/3R4/4k3/4B3/8/1K6/8 b - - 0 1', orientation: 'black' },
      prompt: {
        en: 'You play Black, and only your king is left. It can capture the rook or the bishop. Choose the capture after which White cannot give mate.',
        ru: 'Вы играете чёрными, и у вас остался один король. Он может взять ладью или слона. Возьмите ту фигуру, без которой белые не смогут поставить мат.',
        kk: 'Сіз қара таспен ойнайсыз, сізде жалғыз патша қалды. Ол тураны не пілді ала алады. Қайсысын алсаңыз, ақтар мат қоя алмайды? Сол тасты алыңыз.',
      },
      accept: ['Kxd6'],
      wrong: [
        {
          move: 'Kxe4',
          text: {
            en: 'Now White has a king and a rook left, and that is enough to give mate.',
            ru: 'Теперь у белых остались король и ладья, а этого для мата хватает.',
            kk: 'Енді ақтарда патша мен тура қалды, ал бұл мат қоюға жетеді.',
          },
        },
        {
          move: 'Kf4',
          text: {
            en: 'The king has stepped away, but White still has both the rook and the bishop: capture one of them.',
            ru: 'Король ушёл, но у белых остались и ладья, и слон: возьмите одну из этих фигур.',
            kk: 'Патша кетіп қалды, бірақ ақтарда тура да, піл де бар: екеуінің бірін алыңыз.',
          },
        },
      ],
      hint: {
        en: 'Think of what White has left after each capture: a king and a bishop, or a king and a rook.',
        ru: 'Подумайте, что останется у белых после каждого взятия: король со слоном или король с ладьёй.',
        kk: 'Алғаннан кейін ақтарда не қалатынын ойланыңыз: патша мен піл ме, әлде патша мен тура ма?',
      },
      success: {
        en: 'White has only a king and a bishop left, and they cannot give mate, so the game is a draw at once.',
        ru: 'У белых остались только король и слон, а ими мат не поставить, поэтому партия сразу заканчивается вничью.',
        kk: 'Ақтарда тек патша мен піл қалды. Олармен мат қою мүмкін емес, сондықтан партия бірден тең аяқталады.',
      },
    },
    {
      type: 'explain',
      title: {
        en: 'So that a game does not last forever',
        ru: 'Чтобы партия не длилась вечно',
        kk: 'Партия шексіз созылмас үшін',
      },
      text: {
        en: `Two more rules keep a game from going on forever.

**Repetition**: the same position comes up for the third time, with the same player to move. Most often one side keeps giving check and the king steps back and forth.

**The fifty-move rule**: each player has made fifty moves in a row, and nobody has captured anything or moved a pawn.

In both cases one of the players has to claim the draw.`,
        ru: `Ещё два правила не дают партии длиться вечно.

**Повторение позиции**: одна и та же позиция возникла в третий раз, и ходить снова должен тот же игрок. Чаще всего одна сторона объявляет шах за шахом, а король ходит туда и обратно.

**Правило пятидесяти ходов**: оба игрока сделали по пятьдесят ходов подряд без взятий и без ходов пешками.

В обоих случаях ничью должен потребовать один из игроков.`,
        kk: `Партияның шексіз созылуына тағы екі ереже жол бермейді.

**Позицияның үш рет қайталануы**: бір позиция үшінші рет пайда болды және жүру кезегі сол ойыншының өзінде. Көбіне бір жақ қайта-қайта шах береді, ал патша әрі-бері жүреді.

**50 жүріс ережесі**: екі ойыншы да қатарынан елу жүрістен жасады, бірақ ешкім тас алған жоқ, сарбазбен де жүрген жоқ.

Екі жағдайда да тең ойынды ойыншылардың бірі талап етуі керек.`,
      },
      // The queen checks on e8 and h5, the king steps from g8 to h7 and back.
      board: {
        fen: '6k1/pp4p1/8/7Q/8/7P/rq3PPK/8',
        arrows: [
          ['h5', 'e8'],
          ['g8', 'h7'],
        ],
      },
    },
    {
      type: 'line',
      title: { en: 'Save the game', ru: 'Спасите партию', kk: 'Партияны құтқарыңыз' },
      // Black is two rooks up and threatens mate on e1. The queen's checks on f6 and g5
      // are the only ones that do not lose her (the pawn on e5 shuts the long diagonal to
      // both queens), and each time the king has one square.
      board: { fen: 'r4r1k/pp3p1p/8/4P1Q1/8/2q5/5PPP/6K1 w - - 0 1' },
      prompt: {
        en: 'You play White. Black has two extra rooks and threatens mate. You cannot win, but you can make a draw: give check after check.',
        ru: 'Вы играете белыми. У чёрных две лишние ладьи и угроза мата. Выиграть нельзя, но можно сделать ничью: объявляйте шах за шахом.',
        kk: 'Сіз ақ таспен ойнайсыз. Қаралардың екі турасы артық, әрі олар мат қойғалы тұр. Жеңу мүмкін емес, бірақ тең ойынға қол жеткізе аласыз: қайта-қайта шах беріңіз.',
      },
      moves: ['Qf6+', 'Kg8', 'Qg5+', 'Kh8', 'Qf6+'],
      hint: {
        en: 'Find the check after which nothing can capture your queen and the king has only one square.',
        ru: 'Найдите такой шах, после которого вашего ферзя нельзя взять, а у короля остаётся только одно поле.',
        kk: 'Қарсылас уәзіріңізді ала алмайтын, ал патшасына бір ғана шаршы қалатын шах табыңыз.',
      },
      success: {
        en: 'The king can only step from h8 to g8 and back, and you give check each time. So the same position keeps coming back, and when it comes up for the third time you can claim a draw.',
        ru: 'Король может только ходить с h8 на g8 и обратно, а вы каждый раз объявляете шах, поэтому позиция повторяется, и на третий раз вы можете потребовать ничью.',
        kk: 'Патша h8 және g8 шаршыларының арасында ғана жүре алады, ал сіз әр жолы шах бересіз. Сондықтан бір позиция қайталана береді, үшінші рет пайда болғанда тең ойынды талап ете аласыз.',
      },
    },
    {
      type: 'choice',
      title: { en: 'Draw or not?', ru: 'Ничья или нет?', kk: 'Тең ойын ба, жоқ па?' },
      // The first of the four games: a draw, so the board does not give the answer away.
      board: { fen: '8/8/3k4/8/3NK3/8/8/8' },
      prompt: {
        en: 'Three of these games are draws. Which one has a winner? The board shows the first of them.',
        ru: 'Три из этих партий закончились вничью. А в какой есть победитель? На доске — первая из них.',
        kk: 'Мына партиялардың үшеуі тең аяқталды. Ал қайсысында жеңімпаз бар? Тақтада солардың біріншісі тұр.',
      },
      options: [
        {
          en: 'A king and a knight are left against a lone king',
          ru: 'Остались король с конём против одинокого короля',
          kk: 'Жалғыз патшаға қарсы патша мен ат қалды',
        },
        {
          en: 'Black is to move, is in check and has no move',
          ru: 'Ход чёрных: им объявлен шах, и ходов у них нет',
          kk: 'Қаралар жүреді: патшасы шах астында, жүретін жүрісі жоқ',
        },
        {
          en: 'Black is to move, is not in check and has no move',
          ru: 'Ход чёрных: шаха нет, и ходов у них тоже нет',
          kk: 'Қаралар жүреді: патшасы шах астында емес, бірақ жүретін жүрісі жоқ',
        },
        {
          en: 'Fifty moves each without a capture or a pawn move, and a player claims a draw',
          ru: 'По пятьдесят ходов без взятий и ходов пешками, и игрок потребовал ничью',
          kk: 'Екі жақ тас алмай, сарбазбен жүрмей, елу жүрістен жасады, ойыншы тең ойынды талап етті',
        },
      ],
      answer: 1,
      explain: {
        en: 'Check with no move left is checkmate: White has won. The other three are draws: too little left to give mate, stalemate, and the fifty-move rule.',
        ru: 'Шах, от которого нет спасения, — это мат: белые выиграли. Остальные три партии — ничьи: нечем поставить мат, пат и правило пятидесяти ходов.',
        kk: 'Құтылуға болмайтын шах — мат: ақтар жеңді. Қалған үш партия тең аяқталды: бірінде мат қоюға тас жетпеді, бірінде пат болды, бірінде 50 жүріс ережесі қолданылды.',
      },
    },
    {
      type: 'move',
      // The pawn on d5 attacks the queen and shuts her diagonal to g8. Taking it removes
      // Black's last pawn move and the king's last square at once: stalemate. The pawns on
      // the a-file are blocked for good. Several other moves mate a move later: hence "in
      // one move" in the prompt, here and in step 4.
      board: { fen: '7k/8/6K1/3p4/2Q5/p7/P7/8 w - - 0 1' },
      prompt: {
        en: 'You play White. Give checkmate in one move.',
        ru: 'Вы играете белыми. Поставьте мат в один ход.',
        kk: 'Сіз ақ таспен ойнайсыз. Бір жүрісте мат қойыңыз.',
      },
      accept: ['Qc8#'],
      anyMate: true,
      wrong: [
        {
          move: 'Qxd5',
          text: {
            en: 'Stalemate: from d5 the queen attacks g8 as well, the last black pawn is blocked, and the king is not in check, so the game is a draw.',
            ru: 'Пат: с d5 ферзь держит под боем и поле g8, последняя чёрная пешка пойти не может, а шаха королю нет, поэтому это ничья.',
            kk: 'Пат: уәзір d5 шаршысынан g8 шаршысын да шабуылдап тұр, соңғы қара сарбаз жүре алмайды, ал патша шах астында емес. Партия тең аяқталды.',
          },
        },
        {
          move: 'Qd4+',
          text: {
            en: 'That is check, but the king steps to g8.',
            ru: 'Это шах, но король уйдёт на g8.',
            kk: 'Бұл — шах, бірақ патша g8 шаршысына кетеді.',
          },
        },
        {
          move: 'Qh4+',
          text: {
            en: 'That is check, but the king steps to g8.',
            ru: 'Это шах, но король уйдёт на g8.',
            kk: 'Бұл — шах, бірақ патша g8 шаршысына кетеді.',
          },
        },
      ],
      hint: {
        en: 'A move that is not a check has to leave Black a move, or it is stalemate. The king has one square left: find the check that takes it away as well.',
        ru: 'Ход без шаха должен оставлять чёрным хоть один ход, иначе будет пат. У короля осталось одно поле — найдите шах, который отнимет и его.',
        kk: 'Шах бермейтін жүрістен кейін қараларда жүріс қалуы керек, әйтпесе пат болады. Патшаға бір шаршы қалды: оны соған да жібермейтін шах табыңыз.',
      },
      success: {
        en: 'The queen gives check along the eighth rank and takes g8 from the king, while your king attacks g7 and h7. Capturing the pawn that attacked the queen would have been stalemate.',
        ru: 'Ферзь объявил шах по восьмой горизонтали и отнял у короля поле g8, ваш король держит под боем g7 и h7, а если бы ферзь взял напавшую на него пешку, получился бы пат.',
        kk: 'Уәзір 8-көлденең жол бойымен шах беріп, патшаны g8 шаршысына жібермейді, ал g7 және h7 шаршыларын патшаңыз шабуылдап тұр. Уәзірді шабуылдап тұрған сарбазды алсаңыз, пат болар еді.',
      },
    },
  ],
};
