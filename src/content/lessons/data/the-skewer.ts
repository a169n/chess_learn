import type { Lesson } from '../schema';

// What a skewer is (steps 1 and 2), the check that wins a rook (3), the skewer beside the
// pin (4), a skewer on a long diagonal (5), the skewer of a queen, which needs a defended
// square (6 and 7), a skewer that has to be prepared (8), and a last exercise from Black's
// side in which a free bishop is the wrong thing to take (9).
//
// The positions are made up for this lesson; the trap of step 8 is a well-known one of rook
// endgames, set up here by itself. In the other move and line steps the learner is behind
// before the answer and about level after it.
export const lesson: Lesson = {
  id: 'the-skewer',
  title: { en: 'The skewer', ru: 'Линейный удар', kk: 'Өтпелі соққы' },
  summary: {
    en: 'A pin turned round: the more valuable piece stands in front, has to move, and the one behind it is captured.',
    ru: 'Связка наоборот: впереди стоит более ценная фигура. Ей приходится уйти, и вы берёте ту, что стояла за ней.',
    kk: 'Байламның керісі: алда құндырақ тас тұр. Ол кетуге мәжбүр болады да, сіз артындағы тасты аласыз.',
  },
  puzzleTheme: 'skewer',
  steps: [
    {
      type: 'explain',
      title: { en: 'A pin turned round', ru: 'Связка наоборот', kk: 'Байламның керісі' },
      text: {
        en: `The white bishop gives check. The king has to leave the diagonal, and then the bishop captures the rook on b7, which stood behind the king.

This is a **skewer**: an attack along a line on two pieces, with the more valuable one in front. In a pin the front piece cannot leave without loss, or cannot leave at all. In a skewer it has to leave, and the piece behind it is usually lost.

Bishops, rooks and queens can skewer.`,
        ru: `Белый слон объявил шах. Королю придётся уйти с диагонали, и тогда слон возьмёт ладью b7, которая стояла за королём.

Это **линейный удар**: нападение по одной линии сразу на две фигуры, из которых более ценная стоит впереди. При связке передняя фигура не может уйти без потерь или не может уйти вовсе. При линейном ударе ей приходится уйти, и задняя обычно пропадает.

Линейный удар наносят слон, ладья и ферзь.`,
        kk: `Ақ піл шах берді. Патша диагональдан кетуге мәжбүр, содан кейін піл оның артында тұрған b7 турасын алады.

Бұл — **өтпелі соққы**: бір сызықта тұрған екі тасқа қатар шабуыл жасау, мұнда құндырақ тас алда тұрады. Байламда алдыңғы тас шығынсыз кете алмайды немесе мүлде кете алмайды. Өтпелі соққыда ол кетуге мәжбүр, сонда артындағы тасты әдетте ұтасыз.

Өтпелі соққыны піл, тура және уәзір бере алады.`,
      },
      board: {
        fen: '8/1r3ppp/8/3k4/8/5B2/5PPP/6K1',
        arrows: [['f3', 'd5']],
        squares: ['b7'],
      },
    },
    {
      type: 'select',
      // From d3 the rook gives check with nothing behind the king; from h3 it attacks the
      // black rook alone.
      board: { fen: '8/8/8/3k3r/8/R7/8/8' },
      prompt: {
        en: 'The white rook can go to a square from which it skewers the black king and the rook behind it. Select that square.',
        ru: 'С одного поля белая ладья нанесёт линейный удар: объявит шах королю, а за ним будет стоять чёрная ладья. Отметьте это поле.',
        kk: 'Ақ тура бір шаршыдан өтпелі соққы бере алады: патшаға шах береді, ал патшаның артында қара тура тұрады. Сол шаршыны белгілеңіз.',
      },
      answer: ['a5'],
      hint: {
        en: 'The king and the black rook stand on the same line. Your rook has to come to that line too, on the side of the king.',
        ru: 'Король и чёрная ладья стоят на одной линии. Вашей ладье нужно встать на неё со стороны короля.',
        kk: 'Патша мен қара тура бір сызықта тұр. Ақ тура сол сызыққа патша жағынан келуі керек.',
      },
      success: {
        en: 'From a5 the rook gives check along the rank, and when the king steps off it, the way to the rook on h5 is open.',
        ru: 'С поля a5 ладья объявит шах по горизонтали, король сойдёт с неё, и путь к ладье h5 откроется.',
        kk: 'Тура a5 шаршысынан көлденең жол бойымен шах береді. Патша бұл көлденең жолдан кеткен соң, h5 турасына жол ашылады.',
      },
    },
    {
      type: 'move',
      title: { en: 'Check first', ru: 'Начните с шаха', kk: 'Алдымен шах беріңіз' },
      board: { fen: '4r3/pp4pp/1n3p2/4k3/8/8/5PPP/2R3K1 w - - 0 1' },
      prompt: {
        en: 'You play White. Win the black rook.',
        ru: 'Вы играете белыми. Выиграйте чёрную ладью.',
        kk: 'Сіз ақ таспен ойнайсыз. Қара тураны ұтыңыз.',
      },
      accept: ['Re1+'],
      wrong: [
        {
          move: 'Rc5+',
          text: {
            en: 'That is check, but nothing stands behind the king on this rank: it moves away, and you have won nothing.',
            ru: 'Это шах, но за королём на этой горизонтали никого нет: он уйдёт, и вы ничего не выиграете.',
            kk: 'Бұл — шах, бірақ бұл көлденең жолда патшаның артында ештеңе жоқ: ол кетеді де, сіз ештеңе ұтпайсыз.',
          },
        },
        {
          move: 'f4+',
          text: {
            en: 'That is check, but nothing defends the pawn on f4, and the king simply captures it.',
            ru: 'Это шах, но пешку f4 никто не защищает, и король просто возьмёт её.',
            kk: 'Бұл — шах, бірақ f4 сарбазын ешбір тас қорғамайды, сондықтан патша оны ала салады.',
          },
        },
      ],
      hint: {
        en: 'Which line do the black king and the black rook share?',
        ru: 'На какой общей линии стоят чёрные король и ладья?',
        kk: 'Қара патша мен қара тура қай сызықта бірге тұр?',
      },
      success: {
        en: 'The king has to leave the e-file, and your rook captures the one on e8.',
        ru: 'Королю придётся уйти с вертикали e, и ваша ладья возьмёт ладью e8.',
        kk: 'Патша e тік жолынан кетуге мәжбүр, содан кейін ақ тураңыз e8 турасын алады.',
      },
    },
    {
      type: 'choice',
      // The diagonal and the rook of step 1, now with the cheaper piece in front.
      board: {
        fen: '6k1/1r3ppp/8/3n4/8/8/5PBP/6K1',
        arrows: [['g2', 'd5']],
        squares: ['b7'],
      },
      prompt: {
        en: 'The bishop attacks the knight on d5, and behind the knight stands the rook on b7. What is this?',
        ru: 'Слон напал на коня d5, а за конём стоит ладья b7. Что это?',
        kk: 'Піл d5 шаршысындағы атты шабуылдап тұр, ал аттың артында b7 турасы тұр. Бұл қандай тәсіл?',
      },
      options: [
        { en: 'A skewer', ru: 'Линейный удар', kk: 'Өтпелі соққы' },
        { en: 'A fork', ru: 'Вилка', kk: 'Шанышқы' },
        { en: 'A pin', ru: 'Связка', kk: 'Байлам' },
      ],
      answer: 2,
      explain: {
        en: 'A pin. The less valuable piece is in front: if the knight leaves, the bishop captures the rook. In a skewer it is the other way round, with the more valuable piece in front.',
        ru: 'Связка. Впереди стоит менее ценная фигура: если конь уйдёт, слон возьмёт ладью. При линейном ударе наоборот: впереди стоит более ценная.',
        kk: 'Байлам. Алда арзанырақ тас тұр: ат кетсе, піл тураны алады. Өтпелі соққыда керісінше: алда құндырақ тас тұрады.',
      },
    },
    {
      type: 'line',
      // The king and the rook share the long diagonal, with two empty squares between
      // them. White has four other checks, and none of them wins anything.
      board: { fen: '7r/1p3p2/rn4p1/4k2p/8/P7/5PPP/2BR2K1 w - - 0 1' },
      prompt: {
        en: 'You play White. Win a rook with a skewer.',
        ru: 'Вы играете белыми. Выиграйте ладью линейным ударом.',
        kk: 'Сіз ақ таспен ойнайсыз. Өтпелі соққымен тураны ұтыңыз.',
      },
      moves: ['Bb2+', 'Ke6', 'Bxh8'],
      hint: {
        en: 'Look along the diagonal from the king to the corner behind it.',
        ru: 'Посмотрите на диагональ, которая ведёт от короля в угол за его спиной.',
        kk: 'Патшадан оның артындағы бұрышқа дейін созылған диагональға қараңыз.',
      },
      success: {
        en: 'The bishop gave check along the long diagonal, the king had to step aside, and the rook in the corner behind it was lost.',
        ru: 'Слон объявил шах по большой диагонали, королю пришлось отойти, и ладья в углу за ним пропала.',
        kk: 'Піл ұзын диагональ бойымен шах берді, патша диагональдан кетуге мәжбүр болды, сондықтан қаралар оның артындағы бұрышта тұрған турадан айырылды.',
      },
    },
    {
      type: 'explain',
      title: { en: 'The queen in front', ru: 'Впереди ферзь', kk: 'Алда уәзір тұрғанда' },
      text: {
        en: `A skewer works without check too. Here the bishop attacks the queen, and behind the queen stands the rook on f8. The queen is worth far more than a bishop, so it leaves, and the bishop captures the rook.

But a queen can hit back along the same line. So the bishop must be defended: if the queen captures it on a3, the pawn on b2 captures the queen.`,
        ru: `Линейный удар бывает и без шаха. Здесь слон напал на ферзя, а за ферзём стоит ладья f8. Ферзь намного дороже слона и потому уйдёт, а слон возьмёт ладью.

Но ферзь может ударить по той же линии в ответ. Поэтому слон должен быть защищён: если ферзь возьмёт его на a3, пешка b2 возьмёт ферзя.`,
        kk: `Өтпелі соққы шахсыз да болады. Мұнда піл уәзірді шабуылдап тұр, ал уәзірдің артында f8 турасы бар. Уәзір пілден әлдеқайда қымбат, сондықтан ол кетеді, ал піл тураны алады.

Бірақ уәзір сол сызық бойымен қарсы соққы бере алады. Сондықтан піл қорғалған болуы керек: уәзір оны a3 шаршысында алса, b2 сарбазы уәзірді алады.`,
      },
      board: {
        fen: '5rk1/pp4pp/3q4/8/8/B7/PP3PPP/5RK1',
        arrows: [['a3', 'd6']],
        squares: ['f8'],
      },
    },
    {
      type: 'move',
      // Bg4 is guarded by the pawn on h3. Bc4 pins the queen to the king, but nothing
      // guards c4.
      board: { fen: '2r2rk1/pp4pp/4q3/8/8/7P/PP2BPP1/1Q3RK1 w - - 0 1' },
      prompt: {
        en: 'You play White. Skewer the queen and a rook.',
        ru: 'Вы играете белыми. Нанесите линейный удар по ферзю и ладье.',
        kk: 'Сіз ақ таспен ойнайсыз. Уәзір мен тураға өтпелі соққы беріңіз.',
      },
      accept: ['Bg4'],
      wrong: [
        {
          move: 'Bc4',
          text: {
            en: 'This pins the queen, but nothing defends the bishop on c4, so the queen captures it.',
            ru: 'Это связка, но слона на c4 никто не защищает, и ферзь его возьмёт.',
            kk: 'Бұл — уәзірді байлау, бірақ c4 пілін ешбір тас қорғамайды, сондықтан уәзір оны алады.',
          },
        },
        {
          move: 'Bf3',
          text: {
            en: 'From f3 the bishop attacks only a pawn, but you need to attack the queen.',
            ru: 'С f3 слон напал только на пешку, а нужно напасть на ферзя.',
            kk: 'Піл f3 шаршысынан тек сарбазды шабуылдайды, ал уәзірді шабуылдау керек.',
          },
        },
      ],
      hint: {
        en: 'Which rook stands on the same diagonal as the queen? Find a defended square on that diagonal.',
        ru: 'Какая ладья стоит с ферзём на одной диагонали? Найдите на этой диагонали защищённое поле.',
        kk: 'Қай тура уәзірмен бір диагональда тұр? Сол диагональдан қорғалған шаршы табыңыз.',
      },
      success: {
        en: 'The queen has to leave, and the bishop captures the rook on c8; if the queen captures the bishop instead, the pawn on h3 captures the queen.',
        ru: 'Ферзю придётся уйти, и слон возьмёт ладью c8, а если ферзь возьмёт слона, пешка h3 возьмёт ферзя.',
        kk: 'Уәзір кетуге мәжбүр, сонда піл c8 турасын алады. Ал уәзір пілді алса, h3 сарбазы уәзірді алады.',
      },
    },
    {
      type: 'line',
      title: { en: 'Set the trap', ru: 'Поставьте ловушку', kk: 'Тұзақ құрыңыз' },
      // Ra8 threatens h8=Q. The rook on a8 cannot be reached by the king on c7, as it could
      // be on b8, and from a7 it gives check along the whole seventh rank. The white king on g2
      // leaves Black no useful check first: Rh2+ loses the rook at once.
      board: { fen: '7R/2k4P/1p6/7r/6p1/8/6K1/8 w - - 0 1' },
      prompt: {
        en: 'You play White. Your rook stands in the way of your own pawn. Move the rook so that Black must capture the pawn and loses a rook for it.',
        ru: 'Вы играете белыми. Ваша ладья мешает вашей же пешке пройти. Уведите ладью так, чтобы чёрным пришлось взять пешку и отдать за неё свою ладью.',
        kk: 'Сіз ақ таспен ойнайсыз. Тураңыз өз сарбазыңыздың жолын жауып тұр. Турамен мынадай жүріс табыңыз: қаралар сарбазды алуға мәжбүр болсын да, сол үшін турасынан айырылсын.',
      },
      moves: ['Ra8', 'Rxh7', 'Ra7+', 'Kd6', 'Rxh7'],
      hint: {
        en: 'When the black rook captures on h7, it stands on the same rank as its king. From which side can you give check along that rank?',
        ru: 'Взяв на h7, чёрная ладья встанет на одну горизонталь со своим королём. С какой стороны объявить шах по этой горизонтали?',
        kk: 'Қара тура h7 шаршысындағы сарбазды алса, өз патшасымен бір көлденең жолда тұрады. Сол көлденең жолмен қай жақтан шах беруге болады?',
      },
      success: {
        en: 'The pawn threatened to become a queen, so the black rook had to capture it. Then the check from a7 won that rook, because it stood behind the king.',
        ru: 'Пешка грозила стать ферзём, чёрной ладье пришлось её взять, и шах с поля a7 выиграл эту ладью, потому что она стояла за королём.',
        kk: 'Сарбаз уәзірге айналғалы тұрды, сондықтан қара тура оны алуға мәжбүр болды. Содан кейін сіз a7 шаршысынан шах беріп, сол тураны ұттыңыз, өйткені ол патшаның артында тұрды.',
      },
    },
    {
      type: 'move',
      // White has a queen and a bishop for the rook. Rxg1 wins the bishop and leaves the
      // queen on the board. After Rd1+ no white piece can come between, and no king move
      // defends the queen.
      board: {
        fen: '8/p2Q1pkp/6p1/8/3K4/8/PP3PPP/2r3B1 b - - 0 1',
        orientation: 'black',
      },
      prompt: {
        en: 'You play Black. Find the best move.',
        ru: 'Вы играете чёрными. Найдите лучший ход.',
        kk: 'Сіз қара таспен ойнайсыз. Үздік жүрісті табыңыз.',
      },
      accept: ['Rd1+'],
      wrong: [
        {
          move: 'Rxg1',
          text: {
            en: 'The bishop is free, but White keeps the queen, and you can win something much bigger.',
            ru: 'Слон достался даром, но у белых остался ферзь, а выиграть можно гораздо больше.',
            kk: 'Пілді тегін алдыңыз, бірақ ақтардың уәзірі қалды, ал сіз бұдан әлдеқайда көп ұта алар едіңіз.',
          },
        },
        {
          move: 'Rc4+',
          text: {
            en: 'That is check, but the king simply captures the rook.',
            ru: 'Это шах, но король просто возьмёт ладью.',
            kk: 'Бұл — шах, бірақ патша тураны ала салады.',
          },
        },
        {
          move: 'Rc7',
          text: {
            en: 'The rook attacks the queen, but nothing defends the rook, so the queen captures it.',
            ru: 'Ладья напала на ферзя, но сама без защиты, и ферзь её возьмёт.',
            kk: 'Тура уәзірді шабуылдап тұр, бірақ өзі қорғаусыз, сондықтан уәзір оны алады.',
          },
        },
      ],
      hint: {
        en: 'See which white pieces share a line, and which of them stands in front.',
        ru: 'Посмотрите, какие белые фигуры стоят на одной линии и какая из них впереди.',
        kk: 'Қай ақ тастар бір сызықта тұрғанын және олардың қайсысы алда екенін қараңыз.',
      },
      success: {
        en: 'The king has to leave the d-file, and the rook captures the queen that stood behind the king: a queen is worth far more than the bishop on g1.',
        ru: 'Королю придётся уйти с вертикали d, и ладья возьмёт ферзя, который стоял за королём, а ферзь намного ценнее слона g1.',
        kk: 'Патша d тік жолынан кетуге мәжбүр, содан кейін тура оның артында тұрған уәзірді алады, ал уәзір g1 пілінен әлдеқайда құнды.',
      },
    },
  ],
};
