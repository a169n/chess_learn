import type { Lesson } from '../schema';

// Attack and defence, lesson 9 of Level 0. The lesson before it taught to look at what
// can be captured; this one turns that round: what can the opponent capture next move,
// and what is to be done about it.
//
// Its shape: what an attack is (steps 1 and 2); the four answers in one picture (3) and
// then one exercise for each: move away, capture the attacker, block, defend (4 to 7);
// why a defended piece can still be lost (8 and 9); a last exercise without help (10).
//
// The values of the pieces come in lesson 17. This lesson needs only two facts about
// them, and step 8 states both: the queen is worth more than a rook, a bishop or a
// knight, and a pawn is worth least of all. No exercise asks for more than that.
export const lesson: Lesson = {
  id: 'attack-and-defence',
  title: { en: 'Attack and defence', ru: 'Нападение и защита' },
  summary: {
    en: 'A piece attacks what it could capture next move. Save an attacked piece: move it away, capture the attacker, block or defend.',
    ru: 'Фигура нападает на то, что может взять следующим ходом. От нападения можно уйти, закрыться, защититься, а можно взять того, кто напал.',
  },
  steps: [
    {
      type: 'explain',
      title: { en: 'What an attack is', ru: 'Что такое нападение' },
      text: {
        en: `A piece **attacks** an enemy piece when it could capture it on its next move. We also say that the enemy piece is **under attack**.

Here the white bishop attacks the black rook. It does not attack the knight: the white pawn is in the way.

An attack is a threat, not yet a capture. When your move attacks a piece, the other side has one move to do something about it.`,
        ru: `Фигура или пешка **нападает** на чужую, если может взять её следующим ходом. Под боем бывает не только поле: про фигуру или пешку, на которую напали, тоже говорят, что она **под боем**.

Здесь белый слон напал на чёрную ладью. А на коня он не нападает: мешает своя же пешка.

Нападение — это угроза, но ещё не взятие. Вы напали — и у соперника есть один ход, чтобы что-нибудь предпринять.`,
      },
      // The pawn that is in the bishop's way stands two squares from the knight, so that
      // it does not attack the knight itself.
      board: { fen: '8/8/7n/r7/5P2/8/3B4/8', arrows: [['d2', 'a5']] },
    },
    {
      type: 'select',
      // Three attacks, by a pawn, a bishop and a rook. The rook on d1 is the piece that
      // only looks attacked: the knight stands between it and the bishop on g4.
      board: { fen: '4r1k1/p4ppp/2np4/1p6/2B1P1b1/5N2/P4PPP/3R2K1 w - - 0 1' },
      prompt: {
        en: 'Black has just moved. Select every white piece that is under attack.',
        ru: 'Чёрные только что сделали ход. Отметьте все белые фигуры и пешки, которые стоят под боем.',
      },
      answer: ['c4', 'f3', 'e4'],
      hint: {
        en: 'Look at each black piece in turn and ask what it could capture on its next move. Remember how a pawn captures.',
        ru: 'Посмотрите по очереди на каждую чёрную фигуру и пешку: что она могла бы взять следующим ходом? Вспомните, как берёт пешка.',
      },
      success: {
        en: 'The pawn on b5 attacks the bishop, the bishop on g4 attacks the knight, and the rook on e8 attacks the pawn on e4. Your knight shields the rook on d1 from the black bishop.',
        ru: 'Пешка b5 напала на слона, слон g4 — на коня, ладья e8 — на пешку e4, а ладью d1 от чёрного слона заслоняет конь.',
      },
    },
    {
      type: 'explain',
      title: { en: 'Four answers to an attack', ru: 'Четыре ответа на нападение' },
      text: {
        en: `When one of your pieces is under attack, there are four ways to save it.

Here the black bishop attacks the white knight. White can move the knight away, capture the bishop with the rook, **block** the diagonal by moving a pawn to d5, or **defend** the knight by moving a pawn to f3: then, if the bishop captures the knight, the pawn captures the bishop.

A block works only against a bishop, a rook or a queen: a knight jumps over everything.`,
        ru: `Если ваша фигура или пешка попала под бой, спасти её можно четырьмя способами.

Здесь чёрный слон напал на белого коня. Белые могут увести коня. Могут взять слона ладьёй. Могут **закрыться** — перекрыть диагональ, пойдя пешкой на d5. А могут **защитить** коня, пойдя пешкой на f3: тогда, если слон возьмёт коня, пешка возьмёт слона.

Закрыться можно только от слона, ладьи и ферзя: конь перепрыгнет через что угодно.`,
      },
      // Each answer is sound: the rook takes the bishop for nothing, the pawn that
      // blocks on d5 is guarded by the pawn on c4, and after f3 a bishop goes for a knight.
      board: {
        fen: '8/1b6/8/8/2PPN3/8/5P2/1R6',
        arrows: [
          ['e4', 'g3'],
          ['b1', 'b7'],
          ['d4', 'd5'],
          ['f2', 'f3'],
        ],
      },
    },
    {
      type: 'move',
      // Move away. The knight has six jumps (its own pawns hold c4 and d3), and five of
      // them lose it: to the pawn on b7, the bishop, the king or a pawn. Knight against
      // bishop with five pawns each: level once the knight is safe.
      board: { fen: '2b5/1p3pkp/3p2p1/4N3/2P5/3P2P1/P5KP/8 w - - 0 1' },
      prompt: {
        en: 'You play White. The black pawn on d6 attacks your knight. Move the knight away to a square where nothing can capture it.',
        ru: 'Вы играете белыми. Чёрная пешка d6 напала на вашего коня. Уведите коня на поле, где его нельзя взять.',
      },
      accept: ['Nf3'],
      wrong: [
        {
          move: 'Ng4',
          text: {
            en: 'The knight is under attack here too: the bishop on c8 captures it.',
            ru: 'Здесь конь тоже под боем: его возьмёт слон c8.',
          },
        },
        {
          move: 'Nxf7',
          text: {
            en: 'The knight captured a pawn, but the black king captures the knight.',
            ru: 'Конь взял пешку, но его самого возьмёт чёрный король.',
          },
        },
        {
          move: 'Nc6',
          text: {
            en: 'The knight is under attack here too: the pawn on b7 captures it.',
            ru: 'Здесь конь тоже под боем: его возьмёт пешка b7.',
          },
        },
      ],
      hint: {
        en: 'Check every square the knight can jump to: does a black piece attack it?',
        ru: 'Проверьте каждое поле, куда может прыгнуть конь: не под боем ли оно?',
      },
      success: {
        en: 'Nothing can capture the knight on f3, while every other jump would have lost it to a pawn, to the bishop or to the king.',
        ru: 'На поле f3 коня взять нечем, а после любого другого прыжка его взяла бы пешка, слон или король.',
      },
    },
    {
      type: 'move',
      // Capture the attacker, with the learner as Black for once. A knight cannot be
      // blocked, and the rook could run, but then White stays a knight up; taking the
      // knight makes the game level.
      board: {
        fen: '4rbk1/pp3ppp/3N4/8/8/6P1/PP3PKP/R1B5 b - - 0 1',
        orientation: 'black',
      },
      prompt: {
        en: 'You play Black. The white knight attacks your rook. This time do not move away: capture the attacker.',
        ru: 'Вы играете чёрными. Белый конь напал на вашу ладью. На этот раз не уходите, а возьмите того, кто напал.',
      },
      accept: ['Bxd6'],
      wrong: [
        {
          move: 'Rd8',
          text: {
            en: 'The rook got away, but the knight could have been captured at once, and now it will simply jump away.',
            ru: 'Ладья ушла из-под боя, но коня можно было сразу взять, а теперь он просто ускачет.',
          },
        },
        {
          move: 'Re6',
          text: {
            en: 'The rook got away, but the knight could have been captured at once, and now it will simply jump away.',
            ru: 'Ладья ушла из-под боя, но коня можно было сразу взять, а теперь он просто ускачет.',
          },
        },
      ],
      hint: {
        en: "Which black piece can reach the knight's square?",
        ru: 'Какая чёрная фигура достаёт до поля, на котором стоит конь?',
      },
      success: {
        en: 'The bishop captured the knight for nothing, and the attack is gone together with the attacker.',
        ru: 'Слон взял коня даром: нет нападающего — нет и нападения.',
      },
    },
    {
      type: 'move',
      // Block. The queen stands as at the start of a game, shut in by its own king,
      // bishop and pawns: its only moves are onto the bishop's diagonal, and the bishop
      // on g4 is guarded by the queen on d7. Only the f-pawn can step in between.
      // Both kings are still in the middle, which keeps the game level after the block.
      // No castling rights: castling is five lessons away, and a learner who moved the
      // king two squares by accident would not know what had happened.
      board: { fen: 'r3k2r/pppq1ppp/3p4/2b1p3/4P1b1/1B6/PPPP1PPP/R1BQK2R w - - 0 1' },
      prompt: {
        en: "You play White. The black bishop on g4 attacks your queen, and the queen has no safe square. Block the bishop's diagonal.",
        ru: 'Вы играете белыми. Чёрный слон с g4 напал на вашего ферзя, а уйти ферзю некуда. Закройтесь: перекройте слону диагональ.',
      },
      accept: ['f3'],
      wrong: [
        {
          move: 'Qxg4',
          text: {
            en: 'The queen captured the bishop, but the black queen on d7 captures your queen in return.',
            ru: 'Ферзь взял слона, но в ответ чёрный ферзь с d7 возьмёт вашего ферзя.',
          },
        },
        {
          move: 'Qe2',
          text: {
            en: "The queen is still on the bishop's diagonal, and the bishop captures it.",
            ru: 'Ферзь остался на диагонали слона, и слон его возьмёт.',
          },
        },
        {
          move: 'Qf3',
          text: {
            en: 'The bishop captures the queen here too, and a bishop in return is far too little for a queen.',
            ru: 'Слон возьмёт ферзя и здесь, а взамен вы получите всего лишь слона.',
          },
        },
      ],
      hint: {
        en: 'Two squares lie between the bishop and the queen. Which of your pawns can step onto one of them?',
        ru: 'Между слоном и ферзём два поля. Какая ваша пешка может встать на одно из них?',
      },
      success: {
        en: "The pawn blocked the bishop's diagonal, and it is safe there: if the bishop captures it, the pawn on g2 captures the bishop.",
        ru: 'Пешка перекрыла слону диагональ, и ей самой ничто не грозит: если слон её возьмёт, его возьмёт пешка g2.',
      },
    },
    {
      type: 'move',
      // Defend. A pawn that is held by the black pawn in front of it cannot move away,
      // and nothing reaches the bishop or the square between them. Knight against bishop
      // with five pawns each: level once the pawn is guarded.
      board: { fen: '8/p5kp/1p2b1p1/2p5/2P5/6P1/PP2NK1P/8 w - - 0 1' },
      prompt: {
        en: 'You play White. The black bishop attacks your pawn on c4. The pawn cannot move, and you can neither capture the bishop nor block it. Defend the pawn.',
        ru: 'Вы играете белыми. Чёрный слон напал на пешку c4. Уйти ей некуда, слона не взять и от него не закрыться. Защитите пешку.',
      },
      accept: ['b3'],
      wrong: [
        {
          move: 'Nc3',
          text: {
            en: 'From c3 the knight does not defend the pawn, and the bishop captures it.',
            ru: 'С поля c3 конь пешку не защищает, и слон её возьмёт.',
          },
        },
        {
          move: 'Ke3',
          text: {
            en: 'The king is still one step too far away to defend the pawn, and the bishop captures it.',
            ru: 'Королю до пешки ещё один шаг, защитить её он не успевает, и слон её возьмёт.',
          },
        },
        {
          move: 'Nf4',
          text: {
            en: 'The knight attacks the bishop, but the bishop gets away by capturing the pawn.',
            ru: 'Конь напал на слона, но слон уйдёт из-под боя, взяв пешку.',
          },
        },
      ],
      hint: {
        en: 'After your move White must be ready to capture on c4 in return. Remember how a pawn captures.',
        ru: 'После вашего хода белые должны быть готовы взять на c4 в ответ. Вспомните, как берёт пешка.',
      },
      success: {
        en: 'If the bishop captures the pawn on c4 now, your pawn on b3 captures the bishop, and Black will not give up a bishop for a pawn.',
        ru: 'Если слон теперь возьмёт пешку c4, его возьмёт ваша пешка b3, а отдавать слона за пешку чёрным невыгодно.',
      },
    },
    {
      type: 'explain',
      title: { en: 'When defending is not enough', ru: 'Когда защиты мало' },
      text: {
        en: `A defended piece is not always safe. Here the black knight attacks the white queen, and the rook defends the queen. If the knight captures the queen, the rook captures the knight, but White has lost a queen for a knight.

A queen is worth more than a rook, a bishop or a knight, and a pawn is worth least of all. When the attacker is worth less than your piece, defending is not enough: move away, capture the attacker or block.`,
        ru: `Защищённая фигура не всегда в безопасности. Здесь чёрный конь напал на белого ферзя, а ладья ферзя защищает. Если конь возьмёт ферзя, ладья возьмёт коня. Но белые лишатся ферзя, а взамен получат всего лишь коня.

Ценность у фигур разная: ферзь дороже ладьи, слона и коня, а пешка дешевле всех. Если тот, кто напал, дешевле вашей фигуры, одной защиты мало. Уходите, берите нападающего или закрывайтесь.`,
      },
      board: {
        fen: '8/8/8/5n2/3Q4/8/8/3R4',
        arrows: [
          ['f5', 'd4'],
          ['d1', 'd4'],
        ],
      },
    },
    {
      type: 'select',
      // Three attacked pieces, each defended. A pawn attacks the rook and a bishop the
      // queen: defence does not save them. A knight attacks the knight: an even swap.
      // The answer needs only what step 8 said about the queen and the pawn.
      board: { fen: 'r3r1k1/1p3pp1/b2p3p/p5n1/1R6/P2Q1N2/2P2PPP/R5K1 w - - 0 1' },
      prompt: {
        en: 'Three white pieces are under attack, and each of them is defended. Select every piece that White still has to save.',
        ru: 'Три белые фигуры стоят под боем, и каждая из них защищена. Отметьте те, которые всё равно нужно спасать.',
      },
      answer: ['b4', 'd3'],
      hint: {
        en: 'Compare each attacked piece with the piece that attacks it: which of the two is worth more?',
        ru: 'Сравните каждую фигуру, попавшую под бой, с тем, кто на неё напал: кто из двоих ценнее?',
      },
      success: {
        en: 'A pawn attacks the rook and a bishop attacks the queen: each attacker is worth less than its target, so defending is not enough. The knight can stay, because a knight for a knight is an even swap.',
        ru: 'Пешка, напавшая на ладью, и слон, напавший на ферзя, дешевле этих фигур, поэтому защита не спасает, а если конь возьмёт коня, белые возьмут в ответ, и никто ничего не выиграет.',
      },
    },
    {
      type: 'move',
      // The pawn on g6 attacks the queen, and the pawn on g4 defends it: against a pawn
      // that is no defence. Taking the attacker loses the queen to another pawn, and so
      // do the retreats to f5, g5 and h4. Taking the loose pawn on a7 with the rook
      // leaves the queen where it is. One square is safe and holds a knight that nothing
      // defends. White is a knight down before the move and level after it.
      board: { fen: '3q1rk1/pp3p1p/6p1/4n2Q/6P1/7P/1PP2P2/R5K1 w - - 0 1' },
      prompt: {
        en: 'You play White. Find the best move.',
        ru: 'Вы играете белыми. Найдите лучший ход.',
      },
      accept: ['Qxe5'],
      wrong: [
        {
          move: 'Rxa7',
          text: {
            en: 'The rook won a pawn, but now the pawn on g6 captures your queen, and a pawn in return is far too little for a queen.',
            ru: 'Ладья выиграла пешку, но теперь пешка g6 возьмёт вашего ферзя, а взамен вы получите всего лишь пешку.',
          },
        },
        {
          move: 'Qxg6+',
          text: {
            en: 'The queen captured the pawn that attacked it, but that pawn was defended, and another pawn captures the queen.',
            ru: 'Ферзь взял напавшую на него пешку, но она была защищена, и ферзя возьмёт другая пешка.',
          },
        },
        {
          move: 'Qh6',
          text: {
            en: 'The queen got away, but look what else it attacked: it could have captured a knight for nothing.',
            ru: 'Ферзь ушёл из-под боя, но посмотрите, на что ещё он нападал: можно было взять коня даром.',
          },
        },
      ],
      hint: {
        en: 'One of your pieces is under attack. Can it move away and win something at the same time?',
        ru: 'Одна из ваших фигур под боем. Может ли она уйти и заодно что-нибудь выиграть?',
      },
      success: {
        en: 'The pawn on g6 attacked the queen, and the queen moved away by capturing the knight, which nothing defended.',
        ru: 'Пешка g6 напала на ферзя, и ферзь ушёл из-под боя, взяв коня, которого никто не защищал.',
      },
    },
  ],
};
