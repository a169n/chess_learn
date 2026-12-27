import type { Lesson } from '../schema';

// Trade when ahead. Its shape: what a material advantage is and why every trade makes
// it count for more (steps 1 to 3), how to force a trade the opponent avoids (4), what
// the side that is behind should do (5), which trades lead to a draw (6 and 7), and a
// last exercise that gets no help from its prompt (8).
//
// The learner is ahead in the exercises, so a position cannot be level once the answer
// is played, as the writing guide asks of a tactic. Each board is made so that the trade
// is all the same the one good move: the side that is behind has a threat, and only the
// trade answers it. The positions are made up for this lesson.
export const lesson: Lesson = {
  id: 'trade-when-ahead',
  title: {
    en: 'Trade when ahead',
    ru: 'Размены при материальном перевесе',
    kk: 'Артықшылық кезіндегі айырбас',
  },
  summary: {
    en: 'With extra material, trade pieces: every trade makes the extra piece count for more. Keep your pawns, and never trade into a draw.',
    ru: 'При перевесе меняйте фигуры: с каждым разменом лишняя фигура значит всё больше. Пешки берегите, чтобы размены не привели к ничьей.',
    kk: 'Артықшылығыңыз болса, тас айырбастаңыз: артық тастың салмағы өсе береді. Тең ойынға түспес үшін сарбаздарды сақтаңыз.',
  },
  puzzleTheme: 'endgame',
  steps: [
    {
      type: 'explain',
      title: {
        en: 'A piece up: what next?',
        ru: 'Лишняя фигура: что дальше?',
        kk: 'Бір тас артық: енді не істеу керек?',
      },
      text: {
        en: `You have won a piece. How do you turn it into a win? The surest way is to trade: queen for queen, rook for rook.

A lead in pieces or pawns is called a **material advantage**. With every equal trade of pieces it usually counts for more.

Here White has four pieces against three, not counting kings and pawns. After three trades White will have a knight and pawns, and Black only pawns. The queens face each other, so White can begin at once.`,
        ru: `Вы выиграли фигуру. Как довести партию до победы? Самый надёжный способ — размены: меняйте ферзя на ферзя, ладью на ладью.

Лишние фигуры или пешки — это **материальный перевес**. С каждым равноценным разменом фигур он обычно становится ощутимее.

Здесь у белых четыре фигуры против трёх, не считая королей. После трёх разменов у белых останутся конь и пешки, а у чёрных — одни пешки. Ферзи стоят друг против друга, и начать можно сразу.`,
        kk: `Сіз бір тас ұттыңыз. Енді партияны қалай жеңуге болады? Ең сенімді жол — айырбас: уәзірді уәзірге, тураны тураға айырбастаңыз.

Артық тастар **материалдық артықшылық** деп аталады. Әр тең айырбастан кейін оның салмағы әдетте арта түседі.

Мұнда патшалар мен сарбаздарды санамағанда, ақтарда төрт тас, қараларда үш тас бар. Үш айырбастан кейін ақтарда ат пен сарбаздар, ал қараларда тек сарбаздар қалады. Уәзірлер бір-біріне қарсы тұр, сондықтан бірден бастауға болады.`,
      },
      board: {
        fen: 'r2q1rk1/pp3ppp/8/8/8/5N2/PP3PPP/R2Q1RK1',
        arrows: [['d1', 'd8']],
      },
    },
    {
      type: 'move',
      // White is a rook up. Black's queen attacks the white queen, which nothing defends,
      // and with the rook behind it threatens Qxh2#. Taking the queen is the one move
      // that answers both: f3 keeps a smaller advantage, everything else loses.
      board: { fen: '2k4r/ppp2pp1/4p3/7q/8/8/PPP1QPPP/R4RK1 w - - 0 1' },
      prompt: {
        en: "You are a rook up, but Black's queen attacks yours and threatens mate on h2. Trade the queens.",
        ru: 'У вас лишняя ладья, но чёрный ферзь напал на вашего и грозит матом на h2. Разменяйте ферзей.',
        kk: 'Сіздің бір тураңыз артық, бірақ қара уәзір уәзіріңізге шабуыл жасап, h2 шаршысында мат қаупін төндіріп тұр. Уәзірлерді айырбастаңыз.',
      },
      accept: ['Qxh5'],
      wrong: [
        {
          move: 'f3',
          text: {
            en: 'The queens stay on the board, and after Qxh2+ your king has to run into the open: the trade is safer.',
            ru: 'Ферзи остались на доске, и после Ф:h2+ вашему королю придётся бежать из укрытия: размен надёжнее.',
            kk: 'Уәзірлер тақтада қалды, ал Ф:h2+ жүрісінен кейін патшаңыз панасынан қашуға мәжбүр болады: айырбас сенімдірек.',
          },
        },
        {
          move: 'h3',
          text: {
            en: 'That stops the mate, but Black captures your queen for nothing: Qxe2.',
            ru: 'От мата это спасает, но чёрные даром берут вашего ферзя: Ф:e2.',
            kk: 'Бұл маттан құтқарады, бірақ қаралар уәзіріңізді тегін алады: Ф:e2.',
          },
        },
        {
          move: 'Qxe6+',
          text: {
            en: 'You win a pawn and lose the queen: fxe6.',
            ru: 'Вы взяли пешку, но потеряли ферзя: f:e6.',
            kk: 'Бір сарбаз алдыңыз, бірақ уәзіріңізден айырыласыз: f:e6.',
          },
        },
      ],
      hint: {
        en: 'One black piece makes both threats. Your queen attacks it too.',
        ru: 'Обе угрозы создаёт одна чёрная фигура. Но и ваш ферзь на неё нападает.',
        kk: 'Екі қауіпті де бір қара тас төндіріп тұр. Сіздің уәзіріңіз де сол тасты шабуылдап тұр.',
      },
      success: {
        en: "Queen for queen: Black's rook will capture on h5 in return, but both threats are gone and you are still a rook up.",
        ru: 'Ферзь за ферзя: чёрная ладья возьмёт на h5, но обеих угроз больше нет, а лишняя ладья осталась у вас.',
        kk: 'Уәзірге уәзір: қара тура h5 шаршысында уәзіріңізді алады, бірақ екі қауіп те жойылды, ал артық тура өзіңізде қалды.',
      },
    },
    {
      type: 'choice',
      board: { fen: '3q1rk1/ppp2ppp/8/8/8/8/PPP2PPP/R2Q1RK1' },
      prompt: {
        en: 'White is a rook up. Suppose the queens are traded, and after them one pair of rooks. Which pieces are left, not counting kings and pawns?',
        ru: 'У белых лишняя ладья. Допустим, ферзи разменяны, а за ними и пара ладей. Какие фигуры останутся, не считая королей и пешек?',
        kk: 'Ақтардың бір турасы артық. Уәзірлер айырбасталды, содан кейін әр жақтан бір тура да айырбасталды делік. Патшалар мен сарбаздардан басқа қандай тастар қалады?',
      },
      options: [
        { en: 'A rook for each side', ru: 'По ладье у каждой стороны', kk: 'Әр жақта бір тура' },
        {
          en: 'None: every piece has been traded',
          ru: 'Никакие: все фигуры разменяны',
          kk: 'Ештеңе қалмайды: бәрі айырбасталды',
        },
        {
          en: 'One white rook, and nothing for Black',
          ru: 'Одна белая ладья, а у чёрных ничего',
          kk: 'Бір ақ тура, ал қараларда ештеңе жоқ',
        },
      ],
      answer: 2,
      explain: {
        en: 'One white rook against nothing. Before the trades it was three pieces against two, and Black could still fight. Now only the king is left to face the extra rook: the rook will win pawns, and you already know the mate with king and rook.',
        ru: 'У белых останется ладья, у чёрных — ничего. До разменов было три фигуры против двух, и чёрные ещё могли бороться. Теперь против лишней ладьи остался один король: она соберёт пешки, а ставить мат королём и ладьёй вы уже умеете.',
        kk: 'Ақтарда бір тура қалады, қараларда ештеңе қалмайды. Айырбасқа дейін үш тасқа қарсы екі тас бар еді, қаралар әлі күресе алатын. Енді артық тураға қарсы жалғыз патша қалды: тура сарбаздарды жинап алады, ал турамен мат қоюды сіз білесіз.',
      },
    },
    {
      type: 'move',
      // White is a knight up. Black threatens Qxa1+ and Qxg2#, and the pin is the only
      // answer to both: the queen cannot leave the diagonal of its king, so the queens
      // come off whatever Black plays (Qxd4 Nxd4, or Qxg7+ next move).
      board: { fen: '6rk/ppp3qp/3p4/8/8/1P3N2/P2Q1PPP/R5K1 w - - 0 1' },
      prompt: {
        en: 'You are a knight up, but the black queen attacks your rook on a1 and threatens mate on g2. Force a trade of queens.',
        ru: 'У вас лишний конь, но чёрный ферзь напал на ладью a1 и грозит матом на g2. Вынудите размен ферзей.',
        kk: 'Сіздің бір атыңыз артық, бірақ қара уәзір a1 турасына шабуыл жасап, g2 шаршысында мат қаупін төндіріп тұр. Қараларды уәзір айырбастауға мәжбүр етіңіз.',
      },
      accept: ['Qd4'],
      wrong: [
        {
          move: 'g3',
          text: {
            en: 'That stops the mate, but not the other threat: Qxa1+ wins your rook.',
            ru: 'От мата это спасает, но остаётся вторая угроза: Ф:a1+ — и ладья потеряна.',
            kk: 'Бұл маттан құтқарады, бірақ екінші қауіп қалады: Ф:a1+ жүрісінен кейін тураңыздан айырыласыз.',
          },
        },
        {
          move: 'Qc3',
          text: {
            en: 'The idea is right, but nothing defends your queen on c3, and Black simply captures it: Qxc3.',
            ru: 'Мысль верная, но на c3 ферзь не защищён, и чёрные просто берут его: Ф:c3.',
            kk: 'Ойыңыз дұрыс, бірақ c3 шаршысында уәзіріңіз қорғаусыз, сондықтан қаралар оны тегін алады: Ф:c3.',
          },
        },
        {
          move: 'Qg5',
          text: {
            en: 'Black does not have to trade: Qxa1+ wins the rook with check.',
            ru: 'Чёрные не обязаны меняться: они возьмут ладью с шахом — Ф:a1+.',
            kk: 'Қаралар айырбасқа баруға міндетті емес: олар тураны шах беріп алады — Ф:a1+.',
          },
        },
      ],
      hint: {
        en: 'A piece that stands on one line with its king can be pinned. A pinned queen cannot run away from a trade.',
        ru: 'Фигуру, которая стоит на одной линии со своим королём, можно связать. Связанному ферзю от размена не уйти.',
        kk: 'Өз патшасымен бір сызықта тұрған тасты байлауға болады. Байланған уәзір айырбастан қаша алмайды.',
      },
      success: {
        en: 'Your knight defends the queen on d4, and the black queen, pinned to its king, can neither capture the rook nor give checkmate: Black cannot avoid the trade.',
        ru: 'Вашего ферзя на d4 защищает конь, а чёрный ферзь связан и не может ни взять ладью, ни поставить мат: размена чёрным не избежать.',
        kk: 'Уәзіріңізді d4 шаршысында ат қорғап тұр. Қара уәзір байланған, сондықтан ол тураны ала да, мат қоя да алмайды: қаралар айырбастан құтыла алмайды.',
      },
    },
    {
      type: 'choice',
      // The same rule from the other side. With the queens on, White has a draw:
      // Qg5+ Kh8 Qf6+ Kg8 Qg5+ and so on. Every other move loses, a quiet queen move
      // such as Qe2 too: Black gets time for ...Kh8 and ...f6.
      board: { fen: '5rk1/1p3p1p/4p3/p7/1q6/8/PP1Q1PPP/6K1', arrows: [['b4', 'd2']] },
      prompt: {
        en: "Now you are the one who is behind: you play White and you are a rook down. Black's queen has come to b4 and offers a trade. Which move gives you the best chances?",
        ru: 'Теперь перевес у соперника: вы играете белыми, и у вас на ладью меньше. Чёрный ферзь встал на b4 и предлагает размен. Какой ход даёт вам лучшие шансы?',
        kk: 'Енді артықшылық қарсыласта: сіз ақ таспен ойнайсыз, бір тураңыз кем. Қара уәзір b4 шаршысына келіп, айырбас ұсынып тұр. Қай жүріс сізге үлкенірек мүмкіндік береді?',
      },
      options: [
        {
          en: 'Qxb4: trade the queens',
          ru: 'Ф:b4 — разменять ферзей',
          kk: 'Ф:b4 — уәзірлерді айырбастау',
        },
        {
          en: 'Qg5+: keep the queen and give check',
          ru: 'Фg5+ — сохранить ферзя и объявить шах',
          kk: 'Фg5+ — уәзірді сақтап, шах беру',
        },
        {
          en: 'Qe2: keep the queen and step back',
          ru: 'Фe2 — сохранить ферзя и отступить',
          kk: 'Фe2 — уәзірді сақтап, шегіну',
        },
      ],
      answer: 1,
      explain: {
        en: 'Qg5+. With the queens on the board, you give check on g5 and f6 again and again. The king cannot hide and the position repeats: a draw by **perpetual check**. A quiet retreat gives Black time to shelter the king, and a trade ends all hope. When you are behind, keep your pieces.',
        ru: 'Фg5+. Пока ферзи на доске, вы объявляете шах то с g5, то с f6. Королю не спрятаться, позиция повторяется — это ничья, **вечный шах**. Тихое отступление дало бы чёрным время укрыть короля, а размен лишил бы вас надежды. Когда перевес у соперника, берегите фигуры.',
        kk: 'Фg5+. Уәзіріңіз g5 және f6 шаршыларынан кезек-кезек шах береді. Патша жасырына алмайды, позиция қайталанады: бұл — тең ойын, **мәңгілік шах**. Жай шегінсеңіз, қара патша тығылып үлгереді, ал айырбас үмітті үзеді. Артықшылық қарсыласта болса, тастарыңызды сақтаңыз.',
      },
    },
    {
      type: 'explain',
      title: {
        en: 'Pieces, not pawns',
        ru: 'Меняйте фигуры, а не пешки',
        kk: 'Тас айырбастап, сарбазды сақтаңыз',
      },
      text: {
        en: `When you are ahead, trade pieces but keep your pawns. A pawn can become a queen, and that is how an extra knight or bishop usually wins.

Remember the draws: a king with only a knight, or only a bishop, cannot checkmate a lone king. White is a knight up here, but the last pawns have been traded, and the game is a draw.

So before every trade, ask yourself what will be left on the board.`,
        ru: `При перевесе меняйте фигуры, а пешки берегите. Пешка может стать ферзём — так обычно и выигрывают с лишним конём или слоном.

Вспомните, когда бывает ничья: король с одним конём или одним слоном не поставит мат одинокому королю. Здесь у белых лишний конь, но последние пешки разменяны — и это ничья.

Поэтому перед каждым разменом спросите себя: что останется на доске?`,
        kk: `Артықшылығыңыз болса, тастарды айырбастаңыз, бірақ сарбаздарды сақтаңыз. Сарбаз уәзірге айнала алады: артық ат немесе піл әдетте сол арқылы жеңіс әкеледі.

Тең ойын қашан болатынын еске түсіріңіз: бір ғана аты немесе бір ғана пілі бар патша жалғыз патшаға мат қоя алмайды. Мұнда ақтардың бір аты артық, бірақ соңғы сарбаздар айырбасталып кеткен, сондықтан бұл — тең ойын.

Әр айырбастың алдында өзіңізден сұраңыз: тақтада не қалады?`,
      },
      board: { fen: '8/8/4k3/8/8/3NK3/8/8' },
    },
    {
      type: 'move',
      // Black's pawn attacks White's last pawn. Every move but one lets the pawns be
      // traded, and king and knight against a king is a draw.
      board: { fen: '8/8/7k/7p/5KP1/5N2/8/8 w - - 0 1' },
      prompt: {
        en: 'You are a knight up, and each side has one pawn left. Black wants to trade them. Find the move that keeps the win.',
        ru: 'У вас лишний конь, и у каждой стороны осталось по пешке. Чёрные хотят их разменять. Найдите ход, который сохраняет выигрыш.',
        kk: 'Сіздің бір атыңыз артық, әр жақта бір-бір сарбаз қалды. Қаралар оларды айырбастамақ. Жеңісті сақтап қалатын жүрісті табыңыз.',
      },
      accept: ['g5+'],
      wrong: [
        {
          move: 'gxh5',
          text: {
            en: 'After Kxh5 there is no pawn left, and king and knight cannot give checkmate: a draw.',
            ru: 'После Кр:h5 пешек не останется, а король с конём мат не поставят: ничья.',
            kk: 'Кр:h5 жүрісінен кейін сарбаз қалмайды, ал патша мен ат мат қоя алмайды: тең ойын.',
          },
        },
        {
          move: 'Kg3',
          text: {
            en: 'Black captures on g4, you capture in return, and there is no pawn left: a draw.',
            ru: 'Чёрные возьмут на g4, вы возьмёте в ответ — и пешек больше нет: ничья.',
            kk: 'Қаралар g4 сарбазын алады, сіз де жауап ретінде аласыз, сөйтіп бірде-бір сарбаз қалмайды: тең ойын.',
          },
        },
      ],
      hint: {
        en: 'Your last pawn has to stay on the board. How can it get away from the black pawn?',
        ru: 'Ваша последняя пешка должна остаться на доске. Как ей уйти от чёрной пешки?',
        kk: 'Соңғы сарбазыңыз тақтада қалуы керек. Ол қара сарбаздан қалай құтылады?',
      },
      success: {
        en: 'The pawn slipped past with check and stays on the board, and with a pawn that can become a queen the extra knight wins.',
        ru: 'Пешка с шахом прошла мимо чёрной и осталась на доске, а с пешкой, которая может стать ферзём, лишний конь выигрывает.',
        kk: 'Сарбаз шах беріп, қара сарбаздың жанынан өтіп кетті де, тақтада қалды. Уәзірге айнала алатын сарбаз болса, артық ат жеңіс әкеледі.',
      },
    },
    {
      type: 'line',
      // White is a knight up, and Black threatens Qg2#. Every move but the check on e6 is
      // mated; the check attacks the queen as well, so the queens come off.
      board: { fen: '2kr4/ppp4p/8/8/8/1QN2pPq/PP3P1P/4R1K1 w - - 0 1' },
      prompt: {
        en: 'You play White and you are a knight up, but Black threatens mate on g2. What do you play?',
        ru: 'Вы играете белыми, у вас лишний конь, но чёрные грозят матом на g2. Как вы сыграете?',
        kk: 'Сіз ақ таспен ойнайсыз, бір атыңыз артық, бірақ қаралар g2 шаршысында мат қаупін төндіріп тұр. Қалай жүресіз?',
      },
      moves: ['Qe6+', 'Qxe6', 'Rxe6'],
      hint: {
        en: "Black's whole attack rests on the queen. Look for a check that attacks the queen as well.",
        ru: 'Вся атака чёрных держится на ферзе. Поищите шах, при котором под боем окажется и ферзь.',
        kk: 'Қаралардың бүкіл шабуылы уәзіріне сүйеніп тұр. Сол уәзірге де шабуыл жасайтын шах іздеңіз.',
      },
      success: {
        en: 'The check attacked the queen on h3 as well, so Black had to trade. Now the threat of mate is gone, and you are still a knight up.',
        ru: 'Вместе с шахом вы напали на ферзя h3, и чёрным пришлось меняться: угрозы мата больше нет, а лишний конь остался у вас.',
        kk: 'Шах беріп, h3 уәзіріне де шабуыл жасадыңыз, сондықтан қаралар айырбасқа баруға мәжбүр болды. Мат қаупі жойылды, ал артық ат өзіңізде қалды.',
      },
    },
  ],
};
