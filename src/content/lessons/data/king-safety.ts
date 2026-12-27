import type { Lesson } from '../schema';

// King safety: castle early, watch f7 and f2, keep the pawn shield whole.
//
// Its shape: why the king has to leave the centre, seen from both sides of the board
// (steps 1 to 3), the squares that only the king guards, attacked and then defended
// (4 to 6), the pawns in front of the castled king (7 to 9), and a last exercise that
// needs all of it: a king still in the centre, an open file and a pawn that has left g7.
//
// The positions are made up for this lesson. Where the learner wins material, the
// position starts with the learner behind, so that only the answer puts things right;
// each comment says how the engine sees it.
export const lesson: Lesson = {
  id: 'king-safety',
  title: { en: 'King safety', ru: 'Безопасность короля', kk: 'Патшаның қауіпсіздігі' },
  summary: {
    en: 'Castle early, keep the pawns in front of your king where they are, and watch f7 and f2. A king left in the centre is hit along open lines.',
    ru: 'Рокируйтесь пораньше, не двигайте пешки перед королём и следите за полями f7 и f2. Короля в центре атакуют по открытым линиям.',
    kk: 'Рокировканы ерте жасаңыз, патша алдындағы сарбаздарға тимеңіз, f7 және f2 шаршыларын бақылаңыз. Орталықтағы патша қауіпте қалады.',
  },
  puzzleTheme: 'exposedKing',
  steps: [
    {
      type: 'explain',
      title: { en: 'Castle early', ru: 'Рокируйтесь пораньше', kk: 'Рокировканы ерте жасаңыз' },
      text: {
        en: `In the opening the centre pawns are often traded, and that makes **open files** in the middle: files with no pawns left on them. A king on its starting square stands on one of these, the e-file: the enemy queen and rooks give check along it and pin the pieces in front of the king.

So castle early, as a rule within the first ten moves. Here White has castled, and the white rook already pins a black knight to the king in the centre.`,
        ru: `В дебюте центральные пешки часто размениваются, и в середине доски появляются **открытые вертикали** — те, на которых пешек нет. Король на начальном поле стоит на одной из них, на вертикали e: чужие ферзь и ладьи объявляют по ней шах и связывают фигуры перед королём.

Поэтому рокируйтесь пораньше, обычно в первые десять ходов. Здесь белые уже рокировались, и их ладья связала чёрного коня: за ним стоит король, который остался в центре.`,
        kk: `Дебютте орталық сарбаздар жиі айырбасталады да, тақтаның ортасында **ашық тік жолдар** пайда болады: оларда бірде-бір сарбаз қалмайды. Бастапқы шаршысындағы патша солардың бірінде, e тік жолында тұрады. Қарсыластың уәзірі мен туралары сол жолмен шах беріп, патша алдындағы тастарды байлайды.

Сондықтан рокировканы ерте, әдетте алғашқы он жүрістің ішінде жасаңыз. Мұнда ақтар рокировка жасап үлгерді, олардың турасы қара атты байлап тұр: аттың артында орталықта қалған патша бар.`,
      },
      board: {
        fen: 'r1bqkb1r/pppp1ppp/2n5/8/3Pn3/5N2/PPP2PPP/RNBQR1K1',
        arrows: [['e1', 'e8']],
        squares: ['e4'],
      },
    },
    {
      type: 'move',
      // Material is level. The knight on e5 is pinned and Black is about to play d6.
      // White has no piece that can step in between on the e-file except the bishop on
      // c1, so castling stands out: the engine has O-O at -0.2, Be3 at -1.4, Kf1 at
      // -2.5 and everything else losing the knight.
      board: { fen: 'rnbqr1k1/pppp1pbp/5np1/4N3/3P4/6P1/PPP2PBP/RNBQK2R w KQ - 0 9' },
      prompt: {
        en: 'The black rook pins your knight on e5 to the king, and Black is ready to attack the knight with a pawn. Save the knight with a move that also makes the king safe.',
        ru: 'Чёрная ладья связала вашего коня e5: за ним стоит король. Чёрные готовы напасть на коня пешкой. Спасите коня ходом, который заодно обезопасит короля.',
        kk: 'Қара тура e5 шаршысындағы ақ атты байлап тұр: артында патшаңыз бар. Қаралар атқа сарбазбен шабуыл жасамақ. Бір жүріспен атты да құтқарып, патшаны да қауіпсіз жерге апарыңыз.',
      },
      accept: ['O-O'],
      wrong: [
        {
          move: 'Be3',
          text: {
            en: 'The bishop shields the king and frees the knight, but the king is still in the centre.',
            ru: 'Слон заслонил короля и освободил коня, но король остался в центре.',
            kk: 'Піл патшаны қалқалап, атты босатты, бірақ патша орталықта қалды.',
          },
        },
        {
          move: 'f4',
          text: {
            en: 'The pawn defends the knight, but the knight still cannot move, and after d6 Black wins it for a pawn.',
            ru: 'Пешка защитила коня, но ходить он по-прежнему не может, и после d6 чёрные выиграют его за пешку.',
            kk: 'Сарбаз атты қорғады, бірақ ат бәрібір жүре алмайды: d6 жүрісінен кейін қаралар оны бір сарбазға ұтып алады.',
          },
        },
        {
          move: 'Kf1',
          text: {
            en: 'The king has left the file, but now it can never castle, and the rook on h1 is shut in.',
            ru: 'Король ушёл с вертикали, но рокироваться он уже не сможет, а ладья h1 осталась взаперти.',
            kk: 'Патша тік жолдан кетті, бірақ енді рокировка жасай алмайды, ал h1 турасы қамалып қалды.',
          },
        },
      ],
      hint: {
        en: 'The pin is gone as soon as the king leaves the e-file. Which move takes it furthest away?',
        ru: 'Связка исчезнет, как только король уйдёт с вертикали e. Какой ход уводит его дальше всего?',
        kk: 'Патша e тік жолынан кетсе, байлам бірден жойылады. Қай жүріс оны ең алысқа апарады?',
      },
      success: {
        en: 'After castling the king is off the e-file, so the knight is no longer pinned and can move away when a pawn attacks it.',
        ru: 'После рокировки король ушёл с вертикали e, и конь больше не связан: если на него нападёт пешка, он просто отойдёт.',
        kk: 'Рокировка жасаған патша e тік жолынан кетті, сондықтан ат енді байланған емес: оған сарбаз шабуыл жасаса, ол басқа шаршыға кете алады.',
      },
    },
    {
      type: 'move',
      // White is a bishop down: the black knight has just captured it, coming from d4.
      // After Qe2+ and Qxb5 the material is level. The engine: Qe2+ -0.4, the next move
      // (c4) -4.6.
      board: { fen: 'r1bqkb1r/pppp1ppp/5n2/1n6/8/5N2/PPPP1PPP/RNBQ1RK1 w kq - 0 7' },
      prompt: {
        en: 'Black has just captured your bishop on b5 with a knight, and you cannot capture in return. But the black king is still in the centre, on an open file. Win the knight.',
        ru: 'Чёрные только что взяли конём вашего слона на b5, и взять в ответ нечем. Но чёрный король всё ещё в центре, на открытой вертикали. Выиграйте коня.',
        kk: 'Қаралар жаңа ғана атпен b5 шаршысындағы піліңізді алды, ал сіз ол атты бірден ала алмайсыз. Бірақ қара патша әлі орталықта, ашық тік жолда тұр. Қара атты ұтыңыз.',
      },
      accept: ['Qe2+'],
      wrong: [
        {
          move: 'Re1+',
          text: {
            en: 'That is check on the open file, but the rook attacks nothing else: Black blocks with the bishop and keeps the extra piece.',
            ru: 'Это шах по открытой вертикали, но больше ладья ни на что не нападает: чёрные закроются слоном и останутся с лишней фигурой.',
            kk: 'Бұл — ашық тік жолмен берілген шах, бірақ тура басқа ештеңеге шабуыл жасамайды: қаралар патшасын пілімен қалқалайды да, бір тасы артық болып қала береді.',
          },
        },
        {
          move: 'Qe1+',
          text: {
            en: 'That is check, but from e1 the queen does not attack the knight.',
            ru: 'Это шах, но с e1 ферзь не нападает на коня.',
            kk: 'Бұл — шах, бірақ e1 шаршысынан уәзір атқа шабуыл жасамайды.',
          },
        },
        {
          move: 'c4',
          text: {
            en: 'The pawn attacks the knight, but the knight just moves away, for example to d6.',
            ru: 'Пешка напала на коня, но он просто уйдёт, например на d6.',
            kk: 'Сарбаз атқа шабуыл жасады, бірақ ат кетіп қалады, мысалы, d6 шаршысына.',
          },
        },
      ],
      hint: {
        en: 'Look for a check on the open file that attacks the knight at the same time.',
        ru: 'Найдите такой шах по открытой вертикали, при котором под боем окажется и конь.',
        kk: 'Ашық тік жолмен шах беріп, сонымен бірге атқа да шабуыл жасайтын жүріс іздеңіз.',
      },
      success: {
        en: 'The queen gives check along the open e-file and attacks the knight along the diagonal: once Black has answered the check, you capture the knight.',
        ru: 'Ферзь объявил шах по открытой вертикали e и заодно напал на коня по диагонали: чёрные защитятся от шаха, и вы возьмёте коня.',
        kk: 'Уәзір ашық e тік жолымен шах беріп, диагональмен атқа да шабуыл жасады: қаралар шахтан қорғанады, ал сіз атты аласыз.',
      },
    },
    {
      type: 'explain',
      title: { en: 'The squares f7 and f2', ru: 'Поля f7 и f2', kk: 'Екі осал шаршы: f7 және f2' },
      text: {
        en: `At the start of the game two pawns are defended only by the king: f2 and f7. That is why early attacks so often aim at these squares. A bishop on c4 looks straight at f7, and a knight or the queen may join it.

Watch your own f-pawn and count the pieces that attack it. Castling helps here as well: the rook comes to stand right behind the pawn and defends it.`,
        ru: `В начале партии две пешки защищает только король: это пешки f2 и f7. Поэтому ранние атаки часто нацелены именно на них. Слон с c4 смотрит прямо на f7, а к нему может присоединиться конь или ферзь.

Следите за своей пешкой f и считайте, сколько фигур на неё нападает. Рокировка помогает и здесь: ладья встаёт прямо за пешкой и защищает её.`,
        kk: `Партияның басында екі сарбазды тек патша қорғайды: олар — f2 және f7 сарбаздары. Сондықтан ерте шабуылдар көбіне дәл осы шаршыларға бағытталады. Піл c4 шаршысынан f7 шаршысын көздеп тұрады, оған ат немесе уәзір қосылуы мүмкін.

Өзіңіздің f сарбазыңызға назар аударып, оған неше тас шабуыл жасап тұрғанын санап отырыңыз. Рокировка бұл жерде де көмектеседі: тура сарбаздың дәл артына келіп, оны қорғайды.`,
      },
      board: {
        fen: 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR',
        arrows: [
          ['e1', 'f2'],
          ['e8', 'f7'],
        ],
        squares: ['f2', 'f7'],
      },
    },
    {
      type: 'move',
      // After 1. e4 e5 2. Nf3 Nc6 3. Bc4 Nf6 4. d4 exd4 5. Ng5 h6. White is a pawn down
      // and the knight is attacked. The engine: Nxf7 +4.7, every other move -2 or worse
      // (Bxf7+ Ke7 leaves both white pieces attacked).
      board: { fen: 'r1bqkb1r/pppp1pp1/2n2n1p/6N1/2BpP3/8/PPP2PPP/RNBQK2R w KQkq - 0 6' },
      prompt: {
        en: 'Your bishop and your knight both attack f7, and only the king defends it. Black has just attacked the knight with a pawn. Do not retreat: find what you can win.',
        ru: 'Ваши слон и конь нападают на f7, а защищает это поле только король. Чёрные только что напали на коня пешкой. Не отступайте: найдите, что здесь можно выиграть.',
        kk: 'Сіздің ақ піліңіз бен ақ атыңыз f7 шаршысын шабуылдап тұр, оны тек патша қорғайды. Қаралар жаңа ғана атқа сарбазбен шабуыл жасады. Шегінбеңіз: бұл жерде не ұтуға болатынын табыңыз.',
      },
      accept: ['Nxf7'],
      wrong: [
        {
          move: 'Bxf7+',
          text: {
            en: 'That is check, but after the king goes to e7 both your bishop and your knight are attacked, and one of them is lost.',
            ru: 'Это шах, но король уйдёт на e7, и под боем окажутся и слон, и конь: одну из этих фигур вы потеряете.',
            kk: 'Бұл — шах, бірақ патша e7 шаршысына кеткен соң піл де, ат та шабуыл астында қалады: екеуінің бірінен айырыласыз.',
          },
        },
        {
          move: 'Nf3',
          text: {
            en: 'The knight is safe, but the chance is gone: f7 was attacked twice and defended only once.',
            ru: 'Конь спасён, но возможность упущена: на f7 нападали две фигуры, а защищал его один король.',
            kk: 'Ат құтылды, бірақ мүмкіндік қолдан шықты: f7 шаршысын екі тас шабуылдап тұрған еді, ал оны бір ғана патша қорғап тұрған.',
          },
        },
      ],
      hint: {
        en: 'Which capture on f7 attacks two black pieces at once?',
        ru: 'Какое взятие на f7 создаёт нападение сразу на две чёрные фигуры?',
        kk: 'Қай тасыңыз f7 сарбазын алса, бірден екі қара тасқа шабуыл жасайды?',
      },
      success: {
        en: 'The knight forks the queen and the rook, and the king cannot capture it, because the bishop on c4 defends it.',
        ru: 'Конь сделал вилку на ферзя и ладью, а взять его король не может: коня защищает слон c4.',
        kk: 'Ат уәзір мен тураға шанышқы жасады, ал патша оны ала алмайды: атты c4 пілі қорғап тұр.',
      },
    },
    {
      type: 'move',
      // After 1. e4 e5 2. Nf3 Nc6 3. Bc4 Bc5 4. d3 Nf6 5. Ng5. The engine: O-O +0.4 for
      // Black, then d5 and Rf8 at -0.4, and Qe7 drops the pawn on f7.
      board: {
        fen: 'r1bqk2r/pppp1ppp/2n2n2/2b1p1N1/2B1P3/3P4/PPP2PPP/RNBQK2R b KQkq - 2 5',
        orientation: 'black',
      },
      prompt: {
        en: 'You play Black. The white bishop and knight attack the pawn on f7, and only your king defends it. With one move, give it a second defender and make your king safe.',
        ru: 'Вы играете чёрными. Белые слон и конь нападают на пешку f7, а защищает её только король. Одним ходом дайте ей второго защитника и уведите короля в безопасное место.',
        kk: 'Сіз қара таспен ойнайсыз. Ақ піл мен ақ ат f7 сарбазын шабуылдап тұр, оны тек патшаңыз қорғайды. Бір жүріспен сарбазға екінші қорғаушы беріп, патшаны қауіпсіз жерге апарыңыз.',
      },
      accept: ['O-O'],
      wrong: [
        {
          move: 'Rf8',
          text: {
            en: 'The rook defends the pawn, but the king stays in the centre and can no longer castle on this side.',
            ru: 'Ладья защитила пешку, но король остался в центре, а рокироваться в эту сторону он уже не сможет.',
            kk: 'Тура сарбазды қорғады, бірақ патша орталықта қалды және бұл жаққа енді рокировка жасай алмайды.',
          },
        },
        {
          move: 'Qe7',
          text: {
            en: 'The queen defends f7, but the white bishop still captures there with check: you lose the pawn, and the king has to move.',
            ru: 'Ферзь защитил f7, но белый слон всё равно возьмёт там с шахом: пешка потеряна, а королю придётся ходить.',
            kk: 'Уәзір f7 сарбазын қорғады, бірақ ақ піл оны бәрібір шах беріп алады: сарбаздан айырыласыз, ал патшаңыз жүруге мәжбүр болады.',
          },
        },
        {
          move: 'h6',
          text: {
            en: 'The pawn attacks the knight, but the knight captures on f7 and forks the queen and the rook.',
            ru: 'Пешка напала на коня, но он возьмёт на f7 и сделает вилку на ферзя и ладью.',
            kk: 'Сарбаз атқа шабуыл жасады, бірақ ат f7 сарбазын алып, уәзір мен тураға шанышқы жасайды.',
          },
        },
      ],
      hint: {
        en: 'One move brings a rook right behind the pawn and hides the king.',
        ru: 'Есть ход, после которого ладья встанет прямо за пешкой, а король спрячется.',
        kk: 'Бір жүріспен тураны сарбаздың дәл артына қойып, патшаны жасыруға болады.',
      },
      success: {
        en: 'After castling the rook defends the pawn as well: two attackers now face two defenders, and your king is safe.',
        ru: 'После рокировки пешку защищает ещё и ладья: теперь против двух нападающих два защитника, а король в безопасности.',
        kk: 'Рокировкадан кейін сарбазды тура да қорғайды: енді шабуылдап тұрған екі тасқа қарсы екі қорғаушы бар, ал патшаңыз қауіпсіз жерде.',
      },
    },
    {
      type: 'explain',
      title: { en: 'The pawn shield', ru: 'Пешечное прикрытие', kk: 'Сарбаз қалқаны' },
      text: {
        en: `After castling, the three pawns in front of the king are its **pawn shield**. While they stand on their starting squares, it is hard for enemy pieces to get near the king.

A pawn never moves back. Once it has advanced, it no longer guards the squares it guarded before, and enemy pieces can settle there. So leave the pawns in front of your castled king alone unless you have a good reason, such as making an escape square.`,
        ru: `После рокировки три пешки перед королём — его **пешечное прикрытие**. Пока они стоят на начальных полях, чужим фигурам трудно подобраться к королю.

Назад пешка не ходит. Сделав ход, она уже не защищает те поля, которые защищала раньше, и там могут устроиться чужие фигуры. Поэтому после рокировки двигайте пешки перед королём только по веской причине, например чтобы сделать форточку.`,
        kk: `Рокировкадан кейін патшаның алдында тұрған үш сарбаз — оның **сарбаз қалқаны**. Олар бастапқы шаршыларында тұрғанда, қарсыластың тастарына патшаға жақындау қиын.

Сарбаз артқа жүрмейді. Алға жүрген сарбаз бұрын қорғаған шаршыларын енді қорғамайды, ол жерге қарсыластың тастары орнығып алуы мүмкін. Сондықтан рокировкадан кейін патша алдындағы сарбаздарға себепсіз тимеңіз. Жақсы себептің бірі — патшаға қашатын шаршы жасау.`,
      },
      board: {
        fen: 'r1bq1rk1/ppp2ppp/2np1n2/2b1p3/2B1P3/2NP1N2/PPP2PPP/R1BQ1RK1',
        squares: ['f2', 'g2', 'h2', 'f7', 'g7', 'h7'],
      },
    },
    {
      type: 'select',
      // Black has no dark-squared bishop and no pawn on e7, so nothing but the pawn on
      // g7 guarded f6 and h6.
      board: { fen: 'r1b2rk1/ppp2p1p/1qnp2p1/4p1B1/4P3/2NP4/PPPQ1PPP/R4RK1' },
      prompt: {
        en: 'Black has moved the pawn from g7 to g6. Select the two squares that this pawn guarded while it stood on g7.',
        ru: 'Чёрные пошли пешкой с g7 на g6. Отметьте два поля, которые эта пешка защищала, пока стояла на g7.',
        kk: 'Қаралар g7 шаршысынан g6 шаршысына сарбазбен жүрді. Осы сарбаз g7 шаршысында тұрғанда қорғаған екі шаршыны белгілеңіз.',
      },
      answer: ['f6', 'h6'],
      hint: {
        en: 'A pawn guards the two squares diagonally in front of it.',
        ru: 'Пешка защищает два поля перед собой по диагонали.',
        kk: 'Сарбаз алдындағы екі шаршыны қорғайды: екеуі де одан диагональмен бір шаршы алда жатыр.',
      },
      success: {
        en: 'No other black pawn can guard f6 and h6 now, and the white bishop already attacks both of these squares close to the king.',
        ru: 'Другой пешкой чёрным поля f6 и h6 уже не защитить, а белый слон держит под боем и то и другое — совсем рядом с королём.',
        kk: 'Енді f6 және h6 шаршыларын бірде-бір қара сарбаз қорғай алмайды, ал ақ піл екеуін де шабуылдап тұр, әрі олар қара патшаның дәл қасында.',
      },
    },
    {
      type: 'move',
      // The game of the step before, two moves on: White has played Bf6 and Qh6, the
      // black knight has gone from c6 to d4 and captured on c2.
      board: { fen: 'r1b2rk1/ppp2p1p/1q1p1BpQ/4p3/4P3/2NP4/PPn2PPP/R4RK1 w - - 0 14' },
      prompt: {
        en: 'The white bishop and queen now stand on the two squares that the pawn on g7 used to guard. Give checkmate.',
        ru: 'Белые слон и ферзь заняли те самые два поля, которые раньше защищала пешка с g7. Поставьте мат.',
        kk: 'Ақ піл мен ақ уәзір бұрын g7 сарбазы қорғаған екі шаршыға орналасты. Мат қойыңыз.',
      },
      accept: ['Qg7#'],
      anyMate: true,
      wrong: [
        {
          move: 'Qxh7+',
          text: {
            en: 'That is check, but the queen is undefended on h7, and the king captures it.',
            ru: 'Это шах, но на h7 ферзь не защищён, и король его возьмёт.',
            kk: 'Бұл — шах, бірақ уәзір h7 шаршысында қорғаусыз, сондықтан патша оны алады.',
          },
        },
        {
          move: 'Qxf8+',
          text: {
            en: 'That is check, but the queen is undefended on f8, and the king captures it.',
            ru: 'Это шах, но на f8 ферзь не защищён, и король его возьмёт.',
            kk: 'Бұл — шах, бірақ уәзір f8 шаршысында қорғаусыз, сондықтан патша оны алады.',
          },
        },
      ],
      hint: {
        en: 'The queen needs a square next to the king on which the bishop defends it.',
        ru: 'Ферзю нужно поле рядом с королём, на котором его защищает слон.',
        kk: 'Уәзірге патшаның қасынан піл қорғап тұрған шаршы керек.',
      },
      success: {
        en: 'The bishop on f6 defends the queen on g7: both pieces came in through the squares the pawn no longer guarded.',
        ru: 'Слон f6 защищает ферзя на g7: обе фигуры подошли к королю через поля, которые пешка перестала защищать.',
        kk: 'Уәзірді g7 шаршысында f6 пілі қорғап тұр: екі тас та патшаға сарбаз қорғамай қалған шаршылар арқылы жақындады.',
      },
    },
    {
      type: 'line',
      // Black is a pawn up and may castle on the next move. Every black reply is the
      // only legal move, and the engine finds no other mate in three: its second
      // choice (Bf6) is worth less than a pawn.
      board: { fen: 'rnb1k2r/pppp1p1p/6p1/6B1/8/8/PPP2PPP/RN3RK1 w kq - 0 12' },
      prompt: {
        en: 'Black is a pawn up and is ready to castle on the next move. Do not allow it: give checkmate in three moves.',
        ru: 'У чёрных лишняя пешка, и следующим ходом они собираются рокироваться. Не дайте им этого сделать: поставьте мат в три хода.',
        kk: 'Қаралардың бір сарбазы артық, келесі жүрісте олар рокировка жасамақ. Оған жол бермеңіз: үш жүрісте мат қойыңыз.',
      },
      moves: ['Re1+', 'Kf8', 'Bh6+', 'Kg8', 'Re8#'],
      hint: {
        en: 'Which open file leads straight to the king? Every move of yours is a check.',
        ru: 'Какая открытая вертикаль ведёт прямо к королю? Каждый ваш ход — шах.',
        kk: 'Қай ашық тік жол қара патшаға апарады? Сіздің әр жүрісіңіз — шах.',
      },
      success: {
        en: 'The rook used the open e-file, and the bishop used h6, a square the g-pawn no longer guards: one move later Black would have castled.',
        ru: 'Ладье помогла открытая вертикаль e, а слону — поле h6, которое пешка g больше не защищает: ещё ход, и чёрные успели бы рокироваться.',
        kk: 'Тураға ашық e тік жолы, ал пілге g сарбазы енді қорғамайтын h6 шаршысы көмектесті. Тағы бір жүріс болғанда, қаралар рокировка жасап үлгерер еді.',
      },
    },
  ],
};
