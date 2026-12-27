import type { Lesson } from '../schema';

// King and rook against a lone king.
//
// Its shape: the mate to aim for, with the kings facing each other (steps 1 and 2); the
// rook's wall, built and then moved up with a check (3 to 5); the waiting move (6 and
// 7); the king's walk to the mate (8); and a last mate in three that needs a quiet rook
// move found without help (9).
//
// With a rook up every move wins, so "the best move" is the one that mates soonest. The
// positions were looked up in a table of all positions of these three pieces: each move
// and line step has one fastest move at every turn, except step 7, where a waiting move
// is asked for and all five of them mate in two. Steps 3, 5, 6 and 8 are one game.
export const lesson: Lesson = {
  id: 'rook-mate',
  title: { en: 'King and rook mate', ru: 'Мат ладьёй', kk: 'Турамен мат' },
  summary: {
    en: 'The rook cuts the king off, your king comes to face it, and a check along the edge is mate. Sometimes a waiting move is needed.',
    ru: 'Ладья отрезает короля, ваш король встаёт напротив него, и ладья ставит мат на краю доски. Иногда нужен выжидательный ход.',
    kk: 'Тура патшаның жолын кеседі, патшаңыз онымен бетпе-бет тұрады, тура тақтаның шетінде мат қояды. Кейде күту жүрісі керек.',
  },
  steps: [
    {
      type: 'explain',
      title: {
        en: 'The king has to help',
        ru: 'Король должен помочь',
        kk: 'Патша көмектесуі керек',
      },
      text: {
        en: `In the two-rook mate one rook holds a line while the other gives check. With a single rook, your king has to do the second rook's job.

This is what you are aiming for. The black king is on the edge. The kings **face each other**: they stand on one file with one square between them, so your king guards the three squares in front of the black king. The rook gives check along the edge, and the king has nowhere to go.`,
        ru: `В линейном мате одна ладья держит линию, а другая объявляет шах. Когда ладья одна, за вторую работает ваш король.

На доске — позиция, к которой нужно стремиться. Чёрный король на краю. Короли стоят **друг против друга**: на одной вертикали, через одно поле, и ваш король охраняет три поля перед чёрным. Ладья объявляет шах вдоль края, и королю некуда уйти.`,
        kk: `Екі турамен мат қойғанда бір тура көлденең жолды бақылап тұрады, екіншісі шах береді. Тура біреу болса, екіншісінің жұмысын патшаңыз атқарады.

Тақтада — көздейтін позицияңыз. Қара патша шетте. Патшалар **бетпе-бет** тұр: екеуі бір тік жолда, араларында бір шаршы бар, сондықтан патшаңыз қара патшаның алдындағы үш шаршыны бақылайды. Тура тақтаның шетімен шах береді, патшаның қашатын жері жоқ.`,
      },
      board: {
        fen: 'R3k3/8/4K3/8/8/8/8/8',
        arrows: [['a8', 'e8']],
        squares: ['d7', 'e7', 'f7'],
      },
    },
    {
      type: 'move',
      // The same picture turned on its side: the edge is the h-file.
      board: { fen: '8/8/8/5K1k/8/1R6/8/8 w - - 0 1' },
      prompt: {
        en: 'Here the kings face each other along a rank. Give checkmate.',
        ru: 'Здесь короли стоят друг против друга на одной горизонтали. Поставьте мат.',
        kk: 'Мұнда патшалар бір көлденең жолда бетпе-бет тұр. Мат қойыңыз.',
      },
      accept: ['Rh3#'],
      anyMate: true,
      hint: {
        en: 'Here the edge is the h-file. The rook has to give check along it.',
        ru: 'Здесь край доски — вертикаль h. Ладья должна объявить шах вдоль неё.',
        kk: 'Мұнда тақтаның шеті — h тік жолы. Тура сол тік жолмен шах беруі керек.',
      },
      success: {
        en: 'The rook gives check along the h-file, and your king guards g4, g5 and g6: the black king has no square left.',
        ru: 'Ладья объявляет шах по вертикали h, а поля g4, g5 и g6 охраняет ваш король: чёрному королю некуда уйти.',
        kk: 'Тура h тік жолымен шах беріп тұр, ал g4, g5 және g6 шаршыларын патшаңыз бақылайды: қара патшаның қашатын жері жоқ.',
      },
    },
    {
      type: 'explain',
      title: { en: 'Cut the king off', ru: 'Отрежьте короля', kk: 'Патшаның жолын кесіңіз' },
      text: {
        en: `First the rook builds a wall. From h6 it attacks every square of the sixth rank, so the black king cannot step onto it. The king is **cut off**: it is shut in on the two ranks behind the wall.

Keep the rook far from the king, where the king cannot attack it. And bring your own king: the rook cannot drive the king back alone.`,
        ru: `Сначала ладья строит стену. С h6 она держит под боем все поля шестой горизонтали, и чёрный король не может на неё ступить. Король **отрезан**: он заперт на двух горизонталях за стеной.

Держите ладью подальше от короля, чтобы он не мог на неё напасть. И подводите своего короля: одна ладья короля не оттеснит.`,
        kk: `Алдымен тура қабырға тұрғызады. Ол h6 шаршысынан 6-көлденең жолдың барлық шаршысын шабуылдап тұр, сондықтан қара патша оған шыға алмайды. Патшаның **жолы кесілді**: ол қабырғаның арғы жағындағы екі көлденең жолға қамалды.

Тураны патшадан алыс ұстаңыз, сонда патша оған шабуыл жасай алмайды. Өз патшаңызды да жақындатыңыз: тура жалғыз өзі патшаны ығыстыра алмайды.`,
      },
      board: { fen: '8/3k4/7R/8/8/4K3/8/8', arrows: [['h6', 'a6']] },
    },
    {
      type: 'move',
      // By the table Rh7 is the one move that mates in seven, and the next best takes
      // nine. (The engine, at the depth of the report, finds a mate in eight for it and
      // still ranks it first.) The check on h8 lets the king off the edge.
      board: { fen: '3k4/8/8/8/3K4/8/7R/8 w - - 0 1' },
      prompt: {
        en: 'The black king is on the edge. Cut it off with the rook, so that it cannot leave the eighth rank.',
        ru: 'Чёрный король стоит на краю доски. Отрежьте его ладьёй, чтобы он не мог уйти с восьмой горизонтали.',
        kk: 'Қара патша тақтаның шетінде тұр. Турамен оның жолын кесіңіз: патша 8-көлденең жолдан шыға алмайтын болсын.',
      },
      accept: ['Rh7'],
      wrong: [
        {
          move: 'Rh8+',
          text: {
            en: 'This check only helps Black: the king steps off the edge, onto the seventh rank.',
            ru: 'Этот шах только помогает чёрным: король уходит с края на седьмую горизонталь.',
            kk: 'Бұл шах қараларға ғана көмектеседі: патша шеттен 7-көлденең жолға шығып кетеді.',
          },
        },
        {
          move: 'Rh6',
          text: {
            en: 'This wall stands one rank too low: the king can still step down to the seventh rank.',
            ru: 'Эта стена стоит на одну горизонталь ниже, чем нужно: король ещё может сойти на седьмую.',
            kk: 'Бұл қабырға керегінен бір көлденең жол төмен тұр: патша 7-көлденең жолға әлі түсе алады.',
          },
        },
      ],
      hint: {
        en: 'Build the wall on the rank right in front of the king.',
        ru: 'Постройте стену на горизонтали прямо перед королём.',
        kk: 'Қабырғаны патшаның дәл алдындағы көлденең жолға тұрғызыңыз.',
      },
      success: {
        en: 'The rook holds the seventh rank, so the king is shut in on the eighth, and your king can now come closer.',
        ru: 'Ладья держит седьмую горизонталь, король заперт на восьмой, и ваш король может подойти ближе.',
        kk: 'Тура 7-көлденең жолды бақылап тұр, патша 8-көлденең жолға қамалды. Енді патшаңыз жақындай алады.',
      },
    },
    {
      type: 'move',
      // The game of step 3, a few moves on. By the table Rh7+ is the one move that mates
      // in seven, and the next best takes nine. (Here too the engine finds a mate in eight
      // and ranks it first.)
      board: { fen: '8/4k3/7R/4K3/8/8/8/8 w - - 0 1' },
      prompt: {
        en: 'The rook holds the sixth rank, and the kings face each other. Give the check that drives the black king back to the edge.',
        ru: 'Ладья держит шестую горизонталь, а короли стоят друг против друга. Объявите шах, который оттеснит чёрного короля на край доски.',
        kk: 'Тура 6-көлденең жолды бақылап тұр, патшалар бетпе-бет тұр. Қара патшаны тақтаның шетіне ығыстыратын шах беріңіз.',
      },
      accept: ['Rh7+'],
      wrong: [
        {
          move: 'Re6+',
          text: {
            en: 'That is check, but the king steps aside to d7 or f7 and stays on the seventh rank.',
            ru: 'Это шах, но король отойдёт на d7 или f7 и останется на седьмой горизонтали.',
            kk: 'Бұл — шах, бірақ патша d7 немесе f7 шаршысына шығып, 7-көлденең жолда қалады.',
          },
        },
      ],
      hint: {
        en: 'Your king already guards d6, e6 and f6. Which rank must the rook take away from the black king?',
        ru: 'Ваш король уже охраняет поля d6, e6 и f6. Какую горизонталь должна отнять у чёрного короля ладья?',
        kk: 'Патшаңыз d6, e6 және f6 шаршыларын бақылап тұр. Тура қара патшадан қай көлденең жолды тартып алуы керек?',
      },
      success: {
        en: 'Your king barred the way forward, and the rook took the seventh rank, so the black king had to step back to the edge. The wall moved up by one rank.',
        ru: 'Путь вперёд чёрному королю закрыл ваш, седьмую горизонталь отняла ладья, поэтому ему пришлось отступить на край доски, а стена продвинулась на одну горизонталь.',
        kk: 'Алға баратын жолды патшаңыз жапты, 7-көлденең жолды тура тартып алды. Сондықтан қара патша тақтаның шетіне шегінді, ал қабырға бір көлденең жол жоғары жылжыды.',
      },
    },
    {
      type: 'explain',
      title: { en: 'The waiting move', ru: 'Выжидательный ход', kk: 'Күту жүрісі' },
      text: {
        en: `You can give this mate when the kings face each other and it is your move. Here the black king has stepped aside. If your king follows it to d6, it steps aside again.

So leave your king where it is and make a **waiting move**: slide the rook one square along its rank. The wall still stands, but now Black must move. On e8 the king walks into mate. From c8 it runs to the corner, your king follows, and from the corner it has to turn back.`,
        ru: `Такой мат ставят, когда короли стоят друг против друга, а ход ваш. Здесь чёрный король отошёл в сторону. Если ваш король пойдёт за ним на d6, чёрный отойдёт снова.

Поэтому оставьте своего короля на месте и сделайте **выжидательный ход**: передвиньте ладью на одно поле по горизонтали. Стена стоит как стояла, но ходить теперь должны чёрные. На e8 король сам встанет под мат. С c8 он побежит к углу, ваш король пойдёт следом, и из угла чёрному придётся вернуться.`,
        kk: `Бұл мат патшалар бетпе-бет тұрып, жүріс кезегі сізде болғанда қойылады. Мұнда қара патша бетпе-бет тұрудан жалтарды. Патшаңыз соңынан d6 шаршысына барса, ол тағы жалтарады.

Сондықтан патшаңызды орнында қалдырып, **күту жүрісін** жасаңыз: тураны көлденең жолмен бір шаршы жылжытыңыз. Қабырға орнында, ал енді қаралар жүруі керек. Патша e8 шаршысына барса, өзі матқа түседі. Ал c8 шаршысынан ол бұрышқа қашады, патшаңыз соңынан ереді, сонда қара патша бұрыштан кері қайтуға мәжбүр.`,
      },
      board: { fen: '3k4/7R/4K3/8/8/8/8/8', arrows: [['h7', 'g7']] },
    },
    {
      type: 'move',
      // Every waiting move on the f-file mates in two (Kd8 is forced, then Rf8#), and
      // nothing else does: Ke6 takes three, and on f7 or f8 the rook is simply taken.
      board: { fen: '4k3/8/3K4/8/8/8/5R2/8 w - - 0 1' },
      prompt: {
        en: 'The rook guards f8 and f7, so the black king has a single move. Make a waiting move with the rook: checkmate will follow.',
        ru: 'Ладья держит поля f8 и f7, поэтому у чёрного короля всего один ход. Сделайте выжидательный ход ладьёй — и следующим ходом будет мат.',
        kk: 'Тура f8 және f7 шаршыларын бақылап тұр, сондықтан қара патшаның бір ғана жүрісі бар. Турамен күту жүрісін жасаңыз, сонда келесі жүрісте мат болады.',
      },
      accept: ['Rf1', 'Rf3', 'Rf4', 'Rf5', 'Rf6'],
      wrong: [
        {
          move: 'Rf8+',
          text: {
            en: 'The king captures the rook: on f8 it is undefended.',
            ru: 'Король возьмёт ладью: на f8 её никто не защищает.',
            kk: 'Патша тураны алады: оны f8 шаршысында ешкім қорғамайды.',
          },
        },
        {
          move: 'Rf7',
          text: {
            en: 'The king captures the rook: f7 is next to it, and your king does not defend that square.',
            ru: 'Король возьмёт ладью: поле f7 рядом с ним, а ваш король это поле не защищает.',
            kk: 'Патша тураны алады: f7 шаршысы патшаның дәл жанында, ал патшаңыз бұл шаршыны қорғамайды.',
          },
        },
        {
          move: 'Ke6',
          text: {
            en: "Now the kings face each other, but it is Black's move: the king steps aside to d8, and there is no mate next move.",
            ru: 'Теперь короли стоят друг против друга, но ход чёрных: король отойдёт на d8, и следующим ходом мата не будет.',
            kk: 'Енді патшалар бетпе-бет тұр, бірақ қаралар жүреді: патша d8 шаршысына шығып кетеді, келесі жүрісте мат болмайды.',
          },
        },
      ],
      hint: {
        en: "Keep the rook on the f-file, out of the king's reach.",
        ru: 'Оставьте ладью на вертикали f, но там, где король до неё не дотянется.',
        kk: 'Тураны f тік жолында, бірақ патша жете алмайтын жерде қалдырыңыз.',
      },
      success: {
        en: 'Black has to move, and Kd8 is the only move: now the kings face each other with you to move, and Rf8 is mate.',
        ru: 'Чёрные должны ходить, а возможен только Крd8: теперь короли стоят друг против друга, ход ваш, и Лf8 — мат.',
        kk: 'Қаралар жүруі керек, ал жалғыз жүріс — Крd8. Енді патшалар бетпе-бет тұр, кезек сізде: Лf8 — мат.',
      },
    },
    {
      type: 'line',
      // The game of step 6, after the waiting move Rg7 and the reply Kc8. Each of White's
      // moves is the single fastest. Black's first two replies are the longest defence
      // (the other move walks into Rg8# at once), the third is the only legal move.
      board: { fen: '2k5/6R1/4K3/8/8/8/8/8 w - - 0 1' },
      prompt: {
        en: 'The black king runs towards the corner. Follow it with your king, and give checkmate when the kings face each other.',
        ru: 'Чёрный король бежит к углу. Идите за ним своим королём и поставьте мат, когда короли встанут друг против друга.',
        kk: 'Қара патша бұрышқа қашып барады. Патшаңызбен соңынан еріңіз де, патшалар бетпе-бет тұрғанда мат қойыңыз.',
      },
      moves: ['Kd6', 'Kb8', 'Kc6', 'Ka8', 'Kb6', 'Kb8', 'Rg8#'],
      hint: {
        en: 'Walk your king along the sixth rank after the black king, one file at a time. The rook stays where it is until the mate.',
        ru: 'Ведите своего короля по шестой горизонтали вслед за чёрным королём, каждый раз на одну вертикаль. Ладья до самого мата стоит на месте.',
        kk: 'Патшаңызды қара патшаның соңынан 6-көлденең жолмен жүргізіңіз, әр жүрісте бір тік жолға. Тура мат қойғанша орнында тұрады.',
      },
      success: {
        en: 'Your king followed along the sixth rank, and from the corner the black king had to come back to b8 and face it, so the rook gave mate along the edge.',
        ru: 'Ваш король шёл следом по шестой горизонтали, из угла чёрному королю пришлось вернуться на b8 и встать напротив него, и ладья поставила мат вдоль края доски.',
        kk: 'Патшаңыз 6-көлденең жолмен қара патшаның соңынан ерді. Ол бұрыштан b8 шаршысына қайтып, патшаңызбен бетпе-бет тұруға мәжбүр болды, сонда тура тақтаның шетімен мат қойды.',
      },
    },
    {
      type: 'line',
      // Mate in three, and the only one: each of White's moves is the single fastest and
      // each of Black's replies is the only legal move. Kc3 opens the second rank for the
      // rook; Rh5 is the quiet move that leaves the king nothing but the way back.
      board: { fen: '8/8/8/8/8/k7/3K3R/8 w - - 0 1' },
      prompt: {
        en: 'Give checkmate in three moves.',
        ru: 'Поставьте мат в три хода.',
        kk: 'Үш жүрісте мат қойыңыз.',
      },
      moves: ['Kc3', 'Ka4', 'Rh5', 'Ka3', 'Ra5#'],
      hint: {
        en: 'First put your king opposite the black king. Then find a quiet rook move, one without check, that leaves Black only the way back.',
        ru: 'Сначала поставьте своего короля напротив чёрного. Потом найдите тихий ход ладьёй, без шаха, после которого у чёрных останется только путь назад.',
        kk: 'Алдымен патшаңызды қара патшамен бетпе-бет қойыңыз. Содан кейін турамен үнсіз, яғни шахсыз жүріс табыңыз: қараларға тек кері қайту қалсын.',
      },
      success: {
        en: 'The quiet move Rh5 took the fifth rank from the king and passed the move to Black. The black king had to step back and face yours, and Ra5 was mate.',
        ru: 'Тихий ход Лh5 отнял у чёрного короля пятую горизонталь и передал чёрным очередь хода: королю пришлось вернуться и встать напротив вашего, и ладья поставила мат на a5.',
        kk: 'Үнсіз Лh5 жүрісі қара патшадан 5-көлденең жолды тартып алып, жүріс кезегін қараларға берді. Патша кері қайтып, патшаңызбен бетпе-бет тұруға мәжбүр болды, сонда тура a5 шаршысынан мат қойды.',
      },
    },
  ],
};
