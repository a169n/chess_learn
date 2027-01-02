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
  title: { en: 'Castling', ru: 'Рокировка', kk: 'Рокировка' },
  summary: {
    en: 'The king and a rook move together in one move. How to castle short and long, and when the rules do not allow it.',
    ru: 'Король и ладья ходят вместе, одним ходом. Как делать короткую и длинную рокировку и когда правила её запрещают.',
    kk: 'Патша мен тура бір жүрісте бірге жүреді. Қысқа және ұзын рокировка қалай жасалатынын, ол қашан мүмкін емес екенін білесіз.',
  },
  steps: [
    {
      type: 'explain',
      title: {
        en: 'Two pieces in one move',
        ru: 'Две фигуры одним ходом',
        kk: 'Екі тас бір жүрісте',
      },
      text: {
        en: `**Castling** is a special move: the only one in which two of your pieces move at once. The king goes two squares towards a rook, and that rook jumps over the king and lands right next to it.

Here the king goes to g1 (the arrow) and the rook lands on f1 (the marked square). With the nearer rook it is called **short castling**, with the one further away **long castling**.`,
        ru: `**Рокировка** — особый ход: единственный, в котором участвуют сразу две ваши фигуры. Король идёт на два поля в сторону ладьи, а та перепрыгивает через короля и встаёт рядом с ним.

Здесь король идёт на g1 (стрелка), а ладья встаёт на f1 (отмеченное поле). Рокировку с той ладьёй, что стоит ближе к королю, называют **короткой**, с дальней ладьёй — **длинной**.`,
        kk: `**Рокировка** — ерекше жүріс: екі тасыңыз қатар жүретін жалғыз жүріс — осы. Патша тураға қарай екі шаршы жүреді, ал тура оның үстінен секіріп өтіп, дәл қасына тұрады.

Мұнда патша g1 шаршысына барады (көрсеткі), ал тура f1 шаршысына тұрады (белгіленген шаршы). Патшаға жақын турамен жасалса, бұл — **қысқа рокировка**, алыс турамен жасалса — **ұзын рокировка**.`,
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
        kk: 'Сіз ақ таспен ойнайсыз. Қысқа рокировка жасаңыз: патшамен тураға қарай екі шаршы жүріңіз, сонда тура оның үстінен өзі секіріп өтеді.',
      },
      accept: ['O-O'],
      wrong: [
        {
          move: 'Rf1',
          text: {
            en: 'That moves only the rook, but castling is a single move that you make with the king: two squares towards the rook.',
            ru: 'Пошла только ладья, а рокировка — это один ход, и делают его королём: на два поля в сторону ладьи.',
            kk: 'Тек тура жүрді. Ал рокировка — бір жүріс, оны патшамен жасайды: тураға қарай екі шаршы.',
          },
        },
        {
          move: 'Kf1',
          text: {
            en: 'The king went one square instead of two, and now the black queen gives checkmate by capturing the pawn on f2.',
            ru: 'Король прошёл одно поле вместо двух, и теперь чёрный ферзь поставит ему мат, взяв пешку f2.',
            kk: 'Патша екі емес, бір шаршы жүрді. Енді қара уәзір f2 сарбазын алып, мат қояды.',
          },
        },
      ],
      hint: {
        en: 'Count two squares from the king towards the rook.',
        ru: 'Отсчитайте от короля два поля в сторону ладьи.',
        kk: 'Патшадан тураға қарай екі шаршы санаңыз.',
      },
      success: {
        en: 'On g1, behind three pawns, the king is far safer than in the centre, and the rook has left its corner and defends f2: that is why players castle in almost every game.',
        ru: 'На g1, за тремя пешками, королю гораздо спокойнее, чем в центре, а ладья вышла из угла и защитила пешку f2: вот почему рокировку делают почти в каждой партии.',
        kk: 'Патшаға g1 шаршысында, үш сарбаздың артында, орталықтағыдан әлдеқайда қауіпсіз. Тура да бұрыштан шығып, f2 сарбазын қорғап тұр. Сондықтан рокировка әр партияда дерлік жасалады.',
      },
    },
    {
      type: 'select',
      board: { fen: '8/8/8/8/8/8/PPP5/R3K3' },
      prompt: {
        en: 'Long castling follows the same rule: the king goes two squares towards the rook, and the rook jumps over it. Select the two squares where the white king and rook will stand.',
        ru: 'Длинная рокировка делается по тому же правилу: король идёт на два поля в сторону ладьи, а ладья перепрыгивает через него. Отметьте два поля, где окажутся белые король и ладья.',
        kk: 'Ұзын рокировканың ережесі де сол: патша тураға қарай екі шаршы жүреді, ал тура оның үстінен секіріп өтеді. Ақ патша мен ақ тура барып тұратын екі шаршыны белгілеңіз.',
      },
      answer: ['c1', 'd1'],
      hint: {
        en: 'Count two squares from e1 towards the rook: that is where the king stops. The rook lands next to it, on the other side.',
        ru: 'Отсчитайте от e1 два поля в сторону ладьи: там остановится король. Ладья встанет рядом с ним, с другой стороны.',
        kk: 'Тураға қарай e1 шаршысынан екі шаршы санаңыз: патша сонда тоқтайды. Тура оның екінші жағына, дәл қасына тұрады.',
      },
      success: {
        en: 'The king stops on c1 and the rook lands on d1: it travels three squares here and only two in short castling, and that is where the names come from.',
        ru: 'Король останавливается на c1, а ладья встаёт на d1: здесь она проходит три поля, а при короткой рокировке — только два, отсюда и названия.',
        kk: 'Патша c1 шаршысында тоқтайды, тура d1 шаршысына тұрады. Мұнда тура үш шаршы жүреді, ал қысқа рокировкада екі-ақ шаршы: атаулары содан шыққан.',
      },
    },
    {
      type: 'move',
      // After an early exchange of queens on d1. Black may castle either way, so the
      // learner has to tell long from short. The prompt names the move, so it does not
      // matter that other moves are nearly as good; the game is level after it.
      board: {
        fen: 'r3k2r/ppp2ppp/2n1b3/8/8/4BN2/PPP2PPP/R2K3R b kq - 0 1',
        orientation: 'black',
      },
      prompt: {
        en: 'Now you play Black. Castle long.',
        ru: 'Теперь вы играете чёрными. Сделайте длинную рокировку.',
        kk: 'Енді сіз қара таспен ойнайсыз. Ұзын рокировка жасаңыз.',
      },
      accept: ['O-O-O+'],
      wrong: [
        {
          move: 'O-O',
          text: {
            en: 'That was short castling; to castle long, the king goes the other way, two squares towards the rook on a8.',
            ru: 'Это короткая рокировка, а при длинной король идёт к другой ладье: на два поля в сторону a8.',
            kk: 'Бұл — қысқа рокировка. Ұзын рокировкада патша екінші жаққа, a8 турасына қарай екі шаршы жүреді.',
          },
        },
        {
          move: 'Rd8+',
          text: {
            en: 'The rook gives check, but it moved alone: to castle, move the king two squares towards the rook on a8.',
            ru: 'Ладья объявила шах, но пошла она одна, а рокировку делают королём: на два поля в сторону ладьи a8.',
            kk: 'Тура шах берді, бірақ жалғыз өзі жүрді. Рокировканы патшамен жасайды: a8 турасына қарай екі шаршы жүріңіз.',
          },
        },
        {
          move: 'Kd8',
          text: {
            en: 'The king went only one square, and to castle long it goes two: from e8 to c8.',
            ru: 'Король прошёл только одно поле, а при длинной рокировке он идёт на два: с e8 на c8.',
            kk: 'Патша бір ғана шаршы жүрді. Ұзын рокировкада ол екі шаршы жүреді: e8 шаршысынан c8 шаршысына.',
          },
        },
      ],
      hint: {
        en: 'Black castles the same way on the eighth rank: the king goes two squares towards the rook on a8.',
        ru: 'Чёрные рокируются так же, только на восьмой горизонтали: король идёт на два поля в сторону ладьи a8.',
        kk: 'Қаралар да рокировканы дәл солай жасайды, тек 8-көлденең жолда: патша a8 турасына қарай екі шаршы жүреді.',
      },
      success: {
        en: 'The king went to c8, and the rook jumped over it to d8 and at once gave check to the white king: castling can attack as well as defend.',
        ru: 'Король встал на c8, а ладья перепрыгнула через него на d8 и сразу объявила шах белому королю: рокировка не только защищает, но и нападает.',
        kk: 'Патша c8 шаршысына барды, ал тура оның үстінен d8 шаршысына секіріп, ақ патшаға бірден шах берді. Рокировка тек қорғаныс емес, шабуыл да бола алады.',
      },
    },
    {
      type: 'explain',
      title: {
        en: 'When castling is allowed',
        ru: 'Когда рокировка разрешена',
        kk: 'Рокировканы қашан жасауға болады',
      },
      text: {
        en: `Castling is not always allowed. First of all, two things must be true.

The king and the rook you castle with have not moved earlier in the game. If either of them moves and later comes back to its starting square, the right to castle with that rook is still lost. But if only one rook has moved, you may castle with the other.

No piece stands between the king and that rook, neither yours nor your opponent's.`,
        ru: `Рокировка возможна не всегда. Прежде всего нужны два условия.

Ни король, ни ладья, с которой вы рокируетесь, ещё не ходили в этой партии. Если одна из этих фигур сделала ход, а потом вернулась на своё поле, право на рокировку с этой ладьёй всё равно потеряно. Но если ходила только одна ладья, можно рокироваться с другой.

Между королём и этой ладьёй нет других фигур — ни своих, ни чужих.`,
        kk: `Рокировка жасауға әрдайым бола бермейді. Алдымен екі шарт орындалуы керек.

Патша да, рокировкаға қатысатын тура да осы партияда әлі жүрмеген болуы керек. Біреуі жүріп, кейін бастапқы шаршысына қайтып келсе де, сол турамен рокировка жасау құқығы жоғалады. Ал тек бір тура жүрген болса, екіншісімен рокировка жасауға болады.

Патша мен сол тураның арасында ешқандай тас тұрмауы керек: өзіңіздікі де, қарсыластікі де.`,
      },
      // Nothing stands in the way on one side, a knight does on the other.
      board: { fen: '8/8/8/8/8/8/PPP2PPP/RN2K2R', arrows: [['e1', 'g1']] },
    },
    {
      type: 'choice',
      // White's pieces alone: the question is about the first rank and the past.
      board: { fen: '8/8/8/8/4P3/3P1N2/PPP1BPPP/RNBQK2R' },
      prompt: {
        en: 'Earlier in this game the white rook went from h1 to g1 and later came back to h1. The king and the other rook have not moved. Which way can White castle on this move?',
        ru: 'Раньше в этой партии белая ладья ходила с h1 на g1, а потом вернулась на h1. Король и вторая ладья ещё не ходили. В какую сторону белые могут рокироваться этим ходом?',
        kk: 'Осы партияда ақ тура h1 шаршысынан g1 шаршысына барып, кейін қайтып келген. Патша мен екінші тура әлі жүрген жоқ. Ақтар дәл осы жүрісте қай рокировканы жасай алады?',
      },
      options: [
        { en: 'Short', ru: 'В короткую', kk: 'Қысқасын' },
        { en: 'Long', ru: 'В длинную', kk: 'Ұзынын' },
        { en: 'Either way', ru: 'В любую', kk: 'Екеуін де' },
        { en: 'Neither way', ru: 'Ни в какую', kk: 'Ешқайсысын' },
      ],
      answer: 3,
      explain: {
        en: 'Neither way. The rook on h1 has moved, so short castling is lost for the rest of the game, even though the rook came back. Long castling is only blocked for now: the knight, the bishop and the queen stand in the way, but they can still move away.',
        ru: 'Ни в какую. Ладья h1 уже ходила, поэтому короткая рокировка потеряна до конца партии, хотя ладья и вернулась. Длинной рокировке пока мешают конь, слон и ферзь, но они ещё могут уйти и освободить поля между королём и ладьёй.',
        kk: 'Ешқайсысын. Тура h1 шаршысына қайтып келсе де, ол жүріп қойған, сондықтан қысқа рокировка партияның соңына дейін мүмкін емес. Ал ұзын рокировкаға әзірге ат, піл және уәзір кедергі, бірақ олар кейін жол босата алады.',
      },
    },
    {
      type: 'explain',
      title: {
        en: "The king's squares must be safe",
        ru: 'Поля короля должны быть безопасны',
        kk: 'Патшаның жолы қауіпсіз болуы керек',
      },
      text: {
        en: `Three more rules protect the king. You may not castle while your king is in check. The king may not cross an attacked square, and it may not land on one.

So, on the side where you castle, only the marked squares matter: where the king stands, what it crosses and where it lands. The rook is free of these rules: it may be attacked, and in long castling it may cross b1 even when that square is attacked.`,
        ru: `Ещё три правила берегут короля. Нельзя рокироваться, когда вашему королю объявлен шах. Королю нельзя пройти через поле, которое находится под боем, и нельзя на такое поле встать.

Значит, с той стороны, куда вы рокируетесь, важны только отмеченные поля: где король стоит, через какое проходит и куда встаёт. К ладье это не относится: она может быть под боем, а при длинной рокировке может пройти через b1, даже если это поле под боем.`,
        kk: `Тағы үш ереже патшаны қорғайды. Патшаңыз шах астында тұрса, рокировка жасауға болмайды. Патша шабуыл астындағы шаршыдан өте алмайды, ондай шаршыға тұра да алмайды.

Демек, рокировка жасалатын жақта белгіленген шаршылар ғана маңызды: патша тұрған, өтетін және баратын шаршылар. Тураға бұл ережелердің қатысы жоқ: ол шабуыл астында тұрса да болады, ал ұзын рокировкада шабуыл астындағы b1 шаршысынан да өте алады.`,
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
        ru: 'Белые король и ладьи ещё не ходили. Посмотрите, какие поля держат под боем чёрная ладья g8 и чёрный слон. В какую сторону белые могут рокироваться этим ходом?',
        kk: 'Ақ патша мен ақ туралар әлі жүрген жоқ. Қаралардың g8 турасы мен пілі қай шаршыларды шабуылдап тұрғанына қараңыз. Ақтар дәл осы жүрісте қай рокировканы жасай алады?',
      },
      options: [
        { en: 'Short', ru: 'В короткую', kk: 'Қысқасын' },
        { en: 'Long', ru: 'В длинную', kk: 'Ұзынын' },
        { en: 'Either way', ru: 'В любую', kk: 'Екеуін де' },
        { en: 'Neither way', ru: 'Ни в какую', kk: 'Ешқайсысын' },
      ],
      answer: 1,
      explain: {
        en: 'Long. In short castling the king would land on g1, and the black rook attacks that square. In long castling the king crosses d1 and lands on c1, and both are safe. The bishop does attack b1, but only the rook crosses that square.',
        ru: 'В длинную. При короткой рокировке король встал бы на g1, а это поле под боем чёрной ладьи. При длинной он проходит через d1 и встаёт на c1, и оба поля безопасны. Слон держит под боем b1, но через это поле проходит только ладья.',
        kk: 'Ұзынын. Қысқа рокировкада патша g1 шаршысына барар еді, ал оны қара тура шабуылдап тұр. Ұзын рокировкада патша d1 шаршысынан өтіп, c1 шаршысына тұрады: екеуі де қауіпсіз. Піл b1 шаршысын шабуылдап тұр, бірақ одан тек тура өтеді.',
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
        kk: 'Сіз ақ таспен ойнайсыз, қара піл шах берді. Рокировкамен шахтан құтылуға болмайды. Рокировка жасау құқығын сақтап қалатын басқа жол табыңыз.',
      },
      accept: ['c3'],
      wrong: [
        {
          move: 'Kf1',
          text: {
            en: 'The king is out of check, but now it has moved, and White can never castle in this game.',
            ru: 'От шаха король ушёл, но теперь он сделал ход, и рокироваться в этой партии белые уже не смогут.',
            kk: 'Патша шахтан құтылды, бірақ енді жүріп қойды: ақтар бұл партияда рокировка жасай алмайды.',
          },
        },
        {
          move: 'Ke2',
          text: {
            en: 'The king has moved, so the right to castle is gone for the whole game: leave the king where it is and block the check.',
            ru: 'Король сделал ход, и право на рокировку потеряно до конца партии: оставьте короля на месте и закройтесь от шаха.',
            kk: 'Патша жүрді, сондықтан рокировка жасау құқығы партияның соңына дейін жоғалды. Патшаны орнында қалдырып, араға тас қойыңыз.',
          },
        },
        {
          move: 'Qd2',
          text: {
            en: 'The queen blocks the check, but the bishop captures it with a new check, and then your king has to move.',
            ru: 'Ферзь закрыл короля от шаха, но слон возьмёт ферзя с новым шахом, и королю придётся сделать ход.',
            kk: 'Уәзір араға тұрды, бірақ піл оны алып, тағы шах береді. Сонда патшаңыз жүруге мәжбүр болады.',
          },
        },
      ],
      hint: {
        en: 'The king must stay where it is. What can you put between the bishop and the king?',
        ru: 'Король должен остаться на месте. Что можно поставить между слоном и королём?',
        kk: 'Патша орнында қалуы керек. Піл мен патшаның арасына нені қоюға болады?',
      },
      success: {
        en: 'The pawn blocks the check and attacks the bishop, and your king and rooks still have not moved, so you keep the right to castle later.',
        ru: 'Пешка закрыла короля от шаха и заодно напала на слона, а король и ладьи по-прежнему не ходили, так что право на рокировку сохранилось.',
        kk: 'Сарбаз араға тұрып, пілді де шабуылдап тұр. Патша мен туралар әлі жүрген жоқ, сондықтан кейін рокировка жасай аласыз.',
      },
    },
    {
      type: 'move',
      // One black queen makes both points: it attacks the rook on h1, which does not stop
      // castling, and d1, which the king would cross on the other side. Level after it.
      board: { fen: '2rr2k1/p4ppp/1p2pn2/3q4/5B2/2P3P1/PPQ2P1P/R3K2R w KQ - 0 1' },
      prompt: {
        en: 'You play White. The black queen attacks your rook on h1. In one move, save the rook and make your king safe.',
        ru: 'Вы играете белыми. Чёрный ферзь напал на вашу ладью h1. Одним ходом спасите ладью и уведите короля в безопасное место.',
        kk: 'Сіз ақ таспен ойнайсыз. Қара уәзір h1 шаршысындағы тураңызды шабуылдап тұр. Бір жүріспен тураны да құтқарыңыз, патшаны да қауіпсіз жерге апарыңыз.',
      },
      accept: ['O-O'],
      wrong: [
        {
          move: 'Rg1',
          text: {
            en: 'The rook is safe, but the king is still in the centre, and a rook that has moved cannot castle any more.',
            ru: 'Ладья спасена, но король остался в центре, а с ладьёй, которая сделала ход, рокироваться уже нельзя.',
            kk: 'Тура құтылды, бірақ патша орталықта қалды, ал жүріп қойған турамен енді рокировка жасауға болмайды.',
          },
        },
        {
          move: 'Rf1',
          text: {
            en: 'The rook is safe, but the king is still in the centre, and now this rook can never castle.',
            ru: 'Ладья спасена, но король остался в центре, и рокироваться с этой ладьёй теперь нельзя.',
            kk: 'Тура құтылды, бірақ патша орталықта қалды, ал бұл турамен енді рокировка жасауға болмайды.',
          },
        },
        {
          move: 'f3',
          text: {
            en: "The pawn blocks the queen's line, but nothing defends it: the queen captures it and attacks the rook again.",
            ru: 'Пешка закрыла ладью, но сама не защищена: ферзь возьмёт её и снова нападёт на ладью.',
            kk: 'Сарбаз уәзірдің жолын жапты, бірақ өзі қорғаусыз: уәзір оны алып, тураны қайта шабуылдайды.',
          },
        },
      ],
      hint: {
        en: 'One move takes the rook out of the corner and the king out of the centre. On which side do the rules allow it?',
        ru: 'Есть ход, который сразу уводит ладью из угла, а короля — из центра. Проверьте, в какую сторону его разрешают правила.',
        kk: 'Тураны бұрыштан, патшаны орталықтан бірден алып шығатын жүріс бар. Ережелер оны қай жаққа жасауға рұқсат етеді?',
      },
      success: {
        en: "Short castling was allowed, because the rook may be attacked and the king's squares e1, f1 and g1 were safe; in long castling the king would have crossed d1, which the queen attacks.",
        ru: 'Короткая рокировка была возможна, потому что ладья может быть под боем, а поля короля e1, f1 и g1 безопасны; при длинной король прошёл бы через d1, а это поле держит под боем ферзь.',
        kk: 'Қысқа рокировкаға болады: тура шабуыл астында тұрса да мейлі, ал патшаның e1, f1 және g1 шаршылары қауіпсіз. Ұзын рокировкада патша уәзір шабуылдап тұрған d1 шаршысынан өтер еді.',
      },
    },
  ],
};
