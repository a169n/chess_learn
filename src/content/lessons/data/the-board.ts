import type { Lesson } from '../schema';

// The first lesson of the course: the learner knows nothing yet, not even how a piece
// moves. So every exercise is a `select` or a `choice`, and no step asks for a move.
//
// Its shape: the board and how it lies (steps 1 and 2), the names of the squares (3 to 5),
// diagonals (6), the starting position (7 to 9), and a last exercise that gives no help:
// a board that was set up wrongly (10).
export const lesson: Lesson = {
  id: 'the-board',
  title: { en: 'The board', ru: 'Доска', kk: 'Тақта' },
  summary: {
    en: 'The board has 64 squares. Learn how each square is named, what a diagonal is and where the pieces stand at the start.',
    ru: 'На доске 64 поля. Вы узнаете, как называется каждое поле, что такое диагональ и с какой позиции начинается партия.',
    kk: 'Тақтада 64 шаршы бар. Әр шаршы қалай аталатынын, диагональ деген не екенін және партия қандай позициядан басталатынын білесіз.',
  },
  steps: [
    {
      type: 'explain',
      title: { en: 'Sixty-four squares', ru: 'Шестьдесят четыре поля', kk: 'Алпыс төрт шаршы' },
      text: {
        en: `Chess is a game for two players. It is played on a board of 64 squares: eight rows of eight. The squares are light and dark in turn.

One player has the white pieces and the other has the black ones. The players themselves are called White and Black, and they sit on opposite sides of the board.

The board has to lie the correct way round: each player must have a light square in the right-hand corner.`,
        ru: `В шахматы играют вдвоём на доске из 64 квадратов: восемь рядов по восемь. Эти квадраты называют **полями**. Белые и чёрные поля чередуются, и называют их так всегда, какого бы цвета ни была сама доска.

Один игрок играет белыми, другой — чёрными. Самих игроков тоже называют «белые» и «чёрные». Они сидят друг напротив друга.

Доску кладут так, чтобы у каждого игрока в правом углу было белое поле.`,
        kk: `Шахматты екі адам ойнайды. Тақтаның ұзыны да, ені де сегіз **шаршы**, барлығы 64 шаршы. Ақ және қара шаршылар кезектесіп орналасады. Тақтаның өзі қандай түсті болса да, шаршылар әрқашан осылай аталады.

Бір ойыншы ақ таспен, екіншісі қара таспен ойнайды. Ойыншылардың өздерін де «ақтар» және «қаралар» дейді. Олар бір-біріне қарама-қарсы отырады.

Тақтаны әр ойыншының оң қол жағындағы бұрышында ақ шаршы болатындай етіп қояды.`,
      },
      board: { fen: '8/8/8/8/8/8/8/8' },
    },
    {
      type: 'select',
      board: { fen: '8/8/8/8/8/8/8/8' },
      prompt: {
        en: 'White sits at the bottom of this board and Black at the top. Select the corner square at the right hand of each player.',
        ru: 'На этой доске белые сидят внизу, чёрные — вверху. Отметьте угловое поле по правую руку от каждого игрока.',
        kk: 'Бұл тақтада ақтар төменде, қаралар жоғарыда отыр. Әр ойыншының оң жақ бұрышындағы шаршыны белгілеңіз.',
      },
      // h1 for White, a8 for Black.
      answer: ['h1', 'a8'],
      hint: {
        en: 'Black looks at the board from the other side. Both corner squares you need are light.',
        ru: 'Чёрные смотрят на доску с другой стороны. Оба нужных угловых поля — белые.',
        kk: 'Қаралар тақтаға қарсы жақтан қарап отыр. Іздеп отырған екі шаршыңыз да ақ.',
      },
      success: {
        en: "Both squares are light, and the corner at Black's right hand is at the top left for you, because Black looks at the board from the other side.",
        ru: 'Оба поля белые. Правый угол чёрных вы видите слева вверху, потому что чёрные сидят напротив.',
        kk: 'Екі шаршы да ақ. Қаралар қарсы жақта отырғандықтан, олардың оң жақ бұрышы сізге жоғарыда, сол жақта көрінеді.',
      },
    },
    {
      type: 'explain',
      title: {
        en: 'Files and ranks',
        ru: 'Вертикали и горизонтали',
        kk: 'Тік және көлденең жолдар',
      },
      text: {
        en: `A **file** is a line of squares that runs up the board, from White's side to Black's. There are eight files, lettered from a, on White's left, to h.

A **rank** is a line of squares that runs across the board. There are eight ranks, numbered from 1, on White's side, to 8.

A square is named after its file and its rank, the letter first. The arrows show the e-file and the fourth rank: they cross on the square e4.`,
        ru: `**Вертикаль** — это ряд полей от белых к чёрным. Вертикалей восемь, их обозначают латинскими буквами: от a, слева от белых, до h.

**Горизонталь** — это ряд полей слева направо. Горизонталей тоже восемь, у них номера: от 1, со стороны белых, до 8.

Название поля — это буква его вертикали и номер его горизонтали, сначала буква. Стрелки показывают вертикаль e и четвёртую горизонталь: они пересекаются на поле e4.`,
        kk: `**Тік жол** — ақтар жағынан қаралар жағына қарай тізілген шаршылар. Тік жол сегіз, олар латын әріптерімен белгіленеді: ақтардың сол жағындағы жол — a, ең соңғысы — h.

**Көлденең жол** — солдан оңға қарай тізілген шаршылар. Көлденең жол да сегіз, олар ақтар жағынан бастап бірден сегізге дейін нөмірленген.

Шаршының атауы тік жолдың әрпі мен көлденең жолдың нөмірінен құралады, алдымен әріп айтылады. Көрсеткілерге қараңыз: e тік жолы мен төртінші көлденең жол e4 шаршысында қиылысады.`,
      },
      board: {
        fen: '8/8/8/8/8/8/8/8',
        arrows: [
          ['e1', 'e8'],
          ['a4', 'h4'],
        ],
      },
    },
    {
      type: 'select',
      board: { fen: '8/8/8/8/8/8/8/8' },
      prompt: {
        en: 'Select the squares c6 and g2.',
        ru: 'Отметьте поля c6 и g2.',
        kk: 'Тақтадан c6 және g2 шаршыларын тауып, белгілеңіз.',
      },
      answer: ['c6', 'g2'],
      hint: {
        en: 'For c6, find the c-file and the sixth rank. The square is where they cross.',
        ru: 'Начните с c6: найдите вертикаль c и шестую горизонталь. Нужное поле — на их пересечении.',
        kk: 'Алдымен c6 шаршысын іздеңіз: ол c тік жолы мен алтыншы көлденең жолдың қиылысында тұр.',
      },
      success: {
        en: 'The square c6 is where the c-file and the sixth rank cross, and g2 is where the g-file and the second rank cross.',
        ru: 'Поле c6 находится на пересечении вертикали c и шестой горизонтали, поле g2 — на пересечении вертикали g и второй горизонтали.',
        kk: 'Дұрыс: c6 шаршысы c тік жолы мен алтыншы көлденең жолдың, ал g2 шаршысы g тік жолы мен екінші көлденең жолдың қиылысында орналасқан.',
      },
    },
    {
      type: 'choice',
      // The board is turned, as it is whenever the learner plays Black later in the
      // course. Seen from White's side, the marked square would be where c3 is.
      board: { fen: '8/8/8/8/8/8/8/8', orientation: 'black', squares: ['f6'] },
      prompt: {
        en: "Now you see the board from Black's side. What is the name of the marked square?",
        ru: 'Теперь вы смотрите на доску со стороны чёрных. Как называется отмеченное поле?',
        kk: 'Енді тақтаға қаралар жағынан қарап отырсыз. Белгіленген шаршы қалай аталады?',
      },
      options: [
        { en: 'c3', ru: 'c3', kk: 'c3' },
        { en: 'f6', ru: 'f6', kk: 'f6' },
        { en: '6f', ru: '6f', kk: '6f' },
      ],
      answer: 1,
      explain: {
        en: "It is f6: the square is on the f-file and on the sixth rank. A square has the same name whichever side you look from. Files and ranks are always counted from White's side, and here White sits at the top.",
        ru: 'Это поле f6: оно находится на вертикали f и на шестой горизонтали. Название поля не зависит от того, с какой стороны смотреть на доску. Вертикали и горизонтали всегда отсчитывают от белых, а здесь белые сидят вверху.',
        kk: 'Бұл — f6 шаршысы: ол f тік жолында, алтыншы көлденең жолда тұр. Тақтаға қай жақтан қарасаңыз да, шаршының атауы өзгермейді. Тік және көлденең жолдар әрқашан ақтар жағынан саналады, ал бұл жолы ақтар жоғарыда отыр.',
      },
    },
    {
      type: 'select',
      // The arrow lies on light squares (a4 to e8) and the answer on dark ones, so that
      // the two diagonals show both colours.
      board: { fen: '8/8/8/8/8/8/8/8', arrows: [['a4', 'e8']] },
      prompt: {
        en: 'A **diagonal** is a slanting line of squares that touch at their corners. The arrow shows one. Another diagonal runs from c1 to h6. Select all six of its squares.',
        ru: '**Диагональ** — это косой ряд полей, которые касаются друг друга углами. Одну диагональ показывает стрелка. Другая идёт от c1 до h6. Отметьте все шесть её полей.',
        kk: '**Диагональ** — бұрыштарымен түйісіп, қиғаш тізілген шаршылар. Біреуін көрсеткіден көріп тұрсыз. Тағы бірі c1 шаршысынан h6 шаршысына дейін созылады. Оның алты шаршысын түгел белгілеңіз.',
      },
      answer: ['c1', 'd2', 'e3', 'f4', 'g5', 'h6'],
      hint: {
        en: 'From c1 go one square up and one to the right, again and again, until you reach h6.',
        ru: 'От c1 идите на одно поле вверх и на одно вправо, потом ещё раз — и так до h6.',
        kk: 'Әр жолы бір шаршы жоғары, бір шаршы оңға жылжып отырыңыз: осылай c1 шаршысынан h6 шаршысына дейін барасыз.',
      },
      success: {
        en: 'All six squares are dark: the squares of a diagonal always have the same colour.',
        ru: 'Все шесть полей чёрные: на одной диагонали поля всегда одного цвета.',
        kk: 'Алты шаршының бәрі қара: бір диагональдағы шаршылар әрқашан бір түсті болады.',
      },
    },
    {
      type: 'explain',
      title: { en: 'The starting position', ru: 'Начальная позиция', kk: 'Бастапқы позиция' },
      text: {
        en: `Every game starts like this. Each side has sixteen pieces: a row of eight pawns and, behind them, rooks in the corners, then knights, then bishops, and the queen and the king in the middle.

The queens are marked. A queen has a crown with tall points and starts on a square of its own colour: the white queen on d1, a light square, and the black queen on d8, a dark one.

White always makes the first move.`,
        ru: `С этой позиции начинается каждая партия. У каждой стороны восемь пешек в ряд, а за ними восемь фигур: по углам ладьи, рядом с ними кони, дальше слоны, а в середине ферзь и король.

Ферзи отмечены. Их легко узнать по короне с высокими зубцами. Шахматисты говорят: «Ферзь любит свой цвет». Белый ферзь стоит на белом поле d1, чёрный — на чёрном поле d8.

Первый ход в партии всегда делают белые.`,
        kk: `Әр партия осы позициядан басталады. Әр жақта он алты тас бар: алда сегіз сарбаз (пешка) қатар тұрады, ал олардың артында, бұрыштарда — туралар, олардың жанында — аттар, одан әрі — пілдер, ортада — уәзір мен патша.

Уәзірлер белгіленген. Оларды тәжінің биік тістерінен оңай танисыз. Есте сақтаңыз: уәзір өз түсін жақсы көреді. Ақ уәзірдің орны — d1, ол ақ шаршы. Қара уәзірдің орны — d8, ол қара шаршы.

Партияда алғашқы жүрісті әрқашан ақтар жасайды.`,
      },
      board: {
        fen: 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR',
        squares: ['d1', 'd8'],
      },
    },
    {
      type: 'choice',
      board: { fen: 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR' },
      prompt: {
        en: 'The pieces are set up and both players are ready. Who makes the first move?',
        ru: 'Всё расставлено, оба игрока готовы. Кто делает первый ход?',
        kk: 'Тастар қойылды, екі ойыншы да дайын. Алғашқы жүрісті кім жасайды?',
      },
      options: [
        { en: 'Black', ru: 'Чёрные', kk: 'Қаралар' },
        {
          en: 'Either player: they agree on it before the game',
          ru: 'Кто угодно: игроки договариваются перед партией',
          kk: 'Кез келгені: ойыншылар партия алдында келісіп алады',
        },
        { en: 'White', ru: 'Белые', kk: 'Ақтар' },
      ],
      answer: 2,
      explain: {
        en: 'White always moves first. After that the players move in turn, one move each, and nobody may skip a turn.',
        ru: 'Первый ход всегда делают белые. Дальше игроки ходят по очереди, по одному ходу, и пропускать ход нельзя.',
        kk: 'Алғашқы жүрісті әрқашан ақтар жасайды. Одан кейін ойыншылар кезек-кезек, бір-бір жүрістен жүреді. Кезекті өткізіп жіберуге болмайды.',
      },
    },
    {
      type: 'select',
      // The starting position without the kings and the queens: four empty squares, and
      // the colour of a square says which two of them are the queens'.
      board: { fen: 'rnb2bnr/pppppppp/8/8/8/8/PPPPPPPP/RNB2BNR' },
      prompt: {
        en: 'The kings and the queens are not on the board yet. Select the two squares where the queens start.',
        ru: 'Королей и ферзей на доску ещё не поставили. Отметьте два поля, на которых ферзи стоят в начале партии.',
        kk: 'Патшалар мен уәзірлер тақтаға әлі қойылған жоқ. Партия басында уәзірлер тұратын екі шаршыны белгілеңіз.',
      },
      answer: ['d1', 'd8'],
      hint: {
        en: 'A queen starts on a square of its own colour.',
        ru: 'Вспомните правило: ферзь любит свой цвет.',
        kk: 'Ережені еске түсіріңіз: уәзір өз түсін жақсы көреді.',
      },
      success: {
        en: 'The white queen starts on the light square d1 and the black queen on the dark square d8. The kings take the squares beside them, e1 and e8.',
        ru: 'Белый ферзь встаёт на белое поле d1, чёрный — на чёрное поле d8, а королям остаются соседние поля e1 и e8.',
        kk: 'Ақ уәзірдің орны — d1, ол ақ шаршы. Қара уәзірдің орны — d8, ол қара шаршы. Ал патшаларға көрші e1 және e8 шаршылары қалады.',
      },
    },
    {
      type: 'select',
      // Black's king and queen have changed places: the black queen stands on a light
      // square. Everything else is the starting position.
      board: { fen: 'rnbkqbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR' },
      prompt: {
        en: 'One of the players has put two pieces on the wrong squares. Select those two squares.',
        ru: 'Один из игроков поставил две фигуры не на свои поля. Отметьте эти два поля.',
        kk: 'Ойыншылардың бірі екі тасын өз орнына қоймапты. Сол тастар тұрған екі шаршыны белгілеңіз.',
      },
      answer: ['d8', 'e8'],
      hint: {
        en: 'Look at each queen: does it stand on a square of its own colour?',
        ru: 'Посмотрите на ферзей: каждый ли из них стоит на поле своего цвета?',
        kk: 'Уәзірлерге қараңыз: әрқайсысы өз түсіндегі шаршыда тұр ма?',
      },
      success: {
        en: 'The black queen stood on the light square e8: it has to change places with the black king and stand on the dark square d8, facing the white queen.',
        ru: 'Чёрный ферзь стоял на белом поле e8: его нужно поменять местами с королём, чтобы он оказался на чёрном поле d8, напротив белого ферзя.',
        kk: 'Қара уәзір e8 шаршысында тұрған, ал ол — ақ шаршы. Қара уәзір мен қара патшаның орнын ауыстыру керек: сонда уәзір қара шаршыда, d8 шаршысында, ақ уәзірдің қарсысында тұрады.',
      },
    },
  ],
};
