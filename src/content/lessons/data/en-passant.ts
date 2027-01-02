import type { Lesson } from '../schema';

// En passant: the capture itself, for White and for Black (steps 1 to 4), when it is
// allowed (5 and 6), and two positions in which everything hangs on it: a check that
// only this capture answers (7) and a mate in two in which the learner sees the pawn make
// its double step and has to capture it at once (8).
//
// A position cannot show that a pawn has just moved, so every prompt of a move step says
// which pawn did. In the last step the learner watches it happen.
export const lesson: Lesson = {
  id: 'en-passant',
  title: { en: 'En passant', ru: 'Взятие на проходе', kk: 'Өткелде алу' },
  summary: {
    en: 'A pawn that goes two squares and lands beside an enemy pawn can be captured as if it had gone one. Only on the very next move.',
    ru: 'Пешку, которая пошла на два поля и встала рядом с чужой пешкой, можно взять так, будто она прошла одно. Но только ответным ходом.',
    kk: 'Екі шаршы жүріп, қарсылас сарбазының қасына тұрған сарбазды бір шаршы жүргендей етіп алуға болады. Бірақ тек келесі жүрісте.',
  },
  steps: [
    {
      type: 'explain',
      title: {
        en: 'A special pawn capture',
        ru: 'Особое взятие пешкой',
        kk: 'Сарбазды алудың ерекше тәсілі',
      },
      text: {
        en: `A pawn may go two squares from its starting square. But if it lands right beside an enemy pawn, that pawn may capture it as if it had gone only one square. This capture is called **en passant**, French for "in passing".

Here the black pawn has just gone from d7 to d5. The white pawn captures it by moving diagonally to d6, the square the black pawn passed over, and the black pawn is taken off d5.`,
        ru: `Со своего начального поля пешка может пойти сразу на два поля. Но если при этом она встаёт рядом с чужой пешкой, та может взять её так, будто пешка шагнула только на одно поле. Это **взятие на проходе**.

Здесь чёрная пешка только что пошла с d7 на d5. Белая пешка берёт её так: идёт по диагонали на d6 — поле, через которое прошла чёрная пешка, — а чёрную пешку снимают с d5.`,
        kk: `Сарбаз бастапқы шаршысынан бірден екі шаршы жүре алады. Бірақ сол жүрісте қарсылас сарбазының дәл қасына барып тұрса, қарсыластың сол сарбазы оны бір шаршы ғана жүргендей етіп ала алады. Бұл — **өткелде алу**: сарбаз өтіп бара жатқан жерінде алынады.

Мұнда қара сарбаз жаңа ғана d7 шаршысынан d5 шаршысына жүрді. Ақ сарбаз оны былай алады: диагональмен d6 шаршысына, яғни қара сарбаз басып өткен шаршыға барады, ал қара сарбаз d5 шаршысынан алынады.`,
      },
      board: {
        fen: '8/8/8/3pP3/8/8/8/8',
        arrows: [
          ['d7', 'd5'],
          ['e5', 'd6'],
        ],
      },
    },
    {
      type: 'move',
      // White is a pawn down before the capture and level after it. The rook behind the
      // pawn guards c6, and the pawn on d6 makes the capture with the rook a blunder. The
      // pawn on h3 gives the king a square, so that no rook move runs into a mate on e1.
      board: { fen: '4r1k1/p4ppp/3p4/1Pp5/8/7P/P4PP1/2R3K1 w - c6 0 1' },
      prompt: {
        en: 'You play White. Black has just moved the pawn from c7 to c5, and it stands beside your pawn. Capture it en passant: move your pawn diagonally to the square the black pawn passed over.',
        ru: 'Вы играете белыми. Чёрные только что пошли пешкой с c7 на c5, и она встала рядом с вашей. Возьмите её на проходе: пойдите своей пешкой по диагонали на поле, через которое прошла чёрная.',
        kk: 'Сіз ақ таспен ойнайсыз. Қара сарбаз жаңа ғана c7 шаршысынан c5 шаршысына жүріп, сарбазыңыздың қасына тұрды. Оны өткелде алыңыз: ол басып өткен шаршыға сарбазыңызбен диагональмен жүріңіз.',
      },
      accept: ['bxc6'],
      wrong: [
        {
          move: 'b6',
          text: {
            en: 'The pawn went straight on and captured nothing: to capture en passant it moves diagonally, to c6.',
            ru: 'Пешка пошла прямо и ничего не взяла: чтобы взять на проходе, она идёт по диагонали — на c6.',
            kk: 'Сарбаз алға жүріп, ештеңе алмады. Өткелде алу үшін ол диагональмен, c6 шаршысына жүреді.',
          },
        },
        {
          move: 'Rxc5',
          text: {
            en: 'The rook captures the pawn, but then the pawn on d6 captures the rook, while your own pawn can capture without any risk.',
            ru: 'Ладья взяла пешку, но её саму возьмёт пешка d6, а ваша пешка может взять без всякого риска.',
            kk: 'Тура сарбазды алды, бірақ тураның өзін d6 сарбазы алады. Ал сіздің сарбазыңыз қара сарбазды ешқандай шығынсыз ала алады.',
          },
        },
      ],
      hint: {
        en: 'Which square did the black pawn pass over? Your pawn attacks that square.',
        ru: 'Через какое поле прошла чёрная пешка? Ваша пешка держит это поле под боем.',
        kk: 'Қара сарбаз қай шаршыны басып өтті? Сарбазыңыз дәл сол шаршыны шабуылдап тұр.',
      },
      success: {
        en: 'Your pawn landed on c6, and the black pawn was taken off c5: this is the only capture in chess in which you do not land on the square of the captured piece.',
        ru: 'Ваша пешка встала на c6, а чёрную пешку сняли с c5: только при этом взятии встают не на то поле, где стояла взятая фигура или пешка.',
        kk: 'Сарбазыңыз c6 шаршысына тұрды, ал қара сарбаз c5 шаршысынан алынды. Шахматта алған тас алынған тастың орнына тұрмайтын жалғыз жағдай — осы.',
      },
    },
    {
      type: 'select',
      board: { fen: '8/6k1/8/1P1PpP1P/8/8/6K1/8' },
      prompt: {
        en: 'Black has just moved the pawn from e7 to e5. Select every white pawn that can capture it en passant.',
        ru: 'Чёрные только что пошли пешкой с e7 на e5. Отметьте все белые пешки, которые могут взять её на проходе.',
        kk: 'Қара сарбаз жаңа ғана e7 шаршысынан e5 шаршысына жүрді. Оны өткелде ала алатын барлық ақ сарбазды белгілеңіз.',
      },
      answer: ['d5', 'f5'],
      hint: {
        en: 'Only a pawn that stands right beside the black pawn, on the same rank, can do it.',
        ru: 'Это может сделать только пешка, которая стоит вплотную к чёрной, на той же горизонтали.',
        kk: 'Мұны қара сарбаздың дәл қасында, сол көлденең жолда тұрған сарбаз ғана жасай алады.',
      },
      success: {
        en: 'The pawns on d5 and f5 stand right beside the black pawn, so either of them may capture it by moving to e6. The other two are too far away.',
        ru: 'Пешки d5 и f5 стоят вплотную к чёрной, поэтому любая из них может взять её, встав на e6, а две другие стоят слишком далеко.',
        kk: 'Ақтардың d5 және f5 сарбаздары қара сарбаздың дәл қасында тұр, сондықтан екеуінің кез келгені e6 шаршысына барып, оны ала алады. Қалған екеуі тым алыс.',
      },
    },
    {
      type: 'move',
      // The mirror image, on other files and with the white king castled long: Black is a
      // pawn down before the capture and level after it.
      board: {
        fen: '5rk1/ppp4p/8/8/5Pp1/4P3/PPP4P/2K1R3 b - f3 0 1',
        orientation: 'black',
      },
      prompt: {
        en: 'Now you play Black. White has just moved the pawn from f2 to f4. Capture it en passant.',
        ru: 'Теперь вы играете чёрными. Белые только что пошли пешкой с f2 на f4. Возьмите её на проходе.',
        kk: 'Енді сіз қара таспен ойнайсыз. Ақ сарбаз жаңа ғана f2 шаршысынан f4 шаршысына жүрді. Оны өткелде алыңыз.',
      },
      accept: ['gxf3'],
      wrong: [
        {
          move: 'g3',
          text: {
            en: 'The pawn went straight past and captured nothing: to capture en passant it moves diagonally, to f3.',
            ru: 'Пешка прошла мимо и ничего не взяла: чтобы взять на проходе, она идёт по диагонали — на f3.',
            kk: 'Сарбаз жанынан өтіп кетіп, ештеңе алмады. Өткелде алу үшін ол диагональмен, f3 шаршысына жүреді.',
          },
        },
        {
          move: 'Rxf4',
          text: {
            en: 'The rook captures the pawn, but then the pawn on e3 captures the rook.',
            ru: 'Ладья взяла пешку, но её саму возьмёт пешка e3.',
            kk: 'Тура сарбазды алды, бірақ тураның өзін e3 сарбазы алады.',
          },
        },
      ],
      hint: {
        en: 'Which square did the white pawn pass over? That is where your pawn lands.',
        ru: 'Через какое поле прошла белая пешка? Туда и встанет ваша.',
        kk: 'Ақ сарбаз қай шаршыны басып өтті? Сарбазыңыз сол шаршыға барады.',
      },
      success: {
        en: 'For Black everything is a mirror image: a white pawn captures en passant from the fifth rank and lands on the sixth, a black pawn captures from the fourth and lands on the third.',
        ru: 'У чёрных всё зеркально: белая пешка берёт на проходе с пятой горизонтали и встаёт на шестую, а чёрная берёт с четвёртой и встаёт на третью.',
        kk: 'Қараларда бәрі айнадағыдай: ақ сарбаз өткелде 5-көлденең жолдан алып, 6-көлденең жолға тұрады, ал қара сарбаз 4-көлденең жолдан алып, 3-көлденең жолға тұрады.',
      },
    },
    {
      type: 'explain',
      title: { en: 'Now or never', ru: 'Сейчас или никогда', kk: 'Қазір немесе ешқашан' },
      text: {
        en: `You may capture en passant only on your very next move after the pawn's double step. If you play something else, the chance is gone: that pawn can never be captured en passant later.

The rule works only against a pawn that has just gone two squares in one move, not one square at a time, and only a pawn can capture this way. As with any capture, you do not have to do it as long as you have another move.`,
        ru: `Взять на проходе можно только сразу, в ответ на двойной ход пешки. Если вы сыграете что-то другое, право пропадает: позже эту пешку на проходе уже не взять.

Правило действует только против пешки, которая пошла на два поля одним ходом, а не пришла туда за два хода. И взять на проходе может только пешка. Как и при любом взятии, брать не обязательно, если у вас есть другой ход.`,
        kk: `Өткелде алу тек сарбаз екі шаршы жүрген бойда, келесі жүрісіңізде ғана мүмкін. Басқа жүріс жасасаңыз, мүмкіндік жоғалады: ол сарбазды кейін өткелде ала алмайсыз.

Ереже бір жүрісте екі шаршы жүрген сарбазға ғана қатысты, екі жүрісте барғанына емес. Өткелде тек сарбаз ала алады. Басқа жүрісіңіз болса, алуға міндетті емессіз: бұл кез келген тасты алуға қатысты.`,
      },
      board: {
        fen: '8/8/8/8/1pP5/8/8/8',
        arrows: [
          ['c2', 'c4'],
          ['b4', 'c3'],
        ],
      },
    },
    {
      type: 'choice',
      board: { fen: '8/8/8/3pP3/8/8/8/8' },
      prompt: {
        en: 'A black pawn stands on d5, beside your pawn on e5. In which case may you capture it en passant on this move?',
        ru: 'Чёрная пешка стоит на d5, рядом с вашей пешкой e5. В каком случае вы можете взять её на проходе этим ходом?',
        kk: 'Қара сарбаз d5 шаршысында, сіздің e5 сарбазыңыздың қасында тұр. Қай жағдайда оны дәл осы жүрісте өткелде ала аласыз?',
      },
      options: [
        {
          en: 'The pawn moved from d7 to d5 three moves ago',
          ru: 'Пешка пошла с d7 на d5 три хода назад',
          kk: 'Сарбаз d7 шаршысынан d5 шаршысына үш жүріс бұрын барған',
        },
        {
          en: 'The pawn has just moved from d7 to d5',
          ru: 'Пешка только что пошла с d7 на d5',
          kk: 'Сарбаз d7 шаршысынан d5 шаршысына жаңа ғана жүрді',
        },
        {
          en: 'The pawn has just moved from d6 to d5',
          ru: 'Пешка только что пошла с d6 на d5',
          kk: 'Сарбаз d6 шаршысынан d5 шаршысына жаңа ғана жүрді',
        },
      ],
      answer: 1,
      explain: {
        en: 'Only a pawn that has just made its two-square move can be captured en passant, and only at once. Three moves later the chance is long gone, and a pawn that stepped from d6 to d5 went just one square.',
        ru: 'На проходе берут только пешку, которая только что сделала двойной ход, и только сразу. Через три хода право давно пропало, а пешка, шагнувшая с d6 на d5, прошла всего одно поле.',
        kk: 'Өткелде тек жаңа ғана екі шаршы жүрген сарбаз алынады, онда да бірден. Үш жүрістен кейін мүмкіндік әлдеқашан жоғалған. Ал d6 шаршысынан d5 шаршысына жүрген сарбаз бір-ақ шаршы жүрді.',
      },
    },
    {
      type: 'move',
      // The capture is the only legal move: the rook holds g3 and h3, the pawn on f5 holds
      // g4, and the black king defends the pawn that gives check. Level after it.
      board: { fen: '8/1R6/5k2/5ppP/7K/r7/6P1/8 w - g6 0 1' },
      prompt: {
        en: 'You play White. Black has just moved the pawn from g7 to g5, and it gives check. Save your king.',
        ru: 'Вы играете белыми. Чёрные только что пошли пешкой с g7 на g5 и объявили шах. Спасите короля.',
        kk: 'Сіз ақ таспен ойнайсыз. Қара сарбаз жаңа ғана g7 шаршысынан g5 шаршысына жүріп, шах берді. Патшаңызды құтқарыңыз.',
      },
      accept: ['hxg6'],
      hint: {
        en: 'The king has no safe square, and it cannot capture the pawn, because the black king defends it. But that pawn has just gone two squares.',
        ru: 'У короля нет безопасных полей, а взять пешку он не может: её защищает чёрный король. Но эта пешка только что пошла на два поля.',
        kk: 'Патшаның баратын қауіпсіз шаршысы жоқ, сарбазды да ала алмайды: оны қара патша қорғап тұр. Бірақ бұл сарбаз жаңа ғана екі шаршы жүрді.',
      },
      success: {
        en: 'Without en passant this would be checkmate: the king had no square to go to, but your pawn on h5 could capture the pawn that gave check.',
        ru: 'Без взятия на проходе это был бы мат: королю некуда было уйти, но ваша пешка h5 смогла взять ту пешку, что объявила шах.',
        kk: 'Өткелде алу ережесі болмаса, бұл мат болар еді: патшаның кететін жері жоқ. Бірақ h5 сарбазыңыз шах берген сарбазды ала алды.',
      },
    },
    {
      type: 'line',
      // After the check Black has one legal move, the double step of the f-pawn, and the
      // capture en passant opens the bishop's line again. Taking on f5 with the bishop is
      // no mate: the pawn on e6 captures back.
      board: { fen: '4R3/pp3pbk/4p2p/4P3/8/8/2r1BPPP/6K1 w - - 0 1' },
      prompt: {
        en: 'You play White. Give checkmate in two moves: you move, Black answers, and your second move is checkmate.',
        ru: 'Вы играете белыми. Поставьте мат в два хода: вы делаете ход, чёрные отвечают, и вторым ходом вы ставите мат.',
        kk: 'Сіз ақ таспен ойнайсыз. Екі жүрісте мат қойыңыз: сіз жүресіз, қаралар жауап береді, ал екінші жүрісіңіз — мат.',
      },
      moves: ['Bd3+', 'f5', 'exf6#'],
      hint: {
        en: 'Start with a check. Black can stop it in one way only: watch which pawn moves, and how far.',
        ru: 'Начните с шаха. У чёрных есть только одна защита: посмотрите, какая пешка пойдёт и на сколько полей.',
        kk: 'Шахтан бастаңыз. Қаралар одан бір-ақ жолмен қорғана алады: қай сарбаз қанша шаршы жүретініне қараңыз.',
      },
      success: {
        en: "Black could block the check only with a two-square pawn move. When you captured that pawn en passant, the bishop's diagonal opened again and the king had no way out.",
        ru: 'Чёрные могли закрыться от шаха только двойным ходом пешки, а когда вы взяли её на проходе, диагональ слона снова открылась, и уйти королю было некуда.',
        kk: 'Қаралар шахтан тек сарбазбен екі шаршы жүріп қорғана алды. Сіз сол сарбазды өткелде алғанда, пілдің диагоналі қайта ашылып, патшаның кететін жері қалмады.',
      },
    },
  ],
};
