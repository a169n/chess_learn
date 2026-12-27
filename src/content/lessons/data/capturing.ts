import type { Lesson } from '../schema';

// Capturing, lesson 8 of Level 0. The learner has met captures piece by piece; this
// lesson makes one rule of them and adds the two things the outline asks for.
//
// Its shape: the rule for every piece, the king included (steps 1 to 3); a capture is a
// choice and can be a mistake (4 and 5); the capture that costs nothing, and the habit of
// looking for it (6 to 8); a last exercise with three captures and no help (9).
//
// "Attack" and "defend" are the words of the next lesson. Here a piece "can be captured"
// and the other side "captures in return". Every position was made up for this lesson.
export const lesson: Lesson = {
  id: 'capturing',
  title: { en: 'Capturing', ru: 'Взятие', kk: 'Тас алу' },
  summary: {
    en: 'A capture takes an enemy piece off the board for good. You never have to capture, and the best capture is one that costs you nothing.',
    ru: 'Взятая фигура или пешка покидает доску навсегда. Брать не обязательно, а лучшее взятие — то, за которое не приходится платить.',
    kk: 'Алынған тас тақтаға қайтып оралмайды. Тас алу міндетті емес, ал ең жақсысы — өзіңіз ештеңеден айырылмай алу.',
  },
  steps: [
    {
      type: 'explain',
      title: {
        en: 'One rule for every piece',
        ru: 'Одно правило для всех',
        kk: 'Бәріне ортақ бір ереже',
      },
      text: {
        en: `You already know how pieces **capture**. The rule is the same for all of them: a piece moves onto a square where an enemy piece stands, and that piece is taken off the board for good.

Every piece captures the way it moves, the knight and the king too. Only the pawn is different: it moves straight ahead but captures one square diagonally forward.

Here the knight can capture the bishop, and the pawn can capture the rook.`,
        ru: `Как берут фигуры и пешки, вы уже видели. Правило одно для всех: ваша фигура или пешка встаёт на поле, где стоит чужая, а ту снимают с доски навсегда. Это и есть **взятие**.

Все фигуры берут так же, как ходят, — и конь, и король. Только пешка берёт не так, как ходит: ходит она прямо, а берёт на одно поле вперёд по диагонали.

Здесь конь может взять слона, а пешка — ладью.`,
        kk: `Тастардың бір-бірін қалай алатынын көрдіңіз. Ереже бәріне ортақ: тасыңыз қарсыластың тасы тұрған шаршыға барады, ал ол тас тақтадан біржола шығарылады. Осыны **тас алу** дейді.

Тастар қалай жүрсе, солай алады, ат та, патша да сөйтеді. Тек сарбаз басқаша: ол түзу алға жүреді, ал тасты диагональмен бір шаршы алға алады.

Мұнда ат пілді, ал сарбаз тураны ала алады.`,
      },
      board: {
        fen: '8/8/8/3r2b1/2P5/5N2/8/8',
        arrows: [
          ['f3', 'g5'],
          ['c4', 'd5'],
        ],
      },
    },
    {
      type: 'select',
      // Four black pieces can be captured (the pawn on e5 in two ways), and three only
      // look as if they could be: the rook and the bishop behind another piece, and the
      // pawn straight ahead of a pawn.
      board: { fen: '3r2k1/6bp/8/pp1bp1n1/P7/5N2/1B4PP/3R2K1 w - - 0 1' },
      prompt: {
        en: "It is White's move. Select every black piece that White can capture.",
        ru: 'Ход белых. Отметьте все чёрные фигуры и пешки, которые белые могут сейчас взять.',
        kk: 'Ақтар жүреді. Ақтар қазір ала алатын барлық қара тасты белгілеңіз.',
      },
      answer: ['d5', 'e5', 'g5', 'b5'],
      hint: {
        en: 'Go through the white pieces one by one: the rook captures along a straight line, the bishop along a diagonal, the knight by its jump, the pawn one square diagonally forward.',
        ru: 'Проверьте по очереди, что могут взять белые: ладья берёт по прямой, слон — по диагонали, конь — прыжком, пешка — на одно поле вперёд по диагонали.',
        kk: 'Ақ тастарды бір-бірлеп қарап шығыңыз: тура тік және көлденең жолмен, піл диагональмен, ат секіріп, сарбаз диагональмен бір шаршы алға алады.',
      },
      success: {
        en: 'The rook on d8, the bishop on g7 and the pawn on a5 cannot be captured: the first two are shielded by their own pieces, and the pawn stands straight ahead of a white pawn, which captures only diagonally.',
        ru: 'Ладью d8, слона g7 и пешку a5 взять нельзя: ладью и слона заслоняют свои же слон и пешка, а пешка a5 стоит прямо перед белой пешкой, которая берёт только по диагонали.',
        kk: 'Қаралардың d8 турасын, g7 пілін және a5 сарбазын алуға болмайды: тура мен пілді өз тастары қалқалап тұр, ал a5 сарбазы ақ сарбаздың дәл алдында тұр, сарбаз болса тек диагональмен алады.',
      },
    },
    {
      type: 'move',
      // The king captures as well, as the lesson on the king showed: here is a
      // reminder. Black is a rook up before the capture and the game is level after it.
      board: { fen: '6k1/p4ppp/1p2b3/1B6/2P5/1P6/P4rPP/6K1 w - - 0 1' },
      prompt: {
        en: 'You play White. A black rook has come right up to your king. Capture it.',
        ru: 'Вы играете белыми. Чёрная ладья подошла вплотную к вашему королю. Возьмите её.',
        kk: 'Сіз ақ таспен ойнайсыз. Қара тура патшаңызға тақап келді. Оны алыңыз.',
      },
      accept: ['Kxf2'],
      wrong: [
        {
          move: 'Kh1',
          text: {
            en: 'The king stepped away, but it can capture too, and the rook stood right next to it.',
            ru: 'Король отошёл, а ведь он тоже умеет брать, и ладья стояла с ним рядом.',
            kk: 'Патша кетіп қалды. Бірақ патша да тас ала алады, ал қара тура оның дәл жанында тұрған еді.',
          },
        },
      ],
      hint: {
        en: 'Which white piece stands next to the rook? It captures the way it moves, like all the others.',
        ru: 'Какая белая фигура стоит рядом с ладьёй? Она берёт так же, как ходит, — как и все остальные.',
        kk: 'Қара тураның жанында қай ақ тас тұр? Ол да, басқалары сияқты, қалай жүрсе, солай алады.',
      },
      success: {
        en: "The king captures the way it moves, one square in any direction, and it could step onto the rook's square because no other black piece attacked it.",
        ru: 'Король берёт так же, как ходит, — на одно поле в любую сторону, а встать на поле ладьи он мог потому, что другие чёрные фигуры не держали это поле под боем.',
        kk: 'Патша қалай жүрсе, солай алады: кез келген жаққа бір шаршыға. Тура тұрған шаршыға оның баруына болатын еді, өйткені ол шаршыны басқа қара тас шабуылдап тұрған жоқ.',
      },
    },
    {
      type: 'explain',
      title: {
        en: 'You do not have to capture',
        ru: 'Брать не обязательно',
        kk: 'Тас алу міндетті емес',
      },
      text: {
        en: `In draughts you must capture whenever you can. In chess no rule makes you capture: if another move is better, play that.

And not every capture is a good move. Here the white queen can capture the pawn on d5. But then the pawn on e6 captures the queen, and White has given up the strongest piece for a pawn.

So before you capture, ask yourself: what will my opponent capture in return?`,
        ru: `В шашках взятие обязательно. В шахматах такого правила нет: если другой ход лучше, выбирайте его.

К тому же не всякое взятие выгодно. Здесь белый ферзь может взять пешку d5. Но тогда пешка e6 возьмёт ферзя, и белые отдадут сильнейшую фигуру за пешку.

Поэтому перед взятием спросите себя: что соперник возьмёт в ответ?`,
        kk: `Дойбыда тас алу міндетті. Шахматта ондай ереже жоқ: басқа жүріс жақсырақ болса, соны таңдаңыз.

Оның үстіне, тас алу әрдайым пайдалы бола бермейді. Мұнда ақ уәзір d5 сарбазын ала алады. Бірақ содан кейін e6 сарбазы уәзірді алады: ақтар бір сарбаз үшін ең күшті тасынан айырылады.

Сондықтан тас алардың алдында өзіңізден сұраңыз: содан кейін қарсыласым нені алады?`,
      },
      board: {
        fen: '8/8/4p3/3p4/8/8/8/3Q4',
        arrows: [
          ['d1', 'd5'],
          ['e6', 'd5'],
        ],
      },
    },
    {
      type: 'choice',
      // The capture in return comes from far away, and the pawn that stands near the
      // knight is no part of it: a pawn on c7 captures on b6 and d6, not on d5.
      board: { fen: '3r2k1/2p1pppp/8/3n4/8/8/3Q1PPP/6K1 w - - 0 1', squares: ['d5'] },
      prompt: {
        en: 'The white queen can capture the knight on d5. What happens if it does?',
        ru: 'Белый ферзь может взять коня на d5. Что будет, если он это сделает?',
        kk: 'Ақ уәзір d5 шаршысындағы қара атты ала алады. Алса, не болады?',
      },
      options: [
        {
          en: 'White wins a knight and loses nothing',
          ru: 'Белые выиграют коня и ничего не потеряют',
          kk: 'Ақтар атты ұтады, өздері ештеңеден айырылмайды',
        },
        {
          en: 'The black pawn on c7 captures the queen',
          ru: 'Ферзя возьмёт чёрная пешка c7',
          kk: 'Уәзірді қаралардың c7 сарбазы алады',
        },
        {
          en: 'The black rook on d8 captures the queen',
          ru: 'Ферзя возьмёт чёрная ладья d8',
          kk: 'Уәзірді қаралардың d8 турасы алады',
        },
      ],
      // Counted from 0: the third option.
      answer: 2,
      explain: {
        en: 'The rook on d8 stands on the same file as the knight with nothing between them, so it captures the queen. The pawn on c7 cannot: a pawn captures only one square diagonally forward. This capture would cost White the queen for a knight.',
        ru: 'Ладья d8 стоит на одной вертикали с конём, и между ними пусто — она и возьмёт ферзя. Пешка c7 этого не может: она берёт только на одно поле вперёд по диагонали. Такое взятие стоило бы белым ферзя за коня.',
        kk: 'Қаралардың d8 турасы атпен бір тік жолда тұр, араларында ештеңе жоқ, сондықтан уәзірді сол алады. Ал c7 сарбазы ала алмайды: сарбаз тасты диагональмен бір шаршы алға ғана алады. Сөйтіп ақтар бір ат үшін уәзірінен айырылар еді.',
      },
    },
    {
      type: 'explain',
      title: { en: 'For nothing', ru: 'Даром', kk: 'Тегін' },
      text: {
        en: `The best capture is one that costs you nothing. Here the white rook can capture the knight, and no black piece can capture the rook in return. White wins a knight **for nothing**.

In beginners' games such gifts turn up all the time. So before every move, look over the whole board: is there an enemy piece I can capture for nothing?`,
        ru: `Лучшее взятие — то, за которое не приходится платить. Здесь белая ладья может взять коня, а взять её в ответ чёрным нечем. Белые выигрывают коня **даром**.

В партиях начинающих такие подарки встречаются на каждом шагу. Поэтому перед каждым ходом осмотрите всю доску: нельзя ли взять что-нибудь даром?`,
        kk: `Ең жақсысы — өзіңіз ештеңеден айырылмай тас алу. Мұнда ақ тура қара атты ала алады, ал содан кейін тураны алатын қара тас жоқ. Ақтар атты **тегін** ұтады.

Жаңадан бастаушылардың партияларында мұндай сыйлық жиі кездеседі. Сондықтан әр жүрістің алдында бүкіл тақтаны қарап шығыңыз: қарсыластың тегін алуға болатын тасы жоқ па?`,
      },
      board: { fen: '6k1/2p2ppp/n7/8/8/8/5PPP/R5K1 w - - 0 1', arrows: [['a1', 'a6']] },
    },
    {
      type: 'select',
      // White has four captures. Two of them are answered by a capture in return: on a6
      // by the pawn on b7, on g5 by the pawn on h6 (or the bishop).
      board: { fen: '2r3k1/1p2bp2/p6p/6p1/6n1/3B1N1P/P4PP1/4R1K1 w - - 0 1' },
      prompt: {
        en: "It is White's move. Select every black piece that White can capture for nothing.",
        ru: 'Ход белых. Отметьте все чёрные фигуры и пешки, которые белые могут взять даром.',
        kk: 'Ақтар жүреді. Ақтар тегін ала алатын барлық қара тасты белгілеңіз.',
      },
      answer: ['e7', 'g4'],
      hint: {
        en: 'White has four captures. After each of them, look whether a black piece can capture in return.',
        ru: 'У белых четыре взятия. После каждого проверьте, могут ли чёрные взять в ответ.',
        kk: 'Ақтар төрт тасты ала алады. Әрқайсысын тексеріңіз: оны алған ақ тасты қаралар содан кейін ала ала ма?',
      },
      success: {
        en: 'If the rook captures the bishop, or the pawn captures the knight, Black cannot capture in return. But the pawn on b7 answers a capture on a6, and the pawn on h6 answers a capture on g5.',
        ru: 'Если ладья возьмёт слона или пешка возьмёт коня, взять в ответ чёрным нечем, а на a6 в ответ возьмёт пешка b7, на g5 — пешка h6.',
        kk: 'Тура пілді немесе сарбаз атты алса, қаралар жауап ретінде ештеңе ала алмайды. Ал a6 сарбазын алған ақ тасты b7 сарбазы, g5 сарбазын алған ақ тасты h6 сарбазы алып қояды.',
      },
    },
    {
      type: 'move',
      // Two captures: a pawn that the black queen guards, and a rook in the far corner
      // that nothing guards. White is a rook down before the capture and level after it.
      board: { fen: 'r1b3k1/p3qppp/3p4/1p6/8/6P1/PPP2PBP/3Q2K1 w - - 0 1' },
      prompt: {
        en: 'You play White. Capture a black piece for nothing.',
        ru: 'Вы играете белыми. Возьмите чёрную фигуру даром.',
        kk: 'Сіз ақ таспен ойнайсыз. Қаралардың бір тасын тегін алыңыз.',
      },
      accept: ['Bxa8'],
      wrong: [
        {
          move: 'Qxd6',
          text: {
            en: 'The queen captured a pawn, but the black queen on e7 captures your queen in return.',
            ru: 'Ферзь взял пешку, но в ответ чёрный ферзь с e7 возьмёт вашего ферзя.',
            kk: 'Уәзір сарбазды алды, бірақ енді e7 шаршысындағы қара уәзір сіздің уәзіріңізді алады.',
          },
        },
      ],
      hint: {
        en: 'Follow the lines of your queen and your bishop to the very end. What do they reach, and can Black capture in return?',
        ru: 'Проследите линии ферзя и слона до самого конца. До чего они достают и могут ли чёрные взять в ответ?',
        kk: 'Уәзір мен пілдің жолдарын соңына дейін қарап шығыңыз. Олар қай тасқа жетеді? Содан кейін қаралар сіздің тасыңызды ала ала ма?',
      },
      success: {
        en: 'The bishop crossed the whole board to capture the rook in the corner, and no black piece can capture the bishop there.',
        ru: 'Слон прошёл через всю доску и взял ладью в углу, а взять слона чёрным нечем.',
        kk: 'Піл бүкіл тақтаны кесіп өтіп, бұрыштағы тураны алды, ал ол жерде пілдің өзін алатын қара тас жоқ.',
      },
    },
    {
      type: 'move',
      // The learner plays Black and has three captures. The rook's is answered by the
      // knight, which escapes from the pawn as it takes; the queen's by the white queen.
      // Only the pawn's costs nothing. Black is a knight down before it and level after.
      board: {
        fen: '3r2k1/1pp1qppp/p7/1N6/3PP3/8/1PQ2PPP/R5K1 b - - 0 1',
        orientation: 'black',
      },
      prompt: {
        en: 'You play Black. Find the best move.',
        ru: 'Вы играете чёрными. Найдите лучший ход.',
        kk: 'Сіз қара таспен ойнайсыз. Үздік жүрісті табыңыз.',
      },
      accept: ['axb5'],
      wrong: [
        {
          move: 'Rxd4',
          text: {
            en: 'The rook captured a pawn, but the white knight captures the rook and at the same time gets away from your pawn.',
            ru: 'Ладья взяла пешку, но белый конь возьмёт ладью, а заодно уйдёт от вашей пешки.',
            kk: 'Тура сарбазды алды, бірақ енді ақ ат тураңызды алады, оған қоса сарбазыңыздан да қашып құтылады.',
          },
        },
        {
          move: 'Qxe4',
          text: {
            en: 'The queen captured a pawn, but the white queen on c2 captures your queen in return.',
            ru: 'Ферзь взял пешку, но в ответ белый ферзь с c2 возьмёт вашего ферзя.',
            kk: 'Уәзір сарбазды алды, бірақ енді c2 шаршысындағы ақ уәзір сіздің уәзіріңізді алады.',
          },
        },
      ],
      hint: {
        en: 'You have three captures. Which of them costs you nothing?',
        ru: 'У вас три взятия. За какое из них не придётся платить?',
        kk: 'Сіз үш тасты ала аласыз. Қайсысын алсаңыз, өзіңіз ештеңеден айырылмайсыз?',
      },
      success: {
        en: 'The pawn captured the knight for nothing, while the other two captures would have lost the rook or the queen for a pawn.',
        ru: 'Пешка взяла коня даром, а два других взятия стоили бы вам ладьи или ферзя за пешку.',
        kk: 'Сарбаз ақ атты тегін алды. Ал басқа екі жүріспен тас алсаңыз, бір сарбаз үшін турадан немесе уәзірден айырылар едіңіз.',
      },
    },
  ],
};
