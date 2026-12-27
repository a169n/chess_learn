import type { Lesson } from '../schema';

// The knight: its move (steps 1 to 3), the jump over other pieces and the capture (4 to
// 6), the change of colour (7), the middle and the corner (8 and 9), and a last exercise
// that starts in the corner and needs the move, the jump and a capture (10).
export const lesson: Lesson = {
  id: 'the-knight',
  title: { en: 'The knight', ru: 'Конь' },
  summary: {
    en: 'The knight moves in an L and is the only piece that jumps over others. Every move takes it to a square of the other colour.',
    ru: 'Конь ходит буквой «Г» и единственный умеет перепрыгивать через фигуры и пешки. Каждым ходом он меняет цвет поля.',
  },
  steps: [
    {
      type: 'explain',
      title: { en: 'How the knight moves', ru: 'Как ходит конь' },
      text: {
        en: `The **knight** is the piece with a horse's head. Each side has two knights, and they start next to the rooks.

The knight moves in the shape of the letter L: two squares along a file or a rank, and then one square to the side. The two arrows trace one such move. In the middle of the board the knight has eight moves; the squares it can reach are marked.`,
        ru: `**Конь** — фигура в виде конской головы. У белых и у чёрных по два коня, в начале партии они стоят рядом с ладьями.

Конь ходит буквой «Г»: на два поля по вертикали или горизонтали, а потом на одно в сторону. Две стрелки показывают один такой ход. В середине доски у коня восемь ходов: поля, на которые он может пойти, отмечены.`,
      },
      board: {
        fen: '8/8/8/8/4N3/8/8/8',
        // The two arrows draw one L: two squares up the file, one to the side.
        arrows: [
          ['e4', 'e6'],
          ['e6', 'f6'],
        ],
        squares: ['d6', 'f6', 'c5', 'g5', 'c3', 'g3', 'd2', 'f2'],
      },
    },
    {
      type: 'collect',
      board: { fen: '8/8/8/8/8/8/2N5/8' },
      piece: 'c2',
      targets: ['e3', 'f5'],
      // One way only: each move lands on a star.
      maxMoves: 2,
      prompt: {
        en: 'Collect both stars with the knight. You have two moves.',
        ru: 'Соберите конём обе звезды. У вас два хода.',
      },
      success: {
        en: 'Both moves were an L: two squares to the right and one up, then one to the right and two up.',
        ru: 'Оба хода — буквой «Г»: сначала на два поля вправо и на одно вверх, потом на одно вправо и на два вверх.',
      },
    },
    {
      type: 'select',
      board: { fen: '8/8/8/8/8/1N6/8/8' },
      prompt: {
        en: 'Select every square this knight can move to.',
        ru: 'Отметьте все поля, на которые может пойти этот конь.',
      },
      answer: ['a1', 'c1', 'd2', 'd4', 'c5', 'a5'],
      hint: {
        en: 'From the knight count two squares in a straight line and then one to the side, in each of the four directions.',
        ru: 'Отсчитайте от коня два поля по прямой и ещё одно в сторону — и так во всех четырёх направлениях.',
      },
      success: {
        en: 'This knight has six moves, not eight: it stands near the edge, and two of its L-shaped moves would end off the board.',
        ru: 'У этого коня не восемь ходов, а шесть: он стоит у края доски, и два хода буквой «Г» вывели бы его за её пределы.',
      },
    },
    {
      type: 'explain',
      title: { en: 'The knight jumps', ru: 'Прыжок коня' },
      text: {
        en: `The knight is the only piece that can **jump** over other pieces, its own and the enemy's. Whatever stands between the knight and the square it is going to does not stop it. Here the knight is shut in on every side, and it can still go to all eight marked squares.

Only the square where the knight lands matters. It may be empty, or hold an enemy piece, which the knight then captures. It may not hold a piece of the knight's own colour.`,
        ru: `Конь — единственная фигура, которая умеет **перепрыгивать** через другие фигуры и пешки, свои и чужие. Что бы ни стояло у коня на пути, ему это не мешает. Здесь конь окружён со всех сторон — и всё равно может пойти на любое из восьми отмеченных полей.

Важно только поле, на которое конь встаёт. Оно может быть свободным или занятым чужой фигурой или пешкой — тогда конь её берёт. А на поле, занятое своей фигурой или пешкой, конь пойти не может.`,
      },
      board: {
        fen: '8/8/8/1ppp4/1PNP4/1PPP4/8/8',
        squares: ['b6', 'd6', 'a5', 'e5', 'a3', 'e3', 'b2', 'd2'],
      },
    },
    {
      type: 'select',
      // The position every game starts from: it belongs to no lesson.
      board: { fen: 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR' },
      prompt: {
        en: 'This is the position every game starts from. Select every square a white knight can move to.',
        ru: 'Перед вами начальная позиция. Отметьте все поля, на которые могут пойти белые кони.',
      },
      answer: ['a3', 'c3', 'f3', 'h3'],
      hint: {
        en: 'A knight jumps over the pawns in front of it, but it cannot land on a square that holds a white pawn.',
        ru: 'Конь перепрыгивает через пешки, которые стоят перед ним, но встать на поле, занятое своей пешкой, не может.',
      },
      success: {
        en: 'The knights jump over their own pawns to a3, c3, f3 and h3, but not to d2 or e2, where white pawns stand.',
        ru: 'Кони перепрыгивают через свои пешки на a3, c3, f3 и h3, а на d2 и e2 пойти не могут: там стоят свои пешки.',
      },
    },
    {
      type: 'move',
      // Made up for this lesson. The knight jumps over its own pawn on to the rook, which
      // no black piece guards. Black is a rook up before the capture; after it a knight
      // plays against a bishop and the game is level.
      board: { fen: '8/3b1pkp/1p4p1/8/3rP3/3P2P1/4N2P/6K1 w - - 0 1' },
      prompt: {
        en: 'You play White. Capture the black rook.',
        ru: 'Вы играете белыми. Возьмите чёрную ладью.',
      },
      accept: ['Nxd4'],
      wrong: [
        {
          move: 'Nc3',
          text: {
            en: "The knight landed beside the rook: to capture it, the knight has to land on the rook's own square.",
            ru: 'Конь встал рядом с ладьёй, а чтобы её взять, нужно встать на то поле, где она стоит.',
          },
        },
        {
          move: 'Nf4',
          text: {
            en: 'The knight jumped away from the rook, which was exactly one L-shaped move from e2.',
            ru: 'Конь ушёл от ладьи, хотя с поля e2 до неё был ровно один ход буквой «Г».',
          },
        },
      ],
      hint: {
        en: 'Your knight is one L-shaped move away from the rook, and the pawns between them do not matter.',
        ru: 'От вашего коня до ладьи — один ход буквой «Г», и пешки между ними коню не мешают.',
      },
      success: {
        en: "The knight jumped over its own pawn and landed on the rook's square, so the rook left the board.",
        ru: 'Конь перепрыгнул через свою пешку и встал на поле ладьи — ладью сняли с доски.',
      },
    },
    {
      type: 'choice',
      // Arrows and not marked squares: the colour of the squares has to stay visible.
      board: {
        fen: '8/8/8/4N3/8/8/8/8',
        arrows: [
          ['e5', 'd7'],
          ['e5', 'f7'],
          ['e5', 'c6'],
          ['e5', 'g6'],
          ['e5', 'c4'],
          ['e5', 'g4'],
          ['e5', 'd3'],
          ['e5', 'f3'],
        ],
      },
      prompt: {
        en: 'This knight stands on a dark square. The arrows show its eight moves. What colour are the squares it can move to?',
        ru: 'Этот конь стоит на тёмном поле. Стрелки показывают восемь его ходов. Какого цвета поля, на которые он может пойти?',
      },
      options: [
        { en: 'All light', ru: 'Все светлые' },
        { en: 'All dark', ru: 'Все тёмные' },
        { en: 'Some are light and some are dark', ru: 'Есть и светлые, и тёмные' },
      ],
      answer: 0,
      explain: {
        en: 'All light. Every move of the knight changes the colour of its square: from a dark square it always lands on a light one, and from a light square on a dark one.',
        ru: 'Все светлые. Каждым ходом конь меняет цвет поля: с тёмного он всегда попадает на светлое, а со светлого — на тёмное.',
      },
    },
    {
      type: 'explain',
      title: {
        en: 'Strong in the middle, weak in the corner',
        ru: 'Силён в середине, слаб в углу',
      },
      text: {
        en: `A knight in the middle of the board has eight moves. A knight in the corner has only two, and a knight on the edge has four at most.

The more squares a knight can reach, the more it can do. So the knight is strong in the middle of the board and weak in the corner. Try to keep your knights close to the middle.`,
        ru: `У коня в середине доски восемь ходов. У коня в углу — всего два, а на краю доски — не больше четырёх.

Чем больше полей доступно коню, тем больше от него пользы. Поэтому конь силён в середине доски и слаб в углу. Старайтесь держать своих коней поближе к середине.`,
      },
      board: {
        fen: '8/8/8/3N4/8/8/8/7N',
        arrows: [
          ['d5', 'c7'],
          ['d5', 'e7'],
          ['d5', 'b6'],
          ['d5', 'f6'],
          ['d5', 'b4'],
          ['d5', 'f4'],
          ['d5', 'c3'],
          ['d5', 'e3'],
          ['h1', 'f2'],
          ['h1', 'g3'],
        ],
      },
    },
    {
      type: 'select',
      // The knight in the middle can take three pieces. The knight in the corner can take
      // nothing: its two squares are empty and what stands next to it is too close. No
      // black piece can take a knight here, so nothing draws the eye away from the task.
      board: { fen: 'Nb6/p7/4b3/1r1p4/3N4/4pq2/8/8' },
      prompt: {
        en: 'Select every black piece that one of the white knights can capture.',
        ru: 'Отметьте все чёрные фигуры и пешки, которые может взять один из белых коней.',
      },
      answer: ['b5', 'e6', 'f3'],
      hint: {
        en: 'A knight captures only what stands an L-shaped move away, so a piece right next to it is safe.',
        ru: 'Конь берёт только то, до чего ему ровно один ход буквой «Г»: то, что стоит вплотную к нему, он взять не может.',
      },
      success: {
        en: 'The knight in the middle attacks three black pieces at once, on three sides, while the knight in the corner reaches only two squares, and both are empty.',
        ru: 'Конь в середине доски держит под боем сразу три чёрные фигуры, с трёх сторон, а конь в углу достаёт только до двух полей, и оба пусты.',
      },
    },
    {
      type: 'collect',
      board: { fen: '8/8/3p4/4p3/8/6B1/6PP/7N' },
      piece: 'h1',
      targets: ['e4', 'f5'],
      // The fewest moves, and one way only: f2, e4, the pawn on d6, f5. The bishop stands
      // on g3, the knight's other way out of the corner and the only other square that
      // is an L away from both stars.
      maxMoves: 4,
      prompt: {
        en: 'Collect both stars in four moves.',
        ru: 'Соберите обе звезды за четыре хода.',
      },
      success: {
        en: 'The knight had one way out of the corner, and both stars stood on light squares, like the knight itself, so each took two moves: the second by capturing the black pawn on d6.',
        ru: 'Из угла у коня был один выход, а обе звезды стояли на светлых полях, как и сам конь, поэтому до каждой было два хода: ко второй — через взятие чёрной пешки на d6.',
      },
    },
  ],
};
