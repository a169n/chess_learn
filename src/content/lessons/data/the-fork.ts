import type { Lesson } from '../schema';

// What a fork is (step 1), the knight's forks with the king and queen above all
// (2 to 4), the pawn fork (5 and 6), the queen fork with check (7 and 8), and a last
// exercise from Black's side, in which the fork of king and queen is the wrong one and
// the prompt gives no help (9).
//
// The positions are made up for this lesson. In every move and line step the learner is
// behind in material before the fork and about level after it, and the tempting moves
// that fail get their own feedback: a fork on a guarded square, a check that attacks
// nothing else, an attack without check.
export const lesson: Lesson = {
  id: 'the-fork',
  title: { en: 'The fork', ru: 'Вилка' },
  summary: {
    en: 'One piece attacks two at once, and usually only one of them can be saved. Knights, pawns and queens do it best.',
    ru: 'Одна фигура или пешка нападает сразу на две чужие, а спасти обычно можно только одну. Лучше всех это умеют конь, пешка и ферзь.',
  },
  puzzleTheme: 'fork',
  steps: [
    {
      type: 'explain',
      title: { en: 'Two targets at once', ru: 'Две цели сразу' },
      text: {
        en: `A **fork** is an attack by one piece on two enemy pieces at once. The opponent has one move, so usually only one of them can be saved.

Here the white knight has jumped to c7. It gives check and attacks the rook on a8. Black must answer the check, and the knight captures the rook.

Any piece can fork, but the knight does it best: the pieces it attacks cannot capture it, unless they are knights too.`,
        ru: `**Вилка** — это нападение одной фигуры или пешки сразу на две чужие. У соперника всего один ход, и спасти он обычно успевает только одну.

Здесь белый конь прыгнул на c7. Он объявил шах и напал на ладью a8. Чёрным придётся уходить от шаха, и конь возьмёт ладью.

Вилку может сделать любая фигура и даже пешка, но лучше всех это умеет конь: фигуры, на которые он напал, сами взять его не могут, если только это не кони.`,
      },
      board: {
        fen: 'r3k3/ppN2ppp/8/8/8/8/5PPP/6K1',
        arrows: [
          ['c7', 'e8'],
          ['c7', 'a8'],
        ],
      },
    },
    {
      type: 'select',
      // A drill of three pieces. Of the knight's eight squares only f6 attacks both g8
      // and d7; from c5 it attacks the queen alone.
      board: { fen: '6k1/3q4/8/8/4N3/8/8/8' },
      prompt: {
        en: 'The white knight can jump to a square from which it attacks the black king and the black queen at once. Select that square.',
        ru: 'Белый конь может прыгнуть на поле, с которого нападёт сразу и на чёрного короля, и на чёрного ферзя. Отметьте это поле.',
      },
      answer: ['f6'],
      hint: {
        en: 'Find the squares from which a knight would give check to the king on g8. From which of them does it also reach d7?',
        ru: 'Найдите поля, с которых конь объявил бы шах королю g8. С какого из них он достаёт ещё и до d7?',
      },
      success: {
        en: 'From f6 the knight attacks the king and the queen at once: the king has to get out of check, and the queen is lost, so this is the most valuable fork of all.',
        ru: 'С поля f6 конь нападает и на короля, и на ферзя: королю придётся уйти от шаха, и ферзь пропадёт, поэтому такая вилка — самая ценная из всех.',
      },
    },
    {
      type: 'line',
      title: { en: 'King and queen', ru: 'Король и ферзь' },
      // Black has a queen for a knight. After Nc7+ the king has one legal move, and once
      // the rook has taken back on e8 the material is level.
      board: { fen: 'k3qr2/pp3ppp/8/3N4/8/8/PP3PPP/2R3K1 w - - 0 1' },
      prompt: {
        en: 'You play White. Black has a queen against your knight, but one fork puts that right. Play the fork, then capture the queen.',
        ru: 'Вы играете белыми. У чёрных ферзь против вашего коня, но одна вилка всё исправит. Сделайте вилку, а потом возьмите ферзя.',
      },
      moves: ['Nc7+', 'Kb8', 'Nxe8'],
      hint: {
        en: 'Look for a knight check. From the same square the knight should attack the queen as well.',
        ru: 'Ищите шах конём. С того же поля конь должен нападать и на ферзя.',
      },
      success: {
        en: 'From c7 the knight attacked the king and the queen at once, so the queen was lost, and once the rook has captured the knight, the material will be level.',
        ru: 'С поля c7 конь напал сразу на короля и на ферзя, поэтому ферзь пропал, а когда ладья возьмёт коня, материал сравняется.',
      },
    },
    {
      type: 'move',
      title: { en: 'A safe square', ru: 'Безопасное поле' },
      // Three knight moves look like forks. Nb6 attacks queen and rook, and the pawn on
      // a7 takes the knight; Nf6+ is a check that the pawn on g7 takes; Ne7+ attacks king
      // and queen from a square that nothing guards.
      board: { fen: 'r1q2rk1/pp3ppp/8/3N4/8/8/PP3PPP/3RR1K1 w - - 0 1' },
      prompt: {
        en: 'You play White. Your knight has two forks, but a black pawn guards one of the two squares. Play the fork from the safe square.',
        ru: 'Вы играете белыми. У вашего коня есть две вилки, но одно из двух полей под боем чёрной пешки. Сделайте вилку с безопасного поля.',
      },
      accept: ['Ne7+'],
      wrong: [
        {
          move: 'Nb6',
          text: {
            en: 'This forks the queen and the rook, but the pawn on a7 captures the knight: a fork is useless if your piece is simply captured.',
            ru: 'Это вилка на ферзя и ладью, но коня возьмёт пешка a7: вилка бесполезна, если вашу фигуру просто возьмут.',
          },
        },
        {
          move: 'Nf6+',
          text: {
            en: 'That is check, but the pawn on g7 captures the knight, and the knight attacked no other piece anyway.',
            ru: 'Это шах, но коня возьмёт пешка g7, да и ни на какую другую фигуру он не напал.',
          },
        },
      ],
      hint: {
        en: 'Before a fork, look at the square: can a black piece or pawn capture your knight there?',
        ru: 'Перед вилкой посмотрите на поле: не возьмёт ли там вашего коня чёрная фигура или пешка?',
      },
      success: {
        en: 'Nothing can capture the knight on e7, and it attacks the king and the queen: the king must go to h8, and the knight captures the queen.',
        ru: 'На e7 коня взять нечем, а напал он на короля и на ферзя: король уйдёт на h8, и конь возьмёт ферзя.',
      },
    },
    {
      type: 'explain',
      title: { en: 'The pawn fork', ru: 'Пешечная вилка' },
      text: {
        en: `A pawn can fork too: it attacks two pieces that stand on one rank with one square between them.

Here the pawn on e5 attacks the bishop and the knight. Defending them does not help, because a pawn is worth less than either piece. Both must move away, but Black has time to move only one.

The pawn itself should be defended, as here by the pawn on d4.`,
        ru: `Вилку может сделать и пешка: она нападает на две фигуры, которые стоят на одной горизонтали через одно поле.

Здесь пешка e5 напала на слона и на коня. Защита им не поможет, ведь пешка дешевле любой фигуры. Уходить нужно обеим, а успеет только одна.

Сама пешка должна быть защищена: здесь её защищает пешка d4.`,
      },
      board: {
        fen: '6k1/5ppp/3b1n2/4P3/3P4/8/5PPP/6K1',
        arrows: [
          ['e5', 'd6'],
          ['e5', 'f6'],
        ],
      },
    },
    {
      type: 'move',
      // White is a knight down. The pawn goes to d4, where nothing can take it, and
      // attacks the rook and the knight; the rook on d1 stands behind it.
      board: { fen: '6k1/pp2bppp/8/2r1n3/8/1B1P4/PP3PPP/3R2K1 w - - 0 1' },
      prompt: {
        en: 'You play White and are a knight down. Find the pawn move that attacks two black pieces at once.',
        ru: 'Вы играете белыми, у вас не хватает коня. Найдите ход пешкой, после которого она нападает сразу на две чёрные фигуры.',
      },
      accept: ['d4'],
      wrong: [
        {
          move: 'f4',
          text: {
            en: 'This pawn attacks the knight alone, and the knight simply moves away: look for a pawn move that attacks two pieces.',
            ru: 'Эта пешка напала только на коня, и он просто уйдёт: нужен ход, после которого под боем окажутся две фигуры.',
          },
        },
      ],
      hint: {
        en: 'The rook and the knight stand on one rank with one square between them.',
        ru: 'Ладья и конь стоят на одной горизонтали через одно поле.',
      },
      success: {
        en: 'The pawn on d4 attacks the rook and the knight, both worth more than a pawn, and Black has time to save only one of them.',
        ru: 'Пешка d4 напала на ладью и на коня: обе фигуры дороже пешки, а спасти чёрные успеют только одну.',
      },
    },
    {
      type: 'explain',
      title: { en: 'The queen fork', ru: 'Вилка ферзём' },
      text: {
        en: `The queen attacks in eight directions, so it can fork from far away. Its best fork comes with check.

Here the queen has come to h5. It gives check along the diagonal and attacks the undefended bishop on c5 along the rank. Black must answer the check, and the queen captures the bishop.

A queen fork usually wins only an undefended piece: capturing a defended one would cost the queen.`,
        ru: `Ферзь нападает в восьми направлениях, поэтому может делать вилки издалека. Лучшая из них — с шахом.

Здесь ферзь пришёл на h5. По диагонали он объявил шах, а по горизонтали напал на слона c5, которого никто не защищает. Чёрным придётся защищаться от шаха, и ферзь возьмёт слона.

Вилка ферзём обычно выигрывает только незащищённую фигуру: взяв защищённую, вы потеряли бы ферзя.`,
      },
      board: {
        fen: '3qk3/pppp2pp/5p2/2b4Q/4P3/8/PPP2PPP/4K3',
        arrows: [
          ['h5', 'e8'],
          ['h5', 'c5'],
        ],
      },
    },
    {
      type: 'move',
      // White is a bishop down. Two queen checks: from c4 the queen attacks the bishop on
      // b4 as well, from e6 nothing else. No reply to the check defends the bishop.
      board: { fen: '3q1rk1/ppp3pp/3p4/8/1b6/8/PPP1QPPP/5RK1 w - - 0 1' },
      prompt: {
        en: 'You play White and are a bishop down. Find the queen check that attacks an undefended piece as well.',
        ru: 'Вы играете белыми, у вас не хватает слона. Найдите шах ферзём, при котором он нападает ещё и на незащищённую фигуру.',
      },
      accept: ['Qc4+'],
      wrong: [
        {
          move: 'Qe6+',
          text: {
            en: 'That is check, but from e6 the queen attacks no undefended piece: the king steps aside, and you have won nothing.',
            ru: 'Это шах, но на незащищённую фигуру ферзь с e6 не нападает: король отойдёт, и вы ничего не выиграете.',
          },
        },
        {
          move: 'c3',
          text: {
            en: 'The pawn attacks the bishop, but without a check Black has time to move it away.',
            ru: 'Пешка напала на слона, но шаха нет, и чёрные успеют увести слона.',
          },
        },
      ],
      hint: {
        en: 'Which black piece has no defender? Find a square from which the queen attacks it and the king together.',
        ru: 'У какой чёрной фигуры нет защиты? Найдите поле, с которого ферзь нападёт и на неё, и на короля.',
      },
      success: {
        en: 'From c4 the queen gives check and attacks the bishop on b4, so no matter how Black answers the check, the queen captures the bishop next move.',
        ru: 'С поля c4 ферзь объявил шах и напал на слона b4: как бы чёрные ни защитились от шаха, следующим ходом ферзь возьмёт слона.',
      },
    },
    {
      type: 'move',
      // The learner plays Black, a rook down, and the pawn on e3 attacks the knight. The
      // fork that looks best, Nf3+ on king and queen, is taken by the pawn on g2. Ne2+
      // attacks king and rook from a square nothing guards, and makes the material level.
      board: { fen: '6k1/pp1q1ppp/8/6Q1/3n4/N3P3/PP3PPP/2R3K1 b - - 0 1', orientation: 'black' },
      prompt: {
        en: 'You play Black. Find the best move.',
        ru: 'Вы играете чёрными. Найдите лучший ход.',
      },
      accept: ['Ne2+'],
      wrong: [
        {
          move: 'Nf3+',
          text: {
            en: 'This forks the king and the queen, but the pawn on g2 captures the knight: even the best fork is worth nothing on a guarded square.',
            ru: 'Это вилка на короля и ферзя, но коня возьмёт пешка g2: даже лучшая вилка ничего не стоит, если поле под боем.',
          },
        },
        {
          move: 'Nc6',
          text: {
            en: 'The knight is safe, but it could have won material: look at the checks it has.',
            ru: 'Конь в безопасности, но он мог выиграть материал: посмотрите, какие у него есть шахи.',
          },
        },
        {
          move: 'Ne6',
          text: {
            en: 'The knight is safe and attacks the queen, but the queen simply moves away: look at the checks your knight has.',
            ru: 'Конь в безопасности и напал на ферзя, но ферзь просто уйдёт: посмотрите, какие шахи есть у коня.',
          },
        },
      ],
      hint: {
        en: 'Your knight has two checks, and with each it attacks a second piece. After which of them can nothing capture the knight?',
        ru: 'У вашего коня два шаха, и с каждым он нападает ещё на одну фигуру. После какого из них коня нечем взять?',
      },
      success: {
        en: 'From e2 the knight attacks the king and the rook on c1, and nothing can capture it, while on f3, where it would fork the king and the queen, the pawn on g2 would capture it.',
        ru: 'С поля e2 конь напал на короля и на ладью c1, и взять его нечем, а с поля f3 он напал бы на короля и ферзя, но там его взяла бы пешка g2.',
      },
    },
  ],
};
