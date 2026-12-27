import type { Lesson } from '../schema';

// How moves are written and read. The one lesson of Level 0 whose texts write moves in
// notation: the English text with K, Q, R, B, N and x, the Russian text with Кр, Ф, Л, С,
// К and a colon, as the writing guide asks.
//
// Its shape: a piece and its square (steps 1 and 2); captures, check and mate (3 to 5);
// castling (6) and promotion (7), each told in its prompt and played at once; the file
// that tells two rooks apart, as a question (8); move numbers and what the site's own
// move lists look like (9); and a record of three moves to play through (10). Five
// exercises read a move and play it, two ask how a move is written.
//
// The exercises that say "play this move" have one answer by their nature. The engine
// report lists other good moves for them; none of those is the move that is written. The
// positions are chosen so that the written move is a good one all the same.
export const lesson: Lesson = {
  id: 'notation',
  title: { en: 'Reading and writing moves', ru: 'Запись ходов', kk: 'Жүрістерді жазу' },
  summary: {
    en: 'A move is written in a few signs: a letter for the piece and the square it goes to. Learn to read a whole game.',
    ru: 'Ход записывают несколькими знаками: буква фигуры и поле, на которое она идёт. Научитесь читать целую партию.',
    kk: 'Жүріс бірнеше таңбамен жазылады: тастың әрпі және ол баратын шаршы. Бүкіл партияның жазбасын оқып үйреніңіз.',
  },
  steps: [
    {
      type: 'explain',
      title: { en: 'A piece and a square', ru: 'Фигура и поле', kk: 'Тас пен шаршы' },
      text: {
        en: `Every move can be written down, so that a game can be played through again later. Writing moves like this is called **notation**.

Each piece has a letter: K for the king, Q for the queen, R for the rook, B for the bishop and N for the knight (K is already taken). A move is the letter of the piece and the square it goes to: Nf3 is a knight going to f3.

A pawn has no letter. A pawn move is just the square: e4. The arrows on the board show both moves.`,
        ru: `Любой ход можно записать, чтобы потом разыграть партию заново. Запись ходов называют шахматной **нотацией**.

У каждой фигуры своя буква: Кр — король, Ф — ферзь, Л — ладья, С — слон, К — конь. У короля букв две, чтобы не путать его с конём. Ход — это буква фигуры и поле, на которое она идёт: Кf3 — конь идёт на f3.

У пешки буквы нет. Ход пешки — просто поле: e4. Стрелки на доске показывают оба хода.`,
        kk: `Кез келген жүрісті жазып қоюға болады: сонда партияны кейін қайта ойнап шығасыз. Бұл жазу шахмат **нотациясы** деп аталады.

Әріптер тастардың орысша атауынан алынған: Кр — патша (король), Ф — уәзір (ферзь), Л — тура (ладья), С — піл (слон), К — ат (конь). Патшаның әрпі екеу, атпен шатаспас үшін. Жүріс — тастың әрпі және ол баратын шаршы: Кf3 — ат f3 шаршысына жүреді.

Сарбаздың әрпі жоқ, тек шаршы жазылады: e4. Тақтадағы көрсеткілер осы екі жүрісті көрсетеді.`,
      },
      board: {
        fen: 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR',
        arrows: [
          ['g1', 'f3'],
          ['e2', 'e4'],
        ],
      },
    },
    {
      type: 'move',
      // The starting position, where a knight and a pawn can both go to f3: the letter
      // decides. (Every first move is about as good as another, so the engine report
      // lists many; only one of them is written Nf3.)
      board: { fen: 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1' },
      prompt: {
        en: 'You play White. Make the move that is written Nf3.',
        ru: 'Вы играете белыми. Сделайте ход, который записан так: Кf3.',
        kk: 'Сіз ақ таспен ойнайсыз. Былай жазылған жүрісті жасаңыз: Кf3.',
      },
      accept: ['Nf3'],
      wrong: [
        {
          move: 'f3',
          text: {
            en: 'A pawn went to f3, and that move is written f3: the letter N says that the knight moves.',
            ru: 'На f3 пошла пешка, и такой ход записывается f3: буква К говорит, что ходит конь.',
            kk: 'Енді f3 шаршысына сарбаз барды, бұл жүріс f3 деп жазылады. Ал К әрпі ат жүретінін білдіреді.',
          },
        },
        {
          move: 'Nh3',
          text: {
            en: 'That move is written Nh3: the square after the letter is where the piece lands, and you were asked for f3.',
            ru: 'Этот ход записывается Кh3: после буквы стоит поле, на которое приходит фигура, а вам нужно f3.',
            kk: 'Бұл жүріс Кh3 деп жазылады: әріптен кейін тас баратын шаршы тұрады, ал сізге f3 керек.',
          },
        },
      ],
      hint: {
        en: 'N is the knight, and f3 is the square it has to land on.',
        ru: 'К — это конь, а f3 — поле, на которое он должен встать.',
        kk: 'К әрпі — ат, ал f3 — ол баратын шаршы.',
      },
      success: {
        en: 'N is the knight and f3 is the square it went to, so the move reads: knight to f3.',
        ru: 'К — конь, f3 — поле, на которое он пришёл, поэтому запись читается так: конь идёт на f3.',
        kk: 'К әрпі — ат, f3 — ол барған шаршы. Сонда жазу былай оқылады: ат f3 шаршысына жүреді.',
      },
    },
    {
      type: 'explain',
      title: {
        en: 'Captures, check and mate',
        ru: 'Взятие, шах и мат',
        kk: 'Тас алу, шах және мат',
      },
      text: {
        en: `A capture is written with an x before the square. On this board White can capture the pawn on e5 in two ways. Nxe5: the knight captures it. dxe5: the pawn does. A pawn has no letter, so its capture begins with the file it comes from, here d.

A check adds + at the end of the move, and checkmate adds #. Qh5+ is a check by the queen. Qxf7# is a capture that gives checkmate.`,
        ru: `Взятие обозначают двоеточием перед полем. На этой доске белые могут взять пешку e5 двумя способами. К:e5 — берёт конь. d:e5 — берёт пешка: буквы у неё нет, поэтому запись начинается с вертикали, на которой она стоит, здесь это d.

Шах отмечают плюсом в конце хода, а мат — знаком #. Фh5+ — ферзь объявляет шах. Ф:f7# — взятие, которым ставят мат.`,
        kk: `Тас алуды шаршының алдына қойылған қос нүкте білдіреді. Бұл тақтада ақтар e5 сарбазын екі түрлі ала алады. К:e5 — ат алады. d:e5 — сарбаз алады: оның әрпі жоқ, сондықтан жазу сарбаз тұрған тік жолдан басталады, мұнда ол — d.

Шах берілсе, жүрістің соңына + белгісі, мат қойылса, # белгісі жазылады. Фh5+ — уәзір шах береді. Ф:f7# — уәзір тас алып, мат қояды.`,
      },
      board: {
        fen: '8/8/8/4p3/3P4/5N2/8/8',
        arrows: [
          ['f3', 'e5'],
          ['d4', 'e5'],
        ],
      },
    },
    {
      type: 'move',
      // Three captures on d5, by two pawns and a knight: only the first letter tells them
      // apart. The engine finds exd5, cxd5 and e5 equally good.
      board: { fen: '6k1/pp3ppp/2p1pn2/3p4/2PPP3/2N5/PP3PPP/6K1 w - - 0 1' },
      prompt: {
        en: 'White can capture the pawn on d5 in three ways. Make the capture that is written exd5.',
        ru: 'Белые могут взять пешку d5 тремя способами. Сделайте взятие, которое записано так: e:d5.',
        kk: 'Ақтар d5 сарбазын үш түрлі ала алады. Былай жазылған жүрісті жасаңыз: e:d5.',
      },
      accept: ['exd5'],
      wrong: [
        {
          move: 'cxd5',
          text: {
            en: 'That capture is written cxd5, because the pawn from the c-file made it: the first letter is the file the pawn comes from.',
            ru: 'Это взятие записывается c:d5, потому что взяла пешка с вертикали c: первая буква — вертикаль, с которой пешка берёт.',
            kk: 'Бұл жүріс c:d5 деп жазылады, өйткені c тік жолындағы сарбаз алды: бірінші әріп — сарбаз тұрған тік жол.',
          },
        },
        {
          move: 'Nxd5',
          text: {
            en: 'That capture is written Nxd5, because the knight made it: a move that begins with a small letter is a pawn move.',
            ru: 'Это взятие записывается К:d5, потому что взял конь: запись, которая начинается с маленькой латинской буквы, — ход пешки.',
            kk: 'Бұл жүріс К:d5 деп жазылады, өйткені ат алды. Кіші латын әрпінен басталатын жазу — сарбаздың жүрісі.',
          },
        },
      ],
      hint: {
        en: 'The first letter of a pawn capture is the file the pawn stands on.',
        ru: 'Когда берёт пешка, первая буква в записи — вертикаль, на которой эта пешка стоит.',
        kk: 'Сарбаз тас алғанда, жазудың бірінші әрпі — сол сарбаз тұрған тік жол.',
      },
      success: {
        en: 'The e is the pawn from the e-file, the x is the capture, and d5 is the square where it captured.',
        ru: 'Буква e — пешка с вертикали e, двоеточие — взятие, а d5 — поле, на котором она взяла.',
        kk: 'Мұндағы e әрпі — e тік жолындағы сарбаз, қос нүкте — тас алу, ал d5 — сарбаз тас алған шаршы.',
      },
    },
    {
      type: 'choice',
      // The queen is defended by the bishop on g2, and the king has no square: b8 is
      // attacked by the queen, d8, d7 and c7 are taken by its own pieces.
      board: { fen: '2kr4/pppn4/8/8/8/1Q6/PP3PBP/6K1', arrows: [['b3', 'b7']] },
      prompt: {
        en: 'The white queen captures the pawn on b7, and that is checkmate. How is this move written?',
        ru: 'Белый ферзь берёт пешку на b7, и это мат. Как записать этот ход?',
        kk: 'Ақ уәзір b7 сарбазын алады, бұл — мат. Осы жүріс қалай жазылады?',
      },
      options: [
        { en: 'Qb7#', ru: 'Фb7#', kk: 'Фb7#' },
        { en: 'Qxb7+', ru: 'Ф:b7+', kk: 'Ф:b7+' },
        { en: 'Qxb7#', ru: 'Ф:b7#', kk: 'Ф:b7#' },
      ],
      answer: 2,
      explain: {
        en: 'Qxb7#. Q is the queen, x shows the capture, b7 is the square, and # says that it is mate: the bishop on g2 defends the queen, so the king can neither capture it nor move away.',
        ru: 'Ф:b7#. Ф — ферзь, двоеточие — взятие, b7 — поле, а знак # говорит, что это мат: ферзя защищает слон на g2, поэтому королю его не взять, а уйти некуда.',
        kk: 'Ф:b7#. Ф — уәзір, қос нүкте — тас алу, b7 — шаршы, ал # белгісі мат екенін білдіреді: уәзірді g2 пілі қорғап тұр, сондықтан патша оны ала алмайды, қашатын жері де жоқ.',
      },
    },
    {
      type: 'move',
      // Both ways of castling are legal, and the engine likes the long one best.
      board: { fen: 'r4rk1/ppp1bppp/5n2/8/8/2N1B3/PPP2PPP/R3K2R w KQ - 0 1' },
      prompt: {
        en: 'Castling has its own sign: 0-0 is short castling and 0-0-0 is long castling. Play 0-0-0.',
        ru: 'У рокировки свой знак: 0-0 — короткая рокировка, 0-0-0 — длинная. Сделайте ход 0-0-0.',
        kk: 'Рокировканың өз белгісі бар: 0-0 — қысқа рокировка, 0-0-0 — ұзын рокировка. 0-0-0 жүрісін жасаңыз.',
      },
      accept: ['O-O-O'],
      wrong: [
        {
          move: 'O-O',
          text: {
            en: 'That was 0-0, short castling, towards the rook on h1: three zeros are long castling, towards the rook on a1.',
            ru: 'Это 0-0, короткая рокировка, в сторону ладьи h1: три нуля — длинная рокировка, в сторону ладьи a1.',
            kk: 'Бұл — 0-0, яғни h1 турасына қарай жасалған қысқа рокировка. Үш нөл — a1 турасына қарай жасалатын ұзын рокировка.',
          },
        },
      ],
      hint: {
        en: 'In long castling the king goes towards the rook that is further away from it.',
        ru: 'При длинной рокировке король идёт в сторону той ладьи, которая от него дальше.',
        kk: 'Ұзын рокировкада патша өзінен алысырақ тұрған тураға қарай жүреді.',
      },
      success: {
        en: 'Three zeros are long castling: the king went two squares towards the far rook, to c1, and the rook from a1 jumped over it to d1.',
        ru: 'Три нуля — длинная рокировка: король прошёл два поля в сторону дальней ладьи, на c1, а ладья с a1 перепрыгнула через него на d1.',
        kk: 'Үш нөл — ұзын рокировка: патша алыстағы тураға қарай екі шаршы жүріп, c1 шаршысына барды, ал a1 турасы оның үстінен секіріп, d1 шаршысына тұрды.',
      },
    },
    {
      type: 'move',
      // The pawn has eight moves and one of them mates. A queen on f8 gives no check, and
      // taking on g8 loses the pawn.
      board: { fen: '6nr/5Ppk/7p/7P/8/8/8/6K1 w - - 0 1' },
      prompt: {
        en: 'A promotion is written with = and the letter of the new piece: e8=Q is a pawn that becomes a queen on e8. Play f8=N#.',
        ru: 'Превращение записывают со знаком = и буквой новой фигуры: e8=Ф — пешка на e8 становится ферзём. Сделайте ход f8=К#.',
        kk: 'Сарбаздың айналуы = белгісімен және жаңа тастың әрпімен жазылады: e8=Ф — сарбаз e8 шаршысында уәзірге айналады. f8=К# жүрісін жасаңыз.',
      },
      accept: ['f8=N#'],
      anyMate: true,
      wrong: [
        {
          move: 'f8=Q',
          text: {
            en: 'That move is written f8=Q: the letter after = is the new piece, and you were asked for N, a knight.',
            ru: 'Этот ход записывается f8=Ф: буква после знака = называет новую фигуру, а в записи стоит К — конь.',
            kk: 'Бұл жүріс f8=Ф деп жазылады: = белгісінен кейінгі әріп жаңа тасты білдіреді, ал сізге К, яғни ат керек.',
          },
        },
        {
          move: 'fxg8=Q+',
          text: {
            en: 'That move is written fxg8=Q+, a capture on g8: the move you were asked for has no x, so the pawn goes straight on, to f8.',
            ru: 'Этот ход записывается f:g8=Ф+, это взятие на g8: в записи двоеточия нет, значит, пешка идёт прямо, на f8.',
            kk: 'Бұл жүріс f:g8=Ф+ деп жазылады: сарбаз g8 шаршысында тас алды. Сізге берілген жазуда қос нүкте жоқ, демек, сарбаз алға, f8 шаршысына жүреді.',
          },
        },
      ],
      hint: {
        en: 'The letter after = tells you which piece to choose.',
        ru: 'Буква после знака = подсказывает, какую фигуру выбрать.',
        kk: 'Қай тасты таңдау керегін = белгісінен кейінгі әріп айтады.',
      },
      success: {
        en: 'The pawn went to f8 and became a knight, N, and the # says that it is mate: the knight attacks the king, which has nowhere to go.',
        ru: 'Пешка пошла на f8 и стала конём — это буква К, а знак # говорит, что это мат: конь напал на короля, которому некуда уйти.',
        kk: 'Сарбаз f8 шаршысына барып, атқа айналды: К әрпі соны білдіреді. Ал # белгісі мат екенін білдіреді: ат патшаға шабуыл жасап тұр, патшаның қашатын жері жоқ.',
      },
    },
    {
      type: 'choice',
      // The position after the long castling of step 6 and a rook move by Black. Either
      // rook can go to e1, so each of the two moves is written with the file it starts from.
      board: {
        fen: 'r2r2k1/ppp1bppp/5n2/8/8/2N1B3/PPP2PPP/2KR3R',
        arrows: [['h1', 'e1']],
      },
      prompt: {
        en: 'Both white rooks can go to e1, so the written move has to say which of them goes. The arrow shows the move. How is it written?',
        ru: 'На e1 могут пойти обе белые ладьи, поэтому запись должна показать, какая из них ходит. Ход показан стрелкой. Как его записать?',
        kk: 'Ақтардың екі турасы да e1 шаршысына жүре алады, сондықтан жазудан қайсысы жүретіні көрінуі керек. Тақтадағы көрсеткіге қараңыз. Бұл жүріс қалай жазылады?',
      },
      options: [
        { en: 'Re1', ru: 'Лe1', kk: 'Лe1' },
        { en: 'Rhe1', ru: 'Лhe1', kk: 'Лhe1' },
        { en: 'Rde1', ru: 'Лde1', kk: 'Лde1' },
      ],
      answer: 1,
      explain: {
        en: 'Rhe1. When two pieces of the same kind can go to the same square, the file the piece comes from is written after its letter (or the rank, if both are on the same file). Here it is h, for the rook from h1; Rde1 would be the rook from d1.',
        ru: 'Лhe1. Когда на одно поле могут пойти две одинаковые фигуры, после буквы фигуры пишут вертикаль, с которой она уходит (или горизонталь, если вертикаль у них общая). Здесь это h — ладья с h1, а Лde1 — это ход ладьи с d1.',
        kk: 'Лhe1. Бірдей екі тас бір шаршыға жүре алса, тастың әрпінен кейін ол тұрған тік жол жазылады (екеуі бір тік жолда тұрса, көлденең жол жазылады). Мұнда ол — h, яғни h1 турасы. Ал Лde1 — d1 турасының жүрісі.',
      },
    },
    {
      type: 'explain',
      title: { en: 'The record of a game', ru: 'Запись партии', kk: 'Партияның жазбасы' },
      text: {
        en: `In the record of a game the moves are numbered. After each number comes White's move and then Black's reply: 1. e4 e5 2. Nf3 Nc6. The board shows the position after them: White played e4 and Nf3, Black e5 and Nc6.

The move lists on this site show a small picture of the piece in place of its letter, and castling is written with the letter O: ♘f3 is the same move as Nf3, and O-O is the same as 0-0. If you like letters better, choose them in the settings.`,
        ru: `В записи партии ходы нумеруют. После номера стоит ход белых, а за ним — ответ чёрных: 1. e4 e5 2. Кf3 Кc6. На доске — позиция после этих ходов: белые сыграли e4 и Кf3, чёрные — e5 и Кc6.

В списках ходов на этом сайте вместо буквы стоит картинка фигуры, взятие отмечено буквой x, а рокировка — буквами O: ♘xe5 — то же, что К:e5, а O-O — то же, что 0-0. В настройках картинки можно заменить буквами, русскими или латинскими: K, Q, R, B, N — король, ферзь, ладья, слон, конь.`,
        kk: `Партия жазбасында жүрістер нөмірленеді. Нөмірден кейін ақтардың жүрісі, одан кейін қаралардың жауабы тұрады: 1. e4 e5 2. Кf3 Кc6. Тақтада — осыдан кейінгі позиция: ақтар e4 және Кf3, қаралар e5 және Кc6 жүрістерін жасады.

Сайттағы жүрістер тізімінде әріптің орнында тастың суреті тұрады, тас алу x әрпімен, рокировка O әрпімен жазылады: ♘xe5 — К:e5, O-O — 0-0. Баптауларда суреттің орнына кирилл не ағылшын әріптерін таңдауға болады: K, Q, R, B, N — патша, уәзір, тура, піл, ат.`,
      },
      board: {
        fen: 'r1bqkbnr/pppp1ppp/2n5/4p3/4P3/5N2/PPPP1PPP/RNBQKB1R',
        squares: ['e4', 'e5', 'f3', 'c6'],
      },
    },
    {
      type: 'line',
      // A forced mate in three, made up for this lesson: each of Black's replies is the
      // only legal move, and no other first move of White's is any good. The record has a
      // piece capture, a pawn capture, checks, a king move and a mate.
      board: { fen: 'r1r2bk1/pp3ppp/8/4N3/2B5/5R2/PP4PP/6K1 w - - 0 1' },
      prompt: {
        en: "Play White's moves from this record. Black's replies are made for you. 1. Bxf7+ Kh8 2. Ng6+ hxg6 3. Rh3#",
        ru: 'Сыграйте ходы белых по этой записи. Ответы чёрных будут сделаны за вас. 1. С:f7+ Крh8 2. Кg6+ h:g6 3. Лh3#',
        kk: 'Осы жазбадағы ақтардың жүрістерін жасаңыз. Қаралар өздігінен жауап береді. 1. С:f7+ Крh8 2. Кg6+ h:g6 3. Лh3#',
      },
      moves: ['Bxf7+', 'Kh8', 'Ng6+', 'hxg6', 'Rh3#'],
      hint: {
        en: "After each number, the first move is White's. Read the letter of the piece, then the square.",
        ru: 'После каждого номера первым записан ход белых. Прочитайте букву фигуры, а потом поле.',
        kk: 'Әр нөмірден кейін алдымен ақтардың жүрісі тұрады. Тастың әрпін, содан кейін шаршыны оқыңыз.',
      },
      success: {
        en: 'You have read a whole record: the bishop captured on f7 with check, the knight gave check from g6, and the rook gave checkmate from h3.',
        ru: 'Вы прочитали всю запись: слон взял на f7 с шахом, конь объявил шах с поля g6, а ладья поставила мат с поля h3.',
        kk: 'Сіз бүкіл жазбаны оқып шықтыңыз: піл f7 шаршысында тас алып, шах берді, ат g6 шаршысынан шах берді, ал тура h3 шаршысынан мат қойды.',
      },
    },
  ],
};
