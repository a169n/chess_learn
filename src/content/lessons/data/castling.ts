import type { Lesson } from '../schema';

// Castling: what the move is (steps 1 to 4), the two rules about the past and the path
// (5 and 6), the rules about attacked squares (7 to 9), and a last exercise that needs
// them all (10).
//
// The squares of castling cannot be moved to other files, so the positions differ from
// the textbook ones in everything around the king and the rook. Every position was made
// up for this lesson.
export const lesson: Lesson = {
  id: 'castling',
  title: { en: 'Castling', ru: 'Рокировка' },
  summary: {
    en: 'The king and a rook move together in one move. How to castle short and long, and when the rules do not allow it.',
    ru: 'Король и ладья ходят вместе, одним ходом. Как делать короткую и длинную рокировку и когда правила её запрещают.',
  },
  steps: [
    {
      type: 'explain',
      title: { en: 'Two pieces in one move', ru: 'Две фигуры одним ходом' },
      text: {
        en: `**Castling** is a special move: the only one in which two of your pieces move at once. The king goes two squares towards a rook, and that rook jumps over the king and lands right next to it.

Here the king goes to g1 (the arrow) and the rook lands on f1 (the marked square). Castling with the rook that stands nearer to the king is called **short castling**; with the other rook it is **long castling**.`,
        ru: `**Рокировка** — особый ход: только при нём ходят сразу две ваши фигуры. Король идёт на два поля в сторону ладьи, а ладья перепрыгивает через короля и встаёт рядом с ним.

Здесь король идёт на g1 (стрелка), а ладья встаёт на f1 (отмеченное поле). Рокировку с той ладьёй, что стоит ближе к королю, называют **короткой**, с дальней ладьёй — **длинной**.`,
      },
      board: {
        fen: '8/8/8/8/8/8/PPP2PPP/R3K2R',
        arrows: [['e1', 'g1']],
        squares: ['f1'],
      },
    },
    {
      type: 'move',
      // Small on purpose: one rook to castle with, and a black king that has castled
      // already, so that the learner sees where the move leads. The black queen and
      // bishop both attack f2, which the king alone defends: castling is the one good move.
      board: { fen: '5rk1/ppp2ppp/1b3q2/8/8/2P5/PP2BPPP/3QK2R w K - 0 1' },
      prompt: {
        en: 'You play White. Castle short: move the king two squares towards the rook, and the rook will jump over it by itself.',
        ru: 'Вы играете белыми. Сделайте короткую рокировку: пойдите королём на два поля в сторону ладьи, и ладья сама перепрыгнет через него.',
      },
      accept: ['O-O'],
      wrong: [
        {
          move: 'Rf1',
          text: {
            en: 'That moves only the rook. Castling is a single move, and you make it with the king: two squares towards the rook.',
            ru: 'Так пойдёт одна ладья. Рокировка — это один ход, и делают его королём: на два поля в сторону ладьи.',
          },
        },
        {
          move: 'Kf1',
          text: {
            en: 'The king went only one square, and on f1 the black queen would give checkmate by taking on f2. To castle, the king goes two squares, to g1.',
            ru: 'Король прошёл только одно поле, и на f1 чёрный ферзь поставил бы ему мат, взяв пешку f2. При рокировке король идёт на два поля — на g1.',
          },
        },
      ],
      hint: {
        en: 'Count two squares from the king towards the rook.',
        ru: 'Отсчитайте от короля два поля в сторону ладьи.',
      },
      success: {
        en: 'The king now stands on g1 behind three pawns, far safer than in the centre, and the rook on f1 has left the corner and defends the pawn on f2. That is why players castle in almost every game.',
        ru: 'Король встал на g1, за три пешки: там ему гораздо спокойнее, чем в центре. А ладья вышла из угла на f1 и защитила пешку f2. Поэтому рокировку делают почти в каждой партии.',
      },
    },
    {
      type: 'select',
      board: { fen: '8/8/8/8/8/8/PPP5/R3K3' },
      prompt: {
        en: 'Long castling follows the same rule: the king goes two squares towards the rook, and the rook jumps over it. Select the two squares where the white king and rook will stand.',
        ru: 'Длинная рокировка делается по тому же правилу: король идёт на два поля в сторону ладьи, а ладья перепрыгивает через него. Отметьте два поля, где окажутся белые король и ладья.',
      },
      answer: ['c1', 'd1'],
      hint: {
        en: 'Count two squares from e1 towards the rook: that is where the king stops. The rook lands next to it, on the other side.',
        ru: 'Отсчитайте от e1 два поля в сторону ладьи: там остановится король. Ладья встанет рядом с ним, с другой стороны.',
      },
      success: {
        en: 'The king stops on c1 and the rook lands on d1; the square b1 stays empty. The rook travels three squares here and only two in short castling: that is where the names come from.',
        ru: 'Король останавливается на c1, ладья встаёт на d1, а поле b1 остаётся пустым. Ладья проходит здесь три поля, а при короткой рокировке — только два: отсюда и названия.',
      },
    },
    {
      type: 'move',
      // After an early exchange of queens on d1. Black may castle either way, so the
      // learner has to tell long from short. Castling long with check is the engine's
      // first choice by far: the plain rook check leaves the black king in the centre.
      board: {
        fen: 'r3k2r/ppp2ppp/2n5/8/6b1/8/PPP1NPPP/R1BK3R b kq - 0 1',
        orientation: 'black',
      },
      prompt: {
        en: 'Now you play Black. Castle long.',
        ru: 'Теперь вы играете чёрными. Сделайте длинную рокировку.',
      },
      accept: ['O-O-O+'],
      wrong: [
        {
          move: 'O-O',
          text: {
            en: 'That was short castling, with the nearer rook. Long castling is on the other side: the king goes two squares towards the rook on a8.',
            ru: 'Это короткая рокировка — с ближней ладьёй. Длинная делается в другую сторону: король идёт на два поля к ладье a8.',
          },
        },
        {
          move: 'Rd8+',
          text: {
            en: 'The rook gives check, but this was a rook move, not castling: the king is still in the centre. Castle with the king, two squares towards the rook.',
            ru: 'Ладья объявила шах, но это ход одной ладьёй, а не рокировка: король остался в центре. Рокировку делают королём — на два поля в сторону ладьи.',
          },
        },
        {
          move: 'Kd8',
          text: {
            en: 'The king went only one square. To castle long, it goes two squares: from e8 to c8.',
            ru: 'Король прошёл только одно поле. При длинной рокировке он идёт на два: с e8 на c8.',
          },
        },
      ],
      hint: {
        en: 'Black castles the same way on the eighth rank: the king goes two squares towards the rook on a8.',
        ru: 'Чёрные рокируют так же, только на восьмой горизонтали: король идёт на два поля в сторону ладьи a8.',
      },
      success: {
        en: 'The king went to c8, and the rook jumped over it to d8 and at once gave check to the white king. Castling can attack as well as defend.',
        ru: 'Король встал на c8, а ладья перепрыгнула через него на d8 и сразу объявила шах белому королю. Рокировка не только защищает, но и нападает.',
      },
    },
    {
      type: 'explain',
      title: { en: 'When castling is allowed', ru: 'Когда рокировка разрешена' },
      text: {
        en: `Castling is not always allowed. First of all, two things must be true.

The king and the rook you castle with have not moved earlier in the game. If a piece moves and later comes back to its starting square, the right to castle with it is still lost. But if only one rook has moved, you may castle with the other.

No piece stands between the king and that rook, neither yours nor your opponent's.`,
        ru: `Рокировка возможна не всегда. Прежде всего нужны два условия.

Ни король, ни ладья, с которой вы рокируете, ещё не ходили в этой партии. Если фигура сделала ход, а потом вернулась на своё поле, право на рокировку с ней всё равно потеряно. Но если ходила только одна ладья, можно рокировать с другой.

Между королём и этой ладьёй нет других фигур — ни своих, ни чужих.`,
      },
    },
    {
      type: 'choice',
      // White's pieces alone: the question is about the first rank and the past.
      board: { fen: '8/8/8/8/4P3/3P1N2/PPP1BPPP/RNBQK2R' },
      prompt: {
        en: 'Earlier in this game the white rook went from h1 to g1 and later came back to h1. The king and the other rook have not moved. Which way can White castle on this move?',
        ru: 'Раньше в этой партии белая ладья ходила с h1 на g1, а потом вернулась на h1. Король и вторая ладья ещё не ходили. В какую сторону белые могут рокировать этим ходом?',
      },
      options: [
        { en: 'Short', ru: 'В короткую' },
        { en: 'Long', ru: 'В длинную' },
        { en: 'Either way', ru: 'В любую' },
        { en: 'Neither way', ru: 'Ни в какую' },
      ],
      answer: 3,
      explain: {
        en: 'Neither way. The rook on h1 has moved, so short castling is lost for the rest of the game, even though the rook came back. Long castling is only blocked for now: once the knight, the bishop and the queen are out of the way, White may castle long.',
        ru: 'Ни в какую. Ладья h1 уже ходила, поэтому короткая рокировка потеряна до конца партии, хотя ладья и вернулась. Длинной пока мешают конь, слон и ферзь: когда они освободят поля между королём и ладьёй, белые смогут рокировать в длинную сторону.',
      },
    },
    {
      type: 'explain',
      title: { en: "The king's squares must be safe", ru: 'Поля короля должны быть безопасны' },
      text: {
        en: `Three more rules protect the king. You may not castle while your king is in check. The king may not cross a square that an enemy piece attacks. And it may not land on an attacked square.

So only the marked squares matter: the one the king stands on, the one it crosses and the one it lands on. The rook is free of these rules. It may be attacked, and in long castling it may cross b1 even when that square is attacked.`,
        ru: `Ещё три правила берегут короля. Нельзя рокировать, когда вашему королю объявлен шах. Король не может пройти через поле, которое находится под боем. И встать на такое поле он тоже не может.

Значит, важны только отмеченные поля: то, где король стоит, то, через которое он проходит, и то, куда он встаёт. К ладье эти правила не относятся. Она может быть под боем, а при длинной рокировке может пройти через b1, даже если это поле под боем.`,
      },
      board: {
        fen: '8/8/8/8/8/8/8/R3K2R',
        squares: ['c1', 'd1', 'e1', 'f1', 'g1'],
      },
    },
    {
      type: 'choice',
      board: { fen: '1k1r2r1/pp3p1p/2p1p3/5b2/3P4/2N1P3/PP3P1P/R3K2R' },
      prompt: {
        en: "White's king and rooks have not moved. Look at the squares that the black rook on g8 and the black bishop attack. Which way can White castle on this move?",
        ru: 'Белые король и ладьи ещё не ходили. Посмотрите, какие поля держат под боем чёрная ладья g8 и чёрный слон. В какую сторону белые могут рокировать этим ходом?',
      },
      options: [
        { en: 'Short', ru: 'В короткую' },
        { en: 'Long', ru: 'В длинную' },
        { en: 'Either way', ru: 'В любую' },
        { en: 'Neither way', ru: 'Ни в какую' },
      ],
      answer: 1,
      explain: {
        en: 'Long. In short castling the king would land on g1, and the black rook attacks that square. On the other side the bishop attacks only b1: the rook crosses b1, the king does not, so long castling is allowed.',
        ru: 'В длинную. При короткой рокировке король встал бы на g1, а это поле под боем чёрной ладьи. При длинной слон держит под боем только b1: через это поле проходит ладья, а не король, поэтому длинная рокировка разрешена.',
      },
    },
    {
      type: 'move',
      // Black has castled long already. The pawn move is the engine's first choice by a
      // clear margin: the king moves give up castling with the queens still on the board.
      board: { fen: '2kr3r/ppp2ppp/5q2/4p3/1b2P3/3B4/PPP2PPP/R2QK2R w KQ - 0 1' },
      prompt: {
        en: 'You play White, and the black bishop gives check. You may not castle out of check. Get out of check in a way that keeps your right to castle.',
        ru: 'Вы играете белыми, чёрный слон объявил шах. Уйти от шаха рокировкой нельзя. Защититесь от шаха так, чтобы сохранить право на рокировку.',
      },
      accept: ['c3'],
      wrong: [
        {
          move: 'Kf1',
          text: {
            en: 'The king is out of check, but now it has moved, and White can never castle in this game.',
            ru: 'От шаха король ушёл, но теперь он сделал ход, и рокировать в этой партии белые уже не смогут.',
          },
        },
        {
          move: 'Ke2',
          text: {
            en: 'The king has moved, so the right to castle is gone for the whole game. Leave the king where it is and block the check.',
            ru: 'Король сделал ход, и право на рокировку потеряно до конца партии. Оставьте короля на месте и закройтесь от шаха.',
          },
        },
        {
          move: 'Qd2',
          text: {
            en: 'The queen blocks the check, but the bishop simply captures it.',
            ru: 'Ферзь закрыл короля от шаха, но слон его просто возьмёт.',
          },
        },
      ],
      hint: {
        en: 'The king must stay where it is. What can you put between the bishop and the king?',
        ru: 'Король должен остаться на месте. Что можно поставить между слоном и королём?',
      },
      success: {
        en: 'The pawn blocks the check and attacks the bishop as well. Your king and rooks still have not moved, so you can castle on a later move.',
        ru: 'Пешка закрыла короля от шаха и заодно напала на слона. Король и ладьи по-прежнему не ходили, так что рокировать можно будет одним из следующих ходов.',
      },
    },
    {
      type: 'move',
      // One black queen makes both points: it attacks the rook on h1, which does not stop
      // castling, and d1, which the king would cross on the other side. Level after it.
      board: { fen: '2rr2k1/p4ppp/1p2pn2/3q4/5B2/2P3P1/PPQ2P1P/R3K2R w KQ - 0 1' },
      prompt: {
        en: 'You play White. The black queen attacks your rook on h1. With one move save the rook and make your king safe.',
        ru: 'Вы играете белыми. Чёрный ферзь напал на вашу ладью h1. Одним ходом спасите ладью и уведите короля в безопасное место.',
      },
      accept: ['O-O'],
      wrong: [
        {
          move: 'Rg1',
          text: {
            en: 'The rook is safe, but the king is still in the centre, and a rook that has moved cannot castle any more.',
            ru: 'Ладья спасена, но король остался в центре, а с ладьёй, которая сделала ход, рокировать уже нельзя.',
          },
        },
        {
          move: 'Rf1',
          text: {
            en: 'The rook is safe, but the king is still in the centre, and now this rook can never castle.',
            ru: 'Ладья спасена, но король остался в центре, и рокировать с этой ладьёй теперь нельзя.',
          },
        },
        {
          move: 'f3',
          text: {
            en: 'The pawn blocks the line of the queen, but nothing defends it: the queen captures it and attacks the rook again.',
            ru: 'Пешка закрыла ладью, но сама не защищена: ферзь возьмёт её и снова нападёт на ладью.',
          },
        },
      ],
      hint: {
        en: 'One move takes the rook out of the corner and the king out of the centre. On which side do the rules allow it?',
        ru: 'Есть ход, который сразу уводит ладью из угла, а короля — из центра. Проверьте, в какую сторону его разрешают правила.',
      },
      success: {
        en: 'Short castling was allowed: the queen attacked only the rook, and the squares of the king, e1, f1 and g1, were safe. Long castling was not: the king would have to cross d1, which the queen attacks.',
        ru: 'Короткая рокировка была возможна: под боем стояла только ладья, а поля короля e1, f1 и g1 безопасны. Длинная — нет: королю пришлось бы пройти через поле d1, которое держит под боем ферзь.',
      },
    },
  ],
};
