import type { Lesson } from '../schema';

// What a pin is (steps 1 and 2) and the pin that wins the queen (3); a pin to the king
// against a pin to another piece, and what a pinned piece may still do (4 and 5); the two
// ways to use a pin: attack the pinned piece again (6) and take what it only seems to
// defend (7 and 8). Then a pin together with the fork of the lesson before (9), and a last
// exercise from Black's side in which the pinned defender is a pawn in front of the king (10).
//
// The positions are made up for this lesson. In each move and line step but the last,
// which is mate, the learner is behind before the answer and about level after it.
export const lesson: Lesson = {
  id: 'the-pin',
  title: { en: 'The pin', ru: 'Связка', kk: 'Байлам' },
  summary: {
    en: 'A pinned piece cannot leave its line without exposing something more valuable. Learn to pin, and to use a pin.',
    ru: 'Связанная фигура не может уйти с линии, не открыв то, что дороже её. Учимся связывать и пользоваться связкой.',
    kk: 'Байланған тас сызықтан кетсе, артындағы құндырақ тас ашылып қалады. Тасты байлауды және байламды пайдалануды үйренеміз.',
  },
  puzzleTheme: 'pin',
  steps: [
    {
      type: 'explain',
      title: {
        en: 'A piece that cannot move',
        ru: 'Фигура, которая не может ходить',
        kk: 'Жүре алмайтын тас',
      },
      text: {
        en: `The white bishop attacks the knight on d7. Behind the knight, on the same diagonal, stands the black king. If the knight moved, the king would be in check, so the rules do not let it move at all.

This is a **pin**: the knight is pinned to its king. Bishops, rooks and queens can pin, because they attack along lines.`,
        ru: `Белый слон напал на коня d7. За конём, на той же диагонали, стоит чёрный король. Если конь уйдёт, король окажется под шахом, поэтому по правилам ходить этим конём нельзя.

Это **связка**: конь связан, он прикрывает своего короля. Связывать умеют слон, ладья и ферзь — фигуры, которые ходят по линиям.`,
        kk: `Ақ піл d7 шаршысындағы атты шабуылдап тұр. Аттың артында, сол диагональда, қара патша тұр. Ат кетсе, патша шах астында қалады, сондықтан ереже бойынша бұл атпен жүруге мүлде болмайды.

Бұл — **байлам**: ат байланған, ол өз патшасын жауып тұр. Тасты піл, тура және уәзір байлай алады, өйткені олар сызық бойымен шабуылдайды.`,
      },
      board: {
        fen: '4k3/pp1n1ppp/8/8/B7/8/PP3PPP/6K1',
        arrows: [['a4', 'd7']],
        squares: ['e8'],
      },
    },
    {
      type: 'select',
      // Three lines lead to the king. On two of them one black piece stands in between; on
      // the third there are two, the pawn on c6 and the bishop on d7, and neither is pinned.
      board: { fen: '4k3/3b1p2/2p5/1B2n2Q/8/8/4R3/6K1' },
      prompt: {
        en: 'Select every black piece and pawn that is pinned to the black king.',
        ru: 'Отметьте все чёрные фигуры и пешки, которые связаны: прикрывают своего короля и не могут уйти с линии.',
        kk: 'Байланған барлық қара тасты белгілеңіз: ондай тас өз патшасын жауып тұр және сызықтан кете алмайды.',
      },
      answer: ['e5', 'f7'],
      hint: {
        en: 'Follow the lines of the rook, the queen and the bishop to the king. On which of them does only one black piece or pawn stand in between?',
        ru: 'Проведите линии от ладьи, ферзя и слона к королю. На каких из них путь к королю закрывает только одна чёрная фигура или пешка?',
        kk: 'Ақ турадан, уәзірден және пілден қара патшаға дейін сызық жүргізіп көріңіз. Қай сызықта патшаны бір ғана қара тас жауып тұр?',
      },
      success: {
        en: 'The rook pins the knight and the queen pins the pawn on f7, but on the third line stand both the pawn on c6 and the bishop on d7: if one moves, the other still shields the king.',
        ru: 'Ладья связала коня, ферзь — пешку f7, а на третьей линии стоят сразу пешка c6 и слон d7: если уйдёт пешка, короля прикроет слон, и наоборот.',
        kk: 'Тура атты, ал уәзір f7 сарбазын байлап тұр. Үшінші сызықта c6 сарбазы да, d7 пілі де бар: біреуі кетсе, патшаны екіншісі жауып тұрады.',
      },
    },
    {
      type: 'move',
      title: { en: 'Pin the queen', ru: 'Свяжите ферзя', kk: 'Уәзірді байлаңыз' },
      // Bc4 is guarded by the pawn on b3: the best Black has is queen for bishop, and then
      // each side has a rook and five pawns. After Bf3 the queen just leaves.
      board: { fen: '5rk1/pp4pp/5p2/3q4/8/1P6/P3BPPP/5RK1 w - - 0 1' },
      prompt: {
        en: 'You play White. Pin the black queen to its king.',
        ru: 'Вы играете белыми. Свяжите чёрного ферзя.',
        kk: 'Сіз ақ таспен ойнайсыз. Қара уәзірді байлаңыз: оның артында патшасы тұрсын.',
      },
      accept: ['Bc4'],
      wrong: [
        {
          move: 'Bf3',
          text: {
            en: 'The bishop attacks the queen, but the king is not behind it on this diagonal, so the queen simply moves away.',
            ru: 'Слон напал на ферзя, но короля за ним на этой диагонали нет, и ферзь просто уйдёт.',
            kk: 'Піл уәзірді шабуылдады, бірақ бұл диагональда уәзірдің артында патша жоқ, сондықтан ол кете салады.',
          },
        },
      ],
      hint: {
        en: 'The queen and the king stand on the same diagonal. On which of its squares would your bishop be defended?',
        ru: 'Ферзь и король стоят на одной диагонали. На каком поле этой диагонали ваш слон будет защищён?',
        kk: 'Уәзір мен патша бір диагональда тұр. Піліңіз сол диагональдың қай шаршысында қорғалған болады?',
      },
      success: {
        en: 'The queen cannot leave the diagonal, because the king is behind it, and if the queen captures the bishop, the pawn on b3 captures the queen.',
        ru: 'Ферзь не может уйти с диагонали, потому что за ним стоит король, а если ферзь возьмёт слона, пешка b3 возьмёт ферзя.',
        kk: 'Уәзір диагональдан кете алмайды, өйткені артында патша тұр. Ал ол пілді алса, b3 сарбазы уәзірді алады.',
      },
    },
    {
      type: 'explain',
      title: { en: 'Two kinds of pin', ru: 'Два вида связки', kk: 'Байламның екі түрі' },
      text: {
        en: `Here the rook pins the bishop on c6, but behind it stands the queen, not the king. The bishop may legally move away, but then the rook captures the queen.

A piece pinned to its king is held by the rules: it may never expose the king. A knight is then stuck. A rook, a bishop or a queen can sometimes still move along the line of the pin, because it still shields the king.`,
        ru: `Здесь ладья связала слона c6, но за ним стоит не король, а ферзь. По правилам слон уйти может, но тогда ладья возьмёт ферзя.

Если же за связанной фигурой стоит король, уйти с линии ей запрещают сами правила. Конь тогда вообще не может ходить. А ладья, слон или ферзь иногда могут ходить по линии связки: короля они по-прежнему прикрывают.`,
        kk: `Мұнда тура c6 пілін байлап тұр, бірақ пілдің артында патша емес, уәзір тұр. Ереже бойынша піл кете алады, бірақ онда тура уәзірді алады.

Байланған тастың артында патша тұрса, оған сызықтан кетуге ереженің өзі тыйым салады. Ондайда ат мүлде жүре алмайды. Ал тура, піл немесе уәзір кейде байлам сызығының бойымен жүре алады, өйткені патшаны бәрібір жауып тұрады.`,
      },
      board: {
        fen: 'r5k1/ppq2ppp/2b5/8/8/8/PP3PPP/2R3K1',
        arrows: [['c1', 'c6']],
        squares: ['c7'],
      },
    },
    {
      type: 'select',
      board: { fen: '1r6/2k2ppp/8/8/1R6/8/PKP5/8' },
      prompt: {
        en: 'Your rook on b4 is pinned to your king. Select every square it may still move to.',
        ru: 'Ваша ладья b4 связана: за ней стоит ваш король. Отметьте все поля, на которые она всё же может пойти.',
        kk: 'Сіздің b4 тураңыз байланған: оның артында өз патшаңыз тұр. Сонда да ол бара алатын барлық шаршыны белгілеңіз.',
      },
      answer: ['b3', 'b5', 'b6', 'b7', 'b8'],
      hint: {
        en: 'The rook has to stay between your king and the black rook, or capture the rook that pins it.',
        ru: 'Ваша ладья должна остаться между вашим королём и чёрной ладьёй или взять ладью, которая её связала.',
        kk: 'Тураңыз өз патшаңыз бен қара тураның арасында қалуы немесе өзін байлап тұрған тураны алуы керек.',
      },
      success: {
        en: 'On the b-file the rook still shields the king and can even capture the rook that pins it, but a move along the rank would expose the king.',
        ru: 'На вертикали b ладья по-прежнему прикрывает короля и может даже взять ладью, которая её связала, а ход по горизонтали открыл бы короля.',
        kk: 'b тік жолында тура патшаны бәрібір жауып тұрады, тіпті өзін байлап тұрған тураны да ала алады. Ал көлденең жолмен жүрсе, патша ашылып қалады.',
      },
    },
    {
      type: 'move',
      title: { en: 'Attack it again', ru: 'Нападите ещё раз', kk: 'Тағы да шабуылдаңыз' },
      // White is a knight down. The pawn on d6 defends the knight, so taking it with the
      // rook loses a rook for a knight.
      board: { fen: 'r3k3/pp3pp1/3p4/4n3/8/8/PPP2PPP/4R1K1 w - - 0 1' },
      prompt: {
        en: 'You play White. Your rook pins the knight on e5, and a pawn defends it. Attack the knight once more so that you win it.',
        ru: 'Вы играете белыми. Ваша ладья связала коня e5, но его защищает пешка. Нападите на коня ещё раз так, чтобы выиграть его.',
        kk: 'Сіз ақ таспен ойнайсыз. Тураңыз e5 шаршысындағы атты байлап тұр, бірақ оны сарбаз қорғайды. Атты ұту үшін оған тағы бір таспен шабуыл жасаңыз.',
      },
      accept: ['f4'],
      wrong: [
        {
          move: 'Rxe5+',
          text: {
            en: 'The pawn on d6 captures the rook, and you have given a rook for a knight that could not move anyway.',
            ru: 'Пешка d6 возьмёт в ответ, и вы отдадите ладью за коня, который и так не мог уйти.',
            kk: 'd6 сарбазы тураны алады, сөйтіп сіз онсыз да кете алмайтын ат үшін турадан айырыласыз.',
          },
        },
      ],
      hint: {
        en: 'The knight cannot move. What is the cheapest thing you can attack it with?',
        ru: 'Конь не может уйти. Нападите на него тем, что у вас дешевле всего.',
        kk: 'Ат кете алмайды. Оған ең арзан тасыңызбен шабуыл жасаңыз.',
      },
      success: {
        en: 'The knight is pinned and cannot run from the pawn, and if the king steps off the file, the pawn captures the knight at once.',
        ru: 'Конь связан и не может уйти из-под боя пешки, а если король сойдёт с вертикали, пешка сразу возьмёт коня.',
        kk: 'Ат байланған, сондықтан сарбаздан қашып кете алмайды. Ал патша тік жолдан кетсе, сарбаз атты бірден алады.',
      },
    },
    {
      type: 'explain',
      title: { en: 'A poor defender', ru: 'Плохой защитник', kk: 'Сенімсіз қорғаушы' },
      text: {
        en: `A pinned piece often only seems to defend.

The black bishop on d4 is attacked by the white rook, and the knight on e6 looks like its defender. But the bishop on b3 pins that knight to the king on g8. If the rook captures on d4, the knight may not capture the rook, so the black bishop is lost for nothing.

When something looks defended, ask whether its defender is free to move.`,
        ru: `Связанная фигура часто защищает только с виду.

Белая ладья напала на чёрного слона d4, и кажется, что его защищает конь e6. Но этого коня связал слон b3: за конём стоит король g8. Если ладья возьмёт на d4, конь не сможет взять её в ответ, и чёрный слон достанется белым даром.

Если фигура выглядит защищённой, проверьте, может ли её защитник ходить.`,
        kk: `Байланған тас көбіне сырт көзге ғана қорғап тұрғандай көрінеді.

Ақ тура қаралардың d4 пілін шабуылдап тұр, ал пілді e6 шаршысындағы ат қорғап тұрған сияқты. Бірақ ол атты b3 пілі байлап тұр: аттың артында g8 патшасы бар. Тура d4 пілін алса, ат тураны ала алмайды, сөйтіп ақтар пілді тегін ұтады.

Тас қорғалған болып көрінсе, қорғаушысы жүре ала ма, соны тексеріңіз.`,
      },
      board: {
        fen: '4r1k1/pp4pp/4n3/8/3b4/1B6/PP3PPP/3R2K1',
        arrows: [
          ['b3', 'e6'],
          ['d1', 'd4'],
        ],
        squares: ['g8'],
      },
    },
    {
      type: 'move',
      // White is a knight down. The pawn on f7 looks after g6, and the bishop pins it.
      board: { fen: '3r2k1/pp3pp1/1n4np/8/8/1B4RP/PP3PP1/6K1 w - - 0 1' },
      prompt: {
        en: 'You play White and are a knight down. One black piece is not really defended. Capture it.',
        ru: 'Вы играете белыми, у вас на коня меньше. Одна чёрная фигура защищена только с виду. Возьмите её.',
        kk: 'Сіз ақ таспен ойнайсыз, бір атыңыз кем. Бір қара тас сырт көзге ғана қорғалған болып көрінеді. Соны алыңыз.',
      },
      accept: ['Rxg6'],
      wrong: [
        {
          move: 'Bxf7+',
          text: {
            en: 'The king simply captures the bishop, and the pawn on f7 was more useful to you where it stood, pinned.',
            ru: 'Король просто возьмёт слона, а связанная пешка f7 была вам полезнее на доске.',
            kk: 'Патша пілді ала салады, ал байланған f7 сарбазы орнында тұрғанда сізге пайдалырақ еді.',
          },
        },
      ],
      hint: {
        en: 'Which black pawn stands between your bishop and the black king? What does it seem to defend?',
        ru: 'Какая чёрная пешка стоит между вашим слоном и чёрным королём? Что она будто бы защищает?',
        kk: 'Піліңіз бен қара патшаның арасында қай қара сарбаз тұр? Ол нені қорғап тұрған сияқты?',
      },
      success: {
        en: 'Your bishop pins the pawn on f7, so the pawn cannot capture the rook: it only seemed to defend the knight.',
        ru: 'Пешку f7 связал ваш слон, и взять ладью она не может: конь был защищён только с виду.',
        kk: 'f7 сарбазын піліңіз байлап тұр, сондықтан ол тураны ала алмайды: ат сырт көзге ғана қорғалған болып көрінген.',
      },
    },
    {
      type: 'line',
      title: { en: 'Pin, then fork', ru: 'Связка и вилка', kk: 'Алдымен байлам, сосын шанышқы' },
      // Nothing defends the bishop on b5, and that is the point: when the queen takes it,
      // she stands where the knight forks her. Were she to stay, the bishop would take her.
      board: { fen: 'r3k1n1/pp3ppp/2q5/5N2/8/8/PP2BPPP/R5K1 w - - 0 1' },
      prompt: {
        en: 'You play White. Pin the queen, even at the price of a bishop, and then win it with a fork.',
        ru: 'Вы играете белыми. Свяжите ферзя, даже ценой слона, а потом выиграйте его вилкой.',
        kk: 'Сіз ақ таспен ойнайсыз. Пілден айырылсаңыз да, уәзірді байлаңыз, содан кейін оны шанышқымен ұтыңыз.',
      },
      moves: ['Bb5', 'Qxb5', 'Nd6+', 'Ke7', 'Nxb5'],
      hint: {
        en: 'First put the bishop on the diagonal of the king and queen. Then look for a knight check.',
        ru: 'Сначала поставьте слона на диагональ, где стоят король и ферзь. Затем ищите шах конём.',
        kk: 'Алдымен пілмен патша мен уәзір тұрған диагональға барыңыз. Содан кейін атпен шах беретін жүріс іздеңіз.',
      },
      success: {
        en: 'The pinned queen could do nothing better than capture the bishop, and then the knight on d6 forked the king and the queen on b5.',
        ru: 'У связанного ферзя не было ничего лучше, чем взять слона, а на b5 его настигла вилка: конь напал на короля и ферзя.',
        kk: 'Байланған уәзірге пілді алудан жақсы жүріс болмады. Содан кейін ат d6 шаршысынан патша мен b5 уәзіріне шанышқы жасады.',
      },
    },
    {
      type: 'move',
      // Mate: the pawn on g2 is pinned by the bishop on b7, the bishop on c5 guards g1, and
      // the queen herself guards h2.
      board: {
        fen: '5rk1/pb1q1ppp/1p6/2b5/5P2/P1N4P/1P4P1/R2QR2K b - - 0 1',
        orientation: 'black',
      },
      prompt: {
        en: 'You play Black. Find the best move.',
        ru: 'Вы играете чёрными. Найдите лучший ход.',
        kk: 'Сіз қара таспен ойнайсыз. Үздік жүрісті табыңыз.',
      },
      accept: ['Qxh3#'],
      anyMate: true,
      wrong: [
        {
          move: 'Bxg2+',
          text: {
            en: 'The king captures the bishop, and the pin that helped you is gone.',
            ru: 'Король возьмёт слона, и связки, которая вам помогала, больше нет.',
            kk: 'Патша пілді алады, сөйтіп сізге көмектесіп тұрған байлам жоғалады.',
          },
        },
        {
          move: 'Qc6',
          text: {
            en: 'This threatens mate on g2, but White has time to defend, and you have something stronger.',
            ru: 'Это угроза мата на g2, но белые успеют защититься, а у вас есть ход сильнее.',
            kk: 'Енді g2 шаршысында мат қаупі бар, бірақ ақтар қорғанып үлгереді, ал сізде бұдан күшті жүріс бар.',
          },
        },
      ],
      hint: {
        en: 'Your bishop on b7 looks at the white king through one pawn. What can that pawn no longer defend?',
        ru: 'Слон b7 смотрит на белого короля через одну пешку. Что эта пешка больше не защищает?',
        kk: 'b7 піліңіз ақ патшаға бір сарбаз арқылы қарап тұр. Ол сарбаз енді нені қорғай алмайды?',
      },
      success: {
        en: 'It is mate: the bishop on b7 pins the pawn on g2, so the pawn cannot capture the queen, and the king has no square, because g1 and h2 are attacked.',
        ru: 'Это мат: пешку g2 связал слон b7, и взять ферзя она не может, а уйти королю некуда, потому что поля g1 и h2 под боем.',
        kk: 'Бұл — мат: g2 сарбазын b7 пілі байлап тұр, сондықтан ол уәзірді ала алмайды. Патшаның да қашатын жері жоқ: g1 және h2 шаршылары шабуыл астында.',
      },
    },
  ],
};
