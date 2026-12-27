import type { Lesson } from '../schema';

// Practice: seven mates in one, each given by another piece, from easy to hard. After a
// reminder of how to look for mate (step 1) come the queen, the rook, the bishop, the
// knight and a pawn (2 to 6), with the piece named in the prompt. The last two name
// nothing: a position whose obvious check is not mate (7), and a mate that works only
// because a pawn may not leave its king in check (8).
//
// The positions are made up for this lesson. Each has exactly one mating move, so that
// the success text describes the move the learner made.
export const lesson: Lesson = {
  id: 'mate-in-one',
  title: { en: 'Mate in one', ru: 'Мат в один ход' },
  summary: {
    en: 'Practice: find checkmate in one move with the queen, the rook, the bishop, the knight and even a pawn.',
    ru: 'Практика: найдите мат в один ход ферзём, ладьёй, слоном, конём и даже пешкой.',
  },
  puzzleTheme: 'mateIn1',
  steps: [
    {
      type: 'explain',
      title: { en: 'How to look for mate', ru: 'Как искать мат' },
      text: {
        en: `Each position in this lesson has a mate in one move. The queen, the rook, the bishop, the knight and a pawn give it in turn.

To find it, look at every check you can give and ask three questions: can the king step away, can the checking piece be captured, can the check be blocked?

Here the queen can give check on f7 or on h7. On f7 the rook captures it. On h7 the knight defends it and the king has no square: mate.`,
        ru: `В каждой позиции этого урока есть мат в один ход. Ставить его будут по очереди ферзь, ладья, слон, конь и пешка.

Чтобы найти мат, переберите все шахи и к каждому задайте три вопроса: может ли король уйти, можно ли взять того, кто объявил шах, можно ли закрыться?

Здесь ферзь может объявить шах на f7 или на h7. На f7 его возьмёт ладья. А на h7 ферзя защищает конь, и королю некуда уйти — это мат.`,
      },
      board: {
        fen: '5rk1/5ppp/8/6NQ/8/8/5PPP/6K1 w - - 0 1',
        arrows: [
          ['h5', 'f7'],
          ['h5', 'h7'],
        ],
      },
    },
    {
      type: 'move',
      title: { en: 'The queen', ru: 'Ферзь' },
      // The picture of step 1 with another defender: the rook at the far end of the file.
      board: { fen: '5rk1/pp3pb1/6p1/q7/7Q/8/PPP5/2K4R w - - 0 1' },
      prompt: {
        en: 'You play White. Give checkmate with the queen.',
        ru: 'Вы играете белыми. Поставьте мат ферзём.',
      },
      accept: ['Qh7#'],
      anyMate: true,
      wrong: [
        {
          move: 'Qh8+',
          text: {
            en: 'That is check, but the bishop captures the queen.',
            ru: 'Это шах, но ферзя возьмёт слон.',
          },
        },
      ],
      hint: {
        en: 'The queen needs a square next to the king on which another white piece defends it.',
        ru: 'Ферзю нужно поле вплотную к королю, на котором его защитит другая белая фигура.',
      },
      success: {
        en: "The rook defends the queen on h7, so the king cannot capture it, and the queen attacks h8. Black's own rook, bishop and pawn stand on f8, g7 and f7.",
        ru: 'На h7 ферзя защищает ладья, поэтому король не может его взять, поле h8 под боем ферзя, а на f8, g7 и f7 стоят чёрные ладья, слон и пешка.',
      },
    },
    {
      type: 'move',
      title: { en: 'The rook', ru: 'Ладья' },
      board: { fen: '7k/pp5p/8/8/1nB5/8/PP1r3P/6RK w - - 0 1' },
      prompt: {
        en: 'You play White. Give checkmate with the rook.',
        ru: 'Вы играете белыми. Поставьте мат ладьёй.',
      },
      accept: ['Rg8#'],
      anyMate: true,
      wrong: [
        {
          move: 'Rg7',
          text: {
            en: 'From g7 the rook does not give check, and nothing defends it there: the king captures it.',
            ru: 'С g7 ладья не объявляет шах, и никто её там не защищает: король её возьмёт.',
          },
        },
      ],
      hint: {
        en: 'A rook may land right next to the king if another white piece defends it there.',
        ru: 'Ладья может встать вплотную к королю, если там её защитит другая белая фигура.',
      },
      success: {
        en: "The bishop defends the rook on g8, so the king cannot capture it, and the rook attacks g7, while the king's own pawn stands on h7.",
        ru: 'На g8 ладью защищает слон, поэтому король не может её взять, поле g7 под боем ладьи, а на h7 стоит чёрная пешка.',
      },
    },
    {
      type: 'move',
      title: { en: 'The bishop', ru: 'Слон' },
      board: { fen: '2k3r1/ppp5/4b3/8/8/8/PP5P/R5BK b - - 0 1', orientation: 'black' },
      prompt: {
        en: 'You play Black. Give checkmate with the bishop.',
        ru: 'Вы играете чёрными. Поставьте мат слоном.',
      },
      accept: ['Bd5#'],
      anyMate: true,
      wrong: [
        {
          move: 'Rxg1+',
          text: {
            en: 'That is check, but the white king or the white rook captures your rook.',
            ru: 'Это шах, но вашу ладью возьмёт белый король или белая ладья.',
          },
        },
      ],
      hint: {
        en: 'The white king stands in the corner, at the end of one of the two longest diagonals.',
        ru: 'Белый король стоит в углу — в конце одной из двух самых длинных диагоналей.',
      },
      success: {
        en: "The bishop gives check along the diagonal that ends in the corner h1, and on the way it attacks g2. White's own bishop and pawn stand on g1 and h2, and nothing can capture your bishop or block the check.",
        ru: 'Слон объявил шах по диагонали, которая ведёт в угол h1, и по пути держит под боем g2, на g1 и h2 стоят белые слон и пешка, а взять вашего слона или закрыться от него белым нечем.',
      },
    },
    {
      type: 'move',
      title: { en: 'The knight', ru: 'Конь' },
      board: { fen: '1kr5/1pp5/8/4N3/8/8/5qPP/R6K w - - 0 1' },
      prompt: {
        en: 'You play White. Give checkmate with the knight.',
        ru: 'Вы играете белыми. Поставьте мат конём.',
      },
      accept: ['Nd7#'],
      anyMate: true,
      wrong: [
        {
          move: 'Nc6+',
          text: {
            en: 'That is check, but the pawn on b7 captures the knight.',
            ru: 'Это шах, но пешка b7 возьмёт коня.',
          },
        },
        {
          move: 'Ra8+',
          text: {
            en: 'Nothing defends the rook on a8, so the king captures it.',
            ru: 'На a8 ладью никто не защищает, и король её возьмёт.',
          },
        },
      ],
      hint: {
        en: 'Your rook already attacks every square of the a-file. Look for a check with the knight from a square that no black piece attacks.',
        ru: 'Ваша ладья уже держит под боем всю вертикаль a. Найдите шах конём с такого поля, где чёрные не смогут его взять.',
      },
      success: {
        en: "The rook attacks a7 and a8, and Black's own rook and pawns stand on c8, b7 and c7. Nothing can capture the knight, and a knight's check cannot be blocked.",
        ru: 'Ладья держит под боем a7 и a8, на c8, b7 и c7 стоят чёрные ладья и пешки, взять коня чёрным нечем, а закрыться от него нельзя.',
      },
    },
    {
      type: 'move',
      title: { en: 'A pawn', ru: 'Пешка' },
      board: { fen: '8/p7/6p1/7p/7k/4BP2/1P4PK/1r6 w - - 0 1' },
      prompt: {
        en: 'You play White. The black king has walked too far forward. Give checkmate with a pawn.',
        ru: 'Вы играете белыми. Чёрный король зашёл слишком далеко. Поставьте мат пешкой.',
      },
      accept: ['g3#'],
      anyMate: true,
      wrong: [
        {
          move: 'g4',
          text: {
            en: 'From g4 the pawn does not attack the king: a pawn attacks only the two squares diagonally in front of it.',
            ru: 'С g4 пешка на короля не нападает: берёт она только по диагонали вперёд, на соседнее поле.',
          },
        },
        {
          move: 'Bf2+',
          text: {
            en: 'That is check, but the bishop no longer attacks g5, and the king steps there.',
            ru: 'Это шах, но слон перестал держать под боем поле g5, и король уйдёт туда.',
          },
        },
        {
          move: 'Bg5+',
          text: {
            en: 'Nothing defends the bishop on g5, so the king captures it.',
            ru: 'На g5 слона никто не защищает, и король его возьмёт.',
          },
        },
      ],
      hint: {
        en: 'A pawn attacks the two squares diagonally in front of it. Which pawn can step to a square from which it attacks the king?',
        ru: 'Пешка берёт по диагонали вперёд, на соседнее поле. Какая пешка может встать так, чтобы напасть на короля?',
      },
      success: {
        en: "The pawn gives check, and your king defends it. The pawn on f3 attacks g4, the bishop attacks g5, your king attacks h3, and Black's own pawn stands on h5.",
        ru: 'Пешка объявила шах под защитой вашего короля, пешка f3 держит под боем поле g4, слон — g5, король — h3, а на h5 стоит чёрная пешка.',
      },
    },
    {
      type: 'move',
      title: { en: 'Not the first check', ru: 'Не первый попавшийся шах' },
      // The obvious check is the queen's on h7, defended by the bishop: the king walks out
      // to f8. Four checks fail and the rook's quiet one mates. Two of the four, on h7 and on
      // h8, force mate a move later: hence "in one move" in the prompt.
      board: { fen: '6k1/5pp1/1q6/7Q/8/3B4/3r1PPP/4R1K1 w - - 0 1' },
      prompt: {
        en: 'You play White. Give checkmate in one move. Take your time: the first check you see is not always the right one.',
        ru: 'Вы играете белыми. Поставьте мат в один ход. Не спешите: первый шах, который бросается в глаза, не всегда верный.',
      },
      accept: ['Re8#'],
      anyMate: true,
      wrong: [
        {
          move: 'Qh7+',
          text: {
            en: 'The bishop defends the queen, but the king steps aside to f8: nothing attacks that square.',
            ru: 'Ферзя защищает слон, но король уйдёт на f8: это поле не под боем.',
          },
        },
        {
          move: 'Qxf7+',
          text: {
            en: 'Nothing defends the queen on f7, so the king captures it.',
            ru: 'На f7 ферзя никто не защищает, и король его возьмёт.',
          },
        },
        {
          move: 'Qh8+',
          text: {
            en: 'Nothing defends the queen on h8, so the king captures it.',
            ru: 'На h8 ферзя никто не защищает, и король его возьмёт.',
          },
        },
      ],
      hint: {
        en: "The king's own pawns stand in front of it, and your queen already attacks h7. Which rank is left to the king?",
        ru: 'Перед королём стоят его же пешки, а поле h7 уже под боем вашего ферзя. Какая горизонталь остаётся королю?',
      },
      success: {
        en: "The rook gives check along the eighth rank, the king's own pawns stand on f7 and g7, the queen attacks h7, and nothing can capture the rook or block the check.",
        ru: 'Ладья объявила шах по восьмой горизонтали, на f7 и g7 стоят чёрные пешки, поле h7 под боем ферзя, а взять ладью или закрыться от неё чёрным нечем.',
      },
    },
    {
      type: 'move',
      // The pawn on h2 attacks g3 and may not take there: it would open the h-file to the
      // rook. That rule is from the lesson on check; the word "pin" comes in Level 1.
      board: { fen: '1k5r/ppp5/8/5n2/Q7/5P2/6PP/6RK b - - 0 1', orientation: 'black' },
      prompt: {
        en: 'You play Black. Give checkmate.',
        ru: 'Вы играете чёрными. Поставьте мат.',
      },
      accept: ['Ng3#'],
      anyMate: true,
      wrong: [
        {
          move: 'Rxh2+',
          text: {
            en: 'Nothing defends the rook on h2, so the king captures it.',
            ru: 'На h2 ладью никто не защищает, и король её возьмёт.',
          },
        },
      ],
      hint: {
        en: 'One white pawn may not leave its file: its own king would then be in check from your rook.',
        ru: 'Одна белая пешка не может уйти со своей вертикали: тогда её король оказался бы под шахом вашей ладьи.',
      },
      success: {
        en: 'The pawn on h2 may not capture the knight, because that would leave the white king in check from your rook. The king has no square, because it is shut in by its own rook and pawns.',
        ru: 'Пешка h2 не может взять коня, потому что тогда белый король оказался бы под шахом вашей ладьи, а уйти королю мешают его же ладья и пешки.',
      },
    },
  ],
};
