import type { Lesson } from '../schema';

// What a hanging piece is and how to take one (steps 1 to 3), the two questions to ask
// before every move (4 and 5), counting attackers and defenders on one square (6 to 8),
// and a last exercise that needs both questions and gets no help from its prompt (9).
//
// The positions are made up for this lesson. In the three move steps the learner is a
// piece down before the right capture and level after it, so that no other move comes
// near it in the engine report.
export const lesson: Lesson = {
  id: 'hanging-pieces',
  title: { en: 'Hanging pieces', ru: 'Незащищённые фигуры' },
  summary: {
    en: 'A piece that is attacked and not defended is lost. Learn to see such pieces, yours and theirs, before every move.',
    ru: 'Фигура под боем и без защиты пропадает. Учимся замечать такие фигуры, свои и чужие, перед каждым ходом.',
  },
  puzzleTheme: 'hangingPiece',
  steps: [
    {
      type: 'explain',
      title: { en: 'A piece left hanging', ru: 'Фигура «висит»' },
      text: {
        en: `A piece is undefended when nothing on its own side could capture in return. If it is attacked as well, it is **hanging**: the opponent captures it for nothing.

Here the bishop on g2 attacks the knight on c6, and no black piece or pawn defends the knight. White captures it and is **a piece up**: one piece ahead of Black.

Most games between beginners are decided like this: one player leaves a piece hanging, and the other notices.`,
        ru: `**Незащищённая** фигура — та, за которую нечем взять в ответ. Если на неё ещё и напали, говорят, что она **висит**: соперник возьмёт её и ничего не отдаст взамен.

Здесь слон g2 нападает на коня c6, а коня не защищает ни одна чёрная фигура или пешка. Белые берут его и остаются с лишней фигурой.

Так решается большинство партий новичков: один оставил фигуру под боем, другой это заметил.`,
      },
      board: { fen: '6k1/p4ppp/1pn5/8/8/6P1/PP3PBP/6K1', arrows: [['g2', 'c6']] },
    },
    {
      type: 'select',
      // Four black pieces and pawns are attacked: the knight on a6 and the bishop on g5,
      // which hang, and the bishop on d7 and the pawn on h7, which are defended.
      board: { fen: '3r2k1/p2b1ppp/np6/6b1/8/3Q1N2/1P3PPP/6K1' },
      prompt: {
        en: 'White is to move. Select every black piece that is hanging: a white piece attacks it, and nothing defends it.',
        ru: 'Ход белых. Отметьте все чёрные фигуры и пешки, которые висят: белые на них нападают, а защитников у них нет.',
      },
      answer: ['a6', 'g5'],
      hint: {
        en: 'First find everything the white queen and the white knight attack. Then look for a defender of each of those pieces.',
        ru: 'Сначала найдите всё, на что нападают белые ферзь и конь. Потом проверьте, есть ли защитник у каждой из этих фигур и пешек.',
      },
      success: {
        en: 'The knight on a6 and the bishop on g5 are attacked and undefended; the bishop on d7 and the pawn on h7 are attacked too, but the rook and the king defend them.',
        ru: 'Конь a6 и слон g5 под боем и без защиты; слон d7 и пешка h7 тоже под боем, но их защищают ладья и король.',
      },
    },
    {
      type: 'move',
      // White is a bishop down. The queen attacks the bishop on e6, which the pawn on f7
      // defends, and the knight on h5, which nothing defends.
      board: { fen: '5rk1/ppq2ppp/2p1b3/7n/8/2N5/PPP1QPPP/3R2K1 w - - 0 1' },
      prompt: {
        en: 'You play White and are a bishop down: Black has one bishop more. Your queen attacks two black pieces, but only one of them is hanging. Capture it.',
        ru: 'Вы играете белыми, у вас не хватает слона. Ваш ферзь нападает на две чёрные фигуры, но висит только одна. Возьмите её.',
      },
      accept: ['Qxh5'],
      wrong: [
        {
          move: 'Qxe6',
          text: {
            en: 'The bishop is defended: the pawn on f7 captures your queen, and you have given a queen for a bishop.',
            ru: 'Слон защищён: пешка f7 возьмёт вашего ферзя, и вы отдадите ферзя за слона.',
          },
        },
      ],
      hint: {
        en: 'For each piece your queen attacks, look for a black piece or pawn that could capture the queen in return.',
        ru: 'Для каждой фигуры, на которую нападает ферзь, поищите чёрную фигуру или пешку, которая сможет взять в ответ.',
      },
      success: {
        en: 'Nothing defended the knight on h5, so the queen captured it for nothing, and the forces are level again.',
        ru: 'Коня h5 никто не защищал, и ферзь взял его даром: силы снова равны.',
      },
    },
    {
      type: 'explain',
      title: { en: 'Two questions before every move', ru: 'Два вопроса перед каждым ходом' },
      text: {
        en: `Pieces are left hanging when a player moves without looking first. Ask two questions before every move.

First: which of my pieces are attacked? See what your opponent's last move attacks and whether it is defended.

Second: which enemy pieces are undefended? If you attack such a piece, you can usually capture it. If not, look for a way to attack it.

It takes a few seconds and saves many pieces.`,
        ru: `Фигуры оставляют под боем, когда ходят не глядя. Поэтому перед каждым ходом задавайте себе два вопроса.

Первый: что у меня под боем? Посмотрите, на что соперник напал последним ходом и защищена ли эта фигура.

Второй: что у соперника не защищено? Если вы нападаете на такую фигуру, её обычно можно взять. Если нет, поищите, как на неё напасть.

Это занимает несколько секунд и спасает много фигур.`,
      },
    },
    {
      type: 'select',
      // The first question. The bishop has come to f6 and attacks the rook on a1 along
      // the long diagonal; nothing defends it, and any move of the rook along the first
      // rank saves it. The bishop on d3 is attacked as well, and defended.
      board: { fen: 'r2r2k1/pp3ppp/2n2b2/8/8/1P1B1N2/P1P1RPPP/R5K1', arrows: [['e7', 'f6']] },
      prompt: {
        en: 'You play White. Black has just moved the bishop to f6. Ask the first question: which white piece is attacked now and not defended? Select it.',
        ru: 'Вы играете белыми. Чёрные только что пошли слоном на f6. Задайте первый вопрос: какая белая фигура теперь под боем и не защищена? Отметьте её.',
      },
      answer: ['a1'],
      hint: {
        en: 'A bishop attacks along the whole diagonal, however far away its target stands.',
        ru: 'Слон нападает по всей диагонали, как бы далеко ни стояла цель.',
      },
      success: {
        en: 'The bishop attacks the rook on a1 along the **long diagonal**, one of the two that run from corner to corner. Nothing defends the rook; the bishop on d3 is attacked as well, but the pawn on c2 defends it.',
        ru: 'Слон напал на ладью a1 по **большой диагонали** — так называют две самые длинные, из угла в угол. Ладью никто не защищает; слон d3 тоже под боем, но его защищает пешка c2.',
      },
    },
    {
      type: 'explain',
      title: { en: 'Counting attackers and defenders', ru: 'Считаем нападающих и защитников' },
      text: {
        en: `A defended piece can still be won. Count: how many of your pieces attack it, and how many of theirs defend it?

Here the knight and the rook attack the pawn on e5, and only the knight on c6 defends it. Two against one: after Nxe5 Nxe5, Rxe5 White has won a pawn.

If there are more attackers than defenders, you usually win what stands on the square. Capture with your cheapest piece first.`,
        ru: `Защищённую фигуру или пешку тоже можно выиграть. Сосчитайте, сколько ваших фигур и пешек на неё нападает и сколько чужих её защищает.

Здесь на пешку e5 нападают конь и ладья, а защищает её только конь c6. Двое против одного: после К:e5 К:e5, Л:e5 пешка выиграна.

Если нападающих больше, чем защитников, вы обычно выигрываете то, что стоит на поле. Первым должен брать самый дешёвый из нападающих.`,
      },
      board: {
        fen: 'r5k1/ppp2ppp/2n5/4p3/8/5N2/PPP2PPP/4R1K1',
        arrows: [
          ['f3', 'e5'],
          ['e1', 'e5'],
          ['c6', 'e5'],
        ],
      },
    },
    {
      type: 'choice',
      // Two attackers and two defenders, one of them far away on e7.
      board: { fen: '3r2k1/p3bppp/1p6/2p5/8/4B3/PP3PPP/2R3K1', squares: ['c5'] },
      prompt: {
        en: 'The white bishop and the white rook both attack the pawn on c5. Count its defenders. Should White capture the pawn?',
        ru: 'Белые слон и ладья нападают на пешку c5. Сосчитайте её защитников. Стоит ли белым брать пешку?',
      },
      options: [
        {
          en: 'Yes: two attackers against one defender',
          ru: 'Да: два нападающих против одного защитника',
        },
        {
          en: 'No: two pieces attack it, and two defend it',
          ru: 'Нет: нападают двое, но и защищают двое',
        },
        {
          en: 'Yes: a pawn that is attacked should always be captured',
          ru: 'Да: пешку под боем нужно брать всегда',
        },
      ],
      answer: 1,
      explain: {
        en: 'The pawn on b6 and the bishop on e7 both defend c5, and two defenders are usually enough against two attackers. After Bxc5 bxc5, Rxc5 Bxc5 White has given a bishop and a rook for two pawns. A defender that stands far away, like the bishop on e7, is easy to miss.',
        ru: 'Пешку c5 защищают двое: пешка b6 и слон e7. Против двух нападающих двух защитников обычно хватает: после С:c5 b:c5, Л:c5 С:c5 белые отдали слона и ладью за две пешки. Защитника, который стоит далеко, как слон e7, легко не заметить.',
      },
    },
    {
      type: 'move',
      // White is a knight down. Two pieces attack the knight on d5 and one defends it:
      // Nxd5 Nxd5, Rxd5 makes the material level. Taking with the rook first gives a
      // rook for the two knights.
      board: { fen: '4r1k1/pp2bppp/5n2/3n4/8/2N5/PP2BPPP/3R2K1 w - - 0 1' },
      prompt: {
        en: 'You play White and are a knight down. Count the attackers and the defenders of the knight on d5, and win the piece back.',
        ru: 'Вы играете белыми, у вас не хватает коня. Сосчитайте, сколько фигур нападает на коня d5 и сколько его защищает, и отыграйте фигуру.',
      },
      accept: ['Nxd5'],
      wrong: [
        {
          move: 'Rxd5',
          text: {
            en: 'After Rxd5 Nxd5, Nxd5 you have given a rook for two knights and are still behind: begin with your cheaper piece, the knight.',
            ru: 'После Л:d5 К:d5, К:d5 вы отдали за двух коней ладью, и по очкам вы всё ещё позади: начните с более дешёвой фигуры, с коня.',
          },
        },
      ],
      hint: {
        en: 'Two white pieces attack the knight on d5. How many black pieces defend it? And which of your two attackers is worth less?',
        ru: 'На коня d5 нападают две белые фигуры. А сколько чёрных его защищает? И какая из двух ваших фигур дешевле?',
      },
      success: {
        en: 'Two attackers are stronger than one defender: after Nxd5 Nxd5, Rxd5 you have given one knight and captured two, and the forces are level.',
        ru: 'Два нападающих сильнее одного защитника: после К:d5 К:d5, Л:d5 вы отдали одного коня, а взяли двух, и силы сравнялись.',
      },
    },
    {
      type: 'move',
      // Both questions at once. The rook attacks the knight on d4, which nothing
      // defends; the bishop on b5 hangs too, to the knight and to the bishop on e2.
      // Only the knight's capture keeps both white pieces: after Bxb5 the rook takes
      // on d4. White is a bishop down before the capture and level after it.
      board: { fen: '3r2k1/pp2bppp/5n2/1b6/3N4/8/PP2BPPP/1R4K1 w - - 0 1' },
      prompt: {
        en: 'You play White. Find the best move.',
        ru: 'Вы играете белыми. Найдите лучший ход.',
      },
      accept: ['Nxb5'],
      wrong: [
        {
          move: 'Bxb5',
          text: {
            en: 'You captured the hanging bishop, but with the wrong piece: your knight on d4 was hanging too, and now the rook captures it.',
            ru: 'Слон действительно висел, но вы взяли его не той фигурой: ваш конь d4 тоже висел, и теперь его возьмёт ладья.',
          },
        },
        {
          move: 'Nf3',
          text: {
            en: 'The knight is safe now, but you forgot the second question: the bishop on b5 was hanging, and now it captures your bishop on e2.',
            ru: 'Конь теперь в безопасности, но вы забыли второй вопрос: слон b5 висел, а теперь он сам возьмёт вашего слона e2.',
          },
        },
        {
          move: 'Nb3',
          text: {
            en: 'The knight is safe now, but you forgot the second question: the bishop on b5 was hanging, and now it captures your bishop on e2.',
            ru: 'Конь теперь в безопасности, но вы забыли второй вопрос: слон b5 висел, а теперь он сам возьмёт вашего слона e2.',
          },
        },
      ],
      hint: {
        en: 'Ask both questions: which of your pieces are attacked, and which black pieces are undefended?',
        ru: 'Задайте оба вопроса: что у вас под боем и что у соперника не защищено?',
      },
      success: {
        en: 'Your knight on d4 and the black bishop on b5 were both hanging, and by capturing the bishop with the knight you saved one and won the other in a single move.',
        ru: 'Висели и ваш конь d4, и чёрный слон b5: взяв слона конём, вы одним ходом спасли свою фигуру и выиграли чужую.',
      },
    },
  ],
};
