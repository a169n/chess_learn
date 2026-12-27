import type { Lesson } from '../schema';

// Four mistakes that lose games in the first ten moves.
//
// Its shape: the scholar's mate, given once and then stopped twice (steps 1 to 4), the
// fool's mate and what it says about the f-pawn (5 to 7), copying the opponent (8 and
// 9), and a last exercise without help: the fool's mate once more, this time behind a
// sacrifice (10).
//
// The pictures of the two famous mates are the usual ones. The exercises stand on
// boards of their own: the same patterns with other moves around them, so that the
// learner has to see the pattern and not the picture.
export const lesson: Lesson = {
  id: 'opening-mistakes',
  title: {
    en: 'Common opening mistakes',
    ru: 'Типичные ошибки в дебюте',
    kk: 'Дебюттегі жиі қателер',
  },
  summary: {
    en: "The scholar's mate and the fool's mate, and how to avoid them. Why not to copy the opponent's moves or push the f-pawn early.",
    ru: 'Детский мат и дурацкий мат: как они получаются и как их избежать. Почему не стоит повторять ходы соперника и рано ходить пешкой f.',
    kk: 'Балалар маты мен ақымақ маты және олардан қалай сақтануға болады. Неге қарсыласты қайталамау және f сарбазымен ерте жүрмеу керек.',
  },
  puzzleTheme: 'opening',
  steps: [
    {
      type: 'explain',
      title: { en: "The scholar's mate", ru: 'Детский мат', kk: 'Балалар маты' },
      text: {
        en: `The **scholar's mate** is a checkmate in four moves, and almost every beginner loses to it once. White moves the e-pawn, then brings the bishop to c4 and the queen to h5. Both pieces aim at f7, the pawn that only the king defends.

If Black misses the threat, the queen captures on f7. The bishop defends the queen, so the king cannot capture it, and the king has no square to go to: checkmate.`,
        ru: `**Детский мат** — это мат в четыре хода, и хоть раз его получает почти каждый начинающий. Белые ходят пешкой e, потом выводят слона на c4 и ферзя на h5. Обе фигуры нацелены на f7 — пешку, которую защищает только король.

Если чёрные не заметят угрозы, ферзь возьмёт на f7. Взять ферзя король не может, потому что его защищает слон, а уйти королю некуда: мат.`,
        kk: `**Балалар маты** — төрт жүрісте қойылатын мат. Жаңадан бастағандардың бәрі дерлік оған бір рет түсіп қалады. Ақтар e сарбазымен жүреді, содан кейін пілін c4 шаршысына, уәзірін h5 шаршысына шығарады. Екеуі де f7 сарбазын көздейді, ал оны тек патша қорғайды.

Қаралар қауіпті байқамаса, уәзір f7 сарбазын алады. Уәзірді піл қорғап тұр, сондықтан патша оны ала алмайды, ал қашатын жері жоқ: мат.`,
      },
      board: {
        fen: 'r1bqkbnr/pppp1ppp/2n5/4p2Q/2B1P3/8/PPPP1PPP/RNB1K1NR',
        arrows: [
          ['h5', 'f7'],
          ['c4', 'f7'],
        ],
        squares: ['f7'],
      },
    },
    {
      type: 'move',
      // After 1. e4 e5 2. Bc4 Nc6 3. Qh5 Bc5: Black develops and overlooks the threat.
      // (The usual picture has 3... Nf6 here.)
      board: { fen: 'r1bqk1nr/pppp1ppp/2n5/2b1p2Q/2B1P3/8/PPPP1PPP/RNB1K1NR w KQkq - 4 4' },
      prompt: {
        en: 'Black has brought out a bishop and has not noticed the threat. Give checkmate.',
        ru: 'Чёрные вывели слона и не заметили угрозы. Поставьте мат.',
        kk: 'Қаралар пілін шығарып, қауіпті байқамай қалды. Мат қойыңыз.',
      },
      accept: ['Qxf7#'],
      anyMate: true,
      wrong: [
        {
          move: 'Bxf7+',
          text: {
            en: 'That is check, but not mate: the king goes to e7 or f8.',
            ru: 'Это шах, но не мат: король уйдёт на e7 или f8.',
            kk: 'Бұл — шах, бірақ мат емес: патша e7 немесе f8 шаршысына кетеді.',
          },
        },
        {
          move: 'Qxe5+',
          text: {
            en: 'That is check, but the knight on c6 captures the queen.',
            ru: 'Это шах, но конь c6 возьмёт ферзя.',
            kk: 'Бұл — шах, бірақ c6 шаршысындағы ат уәзірді алады.',
          },
        },
      ],
      hint: {
        en: 'Two of your pieces attack the same pawn next to the black king.',
        ru: 'Две ваши фигуры нападают на одну и ту же пешку рядом с чёрным королём.',
        kk: 'Екі тасыңыз қара патшаның қасындағы бір сарбазды шабуылдап тұр.',
      },
      success: {
        en: 'The queen and the bishop worked together on f7: the king cannot capture a defended queen, and every other square around it is occupied or attacked.',
        ru: 'Слон защищает ферзя на f7, поэтому взять его король не может, а все поля вокруг короля заняты или находятся под боем.',
        kk: 'Уәзірді f7 шаршысында піл қорғап тұр, сондықтан патша оны ала алмайды, ал айналасындағы басқа шаршылардың бәрін не өз тастары алып тұр, не ақ тастар шабуылдап тұр.',
      },
    },
    {
      type: 'move',
      // The position of the picture, with Black to move. The engine: g6 +0.3, Qe7
      // +0.2, then Qf6 and Nh6 a little behind. Only g6 also attacks the queen. The success
      // text names the knight on c6 on purpose: without it g6 loses a rook to Qxe5+, the
      // trick of step 7.
      board: {
        fen: 'r1bqkbnr/pppp1ppp/2n5/4p2Q/2B1P3/8/PPPP1PPP/RNB1K1NR b KQkq - 3 3',
        orientation: 'black',
      },
      prompt: {
        en: 'You play Black. White threatens mate on f7. Stop the mate with a move that also attacks the white queen.',
        ru: 'Вы играете чёрными. Белые грозят матом на f7. Защититесь от мата так, чтобы заодно напасть на белого ферзя.',
        kk: 'Сіз қара таспен ойнайсыз. Ақтар f7 шаршысында мат қаупін төндіріп тұр. Маттан қорғаныңыз және сол жүріспен ақ уәзірге де шабуыл жасаңыз.',
      },
      accept: ['g6'],
      wrong: [
        {
          move: 'Nf6',
          text: {
            en: 'The knight attacks the queen, but the queen captures on f7, and that is mate.',
            ru: 'Конь напал на ферзя, но ферзь возьмёт на f7, и это мат.',
            kk: 'Ат уәзірге шабуыл жасады, бірақ уәзір f7 сарбазын алады, ал бұл — мат.',
          },
        },
        {
          move: 'Qe7',
          text: {
            en: 'That defends f7 and is a sound move, but it does not attack the queen.',
            ru: 'Пешка f7 защищена, и это неплохой ход, но на белого ферзя он не нападает.',
            kk: 'Бұл жүріс f7 сарбазын қорғайды, өзі де жаман емес, бірақ ақ уәзірге шабуыл жасамайды.',
          },
        },
        {
          move: 'Nh6',
          text: {
            en: 'The knight defends f7, but it does not attack the queen.',
            ru: 'Конь защитил f7, но на ферзя он не нападает.',
            kk: 'Ат f7 сарбазын қорғады, бірақ уәзірге шабуыл жасамайды.',
          },
        },
      ],
      hint: {
        en: "Look at the diagonal from the queen to f7. What can you put in the queen's way?",
        ru: 'Посмотрите на диагональ от ферзя до f7. Чем можно преградить ферзю путь?',
        kk: 'Уәзірден f7 шаршысына баратын диагональға қараңыз. Уәзірдің жолын қай таспен жабуға болады?',
      },
      success: {
        en: "The pawn closes the queen's way to f7 and attacks the queen, so White has to spend another move on it: capturing on e5 loses the queen, because the knight on c6 defends that pawn.",
        ru: 'Пешка перекрыла ферзю дорогу к f7 и напала на него, поэтому белым придётся потратить на ферзя ещё один ход: брать пешку e5 нельзя, её защищает конь c6.',
        kk: 'Сарбаз уәзірдің f7 шаршысына баратын жолын жауып, оның өзіне шабуыл жасады. Ақтар уәзіріне тағы бір жүріс жұмсайды: онымен e5 сарбазын алуға болмайды, оны c6 шаршысындағы ат қорғап тұр.',
      },
    },
    {
      type: 'move',
      // The same game after 3... g6 4. Qf3. The engine: Nf6 +0.2, with Qe7, f5, Nh6 and
      // Qf6 close behind. Only Nf6 closes the line with a knight.
      board: {
        fen: 'r1bqkbnr/pppp1p1p/2n3p1/4p3/2B1P3/5Q2/PPPP1PPP/RNB1K1NR b KQkq - 1 4',
        orientation: 'black',
      },
      prompt: {
        en: 'The queen has gone back to f3 and threatens mate on f7 again. Close its line with a knight.',
        ru: 'Ферзь отступил на f3 и опять грозит матом на f7. Перекройте ему линию конём.',
        kk: 'Уәзір f3 шаршысына шегініп, f7 шаршысында тағы да мат қаупін төндіріп тұр. Оның жолын атпен жабыңыз.',
      },
      accept: ['Nf6'],
      wrong: [
        {
          move: 'Nd4',
          text: {
            en: 'The knight attacks the queen, but the queen captures on f7, and that is mate.',
            ru: 'Конь напал на ферзя, но ферзь возьмёт на f7, и это мат.',
            kk: 'Ат уәзірге шабуыл жасады, бірақ уәзір f7 сарбазын алады, ал бұл — мат.',
          },
        },
        {
          move: 'Nh6',
          text: {
            en: 'The knight defends f7, but it does not close the line of the queen.',
            ru: 'Конь защитил f7, но линию ферзю не перекрыл.',
            kk: 'Ат f7 сарбазын қорғады, бірақ уәзірдің жолын жапқан жоқ.',
          },
        },
      ],
      hint: {
        en: 'Which knight can step onto the f-file, between the queen and the pawn?',
        ru: 'Какой конь может встать на вертикаль f между ферзём и пешкой?',
        kk: 'Қай ат f тік жолына, уәзір мен сарбаздың арасына тұра алады?',
      },
      success: {
        en: 'The knight closes the f-file and comes into the game, while the white queen has made two moves and won nothing.',
        ru: 'Конь перекрыл вертикаль f и вступил в игру, а белый ферзь сделал два хода и ничего не добился.',
        kk: 'Ат f тік жолын жауып, ойынға қосылды, ал ақ уәзір екі жүріс жасап, ештеңе ұтпады.',
      },
    },
    {
      type: 'explain',
      title: { en: "The fool's mate", ru: 'Дурацкий мат', kk: 'Ақымақ маты' },
      text: {
        en: `The quickest checkmate of all takes two moves: the **fool's mate**. White has moved the f-pawn and the g-pawn, and the black queen goes to h4: check. White cannot block the check or capture the queen, and the king has no square to go to. Checkmate.

The f-pawn is to blame. It stands next to the king, and its move opens a diagonal straight to the king. In the opening, leave it where it is.`,
        ru: `Самый быстрый мат ставится в два хода — это **дурацкий мат**. Белые пошли пешками f и g, и чёрный ферзь идёт на h4: шах. Закрыться от шаха белым нечем, взять ферзя нечем, уйти королю некуда. Мат.

Виновата пешка f. Она стоит рядом с королём, и её ход открывает диагональ прямо к нему. В дебюте оставьте эту пешку на месте.`,
        kk: `Ең жылдам мат екі жүрісте қойылады: бұл — **ақымақ маты**. Ақтар f және g сарбаздарымен жүрді, енді қара уәзір h4 шаршысына барады: шах. Ақтар патшасын қалқалай да, уәзірді ала да алмайды, ал патшаның қашатын жері жоқ. Мат.

Кінәлі — f сарбазы. Ол патшаның қасында тұрады, ал жүрсе, патшаға баратын диагональ ашылып қалады. Дебютте бұл сарбаз орнында тұра берсін.`,
      },
      board: {
        fen: 'rnbqkbnr/pppp1ppp/8/4p3/6P1/5P2/PPPPP2P/RNBQKBNR',
        arrows: [['d8', 'h4']],
        squares: ['e1'],
      },
    },
    {
      type: 'move',
      // After 1. e4 g5 2. Nc3 f6: the same mistake by Black, with other moves around it.
      board: { fen: 'rnbqkbnr/ppppp2p/5p2/6p1/4P3/2N5/PPPP1PPP/R1BQKBNR w KQkq - 0 3' },
      prompt: {
        en: 'This time Black has moved the f-pawn and the g-pawn. Punish the mistake.',
        ru: 'На этот раз пешками f и g пошли чёрные. Накажите их за ошибку.',
        kk: 'Бұл жолы f және g сарбаздарымен қаралар жүрді. Олардың қатесін пайдаланыңыз.',
      },
      accept: ['Qh5#'],
      anyMate: true,
      wrong: [
        {
          move: 'Qg4',
          text: {
            en: 'The queen is out, but it does not give check.',
            ru: 'Ферзь вышел, но шаха не объявил.',
            kk: 'Уәзір шықты, бірақ шах берген жоқ.',
          },
        },
        {
          move: 'Qf3',
          text: {
            en: 'The queen is out, but it does not give check.',
            ru: 'Ферзь вышел, но шаха не объявил.',
            kk: 'Уәзір шықты, бірақ шах берген жоқ.',
          },
        },
      ],
      hint: {
        en: 'Which diagonal to the black king did the f-pawn open?',
        ru: 'Какую диагональ к чёрному королю открыла пешка f?',
        kk: 'Қаралардың f сарбазы жүргенде, патшасына баратын қай диагональ ашылды?',
      },
      success: {
        en: "The queen gives check along the open diagonal, and Black cannot block it, capture the queen or move the king: the fool's mate with the colours reversed.",
        ru: 'Ферзь объявил шах по открытой диагонали, а чёрные не могут ни закрыться, ни взять ферзя, ни уйти королём: это дурацкий мат, только поставили его белые.',
        kk: 'Уәзір ашылған диагональмен шах берді, ал қаралар патшасын қалқалай да, уәзірді ала да, қашып кете де алмайды. Бұл — сол ақымақ маты, тек оны ақтар қойды.',
      },
    },
    {
      type: 'line',
      // After 1. e4 e5 2. Nf3 f6 3. Bc4 a6 4. Nxe5 fxe5: White has given a knight for a
      // pawn. The engine plays both replies itself (5... Ke7 would be mate at once, by
      // Qxe5) and finds nothing near any of White's three moves; White ends a rook and
      // two pawns up for the knight.
      board: { fen: 'rnbqkbnr/1ppp2pp/p7/4p3/2B1P3/8/PPPP1PPP/RNBQK2R w KQkq - 0 5' },
      prompt: {
        en: 'Black defended the pawn on e5 with the f-pawn, and you gave up a knight to lure the f-pawn away. Now the diagonal to the black king is open. Win a rook.',
        ru: 'Чёрные защитили пешку e5 ходом f6, и вы отдали коня, чтобы увести пешку с f6. Теперь диагональ к чёрному королю открыта. Выиграйте ладью.',
        kk: 'Қаралар e5 сарбазын f6 жүрісімен қорғады, ал сіз f сарбазын алдап тарту үшін атты құрбан еттіңіз. Енді қара патшаға баратын диагональ ашық. Тураны ұтыңыз.',
      },
      moves: ['Qh5+', 'g6', 'Qxe5+', 'Qe7', 'Qxh8'],
      hint: {
        en: 'Start with a check on the open diagonal. Then look for a check that attacks a second piece.',
        ru: 'Начните с шаха по открытой диагонали. Потом найдите шах, при котором под боем окажется ещё одна фигура.',
        kk: 'Ашық диагональмен шах беруден бастаңыз. Содан кейін тағы бір тасқа шабуыл жасайтын шах іздеңіз.',
      },
      success: {
        en: 'To block the check, Black had to move the g-pawn, and that opened the long diagonal: from e5 the queen gave check and attacked the rook in the corner at the same time.',
        ru: 'Чтобы закрыться от шаха, чёрным пришлось пойти пешкой g, и открылась большая диагональ: с e5 ферзь объявил шах и заодно напал на ладью в углу.',
        kk: 'Патшасын қалқалау үшін қаралар g сарбазымен жүруге мәжбүр болды, сөйтіп ұзын диагональ ашылды: уәзір e5 шаршысынан шах беріп, бұрыштағы тураға да шабуыл жасады.',
      },
    },
    {
      type: 'explain',
      title: {
        en: 'Copying the opponent',
        ru: 'Повторение ходов соперника',
        kk: 'Қарсыластың жүрісін қайталау',
      },
      text: {
        en: `Some players copy every move of the opponent: what is good for White must be good for Black too. But White moves first, so in a mirror position White is also the first to capture or to give check, and such a move often cannot be copied.

Here Black has copied three moves. White now captures the pawn on d4 with the queen. See what happens if Black copies that move as well.`,
        ru: `Некоторые повторяют каждый ход соперника: раз ход хорош для белых, значит, хорош и для чёрных. Но белые ходят первыми, поэтому в зеркальной позиции они первыми берут или объявляют шах, а повторить такой ход часто нельзя.

Здесь чёрные повторили три хода. Сейчас белые возьмут ферзём пешку d4. Посмотрите, что будет, если чёрные повторят и этот ход.`,
        kk: `Кейбір ойыншылар қарсыластың әр жүрісін қайталайды: ақтарға жақсы жүріс қараларға да жақсы деп ойлайды. Бірақ ақтар бірінші жүреді. Сондықтан екі жақтың тастары айнадағыдай бірдей тұрса, тасты да бірінші ақтар алады, шахты да бірінші ақтар береді, ал мұндай жүрісті көбіне қайталау мүмкін емес.

Мұнда қаралар үш жүрісті қайталады. Енді ақтар d4 сарбазын уәзірмен алады. Қаралар бұл жүрісті де қайталаса не болатынын қараңыз.`,
      },
      board: {
        fen: 'rnbqkbnr/pp2pppp/8/3P4/3p4/8/PP2PPPP/RNBQKBNR',
        arrows: [['d1', 'd4']],
      },
    },
    {
      type: 'move',
      // After 1. d4 d5 2. c4 c5 3. cxd5 cxd4 4. Qxd4 Qxd5: a mirror with White to move.
      // The engine: Qxd5 wins the queen, nothing else is worth more than a third of a pawn.
      board: { fen: 'rnb1kbnr/pp2pppp/8/3q4/3Q4/8/PP2PPPP/RNB1KBNR w KQkq - 0 5' },
      prompt: {
        en: 'Black has copied once more and captured on d5 with the queen. Show why copying fails.',
        ru: 'Чёрные снова повторили ход и взяли ферзём на d5. Покажите, почему повторять этот ход было нельзя.',
        kk: 'Қаралар жүрісті тағы да қайталап, d5 сарбазын уәзірмен алды. Бұл жүрісті неге қайталауға болмайтынын көрсетіңіз.',
      },
      accept: ['Qxd5'],
      wrong: [
        {
          move: 'Nc3',
          text: {
            en: "The knight attacks the queen, but now it is Black's move, and Black captures your queen first.",
            ru: 'Конь напал на ферзя, но теперь ход чёрных, и они первыми возьмут вашего ферзя.',
            kk: 'Ат уәзірге шабуыл жасады, бірақ енді қаралар жүреді, сондықтан сіздің уәзіріңізді олар бірінші алады.',
          },
        },
        {
          move: 'Qxg7',
          text: {
            en: 'You win a pawn, but the bishop on f8 captures your queen.',
            ru: 'Вы выиграли пешку, но слон f8 возьмёт вашего ферзя.',
            kk: 'Бір сарбаз ұттыңыз, бірақ f8 пілі уәзіріңізді алады.',
          },
        },
        {
          move: 'Qa4+',
          text: {
            en: 'That is check, but you could have captured the black queen for nothing.',
            ru: 'Это шах, но чёрного ферзя можно было взять даром.',
            kk: 'Бұл — шах, бірақ қара уәзірді тегін алуға болатын еді.',
          },
        },
      ],
      hint: {
        en: 'The two queens attack each other, and it is your move.',
        ru: 'Ферзи нападают друг на друга, а ход ваш.',
        kk: 'Екі уәзір бір-біріне шабуыл жасап тұр, ал қазір сіз жүресіз.',
      },
      success: {
        en: "The queens attacked each other and it was White's move, so White captured first, and Black has no queen left to copy with.",
        ru: 'Ферзи нападали друг на друга, а ход был за белыми: они взяли первыми, и повторить этот ход чёрным уже нечем.',
        kk: 'Уәзірлер бір-біріне шабуыл жасап тұрды, ал кезек ақтарда еді: олар бірінші алды, ал қараларда бұл жүрісті қайталайтын уәзір қалмады.',
      },
    },
    {
      type: 'line',
      // After 1. d4 b6 2. c4 Bb7 3. Nc3 f6 4. e3 g6 5. Bd3 Nc6 6. Qc2 a6. The queen
      // stands behind the bishop, so only the bishop can take on g6 first, and hxg6 is
      // Black's only legal reply.
      board: { fen: 'r2qkbnr/1bppp2p/ppn2pp1/8/2PP4/2NBP3/PPQ2PPP/R1B1K1NR w KQkq - 0 7' },
      prompt: {
        en: 'White to move. Give checkmate in two moves.',
        ru: 'Ход белых. Поставьте мат в два хода.',
        kk: 'Ақтар жүреді. Екі жүрісте мат қойыңыз.',
      },
      moves: ['Bxg6+', 'hxg6', 'Qxg6#'],
      hint: {
        en: 'The f-pawn and the g-pawn have both moved. Which diagonal leads to the black king?',
        ru: 'Пешки f и g уже сделали ход. Какая диагональ ведёт к чёрному королю?',
        kk: 'Қаралардың f және g сарбаздары жүріп қойған. Қара патшаға қай диагональ апарады?',
      },
      success: {
        en: 'White gave up the bishop on g6, and the queen gave checkmate on the same square: with the f-pawn and the g-pawn moved, nothing could shield the king on this diagonal.',
        ru: 'Белые отдали слона на g6, и на том же поле ферзь поставил мат: после ходов пешками f и g прикрыть короля на этой диагонали было нечем.',
        kk: 'Ақтар пілін g6 шаршысында құрбан етті де, сол шаршыда уәзір мат қойды: f және g сарбаздары жүріп қойғандықтан, бұл диагональда патшаны қалқалайтын ештеңе қалмады.',
      },
    },
  ],
};
