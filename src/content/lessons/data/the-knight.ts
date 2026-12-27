import type { Lesson } from '../schema';

// The knight: its move (steps 1 to 3), the jump over other pieces and the capture (4 to
// 6), the change of colour (7), the middle and the corner (8 and 9), and a last exercise
// that starts in the corner and needs the move, the jump and a capture (10).
export const lesson: Lesson = {
  id: 'the-knight',
  title: { en: 'The knight', ru: 'Конь', kk: 'Ат' },
  summary: {
    en: 'The knight moves in an L and is the only piece that jumps over others. Every move takes it to a square of the other colour.',
    ru: 'Конь ходит буквой «Г» и единственный из всех умеет перепрыгивать через фигуры и пешки. Каждым ходом он меняет цвет поля.',
    kk: 'Ат «Г» әрпімен жүреді, басқа тастардың үстінен тек ол ғана секіре алады. Әр жүрісте ол басқа түсті шаршыға барады.',
  },
  steps: [
    {
      type: 'explain',
      title: { en: 'How the knight moves', ru: 'Как ходит конь', kk: 'Ат қалай жүреді' },
      text: {
        en: `The **knight** is the piece with a horse's head. Each side has two knights, and they start next to the rooks.

The knight moves in the shape of the letter L: two squares along a file or a rank, and then one square to the side. The two arrows show one such move. In the middle of the board the knight has eight moves; the squares it can reach are marked.`,
        ru: `**Конь** — фигура в виде конской головы. У белых и у чёрных по два коня, в начале партии они стоят рядом с ладьями.

Конь ходит буквой «Г»: на два поля по вертикали или горизонтали, а потом на одно в сторону. Две стрелки показывают один такой ход. В середине доски у коня восемь ходов: поля, на которые он может пойти, отмечены.`,
        kk: `**Ат** — жылқының басына ұқсайтын тас. Ақтарда да, қараларда да екі аттан бар, партия басында олар туралардың жанында тұрады.

Ат «Г» әрпімен жүреді: тік немесе көлденең жолмен екі шаршы, содан кейін бүйірге қарай бір шаршы. Екі көрсеткі осындай бір жүрісті көрсетіп тұр. Тақтаның ортасында аттың сегіз жүрісі бар: ол жүре алатын шаршылар белгіленген.`,
      },
      board: {
        fen: '8/8/8/8/4N3/8/8/8',
        // The two arrows draw one L: two squares up the file, one to the side.
        arrows: [
          ['e4', 'e6'],
          ['e6', 'f6'],
        ],
        squares: ['d6', 'f6', 'c5', 'g5', 'c3', 'g3', 'd2', 'f2'],
      },
    },
    {
      type: 'collect',
      board: { fen: '8/8/8/8/8/8/2N5/8' },
      piece: 'c2',
      targets: ['e3', 'f5'],
      // One way only: each move lands on a star.
      maxMoves: 2,
      prompt: {
        en: 'Collect both stars with the knight. You have two moves.',
        ru: 'Соберите конём обе звезды. У вас два хода.',
        kk: 'Атпен екі жұлдызды да жинаңыз. Сізде екі жүріс бар.',
      },
      success: {
        en: 'Each move was an L: two squares to the right and one up, then one to the right and two up.',
        ru: 'Оба хода — буквой «Г»: сначала на два поля вправо и на одно вверх, потом на одно вправо и на два вверх.',
        kk: 'Екі жүріс те «Г» әрпіне ұқсады: алдымен екі шаршы оңға, бір шаршы жоғары, содан кейін бір шаршы оңға, екі шаршы жоғары.',
      },
    },
    {
      type: 'select',
      board: { fen: '8/8/8/8/8/1N6/8/8' },
      prompt: {
        en: 'Select every square this knight can move to.',
        ru: 'Отметьте все поля, на которые может пойти этот конь.',
        kk: 'Ақ ат жүре алатын барлық шаршыны белгілеңіз.',
      },
      answer: ['a1', 'c1', 'd2', 'd4', 'c5', 'a5'],
      hint: {
        en: 'From the knight, count two squares in a straight line and then one to either side, in each of the four directions.',
        ru: 'Отсчитайте от коня два поля по прямой, а потом одно вбок, в ту или другую сторону, — и так во всех четырёх направлениях.',
        kk: 'Ат тұрған шаршыдан түзу екі шаршы санаңыз, содан кейін бүйірге, бір жаққа немесе екінші жаққа, бір шаршы. Төрт бағытта да осылай санаңыз.',
      },
      success: {
        en: 'This knight has six moves, not eight: it stands near the edge, and two of its L-shaped moves would end off the board.',
        ru: 'У этого коня не восемь ходов, а шесть: он стоит у края доски, и два хода буквой «Г» вывели бы его за её пределы.',
        kk: 'Бұл аттың сегіз емес, алты жүрісі бар: ол тақтаның шетіне жақын тұр, сондықтан қалған екі жүріс оны тақтадан шығарып жіберер еді.',
      },
    },
    {
      type: 'explain',
      title: { en: 'The knight jumps', ru: 'Прыжок коня', kk: 'Ат секіреді' },
      text: {
        en: `The knight is the only piece that can **jump** over other pieces, its own and the enemy's: nothing in its way stops it. Here the knight is surrounded, and it can still go to any of the eight marked squares.

Only the square where the knight lands matters. It can be empty, or it can hold an enemy piece, which the knight then captures. The knight cannot land on a square that holds a piece of its own colour.`,
        ru: `Только конь умеет **перепрыгивать** через другие фигуры и пешки, свои и чужие: ничто на пути ему не мешает. Здесь он окружён со всех сторон — и всё равно может пойти на любое из восьми отмеченных полей.

Важно только поле, на которое конь встаёт. Оно может быть свободным или занятым чужой фигурой или пешкой — тогда конь её берёт. А на поле, занятое своей фигурой или пешкой, конь пойти не может.`,
        kk: `Өз тасы болсын, қарсыластың тасы болсын, басқа тастардың үстінен тек ат қана **секіре** алады: жолындағы тас оған кедергі емес. Мұнда ол жан-жағынан қоршалған, сонда да белгіленген сегіз шаршының кез келгеніне жүре алады.

Тек ат барып түсетін шаршы маңызды. Ол бос болса, ат сонда тұрады, онда қарсыластың тасы болса, ат оны алады. Ал өз тасы тұрған шаршыға ат бара алмайды.`,
      },
      board: {
        fen: '8/8/8/1ppp4/1PNP4/1PPP4/8/8',
        squares: ['b6', 'd6', 'a5', 'e5', 'a3', 'e3', 'b2', 'd2'],
      },
    },
    {
      type: 'select',
      // The position every game starts from: it belongs to no lesson.
      board: { fen: 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR' },
      prompt: {
        en: 'This is the position every game starts from. Select every square a white knight can move to.',
        ru: 'Перед вами начальная позиция. Отметьте все поля, на которые могут пойти белые кони.',
        kk: 'Бұл — бастапқы позиция. Ақ аттар жүре алатын барлық шаршыны белгілеңіз.',
      },
      answer: ['a3', 'c3', 'f3', 'h3'],
      hint: {
        en: 'A knight jumps over the pawns in front of it, but it cannot land on a square that holds a white pawn.',
        ru: 'Конь перепрыгивает через пешки, которые стоят перед ним, но встать на поле, занятое своей пешкой, не может.',
        kk: 'Ат алдында тұрған сарбаздардың үстінен секіреді, бірақ ақ сарбаз тұрған шаршыға бара алмайды.',
      },
      success: {
        en: 'The knights jump over their own pawns to a3, c3, f3 and h3, but not to d2 or e2, where white pawns stand.',
        ru: 'Кони перепрыгивают через свои пешки на a3, c3, f3 и h3, а на d2 и e2 пойти не могут: там стоят белые пешки.',
        kk: 'Ақ аттар өз сарбаздарының үстінен a3, c3, f3 және h3 шаршыларына секіреді. Ал d2 және e2 шаршыларына бара алмайды: ол жерде ақ сарбаздар тұр.',
      },
    },
    {
      type: 'move',
      // Made up for this lesson. The knight jumps over its own pawn on to the rook, which
      // no black piece guards. Black is a rook up before the capture; after it a knight
      // plays against a bishop and the game is level.
      board: { fen: '8/3b1pkp/1p4p1/8/3rP3/3P2P1/4N2P/6K1 w - - 0 1' },
      prompt: {
        en: 'You play White. Capture the black rook.',
        ru: 'Вы играете белыми. Возьмите чёрную ладью.',
        kk: 'Сіз ақ таспен ойнайсыз. Қара тураны алыңыз.',
      },
      accept: ['Nxd4'],
      wrong: [
        {
          move: 'Nc3',
          text: {
            en: "The knight landed beside the rook: to capture it, the knight has to land on the rook's own square.",
            ru: 'Конь встал рядом с ладьёй, а чтобы её взять, нужно встать на то поле, где она стоит.',
            kk: 'Ат тураның жанына барып тұрды, ал тураны алу үшін ол тұрған шаршының өзіне бару керек.',
          },
        },
        {
          move: 'Nf4',
          text: {
            en: 'The knight jumped away from the rook, which was exactly one L-shaped move from e2.',
            ru: 'Конь ушёл от ладьи, хотя с поля e2 до неё был ровно один ход буквой «Г».',
            kk: 'Ат турадан алыстап кетті, ал e2 шаршысынан тураға дейін «Г» әрпімен бір-ақ жүріс еді.',
          },
        },
      ],
      hint: {
        en: 'Your knight is one L-shaped move away from the rook, and the pawns between them do not matter.',
        ru: 'От вашего коня до ладьи — один ход буквой «Г», и пешки между ними коню не мешают.',
        kk: 'Сіздің ақ атыңыз бен тураның арасы — «Г» әрпімен бір жүріс, ал арада тұрған сарбаздар атқа кедергі емес.',
      },
      success: {
        en: 'The knight jumped over its own pawn and captured the rook: it does not matter what stands between the two squares.',
        ru: 'Конь перепрыгнул через свою пешку и встал на поле ладьи — ладью сняли с доски.',
        kk: 'Ат өз сарбазының үстінен секіріп, қара тураны алды: екі шаршының арасында не тұрғаны ат үшін маңызды емес.',
      },
    },
    {
      type: 'choice',
      // Arrows and not marked squares: the colour of the squares has to stay visible.
      board: {
        fen: '8/8/8/4N3/8/8/8/8',
        arrows: [
          ['e5', 'd7'],
          ['e5', 'f7'],
          ['e5', 'c6'],
          ['e5', 'g6'],
          ['e5', 'c4'],
          ['e5', 'g4'],
          ['e5', 'd3'],
          ['e5', 'f3'],
        ],
      },
      prompt: {
        en: 'This knight stands on a dark square. The arrows show its eight moves. What colour are the squares it can move to?',
        ru: 'Этот конь стоит на чёрном поле. Стрелки показывают восемь его ходов. Какого цвета поля, на которые он может пойти?',
        kk: 'Бұл ат қара шаршыда тұр. Көрсеткілер оның сегіз жүрісін көрсетеді. Ат жүре алатын шаршылар қандай түсті?',
      },
      options: [
        { en: 'All light', ru: 'Все белые', kk: 'Бәрі ақ' },
        { en: 'All dark', ru: 'Все чёрные', kk: 'Бәрі қара' },
        {
          en: 'Some are light and some are dark',
          ru: 'Есть и белые, и чёрные',
          kk: 'Ақ та, қара да шаршы бар',
        },
      ],
      answer: 0,
      explain: {
        en: 'All light. Every move of the knight changes the colour of its square: from a dark square it always lands on a light one, and from a light square on a dark one.',
        ru: 'Все белые. Каждым ходом конь меняет цвет поля: с чёрного он всегда попадает на белое, а с белого — на чёрное.',
        kk: 'Бәрі ақ. Әр жүрісте ат тұрған шаршының түсі өзгереді: қара шаршыдан ол әрқашан ақ шаршыға, ал ақ шаршыдан қара шаршыға барады.',
      },
    },
    {
      type: 'explain',
      title: {
        en: 'Strong in the middle, weak in the corner',
        ru: 'Силён в середине, слаб в углу',
        kk: 'Ортада күшті, бұрышта әлсіз',
      },
      text: {
        en: `A knight in the middle of the board has eight moves. A knight in the corner has only two, and a knight on the edge has four at most.

The more squares a knight can reach, the more it can do. So the knight is strong in the middle of the board and weak in the corner. Try to keep your knights close to the middle.`,
        ru: `У коня в середине доски восемь ходов. У коня в углу — всего два, а на краю доски — не больше четырёх.

Чем больше полей доступно коню, тем больше от него пользы. Поэтому конь силён в середине доски и слаб в углу. Старайтесь держать своих коней поближе к середине.`,
        kk: `Тақтаның ортасында тұрған аттың сегіз жүрісі бар. Бұрышта тұрған аттың жүрісі екеу-ақ, ал тақтаның шетінде ең көбі төртеу.

Ат неғұрлым көп шаршыға жүре алса, оның пайдасы да соғұрлым көп. Сондықтан ат тақтаның ортасында күшті, бұрышта әлсіз. Аттарыңызды ортаға жақын ұстауға тырысыңыз.`,
      },
      board: {
        fen: '8/8/8/3N4/8/8/8/7N',
        arrows: [
          ['d5', 'c7'],
          ['d5', 'e7'],
          ['d5', 'b6'],
          ['d5', 'f6'],
          ['d5', 'b4'],
          ['d5', 'f4'],
          ['d5', 'c3'],
          ['d5', 'e3'],
          ['h1', 'f2'],
          ['h1', 'g3'],
        ],
      },
    },
    {
      type: 'select',
      // The knight in the middle can take three pieces. The knight in the corner can take
      // nothing: its two squares are empty and what stands next to it is too close. No
      // black piece can take a knight here, so nothing draws the eye away from the task.
      board: { fen: 'Nb6/p7/4b3/1r1p4/3N4/4pq2/8/8' },
      prompt: {
        en: 'Select every black piece a white knight can capture.',
        ru: 'Что могут взять белые кони? Отметьте все такие чёрные фигуры и пешки.',
        kk: 'Ақ аттар ала алатын барлық қара тасты белгілеңіз.',
      },
      answer: ['b5', 'e6', 'f3'],
      hint: {
        en: 'A knight captures only what stands an L-shaped move away, so a piece right next to it is safe.',
        ru: 'Конь берёт только то, до чего может дойти одним ходом буквой «Г», поэтому то, что стоит вплотную к нему, он взять не может.',
        kk: 'Ат тек «Г» әрпімен бір жүрісте жететін тасты алады, сондықтан өзімен іргелес тұрған тасты ала алмайды.',
      },
      success: {
        en: 'The knight in the middle attacks three black pieces at once, on three sides. The knight in the corner reaches only two squares, and both are empty.',
        ru: 'Конь в середине доски держит под боем сразу три чёрные фигуры, с трёх сторон, а конь в углу достаёт только до двух полей, и оба пусты.',
        kk: 'Тақтаның ортасындағы ат үш жақтағы үш қара тасты бірден шабуылдап тұр. Ал бұрыштағы ат екі-ақ шаршыға жүре алады, олардың екеуі де бос.',
      },
    },
    {
      type: 'collect',
      board: { fen: '8/8/3p4/4p3/8/6B1/6PP/7N' },
      piece: 'h1',
      targets: ['e4', 'f5'],
      // The fewest moves, and one way only: f2, e4, the pawn on d6, f5. The bishop stands
      // on g3, the knight's other way out of the corner and the only other square that
      // is an L away from both stars.
      maxMoves: 4,
      prompt: {
        en: 'Collect both stars in four moves.',
        ru: 'Соберите обе звезды за четыре хода.',
        kk: 'Екі жұлдызды да төрт жүрісте жинаңыз.',
      },
      success: {
        en: 'The knight had one way out of the corner, and both stars stood on light squares, like the knight itself, so each star took two moves; on the way to the second one the knight captured the black pawn on d6.',
        ru: 'Из угла у коня был один выход, а обе звезды стояли на белых полях, как и сам конь, поэтому до каждой было два хода; по пути ко второй конь взял чёрную пешку на d6.',
        kk: 'Аттың бұрыштан шығатын бір-ақ жолы бар еді. Екі жұлдыз да, аттың өзі де ақ шаршыда тұрған, сондықтан әр жұлдызға екі жүрістен керек болды. Екіншісіне барар жолда ат d6 шаршысындағы қара сарбазды алды.',
      },
    },
  ],
};
