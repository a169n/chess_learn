import type { Lesson } from '../schema';

// The third piece of the course. The learner knows the rook and the bishop, and the queen
// is both of them in one piece: little here is new, so the lesson is mostly practice.
//
// Its shape: how the queen moves (steps 1 and 2), why she is the strongest piece (3),
// what stops her and how she captures (4 to 8), and a last exercise that gives no help:
// three black pieces near her lines, and one of them can be captured (9).
export const lesson: Lesson = {
  id: 'the-queen',
  title: { en: 'The queen', ru: 'Ферзь', kk: 'Уәзір' },
  summary: {
    en: 'The queen is the strongest piece: it moves like a rook and like a bishop. It cannot jump, and it captures the way it moves.',
    ru: 'Ферзь — самая сильная фигура: он ходит и как ладья, и как слон, и так же берёт. Но перепрыгивать не умеет даже он.',
    kk: 'Уәзір — ең күшті тас: ол тура сияқты да, піл сияқты да жүреді. Секіре алмайды, ал тасты қалай жүрсе, солай алады.',
  },
  steps: [
    {
      type: 'explain',
      title: { en: 'How the queen moves', ru: 'Как ходит ферзь', kk: 'Уәзір қалай жүреді' },
      text: {
        en: `Each side starts the game with one **queen**. It stands next to the king, on a square of its own colour, and wears a crown with tall points.

The queen moves like a rook and like a bishop: along a file, a rank or a diagonal, as many squares as you like.

In one move it goes along one line only: it cannot turn a corner on the way.`,
        ru: `В начале партии у каждой стороны один **ферзь**. Он стоит рядом с королём, на поле своего цвета. Это фигура в короне с высокими зубцами; в разговоре её часто называют королевой.

Ферзь ходит и как ладья, и как слон: по вертикали, по горизонтали или по диагонали, на любое число полей.

За один ход он идёт только по одной линии: свернуть на полпути нельзя.`,
        kk: `Партия басында әр жақта бір **уәзір** (ферзь) болады. Ол патшаның жанында, өз түсіндегі шаршыда тұрады. Уәзірді тәжінің биік тістерінен танисыз.

Уәзір тура сияқты да, піл сияқты да жүреді: тік жолмен, көлденең жолмен немесе диагональмен, кез келген қашықтыққа.

Бір жүрісте ол бір бағытпен ғана жүреді: жарты жолда бұрылуға болмайды.`,
      },
      // The square of the rook's and the bishop's first pictures: the queen's eight arrows
      // are the four of the rook and the four of the bishop.
      board: {
        fen: '8/8/8/8/3Q4/8/8/8',
        arrows: [
          ['d4', 'd8'],
          ['d4', 'd1'],
          ['d4', 'a4'],
          ['d4', 'h4'],
          ['d4', 'a7'],
          ['d4', 'h8'],
          ['d4', 'a1'],
          ['d4', 'g1'],
        ],
      },
    },
    {
      type: 'collect',
      board: { fen: '8/8/8/8/8/8/8/3Q4' },
      piece: 'd1',
      targets: ['d5', 'h5', 'e8'],
      // The fewest moves are three, and in one way only: up the file to d5, along the
      // rank to h5, along the diagonal to e8. One to spare in a first drill.
      maxMoves: 4,
      prompt: {
        en: 'To collect a star, move the queen onto its square. Collect all three stars: you have four moves.',
        ru: 'Чтобы собрать звезду, пойдите ферзём на её поле. Соберите все три звезды: у вас четыре хода.',
        kk: 'Жұлдызды алу үшін уәзірмен сол жұлдыз тұрған шаршыға жүріңіз. Үш жұлдызды түгел жинаңыз: сізде төрт жүріс бар.',
      },
      success: {
        en: 'The queen can use every kind of line: the shortest way goes up the file, then along the rank, then along the diagonal.',
        ru: 'Ферзю подходит любая линия: самый короткий путь идёт вверх по вертикали, потом по горизонтали, потом по диагонали.',
        kk: 'Уәзір кез келген жолмен жүре алады. Мұндағы ең қысқа жол: алдымен тік жолмен жоғары, содан кейін көлденең жолмен, соңында диагональмен.',
      },
    },
    {
      type: 'choice',
      board: { fen: '8/8/8/8/3Q4/8/8/8' },
      prompt: {
        en: 'From d4 on an empty board a rook can move to 14 squares and a bishop to 13. How many squares can the queen move to?',
        ru: 'С поля d4 на пустой доске ладья может пойти на 14 полей, а слон — на 13. На сколько полей может пойти ферзь?',
        kk: 'Бос тақтаның d4 шаршысында тұрған тураның 14 жүрісі, ал пілдің 13 жүрісі бар. Уәзір сол жерден неше шаршыға жүре алады?',
      },
      options: [
        { en: '14 squares', ru: 'На 14 полей', kk: '14 шаршыға' },
        { en: '27 squares', ru: 'На 27 полей', kk: '27 шаршыға' },
        { en: '13 squares', ru: 'На 13 полей', kk: '13 шаршыға' },
      ],
      answer: 1,
      explain: {
        en: '27 squares: the queen has all the moves of the rook and all the moves of the bishop, 14 and 13 together. No other piece can go to so many squares, and that makes the queen the strongest piece. You start with only one, so look after it.',
        ru: 'На 27 полей: у ферзя есть все ходы ладьи и все ходы слона, 14 и 13 вместе. Ни одна другая фигура не может пойти на столько полей, поэтому ферзь — самая сильная фигура. В начале партии он у вас один: берегите его.',
        kk: '27 шаршыға: уәзір тураның 14 жүрісін де, пілдің 13 жүрісін де жасай алады. Басқа ешбір тас мұнша шаршыға жүре алмайды, сондықтан уәзір — ең күшті тас. Партия басында ол сізде біреу ғана: оны сақтаңыз.',
      },
    },
    {
      type: 'explain',
      title: {
        en: 'What stops the queen',
        ru: 'Что останавливает ферзя',
        kk: 'Уәзірді не тоқтатады',
      },
      text: {
        en: `Like the rook and the bishop, the queen cannot jump over other pieces.

At the start of a game it cannot move at all: its own pieces stand all around it. Here the pawn in front of the king has moved, and one diagonal is open. The queen can go to the four marked squares.

An enemy piece in its way can be captured. The queen moves onto its square, and that piece is taken off the board.`,
        ru: `Как ладья и слон, ферзь не умеет перепрыгивать через другие фигуры и пешки.

В начале партии ему вообще некуда пойти: вокруг стоят свои фигуры и пешки. Здесь пешка перед королём уже сделала ход, и одна диагональ открылась: ферзь может пойти на четыре отмеченных поля.

Чужую фигуру или пешку, которая стоит у него на пути, ферзь может взять. Он встаёт на её поле, а её снимают с доски.`,
        kk: `Тура мен піл сияқты уәзір де басқа тастардың үстінен секіре алмайды.

Партия басында оның жүретін жері жоқ: айналасында өз тастары тұр. Мұнда патшаның алдындағы сарбаз жүріп қойған, сондықтан бір диагональ ашылды: уәзір белгіленген төрт шаршыға жүре алады.

Жолында қарсыластың тасы тұрса, уәзір оны ала алады. Ол сол тастың шаршысына барады, ал тас тақтадан алынады.`,
      },
      board: {
        fen: 'rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR',
        squares: ['e2', 'f3', 'g4', 'h5'],
      },
    },
    {
      type: 'select',
      // White's king, bishop and two pawns close four of the eight directions; the pawn
      // on e4 leaves one square of the file; the knight on c4 can be taken.
      board: { fen: '8/8/8/8/2n1P3/8/3PQP2/4KB2' },
      prompt: {
        en: 'Select every square this queen can move to.',
        ru: 'Отметьте все поля, на которые может пойти этот ферзь.',
        kk: 'Ақ уәзір жүре алатын барлық шаршыны белгілеңіз.',
      },
      answer: ['e3', 'f3', 'g4', 'h5', 'd3', 'c4', 'd1'],
      hint: {
        en: 'Look in all eight directions. White pieces stop the queen, and the black knight can be captured.',
        ru: 'Проверьте все восемь направлений. Белые фигуры и пешки останавливают ферзя, а чёрного коня можно взять.',
        kk: 'Сегіз бағыттың бәрін тексеріңіз. Ақ тастар уәзірді тоқтатады, ал қара атты алуға болады.',
      },
      success: {
        en: 'White pieces close four of the eight directions, and the pawn on e4 leaves the queen only one square of the file. On c4 the queen can capture the black knight, but it can go no further.',
        ru: 'Четыре направления из восьми закрыты белыми фигурами и пешками, пешка на e4 оставляет ферзю на вертикали только одно поле, а на c4 он может взять чёрного коня, но дальше не пройдёт.',
        kk: 'Сегіз бағыттың төртеуін ақ тастар жауып тұр, ал e4 сарбазы тік жолда уәзірге бір ғана шаршы қалдырады. Уәзір c4 шаршысындағы қара атты ала алады, бірақ одан әрі өте алмайды.',
      },
    },
    {
      type: 'select',
      // On the queen's lines and first in line: the rook on f7, the pawn on d5, the knight
      // on d1. Behind another piece: the bishop on b7 (behind the black pawn) and the
      // rook on a3 (behind the white pawn). Off her lines: the knight on g5.
      board: { fen: '8/1b3r2/8/3p2n1/8/r2P1Q2/8/3n4' },
      prompt: {
        en: 'Select every black piece this queen can capture in one move.',
        ru: 'Отметьте все чёрные фигуры и пешки, которые этот ферзь может взять одним ходом.',
        kk: 'Ақ уәзір бір жүрісте ала алатын барлық қара тасты белгілеңіз.',
      },
      answer: ['f7', 'd5', 'd1'],
      hint: {
        en: 'The queen captures along a file, a rank or a diagonal, and only the first piece it meets.',
        ru: 'Ферзь берёт по вертикали, горизонтали или диагонали — и только первую фигуру или пешку на своём пути.',
        kk: 'Уәзір тасты тік жолмен, көлденең жолмен немесе диагональмен алады, бірақ әр бағытта алдынан бірінші шыққан тасты ғана.',
      },
      success: {
        en: "The rook on f7, the pawn on d5 and the knight on d1 are the first pieces the queen meets on its lines. The other rook and the bishop stand behind pawns, and the knight on g5 is not on any of the queen's lines.",
        ru: 'Ладья на f7, пешка на d5 и конь на d1 стоят на линиях ферзя первыми, а остальные либо спрятаны за пешками, либо, как конь на g5, вообще не стоят на его линиях.',
        kk: 'Уәзірдің жолында бірінші болып f7 турасы, d5 сарбазы және d1 шаршысындағы ат тұр. Екінші тура мен піл сарбаздардың артында, ал g5 шаршысындағы ат уәзірдің ешбір жолында жоқ.',
      },
    },
    {
      type: 'move',
      // A position made up for this lesson: the queen captures like a rook, six squares
      // along the rank. Queen against two rooks once the knight is taken, four pawns
      // each: about level, so the capture stands out.
      board: { fen: 'r4rk1/p4ppp/8/1Q5n/8/6P1/P4P1P/6K1 w - - 0 1' },
      prompt: {
        en: 'You play White. Capture the black knight.',
        ru: 'Вы играете белыми. Возьмите чёрного коня.',
        kk: 'Сіз ақ таспен ойнайсыз. Қара атты алыңыз.',
      },
      accept: ['Qxh5'],
      wrong: [
        {
          move: 'Qg5',
          text: {
            en: "The queen came right up to the knight but did not capture it: a piece captures only when it lands on the other piece's square.",
            ru: 'Ферзь подошёл к коню вплотную, но не взял его: нужно было пройти ещё одно поле и встать на место коня.',
            kk: 'Уәзір атқа тақап барды, бірақ оны алған жоқ: тағы бір шаршы өтіп, ат тұрған шаршының өзіне жету керек еді.',
          },
        },
      ],
      hint: {
        en: 'The knight stands on the same rank as your queen, with nothing between them.',
        ru: 'Конь стоит на одной горизонтали с вашим ферзём, и между ними никого нет.',
        kk: 'Қара ат сіздің уәзіріңізбен бір көлденең жолда тұр, араларында ештеңе жоқ.',
      },
      success: {
        en: 'Here the queen moved like a rook: along the fifth rank, from b5 to h5. Nothing stood in its way, so it could capture the knight.',
        ru: 'Здесь ферзь пошёл как ладья: по пятой горизонтали, с b5 на h5. На пути никого не было, поэтому он смог взять коня.',
        kk: 'Бұл жолы уәзір тура сияқты жүрді: бесінші көлденең жолмен, b5 шаршысынан h5 шаршысына. Жолында ештеңе болмағандықтан, ол қара атты ала алды.',
      },
    },
    {
      type: 'collect',
      // The white pawn closes the file and the white bishop closes the rank, so the queen
      // gets out of the corner only along the diagonal, by taking the black pawn. Both
      // ways in three moves begin with that capture.
      board: { fen: '8/8/8/8/P2p4/8/8/Q1B5' },
      piece: 'a1',
      targets: ['d8', 'h8'],
      maxMoves: 3,
      prompt: {
        en: 'Collect both stars in three moves.',
        ru: 'Соберите обе звезды за три хода.',
        kk: 'Екі жұлдызды да үш жүрісте жинаңыз.',
      },
      success: {
        en: "White's own pawn and bishop closed the file and the rank. But the queen could capture the black pawn on the diagonal, and from d4 the queen reaches both stars.",
        ru: 'Вертикаль и горизонталь ферзю закрывали белые пешка и слон, но чёрную пешку на диагонали можно было взять, а с поля d4 ферзь достаёт до обеих звёзд.',
        kk: 'Тік жолды ақ сарбаз, көлденең жолды ақ піл жауып тұрған. Бірақ уәзір диагональда тұрған қара сарбазды ала алды, ал d4 шаршысынан екі жұлдызға да жетуге болады.',
      },
    },
    {
      type: 'move',
      // The last exercise: the only capture on the board is Qxa1, backwards along the
      // diagonal. The rook on e8 is one file away from the queen's file, and the bishop
      // on g7 is on her diagonal, behind the white pawn. Queen against rook and bishop
      // once the rook is taken, with two pawns more for Black: about level.
      board: { fen: '4r1k1/1p3pbp/p1p3p1/4P3/3Q1P2/6P1/6KP/r7 w - - 0 1' },
      prompt: {
        en: 'You play White. Your queen can capture one black piece. Find that move.',
        ru: 'Вы играете белыми. Ваш ферзь может взять одну чёрную фигуру. Найдите этот ход.',
        kk: 'Сіз ақ таспен ойнайсыз. Уәзіріңіз бір қара тасты ала алады. Сол жүрісті табыңыз.',
      },
      accept: ['Qxa1'],
      wrong: [
        {
          move: 'Qb2',
          text: {
            en: 'The right direction, but the queen stopped too early: to capture the rook, it has to land on a1.',
            ru: 'Направление верное, но ферзь не дошёл до ладьи: берут фигуру только на том поле, где она стоит.',
            kk: 'Бағыт дұрыс, бірақ уәзір тураға жетпей тоқтады: оны алу үшін a1 шаршысына, тураның дәл орнына бару керек.',
          },
        },
        {
          move: 'Qd8',
          text: {
            en: 'On d8 the queen captures nothing: the rook on e8 stands on the next file.',
            ru: 'На поле d8 ферзь ничего не берёт: ладья на e8 стоит не на его вертикали, а на соседней.',
            kk: 'Уәзір d8 шаршысында ештеңе алмайды: e8 турасы көрші тік жолда тұр.',
          },
        },
      ],
      hint: {
        en: 'Follow all eight lines of the queen to the very end, the ones that lead backwards too.',
        ru: 'Проследите все восемь линий ферзя до самого конца — и те, что ведут назад.',
        kk: 'Уәзірдің сегіз бағытын да соңына дейін қарап шығыңыз, артқа қарайтындарын да ұмытпаңыз.',
      },
      success: {
        en: 'Only the rook on a1 stood on an open line, the diagonal that runs backwards from the queen: the rook on e8 is on the next file, and your own pawn on e5 shields the bishop on g7.',
        ru: 'Только ладья на a1 стояла на открытой линии ферзя, на диагонали позади него: ладья на e8 стоит на соседней вертикали, а слона на g7 заслоняет ваша же пешка на e5.',
        kk: 'Ашық жолда тек a1 турасы тұрған: ол уәзірдің артындағы диагональда еді. Ал e8 турасы көрші тік жолда тұр, g7 пілін e5 шаршысындағы өз сарбазыңыз қалқалап тұр.',
      },
    },
  ],
};
