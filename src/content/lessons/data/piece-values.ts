import type { Lesson } from '../schema';

// What the pieces are worth, and how to count a capture before making it.
//
// Its shape: the values (step 1) and two quick uses of them (2 and 3); what a trade is
// and how to count one (4), practised from White's side and from the side of the piece
// that is attacked (5 to 9); and a last position with four captures, of which only one
// wins points (10).
//
// Every trade in this lesson is two moves long: a piece takes, and it is taken back.
// Counting several attackers and defenders on one square is left to the lesson on
// hanging pieces.
export const lesson: Lesson = {
  id: 'piece-values',
  title: {
    en: 'Piece values and fair trades',
    ru: 'Ценность фигур и размены',
    kk: 'Тастардың құны және айырбас',
  },
  summary: {
    en: 'Each piece is worth a number of points. Before you capture, count what you get and what you give.',
    ru: 'Ценность фигур и пешек считают в очках. Перед взятием сравните, что вы получаете и что отдаёте.',
    kk: 'Әр тастың құны ұпаймен өлшенеді. Тас алар алдында не алып, не беретініңізді есептеңіз.',
  },
  steps: [
    {
      type: 'explain',
      title: {
        en: 'What the pieces are worth',
        ru: 'Сколько стоят фигуры',
        kk: 'Тастар неше ұпай тұрады',
      },
      text: {
        en: `Some pieces are stronger than others. To compare them, players count in points: the **value** of a piece is the number of points it is worth.

The pawn is the measure: it is worth 1 point. A knight is worth 3 points, a bishop 3 as well, a rook 5 and a queen 9. On the board they stand in this order, from left to right.

The king, at the end of the row, has no price: if it is checkmated, the game is lost, so it is never given up for anything.`,
        ru: `Одни фигуры сильнее, другие слабее. Чтобы их сравнивать, шахматисты считают очки. **Ценность** фигуры или пешки — это число очков, которое она стоит.

Меркой служит пешка: она стоит 1 очко. Конь стоит 3 очка, слон — тоже 3, ладья — 5, ферзь — 9. На доске они стоят в этом порядке, слева направо.

У короля, последнего в этом ряду, цены нет: если ему поставили мат, партия проиграна, поэтому короля не отдают ни за что.`,
        kk: `Тастардың біреуі күштірек, біреуі әлсіздеу. Оларды салыстыру үшін шахматшылар ұпай санайды. Тастың **құны** — оның неше ұпай тұратыны.

Өлшем — сарбаз: ол 1 ұпай тұрады. Ат 3 ұпай, піл де 3 ұпай, тура 5 ұпай, уәзір 9 ұпай тұрады. Тақтада олар солдан оңға қарай осы ретпен тұр.

Ең шетте тұрған патшаға баға жетпейді: оған мат қойылса, партияда жеңілесіз. Сондықтан оны ештеңеге айырбастамайды.`,
      },
      board: { fen: '8/8/8/8/1PNBRQK1/8/8/8' },
    },
    {
      type: 'select',
      // Four pieces the queen could take for nothing: none of them defends another, and
      // none attacks the queen.
      board: { fen: '8/1r6/6p1/8/n3Q2b/8/8/8' },
      prompt: {
        en: 'The white queen attacks a rook, a bishop, a knight and a pawn at once, and none of them is defended. Select the one that is worth the most.',
        ru: 'Белый ферзь напал сразу на ладью, слона, коня и пешку, и все они без защиты. Отметьте то, что ценнее всего.',
        kk: 'Ақ уәзір тураға, пілге, атқа және сарбазға бірден шабуыл жасап тұр. Олардың бәрі қорғаусыз. Ең құндысын белгілеңіз.',
      },
      answer: ['b7'],
      hint: {
        en: 'Remember the values: a pawn is 1, a knight and a bishop are 3 each, a rook is 5.',
        ru: 'Вспомните ценность: пешка — 1, конь и слон — по 3, ладья — 5.',
        kk: 'Тастардың құнын еске түсіріңіз: сарбаз — 1, ат пен піл — әрқайсысы 3, тура — 5.',
      },
      success: {
        en: 'The rook is worth 5 points, more than the bishop (3), the knight (3) or the pawn (1), so it is the best of the four to capture.',
        ru: 'Ладья стоит 5 очков — больше, чем слон (3), конь (3) или пешка (1), поэтому взять её выгоднее всего.',
        kk: 'Тура 5 ұпай тұрады. Бұл пілден де (3), аттан да (3), сарбаздан да (1) көп, сондықтан төртеуінің ішінен тураны алған ең тиімді.',
      },
    },
    {
      type: 'choice',
      board: { fen: '8/8/8/8/1R3BN1/8/8/8' },
      prompt: {
        en: 'Which is worth more: a rook, or a bishop and a knight together?',
        ru: 'Что ценнее: ладья или слон вместе с конём?',
        kk: 'Қайсысы құндырақ: тура ма, әлде піл мен ат екеуі бірге ме?',
      },
      options: [
        { en: 'The rook', ru: 'Ладья', kk: 'Тура' },
        { en: 'The bishop and the knight', ru: 'Слон и конь', kk: 'Піл мен ат' },
        { en: 'They are worth the same', ru: 'Они стоят одинаково', kk: 'Құны бірдей' },
      ],
      answer: 1,
      explain: {
        en: 'The bishop and the knight: 3 + 3 = 6 points, and the rook is worth 5. Values add up: two weaker pieces together can be worth more than one stronger piece.',
        ru: 'Слон и конь: 3 + 3 = 6 очков, а ладья стоит 5. Ценность складывается: две фигуры послабее вместе могут стоить больше, чем одна сильная.',
        kk: 'Піл мен ат: 3 + 3 = 6 ұпай, ал тура 5 ұпай тұрады. Тастардың құны қосылады: әлсіздеу екі тастың құны бірге күшті бір тастан артық болуы мүмкін.',
      },
    },
    {
      type: 'explain',
      title: { en: 'Trades', ru: 'Размен', kk: 'Айырбас' },
      text: {
        en: `When you capture a defended piece, your opponent can capture your piece in return. Such a swap is called a **trade**.

Before every capture, count: what do I get, and what do I give? Here the bishop captures the knight and the pawn captures the bishop. White gets 3 points and gives 3. That is an equal trade: nobody gains.

If you get more than you give, the trade is usually good for you. If you give more than you get, it is usually bad.`,
        ru: `Если вы берёте защищённую фигуру или пешку, соперник может взять в ответ. Такой обмен называется **разменом**.

Перед каждым взятием считайте: что я получаю и что отдаю? Здесь слон берёт коня, а пешка берёт слона. Белые получают 3 очка и отдают 3. Это равноценный размен: никто ничего не выиграл.

Если вы получаете больше, чем отдаёте, размен обычно выгоден. Если отдаёте больше, чем получаете, — обычно невыгоден.`,
        kk: `Қорғалған тасты алсаңыз, қарсылас жауап ретінде сіздің тасыңызды ала алады. Мұны **айырбас** дейді.

Тас алар алдында әрдайым есептеңіз: не аламын, не беремін? Мұнда піл атты алады, ал сарбаз пілді алады. Ақтар 3 ұпай алып, 3 ұпай береді. Бұл — тең айырбас: ешкім ұтқан жоқ.

Бергеніңізден алғаныңыз көп болса, айырбас әдетте тиімді. Алғаныңыздан бергеніңіз көп болса, әдетте тиімсіз.`,
      },
      board: {
        fen: '8/8/3p4/4n3/8/8/1B6/8',
        arrows: [
          ['b2', 'e5'],
          ['d6', 'e5'],
        ],
      },
    },
    {
      type: 'choice',
      board: {
        fen: '8/8/7p/6n1/8/8/6R1/8',
        arrows: [
          ['g2', 'g5'],
          ['h6', 'g5'],
        ],
      },
      prompt: {
        en: 'The white rook captures the knight, and the black pawn captures the rook. Count the points. What kind of trade is this for White?',
        ru: 'Белая ладья берёт коня, а чёрная пешка берёт ладью. Подсчитайте очки. Какой это размен для белых?',
        kk: 'Ақ тура атты алады, қара сарбаз тураны алады. Ұпайын санаңыз. Бұл айырбас ақтар үшін қандай?',
      },
      options: [
        { en: 'A good trade', ru: 'Выгодный', kk: 'Тиімді айырбас' },
        { en: 'An equal trade', ru: 'Равноценный', kk: 'Тең айырбас' },
        { en: 'A bad trade', ru: 'Невыгодный', kk: 'Тиімсіз айырбас' },
      ],
      answer: 2,
      explain: {
        en: 'A bad trade. White gets a knight, 3 points, and gives a rook, 5 points: White is 2 points worse off than before.',
        ru: 'Невыгодный. Белые получают коня — 3 очка, а отдают ладью — 5 очков: они потеряли 2 очка.',
        kk: 'Тиімсіз айырбас. Ақтар атты алып, 3 ұпай табады, бірақ тураны беріп, 5 ұпайдан айырылады. Сонда 2 ұпай жоғалтады.',
      },
    },
    {
      type: 'select',
      // Three captures, each of a piece with one attacker and one defender, a pawn: a good
      // trade, an equal one and a bad one. The knights attack each other, so White's is
      // defended by a pawn as well.
      board: { fen: '7k/1p6/2r1p3/2p2n2/1b6/6N1/6BP/1R4K1' },
      prompt: {
        en: 'White can capture three black pieces. Each of them is defended by a pawn. Select every piece that White can capture without losing points.',
        ru: 'Белые могут взять три чёрные фигуры. Каждую из них защищает пешка. Отметьте все фигуры, которые можно взять, не теряя очков.',
        kk: 'Ақтар үш қара тасты ала алады. Олардың әрқайсысын сарбаз қорғап тұр. Ұпай жоғалтпай алуға болатын тастардың бәрін белгілеңіз.',
      },
      answer: ['c6', 'f5'],
      hint: {
        en: 'The piece that captures will be captured in return. Compare it with the piece it captures.',
        ru: 'Когда белая фигура возьмёт чёрную, её саму возьмут в ответ. Сравните, сколько стоят эти две фигуры.',
        kk: 'Ақ тас қара тасты алған соң, оның өзін де алады. Осы екі тастың құнын салыстырыңыз.',
      },
      success: {
        en: 'The bishop captures a rook, 5 points for 3, and the knight makes an equal trade, 3 for 3. But on b4 White would give a rook, 5 points, for a bishop worth 3.',
        ru: 'Слон берёт ладью — 5 очков за 3, конь берёт коня — размен равноценный, 3 за 3, а вот за слона на b4, который стоит 3 очка, пришлось бы отдать ладью, то есть 5.',
        kk: 'Піл тураны алса, 3 ұпай беріп, 5 ұпай аласыз. Ат атты алса, айырбас тең: 3 ұпайға 3 ұпай. Ал b4 пілі небәрі 3 ұпай тұрады, ол үшін 5 ұпайлық тураны берер едіңіз.',
      },
    },
    {
      type: 'move',
      // Black is two points up before the capture and level after it. The other capture,
      // of the pawn on c7, loses a rook for it.
      board: { fen: '2r3k1/2p2ppp/4r3/8/3N4/8/P4PPP/2R3K1 w - - 0 1' },
      prompt: {
        en: 'You play White. Find the good trade.',
        ru: 'Вы играете белыми. Найдите выгодный размен.',
        kk: 'Сіз ақ таспен ойнайсыз. Тиімді айырбасты табыңыз.',
      },
      accept: ['Nxe6'],
      wrong: [
        {
          move: 'Rxc7',
          text: {
            en: 'The pawn is defended by the rook on c8, so you would give a rook, 5 points, for a pawn, 1 point.',
            ru: 'Пешку защищает ладья на c8, и вы отдадите ладью — 5 очков — за пешку, а это 1 очко.',
            kk: 'Бұл сарбазды c8 турасы қорғап тұр: 1 ұпайлық сарбаз үшін 5 ұпайлық тураны бересіз.',
          },
        },
      ],
      hint: {
        en: 'One black piece is attacked by a white piece that is worth less than it.',
        ru: 'На одну из чёрных фигур напала белая фигура, которая стоит меньше.',
        kk: 'Қара тастардың біріне өзінен арзан ақ тас шабуыл жасап тұр.',
      },
      success: {
        en: 'The knight captured the rook, and even when the pawn captures the knight, you have won 5 points for 3.',
        ru: 'Конь взял ладью, и даже если пешка возьмёт его в ответ, вы отдадите 3 очка, а получите 5.',
        kk: 'Ат тураны алды. Енді сарбаз атты алса да, сіз 3 ұпай беріп, 5 ұпай аласыз.',
      },
    },
    {
      type: 'choice',
      board: { fen: '1b6/8/8/4R3/3P4/8/8/8', arrows: [['b8', 'e5']] },
      prompt: {
        en: 'The black bishop attacks the white rook, and a white pawn defends the rook. It is White to move. What should White do?',
        ru: 'Чёрный слон напал на белую ладью. Ладью защищает пешка. Ход белых. Как им поступить?',
        kk: 'Қара піл ақ тураны шабуылдап тұр, ал тураны ақ сарбаз қорғап тұр. Ақтар жүреді. Олар не істеуі керек?',
      },
      options: [
        {
          en: 'Leave the rook: it is defended',
          ru: 'Оставить ладью на месте: она защищена',
          kk: 'Тураны орнында қалдыру: ол қорғалған',
        },
        {
          en: 'Move the rook away',
          ru: 'Увести ладью из-под боя',
          kk: 'Тураны шабуылдан әкету',
        },
        {
          en: 'Defend the rook with one more piece',
          ru: 'Защитить ладью ещё одной фигурой',
          kk: 'Тураны тағы бір таспен қорғау',
        },
      ],
      answer: 1,
      explain: {
        en: 'Move the rook away. If the bishop captures the rook and the pawn captures the bishop, White gets 3 points and gives 5. A defence does not help when the attacker is worth less than the piece it attacks.',
        ru: 'Увести ладью. Если слон возьмёт ладью, а пешка возьмёт слона, белые получат 3 очка, а отдадут 5. Защита не спасает, когда нападающая фигура дешевле той, на которую она напала.',
        kk: 'Тураны әкету керек. Піл тураны, сарбаз пілді алса, ақтар 3 ұпай алып, 5 ұпай береді. Шабуылдап тұрған тас сіздің тасыңыздан арзан болса, қорғаныс құтқара алмайды.',
      },
    },
    {
      type: 'move',
      // The knight has two attackers, the queen and a pawn, and is defended by pawns.
      // Black is two points up before the capture and level after it.
      board: { fen: '6k1/4qppp/2p1p3/3n4/4P3/8/PP3PPP/3Q2K1 w - - 0 1' },
      prompt: {
        en: 'The knight on d5 is defended, and you can capture it in two ways. Capture it so that you win points.',
        ru: 'Конь на d5 защищён, а взять его можно двумя способами. Возьмите его так, чтобы выиграть очки.',
        kk: 'Қара ат d5 шаршысында тұр, ол қорғалған. Атты екі түрлі алуға болады. Ұпай ұтатындай етіп алыңыз.',
      },
      accept: ['exd5'],
      wrong: [
        {
          move: 'Qxd5',
          text: {
            en: 'The knight was defended by pawns: one of them captures your queen, and you have given 9 points for 3.',
            ru: 'Коня защищали пешки: одна из них возьмёт ферзя, и вы отдадите 9 очков за 3.',
            kk: 'Атты сарбаздар қорғап тұрған: олардың бірі уәзіріңізді алады да, сіз 3 ұпай үшін 9 ұпай бересіз.',
          },
        },
      ],
      hint: {
        en: 'Whatever captures the knight will be captured in return. Which of your two attackers is worth less?',
        ru: 'То, чем вы возьмёте коня, возьмут в ответ. Какое из двух взятий обойдётся дешевле?',
        kk: 'Атты қай тасыңызбен алсаңыз да, қарсылас оны алып қояды. Шабуылдап тұрған екі тасыңыздың қайсысы арзан?',
      },
      success: {
        en: 'The pawn was your cheapest attacker: when a black pawn captures it in return, you have won 3 points for 1.',
        ru: 'Взять пешкой дешевле: когда чёрная пешка возьмёт её в ответ, вы отдадите 1 очко, а получите 3.',
        kk: 'Ең арзан тасыңыз сарбаз еді: қара сарбаз оны алса, сіз 1 ұпай беріп, 3 ұпай аласыз.',
      },
    },
    {
      type: 'move',
      // Four captures, and three of them take a defended piece with a dearer one. Black is
      // a knight up before the right capture and level after it.
      board: { fen: '5qk1/2p2ppp/1p1br3/7n/8/1Q3B1P/PP3PP1/3R2K1 w - - 0 1' },
      prompt: {
        en: 'You play White. Find the best capture.',
        ru: 'Вы играете белыми. Найдите лучшее взятие.',
        kk: 'Сіз ақ таспен ойнайсыз. Тас алатын ең тиімді жүрісті табыңыз.',
      },
      accept: ['Bxh5'],
      wrong: [
        {
          move: 'Qxe6',
          text: {
            en: 'The rook is defended by the pawn on f7, which captures your queen: you give 9 points for 5.',
            ru: 'Ладью защищает пешка на f7: она возьмёт ферзя, и вы отдадите 9 очков за 5.',
            kk: 'Тураны f7 сарбазы қорғап тұр: ол уәзіріңізді алады да, сіз 5 ұпай үшін 9 ұпай бересіз.',
          },
        },
        {
          move: 'Rxd6',
          text: {
            en: 'The bishop is defended, so you give a rook, 5 points, for a bishop, 3 points.',
            ru: 'Слон защищён, и вы отдаёте ладью — 5 очков — за слона, а он стоит 3.',
            kk: 'Піл қорғалған: 3 ұпайлық піл үшін 5 ұпайлық тураны бересіз.',
          },
        },
        {
          move: 'Qxb6',
          text: {
            en: 'The pawn on c7 defends this pawn, so you give your queen, 9 points, for 1 point.',
            ru: 'Эту пешку защищает пешка на c7, и вы отдаёте ферзя — 9 очков — за 1 очко.',
            kk: 'Бұл сарбазды c7 сарбазы қорғап тұр: 1 ұпай үшін 9 ұпайлық уәзірді бересіз.',
          },
        },
      ],
      hint: {
        en: 'For each capture, ask: is that piece defended? If it is, count what you get and what you give.',
        ru: 'О каждом взятии спросите себя: защищена ли эта фигура или пешка? Если да, подсчитайте, что вы получаете и что отдаёте.',
        kk: 'Әр тасты алар алдында өзіңізден сұраңыз: ол қорғалған ба? Қорғалған болса, не алып, не беретініңізді есептеңіз.',
      },
      success: {
        en: 'The knight on h5 was undefended, so the bishop won 3 points for nothing, while every other capture would have given more than it got.',
        ru: 'Конь на h5 не был защищён, и слон взял его даром: это 3 очка, а при любом другом взятии вы отдали бы больше, чем получили.',
        kk: 'Қара ат h5 шаршысында қорғаусыз тұрған еді: піл оны тегін алып, 3 ұпай ұтты. Басқа тасты алсаңыз, алғаныңыздан бергеніңіз көп болар еді.',
      },
    },
  ],
};
