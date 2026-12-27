import type { Lesson } from '../schema';

// What a fork is (step 1), the knight's forks with the king and queen above all
// (2 to 4), the pawn fork (5 and 6), the queen fork with check (7 and 8), and a last
// exercise from Black's side, in which the fork of king and queen is the wrong one and
// the prompt gives no help (9).
//
// The positions are made up for this lesson. In every move and line step the learner is
// behind in material before the fork and about level after it, and the tempting moves
// that fail get their own feedback: a fork on a guarded square, a check that attacks
// nothing else, an attack without check.
export const lesson: Lesson = {
  id: 'the-fork',
  title: { en: 'The fork', ru: 'Вилка', kk: 'Шанышқы' },
  summary: {
    en: 'One piece attacks two at once, and usually only one of them can be saved. Knights, pawns and queens do it best.',
    ru: 'Одна фигура или пешка нападает сразу на две чужие, а спасти обычно можно только одну. Лучше всех это умеют конь, пешка и ферзь.',
    kk: 'Бір тас екі тасты қатар шабуылдайды, ал әдетте соның біреуін ғана құтқаруға болады. Бұған бәрінен шебері — ат, сарбаз және уәзір.',
  },
  puzzleTheme: 'fork',
  steps: [
    {
      type: 'explain',
      title: { en: 'Two targets at once', ru: 'Две цели сразу', kk: 'Бірден екі нысана' },
      text: {
        en: `A **fork** is an attack by one piece on two enemy pieces at once. The opponent has one move, so usually only one of them can be saved.

Here the white knight has jumped to c7. It gives check and attacks the rook on a8. Black must answer the check, and then the knight captures the rook.

Any piece can fork, but the knight does it best: the pieces it attacks cannot capture it, unless they are knights too.`,
        ru: `**Вилка** — это нападение одной фигуры или пешки сразу на две чужие. У соперника один ход, и спасти он обычно успевает только одну.

Здесь белый конь прыгнул на c7. Он объявил шах и напал на ладью a8. Чёрным придётся уходить от шаха, и конь возьмёт ладью.

Вилку может сделать любая фигура и даже пешка, но лучше всех это умеет конь: фигуры, на которые он напал, взять его не могут, если только это не кони.`,
        kk: `**Шанышқы** — бір таспен қарсыластың екі тасына қатар шабуыл жасау. Қарсыласта бір-ақ жүріс бар, сондықтан ол әдетте біреуін ғана құтқарып үлгереді.

Мұнда ақ ат c7 шаршысына секірді. Ол шах беріп, a8 турасын да шабуылдап тұр. Қаралар шахтан құтылуы керек, содан кейін ат тураны алады.

Шанышқыны кез келген тас жасай алады, бірақ бәрінен шебері — ат: ол шабуылдаған тастар оны ала алмайды, тек олардың өзі ат болмаса.`,
      },
      board: {
        fen: 'r3k3/ppN2ppp/8/8/8/8/5PPP/6K1',
        arrows: [
          ['c7', 'e8'],
          ['c7', 'a8'],
        ],
      },
    },
    {
      type: 'select',
      // A drill of three pieces. Of the knight's eight squares only f6 attacks both g8
      // and d7; from c5 it attacks the queen alone.
      board: { fen: '6k1/3q4/8/8/4N3/8/8/8' },
      prompt: {
        en: 'The white knight can jump to a square from which it attacks the black king and the black queen at once. Select that square.',
        ru: 'Белый конь может прыгнуть на поле, с которого нападёт сразу и на чёрного короля, и на чёрного ферзя. Отметьте это поле.',
        kk: 'Ақ ат бір шаршыға секірсе, қара патша мен қара уәзірді қатар шабуылдайды. Сол шаршыны белгілеңіз.',
      },
      answer: ['f6'],
      hint: {
        en: 'Find the squares from which a knight would give check to the king on g8. From which of them does it also reach d7?',
        ru: 'Найдите поля, с которых конь объявил бы шах королю g8. С какого из них он достаёт ещё и до d7?',
        kk: 'Ат g8 шаршысындағы патшаға шах бере алатын шаршыларды табыңыз. Соның қайсысынан ол d7 шаршысына да жетеді?',
      },
      success: {
        en: 'From f6 the knight attacks the king and the queen at once: the king has to get out of check, and the queen is lost, so this is the most valuable fork of all.',
        ru: 'С поля f6 конь нападает и на короля, и на ферзя: королю придётся уйти от шаха, и ферзь пропадёт, поэтому такая вилка — самая ценная из всех.',
        kk: 'Ат f6 шаршысынан патша мен уәзірді қатар шабуылдайды: патша шахтан кетуі керек, ал қаралар уәзірден айырылады. Сондықтан бұл — ең құнды шанышқы.',
      },
    },
    {
      type: 'line',
      title: { en: 'King and queen', ru: 'Король и ферзь', kk: 'Патша мен уәзір' },
      // Black has a queen for a knight. After Nc7+ the king has one legal move, and once
      // the rook has taken back on e8 the material is level.
      board: { fen: 'k3qr2/pp3ppp/8/3N4/8/8/PP3PPP/2R3K1 w - - 0 1' },
      prompt: {
        en: 'You play White. Black has a queen against your knight, but one fork changes that. Play the fork, then capture the queen.',
        ru: 'Вы играете белыми. У чёрных ферзь против вашего коня, но одна вилка всё исправит. Сделайте вилку, а потом возьмите ферзя.',
        kk: 'Сіз ақ таспен ойнайсыз. Ақ атыңызға қарсы қараларда уәзір бар, бірақ бір шанышқы бәрін өзгертеді. Шанышқы жасаңыз, содан кейін уәзірді алыңыз.',
      },
      moves: ['Nc7+', 'Kb8', 'Nxe8'],
      hint: {
        en: 'Look for a knight check. From the same square the knight should attack the queen as well.',
        ru: 'Ищите шах конём. С того же поля конь должен нападать и на ферзя.',
        kk: 'Атпен шах беретін жүріс іздеңіз. Ат сол шаршыдан уәзірге де шабуыл жасауы керек.',
      },
      success: {
        en: 'From c7 the knight attacked the king and the queen at once, so the queen was lost. Once the rook has captured the knight, the forces will be level.',
        ru: 'С поля c7 конь напал сразу на короля и на ферзя, поэтому ферзь пропал, а когда ладья возьмёт коня, силы сравняются.',
        kk: 'Ат c7 шаршысынан патша мен уәзірді қатар шабуылдады, сондықтан қаралар уәзірден айырылды. Қара тура атты алған соң, күш теңеледі.',
      },
    },
    {
      type: 'move',
      title: { en: 'A safe square', ru: 'Безопасное поле', kk: 'Қауіпсіз шаршы' },
      // Three knight moves look like forks. Nb6 attacks queen and rook, and the pawn on
      // a7 takes the knight; Nf6+ is a check that the pawn on g7 takes; Ne7+ attacks king
      // and queen from a square that nothing guards.
      board: { fen: 'r1q2rk1/pp3ppp/8/3N4/8/8/PP3PPP/3RR1K1 w - - 0 1' },
      prompt: {
        en: 'You play White. Your knight has two forks, but a black pawn guards one of the two squares. Play the fork from the safe square.',
        ru: 'Вы играете белыми. У вашего коня есть две вилки, но одно из двух полей под боем у чёрной пешки. Сделайте вилку с безопасного поля.',
        kk: 'Сіз ақ таспен ойнайсыз. Ақ атыңыз екі шанышқы жасай алады, бірақ екі шаршының бірін қара сарбаз шабуылдап тұр. Шанышқыны қауіпсіз шаршыдан жасаңыз.',
      },
      accept: ['Ne7+'],
      wrong: [
        {
          move: 'Nb6',
          text: {
            en: 'This forks the queen and the rook, but the pawn on a7 captures the knight: a fork is useless if your piece is simply captured.',
            ru: 'Это вилка на ферзя и ладью, но коня возьмёт пешка a7: вилка бесполезна, если вашу фигуру просто возьмут.',
            kk: 'Бұл — уәзір мен тураға шанышқы, бірақ a7 сарбазы атты алады: тасыңызды алып қойса, шанышқыдан пайда жоқ.',
          },
        },
        {
          move: 'Nf6+',
          text: {
            en: 'That is check, but the pawn on g7 captures the knight, and the knight attacked no other piece anyway.',
            ru: 'Это шах, но коня возьмёт пешка g7, да и ни на какую другую фигуру он не напал.',
            kk: 'Бұл — шах, бірақ g7 сарбазы атты алады. Оның үстіне, ат басқа ешбір тасты шабуылдаған жоқ.',
          },
        },
      ],
      hint: {
        en: 'Before a fork, look at the square: can a black piece or pawn capture your knight there?',
        ru: 'Перед вилкой посмотрите на поле: не возьмёт ли там вашего коня чёрная фигура или пешка?',
        kk: 'Шанышқы жасамас бұрын шаршыға қараңыз: ол жерде ақ атыңызды қара тас алып қоймай ма?',
      },
      success: {
        en: 'Nothing can capture the knight on e7, and it attacks the king and the queen: the king must go to h8, and the knight captures the queen.',
        ru: 'На e7 коня взять нечем, а напал он на короля и на ферзя: король уйдёт на h8, и конь возьмёт ферзя.',
        kk: 'e7 шаршысындағы атты ешбір тас ала алмайды, ал ол патша мен уәзірді қатар шабуылдап тұр: патша h8 шаршысына кетуге мәжбүр, сонда ат уәзірді алады.',
      },
    },
    {
      type: 'explain',
      title: { en: 'The pawn fork', ru: 'Пешечная вилка', kk: 'Сарбаз шанышқысы' },
      text: {
        en: `A pawn can fork too: it attacks two pieces that stand on one rank with one square between them.

Here the pawn on e5 attacks the bishop and the knight. Defending them does not help, because a pawn is worth less than either piece. Both must move away, but Black has time to move only one.

The pawn itself should be defended, as here by the pawn on d4.`,
        ru: `Вилку может сделать и пешка: она нападает на две фигуры, которые стоят на одной горизонтали через одно поле.

Здесь пешка e5 напала на слона и на коня. Защита им не поможет, ведь пешка дешевле любой фигуры. Уходить нужно обеим, а успеет только одна.

Сама пешка должна быть защищена: здесь её защищает пешка d4.`,
        kk: `Шанышқыны сарбаз да жасай алады: ол бір көлденең жолда тұрған, арасында бір шаршы бар екі тасты қатар шабуылдайды.

Мұнда e5 сарбазы піл мен атты шабуылдап тұр. Оларды қорғаудан пайда жоқ, өйткені сарбаз екеуінен де арзан. Екеуі де кетуі керек, бірақ қаралар біреуін ғана алып кетіп үлгереді.

Сарбаздың өзі қорғалған болғаны дұрыс: мұнда оны d4 сарбазы қорғап тұр.`,
      },
      board: {
        fen: '6k1/5ppp/3b1n2/4P3/3P4/8/5PPP/6K1',
        arrows: [
          ['e5', 'd6'],
          ['e5', 'f6'],
        ],
      },
    },
    {
      type: 'move',
      // White is a knight down. The pawn goes to d4, where nothing can take it, and
      // attacks the rook and the knight; the rook on d1 stands behind it.
      board: { fen: '6k1/pp2bppp/8/2r1n3/8/1B1P4/PP3PPP/3R2K1 w - - 0 1' },
      prompt: {
        en: 'You play White and are a knight down. Find the pawn move that attacks two black pieces at once.',
        ru: 'Вы играете белыми, у вас не хватает коня. Найдите ход пешкой, после которого она нападает сразу на две чёрные фигуры.',
        kk: 'Сіз ақ таспен ойнайсыз, бір атыңыз кем. Сарбазбен екі қара тасты қатар шабуылдайтын жүрісті табыңыз.',
      },
      accept: ['d4'],
      wrong: [
        {
          move: 'f4',
          text: {
            en: 'This pawn attacks the knight alone, and the knight simply moves away: look for a pawn move that attacks two pieces.',
            ru: 'Эта пешка напала только на коня, и он просто уйдёт: нужен ход, после которого под боем окажутся две фигуры.',
            kk: 'Бұл сарбаз тек атты шабуылдады, ал ат кете салады: екі тасты қатар шабуылдайтын сарбаз жүрісін іздеңіз.',
          },
        },
      ],
      hint: {
        en: 'The rook and the knight stand on one rank with one square between them.',
        ru: 'Ладья и конь стоят на одной горизонтали через одно поле.',
        kk: 'Тура мен ат бір көлденең жолда тұр, араларында бір шаршы бар.',
      },
      success: {
        en: 'The pawn on d4 attacks the rook and the knight, both worth more than a pawn, and Black has time to save only one of them.',
        ru: 'Пешка d4 напала на ладью и на коня: обе фигуры дороже пешки, а спасти чёрные успеют только одну.',
        kk: 'd4 сарбазы тура мен атты қатар шабуылдап тұр: екеуі де сарбаздан қымбат, ал қаралар біреуін ғана құтқарып үлгереді.',
      },
    },
    {
      type: 'explain',
      title: { en: 'The queen fork', ru: 'Вилка ферзём', kk: 'Уәзір шанышқысы' },
      text: {
        en: `The queen attacks in eight directions, so it can fork from far away. Its best fork comes with check.

Here the queen has come to h5. It gives check along the diagonal and attacks the undefended bishop on c5 along the rank. Black must answer the check, and then the queen captures the bishop.

A queen fork usually wins only an undefended piece: capturing a defended one would cost the queen.`,
        ru: `Ферзь нападает в восьми направлениях, поэтому может делать вилки издалека. Лучшая из них — с шахом.

Здесь ферзь пришёл на h5. По диагонали он объявил шах, а по горизонтали напал на слона c5, которого никто не защищает. Чёрным придётся защищаться от шаха, и ферзь возьмёт слона.

Вилка ферзём обычно выигрывает только незащищённую фигуру: взяв защищённую, вы потеряли бы ферзя.`,
        kk: `Уәзір сегіз бағытта шабуылдайды, сондықтан шанышқыны алыстан да жасай алады. Ең жақсысы — шах беретін шанышқы.

Мұнда уәзір h5 шаршысына келді. Ол диагональ бойымен шах беріп, көлденең жол бойымен қорғаусыз c5 пілін шабуылдап тұр. Қаралар шахтан құтылуы керек, содан кейін уәзір пілді алады.

Уәзір шанышқысы әдетте қорғаусыз тасты ғана ұтады: қорғалған тасты алсаңыз, уәзірден айырыласыз.`,
      },
      board: {
        fen: '3qk3/pppp2pp/5p2/2b4Q/4P3/8/PPP2PPP/4K3',
        arrows: [
          ['h5', 'e8'],
          ['h5', 'c5'],
        ],
      },
    },
    {
      type: 'move',
      // White is a bishop down. Two queen checks: from c4 the queen attacks the bishop on
      // b4 as well, from e6 nothing else. No reply to the check defends the bishop.
      board: { fen: '3q1rk1/ppp3pp/3p4/8/1b6/8/PPP1QPPP/5RK1 w - - 0 1' },
      prompt: {
        en: 'You play White and are a bishop down. Find the queen check that attacks an undefended piece as well.',
        ru: 'Вы играете белыми, у вас не хватает слона. Найдите шах ферзём, при котором он нападает ещё и на незащищённую фигуру.',
        kk: 'Сіз ақ таспен ойнайсыз, бір піліңіз кем. Уәзірмен шах беріп, қорғаусыз тасты да шабуылдайтын жүрісті табыңыз.',
      },
      accept: ['Qc4+'],
      wrong: [
        {
          move: 'Qe6+',
          text: {
            en: 'That is check, but from e6 the queen attacks no undefended piece: the king steps aside, and you have won nothing.',
            ru: 'Это шах, но на незащищённую фигуру ферзь с e6 не нападает: король отойдёт, и вы ничего не выиграете.',
            kk: 'Бұл — шах, бірақ уәзір e6 шаршысынан қорғаусыз тасты шабуылдамайды: патша шахтан кетеді де, сіз ештеңе ұтпайсыз.',
          },
        },
        {
          move: 'c3',
          text: {
            en: 'The pawn attacks the bishop, but without a check Black has time to move it away.',
            ru: 'Пешка напала на слона, но шаха нет, и чёрные успеют увести слона.',
            kk: 'Сарбаз пілді шабуылдады, бірақ шах жоқ, сондықтан қаралар пілін алып кетіп үлгереді.',
          },
        },
      ],
      hint: {
        en: 'Which black piece has no defender? Find a square from which the queen attacks it and the king together.',
        ru: 'У какой чёрной фигуры нет защиты? Найдите поле, с которого ферзь нападёт и на неё, и на короля.',
        kk: 'Қай қара тастың қорғаушысы жоқ? Уәзір сол тасты да, патшаны да шабуылдайтын шаршыны табыңыз.',
      },
      success: {
        en: 'From c4 the queen gives check and attacks the bishop on b4, so no matter how Black answers the check, the queen captures the bishop next move.',
        ru: 'С поля c4 ферзь объявил шах и напал на слона b4: как бы чёрные ни защитились от шаха, следующим ходом ферзь возьмёт слона.',
        kk: 'Уәзір c4 шаршысынан шах беріп, b4 пілін де шабуылдады. Қаралар шахтан қалай құтылса да, келесі жүрісте уәзір пілді алады.',
      },
    },
    {
      type: 'move',
      // The learner plays Black, a rook down, and the pawn on e3 attacks the knight. The
      // fork that looks best, Nf3+ on king and queen, is taken by the pawn on g2. Ne2+
      // attacks king and rook from a square nothing guards, and makes the material level.
      board: { fen: '6k1/pp1q1ppp/8/6Q1/3n4/N3P3/PP3PPP/2R3K1 b - - 0 1', orientation: 'black' },
      prompt: {
        en: 'You play Black. Find the best move.',
        ru: 'Вы играете чёрными. Найдите лучший ход.',
        kk: 'Сіз қара таспен ойнайсыз. Үздік жүрісті табыңыз.',
      },
      accept: ['Ne2+'],
      wrong: [
        {
          move: 'Nf3+',
          text: {
            en: 'This forks the king and the queen, but the pawn on g2 captures the knight: even the best fork is worth nothing on a guarded square.',
            ru: 'Это вилка на короля и ферзя, но коня возьмёт пешка g2: даже лучшая вилка ничего не стоит, если поле под боем.',
            kk: 'Бұл — патша мен уәзірге шанышқы, бірақ g2 сарбазы атты алады: шаршы шабуыл астында болса, ең жақсы шанышқыдан да пайда жоқ.',
          },
        },
        {
          move: 'Nc6',
          text: {
            en: 'The knight is safe, but it could have won something: look at the checks it has.',
            ru: 'Конь в безопасности, но он мог кое-что выиграть: посмотрите, какие у него есть шахи.',
            kk: 'Ат қауіпсіз жерде, бірақ ол бір тас ұта алатын еді: атпен қандай шах беруге болатынын қараңыз.',
          },
        },
        {
          move: 'Ne6',
          text: {
            en: 'The knight is safe and attacks the queen, but the queen simply moves away: look at the checks your knight has.',
            ru: 'Конь в безопасности и напал на ферзя, но ферзь просто уйдёт: посмотрите, какие шахи есть у коня.',
            kk: 'Ат қауіпсіз жерде және уәзірді шабуылдап тұр, бірақ уәзір кете салады: атпен қандай шах беруге болатынын қараңыз.',
          },
        },
      ],
      hint: {
        en: 'Your knight has two checks, and with each it attacks a second piece. After which of them can nothing capture the knight?',
        ru: 'У вашего коня два шаха, и с каждым он нападает ещё на одну фигуру. После какого из них коня нечем взять?',
        kk: 'Қара атыңыз екі шаршыдан шах бере алады, екеуінде де тағы бір тасты шабуылдайды. Соның қайсысында атты ешбір тас ала алмайды?',
      },
      success: {
        en: 'From e2 the knight attacks the king and the rook on c1, and nothing can capture it. On f3 it would fork the king and the queen, but the pawn on g2 would capture it.',
        ru: 'С поля e2 конь напал на короля и на ладью c1, и взять его нечем, а с поля f3 он напал бы на короля и ферзя, но там его взяла бы пешка g2.',
        kk: 'Ат e2 шаршысынан патша мен c1 турасын қатар шабуылдап тұр, ал оны ешбір тас ала алмайды. f3 шаршысынан ол патша мен уәзірді шабуылдар еді, бірақ ол жерде оны g2 сарбазы алып қояды.',
      },
    },
  ],
};
