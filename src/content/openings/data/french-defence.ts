import type { Opening } from '../schema';

// The French for Black: e6, d5 and then c5 against the pawn on d4.
//
// Its lines: the main line with 3. e5, in which every piece aims at d4 and White castles a move
// too early; the same with the bishop on d3, where the pawn on d4 must not be taken before Bd7;
// the exchange; 3. Nc3 with f6 instead of a careless castling; and 2. Bc4, after which the bad
// bishop of the French becomes the best piece.
export const opening: Opening = {
  id: 'french-defence',
  summary: {
    en: 'A firm chain of pawns and one clear target: d4. Only the bishop on c8 needs some patience.',
    ru: 'Прочная цепь пешек и одна ясная цель — d4. Терпение понадобится только слону c8.',
    kk: 'Берік сарбаз тізбегі және бір айқын нысана: d4. Тек c8 піліне сәл шыдам керек.',
  },
  idea: [
    {
      text: {
        en: 'The pawn on e6 backs up d5. Your blow at e4 cannot be answered by simply taking: a pawn takes back, and you keep your share of the centre.',
        ru: 'Пешка e6 стоит за спиной у d5. На удар по e4 нельзя просто ответить взятием: вы возьмёте пешкой и своей доли центра не отдадите.',
        kk: 'e6 сарбазы d5 шаршысын сыртынан қолдайды. e4 сарбазына берілген соққыға жай ғана алып жауап бере алмайды: сарбазбен қайтарып, орталықтағы үлесіңізді сақтайсыз.',
      },
      arrows: [
        ['d7', 'd5'],
        ['e6', 'd5'],
        ['d5', 'e4'],
      ],
    },
    {
      text: {
        en: 'Here is the price: the bishop on c8 looks at the back of its own pawn. Remember it, and use every chance to exchange it or to bring it to a free diagonal.',
        ru: 'А вот и цена: слон c8 упёрся в свою же пешку. Помните о нём и при любой возможности меняйте его или выводите на свободную диагональ.',
        kk: 'Құны мынау: c8 пілі өз сарбазының арқасына қарап тұр. Оны ұмытпаңыз, мүмкіндік болса, айырбастаңыз не бос диагональға шығарыңыз.',
      },
      squares: ['c8', 'e6'],
    },
    {
      text: {
        en: 'When White goes past with e5, two pawns lean on each other like a ladder on a wall. Hit the ladder at its foot, on d4, and the top will come down by itself.',
        ru: 'Когда белые проходят на e5, две пешки опираются друг на друга, как лестница о стену. Бейте по основанию, по d4, и верхняя упадёт сама.',
        kk: 'Ақтар e5 шаршысына өткенде екі сарбаз қабырғаға сүйенген сатыдай бір-біріне тіреледі. Сатының табанына, d4 сарбазына соғыңыз, сонда үстіңгісі өзі құлайды.',
      },
      at: { line: 'main', move: '3. e5' },
      arrows: [
        ['c7', 'c5'],
        ['c5', 'd4'],
        ['d4', 'e5'],
      ],
    },
    {
      text: {
        en: 'Then you count. Knight, queen and second knight all look at d4. If White has fewer defenders than you have attackers, the pawn is yours.',
        ru: 'А дальше считайте. На d4 смотрят конь, ферзь и второй конь. Если защитников у белых меньше, чем у вас нападающих, пешка ваша.',
        kk: 'Содан кейін санаңыз. d4 сарбазына ат, уәзір және екінші ат қарап тұр. Ақтардың қорғаушысы сіздің шабуылшыңыздан аз болса, сарбаз сіздікі.',
      },
      at: { line: 'main', move: '8... Nf5' },
      arrows: [
        ['c6', 'd4'],
        ['b6', 'd4'],
        ['f5', 'd4'],
      ],
    },
  ],
  plans: {
    white: {
      text: {
        en: 'The pawn on e5 keeps your knight from f6, the best guard of the king. So White wants to hold d4 for as long as possible, put the bishop on d3 and attack on the kingside, where there is more room.',
        ru: 'Пешка e5 не пускает вашего коня на f6, а он лучший сторож короля. Поэтому белые хотят как можно дольше держать d4, поставить слона на d3 и атаковать на королевском фланге: там им просторнее.',
        kk: 'e5 сарбазы атыңызды f6 шаршысына жібермейді, ал ол — патшаның ең жақсы күзетшісі. Сондықтан ақтар d4 сарбазын мүмкіндігінше ұзақ ұстап, пілді d3 шаршысына қойып, орны кең патша қанатында шабуылдағысы келеді.',
      },
      at: { line: 'main', move: '5. Nf3' },
      arrows: [
        ['f1', 'd3'],
        ['d3', 'h7'],
      ],
      squares: ['e5'],
    },
    black: {
      text: {
        en: 'Pressure on d4 comes first: it ties the white pieces to one pawn, and nobody has time to attack you. Later f6 strikes at the other end of the chain, and the bishop on c8 gets out by d7.',
        ru: 'Сначала давление на d4: оно привязывает белые фигуры к одной пешке, и нападать на вас некогда. Потом f6 ударит по другому концу цепи, а слон c8 выйдет через d7.',
        kk: 'Алдымен d4 сарбазына қысым: ол ақ тастарды бір сарбазға байлайды, сізге шабуыл жасауға уақыт қалмайды. Кейін f6 тізбектің екінші ұшына соғады, ал c8 пілі d7 арқылы шығады.',
      },
      at: { line: 'main', move: '8... Nf5' },
      arrows: [
        ['f7', 'f6'],
        ['f6', 'e5'],
        ['c8', 'd7'],
      ],
    },
  },
  lines: [
    {
      id: 'main',
      kind: 'main',
      title: { en: 'White pushes to e5', ru: 'Белые идут на e5', kk: 'Ақтар e5 шаршысына жүреді' },
      about: {
        en: 'White takes room and shuts the centre, the most frequent answer to the French. You attack one single point, d4, with everything you have. White must defend exactly, and one careless castling is enough to lose the pawn.',
        ru: 'Белые берут пространство и закрывают центр: это самый частый ответ на французскую. Вы нападаете на единственную точку, d4, всем, что есть. Защищаться белым надо точно: стоит беспечно рокироваться — и пешки нет.',
        kk: 'Ақтар кеңістік алып, орталықты жабады: француз қорғанысына ең жиі жауап осы. Сіз жалғыз нүктеге, d4 сарбазына бар тасыңызбен шабуыл жасайсыз. Ақтар дәл қорғануы керек: ойланбай рокировка жасаса, сарбаздан айырылады.',
      },
      moves: [
        {
          san: 'e4',
          text: {
            en: 'The king’s pawn steps forward two squares. It wants company on d4, and it wants to go on to e5 whenever that hurts you.',
            ru: 'Королевская пешка шагнула на два поля. Ей нужна компания на d4, а ещё она не прочь пойти на e5, когда это будет вам неприятно.',
            kk: 'Патша сарбазы екі шаршыға жүрді. Оған d4 шаршысында серік керек, әрі сізге жайсыз кезде e5 шаршысына өткісі келеді.',
          },
          arrows: [
            ['e4', 'f5'],
            ['e4', 'd5'],
          ],
        },
        {
          san: 'e6',
          lead: {
            en: 'You are going to put a pawn on d5. Give it a base that will last, even if a bishop has to wait for that.',
            ru: 'Вы собираетесь поставить пешку на d5. Дайте ей прочную опору, даже если слону придётся подождать.',
            kk: 'd5 шаршысына сарбаз қоймақсыз. Піл күтуге мәжбүр болса да, оған берік тірек жасаңыз.',
          },
          text: {
            en: 'A quiet step with a clear idea: d5 on the next move. It also covers f7 against a bishop on c4, so that the favourite trick of beginners has no target.',
            ru: 'Тихий шаг с ясной мыслью: следующим ходом d5. Заодно он прикрыл f7 от слона с c4, и любимый приём новичков остался без цели.',
            kk: 'Мақсаты айқын тыныш қадам: келесіде d5. Әрі ол f7 сарбазын c4 пілінен қорғады, жаңадан бастағандардың сүйікті айласы нысанасыз қалды.',
          },
          arrows: [
            ['e6', 'd5'],
            ['d7', 'd5'],
          ],
          also: [
            {
              san: 'c6',
              text: {
                en: 'The Caro-Kann prepares the same move and leaves the bishop its road. But then the c-pawn needs two moves to attack d4. In the French it does that in one.',
                ru: 'Защита Каро — Канн готовит тот же ход и не закрывает слона. Зато потом пешке c нужно два хода, чтобы напасть на d4. Во французской хватает одного.',
                kk: 'Каро — Канн қорғанысы да сол жүрісті дайындайды, пілдің жолын жаппайды. Бірақ кейін d4 сарбазына шабуылдау үшін c сарбазына екі жүріс керек. Француз қорғанысында бірі жетеді.',
              },
            },
            {
              san: 'c5',
              text: {
                en: 'The Sicilian: you fight for d4 from the side at once. A sharper choice, another opening, and the plans are different.',
                ru: 'Сицилианская защита: борьба за d4 сбоку и сразу. Выбор острее, дебют другой, и планы другие.',
                kk: 'Сицилия қорғанысы: d4 үшін күрес бүйірден, бірден басталады. Таңдау өткірірек, дебют те, жоспар да басқа.',
              },
            },
          ],
        },
        {
          san: 'd4',
          text: {
            en: 'White takes what you have offered. Two pawns in the centre, and one of them is about to be hit.',
            ru: 'Белые берут то, что вы предложили. В центре две пешки, и по одной сейчас ударят.',
            kk: 'Ақтар ұсынғаныңызды алды. Орталықта екі сарбаз тұр, қазір біріне соққы беріледі.',
          },
          squares: ['d4', 'e4'],
        },
        {
          san: 'd5',
          lead: {
            en: 'You have built the base. Now make use of it.',
            ru: 'Опора готова. Пользуйтесь.',
            kk: 'Тірек дайын. Енді соны пайдаланыңыз.',
          },
          text: {
            en: 'The pawn attacks e4 and cannot be driven away. White chooses between three things here: going past, exchanging, protecting. If you waited, White would bring out the pieces first and choose later.',
            ru: 'Пешка напала на e4, и прогнать её нельзя. У белых три дороги: пройти мимо, разменять, защитить. Промедлите — и они сначала выведут фигуры, а выбирать будут потом.',
            kk: 'Сарбаз e4 сарбазына шабуыл жасады, оны қуу мүмкін емес. Ақтарда үш жол бар: өтіп кету, айырбастау, қорғау. Кешіксеңіз, олар алдымен тастарын шығарып, кейін таңдар еді.',
          },
          arrows: [
            ['d5', 'e4'],
            ['e6', 'd5'],
          ],
        },
        {
          san: 'e5',
          text: {
            en: 'White goes past and takes f6 away. From now on the whole game turns around the pawn on d4: it carries e5 and has only the c-pawn to carry it.',
            ru: 'Белые прошли мимо и отняли поле f6. С этой минуты всё вертится вокруг d4: на ней стоит e5, а поддержать её может лишь пешка c.',
            kk: 'Ақтар жанынан өтіп, f6 шаршысын тартып алды. Енді бүкіл ойын d4 сарбазының айналасында: e5 соған сүйенеді, ал оның өзін тек c сарбазы ғана қолдай алады.',
          },
          arrows: [
            ['d4', 'e5'],
            ['e5', 'f6'],
          ],
          squares: ['d4'],
        },
        {
          san: 'c5',
          lead: {
            en: 'Do not look at e5, look at what holds it. Which pawn gets there?',
            ru: 'Смотрите не на e5, а на то, что её держит. Какая пешка туда достанет?',
            kk: 'e5 сарбазына емес, оны ұстап тұрғанға қараңыз. Оған қай сарбаз жетеді?',
          },
          text: {
            en: 'The French without c5 is only half an opening. The pawn hits the foot of the chain, and your knight gets c6 behind it. Sit still, and White builds an attack at leisure.',
            ru: 'Французская без c5 — это половина дебюта. Пешка бьёт по основанию цепи, а за ней конь получает поле c6. Стойте на месте — и белые не торопясь соберут атаку.',
            kk: 'c5 жүрісінсіз француз қорғанысы — жарты дебют. Сарбаз тізбектің табанына соғады, артынан атқа c6 шаршысы босайды. Қозғалмай тұрсаңыз, ақтар асықпай шабуыл жинайды.',
          },
          arrows: [['c5', 'd4']],
          squares: ['d4'],
          wrong: [
            {
              san: 'c6',
              text: {
                en: 'Then nothing attacks d4, and White can do what the plan says: bishop to d3, knight to f3, and off to your king. One step further the pawn would have been a threat.',
                ru: 'Тогда на d4 никто не нападает, и белые спокойно идут по плану: слон на d3, конь на f3 и вперёд, к королю. Шагни пешка дальше, была бы угроза.',
                kk: 'Онда d4 сарбазына ешкім шабуылдамайды, ақтар жоспарын алаңсыз орындайды: піл d3, ат f3 шаршысына, одан әрі патшаңызға. Сарбаз тағы бір қадам жасаса, қауіп төнер еді.',
              },
            },
            {
              san: 'b6',
              text: {
                en: 'You want to exchange the bad bishop from a6, and that is a real idea. But White gets c3 in and stands firm before you have touched d4.',
                ru: 'Вы хотите разменять плохого слона через a6, и мысль эта верная. Но белые успеют c3 и встанут прочно, а d4 вы ещё и не тронули.',
                kk: 'Нашар пілді a6 арқылы айырбастағыңыз келеді, ой дұрыс. Бірақ ақтар c3 жүріп, берік тұрып алады, ал сіз d4 сарбазына әлі тиіскен жоқсыз.',
              },
            },
          ],
        },
        {
          san: 'c3',
          text: {
            en: 'The right support. If White lets you take on d4 and takes back with the queen, your knight comes to c6 and chases her.',
            ru: 'Верная поддержка. Если дать вам взять на d4 и взять ферзём, конь выйдет на c6 и погонит его.',
            kk: 'Дұрыс қолдау. d4 шаршысында алуға жол беріп, уәзірмен қайтарса, атыңыз c6 шаршысына шығып, оны қуар еді.',
          },
          arrows: [
            ['c3', 'd4'],
            ['b1', 'c3'],
          ],
        },
        {
          san: 'Nc6',
          lead: {
            en: 'Bring a piece that attacks d4 and looks at e5 as well.',
            ru: 'Выведите фигуру, которая нападёт на d4 и заодно посмотрит на e5.',
            kk: 'd4 сарбазына шабуыл жасап, әрі e5 сарбазына қарайтын тасты шығарыңыз.',
          },
          text: {
            en: 'The knight stands behind the c-pawn, which has already gone on, and hits both links of the chain. That is why the knight waited one move.',
            ru: 'Конь встал позади пешки c, которая уже ушла вперёд, и бьёт на оба звена цепи. Ради этого он и ждал один ход.',
            kk: 'Ат алға кетіп қалған c сарбазының артына тұрып, тізбектің екі буынына да қарайды. Бір жүріс күткені осы үшін.',
          },
          arrows: [
            ['c6', 'd4'],
            ['c6', 'e5'],
          ],
          also: [
            {
              san: 'Qb6',
              text: {
                en: 'The queen will go there anyway. Knight first keeps you flexible, but against most moves the two orders meet again.',
                ru: 'Ферзь туда всё равно пойдёт. Сначала коня — чуть гибче, но чаще всего оба порядка сходятся.',
                kk: 'Уәзір онда бәрібір барады. Алдымен ат шықса, таңдау көбірек, бірақ екі реттілік көбіне бір жерге келеді.',
              },
            },
          ],
          wrong: [
            {
              san: 'c4',
              text: {
                en: 'You take your own hand off d4. White’s chain has no worries any more, b3 opens lines on your side, and the kingside is all White’s.',
                ru: 'Вы сами сняли давление с d4. Белой цепи больше ничего не грозит, ход b3 вскроет линии на вашей стороне, а королевский фланг целиком их.',
                kk: 'd4 сарбазына қысымды өзіңіз алып тастадыңыз. Ақ тізбекке енді қауіп жоқ, b3 жүрісі сіз жақта жол ашады, ал патша қанаты түгел ақтардікі.',
              },
            },
          ],
        },
        {
          san: 'Nf3',
          text: {
            en: 'The knight guards d4 for the second time and e5 as well. White has two defenders on d4 now, not counting the queen behind.',
            ru: 'Конь второй раз защитил d4, да и e5 тоже. Теперь у d4 защитники — пешка c3 и конь, а за ними ещё ферзь.',
            kk: 'Ат d4 сарбазын екінші рет, e5 сарбазын да қорғады. Енді d4 шаршысын c3 сарбазы мен ат, олардың артында уәзір күзетеді.',
          },
          arrows: [
            ['f3', 'd4'],
            ['f3', 'e5'],
          ],
        },
        {
          san: 'Qb6',
          lead: {
            en: 'As a rule the queen stays at home for a while. Here she has a square where nothing can chase her yet, with two pawns in view.',
            ru: 'Обычно ферзю рано выходить. Но здесь есть поле, откуда его пока нечем прогнать, а видны сразу две пешки.',
            kk: 'Көп дебютте уәзірдің шығуына ерте. Бірақ мұнда оны әзірге ешкім қуа алмайтын, екі сарбаз бірден көрінетін шаршы бар.',
          },
          text: {
            en: 'Third attacker on d4, and b2 is attacked as well: the bishop from c1 may no longer leave without a thought. A quiet Be7 instead, and White would get everything protected in time.',
            ru: 'Третий нападающий на d4, да ещё b2 под боем: слону c1 теперь так просто не уйти. После спокойного Сe7 белые успели бы всё защитить.',
            kk: 'd4 сарбазына үшінші шабуылшы, оған қоса b2 де шабуыл астында: c1 пілі енді ойланбай кете алмайды. Орнына тыныш Сe7 жүрсеңіз, ақтар бәрін қорғап үлгерер еді.',
          },
          arrows: [
            ['b6', 'd4'],
            ['b6', 'b2'],
          ],
          also: [
            {
              san: 'Bd7',
              text: {
                en: 'A good developing move for your problem bishop. The queen comes to b6 next, and you are back in the same plan with the moves turned round.',
                ru: 'Проблемный слон вышел. Дальше ферзь пойдёт на b6, и получится тот же план с переставленными ходами.',
                kk: 'Қиын піліңіз шықты. Келесіде уәзір b6 шаршысына барады, сол жоспар шығады, тек жүрістердің орны ауысқан.',
              },
            },
            {
              san: 'Nge7',
              text: {
                en: 'The knight goes to f5 by this road anyway. Only watch the pawn on c5: White may take it and try to keep it with b4.',
                ru: 'Этой дорогой конь всё равно пойдёт на f5. Только следите за c5: белые могут взять её и удержать ходом b4.',
                kk: 'Ат бұл жолмен f5 шаршысына бәрібір барады. Тек c5 сарбазын қадағалаңыз: ақтар оны алып, b4 жүрісімен ұстап қалуы мүмкін.',
              },
            },
          ],
        },
        {
          san: 'Be2',
          text: {
            en: 'A careful move: the bishop leaves the d-file open, so the queen still guards d4 from home. White is ready to castle, and that will be the test.',
            ru: 'Осторожный ход: слон не загородил вертикаль d, и ферзь из дома защищает d4. Белые готовы рокироваться, и тут-то всё и решится.',
            kk: 'Абай жүріс: піл d тік жолын жаппады, уәзір d4 сарбазын орнынан қорғап тұр. Ақтар рокировкаға дайын, бәрі сонда шешіледі.',
          },
          arrows: [['e1', 'g1']],
          squares: ['e2'],
        },
        {
          san: 'cxd4',
          lead: {
            en: 'As long as the c-pawns face each other, White can take on c5 and slip out of the pressure. End that.',
            ru: 'Пока пешки c смотрят друг на друга, белые могут взять на c5 и уйти из-под давления. Закройте этот вопрос.',
            kk: 'c сарбаздары бетпе-бет тұрғанда ақтар c5 сарбазын алып, қысымнан құтыла алады. Осыны тоқтатыңыз.',
          },
          text: {
            en: 'The pawn on d4 loses its freedom: it cannot take any more, and no white pawn will ever protect it again. Only pieces can do that now, and pieces can be counted.',
            ru: 'Пешка d4 теперь никуда не денется: брать ей нечего, и ни одна белая пешка её больше не защитит. Остались фигуры, а их можно посчитать.',
            kk: 'd4 сарбазы енді ешқайда кетпейді: алатыны жоқ, оны бірде-бір ақ сарбаз қорғай алмайды. Тек тастар қалды, ал оларды санауға болады.',
          },
          arrows: [['c3', 'd4']],
          squares: ['d4'],
          also: [
            {
              san: 'Nge7',
              text: {
                en: 'If White takes on c5, your queen takes back. The exchange first is clearer, because the pawn on d4 can then no longer disappear.',
                ru: 'Если белые возьмут на c5, ферзь возьмёт в ответ. Но с размена начать яснее: тогда пешка d4 уже не исчезнет.',
                kk: 'Ақтар c5 сарбазын алса, уәзір қайтарып алады. Бірақ айырбастан бастаған айқынырақ: сонда d4 сарбазы енді жоғалып кетпейді.',
              },
            },
          ],
          wrong: [
            {
              san: 'c4',
              text: {
                en: 'You let go of d4, and there is something worse: White plays b3, the b-file opens, and your queen stands on it in the way.',
                ru: 'Вы отпустили d4, и это ещё не всё: белые сыграют b3, вертикаль b вскроется, а на ней стоит ваш ферзь.',
                kk: 'd4 сарбазын босатып жібердіңіз, оның үстіне ақтар b3 жүріп, b тік жолы ашылады, ал онда сіздің уәзіріңіз тұр.',
              },
            },
            {
              san: 'Be7',
              text: {
                en: 'Nothing is wrong with the bishop there, but it adds nobody against d4. White castles and has all the time in the world.',
                ru: 'Сам слон там неплох, но на d4 никого не прибавилось. Белые рокируются, и спешить им больше некуда.',
                kk: 'Пілдің орны жаман емес, бірақ d4 сарбазына шабуылшы қосылмады. Ақтар рокировка жасайды, асығатын ештеңе жоқ.',
              },
            },
          ],
        },
        {
          san: 'cxd4',
          text: {
            en: 'Two white pawns, one behind the other, and nobody beside them. The square b4 is free for your pieces, too.',
            ru: 'Две белые пешки одна за другой, а рядом никого. И поле b4 для ваших фигур освободилось.',
            kk: 'Екі ақ сарбаз бірінің артында бірі тұр, қасында ешкім жоқ. b4 шаршысы да тастарыңызға босады.',
          },
          arrows: [['d4', 'e5']],
          squares: ['d4'],
        },
        {
          san: 'Nge7',
          lead: {
            en: 'You need one more piece against d4. There is a fine square for it, two moves away.',
            ru: 'Против d4 нужна ещё одна фигура. Для неё есть отличное поле, до него два хода.',
            kk: 'd4 сарбазына қарсы тағы бір тас керек. Оған тамаша шаршы бар, ол екі жүріс жерде.',
          },
          text: {
            en: 'The knight cannot use f6, so it takes the road by e7 to f5. The threat is already in the air: when it lands, d4 has three attackers.',
            ru: 'На f6 коню нельзя, поэтому он идёт через e7 на f5. Угроза уже висит в воздухе: как только он встанет, на d4 будут смотреть трое.',
            kk: 'Атқа f6 шаршысы жабық, сондықтан ол e7 арқылы f5 шаршысына барады. Қауіп қазірдің өзінде бар: ол жеткенде d4 сарбазына үш шабуылшы қарайды.',
          },
          arrows: [
            ['e7', 'f5'],
            ['f5', 'd4'],
          ],
          also: [
            {
              san: 'Nh6',
              text: {
                en: 'The other road to f5. You only have to know that the bishop may take on h6, and that you then take on b2 before you take back.',
                ru: 'Другая дорога на f5. Надо только знать: слон может взять на h6, и тогда вы сначала берёте на b2, а уж потом на h6.',
                kk: 'f5 шаршысына екінші жол. Тек біліп қойыңыз: піл h6 шаршысында алуы мүмкін, сонда алдымен b2 сарбазын, содан кейін ғана h6 шаршысында аласыз.',
              },
            },
          ],
          wrong: [
            {
              san: 'Nxd4',
              text: {
                en: 'Count first. Two of yours attack the pawn, knight and queen guard it. The knight takes, then White’s queen takes yours: you have a pawn for a piece.',
                ru: 'Сначала посчитайте. Нападают двое, защищают тоже двое: конь и ферзь. После всех взятий у вас пешка за фигуру.',
                kk: 'Алдымен санаңыз. Шабуылдайтын екеу, қорғайтын да екеу: ат пен уәзір. Барлық алудан кейін сізде тас орнына бір сарбаз қалады.',
              },
            },
            {
              san: 'Bb4+',
              text: {
                en: 'A check that helps White: the knight comes to c3 with a gain of time, and your bishop no longer guards d6 from home.',
                ru: 'Шах на пользу белым: конь с темпом выйдет на c3, а ваш слон больше не стережёт поля d6 и c5.',
                kk: 'Ақтарға пайдалы шах: ат c3 шаршысына шығып үлгереді, ал піліңіз енді d6 мен c5 шаршыларын күзетпейді.',
              },
            },
          ],
        },
        {
          san: 'O-O',
          text: {
            en: 'White castles as one always does, and here it is a mistake. The knight from b1 had to hurry by a3 to c2 to give d4 one more guard. Now count.',
            ru: 'Белые рокируются, как всегда, но здесь это ошибка. Коню b1 надо было спешить через a3 на c2, чтобы d4 получила ещё одного защитника. А теперь считайте.',
            kk: 'Ақтар әдеттегідей рокировка жасады, бірақ мұнда бұл — қате. b1 шаршысындағы ат a3 арқылы c2 шаршысына асығып, d4 сарбазына тағы бір қорғаушы болуы керек еді. Енді санаңыз.',
          },
          mistake: true,
          squares: ['g1', 'd4'],
        },
        {
          san: 'Nf5',
          lead: {
            en: 'Bring the third attacker. White can find only two defenders in time.',
            ru: 'Подведите третьего нападающего. Защитников белые найдут только двух.',
            kk: 'Үшінші шабуылшыны әкеліңіз. Ақтар екі ғана қорғаушы таба алады.',
          },
          text: {
            en: 'Three against two. If the bishop comes to e3 to help, your queen takes on b2. That is what the queen on b6 was for: she looks at both pawns at once.',
            ru: 'Трое против двоих. Если на помощь придёт слон на e3, ферзь возьмёт на b2. Для того он и вышел на b6: смотреть на обе пешки сразу.',
            kk: 'Үшеу екеуге қарсы. Көмекке піл e3 шаршысына келсе, уәзір b2 сарбазын алады. Ол b6 шаршысына сол үшін шыққан: екі сарбазға бірден қарайды.',
          },
          arrows: [
            ['f5', 'd4'],
            ['c6', 'd4'],
            ['b6', 'd4'],
          ],
          wrong: [
            {
              san: 'Nxd4',
              text: {
                en: 'One move too early: the third attacker is not there yet. White takes twice on d4, and a piece is missing at the end.',
                ru: 'На ход раньше срока: третьего нападающего ещё нет. Белые возьмут на d4 дважды, и в конце вам не хватит фигуры.',
                kk: 'Бір жүріс ерте: үшінші шабуылшы әлі жеткен жоқ. Ақтар d4 шаршысында екі рет алады, соңында сізде бір тас кем болады.',
              },
            },
            {
              san: 'Bd7',
              text: {
                en: 'A useful move at any other time. Now the knight comes to c3 and a4 and hits your queen, and White is out of the danger.',
                ru: 'В другой раз ход полезный. Сейчас же конь через c3 и a4 нападёт на ферзя, и опасность для белых минует.',
                kk: 'Басқа уақытта пайдалы жүріс. Ал қазір ат c3 пен a4 арқылы уәзіріңізге шабуыл жасап, ақтар қауіптен құтылады.',
              },
            },
          ],
        },
        {
          san: 'Nc3',
          text: {
            en: 'White gives up on saving the pawn and develops. Watch this knight: from a4 it would attack your queen, from b5 the square c7.',
            ru: 'Спасти пешку нельзя, и белые просто развиваются. Следите за этим конём: с a4 он нападёт на ферзя, с b5 посмотрит на c7.',
            kk: 'Сарбазды құтқару мүмкін емес, ақтар жай ғана тас шығарды. Осы атқа қараңыз: ол a4 шаршысынан уәзіріңізге, b5 шаршысынан c7 шаршысына шабуыл жасайды.',
          },
          arrows: [
            ['c3', 'a4'],
            ['c3', 'b5'],
          ],
        },
        {
          san: 'Nfxd4',
          lead: {
            en: 'Time to collect. Two knights can take: which of them must stay where it is?',
            ru: 'Пора забирать. Взять могут оба коня. Который из них нужен на своём месте?',
            kk: 'Алатын уақыт келді. Екі ат та ала алады. Қайсысы орнында қалуы керек?',
          },
          text: {
            en: 'The knight from f5 has done its work and takes. The one on c6 stays: when the queen comes to d4 in a moment, it will be her only guard.',
            ru: 'Конь с f5 своё дело сделал, он и берёт. А конь c6 остаётся: сейчас на d4 придёт ферзь, и защитить его сможет только он.',
            kk: 'f5 шаршысындағы ат ісін бітірді, сондықтан сол алады. c6 шаршысындағысы қалады: қазір d4 шаршысына уәзір келеді, оны тек сол қорғай алады.',
          },
          arrows: [
            ['c6', 'd4'],
            ['b6', 'd4'],
          ],
          wrong: [
            {
              san: 'Ncxd4',
              text: {
                en: 'The wrong one. After the exchange nobody stands on c6, your queen dares not go to d4, and White gets time with the bishop.',
                ru: 'Не тот. После размена на c6 никого, ферзю на d4 идти страшно, и белые выиграют время слоном.',
                kk: 'Басқасы керек еді. Айырбастан кейін c6 шаршысында ешкім жоқ, уәзірдің d4 шаршысына баруы қауіпті, ақтар пілімен уақыт ұтады.',
              },
            },
          ],
        },
        {
          san: 'Nxd4',
          text: {
            en: 'White exchanges and attacks your knight on c6 for a moment. The white queen looks down the open file at d4.',
            ru: 'Белые меняются, и на миг ваш конь c6 под боем. По открытой вертикали на d4 смотрит белый ферзь.',
            kk: 'Ақтар айырбастады, c6 шаршысындағы атыңыз бір сәтке шабуыл астында. Ашық тік жолмен d4 шаршысына ақ уәзір қарап тұр.',
          },
          arrows: [
            ['d4', 'c6'],
            ['d1', 'd4'],
          ],
        },
        {
          san: 'Qxd4',
          lead: {
            en: 'Take back, and take with the piece that the knight on c6 protects and that attacks something at once.',
            ru: 'Берите назад — фигурой, которую прикроет конь c6 и которая сразу на что-то нападёт.',
            kk: 'Қайтарып алыңыз: c6 шаршысындағы ат қорғайтын, әрі бірден шабуыл жасайтын таспен.',
          },
          text: {
            en: 'A pawn up, and the next one on e5 is attacked. If White exchanges queens, your knight takes back in the middle of the board. The pressure you built with quiet moves has paid off.',
            ru: 'Лишняя пешка, и следующая, e5, под боем. Если белые разменяют ферзей, конь возьмёт и встанет посреди доски. Давление, которое вы копили тихими ходами, окупилось.',
            kk: 'Бір сарбаз артық, келесісі, e5, шабуыл астында. Ақтар уәзірлерді айырбастаса, ат қайтарып алып, тақта ортасына тұрады. Тыныш жүрістермен жиналған қысым нәтижесін берді.',
          },
          arrows: [
            ['c6', 'd4'],
            ['d4', 'e5'],
            ['d4', 'd1'],
          ],
          wrong: [
            {
              san: 'Nxd4',
              text: {
                en: 'Now the bishop comes to e3 and attacks the knight, and your queen stands behind it on the same diagonal. You have to give the pawn back.',
                ru: 'Теперь слон встанет на e3 и нападёт на коня, а за конём на той же диагонали ваш ферзь. Пешку придётся вернуть.',
                kk: 'Енді піл e3 шаршысына шығып, атқа шабуыл жасайды, ал аттың артында сол диагональда уәзіріңіз тұр. Сарбазды қайтаруға тура келеді.',
              },
            },
            {
              san: 'Bc5',
              text: {
                en: 'The knight on c6 is taken first. After bxc6 the other knight goes to a4 and forks your queen and your bishop.',
                ru: 'Сначала возьмут коня c6. После b:c6 второй конь прыгнет на a4 — вилка ферзю и слону.',
                kk: 'Алдымен c6 шаршысындағы атты алады. b:c6 жүрісінен кейін екінші ат a4 шаршысына секіріп, уәзір мен пілге шанышқы береді.',
              },
            },
          ],
        },
      ],
      end: {
        text: {
          en: 'A pawn up. The most dangerous answer is Nb5 with a jump to c7: exchange queens on d1 and step to d7 with the king. That looks odd and is safe, for without queens nobody can attack him. Then a6 drives the knight away, and you finish your development.',
          ru: 'Лишняя пешка ваша. Опаснее всего ответ Кb5 с прыжком на c7: разменяйте ферзей на d1 и пойдите королём на d7. Выглядит странно, но без ферзей нападать на него некому. Потом a6 прогонит коня, и вы закончите развитие.',
          kk: 'Бір сарбаз артық. Ең қауіпті жауап — Кb5, одан c7 шаршысына секіру: d1 шаршысында уәзірлерді айырбастап, патшамен d7 шаршысына жүріңіз. Оғаш көрінеді, бірақ уәзірсіз оған шабуылдайтын ешкім жоқ. Кейін a6 атты қуады, өрістетуді аяқтайсыз.',
        },
        arrows: [
          ['d4', 'd1'],
          ['e8', 'd7'],
          ['c3', 'b5'],
          ['a7', 'a6'],
        ],
      },
    },
    {
      id: 'bishop-d3',
      kind: 'trap',
      title: { en: 'The pawn on d4 as bait', ru: 'Приманка на d4', kk: 'd4 шаршысындағы жем' },
      about: {
        en: 'White puts the bishop on d3 and seems to forget about d4. The pawn may be taken, but not at once: there is a check on b5 that costs the queen. One preparing move, and the bait is simply a pawn.',
        ru: 'Белые ставят слона на d3 и как будто забывают про d4. Взять пешку можно, но не сразу: есть шах с b5, который стоит ферзя. Один подготовительный ход — и приманка станет просто пешкой.',
        kk: 'Ақтар пілін d3 шаршысына қойып, d4 сарбазын ұмытқандай болады. Оны алуға болады, бірақ бірден емес: b5 шаршысынан уәзірді ұтатын шах бар. Бір дайындық жүрісі жасалса, жем жай ғана сарбаз болып қалады.',
      },
      from: { line: 'main', move: '5... Qb6' },
      moves: [
        {
          san: 'Bd3',
          text: {
            en: 'The bishop looks at your kingside. It also stands on the d-file, and so the white queen no longer sees d4. An oversight, or a trap? Both, in a way.',
            ru: 'Слон смотрит на ваш королевский фланг. Но он встал на вертикали d, и ферзь больше не видит d4. Недосмотр или ловушка? Понемногу и то и другое.',
            kk: 'Піл патша қанатыңызға қарап тұр. Бірақ ол d тік жолында тұр, ақ уәзір енді d4 сарбазын көрмейді. Байқамады ма, әлде тұзақ па? Екеуі де бар.',
          },
          arrows: [
            ['d3', 'h7'],
            ['d1', 'd4'],
          ],
        },
        {
          san: 'cxd4',
          lead: {
            en: 'First make the target stand still, and only then think of taking it.',
            ru: 'Сначала закрепите цель на месте и только потом думайте о взятии.',
            kk: 'Алдымен нысананы орнында бекітіп, содан кейін ғана оны алуды ойлаңыз.',
          },
          text: {
            en: 'Now the target stands still. If you waited, White could take on c5 and gain time against your queen with b4.',
            ru: 'Теперь цель неподвижна. Промедлите — и белые возьмут на c5, а потом ходом b4 с темпом погонят ферзя.',
            kk: 'Енді нысана қозғалмайды. Кешіксеңіз, ақтар c5 сарбазын алып, кейін b4 жүрісімен уәзіріңізді қуар еді.',
          },
          arrows: [['c3', 'd4']],
          squares: ['d4'],
          also: [
            {
              san: 'Bd7',
              text: {
                en: 'The move you will need anyway. After dxc5 you take back with the bishop and stand well. The exchange first keeps the target on the board.',
                ru: 'Этот ход всё равно понадобится. На d:c5 вы возьмёте слоном и встанете хорошо. Но если начать с размена, цель никуда не денется.',
                kk: 'Бұл жүріс бәрібір керек болады. d:c5 жүрсе, пілмен қайтарып, жақсы орналасасыз. Бірақ айырбастан бастасаңыз, нысана тақтада қалады.',
              },
            },
          ],
          wrong: [
            {
              san: 'c4',
              text: {
                en: 'You chase the bishop to c2, where it stands even better, and let the pawn on d4 live in peace.',
                ru: 'Слон отойдёт на c2, где ему ещё лучше, а пешка d4 вздохнёт свободно.',
                kk: 'Піл бұдан да жақсы c2 шаршысына кетеді, ал d4 сарбазы еркін тыныстайды.',
              },
            },
          ],
        },
        {
          san: 'cxd4',
          text: {
            en: 'The bait is laid. Your knight and your queen attack d4, only the knight on f3 guards it. Before you take, look at the square b5.',
            ru: 'Приманка на месте. На d4 нападают конь и ферзь, защищает один конь f3. Но прежде чем брать, взгляните на поле b5.',
            kk: 'Жем орнында. d4 сарбазына ат пен уәзір шабуыл жасайды, оны жалғыз f3 шаршысындағы ат қорғайды. Бірақ алмас бұрын b5 шаршысына қараңыз.',
          },
          arrows: [['d3', 'b5']],
          squares: ['d4'],
        },
        {
          san: 'Bd7',
          lead: {
            en: 'What happens to your queen on d4 if the white bishop gives a check? Take that check away first.',
            ru: 'Что станет с ферзём на d4, если белый слон даст шах? Сначала уберите этот шах.',
            kk: 'Ақ піл шах берсе, d4 шаршысындағы уәзіріңізге не болады? Алдымен сол шахтың алдын алыңыз.',
          },
          text: {
            en: 'A modest move with a big effect: b5 is covered, and now you really threaten to take on d4. Your problem bishop has found its first job, too.',
            ru: 'Скромный ход с большими последствиями: b5 под присмотром, и теперь взятие на d4 — настоящая угроза. Да и проблемный слон нашёл себе дело.',
            kk: 'Кішіпейіл, бірақ әсері үлкен жүріс: b5 шаршысы бақылауда, енді d4 сарбазын алу — нағыз қауіп. Қиын піліңізге де жұмыс табылды.',
          },
          arrows: [['d7', 'b5']],
          squares: ['b5'],
          wrong: [
            {
              san: 'Nxd4',
              text: {
                en: 'The trap snaps shut. Knight takes, queen takes, and the bishop checks from b5: it has left the d-file, and the white queen takes yours.',
                ru: 'Ловушка захлопнулась. Конь берёт, ферзь берёт, и слон с b5 объявляет шах: вертикаль d открылась, и белый ферзь забирает вашего.',
                kk: 'Тұзақ жабылды. Ат алады, уәзір алады, сонда піл b5 шаршысынан шах береді: d тік жолы ашылып, ақ уәзір уәзіріңізді алады.',
              },
            },
            {
              san: 'Nge7',
              text: {
                en: 'Too slow for this moment: the knight comes to c3, the bishop goes back to c2, and suddenly d4 is well guarded.',
                ru: 'Сейчас слишком медленно: конь выйдет на c3, слон отойдёт на c2, и d4 вдруг хорошо защищена.',
                kk: 'Қазір тым баяу: ат c3 шаршысына шығады, піл c2 шаршысына шегінеді, d4 сарбазы кенет жақсы қорғалады.',
              },
            },
          ],
        },
        {
          san: 'O-O',
          text: {
            en: 'White castles and offers the pawn in earnest: for it there will be open lines and a lead in development. You may accept, if you know what comes next.',
            ru: 'Белые рокируются и отдают пешку всерьёз: взамен будут открытые линии и опережение в развитии. Принять можно, если знать, что дальше.',
            kk: 'Ақтар рокировка жасап, сарбазды шын береді: орнына ашық жолдар алып, тастарын тезірек шығарады. Әрі қарай не болатынын білсеңіз, алуға болады.',
          },
          squares: ['g1', 'd4'],
        },
        {
          san: 'Nxd4',
          lead: {
            en: 'b5 is covered now. Then nothing speaks against it any more.',
            ru: 'Поле b5 теперь под защитой. Больше ничто не мешает.',
            kk: 'b5 шаршысы енді қорғалған. Бұдан былай кедергі жоқ.',
          },
          text: {
            en: 'Now it is just a pawn: after the exchange the check on b5 meets your bishop. Leave it, and White plays Nc3 and has the centre for nothing.',
            ru: 'Теперь это просто пешка: после размена шах с b5 упрётся в вашего слона. Не возьмёте — белые сыграют Кc3 и получат центр даром.',
            kk: 'Енді бұл жай ғана сарбаз: айырбастан кейін b5 шаршысындағы шахқа піліңіз қарсы тұрады. Алмасаңыз, ақтар Кc3 жүріп, орталықты тегін алады.',
          },
          arrows: [
            ['b6', 'd4'],
            ['d7', 'b5'],
          ],
          wrong: [
            {
              san: 'Nge7',
              text: {
                en: 'You prepare what is ready already. When the knight comes to f5, the white bishop takes it, and d4 is out of danger.',
                ru: 'Вы готовите то, что уже готово. Когда конь придёт на f5, белый слон его возьмёт, и опасность для d4 минует.',
                kk: 'Дайын нәрсені тағы дайындайсыз. Ат f5 шаршысына келгенде, ақ піл оны алады да, d4 сарбазына қауіп қалмайды.',
              },
            },
          ],
        },
        {
          san: 'Nxd4',
          text: {
            en: 'White takes back, or rather lets you take back. The queen on d1 still has the bishop on d3 in front of her.',
            ru: 'Белые меняют коней. Ферзю d1 по-прежнему мешает собственный слон d3.',
            kk: 'Ақтар аттарды айырбастады. d1 уәзіріне бұрынғыдай өз d3 пілі кедергі.',
          },
          arrows: [['d1', 'd4']],
          squares: ['d4'],
        },
        {
          san: 'Qxd4',
          lead: {
            en: 'Collect the pawn. Where does your queen stand after that, and who can attack her?',
            ru: 'Заберите пешку. Где окажется ферзь и кто сможет на него напасть?',
            kk: 'Сарбазды алыңыз. Содан кейін уәзір қайда тұрады, оған кім шабуыл жасай алады?',
          },
          text: {
            en: 'You have a pawn more, and e5 is attacked. White has the freer pieces for it. So from here on the rule is: no more greed, develop.',
            ru: 'У вас лишняя пешка, и e5 под боем. У белых взамен фигуры живее. Поэтому дальше правило одно: не жадничать, а развиваться.',
            kk: 'Сізде бір сарбаз артық, e5 те шабуыл астында. Есесіне ақ тастар белсендірек. Сондықтан бұдан әрі бір ереже бар: ашкөздік жасамай, тас өрістету.',
          },
          arrows: [
            ['d4', 'e5'],
            ['d4', 'd3'],
          ],
        },
        {
          san: 'Nc3',
          text: {
            en: 'A piece comes out, and the threat is serious: a knight on b5 would hit your queen and c7 at the same time.',
            ru: 'Фигура вышла с серьёзной угрозой: конь с b5 ударит сразу и на ферзя, и на c7.',
            kk: 'Тас үлкен қауіппен шықты: ат b5 шаршысынан уәзіріңізге де, c7 шаршысына да бірден соққы береді.',
          },
          arrows: [
            ['c3', 'b5'],
            ['b5', 'c7'],
          ],
        },
        {
          san: 'a6',
          lead: {
            en: 'The white knight wants one particular square. Close it with the cheapest piece you have.',
            ru: 'Белый конь мечтает об одном поле. Закройте его самым дешёвым, что есть.',
            kk: 'Ақ ат бір шаршыны армандайды. Оны ең арзан тасыңызбен жабыңыз.',
          },
          text: {
            en: 'One small pawn keeps knight and bishop from b5. White’s lead has lost its sharpest point, and your extra pawn stays. After this you bring out the kingside.',
            ru: 'Одна маленькая пешка не пускает на b5 ни коня, ни слона. Самое острое у белых позади, а лишняя пешка на месте. Теперь выводите королевский фланг.',
            kk: 'Бір кішкентай сарбаз ат пен пілді b5 шаршысына жібермейді. Ақтардың ең өткір қаруы кетті, артық сарбаз орнында. Енді патша қанатындағы тастарды шығарыңыз.',
          },
          arrows: [['a6', 'b5']],
          squares: ['b5'],
          wrong: [
            {
              san: 'Qxe5',
              text: {
                en: 'A second pawn, and the lines open straight at your king: the rook comes to e1 with a gain of time, and d5 falls as well.',
                ru: 'Вторая пешка — и линии вскрываются прямо на вашего короля: ладья с темпом встанет на e1, а там и d5 пропадёт.',
                kk: 'Екінші сарбазды алсаңыз, жолдар тура патшаңызға ашылады: тура e1 шаршысына шабуылмен шығады, d5 сарбазы да кетеді.',
              },
            },
            {
              san: 'Ne7',
              text: {
                en: 'The knight comes to b5 and attacks the queen, with c7 to follow. If she takes on e5, the rook drives her on and the lines are open.',
                ru: 'Конь прыгнет на b5 и нападёт на ферзя, а дальше c7. Возьмёте на e5 — ладья погонит ферзя по открытым линиям.',
                kk: 'Ат b5 шаршысына секіріп, уәзірге шабуыл жасайды, артынан c7. e5 сарбазын алсаңыз, тура уәзірді ашық жолдармен қуады.',
              },
            },
            {
              san: 'Bc5',
              text: {
                en: 'The bishop comes to e3, attacks your queen, and behind her stands your own bishop. You have to run, and White has gained two moves.',
                ru: 'Слон встанет на e3 и нападёт на ферзя, а за ним стоит ваш же слон. Придётся убегать, и белые выиграют два хода.',
                kk: 'Піл e3 шаршысына шығып, уәзіріңізге шабуыл жасайды, ал оның артында өз піліңіз тұр. Қашуға тура келеді, ақтар екі жүріс ұтады.',
              },
            },
          ],
        },
      ],
      end: {
        text: {
          en: 'You are a pawn up and White is ahead in development, so play for safety: the knight goes by e7 to c6. If a knight on e2 attacks the queen, step back to b6. If a bishop on e3 does, b6 is on its diagonal too: then take on e5. Without that need leave e5 alone until your king has a home. With every exchange your extra pawn grows.',
          ru: 'Лишняя пешка у вас, а в развитии впереди белые, поэтому играйте надёжно: конь через e7 идёт на c6. Нападёт на ферзя конь с e2 — отойдите на b6. А если слон с e3, туда нельзя: b6 на той же диагонали. Тогда берите на e5. Без нужды эту пешку не трогайте, пока король не устроен. С каждым разменом лишняя пешка весит больше.',
          kk: 'Сізде бір сарбаз артық, ал ақ тастар тезірек шықты, сондықтан сенімді ойнаңыз: ат e7 арқылы c6 шаршысына барады. Уәзірге e2 шаршысынан ат шабуыл жасаса, b6 шаршысына шегініңіз. Ал e3 шаршысынан піл шабуыл жасаса, ол жаққа болмайды: b6 сол диагональда. Онда e5 сарбазын алыңыз. Қажетсіз оған тиіспеңіз: алдымен патша орнықсын.',
        },
        arrows: [
          ['g8', 'e7'],
          ['e7', 'c6'],
          ['d4', 'e5'],
          ['a8', 'c8'],
        ],
      },
    },
    {
      id: 'exchange',
      kind: 'line',
      title: { en: 'The exchange: 3. exd5', ru: 'Размен: 3. e:d5', kk: 'Айырбас: 3. e:d5' },
      about: {
        en: 'White takes on d5, and the French changes its face: the e-file is open and the bishop on c8 is free. The position is a mirror, so nobody is better. What counts is who puts the pieces better, and who sees the rook check on e1.',
        ru: 'Белые берут на d5, и французская меняет лицо: вертикаль e открыта, слон c8 свободен. Позиция как в зеркале, и никому не лучше. Важно, кто удачнее расставит фигуры и кто помнит о шахе ладьёй с e1.',
        kk: 'Ақтар d5 сарбазын алады, француз қорғанысы мүлде өзгереді: e тік жолы ашық, c8 пілі бос. Позиция айнадағыдай, ешкімнің артықшылығы жоқ. Кім тастарын дұрыс қояды және e1 шаршысындағы тура шахын кім ұмытпайды, бәрі содан.',
      },
      from: { line: 'main', move: '2... d5' },
      moves: [
        {
          san: 'exd5',
          text: {
            en: 'White looks for a quiet game. But the exchange does you a favour: the pawn on e6, the prison door of your bishop, is about to go.',
            ru: 'Белые ищут спокойной игры. Но размен оказывает вам услугу: пешка e6, дверь темницы вашего слона, сейчас исчезнет.',
            kk: 'Ақтар тыныш ойын іздейді. Бірақ айырбас сізге көмектеседі: піліңіздің зынданының есігі болған e6 сарбазы қазір кетеді.',
          },
          squares: ['e6', 'c8'],
        },
        {
          san: 'exd5',
          lead: {
            en: 'Take back so that your worst piece comes to life.',
            ru: 'Возьмите так, чтобы ожила ваша худшая фигура.',
            kk: 'Ең нашар тасыңыз тірілетіндей етіп қайтарып алыңыз.',
          },
          text: {
            en: 'The bishop on c8 sees all the way to h3. Everything the French is accused of has gone with one move. Now it is a race for good squares on the open e-file.',
            ru: 'Слон c8 видит до самого h3. Всё, в чём упрекают французскую, исчезло за один ход. Теперь начинается спор за хорошие поля и открытую вертикаль e.',
            kk: 'c8 пілі h3 шаршысына дейін көреді. Француз қорғанысына айтылатын сынның бәрі бір жүрісте жоғалды. Енді жақсы шаршылар мен ашық e тік жолы үшін жарыс басталады.',
          },
          arrows: [
            ['c8', 'g4'],
            ['c8', 'h3'],
          ],
          wrong: [
            {
              san: 'Qxd5',
              text: {
                en: 'The queen comes out for the knight to attack: Nc3 or c4 gains a move. And the pawn on e6 still locks your bishop in.',
                ru: 'Ферзь вышел под удар: Кc3 или c4 выигрывают темп. А пешка e6 всё так же держит слона взаперти.',
                kk: 'Уәзір соққыға өзі шықты: Кc3 не c4 жүрісі уақыт ұтады. Ал e6 сарбазы піліңізді бұрынғыдай қамап тұр.',
              },
            },
          ],
        },
        {
          san: 'Nf3',
          text: {
            en: 'White develops towards e5. Everything is equal, move for move, and White is one tempo ahead. That is worth something only if it is used.',
            ru: 'Белые развиваются и смотрят на e5. Всё поровну, ход в ход, просто белые на один темп впереди. Толк от него будет, только если им воспользоваться.',
            kk: 'Ақтар e5 шаршысына қарап, тас шығарды. Бәрі тең, жүріске жүріс, тек ақтар бір жүріс алда. Пайдаланбаса, оның мәні жоқ.',
          },
          arrows: [['f3', 'e5']],
        },
        {
          san: 'Nf6',
          lead: {
            en: 'The e-pawns are gone, and nobody can chase a knight from its natural square. Use that.',
            ru: 'Пешек e больше нет, и с законного поля коня никто не прогонит. Пользуйтесь.',
            kk: 'e сарбаздары жоқ, атты табиғи шаршысынан ешкім қуа алмайды. Соны пайдаланыңыз.',
          },
          text: {
            en: 'In the other lines the pawn on e5 keeps the knight from this square; here it is yours. The knight looks at e4, where it may settle later, and clears the way for castling.',
            ru: 'В других вариантах это поле отнимает пешка e5, а здесь оно ваше. Конь смотрит на e4, где позже может встать, и освобождает дорогу рокировке.',
            kk: 'Басқа нұсқаларда бұл шаршыны e5 сарбазы тартып алады, мұнда ол сіздікі. Ат кейін тұруы мүмкін e4 шаршысына қарайды және рокировкаға жол ашады.',
          },
          arrows: [
            ['f6', 'e4'],
            ['f6', 'g4'],
          ],
          also: [
            {
              san: 'Bd6',
              text: {
                en: 'The bishop first is just as good. Then remember that the knight may also go to e7, where no bishop from g5 can pin it.',
                ru: 'Слона вперёд — ничуть не хуже. Тогда помните: конь может пойти и на e7, где его не свяжет слон с g5.',
                kk: 'Алдымен піл шықса да кем емес. Онда есте сақтаңыз: ат e7 шаршысына да бара алады, оны g5 пілі байлай алмайды.',
              },
            },
          ],
          wrong: [
            {
              san: 'c5',
              text: {
                en: 'Lively, but White gives a check from b5, and your king is still in the middle of an open file. When you take back on c5, your d-pawn will stand alone.',
                ru: 'Живо, но белые дадут шах с b5, а ваш король стоит на открытой вертикали. К тому же после размена на c5 пешка d5 останется одна.',
                kk: 'Белсенді, бірақ ақтар b5 шаршысынан шах береді, ал патшаңыз ашық тік жолда тұр. Оның үстіне c5 шаршысындағы айырбастан кейін d5 сарбазы жалғыз қалады.',
              },
            },
          ],
        },
        {
          san: 'Bd3',
          text: {
            en: 'The best square for this bishop: it looks at h7 and keeps your knight out of e4 for now.',
            ru: 'Лучшее место для этого слона: он смотрит на h7 и пока не пускает коня на e4.',
            kk: 'Бұл пілдің ең жақсы орны: h7 сарбазына қарап, атыңызды әзірге e4 шаршысына жібермейді.',
          },
          arrows: [
            ['d3', 'h7'],
            ['d3', 'e4'],
          ],
        },
        {
          san: 'Bd6',
          lead: {
            en: 'What works for White works for you as well. Which diagonal points at the place where the white king will live?',
            ru: 'Что хорошо для белых, хорошо и для вас. Какая диагональ ведёт туда, где поселится белый король?',
            kk: 'Ақтарға жақсы нәрсе сізге де жақсы. Қай диагональ ақ патша тұратын жерге апарады?',
          },
          text: {
            en: 'The bishop aims at h2 and lets you castle on the next move. On e7 it would only stand in the way of the rook that wants to use the e-file.',
            ru: 'Слон целится в h2, и уже следующим ходом можно рокироваться. На e7 он только мешал бы ладье, которой нужна вертикаль e.',
            kk: 'Піл h2 сарбазын көздейді, келесі жүрісте рокировка жасауға болады. e7 шаршысында ол e тік жолы керек тураға кедергі болар еді.',
          },
          arrows: [
            ['d6', 'h2'],
            ['e8', 'g8'],
          ],
          also: [
            {
              san: 'Be7',
              text: {
                en: 'Quiet and sound: no check on the e-file will ever bother you. The bishop only sees less from there.',
                ru: 'Тихо и надёжно: никакой шах по вертикали e вам не страшен. Просто оттуда слон видит меньше.',
                kk: 'Тыныш әрі сенімді: e тік жолындағы ешқандай шах қорқынышты емес. Тек піл ол жерден азырақ көреді.',
              },
            },
          ],
        },
        {
          san: 'O-O',
          text: {
            en: 'White is ready first, and there is something behind it: the rook wants to give a check from e1. Think of that before you develop another piece.',
            ru: 'Белые успели первыми, и не просто так: ладья хочет дать шах с e1. Вспомните об этом, прежде чем выводить следующую фигуру.',
            kk: 'Ақтар бірінші үлгерді, оның астарында ой бар: тура e1 шаршысынан шах бергісі келеді. Келесі тасты шығармас бұрын соны ойлаңыз.',
          },
          arrows: [
            ['f1', 'e1'],
            ['e1', 'e8'],
          ],
          squares: ['g1'],
        },
        {
          san: 'O-O',
          lead: {
            en: 'A white rook is looking for the open file on which your king stands. What is more urgent than any other move?',
            ru: 'Белая ладья ищет открытую вертикаль, на которой стоит ваш король. Какой ход срочнее всех?',
            kk: 'Ақ тура патшаңыз тұрған ашық тік жолға шықпақ. Қай жүріс бәрінен шұғыл?',
          },
          text: {
            en: 'The king steps off the open file in time, and your own rook gets ready for e8. One more developing move would have run into Re1+, and a pinned bishop on e7.',
            ru: 'Король вовремя ушёл с открытой вертикали, а ваша ладья готовится на e8. Выведи вы ещё одну фигуру — последовал бы Лe1+ и связанный слон на e7.',
            kk: 'Патша ашық тік жолдан дер кезінде кетті, тураңыз e8 шаршысына дайындалады. Тағы бір тас шығарсаңыз, Лe1+ болып, e7 шаршысында байланған піл қалар еді.',
          },
          arrows: [['f8', 'e8']],
          squares: ['g8'],
          wrong: [
            {
              san: 'Bg4',
              text: {
                en: 'A good move one tempo too soon: the rook gives a check on e1, your bishop has to go back to e7, and there it is pinned.',
                ru: 'Хороший ход, но на темп раньше: ладья даст шах с e1, слону придётся вернуться на e7, и там он связан.',
                kk: 'Жақсы жүріс, бірақ бір жүріс ерте: тура e1 шаршысынан шах береді, піл e7 шаршысына қайтуға мәжбүр, сонда байланып қалады.',
              },
            },
            {
              san: 'Nc6',
              text: {
                en: 'The knight does not help the king. After Re1+ the bishop goes back to e7, and you have lost two moves in a position where only moves count.',
                ru: 'Королю этот конь не поможет. После Лe1+ слон вернётся на e7, и вы потеряете два хода там, где только ходы и важны.',
                kk: 'Бұл ат патшаға көмектеспейді. Лe1+ жүрісінен кейін піл e7 шаршысына қайтады, тек жүріс маңызды позицияда екі жүріс жоғалтасыз.',
              },
            },
          ],
        },
        {
          san: 'Bg5',
          text: {
            en: 'White pins your knight to the queen. The threat is small, but it is the first one of the game: the knight guards d5.',
            ru: 'Белые связывают коня с ферзём. Угроза невелика, но она первая в этой партии: конь ведь защищает d5.',
            kk: 'Ақтар атты уәзірге байлады. Қауіп үлкен емес, бірақ бұл партиядағы біріншісі: ат d5 сарбазын қорғап тұр ғой.',
          },
          arrows: [
            ['g5', 'f6'],
            ['f6', 'd5'],
          ],
        },
        {
          san: 'Bg4',
          lead: {
            en: 'Your light-squared bishop is free this time. Let it do to the white knight what has just been done to yours.',
            ru: 'Белопольный слон на этот раз свободен. Пусть сделает с белым конём то, что сейчас сделали с вашим.',
            kk: 'Ақ шаршылы піліңіз бұл жолы бос. Атыңызға не істелсе, ол ақ атқа соны істесін.',
          },
          text: {
            en: 'A pin against a pin. The bishop that is usually shut in all game is the more active one here. If White breaks yours with h3, it can go to h5 and stay.',
            ru: 'Связка на связку. Слон, который обычно сидит взаперти всю партию, здесь самый активный. На h3 он уйдёт на h5 и никуда не денется.',
            kk: 'Байламға байлам. Әдетте бүкіл партияда қамалып отыратын піл мұнда ең белсендісі. h3 жүрсе, h5 шаршысына барып, байламды сақтайды.',
          },
          arrows: [
            ['g4', 'f3'],
            ['f3', 'd1'],
          ],
          also: [
            {
              san: 'h6',
              text: {
                en: 'Ask the bishop at once. After Bh4 you know where it stands, and Bg4 follows. The pawn on h6 also gives your king air.',
                ru: 'Сразу спросить слона. После Сh4 ясно, где он стоит, а потом Сg4. Да и королю от пешки h6 легче дышать.',
                kk: 'Пілден бірден сұрау. Сh4 жүрісінен кейін оның орны белгілі, содан соң Сg4. h6 сарбазы патшаға қашатын шаршы да береді.',
              },
            },
            {
              san: 'Re8',
              text: {
                en: 'The rook takes the open file first, a good principle. The pin can wait a move, but White may use that move for h3.',
                ru: 'Ладья первой берёт открытую вертикаль, принцип верный. Связка подождёт ход, но белые за это время могут сыграть h3.',
                kk: 'Тура ашық тік жолды бірінші алады, қағида дұрыс. Байлам бір жүріс күте алады, бірақ ақтар сол уақытта h3 жүріп үлгеруі мүмкін.',
              },
            },
          ],
        },
        {
          san: 'Nbd2',
          text: {
            en: 'The second knight protects the first, so that you cannot spoil the pawns in front of the king by taking on f3.',
            ru: 'Второй конь прикрывает первого: теперь взятием на f3 пешки перед королём не испортить.',
            kk: 'Екінші ат біріншісін қорғады: енді f3 шаршысында алып, патшаның алдындағы сарбаздарды бұза алмайсыз.',
          },
          arrows: [
            ['d2', 'f3'],
            ['d2', 'f1'],
          ],
        },
        {
          san: 'Nbd7',
          lead: {
            en: 'One of your knights is pinned. Bring the other one to its side.',
            ru: 'Один из ваших коней связан. Поставьте ему в помощь второго.',
            kk: 'Аттарыңыздың бірі байланған. Екіншісін соған көмекке әкеліңіз.',
          },
          text: {
            en: 'If the bishop takes on f6 now, the other knight takes back, and the pawns in front of your king stay together. On c6 it would block your c-pawn, which has to protect d5.',
            ru: 'Теперь на взятие f6 ответит второй конь, и пешки перед королём останутся целы. С c6 он мешал бы пешке c, а ей надо защищать d5.',
            kk: 'Енді f6 шаршысында алса, екінші ат қайтарады, патшаның алдындағы сарбаздар бүтін қалады. c6 шаршысында ол d5 сарбазын қорғайтын c сарбазына кедергі болар еді.',
          },
          arrows: [
            ['d7', 'f6'],
            ['c7', 'c6'],
          ],
          also: [
            {
              san: 'c5',
              text: {
                en: 'More active: you attack d4 and take the risk of a lonely pawn on d5. Fully playable; the line keeps things firm.',
                ru: 'Активнее: нападение на d4 ценой одинокой пешки d5. Так вполне можно; в этом варианте выбирают прочность.',
                kk: 'Белсендірек: d4 сарбазына шабуыл, бірақ d5 сарбазы жалғыз қалуы мүмкін. Әбден болады, ал бұл нұсқада беріктікті таңдаймыз.',
              },
            },
          ],
        },
        {
          san: 'c3',
          text: {
            en: 'White makes d4 firm and opens the way for the queen to c2, from where she would look at h7 together with the bishop.',
            ru: 'Белые укрепили d4 и открыли ферзю дорогу на c2: оттуда он вместе со слоном посмотрит на h7.',
            kk: 'Ақтар d4 сарбазын нығайтып, уәзірге c2 шаршысына жол ашты: одан ол пілмен бірге h7 сарбазына қарайды.',
          },
          arrows: [
            ['c3', 'd4'],
            ['d1', 'c2'],
          ],
        },
        {
          san: 'c6',
          lead: {
            en: 'Do the same: give your centre pawn a base, and your queen a way out of the pin.',
            ru: 'Сделайте то же самое: дайте центральной пешке опору, а ферзю — выход из связки.',
            kk: 'Сіз де солай етіңіз: орталық сарбазыңызға тірек, уәзірге байламнан шығатын жол беріңіз.',
          },
          text: {
            en: 'Now d5 needs no piece to protect it, and the queen can go to c7. There she stands behind the bishop, both look at h2, and the pin on f6 is over.',
            ru: 'Теперь d5 обходится без защиты фигур, а ферзь может пойти на c7. Там он встанет за слоном, вдвоём они посмотрят на h2, и связки на f6 больше нет.',
            kk: 'Енді d5 сарбазына тастың қорғауы керек емес, уәзір c7 шаршысына бара алады. Онда ол пілдің артына тұрып, екеуі h2 сарбазына қарайды, f6 шаршысындағы байлам да бітеді.',
          },
          arrows: [
            ['c6', 'd5'],
            ['d8', 'c7'],
          ],
          also: [
            {
              san: 'h6',
              text: {
                en: 'Just as useful. The bishop has to say whether it takes on f6 or steps back to h4. Then c6 follows all the same.',
                ru: 'Не менее полезно. Слону придётся решить: взять на f6 или отойти на h4. А c6 последует всё равно.',
                kk: 'Бұдан кем емес. Піл шешуі керек: f6 шаршысында ала ма, h4 шаршысына шегіне ме. Ал c6 бәрібір жүріледі.',
              },
            },
          ],
        },
      ],
      end: {
        text: {
          en: 'Level, and you have no problem piece: that is a success in the French. Queen to c7, a rook to e8, and offer the exchange of bishops by h5 and g6, for the one on d3 is White’s best. Later a knight may land on e4. Do not rush: in a mirror the first careless move loses.',
          ru: 'Равенство, и ни одной проблемной фигуры: для французской это успех. Ферзь на c7, ладья на e8, а слоном через h5 и g6 предложите размен: белый слон d3 у них лучший. Потом конь может встать на e4. Не спешите: в такой позиции проигрывает тот, кто первым зазевался.',
          kk: 'Ойын тең, қиын тасыңыз да жоқ: француз қорғанысы үшін бұл — жетістік. Уәзір c7, тура e8 шаршысына, ал піл h5 пен g6 арқылы айырбас ұсынады: d3 пілі — ақтардың ең жақсы тасы. Кейін ат e4 шаршысына тұруы мүмкін. Асықпаңыз: мұнда бірінші аңғалдық жасаған жеңіледі.',
        },
        arrows: [
          ['d8', 'c7'],
          ['f8', 'e8'],
          ['g4', 'h5'],
          ['h5', 'g6'],
        ],
      },
    },
    {
      id: 'knight-c3',
      kind: 'line',
      title: {
        en: 'The knight protects: 3. Nc3',
        ru: 'Конь защищает: 3. Кc3',
        kk: 'Ат қорғайды: 3. Кc3',
      },
      about: {
        en: 'White guards e4 with a piece and pushes to e5 only when your knight can be hit. The plan stays the same: c5 against d4, and then f6 against e5. One thing is new: castle too early here, and a bishop crashes in on h7.',
        ru: 'Белые защищают e4 фигурой, а на e5 идут, когда можно ударить по коню. План прежний: c5 против d4, потом f6 против e5. Новое одно: рокируетесь здесь слишком рано — и слон врежется в h7.',
        kk: 'Ақтар e4 сарбазын таспен қорғап, атыңызға соққы беретін сәтте ғана e5 жүреді. Жоспар бұрынғыдай: d4 сарбазына қарсы c5, кейін e5 сарбазына қарсы f6. Бір жаңалық бар: мұнда тым ерте рокировка жасасаңыз, піл h7 шаршысына соғады.',
      },
      from: { line: 'main', move: '2... d5' },
      moves: [
        {
          san: 'Nc3',
          text: {
            en: 'The knight protects e4 and attacks d5. But it stands in front of the c-pawn: this time White cannot support d4 with c3. Keep that in mind.',
            ru: 'Конь держит e4 и бьёт на d5. Но он загородил пешку c: поддержать d4 ходом c3 белые уже не смогут. Запомните это.',
            kk: 'Ат e4 сарбазын қорғап, d5 сарбазына соққы береді. Бірақ c сарбазының алдында тұр: ақтар d4 сарбазын c3 жүрісімен қолдай алмайды. Осыны есте сақтаңыз.',
          },
          arrows: [
            ['c3', 'e4'],
            ['c3', 'd5'],
          ],
          squares: ['c2'],
        },
        {
          san: 'Nf6',
          lead: {
            en: 'The pawn on e4 has one guard. Ask White at once what is going to happen to it.',
            ru: 'У пешки e4 один защитник. Сразу спросите белых, что с ней будет.',
            kk: 'e4 сарбазында бір қорғаушы бар. Оған не болатынын ақтардан бірден сұраңыз.',
          },
          text: {
            en: 'A second attack on e4: White has to exchange or push. You invite the push on purpose, for then the foot of the chain on d4 has no pawn to hold it.',
            ru: 'Второе нападение на e4: белым надо менять или идти вперёд. Вы сами зовёте пешку на e5: у основания цепи, на d4, не останется пешечной опоры.',
            kk: 'e4 сарбазына екінші шабуыл: ақтар не айырбастайды, не алға жүреді. Сарбазды e5 шаршысына әдейі шақырасыз: сонда тізбектің табанын, d4 сарбазын, басқа сарбаз тірей алмайды.',
          },
          arrows: [
            ['f6', 'e4'],
            ['f6', 'd5'],
          ],
          also: [
            {
              san: 'dxe4',
              text: {
                en: 'The calm way: the tension is gone, and you develop in peace with Nd7 and Nf6. White has a little more room and you have no worries.',
                ru: 'Спокойный путь: напряжение снято, и вы развиваетесь ходами Кd7 и Кf6. У белых чуть просторнее, у вас никаких забот.',
                kk: 'Тыныш жол: шиеленіс басылды, Кd7 мен Кf6 арқылы тас өрістетесіз. Ақтардың орны сәл кең, сізде уайым жоқ.',
              },
            },
            {
              san: 'Bb4',
              text: {
                en: 'A famous move that pins the knight. It is good and sharp: after e5 the white queen comes to g4 and hits g7. Learn it later if you like the French.',
                ru: 'Знаменитый ход, конь связан. Он хорош, но остёр: после e5 ферзь выходит на g4 и бьёт по g7. Выучите его позже, если полюбите французскую.',
                kk: 'Әйгілі жүріс, ат байланды. Жақсы, бірақ өткір: e5 жүрісінен кейін ақ уәзір g4 шаршысына шығып, g7 сарбазына соғады. Француз қорғанысы ұнаса, кейін үйренерсіз.',
              },
            },
          ],
          wrong: [
            {
              san: 'c5',
              text: {
                en: 'Right blow, wrong moment: White takes on d5 and checks from b5, and you are left with a lonely pawn on d5 that the knight already attacks.',
                ru: 'Удар верный, момент нет: белые возьмут на d5 и дадут шах с b5, а у вас останется одинокая d5, на которую уже смотрит конь.',
                kk: 'Соққы дұрыс, уақыты емес: ақтар d5 сарбазын алып, b5 шаршысынан шах береді, сізде ат қарап тұрған жалғыз d5 сарбазы қалады.',
              },
            },
          ],
        },
        {
          san: 'e5',
          text: {
            en: 'As invited. The knight has to move, but now look at d4: queen and nothing else. The c-pawn is stuck behind its own knight.',
            ru: 'Как и приглашали. Коню пора уходить, но посмотрите на d4: один ферзь и больше никого. Пешка c застряла за своим же конём.',
            kk: 'Шақырғаныңыздай болды. Ат кетуі керек, бірақ d4 сарбазына қараңыз: уәзірден басқа ешкім жоқ. c сарбазы өз атының артында қалып қойды.',
          },
          arrows: [
            ['e5', 'f6'],
            ['d4', 'e5'],
          ],
        },
        {
          san: 'Nfd7',
          lead: {
            en: 'The knight must go. Choose the square from which it still troubles e5 and helps the c-pawn.',
            ru: 'Коню надо уйти. Выберите поле, откуда он тревожит e5 и помогает пешке c.',
            kk: 'Ат кетуі керек. e5 сарбазын мазалап, c сарбазына көмектесетін шаршыны таңдаңыз.',
          },
          text: {
            en: 'It shuts in the bishop for a while, and it is still the best square: from here the knight attacks e5 and supports c5. Both blows of your plan are prepared.',
            ru: 'Слону он на время закрыл дорогу, и всё же поле лучшее: отсюда конь бьёт на e5 и поддерживает c5. Оба удара вашего плана готовы.',
            kk: 'Пілдің жолын уақытша жапты, сонда да ең жақсы шаршы осы: ат осыдан e5 сарбазына соғып, c5 жүрісін қолдайды. Жоспардың екі соққысы да дайын.',
          },
          arrows: [
            ['d7', 'e5'],
            ['d7', 'c5'],
          ],
          wrong: [
            {
              san: 'Ne4',
              text: {
                en: 'Bold, but White takes, and your pawn on e4 is cut off from the others. White can attack it whenever it suits.',
                ru: 'Смело, но белые возьмут, и пешка e4 окажется отрезана от своих. Нападут на неё, когда захотят.',
                kk: 'Батыл жүріс, бірақ ақтар алады да, e4 сарбазы басқалардан бөлініп қалады. Оған қалаған кезде шабуыл жасайды.',
              },
            },
            {
              san: 'Ng8',
              text: {
                en: 'Back home, and two moves are gone for nothing. White has a pawn on e5, a knight on c3, and it is White’s move.',
                ru: 'Обратно домой, и двух ходов как не бывало. У белых пешка на e5, конь на c3 — и ещё их ход.',
                kk: 'Үйге қайтты, екі жүріс босқа кетті. Ақтарда e5 сарбазы мен c3 шаршысындағы ат бар, жүріс те олардікі.',
              },
            },
          ],
        },
        {
          san: 'Nf3',
          text: {
            en: 'White protects both pawns with one knight. That looks thrifty, but one guard for two tasks is easily overworked.',
            ru: 'Белые защитили обе пешки одним конём. Экономно, но один сторож на два поста легко не справится.',
            kk: 'Ақтар екі сарбазды бір атпен қорғады. Үнемді көрінеді, бірақ екі орынға бір күзетші аздық етеді.',
          },
          arrows: [
            ['f3', 'd4'],
            ['f3', 'e5'],
          ],
        },
        {
          san: 'c5',
          lead: {
            en: 'The knight from d7 is ready to help. Strike where White cannot support with a pawn.',
            ru: 'Конь d7 готов помочь. Бейте туда, где белым не подпереть пешкой.',
            kk: 'd7 шаршысындағы ат көмекке дайын. Ақтар сарбазбен тірей алмайтын жерге соғыңыз.',
          },
          text: {
            en: 'Remember c3 in the main line? Here White has no such move. The centre has to be given up or defended by pieces, and if White takes on c5, you develop with every recapture.',
            ru: 'Помните ход c3 в главном варианте? Здесь его нет. Центр придётся отдать или защищать фигурами, а на взятие c5 вы ответите с развитием.',
            kk: 'Негізгі нұсқадағы c3 жүрісін ұмытқан жоқсыз ба? Мұнда ол жоқ. Орталықты беруге не тастармен қорғауға тура келеді, ал c5 шаршысында алса, қайтарып алған әр тасыңыз ойынға шығады.',
          },
          arrows: [
            ['c5', 'd4'],
            ['d7', 'c5'],
          ],
          also: [
            {
              san: 'Be7',
              text: {
                en: 'You may prepare first. Against the knight on f3 the blow is already possible, and the bishop may get to c5 in one move later.',
                ru: 'Можно сначала подготовиться. Но удар возможен уже сейчас, а слон потом, может быть, попадёт на c5 сразу, за один ход.',
                kk: 'Алдымен дайындалуға болады. Бірақ соққы қазір де мүмкін, ал піл кейін c5 шаршысына бірден, бір жүрісте шығуы мүмкін.',
              },
            },
          ],
          wrong: [
            {
              san: 'b6',
              text: {
                en: 'The knight on f3 jumps to g5, and e6 becomes a target: the bishop that protected it wants to go to b7.',
                ru: 'Конь с f3 прыгнет на g5, и целью станет e6: ведь слон, который её защищал, собрался на b7.',
                kk: 'f3 шаршысындағы ат g5 шаршысына секіріп, e6 сарбазы нысанаға айналады: оны қорғайтын піл b7 шаршысына кетпек.',
              },
            },
          ],
        },
        {
          san: 'dxc5',
          text: {
            en: 'White gives up the centre pawn to be rid of the pressure. Now e5 stands without its base, only pieces hold it.',
            ru: 'Белые отдают центральную пешку, чтобы избавиться от давления. Теперь e5 осталась без опоры, её держат одни фигуры.',
            kk: 'Ақтар қысымнан құтылу үшін орталық сарбазын береді. Енді e5 сарбазы тірексіз қалды, оны тек тастар қорғайды.',
          },
          squares: ['c5', 'e5'],
        },
        {
          san: 'Nc6',
          lead: {
            en: 'The pawn on c5 will not run away. What is more important: which white pawn has just lost its support?',
            ru: 'Пешка c5 никуда не убежит. Важнее другое: какая белая пешка только что лишилась опоры?',
            kk: 'c5 сарбазы ешқайда кетпейді. Маңыздысы басқа: қай ақ сарбаз жаңа ғана тірегінен айырылды?',
          },
          text: {
            en: 'Two knights look at e5, so White must defend at once, and you take on c5 afterwards with the bishop, in one move. No hurry: White cannot keep that pawn.',
            ru: 'Два коня смотрят на e5, и белым надо защищаться сейчас же, а c5 вы потом возьмёте слоном сразу, без потери хода. Спешить некуда: удержать эту пешку белые не смогут.',
            kk: 'Екі ат e5 сарбазына қарап тұр, ақтар бірден қорғануға мәжбүр, ал c5 сарбазын кейін пілмен бір жүрісте аласыз. Асықпаңыз: ақтар ол сарбазды сақтай алмайды.',
          },
          arrows: [
            ['c6', 'e5'],
            ['d7', 'e5'],
          ],
          also: [
            {
              san: 'Bxc5',
              text: {
                en: 'At once is good too. The order of the line only makes White answer first, and White has less choice then.',
                ru: 'Сразу тоже хорошо. Порядок этого варианта просто заставляет белых отвечать первыми, и выбора у них меньше.',
                kk: 'Бірден алу да жақсы. Бұл нұсқадағы реттілік ақтарды алдымен жауап беруге мәжбүрлейді, таңдауы да азаяды.',
              },
            },
          ],
          wrong: [
            {
              san: 'Nxe5',
              text: {
                en: 'The knight on f3 takes back, and that is all: one attacker was not enough. First bring the second.',
                ru: 'Конь f3 возьмёт в ответ — и всё: одного нападающего было мало. Сначала подведите второго.',
                kk: 'f3 шаршысындағы ат қайтарып алады, бітті: бір шабуылшы аз еді. Алдымен екіншісін әкеліңіз.',
              },
            },
          ],
        },
        {
          san: 'Bf4',
          text: {
            en: 'The bishop helps to hold e5. On f4 it stands in front of the f-pawn and on the open f-file, if that file should ever open.',
            ru: 'Слон помогает держать e5. Но стоит он на вертикали f, и если она вскроется, ему будет неуютно.',
            kk: 'Піл e5 сарбазын ұстауға көмектеседі. Бірақ ол f тік жолында тұр, ол жол ашылса, пілге жайсыз болады.',
          },
          arrows: [['f4', 'e5']],
          squares: ['f4'],
        },
        {
          san: 'Bxc5',
          lead: {
            en: 'e5 is protected for the moment. Then collect what is lying about, with a developing move.',
            ru: 'Пешка e5 пока под защитой. Тогда заберите то, что плохо лежит, — и сразу с развитием.',
            kk: 'e5 сарбазы әзірге қорғалған. Олай болса, бос жатқанды тас өрістете отырып алыңыз.',
          },
          text: {
            en: 'The pawn is back, and your bishop has reached its best diagonal in one move: it looks at f2. White has no centre pawns left but the one on e5.',
            ru: 'Пешка отыграна, а слон за один ход попал на лучшую диагональ: он смотрит на f2. Из центральных пешек у белых осталась одна e5.',
            kk: 'Сарбаз қайтарылды, піл бір жүрісте ең жақсы диагональға шықты: ол f2 сарбазына қарайды. Ақтардың орталық сарбаздарынан e5 қана қалды.',
          },
          arrows: [['c5', 'f2']],
          also: [
            {
              san: 'Nxc5',
              text: {
                en: 'The knight looks at e4 and d3. The bishop takes in this line because f2 will be a target once the f-file opens.',
                ru: 'Конь смотрит на e4 и d3. Здесь берут слоном, потому что f2 станет целью, как только вскроется вертикаль f.',
                kk: 'Ат e4 пен d3 шаршыларына қарайды. Мұнда пілмен аламыз, себебі f тік жолы ашылса, f2 нысанаға айналады.',
              },
            },
          ],
        },
        {
          san: 'Bd3',
          text: {
            en: 'Everything looks at h7: the bishop now, the knight by g5 next, the queen by h5 after that. Your pieces have left the kingside. Be careful how you go on.',
            ru: 'Всё смотрит на h7: слон уже сейчас, следом конь через g5, за ним ферзь через h5. А ваши фигуры от королевского фланга ушли. Следующий ход выбирайте внимательно.',
            kk: 'Бәрі h7 сарбазына бағытталған: қазір піл, содан кейін g5 арқылы ат, артынан h5 арқылы уәзір. Ал тастарыңыз патша қанатынан кеткен. Келесі жүрісті абайлап таңдаңыз.',
          },
          arrows: [
            ['d3', 'h7'],
            ['f3', 'g5'],
          ],
        },
        {
          san: 'f6',
          lead: {
            en: 'Do not castle into it. The chain has a second end, and it can be hit now.',
            ru: 'Не рокируйтесь под удар. У цепи есть второй конец, и по нему уже можно бить.',
            kk: 'Соққының астына рокировка жасамаңыз. Тізбектің екінші ұшы бар, оған енді соғуға болады.',
          },
          text: {
            en: 'The second blow of the French: three of your pieces are now against e5, and the lines open for you. White’s attack was built on that pawn; without it there is nothing to attack with.',
            ru: 'Второй удар французской: на e5 бьют уже трое, и линии вскрываются для вас. Атака белых стояла на этой пешке, а без неё нападать нечем.',
            kk: 'Француз қорғанысының екінші соққысы: e5 сарбазына үшеу шабуыл жасайды, жолдар сізге ашылады. Ақтардың шабуылы осы сарбазға сүйенген еді, онсыз шабуылдайтын ештеңе қалмайды.',
          },
          arrows: [
            ['f6', 'e5'],
            ['c6', 'e5'],
            ['d7', 'e5'],
          ],
          also: [
            {
              san: 'Be7',
              text: {
                en: 'Careful play: the bishop guards g5, and there is no sacrifice any more. You give White time for that, and f6 follows a little later.',
                ru: 'Осторожно: слон держит g5, и никакой жертвы уже не будет. Зато у белых есть время, а f6 последует чуть позже.',
                kk: 'Абай ойын: піл g5 шаршысын күзетеді, құрбан ету мүмкін емес. Есесіне ақтарда уақыт бар, f6 сәл кейін жүріледі.',
              },
            },
          ],
          wrong: [
            {
              san: 'O-O',
              text: {
                en: 'The typical disaster: the bishop takes on h7 with check, the king takes, the knight checks from g5, and the queen comes. No black piece is near to help.',
                ru: 'Типичная беда: слон берёт на h7 с шахом, король берёт, конь даёт шах с g5, а там и ферзь. Рядом ни одной чёрной фигуры, чтобы помочь.',
                kk: 'Жиі кездесетін апат: піл h7 сарбазын шахпен алады, патша алады, ат g5 шаршысынан шах береді, артынан уәзір келеді. Қасында көмектесетін бірде-бір қара тас жоқ.',
              },
            },
          ],
        },
        {
          san: 'exf6',
          text: {
            en: 'White has to take, otherwise e5 falls. The proud pawn has gone, and the bishop on f4 suddenly stands in the open.',
            ru: 'Белым приходится брать, иначе пропадёт e5. Гордой пешки больше нет, а слон f4 вдруг оказался на виду.',
            kk: 'Ақтар алуға мәжбүр, әйтпесе e5 кетеді. Мықты сарбаз жоқ, ал f4 пілі кенет ашық жерде қалды.',
          },
          squares: ['f4', 'f6'],
        },
        {
          san: 'Qxf6',
          lead: {
            en: 'Take back with a gain of time: something on the f-file is unprotected.',
            ru: 'Возьмите назад с темпом: на вертикали f кое-что не защищено.',
            kk: 'Уақыт ұтып қайтарып алыңыз: f тік жолында бірдеңе қорғаусыз тұр.',
          },
          text: {
            en: 'The queen attacks the bishop, and after castling the rook will stand behind her. With the knight you would only have developed; with the queen you also decide what White does next.',
            ru: 'Ферзь напал на слона, а после рокировки за ним встанет ладья. Конём вы бы просто развивались, а ферзём ещё и диктуете следующий ход белых.',
            kk: 'Уәзір пілге шабуыл жасады, рокировкадан кейін артына тура тұрады. Атпен алсаңыз, тек тас өрістетер едіңіз, ал уәзірмен ақтардың келесі жүрісін де өзіңіз белгілейсіз.',
          },
          arrows: [
            ['f6', 'f4'],
            ['h8', 'f8'],
          ],
          also: [
            {
              san: 'Nxf6',
              text: {
                en: 'The knight comes back to protect the king. You only miss the attack on the bishop.',
                ru: 'Конь вернулся к королю. Только на слона вы при этом не нападаете.',
                kk: 'Ат патшаны қорғауға қайтты. Тек пілге шабуыл жасау мүмкіндігін жіберіп аласыз.',
              },
            },
          ],
        },
        {
          san: 'Bg3',
          text: {
            en: 'The bishop gets out of the way and still controls e5. White wants to castle now, too.',
            ru: 'Слон ушёл и по-прежнему держит e5. Теперь белым тоже пора рокироваться.',
            kk: 'Піл кетіп қалды, бірақ e5 шаршысын бұрынғыдай бақылайды. Енді ақтар да рокировка жасағысы келеді.',
          },
          arrows: [
            ['g3', 'd6'],
            ['g3', 'e5'],
          ],
        },
        {
          san: 'O-O',
          lead: {
            en: 'What was deadly two moves ago is good now. Look who guards g5 since then.',
            ru: 'То, что два хода назад было гибельным, теперь хорошо. Посмотрите, кто с тех пор стережёт g5.',
            kk: 'Екі жүріс бұрын апат болған нәрсе енді жақсы. g5 шаршысын содан бері кім күзететініне қараңыз.',
          },
          text: {
            en: 'Now it is safe: if the bishop takes on h7, the king takes, and a knight that checks from g5 is simply lost, for your queen looks at that square. The rook points down the f-file at f3 and f2.',
            ru: 'Теперь безопасно: возьмёт слон на h7 — возьмёт король, а конь, который даст шах с g5, просто пропадёт: на это поле смотрит ваш ферзь. Ладья же по вертикали f целится в f3 и f2.',
            kk: 'Енді қауіпсіз: піл h7 сарбазын алса, патша алады, ал g5 шаршысынан шах берген ат жай ғана жоғалады: ол шаршыға уәзіріңіз қарап тұр. Тура f тік жолымен f3 пен f2 шаршыларын көздейді.',
          },
          arrows: [
            ['f6', 'g5'],
            ['f8', 'f3'],
          ],
          also: [
            {
              san: 'a6',
              text: {
                en: 'Useful, for the bishop on c5 gets a7 to retreat to when the knight comes to a4. Castling is a little more urgent.',
                ru: 'Когда конь придёт на a4, у слона c5 будет поле a7. Но рокировка чуть срочнее.',
                kk: 'Ат a4 шаршысына келсе, c5 піліне a7 шаршысы дайын болады. Бірақ рокировка сәл шұғылырақ.',
              },
            },
          ],
          wrong: [
            {
              san: 'Bb4',
              text: {
                en: 'The bishop leaves its good diagonal, White simply castles, and the pin is worth nothing. Your own king is the one still in the middle.',
                ru: 'Слон ушёл с хорошей диагонали, белые просто рокируются, и связка ничего не даёт. А в центре остался как раз ваш король.',
                kk: 'Піл жақсы диагоналінен кетті, ақтар жай рокировка жасайды, байламнан пайда жоқ. Ал ортада қалған — сіздің патшаңыз.',
              },
            },
          ],
        },
      ],
      end: {
        text: {
          en: 'Your pieces are free, and the f-file is yours: that makes up for the pawn on e6, which has to be watched. Play a6 so that the bishop keeps its diagonal, exchange a pair of knights on e5, and look for the moment for e5 with the pawn: then the bishop on c8 comes to life as well. Level.',
          ru: 'Фигуры свободны, и вертикаль f ваша: это окупает слабость пешки e6, за которой надо следить. Играйте a6, чтобы слон остался на диагонали, меняйте коней на e5 и ждите случая пойти e5 пешкой: тогда оживёт и слон c8. Позиция равная.',
          kk: 'Тастарыңыз еркін, f тік жолы сіздікі: бұл күзетуді керек ететін e6 сарбазының әлсіздігін ақтайды. Піл диагоналінде қалсын деп a6 жүріңіз, e5 шаршысында ат айырбастаңыз, кейін e6 сарбазын жылжытуға ыңғайлы сәт күтіңіз: сонда c8 пілі де тіріледі. Позиция тең.',
        },
        arrows: [
          ['a7', 'a6'],
          ['c5', 'a7'],
          ['d7', 'e5'],
          ['e6', 'e5'],
        ],
      },
    },
    {
      id: 'bishop-c4',
      kind: 'trap',
      title: {
        en: 'The bishop comes to c4',
        ru: 'Слон выходит на c4',
        kk: 'Піл c4 шаршысына шығады',
      },
      about: {
        en: 'White aims at f7, as in every other game, and does not notice that e6 has already closed the road. You hit the bishop with d5. If it steps back, you win time with every move, and the bad bishop of the French becomes the hero.',
        ru: 'Белые целятся в f7, как в любой другой партии, и не замечают, что e6 уже закрыло дорогу. Вы бьёте по слону ходом d5. Если он отступит, вы выигрываете темп за темпом, а плохой французский слон становится героем.',
        kk: 'Ақтар әдеттегідей f7 сарбазын көздейді де, e6 жолды жауып қойғанын байқамайды. Сіз d5 жүрісімен пілге соғасыз. Ол шегінсе, әр жүрісте уақыт ұтасыз, ал француз қорғанысының нашар пілі батырға айналады.',
      },
      from: { line: 'main', move: '1... e6' },
      moves: [
        {
          san: 'Bc4',
          text: {
            en: 'On c4 the bishop runs into the pawn on e6. All it does there is wait to be attacked.',
            ru: 'На c4 слон упирается в пешку e6. Всё, что ему остаётся, — ждать нападения.',
            kk: 'Піл c4 шаршысында e6 сарбазына тіреледі. Оған енді тек шабуыл күту қалды.',
          },
          arrows: [['c4', 'e6']],
          squares: ['c4'],
        },
        {
          san: 'd5',
          lead: {
            en: 'Your next move is the same as ever, only this time it gains time as well.',
            ru: 'Следующий ход тот же, что всегда, только теперь он ещё и с темпом.',
            kk: 'Келесі жүріс әдеттегідей, тек бұл жолы уақыт та ұтасыз.',
          },
          text: {
            en: 'Pawn and bishop are attacked at once. If White takes on d5, take back with the e-pawn: your bishop on c8 is free, and White has lost a move. That is the best White can do.',
            ru: 'Под боем и пешка, и слон. Возьмут белые на d5 — берите пешкой e: слон c8 свободен, а белые потеряли ход. И это для них ещё лучший выход.',
            kk: 'Сарбаз да, піл де шабуыл астында. Ақтар d5 шаршысында алса, e сарбазымен қайтарыңыз: c8 пілі босайды, ақтар бір жүріс жоғалтады. Бұл — олар үшін ең жақсы жол.',
          },
          arrows: [
            ['d5', 'c4'],
            ['d5', 'e4'],
          ],
          wrong: [
            {
              san: 'Nf6',
              text: {
                en: 'White answers e5 and wins time against your knight. You had the same trick in hand yourself: a pawn that attacks a piece.',
                ru: 'Белые ответят e5 и сами выиграют темп на коне. А ведь этот приём был у вас в руках: пешка, которая бьёт фигуру.',
                kk: 'Ақтар e5 деп жауап беріп, атыңыздан уақыт ұтады. Ал бұл тәсіл сіздің қолыңызда еді: тасқа шабуыл жасайтын сарбаз.',
              },
            },
          ],
        },
        {
          san: 'Bb3',
          text: {
            en: 'The bishop runs and the pawn is left behind: a mistake that is made very often. Exchanging on d5 was simple and good.',
            ru: 'Слон убежал, а пешка осталась: ошибка очень частая. Размен на d5 был прост и хорош.',
            kk: 'Піл қашты, сарбаз қалып қойды: өте жиі жіберілетін қате. d5 шаршысында айырбастау қарапайым әрі жақсы еді.',
          },
          mistake: true,
          arrows: [['b3', 'd5']],
          squares: ['e4'],
        },
        {
          san: 'dxe4',
          lead: {
            en: 'White saved one of two. What about the other?',
            ru: 'Белые спасли одну из двух. А вторая?',
            kk: 'Ақтар екеуінің бірін құтқарды. Екіншісі ше?',
          },
          text: {
            en: 'Taken. The pawn on e4 also keeps the knight from f3, so White has to spend time before the pieces come out at all.',
            ru: 'Взята. Да ещё с e4 она не пускает коня на f3, так что белым сперва нужно потратить время, чтобы вообще развиться.',
            kk: 'Алынды. Әрі ол e4 шаршысынан атты f3 шаршысына жібермейді, ақтар тас шығару үшін алдымен уақыт жұмсауға мәжбүр.',
          },
          arrows: [['e4', 'f3']],
          squares: ['e4'],
        },
        {
          san: 'Nc3',
          text: {
            en: 'White attacks the pawn and wants it back. Do not cling to it at any price; make White pay for it with moves.',
            ru: 'Белые нападают на пешку и хотят её вернуть. Не цепляйтесь за неё любой ценой: пусть заплатят за неё ходами.',
            kk: 'Ақтар сарбазға шабуыл жасап, оны қайтармақ. Оған қалай да жармаспаңыз: оның құнын ақтар жүріспен төлесін.',
          },
          arrows: [['c3', 'e4']],
        },
        {
          san: 'Nf6',
          lead: {
            en: 'Protect the pawn with a move you want to make anyway.',
            ru: 'Защитите пешку ходом, который и так собирались сделать.',
            kk: 'Сарбазды бәрібір жасайтын жүрісіңізбен қорғаңыз.',
          },
          text: {
            en: 'The knight comes out and guards e4. White needs one more attacker for it, and the only one at hand is the queen. That is exactly what you want.',
            ru: 'Конь вышел и держит e4. Белым нужен ещё один нападающий, а под рукой только ферзь. Этого вы и добиваетесь.',
            kk: 'Ат шығып, e4 сарбазын қорғады. Ақтарға тағы бір шабуылшы керек, ал қол астында тек уәзір бар. Сізге керегі де осы.',
          },
          arrows: [['f6', 'e4']],
          squares: ['f6'],
          wrong: [
            {
              san: 'f5',
              text: {
                en: 'It holds the pawn and ruins the house: White opens the centre with d3, and the king on e8 stands behind holes.',
                ru: 'Пешка защищена, а дом разрушен: белые вскроют центр ходом d3, и король на e8 окажется среди дыр.',
                kk: 'Сарбаз қорғалды, бірақ үй бүлінді: ақтар d3 жүріп орталықты ашады, e8 шаршысындағы патшаңыз тесіктердің ортасында қалады.',
              },
            },
          ],
        },
        {
          san: 'Qe2',
          text: {
            en: 'Two attackers against one guard. But the queen is out early, and she has left the pawn on g2 with no protector: the bishop from f1 is on b3.',
            ru: 'Двое против одного защитника. Но ферзь вышел рано, а пешка g2 осталась без присмотра: слон f1 давно на b3.',
            kk: 'Бір қорғаушыға қарсы екі шабуылшы. Бірақ уәзір ерте шықты, ал g2 сарбазы күзетсіз қалды: f1 пілі баяғыда b3 шаршысында.',
          },
          arrows: [['e2', 'e4']],
          squares: ['f1'],
        },
        {
          san: 'Bd7',
          lead: {
            en: 'The pawn on e4 may go. Which piece would love to stand on the long diagonal afterwards?',
            ru: 'Пешку e4 можно и отдать. Какая фигура мечтает потом встать на длинную диагональ?',
            kk: 'e4 сарбазын беруге болады. Одан кейін ұзын диагональға қай тас шыққысы келеді?',
          },
          text: {
            en: 'A quiet move with a sting: when everything has been exchanged on e4, this bishop jumps to c6 and hits the queen and, behind her, g2. The prisoner of the French is free.',
            ru: 'Тихий ход с жалом: когда на e4 всё разменяют, слон выйдет на c6 и нападёт на ферзя, а за ним — на g2. Узник французской защиты на свободе.',
            kk: 'Уыты бар тыныш жүріс: e4 шаршысында бәрі айырбасталған соң, бұл піл c6 шаршысына шығып, уәзірге, оның артындағы g2 сарбазына соғады. Француз қорғанысының тұтқыны бостандықта.',
          },
          arrows: [
            ['d7', 'c6'],
            ['c6', 'e4'],
            ['c6', 'g2'],
          ],
          also: [
            {
              san: 'Nc6',
              text: {
                en: 'The knight looks at d4, and you give back the pawn for time. The bishop move is stronger because it sets a trap at the same time.',
                ru: 'Конь смотрит на d4, пешка возвращается за темпы. Ход слоном сильнее: он ещё и ставит ловушку.',
                kk: 'Ат d4 шаршысына қарайды, сарбазды уақытқа қайтарасыз. Піл жүрісі күштірек: ол әрі тұзақ құрады.',
              },
            },
          ],
          wrong: [
            {
              san: 'Bb4',
              text: {
                en: 'The knight on c3 is not pinned, for d2 stands behind it. It takes on e4, and your bishop looks at an empty square.',
                ru: 'Конь c3 не связан: за ним пешка d2. Он возьмёт на e4, а ваш слон останется смотреть в пустоту.',
                kk: 'c3 шаршысындағы ат байланған жоқ: артында d2 сарбазы тұр. Ол e4 сарбазын алады, ал піліңіз бос шаршыға қарап қалады.',
              },
            },
          ],
        },
        {
          san: 'Nxe4',
          text: {
            en: 'White takes the pawn back. Material is level, and White thinks that the worst is over.',
            ru: 'Белые вернули пешку. Материал равный, и им кажется, что всё худшее позади.',
            kk: 'Ақтар сарбазды қайтарды. Материал тең, оларға ең қиыны өткендей көрінеді.',
          },
          arrows: [
            ['e4', 'f6'],
            ['e2', 'e4'],
          ],
        },
        {
          san: 'Nxe4',
          lead: {
            en: 'You want the white queen in the middle of the board. Invite her.',
            ru: 'Вам нужен белый ферзь посреди доски. Пригласите его.',
            kk: 'Сізге ақ уәзір тақтаның ортасында керек. Оны шақырыңыз.',
          },
          text: {
            en: 'The queen has to take back, and she will stand on the very diagonal your bishop is about to use. Let White take on f6 first, and all the fun is over.',
            ru: 'Брать придётся ферзём, и он встанет на ту самую диагональ, куда собрался ваш слон. Дайте белым первыми взять на f6 — и всё удовольствие пропадёт.',
            kk: 'Уәзірмен қайтаруға мәжбүр, ол піліңіз шыққалы тұрған диагональдың дәл өзіне тұрады. Ақтар f6 шаршысында бірінші алса, бәрі босқа кетеді.',
          },
          arrows: [['e2', 'e4']],
          wrong: [
            {
              san: 'Bc6',
              text: {
                en: 'Too hasty: the white knight takes on f6 with check, you have to take back, and there is no queen on e4 to be hit.',
                ru: 'Поспешили: белый конь возьмёт на f6 с шахом, придётся брать, а на e4 никакого ферзя для вас нет.',
                kk: 'Асықтыңыз: ақ ат f6 шаршысында шахпен алады, қайтаруға тура келеді, ал e4 шаршысында соғатын уәзір жоқ.',
              },
            },
          ],
        },
        {
          san: 'Qxe4',
          text: {
            en: 'There she is, in the middle of the board, with an eye on b7. Nobody warned her about your bishop.',
            ru: 'Вот и он, посреди доски, да ещё с видом на b7. Про вашего слона его никто не предупредил.',
            kk: 'Міне, ол тақтаның ортасында, b7 сарбазына да көз салып тұр. Піліңіз жайлы оған ешкім ескерткен жоқ.',
          },
          arrows: [['e4', 'b7']],
          squares: ['e4'],
        },
        {
          san: 'Bc6',
          lead: {
            en: 'The long diagonal is waiting. Attack the queen and look through her at the corner.',
            ru: 'Длинная диагональ ждёт. Нападите на ферзя и посмотрите сквозь него в угол.',
            kk: 'Ұзын диагональ күтіп тұр. Уәзірге шабуыл жасап, оның ар жағындағы бұрышқа қараңыз.',
          },
          text: {
            en: 'Queen in front, g2 and the rook behind her. She must go, and there is only one good square, g4, from which she still guards g2. Look at your "bad" bishop now.',
            ru: 'Впереди ферзь, а за ним g2 и ладья. Уходить надо, и хорошее поле всего одно — g4: оттуда ещё видно g2. Вот вам и «плохой» слон.',
            kk: 'Алдында уәзір, артында g2 сарбазы мен тура. Ол кетуі керек, ал жақсы шаршы біреу-ақ: g4, одан g2 сарбазын әлі қорғай алады. «Нашар» піл деген осы.',
          },
          arrows: [
            ['c6', 'e4'],
            ['e4', 'g2'],
          ],
          squares: ['g2'],
          wrong: [
            {
              san: 'Nc6',
              text: {
                en: 'Developing, but the moment passes: the queen is not attacked and simply stays where she is, with a good view of b7.',
                ru: 'Развитие есть, а момент упущен: на ферзя никто не напал, и он останется на месте, поглядывая на b7.',
                kk: 'Тас шықты, бірақ сәт өтіп кетті: уәзірге ешкім шабуыл жасаған жоқ, ол b7 сарбазына қарап орнында қалады.',
              },
            },
          ],
        },
        {
          san: 'Qe2',
          text: {
            en: 'Back to a safe square, she thinks, and it is a mistake that costs a rook. The diagonal to g2 is open.',
            ru: 'Назад, на безопасное поле — и это ошибка, которая стоит ладьи. Диагональ до g2 открыта.',
            kk: 'Қауіпсіз жерге қайтқандай болды, бірақ бұл — бір тураның құны бар қате. g2 сарбазына дейінгі диагональ ашық.',
          },
          mistake: true,
          arrows: [['c6', 'g2']],
          squares: ['e2'],
        },
        {
          san: 'Bxg2',
          lead: {
            en: 'Follow the diagonal to its end.',
            ru: 'Пройдите по диагонали до конца.',
            kk: 'Диагональдың соңына дейін көз жүгіртіңіз.',
          },
          text: {
            en: 'The pawn is gone, and the rook in the corner cannot move: its own knight and the pawn on h2 lock it in. The bishop that is laughed at in every French decides the game.',
            ru: 'Пешка взята, а ладья в углу никуда не уйдёт: её запирают свой конь и пешка h2. Слон, над которым смеются в каждой французской, решил партию.',
            kk: 'Сарбаз алынды, ал бұрыштағы тура ешқайда кете алмайды: оны өз аты мен h2 сарбазы қамап тұр. Әр француз партиясында мазақ болатын піл ойынды шешті.',
          },
          arrows: [['g2', 'h1']],
          squares: ['h1'],
          wrong: [
            {
              san: 'Nd7',
              text: {
                en: 'A solid move that lets White off: next comes Nf3, and g2 is covered. When something is hanging, take it first.',
                ru: 'Ход крепкий, но белые спасены: дальше Кf3, и g2 прикрыта. Когда что-то висит, сначала берут.',
                kk: 'Берік жүріс, бірақ ақтар құтылып кетеді: келесіде Кf3, g2 сарбазы қорғалады. Қорғаусыз тұрған нәрсені алдымен алыңыз.',
              },
            },
          ],
        },
      ],
      end: {
        text: {
          en: 'The rook falls next. After that bring the bishop back to d5 at once, for in the corner it could be shut in. You are far ahead: develop the knight to d7 and the other bishop to d6, castle, and exchange queens if White lets you.',
          ru: 'Следующей упадёт ладья. Потом сразу уводите слона на d5: в углу его могут запереть. Перевес у вас большой: коня на d7, второго слона на d6, рокировка — и меняйте ферзей, если белые позволят.',
          kk: 'Келесіде тура кетеді. Содан кейін пілді бірден d5 шаршысына әкетіңіз: бұрышта оны қамап тастауы мүмкін. Артықшылығыңыз үлкен: атты d7, екінші пілді d6 шаршысына шығарып, рокировка жасаңыз, мүмкіндік болса, уәзірлерді айырбастаңыз.',
        },
        arrows: [
          ['g2', 'h1'],
          ['h1', 'd5'],
          ['b8', 'd7'],
          ['f8', 'd6'],
        ],
      },
    },
  ],
};
