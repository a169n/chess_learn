import type { Lesson } from '../schema';

// En passant: the capture itself, for White and for Black (steps 1 to 4), when it is
// allowed (5 and 6), and two positions in which everything hangs on it: a check that
// only this capture answers (7) and a mate in two in which the learner sees the pawn make
// its double step and has to take it at once (8).
//
// A position cannot show that a pawn has just moved, so every prompt of a move step says
// which pawn did. In the last step the learner watches it happen.
export const lesson: Lesson = {
  id: 'en-passant',
  title: { en: 'En passant', ru: 'Взятие на проходе' },
  summary: {
    en: 'A pawn that goes two squares and lands beside an enemy pawn can be captured as if it had gone one. Only on the very next move.',
    ru: 'Пешку, которая пошла на два поля и встала рядом с чужой пешкой, можно взять так, будто она прошла одно. Но только сразу.',
  },
  steps: [
    {
      type: 'explain',
      title: { en: 'A special pawn capture', ru: 'Особое взятие пешкой' },
      text: {
        en: `A pawn may go two squares from its starting square. But if it lands right beside an enemy pawn, that pawn may capture it as if it had gone only one square. This capture is called **en passant**, French for "in passing".

Here the black pawn has just gone from d7 to d5. The white pawn captures it by moving diagonally to d6, the square the black pawn passed over, and the black pawn is taken off d5.`,
        ru: `Со своего начального поля пешка может пойти сразу на два поля. Но если при этом она встаёт рядом с чужой пешкой, та может взять её так, будто пешка шагнула только на одно поле. Это **взятие на проходе**.

Здесь чёрная пешка только что пошла с d7 на d5. Белая пешка берёт её, вставая по диагонали на d6 — поле, через которое чёрная пешка перескочила, — а чёрную пешку снимают с d5.`,
      },
      board: {
        fen: '8/8/8/3pP3/8/8/8/8',
        arrows: [
          ['d7', 'd5'],
          ['e5', 'd6'],
        ],
      },
    },
    {
      type: 'move',
      // White is a pawn down before the capture and level after it. The rook behind the
      // pawn guards c6, and the pawn on d6 makes the capture with the rook a blunder. The
      // pawn on h3 gives the king a square, so that no rook move runs into a mate on e1.
      board: { fen: '4r1k1/p4ppp/3p4/1Pp5/8/7P/P4PP1/2R3K1 w - c6 0 1' },
      prompt: {
        en: 'You play White. Black has just moved the pawn from c7 to c5, and it stands beside your pawn. Capture it en passant: move your pawn diagonally to the square it passed over.',
        ru: 'Вы играете белыми. Чёрные только что пошли пешкой с c7 на c5, и она встала рядом с вашей. Возьмите её на проходе: пойдите своей пешкой по диагонали на поле, через которое она перескочила.',
      },
      accept: ['bxc6'],
      wrong: [
        {
          move: 'b6',
          text: {
            en: 'The pawn went straight on and took nothing. To capture en passant it moves diagonally, to c6.',
            ru: 'Пешка пошла прямо и ничего не взяла. Чтобы взять на проходе, она идёт по диагонали — на c6.',
          },
        },
        {
          move: 'Rxc5',
          text: {
            en: 'The rook takes the pawn, but then the pawn on d6 takes the rook. Your own pawn can make the capture without any risk.',
            ru: 'Ладья взяла пешку, но её саму возьмёт пешка d6. Взять чёрную пешку может ваша пешка — и ничем не рискует.',
          },
        },
      ],
      hint: {
        en: 'Which square did the black pawn pass over? Your pawn attacks that square.',
        ru: 'Через какое поле перескочила чёрная пешка? Ваша пешка держит это поле под боем.',
      },
      success: {
        en: 'Your pawn landed on c6, and the black pawn was taken off c5. In every other capture in chess a piece lands on the square of the piece it takes; only here it does not.',
        ru: 'Ваша пешка встала на c6, а чёрную пешку сняли с c5. При любом другом взятии фигура или пешка встаёт на то поле, где стояла взятая, и только здесь — на другое.',
      },
    },
    {
      type: 'select',
      board: { fen: '8/6k1/8/1P1PpP1P/8/8/6K1/8' },
      prompt: {
        en: 'Black has just moved the pawn from e7 to e5. Select every white pawn that can capture it en passant.',
        ru: 'Чёрные только что пошли пешкой с e7 на e5. Отметьте все белые пешки, которые могут взять её на проходе.',
      },
      answer: ['d5', 'f5'],
      hint: {
        en: 'Only a pawn that stands right beside the black pawn, on the same rank, can do it.',
        ru: 'Это может сделать только пешка, которая стоит вплотную к чёрной, на той же горизонтали.',
      },
      success: {
        en: 'The pawns on d5 and f5 stand right beside the black pawn, so either of them may capture it by moving to e6; the other two are too far away. A white pawn can capture en passant only from the fifth rank.',
        ru: 'Пешки d5 и f5 стоят вплотную к чёрной, поэтому любая из них может взять её, встав на e6, а две другие стоят слишком далеко. Белая пешка берёт на проходе только с пятой горизонтали.',
      },
    },
    {
      type: 'move',
      // The mirror image, on other files and with the white king castled long: Black is a
      // pawn down before the capture and level after it.
      board: {
        fen: '5rk1/ppp4p/8/8/5Pp1/4P3/PPP4P/2K1R3 b - f3 0 1',
        orientation: 'black',
      },
      prompt: {
        en: 'Now you play Black. White has just moved the pawn from f2 to f4. Capture it en passant.',
        ru: 'Теперь вы играете чёрными. Белые только что пошли пешкой с f2 на f4. Возьмите её на проходе.',
      },
      accept: ['gxf3'],
      wrong: [
        {
          move: 'g3',
          text: {
            en: 'The pawn went straight past and took nothing. To capture en passant it moves diagonally, to f3.',
            ru: 'Пешка прошла мимо и ничего не взяла. Чтобы взять на проходе, она идёт по диагонали — на f3.',
          },
        },
        {
          move: 'Rxf4',
          text: {
            en: 'The rook takes the pawn, but then the pawn on e3 takes the rook.',
            ru: 'Ладья взяла пешку, но её саму возьмёт пешка e3.',
          },
        },
      ],
      hint: {
        en: 'Which square did the white pawn pass over? That is where your pawn lands.',
        ru: 'Через какое поле перескочила белая пешка? Туда и встанет ваша.',
      },
      success: {
        en: 'For Black everything is a mirror image: the black pawn captures from the fourth rank and lands on the third. The white pawn was taken off f4.',
        ru: 'У чёрных всё зеркально: чёрная пешка берёт на проходе с четвёртой горизонтали и встаёт на третью. Белую пешку сняли с f4.',
      },
    },
    {
      type: 'explain',
      title: { en: 'Now or never', ru: 'Сейчас или никогда' },
      text: {
        en: `You may capture en passant only on your very next move after the pawn's double step. If you play something else, the chance is gone: that pawn can never be taken en passant later.

Two more things. The rule works only against a pawn that has just gone two squares in one move, not against one that came one square at a time. And only a pawn can capture this way. As with any capture, you do not have to take.`,
        ru: `Взять на проходе можно только сразу — ответным ходом на двойной ход пешки. Если вы сыграете что-то другое, право пропадает: позже эту пешку на проходе уже не взять.

И ещё два условия. Правило действует только против пешки, которая только что пошла на два поля одним ходом, а не пришла на это поле за два хода. И взять на проходе может только пешка. Как и любое взятие, это ваше право, а не обязанность.`,
      },
    },
    {
      type: 'choice',
      board: { fen: '8/8/8/3pP3/8/8/8/8' },
      prompt: {
        en: 'A black pawn stands on d5, beside your pawn on e5. In which case may you capture it en passant on this move?',
        ru: 'Чёрная пешка стоит на d5, рядом с вашей пешкой e5. В каком случае вы можете взять её на проходе этим ходом?',
      },
      options: [
        {
          en: 'The pawn moved from d7 to d5 three moves ago',
          ru: 'Пешка пошла с d7 на d5 три хода назад',
        },
        { en: 'The pawn has just moved from d7 to d5', ru: 'Пешка только что пошла с d7 на d5' },
        { en: 'The pawn has just moved from d6 to d5', ru: 'Пешка только что пошла с d6 на d5' },
      ],
      answer: 1,
      explain: {
        en: 'Only a pawn that has just made its two-square move can be captured en passant, and only at once. Three moves later the chance is long gone, and a pawn that stepped from d6 to d5 went just one square.',
        ru: 'На проходе берут только пешку, которая только что сделала двойной ход, и только сразу. Через три хода право давно пропало, а пешка, шагнувшая с d6 на d5, прошла всего одно поле.',
      },
    },
    {
      type: 'move',
      // The capture is the only legal move: the rook holds g3 and h3, the pawn on f5 holds
      // g4, and the black king defends the pawn that gives check. Level after it.
      board: { fen: '8/1R6/5k2/5ppP/7K/r7/6P1/8 w - g6 0 1' },
      prompt: {
        en: 'You play White. Black has just moved the pawn from g7 to g5, and it gives check. Save your king.',
        ru: 'Вы играете белыми. Чёрные только что пошли пешкой с g7 на g5 и объявили шах. Спасите короля.',
      },
      accept: ['hxg6'],
      hint: {
        en: 'The king has no safe square, and it cannot take the pawn, because the black king defends it. But that pawn has just gone two squares.',
        ru: 'У короля нет свободных полей, а взять пешку он не может: её защищает чёрный король. Но эта пешка только что пошла на два поля.',
      },
      success: {
        en: 'Without en passant this would be checkmate. The king had no square to go to, but your pawn on h5 could take the checking pawn in passing.',
        ru: 'Без взятия на проходе это был бы мат. Королю некуда было уйти, но ваша пешка h5 взяла на проходе ту пешку, что объявила шах.',
      },
    },
    {
      type: 'line',
      // After the check Black has one legal move, the double step of the f-pawn, and the
      // capture en passant opens the bishop's line again. Taking on f5 with the bishop is
      // no mate: the pawn on e6 takes back.
      board: { fen: '4R3/pp3pbk/4p2p/4P3/8/8/2r1BPPP/6K1 w - - 0 1' },
      prompt: {
        en: 'You play White. Give checkmate in two moves: you move, Black answers, and your second move is checkmate.',
        ru: 'Вы играете белыми. Поставьте мат в два хода: вы делаете ход, чёрные отвечают, и вторым ходом вы ставите мат.',
      },
      moves: ['Bd3+', 'f5', 'exf6#'],
      hint: {
        en: 'Start with a check. Black can stop it in one way only: watch which pawn moves, and how far.',
        ru: 'Начните с шаха. У чёрных есть только одна защита: посмотрите, какая пешка пойдёт и на сколько полей.',
      },
      success: {
        en: "Black could block the check only with a two-square pawn move. You took that pawn en passant: it left f5, the bishop's line opened again, and the king had no way out.",
        ru: 'Чёрные могли закрыться от шаха только двойным ходом пешки. Вы взяли её на проходе: пешка исчезла с f5, линия слона снова открылась, и королю некуда деться.',
      },
    },
  ],
};
