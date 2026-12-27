import type { Lesson } from '../schema';

// The second piece of the course. The learner knows the board (files, ranks, diagonals,
// the names of the squares) and the rook: straight lines, no jumping, capturing.
//
// Its shape: how the bishop moves (steps 1 and 2), why it never leaves the colour of its
// square (3 to 5), what stops it and how it captures (6 to 9), and a last exercise that
// needs all of it: two bishops, three black pieces, one capture (10).
export const lesson: Lesson = {
  id: 'the-bishop',
  title: { en: 'The bishop', ru: 'Слон', kk: 'Піл' },
  summary: {
    en: 'The bishop moves along diagonals, any distance, on squares of one colour. It cannot jump, and it captures the way it moves.',
    ru: 'Слон ходит по диагоналям на любое число полей, всегда по полям одного цвета. Перепрыгивать не умеет, берёт так же, как ходит.',
    kk: 'Піл диагональмен кез келген қашықтыққа, тек бір түсті шаршылармен жүреді. Ол секіре алмайды, ал тасты қалай жүрсе, солай алады.',
  },
  steps: [
    {
      type: 'explain',
      title: { en: 'How the bishop moves', ru: 'Как ходит слон', kk: 'Піл қалай жүреді' },
      text: {
        en: `The **bishop** looks like a pointed hat with a small ball on top. Each side starts the game with two bishops: one stands next to the king and the other next to the queen.

The bishop moves along a diagonal, forwards or backwards, as many squares as you like. It never moves along a file or a rank.`,
        ru: `**Слон** похож на остроконечную шапку с шариком наверху. У белых и у чёрных по два слона. В начале партии один стоит рядом с королём, другой — рядом с ферзём.

Слон ходит по диагонали, вперёд или назад, на любое число полей. По вертикалям и горизонталям он не ходит.`,
        kk: `**Піл** ұшында кішкентай шары бар үшкір бас киімге ұқсайды. Ақтарда да, қараларда да екі пілден бар. Партия басында олардың бірі патшаның, екіншісі уәзірдің жанында тұрады.

Піл диагональмен, алға немесе артқа, кез келген қашықтыққа жүреді. Тік және көлденең жолмен ол жүрмейді.`,
      },
      // The square of the rook's first picture, so that the two can be compared.
      board: {
        fen: '8/8/8/8/3B4/8/8/8',
        arrows: [
          ['d4', 'a7'],
          ['d4', 'h8'],
          ['d4', 'a1'],
          ['d4', 'g1'],
        ],
      },
    },
    {
      type: 'collect',
      board: { fen: '8/8/8/8/8/8/8/2B5' },
      piece: 'c1',
      targets: ['g5', 'd8'],
      // The fewest moves are two: to g5 and on to d8. One to spare, as in the rook's
      // first drill. Whatever the way, the bishop stands on dark squares only.
      maxMoves: 3,
      prompt: {
        en: 'To collect a star, move the bishop onto its square. Collect both stars: you have three moves.',
        ru: 'Чтобы собрать звезду, пойдите слоном на её поле. Соберите обе звезды: у вас три хода.',
        kk: 'Жұлдызды алу үшін пілмен сол жұлдыз тұрған шаршыға жүріңіз. Екі жұлдызды да жинаңыз: сізде үш жүріс бар.',
      },
      success: {
        en: 'The bishop went along one diagonal and then along another, and every square it stood on was dark.',
        ru: 'Слон прошёл по одной диагонали, потом по другой — и всё время оставался на чёрных полях.',
        kk: 'Піл алдымен бір диагональмен, содан кейін екіншісімен жүрді, бірақ қара шаршылардан бір рет те шыққан жоқ.',
      },
    },
    {
      type: 'choice',
      board: { fen: '8/8/8/8/8/8/8/2B5', squares: ['c2'] },
      prompt: {
        en: 'The bishop is on c1. How many moves does it need to reach the marked square, c2?',
        ru: 'Слон стоит на c1. За сколько ходов он попадёт на отмеченное поле c2?',
        kk: 'Піл c1 шаршысында тұр. Ол белгіленген c2 шаршысына неше жүрісте жетеді?',
      },
      options: [
        { en: 'One move', ru: 'За один ход', kk: 'Бір жүрісте' },
        { en: 'Two moves', ru: 'За два хода', kk: 'Екі жүрісте' },
        {
          en: 'It can never get there',
          ru: 'Он никогда туда не попадёт',
          kk: 'Ол шаршыға ешқашан жете алмайды',
        },
      ],
      answer: 2,
      explain: {
        en: 'It can never get there. The bishop stands on a dark square, and all the squares of its diagonals are dark. Wherever it goes, it lands on a dark square again, and c2 is light.',
        ru: 'Никогда. Слон стоит на чёрном поле, и на его диагоналях все поля тоже чёрные. Куда бы он ни пошёл, он снова окажется на чёрном поле, а поле c2 — белое.',
        kk: 'Ешқашан. Піл қара шаршыда тұр, оның диагональдарындағы шаршылар да түгел қара. Қайда жүрсе де, ол тағы да қара шаршыға барады, ал c2 — ақ шаршы.',
      },
    },
    {
      type: 'explain',
      title: {
        en: 'One colour for the whole game',
        ru: 'Всю партию по полям одного цвета',
        kk: 'Партия бойы бір түсті шаршыларда',
      },
      text: {
        en: `The squares of a diagonal all have one colour, so a bishop stays on squares of one colour for the whole game.

Each side starts with two bishops, one on a light square and one on a dark square: the **light-squared bishop** and the **dark-squared bishop**. Here are White's two bishops, on f1 and on c1.

One bishop can reach only half of the squares on the board. Together the two can reach them all.`,
        ru: `На диагонали все поля одного цвета, поэтому слон всю партию ходит по полям одного цвета.

У каждой стороны два слона: в начале партии один стоит на белом поле, другой — на чёрном. Их так и называют: **белопольный слон** и **чернопольный слон**. Здесь стоят два слона белых, на f1 и на c1.

Одному слону доступна только половина полей доски. Вдвоём слоны достают до любого поля.`,
        kk: `Диагональдағы шаршылардың бәрі бір түсті, сондықтан піл партия бойы бір түсті шаршылармен ғана жүреді.

Әр жақтың екі пілі бар: партия басында бірі ақ шаршыда, екіншісі қара шаршыда тұрады. Оларды **ақ шаршылы піл** және **қара шаршылы піл** деп атайды. Мұнда ақтардың екі пілі тұр: f1 және c1 шаршыларында.

Бір піл тақтадағы шаршылардың жартысына ғана бара алады. Ал екеуі бірігіп кез келген шаршыға жетеді.`,
      },
      // White's bishops on their starting squares: c1 is dark, f1 is light.
      board: {
        fen: '8/8/8/8/8/8/8/2B2B2',
        arrows: [
          ['c1', 'a3'],
          ['c1', 'h6'],
          ['f1', 'a6'],
          ['f1', 'h3'],
        ],
      },
    },
    {
      type: 'select',
      // Dark squares: e3, b4, g7. Light squares: c4, which the bishop could take at
      // once, and f7, which it reaches in two moves (over h5).
      board: { fen: '8/5pp1/8/8/1pp5/4p3/4B3/8' },
      prompt: {
        en: 'This is a light-squared bishop. Select every black pawn that stands on a square the bishop can never reach.',
        ru: 'Это белопольный слон. Отметьте все чёрные пешки, которые стоят на полях, куда он никогда не попадёт.',
        kk: 'Бұл — ақ шаршылы піл. Ол ешқашан бара алмайтын шаршыларда тұрған барлық қара сарбазды белгілеңіз.',
      },
      answer: ['e3', 'b4', 'g7'],
      hint: {
        en: 'Look at the colour of the square under each pawn.',
        ru: 'Посмотрите, какого цвета поле под каждой пешкой.',
        kk: 'Әр сарбаздың астындағы шаршының түсіне қараңыз.',
      },
      success: {
        en: 'These three pawns stand on dark squares, where a light-squared bishop never lands: even the pawn on e3, right in front of it, is out of its reach.',
        ru: 'Эти три пешки стоят на чёрных полях, куда белопольный слон не попадёт никогда: даже пешка на e3, прямо перед ним, для него недосягаема.',
        kk: 'Бұл үш сарбаз қара шаршыларда тұр, ал ақ шаршылы піл ондай шаршыға ешқашан бара алмайды: тіпті дәл алдында тұрған e3 сарбазын да ала алмайды.',
      },
    },
    {
      type: 'explain',
      title: {
        en: 'What stops the bishop',
        ru: 'Что останавливает слона',
        kk: 'Пілді не тоқтатады',
      },
      text: {
        en: `Like the rook, the bishop cannot jump over other pieces.

Its own pieces stop it: here the white pawn closes the way to g5 and h6.

An enemy piece stops it too, but it can be captured: the bishop lands on the square of the black knight, and the knight is taken off the board. The bishop cannot go beyond that square in the same move.

The marked squares are all the squares this bishop can move to.`,
        ru: `Как и ладья, слон не умеет перепрыгивать через другие фигуры и пешки.

Свои фигуры и пешки его останавливают: здесь белая пешка закрыла путь на g5 и h6.

Чужая фигура или пешка тоже останавливает слона, но её можно взять: слон встаёт на поле чёрного коня, а коня снимают с доски. Пойти дальше этого поля тем же ходом нельзя.

Отмечены все поля, на которые может пойти этот слон.`,
        kk: `Тура сияқты піл де басқа тастардың үстінен секіре алмайды.

Өз тастары оны тоқтатады: мұнда ақ сарбаз g5 және h6 шаршыларына баратын жолды жауып тұр.

Қарсыластың тасы да пілді тоқтатады, бірақ оны алуға болады: піл қара ат тұрған шаршыға барады, ал ат тақтадан алынады. Сол жүріспен одан әрі өтуге болмайды.

Піл жүре алатын шаршылардың бәрі белгіленген.`,
      },
      board: {
        fen: '8/8/8/2n5/5P2/4B3/8/8',
        squares: ['d2', 'c1', 'f2', 'g1', 'd4', 'c5'],
        arrows: [['e3', 'c5']],
      },
    },
    {
      type: 'select',
      board: { fen: '8/3n4/8/5B2/8/3P4/8/8' },
      prompt: {
        en: 'Select every square this bishop can move to.',
        ru: 'Отметьте все поля, на которые может пойти этот слон.',
        kk: 'Ақ піл жүре алатын барлық шаршыны белгілеңіз.',
      },
      answer: ['g6', 'h7', 'g4', 'h3', 'e4', 'e6', 'd7'],
      hint: {
        en: 'Follow each diagonal until something is in the way. The square of an enemy piece counts: the bishop can capture there.',
        ru: 'Мысленно ведите слона по каждой диагонали, пока что-нибудь не встанет на пути. Поле чужой фигуры тоже считается: её можно взять.',
        kk: 'Пілді әр диагональмен, жолында бір тас кездескенше, ойша жүргізіп көріңіз. Қарсыластың тасы тұрған шаршы да есепке кіреді: ол тасты алуға болады.',
      },
      success: {
        en: 'The bishop stops on e4, just before the white pawn, and it can capture the black knight on d7 but cannot go on to c8.',
        ru: 'Слон останавливается на e4, перед белой пешкой, а чёрного коня на d7 может взять, но дальше, на c8, уже не пройдёт.',
        kk: 'Піл e4 шаршысында, ақ сарбаздың алдында тоқтайды, ал d7 шаршысындағы қара атты ала алады, бірақ одан әрі, c8 шаршысына өте алмайды.',
      },
    },
    {
      type: 'move',
      // A position made up for this lesson. The bishop has to go backwards, five squares
      // down the diagonal. Black's knight makes the material level once the rook is
      // taken (bishop against knight, four pawns each), so the capture stands out.
      board: { fen: '6k1/p4p1p/6pB/3n4/8/6P1/P4PKP/2r5 w - - 0 1' },
      prompt: {
        en: 'You play White. Capture the black rook.',
        ru: 'Вы играете белыми. Возьмите чёрную ладью.',
        kk: 'Сіз ақ таспен ойнайсыз. Қара тураны алыңыз.',
      },
      accept: ['Bxc1'],
      wrong: [
        {
          move: 'Bd2',
          text: {
            en: "The bishop stopped one square short of the rook: to capture, it has to land on the rook's own square.",
            ru: 'Слон остановился за одно поле до ладьи: чтобы взять её, нужно встать на то поле, где она стоит.',
            kk: 'Піл тураға бір шаршы жетпей тоқтады: тураны алу үшін ол тұрған шаршының өзіне бару керек.',
          },
        },
      ],
      hint: {
        en: 'A bishop moves backwards as well as forwards. Follow its diagonals towards your own side of the board.',
        ru: 'Слон ходит не только вперёд, но и назад. Проследите его диагонали в сторону вашего края доски.',
        kk: 'Піл алға ғана емес, артқа да жүреді. Оның диагональдарын тақтаның өзіңіз жақтағы шетіне дейін қарап шығыңыз.',
      },
      success: {
        en: 'The bishop moved backwards along its diagonal, from h6 all the way to c1, and captured the rook there.',
        ru: 'Слон прошёл назад по диагонали с h6 на c1 и встал на поле ладьи, поэтому ладью сняли с доски.',
        kk: 'Піл диагональмен артқа, h6 шаршысынан c1 шаршысына дейін жүріп, сонда тұрған тураны алды.',
      },
    },
    {
      type: 'collect',
      // Two diagonals lead from g1 towards the stars. The white pawn closes the one over
      // h2 for good; the black pawn closes the other and can be taken. Taking it is the
      // only way in three moves: without the white pawn, h2, c7, b6 would do as well.
      board: { fen: '8/8/8/4P3/3p4/8/8/6B1' },
      piece: 'g1',
      targets: ['b6', 'c7'],
      maxMoves: 3,
      prompt: {
        en: 'Collect both stars in three moves.',
        ru: 'Соберите обе звезды за три хода.',
        kk: 'Екі жұлдызды да үш жүрісте жинаңыз.',
      },
      success: {
        en: 'The bishop could not jump over its own pawn on the way to c7. But it could capture the black pawn on the way to b6, and that opened the way to both stars.',
        ru: 'Через свою пешку на пути к c7 слон перепрыгнуть не мог, зато взял чёрную пешку на пути к b6 — и путь к обеим звёздам открылся.',
        kk: 'Піл c7 шаршысына барар жолда өз сарбазының үстінен секіре алмады. Есесіне b6 шаршысына барар жолда қара сарбазды алды да, екі жұлдызға да жол ашылды.',
      },
    },
    {
      type: 'move',
      // The last exercise: the only capture on the board is Bxa7. The knight on c3 is
      // beside the light-squared bishop and on a dark square; the bishop on g6 is on
      // that bishop's diagonal, behind the pawn on e4. Level once the rook is taken: two
      // bishops against bishop and knight, four pawns each.
      board: { fen: '6k1/r4ppp/6b1/4p3/4P3/2nBBP2/6PP/6K1 w - - 0 1' },
      prompt: {
        en: 'You play White. One of your bishops can capture a black piece. Find that move.',
        ru: 'Вы играете белыми. Один из ваших слонов может взять чёрную фигуру. Найдите этот ход.',
        kk: 'Сіз ақ таспен ойнайсыз. Пілдеріңіздің бірі қара тасты ала алады. Сол жүрісті табыңыз.',
      },
      accept: ['Bxa7'],
      wrong: [
        {
          move: 'Bb6',
          text: {
            en: 'The right diagonal, but the bishop stopped too early: to capture the rook, it has to land on a7.',
            ru: 'Диагональ верная, но слон не дошёл до ладьи: чтобы взять её, он должен встать прямо на её поле.',
            kk: 'Диагональ дұрыс, бірақ піл тураға жетпей тоқтады: оны алу үшін a7 шаршысына, тураның дәл орнына бару керек.',
          },
        },
      ],
      hint: {
        en: 'Follow the diagonals of each bishop to the very end. A bishop cannot capture a piece that stands beside it or behind your own pawn.',
        ru: 'Проследите диагонали каждого слона до самого конца. Слон не может взять фигуру, которая стоит сбоку от него или прячется за вашей пешкой.',
        kk: 'Әр пілдің диагональдарын соңына дейін қарап шығыңыз. Піл өзімен қатар тұрған немесе сарбазыңыздың артына тығылған тасты ала алмайды.',
      },
      success: {
        en: "Only the rook on a7 stood on an open diagonal: the knight on c3 is on none of your bishops' diagonals, and your own pawn on e4 shields the bishop on g6.",
        ru: 'Только ладья на a7 стояла на открытой диагонали: конь на c3 не стоит ни на одной диагонали ваших слонов, а слона на g6 заслоняет ваша же пешка на e4.',
        kk: 'Ашық диагональда тек a7 турасы тұрған: c3 шаршысындағы ат екі піліңіздің де диагоналінде тұрған жоқ, ал g6 пілін e4 шаршысындағы өз сарбазыңыз қалқалап тұр.',
      },
    },
  ],
};
