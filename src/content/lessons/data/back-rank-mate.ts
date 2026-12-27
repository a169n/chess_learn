import type { Lesson } from '../schema';

// The back-rank mate.
//
// Its shape: the mate itself, given with a rook and with a queen (steps 1 to 3); the
// first defence, an escape square, made under threat (4 and 5); the second defence, a
// guard on the rank, seen from the attacker's side and then captured (6 and 7); and the
// guard that is defended, exchanged off in a mate in two (8 and 9).
//
// The positions are made up for this lesson. Each move step has one good move: a mate
// in one in steps 2, 3 and 7, and in step 5 the only move that does not lose (the other
// pawns in front of the king cannot make room for it, see there).
//
// English says "back rank" throughout; the Russian term is «последняя горизонталь», and
// step 1 says in both languages which rank that is.
export const lesson: Lesson = {
  id: 'back-rank-mate',
  title: {
    en: 'Back-rank mate',
    ru: 'Мат по последней горизонтали',
    kk: 'Соңғы көлденең жолдағы мат',
  },
  summary: {
    en: 'A king shut in behind its own pawns can be mated by a rook or a queen on the back rank. Learn to give this mate and to prevent it.',
    ru: 'Королю, запертому своими пешками, ладья или ферзь может поставить мат по последней горизонтали. Научитесь ставить его и защищаться.',
    kk: 'Өз сарбаздары қамап тұрған патшаға тура не уәзір соңғы көлденең жолда мат қоя алады. Осы матты қоюды және одан қорғануды үйреніңіз.',
  },
  puzzleTheme: 'backRankMate',
  steps: [
    {
      type: 'explain',
      title: {
        en: 'Shut in by its own pawns',
        ru: 'Заперт своими пешками',
        kk: 'Өз сарбаздарының қамауында',
      },
      text: {
        en: `After castling, the king often stands behind three pawns of its own. They shield it from the front, but they also shut it in.

The rank the king stands on, at the back of its army, is called the **back rank**. If an enemy rook or queen gives check along it, the king has no square to go to. And if the check cannot be blocked and the checking piece cannot be captured, that is a **back-rank mate**. A great many games end this way.`,
        ru: `После рокировки король часто стоит за тремя своими пешками. Они прикрывают его спереди, но и запирают: вперёд королю хода нет.

Крайнюю горизонталь, на которой стоит король, называют **последней горизонталью**: для чужих фигур и пешек она действительно последняя. Если чужая ладья или ферзь объявит по ней шах, королю некуда уйти. А если от шаха нельзя закрыться и нельзя взять фигуру, которая его объявила, это **мат по последней горизонтали**. Так заканчивается множество партий.`,
        kk: `Рокировкадан кейін патша көбіне өзінің үш сарбазының артында тұрады. Олар оны алдынан қорғайды, бірақ қамап та тұрады: патша алға жүре алмайды.

Патша тұрған шеткі көлденең жол **соңғы көлденең жол** деп аталады: қарсыластың тастары үшін ол шынымен соңғы. Қарсыластың турасы не уәзірі сонда шах берсе, патшаның қашатын жері жоқ. Егер шахтың жолын бөгеуге де, шах берген тасты алуға да болмаса, бұл — **соңғы көлденең жолдағы мат**. Өте көп партия осылай аяқталады.`,
      },
      board: {
        fen: '6k1/5ppp/8/8/8/8/5PPP/3R2K1',
        arrows: [['d1', 'd8']],
        squares: ['f7', 'g7', 'h7'],
      },
    },
    {
      type: 'move',
      board: { fen: '6k1/5ppp/1p6/2p5/8/2P5/rP3PPP/3R2K1 w - - 0 1' },
      prompt: {
        en: 'You play White. The black rook has gone after your pawns and left its king alone. Give checkmate.',
        ru: 'Вы играете белыми. Чёрная ладья отправилась за вашими пешками и оставила короля одного. Поставьте мат.',
        kk: 'Сіз ақ таспен ойнайсыз. Қара тура сарбаздарыңыздың соңынан кетіп, өз патшасын жалғыз қалдырды. Мат қойыңыз.',
      },
      accept: ['Rd8#'],
      anyMate: true,
      wrong: [
        {
          move: 'Rb1',
          text: {
            en: 'You have defended the pawn, but there was much more: the black king could be mated in one move.',
            ru: 'Пешку вы защитили, но упустили гораздо большее: у вас был мат в один ход.',
            kk: 'Сарбазды қорғадыңыз, бірақ одан әлдеқайда маңыздысын жіберіп алдыңыз: бір жүрісте мат бар еді.',
          },
        },
      ],
      hint: {
        en: "Look at Black's back rank: apart from the king, no black piece guards it.",
        ru: 'Посмотрите на последнюю горизонталь чёрных: кроме самого короля, её никто не охраняет.',
        kk: 'Қаралардың соңғы көлденең жолына қараңыз: оны патшадан басқа ешкім қорғап тұрған жоқ.',
      },
      success: {
        en: 'The rook gave check on the back rank, and the pawns on f7, g7 and h7 occupy all three squares in front of their own king: mate.',
        ru: 'Ладья объявила шах на последней горизонтали, а пешки f7, g7 и h7 сами заняли все три поля перед своим королём: мат.',
        kk: 'Тура соңғы көлденең жолда шах берді, ал f7, g7 және h7 сарбаздары өз патшасының алдындағы үш шаршыны түгел жауып тұр: мат.',
      },
    },
    {
      type: 'move',
      // The queen comes to the back rank along a diagonal. The b-pawn closes the file, so
      // Qe1# is the only mate; Qxb2 wins a pawn and is the tempting slip.
      board: { fen: '8/Q4pkp/6p1/8/1q6/8/1P3PPP/6K1 b - - 0 1', orientation: 'black' },
      prompt: {
        en: 'You play Black. The white queen is far from home, and the white king is shut in. Give checkmate.',
        ru: 'Вы играете чёрными. Белый ферзь далеко от своего короля, а король заперт. Поставьте мат.',
        kk: 'Сіз қара таспен ойнайсыз. Ақ уәзір өз патшасынан алыста, ал патша қамалып тұр. Мат қойыңыз.',
      },
      accept: ['Qe1#'],
      anyMate: true,
      wrong: [
        {
          move: 'Qxb2',
          text: {
            en: 'You have won a pawn, but the white king was shut in: there was checkmate in one move.',
            ru: 'Вы выиграли пешку, но упустили мат в один ход: белый король был заперт.',
            kk: 'Сарбаз ұттыңыз, бірақ бір жүрісте қойылатын матты жіберіп алдыңыз: ақ патша қамалып тұрған еді.',
          },
        },
      ],
      hint: {
        en: 'A queen can also reach the back rank along a diagonal.',
        ru: 'Ферзь может попасть на последнюю горизонталь и по диагонали.',
        kk: 'Уәзір соңғы көлденең жолға диагональмен де жете алады.',
      },
      success: {
        en: 'The queen slid along the diagonal to e1, and on the back rank it does the work of a rook: the king is in check, and its own pawns leave it no square.',
        ru: 'Ферзь прошёл по диагонали на e1 и на последней горизонтали сработал как ладья: королю шах, а свои пешки не оставили ему ни одного поля.',
        kk: 'Уәзір диагональмен e1 шаршысына барып, соңғы көлденең жолда тураның жұмысын атқарды: патша шах астында, ал өз сарбаздары оған бірде-бір шаршы қалдырмады.',
      },
    },
    {
      type: 'explain',
      title: { en: 'An escape square', ru: 'Форточка', kk: 'Қашатын шаршы' },
      text: {
        en: `The simplest defence is to give the king an **escape square** before it is needed: a free square next to it that no enemy piece attacks. One quiet pawn move is enough. Here the h-pawn has gone one square forward, and the check on the back rank is no longer mate.

Players also call this square luft, the German word for air. The best time to make it is a quiet moment, when nothing is more urgent.`,
        ru: `Самая простая защита — заранее сделать королю **форточку**: освободить рядом с ним поле, которое не под боем и на которое он уйдёт от шаха. Для этого хватает одного тихого хода пешкой. Здесь пешка h прошла на одно поле вперёд, и шах по последней горизонтали уже не мат.

Открывать форточку лучше всего в спокойный момент, когда нет более срочных дел.`,
        kk: `Ең оңай қорғаныс — патшаға **қашатын шаршыны** алдын ала дайындау, яғни қасындағы бір шаршыны босату. Бұл шаршыны қарсыластың тастары шабуылдап тұрмауы керек. Ол үшін сарбаздың бір үнсіз жүрісі жетеді. Мұнда h сарбазы бір шаршы алға жүрді, енді соңғы көлденең жолда берілген шах мат болмайды.

Мұны тыныш сәтте, бұдан шұғыл ісіңіз жоқ кезде жасаған дұрыс.`,
      },
      board: {
        fen: '6k1/5ppp/8/8/8/7P/5PP1/3r2K1',
        arrows: [['g1', 'h2']],
        squares: ['h2'],
      },
    },
    {
      type: 'move',
      // Black threatens Rd1#, and h3 is the only move that holds: the g-pawn is pinned by
      // the bishop, the h-pawn can go one square only, a move of the f-pawn gives the king
      // in the corner no square, and after Kg1 the mate is the same. After h3 the game is
      // level: Black has to save the bishop.
      board: { fen: '3r2k1/1bR2pp1/1p6/p7/P1P4p/B7/5PPP/7K w - - 0 1' },
      prompt: {
        en: 'You play White. You could capture the bishop on b7, but Black threatens Rd1 mate. Find the move that saves your king.',
        ru: 'Вы играете белыми. Можно взять слона на b7, но чёрные грозят матом: Лd1. Найдите ход, который спасает короля.',
        kk: 'Сіз ақ таспен ойнайсыз. Қарсыластың b7 пілін алуға болады, бірақ қаралар Лd1 жүрісімен мат қоймақ. Патшаңызды құтқаратын жүрісті табыңыз.',
      },
      accept: ['h3'],
      wrong: [
        {
          move: 'Rxb7',
          text: {
            en: 'You have won a bishop and lost the game: Rd1 is check, and your king has no square.',
            ru: 'Вы выиграли слона, но проиграли партию: после Лd1 королю шах, а уйти ему некуда.',
            kk: 'Піл ұттыңыз, бірақ партиядан жеңілдіңіз: Лd1 — шах, ал патшаңыздың қашатын жері жоқ.',
          },
        },
        {
          move: 'Kg1',
          text: {
            en: 'The king has only changed one square of the back rank for another: Rd1 is still mate.',
            ru: 'Король лишь перешёл с одного поля последней горизонтали на другое: Лd1 всё равно мат.',
            kk: 'Патша соңғы көлденең жолдың бір шаршысынан екіншісіне ғана ауысты: Лd1 бәрібір мат.',
          },
        },
        {
          move: 'f3',
          text: {
            en: 'The f-pawn has moved, but the king in the corner cannot reach f2, so Rd1 is still mate.',
            ru: 'Пешка f ушла, но королю в углу до поля f2 не дойти, и Лd1 по-прежнему ставит мат.',
            kk: 'Енді f сарбазы орнынан жүрді, бірақ бұрыштағы патша f2 шаршысына жете алмайды: Лd1 бәрібір мат.',
          },
        },
      ],
      hint: {
        en: 'Your king needs an escape square. The g-pawn may not move: it shields the king from the bishop on b7.',
        ru: 'Вашему королю нужна форточка. Пешка g ходить не может: она закрывает короля от слона b7.',
        kk: 'Патшаңызға қашатын шаршы керек. Бірақ g сарбазымен жүруге болмайды: ол патшаны b7 пілінен қорғап тұр.',
      },
      success: {
        en: 'Now h2 is free for the king, so Rd1+ is only a check, and Black still has to save the bishop on b7.',
        ru: 'Теперь у короля есть поле h2, поэтому Лd1+ — всего лишь шах, а чёрным ещё нужно спасать слона b7.',
        kk: 'Енді патшаға h2 шаршысы бос, сондықтан Лd1+ — жай ғана шах. Ал қаралар әлі b7 пілін құтқаруы керек.',
      },
    },
    {
      type: 'choice',
      board: { fen: 'r5k1/5ppp/8/p7/P7/7P/5PP1/3R2K1', arrows: [['d1', 'd8']] },
      prompt: {
        en: 'White plays Rd8+. Is it checkmate?',
        ru: 'Белые играют Лd8+. Это мат?',
        kk: 'Ақтар Лd8+ жүрісін жасайды. Бұл мат па?',
      },
      options: [
        {
          en: 'Yes: the king is shut in by its own pawns',
          ru: 'Да: король заперт своими пешками',
          kk: 'Иә: патшаны өз сарбаздары қамап тұр',
        },
        {
          en: 'No: the black rook captures the rook on d8',
          ru: 'Нет: чёрная ладья возьмёт ладью на d8',
          kk: 'Жоқ: қара тура d8 шаршысындағы тураны алады',
        },
        {
          en: 'No: the king steps aside to f8',
          ru: 'Нет: король уйдёт на f8',
          kk: 'Жоқ: патша f8 шаршысына қашады',
        },
      ],
      answer: 1,
      explain: {
        en: 'The black rook stands on the back rank and simply captures the white rook on d8. A rook or queen kept on the back rank is a **guard**: the second defence against this mate. Do not send your last guard away while your king has no escape square.',
        ru: 'Чёрная ладья стоит на последней горизонтали и просто возьмёт белую ладью на d8. Ладья или ферзь на последней горизонтали — её **защитник**: это вторая защита от такого мата. Не уводите последнего защитника, пока у короля нет форточки.',
        kk: 'Қара тура соңғы көлденең жолда тұр, сондықтан d8 шаршысындағы ақ тураны ала салады. Соңғы көлденең жолды бақылап тұрған тура не уәзір — оның **қорғаушысы**. Бұл — мұндай маттан екінші қорғаныс. Патшаның қашатын шаршысы болмаса, соңғы қорғаушыны алып кетпеңіз.',
      },
    },
    {
      type: 'move',
      // The guard on c8 is attacked by the queen and defended by nothing. Qxe4 wins a
      // knight and loses: 1... Rc1+ 2. Qe1 Rxe1#, on White's own back rank.
      board: { fen: '2r3k1/5ppp/p7/8/4n1Q1/1P6/Pb3PPP/6K1 w - - 0 1' },
      prompt: {
        en: 'You play White. Now a black rook guards the back rank. Give checkmate all the same.',
        ru: 'Вы играете белыми. Теперь последнюю горизонталь охраняет чёрная ладья. И всё-таки поставьте мат.',
        kk: 'Сіз ақ таспен ойнайсыз. Енді соңғы көлденең жолды қара тура қорғап тұр. Сонда да мат қойыңыз.',
      },
      accept: ['Qxc8#'],
      anyMate: true,
      wrong: [
        {
          move: 'Qxe4',
          text: {
            en: 'You have won a knight, but you had checkmate in one move, and now Black gives checkmate on your own back rank, starting with Rc1+.',
            ru: 'Вы выиграли коня, но у вас был мат в один ход, а теперь мат по последней горизонтали получите вы: чёрные начнут с Лc1+.',
            kk: 'Атты ұттыңыз, бірақ бір жүрісте мат қоя алатын едіңіз. Енді соңғы көлденең жолда сізге мат қойылады: қаралар Лc1+ жүрісінен бастайды.',
          },
        },
      ],
      hint: {
        en: 'Who defends the guard itself?',
        ru: 'А кто защищает самого защитника?',
        kk: 'Ал қорғаушының өзін кім қорғап тұр?',
      },
      success: {
        en: 'The guard was undefended, so the queen captured it with check, and no other black piece can capture the queen or block the check: mate.',
        ru: 'Защитник сам был без защиты, поэтому ферзь взял его с шахом, а взять ферзя или закрыться от шаха чёрным нечем: мат.',
        kk: 'Қорғаушының өзі қорғаусыз еді. Уәзір оны алып, шах берді, ал қаралардың ешбір тасы уәзірді ала алмайды, шахтың жолын да бөгей алмайды: мат.',
      },
    },
    {
      type: 'explain',
      title: { en: 'Remove the guard', ru: 'Уберите защитника', kk: 'Қорғаушыны жойыңыз' },
      text: {
        en: `What if the guard is defended? Then count. Here the rook on e8 guards the back rank, and the rook on a8 defends it. But two white rooks attack e8.

The first captures: Rxe8+. Black captures in return: Rxe8. Now the second white rook captures too: Rxe8 is mate. Black had two rooks on the back rank, but White had two attackers and moved first, so the last capture was White's.`,
        ru: `А если сам защитник защищён? Тогда считайте. Здесь последнюю горизонталь охраняет ладья e8, а её защищает ладья a8. Но на e8 нападают две белые ладьи.

Первая берёт: Л:e8+. Чёрные берут в ответ: Л:e8. Тогда берёт вторая белая ладья: Л:e8 — мат. У чёрных на последней горизонтали было две ладьи, но и у белых два нападающих, а начинают белые, поэтому последнее взятие остаётся за ними.`,
        kk: `Ал қорғаушының өзі қорғалған болса ше? Онда санаңыз. Мұнда соңғы көлденең жолды e8 турасы қорғап тұр, ал оны a8 турасы қорғайды. Бірақ e8 шаршысына екі ақ тура шабуыл жасап тұр.

Бірінші ақ тура алады: Л:e8+. Қаралар жауап ретінде алады: Л:e8. Енді екінші ақ тура алады: Л:e8 — мат. Соңғы көлденең жолда қаралардың екі турасы болды, бірақ ақтар да екі турамен шабуылдады және бірінші болып жүрді, сондықтан соңғы алған да ақтар болды.`,
      },
      board: { fen: 'r3r1k1/5ppp/8/8/8/7P/4RPP1/4R1K1', arrows: [['e2', 'e8']] },
    },
    {
      type: 'line',
      // Mate in two, and the only one: the queen stands in front of the rook, so the rook
      // cannot take first. Black's reply is the only legal move. Taking the bishop instead,
      // Qxg7, loses to Rxd1# on White's own back rank.
      board: { fen: '1k1r3r/ppp2pbp/6p1/8/3Q4/8/PP3PPP/3R2K1 w - - 0 1' },
      prompt: {
        en: 'You play White. Give checkmate in two moves.',
        ru: 'Вы играете белыми. Поставьте мат в два хода.',
        kk: 'Сіз ақ таспен ойнайсыз. Екі жүрісте мат қойыңыз.',
      },
      moves: ['Qxd8+', 'Rxd8', 'Rxd8#'],
      hint: {
        en: 'Count the attackers and the guards of d8. Even a queen is not too much to give for the guard.',
        ru: 'Посчитайте, кто нападает на поле d8 и кто его защищает. За защитника не жалко отдать даже ферзя.',
        kk: 'Санаңыз: d8 шаршысына кім шабуыл жасап тұр, оны кім қорғап тұр? Қорғаушы үшін уәзірді де беруге болады.',
      },
      success: {
        en: 'The queen captured the guard on d8, the other black rook had to capture in return, and your rook captured this last guard with check: the king behind its pawns had no square.',
        ru: 'Ферзь взял защитника на d8, второй чёрной ладье пришлось взять в ответ, и ваша ладья с шахом взяла этого последнего защитника: королю за своими пешками уйти было некуда.',
        kk: 'Уәзір d8 шаршысындағы қорғаушыны алды, екінші қара тура жауап ретінде уәзірді алуға мәжбүр болды, ал тураңыз осы соңғы қорғаушыны алып, шах берді: сарбаздарының артындағы патшаның қашатын жері болмады.',
      },
    },
  ],
};
