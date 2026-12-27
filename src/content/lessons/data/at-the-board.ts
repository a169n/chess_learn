import type { Lesson } from '../schema';

// How a real game goes. Its shape: touch-move (steps 1 to 3), the clock (4 to 6),
// resigning and offering a draw (7 and 8), claiming one (9), and a last exercise in which
// a lost game is saved (10).
//
// What it says about the rules is in the FIDE Laws of Chess (those in force since 1 January
// 2023): touching a piece 4.2 and 4.3, a touched piece that cannot move 4.5, letting go of
// it 4.7; running out of time 6.9; resigning 5.1.2; offering a draw 9.1.2; claiming one 9.2
// and 9.3, and not after touching a piece 9.4. Shaking hands is a custom and no law.
//
// By 6.9 a player whose time is up loses, but the game is drawn if the opponent "cannot
// checkmate the player's king by any possible series of legal moves". The two boards here
// are clear by that rule, and also on the sites that count only the pieces that are left:
// a lone king, and a king with a pawn that is free to run.
//
// A lesson of Level 0: moves are described in words.
export const lesson: Lesson = {
  id: 'at-the-board',
  title: { en: 'At the board', ru: 'За доской' },
  summary: {
    en: 'How a real game goes: touch-move, the clock, resigning, and how to offer or claim a draw.',
    ru: 'Как проходит настоящая партия: «тронул — ходи», часы, когда сдаваться и как предложить или потребовать ничью.',
  },
  steps: [
    {
      type: 'explain',
      title: { en: 'Touch-move', ru: '«Тронул — ходи»' },
      text: {
        en: `Players shake hands before a game and after it. At the board one rule surprises every beginner: **touch-move**.

If it is your turn and you touch a piece of yours to move it, you have to move that piece. If you touch an enemy piece to capture it, you have to capture it. Only if the rules allow no such move may you play another. And once you let go of a piece on its new square, the move is made.

In a game online, only the finished move counts.`,
        ru: `До и после партии соперники пожимают друг другу руки. А за доской новичков удивляет правило **«тронул — ходи»**.

Если в свой ход вы взялись за свою фигуру, чтобы пойти, ходить придётся ею. Взялись за чужую, чтобы взять, — придётся её взять. Другой ход можно сделать, только если такой невозможен по правилам. А когда вы отпустили фигуру на новом поле, ход сделан.

В партии по интернету считается только законченный ход.`,
      },
    },
    {
      type: 'move',
      // The rule decides, not the engine, which has many moves as good as this one. The
      // knight has four squares, and on three of them a pawn takes it.
      board: { fen: '3r2k1/p3bppp/1p2n3/2p5/N2p4/3P1B2/P1P2PPP/4R1K1 w - - 0 1' },
      prompt: {
        en: 'You play White. You touched your knight to capture the pawn on c5 and then saw that it is defended. The knight still has to move: put it where it cannot be captured.',
        ru: 'Вы играете белыми. Вы взялись за коня, чтобы взять пешку c5, и увидели, что она защищена. Ходить всё равно надо конём: поставьте его туда, где его не возьмут.',
      },
      accept: ['Nb2'],
      wrong: [
        {
          move: 'Nxc5',
          text: {
            en: 'The pawn on c5 is defended: you get a pawn for the knight. You need not capture it, you only have to move the knight.',
            ru: 'Пешка c5 защищена: вы отдадите коня за пешку. Брать её вы не обязаны, обязаны только пойти конём.',
          },
        },
        {
          move: 'Nxb6',
          text: {
            en: 'The pawn on a7 captures the knight, and all you have for it is a pawn.',
            ru: 'Коня возьмёт пешка a7, а взамен вы получили только пешку.',
          },
        },
        {
          move: 'Nc3',
          text: {
            en: 'The pawn on d4 captures the knight: a black pawn captures diagonally, towards the first rank.',
            ru: 'Коня возьмёт пешка d4: чёрная пешка берёт по диагонали, в сторону первой горизонтали.',
          },
        },
      ],
      hint: {
        en: 'The knight can go to four squares. For each of them, look for a black pawn that could capture it there.',
        ru: 'У коня четыре поля. Для каждого проверьте, не возьмёт ли его там чёрная пешка.',
      },
      success: {
        en: 'On b2 nothing attacks the knight. You kept to the rule and lost nothing by it. Next time look first and touch the piece afterwards.',
        ru: 'На b2 на коня никто не нападает: правило вы выполнили и ничего не потеряли. А в следующий раз сначала смотрите и только потом беритесь за фигуру.',
      },
    },
    {
      type: 'choice',
      title: { en: 'A piece stands crooked', ru: 'Фигура стоит криво' },
      prompt: {
        en: 'Your bishop stands half on the next square, and you want to put it straight. What do you do?',
        ru: 'Ваш слон съехал на край поля, и вы хотите его поправить. Как это сделать?',
      },
      options: [
        {
          en: 'Put it straight without a word: it stays on its square',
          ru: 'Молча поправить: слон ведь остаётся на своём поле',
        },
        {
          en: 'On my turn, say "I adjust" and then put it straight',
          ru: 'В свой ход сказать «поправляю» и только потом поправить',
        },
        {
          en: 'Put it straight while my opponent is thinking about a move',
          ru: 'Поправить, пока соперник думает над своим ходом',
        },
      ],
      answer: 1,
      explain: {
        en: 'Say it before you touch the piece, and touch-move does not apply. Only the player whose turn it is may do this. You may also hear the French words for it: "j\'adoube".',
        ru: 'Скажите это до того, как коснётесь фигуры, и тогда ходить ею не придётся. Поправлять фигуры может только тот, чей сейчас ход. Иногда говорят и по-французски: «жадуб».',
      },
    },
    {
      type: 'explain',
      title: { en: 'The clock', ru: 'Шахматные часы' },
      text: {
        en: `In most real games the time is limited, and a **chess clock** counts it for each player. While you think, your time runs. When you have moved, you stop your clock and start your opponent's.

If your time runs out, you lose, even with an extra queen. There is one exception: if your opponent could not give checkmate by any moves at all, the game is a draw.

There is no clock on this site: think as long as you like.`,
        ru: `В настоящих партиях время обычно ограничено, и у каждого оно своё: его считают **шахматные часы**. Пока вы думаете, идёт ваше время. Сделав ход, вы останавливаете свои часы и пускаете часы соперника.

Если ваше время вышло, вы проиграли, даже с лишним ферзём. Исключение одно: если соперник не смог бы поставить мат никакими ходами, это ничья.

На этом сайте часов нет: думайте сколько хотите.`,
      },
    },
    {
      type: 'choice',
      title: { en: 'Time has run out', ru: 'Время вышло' },
      board: { fen: '8/7k/8/3Q4/6P1/5K2/8/8 w - - 0 1' },
      prompt: {
        en: "White was about to win, but White's time has run out. How does the game end?",
        ru: 'Белые вот-вот выиграли бы, но у них вышло время. Чем закончилась партия?',
      },
      options: [
        { en: 'Black has won: White ran out of time', ru: 'Чёрные выиграли: у белых вышло время' },
        { en: 'White has won: Black has only a king', ru: 'Белые выиграли: у чёрных один король' },
        { en: 'It is a draw: Black cannot give mate', ru: 'Ничья: чёрным нечем поставить мат' },
      ],
      answer: 2,
      explain: {
        en: 'White has run out of time and cannot win any more. But a lone king can never give checkmate, so Black does not win either: the game is a draw.',
        ru: 'Время у белых вышло, и выиграть они уже не могут. Но и один король никогда не поставит мат, поэтому чёрные тоже не выиграли: это ничья.',
      },
    },
    {
      type: 'choice',
      // The pawn is free to run to the last rank, so a checkmate by Black is possible.
      board: { fen: '8/7k/8/3Q4/p5P1/5K2/8/8 w - - 0 1', squares: ['a4'] },
      prompt: {
        en: "Almost the same position, but Black has a pawn left. White's time has run out. How does the game end now?",
        ru: 'Почти та же позиция, но у чёрных осталась пешка. Время у белых вышло. Чем закончилась партия теперь?',
      },
      options: [
        {
          en: 'White has won: a queen is worth nine pawns',
          ru: 'Белые выиграли: ферзь стоит девяти пешек',
        },
        {
          en: 'Black has won: the pawn could become a queen',
          ru: 'Чёрные выиграли: пешка могла бы стать ферзём',
        },
        {
          en: 'It is a draw: a pawn cannot give mate alone',
          ru: 'Ничья: одной пешкой мат не поставить',
        },
      ],
      answer: 1,
      explain: {
        en: 'A pawn can become a queen, and a king and a queen can give mate. It does not matter that White would have won easily: a mate by Black is possible, so Black wins on time.',
        ru: 'Пешка может превратиться в ферзя, а королём и ферзём мат поставить можно. Неважно, что белые легко выиграли бы: мат чёрных возможен, поэтому они выиграли по времени.',
      },
    },
    {
      type: 'explain',
      title: { en: 'Resigning and offering a draw', ru: 'Сдаться или предложить ничью' },
      text: {
        en: `To **resign** is to say that you have lost, and the game is over at once. Do not hurry with it. Beginners make mistakes when they are winning too, and until there is checkmate a game can be saved.

You can also offer a draw: make your move, say "I offer a draw", and only then start your opponent's clock. Do not ask again and again. Your opponent may agree, say no, or simply make a move, and that means no as well.`,
        ru: `**Сдаться** — значит признать поражение, и партия сразу закончена. Не спешите с этим. Новички ошибаются и тогда, когда выигрывают, а пока мата нет, партию можно спасти.

Можно и предложить ничью: сделайте ход, скажите «предлагаю ничью» и только потом пустите часы соперника. Не повторяйте это раз за разом. Соперник может согласиться, отказаться или просто сделать ход — это тоже отказ.`,
      },
    },
    {
      type: 'move',
      title: { en: 'Is it time to resign?', ru: 'Пора ли сдаваться?' },
      // White has a queen and two pawns more and attacks the rook. Every move but the mate
      // loses.
      board: { fen: '4r1k1/3R1pp1/2Q4p/8/8/8/PP3PPP/6K1 b - - 0 1', orientation: 'black' },
      prompt: {
        en: 'You play Black. White has an extra queen and attacks your rook. Before you resign, look at the white king. Find the best move.',
        ru: 'Вы играете чёрными. У белых лишний ферзь, и ваша ладья под боем. Прежде чем сдаваться, посмотрите на белого короля. Найдите лучший ход.',
      },
      accept: ['Re1#'],
      anyMate: true,
      wrong: [
        {
          move: 'Rf8',
          text: {
            en: 'The rook is safe, but White still has the extra queen. There is something much better: look for a check.',
            ru: 'Ладья спасена, но лишний ферзь у белых остался. Есть ход намного лучше: поищите шах.',
          },
        },
      ],
      hint: {
        en: 'The white king has pawns in front of it on f2, g2 and h2. From which side is it open?',
        ru: 'Перед белым королём стоят его пешки f2, g2 и h2. А с какой стороны он открыт?',
      },
      success: {
        en: 'It is checkmate: the king cannot get past its own pawns, and no white piece can capture the rook or block. A player who resigned here would have given away a win.',
        ru: 'Это мат: королю не пройти мимо своих пешек, а взять ладью или закрыться от шаха белым нечем. Кто сдался бы здесь, подарил бы сопернику победу.',
      },
    },
    {
      type: 'choice',
      title: { en: 'Claiming a draw', ru: 'Потребовать ничью' },
      prompt: {
        en: 'You are playing at a tournament. The same position has come up for the third time, and it is your turn. You want a draw. What do you do?',
        ru: 'Вы играете на турнире. Одна и та же позиция возникла в третий раз, и сейчас ваш ход. Вас устраивает ничья. Что делать?',
      },
      options: [
        {
          en: 'Claim the draw before I touch a piece',
          ru: 'Потребовать ничью, не касаясь фигур',
        },
        {
          en: 'Make my move first and claim the draw after it',
          ru: 'Сначала сделать ход, а потом потребовать ничью',
        },
        {
          en: 'Nothing: the third time, the game ends by itself',
          ru: 'Ничего: на третий раз партия закончится сама',
        },
      ],
      answer: 0,
      explain: {
        en: 'Only the player whose turn it is may claim, and not after touching a piece to move it. Stop the clock and call the arbiter, the judge of the tournament. The fifty-move rule works in the same way. In a game against the computer here, both draws come by themselves.',
        ru: 'Требовать ничью может только тот, чей ход, и только пока он не взялся за фигуру. Остановите часы и позовите судью. С правилом пятидесяти ходов всё так же. А в партии с компьютером на этом сайте обе ничьи наступают сами.',
      },
    },
    {
      type: 'move',
      // White is a rook and two pawns down. The black queen attacks g1, the rook g2 and
      // h2, and the pawn on a4 is blocked: without the queen White has no move. The king
      // has to take her, and that is Black's only legal move.
      board: { fen: '7k/6p1/7p/p7/P5Q1/4q3/4r3/7K w - - 0 1' },
      prompt: {
        en: 'You play White. Black has an extra rook and is about to win. Do not resign: save the game.',
        ru: 'Вы играете белыми. У чёрных лишняя ладья, и они вот-вот выиграют. Не сдавайтесь: спасите партию.',
      },
      accept: ['Qxg7+'],
      wrong: [
        {
          move: 'Qxe2',
          text: {
            en: 'The rook is gone, but the black queen captures your queen in return, and you are left with a king and a pawn.',
            ru: 'Ладьи больше нет, но чёрный ферзь возьмёт в ответ вашего, и у вас останутся король и пешка.',
          },
        },
        {
          move: 'Qc8+',
          text: {
            en: 'That is check, but the black queen can go to e8 and block it, and Black still has the extra rook.',
            ru: 'Это шах, но чёрный ферзь закроет от него короля на поле e8, а лишняя ладья у чёрных останется.',
          },
        },
      ],
      hint: {
        en: 'Your king has no square and your pawn is blocked. What would the position be if your queen were gone too?',
        ru: 'Вашему королю некуда пойти, пешка упёрлась в чужую. А что было бы на доске, если бы исчез и ваш ферзь?',
      },
      success: {
        en: 'The king has to capture your queen, and then you are not in check and have no move: stalemate, a draw. It pays to play on.',
        ru: 'Королю придётся взять вашего ферзя, и тогда шаха вам нет, а ходить нечем: это пат, ничья. Вот почему не стоит сдаваться раньше времени.',
      },
    },
  ],
};
