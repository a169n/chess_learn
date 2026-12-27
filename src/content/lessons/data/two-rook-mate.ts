import type { Lesson } from '../schema';

// The first mate of Level 1: two rooks against a lone king.
//
// Its shape: the idea, a rook that holds a rank and a rook that gives check on the next
// one (steps 1 and 2); the ladder from its last step backwards, one, two and three moves
// from mate, once with a queen in place of a rook (3 to 6); what to do when the king walks
// up to a rook (7 and 8); and a mate in three that starts with that quiet rook move and
// gets no help from its prompt (9).
//
// With two rooks against a king every move wins, so the engine report tells the moves
// apart by the length of the mate alone. Each line here is the one fastest mate: the
// report finds no other move that mates as fast at any of the learner's turns. The lines
// are kept to three moves, which the engine sees through at the depth of the report.
export const lesson: Lesson = {
  id: 'two-rook-mate',
  title: { en: 'Two-rook mate', ru: 'Линейный мат' },
  summary: {
    en: 'Two rooks drive a lone king to the edge of the board rank by rank, like a ladder, and mate it there.',
    ru: 'Две ладьи оттесняют одинокого короля на край доски, горизонталь за горизонталью, и там ставят мат.',
  },
  steps: [
    {
      type: 'explain',
      title: { en: 'The ladder', ru: 'Лесенка' },
      text: {
        en: `Two rooks can checkmate a lone king without any help from their own king. This is the **two-rook mate**.

One rook holds a rank: here the rook on h4 attacks the whole fourth rank, so the black king cannot step onto the marked squares. The other rook gives check on the next rank, Rg5+, and the king has to step back.

Then the rooks change jobs. Rank by rank, like the steps of a ladder, they drive the king to the edge of the board, where it is mated.`,
        ru: `Две ладьи ставят мат одинокому королю без помощи своего короля. Это **линейный мат**.

Одна ладья держит горизонталь: здесь ладья h4 держит под боем всю четвёртую горизонталь, и чёрный король не может ступить на отмеченные поля. Вторая ладья объявляет шах на соседней горизонтали — Лg5+, — и королю приходится отступить.

Затем ладьи меняются ролями. Горизонталь за горизонталью, как по ступенькам лесенки, они оттесняют короля на край доски, где ему ставят мат.`,
      },
      board: {
        fen: '8/8/8/3k4/7R/8/8/1K4R1',
        arrows: [['g1', 'g5']],
        squares: ['c4', 'd4', 'e4'],
      },
    },
    {
      type: 'select',
      // The position of step 1 after Rg5+, with Black to move.
      board: { fen: '8/8/8/3k2R1/7R/8/8/1K6' },
      prompt: {
        en: 'The rook has given check from g5. Select every square the black king can move to.',
        ru: 'Ладья объявила шах с поля g5. Отметьте все поля, на которые может пойти чёрный король.',
      },
      answer: ['c6', 'd6', 'e6'],
      hint: {
        en: 'The king cannot stay on the fifth rank, and the other rook holds the fourth.',
        ru: 'На пятой горизонтали королю оставаться нельзя, а четвёртую держит вторая ладья.',
      },
      success: {
        en: 'One rook attacks the whole fifth rank and the other the whole fourth, so the king can only step back to the sixth.',
        ru: 'Одна ладья держит под боем всю пятую горизонталь, другая — всю четвёртую, поэтому королю остаётся только отступить на шестую.',
      },
    },
    {
      type: 'move',
      board: { fen: '4k3/R7/8/8/8/7R/2K5/8 w - - 0 1' },
      prompt: {
        en: 'The black king is already on the last rank. Give checkmate.',
        ru: 'Чёрный король уже на последней горизонтали. Поставьте мат.',
      },
      accept: ['Rh8#'],
      anyMate: true,
      wrong: [
        {
          move: 'Ra8+',
          text: {
            en: 'That is check, but the rook has left the seventh rank, and the king steps out onto it.',
            ru: 'Это шах, но ладья ушла с седьмой горизонтали, и король выйдет на неё.',
          },
        },
      ],
      hint: {
        en: 'One rook has to go on holding the seventh rank. The other one gives the check.',
        ru: 'Одна ладья должна по-прежнему держать седьмую горизонталь. Шах объявляет другая.',
      },
      success: {
        en: 'The rook on a7 holds the seventh rank and the rook on h8 attacks the whole eighth, so the king has no square left.',
        ru: 'Ладья a7 держит седьмую горизонталь, а ладья h8 — всю восьмую, поэтому у короля не осталось ни одного поля.',
      },
    },
    {
      type: 'line',
      // Whichever square of the last rank the king chooses, Ra8 is mate.
      board: { fen: '8/5k2/R7/8/8/1R6/8/7K w - - 0 1' },
      prompt: {
        en: 'Two steps of the ladder are left. Give checkmate in two moves.',
        ru: 'До края осталось две ступеньки. Поставьте мат в два хода.',
      },
      moves: ['Rb7+', 'Ke8', 'Ra8#'],
      hint: {
        en: 'The rook on a6 holds the sixth rank. Give check with the other rook.',
        ru: 'Ладья a6 держит шестую горизонталь. Шах объявите другой ладьёй.',
      },
      success: {
        en: 'The rook from b3 took the seventh rank with check, and then the rook from a6 took the eighth: the rooks move in turn, like feet on a ladder.',
        ru: 'Ладья b3 с шахом заняла седьмую горизонталь, а затем ладья a6 — восьмую: ладьи шагают по очереди, как ноги по ступенькам.',
      },
    },
    {
      type: 'line',
      // After each of the king's three replies Qh8 is the only mate.
      board: { fen: '8/2k5/7Q/8/8/8/6R1/1K6 w - - 0 1' },
      prompt: {
        en: 'A queen can do the work of one of the rooks. Give checkmate in two moves.',
        ru: 'Одну из ладей может заменить ферзь. Поставьте мат в два хода.',
      },
      moves: ['Rg7+', 'Kd8', 'Qh8#'],
      hint: {
        en: 'The queen holds the sixth rank just as a rook would.',
        ru: 'Ферзь держит шестую горизонталь не хуже ладьи.',
      },
      success: {
        en: 'The queen held the sixth rank and then gave checkmate along the eighth, exactly as a rook does.',
        ru: 'Ферзь держал шестую горизонталь, а потом поставил мат по восьмой — точно так же, как это делает ладья.',
      },
    },
    {
      type: 'line',
      // The king starts five files from the rooks, so it cannot come near them in time.
      board: { fen: '8/8/1k6/7R/8/8/3K4/6R1 w - - 0 1' },
      prompt: {
        en: 'Now the ladder has three steps. Give checkmate in three moves.',
        ru: 'Теперь в лесенке три ступеньки. Поставьте мат в три хода.',
      },
      moves: ['Rg6+', 'Kc7', 'Rh7+', 'Kd8', 'Rg8#'],
      hint: {
        en: 'The rook that holds the rank stays where it is. The other rook gives check one rank higher.',
        ru: 'Ладья, которая держит горизонталь, остаётся на месте. Шах объявляет другая — на одну горизонталь выше.',
      },
      success: {
        en: 'Rg6+, Rh7+, Rg8#: each check took one more rank from the king, and from the last rank there was nowhere to go.',
        ru: 'Лg6+, Лh7+, Лg8#: каждый шах отнимал у короля ещё одну горизонталь, а с последней отступать было некуда.',
      },
    },
    {
      type: 'explain',
      title: { en: 'When the king comes close', ru: 'Король подошёл к ладье' },
      text: {
        en: `The king will not always run away. Sometimes it walks up to a rook and attacks it, as here with the rook on g5.

Do not let the king onto the rank. Swing the rook along the same rank to the far side of the board: Ra5. From there it still holds the fifth rank, and the king is too far away to attack it again. Then the ladder goes on.

Keep both rooks far from the king and on different files, so that they do not block each other.`,
        ru: `Король не всегда убегает. Иногда он сам подходит к ладье и нападает на неё, как здесь на ладью g5.

Не пускайте короля на эту горизонталь. Уведите ладью по той же горизонтали на другой край доски: Лa5. Оттуда она по-прежнему держит пятую горизонталь, а королю до неё уже не дойти. И лесенка продолжается.

Держите обе ладьи подальше от короля и на разных вертикалях, чтобы они не мешали друг другу.`,
      },
      board: { fen: '8/8/5k2/6R1/1R6/8/8/3K4', arrows: [['g5', 'a5']] },
    },
    {
      type: 'move',
      // Rh6 is the one move that mates in three. The other safe squares of the rank are
      // each a move slower, and each for its own reason.
      board: { fen: '8/2k5/1R6/6R1/8/8/8/4K3 w - - 0 1' },
      prompt: {
        en: 'The black king attacks the rook on b6. Swing the rook along the sixth rank to the far side of the board.',
        ru: 'Чёрный король напал на ладью b6. Уведите её по шестой горизонтали на другой край доски.',
      },
      accept: ['Rh6'],
      wrong: [
        {
          move: 'Ra6',
          text: {
            en: 'Too close: from b7 the king attacks the rook again, so swing it to the other side, far from the king.',
            ru: 'Слишком близко: с поля b7 король снова нападёт на ладью, поэтому уведите её на другой край, подальше от короля.',
          },
        },
        {
          move: 'Rbg6',
          text: {
            en: 'Now this rook stands in the way of the rook on g5, which wants to give check from g7: keep the rooks on different files.',
            ru: 'Теперь эта ладья мешает ладье g5, которой нужно объявить шах с поля g7: ладьи должны стоять на разных вертикалях.',
          },
        },
        {
          move: 'Rf6',
          text: {
            en: 'Not far enough: this rook will have to give checkmate from f8, and the king gets to e8 in time to defend that square.',
            ru: 'Недостаточно далеко: этой ладье предстоит ставить мат с поля f8, а король успеет подойти на e8 и защитить это поле.',
          },
        },
      ],
      hint: {
        en: 'The rook has to stay on the sixth rank, as far from the king as it can get.',
        ru: 'Ладья должна остаться на шестой горизонтали, но как можно дальше от короля.',
      },
      success: {
        en: 'From h6 the rook still holds the sixth rank and the king cannot reach it, so the rook from g5 can take the seventh rank next, and then Rh8# is mate.',
        ru: 'С поля h6 ладья по-прежнему держит шестую горизонталь, а королю до неё не дойти, поэтому ладья с g5 следующим ходом займёт седьмую, и затем Лh8# поставит мат.',
      },
    },
    {
      type: 'line',
      // The rooks stand where they stood in step 8, and the king has come to the other one:
      // it guards g7, so the natural check loses a rook. Ra5 is the one move that mates in
      // three.
      board: { fen: '8/5k2/1R6/6R1/8/8/8/2K5 w - - 0 1' },
      prompt: {
        en: 'White to move. Give checkmate in three moves.',
        ru: 'Ход белых. Поставьте мат в три хода.',
      },
      moves: ['Ra5', 'Ke7', 'Ra7+', 'Kd8', 'Rb8#'],
      hint: {
        en: 'Before you give check, see whether the king could capture the rook.',
        ru: 'Прежде чем объявить шах, проверьте, не возьмёт ли король ладью.',
      },
      success: {
        en: 'On g7 the rook would have been captured, so it first swung to a5, out of reach of the king, and then Ra7+ and Rb8# finished the ladder.',
        ru: 'На g7 ладью взял бы король, поэтому сначала она ушла на a5, подальше от короля, а затем Лa7+ и Лb8# завершили лесенку.',
      },
    },
  ],
};
