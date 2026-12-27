import type { Lesson } from '../schema';

// What a discovered attack is (steps 1 and 2); the moving piece needs a threat of its own:
// a check (3), an attack on a second piece (4). Then the discovered check, in which the
// moving piece may go even to a guarded square (5): find the square (6), win a queen (7),
// take a defended piece for nothing (8). The last exercise is Black's and puts the knight
// where a pawn attacks it (9).
//
// Double check has its own lesson, the next one: no answer here is a double check. The
// positions are made up for this lesson. In every move and line step the learner is
// behind before the answer and about level after it.
export const lesson: Lesson = {
  id: 'discovered-attack',
  title: { en: 'Discovered attack', ru: 'Вскрытое нападение' },
  summary: {
    en: 'One piece moves out of the way and the piece behind it attacks. The piece that moved makes a second threat.',
    ru: 'Одна фигура уходит с линии, и нападает та, что стояла за ней. А ушедшая фигура создаёт вторую угрозу.',
  },
  puzzleTheme: 'discoveredAttack',
  steps: [
    {
      type: 'explain',
      title: { en: 'One move, two attacks', ru: 'Один ход — два нападения' },
      text: {
        en: `The white bishop stood on the marked square, e3, in front of its own rook. Now it has moved to g5 and opened the file, and the rook on e1 attacks the black queen. This is a **discovered attack**: one piece moves away, and the piece behind it attacks.

The bishop has not moved for nothing: from g5 it attacks the rook on d8. Black has one move against two threats.`,
        ru: `Белый слон стоял на отмеченном поле e3, перед своей ладьёй. Теперь он ушёл на g5 и открыл вертикаль, и ладья e1 напала на чёрного ферзя. Это **вскрытое нападение**: одна фигура уходит, а нападает та, что стояла за ней.

Слон тоже ушёл не просто так: с g5 он напал на ладью d8. Угрозы две, а ход у чёрных один.`,
      },
      board: {
        fen: '3r2k1/pp3ppp/4q3/6B1/8/8/PP3PPP/R3R1K1',
        arrows: [
          ['e1', 'e6'],
          ['g5', 'd8'],
        ],
        squares: ['e3'],
      },
    },
    {
      type: 'select',
      // The knight on d4 hides the rook on d1. On the bishop's diagonal two pawns stand in
      // the way, and the rook on e1 behind the other bishop does not look at the queen.
      board: { fen: 'r5k1/pp1q1ppp/4p3/8/3N2P1/4B2B/PP3P2/3RR1K1' },
      prompt: {
        en: 'One white piece stands between the black queen and a white piece that would attack her. Select the piece that has to move away.',
        ru: 'Одна белая фигура закрывает линию, по которой другая белая фигура напала бы на чёрного ферзя. Отметьте ту, которой нужно уйти.',
      },
      answer: ['d4'],
      hint: {
        en: 'Start from the queen and follow her lines until you meet a white piece. What stands behind it?',
        ru: 'Идите от ферзя по его линиям, пока не встретите белую фигуру. Кто стоит за ней?',
      },
      success: {
        en: 'When the knight leaves d4, the rook on d1 attacks the queen. On the diagonal of the bishop on h3 there are two pawns in the way, not one piece.',
        ru: 'Когда конь уйдёт с d4, на ферзя нападёт ладья d1. А на диагонали слона h3 стоят сразу две пешки.',
      },
    },
    {
      type: 'move',
      title: { en: 'Move away with check', ru: 'Уйдите с шахом' },
      // Any bishop move uncovers the rook. Only the check leaves Black no time to save the
      // queen; it costs the bishop.
      board: { fen: 'r4rk1/pp3ppp/8/2q5/2B5/8/PP3PPP/2R2RK1 w - - 0 1' },
      prompt: {
        en: 'You play White. The bishop on c4 stands in front of your rook. Move it so that Black has no time to save the queen.',
        ru: 'Вы играете белыми. Слон c4 стоит перед вашей ладьёй. Уведите его так, чтобы чёрные не успели спасти ферзя.',
      },
      accept: ['Bxf7+'],
      wrong: [
        {
          move: 'Bb3',
          text: {
            en: 'The rook attacks the queen, but the bishop threatens nothing, so the queen simply moves away.',
            ru: 'Ладья напала на ферзя, но слон ничем не грозит, и ферзь просто уйдёт.',
          },
        },
        {
          move: 'Bd3',
          text: {
            en: 'The rook attacks the queen, but there is no check, so the queen simply moves away.',
            ru: 'Ладья напала на ферзя, но шаха нет, и ферзь просто уйдёт.',
          },
        },
        {
          move: 'Bd5',
          text: {
            en: 'The rook attacks the queen, but there is no check, and the queen can even take the bishop.',
            ru: 'Ладья напала на ферзя, но шаха нет, и ферзь может даже взять слона.',
          },
        },
      ],
      hint: {
        en: 'Black must answer one kind of move at once, whatever else is attacked.',
        ru: 'На один вид хода чёрным придётся ответить сразу, что бы ещё ни было под боем.',
      },
      success: {
        en: 'Black has to answer the check. The bishop may be taken, but then the rook takes the queen, and that is a very good trade.',
        ru: 'Чёрным нужно защищаться от шаха. Слона могут взять, но тогда ладья возьмёт ферзя, а это очень выгодный размен.',
      },
    },
    {
      type: 'move',
      title: { en: 'Two pieces, two targets', ru: 'Две фигуры, две цели' },
      // The bishop on f3 looks at the rook on a8 through its own knight. From d6 the knight
      // attacks the queen; from every other safe square it attacks nothing.
      board: { fen: 'r3q1k1/p4ppp/1p6/8/4N3/5B2/PP3PPP/2R3K1 w - - 0 1' },
      prompt: {
        en: 'You play White. When the knight moves, the bishop attacks the rook on a8. Move the knight so that it makes a second threat.',
        ru: 'Вы играете белыми. Когда конь уйдёт, слон нападёт на ладью a8. Пойдите конём так, чтобы он создал вторую угрозу.',
      },
      accept: ['Nd6'],
      wrong: [
        {
          move: 'Nf6+',
          text: {
            en: 'The knight gives check, but the pawn on g7 takes it, so you pay a knight for the rook. There is a square where it is safe.',
            ru: 'Конь объявил шах, но его возьмёт пешка g7: за ладью вы отдадите коня. Есть поле, где он в безопасности.',
          },
        },
        {
          move: 'Nc3',
          text: {
            en: 'The bishop attacks the rook, but the knight attacks nothing, and the rook simply moves away.',
            ru: 'Слон напал на ладью, но конь не напал ни на что, и ладья просто уйдёт.',
          },
        },
        {
          move: 'Ng5',
          text: {
            en: 'The bishop attacks the rook, but the knight attacks nothing important, and the rook simply moves away.',
            ru: 'Слон напал на ладью, но конь ничем важным не грозит, и ладья просто уйдёт.',
          },
        },
      ],
      hint: {
        en: 'From which square does the knight attack the most valuable black piece?',
        ru: 'С какого поля конь нападёт на самую ценную чёрную фигуру?',
      },
      success: {
        en: 'The knight attacks the queen and the bishop attacks the rook. Black has one move for two pieces and must lose material.',
        ru: 'Конь напал на ферзя, а слон — на ладью. Ход у чёрных один, а под боем две фигуры, и материал они потеряют.',
      },
    },
    {
      type: 'explain',
      title: { en: 'Discovered check', ru: 'Вскрытый шах' },
      text: {
        en: `When the piece behind attacks the king, it is a **discovered check**. It is very strong, because Black must answer the check and has no time for the piece that moved.

Here the knight has jumped from d5 to b6, and the rook gives check. The pawn on a7 attacks the knight, but may not take it: that would not stop the check. The king moves, and the knight takes the rook on a8.

So the moving piece can go almost anywhere.`,
        ru: `Если открылось нападение на короля, это **вскрытый шах**. Он очень силён: чёрным нужно защищаться от шаха, и на ушедшую фигуру у них нет времени.

Здесь конь прыгнул с d5 на b6, и ладья объявила шах. Пешка a7 напала на коня, но взять его не может: от шаха это не спасает. Король уйдёт, и конь возьмёт ладью a8.

Поэтому ушедшая фигура может встать почти куда угодно.`,
      },
      board: {
        fen: 'r2k4/pp3ppp/1N6/8/8/8/PP3PPP/3R2K1',
        arrows: [
          ['d1', 'd8'],
          ['b6', 'a8'],
        ],
        squares: ['d5'],
      },
    },
    {
      type: 'select',
      // The black bishop guards both squares, which does not matter in a discovered check.
      board: { fen: '7k/7p/1q2b3/4N3/8/8/1B6/7K' },
      prompt: {
        en: 'Any move of the knight gives a discovered check. Select every square from which the knight would also attack the queen.',
        ru: 'Любой ход конём — это вскрытый шах. Отметьте все поля, с которых конь нападёт ещё и на ферзя.',
      },
      answer: ['c4', 'd7'],
      hint: {
        en: 'Black must answer the check first, so squares that the black bishop attacks count too.',
        ru: 'Чёрным сначала нужно защититься от шаха, поэтому поля под боем чёрного слона тоже годятся.',
      },
      success: {
        en: 'The bishop on e6 attacks both squares, but it has no time to take the knight: the check from b2 comes first.',
        ru: 'Оба поля под боем слона e6, но взять коня он не успеет: сначала нужно защититься от шаха слона b2.',
      },
    },
    {
      type: 'line',
      title: { en: 'Win the queen', ru: 'Выиграйте ферзя' },
      // The pawn on b7 attacks c6. If the queen comes between on e7, the knight takes her
      // there.
      board: { fen: 'r2qk3/pp3ppp/8/4N3/8/8/PP3PPP/4R1K1 w - - 0 1' },
      prompt: {
        en: 'You play White. Win the queen with a discovered check.',
        ru: 'Вы играете белыми. Выиграйте ферзя вскрытым шахом.',
      },
      moves: ['Nc6+', 'Kf8', 'Nxd8'],
      hint: {
        en: 'The rook gives the check. The knight only has to attack the queen, and it need not fear a pawn.',
        ru: 'Шах объявит ладья. Коню остаётся напасть на ферзя, и пешки ему бояться не нужно.',
      },
      success: {
        en: 'The pawn on b7 could not take the knight, because Black had to answer the check from the rook. Then the knight took the queen.',
        ru: 'Пешка b7 не могла взять коня: чёрным нужно было защищаться от шаха ладьи. А потом конь взял ферзя.',
      },
    },
    {
      type: 'move',
      // White is a piece down. The bishop on e6 is defended by the pawn on f7; after the
      // check the knight goes on to take the pawn on g7, or leaves.
      board: { fen: '2k4r/pp3ppp/4bn2/2N5/8/8/PP3PPP/2R3K1 w - - 0 1' },
      prompt: {
        en: 'You play White. Win a piece.',
        ru: 'Вы играете белыми. Выиграйте фигуру.',
      },
      accept: ['Nxe6+'],
      wrong: [
        {
          move: 'Nxb7+',
          text: {
            en: 'The king takes the knight and leaves the check with the same move. Take something he cannot reach.',
            ru: 'Король возьмёт коня и этим же ходом уйдёт от шаха. Берите то, до чего король не дотянется.',
          },
        },
      ],
      hint: {
        en: 'With a discovered check the knight may take even a defended piece.',
        ru: 'При вскрытом шахе конь может взять даже защищённую фигуру.',
      },
      success: {
        en: 'The pawn on f7 defended the bishop, but Black has to answer the check from the rook. The knight has time to get away.',
        ru: 'Слона защищала пешка f7, но чёрным нужно защищаться от шаха ладьи. Конь успеет уйти.',
      },
    },
    {
      type: 'move',
      // The knight on d4 hides the queen on b6 from the king on g1. From f5, where the pawn
      // on e4 attacks it, the knight attacks the queen on h6. Moves to e2 and f3 give check
      // twice over and win nothing.
      board: {
        fen: '6k1/pp3p2/1q3p1Q/8/2BnP3/8/PP4PP/R4RK1 b - - 0 1',
        orientation: 'black',
      },
      prompt: {
        en: 'You play Black. Find the best move.',
        ru: 'Вы играете чёрными. Найдите лучший ход.',
      },
      accept: ['Nf5+'],
      wrong: [
        {
          move: 'Nc2+',
          text: {
            en: 'A discovered check that attacks the rook on a1, but there is a bigger target on the board.',
            ru: 'Это вскрытый шах с нападением на ладью a1, но на доске есть цель покрупнее.',
          },
        },
        {
          move: 'Ne2+',
          text: {
            en: 'That is check, but from e2 the knight attacks nothing worth taking.',
            ru: 'Это шах, но с e2 конь не напал ни на что ценное.',
          },
        },
        {
          move: 'Nf3+',
          text: {
            en: 'That is check, but from f3 the knight attacks nothing worth taking.',
            ru: 'Это шах, но с f3 конь не напал ни на что ценное.',
          },
        },
      ],
      hint: {
        en: 'Which of your pieces looks at the white king through your own knight? Then choose the best target for the knight.',
        ru: 'Какая ваша фигура смотрит на белого короля через вашего же коня? Затем выберите для коня лучшую цель.',
      },
      success: {
        en: 'Your queen gives check, and the knight attacks the white queen. The pawn on e4 has no time to take the knight.',
        ru: 'Шах объявил ваш ферзь, а конь напал на белого ферзя. Взять коня пешка e4 не успевает.',
      },
    },
  ],
};
