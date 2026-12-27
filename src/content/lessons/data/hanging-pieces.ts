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
        en: `A piece that nothing defends is undefended. If it is attacked as well, it is **hanging**: the opponent takes it and gives nothing in return.

Here the bishop on g2 attacks the knight on c6, and no black piece or pawn defends the knight. White takes it and is a piece up.

Most games between beginners are decided like this: one player leaves a piece hanging, and the other notices.`,
        ru: `Фигура, которую ничто не защищает, — **незащищённая**. Если на неё ещё и напали, говорят, что она «висит»: соперник возьмёт её и ничего не отдаст взамен.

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
        ru: 'Ход белых. Отметьте все чёрные фигуры, которые висят: белые на них нападают, а защиты нет.',
      },
      answer: ['a6', 'g5'],
      hint: {
        en: 'First find everything the white queen and the white knight attack. Then look for a defender of each of those pieces.',
        ru: 'Сначала найдите всё, на что нападают белые ферзь и конь. Потом проверьте, есть ли у каждой из этих фигур защитник.',
      },
      success: {
        en: 'The knight on a6 and the bishop on g5 are attacked, and nothing defends them. The bishop on d7 and the pawn on h7 are attacked too, but the rook and the king defend them.',
        ru: 'Конь a6 и слон g5 под боем, и их никто не защищает. Слон d7 и пешка h7 тоже под боем, но их защищают ладья и король.',
      },
    },
    {
      type: 'move',
      // White is a bishop down. The queen attacks the bishop on e6, which the pawn on f7
      // defends, and the knight on h5, which nothing defends.
      board: { fen: '5rk1/ppq2ppp/2p1b3/7n/8/2N5/PPP1QPPP/3R2K1 w - - 0 1' },
      prompt: {
        en: 'You play White and are a bishop down. Your queen attacks two black pieces, but only one of them is hanging. Take it.',
        ru: 'Вы играете белыми, у вас не хватает слона. Ваш ферзь нападает на две чёрные фигуры, но висит только одна. Возьмите её.',
      },
      accept: ['Qxh5'],
      wrong: [
        {
          move: 'Qxe6',
          text: {
            en: 'The bishop is defended: the pawn on f7 takes your queen, and you have given a queen for a bishop.',
            ru: 'Слон защищён: пешка f7 возьмёт вашего ферзя, и вы отдадите ферзя за слона.',
          },
        },
      ],
      hint: {
        en: 'For each piece your queen attacks, look for a black piece or pawn that could take back.',
        ru: 'Для каждой фигуры, на которую нападает ферзь, поищите чёрную фигуру или пешку, которая возьмёт в ответ.',
      },
      success: {
        en: 'Nothing defended the knight on h5, so the queen took it for nothing, and the material is level again. A knight on the edge of the board is often left without a defender.',
        ru: 'Коня h5 никто не защищал, и ферзь взял его даром: материал снова равен. Конь на краю доски часто остаётся без защиты.',
      },
    },
    {
      type: 'explain',
      title: { en: 'Two questions before every move', ru: 'Два вопроса перед каждым ходом' },
      text: {
        en: `Pieces are left hanging when a player moves without looking round. So ask two questions before every move.

First: what of mine is attacked? Look at what the opponent's last move attacks, and whether that piece is defended.

Second: what of theirs is undefended? If such a piece is attacked, take it. If not, see whether you can attack it.

It takes a few seconds and saves many pieces.`,
        ru: `Фигуры остаются под боем, когда ходят не глядя. Поэтому перед каждым ходом задавайте себе два вопроса.

Первый: что у меня под боем? Посмотрите, на что соперник напал последним ходом и защищена ли эта фигура.

Второй: что у соперника не защищено? Если такая фигура под боем, берите её. Если нет, поищите, как на неё напасть.

Это занимает несколько секунд и спасает много фигур.`,
      },
    },
    {
      type: 'select',
      // The first question. The bishop has come to f6 and attacks the rook on a1 along
      // the long diagonal; the knight on b1 stands between the rook and its defender on
      // e1. The bishop on d3 is attacked as well, and defended.
      board: { fen: 'r2r2k1/pp3ppp/2n2b2/8/8/1P1B4/P1P2PPP/RN2R1K1', arrows: [['e7', 'f6']] },
      prompt: {
        en: 'You play White. Black has just moved the bishop to f6. Ask the first question: which white piece is attacked now and not defended? Select it.',
        ru: 'Вы играете белыми. Чёрные только что пошли слоном на f6. Задайте первый вопрос: какая белая фигура теперь под боем и не защищена? Отметьте её.',
      },
      answer: ['a1'],
      hint: {
        en: 'A bishop attacks along the whole diagonal, however far away its target stands.',
        ru: 'Слон бьёт по всей диагонали, как бы далеко ни стояла цель.',
      },
      success: {
        en: 'The bishop attacks the rook on a1 along the long diagonal, and the knight on b1 cuts the rook off from its defender on e1. The bishop on d3 is attacked as well, but the pawn on c2 defends it.',
        ru: 'Слон по большой диагонали напал на ладью a1, а конь b1 отрезал её от защитницы, ладьи e1. Слон d3 тоже под боем, но его защищает пешка c2.',
      },
    },
    {
      type: 'explain',
      title: { en: 'Counting attackers and defenders', ru: 'Считаем нападающих и защитников' },
      text: {
        en: `A defended piece can still be won. Count on its square: how many of your pieces attack it, and how many of theirs defend it?

Here the knight and the rook attack the pawn on e5, and only the knight on c6 defends it. Two against one: Nxe5, Black takes back, and Rxe5 wins a pawn.

More attackers than defenders usually wins what stands on the square. Take with your cheapest piece first.`,
        ru: `Защищённую фигуру или пешку тоже можно выиграть. Сосчитайте, сколько ваших фигур и пешек нападает на её поле и сколько чужих его защищает.

Здесь на пешку e5 нападают конь и ладья, а защищает её только конь c6. Двое против одного: К:e5, чёрные берут в ответ, и Л:e5 выигрывает пешку.

Если нападающих больше, чем защитников, вы обычно выигрываете то, что стоит на поле. Начинайте с самой дешёвой фигуры.`,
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
        en: 'The white bishop and the white rook both attack the pawn on c5. Count its defenders. Should White take the pawn?',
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
          en: 'Yes: a pawn that is attacked can always be taken',
          ru: 'Да: пешку под боем можно брать всегда',
        },
      ],
      answer: 1,
      explain: {
        en: 'The pawn on b6 and the bishop on e7 both defend c5: two against two. After Bxc5 bxc5, Rxc5 Bxc5 White has given a bishop and a rook for two pawns. A defender that stands far away, like the bishop on e7, is easy to miss.',
        ru: 'Пешку c5 защищают двое: пешка b6 и слон e7. Двое против двоих: после С:c5 b:c5, Л:c5 С:c5 белые отдали слона и ладью за две пешки. Защитника, который стоит далеко, как слон e7, легко не заметить.',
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
            en: 'Right square, wrong piece: Rxd5 Nxd5, Nxd5 gives a rook for the two knights. Begin with the knight, and you give only a knight.',
            ru: 'Поле верное, фигура не та. После Л:d5 К:d5, К:d5 вы отдали за двух коней ладью. Начните с коня, и отдадите только коня.',
          },
        },
      ],
      hint: {
        en: 'Two white pieces attack d5. How many black pieces defend it? And which of your two attackers is worth less?',
        ru: 'На поле d5 нападают две белые фигуры. А сколько чёрных его защищает? И какая из двух ваших фигур дешевле?',
      },
      success: {
        en: 'Two attackers against one defender. After Nxd5 Nxd5, Rxd5 you have given one knight and taken two, and the material is level.',
        ru: 'Два нападающих против одного защитника. После К:d5 К:d5, Л:d5 вы отдали одного коня, а взяли двух, и материал сравнялся.',
      },
    },
    {
      type: 'move',
      // Both questions at once. The rook attacks the knight on d4, which nothing
      // defends; the bishop on b5 hangs too, to the knight and to the bishop on e2.
      // Only the knight's capture keeps both white pieces: after Bxb5 the rook takes
      // on d4. White is a bishop down before the capture and level after it.
      board: { fen: '3r2k1/pp2bppp/5n2/1b6/3N4/8/PP2BPPP/4R1K1 w - - 0 1' },
      prompt: {
        en: 'You play White. Find the best move.',
        ru: 'Вы играете белыми. Найдите лучший ход.',
      },
      accept: ['Nxb5'],
      wrong: [
        {
          move: 'Bxb5',
          text: {
            en: 'You took the hanging bishop, but with the wrong piece: your knight on d4 was hanging too, and now the rook takes it.',
            ru: 'Вы взяли висевшего слона, но не той фигурой: ваш конь d4 тоже висел, и теперь его возьмёт ладья.',
          },
        },
        {
          move: 'Nf3',
          text: {
            en: 'The knight is safe now, but you forgot the second question: the bishop on b5 was hanging.',
            ru: 'Конь теперь в безопасности, но вы забыли второй вопрос: слон b5 висел.',
          },
        },
        {
          move: 'Nb3',
          text: {
            en: 'The knight is safe now, but you forgot the second question: the bishop on b5 was hanging.',
            ru: 'Конь теперь в безопасности, но вы забыли второй вопрос: слон b5 висел.',
          },
        },
      ],
      hint: {
        en: 'Ask both questions: what of yours is attacked, and what of theirs is not defended?',
        ru: 'Задайте оба вопроса: что у вас под боем и что у соперника не защищено?',
      },
      success: {
        en: 'Your knight on d4 was hanging, and so was the black bishop on b5. By taking the bishop with the knight you saved one piece and won another: one move answered both questions.',
        ru: 'Ваш конь d4 висел, но висел и чёрный слон b5. Взяв слона конём, вы одним ходом спасли свою фигуру и выиграли чужую: это ответ сразу на оба вопроса.',
      },
    },
  ],
};
