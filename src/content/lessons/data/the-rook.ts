import type { Lesson } from '../schema';

// The model lesson: the other lessons are written like this one.
// docs/lessons/writing-guide.md has the rules; `LESSONS=the-rook npm run lessons:check`
// checks the lesson and shows what the engine thinks of its positions.
//
// Its shape: one idea at a time, each explained in a few sentences and then practised.
// How the rook moves (steps 1 to 3), what stops it (4 and 5), how it captures (6 to 8),
// and a last exercise that needs all three and gets no help from its prompt (9).
export const lesson: Lesson = {
  id: 'the-rook',
  title: { en: 'The rook', ru: 'Ладья' },
  summary: {
    en: 'The rook moves in straight lines, any distance. It cannot jump, and it captures the way it moves.',
    ru: 'Ладья ходит по прямой на любое число полей. Перепрыгивать она не умеет, а берёт так же, как ходит.',
  },
  steps: [
    {
      type: 'explain',
      title: { en: 'How the rook moves', ru: 'Как ходит ладья' },
      text: {
        en: `The **rook** looks like a castle tower. Each side starts the game with two rooks, in the corners of the board.

The rook moves in a straight line: forwards, backwards, left or right, as many squares as you like. In other words, it moves along a file or along a rank. It never moves along a diagonal.`,
        ru: `**Ладья** похожа на крепостную башню. У белых и у чёрных по две ладьи. В начале партии они стоят в углах доски.

Ладья ходит по прямой: вперёд, назад, влево или вправо, на любое число полей. Иначе говоря, она ходит по вертикалям и горизонталям. По диагонали ладья не ходит.`,
      },
      board: {
        fen: '8/8/8/8/3R4/8/8/8',
        arrows: [
          ['d4', 'd8'],
          ['d4', 'd1'],
          ['d4', 'a4'],
          ['d4', 'h4'],
        ],
      },
    },
    {
      type: 'collect',
      board: { fen: '8/8/8/8/8/8/1R6/8' },
      piece: 'b2',
      targets: ['b6', 'g6'],
      // The fewest moves are two. A first lesson gives one to spare.
      maxMoves: 3,
      prompt: {
        en: 'To collect a star, move the rook onto its square. Collect both stars: you have three moves.',
        ru: 'Чтобы собрать звезду, пойдите ладьёй на её поле. Соберите обе звезды: у вас три хода.',
      },
      success: {
        en: "One star was on the rook's file and the other on the same rank as the first, so two straight moves are enough.",
        ru: 'Одна звезда стояла на одной вертикали с ладьёй, другая — на одной горизонтали с первой, поэтому хватает двух ходов по прямой.',
      },
    },
    {
      type: 'choice',
      board: { fen: '8/8/8/8/8/8/8/R7', squares: ['h8'] },
      prompt: {
        en: 'The rook is on a1 and nothing else is on the board. What is the smallest number of moves in which it can reach h8?',
        ru: 'Ладья стоит на a1, больше на доске ничего нет. За какое наименьшее число ходов она попадёт на h8?',
      },
      options: [
        { en: 'One move', ru: 'За один ход' },
        { en: 'Two moves', ru: 'За два хода' },
        { en: 'Three moves', ru: 'За три хода' },
      ],
      // Counted from 0: the second option. The right answer is not always the first one.
      answer: 1,
      explain: {
        en: 'Two moves. The squares a1 and h8 are on the same diagonal, and the rook does not move along diagonals. So it needs one move along a file and one along a rank: for example from a1 to a8, and then from a8 to h8.',
        ru: 'За два хода. Поля a1 и h8 лежат на одной диагонали, а по диагонали ладья не ходит. Ей нужны вертикаль и горизонталь: например, сначала с a1 на a8, а потом с a8 на h8.',
      },
    },
    {
      type: 'explain',
      title: { en: 'Pieces in the way', ru: 'Преграды на пути' },
      text: {
        en: `The rook cannot jump over other pieces. A piece in its way stops it.

Here a white pawn and a white knight are in the way. The rook cannot land on a square that holds a piece of its own colour, so it can go only to the marked squares.`,
        ru: `Перепрыгивать через другие фигуры и пешки ладья не умеет: всё, что стоит у неё на пути, её останавливает.

Здесь на пути ладьи стоят белая пешка и белый конь. На поле, занятое своей фигурой или пешкой, встать нельзя, поэтому ладья может пойти только на отмеченные поля.`,
      },
      board: {
        fen: '8/8/2P5/8/8/2R2N2/8/8',
        squares: ['c4', 'c5', 'c2', 'c1', 'a3', 'b3', 'd3', 'e3'],
      },
    },
    {
      type: 'select',
      board: { fen: '8/3P2R1/8/8/6B1/8/8/8' },
      prompt: {
        en: 'Select every square this rook can move to.',
        ru: 'Отметьте все поля, на которые может пойти эта ладья.',
      },
      answer: ['g8', 'g6', 'g5', 'h7', 'f7', 'e7'],
      hint: {
        en: "Follow the rook's file and its rank in each direction until a white piece is in the way.",
        ru: 'Мысленно ведите ладью по вертикали и по горизонтали в каждую сторону, пока путь не преградит белая фигура или пешка.',
      },
      success: {
        en: 'The white pawn and the white bishop block the rook, so on those two paths it stops on the square just before them.',
        ru: 'Белые пешка и слон преграждают ладье путь: в их сторону она доходит только до поля перед ними.',
      },
    },
    {
      type: 'explain',
      title: { en: 'Capturing', ru: 'Взятие' },
      text: {
        en: `An enemy piece in the rook's way stops it too, but the rook can **capture** it. The rook moves onto the square of the enemy piece, and that piece is taken off the board.

The rook captures the same way it moves: in a straight line, with nothing in between. It cannot capture a piece of its own colour.`,
        ru: `Чужая фигура или пешка тоже останавливает ладью, но её можно **взять**. Ладья встаёт на её поле, а взятую фигуру или пешку снимают с доски.

Берёт ладья так же, как ходит: по прямой, когда путь свободен. Свои фигуры и пешки брать нельзя.`,
      },
      board: { fen: '8/3n4/8/8/3R4/8/8/8', arrows: [['d4', 'd7']] },
    },
    {
      type: 'select',
      board: { fen: '8/3p4/3n1p2/8/p2R1P1b/8/8/8' },
      prompt: {
        en: 'Select every black piece this rook can capture in one move.',
        ru: 'Отметьте все чёрные фигуры и пешки, которые эта ладья может взять одним ходом.',
      },
      answer: ['d6', 'a4'],
      hint: {
        en: "A piece can be captured only if it stands on the rook's file or rank and nothing is between them.",
        ru: 'Взять можно только то, что стоит с ладьёй на одной вертикали или горизонтали, и только если между ними пусто.',
      },
      success: {
        en: 'The rook reaches the knight on d6 and the pawn on a4 in a straight line, while the others stand behind another piece or on a diagonal.',
        ru: 'До коня на d6 и до пешки на a4 ладья доходит по прямой, а остальные стоят либо за другой фигурой или пешкой, либо на диагонали.',
      },
    },
    {
      type: 'move',
      // A position made up for this lesson, such as a game could bring about (not taken
      // from a game, a book or a site): small, and with one good move. Black's rook makes
      // the material level once the knight is taken: were White winning anyway, the
      // engine report would list other moves as nearly as good.
      board: { fen: '1r6/5pkp/6p1/4n3/8/7P/5PP1/4R1K1 w - - 0 1' },
      prompt: {
        en: 'You play White. Capture the black knight.',
        ru: 'Вы играете белыми. Возьмите чёрного коня.',
      },
      accept: ['Rxe5'],
      wrong: [
        {
          move: 'Re4',
          text: {
            en: "The rook stopped one square short: to capture the knight, it has to land on the knight's own square.",
            ru: 'Ладья остановилась за одно поле до коня: чтобы взять его, нужно встать на то поле, где он стоит.',
          },
        },
      ],
      hint: {
        en: 'The knight stands on the same file as your rook, with nothing between them.',
        ru: 'Конь стоит на одной вертикали с вашей ладьёй, и между ними никого нет.',
      },
      success: {
        en: "The rook went up the file and landed on the knight's square, so the knight left the board.",
        ru: 'Ладья прошла по свободной вертикали и встала на поле коня, поэтому коня сняли с доски.',
      },
    },
    {
      type: 'collect',
      board: { fen: '8/8/8/p7/4P3/8/8/R7' },
      piece: 'a1',
      targets: ['a8', 'e8'],
      // The fewest moves, and only by taking the black pawn: the white pawn closes the
      // way round over e1.
      maxMoves: 3,
      prompt: {
        en: 'Collect both stars in three moves.',
        ru: 'Соберите обе звезды за три хода.',
      },
      success: {
        en: 'The black pawn blocked the file, so the rook captured it, and the way to both stars was open.',
        ru: 'Чёрная пешка закрывала вертикаль, но ладья взяла её — и путь к обеим звёздам открылся.',
      },
    },
  ],
};
