import type { Lesson } from '../schema';

// The king: how it moves (steps 1 to 3), why it may not step onto an attacked square
// (4 to 6), how it captures (7 and 8), and a last exercise that needs all of it (9).
//
// The reader knows the rook, the bishop and the queen and has not met the knight or the
// pawn, so only rooks, bishops and kings attack anything here. Check comes in a later
// lesson: in no position of this one is a king attacked.
export const lesson: Lesson = {
  id: 'the-king',
  title: { en: 'The king', ru: 'Король' },
  summary: {
    en: 'The king moves one square in any direction. It is the most important piece, so it may never step onto an attacked square.',
    ru: 'Король ходит на одно поле в любую сторону. Это самая главная фигура, поэтому вставать под бой ему нельзя.',
  },
  steps: [
    {
      type: 'explain',
      title: { en: 'How the king moves', ru: 'Как ходит король' },
      text: {
        en: `The **king** is the tallest piece, with a small cross on top. Each side has only one.

The king moves one square in any direction: forwards, backwards, sideways or along a diagonal. In the middle of the board that gives it eight squares to choose from. They are marked here.

The king also has one special move, which comes later in the course.`,
        ru: `**Король** — самая высокая фигура, с крестиком на короне. У белых и у чёрных по одному королю.

Король ходит на одно поле в любую сторону: вперёд, назад, вбок или по диагонали. В середине доски у него восемь полей на выбор — здесь они отмечены.

У короля есть ещё один особый ход: о нём вы узнаете позже.`,
      },
      board: {
        fen: '8/8/8/4K3/8/8/8/8',
        squares: ['d6', 'e6', 'f6', 'd5', 'f5', 'd4', 'e4', 'f4'],
      },
    },
    {
      type: 'collect',
      board: { fen: '8/8/8/8/8/8/2K5/8' },
      piece: 'c2',
      targets: ['d3', 'd5'],
      // The fewest moves, and only with a diagonal step to the first star.
      maxMoves: 3,
      prompt: {
        en: 'Collect both stars with the king. You have three moves.',
        ru: 'Соберите королём обе звезды. У вас три хода.',
      },
      success: {
        en: 'The king moves only one square at a time, so it needed a diagonal step to the first star and two more steps to the second.',
        ru: 'Король за ход проходит только одно поле, поэтому понадобился шаг по диагонали до первой звезды и ещё два шага до второй.',
      },
    },
    {
      type: 'select',
      board: { fen: '8/8/8/8/8/1P6/PKP5/8' },
      prompt: {
        en: 'Select every square this king can move to.',
        ru: 'Отметьте все поля, на которые может пойти этот король.',
      },
      answer: ['a1', 'b1', 'c1', 'a3', 'c3'],
      hint: {
        en: 'One square in any direction, but not onto a square that holds a white pawn.',
        ru: 'На одно поле в любую сторону, но не туда, где стоит белая пешка.',
      },
      success: {
        en: 'Three of the eight squares around the king hold its own pawns, so five are left: three behind it and two diagonally in front.',
        ru: 'На трёх из восьми полей вокруг короля стоят белые пешки, поэтому ему остаётся пять: три позади и два по диагонали впереди.',
      },
    },
    {
      type: 'explain',
      title: { en: 'The most important piece', ru: 'Самая главная фигура' },
      text: {
        en: `The king is the most important piece: lose it and the game is lost, whatever else you still have. So the rules do not let the king walk into danger.

A piece **attacks** every square on which it could capture with its next move. The king may never step onto a square that an enemy piece attacks. Here the black rook attacks the whole d-file, so the white king cannot go to d1, d2 or d3.`,
        ru: `Король — самая главная фигура: потеряете короля — проиграете партию, что бы у вас ещё ни оставалось. Поэтому рисковать королём правила запрещают.

Поле находится **под боем**, если чужая фигура или пешка может следующим ходом взять того, кто на нём окажется. Вставать под бой королю нельзя. Здесь чёрная ладья держит под боем всю вертикаль d, поэтому на d1, d2 и d3 белый король пойти не может.`,
      },
      board: { fen: '3r4/8/8/8/8/8/4K3/8', arrows: [['d8', 'd1']] },
    },
    {
      type: 'select',
      // The answer is what chess.js allows the king once a black king is added far away
      // (on h8, and on a8): d2, f2 and f3.
      board: { fen: '8/8/8/1b6/r7/4K3/8/8' },
      prompt: {
        en: 'The black rook and the black bishop attack some of the squares next to the white king. Select every square the king can move to.',
        ru: 'Чёрные ладья и слон держат под боем часть полей рядом с белым королём. Отметьте все поля, на которые король может пойти.',
      },
      answer: ['d2', 'f2', 'f3'],
      hint: {
        en: 'Follow the rook along its rank and the bishop along its diagonals: the king may not step onto any square they reach.',
        ru: 'Проведите взглядом по горизонтали ладьи и по диагоналям слона: на эти поля королю нельзя.',
      },
      success: {
        en: 'The rook attacks three of the squares next to the king and the bishop two more, so only d2, f2 and f3 are left.',
        ru: 'Ладья держит под боем три поля рядом с королём, слон — ещё два, поэтому королю остаются только d2, f2 и f3.',
      },
    },
    {
      type: 'choice',
      board: { fen: '8/8/3k4/8/3K4/8/8/8', squares: ['d5'] },
      prompt: {
        en: 'Like every king, the black king attacks all the squares next to it. Can the white king step to d5, between the two kings?',
        ru: 'Чёрный король, как и любой король, держит под боем все соседние с ним поля. Может ли белый король пойти на d5, между двумя королями?',
      },
      options: [
        { en: 'Yes: the square d5 is empty', ru: 'Да: поле d5 свободно' },
        { en: 'No: the black king attacks d5', ru: 'Нет: поле d5 под боем чёрного короля' },
        { en: 'Yes: one king is no danger to another', ru: 'Да: король королю не страшен' },
      ],
      answer: 1,
      explain: {
        en: 'No. The black king attacks d5, and a king may never step onto an attacked square. The black king cannot go to d5 either, because the white king attacks that square too. So two kings never stand next to each other.',
        ru: 'Нет. Чёрный король держит d5 под боем, а вставать под бой королю нельзя. По той же причине и чёрный король не может пойти на d5: это поле под боем белого короля. Поэтому два короля никогда не стоят рядом.',
      },
    },
    {
      type: 'explain',
      title: { en: 'How the king captures', ru: 'Как берёт король' },
      text: {
        en: `The king captures the way it moves: one square in any direction. It steps onto the square of an enemy piece, and that piece is taken off the board.

The rule about attacked squares holds here too. The king can capture the bishop on d3. It cannot capture the rook: it would then stand on e5, and the black bishop in the corner attacks that square.`,
        ru: `Берёт король так же, как ходит: на одно поле в любую сторону. Он встаёт на поле чужой фигуры или пешки, а её снимают с доски.

Правило о полях под боем действует и здесь. Слона на d3 король взять может. А ладью — нет: взяв её, король встал бы на e5, а это поле держит под боем чёрный слон из угла.`,
      },
      board: {
        fen: '7b/8/8/4r3/3K4/3b4/8/8',
        arrows: [
          ['d4', 'd3'],
          ['h8', 'e5'],
        ],
      },
    },
    {
      type: 'move',
      // Made up for this lesson. The rook attacks the bishop's square and nothing attacks
      // the rook's, so the king takes the rook; the bishop it may not take at all. Black
      // is a rook up before the capture and the game is level after it.
      board: { fen: '6k1/7p/p5p1/8/8/P5P1/1B2bK1P/4r3 w - - 0 1' },
      prompt: {
        en: 'You play White. Two black pieces stand next to your king, and it can capture one of them. Capture it.',
        ru: 'Вы играете белыми. Рядом с вашим королём стоят две чёрные фигуры, и одну из них он может взять. Возьмите её.',
      },
      accept: ['Kxe1'],
      wrong: [
        {
          move: 'Ke3',
          text: {
            en: 'The king stepped away, although one of the two black pieces next to it could be captured.',
            ru: 'Король отошёл, хотя одну из двух чёрных фигур рядом с ним можно было взять.',
          },
        },
        {
          move: 'Kg2',
          text: {
            en: 'The king stepped away, although one of the two black pieces next to it could be captured.',
            ru: 'Король отошёл, хотя одну из двух чёрных фигур рядом с ним можно было взять.',
          },
        },
      ],
      hint: {
        en: "Imagine the king on the bishop's square, and then on the rook's square. Which of the two squares is not attacked?",
        ru: 'Представьте короля на поле слона, а потом на поле ладьи. Какое из этих двух полей не под боем?',
      },
      success: {
        en: "The king could capture the rook because e1 is not attacked, but it could not capture the bishop, because the rook attacked the bishop's square.",
        ru: 'Король смог взять ладью, потому что поле e1 не под боем, а слона взять не мог: его поле держала под боем эта самая ладья.',
      },
    },
    {
      type: 'select',
      // A legal position: with White to move chess.js allows the king f4 and the capture
      // on e4, and nothing else.
      board: { fen: '8/8/8/8/3Pb3/4K3/2kr4/8' },
      prompt: {
        en: 'Select every square the white king can move to, captures included.',
        ru: 'Отметьте все поля, на которые может пойти белый король, в том числе со взятием.',
      },
      answer: ['e4', 'f4'],
      hint: {
        en: 'Look at the eight squares next to the king one by one, and remember that the black king attacks the squares next to it too.',
        ru: 'Проверьте по очереди все восемь полей вокруг короля и не забудьте, что чёрный король тоже держит под боем соседние с ним поля.',
      },
      success: {
        en: "Only f4 and the bishop's square are open to the king: the black king attacks the rook's square, a white pawn stands on d4, and the rook or the bishop attacks the rest.",
        ru: 'Королю доступны только f4 и поле слона: поле ладьи держит под боем чёрный король, на d4 стоит белая пешка, а остальные поля под боем ладьи или слона.',
      },
    },
  ],
};
