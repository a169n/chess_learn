import type { Lesson } from '../schema';

// Its shape: what the centre is and why it matters (steps 1 to 3), how a centre pawn
// starts the fight for it (4 to 6), how the pieces join in (7 to 9), and a last exercise
// that needs both ideas (10).
//
// The exercises are about a principle, so the engine finds several sound moves in each
// position: `LESSONS=control-the-centre npm run lessons:check` lists them. Every prompt
// says what the move has to do, and the accepted moves are the sound ones that do it.
// The opening positions are the less usual ones (1. d4, the Vienna Game, the Three
// Knights) so that a lesson on development can use the usual ones for its own exercises.
export const lesson: Lesson = {
  id: 'control-the-centre',
  title: { en: 'Control the centre', ru: 'Борьба за центр', kk: 'Орталық үшін күрес' },
  summary: {
    en: 'The four squares in the middle matter most. Open with a centre pawn and aim your pieces at the centre.',
    ru: 'Четыре поля в середине доски — самые важные. Начинайте партию ходом центральной пешки и направляйте фигуры на центр.',
    kk: 'Тақтаның ортасындағы төрт шаршы — ең маңызды шаршылар. Партияны орталық сарбаздан бастап, тастарыңызды орталыққа бағыттаңыз.',
  },
  puzzleTheme: 'opening',
  steps: [
    {
      type: 'explain',
      title: { en: 'The centre', ru: 'Центр', kk: 'Орталық' },
      text: {
        en: `The four squares in the middle of the board, d4, e4, d5 and e5, are called the **centre**.

Almost every piece reaches more squares from the centre than from the edge, and it gets to any part of the board quickly. The side that holds the centre usually has more room for its pieces.

So the fight for the centre starts on the very first move.`,
        ru: `Четыре поля в середине доски — d4, e4, d5 и e5 — называются **центром**.

Почти любая фигура достаёт из центра до большего числа полей, чем с края, и быстро попадает в любую часть доски. У того, кто владеет центром, обычно больше простора для фигур.

Поэтому борьба за центр начинается с самого первого хода.`,
        kk: `Тақтаның дәл ортасындағы төрт шаршы — d4, e4, d5 және e5 — **орталық** деп аталады.

Тастардың бәрі дерлік орталықтан көбірек шаршыға жете алады, ал шеттен азырақ. Орталықтағы тас тақтаның кез келген жеріне тез барады. Орталықты иеленген жақтың тастарына әдетте орын кеңірек болады.

Сондықтан орталық үшін күрес ең бірінші жүрістен басталады.`,
      },
      board: {
        fen: 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR',
        squares: ['d4', 'e4', 'd5', 'e5'],
      },
    },
    {
      type: 'select',
      board: { fen: 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR' },
      prompt: {
        en: 'Select the four squares of the centre.',
        ru: 'Отметьте четыре поля центра.',
        kk: 'Орталықтың төрт шаршысын белгілеңіз.',
      },
      answer: ['d4', 'e4', 'd5', 'e5'],
      hint: {
        en: 'They are the four squares in the very middle: on the d-file and the e-file, on the fourth and fifth ranks.',
        ru: 'Это четыре поля в самой середине доски: на вертикалях d и e, на четвёртой и пятой горизонталях.',
        kk: 'Олар — тақтаның дәл ортасындағы төрт шаршы: d және e тік жолдарында, төртінші және бесінші көлденең жолдарда.',
      },
      success: {
        en: 'At the start of the game these four squares are empty, and both sides fight for them.',
        ru: 'В начале партии эти четыре поля свободны, и борются за них обе стороны.',
        kk: 'Партияның басында бұл төрт шаршы бос тұрады, олар үшін екі жақ та күреседі.',
      },
    },
    {
      type: 'choice',
      board: { fen: '8/8/8/8/4B3/8/8/B7' },
      prompt: {
        en: 'The bishop in the corner, on a1, can move to 7 squares. How many squares can the bishop on e4 move to?',
        ru: 'Слон в углу, на a1, может пойти на 7 полей. А на сколько полей может пойти слон e4?',
        kk: 'Бұрыштағы a1 пілі 7 шаршыға жүре алады. Ал e4 пілі неше шаршыға жүре алады?',
      },
      options: [
        { en: '7 squares', ru: 'На 7 полей', kk: '7 шаршыға' },
        { en: '9 squares', ru: 'На 9 полей', kk: '9 шаршыға' },
        { en: '11 squares', ru: 'На 11 полей', kk: '11 шаршыға' },
        { en: '13 squares', ru: 'На 13 полей', kk: '13 шаршыға' },
      ],
      // Counted from 0: the last option.
      answer: 3,
      explain: {
        en: 'It can move to 13 squares. From the centre the bishop looks along two long diagonals, in four directions; in the corner it has a single diagonal. The knight, the queen and the king reach more squares from the centre too. Only the rook has 14 from any square of an empty board.',
        ru: 'На 13 полей. Из центра слон смотрит по двум длинным диагоналям, в четыре стороны, а в углу у него всего одна диагональ. Конь, ферзь и король из центра тоже достают до большего числа полей. Только у ладьи на пустой доске их всегда 14.',
        kk: '13 шаршыға. Орталықтағы піл екі ұзын диагональ бойымен төрт бағытқа қарайды, ал бұрышта оның бір ғана диагоналі бар. Ат, уәзір және патша да орталықтан көбірек шаршыға жете алады. Ал тура бос тақтаның қай жерінен де 14 шаршыға жүре алады.',
      },
    },
    {
      type: 'explain',
      title: {
        en: 'Open with a centre pawn',
        ru: 'Начинайте с центральной пешки',
        kk: 'Орталық сарбаздан бастаңыз',
      },
      text: {
        en: `The first moves of a game are called the **opening**. The simplest good way to open is with a centre pawn: the e-pawn or the d-pawn, two squares forward.

Look at what the move e4 does. The pawn itself stands in the centre. It attacks d5 and f5, so it can capture a black piece or pawn that comes there. And it has opened the way out for the bishop on f1 and for the queen.`,
        ru: `Первые ходы партии называются **дебютом**. Проще и надёжнее всего начинать партию ходом центральной пешки: пешкой e или пешкой d на два поля вперёд.

Посмотрите, что даёт ход e4. Пешка сама встала в центр. Она держит под боем поля d5 и f5 и может взять чёрную фигуру или пешку, которая там появится. И ещё она открыла дорогу слону f1 и ферзю.`,
        kk: `Партияның алғашқы жүрістері **дебют** деп аталады. Партияны орталық сарбаздан бастау — ең қарапайым әрі сенімді тәсіл: e немесе d сарбазымен екі шаршы алға жүріңіз.

e4 жүрісі не беретініне қараңыз. Сарбаздың өзі орталыққа шықты. Ол d5 және f5 шаршыларын шабуылдап тұр, сондықтан сол жерге келген қара тасты ала алады. Оның үстіне f1 піліне де, уәзірге де жол ашылды.`,
      },
      board: {
        fen: 'rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR',
        arrows: [
          ['e4', 'd5'],
          ['e4', 'f5'],
          ['f1', 'a6'],
          ['d1', 'h5'],
        ],
      },
    },
    {
      type: 'move',
      // The engine rates Nf3, c4 and e3 about as high as the two centre pawns. They are
      // good moves, and none of them puts a pawn on a central square, which is the task.
      board: { fen: 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1' },
      prompt: {
        en: 'You play White. Make the first move of the game: put a pawn in the centre.',
        ru: 'Вы играете белыми. Сделайте первый ход в партии: поставьте пешку в центр.',
        kk: 'Сіз ақ таспен ойнайсыз. Партияның бірінші жүрісін жасаңыз: сарбазыңызды орталыққа шығарыңыз.',
      },
      accept: ['e4', 'd4'],
      wrong: [
        {
          move: 'e3',
          text: {
            en: 'This is a centre pawn, but it has stopped one square short of the centre: from its starting square a pawn can go two squares.',
            ru: 'Это центральная пешка, но она остановилась за одно поле до центра: с начального поля пешка может пойти сразу на два поля.',
            kk: 'Бұл — орталық сарбаз, бірақ ол орталыққа бір шаршы жетпей тоқтады: бастапқы шаршысынан сарбаз бірден екі шаршыға жүре алады.',
          },
        },
        {
          move: 'd3',
          text: {
            en: 'This is a centre pawn, but it has stopped one square short of the centre: from its starting square a pawn can go two squares.',
            ru: 'Это центральная пешка, но она остановилась за одно поле до центра: с начального поля пешка может пойти сразу на два поля.',
            kk: 'Бұл — орталық сарбаз, бірақ ол орталыққа бір шаршы жетпей тоқтады: бастапқы шаршысынан сарбаз бірден екі шаршыға жүре алады.',
          },
        },
        {
          move: 'Nf3',
          text: {
            en: 'This is a good move, but the task here is to put a pawn in the centre.',
            ru: 'Это хороший ход, но сейчас задание — поставить в центр пешку.',
            kk: 'Бұл — жақсы жүріс, бірақ қазіргі тапсырма басқа: орталыққа сарбаз шығарыңыз.',
          },
        },
      ],
      hint: {
        en: 'Only two of your pawns can reach a central square in one move.',
        ru: 'Только две ваши пешки могут за один ход встать на центральное поле.',
        kk: 'Сарбаздарыңыздың екеуі ғана орталық шаршыға бір жүрісте жете алады.',
      },
      success: {
        en: "The pawn stands in the centre, attacks two squares in Black's half of the board, and has opened the way out for a bishop.",
        ru: 'Пешка встала в центр, держит под боем два поля на половине чёрных и открыла дорогу слону.',
        kk: 'Сарбаз орталыққа шықты, тақтаның қаралар жағындағы екі шаршыны шабуылдап тұр және пілге жол ашты.',
      },
    },
    {
      type: 'move',
      // After 1. d4. Of the two pawn moves to a central square only d5 cannot be taken;
      // the engine's other good moves (Nf6, c6, d6) put no pawn in the centre.
      board: {
        fen: 'rnbqkbnr/pppppppp/8/8/3P4/8/PPP1PPPP/RNBQKBNR b KQkq - 0 1',
        orientation: 'black',
      },
      prompt: {
        en: 'Now you play Black. White has opened with the d-pawn. Put a pawn of your own on a central square where the white pawn cannot capture it.',
        ru: 'Теперь вы играете чёрными. Белые начали партию ходом d4. Поставьте и свою пешку на центральное поле — туда, где белая пешка не сможет её взять.',
        kk: 'Енді сіз қара таспен ойнайсыз. Ақтар партияны d4 жүрісімен бастады. Сіз де сарбазыңызды орталық шаршыға шығарыңыз, бірақ оны ақ сарбаз ала алмайтын болсын.',
      },
      accept: ['d5'],
      wrong: [
        {
          move: 'e5',
          text: {
            en: 'The pawn has reached the centre, but the white pawn simply captures it: dxe5.',
            ru: 'Пешка встала в центр, но белая пешка её просто возьмёт: d:e5.',
            kk: 'Сарбаз орталыққа шықты, бірақ ақ сарбаз оны оп-оңай алады: d:e5.',
          },
        },
        {
          move: 'Nf6',
          text: {
            en: 'This is a good move, but the task here is to put a pawn in the centre.',
            ru: 'Это хороший ход, но сейчас задание — поставить в центр пешку.',
            kk: 'Бұл — жақсы жүріс, бірақ қазіргі тапсырма басқа: орталыққа сарбаз шығарыңыз.',
          },
        },
      ],
      hint: {
        en: 'A pawn captures one square diagonally forward. Which central square does the white pawn not attack?',
        ru: 'Пешка берёт на одно поле вперёд по диагонали. Какое центральное поле белая пешка не держит под боем?',
        kk: 'Сарбаз тасты диагональмен бір шаршы алға жүріп алады. Ақ сарбаз қай орталық шаршыны шабуылдап тұрған жоқ?',
      },
      success: {
        en: 'Black has a share of the centre too, and the white pawn can neither capture the pawn on d5 nor get past it.',
        ru: 'Теперь и у чёрных есть своя доля центра, а белая пешка не может ни взять пешку d5, ни пройти мимо неё.',
        kk: 'Енді орталықта қаралардың да үлесі бар, ал ақ сарбаз d5 сарбазын ала да алмайды, одан өтіп те кете алмайды.',
      },
    },
    {
      type: 'explain',
      title: {
        en: 'Aim your pieces at the centre',
        ru: 'Направляйте фигуры на центр',
        kk: 'Тастарды орталыққа бағыттаңыз',
      },
      text: {
        en: `Pieces fight for the centre as well. They need not stand in it: it is enough to attack its squares. To attack a square is to **control** it.

Here the knight has come out to f3. It attacks the pawn on e5 and controls d4: two central squares at once. From h3 it would control none.

So knights usually come out to f3 and c3 for White, to f6 and c6 for Black. Bishops aim at the centre from far away.`,
        ru: `За центр борются и фигуры. Стоять в центре им не обязательно: достаточно держать его поля под боем. Держать поле под боем — значит **контролировать** его.

Здесь конь вышел на f3. Он напал на пешку e5 и контролирует поле d4 — сразу два центральных поля. С h3 он не контролировал бы ни одного.

Поэтому белые обычно выводят коней на f3 и c3, а чёрные — на f6 и c6. Слоны же целятся в центр издалека.`,
        kk: `Орталық үшін басқа тастар да күреседі. Олардың орталықта тұруы міндетті емес: орталық шаршыларды шабуылдап тұрса жеткілікті. Шаршыны шабуылдап тұру — оны **бақылау** деген сөз.

Мұнда ат f3 шаршысына шықты. Ол e5 сарбазын шабуылдап, d4 шаршысын бақылап тұр: бірден екі орталық шаршы. Ал h3 шаршысынан ол бірде-бір орталық шаршыны бақылай алмас еді.

Сондықтан ақтар аттарын әдетте f3 және c3 шаршыларына, ал қаралар f6 және c6 шаршыларына шығарады. Пілдер орталықты алыстан көздейді.`,
      },
      board: {
        fen: 'rnbqkbnr/pppp1ppp/8/4p3/4P3/5N2/PPPP1PPP/RNBQKB1R',
        arrows: [
          ['f3', 'e5'],
          ['f3', 'd4'],
        ],
      },
    },
    {
      type: 'move',
      // The Vienna Game, after 1. e4 e5 2. Nc3 Nc6. Nf3 is the engine's first choice; its
      // other good moves (Nge2, Bc4, g3, h3) do not attack the pawn on e5.
      board: { fen: 'r1bqkbnr/pppp1ppp/2n5/4p3/4P3/2N5/PPPP1PPP/R1BQKBNR w KQkq - 2 3' },
      prompt: {
        en: 'You play White. Bring out your other knight so that it attacks the black pawn in the centre.',
        ru: 'Вы играете белыми. Выведите второго коня так, чтобы он напал на чёрную пешку в центре.',
        kk: 'Сіз ақ таспен ойнайсыз. Екінші ақ атты орталықтағы қара сарбазға шабуыл жасайтындай етіп шығарыңыз.',
      },
      accept: ['Nf3'],
      wrong: [
        {
          move: 'Nh3',
          text: {
            en: 'On the edge the knight controls no central square.',
            ru: 'На краю доски конь не контролирует ни одного центрального поля.',
            kk: 'Тақтаның шетінде ат бірде-бір орталық шаршыны бақыламайды.',
          },
        },
        {
          move: 'Nge2',
          text: {
            en: 'From e2 the knight controls d4, but it does not attack the pawn on e5, and it blocks its own bishop.',
            ru: 'С e2 конь контролирует поле d4, но на пешку e5 не нападает, да ещё и загораживает дорогу своему слону.',
            kk: 'Ат e2 шаршысынан d4 шаршысын бақылайды, бірақ e5 сарбазына шабуыл жасамайды, оның үстіне өз пілінің жолын жауып тұр.',
          },
        },
      ],
      hint: {
        en: "From which square does a knight attack e5? Count a knight's move back from the pawn.",
        ru: 'С какого поля конь нападает на e5? Отсчитайте ход коня от пешки.',
        kk: 'Ат қай шаршыдан e5 шаршысына шабуыл жасайды? Сарбаз тұрған жерден кері қарай аттың жүрісін санап көріңіз.',
      },
      success: {
        en: 'From f3 the knight attacks the pawn on e5 and controls d4 as well: two central squares.',
        ru: 'С поля f3 конь напал на пешку e5 и заодно контролирует d4 — два центральных поля.',
        kk: 'Ат f3 шаршысынан e5 сарбазын шабуылдап, d4 шаршысын да бақылап тұр: екі орталық шаршы.',
      },
    },
    {
      type: 'select',
      // After 1. e4 e5 2. Nc3 Nf6 3. Bc4 Nc6 4. d3. The queen looks at d5 through her
      // own pawn; the knight on g1 and the bishop on c1 do not look at it at all.
      board: { fen: 'r1bqkb1r/pppp1ppp/2n2n2/4p3/2B1P3/2NP4/PPP2PPP/R1BQK1NR' },
      prompt: {
        en: 'Select every white piece and pawn that attacks the central square d5.',
        ru: 'Отметьте все белые фигуры и пешки, которые держат под боем центральное поле d5.',
        kk: 'Орталық d5 шаршысын шабуылдап тұрған барлық ақ тасты белгілеңіз.',
      },
      answer: ['c3', 'c4', 'e4'],
      hint: {
        en: "A pawn captures one square diagonally forward. White's own pawn blocks the queen's file.",
        ru: 'Пешка берёт на одно поле вперёд по диагонали. Вертикаль ферзя закрыта его же пешкой.',
        kk: 'Сарбаз тасты диагональмен бір шаршы алға жүріп алады. Ал ақ уәзірдің тік жолын өз сарбазы жауып тұр.',
      },
      success: {
        en: 'White controls d5 three times, with the knight, the bishop and the pawn, while the pawn on d3 blocks the way of its own queen.',
        ru: 'Белые контролируют поле d5 трижды: конём, слоном и пешкой, а ферзю мешает своя же пешка d3.',
        kk: 'Ақтар d5 шаршысын үш таспен бақылап тұр: атпен, пілмен және сарбазбен. Ал уәзірдің жолын өзінің d3 сарбазы жауып тұр.',
      },
    },
    {
      type: 'move',
      // After 1. e4 e5 2. Nc3 Nf6 3. Nf3. Four moves defend e5: Nc6, d6, Bd6 and Qe7.
      // Only the knight controls a second central square (d4). The engine rates d6 and
      // Bb4 almost as high, but d6 controls only e5 and c5, and Bb4 does not defend e5.
      board: {
        fen: 'rnbqkb1r/pppp1ppp/5n2/4p3/4P3/2N2N2/PPPP1PPP/R1BQKB1R b KQkq - 3 3',
        orientation: 'black',
      },
      prompt: {
        en: 'You play Black. Your pawn on e5 is attacked. Defend it with a move that controls a second central square as well.',
        ru: 'Вы играете чёрными. Ваша пешка e5 под боем. Защитите её таким ходом, который возьмёт под контроль ещё одно центральное поле.',
        kk: 'Сіз қара таспен ойнайсыз. Сіздің e5 сарбазыңызды ақ ат шабуылдап тұр. Оны тағы бір орталық шаршыны бақылайтын жүріспен қорғаңыз.',
      },
      accept: ['Nc6'],
      wrong: [
        {
          move: 'Bd6',
          text: {
            en: 'The bishop defends the pawn but controls no other central square, and it stands in the way of your d-pawn.',
            ru: 'Слон защитил пешку, но другого центрального поля не контролирует, да ещё и загородил дорогу пешке d.',
            kk: 'Піл сарбазды қорғады, бірақ басқа орталық шаршыны бақыламайды, оның үстіне d сарбазының жолын жауып қойды.',
          },
        },
        {
          move: 'Qe7',
          text: {
            en: 'The queen defends the pawn but controls no other central square, and it stands in the way of the bishop on f8.',
            ru: 'Ферзь защитил пешку, но другого центрального поля не контролирует, да ещё и загородил дорогу слону f8.',
            kk: 'Уәзір сарбазды қорғады, бірақ басқа орталық шаршыны бақыламайды, оның үстіне f8 пілінің жолын жауып қойды.',
          },
        },
        {
          move: 'd6',
          text: {
            en: 'The pawn is defended, but the pawn on d6 controls no second central square: apart from e5 it attacks only c5.',
            ru: 'Пешка e5 защищена, но второго центрального поля пешка d6 не контролирует: кроме e5, она держит под боем только c5.',
            kk: 'Сіздің e5 сарбазыңыз қорғалды, бірақ d6 сарбазы екінші орталық шаршыны бақыламайды: e5 шаршысынан басқа ол тек c5 шаршысын шабуылдап тұр.',
          },
        },
      ],
      hint: {
        en: 'Which piece can look at two central squares at once, as the white knight does from f3?',
        ru: 'Какая фигура может смотреть сразу на два центральных поля, как белый конь с f3?',
        kk: 'Қай тас, f3 шаршысындағы ақ ат сияқты, бірден екі орталық шаршыға қарай алады?',
      },
      success: {
        en: 'The knight defends the pawn on e5 and controls d4, so now all four knights aim at the centre.',
        ru: 'Конь защитил пешку e5 и взял под контроль поле d4, поэтому теперь на центр смотрят все четыре коня.',
        kk: 'Ат e5 сарбазын қорғап, d4 шаршысын да бақылауға алды: енді төрт аттың бәрі орталыққа қарап тұр.',
      },
    },
  ],
};
