import type { Lesson } from '../schema';

// Check, lesson 10 of Level 0. The learner knows attacks and the four answers to them
// (lesson 9), and that the king may not step onto an attacked square (lesson 5). Check
// is that attack on the king, with the rule that it has to be answered at once.
//
// Its shape: what check is, seen from the side that gives it (steps 1 and 2); the three
// ways out in one picture (3) and one exercise for each: the king moves, the checking
// piece is captured, the check is blocked (4 to 6); the moves that are not allowed, and
// why the king is never captured (7 and 8); a last exercise in which all three ways are
// open and two of them cost the queen (9).
//
// Checkmate is the next lesson, so in no position here can the side to move give mate.
export const lesson: Lesson = {
  id: 'check',
  title: { en: 'Check', ru: 'Шах', kk: 'Шах' },
  summary: {
    en: 'A king under attack is in check and must get out at once: move the king, capture the checking piece or block.',
    ru: 'Нападение на короля — это шах. От шаха нужно избавиться сразу: уйти королём, взять напавшую фигуру или закрыться.',
    kk: 'Патшаға жасалған шабуыл — шах. Одан бірден құтылу керек: патшамен кету, шах берген тасты алу немесе араға тас қою.',
  },
  steps: [
    {
      type: 'explain',
      title: { en: 'The king under attack', ru: 'Король под боем', kk: 'Патша шабуыл астында' },
      text: {
        en: `When a piece attacks the enemy king, the king is in **check**. Here the white rook attacks the black king: Black is in check. We say that the rook gives check.

Check is not like other attacks: you cannot ignore it. The player whose king is in check must get the king out of check with the very next move.`,
        ru: `Нападение на короля — это **шах**. Здесь белая ладья напала на чёрного короля: чёрным шах. Говорят, что ладья объявила шах.

Шах — не обычное нападение: оставить его без ответа нельзя. Тот, чьему королю объявлен шах, обязан избавиться от шаха следующим же ходом.`,
        kk: `Патшаға жасалған шабуылды **шах** дейді. Мұнда ақ тура қара патшаны шабуылдап тұр, яғни қара патша шах астында. Мұндайда «тура шах берді» дейді.

Шах — жай шабуыл емес: оған жауап бермей қоюға болмайды. Патшасы шах астында қалған ойыншы дәл келесі жүрісінде шахтан құтылуға міндетті.`,
      },
      board: { fen: '4k3/8/8/8/8/8/8/4R1K1', arrows: [['e1', 'e8']] },
    },
    {
      type: 'select',
      // The queen gives check along a rank, a diagonal and a file. From d4 it would stand
      // on the king's diagonal too, but the pawn on e5 is in the way (and from a1 the
      // black rook as well, so the success text does not speak of a1). None
      // of the three checks is mate, and none of them loses the queen.
      board: { fen: '8/p6p/5kp1/4p3/8/8/1r3PPP/3Q2K1 w - - 0 1' },
      prompt: {
        en: "It is White's move. Select every square the white queen can move to with check.",
        ru: 'Ход белых. Отметьте все поля, на которые белый ферзь может пойти с шахом.',
        kk: 'Ақтар жүреді. Ақ уәзір қай шаршыларға барса, шах береді? Соның бәрін белгілеңіз.',
      },
      answer: ['d6', 'd8', 'f3'],
      hint: {
        en: "The queen gives check from a square on the king's file, rank or diagonal, as long as nothing stands between them.",
        ru: 'Ферзь объявляет шах с поля, которое лежит на одной вертикали, горизонтали или диагонали с королём, если между ними пусто.',
        kk: 'Уәзір патшамен бір тік жолда, бір көлденең жолда немесе бір диагональда тұрса, шах береді. Тек араларында ештеңе болмауы керек.',
      },
      success: {
        en: 'From d6 the queen attacks the king along the rank, from d8 along a diagonal and from f3 along the file. On d4 it would not give check: the pawn on e5 is in its way.',
        ru: 'С поля d6 ферзь нападает на короля по горизонтали, с d8 — по диагонали, с f3 — по вертикали, а с d4 шаха нет: мешает пешка e5.',
        kk: 'Уәзір патшаны d6 шаршысынан көлденең жолмен, d8 шаршысынан диагональмен, f3 шаршысынан тік жолмен шабуылдайды. Ал d4 шаршысынан шах бере алмайды: e5 сарбазы кедергі.',
      },
    },
    {
      type: 'explain',
      title: {
        en: 'Three ways out of check',
        ru: 'Три способа уйти от шаха',
        kk: 'Шахтан құтылудың үш жолы',
      },
      text: {
        en: `A check can be answered in three ways.

Move the king to a square that is not attacked. Capture the piece that gives check. Or block: put a piece between the checking piece and the king. Defending, the fourth answer to an attack, is no use here: the king cannot be given up.

Here the bishop gives check. White can step aside with the king, capture the bishop with the knight, or block the diagonal with the pawn.

While the king is in check, no other move is allowed.`,
        ru: `Ответить на шах можно тремя способами.

Уйти королём на поле, которое не под боем. Взять того, кто объявил шах. Или закрыться — поставить между ним и королём свою фигуру или пешку. Защита, четвёртый ответ на нападение, здесь не годится: отдавать короля нельзя.

Здесь шах объявил слон. Белые могут отойти королём, взять слона конём или перекрыть диагональ пешкой.

Пока король под шахом, никакой другой ход сделать нельзя.`,
        kk: `Шахтан үш жолмен құтылуға болады.

Патшамен шабуыл астында емес шаршыға кету. Шах берген тасты алу. Немесе араға тас қою, яғни шахтың жолын өз тасыңызбен бөгеу. Шабуылға берілетін төртінші жауап — қорғау — мұнда жарамайды: патшаны беруге болмайды.

Мұнда шахты піл беріп тұр. Ақтар патшасымен бұрышқа кете алады, пілді атпен ала алады немесе диагональды сарбазбен жаба алады.

Патша шах астында тұрғанда басқа ешқандай жүріс жасауға болмайды.`,
      },
      // White has four legal moves here: the three with arrows, and the king to f1.
      // The pawn that blocks on e3 is guarded by the rook behind it.
      board: {
        fen: '6k1/8/8/2b5/N7/8/4P1PP/4R1K1 w - - 0 1',
        arrows: [
          ['g1', 'h1'],
          ['a4', 'c5'],
          ['e2', 'e3'],
        ],
      },
    },
    {
      type: 'move',
      // The king moves. It is the only legal move: the rook holds the first rank, the
      // knight holds g2, nothing can take the rook or step in between. The learner
      // finds out which squares are not safe, and the success text says why.
      board: { fen: '6k1/R4ppp/8/1N6/3p4/4n1PP/1P3P2/2r3K1 w - - 0 1' },
      prompt: {
        en: 'You play White. The black rook gives check. Move the king to a square where nothing attacks it.',
        ru: 'Вы играете белыми. Чёрная ладья объявила шах. Уйдите королём на поле, которое не под боем.',
        kk: 'Сіз ақ таспен ойнайсыз. Қара тура шах берді. Патшаңызбен шабуыл астында емес шаршыға кетіңіз.',
      },
      accept: ['Kh2'],
      hint: {
        en: "Anywhere on the first rank the king would still be on the rook's line. Which of the other squares next to the king does the black knight attack?",
        ru: 'На первой горизонтали ладья достанет короля везде. А какое из остальных полей рядом с королём под боем чёрного коня?',
        kk: 'Бірінші көлденең жолда патша қайда барса да, тураның шабуылынан құтылмайды. Ал оның жанындағы қалған шаршылардың қайсысын қара ат шабуылдап тұр?',
      },
      success: {
        en: "On f1 and on h1 the king would still be on the rook's line, and the knight attacks g2, so h2 was the only safe square.",
        ru: 'И на f1, и на h1 король остался бы на линии ладьи, а поле g2 под боем коня, поэтому безопасное поле было только одно: h2.',
        kk: 'Патша f1 немесе h1 шаршысына барса, тураның шабуылында қалар еді, ал g2 шаршысын қара ат шабуылдап тұр. Қауіпсіз шаршы біреу ғана еді: h2.',
      },
    },
    {
      type: 'move',
      // The checking piece is captured. The king has three squares as well, but then
      // Black stays a knight up; after the capture the game is level.
      board: { fen: '3r2k1/pp2bppp/8/8/8/5nP1/PP2BP1P/R5K1 w - - 0 1' },
      prompt: {
        en: 'You play White. The black knight gives check, and a knight cannot be blocked. This time there is something better than a king move: capture the checking piece.',
        ru: 'Вы играете белыми. Чёрный конь объявил шах, а от коня не закрыться. На этот раз есть ответ лучше, чем отход короля: возьмите фигуру, объявившую шах.',
        kk: 'Сіз ақ таспен ойнайсыз. Қара ат шах берді, ал аттың жолын бөгеу мүмкін емес. Бұл жолы патшамен кеткеннен де жақсы жауап бар: шах берген тасты алыңыз.',
      },
      accept: ['Bxf3'],
      wrong: [
        {
          move: 'Kg2',
          text: {
            en: 'The king is out of check, but the knight could have been captured at once, and now it will jump away.',
            ru: 'Король ушёл от шаха, но коня можно было сразу взять, а теперь он ускачет.',
            kk: 'Патша шахтан құтылды, бірақ қара атты бірден алуға болатын еді, ал енді ол секіріп кетеді.',
          },
        },
        {
          move: 'Kh1',
          text: {
            en: 'The king is out of check, but the knight could simply have been captured.',
            ru: 'Король ушёл от шаха, но коня можно было просто взять.',
            kk: 'Патша шахтан құтылды, бірақ қара атты жай ғана алып қоюға болатын еді.',
          },
        },
      ],
      hint: {
        en: "Which white piece can reach the knight's square?",
        ru: 'Какая белая фигура достаёт до поля, на котором стоит конь?',
        kk: 'Қара ат тұрған шаршыға қай ақ тас жете алады?',
      },
      success: {
        en: 'The bishop captured the knight, so the check is gone and Black has lost a knight for nothing.',
        ru: 'Слон взял коня: шаха больше нет, а чёрные отдали коня даром.',
        kk: 'Піл қара атты алды: енді шах та жоқ, қаралар да бір аттан тегін айырылды.',
      },
    },
    {
      type: 'move',
      // The check is blocked, with the learner as Black for once. The king has no
      // square, nothing takes the rook, and two pieces can step in between: the rook on
      // f8, where nothing guards it, and the bishop on g8, next to the king. Rook and
      // bishop against rook and knight: level.
      board: {
        fen: '3R3k/p5pp/4b3/5r2/8/5NP1/P4PKP/8 b - - 0 1',
        orientation: 'black',
      },
      prompt: {
        en: 'You play Black. Your king is in check and has no square to go to. Block the check without losing a piece.',
        ru: 'Вы играете чёрными. Вашему королю шах, а уйти ему некуда. Закройтесь от шаха так, чтобы не потерять фигуру.',
        kk: 'Сіз қара таспен ойнайсыз. Патшаңыз шах астында, кететін жері жоқ. Араға тас қойыңыз, бірақ одан айырылып қалмаңыз.',
      },
      accept: ['Bg8'],
      wrong: [
        {
          move: 'Rf8',
          text: {
            en: 'The rook blocks the check, but nothing defends it on f8: the white rook captures it, and it is check again.',
            ru: 'Ладья закрыла короля от шаха, но на f8 её никто не защищает: белая ладья возьмёт её, и снова будет шах.',
            kk: 'Тура араға тұрды, бірақ оны f8 шаршысында ешқандай тас қорғамайды: ақ тура оны алып, тағы шах береді.',
          },
        },
      ],
      hint: {
        en: 'Two of your pieces can block. Which of them will be defended on its new square?',
        ru: 'Закрыться могут две ваши фигуры. Какая из них на новом поле будет защищена?',
        kk: 'Араға екі тасыңыздың бірін қоя аласыз. Қайсысы жаңа шаршысында қорғалған болады?',
      },
      success: {
        en: 'The bishop stands between the rook and the king, and the king defends it: if the rook captures the bishop, the king captures the rook.',
        ru: 'Слон встал между ладьёй и королём, и король его защищает: если ладья возьмёт слона, король возьмёт ладью.',
        kk: 'Піл тура мен патшаның арасына тұрды, ал пілді патшаның өзі қорғап тұр: тура пілді алса, патша тураны алады.',
      },
    },
    {
      type: 'explain',
      title: {
        en: 'Moves that are not allowed',
        ru: 'Ходы, которые делать нельзя',
        kk: 'Жасауға болмайтын жүрістер',
      },
      text: {
        en: `A move that leaves your own king in check is not allowed. That is why the king may not step onto an attacked square. It is also why a piece that shields the king may not step aside. Here the white knight cannot move at all: without it, the black rook would give check.

So in chess the king is never captured. The game never gets that far. The next lesson shows how it ends instead.`,
        ru: `Ход, после которого ваш король остаётся под шахом, сделать нельзя. Поэтому король не может встать на поле, которое под боем. По той же причине нельзя увести фигуру, которая заслоняет короля. Здесь белый конь не может сделать ни одного хода: без него чёрная ладья объявила бы шах.

Вот почему короля в шахматах никогда не берут: до этого просто не доходит. А чем тогда кончается партия, вы узнаете в следующем уроке.`,
        kk: `Өз патшаңыз шах астында қалатын жүріс жасауға болмайды. Патшаның шабуыл астындағы шаршыға бара алмайтыны содан. Сол себепті патшаны қалқалап тұрған тасты да жолдан әкетуге болмайды. Мұнда ақ ат бірде-бір жүріс жасай алмайды: ол кетсе, қара тура шах берер еді.

Демек, шахматта патшаны ешқашан алмайды: іс оған жетпейді. Ал партия қалай аяқталатынын келесі сабақта білесіз.`,
      },
      board: {
        fen: '4r1k1/8/8/8/4N3/8/8/4K3 w - - 0 1',
        arrows: [['e8', 'e1']],
        squares: ['e4'],
      },
    },
    {
      type: 'choice',
      // The knight could take a queen, and may not: it stands between the bishop on b6
      // and its king. The third option is true as far as it goes (the pawn does defend
      // the queen) and is no reason: a queen for a knight would be a fine deal.
      board: {
        fen: '6k1/p4ppp/1b2p3/3q4/8/4N3/PP4PP/2R3K1 w - - 0 1',
        squares: ['e3', 'd5'],
      },
      prompt: {
        en: "It is White's move. May the white knight capture the black queen?",
        ru: 'Ход белых. Может ли белый конь взять чёрного ферзя?',
        kk: 'Ақтар жүреді. Ақ ат қара уәзірді ала ала ма?',
      },
      options: [
        {
          en: 'Yes: a queen for a knight is a fine deal',
          ru: 'Да: отдать коня за ферзя выгодно',
          kk: 'Иә: ат беріп, уәзір алу тиімді',
        },
        {
          en: 'No: the white king would be left in check',
          ru: 'Нет: белый король остался бы под шахом',
          kk: 'Жоқ: ақ патша шах астында қалар еді',
        },
        {
          en: 'No: the pawn on e6 defends the queen',
          ru: 'Нет: ферзя защищает пешка e6',
          kk: 'Жоқ: уәзірді e6 сарбазы қорғап тұр',
        },
      ],
      // Counted from 0: the second option.
      answer: 1,
      explain: {
        en: 'The knight stands between the black bishop and the white king. If it moved away, even to capture a queen, the bishop would give check, and a move that leaves your own king in check is not allowed.',
        ru: 'Конь стоит между чёрным слоном и белым королём. Если он уйдёт, пусть даже взяв ферзя, слон объявит шах. А ход, после которого свой король остаётся под шахом, сделать нельзя.',
        kk: 'Жоқ. Ақ ат қара піл мен ақ патшаның арасында тұр. Ол орнынан кетсе, тіпті уәзірді алса да, піл шах берген болады. Ал өз патшаңыз шах астында қалатын жүріс жасауға болмайды.',
      },
    },
    {
      type: 'move',
      // All three ways out are legal, one move each. Taking the bishop loses the queen
      // to the pawn on d6, blocking loses it to the bishop; only the king's step into
      // the corner costs nothing. Equal material, and the game stays level after it.
      board: { fen: 'r5k1/p3qppp/3p4/2b5/4P3/8/PPQ3PP/R4BK1 w - - 0 1' },
      prompt: {
        en: 'You play White. Black has just given check. Find the best answer.',
        ru: 'Вы играете белыми. Чёрные только что объявили шах. Найдите лучший ответ.',
        kk: 'Сіз ақ таспен ойнайсыз. Қаралар жаңа ғана шах берді. Ең дұрыс жауапты табыңыз.',
      },
      accept: ['Kh1'],
      wrong: [
        {
          move: 'Qxc5',
          text: {
            en: 'The queen captured the checking bishop, but the pawn on d6 defends it and captures the queen.',
            ru: 'Ферзь взял слона, объявившего шах, но слона защищает пешка d6, и она возьмёт ферзя.',
            kk: 'Уәзір шах берген пілді алды, бірақ пілді d6 сарбазы қорғап тұр: енді ол уәзірді алады.',
          },
        },
        {
          move: 'Qf2',
          text: {
            en: 'The queen blocks the check, but the bishop simply captures the queen.',
            ru: 'Ферзь закрыл короля от шаха, но слон просто возьмёт ферзя.',
            kk: 'Уәзір араға тұрды, бірақ піл уәзірді ала салады.',
          },
        },
      ],
      hint: {
        en: 'All three ways out of check are open to you. Look at each of them: what would Black capture next?',
        ru: 'У вас есть все три способа уйти от шаха. Проверьте каждый: что чёрные возьмут в ответ?',
        kk: 'Мұнда шахтан үш жолмен де құтылуға болады. Әрқайсысын тексеріңіз: содан кейін қаралар нені алады?',
      },
      success: {
        en: "The king's step into the corner costs nothing, while capturing the bishop or blocking the check would have cost White the queen.",
        ru: 'Отойдя королём в угол, белые ничего не теряют, а взять слона или закрыться от шаха значило бы отдать ферзя.',
        kk: 'Патша бұрышқа кетті, ақтар ештеңе жоғалтқан жоқ. Ал пілді алса немесе араға тас қойса, уәзірінен айырылар еді.',
      },
    },
  ],
};
