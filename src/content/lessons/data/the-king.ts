import type { Lesson } from '../schema';

// The king: how it moves (steps 1 to 3), why it may not step onto an attacked square
// (4 to 6), how it captures (7 and 8), and a last exercise that needs all of it (9).
//
// The reader knows the rook, the bishop and the queen and has not met the knight or the
// pawn, so only rooks, bishops and kings attack anything here. Check comes in a later
// lesson: in no position of this one is a king attacked.
export const lesson: Lesson = {
  id: 'the-king',
  title: { en: 'The king', ru: 'Король', kk: 'Патша' },
  summary: {
    en: 'The king moves one square in any direction. It is the most important piece, so it may never step onto an attacked square.',
    ru: 'Король ходит на одно поле в любую сторону. Это самая главная фигура, поэтому вставать под бой ему нельзя.',
    kk: 'Патша кез келген жаққа бір шаршыға жүреді. Ол — ең маңызды тас, сондықтан қарсылас шабуылдап тұрған шаршыға бара алмайды.',
  },
  steps: [
    {
      type: 'explain',
      title: { en: 'How the king moves', ru: 'Как ходит король', kk: 'Патша қалай жүреді' },
      text: {
        en: `The **king** is the tallest piece, with a small cross on top. Each side has only one.

The king moves one square in any direction: forwards, backwards, sideways or along a diagonal. In the middle of the board that gives it eight squares to choose from. They are marked here.

The king also has one special move, which comes later in the course.`,
        ru: `**Король** — самая высокая фигура, с крестиком на короне. У белых и у чёрных по одному королю.

Король ходит на одно поле в любую сторону: вперёд, назад, вбок или по диагонали. В середине доски у него восемь полей на выбор — здесь они отмечены.

У короля есть ещё один особый ход: о нём вы узнаете позже.`,
        kk: `**Патша** — ең биік тас, тәжінің төбесінде кішкентай крест белгісі бар. Ақтарда да, қараларда да бір патшадан бар.

Патша кез келген жаққа бір шаршыға жүреді: алға, артқа, солға, оңға немесе диагональмен. Тақтаның ортасында ол сегіз шаршының бірін таңдай алады, олар мұнда белгіленген.

Патшаның тағы бір ерекше жүрісі бар: оны кейінірек үйренесіз.`,
      },
      board: {
        fen: '8/8/8/4K3/8/8/8/8',
        squares: ['d6', 'e6', 'f6', 'd5', 'f5', 'd4', 'e4', 'f4'],
      },
    },
    {
      type: 'collect',
      board: { fen: '8/8/8/8/8/8/2K5/8' },
      piece: 'c2',
      targets: ['d3', 'd5'],
      // The fewest moves, and only with a diagonal step to the first star.
      maxMoves: 3,
      prompt: {
        en: 'Collect both stars with the king. You have three moves.',
        ru: 'Соберите королём обе звезды. У вас три хода.',
        kk: 'Патшамен екі жұлдызды да жинаңыз. Сізде үш жүріс бар.',
      },
      success: {
        en: 'The king moves only one square at a time, so it needed a diagonal step to the first star and two more steps to the second.',
        ru: 'Король за ход проходит только одно поле, поэтому понадобился шаг по диагонали до первой звезды и ещё два шага до второй.',
        kk: 'Патша бір жүрісте бір-ақ шаршыға жылжиды, сондықтан бірінші жұлдызға диагональмен бір жүріс, екіншісіне тағы екі жүріс керек болды.',
      },
    },
    {
      type: 'select',
      board: { fen: '8/8/8/8/8/1P6/PKP5/8' },
      prompt: {
        en: 'Select every square this king can move to.',
        ru: 'Отметьте все поля, на которые может пойти этот король.',
        kk: 'Ақ патша жүре алатын барлық шаршыны белгілеңіз.',
      },
      answer: ['a1', 'b1', 'c1', 'a3', 'c3'],
      hint: {
        en: 'One square in any direction, but not onto a square that holds a white pawn.',
        ru: 'На одно поле в любую сторону, но не туда, где стоит белая пешка.',
        kk: 'Кез келген жаққа бір шаршыға, бірақ ақ сарбаз тұрған шаршыға емес.',
      },
      success: {
        en: 'Three of the eight squares around the king hold its own pawns, so five are left: three behind it and two diagonally in front.',
        ru: 'На трёх из восьми полей вокруг короля стоят белые пешки, поэтому ему остаётся пять: три позади и два по диагонали впереди.',
        kk: 'Патшаның айналасындағы сегіз шаршының үшеуінде өз сарбаздары тұр, сондықтан оған бесеуі қалады: үшеуі артында, екеуі алдында, диагональ бойымен.',
      },
    },
    {
      type: 'explain',
      title: { en: 'The most important piece', ru: 'Самая главная фигура', kk: 'Ең маңызды тас' },
      text: {
        en: `The king is the most important piece: lose it and the game is lost, whatever else you still have. So the rules do not let the king walk into danger.

A piece **attacks** every square on which it could capture with its next move. The king may never step onto a square that an enemy piece attacks. Here the black rook attacks the whole d-file, so the white king cannot go to d1, d2 or d3.`,
        ru: `Король — самая главная фигура: потеряете короля — проиграете партию, что бы у вас ещё ни оставалось. Поэтому рисковать королём правила запрещают.

Поле находится **под боем**, если чужая фигура или пешка может следующим ходом взять того, кто на нём окажется. Вставать под бой королю нельзя. Здесь чёрная ладья держит под боем всю вертикаль d, поэтому на d1, d2 и d3 белый король пойти не может.`,
        kk: `Патша — ең маңызды тас: одан айырылсаңыз, басқа тастарыңыз қанша көп болса да, партияда жеңілесіз. Сондықтан ереже патшаны қауіпті жерге жібермейді.

Тас келесі жүрісінде қай шаршыдан тас ала алса, сол шаршыны **шабуылдап тұр** дейді. Қарсылас шабуылдап тұрған шаршыға патша ешқашан бара алмайды. Мұнда қара тура бүкіл d тік жолын шабуылдап тұр, сондықтан ақ патша d1, d2 және d3 шаршыларына жүре алмайды.`,
      },
      board: { fen: '3r4/8/8/8/8/8/4K3/8', arrows: [['d8', 'd1']] },
    },
    {
      type: 'select',
      // The answer is what chess.js allows the king once a black king is added far away
      // (on h8, and on a8): d2, f2 and f3.
      board: { fen: '8/8/8/1b6/r7/4K3/8/8' },
      prompt: {
        en: 'The black rook and the black bishop attack some of the squares next to the white king. Select every square the king can move to.',
        ru: 'Чёрные ладья и слон держат под боем часть полей рядом с белым королём. Отметьте все поля, на которые король может пойти.',
        kk: 'Қара тура мен қара піл ақ патшаның жанындағы кейбір шаршыларды шабуылдап тұр. Патша жүре алатын барлық шаршыны белгілеңіз.',
      },
      answer: ['d2', 'f2', 'f3'],
      hint: {
        en: 'Follow the rook along its rank and the bishop along its diagonals: the king may not step onto any square they reach.',
        ru: 'Проведите взглядом по горизонтали ладьи и по диагоналям слона: на эти поля королю нельзя.',
        kk: 'Тураның көлденең жолы мен пілдің диагональдарын көзбен жүріп өтіңіз: олар жететін шаршыларға патша бара алмайды.',
      },
      success: {
        en: 'The rook attacks three of the squares next to the king and the bishop two more, so only d2, f2 and f3 are left.',
        ru: 'Ладья держит под боем три поля рядом с королём, слон — ещё два, поэтому королю остаются только d2, f2 и f3.',
        kk: 'Патшаның жанындағы шаршылардың үшеуін тура, тағы екеуін піл шабуылдап тұр, сондықтан патшаға тек d2, f2 және f3 шаршылары қалады.',
      },
    },
    {
      type: 'choice',
      board: { fen: '8/8/3k4/8/3K4/8/8/8', squares: ['d5'] },
      prompt: {
        en: 'Like every king, the black king attacks all the squares next to it. Can the white king step to d5, between the two kings?',
        ru: 'Чёрный король, как и любой король, держит под боем все соседние с ним поля. Может ли белый король пойти на d5, между двумя королями?',
        kk: 'Қара патша, кез келген патша сияқты, айналасындағы барлық шаршыны шабуылдап тұр. Ақ патша екі патшаның арасындағы d5 шаршысына жүре ала ма?',
      },
      options: [
        { en: 'Yes: the square d5 is empty', ru: 'Да: поле d5 свободно', kk: 'Иә: d5 шаршысы бос' },
        {
          en: 'No: the black king attacks d5',
          ru: 'Нет: поле d5 под боем чёрного короля',
          kk: 'Жоқ: d5 шаршысын қара патша шабуылдап тұр',
        },
        {
          en: 'Yes: one king is no danger to another',
          ru: 'Да: король королю не страшен',
          kk: 'Иә: патша патшадан қорықпайды',
        },
      ],
      answer: 1,
      explain: {
        en: 'No. The black king attacks d5, and a king may never step onto an attacked square. The black king cannot go to d5 either, because the white king attacks that square too. So two kings never stand next to each other.',
        ru: 'Нет. Чёрный король держит d5 под боем, а вставать под бой королю нельзя. По той же причине и чёрный король не может пойти на d5: это поле под боем белого короля. Поэтому два короля никогда не стоят рядом.',
        kk: 'Жоқ. Қара патша d5 шаршысын шабуылдап тұр, ал ондай шаршыға патша ешқашан бара алмайды. Дәл сол себепті қара патша да d5 шаршысына жүре алмайды: оны ақ патша шабуылдап тұр. Сондықтан екі патша ешқашан қатар тұрмайды.',
      },
    },
    {
      type: 'explain',
      title: { en: 'How the king captures', ru: 'Как берёт король', kk: 'Патша тасты қалай алады' },
      text: {
        en: `The king captures the way it moves: one square in any direction. It steps onto the square of an enemy piece, and that piece is taken off the board.

The rule about attacked squares holds here too. The king can capture the bishop on d3. It cannot capture the rook: it would then stand on e5, and the black bishop in the corner attacks that square.`,
        ru: `Берёт король так же, как ходит: на одно поле в любую сторону. Он встаёт на поле чужой фигуры или пешки, а её снимают с доски.

Правило о полях под боем действует и здесь. Слона на d3 король взять может. А ладью — нет: взяв её, король встал бы на e5, а это поле держит под боем чёрный слон из угла.`,
        kk: `Патша қалай жүрсе, тасты солай алады: кез келген жаққа бір шаршыға. Ол қарсылас тасының шаршысына барады, ал тас тақтадан алынады.

Қарсылас шабуылдап тұрған шаршылар туралы ереже мұнда да сақталады. Патша d3 шаршысындағы пілді ала алады. Ал тураны ала алмайды: оны алса, патша e5 шаршысында тұрар еді, ал ол шаршыны бұрыштағы қара піл шабуылдап тұр.`,
      },
      board: {
        fen: '7b/8/8/4r3/3K4/3b4/8/8',
        arrows: [
          ['d4', 'd3'],
          ['h8', 'e5'],
        ],
      },
    },
    {
      type: 'move',
      // Made up for this lesson. The rook attacks the bishop's square and nothing attacks
      // the rook's, so the king takes the rook; the bishop it may not take at all. Black
      // is a rook up before the capture and the game is level after it.
      board: { fen: '6k1/7p/p5p1/8/8/P5P1/1B2bK1P/4r3 w - - 0 1' },
      prompt: {
        en: 'You play White. Two black pieces stand next to your king, and it can capture one of them. Capture it.',
        ru: 'Вы играете белыми. Рядом с вашим королём стоят две чёрные фигуры, и одну из них он может взять. Возьмите её.',
        kk: 'Сіз ақ таспен ойнайсыз. Патшаңыздың жанында екі қара тас тұр, оның біреуін патша ала алады. Соны алыңыз.',
      },
      accept: ['Kxe1'],
      wrong: [
        {
          move: 'Ke3',
          text: {
            en: 'The king stepped away, although one of the two black pieces next to it could be captured.',
            ru: 'Король отошёл, хотя одну из двух чёрных фигур рядом с ним можно было взять.',
            kk: 'Патша басқа жаққа кетіп қалды, ал жанындағы екі қара тастың бірін алуға болатын еді.',
          },
        },
        {
          move: 'Kg2',
          text: {
            en: 'The king stepped away, although one of the two black pieces next to it could be captured.',
            ru: 'Король отошёл, хотя одну из двух чёрных фигур рядом с ним можно было взять.',
            kk: 'Патша басқа жаққа кетіп қалды, ал жанындағы екі қара тастың бірін алуға болатын еді.',
          },
        },
      ],
      hint: {
        en: "Imagine the king on the bishop's square, and then on the rook's square. Which of the two squares is not attacked?",
        ru: 'Представьте короля на поле слона, а потом на поле ладьи. Какое из этих двух полей не под боем?',
        kk: 'Патшаны алдымен піл тұрған шаршыға, содан кейін тура тұрған шаршыға ойша қойып көріңіз. Осы екеуінің қайсысын қарсылас шабуылдап тұрған жоқ?',
      },
      success: {
        en: "The king could capture the rook because e1 is not attacked, but it could not capture the bishop, because the rook attacked the bishop's square.",
        ru: 'Король смог взять ладью, потому что поле e1 не под боем, а слона взять не мог: его поле держала под боем эта самая ладья.',
        kk: 'Патша тураны ала алды, өйткені e1 шаршысын қарсылас шабуылдап тұрған жоқ. Ал пілді алуға болмайтын еді: ол тұрған шаршыны қара тура шабуылдап тұрды.',
      },
    },
    {
      type: 'select',
      // A legal position: with White to move chess.js allows the king f4 and the capture
      // on e4, and nothing else.
      board: { fen: '8/8/8/8/3Pb3/4K3/2kr4/8' },
      prompt: {
        en: 'Select every square the white king can move to, captures included.',
        ru: 'Отметьте все поля, на которые может пойти белый король, в том числе со взятием.',
        kk: 'Ақ патша жүре алатын барлық шаршыны белгілеңіз. Тас алатын жүрістерді де ұмытпаңыз.',
      },
      answer: ['e4', 'f4'],
      hint: {
        en: 'Look at the eight squares next to the king one by one, and remember that the black king attacks the squares next to it too.',
        ru: 'Проверьте по очереди все восемь полей вокруг короля и не забудьте, что чёрный король тоже держит под боем соседние с ним поля.',
        kk: 'Патшаның айналасындағы сегіз шаршыны бір-бірлеп тексеріңіз. Қара патша да өз айналасындағы шаршыларды шабуылдап тұрғанын ұмытпаңыз.',
      },
      success: {
        en: "Only f4 and the bishop's square are open to the king: the black king attacks the rook's square, a white pawn stands on d4, and the rook or the bishop attacks the rest.",
        ru: 'Королю доступны только f4 и поле слона: поле ладьи держит под боем чёрный король, на d4 стоит белая пешка, а остальные поля под боем ладьи или слона.',
        kk: 'Патша тек f4 шаршысына және піл тұрған шаршыға жүре алады. Тура тұрған шаршыны қара патша шабуылдап тұр, d4 шаршысында ақ сарбаз тұр, ал қалған шаршыларға не тура, не піл шабуыл жасап тұр.',
      },
    },
  ],
};
