import type { Lesson } from '../schema';

// Promotion: the rule and the simplest case (steps 1 to 3), the queen as the usual
// choice and the second queen (4 to 6), the knight as the exception (7 and 8), and a
// last exercise from Black's side in which the square and the piece both have to be
// chosen, and the answer is a queen again (9).
//
// In every move step the other promotions are legal moves too, so the learner has to
// choose the piece: where a queen is the answer a rook is not as good, and where a knight
// is the answer a queen loses.
export const lesson: Lesson = {
  id: 'promotion',
  title: { en: 'Promotion', ru: 'Превращение пешки', kk: 'Сарбаздың айналуы' },
  summary: {
    en: 'A pawn that reaches the last rank becomes a queen, a rook, a bishop or a knight. Almost always a queen, but not every time.',
    ru: 'Пешка, дошедшая до последней горизонтали, превращается в ферзя, ладью, слона или коня. Почти всегда в ферзя, но бывают исключения.',
    kk: 'Соңғы көлденең жолға жеткен сарбаз уәзірге, тураға, пілге не атқа айналады. Әдетте уәзірге, бірақ әрдайым емес.',
  },
  puzzleTheme: 'promotion',
  steps: [
    {
      type: 'explain',
      title: { en: 'A reward for the pawn', ru: 'Награда для пешки', kk: 'Сарбазға берілетін сый' },
      text: {
        en: `A pawn never moves backwards. So what happens when it reaches the far end of the board? In the same move it is taken off the board, and a queen, a rook, a bishop or a knight of its colour is put on that square. This is called **promotion**.

You choose the new piece yourself. The pawn cannot stay a pawn and cannot become a king. For White the last rank is the eighth; for Black it is the first.`,
        ru: `Пешка никогда не ходит назад. Что же будет, когда она дойдёт до противоположного края доски? Тем же ходом пешку снимают с доски, а на её место ставят ферзя, ладью, слона или коня того же цвета. Это **превращение пешки**.

Фигуру выбираете вы сами. Остаться пешкой или стать королём пешка не может. Для белых последняя горизонталь — восьмая, для чёрных — первая.`,
        kk: `Сарбаз ешқашан артқа жүрмейді. Ал тақтаның қарсы шетіне жетсе ше? Сол жүрісте-ақ сарбаз тақтадан алынады да, орнына өз түсіндегі уәзір, тура, піл немесе ат қойылады. Бұл — **сарбаздың айналуы**.

Қай тасты қоюды өзіңіз таңдайсыз. Сарбаз сол қалпында қала алмайды, патшаға да айнала алмайды. Ақтар үшін соңғы көлденең жол — сегізінші, қаралар үшін — бірінші.`,
      },
      board: { fen: '8/4P3/8/8/8/8/8/8', arrows: [['e7', 'e8']] },
    },
    {
      type: 'move',
      // White is a queen down before the move and level after it, so nothing but a queen
      // will do: the engine has every other move losing.
      board: { fen: '8/2P2pk1/6p1/7p/7P/6P1/1q3PK1/8 w - - 0 1' },
      prompt: {
        en: 'You play White. Black has a queen and you have none. Move your pawn to the last rank and turn it into a queen.',
        ru: 'Вы играете белыми. У чёрных есть ферзь, а у вас нет. Пойдите пешкой на последнюю горизонталь и превратите её в ферзя.',
        kk: 'Сіз ақ таспен ойнайсыз. Қараларда уәзір бар, сізде жоқ. Сарбазбен соңғы көлденең жолға жүріп, оны уәзірге айналдырыңыз.',
      },
      accept: ['c8=Q'],
      wrong: [
        {
          move: 'c8=R',
          text: {
            en: 'A rook is weaker than a queen, and Black still has a queen: choose the strongest piece.',
            ru: 'Ладья слабее ферзя, а у чёрных ферзь остался: выберите самую сильную фигуру.',
            kk: 'Тура уәзірден әлсіз, ал қараларда уәзір бар. Ең күшті тасты таңдаңыз.',
          },
        },
        {
          move: 'c8=N',
          text: {
            en: 'The pawn has promoted, but a knight is no match for a queen: choose the strongest piece.',
            ru: 'Пешка превратилась, но конь с ферзём не справится: выберите самую сильную фигуру.',
            kk: 'Сарбаз айналды, бірақ аттың уәзірге шамасы келмейді. Ең күшті тасты таңдаңыз.',
          },
        },
      ],
      hint: {
        en: 'The pawn is one step from the last rank, and the square in front of it is empty.',
        ru: 'Пешке остался один шаг до последней горизонтали, и поле перед ней свободно.',
        kk: 'Сарбазға соңғы көлденең жолға дейін бір жүріс қалды, алдындағы шаршы бос.',
      },
      success: {
        en: 'The pawn reached c8 and became a queen: a moment ago Black was a whole queen ahead, and now the forces are level.',
        ru: 'Пешка дошла до c8 и стала ферзём: только что у чёрных был лишний ферзь, а теперь силы равны.',
        kk: 'Сарбаз c8 шаршысына жетіп, уәзірге айналды. Жаңа ғана қаралардың бір уәзірі артық еді, енді күш тең.',
      },
    },
    {
      type: 'select',
      board: { fen: '2n1rb1k/P1P1P2P/6P1/8/8/8/8/6K1' },
      prompt: {
        en: 'Select every white pawn that can reach the last rank on this move.',
        ru: 'Отметьте все белые пешки, которые этим ходом могут попасть на последнюю горизонталь.',
        kk: 'Дәл осы жүрісте соңғы көлденең жолға жете алатын барлық ақ сарбазды белгілеңіз.',
      },
      answer: ['a7', 'e7'],
      hint: {
        en: 'A pawn moves straight ahead only onto an empty square, and it captures diagonally.',
        ru: 'Вперёд пешка идёт только на свободное поле, а берёт — по диагонали.',
        kk: 'Сарбаз алға тек бос шаршыға жүреді, ал тасты диагональмен алады.',
      },
      success: {
        en: 'The pawn on a7 simply steps forward. The pawn on e7 can capture the bishop on f8, because a capture on the last rank promotes too. The other pawns are blocked or still too far away.',
        ru: 'Пешка a7 просто идёт вперёд, а пешка e7 может взять слона f8, ведь при взятии на последней горизонтали пешка тоже превращается; двум другим путь закрыт, а пешке g6 идти ещё далеко.',
        kk: 'Ақтардың a7 сарбазы жай ғана алға жүреді. Ал e7 сарбазы f8 пілін ала алады: соңғы көлденең жолда тас алғанда да сарбаз айналады. Тағы екі сарбаздың жолы жабық, g6 сарбазы әлі алыс.',
      },
    },
    {
      type: 'explain',
      title: {
        en: 'Which piece to choose',
        ru: 'Какую фигуру выбрать',
        kk: 'Қай тасты таңдау керек',
      },
      text: {
        en: `Almost always the best choice is a queen. It is the strongest piece, and it can do everything a rook or a bishop can do.

The pieces that are still on the board do not matter. If you still have your queen, the pawn can become a second queen. A third one is allowed too: every pawn that gets through may become a queen.`,
        ru: `Почти всегда лучший выбор — ферзь. Это самая сильная фигура: он умеет всё, что умеют ладья и слон.

Какие фигуры остались на доске — неважно. Если ваш ферзь ещё в игре, пешка может стать вторым ферзём. Можно получить и третьего: каждая пешка, дошедшая до последней горизонтали, может стать ферзём.`,
        kk: `Әрдайым дерлік уәзірді таңдаған дұрыс. Ол — ең күшті тас: тура мен пілдің қолынан келетіннің бәрі уәзірдің де қолынан келеді.

Тақтада қандай тастар қалғаны маңызды емес. Уәзіріңіз әлі тұрса, сарбаз екінші уәзірге айнала алады. Үшіншісі де болуы мүмкін: соңғы көлденең жолға жеткен әр сарбаз уәзірге айнала алады.`,
      },
      // A queen on the board, and pawns for the second and the third.
      board: {
        fen: '8/1P4P1/8/8/4Q3/8/8/8',
        arrows: [
          ['b7', 'b8'],
          ['g7', 'g8'],
        ],
      },
    },
    {
      type: 'choice',
      board: { fen: '8/3P4/8/8/8/8/8/3Q4' },
      prompt: {
        en: 'White still has a queen, and the pawn is about to step onto the last rank. What may it become?',
        ru: 'У белых ещё есть ферзь, а пешка вот-вот шагнёт на последнюю горизонталь. В какую фигуру она может превратиться?',
        kk: 'Ақтардың уәзірі әлі тақтада, ал сарбаз соңғы көлденең жолға енді жүргелі тұр. Ол қандай тасқа айнала алады?',
      },
      options: [
        {
          en: 'Only a piece that White has already lost',
          ru: 'Только в фигуру, которую белые уже потеряли',
          kk: 'Ақтар бұған дейін айырылған тасқа ғана',
        },
        {
          en: 'A rook, a bishop or a knight, but not a second queen',
          ru: 'В ладью, слона или коня, но не во второго ферзя',
          kk: 'Тураға, пілге не атқа, бірақ екінші уәзірге емес',
        },
        {
          en: 'A queen, a rook, a bishop or a knight, as White likes',
          ru: 'В ферзя, ладью, слона или коня — как захотят белые',
          kk: 'Уәзірге, тураға, пілге не атқа: ақтар қалағанын таңдайды',
        },
      ],
      answer: 2,
      explain: {
        en: 'Any of the four, whatever is on the board. Many people think that a pawn can only bring back a lost piece, but that is a mistake: the rules allow two queens of one colour.',
        ru: 'В любую из четырёх фигур, что бы ни стояло на доске. Многие думают, что пешка может только вернуть потерянную фигуру, но это ошибка: два ферзя одного цвета правилами разрешены.',
        kk: 'Тақтада не тұрса да, төртеуінің кез келгеніне. Көп адам сарбаз тек айырылған тасты қайтара алады деп ойлайды, бірақ бұл — қате: ереже бойынша бір жақта екі уәзір бола алады.',
      },
    },
    {
      type: 'move',
      // Only a queen mates: a rook on e8 gives check too, but it does not guard f7. The
      // first queen holds g7, so the two queens mate together.
      board: { fen: '6k1/p3P2p/1q6/8/8/8/2r2PPP/Q4RK1 w - - 0 1' },
      prompt: {
        en: 'You play White. Give checkmate in one move.',
        ru: 'Вы играете белыми. Поставьте мат в один ход.',
        kk: 'Сіз ақ таспен ойнайсыз. Бір жүрісте мат қойыңыз.',
      },
      accept: ['e8=Q#'],
      anyMate: true,
      wrong: [
        {
          move: 'e8=R+',
          text: {
            en: 'The rook gives check, but the king escapes to f7, a square that a queen would attack as well.',
            ru: 'Ладья объявляет шах, но король уходит на f7, а ферзь держал бы под боем и это поле.',
            kk: 'Тура шах береді, бірақ патша f7 шаршысына қашады. Уәзір болса, ол шаршыны да шабуылдар еді.',
          },
        },
      ],
      hint: {
        en: 'Your pawn is one step from the last rank. Which new piece leaves the king no square at all?',
        ru: 'Вашей пешке остался один шаг до последней горизонтали. Какая фигура не оставит королю ни одного поля?',
        kk: 'Сарбазыңызға соңғы көлденең жолға дейін бір жүріс қалды. Қандай жаңа тас патшаға бірде-бір шаршы қалдырмайды?',
      },
      success: {
        en: 'The new queen gives check along the last rank and attacks f7, while your first queen attacks g7, so the king has no square left.',
        ru: 'Новый ферзь объявил шах по последней горизонтали и держит под боем f7, а ваш первый ферзь — поле g7, поэтому уйти королю некуда.',
        kk: 'Жаңа уәзір соңғы көлденең жол бойымен шах беріп, f7 шаршысын да шабуылдап тұр. Ал g7 шаршысын бірінші уәзіріңіз шабуылдайды, сондықтан патшаның кететін жері жоқ.',
      },
    },
    {
      type: 'explain',
      title: { en: 'Not always a queen', ru: 'Не всегда ферзь', kk: 'Әрдайым уәзір емес' },
      text: {
        en: `Once in a while a queen is not the best choice. A knight moves in a way that no queen can, so a new knight can attack a square that a new queen would not reach.

Here a pawn has just reached b8 and become a knight. The new knight gives check to the king on d7; a queen on b8 would not. A rook or a bishop is chosen very rarely, usually when a new queen would give stalemate.`,
        ru: `Изредка ферзь — не лучший выбор. Конь ходит так, как ферзь не умеет, поэтому новый конь может держать под боем поле, до которого новый ферзь не достал бы.

Здесь пешка только что дошла до b8 и превратилась в коня. Новый конь объявляет шах королю d7, а ферзь с b8 шаха не объявил бы. Ладью или слона выбирают совсем редко — обычно тогда, когда с новым ферзём получился бы пат.`,
        kk: `Анда-санда уәзірден де жақсы таңдау болады. Ат уәзірге ұқсамай, өзінше жүреді, сондықтан жаңа ат уәзір жете алмайтын шаршыны шабуылдай алады.

Мұнда сарбаз жаңа ғана b8 шаршысына жетіп, атқа айналды. Жаңа ат d7 шаршысындағы патшаға шах беріп тұр, ал b8 шаршысындағы уәзір шах бермес еді. Тура мен пілді өте сирек, көбіне жаңа уәзірден пат болып қалатын кезде таңдайды.`,
      },
      board: { fen: '1N6/3k4/8/8/8/8/8/8', arrows: [['b8', 'd7']] },
    },
    {
      type: 'move',
      // The one example of the lesson in which a knight is right: it mates, and a queen
      // on f8 gives no check and lets Black mate on d1.
      board: { fen: '8/pp3P1k/7p/3q4/8/2B5/PPP3R1/1K6 w - - 0 1' },
      prompt: {
        en: 'You play White. Black threatens checkmate on d1. Be first: give checkmate in one move.',
        ru: 'Вы играете белыми. Чёрные грозят матом на d1. Опередите их: поставьте мат в один ход.',
        kk: 'Сіз ақ таспен ойнайсыз. Қаралар келесі жүрісте d1 шаршысынан мат қойғалы тұр. Олардан озыңыз: бір жүрісте мат қойыңыз.',
      },
      accept: ['f8=N#'],
      anyMate: true,
      wrong: [
        {
          move: 'f8=Q',
          text: {
            en: 'A queen on f8 gives no check, so it is Black to move, and Black gives checkmate on d1.',
            ru: 'Ферзь с f8 шаха не объявляет, поэтому ход переходит к чёрным, и они ставят мат на d1.',
            kk: 'Уәзір f8 шаршысынан шах бермейді. Енді қаралар жүреді, олар d1 шаршысынан мат қояды.',
          },
        },
        {
          move: 'Rg7+',
          text: {
            en: 'That is check, but the king steps to h8 and the game goes on, while another move gives checkmate at once.',
            ru: 'Это шах, но король уходит на h8, и игра продолжается, а другой ход сразу ставит мат.',
            kk: 'Бұл — шах, бірақ патша h8 шаршысына кетіп, ойын жалғасады. Ал бірден мат қоятын басқа жүріс бар.',
          },
        },
      ],
      hint: {
        en: 'The pawn can promote. Which new piece would give check from f8?',
        ru: 'Пешка может превратиться. Какая фигура объявит шах с поля f8?',
        kk: 'Сарбаз басқа тасқа айнала алады. Қандай жаңа тас f8 шаршысынан шах береді?',
      },
      success: {
        en: 'Only a knight gives check from f8, and the king has no square left, because the rook attacks the g-file and the bishop attacks h8.',
        ru: 'Только конь объявляет шах с f8, а уйти королю некуда: ладья держит под боем вертикаль g, а слон — поле h8.',
        kk: 'Мұнда f8 шаршысынан ат қана шах бере алады. Патшаның кететін жері жоқ: g тік жолын тура, h8 шаршысын піл шабуылдап тұр.',
      },
    },
    {
      type: 'move',
      // The pawn is blocked and promotes by a capture, on one of two squares and to one of
      // four pieces; one of the eight moves mates. After the knight of the step before, the
      // answer is a queen again.
      board: {
        fen: 'r1b2rk1/p1p2ppp/8/8/7q/8/Pp2PPPP/RNB1KBNR b KQ - 0 1',
        orientation: 'black',
      },
      prompt: {
        en: 'You play Black. Give checkmate in one move.',
        ru: 'Вы играете чёрными. Поставьте мат в один ход.',
        kk: 'Сіз қара таспен ойнайсыз. Бір жүрісте мат қойыңыз.',
      },
      accept: ['bxc1=Q#'],
      anyMate: true,
      wrong: [
        {
          move: 'bxa1=Q',
          text: {
            en: 'You win a rook and get a second queen, but it is not checkmate: from a1 the new queen gives no check.',
            ru: 'Вы выиграли ладью и получили второго ферзя, но это не мат: с a1 новый ферзь даже не объявляет шах.',
            kk: 'Тураны ұттыңыз, екінші уәзіріңіз де пайда болды, бірақ бұл — мат емес: жаңа уәзір a1 шаршысынан шах та бермейді.',
          },
        },
        {
          move: 'bxc1=R+',
          text: {
            en: 'That is check, but the king escapes to d2, a square that a queen on c1 would attack too.',
            ru: 'Это шах, но король уходит на d2, а ферзь с c1 держал бы под боем и это поле.',
            kk: 'Бұл — шах, бірақ патша d2 шаршысына қашады. Ал c1 шаршысындағы уәзір ол шаршыны да шабуылдар еді.',
          },
        },
        {
          move: 'bxc1=N',
          text: {
            en: 'A knight was the right choice in the previous position, but here, on c1, it does not even give check.',
            ru: 'В предыдущей позиции конь был верным выбором, но здесь, на c1, он даже не объявляет шах.',
            kk: 'Алдыңғы позицияда атты таңдау дұрыс болды, бірақ мұнда ол c1 шаршысынан шах та бермейді.',
          },
        },
      ],
      hint: {
        en: 'Your pawn on b2 cannot step forward, but it can capture. Which capture gives check, and which piece leaves the king no square?',
        ru: 'Пешка b2 не может пойти вперёд, зато может взять. Каким взятием можно объявить шах и какая фигура не оставит королю ни одного поля?',
        kk: 'Қаралардың b2 сарбазы алға жүре алмайды, бірақ тас ала алады. Қай тасты алса, шах болады? Қандай жаңа тас патшаға бірде-бір шаршы қалдырмайды?',
      },
      success: {
        en: 'The pawn captured the bishop on c1 and became a queen, which gives check along the first rank and attacks d2, so the white king has no way out.',
        ru: 'Пешка взяла слона c1 и стала ферзём, который объявляет шах по первой горизонтали и держит под боем d2, поэтому белому королю некуда уйти.',
        kk: 'Сарбаз c1 пілін алып, уәзірге айналды. Ол 1-көлденең жол бойымен шах беріп, d2 шаршысын да шабуылдап тұр, сондықтан ақ патшаның кететін жері жоқ.',
      },
    },
  ],
};
