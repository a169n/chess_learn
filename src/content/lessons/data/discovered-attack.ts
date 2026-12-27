import type { Lesson } from '../schema';

// What a discovered attack is (steps 1 and 2); the moving piece needs a threat of its own:
// a check (3), an attack on a second piece (4). Then the discovered check, in which the
// moving piece may go even to a guarded square (5): find the square (6), win a queen (7),
// take a defended piece for nothing (8). The last exercise is Black's and puts the knight
// where a pawn attacks it (9).
//
// Double check has its own lesson, the next one: no answer here is a double check. The
// positions are made up for this lesson. In every move and line step the learner is
// behind before the answer and about level after it.
export const lesson: Lesson = {
  id: 'discovered-attack',
  title: { en: 'Discovered attack', ru: 'Вскрытое нападение', kk: 'Ашық шабуыл' },
  summary: {
    en: 'One piece moves out of the way and the piece behind it attacks. The piece that moved makes a second threat.',
    ru: 'Одна фигура уходит с линии, и нападает та, что стояла за ней. А ушедшая фигура создаёт вторую угрозу.',
    kk: 'Бір тас орнынан кетсе, артындағы тасқа жол ашылып, сол тас шабуылдайды. Ал кеткен тас екінші қауіп төндіреді.',
  },
  puzzleTheme: 'discoveredAttack',
  steps: [
    {
      type: 'explain',
      title: {
        en: 'One move, two attacks',
        ru: 'Один ход — два нападения',
        kk: 'Бір жүріс — екі шабуыл',
      },
      text: {
        en: `The white bishop stood on the marked square, e3, in front of its own rook. Now it has moved to g5 and opened the file, and the rook on e1 attacks the black queen. This is a **discovered attack**: one piece moves away, and the piece behind it attacks.

The bishop makes a threat too: from g5 it attacks the rook on d8. Black has one move against two threats.`,
        ru: `Белый слон стоял на отмеченном поле e3, перед своей ладьёй. Теперь он ушёл на g5 и открыл вертикаль, и ладья e1 напала на чёрного ферзя. Это **вскрытое нападение**: одна фигура уходит, а нападает та, что стояла за ней.

И сам слон ушёл не просто так: с g5 он напал на ладью d8. Угрозы две, а ход у чёрных один.`,
        kk: `Ақ піл белгіленген e3 шаршысында, өз турасының алдында тұрған еді. Енді ол g5 шаршысына кетіп, тік жолды ашты, сөйтіп e1 турасы қара уәзірді шабуылдап тұр. Бұл — **ашық шабуыл**: бір тас кетеді, ал артындағы тас шабуылдайды.

Пілдің өзі де қауіп төндіреді: ол g5 шаршысынан d8 турасын шабуылдап тұр. Қауіп екеу, ал қаралардың жүрісі біреу.`,
      },
      board: {
        fen: '3r2k1/pp3ppp/4q3/6B1/8/8/PP3PPP/R3R1K1',
        arrows: [
          ['e1', 'e6'],
          ['g5', 'd8'],
        ],
        squares: ['e3'],
      },
    },
    {
      type: 'select',
      // The knight on d4 hides the rook on d1. On the bishop's diagonal two pawns stand in
      // the way, and the rook on e1 behind the other bishop does not look at the queen.
      board: { fen: 'r5k1/pp1q1ppp/4p3/8/3N2P1/4B2B/PP3P2/3RR1K1' },
      prompt: {
        en: 'One white piece stands between the black queen and another white piece that would attack the queen. Select the piece that has to move away.',
        ru: 'Одна белая фигура закрывает линию, по которой другая белая фигура напала бы на чёрного ферзя. Отметьте ту, которой нужно уйти.',
        kk: 'Бір ақ тас қара уәзір мен оны шабуылдай алатын басқа ақ тастың арасында тұр. Орнынан кетуі керек тасты белгілеңіз.',
      },
      answer: ['d4'],
      hint: {
        en: 'Start from the queen and follow its lines until you meet a white piece. What stands behind it?',
        ru: 'Идите от ферзя по его линиям, пока не встретите белую фигуру. Кто стоит за ней?',
        kk: 'Уәзірден бастап, оның сызықтарының бойымен ақ тасқа жеткенше жүріп шығыңыз. Сол тастың артында қай тас тұр?',
      },
      success: {
        en: 'When the knight leaves d4, the rook on d1 attacks the queen, while two pawns stand in the way of the bishop on h3.',
        ru: 'Когда конь уйдёт с d4, на ферзя нападёт ладья d1, а слону h3 мешают сразу две пешки.',
        kk: 'Ат d4 шаршысынан кетсе, уәзірді d1 турасы шабуылдайды, ал h3 пілінің жолын екі сарбаз бөгеп тұр.',
      },
    },
    {
      type: 'move',
      title: { en: 'Move away with check', ru: 'Уйдите с шахом', kk: 'Шах беріп кетіңіз' },
      // Any bishop move uncovers the rook. Only the check leaves Black no time to save the
      // queen; it costs the bishop.
      board: { fen: 'r4rk1/pp3ppp/8/2q5/2B5/8/PP3PPP/2R2RK1 w - - 0 1' },
      prompt: {
        en: 'You play White. The bishop on c4 stands in front of your rook. Move it so that Black has no time to save the queen.',
        ru: 'Вы играете белыми. Слон c4 стоит перед вашей ладьёй. Уведите его так, чтобы чёрные не успели спасти ферзя.',
        kk: 'Сіз ақ таспен ойнайсыз. c4 пілі тураңыздың алдында тұр. Пілмен мынадай жүріс жасаңыз: қаралар уәзірін құтқарып үлгермейтін болсын.',
      },
      accept: ['Bxf7+'],
      wrong: [
        {
          move: 'Bb3',
          text: {
            en: 'The rook attacks the queen, but the bishop threatens nothing, so the queen simply moves away.',
            ru: 'Ладья напала на ферзя, но слон ничем не грозит, и ферзь просто уйдёт.',
            kk: 'Тура уәзірді шабуылдап тұр, бірақ піл ешқандай қауіп төндірмейді, сондықтан уәзір кете салады.',
          },
        },
        {
          move: 'Bd3',
          text: {
            en: 'The rook attacks the queen, but there is no check, so the queen simply moves away.',
            ru: 'Ладья напала на ферзя, но шаха нет, и ферзь просто уйдёт.',
            kk: 'Тура уәзірді шабуылдап тұр, бірақ шах жоқ, сондықтан уәзір кете салады.',
          },
        },
        {
          move: 'Bd5',
          text: {
            en: 'The rook attacks the queen, but there is no check, and the queen can even capture the bishop.',
            ru: 'Ладья напала на ферзя, но шаха нет, и ферзь может даже взять слона.',
            kk: 'Тура уәзірді шабуылдап тұр, бірақ шах жоқ, ал уәзір тіпті пілді де ала алады.',
          },
        },
      ],
      hint: {
        en: 'What kind of move must Black answer at once, whatever else is attacked?',
        ru: 'На какой ход чёрные обязаны ответить сразу, что бы ещё ни было под боем?',
        kk: 'Басқа қай тасы шабуыл астында болса да, қаралар қандай жүріске бірден жауап беруі керек?',
      },
      success: {
        en: 'Black has to answer the check, and then the rook captures the queen, which is worth far more than the bishop.',
        ru: 'Чёрным нужно защищаться от шаха, и ладья возьмёт ферзя, который намного дороже слона.',
        kk: 'Қаралар шахтан құтылуы керек, содан кейін тура уәзірді алады, ал уәзір пілден әлдеқайда қымбат.',
      },
    },
    {
      type: 'move',
      title: {
        en: 'Two pieces, two targets',
        ru: 'Две фигуры, две цели',
        kk: 'Екі тас, екі нысана',
      },
      // The bishop on f3 looks at the rook on a8 through its own knight. From d6 the knight
      // attacks the queen; from every other safe square it attacks nothing.
      board: { fen: 'r3q1k1/p4ppp/1p6/8/4N3/5B2/PP3PPP/2R3K1 w - - 0 1' },
      prompt: {
        en: 'You play White. When the knight moves, the bishop attacks the rook on a8. Move the knight so that it makes a second threat.',
        ru: 'Вы играете белыми. Когда конь уйдёт, слон нападёт на ладью a8. Пойдите конём так, чтобы он создал вторую угрозу.',
        kk: 'Сіз ақ таспен ойнайсыз. Ат кетсе, піл a8 турасын шабуылдайды. Атпен екінші қауіп төндіретін жүріс жасаңыз.',
      },
      accept: ['Nd6'],
      wrong: [
        {
          move: 'Nf6+',
          text: {
            en: 'This also forks the king and the queen, but the pawn on g7 captures the knight, and after the captures on a8 you have only a rook for a knight and a bishop.',
            ru: 'Это ещё и вилка на короля и ферзя, но пешка g7 возьмёт коня, и после размена на a8 у вас будет только ладья за две фигуры.',
            kk: 'Бұл — патша мен уәзірге шанышқы, бірақ g7 сарбазы атты алады, ал a8 шаршысындағы айырбастан кейін ат пен піл үшін бір ғана тура аласыз.',
          },
        },
        {
          move: 'Nc3',
          text: {
            en: 'The bishop attacks the rook, but the knight attacks nothing, and the rook simply moves away.',
            ru: 'Слон напал на ладью, но конь ни на что не нападает, и ладья просто уйдёт.',
            kk: 'Піл тураны шабуылдап тұр, бірақ ат ештеңені шабуылдамайды, сондықтан тура кете салады.',
          },
        },
        {
          move: 'Ng5',
          text: {
            en: 'The bishop attacks the rook, but the knight attacks nothing important, and the rook simply moves away.',
            ru: 'Слон напал на ладью, но конь ничем важным не грозит, и ладья просто уйдёт.',
            kk: 'Піл тураны шабуылдап тұр, бірақ ат маңызды ештеңені шабуылдамайды, сондықтан тура кете салады.',
          },
        },
      ],
      hint: {
        en: 'From which square does the knight attack the most valuable black piece?',
        ru: 'С какого поля конь нападёт на самую ценную чёрную фигуру?',
        kk: 'Ат қай шаршыдан ең құнды қара тасты шабуылдайды?',
      },
      success: {
        en: 'The knight attacks the queen and the bishop attacks the rook, and with one move Black cannot save everything.',
        ru: 'Конь напал на ферзя, а слон — на ладью, и одним ходом чёрные всего не спасут.',
        kk: 'Ат уәзірді, ал піл тураны шабуылдап тұр: қаралар бір жүріспен бәрін құтқара алмайды.',
      },
    },
    {
      type: 'explain',
      title: { en: 'Discovered check', ru: 'Вскрытый шах', kk: 'Ашық шах' },
      text: {
        en: `When the piece behind attacks the king, it is a **discovered check**. It is very strong, because Black must answer the check and usually has no time for the piece that moved.

Here the knight has jumped from d5 to b6, and the rook gives check. The pawn on a7 may not capture the knight, because that would not stop the check. The king moves, and the knight captures the rook on a8.

So the moving piece can go almost anywhere, as long as the king cannot capture it.`,
        ru: `Если открылось нападение на короля, это **вскрытый шах**. Он очень силён: чёрным нужно защищаться от шаха, и на ушедшую фигуру у них обычно нет времени.

Здесь конь прыгнул с d5 на b6, и ладья объявила шах. Пешка a7 не может взять коня: от шаха это не спасает. Король уйдёт, и конь возьмёт ладью a8.

Поэтому ушедшая фигура может встать почти куда угодно, лишь бы её не мог взять король.`,
        kk: `Артта тұрған тас патшаны шабуылдаса, бұл — **ашық шах**. Ол өте күшті: қаралар шахтан құтылуы керек, ал орнынан кеткен тасты алуға әдетте үлгермейді.

Мұнда ат d5 шаршысынан b6 шаршысына секірді де, тура шах берді. a7 сарбазы атты ала алмайды, өйткені бұл шахтан құтқармайды. Патша кетеді, ал ат a8 турасын алады.

Сондықтан орнынан кеткен тас кез келген шаршыға дерлік бара алады, тек оны патша ала алмайтын болсын.`,
      },
      board: {
        fen: 'r2k4/pp3ppp/1N6/8/8/8/PP3PPP/3R2K1',
        arrows: [
          ['d1', 'd8'],
          ['b6', 'a8'],
        ],
        squares: ['d5'],
      },
    },
    {
      type: 'select',
      // The black bishop guards both squares, which does not matter in a discovered check.
      board: { fen: '7k/7p/1q2b3/4N3/8/8/8/B6K' },
      prompt: {
        en: 'Any move of the knight gives a discovered check. Select every square from which the knight would also attack the queen.',
        ru: 'Любой ход конём — это вскрытый шах. Отметьте все поля, с которых конь нападёт ещё и на ферзя.',
        kk: 'Атпен қалай жүрсеңіз де, ашық шах болады. Ат уәзірді де шабуылдайтын барлық шаршыны белгілеңіз.',
      },
      answer: ['c4', 'd7'],
      hint: {
        en: 'Black must answer the check first, so squares that the black bishop attacks count too.',
        ru: 'Чёрным сначала нужно защититься от шаха, поэтому поля под боем чёрного слона тоже годятся.',
        kk: 'Қаралар алдымен шахтан құтылуы керек, сондықтан қара піл шабуылдап тұрған шаршылар да жарайды.',
      },
      success: {
        en: 'The bishop on e6 attacks both squares, but it has no time to capture the knight: the check from a1 comes first.',
        ru: 'Оба поля под боем слона e6, но взять коня он не успеет: сначала чёрным нужно защититься от шаха с поля a1.',
        kk: 'Екі шаршыны да e6 пілі шабуылдап тұр, бірақ ол атты алып үлгермейді: қаралар алдымен a1 пілі берген шахтан құтылуы керек.',
      },
    },
    {
      type: 'line',
      title: { en: 'Win the queen', ru: 'Выиграйте ферзя', kk: 'Уәзірді ұтыңыз' },
      // The pawn on b7 attacks c6. If the queen comes between on e7, the knight takes her
      // there.
      board: { fen: 'r2qk3/pp3ppp/8/4N3/8/8/PP3PPP/4R1K1 w - - 0 1' },
      prompt: {
        en: 'You play White. Win the queen with a discovered check.',
        ru: 'Вы играете белыми. Выиграйте ферзя вскрытым шахом.',
        kk: 'Сіз ақ таспен ойнайсыз. Ашық шахпен уәзірді ұтыңыз.',
      },
      moves: ['Nc6+', 'Kf8', 'Nxd8'],
      hint: {
        en: "The rook gives the check. From which square does the knight attack the queen, out of the king's reach?",
        ru: 'Шах объявит ладья. С какого поля конь нападёт на ферзя так, чтобы король не мог его взять?',
        kk: 'Шахты тура береді. Ат қай шаршыдан уәзірді шабуылдайды, бірақ патшаға алдырмайды?',
      },
      success: {
        en: 'The pawn on b7 could not capture the knight, because Black had to answer the check from the rook, and so the queen was lost.',
        ru: 'Пешка b7 не могла взять коня: чёрным нужно было защищаться от шаха ладьи, и ферзь пропал.',
        kk: 'b7 сарбазы атты ала алмады: қаралар тура берген шахтан құтылуы керек еді, сондықтан уәзірден айырылды.',
      },
    },
    {
      type: 'move',
      // White is a piece down. The bishop on e6 is defended by the pawn on f7; after the
      // check the knight goes on to take the pawn on g7, or leaves.
      board: { fen: '2k4r/pp3ppp/4bn2/2N5/8/8/PP3PPP/2R3K1 w - - 0 1' },
      prompt: {
        en: 'You play White. Win a piece.',
        ru: 'Вы играете белыми. Выиграйте фигуру.',
        kk: 'Сіз ақ таспен ойнайсыз. Қарсыластың бір тасын ұтыңыз.',
      },
      accept: ['Nxe6+'],
      wrong: [
        {
          move: 'Nxb7+',
          text: {
            en: 'The king captures the knight and escapes the check with the same move, so capture something the king cannot reach.',
            ru: 'Король возьмёт коня и этим же ходом уйдёт от шаха, поэтому берите то, до чего он не дотянется.',
            kk: 'Патша атты алып, сол жүріспен шахтан да құтылады. Сондықтан патша жете алмайтын тасты алыңыз.',
          },
        },
      ],
      hint: {
        en: 'With a discovered check the knight may capture even a defended piece.',
        ru: 'При вскрытом шахе конь может взять даже защищённую фигуру.',
        kk: 'Ашық шах бергенде ат қорғалған тасты да ала алады.',
      },
      success: {
        en: 'The pawn on f7 defended the bishop, but Black has to answer the check from the rook, and the knight has time to get away.',
        ru: 'Слона защищала пешка f7, но чёрным нужно защищаться от шаха ладьи, и конь успеет уйти.',
        kk: 'Пілді f7 сарбазы қорғап тұрған еді, бірақ қаралар тура берген шахтан құтылуы керек, сондықтан ат кетіп үлгереді.',
      },
    },
    {
      type: 'move',
      // The knight on d4 hides the queen on b6 from the king on g1. From f5, where the pawn
      // on e4 attacks it, the knight attacks the queen on h6. Moves to e2 and f3 give check
      // twice over and win nothing.
      board: {
        fen: '6k1/pp3p2/1q3p1Q/8/2BnP3/8/PP4PP/R4RK1 b - - 0 1',
        orientation: 'black',
      },
      prompt: {
        en: 'You play Black. Find the best move.',
        ru: 'Вы играете чёрными. Найдите лучший ход.',
        kk: 'Сіз қара таспен ойнайсыз. Үздік жүрісті табыңыз.',
      },
      accept: ['Nf5+'],
      wrong: [
        {
          move: 'Nc2+',
          text: {
            en: 'This is a discovered check that attacks the rook on a1, but there is a bigger target on the board.',
            ru: 'Это вскрытый шах с нападением на ладью a1, но на доске есть цель покрупнее.',
            kk: 'Бұл — ашық шах, ат a1 турасын да шабуылдап тұр, бірақ тақтада бұдан құнды нысана бар.',
          },
        },
        {
          move: 'Ne2+',
          text: {
            en: 'That is check, but from e2 the knight attacks nothing worth capturing.',
            ru: 'Это шах, но с e2 конь не напал ни на что ценное.',
            kk: 'Бұл — шах, бірақ ат e2 шаршысынан құнды ештеңені шабуылдамайды.',
          },
        },
        {
          move: 'Nf3+',
          text: {
            en: 'That is check, but from f3 the knight attacks nothing worth capturing.',
            ru: 'Это шах, но с f3 конь не напал ни на что ценное.',
            kk: 'Бұл — шах, бірақ ат f3 шаршысынан құнды ештеңені шабуылдамайды.',
          },
        },
      ],
      hint: {
        en: 'Which of your pieces looks at the white king through your own knight? Then choose the best target for the knight.',
        ru: 'Какая ваша фигура смотрит на белого короля через вашего же коня? Затем выберите для коня лучшую цель.',
        kk: 'Қай тасыңыз ақ патшаға қара атыңыз арқылы қарап тұр? Соны тапқан соң, атқа ең жақсы нысананы таңдаңыз.',
      },
      success: {
        en: 'Your queen gives check and the knight attacks the white queen, while the pawn on e4 has no time to capture the knight.',
        ru: 'Шах объявил ваш ферзь, конь напал на белого ферзя, а пешка e4 не успевает взять коня.',
        kk: 'Уәзіріңіз шах берді, ат ақ уәзірді шабуылдады, ал e4 сарбазы атты алып үлгермейді.',
      },
    },
  ],
};
