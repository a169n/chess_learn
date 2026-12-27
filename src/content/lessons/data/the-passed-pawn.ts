import type { Lesson } from '../schema';

// The passed pawn. Its shape: what a passed pawn is (steps 1 and 2), why it must run
// (3), the rule of the square, which tells whether a king catches it (4 to 7), the king
// that escorts its pawn past the enemy king (8), and the breakthrough that makes a
// passed pawn where there is none (9), with a last exercise that gets no help from its
// prompt (10).
//
// The positions are made up for this lesson. In each exercise one move wins or draws
// and every other move throws that away, so the answers stand out.
export const lesson: Lesson = {
  id: 'the-passed-pawn',
  title: { en: 'The passed pawn', ru: 'Проходная пешка' },
  summary: {
    en: 'A passed pawn has no enemy pawn in its way. Push it, use the rule of the square to see who is faster, and bring your king to help.',
    ru: 'У проходной пешки нет на пути чужих пешек. Двигайте её вперёд, считайте по правилу квадрата и помогайте ей королём.',
  },
  puzzleTheme: 'advancedPawn',
  steps: [
    {
      type: 'explain',
      title: { en: 'What a passed pawn is', ru: 'Что такое проходная пешка' },
      text: {
        en: `On its way to the last rank a pawn usually meets enemy pawns: one blocks its path, or one waits beside the path to capture it.

A **passed pawn** has no enemy pawn ahead of it, either on its own file or on the two files next to it. Only pieces can stop it.

The pawn on d5 is passed: no black pawn stands on the marked squares. The pawns on a2 and g4 are not: black pawns are ahead of them.`,
        ru: `На пути к последней горизонтали пешке обычно мешают чужие пешки: одна закрывает путь, другая караулит сбоку, чтобы её взять.

У **проходной пешки** впереди нет чужих пешек ни на её вертикали, ни на двух соседних. Остановить её могут только фигуры.

Пешка d5 — проходная: на отмеченных полях чёрных пешек нет. Пешки a2 и g4 не проходные: впереди у них чёрные пешки.`,
      },
      board: {
        fen: '8/p5pp/8/3P4/6P1/8/P7/8',
        squares: ['c6', 'c7', 'c8', 'd6', 'd7', 'd8', 'e6', 'e7', 'e8'],
      },
    },
    {
      type: 'select',
      // Two of the four white pawns are passed. The black pawn on c5 stands beside the
      // pawn on b5, not ahead of it; the pawn on g4 has a free file, but h6 guards g5.
      board: { fen: '8/8/4pk1p/1Pp5/4P1P1/P7/6K1/8' },
      prompt: {
        en: "Select all of White's passed pawns.",
        ru: 'Отметьте все проходные пешки белых.',
      },
      answer: ['a3', 'b5'],
      hint: {
        en: 'For each white pawn, look ahead along its own file and the files next to it. Is there a black pawn?',
        ru: 'Для каждой белой пешки посмотрите вперёд по её вертикали и по соседним. Есть ли там чёрная пешка?',
      },
      success: {
        en: 'No black pawn is ahead of a3 or b5 (the one on c5 stands beside b5), but the pawn on e6 is in the way of e4, and the pawn on h6 can capture the g-pawn when it steps to g5.',
        ru: 'Впереди у пешек a3 и b5 чёрных пешек нет (пешка c5 стоит рядом с b5), но пешке e4 мешает пешка e6, а пешку g4, когда та пойдёт на g5, сможет взять пешка h6.',
      },
    },
    {
      type: 'move',
      // The black king is one step outside the square of the pawn: the push wins, and
      // after any king move the black king steps into the square and draws.
      board: { fen: '8/8/5k2/1P6/8/8/8/1K6 w - - 0 1' },
      prompt: {
        en: 'You play White. Your pawn on b5 is passed, and the black king is hurrying towards it. What do you play?',
        ru: 'Вы играете белыми. Ваша пешка b5 — проходная, и чёрный король спешит к ней. Как вы сыграете?',
      },
      accept: ['b6'],
      wrong: [
        {
          move: 'Kc2',
          text: {
            en: 'Too slow: the black king comes one step nearer, and now it is in time to stop the pawn.',
            ru: 'Слишком медленно: чёрный король подойдёт на шаг ближе и успеет остановить пешку.',
          },
        },
        {
          move: 'Kb2',
          text: {
            en: 'Too slow: the black king comes one step nearer, and now it is in time to stop the pawn.',
            ru: 'Слишком медленно: чёрный король подойдёт на шаг ближе и успеет остановить пешку.',
          },
        },
      ],
      hint: {
        en: 'Count the moves: how many does the pawn need to reach b8, and how many does the black king need to get there?',
        ru: 'Посчитайте ходы: сколько их нужно пешке, чтобы дойти до b8, и сколько чёрному королю, чтобы попасть туда же?',
      },
      success: {
        en: 'A passed pawn should run while its path is clear: this one ran at once, and the black king comes one move too late.',
        ru: 'Проходная пешка должна идти вперёд, пока путь свободен: ваша побежала сразу, и чёрный король опаздывает на один ход.',
      },
    },
    {
      type: 'explain',
      title: { en: 'The rule of the square', ru: 'Правило квадрата' },
      text: {
        en: `A pawn runs and an enemy king chases it, with no other piece nearby. The **rule of the square** tells you who wins the race.

Picture a square that reaches towards the king. One side is the pawn's path, from the pawn to the last rank. If the king is inside, or steps inside on its move, it catches the pawn. If not, the pawn promotes.

Here the king is outside the marked square. With White to move, the pawn runs away. With Black to move, the king steps to e6 and catches it.`,
        ru: `Пешка бежит, чужой король за ней гонится, других фигур рядом нет. Кто успеет первым, подскажет **правило квадрата**.

Представьте квадрат, который тянется от пешки к королю. Одна его сторона — путь пешки от её поля до последней горизонтали. Если король стоит в квадрате или своим ходом входит в него, он догонит пешку. Если нет — пешка превратится.

Здесь король вне отмеченного квадрата. При ходе белых пешка убегает. При ходе чёрных король встаёт на e6 и догоняет её.`,
      },
      board: {
        fen: '8/8/5k2/1P6/8/8/8/1K6',
        squares: [
          'b5',
          'c5',
          'd5',
          'e5',
          'b6',
          'c6',
          'd6',
          'e6',
          'b7',
          'c7',
          'd7',
          'e7',
          'b8',
          'c8',
          'd8',
          'e8',
        ],
      },
    },
    {
      type: 'select',
      // The pawn has four squares to go, g5 to g8, so its square is four files wide. It
      // fits on the board only to the left: the corners are g5, g8, d8 and d5.
      board: { fen: '8/8/1k6/6P1/8/8/8/6K1' },
      prompt: {
        en: 'Picture the square for the white pawn, as in the rule of the square, and select its four corners.',
        ru: 'Вспомните правило квадрата: представьте квадрат белой пешки и отметьте четыре его угла.',
      },
      answer: ['g5', 'g8', 'd8', 'd5'],
      hint: {
        en: "One side is the pawn's path, from g5 to g8: four squares. So the square is four files wide, and it lies where it fits on the board.",
        ru: 'Одна сторона — путь пешки от g5 до g8, четыре поля. Значит, и в ширину квадрат занимает четыре вертикали. Он лежит там, где помещается на доске.',
      },
      success: {
        en: 'The square runs from g5 up to g8 and across to the d-file, and the black king on b6 cannot get into it even with Black to move: the pawn will promote.',
        ru: 'Квадрат идёт от g5 вверх до g8 и влево до вертикали d, и чёрный король с b6 не попадёт в него даже при своём ходе: пешка превратится.',
      },
    },
    {
      type: 'move',
      // The square of a black pawn, which runs down the board: f5 to f1 and across to
      // the b-file. Only Kb5 steps into it; after that the game is a draw, and after any
      // other move the pawn promotes.
      board: { fen: '1k6/8/K7/5p2/8/8/8/8 w - - 0 1' },
      prompt: {
        en: "You play White. Black's passed pawn is on its way to f1. Stop it.",
        ru: 'Вы играете белыми. Чёрная проходная пешка идёт на f1. Остановите её.',
      },
      accept: ['Kb5'],
      wrong: [
        {
          move: 'Kb6',
          text: {
            en: 'The king is still outside the square, and when the pawn steps to f4 the square gets smaller and the king cannot get into it.',
            ru: 'Король всё ещё вне квадрата, а когда пешка шагнёт на f4, квадрат станет меньше, и король в него уже не попадёт.',
          },
        },
        {
          move: 'Ka5',
          text: {
            en: 'The square reaches only to the b-file, so the king is still outside it, and when the pawn steps to f4 it is too late.',
            ru: 'Квадрат доходит только до вертикали b, поэтому король всё ещё снаружи, а когда пешка шагнёт на f4, будет поздно.',
          },
        },
      ],
      hint: {
        en: 'A black pawn runs down the board. Its square reaches from f5 down to f1 and across to the b-file.',
        ru: 'Чёрная пешка идёт вниз по доске. Её квадрат — от f5 вниз до f1 и влево до вертикали b.',
      },
      success: {
        en: "On b5 the king stands in a corner of the pawn's square, so it keeps pace with the pawn and captures it on f1 at the latest.",
        ru: 'На b5 король встал в угол квадрата, поэтому он не отстанет от пешки и возьмёт её не позже чем на f1.',
      },
    },
    {
      type: 'choice',
      // The one thing the rule has to be told: a pawn on its starting square goes two
      // squares at once. The king on g2 stands in the corner of the square drawn from
      // a2, and all the same only a4 wins (a3 and every king move draw).
      board: { fen: '7K/8/8/8/8/8/P5k1/8' },
      prompt: {
        en: 'White is to move. The pawn has not moved yet, and the white king is too far away to help. Will the black king catch the pawn?',
        ru: 'Ход белых. Пешка ещё не ходила, а белый король слишком далеко, чтобы ей помочь. Догонит ли пешку чёрный король?',
      },
      options: [
        {
          en: "Yes: the king stands in a corner of the pawn's square",
          ru: 'Да: король стоит в углу квадрата пешки',
        },
        {
          en: 'No: the pawn begins with a double step, and the king is too late',
          ru: 'Нет: пешка начнёт с хода на два поля, и король опоздает',
        },
      ],
      answer: 1,
      explain: {
        en: 'No. From its starting square the pawn goes to a4 at once, and the king comes a step too late. If the pawn has not moved yet, picture the square as if the pawn stood one step ahead, here on a3. The king on g2 is outside that square.',
        ru: 'Нет. С начального поля пешка сразу шагнёт на a4, и король опоздает на шаг. Для пешки, которая ещё не ходила, квадрат строят от поля перед ней, здесь от a3. Король на g2 стоит вне такого квадрата.',
      },
    },
    {
      type: 'line',
      // Every move of White's is the only one that wins, and every reply is Black's only
      // legal move. The king goes ahead and guards g7 and then g8 before the pawn steps
      // on them; the pawn reaches g7 without check, which is what makes it work.
      board: { fen: '7k/8/6P1/5K2/8/8/8/8 w - - 0 1' },
      prompt: {
        en: "The black king guards the end of the pawn's path, so the pawn cannot run alone. Use your king to bring it to g8, and make a queen.",
        ru: 'Чёрный король караулит конец пути, и одной пешке не пройти. С помощью своего короля проведите её на g8 и превратите в ферзя.',
      },
      moves: ['Kf6', 'Kg8', 'g7', 'Kh7', 'Kf7', 'Kh6', 'g8=Q'],
      hint: {
        en: 'The king goes first: once it attacks a square, the pawn can safely step there.',
        ru: 'Первым идёт король: когда он держит поле под боем, туда может спокойно шагнуть и пешка.',
      },
      success: {
        en: 'Your king went first and attacked g7 and then g8 before the pawn stepped there, so the black king had to move aside and let it through.',
        ru: 'Ваш король шёл первым и держал под боем сначала g7, потом g8, поэтому чёрному королю пришлось отойти и пропустить пешку.',
      },
    },
    {
      type: 'explain',
      title: { en: 'The breakthrough', ru: 'Прорыв' },
      text: {
        en: `What if there is no passed pawn? Sometimes a **breakthrough** makes one: you give up pawns to pull the enemy pawns out of the way.

White plays b6. If Black answers cxb6, White plays a6, and after bxa6 the c-pawn is free to run: c6. If Black answers axb6, White plays c6, and after bxc6 the a-pawn is free to run: a6.

Two pawns are gone, but the third becomes a queen if the black king is too far away to catch it.`,
        ru: `А если проходной пешки нет? Иногда её создаёт **прорыв**: вы отдаёте пешки, чтобы увести чужие пешки с дороги.

Белые играют b6. На c:b6 следует a6, и после b:a6 открывается путь для пешки c5: она идёт на c6. На a:b6 следует c6, и после b:c6 открывается путь для пешки a5: она идёт на a6.

Две пешки отданы, зато третья станет ферзём, если чёрный король не успеет её догнать.`,
      },
      board: { fen: '8/ppp5/8/PPP5/8/8/8/8', arrows: [['b5', 'b6']] },
    },
    {
      type: 'line',
      // The same breakthrough on the other wing, in a game. Each of White's moves is
      // the only one that wins; had Black taken with the f-pawn, h6 and then f6 would
      // win the same way. The black king is far outside the square of the h-pawn.
      board: { fen: '8/5ppp/8/5PPP/p1k5/P7/2K5/8 w - - 0 1' },
      prompt: {
        en: 'You play White. Find the way to win.',
        ru: 'Вы играете белыми. Найдите путь к победе.',
      },
      moves: ['g6', 'hxg6', 'f6', 'gxf6', 'h6'],
      hint: {
        en: 'No pawn is passed yet. Three of your pawns face three black ones, and the black king is far away from them.',
        ru: 'Проходной пешки пока нет. Три ваши пешки стоят против трёх чёрных, а чёрный король от них далеко.',
      },
      success: {
        en: 'A breakthrough: you gave up two pawns to clear the path for the third, and the black king on c4 is far outside the square of the pawn on h6.',
        ru: 'Прорыв: вы отдали две пешки, чтобы расчистить дорогу третьей, а чёрный король на c4 стоит далеко за пределами квадрата пешки h6.',
      },
    },
  ],
};
