import type { Lesson } from '../schema';

// Development: the race to bring the pieces out.
//
// Its shape: what development is and which pieces come first (steps 1 and 2), a new
// piece with every move (3), no second move without a reason (4), why the queen waits
// (5 and 6), castling and connecting the rooks (7 and 8), and a last exercise in which
// the side that developed and castled punishes the side that sent the queen out alone (9).
//
// The positions are made up for this lesson from ordinary opening moves; none is taken
// from a book or a site. Where a principle allows several good moves, the prompt asks
// for one thing that only one move does (steps 3, 6 and 7) or the step accepts every
// move that does it (step 8).
export const lesson: Lesson = {
  id: 'develop-your-pieces',
  title: { en: 'Develop your pieces', ru: 'Развитие фигур', kk: 'Тастарды өрістету' },
  summary: {
    en: 'Bring out the knights and bishops first, a new piece with every move. Keep the queen at home early on, castle and connect the rooks.',
    ru: 'Сначала выводите коней и слонов, каждым ходом — новую фигуру. С ферзём не спешите, рокируйтесь и соедините ладьи.',
    kk: 'Алдымен аттар мен пілдерді шығарыңыз, әр жүрісте — жаңа тас. Уәзірмен асықпаңыз, рокировка жасап, тураларды біріктіріңіз.',
  },
  puzzleTheme: 'opening',
  steps: [
    {
      type: 'explain',
      title: { en: 'What development is', ru: 'Что такое развитие', kk: 'Тасты өрістету деген не' },
      text: {
        en: `At the start of a game your pieces stand behind the pawns and do nothing. To **develop** a piece is to move it from its starting square to a square where it can work.

Begin with the knights and bishops. Once the centre pawns have moved, each of these pieces needs only one move to come out. The arrows show good squares for them. The side that is ready first is usually the first to attack.`,
        ru: `В начале партии фигуры стоят за пешками и ничего не делают. **Развить** фигуру — значит вывести её с начального поля туда, где она приносит пользу.

Начинайте с коней и слонов. Когда центральные пешки продвинулись, каждой из этих фигур хватает одного хода, чтобы вступить в игру. Стрелки показывают хорошие поля для них. Кто раньше развился, тот обычно первым и атакует.`,
        kk: `Партияның басында тастар сарбаздардың артында бекер тұрады. Тасты **өрістету** — оны бастапқы шаршысынан пайдасы тиетін жерге шығару.

Аттар мен пілдерден бастаңыз. Орталық сарбаздар алға жүргеннен кейін бұл тастардың әрқайсысы ойынға бір-ақ жүрісте қосыла алады. Көрсеткілер оларға қолайлы шаршыларды көрсетіп тұр. Тастарын бұрын өрістеткен жақ әдетте шабуылға да бірінші шығады.`,
      },
      board: {
        fen: 'rnbqkbnr/ppp2ppp/3p4/4p3/3PP3/8/PPP2PPP/RNBQKBNR',
        arrows: [
          ['g1', 'f3'],
          ['b1', 'c3'],
          ['f1', 'c4'],
          ['c1', 'e3'],
        ],
      },
    },
    {
      type: 'select',
      // After 1. e4 e5 2. Nf3 d6 3. Bc4 h6 4. Nc3 a6 5. d4. White has three pieces out,
      // Black none.
      board: { fen: 'rnbqkbnr/1pp2pp1/p2p3p/4p3/2BPP3/2N2N2/PPP2PPP/R1BQK2R' },
      prompt: {
        en: 'White has made five moves and Black four. Select every knight and bishop, white or black, that is still on its starting square.',
        ru: 'Белые сделали пять ходов, чёрные — четыре. Отметьте всех коней и слонов, белых и чёрных, которые ещё стоят на начальных полях.',
        kk: 'Ақтар бес жүріс, қаралар төрт жүріс жасады. Әлі бастапқы шаршысында тұрған барлық ат пен пілді белгілеңіз: ағын да, қарасын да.',
      },
      answer: ['c1', 'b8', 'c8', 'f8', 'g8'],
      hint: {
        en: 'Knights start on b1, g1, b8 and g8, bishops on c1, f1, c8 and f8.',
        ru: 'Кони начинают партию на b1, g1, b8 и g8, слоны — на c1, f1, c8 и f8.',
        kk: 'Партияның басында аттар b1, g1, b8 және g8 шаршыларында, пілдер c1, f1, c8 және f8 шаршыларында тұрады.',
      },
      success: {
        en: "Of White's knights and bishops only the bishop on c1 is still at home. Black has made only pawn moves and has not brought out a single piece.",
        ru: 'Из белых коней и слонов дома остался только слон c1, а чёрные ходили одними пешками и не вывели ни одной фигуры.',
        kk: 'Ақтардың аттары мен пілдерінен орнында қалғаны — c1 пілі ғана. Ал қаралар тек сарбаздарымен жүріп, басқа бірде-бір тасын шығармады.',
      },
    },
    {
      type: 'move',
      // After 1. e4 d6 2. d4. Of the knight moves only Nf6 attacks e4, and the engine
      // rates it level with its first choice (2... e5).
      board: {
        fen: 'rnbqkbnr/ppp1pppp/3p4/8/3PP3/8/PPP2PPP/RNBQKBNR b KQkq - 0 2',
        orientation: 'black',
      },
      prompt: {
        en: 'You play Black. Bring out a knight so that it attacks the white pawn on e4.',
        ru: 'Вы играете чёрными. Выведите коня так, чтобы он напал на белую пешку e4.',
        kk: 'Сіз қара таспен ойнайсыз. Қара аттарыңыздың бірін e4 шаршысындағы ақ сарбазға шабуыл жасайтындай етіп шығарыңыз.',
      },
      accept: ['Nf6'],
      wrong: [
        {
          move: 'Nc6',
          text: {
            en: 'This knight is developed too, but from c6 it attacks the pawn on d4, not the one on e4.',
            ru: 'Этот конь тоже развит, но с c6 он нападает на пешку d4, а не на e4.',
            kk: 'Бұл ат та ойынға қосылды, бірақ c6 шаршысынан ол e4 сарбазына емес, d4 сарбазына шабуыл жасайды.',
          },
        },
        {
          move: 'Nd7',
          text: {
            en: 'The knight is out, but from d7 it attacks nothing, and it stands in the way of the bishop on c8.',
            ru: 'Конь вышел, но с d7 он ни на что не нападает и к тому же загораживает дорогу слону c8.',
            kk: 'Ат шықты, бірақ d7 шаршысынан ештеңеге шабуыл жасамайды, оның үстіне c8 пілінің жолын жауып тұр.',
          },
        },
      ],
      hint: {
        en: 'From which square does a knight attack e4? One of your knights gets there in one move.',
        ru: 'С какого поля конь нападает на e4? Один из ваших коней попадает туда за один ход.',
        kk: 'Ат қай шаршыдан e4 шаршысына шабуыл жасайды? Аттарыңыздың бірі ол шаршыға бір жүрісте жетеді.',
      },
      success: {
        en: 'The knight is in the game and already attacks a centre pawn: in the opening, try to bring out a new piece with every move.',
        ru: 'Конь вступил в игру и сразу напал на центральную пешку: старайтесь в дебюте каждым ходом вводить в игру новую фигуру.',
        kk: 'Ат ойынға қосылып, бірден орталық сарбазға шабуыл жасады: дебютте әр жүріс сайын ойынға жаңа тас қосуға тырысыңыз.',
      },
    },
    {
      type: 'choice',
      // After 1. e4 e5 2. Nf3 Nc6 3. Bc4 Be7. Of the three moves the engine likes
      // Nc3 best; Bd5 gives the advantage away, and Ng5 loses the knight to the bishop on e7.
      board: { fen: 'r1bqk1nr/ppppbppp/2n5/4p3/2B1P3/5N2/PPPP1PPP/RNBQK2R' },
      prompt: {
        en: 'White has brought out a knight and a bishop. It is White to move. Which of these three moves is best?',
        ru: 'Белые вывели коня и слона. Сейчас их ход. Какой из этих трёх ходов лучший?',
        kk: 'Ақтар бір аты мен бір пілін шығарды. Енді ақтар жүреді. Мына үш жүрістің қайсысы үздік?',
      },
      options: [
        {
          en: 'Ng5, attacking the pawn on f7',
          ru: 'Кg5 с нападением на пешку f7',
          kk: 'Кg5 — f7 сарбазына шабуыл жасау',
        },
        {
          en: 'Nc3, bringing out the second knight',
          ru: 'Кc3 — в игру вступает второй конь',
          kk: 'Кc3 — екінші атты ойынға қосу',
        },
        {
          en: 'Bd5, attacking the knight on c6',
          ru: 'Сd5 с нападением на коня c6',
          kk: 'Сd5 — c6 шаршысындағы атқа шабуыл жасау',
        },
      ],
      answer: 1,
      explain: {
        en: 'Nc3 brings out a new piece. The other two moves spend time on a piece that is already out and gain nothing: Black captures the knight on g5 with the bishop, and answers Bd5 with Nf6. Move a developed piece again only for a reason: to save it, or to win something.',
        ru: 'Кc3 вводит в игру новую фигуру. Два других хода тратят время на уже развитую и ничего не дают: коня на g5 чёрные возьмут слоном, а на Сd5 ответят Кf6. Ходить развитой фигурой второй раз стоит, только если есть причина: спасти её или что-то выиграть.',
        kk: 'Кc3 ойынға жаңа тас қосады. Қалған екі жүріс өрістеген тасқа уақыт жұмсайды, ал пайдасы жоқ: g5 шаршысындағы атты қара піл алады, Сd5 жүрісіне қаралар Кf6 деп жауап береді. Өрістеген таспен тек оны құтқару немесе бірдеңе ұту үшін қайта жүріңіз.',
      },
    },
    {
      type: 'explain',
      title: { en: 'The queen waits', ru: 'Ферзь подождёт', kk: 'Уәзір күте тұрсын' },
      text: {
        en: `The queen is the strongest piece, so it is tempting to bring it out at once. But enemy knights and bishops can attack it as they come out, and it has to run, because it is worth more than any of them. The opponent develops while you move only the queen.

Here the black queen has captured a pawn on d5. A white knight comes out and attacks it, and the queen has to move again.`,
        ru: `Ферзь — самая сильная фигура, и его хочется вывести сразу. Но чужие кони и слоны выходят с нападением на него, и ферзю приходится убегать: он дороже любого из них. Соперник развивается, а вы ходите одним ферзём.

Здесь чёрный ферзь взял пешку на d5. Белый конь вступил в игру с нападением на ферзя, и тому приходится ходить ещё раз.`,
        kk: `Уәзір — ең күшті тас, сондықтан оны бірден шығарғыңыз келеді. Бірақ қарсыластың аттары мен пілдері оған шабуыл жасай шығады, ал уәзір қашуға мәжбүр болады: ол солардың кез келгенінен қымбат. Қарсылас тастарын өрістетіп жатқанда, сіз тек уәзірмен жүресіз.

Мұнда қара уәзір d5 шаршысындағы сарбазды алды. Ақ ат ойынға қосыла сала уәзірге шабуыл жасады, енді уәзір тағы жүруге мәжбүр.`,
      },
      board: {
        fen: 'rnb1kbnr/ppp1pppp/8/3q4/8/2N5/PPPP1PPP/R1BQKBNR',
        arrows: [['c3', 'd5']],
      },
    },
    {
      type: 'move',
      // After 1. e4 e5 2. Nc3 Qh4. Nf3 is by far the best move, also for the engine.
      board: { fen: 'rnb1kbnr/pppp1ppp/8/4p3/4P2q/2N5/PPPP1PPP/R1BQKBNR w KQkq - 2 3' },
      prompt: {
        en: 'Black has brought the queen out on the second move. Develop a piece so that it attacks the queen.',
        ru: 'Чёрные вывели ферзя уже вторым ходом. Выведите фигуру так, чтобы она напала на ферзя.',
        kk: 'Қаралар уәзірін екінші жүрісте-ақ шығарды. Бір тасыңызды уәзірге шабуыл жасайтындай етіп шығарыңыз.',
      },
      accept: ['Nf3'],
      wrong: [
        {
          move: 'g3',
          text: {
            en: 'The pawn attacks the queen, but no piece has come into the game.',
            ru: 'Пешка напала на ферзя, но ни одна фигура в игру не вступила.',
            kk: 'Сарбаз уәзірге шабуыл жасады, бірақ ойынға жаңа тас қосылған жоқ.',
          },
        },
        {
          move: 'Bc4',
          text: {
            en: 'The bishop is developed, but it does not attack the queen, so the queen can stay where it is.',
            ru: 'Слон развит, но на ферзя он не нападает, и тот может остаться на месте.',
            kk: 'Піл ойынға қосылды, бірақ уәзірге шабуыл жасамайды, сондықтан ол орнында қала алады.',
          },
        },
      ],
      hint: {
        en: 'Which of your pieces can come out to a square from which it attacks h4?',
        ru: 'Какая из ваших фигур может выйти на поле, с которого она нападает на h4?',
        kk: 'Қай тасыңыз h4 шаршысына шабуыл жасайтын жерге шыға алады?',
      },
      success: {
        en: 'The knight is developed and the queen has to move again: Black spends a second move on the queen, while White already has both knights in the game.',
        ru: 'Конь развит, а ферзю снова надо ходить: чёрные тратят на него второй ход, а у белых в игре уже оба коня.',
        kk: 'Ат ойынға қосылды, ал уәзір тағы жүруге мәжбүр: қаралар оған екінші жүрісін жұмсайды, ал ақтардың екі аты да ойында.',
      },
    },
    {
      type: 'move',
      // After 1. e4 e5 2. Nf3 Nc6 3. Nc3 Nf6 4. Be2 Bc5 5. d3 d6 6. Be3 Bb6. A quiet
      // position in which the engine rates castling level with its first choice. (With
      // the bishop on c4 it would rather spend a move on saving it from Na5.)
      board: { fen: 'r1bqk2r/ppp2ppp/1bnp1n2/4p3/4P3/2NPBN2/PPP1BPPP/R2QK2R w KQkq - 2 7' },
      prompt: {
        en: 'Your knights and bishops are all out. With one move, put your king in safety and bring a rook towards the centre.',
        ru: 'Все ваши кони и слоны развиты. Одним ходом уведите короля в безопасное место и подведите ладью к центру.',
        kk: 'Аттар мен пілдеріңіздің бәрі ойында. Бір жүріспен патшаңызды қауіпсіз жерге апарып, тураңызды орталыққа жақындатыңыз.',
      },
      accept: ['O-O'],
      wrong: [
        {
          move: 'Rf1',
          text: {
            en: 'The rook has moved, but the king is still in the centre, and now it cannot castle on this side.',
            ru: 'Ладья сделала ход, но король остался в центре, а рокироваться в эту сторону он теперь не сможет.',
            kk: 'Тура жүрді, бірақ патша орталықта қалды және бұл жаққа енді рокировка жасай алмайды.',
          },
        },
        {
          move: 'Kf1',
          text: {
            en: 'The king has moved, so it can never castle now, and the rook on h1 is shut in.',
            ru: 'Король сделал ход и рокироваться уже не сможет, а ладья h1 осталась взаперти.',
            kk: 'Патша жүріп қойды, сондықтан енді рокировка жасай алмайды, ал h1 турасы қамалып қалды.',
          },
        },
      ],
      hint: {
        en: 'Remember the special move that the king and a rook make together.',
        ru: 'Вспомните особый ход, который король и ладья делают вместе.',
        kk: 'Патша мен тура бірге жасайтын ерекше жүрісті еске түсіріңіз.',
      },
      success: {
        en: 'The king is now safe behind its pawns, and the rook has left its corner and stands next to the centre files.',
        ru: 'Король спрятался за пешками, а ладья вышла из угла и встала рядом с центральными вертикалями.',
        kk: 'Патша сарбаздардың артына жасырынды, ал тура бұрыштан шығып, орталық тік жолдардың қасына тұрды.',
      },
    },
    {
      type: 'move',
      // The same game after 7. O-O O-O. Qd2 is the only move that takes the queen off
      // the first rank, and the engine puts it within a fifth of a pawn of its first choice.
      board: { fen: 'r1bq1rk1/ppp2ppp/1bnp1n2/4p3/4P3/2NPBN2/PPP1BPPP/R2Q1RK1 w - - 4 8' },
      prompt: {
        en: 'Rooks are **connected** when nothing stands between them on the first rank: then they defend each other. Connect your rooks.',
        ru: 'Ладьи **соединены**, когда между ними на первой горизонтали никого нет: тогда они защищают друг друга. Соедините ладьи.',
        kk: 'Бірінші көлденең жолда екі тураның арасында тас болмаса, олар **біріккен** туралар: бірін-бірі қорғайды. Тураларыңызды біріктіріңіз.',
      },
      accept: ['Qd2'],
      wrong: [
        {
          move: 'Qe1',
          text: {
            en: 'The queen has moved, but it still stands on the first rank between the rooks.',
            ru: 'Ферзь сделал ход, но по-прежнему стоит на первой горизонтали между ладьями.',
            kk: 'Уәзір жүрді, бірақ ол әлі де бірінші көлденең жолда, екі тураның арасында тұр.',
          },
        },
        {
          move: 'Qc1',
          text: {
            en: 'The queen has moved, but it still stands on the first rank between the rooks.',
            ru: 'Ферзь сделал ход, но по-прежнему стоит на первой горизонтали между ладьями.',
            kk: 'Уәзір жүрді, бірақ ол әлі де бірінші көлденең жолда, екі тураның арасында тұр.',
          },
        },
      ],
      hint: {
        en: 'Which piece stands on the first rank between the rooks? Move it off that rank.',
        ru: 'Какая фигура стоит на первой горизонтали между ладьями? Уведите её с этой горизонтали.',
        kk: 'Бірінші көлденең жолда екі тураның арасында қай тас тұр? Оны бұл көлденең жолдан әкетіңіз.',
      },
      success: {
        en: 'The queen has left the first rank and the rooks defend each other: development is complete, and a rook is ready to take any file that opens.',
        ru: 'Ферзь ушёл с первой горизонтали, и ладьи защищают друг друга: развитие закончено, и ладья готова занять любую вертикаль, которая откроется.',
        kk: 'Уәзір бірінші көлденең жолдан кетті, енді туралар бірін-бірі қорғайды. Тастар түгел өрістеді, тура ашылған кез келген тік жолды иеленуге дайын.',
      },
    },
    {
      type: 'move',
      // After 1. e4 e5 2. Nf3 Nc6 3. d4 exd4 4. Bb5 Qe7 5. O-O Qxe4 6. Nbd2 Qf4 7. Ne4 Qxe4:
      // the queen took a pawn and a knight, the other pawn fell on d4. White starts a
      // knight and two pawns down, so that only the pin puts things right.
      board: { fen: 'r1b1kbnr/pppp1ppp/2n5/1B6/3pq3/5N2/PPP2PPP/R1BQ1RK1 w kq - 0 8' },
      prompt: {
        en: 'The black queen went out alone and captured a pawn and a knight. White to move: find the best move.',
        ru: 'Чёрный ферзь в одиночку отправился за добычей и взял пешку и коня. Ход белых: найдите лучший.',
        kk: 'Қара уәзір олжа іздеп жалғыз кетіп, бір сарбаз бен бір атты алды. Ақтар жүреді: үздік жүрісті табыңыз.',
      },
      accept: ['Re1'],
      wrong: [
        {
          move: 'Bd3',
          text: {
            en: 'The bishop attacks the queen, but the queen moves away, for example to d5, and Black keeps what it has won.',
            ru: 'Слон напал на ферзя, но тот уйдёт, например на d5, и чёрные сохранят всю добычу.',
            kk: 'Піл уәзірге шабуыл жасады, бірақ уәзір кетіп қалады, мысалы, d5 шаршысына, ал қаралар бүкіл олжасын сақтап қалады.',
          },
        },
        {
          move: 'Ng5',
          text: {
            en: 'The knight attacks the queen, but the queen moves away and Black keeps what it has won.',
            ru: 'Конь напал на ферзя, но тот уйдёт, и чёрные сохранят всю добычу.',
            kk: 'Ат уәзірге шабуыл жасады, бірақ уәзір кетіп қалады да, қаралар бүкіл олжасын сақтап қалады.',
          },
        },
      ],
      hint: {
        en: 'The black king has not castled. Which line does it share with the queen?',
        ru: 'Чёрный король не рокировался. На какой линии он стоит вместе с ферзём?',
        kk: 'Қара патша рокировка жасаған жоқ. Ол уәзірімен бірге қай сызықта тұр?',
      },
      success: {
        en: 'The rook pins the queen to the king, so Black can only give the queen up for the rook: White has brought out pieces and castled, while the black king is still in the centre.',
        ru: 'Ладья связала ферзя, за которым стоит король, и чёрным остаётся только отдать ферзя за ладью: белые выводили фигуры и рокировались, а чёрный король застрял в центре.',
        kk: 'Тура уәзірді байлады, оның артында патша тұр: қараларға уәзірін тураға беруден басқа амал жоқ. Ақтар тастарын шығарып, рокировка жасады, ал қара патша орталықта қалып қойды.',
      },
    },
  ],
};
