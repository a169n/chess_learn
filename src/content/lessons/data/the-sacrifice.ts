import type { Lesson } from '../schema';

// Its shape: what a sacrifice is and what it is for (steps 1 and 2: a queen for mate, a
// rook for a queen), how to tell it from a blunder (3 to 5: a sacrifice that is none, and
// one that fails to a single reply), the same sacrifice where it works (6), a piece that
// the opponent gives up (7), and two sacrifices in a row of forced moves (8 and 9).
//
// The positions are made up for this lesson. Where material is won back the learner is
// behind before the line and about level after it.
export const lesson: Lesson = {
  id: 'the-sacrifice',
  title: { en: 'The sacrifice', ru: 'Жертва', kk: 'Құрбандық' },
  summary: {
    en: 'Giving up a piece on purpose, for checkmate or to win back more, and how to tell a sacrifice from a blunder.',
    ru: 'Как отдать фигуру нарочно, чтобы поставить мат или отыграть больше, и как отличить жертву от зевка.',
    kk: 'Мат қою немесе орнына көбірек ұту үшін тасты қалай әдейі беруге болады және құрбан етуді өрескел қатеден қалай ажыратады.',
  },
  puzzleTheme: 'sacrifice',
  steps: [
    {
      type: 'explain',
      title: {
        en: 'Giving up a piece on purpose',
        ru: 'Отдать фигуру нарочно',
        kk: 'Тасты әдейі беру',
      },
      // The picture of the lesson on mating patterns, on another board.
      text: {
        en: `To give up a piece or a pawn on purpose, for something better, is a **sacrifice**. You have seen one already: in the smothered mate White gives up the queen.

Here it is again. After Qg8+ the rook has to capture, Rxg8, and now the king has no free square. The knight gives mate: Nf7#.

Most sacrifices have one of two aims: to give checkmate, or to win back more than was given up.`,
        ru: `Отдать фигуру или пешку нарочно, чтобы получить что-то лучшее, — это **жертва**. Одну вы уже видели: в спёртом мате белые жертвуют ферзя.

Вот она снова. После Фg8+ ладья вынуждена взять ферзя, Л:g8, и свободных полей у короля больше нет. Конь ставит мат: Кf7#.

Обычно жертвуют ради одного из двух: чтобы поставить мат или чтобы отыграть больше, чем отдали.`,
        kk: `Үлкенірек пайда үшін тасты әдейі беру **құрбан ету** деп аталады. Оның бір мысалын көрдіңіз: тығырықтағы матта ақтар уәзірін құрбан етеді.

Міне, сол көрініс тағы да. Фg8+ жүрісінен кейін тура уәзірді алуға мәжбүр: Л:g8. Енді патшада бос шаршы қалмады. Ат мат қояды: Кf7#.

Тасты көбіне екі мақсаттың бірі үшін құрбан етеді: не мат қою үшін, не бергенінен көбірек ұтып алу үшін.`,
      },
      board: {
        fen: '5r1k/1p4pp/pq5N/8/2Q5/8/PP3PPP/6K1',
        arrows: [
          ['c4', 'g8'],
          ['h6', 'f7'],
        ],
      },
    },
    {
      type: 'line',
      title: { en: 'To win back more', ru: 'Отыграть больше', kk: 'Орнына көбірек ұту' },
      // White is four points down, and level once the knight has captured on c8. On d8 the
      // queen guards e7, so the check at once loses the knight.
      board: { fen: '3q2k1/p4ppp/1p6/3Nn3/8/8/PP3PPP/2R3K1 w - - 0 1' },
      prompt: {
        en: 'You play White. Give up your rook and win the black queen for it.',
        ru: 'Вы играете белыми. Пожертвуйте ладью и выиграйте за неё ферзя.',
        kk: 'Сіз ақ таспен ойнайсыз. Тураңызды құрбан етіп, орнына қара уәзірді ұтыңыз.',
      },
      moves: ['Rc8', 'Qxc8', 'Ne7+'],
      hint: {
        en: 'Where would the black queen have to stand for your knight to fork it and the king? Lure the queen there.',
        ru: 'На каком поле ферзь попадёт под вилку вместе с королём? Заманите его туда.',
        kk: 'Қара уәзір қай шаршыда тұрса, патшасымен бірге ақ аттың шанышқысына түседі? Оны сол шаршыға алдап тартыңыз.',
      },
      success: {
        en: 'The rook pinned the queen, so it had no escape, and capturing on c8 led it into a fork with the king: White gives a rook and gets a queen.',
        ru: 'Ладья связала ферзя, уйти ему было некуда, а взяв её на c8, он попал под вилку вместе с королём: за ладью белые получают ферзя.',
        kk: 'Тура уәзірді байлап қойды, сондықтан оның қашатын жері болмады. Ал c8 шаршысында тураны алған уәзір патшасымен бірге шанышқыға түсті: ақтар тура беріп, уәзір алады.',
      },
    },
    {
      type: 'explain',
      title: {
        en: 'A sacrifice or a blunder?',
        ru: 'Жертва или зевок?',
        kk: 'Құрбан ету ме, өрескел қате ме?',
      },
      text: {
        en: `A piece given away for nothing is a **blunder**. What makes the difference is calculation: work the moves out before you give anything up.

Begin with the moves that leave your opponent little choice: checks, then captures, then threats. After each of them look for every reply, above all the one you would not like, and have an answer ready.

If a single reply spoils everything, the sacrifice does not work: keep your piece.`,
        ru: `Фигура, отданная просто так, — это **зевок**. Жертву отличает от него расчёт: сначала просчитайте ходы, потом отдавайте фигуру.

Начинайте с ходов, которые почти не оставляют сопернику выбора: сначала шахи, потом взятия, потом угрозы. После каждого ищите все ответы, прежде всего самый неприятный, и готовьте на него свой ход.

Если хотя бы один ответ всё портит, жертва не проходит: оставьте фигуру себе.`,
        kk: `Тегін беріп қойған тас — **өрескел қате**. Құрбан етудің одан айырмасы — алдын ала есептеуде: әуелі жүрістерді ойша тексеріп шығыңыз, тасты содан кейін ғана беріңіз.

Қарсыласқа таңдауды аз қалдыратын жүрістерден бастаңыз: алдымен шах, содан кейін тас алу, содан кейін қауіп төндіру. Әрқайсысынан кейін қарсыластың барлық жауабын, ең алдымен өзіңізге ең жайсызын іздеп, оған қарсы жүріс дайындап қойыңыз.

Бір ғана жауап бәрін бұзса, тасты құрбан етпеңіз: ол өзіңізде қалсын.`,
      },
      // The queen would mate on h7 but for one reply: the knight takes her.
      board: {
        fen: 'r4rk1/ppq2ppp/2p2n2/8/7Q/3B4/PPP2PPP/4R1K1',
        arrows: [
          ['h4', 'h7'],
          ['f6', 'h7'],
        ],
      },
    },
    {
      type: 'choice',
      // An ordinary opening position. After Kg8 White has no check left.
      board: {
        fen: 'r1bqk2r/ppp1bppp/2np1n2/4p3/2B1P3/3P1N2/PPP2PPP/RNBQ1RK1',
        arrows: [
          ['c4', 'f7'],
          ['f3', 'g5'],
        ],
      },
      prompt: {
        en: 'White plays Bxf7+, the king captures, Kxf7, and Ng5+ gives another check. The king goes to g8. What kind of move was Bxf7+?',
        ru: 'Белые сыграли С:f7+, король взял слона, Кр:f7, и последовал ещё один шах: Кg5+. Король ушёл на g8. Чем был ход С:f7+?',
        kk: 'Ақтар С:f7+ жүрісін жасады, патша пілді алды: Кр:f7. Содан кейін Кg5+ — тағы бір шах, патша g8 шаршысына кетті. С:f7+ қандай жүріс болды?',
      },
      options: [
        {
          en: 'A good sacrifice: the black king can no longer castle',
          ru: 'Верной жертвой: чёрные больше не могут сделать рокировку',
          kk: 'Пілді дұрыс құрбан ету: қаралар енді рокировка жасай алмайды',
        },
        {
          en: 'A blunder: White has no more checks and has lost a bishop',
          ru: 'Зевком: шахи закончились, а слона у белых нет',
          kk: 'Өрескел қате: ақтардың беретін шахы таусылды, ал пілінен айырылды',
        },
        {
          en: 'A fair trade: a bishop for a pawn and two checks',
          ru: 'Равноценным разменом: слон за пешку и два шаха',
          kk: 'Тең айырбас: бір пілге бір сарбаз бен екі шах',
        },
      ],
      answer: 1,
      explain: {
        en: 'No white piece can join the attack in time, so the black king is safe on g8. White has given 3 points for 1. Black can no longer castle, but that alone is not worth a piece.',
        ru: 'Поддержать атаку белым нечем, и на g8 королю ничего не грозит. Белые отдали 3 очка за 1. Рокировки чёрные лишились, но одно это фигуры не стоит.',
        kk: 'Ақ тастардың ешқайсысы шабуылға дер кезінде қосыла алмайды, сондықтан g8 шаршысында қара патшаға қауіп жоқ. Ақтар 3 ұпай беріп, 1 ұпай алды. Қаралар енді рокировка жасай алмайды, бірақ соның өзі ғана бір пілге татымайды.',
      },
    },
    {
      type: 'select',
      title: { en: 'Find the reply', ru: 'Найдите ответ', kk: 'Жауабын табыңыз' },
      // After Rh3+ the king has one square, g6, and nothing can block or capture: Kg6 is
      // Black's only legal move. Steps 5 and 6 differ in the place of one white knight.
      board: {
        fen: 'r5rk/1bq2ppp/pp6/7Q/8/2N1R3/PPP2PPP/6K1',
        arrows: [
          ['h5', 'h7'],
          ['e3', 'h3'],
        ],
      },
      prompt: {
        en: 'White is thinking about Qxh7+. The king captures, Kxh7, and Rh3+ gives check. Is it mate? No: the king has one free square. Select it.',
        ru: 'Белые думают о ходе Ф:h7+. Король возьмёт ферзя, Кр:h7, и последует шах Лh3+. Мат ли это? Нет: у короля будет одно свободное поле. Отметьте его.',
        kk: 'Ақтар Ф:h7+ жүрісін ойлап тұр. Патша уәзірді алады: Кр:h7, содан кейін Лh3+ — шах. Бұл мат па? Жоқ: патшаға бір бос шаршы қалады. Соны белгілеңіз.',
      },
      answer: ['g6'],
      hint: {
        en: 'Picture the king on h7 and the rook on h3. The rook attacks the whole h-file. Go through the other squares next to the king.',
        ru: 'Представьте короля на h7 и ладью на h3. Ладья держит под боем всю вертикаль h. Проверьте остальные поля вокруг короля.',
        kk: 'Патша h7 шаршысында, тура h3 шаршысында тұр деп елестетіңіз. Тура бүкіл h тік жолын шабуылдап тұр. Патшаның айналасындағы басқа шаршыларды тексеріңіз.',
      },
      success: {
        en: 'The king goes to g6, and there is no mate, while White has lost the queen for a pawn. One reply is enough: here the sacrifice does not work.',
        ru: 'Король уйдёт на g6, мата нет, а ферзя белые отдали за пешку. Хватило одного ответа: здесь жертва не проходит.',
        kk: 'Патша g6 шаршысына кетеді, мат жоқ, ал ақтар бір сарбаз үшін уәзірінен айырылды. Бір жауаптың өзі жетіп жатыр: бұл жерде уәзірді құрбан етуге болмайды.',
      },
    },
    {
      type: 'line',
      board: { fen: 'r5rk/1bq2ppp/pp6/7Q/5N2/4R3/PPP2PPP/6K1 w - - 0 1' },
      prompt: {
        en: 'Now the white knight stands on f4, not on c3. You play White. Give checkmate in two moves.',
        ru: 'Теперь белый конь стоит не на c3, а на f4. Вы играете белыми. Поставьте мат в два хода.',
        kk: 'Енді ақ ат c3 шаршысында емес, f4 шаршысында тұр. Сіз ақ таспен ойнайсыз. Екі жүрісте мат қойыңыз.',
      },
      moves: ['Qxh7+', 'Kxh7', 'Rh3#'],
      hint: {
        en: 'In the last position one square was left to the king. Which squares does the knight on f4 attack?',
        ru: 'В прошлой позиции у короля оставалось одно поле. А какие поля держит под боем конь f4?',
        kk: 'Алдыңғы позицияда патшаға бір шаршы қалған еді. Ал f4 шаршысындағы ат қай шаршыларды шабуылдап тұр?',
      },
      success: {
        en: 'The knight took g6 from the king, and that was its last free square. Now Black has no good reply, and the queen is given up for mate.',
        ru: 'Конь отнял у короля поле g6, а других свободных полей и не было. Теперь хорошего ответа у чёрных нет, и ферзь отдан за мат.',
        kk: 'Ат патшадан g6 шаршысын тартып алды, ал басқа бос шаршы онсыз да жоқ еді. Енді қараларда жақсы жауап жоқ: ақтар уәзірін мат үшін құрбан етті.',
      },
    },
    {
      type: 'move',
      title: {
        en: 'When a piece is given to you',
        ru: 'Когда фигуру отдают вам',
        kk: 'Қарсылас сізге тас бергенде',
      },
      // White is a knight down before the capture and level after it. Black has two checks
      // with the queen then, Qh4+ and Qd6+, and nothing to follow them.
      board: { fen: 'r2q1rk1/ppp2ppp/2n5/3p4/3P4/2N1P3/PPP2PPb/R2Q1RK1 w - - 0 1' },
      prompt: {
        en: 'You play White. The black bishop has just captured a pawn on h2 with check. Find the best answer.',
        ru: 'Вы играете белыми. Чёрный слон только что взял пешку на h2 с шахом. Найдите лучший ответ.',
        kk: 'Сіз ақ таспен ойнайсыз. Қара піл жаңа ғана h2 сарбазын алып, шах берді. Үздік жауапты табыңыз.',
      },
      accept: ['Kxh2'],
      wrong: [
        {
          move: 'Kh1',
          text: {
            en: 'You believed Black too soon: the bishop will get away, and the pawn is lost for nothing. Work out what happens if you capture.',
            ru: 'Вы поверили сопернику на слово: слон уйдёт, а пешка пропала даром. Просчитайте, что будет, если взять.',
            kk: 'Қарсыласқа тым тез сендіңіз: піл кетіп қалады, ал сарбазыңыз тегін кетті. Пілді алсаңыз не болатынын есептеп көріңіз.',
          },
        },
      ],
      hint: {
        en: 'Suppose you capture. Look for the checks Black has then, and for a black piece that could help the queen.',
        ru: 'Допустим, вы взяли. Найдите все шахи, которые будут у чёрных, и посмотрите, кто сможет помочь их ферзю.',
        kk: 'Пілді алдыңыз делік. Сонда қаралар бере алатын барлық шахты табыңыз да, қай қара тас уәзіріне көмектесе алатынын қараңыз.',
      },
      success: {
        en: 'Black can give check with the queen, but the king goes back to g1, and no other black piece is near. It was a blunder and not a sacrifice.',
        ru: 'Чёрные могут объявить шах ферзём, но король вернётся на g1, а других чёрных фигур рядом нет. Это была не жертва, а зевок.',
        kk: 'Қаралар уәзірімен шах бере алады, бірақ патша g1 шаршысына қайтады, ал жақын жерде басқа қара тас жоқ. Қаралар пілін құрбан еткен жоқ, өрескел қате жіберді.',
      },
    },
    {
      type: 'line',
      title: { en: 'Every move is a check', ru: 'Каждый ход — шах', kk: 'Әр жүріс — шах' },
      // White mates on b7 if Black loses a move: Qh3 or Qh6 at once is too slow. Both of
      // White's replies are the only legal moves.
      board: {
        fen: '1k1r3r/ppp2pp1/4q3/1Q6/8/2N2pP1/P1P2P2/1R2R1K1 b - - 0 1',
        orientation: 'black',
      },
      prompt: {
        en: 'You play Black. White threatens mate on b7. Give checkmate first, in three moves.',
        ru: 'Вы играете чёрными. Белые грозят матом на b7. Опередите их: поставьте мат в три хода.',
        kk: 'Сіз қара таспен ойнайсыз. Ақтар b7 шаршысында мат қаупін төндіріп тұр. Олардан озып, үш жүрісте мат қойыңыз.',
      },
      moves: ['Rh1+', 'Kxh1', 'Qh3+', 'Kg1', 'Qg2#'],
      hint: {
        en: 'Your pawn on f3 defends g2, a fine square for the queen. But it has to get there with check, or White is first.',
        ru: 'Пешка f3 защищает поле g2: отличное место для ферзя. Но идти туда надо с шахом, иначе белые успеют раньше.',
        kk: 'Сіздің f3 сарбазыңыз g2 шаршысын қорғап тұр, ол — уәзірге тамаша орын. Бірақ ол жерге шах беріп жету керек, әйтпесе ақтар бұрын үлгереді.',
      },
      success: {
        en: 'The rook lured the king to the h-file, so the queen came to h3 with check. White had to answer a check every time and never got to b7.',
        ru: 'Ладья заманила короля на вертикаль h, и ферзь пришёл на h3 с шахом. Белым всё время приходилось отвечать на шах, и до b7 они не добрались.',
        kk: 'Тура патшаны h тік жолына алдап тартты, сондықтан уәзір h3 шаршысына шах беріп келді. Ақтар әр жолы шахқа жауап беруге мәжбүр болып, b7 шаршысына жете алмады.',
      },
    },
    {
      type: 'line',
      // White is a pawn down and about level after the line, a pawn up in the count of the
      // line itself. The first capture is forced; the king may step to g8 as well. g3 and
      // Nf3 stop the mate and win nothing.
      board: { fen: 'r5k1/pp3p1p/3q2p1/6N1/6n1/2Q5/P4PPP/5RK1 w - - 0 1' },
      prompt: {
        en: 'You play White. Black threatens mate on h2. Get rid of the threat and win a pawn.',
        ru: 'Вы играете белыми. Чёрные грозят матом на h2. Избавьтесь от угрозы и выиграйте пешку.',
        kk: 'Сіз ақ таспен ойнайсыз. Қаралар h2 шаршысында мат қаупін төндіріп тұр. Сол қауіптен құтылып, бір сарбаз ұтыңыз.',
      },
      moves: ['Qh8+', 'Kxh8', 'Nxf7+', 'Kg7', 'Nxd6'],
      hint: {
        en: 'From f7 your knight would attack the black queen. Where would the king have to stand to be in the same fork?',
        ru: 'С f7 ваш конь напал бы на чёрного ферзя. А где должен стоять король, чтобы попасть под ту же вилку?',
        kk: 'Ақ ат f7 шаршысынан қара уәзірге шабуыл жасар еді. Патша да сол шанышқыға түсуі үшін қай шаршыда тұруы керек?',
      },
      success: {
        en: 'You gave up the queen only for a moment: the king had to capture it in the corner, and the fork from f7 won the black queen and a pawn as well.',
        ru: 'Ферзя вы отдали совсем ненадолго: королю пришлось взять его в углу, и вилка с f7 вернула вам ферзя, да ещё и с пешкой.',
        kk: 'Уәзірді аз ғана уақытқа бердіңіз: патша оны бұрышта алуға мәжбүр болды, ал f7 шаршысынан жасалған шанышқы қара уәзірді де, бір сарбазды да ұтып берді.',
      },
    },
  ],
};
