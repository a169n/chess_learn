import type { Lesson } from '../schema';

// Four mating pictures, each shown and then found on a board of its own.
// The defended queen (steps 1 and 2), queen and bishop on one diagonal as the same
// picture with a far-away defender (3 and 4), rook and knight in the corner (5 and 6),
// the smothered mate in one move (7 and 8) and, to end with, in two (9).
//
// The positions are made up for this lesson. Each mate in one has exactly one mating
// move, and the move that tempts most beside it gets its own feedback: a check that is
// not mate, or a piece that can be taken for nothing.
export const lesson: Lesson = {
  id: 'mating-patterns',
  title: { en: 'First mating patterns', ru: 'Типичные маты' },
  summary: {
    en: 'Four checkmates to know by sight: the defended queen, queen and bishop, rook and knight, and the smothered mate.',
    ru: 'Четыре мата, которые стоит знать в лицо: ферзь под защитой, ферзь со слоном, ладья с конём и спёртый мат.',
  },
  puzzleTheme: 'mateIn2',
  steps: [
    {
      type: 'explain',
      title: { en: 'Pictures to remember', ru: 'Картинки, которые стоит запомнить' },
      text: {
        en: `Some checkmates come up again and again. Players remember them as pictures, called **mating patterns**, and look for them on the board. This lesson shows four of them.

The first: the queen stands next to the enemy king, and a piece or a pawn defends the queen. The king cannot capture a defended queen, and the queen takes away the squares around the king. Here the pawn on h6 defends the queen on g7: checkmate.`,
        ru: `Некоторые маты повторяются из партии в партию. Их называют **типичными**: шахматисты запоминают их как картинки и ищут на доске. В этом уроке таких картинок четыре.

Первая: ферзь стоит вплотную к чужому королю, а самого ферзя защищает своя фигура или пешка. Взять защищённого ферзя король не может, а соседние поля ферзь у него отнимает. Здесь ферзя на g7 защищает пешка h6: это мат.`,
      },
      board: { fen: '6k1/5pQp/6pP/8/8/8/5PP1/6K1', arrows: [['h6', 'g7']] },
    },
    {
      type: 'move',
      // The defender is a knight this time, and the king has castled long. On c7 the
      // queen would be defended as well, but there the rook takes it: the wrong check
      // that shows what the picture needs.
      board: { fen: '1kr5/ppp1q1pp/8/QN6/8/8/5PPP/6K1 w - - 0 1' },
      prompt: {
        en: 'You play White. Give checkmate as in the first picture: the queen next to the king, and defended.',
        ru: 'Вы играете белыми. Поставьте мат, как на первой картинке: ферзь вплотную к королю и под защитой.',
      },
      accept: ['Qxa7#'],
      anyMate: true,
      wrong: [
        {
          move: 'Qxc7+',
          text: {
            en: 'The knight defends the queen here as well, but that stops only the king: the rook on c8 captures the queen.',
            ru: 'Конь защищает ферзя и здесь, но это останавливает только короля: ферзя возьмёт ладья c8.',
          },
        },
        {
          move: 'Nxa7',
          text: {
            en: 'The right square, but the knight gives no check from there: the queen should capture the pawn, and the knight should defend the queen.',
            ru: 'Поле верное, но шаха конь оттуда не объявляет: брать пешку должен ферзь, а конь — защищать ферзя.',
          },
        },
      ],
      hint: {
        en: 'Find a square next to the black king that your knight defends and that Black guards only with the king.',
        ru: 'Найдите рядом с чёрным королём поле, которое защищает ваш конь, а из чёрных фигур — только сам король.',
      },
      success: {
        en: "The knight defends the queen on a7, so the king cannot capture it; the queen covers a8, and Black's own rook and pawns block the other squares.",
        ru: 'Ферзя на a7 защищает конь, поэтому король взять его не может; поле a8 отнимает сам ферзь, а остальные заняты чёрными ладьёй и пешками.',
      },
    },
    {
      type: 'explain',
      title: { en: 'Queen and bishop on one diagonal', ru: 'Ферзь и слон на одной диагонали' },
      text: {
        en: `The second picture is the first one with the defender far away. The queen and the bishop stand on one diagonal, the queen in front, and both aim at h7, the square next to the castled king.

Only the king defends h7. The queen captures the pawn, Qxh7#: the bishop defends the queen from behind, and the king has no square left.

When your queen and bishop line up like this, look at h7.`,
        ru: `Вторая картинка похожа на первую, только защитник далеко. Ферзь и слон стоят на одной диагонали, ферзь впереди, и оба нацелены на поле h7 рядом с королём, который сделал рокировку.

Поле h7 защищает только король. Ферзь берёт пешку: Ф:h7#. Слон защищает ферзя сзади, и свободных полей у короля нет.

Когда ваши ферзь и слон выстроились так, посмотрите на поле h7.`,
      },
      board: { fen: '5rk1/5ppp/8/8/8/3Q4/2B2PPP/6K1', arrows: [['d3', 'h7']] },
    },
    {
      type: 'move',
      // The pawn on e5 has driven the knight away from f6, the square from which it
      // guards h7. The bishop on b4 hangs: a free piece to tempt the learner away from
      // the mate.
      board: { fen: '3q1rk1/3n1ppp/4p3/4P3/1b2Q3/3B4/5PPP/5RK1 w - - 0 1' },
      prompt: {
        en: 'You play White. Your queen and your bishop stand on one diagonal. Give checkmate.',
        ru: 'Вы играете белыми. Ваши ферзь и слон стоят на одной диагонали. Поставьте мат.',
      },
      accept: ['Qxh7#'],
      anyMate: true,
      wrong: [
        {
          move: 'Qxb4',
          text: {
            en: 'The bishop was undefended, but you had something better: checkmate ends the game at once.',
            ru: 'Слон стоял без защиты, но у вас было кое-что получше: мат сразу заканчивает партию.',
          },
        },
      ],
      hint: {
        en: 'Follow the diagonal of your queen and bishop to its end.',
        ru: 'Пройдите взглядом по диагонали, на которой стоят ферзь и слон, до самого конца.',
      },
      success: {
        en: "The bishop defends the queen on h7, so the king cannot capture it; the queen covers h8, and Black's own rook and pawns block the rest.",
        ru: 'Ферзя на h7 защищает слон, поэтому король взять его не может; поле h8 ферзь держит под боем, а остальные заняты чёрными ладьёй и пешками.',
      },
    },
    {
      type: 'select',
      title: { en: 'Rook and knight in the corner', ru: 'Ладья и конь в углу' },
      // The third picture is worked out rather than told: the arrow shows the rook's
      // check, and the learner finds what the knight adds to it.
      board: { fen: '7k/R7/5N2/8/5P2/1p4K1/8/1r6', arrows: [['a7', 'h7']] },
      prompt: {
        en: 'The third picture: rook and knight against a king in the corner. The rook is about to give check on h7. Select the two squares next to the black king that the knight attacks.',
        ru: 'Третья картинка: ладья и конь против короля в углу. Ладья сейчас объявит шах с поля h7. Отметьте два поля рядом с чёрным королём, которые держит под боем конь.',
      },
      answer: ['g8', 'h7'],
      hint: {
        en: 'Three squares are next to the king: g8, g7 and h7. The knight on f6 reaches two of them.',
        ru: 'Рядом с королём три поля: g8, g7 и h7. До двух из них достаёт конь с f6.',
      },
      success: {
        en: 'The knight attacks g8 and h7: it will defend the rook on h7 and keep the king out of g8, while the rook itself will take away g7, so Rh7 is checkmate.',
        ru: 'Конь держит под боем поля g8 и h7: он защитит ладью на h7 и не пустит короля на g8, а поле g7 отнимет сама ладья, поэтому Лh7 — мат.',
      },
    },
    {
      type: 'move',
      // The same picture in White's corner, seen from Black's side. The check on the
      // back rank lets the king out to g2.
      board: { fen: '6k1/5ppp/8/8/8/5nP1/PP2r2P/R1B4K b - - 0 1', orientation: 'black' },
      prompt: {
        en: 'Now you play Black. The white king is in the corner, and your knight is already in place. Give checkmate.',
        ru: 'Теперь вы играете чёрными. Белый король в углу, а ваш конь уже на месте. Поставьте мат.',
      },
      accept: ['Rxh2#'],
      anyMate: true,
      wrong: [
        {
          move: 'Re1+',
          text: {
            en: 'That is check, but from e1 the rook no longer guards g2, and the king escapes there.',
            ru: 'Это шах, но с e1 ладья уже не держит под боем поле g2, и король уйдёт туда.',
          },
        },
      ],
      hint: {
        en: 'Your knight on f3 attacks g1 and h2. Which of the two squares can the rook reach?',
        ru: 'Ваш конь на f3 держит под боем поля g1 и h2. На какое из них может встать ладья?',
      },
      success: {
        en: 'The knight defends the rook on h2 and guards g1, and the rook takes away g2: the picture works in any corner and for either side.',
        ru: 'Конь защищает ладью на h2 и не пускает короля на g1, а ладья отнимает g2: такой мат возможен в любом углу, и у белых, и у чёрных.',
      },
    },
    {
      type: 'explain',
      title: { en: 'The smothered mate', ru: 'Спёртый мат' },
      text: {
        en: `For the fourth picture a single knight is enough. The black king is in the corner, walled in by its own rook and pawns: it has no free square. A knight gives check, and that is mate.

This is the **smothered mate**. Only a knight can give this mate: the knight jumps over the wall, and its check cannot be blocked. Black's one hope would be to capture the knight.`,
        ru: `Для четвёртой картинки хватает одного коня. Чёрный король стоит в углу, и его со всех сторон окружают свои же ладья и пешки: свободного поля нет. Конь объявляет шах, и это мат.

Такой мат называют **спёртым**. Поставить его может только конь: он перепрыгивает через фигуры и пешки, а закрыться от его шаха нельзя. Спасти чёрных могло бы только взятие коня.`,
      },
      board: { fen: '6rk/5Npp/8/8/8/8/5PPP/6K1', arrows: [['f7', 'h8']] },
    },
    {
      type: 'move',
      // The wall stands in the other corner. From b6 the knight gives check as well,
      // but there the pawn takes it.
      board: { fen: 'kr3b2/pp4pp/8/3N4/7q/P6P/5PP1/3Q2K1 w - - 0 1' },
      prompt: {
        en: 'You play White. Black has more pieces, but look at the black king: it has no free square. Give checkmate.',
        ru: 'Вы играете белыми. У чёрных больше фигур, но посмотрите на их короля: свободных полей у него нет. Поставьте мат.',
      },
      accept: ['Nc7#'],
      anyMate: true,
      wrong: [
        {
          move: 'Nb6+',
          text: {
            en: 'That is check, but the pawn on a7 captures the knight: choose the square that no black piece or pawn guards.',
            ru: 'Это шах, но коня возьмёт пешка a7: нужно поле, на котором его не сможет взять ни одна чёрная фигура или пешка.',
          },
        },
      ],
      hint: {
        en: 'When a king cannot move, any check is checkmate, as long as the checking piece cannot be captured and the check cannot be blocked.',
        ru: 'Если королю некуда ходить, любой шах — это мат, когда от него нельзя закрыться, а фигуру, которая его объявила, нельзя взять.',
      },
      success: {
        en: 'The king on a8 is shut in by its own rook and pawns, and nothing can capture the knight on c7: a smothered mate in another corner.',
        ru: 'Король на a8 заперт своими же ладьёй и пешками, а взять коня на c7 нечем: спёртый мат, только в другом углу.',
      },
    },
    {
      type: 'line',
      // The smothered mate in two. The king cannot take the queen on g8, which the
      // knight defends, so the rook has to, and that is the only legal move. Nf7+ only
      // repeats the position, and any other first move loses: Black is far ahead in
      // material and is about to mate on e1.
      board: { fen: 'r3r2k/pp4pp/7N/8/8/1Q6/P2q2PP/7K w - - 0 1' },
      prompt: {
        en: 'You play White. Give checkmate in two moves.',
        ru: 'Вы играете белыми. Поставьте мат в два хода.',
      },
      moves: ['Qg8+', 'Rxg8', 'Nf7#'],
      hint: {
        en: 'The picture is almost complete: only g8 is still empty. Black can be forced to fill it.',
        ru: 'Картинка почти готова: свободно только поле g8. Чёрных можно заставить его занять.',
      },
      success: {
        en: 'The knight defended the queen on g8, so only the rook could capture it, and that filled the last free square next to the king: a queen is a fair price for a smothered mate.',
        ru: 'Ферзя на g8 защищал конь, поэтому взять его могла только ладья, и она заняла последнее свободное поле возле своего короля: за спёртый мат не жалко и ферзя.',
      },
    },
  ],
};
