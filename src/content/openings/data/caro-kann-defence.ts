import type { Opening } from '../schema';

// The Caro-Kann for Black, the first defence against 1. e4 for a beginner: c6 and d5 against
// everything, the bishop comes out before the pawn goes to e6, and c5 follows later.
//
// Its lines: the main line with the bishop on f5; the advance, in which White gives up the good
// bishop; the exchange; the two knights, where the same bishop belongs on g4 and not on f5; and
// 2. Bc4 with the early queen, which costs White a pawn.
export const opening: Opening = {
  id: 'caro-kann-defence',
  summary: {
    en: 'A solid wall with no weak spots, and your bishop still gets out. A calm game with a clear plan.',
    ru: 'Крепкая стена без слабых мест, но слон успевает выйти. Спокойная игра с понятным планом.',
    kk: 'Осал жері жоқ берік қорған, әрі піліңіз де шығып үлгереді. Жоспары түсінікті, сабырлы ойын.',
  },
  recommended: {
    en: 'Your first two moves are the same against almost everything: c6 and d5. There are few early traps, and you reach a healthy position without learning long lines.',
    ru: 'Первые два хода одинаковы почти против всего: c6 и d5. Ранних ловушек мало, и здоровую позицию вы получите, не заучивая длинных вариантов.',
    kk: 'Алғашқы екі жүріс барлығына дерлік қарсы бірдей: c6 және d5. Ерте тұзақ аз, ұзын нұсқа жаттамай-ақ сенімді позицияға жетесіз.',
  },
  idea: [
    {
      text: {
        en: 'The modest pawn on c6 is there for the next one. When d5 comes, it has a friend behind it: if White takes, a pawn takes back, and you still have one in the centre.',
        ru: 'Скромная пешка c6 встала ради следующей. Когда пойдёт d5, за ней уже есть подруга: возьмут белые — возьмёт пешка, и в центре у вас по-прежнему кто-то стоит.',
        kk: 'Кішіпейіл c6 сарбазы келесі сарбаз үшін тұр. d5 жүргенде оның артында серігі болады: ақтар алса, сарбаз қайтарып алады, орталықта сарбазыңыз қала береді.',
      },
      arrows: [
        ['d7', 'd5'],
        ['c6', 'd5'],
        ['d5', 'e4'],
      ],
    },
    {
      text: {
        en: 'First the bishop leaves for f5, and only then the pawn goes to e6. The other way round it would sit behind its own pawns all game, as it often does in the French.',
        ru: 'Сначала слон выходит на f5, и только потом пешка идёт на e6. В обратном порядке он просидел бы за своими пешками всю партию, как часто бывает во французской.',
        kk: 'Алдымен піл f5 шаршысына шығады, содан кейін ғана сарбаз e6 шаршысына жүреді. Керісінше болса, ол француз қорғанысындағыдай бүкіл партия бойы өз сарбаздарының артында отырар еді.',
      },
      at: { line: 'main', move: '4... Bf5' },
      arrows: [['f5', 'e4']],
      squares: ['f5'],
    },
    {
      text: {
        en: 'Two small pawns on c6 and e6 take d5 and f5 from the white pieces. Nothing of yours hangs, and an attack on your king has nowhere to begin.',
        ru: 'Две пешки, c6 и e6, не пускают белые фигуры на d5 и f5. У вас ничего не висит, и атаке на короля не за что зацепиться.',
        kk: 'c6 мен e6 шаршыларындағы екі сарбаз ақ тастарды d5 пен f5 шаршыларына жібермейді. Қорғаусыз тасыңыз жоқ, патшаңызға шабуыл бастайтын жер де жоқ.',
      },
      at: { line: 'main', move: '9... e6' },
      squares: ['c6', 'e6', 'd5', 'f5'],
    },
    {
      text: {
        en: 'The wall is not the whole plan. When you are developed, the c-pawn goes one step further and hits d4, the pawn that White’s centre stands on.',
        ru: 'Стена — это ещё не весь план. Когда фигуры выйдут, пешка c шагнёт дальше и ударит по d4, на которой держится белый центр.',
        kk: 'Қорған — жоспардың бәрі емес. Тастар шыққан соң c сарбазы тағы бір қадам жасап, ақтардың орталығын ұстап тұрған d4 сарбазына соққы береді.',
      },
      at: { line: 'advance', move: '6... c5' },
      arrows: [['c5', 'd4']],
      squares: ['d4'],
    },
  ],
  plans: {
    white: {
      text: {
        en: 'White has a little more room and wants to use it: a knight to e5, a rook to e1, the pawn to c4 to keep d5 closed to you. If you do nothing, an attack grows out of that slowly.',
        ru: 'У белых чуть больше места, и они хотят им воспользоваться: конь на e5, ладья на e1, пешка на c4, чтобы закрыть вам d5. Если ничего не делать, из этого понемногу вырастет атака.',
        kk: 'Ақтардың орны сәл кеңірек, соны пайдаланғысы келеді: ат e5, тура e1 шаршысына, ал c4 сарбазы сізге d5 шаршысын жабады. Ештеңе істемесеңіз, осыдан біртіндеп шабуыл өседі.',
      },
      at: { line: 'main', move: '10... Ngf6' },
      arrows: [
        ['c2', 'c4'],
        ['f3', 'e5'],
        ['f1', 'e1'],
      ],
    },
    black: {
      text: {
        en: 'Finish calmly: the bishop to e7 or d6, castle, and then c5 against d4. Exchanges suit you, for you have less room and no weaknesses: the endgame is often better for Black than it looks.',
        ru: 'Спокойно закончите развитие: слон на e7 или d6, рокировка, а потом c5 против d4. Размены вам на руку: места у вас меньше, зато слабостей нет, и эндшпиль у чёрных часто лучше, чем кажется.',
        kk: 'Өрістетуді асықпай аяқтаңыз: піл e7 не d6 шаршысына, рокировка, содан кейін d4 сарбазына қарсы c5. Айырбас сізге пайдалы: орныңыз тар, бірақ осал жеріңіз жоқ, эндшпиль көбіне ойлағаннан да жақсы болады.',
      },
      at: { line: 'main', move: '10... Ngf6' },
      arrows: [
        ['f8', 'e7'],
        ['e8', 'g8'],
        ['c6', 'c5'],
        ['c5', 'd4'],
      ],
    },
  },
  lines: [
    {
      id: 'main',
      kind: 'main',
      title: {
        en: 'The bishop comes out to f5',
        ru: 'Слон выходит на f5',
        kk: 'Піл f5 шаршысына шығады',
      },
      about: {
        en: 'White protects e4 with the knight from b1, you exchange there, and your bishop meets the knight that has taken back. This is the heart of the Caro-Kann: every black piece finds a good square, and nothing is left behind.',
        ru: 'Белые защищают e4 конём с b1, вы там меняетесь, и ваш слон встречает коня, который взял назад. Это сердце защиты Каро — Канн: каждой чёрной фигуре находится хорошее поле, и никто не остаётся взаперти.',
        kk: 'Ақтар e4 сарбазын b1 шаршысындағы атпен қорғайды, сол жерде айырбас болады, қайтарып алған атты піліңіз қарсы алады. Каро — Канн қорғанысының өзегі осы: әр қара тасқа жақсы шаршы табылады, ешкім қамалып қалмайды.',
      },
      moves: [
        {
          san: 'e4',
          text: {
            en: 'White opens the game with the king’s pawn and wants a second one beside it on d4. You will not prevent that. You will ask what the pawn on e4 is standing on.',
            ru: 'Белые начинают королевской пешкой и хотят поставить рядом вторую, на d4. Мешать не будем. Мы спросим, на чём держится сама e4.',
            kk: 'Ақтар патша сарбазынан бастап, қасына d4 шаршысына екіншісін қойғысы келеді. Кедергі жасамаймыз. Біз e4 сарбазының немен тұрғанын сұраймыз.',
          },
          arrows: [
            ['e4', 'd5'],
            ['f1', 'a6'],
          ],
        },
        {
          san: 'c6',
          lead: {
            en: 'You want a pawn on d5 next. Give it a helper first, so that a pawn can take back there.',
            ru: 'Следующим ходом вы хотите пойти d5. Сначала дайте этой пешке помощницу, чтобы было чем взять назад.',
            kk: 'Келесіде d5 жүргіңіз келеді. Сарбазбен қайтарып алатындай, алдымен оған көмекші қойыңыз.',
          },
          text: {
            en: 'Now d5 comes with full weight. Played at once it would bring your queen out after the exchange, and White would chase her about. The price of c6: your knight loses its best square for a while.',
            ru: 'Теперь ход d5 будет весомым. Без подготовки после размена вышел бы ферзь, и белые гоняли бы его по доске. Цена хода c6: конь на время лишился лучшего поля.',
            kk: 'Енді d5 жүрісі салмақты болады. Бірден жүрсеңіз, айырбастан кейін уәзір ерте шығып, ақтар оны қуалар еді. c6 жүрісінің құны: ат біраз уақытқа ең жақсы шаршысынан айырылды.',
          },
          arrows: [
            ['c6', 'd5'],
            ['d7', 'd5'],
          ],
          also: [
            {
              san: 'e5',
              text: {
                en: 'The most direct reply, and a good one: that is the open game. It meets White head on; the Caro-Kann first builds a base.',
                ru: 'Самый прямой ответ, и хороший: это открытый дебют. Там вы встречаете белых лоб в лоб, а в защите Каро — Канн сначала строят опору.',
                kk: 'Ең тура әрі жақсы жауап: бұл — ашық дебют. Онда ақтармен бетпе-бет кездесесіз, ал Каро — Канн қорғанысында алдымен тірек қойылады.',
              },
            },
            {
              san: 'd5',
              text: {
                en: 'The Scandinavian: you hit e4 at once, take back with the queen, and she has to find a quiet place. Playable, but here the pawn will take back instead.',
                ru: 'Скандинавская защита: вы бьёте на e4 сразу, берёте ферзём, и ему приходится искать тихое место. Играть можно, но здесь назад возьмёт пешка.',
                kk: 'Скандинав қорғанысы: e4 сарбазына бірден соққы беріп, уәзірмен аласыз, содан кейін ол тыныш орын іздейді. Болады, бірақ мұнда сарбаз қайтарып алады.',
              },
            },
          ],
        },
        {
          san: 'd4',
          text: {
            en: 'White takes all the centre there is. Good: now there are two pawns to look after, and you have a blow ready for the first of them.',
            ru: 'Белые взяли весь центр целиком. И хорошо: теперь им надо присматривать за двумя пешками, а удар по первой у вас готов.',
            kk: 'Ақтар орталықты түгел алды. Жақсы: енді олар екі сарбазды күзетуі керек, ал біріншісіне соққыңыз дайын.',
          },
          squares: ['d4', 'e4'],
        },
        {
          san: 'd5',
          lead: {
            en: 'Everything has been prepared for one pawn move. Attack e4.',
            ru: 'Всё подготовлено ради одного хода пешкой. Нападите на e4.',
            kk: 'Бәрі сарбаздың бір жүрісі үшін дайындалды. e4 сарбазына шабуыл жасаңыз.',
          },
          text: {
            en: 'White has to decide now: protect e4, exchange, or go past you. Each choice is a line of its own here. Wait one move longer, and White would make e4 so strong that the blow would bounce off.',
            ru: 'Белым пора решать: защитить e4, разменять или пройти мимо. На каждый случай у нас свой вариант. Промедлите — и e4 укрепят так, что удар отскочит.',
            kk: 'Ақтар енді шешуі керек: e4 сарбазын қорғау, айырбастау не жанынан өтіп кету. Әрқайсысына бөлек нұсқа бар. Бір жүріс кешіксеңіз, e4 нығайып алып, соққы нәтиже бермейді.',
          },
          arrows: [
            ['d5', 'e4'],
            ['c6', 'd5'],
          ],
        },
        {
          san: 'Nc3',
          text: {
            en: 'The natural defence: a piece comes out and guards e4. It has one drawback. If you take, the knight will be drawn into the middle, where it can be attacked.',
            ru: 'Естественная защита: фигура вышла и держит e4. Есть одно но: если вы возьмёте, коня вытащат на середину доски, а там на него можно напасть.',
            kk: 'Табиғи қорғаныс: тас шығып, e4 сарбазын қорғады. Бір кемшілігі бар: сіз алсаңыз, ат тақтаның ортасына шығады, ал онда оған шабуыл жасауға болады.',
          },
          arrows: [
            ['c3', 'e4'],
            ['c3', 'd5'],
          ],
        },
        {
          san: 'dxe4',
          lead: {
            en: 'White wants to push e5 and take the room. Do not give time for that.',
            ru: 'Белые хотят пойти e5 и забрать пространство. Не давайте им на это времени.',
            kk: 'Ақтар e5 жүріп, кеңістік алғысы келеді. Оған уақыт бермеңіз.',
          },
          text: {
            en: 'You give up your centre pawn for theirs, and White’s big centre is down to one pawn. The knight must take back in the middle, and there your bishop is going to meet it.',
            ru: 'Вы меняете свою центральную пешку на белую, и от большого центра осталась одна d4. Конь вынужден брать посреди доски, а там его встретит ваш слон.',
            kk: 'Орталық сарбазыңызды ақтардікіне айырбастайсыз, үлкен орталықтан жалғыз d4 қалады. Ат тақта ортасында қайтарып алуға мәжбүр, ал онда оны піліңіз қарсы алады.',
          },
          arrows: [['e4', 'c3']],
          wrong: [
            {
              san: 'e6',
              text: {
                en: 'Now your bishop on c8 is locked in by your own hand, and White keeps both centre pawns. The whole point of c6 was to let it out first.',
                ru: 'Вы сами заперли слона c8, а у белых остались обе центральные пешки. Весь смысл хода c6 был в том, чтобы сначала его выпустить.',
                kk: 'c8 пілін өз қолыңызбен қамап қойдыңыз, ал ақтарда екі орталық сарбазы да қалды. c6 жүрісінің бар мәні алдымен сол пілді шығару еді.',
              },
            },
            {
              san: 'Nf6',
              text: {
                en: 'White answers e5. The knight has to go back to d7 and shuts in the bishop there: you have walked into White’s plan yourself.',
                ru: 'Белые ответят e5. Коню придётся уйти на d7 и закрыть там слона: вы сами пришли к тому, чего хотели белые.',
                kk: 'Ақтар e5 деп жауап береді. Ат d7 шаршысына шегініп, пілдің жолын жабады: ақтардың ойлағанын өзіңіз орындап бердіңіз.',
              },
            },
          ],
        },
        {
          san: 'Nxe4',
          text: {
            en: 'A proud knight in the middle, looking at f6 and d6. But nothing supports it, and that gives you a move for free.',
            ru: 'Гордый конь в центре смотрит на f6 и d6. Но его никто не поддерживает, и это дарит вам ход.',
            kk: 'Ортада тұрған мықты ат f6 мен d6 шаршыларына қарайды. Бірақ оны ешкім қолдамайды, ал бұл сізге бір жүріс сыйлайды.',
          },
          arrows: [
            ['e4', 'f6'],
            ['e4', 'd6'],
          ],
          squares: ['e4'],
        },
        {
          san: 'Bf5',
          lead: {
            en: 'The knight on e4 is unprotected. Which piece attacks it and gets out of its prison at the same time?',
            ru: 'Конь e4 без защиты. Какая фигура нападёт на него и заодно выйдет из плена?',
            kk: 'e4 шаршысындағы ат қорғаусыз. Қай тас оған шабуыл жасап, әрі тұтқыннан босап шығады?',
          },
          text: {
            en: 'The bishop is outside the wall, and with a gain of time: White has to do something about the knight. After this e6 will no longer shut anybody in.',
            ru: 'Слон снаружи, да ещё с темпом: белым надо что-то делать с конём. Теперь ход e6 уже никого не запрёт.',
            kk: 'Піл қорғанның сыртына шықты, әрі шабуылмен: ақтар атын ойлауға мәжбүр. Енді e6 жүрісі ешкімді қамамайды.',
          },
          arrows: [['f5', 'e4']],
          also: [
            {
              san: 'Nf6',
              text: {
                en: 'If White exchanges, take with the e-pawn, castle and put a rook on the open e-file. The pawns are less pretty. Here we keep them whole.',
                ru: 'Если белые разменяют, берите пешкой e, рокируйтесь и ставьте ладью на открытую вертикаль. Пешки, правда, хуже. Здесь мы их бережём.',
                kk: 'Ақтар айырбастаса, e сарбазымен алып, рокировка жасаңыз да, ашық тік жолға тура қойыңыз. Бірақ сарбаздар бұзылады. Мұнда оларды сақтаймыз.',
              },
            },
            {
              san: 'Nd7',
              text: {
                en: 'Solid, with one trap to know: after Qe2 the other knight must not go to f6, because Nd6 is mate. Your own pieces would be standing around the king.',
                ru: 'Надёжно, но помните ловушку: после Фe2 второму коню нельзя на f6, потому что Кd6 — мат. Короля обступили бы свои же фигуры.',
                kk: 'Сенімді, бірақ бір тұзақты біліңіз: Фe2 жүрісінен кейін екінші атты f6 шаршысына қоюға болмайды, Кd6 — мат. Патшаны өз тастары қоршап тұрар еді.',
              },
            },
          ],
          wrong: [
            {
              san: 'e5',
              text: {
                en: 'The pawn attacks d4, but your king is still at home and the e-file opens in front of him. White’s knight is already out there, and your pieces are not.',
                ru: 'Пешка бьёт на d4, но король дома, и вертикаль e вскрывается прямо перед ним. Белый конь уже в игре, а ваши фигуры нет.',
                kk: 'Сарбаз d4 сарбазына соққы береді, бірақ патша орнында, e тік жолы дәл оның алдында ашылады. Ақ ат ойында, ал сіздің тастарыңыз әлі шыққан жоқ.',
              },
            },
          ],
        },
        {
          san: 'Ng3',
          text: {
            en: 'The knight saves itself and attacks your bishop in return. On g3 it stands a little to the side, and it will be some time before it finds a new post.',
            ru: 'Конь спасся и сам напал на слона. На g3 он стоит чуть в стороне, и хорошее место ему ещё придётся поискать.',
            kk: 'Ат құтылып, енді піліңізге өзі шабуыл жасады. g3 шаршысында ол сәл шетте тұр, жаңа орын тапқанша біраз уақыт кетеді.',
          },
          arrows: [['g3', 'f5']],
        },
        {
          san: 'Bg6',
          lead: {
            en: 'The bishop is attacked. Keep it outside the pawns and on the diagonal that looks at c2.',
            ru: 'Слон под боем. Оставьте его снаружи, на той же диагонали, с которой видно c2.',
            kk: 'Піл шабуыл астында. Оны сарбаздардың сыртында, c2 сарбазы көрінетін диагональда қалдырыңыз.',
          },
          text: {
            en: 'From here it still looks at c2 and guards your kingside. If the knight ever takes it, the h-pawn takes back and opens a file for your rook.',
            ru: 'Отсюда он по-прежнему смотрит на c2 и прикрывает королевский фланг. А если его возьмёт конь, вы возьмёте пешкой h и откроете линию ладье.',
            kk: 'Осыдан ол бұрынғыдай c2 сарбазына қарап, патша қанатын қорғайды. Оны ат алса, h сарбазымен қайтарып, тураға жол ашасыз.',
          },
          arrows: [['g6', 'c2']],
          squares: ['g6'],
          wrong: [
            {
              san: 'Be6',
              text: {
                en: 'Safe for a moment, but in front of the e-pawn: it cannot move, and the bishop from f8 stays at home.',
                ru: 'На миг безопасно, но слон встал перед пешкой e: она не сдвинется, и слон f8 останется дома.',
                kk: 'Уақытша қауіпсіз, бірақ піл e сарбазының алдында тұр: ол жүре алмайды да, f8 пілі орнында қалады.',
              },
            },
            {
              san: 'Bd7',
              text: {
                en: 'All that travelling for nothing: the bishop is back beside its starting square, and White has had two free moves with the knight.',
                ru: 'Путешествие впустую: слон снова у своего исходного поля, а белые даром сделали два хода конём.',
                kk: 'Сапардың пайдасы болмады: піл қайтадан бастапқы орнының қасында, ал ақтар атпен екі жүрісті тегін жасады.',
              },
            },
          ],
        },
        {
          san: 'Nf3',
          text: {
            en: 'The second knight comes out with an eye on e5. From there it would attack your bishop, and you would have to let it be taken.',
            ru: 'Второй конь вышел с прицелом на e5. Оттуда он нападёт на слона, и того пришлось бы отдать.',
            kk: 'Екінші ат e5 шаршысын көздеп шықты. Ол жерден піліңізге шабуыл жасайды, сонда одан айырылуға тура келер еді.',
          },
          arrows: [
            ['f3', 'e5'],
            ['e5', 'g6'],
          ],
        },
        {
          san: 'Nd7',
          lead: {
            en: 'A white knight would like to settle on e5. Bring out a piece that keeps it away.',
            ru: 'Белый конь хотел бы поселиться на e5. Выведите фигуру, которая его туда не пустит.',
            kk: 'Ақ ат e5 шаршысына орналасқысы келеді. Оны жібермейтін тасты шығарыңыз.',
          },
          text: {
            en: 'The knight guards e5 and leaves f6 for its brother. Bring that one out first, and White plays h4 and Ne5, with real trouble for your bishop.',
            ru: 'Конь держит e5 и оставляет поле f6 собрату. Выведите сначала другого — и белые сыграют h4 и Кe5, а слону придётся несладко.',
            kk: 'Ат e5 шаршысын бақылайды және f6 шаршысын серігіне қалдырады. Алдымен екіншісін шығарсаңыз, ақтар h4 пен Кe5 жүріп, піліңізді қиын жағдайға қояр еді.',
          },
          arrows: [['d7', 'e5']],
          squares: ['e5'],
          also: [
            {
              san: 'e6',
              text: {
                en: 'Correct too, for the bishop is already outside. White may answer h4 and Ne5, and you have to know a little more. The knight move keeps that simple.',
                ru: 'Тоже верно, ведь слон уже снаружи. Но белые могут ответить h4 и Кe5, и знать придётся чуть больше. С ходом коня всё проще.',
                kk: 'Бұл да дұрыс, өйткені піл сыртта. Бірақ ақтар h4 пен Кe5 деп жауап бере алады, сонда көбірек білу керек. Ат жүрісі бәрін жеңілдетеді.',
              },
            },
          ],
        },
        {
          san: 'h4',
          text: {
            en: 'Not an attack on your king but a hunt: the threat is h5, and the bishop on g6 has nowhere to go. Never miss this move.',
            ru: 'Это не атака на короля, а охота: грозит h5, и слону g6 некуда деться. Не пропускайте этот ход никогда.',
            kk: 'Бұл — патшаға шабуыл емес, аң аулау: қауіп h5, ал g6 піліне қашатын жер жоқ. Бұл жүрісті ешқашан назардан тыс қалдырмаңыз.',
          },
          arrows: [
            ['h4', 'h5'],
            ['h5', 'g6'],
          ],
        },
        {
          san: 'h6',
          lead: {
            en: 'If the white pawn takes one more step, your bishop is caught. Where could it hide, and what is in the way?',
            ru: 'Ещё шаг белой пешки — и слон пойман. Куда он мог бы спрятаться и что мешает?',
            kk: 'Ақ сарбаз тағы бір қадам жасаса, піл тұтылады. Ол қайда тығыла алады, оған не кедергі?',
          },
          text: {
            en: 'Now the bishop has h7: if h5 comes, it steps back and goes on looking down the diagonal. The pawn on h4 has moved too, and White will think twice before castling short.',
            ru: 'Теперь у слона есть поле h7: на h5 он отойдёт и будет дальше смотреть по диагонали. А белые с пешкой на h4 ещё подумают, рокироваться ли коротко.',
            kk: 'Енді пілге h7 шаршысы бар: h5 жүрсе, сонда шегініп, диагональға қарай береді. Ал h4 сарбазы қозғалған соң, ақтар қысқа рокировка жасарда екі рет ойланады.',
          },
          arrows: [['g6', 'h7']],
          squares: ['h7'],
          wrong: [
            {
              san: 'Ngf6',
              text: {
                en: 'The hunt succeeds: h5, and the bishop has to flee to e4, into the middle of the white pieces. After an exchange there your pieces are in a muddle.',
                ru: 'Охота удалась: h5 — и слону приходится бежать на e4, прямо к белым фигурам. После размена там ваши фигуры стоят вразброд.',
                kk: 'Аң аулау сәтті болды: h5, піл e4 шаршысына, ақ тастардың ортасына қашуға мәжбүр. Ондағы айырбастан кейін тастарыңыз шашырап қалады.',
              },
            },
            {
              san: 'h5',
              text: {
                en: 'The bishop is safe, but the pawn on h5 needs protection for the rest of the game, and g5 belongs to the white pieces for ever.',
                ru: 'Слон спасён, но пешку h5 придётся стеречь до конца партии, а поле g5 навсегда досталось белым фигурам.',
                kk: 'Піл аман, бірақ h5 сарбазын партия соңына дейін күзету керек, ал g5 шаршысы біржола ақ тастардікі болады.',
              },
            },
          ],
        },
        {
          san: 'Bd3',
          text: {
            en: 'White offers to exchange. Your bishop on g6 is Black’s best piece and White wants it gone. For you the exchange is no loss: you have less room and need fewer pieces.',
            ru: 'Белые предлагают размен: слон g6 — ваша лучшая фигура, и он им мешает. Вам этот размен не в убыток: места у вас меньше, и лишние фигуры ни к чему.',
            kk: 'Ақтар айырбас ұсынады: g6 пілі — ең жақсы тасыңыз, ол оларға кедергі. Сізге бұл айырбастың зияны жоқ: орныңыз тар, артық тас керек емес.',
          },
          arrows: [['d3', 'g6']],
        },
        {
          san: 'Bxd3',
          lead: {
            en: 'Two bishops look at each other. Who should take first? Think of what the f-pawn would have to do if White did.',
            ru: 'Два слона смотрят друг на друга. Кому брать первым? Подумайте, что пришлось бы делать пешке f, если возьмут белые.',
            kk: 'Екі піл бір-біріне қарап тұр. Кім бірінші алуы керек? Ақтар алса, f сарбазыңызға не істеуге тура келетінін ойлаңыз.',
          },
          text: {
            en: 'You take first. If White took on g6, your f-pawn would have to take back, for the h-pawn has left; the wall in front of your king would have a hole at e6.',
            ru: 'Берите первым. Если на g6 возьмут белые, отвечать придётся пешкой f: пешка h ушла. И в стене перед королём появится дыра на e6.',
            kk: 'Бірінші сіз алыңыз. g6 шаршысында ақтар алса, f сарбазымен қайтаруға тура келеді, өйткені h сарбазы кетіп қалған. Сонда қорғаныңызда e6 тұсынан тесік ашылар еді.',
          },
          arrows: [['d1', 'd3']],
          wrong: [
            {
              san: 'e6',
              text: {
                en: 'White takes on g6, and only the f-pawn can take back. Now e6 and g6 are weak, and the white queen comes to d3 to look at both.',
                ru: 'Белые возьмут на g6, и ответить можно только пешкой f. Пешки e6 и g6 слабы, а белый ферзь с d3 посмотрит на обе.',
                kk: 'Ақтар g6 шаршысында алады, оны тек f сарбазымен қайтаруға болады. e6 мен g6 сарбаздары әлсірейді, ал ақ уәзір d3 шаршысынан екеуіне де қарайды.',
              },
            },
          ],
        },
        {
          san: 'Qxd3',
          text: {
            en: 'The queen has come out a little early, but nobody can chase her at the moment. White is ready to castle on either side.',
            ru: 'Ферзь вышел рановато, но прогнать его пока некому. Белые готовы рокироваться в любую сторону.',
            kk: 'Уәзір ертерек шықты, бірақ оны әзірге ешкім қуа алмайды. Ақтар екі жаққа да рокировка жасай алады.',
          },
          arrows: [['d3', 'f5']],
          squares: ['d3'],
        },
        {
          san: 'e6',
          lead: {
            en: 'The light-squared bishop is gone, so it cannot be locked in any more. Which pawn move finishes the wall?',
            ru: 'Белопольного слона уже нет, и запереть его невозможно. Какой ход пешкой достроит стену?',
            kk: 'Ақ шаршылы піл кетті, оны қамау енді мүмкін емес. Сарбаздың қай жүрісі қорғанды аяқтайды?',
          },
          text: {
            en: 'Here the pawn does everything right: it closes d5 and f5 and opens the way for the other bishop. Three moves ago it would have been a mistake, because it would have pulled the door shut.',
            ru: 'Вот теперь этот ход хорош во всём: он закрывает d5 и f5 и выпускает второго слона. Несколькими ходами раньше он захлопнул бы дверь перед первым.',
            kk: 'Енді бұл жүріс жан-жақты жақсы: d5 пен f5 шаршыларын жауып, екінші пілге жол ашады. Бірнеше жүріс бұрын ол бірінші пілдің есігін тарс жабар еді.',
          },
          arrows: [['f8', 'd6']],
          squares: ['e6', 'c6'],
          also: [
            {
              san: 'Ngf6',
              text: {
                en: 'Also fine, since both moves are needed. The pawn first is easier to remember: bishop out, then the wall, then the knights.',
                ru: 'Тоже хорошо, нужны оба хода. Но сначала пешкой легче запомнить: слон наружу, потом стена, потом кони.',
                kk: 'Бұл да жақсы, екі жүріс те керек. Бірақ алдымен сарбаз десеңіз, есте сақтау оңай: піл сыртқа, содан кейін қорған, содан кейін аттар.',
              },
            },
          ],
          wrong: [
            {
              san: 'e5',
              text: {
                en: 'White takes, and you cannot take back: when your knight leaves d7, White exchanges queens on d8 and then takes that knight on e5.',
                ru: 'Белые возьмут, а назад взять нельзя: уйдёт конь с d7 — белые разменяют ферзей на d8 и заберут этого коня на e5.',
                kk: 'Ақтар алады, ал қайтарып алуға болмайды: ат d7 шаршысынан кетсе, ақтар d8 шаршысында уәзірлерді айырбастап, e5 шаршысындағы сол атты алады.',
              },
            },
          ],
        },
        {
          san: 'O-O',
          text: {
            en: 'White castles short in spite of the pawn on h4. That pawn will be missed there one day; for the moment there is nothing to attack it with.',
            ru: 'Белые рокировались коротко, хотя пешка уже на h4. Когда-нибудь её там не хватит, но пока напасть на неё нечем.',
            kk: 'h4 сарбазына қарамай, ақтар қысқа рокировка жасады. Бір күні ол сарбаз қорғаныста жетіспейді, ал әзірге оған шабуыл жасайтын ештеңе жоқ.',
          },
          squares: ['g1', 'h4'],
        },
        {
          san: 'Ngf6',
          lead: {
            en: 'One knight waits on d7. Where does the other one belong, now that no bishop can be trapped any more?',
            ru: 'Один конь ждёт на d7. А где место второму, раз ловить больше некого?',
            kk: 'Бір ат d7 шаршысында күтіп тұр. Енді ұсталатын піл жоқ, екінші аттың орны қайда?',
          },
          text: {
            en: 'It takes e4 and g4 from the white pieces and may jump to d5, where no white pawn bothers it before c4. One bishop move more, and you castle.',
            ru: 'Он отнял у белых фигур e4 и g4 и может прыгнуть на d5, а прогнать его оттуда можно только ходом c4. Ещё ход слоном — и рокировка.',
            kk: 'Ол ақ тастардан e4 пен g4 шаршыларын тартып алды және d5 шаршысына секіре алады, одан оны тек c4 жүрісі қуады. Пілдің тағы бір жүрісі, содан кейін рокировка.',
          },
          arrows: [
            ['f6', 'e4'],
            ['f6', 'd5'],
            ['f8', 'e7'],
          ],
          wrong: [
            {
              san: 'c5',
              text: {
                en: 'The right blow, but two moves too soon: White plays d5, and the lines open while your king still stands on e8. Castle first.',
                ru: 'Удар верный, но рано: белые ответят d5, и линии вскроются, пока король ещё на e8. Сначала рокировка.',
                kk: 'Соққы дұрыс, бірақ ерте: ақтар d5 деп жауап береді, патшаңыз e8 шаршысында тұрғанда жолдар ашылады. Алдымен рокировка.',
              },
            },
          ],
        },
      ],
      end: {
        text: {
          en: 'You have solved Black’s two old problems: the bishop is not locked in, and nothing is weak. Bishop to e7, castle, then c5. If a white knight comes to e5, exchange it: every exchange makes your narrow position easier. Level game, and White has to prove something.',
          ru: 'Две старые беды чёрных решены: слон не заперт, и слабостей нет. Слона на e7, рокировка, потом c5. Придёт белый конь на e5 — меняйте его: с каждым разменом в тесной позиции легче дышать. Игра равная, и доказывать что-то должны белые.',
          kk: 'Қаралардың екі ескі қиындығы шешілді: піл қамалған жоқ, осал жер де жоқ. Піл e7 шаршысына, рокировка, содан кейін c5. Ақ ат e5 шаршысына келсе, айырбастаңыз: әр айырбас тар позицияңызды жеңілдетеді. Ойын тең, бірдеңе дәлелдеу — ақтардың міндеті.',
        },
        arrows: [
          ['f8', 'e7'],
          ['e8', 'g8'],
          ['c6', 'c5'],
          ['f6', 'd5'],
        ],
      },
    },
    {
      id: 'advance',
      kind: 'line',
      title: {
        en: 'White pushes past: 3. e5',
        ru: 'Белые проходят мимо: 3. e5',
        kk: 'Ақтар алға өтеді: 3. e5',
      },
      about: {
        en: 'White closes the centre and takes room. This is what you will meet most often. Your bishop comes out before the door shuts, and then you attack the pawn on d4: when it shakes, the one on e5 shakes too.',
        ru: 'Белые закрывают центр и берут пространство. Это вы будете встречать чаще всего. Слон успевает выйти, пока дверь открыта, а потом вы нападаете на d4: зашатается она — зашатается и e5.',
        kk: 'Ақтар орталықты жауып, кеңістік алады. Бұл жиі кездеседі. Есік жабылғанша піліңіз шығып үлгереді, содан кейін d4 сарбазына шабуыл жасайсыз: ол шайқалса, e5 те шайқалады.',
      },
      from: { line: 'main', move: '2... d5' },
      moves: [
        {
          san: 'e5',
          text: {
            en: 'The pawn takes f6 from your knight. In return it leaves the fight for d5, and White has a chain of two pawns: it rests on d4.',
            ru: 'Пешка отняла поле f6 у вашего коня. Зато спор за d5 окончен, а у белых теперь цепь из двух пешек, и держится она на d4.',
            kk: 'Сарбаз f6 шаршысын атыңыздан тартып алды. Есесіне d5 үшін талас бітті, ақтарда екі сарбаздан тізбек пайда болды, ол d4 сарбазына сүйенеді.',
          },
          arrows: [
            ['e5', 'f6'],
            ['e5', 'd6'],
            ['d4', 'e5'],
          ],
        },
        {
          san: 'Bf5',
          lead: {
            en: 'The centre is closed, and soon you will need e6. Who has to be out before that?',
            ru: 'Центр закрыт, и скоро понадобится ход e6. Кто должен успеть выйти до него?',
            kk: 'Орталық жабылды, жақында e6 жүрісі керек болады. Оған дейін кім шығып үлгеруі тиіс?',
          },
          text: {
            en: 'This is why you chose c6 and not e6 on the first move. On f5 the bishop looks far into White’s camp; behind a pawn on e6 it would be the worst piece on the board. One warning: h4 is answered with h5, or two pawns will catch it.',
            ru: 'Вот ради чего первым ходом было c6, а не e6. С f5 слон далеко смотрит в белый лагерь, а за пешкой e6 он был бы худшей фигурой на доске. Одно предупреждение: на h4 отвечайте h5, иначе две пешки его поймают.',
            kk: 'Бірінші жүрісте e6 емес, c6 жүргеніңіз осы үшін. f5 шаршысынан піл алысты көреді, ал e6 сарбазының артында ол ең нашар тас болар еді. Ескерту: h4 жүрсе, h5 деп жауап беріңіз, әйтпесе екі сарбаз оны ұстайды.',
          },
          arrows: [['f5', 'b1']],
          squares: ['f5'],
          also: [
            {
              san: 'c5',
              text: {
                en: 'A good move as well: you hit the base of the chain before anything else. The game is sharper, and White may keep the extra pawn for a while.',
                ru: 'Вы сразу бьёте по основанию цепи. Игра острее, и лишнюю пешку белые могут какое-то время держать.',
                kk: 'Тізбектің негізіне бірден соққы бересіз. Ойын өткірірек, ақтар артық сарбазды біраз уақыт ұстап тұруы мүмкін.',
              },
            },
            {
              san: 'e6',
              text: {
                en: 'Playable, but it is a French Defence in which you have lost a move: the pawn needs two steps to reach c5, and the bishop on c8 is shut in.',
                ru: 'Играть можно, но это французская защита без одного хода: до c5 пешка пойдёт в два приёма, а слон c8 заперт.',
                kk: 'Ойнауға болады, бірақ бұл — бір жүрісі жоғалған француз қорғанысы: сарбаз c5 шаршысына екі рет жүріп жетеді, ал c8 пілі қамаулы.',
              },
            },
          ],
          wrong: [
            {
              san: 'f6',
              text: {
                en: 'It attacks e5 from the front, where White is strongest, and opens the diagonal h5–e8 to your own king.',
                ru: 'Удар по e5 в лоб, где белые крепче всего, да ещё открыта диагональ h5–e8 к собственному королю.',
                kk: 'e5 сарбазына ақтардың ең мықты жерінен шабуыл жасайсыз, оның үстіне өз патшаңызға апаратын h5–e8 диагоналін ашасыз.',
              },
            },
          ],
        },
        {
          san: 'Bd3',
          text: {
            en: 'The most common reaction: White wants your active bishop off the board. But look at the pawns on d4 and e5. They stand on dark squares, so this light-squared bishop was White’s good one.',
            ru: 'Самый частый ответ: белые хотят убрать активного слона. Но взгляните на пешки d4 и e5: они на чёрных полях, а значит, этот белопольный слон был у белых хорошим.',
            kk: 'Ең жиі жауап: ақтар белсенді піліңізді тақтадан алып тастағысы келеді. Бірақ d4 пен e5 сарбаздарына қараңыз: олар қара шаршыларда, демек, бұл ақ шаршылы піл ақтардың жақсы пілі еді.',
          },
          arrows: [['d3', 'f5']],
        },
        {
          san: 'Bxd3',
          lead: {
            en: 'Your bishop is attacked. Is this exchange good for you? Look at the colour of the squares on which White’s pawns stand.',
            ru: 'Слон под боем. Выгоден ли вам размен? Посмотрите, на полях какого цвета стоят белые пешки.',
            kk: 'Піл шабуыл астында. Айырбас сізге тиімді ме? Ақ сарбаздар қандай түсті шаршыларда тұрғанын қараңыз.',
          },
          text: {
            en: 'Yes, gladly. White is left with the bishop from c1, and its own pawns stand in its way. In the French Black dreams of this exchange; here you get it on the fourth move.',
            ru: 'Да, с удовольствием. У белых остался слон c1, а ему мешают свои же пешки. Во французской чёрные о таком размене мечтают, а вам он достался на четвёртом ходу.',
            kk: 'Әрине, қуана келісіңіз. Ақтарда c1 пілі қалды, ал оған өз сарбаздары кедергі. Француз қорғанысында қаралар мұндай айырбасты армандайды, сізге ол төртінші жүрісте-ақ бұйырды.',
          },
          arrows: [['d1', 'd3']],
          squares: ['d4', 'e5'],
          wrong: [
            {
              san: 'Bg6',
              text: {
                en: 'Polite, and wrong: White has the push e6. If you take, your pawns on the e-file block each other and the bishop on f8 cannot come out.',
                ru: 'Вежливо, но неверно: у белых есть удар e6. Возьмёте — и ваши пешки на вертикали e мешают друг другу, а слону f8 не выйти.',
                kk: 'Сыпайы, бірақ қате: ақтарда e6 соққысы бар. Алсаңыз, e тік жолындағы сарбаздарыңыз бір-біріне бөгет болып, f8 пілі шыға алмайды.',
              },
            },
            {
              san: 'e6',
              text: {
                en: 'White takes on f5, and you have to take with the e-pawn: two pawns on the f-file and a weak one on d5, which only pieces can protect.',
                ru: 'Белые возьмут на f5, и брать придётся пешкой e: на вертикали f две пешки, а d5 ослабла.',
                kk: 'Ақтар f5 шаршысында алады, e сарбазымен қайтаруға тура келеді: f тік жолында екі сарбаз қалып, d5 әлсірейді.',
              },
            },
          ],
        },
        {
          san: 'Qxd3',
          text: {
            en: 'The queen takes back and stands actively. She looks at b5 and at your kingside, so do not leave loose pieces about.',
            ru: 'Ферзь взял назад и встал активно. Он смотрит на b5 и на ваш королевский фланг, так что незащищённых фигур не оставляйте.',
            kk: 'Уәзір қайтарып алып, белсенді орынға тұрды. Ол b5 шаршысына да, патша қанатыңызға да қарайды, сондықтан қорғаусыз тас қалдырмаңыз.',
          },
          arrows: [
            ['d3', 'b5'],
            ['d3', 'g3'],
          ],
        },
        {
          san: 'e6',
          lead: {
            en: 'White’s e-pawn would like to go one step further. Stop it, and build a chain of your own with the same move.',
            ru: 'Белая пешка e не прочь шагнуть ещё дальше. Остановите её и заодно постройте собственную цепь.',
            kk: 'Ақтардың e сарбазы тағы бір қадам жасағысы келеді. Оны тоқтатып, өз тізбегіңізді де құрыңыз.',
          },
          text: {
            en: 'The door shuts, and nobody is left behind it. Your pawns are on light squares, and the bishop you still have moves on dark ones: they will never be in each other’s way.',
            ru: 'Дверь закрылась, и за ней никто не остался. Ваши пешки на белых полях, а оставшийся слон чернопольный: мешать друг другу они не будут.',
            kk: 'Есік жабылды, артында ешкім қалған жоқ. Сарбаздарыңыз ақ шаршыларда, ал қалған піліңіз қара шаршылы: олар бір-біріне ешқашан кедергі болмайды.',
          },
          arrows: [
            ['e6', 'd5'],
            ['e6', 'f5'],
          ],
          squares: ['e6'],
          wrong: [
            {
              san: 'Nd7',
              text: {
                en: 'It invites e6. After fxe6 your pawns on the e-file stand one behind the other, and it takes a long time to get the kingside out.',
                ru: 'Это приглашение на e6. После f:e6 пешки на вертикали e стоят одна за другой, и королевский фланг выйдет не скоро.',
                kk: 'Бұл — e6 жүрісіне шақыру. f:e6 деп алсаңыз, e тік жолында сарбаздар бірінің артында бірі тұрып, патша қанатының тастары көпке дейін шыға алмайды.',
              },
            },
          ],
        },
        {
          san: 'Nf3',
          text: {
            en: 'The knight supports both links of the chain. White will castle next and hopes that you will sit still.',
            ru: 'Конь поддержал оба звена цепи. Дальше белые рокируются и надеются, что вы будете просто стоять.',
            kk: 'Ат тізбектің екі буынын да қолдады. Енді ақтар рокировка жасап, сіз қимылсыз отырасыз деп үміттенеді.',
          },
          arrows: [
            ['f3', 'd4'],
            ['f3', 'e5'],
          ],
        },
        {
          san: 'c5',
          lead: {
            en: 'A chain is attacked where it begins. Which of your pawns can reach White’s foundation?',
            ru: 'Цепь бьют там, где она начинается. Какая ваша пешка достанет до её основания?',
            kk: 'Тізбекке басталған жерінен соққы беріледі. Қай сарбазыңыз оның негізіне жетеді?',
          },
          text: {
            en: 'The same pawn moves a second time, and it is worth it: d4 holds up e5. Leave the chain in peace, and White calmly brings everything to the kingside, where there is more room.',
            ru: 'Пешка ходит второй раз, но дело того стоит: на d4 держится e5. Оставьте цепь в покое — и белые не спеша поведут всё на королевский фланг, где им просторнее.',
            kk: 'Сарбаз екінші рет жүрді, бірақ бұған тұрады: e5 сарбазы d4 сарбазына сүйенеді. Тізбекті тыныш қалдырсаңыз, ақтар асықпай барлық тасын кеңірек патша қанатына жинайды.',
          },
          arrows: [['c5', 'd4']],
          squares: ['d4'],
          also: [
            {
              san: 'Ne7',
              text: {
                en: 'The knight is on its way to f5. The blow at d4 comes later then. Here we strike first, while White has not castled.',
                ru: 'Конь идёт на f5, а удар по d4 будет позже. Здесь бьём сразу, пока белые не рокировались.',
                kk: 'Ат f5 шаршысына бара жатыр, ал d4 сарбазына соққы кейін болады. Мұнда ақтар рокировка жасағанша бірден соққы береміз.',
              },
            },
          ],
          wrong: [
            {
              san: 'Bb4+',
              text: {
                en: 'The check hits nothing: c3, and White has strengthened d4 with a gain of time, while your bishop has to go back.',
                ru: 'Шах в пустоту: белые ответят c3, с темпом укрепят d4, а слону придётся возвращаться.',
                kk: 'Бос кеткен шах: ақтар c3 жүріп, d4 сарбазын шабуылмен нығайтады, ал піл кері қайтуға мәжбүр.',
              },
            },
          ],
        },
        {
          san: 'c3',
          text: {
            en: 'White props up the base. Now the knight from b1 has lost c3, and that is the first small success of your blow.',
            ru: 'Белые подпёрли основание. Зато конь b1 лишился поля c3 — первая маленькая победа вашего удара.',
            kk: 'Ақтар негізін тіреді. Есесіне b1 шаршысындағы ат c3 шаршысынан айырылды: соққыңыздың алғашқы кішкентай жеңісі.',
          },
          arrows: [['c3', 'd4']],
          squares: ['c3'],
        },
        {
          san: 'Nc6',
          lead: {
            en: 'One attacker is not enough against a protected pawn. Bring the next one.',
            ru: 'Против защищённой пешки одного нападающего мало. Подведите следующего.',
            kk: 'Қорғалған сарбазға бір шабуылшы аз. Келесісін алып келіңіз.',
          },
          text: {
            en: 'Pawn and knight look at d4 together, and c6 is free for the knight because the pawn has moved on. White needs the knight on f3 there and cannot send it to attack.',
            ru: 'Пешка и конь вместе смотрят на d4, а поле c6 освободилось, потому что пешка ушла дальше. Коню f3 придётся стеречь d4, и в атаку он уже не пойдёт.',
            kk: 'Сарбаз бен ат d4 сарбазына бірге қарайды, сарбаз кеткен соң c6 шаршысы атқа босады. f3 шаршысындағы ат d4 сарбазын күзетуге мәжбүр, шабуылға бара алмайды.',
          },
          arrows: [
            ['c6', 'd4'],
            ['c5', 'd4'],
          ],
          squares: ['d4'],
          also: [
            {
              san: 'c4',
              text: {
                en: 'The queen has to move and you gain room with b5. But nobody attacks d4 any more, and White can turn to your king in peace. This line keeps the pressure.',
                ru: 'Ферзю уходить, а вы займёте место ходом b5. Но на d4 больше никто не давит, и белые спокойно займутся вашим королём. Здесь давление сохраняют.',
                kk: 'Уәзір кетеді, b5 жүріп, кеңістік аласыз. Бірақ d4 сарбазына қысым жоғалады, ақтар алаңсыз патшаңызбен айналысады. Мұнда қысымды сақтаймыз.',
              },
            },
          ],
        },
        {
          san: 'O-O',
          text: {
            en: 'The king is safe, and now White really threatens something: to take on c5 and hold the pawn with b4.',
            ru: 'Король в безопасности, и теперь появилась настоящая угроза: взять на c5 и удержать пешку ходом b4.',
            kk: 'Патша қауіпсіз, енді шын қауіп пайда болды: c5 сарбазын алып, оны b4 жүрісімен ұстап қалу.',
          },
          arrows: [['d4', 'c5']],
          squares: ['g1'],
        },
        {
          san: 'cxd4',
          lead: {
            en: 'White thinks of taking on c5 and keeping the pawn. Settle the matter first.',
            ru: 'Белые подумывают взять на c5 и не отдать пешку. Решите этот вопрос первым.',
            kk: 'Ақтар c5 сарбазын алып, қайтармауды ойлап отыр. Бұл мәселені өзіңіз бірінші шешіңіз.',
          },
          text: {
            en: 'Exchange before bringing the other knight out. Then White has one pawn on d4 with no pawn left beside it to protect it: a target for the rest of the game.',
            ru: 'Разменяйте, прежде чем выводить второго коня. Тогда на d4 останется пешка, которую другим пешкам не защитить: цель до конца партии.',
            kk: 'Екінші атты шығармас бұрын айырбастаңыз. Сонда d4 сарбазын басқа сарбаздар қорғай алмайды: ол партия соңына дейін нысана болады.',
          },
          arrows: [['c3', 'd4']],
          squares: ['d4'],
          wrong: [
            {
              san: 'f6',
              text: {
                en: 'You open lines in front of your own king, who has not moved yet. The pawn on e6 loses its neighbour and becomes weak.',
                ru: 'Вы вскрываете линии перед собственным королём, который ещё не ушёл. Пешка e6 остаётся без соседки и слабеет.',
                kk: 'Әлі кетпеген өз патшаңыздың алдында жол ашасыз. e6 сарбазы көршісінен айырылып, әлсірейді.',
              },
            },
          ],
        },
        {
          san: 'cxd4',
          text: {
            en: 'Now d4 can only be guarded by pieces. Count them: knight and queen. You have one attacker there and will soon have more.',
            ru: 'Теперь d4 стерегут одни фигуры. Посчитайте: конь и ферзь. У вас там пока один нападающий, но скоро будет больше.',
            kk: 'Енді d4 сарбазын тек тастар қорғайды. Санаңыз: ат пен уәзір. Сізде онда әзірге бір шабуылшы бар, жақында көбейеді.',
          },
          arrows: [['d4', 'e5']],
          squares: ['d4'],
        },
        {
          san: 'Nge7',
          lead: {
            en: 'The square f5 is empty and looks at d4. Which piece can get there in two moves?',
            ru: 'Поле f5 свободно, и с него видно d4. Какая фигура попадёт туда за два хода?',
            kk: 'f5 шаршысы бос, одан d4 сарбазы көрінеді. Қай тас сонда екі жүрісте жетеді?',
          },
          text: {
            en: 'From e7 the knight goes to f5 and becomes the second attacker of d4. By way of h6 the white bishop would take it and break up the pawns in front of your king.',
            ru: 'С e7 конь пойдёт на f5 и станет вторым нападающим на d4. А через h6 нельзя: белый слон возьмёт его и разобьёт пешки, за которыми хочет жить ваш король.',
            kk: 'Ат e7 шаршысынан f5 шаршысына барып, d4 сарбазының екінші шабуылшысы болады. h6 арқылы баруға болмайды: ақ піл оны алып, патшаңызға керек сарбаздарды бұзады.',
          },
          arrows: [
            ['e7', 'f5'],
            ['f5', 'd4'],
          ],
          wrong: [
            {
              san: 'Nh6',
              text: {
                en: 'The bishop from c1 takes the knight. White’s bad bishop is gone, and your pawns stand on h7 and h6, one in front of the other.',
                ru: 'Слон с c1 возьмёт коня. Белые избавятся от плохого слона, а у вас останутся пешки h7 и h6, одна перед другой.',
                kk: 'c1 пілі атты алады. Ақтар нашар пілінен құтылады, ал сізде h7 мен h6 сарбаздары бірінің алдында бірі қалады.',
              },
            },
          ],
        },
        {
          san: 'Nc3',
          text: {
            en: 'White develops and looks at b5: from there the knight could jump to d6. Keep an eye on that square, your dark-squared bishop guards it.',
            ru: 'Белые развиваются и поглядывают на b5: оттуда конь мог бы прыгнуть на d6. Следите за этим полем, его держит ваш чернопольный слон.',
            kk: 'Ақтар тас өрістетіп, b5 шаршысына көз салады: одан ат d6 шаршысына секіре алар еді. Сол шаршыны қадағалаңыз, оны қара шаршылы піліңіз қорғап тұр.',
          },
          arrows: [
            ['c3', 'd5'],
            ['c3', 'b5'],
          ],
        },
        {
          san: 'Nf5',
          lead: {
            en: 'Carry out the plan you made a move ago: a second attacker against d4.',
            ru: 'Доведите до конца то, что задумали ход назад: второй нападающий на d4.',
            kk: 'Бір жүріс бұрын ойлағаныңызды аяқтаңыз: d4 сарбазына екінші шабуылшы.',
          },
          text: {
            en: 'Two knights against d4, and no white pawn can drive this one away unless g4 weakens the white king. The bishop on f8 is free as well, and castling is near.',
            ru: 'Два коня против d4, и прогнать этого можно только ходом g4, который ослабит белого короля. К тому же освободился слон f8, и до рокировки недалеко.',
            kk: 'd4 сарбазына қарсы екі ат тұр, бұл атты тек g4 қуа алады, ал ол ақ патшаны әлсіретеді. f8 пілі де босады, рокировкаға аз қалды.',
          },
          arrows: [
            ['f5', 'd4'],
            ['c6', 'd4'],
            ['f8', 'e7'],
          ],
        },
      ],
      end: {
        text: {
          en: 'Two knights already look at d4, and the queen on b6 will be the third. White has to defend it all the time and gets no attack going. Bishop to e7, castle, a rook to c8. If g4 chases the knight, count before you take on d4, or simply go back.',
          ru: 'На d4 смотрят уже два коня, третьим будет ферзь с b6. Белым придётся всё время защищаться, и на атаку сил не останется. Слон на e7, рокировка, ладья на c8. Если коня погонят ходом g4, считайте, прежде чем брать на d4, или спокойно отходите.',
          kk: 'd4 сарбазына екі ат қарап тұр, үшіншісі b6 шаршысындағы уәзір болады. Ақтар үнемі қорғануға мәжбүр, шабуылға күші қалмайды. Піл e7, тура c8 шаршысына, рокировка. Атты g4 жүрісі қуса, d4 шаршысында алмас бұрын санаңыз немесе алаңсыз шегініңіз.',
        },
        arrows: [
          ['f8', 'e7'],
          ['d8', 'b6'],
          ['b6', 'd4'],
          ['e8', 'g8'],
        ],
      },
    },
    {
      id: 'exchange',
      kind: 'line',
      title: { en: 'The exchange: 3. exd5', ru: 'Размен: 3. e:d5', kk: 'Айырбас: 3. e:d5' },
      about: {
        en: 'White takes on d5 and hopes for a quiet life. It is the easiest line for Black: your knight gets its square c6 back, and the bishop goes to g4, where it bothers the defender of d4.',
        ru: 'Белые берут на d5 и надеются на тихую жизнь. Для чёрных это самый простой вариант: коню возвращается поле c6, а слон идёт на g4 и тревожит защитника d4.',
        kk: 'Ақтар d5 сарбазын алып, тыныш ойын күтеді. Қараларға ең оңай нұсқа осы: атқа c6 шаршысы қайтарылады, ал піл g4 шаршысына шығып, d4 сарбазының қорғаушысын мазалайды.',
      },
      from: { line: 'main', move: '2... d5' },
      moves: [
        {
          san: 'exd5',
          text: {
            en: 'White ends the argument in the centre at once. That is no mistake, but the pawn on e4, White’s pride, is gone, and every black piece now has air.',
            ru: 'Белые сразу закончили спор в центре. Это не ошибка, но гордой пешки e4 больше нет, и всем чёрным фигурам стало просторно.',
            kk: 'Ақтар орталықтағы дауды бірден аяқтады. Бұл қате емес, бірақ мықты e4 сарбазы жоқ, қара тастардың бәріне орын ашылды.',
          },
          squares: ['e5', 'd5'],
        },
        {
          san: 'cxd5',
          lead: {
            en: 'You prepared for this capture on the first move. Take back as you planned.',
            ru: 'К этому взятию вы готовились с первого хода. Берите, как задумали.',
            kk: 'Бұл алуға бірінші жүрістен дайындалдыңыз. Ойлағаныңыздай қайтарып алыңыз.',
          },
          text: {
            en: 'There it is, the reward for c6: a pawn stands on d5, and the queen stays at home. The c-file is half open for your rook, and the knight can use c6 again.',
            ru: 'Вот и награда за c6: на d5 стоит пешка, а ферзь остался дома. Вертикаль c полуоткрыта для ладьи, и конь снова может пойти на c6.',
            kk: 'c6 жүрісінің сыйы осы: d5 шаршысында сарбаз тұр, уәзір үйінде қалды. c тік жолы тураңызға жартылай ашық, ат c6 шаршысына қайта шыға алады.',
          },
          arrows: [
            ['c6', 'd5'],
            ['b8', 'c6'],
          ],
          wrong: [
            {
              san: 'Qxd5',
              text: {
                en: 'Then why c6? The queen is out early and will be chased by a knight or by c4, and your own pawn takes c6 from the knight.',
                ru: 'Зачем тогда было c6? Ферзь вышел рано, его погонит конь или ход c4, а поле c6 у вашего коня занято своей же пешкой.',
                kk: 'Онда c6 не үшін керек еді? Уәзір ерте шықты, оны ат не c4 жүрісі қуады, ал атыңыздың c6 шаршысында өз сарбазыңыз тұр.',
              },
            },
          ],
        },
        {
          san: 'Nf3',
          text: {
            en: 'White brings the knight out and protects d4. It would like to land on e5 later. But on f3 it can be pinned, and you have just the piece for that.',
            ru: 'Конь вышел и защитил d4, а позже захочет на e5. Но на f3 его можно связать, и нужная фигура у вас есть.',
            kk: 'Ат шығып, d4 сарбазын қорғады, кейін e5 шаршысына барғысы келеді. Бірақ f3 шаршысында оны байлауға болады, сізде соған лайық тас бар.',
          },
          arrows: [
            ['f3', 'e5'],
            ['f3', 'd4'],
          ],
        },
        {
          san: 'Nc6',
          lead: {
            en: 'A square has just become free for one of your knights. From there it sees d4 and e5.',
            ru: 'Для одного из ваших коней только что освободилось поле, с которого видно d4 и e5.',
            kk: 'Аттарыңыздың біріне жаңа ғана шаршы босады. Одан d4 те, e5 те көрінеді.',
          },
          text: {
            en: 'The knight takes its natural place, watches e5 and makes White think about d4. Usually c6 costs the knight this square; the exchange has given it back.',
            ru: 'Конь встал на своё законное место, следит за e5 и заставляет белых помнить о d4. Обычно ход c6 лишает его этого поля, а размен вернул.',
            kk: 'Ат өзінің табиғи орнына тұрды, e5 шаршысын бақылап, ақтарға d4 сарбазын ұмыттырмайды. Әдетте c6 жүрісі бұл шаршыны алып қояды, айырбас оны қайтарды.',
          },
          arrows: [
            ['c6', 'd4'],
            ['c6', 'e5'],
          ],
          also: [
            {
              san: 'Bg4',
              text: {
                en: 'At once is fine, too, and the knight follows. The order of the line has one small plus: with a knight on c6 the pin already threatens something.',
                ru: 'Можно и сразу, а конь следом. В порядке этого варианта есть маленький плюс: когда конь на c6, связка уже чем-то грозит.',
                kk: 'Бірден де болады, ат кейін шығады. Осы нұсқаның шағын артықшылығы бар: ат c6 шаршысында тұрса, байлам бірден қауіп төндіреді.',
              },
            },
          ],
        },
        {
          san: 'Bd3',
          text: {
            en: 'The bishop takes f5 from yours and looks at h7. But White has forgotten something: d4 is attacked by your knight, and only the knight on f3 defends it, for the bishop now blocks the queen.',
            ru: 'Слон отнял у вашего поле f5 и смотрит на h7. Но кое-что белые забыли: d4 под боем у коня, а держит её один конь f3, ведь ферзю дорогу закрыл слон.',
            kk: 'Піл f5 шаршысын піліңізден тартып алып, h7 сарбазына қарайды. Бірақ ақтар бір нәрсені ұмытты: d4 сарбазына атыңыз шабуыл жасап тұр, оны жалғыз f3 шаршысындағы ат қорғайды, уәзірдің жолын піл жапты.',
          },
          arrows: [
            ['d3', 'h7'],
            ['d3', 'f5'],
          ],
        },
        {
          san: 'Bg4',
          lead: {
            en: 'The knight on f3 is alone in guarding d4. Make its life difficult.',
            ru: 'Конь f3 один стережёт d4. Осложните ему жизнь.',
            kk: 'd4 сарбазын f3 шаршысындағы ат жалғыз күзетіп тұр. Оның жағдайын қиындатыңыз.',
          },
          text: {
            en: 'There is a threat: take the knight, and then your own knight takes d4 for nothing. White has to spend a move on c3. And your bishop is outside before e6, as always in this opening.',
            ru: 'Есть угроза: взять коня, а потом конём даром взять на d4. Белым нужен ход c3. И слон, как всегда в этом дебюте, вышел раньше, чем пешка встала на e6.',
            kk: 'Қауіп бар: атты алып, содан кейін атпен d4 сарбазын тегін алу. Ақтар c3 жүрісін жұмсауға мәжбүр. Бұл дебюттегі әдетше, піл e6 жүрісінен бұрын сыртқа шықты.',
          },
          arrows: [
            ['g4', 'f3'],
            ['f3', 'd4'],
            ['c6', 'd4'],
          ],
          also: [
            {
              san: 'Nf6',
              text: {
                en: 'A natural move and a good one. But it threatens nothing, and White gets time for h3, after which your bishop has no good square left.',
                ru: 'Ход естественный и хороший. Только он ничем не грозит, и белые успеют сыграть h3, а тогда слону уже не найти удобного поля.',
                kk: 'Табиғи әрі жақсы жүріс. Бірақ ол қауіп төндірмейді, ақтар h3 жүріп үлгереді, сонда пілге қолайлы шаршы қалмайды.',
              },
            },
          ],
          wrong: [
            {
              san: 'g6',
              text: {
                en: 'There is no need for a second home for the bishop on f8: its diagonal to d6 is open. You only weaken f6 and h6 and leave White in peace.',
                ru: 'Слону f8 второй выход не нужен: диагональ до d6 и так откроется ходом e6. Вы лишь ослабляете f6 и h6, а белых не тревожите.',
                kk: 'f8 піліне екінші есіктің керегі жоқ: e6 жүрсеңіз, d6 шаршысына жол ашылады. Тек f6 мен h6 шаршыларын әлсіретесіз, ал ақтар тыныш қалады.',
              },
            },
          ],
        },
        {
          san: 'c3',
          text: {
            en: 'The defence was needed. White’s centre is firm, but the pawn on c3 stands where the knight from b1 wanted to go.',
            ru: 'Защита была нужна. Центр у белых крепок, но пешка c3 заняла поле, куда хотел конь b1.',
            kk: 'Бұл қорғаныс керек еді. Ақтардың орталығы мықты, бірақ c3 сарбазы b1 шаршысындағы аттың орнын алып қойды.',
          },
          arrows: [
            ['c3', 'd4'],
            ['b1', 'c3'],
          ],
        },
        {
          san: 'e6',
          lead: {
            en: 'Your bishop is outside. Now you may close the wall and let the other one out.',
            ru: 'Слон снаружи. Теперь можно закрыть стену и выпустить второго.',
            kk: 'Піл сыртта. Енді қорғанды жауып, екіншісін шығаруға болады.',
          },
          text: {
            en: 'The pawn on d5 has support, and the bishop from f8 gets its diagonal. You could not wish for more: all your pieces can come out, and not one is locked in.',
            ru: 'Пешка d5 получила опору, слон f8 — диагональ. Лучшего и не пожелать: выйти могут все фигуры, и ни одна не заперта.',
            kk: 'd5 сарбазына тірек, f8 піліне диагональ пайда болды. Бұдан артық не керек: барлық тас шыға алады, ешқайсысы қамалған жоқ.',
          },
          arrows: [
            ['e6', 'd5'],
            ['f8', 'd6'],
          ],
          also: [
            {
              san: 'Nf6',
              text: {
                en: 'Just as good; the pawn move follows anyway. If you play it this way, only remember to answer Bf4 with e6 and Bd6.',
                ru: 'Ничуть не хуже, а ход пешкой всё равно последует. Только помните: на Сf4 отвечайте e6 и Сd6.',
                kk: 'Кем түспейді, сарбаз жүрісі бәрібір жасалады. Тек есте сақтаңыз: Сf4 жүрсе, e6 мен Сd6 деп жауап беріңіз.',
              },
            },
          ],
          wrong: [
            {
              san: 'Bxf3',
              text: {
                en: 'Nobody has asked the bishop to leave. White takes back with the queen, who stands well there, and you no longer have two bishops.',
                ru: 'Слона никто не гнал. Белые возьмут ферзём, ему на f3 хорошо, а двух слонов у вас уже нет.',
                kk: 'Пілді ешкім қуған жоқ. Ақтар уәзірмен қайтарады, оған f3 шаршысы қолайлы, ал сізде енді екі піл жоқ.',
              },
            },
          ],
        },
        {
          san: 'O-O',
          text: {
            en: 'White castles and would like to play Re1 and Bf4. The square f4 matters: whoever holds the diagonal to it plays easier.',
            ru: 'Белые рокировались и хотят Лe1 и Сf4. Поле f4 важное: кому достанется эта диагональ, тому и играть легче.',
            kk: 'Ақтар рокировка жасады, енді Лe1 мен Сf4 жүргісі келеді. f4 маңызды шаршы: сол диагональ кімдікі болса, соның ойыны жеңіл.',
          },
          arrows: [['f1', 'e1']],
          squares: ['g1'],
        },
        {
          san: 'Bd6',
          lead: {
            en: 'Take the best diagonal before the white bishop does: the one that runs past f4 to the king.',
            ru: 'Займите лучшую диагональ раньше белого слона: ту, что идёт через f4 к королю.',
            kk: 'Ең жақсы диагональды ақ пілден бұрын алыңыз: ол f4 арқылы патшаға апарады.',
          },
          text: {
            en: 'The bishop looks at h2, next to the white king, and Bf4 now means an exchange. Behind it e7 is free for the knight, so your king will soon be safe, too.',
            ru: 'Слон смотрит на h2, рядом с белым королём, а на Сf4 теперь последует размен. Поле e7 свободно для коня, и ваш король скоро тоже спрячется.',
            kk: 'Піл ақ патшаның қасындағы h2 сарбазына қарайды, ал Сf4 жүрісі енді айырбас болады. e7 шаршысы атқа бос, жақында патшаңыз да жасырынады.',
          },
          arrows: [
            ['d6', 'h2'],
            ['d6', 'f4'],
          ],
        },
        {
          san: 'h3',
          text: {
            en: 'White asks the bishop: do you take or do you go? A small weakness appears near the white king at the same time.',
            ru: 'Белые спрашивают слона: берёте или уходите? Заодно возле их короля появилась маленькая слабость.',
            kk: 'Ақтар пілге сұрақ қойды: ала ма, кете ме? Сонымен бірге патшасының қасында шағын осал жер пайда болды.',
          },
          arrows: [['h3', 'g4']],
        },
        {
          san: 'Bh5',
          lead: {
            en: 'The bishop is attacked, and the pin still does its work. Keep it.',
            ru: 'Слон под боем, а связка ещё нужна. Сохраните её.',
            kk: 'Піл шабуыл астында, ал байлам әлі керек. Оны сақтаңыз.',
          },
          text: {
            en: 'The knight on f3 stays pinned to the queen. If White plays g4, the bishop goes to g6, and it is the white king who has lost his cover.',
            ru: 'Конь f3 по-прежнему связан с ферзём. На g4 слон отойдёт на g6, а без прикрытия останется уже белый король.',
            kk: 'f3 шаршысындағы ат бұрынғыдай уәзірге байлаулы. g4 жүрсе, піл g6 шаршысына кетеді, ал панасыз ақ патша қалады.',
          },
          arrows: [
            ['h5', 'f3'],
            ['f3', 'd1'],
          ],
          wrong: [
            {
              san: 'Bxf3',
              text: {
                en: 'The queen takes back and stands better on f3 than at home. White keeps both bishops, and the troublesome pin is gone.',
                ru: 'Ферзь возьмёт и встанет на f3 лучше прежнего, у белых останутся два слона, а мешавшая им связка исчезнет.',
                kk: 'Уәзір қайтарып алып, f3 шаршысына бұрынғыдан жақсы тұрады, ақтарда екі піл қалады, оларға кедергі болған байлам да жоғалады.',
              },
            },
            {
              san: 'h5',
              text: {
                en: 'You offer the bishop: if White takes, the h-file opens. But White need not take, and your king has lost the kingside for castling.',
                ru: 'Вы предлагаете слона: возьмут — вскроется вертикаль h. Но брать белые не обязаны, а рокироваться коротко вам уже некуда.',
                kk: 'Пілді ұсындыңыз: алса, h тік жолы ашылады. Бірақ ақтар алуға міндетті емес, ал сіз қысқа рокировка жасайтын жеріңізден айырылдыңыз.',
              },
            },
          ],
        },
        {
          san: 'Re1',
          text: {
            en: 'The rook takes the only open file and looks at e6. It also makes e5 stronger for the knight one day.',
            ru: 'Ладья заняла единственную открытую вертикаль и смотрит на e6. Когда-нибудь она поддержит и коня на e5.',
            kk: 'Ақ тура жалғыз ашық тік жолды алып, e6 сарбазына қарайды. Бір күні e5 шаршысына шығатын атты да қолдайды.',
          },
          arrows: [
            ['e1', 'e6'],
            ['e1', 'e5'],
          ],
        },
        {
          san: 'Nge7',
          lead: {
            en: 'Your king still stands opposite the rook. Bring out the last light piece so that he can leave.',
            ru: 'Ваш король стоит напротив ладьи. Выведите последнюю лёгкую фигуру, чтобы он мог уйти.',
            kk: 'Патшаңыз ақ турамен бір тік жолда тұр. Ол кете алатындай, соңғы жеңіл тасты шығарыңыз.',
          },
          text: {
            en: 'The knight shields the king on the e-file, and castling is ready. From e7 it can also go to g6 or f5; on f6 it would be pinned one day by a bishop on g5.',
            ru: 'Конь прикрыл короля на вертикали e, и рокировка готова. С e7 он может пойти на g6 или f5, а на f6 его когда-нибудь связал бы слон с g5.',
            kk: 'Ат патшаны e тік жолында қорғады, рокировка дайын. Ол e7 шаршысынан g6 не f5 шаршысына бара алады, ал f6 шаршысында оны бір күні g5 пілі байлап тастар еді.',
          },
          arrows: [
            ['e7', 'g6'],
            ['e8', 'g8'],
          ],
          also: [
            {
              san: 'Nf6',
              text: {
                en: 'The knight looks at e4. Then be ready for a bishop on g5. From e7 the knight keeps the pawns in front of the king free.',
                ru: 'Конь смотрит на e4. Но ждите слона на g5. С e7 конь не мешает пешкам и ни к чему не привязан.',
                kk: 'Ат e4 шаршысына қарайды. Бірақ g5 шаршысына піл келетінін ескеріңіз. e7 шаршысында ат ештеңеге байланбайды.',
              },
            },
          ],
          wrong: [
            {
              san: 'e5',
              text: {
                en: 'A tempting push, but White takes with the knight. The pin does not help: you take the queen, and White takes on c6 with check from the rook and wins your queen back with interest.',
                ru: 'Заманчиво, но белые возьмут конём, и связка не поможет: вы берёте ферзя, а конь берёт на c6 со вскрытым шахом от ладьи и забирает вашего ферзя с прибылью.',
                kk: 'Қызықты көрінеді, бірақ ақтар атпен алады, байлам көмектеспейді: сіз уәзірді аласыз, ал ат c6 шаршысында алып, тура ашық шах береді, содан кейін уәзіріңізді де алады.',
              },
            },
          ],
        },
      ],
      end: {
        text: {
          en: 'Castle, put the queen on c7 behind the bishop, and offer the exchange with Bg6. Later the pawns a and b go forward: b4 attacks c3, which cannot run away. White has e5 and the kingside, you have the queenside. Nobody is better, and your plan is the simpler one.',
          ru: 'Рокируйтесь, поставьте ферзя на c7 за слоном и предложите размен ходом Сg6. Потом вперёд пойдут пешки a и b: с b4 вы нападёте на c3, а ей не уйти. У белых поле e5 и королевский фланг, у вас ферзевый. Никому не лучше, но ваш план проще.',
          kk: 'Рокировка жасап, уәзірді пілдің артына, c7 шаршысына қойыңыз, Сg6 жүріп айырбас ұсыныңыз. Кейін a мен b сарбаздары алға шығады: b4 жүрісі c3 сарбазына шабуыл жасайды, ал ол қаша алмайды. Ақтарда e5 шаршысы мен патша қанаты, сізде уәзір қанаты. Ойын тең, бірақ жоспарыңыз қарапайым.',
        },
        arrows: [
          ['e8', 'g8'],
          ['d8', 'c7'],
          ['h5', 'g6'],
          ['a7', 'a6'],
        ],
      },
    },
    {
      id: 'two-knights',
      kind: 'line',
      title: {
        en: 'Two knights: 2. Nf3 and 3. Nc3',
        ru: 'Два коня: 2. Кf3 и 3. Кc3',
        kk: 'Екі ат: 2. Кf3 және 3. Кc3',
      },
      about: {
        en: 'White brings out both knights and leaves the d-pawn at home. That changes one thing: the bishop does not belong on f5 now, for the knight could jump to e5 at once. It goes to g4 and is exchanged there.',
        ru: 'Белые выводят обоих коней, а пешку d не трогают. Меняется одно: слону теперь нечего делать на f5, потому что конь сразу прыгнет на e5. Он идёт на g4 и там разменивается.',
        kk: 'Ақтар екі атын да шығарып, d сарбазын орнында қалдырады. Бір нәрсе өзгереді: пілге енді f5 шаршысы жарамайды, өйткені ат бірден e5 шаршысына секіреді. Ол g4 шаршысына шығып, сонда айырбасталады.',
      },
      from: { line: 'main', move: '1... c6' },
      moves: [
        {
          san: 'Nf3',
          text: {
            en: 'A developing move instead of the second pawn. White keeps everything open: d4 may come later, or not at all.',
            ru: 'Вместо второй пешки белые развивают коня. Карты не раскрыты: d4 может быть позже, а может и не быть вовсе.',
            kk: 'Екінші сарбаздың орнына ақтар атын шығарды. Ойларын ашпайды: d4 кейін болуы да, мүлде болмауы да мүмкін.',
          },
          arrows: [
            ['f3', 'e5'],
            ['f3', 'd4'],
          ],
        },
        {
          san: 'd5',
          lead: {
            en: 'The plan does not depend on White’s second move. What did you play c6 for?',
            ru: 'От второго хода белых план не зависит. Ради чего вы сыграли c6?',
            kk: 'Жоспар ақтардың екінші жүрісіне байланысты емес. c6 не үшін жүрілді?',
          },
          text: {
            en: 'The same blow as always. The pawn on e4 has no guard yet, so White must act at once: protect it, take, or push past to e5, and then your bishop goes to f5 or g4 as usual.',
            ru: 'Тот же удар, что всегда. Пешка e4 не защищена, и белым надо решать сразу: прикрыть, разменять или пройти на e5, и тогда слон, как обычно, выходит.',
            kk: 'Әдеттегі соққы. e4 сарбазы қорғаусыз, сондықтан ақтар бірден шешуі керек: қорғау, айырбастау не e5 шаршысына өту, сонда піл әдеттегідей сыртқа шығады.',
          },
          arrows: [['d5', 'e4']],
          wrong: [
            {
              san: 'Nf6',
              text: {
                en: 'White pushes e5 with a gain of time, and your knight wanders off to d5, where c4 meets it. First the pawn, then the knights.',
                ru: 'Белые с темпом пойдут e5, и конь отправится бродить на d5, где его встретит c4. Сначала пешка, потом кони.',
                kk: 'Ақтар e5 жүріп, атыңызға шабуыл жасайды, ол d5 шаршысына кетеді, онда c4 қарсы алады. Алдымен сарбаз, содан кейін аттар.',
              },
            },
          ],
        },
        {
          san: 'Nc3',
          text: {
            en: 'Both white knights are out and e4 is protected. The square d4 is empty, and so the knight on f3 is free to jump: remember e5.',
            ru: 'Оба коня вышли, e4 под защитой. Поле d4 пусто, конь f3 ничем не связан и может прыгать: помните про e5.',
            kk: 'Екі ат та шықты, e4 қорғалды. d4 шаршысы бос, f3 шаршысындағы ат еркін секіре алады: e5 шаршысын ұмытпаңыз.',
          },
          arrows: [
            ['c3', 'e4'],
            ['c3', 'd5'],
          ],
        },
        {
          san: 'Bg4',
          lead: {
            en: 'The bishop comes out before e6, as always. But look for a square where it cannot be hunted with Ne5 and h4.',
            ru: 'Слон, как всегда, выходит до хода e6. Но найдите поле, где на него не устроят охоту ходами Кe5 и h4.',
            kk: 'Піл әдеттегідей e6 жүрісінен бұрын шығады. Бірақ Кe5 пен h4 арқылы аулай алмайтын шаршы табыңыз.',
          },
          text: {
            en: 'Pinned to the queen, the knight cannot go to e5. That is the whole difference to the main line, where a white pawn on d4 makes that jump slower and your knight has time for d7.',
            ru: 'Связанный с ферзём, конь не прыгнет на e5. В этом вся разница с главным вариантом: там на d4 стоит пешка, и ваш конь успевает на d7.',
            kk: 'Уәзірге байланған ат e5 шаршысына секіре алмайды. Негізгі нұсқадан бар айырмасы осы: онда d4 шаршысында сарбаз тұрады, атыңыз d7 шаршысына шығып үлгереді.',
          },
          arrows: [['g4', 'f3']],
          also: [
            {
              san: 'dxe4',
              text: {
                en: 'Good, but only if you continue with the knight to f6. A bishop on f5 would be hunted here: Ng3, h4, Ne5, and it hardly gets away.',
                ru: 'Хорошо, но только если дальше выйдет конь на f6. На f5 слона здесь загоняют: Кg3, h4, Кe5 — и ему едва уйти.',
                kk: 'Жақсы, бірақ әрі қарай f6 шаршысына ат шықса ғана. f5 шаршысындағы пілді мұнда аулап алады: Кg3, h4, Кe5, ол әрең құтылады.',
              },
            },
          ],
          wrong: [
            {
              san: 'd4',
              text: {
                en: 'The knight steps back to e2 and then your pawn is alone: c3 attacks it, and White gets a broad centre after all.',
                ru: 'Конь отойдёт на e2, и ваша пешка окажется одна: ход c3 нападёт на неё, и широкий центр белые всё-таки получат.',
                kk: 'Ат e2 шаршысына шегінеді, сарбазыңыз жалғыз қалады: c3 оған шабуыл жасап, ақтар кең орталықты бәрібір алады.',
              },
            },
            {
              san: 'e6',
              text: {
                en: 'You have closed the door on your own bishop. White plays d4 with a comfortable centre, and the bishop on c8 will wait for a long time.',
                ru: 'Вы закрыли дверь перед собственным слоном. Белые сыграют d4 с удобным центром, а слону c8 ждать придётся долго.',
                kk: 'Өз піліңіздің есігін жаптыңыз. Ақтар d4 жүріп, ыңғайлы орталық алады, ал c8 пілі ұзақ күтеді.',
              },
            },
          ],
        },
        {
          san: 'h3',
          text: {
            en: 'White asks the question at once. Going back to h5 looks natural; count what comes after it before you do it.',
            ru: 'Белые сразу задают вопрос. Отойти на h5 кажется естественным, но сначала посчитайте, что будет дальше.',
            kk: 'Ақтар бірден сұрақ қойды. h5 шаршысына шегіну табиғи көрінеді, бірақ алдымен әрі қарай не болатынын есептеңіз.',
          },
          arrows: [['h3', 'g4']],
        },
        {
          san: 'Bxf3',
          lead: {
            en: 'In this line the bishop cannot step back in peace. What should it do with the knight?',
            ru: 'В этом варианте спокойно отойти слону не дадут. Что же ему делать с конём?',
            kk: 'Бұл нұсқада піл алаңсыз шегіне алмайды. Атпен не істеу керек?',
          },
          text: {
            en: 'You exchange the piece that wanted e5. White gets two bishops, but the position will be closed with your pawns on light squares, and bishops need open lines.',
            ru: 'Вы меняете фигуру, которая хотела на e5. У белых два слона, но позиция будет закрытой, ваши пешки на белых полях, а слонам нужны открытые линии.',
            kk: 'e5 шаршысына ұмтылған тасты айырбастайсыз. Ақтарда екі піл бар, бірақ позиция жабық болады, сарбаздарыңыз ақ шаршыларда, ал пілдерге ашық жол керек.',
          },
          arrows: [['d1', 'f3']],
          squares: ['f3'],
          wrong: [
            {
              san: 'Bh5',
              text: {
                en: 'White exchanges on d5, plays g4 and Ne5, and the h-pawn joins the hunt. Without a pawn on d4 the knight comes to e5 with great speed.',
                ru: 'Белые разменяют на d5, сыграют g4 и Кe5, а в охоту включится пешка h. Пешка d4 ещё дома, и конь попадает на e5 очень быстро.',
                kk: 'Ақтар d5 шаршысында айырбастап, g4 пен Кe5 жүреді, аңға h сарбазы да қосылады. d сарбазы орнында тұрғанда ат e5 шаршысына тым тез жетеді.',
              },
            },
            {
              san: 'Bd7',
              text: {
                en: 'The bishop now stands between your queen and d5. White exchanges there and takes the second time with the knight: a pawn is gone.',
                ru: 'Слон встал между ферзём и пешкой d5. Белые разменяют на d5, а второй раз возьмут там конём: пешки нет.',
                kk: 'Піл уәзір мен d5 сарбазының арасына тұрып қалды. Ақтар d5 шаршысында айырбастап, екінші рет атпен алады: бір сарбаз кетті.',
              },
            },
          ],
        },
        {
          san: 'Qxf3',
          text: {
            en: 'The queen takes back and looks at d5 and f7. She stands well, but she is the piece that everybody can attack with a gain of time.',
            ru: 'Ферзь взял назад и смотрит на d5 и f7. Место хорошее, но на ферзя всякий нападает с темпом.',
            kk: 'Уәзір қайтарып алып, d5 пен f7 шаршыларына қарайды. Орны жақсы, бірақ уәзірге әр тас шабуылмен жүре алады.',
          },
          arrows: [
            ['f3', 'd5'],
            ['f3', 'f7'],
          ],
        },
        {
          san: 'e6',
          lead: {
            en: 'Protect d5 and let the last bishop out. There is nobody left to lock in.',
            ru: 'Укрепите d5 и выпустите последнего слона. Запирать больше некого.',
            kk: 'd5 сарбазын нығайтып, соңғы пілге жол ашыңыз. Енді қамалатын ешкім жоқ.',
          },
          text: {
            en: 'The wall is complete: c6, d5, e6, all on light squares. The bishop you have left moves on the dark ones and never bumps into them. White’s bishops have little to look at.',
            ru: 'Стена готова: c6, d5, e6, все на белых полях. Ваш оставшийся слон ходит по чёрным и о пешки не спотыкается. А белым слонам смотреть особенно не на что.',
            kk: 'Қорған дайын: c6, d5, e6, бәрі ақ шаршыларда. Қалған піліңіз қара шаршылармен жүреді, оларға соқтықпайды. Ал ақ пілдерде қарайтын нысана аз.',
          },
          arrows: [
            ['e6', 'd5'],
            ['f8', 'b4'],
            ['f8', 'd6'],
          ],
          also: [
            {
              san: 'Nf6',
              text: {
                en: 'Fine too. After e5 the knight goes to d7 and then c5 follows. The pawn first is the move that fits against everything White may try.',
                ru: 'Тоже можно. На e5 конь отойдёт на d7, а потом будет c5. Но ход пешкой подходит против всего, что бы белые ни придумали.',
                kk: 'Бұл да болады. e5 жүрсе, ат d7 шаршысына барады, содан кейін c5. Бірақ сарбаз жүрісі ақтар не ойлап тапса да жарайды.',
              },
            },
          ],
        },
        {
          san: 'd4',
          text: {
            en: 'White takes the centre after all. The knight and the queen stand behind e4. But at this moment not one white piece looks at d4.',
            ru: 'Белые всё-таки заняли центр. За e4 стоят конь и ферзь, а вот на d4 сейчас не смотрит ни одна белая фигура.',
            kk: 'Ақтар бәрібір орталықты алды. e4 сарбазын ат пен уәзір қорғайды, ал d4 сарбазына қазір бірде-бір ақ тас қарап тұрған жоқ.',
          },
          squares: ['d4', 'e4'],
        },
        {
          san: 'dxe4',
          lead: {
            en: 'White has two pawns in the centre, and one of them has no guard at all. Open the d-file.',
            ru: 'У белых в центре две пешки, и одну не защищает никто. Вскройте вертикаль d.',
            kk: 'Ақтардың орталықта екі сарбазы бар, біреуін ешкім қорғамайды. d тік жолын ашыңыз.',
          },
          text: {
            en: 'Now White must take back with the queen, for then she protects d4. If the knight takes, your queen may help herself to the pawn on d4. Look at that every time.',
            ru: 'Теперь белым приходится брать ферзём: он заодно защитит d4. Если возьмут конём, ваш ферзь может забрать пешку d4. Проверяйте это каждый раз.',
            kk: 'Енді ақтар уәзірмен алуға мәжбүр: ол d4 сарбазын да қорғайды. Атпен алса, уәзіріңіз d4 сарбазын ала алады. Мұны әр кез тексеріңіз.',
          },
          arrows: [
            ['e4', 'c3'],
            ['d8', 'd4'],
          ],
          also: [
            {
              san: 'Nf6',
              text: {
                en: 'Another attack on e4, and White has to solve it first. After Bd3 you can then take on e4 and look at d4.',
                ru: 'Ещё одно нападение на e4. После Сd3 можно взять на e4 и снова посмотреть на d4.',
                kk: 'e4 сарбазына тағы бір шабуыл. Сd3 жүрісінен кейін e4 шаршысында алып, d4 сарбазына қарауға болады.',
              },
            },
          ],
          wrong: [
            {
              san: 'c5',
              text: {
                en: 'White takes on d5, and the queen on f3 hits b7: pawns fall on both sides of your king before a single piece of yours is out.',
                ru: 'Белые возьмут на d5, а ферзь с f3 ударит по b7. У вас не вышла ни одна фигура, а пешки уже падают.',
                kk: 'Ақтар d5 сарбазын алады, ал f3 уәзірі b7 сарбазына соққы береді. Бірде-бір тасыңыз шықпай жатып, сарбаздар құлай бастайды.',
              },
            },
          ],
        },
        {
          san: 'Qxe4',
          text: {
            en: 'White takes with the queen to keep d4. She stands in the middle of the board now, and that is an invitation to you.',
            ru: 'Белые взяли ферзём, чтобы сохранить d4. Теперь он стоит посреди доски, а для вас это приглашение.',
            kk: 'Ақтар d4 сарбазын сақтау үшін уәзірмен алды. Енді ол тақтаның ортасында тұр, бұл — сізге шақыру.',
          },
          arrows: [['e4', 'd4']],
          squares: ['e4'],
        },
        {
          san: 'Nf6',
          lead: {
            en: 'A queen in the middle of the board is a target. Develop with an attack.',
            ru: 'Ферзь посреди доски — это цель. Развивайтесь с нападением.',
            kk: 'Тақтаның ортасындағы уәзір — нысана. Шабуылмен тас шығарыңыз.',
          },
          text: {
            en: 'A piece comes out, and the queen has to move for the third time. What you gave with the bishop you get back in time.',
            ru: 'Фигура вышла, а ферзю ходить уже в третий раз. То, что вы отдали вместе со слоном, возвращается временем.',
            kk: 'Тас шықты, ал уәзір үшінші рет жүруге мәжбүр. Пілмен бірге бергеніңізді уақытпен қайтарып алдыңыз.',
          },
          arrows: [['f6', 'e4']],
          squares: ['e4'],
          also: [
            {
              san: 'Nd7',
              text: {
                en: 'This knight supports the other one, which comes to f6 next. The line attacks the queen at once and brings this knight out after that.',
                ru: 'Этот конь поддержит второго, а тот выйдет на f6. Здесь сначала нападают на ферзя, а этот конь выходит следом.',
                kk: 'Абайлап ойнау, жақсы жүріс: бұл ат f6 шаршысына шығатын екіншісін қолдайды. Мұнда алдымен уәзірге шабуыл жасап, бұл атты кейін шығарамыз.',
              },
            },
          ],
        },
        {
          san: 'Qd3',
          text: {
            en: 'She steps back, protects d4 and looks down the d-file. White would like to bring out the bishops now and castle long.',
            ru: 'Ферзь отошёл, защитил d4 и встал на вертикали d. Теперь белые хотят вывести слонов и рокироваться длинно.',
            kk: 'Уәзір шегініп, d4 сарбазын қорғады. Енді ақтар пілдерін шығарып, ұзын рокировка жасағысы келеді.',
          },
          arrows: [['d3', 'd4']],
          squares: ['d3'],
        },
        {
          san: 'Nbd7',
          lead: {
            en: 'One knight is still at home. Bring it where it supports c5 and does not block a pawn.',
            ru: 'Один конь ещё дома. Выведите его туда, где он поддержит ход c5 и не загородит пешку.',
            kk: 'Бір ат әлі үйінде. Оны c5 жүрісін қолдайтын, сарбаздың жолын жаппайтын жерге шығарыңыз.',
          },
          text: {
            en: 'The knight prepares c5 and can go to b6 and d5. On a6 a bishop could take it and spoil your pawns. Castling comes next, after one move of the bishop.',
            ru: 'Конь готовит c5 и может пойти на b6 и d5. На a6 его мог бы взять слон и испортить вам пешки. Дальше ход слоном и рокировка.',
            kk: 'Ат c5 жүрісін дайындайды, b6 мен d5 шаршыларына да бара алады. a6 шаршысында оны піл алып, сарбаздарыңызды бұзар еді. Әрі қарай пілдің бір жүрісі және рокировка.',
          },
          arrows: [
            ['d7', 'c5'],
            ['d7', 'b6'],
            ['f8', 'e7'],
          ],
        },
      ],
      end: {
        text: {
          en: 'No weak pawn, no bad piece. Bishop to e7, castle, and then c5 or a knight to d5. White has two bishops, so keep the position firm: do not open it before your king is safe. After c5 the pawn on d4 becomes the only target on the board, and it is White’s.',
          ru: 'Ни слабой пешки, ни плохой фигуры. Слон на e7, рокировка, потом c5 или конь на d5. У белых два слона, поэтому не вскрывайте игру, пока король не спрятан. После c5 на доске останется одна цель — пешка d4, и она белая.',
          kk: 'Әлсіз сарбаз да, нашар тас та жоқ. Піл e7 шаршысына, рокировка, содан кейін c5 не атты d5 шаршысына қою. Ақтарда екі піл бар, сондықтан патша жасырынбай, ойынды ашпаңыз. c5 жүрісінен кейін тақтада бір ғана нысана қалады: d4 сарбазы, ол — ақтардікі.',
        },
        arrows: [
          ['f8', 'e7'],
          ['e8', 'g8'],
          ['c6', 'c5'],
          ['d7', 'b6'],
        ],
      },
    },
    {
      id: 'early-queen',
      kind: 'trap',
      title: {
        en: 'The bishop on c4 and the early queen',
        ru: 'Слон на c4 и ранний ферзь',
        kk: 'c4 пілі және ерте шыққан уәзір',
      },
      about: {
        en: 'Some players put the bishop on c4 and the queen on h5 whatever Black does. Against c6 this fails at once: d5 hits the bishop, a pawn falls, and the white queen runs from square to square while your pieces come out.',
        ru: 'Некоторые при любых ходах чёрных ставят слона на c4 и ферзя на h5. Против c6 это сразу не выходит: d5 бьёт по слону, пешка теряется, а белый ферзь бегает по доске, пока ваши фигуры выходят.',
        kk: 'Кейбір ойыншылар қаралар не жүрсе де, пілді c4, уәзірді h5 шаршысына шығарады. c6 жүрісіне қарсы бұл бірден сәтсіз: d5 пілге соққы береді, бір сарбаз кетеді, ақ уәзір тақтада жүгіріп жүргенде тастарыңыз шығып алады.',
      },
      from: { line: 'main', move: '1... c6' },
      moves: [
        {
          san: 'Bc4',
          text: {
            en: 'The bishop looks at f7 and waits for the queen. But your first move was made for d5, and there the pawn will meet the bishop, too.',
            ru: 'Слон смотрит на f7 и ждёт ферзя. Но ваш первый ход готовил d5, а там пешка встретит заодно и слона.',
            kk: 'Піл f7 сарбазына қарап, уәзірді күтеді. Бірақ бірінші жүрісіңіз d5 үшін жасалған, ал ол жерде сарбаз пілге де қарсы шығады.',
          },
          arrows: [['c4', 'f7']],
          squares: ['c4'],
        },
        {
          san: 'd5',
          lead: {
            en: 'Play as you always do. This time the pawn hits two things.',
            ru: 'Играйте как всегда. На этот раз пешка нападёт сразу на двоих.',
            kk: 'Әдеттегідей жүріңіз. Бұл жолы сарбаз екі тасқа бірден шабуыл жасайды.',
          },
          text: {
            en: 'Bishop and pawn are attacked together. White’s best is to take on d5: you take back with the c-pawn, and the centre is yours. Other moves cost something.',
            ru: 'Под боем и слон, и пешка. Лучшее для белых — взять на d5: вы берёте пешкой c, и центр ваш. Всё остальное чего-нибудь стоит.',
            kk: 'Піл де, сарбаз да шабуыл астында. Ақтарға ең дұрысы — d5 сарбазын алу: сіз c сарбазымен қайтарасыз, орталық сіздікі. Басқа жүрістің бәрі шығынды.',
          },
          arrows: [
            ['d5', 'c4'],
            ['d5', 'e4'],
          ],
          also: [
            {
              san: 'e6',
              text: {
                en: 'f7 is covered, and d5 comes next. But the bishop on c8 is locked in, and White gets time for d4. The move of this line attacks at once.',
                ru: 'f7 прикрыта, а дальше будет d5. Но слон c8 заперт, и белые успеют сыграть d4. Ход этого варианта нападает сразу.',
                kk: 'f7 сарбазы қорғалды, келесіде d5. Бірақ c8 пілі қамалды, ақтар d4 жүріп үлгереді. Ал бұл нұсқадағы жүріс бірден шабуыл жасайды.',
              },
            },
          ],
        },
        {
          san: 'Bb3',
          text: {
            en: 'The bishop saves itself, and that is a mistake: the pawn on e4 is left alone. In a hurry one looks only at the bigger piece.',
            ru: 'Слон спасся, и это ошибка: пешка e4 брошена. В спешке замечают только ту фигуру, что побольше.',
            kk: 'Піл құтылды, бірақ бұл — қате: e4 сарбазы жалғыз қалды. Асыққанда адам тек үлкен тасты көреді.',
          },
          mistake: true,
          arrows: [['b3', 'd5']],
          squares: ['e4'],
        },
        {
          san: 'dxe4',
          lead: {
            en: 'One of the two attacked things has been left behind. Collect it.',
            ru: 'Из двух, что были под боем, одну бросили. Заберите её.',
            kk: 'Шабуыл астындағы екеудің бірі тасталды. Соны алыңыз.',
          },
          text: {
            en: 'A pawn up, and on e4 yours keeps the white knight from f3, its favourite square. Now expect the queen: White must do something quickly.',
            ru: 'Лишняя пешка, и к тому же с e4 она не пускает коня на f3, его любимое поле. Теперь ждите ферзя: белым надо что-то делать, и скорее.',
            kk: 'Бір сарбаз артық, әрі e4 шаршысынан ол ақ атты сүйікті f3 шаршысына жібермейді. Енді уәзірді күтіңіз: ақтар тез бірдеңе істеуі керек.',
          },
          arrows: [['e4', 'f3']],
          squares: ['e4'],
        },
        {
          san: 'Qh5',
          text: {
            en: 'Here she is: queen and bishop both hit f7, and mate is threatened. One calm move is enough.',
            ru: 'Вот и ферзь: вдвоём со слоном он бьёт на f7 и грозит матом. Хватит одного спокойного хода.',
            kk: 'Уәзір де келді: пілмен бірге f7 сарбазын көздеп, мат қаупін төндіреді. Бір сабырлы жүріс жеткілікті.',
          },
          arrows: [
            ['h5', 'f7'],
            ['b3', 'f7'],
          ],
          squares: ['f7'],
        },
        {
          san: 'e6',
          lead: {
            en: 'Two pieces look at f7, and mate is threatened. Close the way of the bishop, for good and with a pawn.',
            ru: 'На f7 смотрят двое, и грозит мат. Закройте дорогу слону — насовсем и пешкой.',
            kk: 'f7 сарбазына екі тас қарап тұр, мат қаупі бар. Пілдің жолын сарбазбен біржола жабыңыз.',
          },
          text: {
            en: 'The pawn steps into the bishop’s diagonal, and f7 is attacked by the queen alone. Nf6 comes next with an attack on her. This time e6 is right even though the bishop is still at home: mate comes first.',
            ru: 'Пешка встала на диагональ слона, и на f7 бьёт один ферзь. Дальше Кf6 с нападением на него. Слон c8 ещё дома, но на этот раз e6 верно: сначала спасаются от мата.',
            kk: 'Сарбаз пілдің диагоналін жапты, енді f7 сарбазына тек уәзір шабуыл жасайды. Келесі Кf6 жүрісі оған соққы береді. c8 пілі әлі үйінде, бірақ бұл жолы e6 дұрыс: алдымен маттан құтылу керек.',
          },
          arrows: [['e6', 'b3']],
          squares: ['e6', 'f7'],
          also: [
            {
              san: 'g6',
              text: {
                en: 'Also good, and with a gain of time: the queen has to move. The bishop still looks at f7, so you must watch it longer. The other pawn ends the matter.',
                ru: 'Тоже хорошо, и с темпом: ферзю надо уходить. Но слон по-прежнему смотрит на f7, и следить за ней придётся дольше. Другая пешка решает вопрос сразу.',
                kk: 'Бұл да жақсы, әрі шабуылмен: уәзір кетуі керек. Бірақ піл бұрынғыдай f7 сарбазына қарайды, оны ұзағырақ күзетесіз. Екінші сарбаз мәселені бірден шешеді.',
              },
            },
          ],
          wrong: [
            {
              san: 'Nf6',
              text: {
                en: 'An attack on the queen, but she is quicker: she takes f7 with check, and your king has to walk to d7 through all his own pieces.',
                ru: 'Вы напали на ферзя, но он быстрее: возьмёт на f7 с шахом, и королю придётся идти на d7, прямо среди своих фигур.',
                kk: 'Уәзірге шабуыл жасадыңыз, бірақ ол жылдамырақ: f7 сарбазын шахпен алады, патшаңыз d7 шаршысына, өз тастарының арасына шығуға мәжбүр.',
              },
            },
            {
              san: 'Nh6',
              text: {
                en: 'The knight guards f7 from the edge. White brings out the other pieces, wins back e4, and later the bishop from c1 will take the knight and break up your pawns.',
                ru: 'Конь держит f7 с края доски. Белые выведут фигуры и отыграют e4, а потом слон с c1 возьмёт коня и разобьёт ваши пешки.',
                kk: 'Ат f7 сарбазын тақтаның шетінен қорғайды. Ақтар тастарын шығарып, e4 сарбазын қайтарып алады, кейін c1 пілі атты алып, сарбаздарыңызды бұзады.',
              },
            },
          ],
        },
        {
          san: 'Nc3',
          text: {
            en: 'White wants the pawn back and develops at last. But the queen on h5 is still in the open, and you can use her.',
            ru: 'Белые хотят вернуть пешку и наконец развиваются. Но ферзь на h5 всё ещё на виду, и этим можно воспользоваться.',
            kk: 'Ақтар сарбазын қайтарғысы келеді, ақыры тас өрістете бастады. Бірақ h5 уәзірі әлі ашық жерде тұр, соны пайдалануға болады.',
          },
          arrows: [['c3', 'e4']],
          squares: ['e4'],
        },
        {
          san: 'Nf6',
          lead: {
            en: 'Protect the pawn on e4 and attack something bigger with the same move.',
            ru: 'Одним ходом защитите пешку e4 и нападите на кое-кого покрупнее.',
            kk: 'Бір жүріспен e4 сарбазын қорғап, одан да үлкен тасқа шабуыл жасаңыз.',
          },
          text: {
            en: 'The best kind of move: a piece comes out, the pawn is held, and the queen has to run. Every time she runs, White does not develop anything.',
            ru: 'Лучший вид хода: фигура вышла, пешка защищена, а ферзю пора бежать. И каждый раз, когда он бежит, белые ничего не выводят.',
            kk: 'Ең жақсы жүріс осындай: тас шықты, сарбаз қорғалды, ал уәзір қашуға мәжбүр. Ол қашқан сайын ақтар ештеңе шығара алмайды.',
          },
          arrows: [
            ['f6', 'h5'],
            ['f6', 'e4'],
          ],
          wrong: [
            {
              san: 'Bb4',
              text: {
                en: 'It looks like a pin and is none: the pawn on d2 stands behind the knight. So the knight takes on e4, and White has the pawn back.',
                ru: 'Похоже на связку, но связки нет: за конём стоит пешка d2. Поэтому конь спокойно возьмёт на e4, и пешка отыграна.',
                kk: 'Байлам сияқты көрінеді, бірақ байлам емес: аттың артында d2 сарбазы тұр. Сондықтан ат e4 сарбазын алаңсыз алып, материал теңеседі.',
              },
            },
          ],
        },
        {
          san: 'Qe5',
          text: {
            en: 'The queen looks for the pawn on e4, and in the middle of the board. That is a mistake: the whole black army can now come out with attacks on her.',
            ru: 'Ферзь тянется к пешке e4, да ещё в самую середину доски. Это ошибка: теперь всё чёрное войско выходит с нападением на него.',
            kk: 'Уәзір e4 сарбазына ұмтылып, тақтаның дәл ортасына шықты. Бұл — қате: енді қара тастардың бәрі оған шабуыл жасап шығады.',
          },
          mistake: true,
          arrows: [['e5', 'e4']],
          squares: ['e5'],
        },
        {
          san: 'Nbd7',
          lead: {
            en: 'She has come closer to your knights. Which one drives her on?',
            ru: 'Ферзь подошёл к вашим коням ещё ближе. Который из них погонит его дальше?',
            kk: 'Уәзір аттарыңызға тіпті жақындады. Қайсысы оны әрі қарай қуады?',
          },
          text: {
            en: 'The second knight comes out for nothing, and from d7 it already sees c5. White has six moves behind and only one knight out: bishop and queen used up the rest, and now she has to move again.',
            ru: 'Второй конь вышел даром, и с d7 он уже видит c5. Белые сделали шесть ходов, а вывели одного коня: остальное ушло на слона и ферзя, и сейчас ферзь пойдёт опять.',
            kk: 'Екінші ат тегін шықты, d7 шаршысынан ол c5 шаршысын көріп тұр. Ақтар алты жүріс жасап, бір ғана атын шығарды: қалғаны піл мен уәзірге кетті, қазір уәзір тағы жүреді.',
          },
          arrows: [
            ['d7', 'e5'],
            ['d7', 'c5'],
          ],
          also: [
            {
              san: 'Bd6',
              text: {
                en: 'It drives her away too, and the bishop stands well. The knight is a little more exact: it keeps d6 free and goes on to c5 with a second attack.',
                ru: 'Тоже гонит ферзя, и слон стоит хорошо. Конь чуть точнее: поле d6 остаётся свободным, а сам он пойдёт на c5 с новым нападением.',
                kk: 'Бұл да уәзірді қуады, піл де жақсы тұр. Ат сәл дәлірек: d6 шаршысы бос қалады, ал өзі c5 шаршысына жаңа шабуылмен барады.',
              },
            },
          ],
        },
        {
          san: 'Qg3',
          text: {
            en: 'From g3 she at least looks at g7 and holds your bishop on f8 at home. But the white bishop on b3 has very few squares.',
            ru: 'С g3 ферзь хотя бы смотрит на g7 и не даёт выйти слону f8. А вот у белого слона b3 полей совсем мало.',
            kk: 'g3 шаршысынан уәзір кем дегенде g7 сарбазына қарап, f8 піліңізді орнында ұстайды. Ал b3 піліне бара алатын шаршы өте аз.',
          },
          arrows: [['g3', 'g7']],
          squares: ['f8'],
        },
        {
          san: 'Nc5',
          lead: {
            en: 'Leave the queen alone for a moment. Which white piece can you reach now?',
            ru: 'Ферзя на минуту оставьте. До какой белой фигуры вы теперь достанете?',
            kk: 'Уәзірді бір сәтке қоя тұрыңыз. Енді қай ақ тасқа қолыңыз жетеді?',
          },
          text: {
            en: 'The knight attacks the bishop and protects e4 a second time. When you take on b3, White loses the last piece that made threats, and the attack that began on move two is over.',
            ru: 'Конь напал на слона и ещё раз защитил e4. Когда вы возьмёте на b3, у белых не останется фигуры, которая чем-то грозила, и атака, начатая на втором ходу, закончится.',
            kk: 'Ат пілге шабуыл жасап, e4 сарбазын тағы бір рет қорғады. b3 шаршысында алсаңыз, ақтарда қауіп төндіретін тас қалмайды, екінші жүрісте басталған шабуыл да аяқталады.',
          },
          arrows: [
            ['c5', 'b3'],
            ['c5', 'e4'],
          ],
          wrong: [
            {
              san: 'g6',
              text: {
                en: 'The pawn on g7 was protected by the bishop on f8 all along. You weaken f6 for nothing and let the white bishop go.',
                ru: 'Пешку g7 и так защищал слон f8. Вы зря ослабили f6 и отпустили белого слона.',
                kk: 'g7 сарбазын f8 пілі онсыз да қорғап тұрған. f6 шаршысын босқа әлсіреттіңіз, ақ пілді де босатып жібердіңіз.',
              },
            },
          ],
        },
      ],
      end: {
        text: {
          en: 'You are a pawn up and far ahead in development. Take on b3 when you like, bring the bishop to d6 with one more attack on the queen, and castle. Do not hurry to win something else: finish your development, and the white king in the middle will be the next target.',
          ru: 'У вас лишняя пешка и большой перевес в развитии. Берите на b3, когда захотите, ставьте слона на d6 с новым нападением на ферзя и рокируйтесь. За добычей не гонитесь: закончите развитие, и следующей целью станет белый король в центре.',
          kk: 'Сізде бір сарбаз артық, тастарыңыз да әлдеқайда көп шықты. b3 шаршысында қалаған кезде алыңыз, пілді d6 шаршысына уәзірге тағы шабуыл жасап қойыңыз да, рокировка жасаңыз. Олжаға асықпаңыз: өрістетуді аяқтаңыз, келесі нысана — ортадағы ақ патша.',
        },
        arrows: [
          ['c5', 'b3'],
          ['f8', 'd6'],
          ['e8', 'g8'],
          ['d6', 'g3'],
        ],
      },
    },
  ],
};
