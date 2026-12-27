import type { Lesson } from '../schema';

// Promotion: the rule and the simplest case (steps 1 to 3), the queen as the usual
// choice and the second queen (4 to 6), the knight as the exception (7 and 8), and a
// last exercise from Black's side in which the square and the piece both have to be
// chosen, and the answer is a queen again (9).
//
// In every move step the other promotions are legal moves too, so the learner has to
// choose the piece: where a queen is the answer a rook is not as good, and where a knight
// is the answer a queen loses.
export const lesson: Lesson = {
  id: 'promotion',
  title: { en: 'Promotion', ru: 'Превращение пешки' },
  summary: {
    en: 'A pawn that reaches the last rank becomes a queen, a rook, a bishop or a knight. Almost always a queen, but not every time.',
    ru: 'Пешка, дошедшая до последней горизонтали, превращается в ферзя, ладью, слона или коня. Почти всегда в ферзя, но не каждый раз.',
  },
  puzzleTheme: 'promotion',
  steps: [
    {
      type: 'explain',
      title: { en: 'A reward for the pawn', ru: 'Награда для пешки' },
      text: {
        en: `A pawn never moves backwards. So what happens when it reaches the far end of the board? It is rewarded. In the same move the pawn is taken off, and a queen, a rook, a bishop or a knight of its colour is put on that square. This is called **promotion**.

You choose the new piece yourself. The pawn cannot stay a pawn and cannot become a king. For White the last rank is the eighth; for Black it is the first.`,
        ru: `Пешка не ходит назад. Что же будет, когда она дойдёт до края доски? Её ждёт награда. Тем же ходом пешку снимают с доски, а на это поле ставят ферзя, ладью, слона или коня того же цвета. Это **превращение пешки**.

Фигуру выбираете вы сами. Остаться пешкой или стать королём пешка не может. Для белых последняя горизонталь — восьмая, для чёрных — первая.`,
      },
      board: { fen: '8/4P3/8/8/8/8/8/8', arrows: [['e7', 'e8']] },
    },
    {
      type: 'move',
      // White is a queen down before the move and level after it, so nothing but a queen
      // will do: the engine has every other move losing.
      board: { fen: '8/2P2pk1/6p1/7p/7P/6P1/1q3PK1/8 w - - 0 1' },
      prompt: {
        en: 'You play White. Black has a queen and you have none. Move your pawn to the last rank and turn it into a queen.',
        ru: 'Вы играете белыми. У чёрных есть ферзь, а у вас нет. Пойдите пешкой на последнюю горизонталь и превратите её в ферзя.',
      },
      accept: ['c8=Q'],
      wrong: [
        {
          move: 'c8=R',
          text: {
            en: 'A rook is weaker than a queen, and Black still has a queen. Choose the strongest piece.',
            ru: 'Ладья слабее ферзя, а у чёрных ферзь остался. Выберите самую сильную фигуру.',
          },
        },
        {
          move: 'c8=N',
          text: {
            en: 'The pawn has promoted, but a knight is no match for a queen. Choose the strongest piece.',
            ru: 'Пешка превратилась, но конь с ферзём не справится. Выберите самую сильную фигуру.',
          },
        },
      ],
      hint: {
        en: 'The pawn is one step from the last rank, and the square in front of it is empty.',
        ru: 'Пешке остался один шаг до последней горизонтали, и поле перед ней свободно.',
      },
      success: {
        en: 'The pawn reached c8 and became a queen. A moment ago Black was a whole queen ahead; now the forces are level.',
        ru: 'Пешка дошла до c8 и стала ферзём. Только что у чёрных был лишний ферзь, а теперь силы равны.',
      },
    },
    {
      type: 'select',
      board: { fen: '2n1rb1k/P1P1P2P/6P1/8/8/8/8/6K1' },
      prompt: {
        en: 'Select every white pawn that can reach the last rank on this move.',
        ru: 'Отметьте все белые пешки, которые этим ходом могут попасть на последнюю горизонталь.',
      },
      answer: ['a7', 'e7'],
      hint: {
        en: 'A pawn moves straight ahead only onto an empty square, and it captures diagonally.',
        ru: 'Вперёд пешка идёт только на свободное поле, а берёт — по диагонали.',
      },
      success: {
        en: 'The pawn on a7 simply steps forward, and the pawn on e7, though blocked, can capture the bishop on f8: a capture on the last rank promotes too. The other pawns are blocked or still too far away.',
        ru: 'Пешка a7 просто идёт вперёд, а пешка e7, хотя путь ей закрыт, может взять слона f8: взятие на последней горизонтали — тоже превращение. Остальным пешкам путь закрыт, или идти им ещё далеко.',
      },
    },
    {
      type: 'explain',
      title: { en: 'Which piece to choose', ru: 'Какую фигуру выбрать' },
      text: {
        en: `Almost always the best choice is a queen. It is the strongest piece, and it can do everything a rook or a bishop can do.

The pieces that are still on the board do not matter. If you still have your queen, the pawn can become a second queen. A third one is allowed too: every pawn that gets through may become a queen.`,
        ru: `Почти всегда лучший выбор — ферзь. Это самая сильная фигура: он умеет всё, что умеют ладья и слон.

Какие фигуры остались на доске — неважно. Если ваш ферзь ещё в игре, пешка может стать вторым ферзём. Можно получить и третьего: каждая пешка, дошедшая до последней горизонтали, может стать ферзём.`,
      },
    },
    {
      type: 'choice',
      board: { fen: '8/3P4/8/8/8/8/8/3Q4' },
      prompt: {
        en: 'White still has a queen, and the pawn is about to step onto the last rank. What may it become?',
        ru: 'У белых ещё есть ферзь, а пешка вот-вот шагнёт на последнюю горизонталь. В какую фигуру она может превратиться?',
      },
      options: [
        {
          en: 'Only a piece that White has lost earlier',
          ru: 'Только в фигуру, которую белые уже потеряли',
        },
        {
          en: 'A rook, a bishop or a knight, but not a second queen',
          ru: 'В ладью, слона или коня, но не во второго ферзя',
        },
        {
          en: 'A queen, a rook, a bishop or a knight, as White likes',
          ru: 'В ферзя, ладью, слона или коня — как захотят белые',
        },
      ],
      answer: 2,
      explain: {
        en: 'Any of the four, whatever is on the board. Many people think that a pawn can only bring back a lost piece, but that is a mistake: two queens of one colour are quite legal.',
        ru: 'В любую из четырёх фигур, что бы ни стояло на доске. Многие думают, что пешка может только вернуть потерянную фигуру, но это ошибка: два ферзя одного цвета правилами разрешены.',
      },
    },
    {
      type: 'move',
      // Only a queen mates: a rook on e8 gives check too, but it does not guard f7. The
      // first queen holds g7, so the two queens mate together.
      board: { fen: '6k1/p3P2p/1q6/8/8/8/2r2PPP/Q4RK1 w - - 0 1' },
      prompt: {
        en: 'You play White. Give checkmate in one move.',
        ru: 'Вы играете белыми. Поставьте мат в один ход.',
      },
      accept: ['e8=Q#'],
      anyMate: true,
      wrong: [
        {
          move: 'e8=R+',
          text: {
            en: 'The rook gives check, but the king escapes to f7. A queen would attack that square as well.',
            ru: 'Ладья объявляет шах, но король уходит на f7. Ферзь держал бы под боем и это поле.',
          },
        },
      ],
      hint: {
        en: 'Your pawn is one step from the last rank. Which new piece leaves the king no square at all?',
        ru: 'Вашей пешке остался один шаг до последней горизонтали. Какая фигура не оставит королю ни одного поля?',
      },
      success: {
        en: 'The new queen gives check along the last rank and attacks f7, while your first queen keeps the king off g7. Two queens of one colour work together very well.',
        ru: 'Новый ферзь объявил шах по последней горизонтали и держит под боем f7, а ваш первый ферзь не пускает короля на g7. Два ферзя одного цвета отлично работают вместе.',
      },
    },
    {
      type: 'explain',
      title: { en: 'Not always a queen', ru: 'Не всегда ферзь' },
      text: {
        en: `Once in a while a queen is not the best choice. A knight moves in a way that no queen can, so a new knight can attack a square that a new queen would not reach.

Here a pawn has just promoted on b8. As a knight it gives check to the king on d7; a queen on b8 would not. A rook or a bishop is chosen very rarely: a queen does everything they do, so they are picked only when a new queen would give stalemate.`,
        ru: `Изредка ферзь — не лучший выбор. Конь ходит так, как ферзь не умеет, поэтому новый конь может напасть на поле, до которого новый ферзь не достанет.

Здесь пешка только что превратилась на b8. Конём она объявляет шах королю d7, а ферзь с b8 шаха не дал бы. Ладью или слона выбирают совсем редко: ферзь умеет всё то же, что и они, и нужны они, только когда новый ферзь поставил бы пат.`,
      },
      board: { fen: '1N6/3k4/8/8/8/8/8/8', arrows: [['b8', 'd7']] },
    },
    {
      type: 'move',
      // The one example of the lesson in which a knight is right: it mates, and a queen
      // on f8 gives no check and lets Black mate on d1.
      board: { fen: '8/pp3P1k/7p/3q4/8/2B5/PPP3R1/1K6 w - - 0 1' },
      prompt: {
        en: 'You play White. Black threatens checkmate on d1. Be first: give checkmate in one move.',
        ru: 'Вы играете белыми. Чёрные грозят матом на d1. Опередите их: поставьте мат в один ход.',
      },
      accept: ['f8=N#'],
      anyMate: true,
      wrong: [
        {
          move: 'f8=Q',
          text: {
            en: 'A queen on f8 gives no check, so it is Black to move, and Black gives checkmate on d1.',
            ru: 'Ферзь с f8 шаха не объявляет, поэтому ход переходит к чёрным, и они ставят мат на d1.',
          },
        },
        {
          move: 'Rg7+',
          text: {
            en: 'Check, but the king steps to h8 and the game goes on. There is a checkmate in one move.',
            ru: 'Шах, но король уходит на h8, и игра продолжается. А мат есть в один ход.',
          },
        },
      ],
      hint: {
        en: 'The pawn can promote. Which new piece would give check from f8?',
        ru: 'Пешка может превратиться. Какая фигура объявит шах с поля f8?',
      },
      success: {
        en: 'Only a knight gives check from f8, and the king has no square left: the rook attacks the g-file and the bishop attacks h8. A queen would have been too slow here.',
        ru: 'Только конь объявляет шах с f8, а уйти королю некуда: ладья держит под боем вертикаль g, слон — поле h8. Ферзь здесь опоздал бы.',
      },
    },
    {
      type: 'move',
      // The pawn is blocked and promotes by a capture, on one of two squares and to one of
      // four pieces; one of the eight moves mates. After the knight of the step before, the
      // answer is a queen again.
      board: {
        fen: 'r1b2rk1/p1p2ppp/8/8/7q/8/Pp2PPPP/RNB1KBNR b KQ - 0 1',
        orientation: 'black',
      },
      prompt: {
        en: 'You play Black. Give checkmate in one move.',
        ru: 'Вы играете чёрными. Поставьте мат в один ход.',
      },
      accept: ['bxc1=Q#'],
      anyMate: true,
      wrong: [
        {
          move: 'bxa1=Q',
          text: {
            en: 'You win a rook and get a second queen, but it is not checkmate: from a1 the new queen gives no check.',
            ru: 'Вы выиграли ладью и получили второго ферзя, но это не мат: с a1 новый ферзь даже не объявляет шах.',
          },
        },
        {
          move: 'bxc1=R+',
          text: {
            en: 'Check, but the king escapes to d2. A queen on c1 would attack that square too.',
            ru: 'Шах, но король уходит на d2. Ферзь с c1 держал бы под боем и это поле.',
          },
        },
        {
          move: 'bxc1=N',
          text: {
            en: 'A knight was right in the last position, but here it gives no check. Most of the time the queen is the piece to choose.',
            ru: 'В прошлой позиции конь был лучшим выбором, но здесь он даже не объявляет шах. Чаще всего выбирать нужно ферзя.',
          },
        },
      ],
      hint: {
        en: 'Your pawn on b2 cannot step forward, but it can capture. Which capture gives check, and which piece leaves the king no square?',
        ru: 'Пешка b2 не может пойти вперёд, зато может взять. Какое взятие даст шах и какая фигура не оставит королю ни одного поля?',
      },
      success: {
        en: 'The pawn captured the bishop on c1 and became a queen, which gives check along the first rank and attacks d2, so the white king has no way out. Black now has two queens.',
        ru: 'Пешка взяла слона c1 и стала ферзём, который объявляет шах по первой горизонтали и держит под боем d2: белому королю некуда уйти. Теперь у чёрных два ферзя.',
      },
    },
  ],
};
