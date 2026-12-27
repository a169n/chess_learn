import type { Lesson } from '../schema';

// The pawn: one square forward and never back (step 1), two from the starting square (2
// and 3), the capture (4 and 5), what blocks a pawn (6 and 7), Black's pawns, which go
// the other way (8), a capture in a game position (9), and a last exercise that needs
// the double step, two captures and a blocked file (10).
//
// En passant and promotion have lessons of their own: the text on the capture says
// that two special rules are still to come, and no pawn here can reach its last rank.
export const lesson: Lesson = {
  id: 'the-pawn',
  title: { en: 'The pawn', ru: 'Пешка', kk: 'Сарбаз' },
  summary: {
    en: 'The pawn moves straight forward and captures diagonally. It never goes back, and anything that stands in front of it blocks it.',
    ru: 'Пешка ходит прямо вперёд, а берёт по диагонали. Назад она не ходит, и всё, что стоит прямо перед ней, её останавливает.',
    kk: 'Сарбаз түзу алға жүреді, ал тасты диагональмен алады. Ол артқа жүрмейді, дәл алдында тұрған кез келген тас оны тоқтатады.',
  },
  steps: [
    {
      type: 'explain',
      title: { en: 'How the pawn moves', ru: 'Как ходит пешка', kk: 'Сарбаз қалай жүреді' },
      text: {
        en: `The **pawn** is the smallest piece, and each side has eight of them. At the start they stand in a row in front of the other pieces: White's pawns on the second rank, Black's on the seventh.

A pawn moves one square straight forward. It never moves backwards or sideways. White's pawns go up the board and Black's go down, towards each other.`,
        ru: `**Пешка** ниже любой фигуры, зато пешек много: по восемь у белых и у чёрных. В начале партии они стоят в ряд перед фигурами: белые — на второй горизонтали, чёрные — на седьмой.

Пешка ходит на одно поле прямо вперёд. Назад и вбок пешки не ходят. Белые пешки идут вверх по доске, чёрные — вниз, навстречу белым.`,
        kk: `**Сарбаз** — ең кішкентай тас, есесіне саны көп: ақтарда да, қараларда да сегіз сарбаздан бар. Партия басында олар басқа тастардың алдында қатар тұрады: ақ сарбаздар — екінші көлденең жолда, қара сарбаздар — жетінші көлденең жолда.

Сарбаз түзу алға бір шаршыға жүреді. Артқа да, бүйірге де жүрмейді. Ақ сарбаздар тақтаның жоғарғы жағына, қара сарбаздар төменгі жағына қарай, бір-біріне қарсы жүреді.`,
      },
      board: {
        fen: '8/8/5p2/8/2P5/8/8/8',
        arrows: [
          ['c4', 'c5'],
          ['f6', 'f5'],
        ],
      },
    },
    {
      type: 'explain',
      title: { en: "A pawn's first move", ru: 'Первый ход пешки', kk: 'Сарбаздың алғашқы жүрісі' },
      text: {
        en: `From its starting square a pawn may go two squares forward instead of one, as long as both squares are empty. The pawn on e2 has not moved yet, so it can go to e3 or to e4.

A pawn that has left its starting square moves one square at a time for the rest of the game. The pawn on b3 can only go to b4.`,
        ru: `Со своего начального поля пешка может пойти не на одно, а сразу на два поля вперёд, если оба поля свободны. Пешка на e2 ещё не ходила, поэтому может пойти и на e3, и на e4.

Пешка, которая уже ушла с начального поля, до конца партии ходит только на одно поле. Пешке на b3 остаётся один ход — на b4.`,
        kk: `Бастапқы шаршысынан сарбаз бір емес, бірден екі шаршы алға жүре алады, тек сол екі шаршы да бос болуы керек. Мұнда e2 сарбазы әлі жүрген жоқ, сондықтан ол e3 шаршысына да, e4 шаршысына да жүре алады.

Бастапқы шаршысынан кеткен сарбаз партия біткенше бір-бір шаршыдан ғана жүреді. Мысалы, b3 сарбазы тек b4 шаршысына жүре алады.`,
      },
      board: { fen: '8/8/8/8/8/1P6/4P3/8', squares: ['e3', 'e4', 'b4'] },
    },
    {
      type: 'collect',
      board: { fen: '8/8/8/8/8/8/6P1/8' },
      piece: 'g2',
      targets: ['g4', 'g5'],
      // The fewest moves, and only with the double step: one square at a time takes three.
      maxMoves: 2,
      prompt: {
        en: 'Collect both stars with the pawn. You have two moves.',
        ru: 'Соберите пешкой обе звезды. У вас два хода.',
        kk: 'Сарбазбен екі жұлдызды да жинаңыз. Сізде екі жүріс бар.',
      },
      success: {
        en: 'From its starting square the pawn went two squares at once, and after that only one square at a time.',
        ru: 'С начального поля пешка пошла сразу на два поля, а дальше могла ходить только на одно.',
        kk: 'Бастапқы шаршысынан сарбаз бірден екі шаршы алға жүрді, ал одан кейін бір-бір шаршыдан ғана жүре алады.',
      },
    },
    {
      type: 'explain',
      title: { en: 'How the pawn captures', ru: 'Как берёт пешка', kk: 'Сарбаз тасты қалай алады' },
      text: {
        en: `The pawn is the only piece that does not capture the way it moves. It captures one square diagonally forward, to the left or to the right, and takes the place of the piece it captured. Here the pawn can capture the bishop or the knight.

It never captures straight ahead, sideways or backwards. And it moves diagonally only when it captures.

The pawn also has two special rules, which come later in the course.`,
        ru: `Только пешка берёт не так, как ходит: на одно поле по диагонали вперёд, влево или вправо. При взятии она встаёт на место чужой фигуры или пешки. Здесь пешка может взять слона или коня.

По-другому пешка не берёт: ни прямо перед собой, ни вбок, ни назад. А по диагонали она ходит только со взятием.

Для пешки есть ещё два особых правила: о них вы узнаете позже.`,
        kk: `Басқа тастар қалай жүрсе, солай алады, ал сарбаз олай емес. Ол тасты диагональмен бір шаршы алға, солға немесе оңға қарай алады да, сол тастың орнына тұрады. Мұнда сарбаз пілді немесе атты ала алады.

Дәл алдындағы, бүйіріндегі немесе артындағы тасты сарбаз ала алмайды. Ал диагональмен ол тас алғанда ғана жүреді.

Сарбаздың тағы екі ерекше ережесі бар: оларды кейінірек үйренесіз.`,
      },
      board: {
        fen: '8/8/8/2b1n3/3P4/8/8/8',
        arrows: [
          ['d4', 'c5'],
          ['d4', 'e5'],
        ],
      },
    },
    {
      type: 'select',
      board: { fen: '8/8/8/3nbr2/3pP3/5n2/8/8' },
      prompt: {
        en: 'Select every black piece the white pawn can capture.',
        ru: 'Отметьте все чёрные фигуры и пешки, которые может взять белая пешка.',
        kk: 'Ақ сарбаз ала алатын барлық қара тасты белгілеңіз.',
      },
      answer: ['d5', 'f5'],
      hint: {
        en: 'A pawn captures only one square diagonally forward.',
        ru: 'Пешка берёт только на одно поле по диагонали вперёд.',
        kk: 'Сарбаз тасты тек диагональмен, бір шаршы алға алады.',
      },
      success: {
        en: 'Only the knight on d5 and the rook on f5 stand diagonally in front of the pawn; the others are straight ahead, to the side or behind.',
        ru: 'По диагонали перед пешкой стоят только конь на d5 и ладья на f5, а остальные — прямо впереди, сбоку или сзади.',
        kk: 'Сарбаздың алдында, диагональ бойымен, тек d5 шаршысындағы ат пен f5 турасы тұр. Қалған тастар дәл алдында, бүйірінде немесе артында.',
      },
    },
    {
      type: 'choice',
      board: { fen: '8/8/8/1r6/1P6/8/8/8' },
      prompt: {
        en: 'A black rook stands right in front of the white pawn. What can the pawn do?',
        ru: 'Прямо перед белой пешкой стоит чёрная ладья. Что может сделать пешка?',
        kk: 'Ақ сарбаздың дәл алдында қара тура тұр. Сарбаз не істей алады?',
      },
      options: [
        { en: 'Capture the rook', ru: 'Взять ладью', kk: 'Тураны алады' },
        {
          en: 'Go round the rook diagonally',
          ru: 'Обойти ладью по диагонали',
          kk: 'Тураны диагональмен айналып өтеді',
        },
        {
          en: 'Nothing: it cannot move',
          ru: 'Ничего: ходов у неё нет',
          kk: 'Ештеңе істей алмайды: жүрісі жоқ',
        },
      ],
      answer: 2,
      explain: {
        en: 'Nothing. A pawn moves only straight forward and captures only diagonally, so it can neither capture the rook nor get past it. The pawn is **blocked**: it cannot go forward until the square in front of it is empty again. A piece of its own colour blocks it in the same way.',
        ru: 'Ничего. Пешка ходит только прямо, а берёт только по диагонали, поэтому ни взять ладью, ни обойти её она не может. Такая пешка **заблокирована**: вперёд она не пойдёт, пока поле перед ней не освободится. Своя фигура или пешка мешает ей точно так же.',
        kk: 'Ештеңе істей алмайды. Сарбаз тек түзу алға жүреді, ал тасты тек диагональмен алады, сондықтан ол тураны ала да, айналып өте де алмайды. Мұндай сарбазды **бөгелген** дейді: алдындағы шаршы босағанша, ол алға жүре алмайды. Өз тасы да оның жолын дәл солай бөгейді.',
      },
    },
    {
      type: 'select',
      board: { fen: '8/8/5rn1/2p2P2/2P1N2b/4P3/P6P/8' },
      prompt: {
        en: 'Select every white pawn that can make a move now. A capture is a move too.',
        ru: 'Отметьте все белые пешки, у которых сейчас есть ход. Взятие — тоже ход.',
        kk: 'Қазір жүрісі бар барлық ақ сарбазды белгілеңіз. Тас алу да — жүріс.',
      },
      answer: ['a2', 'f5', 'h2'],
      hint: {
        en: 'For each pawn, look at the square in front of it, and then at the two squares diagonally in front.',
        ru: 'У каждой пешки посмотрите на поле перед ней, а потом на два поля по диагонали впереди.',
        kk: 'Әр сарбаздың дәл алдындағы шаршыны, содан кейін алдыңғы жақта диагональ бойымен жатқан екі шаршыны қараңыз.',
      },
      success: {
        en: 'The pawns on a2 and h2 have an empty square in front of them, and the pawn on f5 can capture the knight. The pawns on c4 and e3 are blocked and have nothing to capture.',
        ru: 'У пешек a2 и h2 поле впереди свободно, пешка f5 может взять коня, а пешки c4 и e3 заблокированы, и брать им нечего.',
        kk: 'Екі сарбаздың, a2 және h2, алдындағы шаршы бос, ал f5 сарбазы қара атты ала алады. Қалған c4 және e3 сарбаздары бөгелген, олардың алатын тасы да жоқ.',
      },
    },
    {
      type: 'select',
      board: { fen: '6R1/5p2/4N3/8/8/8/8/8' },
      prompt: {
        en: 'This black pawn is on its starting square. Select every square it can move to, captures included.',
        ru: 'Эта чёрная пешка стоит на начальном поле. Отметьте все поля, на которые она может пойти, в том числе со взятием.',
        kk: 'Бұл қара сарбаз бастапқы шаршысында тұр. Ол жүре алатын барлық шаршыны белгілеңіз. Тас алатын жүрісін де ұмытпаңыз.',
      },
      answer: ['e6', 'f6', 'f5'],
      hint: {
        en: "Black's pawns move down the board: for this pawn, forward is towards the first rank.",
        ru: 'Чёрные пешки идут вниз по доске: для этой пешки «вперёд» — значит к первой горизонтали.',
        kk: 'Қара сарбаздар тақтаның төменгі жағына қарай жүреді: бұл сарбаз үшін «алға» деген — бірінші көлденең жолға қарай.',
      },
      success: {
        en: 'For a black pawn, forward is down the board, so it can go to f6 or f5 or capture the knight on e6. It cannot capture the rook behind it.',
        ru: 'Для чёрной пешки «вперёд» — это вниз по доске, поэтому она может пойти на f6 или f5 либо взять коня на e6, а ладью позади себя взять не может.',
        kk: 'Қара сарбаз үшін «алға» деген — төмен қарай. Сондықтан ол f6 немесе f5 шаршысына жүре алады, не e6 шаршысындағы атты ала алады. Ал артында тұрған тураны ала алмайды.',
      },
    },
    {
      type: 'move',
      // Made up for this lesson. One capture is possible, by the pawn on c4; the bishop on
      // b4 stands straight in front of a pawn and is safe from it. Black is a knight up
      // before the capture and the game is level after it.
      board: { fen: '6k1/7p/1p4p1/p2n4/PbP5/1P6/7P/2B3K1 w - - 0 1' },
      prompt: {
        en: 'You play White. Capture a black piece.',
        ru: 'Вы играете белыми. Возьмите чёрную фигуру.',
        kk: 'Сіз ақ таспен ойнайсыз. Қаралардың бір тасын алыңыз.',
      },
      accept: ['cxd5'],
      wrong: [
        {
          move: 'c5',
          text: {
            en: 'The pawn walked past the knight, which it could have captured: a pawn captures diagonally.',
            ru: 'Пешка прошла мимо коня, хотя могла его взять: берёт пешка по диагонали.',
            kk: 'Сарбаз аттың жанынан өтіп кетті, ал оны алуға болатын еді: сарбаз тасты диагональмен алады.',
          },
        },
      ],
      hint: {
        en: 'One of your pawns has a black piece diagonally in front of it.',
        ru: 'У одной из ваших пешек чёрная фигура стоит по диагонали впереди.',
        kk: 'Сарбаздарыңыздың бірінің алдында, диагональ бойымен, қара тас тұр.',
      },
      success: {
        en: 'The pawn on c4 captured the knight, which stood diagonally in front of it; the bishop on b4 stands straight in front of the pawn on b3, so that pawn cannot capture it.',
        ru: 'Пешка c4 взяла коня, потому что он стоял по диагонали перед ней, а слон на b4 стоит прямо перед пешкой b3, поэтому она взять его не может.',
        kk: 'Ат c4 сарбазының алдында, диагональ бойымен тұрған, сондықтан сарбаз оны алды. Ал b4 пілі b3 сарбазының дәл алдында тұр, сондықтан ол сарбаз пілді ала алмайды.',
      },
    },
    {
      type: 'collect',
      board: { fen: '8/8/3r4/npb5/8/8/1P6/8' },
      piece: 'b2',
      targets: ['b4', 'd7'],
      // The fewest moves, and one way only: two squares to b4, the bishop, the rook, d7.
      // After four moves the pawn stands on the seventh rank at most.
      maxMoves: 4,
      prompt: {
        en: 'Collect both stars in four moves.',
        ru: 'Соберите обе звезды за четыре хода.',
        kk: 'Екі жұлдызды да төрт жүрісте жинаңыз.',
      },
      success: {
        en: 'The pawn went two squares at once and then captured twice, because the second star was two files away and a pawn changes file only by capturing.',
        ru: 'Пешка пошла сразу на два поля, а потом дважды взяла: вторая звезда стояла двумя вертикалями правее, а перейти на соседнюю вертикаль пешка может только при взятии.',
        kk: 'Сарбаз бірден екі шаршы алға жүрді, содан кейін екі рет тас алды: екінші жұлдыз екі тік жол оңға қарай тұрған, ал сарбаз көрші тік жолға тас алғанда ғана өтеді.',
      },
    },
  ],
};
