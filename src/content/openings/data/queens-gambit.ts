import type { Opening } from '../schema';

// The Queen's Gambit for White.
//
// Its lines: the main one, in which Black holds d5 with e6 and the learner sees where the pieces
// go; the Elephant Trap, which White has to walk past; the pawn on c4 that Black tries to keep;
// the bishop that leaves b7 alone in the Slav; and 2... Nf6, which gives White the centre.
export const opening: Opening = {
  id: 'queens-gambit',
  summary: {
    en: 'A pawn from the side against d5. A calm game with a strong centre and pressure on the c-file.',
    ru: 'Пешка сбоку бьёт по d5. Спокойная игра: сильный центр и давление по вертикали c.',
    kk: 'Сарбаз d5 шаршысына бүйірден соққы береді. Байсалды ойын: мықты орталық және c тік жолындағы қысым.',
  },
  idea: [
    {
      text: {
        en: 'The c-pawn attacks d5. If Black takes it, nobody stops your king’s pawn from going to e4, and the whole centre is yours.',
        ru: 'Пешка c нападает на d5. Если чёрные её возьмут, вашей королевской пешке никто не помешает встать на e4, и весь центр ваш.',
        kk: 'c сарбазы d5 сарбазына шабуыл жасайды. Қаралар оны алса, патша алдындағы сарбазыңызға e4 шаршысына шығуға ешкім кедергі болмайды, бүкіл орталық сіздікі.',
      },
      arrows: [
        ['c4', 'd5'],
        ['e2', 'e4'],
      ],
    },
    {
      text: {
        en: 'It is hardly a gambit at all. When the pawn on c4 is taken, e3 opens the way for your bishop, and Black cannot hold what was won.',
        ru: 'Это почти и не гамбит. Когда пешку c4 возьмут, ход e3 откроет дорогу слону, и удержать добычу чёрным не удастся.',
        kk: 'Бұл гамбит дейтіндей де емес. c4 сарбазын алса, e3 жүрісі пілге жол ашады да, қаралар алған олжасын ұстап тұра алмайды.',
      },
      arrows: [
        ['e2', 'e3'],
        ['f1', 'c4'],
      ],
    },
    {
      text: {
        en: 'With the c-pawn gone ahead, the knight can come to c3 without standing in its way. There it joins the attack on d5.',
        ru: 'Пешка c уже прошла вперёд, поэтому конь может встать на c3 и никому не мешать. Оттуда он тоже давит на d5.',
        kk: 'c сарбазы алға өтіп кетті, сондықтан ат c3 шаршысына шығып, оның жолын бөгемейді. Сол жерден ол да d5 сарбазына қысым жасайды.',
      },
      arrows: [
        ['b1', 'c3'],
        ['c3', 'd5'],
      ],
    },
    {
      at: { line: 'main', move: '7. Rc1' },
      text: {
        en: 'The pawns on c4 and d5 will be exchanged sooner or later. Then the c-file opens, and your rook is already waiting on it.',
        ru: 'Пешки c4 и d5 рано или поздно разменяются. Тогда вскроется вертикаль c, а ваша ладья её уже ждёт.',
        kk: 'c4 пен d5 сарбаздары ерте ме, кеш пе айырбасталады. Сонда c тік жолы ашылады, ал ақ тура сол жерде күтіп тұр.',
      },
      arrows: [['c1', 'c7']],
    },
  ],
  plans: {
    white: {
      at: { line: 'main', move: '9. Bxc4' },
      text: {
        en: 'Castle and put the queen on e2 behind the king’s pawn. Then push it to e4: your two pawns side by side take c5, d5, e5 and f5 from the black pieces, which are still cramped.',
        ru: 'Рокируйтесь и поставьте ферзя на e2, за королевскую пешку. Потом двигайте её на e4: две пешки рядом отнимут у стеснённых чёрных фигур поля c5, d5, e5 и f5.',
        kk: 'Рокировка жасап, уәзірді e2 шаршысына, e сарбазының артына қойыңыз. Содан кейін оны e4 шаршысына жүргізіңіз: қатар тұрған екі сарбаз онсыз да тар жерде тұрған қара тастардан c5, d5, e5 және f5 шаршыларын тартып алады.',
      },
      arrows: [
        ['e1', 'g1'],
        ['d1', 'e2'],
        ['e3', 'e4'],
      ],
    },
    black: {
      at: { line: 'main', move: '9. Bxc4' },
      text: {
        en: 'Black’s trouble is the bishop on c8, shut in by its own pawn. The cure is to exchange a few pieces with the knight on d5 and then to open the game with e5 or c5.',
        ru: 'Беда чёрных — слон c8, запертый своей же пешкой. Лекарство такое: разменять несколько фигур, поставив коня на d5, а потом вскрыть игру ходом e5 или c5.',
        kk: 'Қаралардың қиындығы — өз сарбазы қамап тұрған c8 пілі. Емі мынадай: атты d5 шаршысына қойып, бірнеше тас айырбастау, содан кейін e5 не c5 жүрісімен ойынды ашу.',
      },
      arrows: [
        ['f6', 'd5'],
        ['e6', 'e5'],
        ['c6', 'c5'],
      ],
    },
  },
  lines: [
    {
      id: 'main',
      kind: 'main',
      title: {
        en: 'Black holds the centre: 2…e6',
        ru: 'Чёрные держат центр: 2…e6',
        kk: 'Қаралар орталықты ұстайды: 2…e6',
      },
      about: {
        en: 'Black props up d5 with a pawn and develops behind it. Nothing hangs and nobody attacks early, so you can see here what each white piece does against d5 and where it goes when the pawns are exchanged.',
        ru: 'Чёрные подпирают d5 пешкой и развиваются за ней. Ничего не висит, рано никто не атакует, поэтому хорошо видно, чем каждая белая фигура давит на d5 и куда она пойдёт после размена пешек.',
        kk: 'Қаралар d5 сарбазын басқа сарбазбен тіреп, тастарын соның артында өрістетеді. Ерте шабуыл да, қорғаусыз тас та жоқ, сондықтан әр ақ тастың d5 сарбазына қалай қысым жасайтынын және айырбастан кейін қайда баратынын көресіз.',
      },
      moves: [
        {
          san: 'd4',
          lead: {
            en: 'Begin with the centre pawn that the queen protects from the first moment.',
            ru: 'Начните с той центральной пешки, которую с первой секунды защищает ферзь.',
            kk: 'Уәзір бірден қорғап тұратын орталық сарбаздан бастаңыз.',
          },
          text: {
            en: 'The pawn stands in the centre with the queen behind it, so it needs no other guard. It takes c5 and e5 from Black and lets the bishop on c1 out.',
            ru: 'Пешка встала в центр, а сзади её уже держит ферзь: другой защитник не нужен. Она отнимает у чёрных c5 и e5 и выпускает слона c1.',
            kk: 'Сарбаз орталыққа шықты, артынан оны уәзір ұстап тұр: басқа қорғаушының қажеті жоқ. Ол қаралардан c5 пен e5 шаршыларын алып, c1 піліне жол ашады.',
          },
          arrows: [
            ['d4', 'c5'],
            ['d4', 'e5'],
          ],
          also: [
            {
              san: 'e4',
              text: {
                en: 'A first move just as good. It leads to open games such as the Italian, while the Queen’s Gambit starts on the queen’s side of the centre.',
                ru: 'Первый ход ничуть не хуже. Он ведёт к открытой игре, например к итальянской партии, а ферзевый гамбит начинается с соседней пешки.',
                kk: 'Бірінші жүріс ретінде одан кем емес. Ол итальян партиясы сияқты ашық ойынға апарады, ал уәзір гамбиті көрші сарбаздан басталады.',
              },
            },
          ],
        },
        {
          san: 'd5',
          text: {
            en: 'Black stops your second pawn: on e4 it would be taken. From now on the whole opening is about this pawn on d5.',
            ru: 'Чёрные остановили вашу вторую пешку: на e4 её возьмут. С этой минуты весь дебют крутится вокруг пешки d5.',
            kk: 'Қаралар екінші сарбазыңызды тоқтатты: e4 шаршысында оны алып қояды. Енді бүкіл дебют осы d5 сарбазының айналасында өтеді.',
          },
          arrows: [['d5', 'e4']],
          squares: ['e4'],
        },
        {
          san: 'c4',
          lead: {
            en: 'One black pawn keeps you from building a full centre. Attack it from the side.',
            ru: 'Одна чёрная пешка мешает вам занять весь центр. Нападите на неё сбоку.',
            kk: 'Бір қара сарбаз бүкіл орталықты алуға кедергі болып тұр. Оған бүйірден шабуыл жасаңыз.',
          },
          text: {
            en: 'You ask the question at once: will Black take, or defend? Without this move the pawn on d5 would stand there unbothered, and your king’s pawn could never step beside your d-pawn.',
            ru: 'Вы сразу задаёте вопрос: будете брать или защищать? Без этого хода пешка d5 стояла бы спокойно, и ваша королевская пешка так и не встала бы рядом с ферзевой.',
            kk: 'Сіз бірден сұрақ қойдыңыз: аласыз ба, әлде қорғайсыз ба? Бұл жүріссіз d5 сарбазы алаңсыз тұра берер еді, ал e сарбазыңыз d4 сарбазының қасына ешқашан шыға алмас еді.',
          },
          arrows: [['c4', 'd5']],
          also: [
            {
              san: 'Nf3',
              text: {
                en: 'Sound, and the pawn can still attack d5 on the next move. Here it does so at once, before Black has brought anything out.',
                ru: 'Надёжно, и напасть на d5 можно ходом позже. Здесь пешка делает это сразу, пока чёрные ничего не вывели.',
                kk: 'Сенімді жүріс, d5 сарбазына келесі жүрісте де шабуыл жасауға болады. Мұнда сарбаз қаралар ештеңе шығармай тұрғанда бірден кіріседі.',
              },
            },
            {
              san: 'Bf4',
              text: {
                en: 'That is the London System, another good way to play. The bishop comes out first, and d5 is left in peace for a while.',
                ru: 'Это лондонская система, тоже хорошая игра. Там первым выходит слон, а пешку d5 пока не трогают.',
                kk: 'Бұл — Лондон жүйесі, ол да жақсы. Онда алдымен піл шығады, ал d5 сарбазына әзірге тиіспейді.',
              },
            },
          ],
          wrong: [
            {
              san: 'e4',
              text: {
                en: 'The pawn on d5 takes it, and you have nothing to take back with. The knight can attack e4 from c3, but Black’s other knight defends it from f6.',
                ru: 'Пешка d5 её возьмёт, а взять назад вам нечем. С c3 на e4 нападёт конь, но чёрный конь защитит пешку с f6.',
                kk: 'd5 сарбазы оны алады, ал қайтарып алатын тасыңыз жоқ. Ат c3 шаршысынан e4 сарбазына шабуыл жасар, бірақ қара ат оны f6 шаршысынан қорғайды.',
              },
            },
          ],
        },
        {
          san: 'e6',
          text: {
            en: 'A pawn stands behind d5 now: if you take, Black takes back with it. The bill comes later, because this pawn has shut in the bishop on c8.',
            ru: 'За d5 теперь стоит пешка: возьмёте вы — она возьмёт в ответ. Платить придётся позже: этот же ход запер слона c8.',
            kk: 'Енді d5 сарбазының артында сарбаз тұр: сіз алсаңыз, ол қайтарып алады. Есебі кейін шығады: осы жүріс c8 пілін қамап қойды.',
          },
          arrows: [['e6', 'd5']],
          squares: ['c8'],
        },
        {
          san: 'Nc3',
          lead: {
            en: 'The pawn on d5 has one attacker and several defenders. Bring a second attacker.',
            ru: 'На d5 нападает одна пешка, а защищают её несколько. Подведите второго нападающего.',
            kk: 'd5 сарбазына бір-ақ тас шабуылдап тұр, ал қорғаушысы бірнешеу. Екінші шабуылшыны әкеліңіз.',
          },
          text: {
            en: 'Pawn and knight together attack d5, and the knight also watches e4. Put it on d2 instead, and Black would feel no pressure at all.',
            ru: 'Пешка и конь вдвоём бьют на d5, и конь следит ещё за e4. Встань он на d2 — чёрные не чувствовали бы никакого давления.',
            kk: 'Сарбаз бен ат d5 сарбазына екеулеп шабуыл жасап тұр, әрі ат e4 шаршысын да бақылайды. Ол d2 шаршысына тұрса, қаралар ешқандай қысым сезбес еді.',
          },
          arrows: [
            ['c3', 'd5'],
            ['c3', 'e4'],
          ],
          also: [
            {
              san: 'Nf3',
              text: {
                en: 'A good developing move too; many begin with it. The other knight puts the question to d5 sooner.',
                ru: 'Тоже хорошо, многие начинают с этого коня. Просто другой конь раньше начинает спор за d5.',
                kk: 'Бұл да жақсы, көбі осы аттан бастайды. Бірақ екінші ат d5 сарбазына тезірек қысым жасайды.',
              },
            },
          ],
          wrong: [
            {
              san: 'c5',
              text: {
                en: 'The pawn walks past, and d5 is free of all worries. Black hits your chain with b6 or prepares e5, and you have given away your only pressure.',
                ru: 'Пешка проходит мимо, и d5 больше ничто не тревожит. Чёрные ударят по вашей цепи ходом b6 или подготовят e5, а давление вы отдали сами.',
                kk: 'Сарбаз жанынан өтіп кетеді де, d5 сарбазын ештеңе мазаламайды. Қаралар b6 жүрісімен тізбегіңізге соққы береді не e5 жүрісін дайындайды, ал қысымнан өзіңіз бас тарттыңыз.',
              },
            },
          ],
        },
        {
          san: 'Nf6',
          text: {
            en: 'The knight does two jobs: it guards d5 and it keeps your pawn from e4. Remember it, because your next move is aimed at this knight.',
            ru: 'Конь делает два дела: держит d5 и не пускает вашу пешку на e4. Запомните его: следующий ваш ход направлен именно против него.',
            kk: 'Ат екі іс атқарады: d5 сарбазын қорғайды және сарбазыңызды e4 шаршысына жібермейді. Оны есте сақтаңыз: келесі жүрісіңіз дәл осы атқа қарсы.',
          },
          arrows: [
            ['f6', 'd5'],
            ['f6', 'e4'],
          ],
        },
        {
          san: 'Bg5',
          lead: {
            en: 'The black knight guards both d5 and e4. Tie it down, and do it before your bishop gets shut in.',
            ru: 'Чёрный конь держит и d5, и e4. Свяжите его — и успейте, пока ваш слон не заперт.',
            kk: 'Қара ат d5 пен e4 шаршыларын қатар ұстап тұр. Піліңіз қамалып қалмай тұрғанда оны байлаңыз.',
          },
          text: {
            en: 'The knight is pinned: if it steps away, your bishop takes the queen. And the bishop is outside before the pawn goes to e3; after that move it would sit at home, like Black’s on c8.',
            ru: 'Конь связан: отойдёт — и слон возьмёт ферзя. К тому же слон успел выйти до хода e3. После него он сидел бы дома, как чёрный слон на c8.',
            kk: 'Ат байланды: ол кетсе, піліңіз уәзірді алады. Оның үстіне піл e3 жүрісінен бұрын шығып үлгерді. Ол жүрістен кейін c8 шаршысындағы қара піл сияқты үйінде қамалып қалар еді.',
          },
          arrows: [
            ['g5', 'f6'],
            ['f6', 'd8'],
          ],
          also: [
            {
              san: 'Nf3',
              text: {
                en: 'Fine as well, and the bishop can still come out next. This line pins first, as long as Black has no time for h6.',
                ru: 'Тоже хорошо, а слон выйдет следующим ходом. Здесь мы сначала связываем коня, пока чёрным не до h6.',
                kk: 'Бұл да жақсы, піл келесі жүрісте де шыға алады. Мұнда қаралар h6 жүрісіне үлгермей тұрғанда алдымен атты байлаймыз.',
              },
            },
            {
              san: 'cxd5',
              text: {
                en: 'Good, and simple: after exd5 the centre is settled, and your bishop goes to g5 a move later. We keep the tension for now.',
                ru: 'После e:d5 центр определён, а слон пойдёт на g5 ходом позже. Мы пока сохраняем напряжение.',
                kk: 'e:d5 жүрісінен кейін орталық айқындалады, піл g5 шаршысына бір жүріс кейін шығады. Біз әзірге сарбаздарды айырбастамаймыз.',
              },
            },
          ],
        },
        {
          san: 'Be7',
          text: {
            en: 'The bishop steps between, and the queen is no longer in danger, so the knight can move again. Black is ready to castle.',
            ru: 'Слон встал между ними, ферзю больше ничто не грозит, и конь опять может ходить. Чёрные готовы рокироваться.',
            kk: 'Піл араға тұрды: уәзірге енді қауіп жоқ, ат қайтадан жүре алады. Қаралар рокировкаға дайын.',
          },
          arrows: [['e7', 'd8']],
          squares: ['f6'],
        },
        {
          san: 'e3',
          lead: {
            en: 'Nothing protects c4 yet, and one bishop has no way out. One small pawn move cures both.',
            ru: 'Пешку c4 пока никто не защищает, а одному слону некуда выйти. Маленький ход пешкой решит обе задачи.',
            kk: 'c4 сарбазын әзірге ешкім қорғамайды, ал бір пілдің жолы жабық. Сарбаздың кішкентай жүрісі екеуін де шешеді.',
          },
          text: {
            en: 'Now c4 is really protected: if Black takes it, your bishop comes out with the recapture. The pawn also makes d4 firm. Nothing is locked in, since the other bishop has already left.',
            ru: 'Вот теперь c4 под защитой: возьмут пешку — и ваш слон выйдет, забирая её обратно. Заодно укреплено d4. И никто не заперт: второй слон уже снаружи.',
            kk: 'Енді c4 сарбазы шын мәнінде қорғалған: оны алса, піліңіз қайтарып алып, ойынға шығады. d4 сарбазы да нығайды. Ешкім қамалған жоқ: екінші піл сыртқа шығып кеткен.',
          },
          arrows: [
            ['e3', 'd4'],
            ['f1', 'c4'],
          ],
          also: [
            {
              san: 'Nf3',
              text: {
                en: 'Good, the order does not matter much here. The pawn comes first in this line so that c4 is guarded without delay.',
                ru: 'Хорошо, порядок здесь не так важен. В этом варианте сначала ходит пешка, чтобы c4 сразу получила защиту.',
                kk: 'Жақсы, мұнда жүрістердің реті онша маңызды емес. Бұл нұсқада c4 бірден қорғалсын деп алдымен сарбаз жүреді.',
              },
            },
          ],
        },
        {
          san: 'O-O',
          text: {
            en: 'The black king is away from the centre. Black still has to decide about c4 and about the bishop on c8, which sees nothing.',
            ru: 'Чёрный король ушёл из центра. А решать, что делать с c4 и со слоном c8, который ничего не видит, ещё предстоит.',
            kk: 'Қара патша орталықтан кетті. Бірақ c4 сарбазы мен ештеңе көрмей тұрған c8 пілін не істеу керегін қаралар әлі шешкен жоқ.',
          },
          arrows: [['f8', 'e8']],
          squares: ['g8'],
        },
        {
          san: 'Nf3',
          lead: {
            en: 'Black dreams of freeing the game with a pawn on e5. Bring out the piece that guards that square.',
            ru: 'Чёрные мечтают освободиться ходом пешки на e5. Выведите фигуру, которая держит это поле.',
            kk: 'Қаралар e5 жүрісімен босағысы келеді. Сол шаршыны бақылайтын тасты шығарыңыз.',
          },
          text: {
            en: 'The last knight takes its post: it covers e5, where Black would like to push one day, and it protects d4 a second time. On e2 it would stand in the way of the bishop.',
            ru: 'Последний конь на посту: он держит e5, куда чёрные однажды захотят пойти пешкой, и второй раз защищает d4. На e2 он загородил бы дорогу слону.',
            kk: 'Соңғы ат өз орнына тұрды: ол қаралар бір күні сарбазын жылжытқысы келетін e5 шаршысын бақылайды және d4 сарбазын екінші рет қорғайды. e2 шаршысында ол пілдің жолын жауып тастар еді.',
          },
          arrows: [
            ['f3', 'e5'],
            ['f3', 'd4'],
          ],
          also: [
            {
              san: 'Rc1',
              text: {
                en: 'Useful, and it comes next in this line. The knight goes first because the king cannot castle while it stands on g1.',
                ru: 'Полезно, и в этом варианте это следующий ход. Конь идёт первым: пока он на g1, королю не рокироваться.',
                kk: 'Пайдалы, бұл нұсқада ол келесі жүріс болады. Ат бірінші жүреді: ол g1 шаршысында тұрғанда рокировка жасауға болмайды.',
              },
            },
            {
              san: 'Qc2',
              text: {
                en: 'The queen stands well there, looking at e4 and at h7. The knight is in more of a hurry, since castling waits for it.',
                ru: 'Там ферзь стоит хорошо: смотрит на e4 и h7. Но конь спешит больше, его ждёт рокировка.',
                kk: 'Уәзір ол жерде жақсы тұрады: e4 пен h7 шаршыларына қарайды. Бірақ аттың асығыстығы көбірек: рокировка соны күтіп тұр.',
              },
            },
          ],
        },
        {
          san: 'Nbd7',
          text: {
            en: 'Not to c6, where the knight would block its own c-pawn. From d7 it supports the other knight and prepares the pawn move c5.',
            ru: 'Не на c6: там конь загородил бы собственную пешку c. С d7 он поддерживает второго коня и готовит ход c5.',
            kk: 'c6 шаршысына емес: ол жерде өз c сарбазының жолын жабар еді. d7 шаршысынан ат екінші атты қолдап, c5 жүрісін дайындайды.',
          },
          arrows: [
            ['d7', 'f6'],
            ['c7', 'c5'],
          ],
        },
        {
          san: 'Rc1',
          lead: {
            en: 'One file is going to open soon. Which piece should be waiting there before it does?',
            ru: 'Одна вертикаль скоро вскроется. Какая фигура должна ждать там заранее?',
            kk: 'Бір тік жол жақында ашылады. Қай тас сол жерде алдын ала күтіп тұруы керек?',
          },
          text: {
            en: 'The rook looks down the c-file, through your own knight and pawn. Whoever opens it, by taking on c4 or by playing c5, will find your rook there first.',
            ru: 'Ладья смотрит вдоль вертикали c — сквозь собственных коня и пешку. Кто бы её ни вскрыл, взяв на c4 или сыграв c5, первой на ней окажется ваша ладья.',
            kk: 'Ақ тура c тік жолының бойымен, өз аты мен сарбазының ар жағына қарап тұр. Оны кім ашса да, c4 сарбазын алса да, c5 жүрсе де, сол жолда бірінші болып сіздің тураңыз тұрады.',
          },
          arrows: [['c1', 'c7']],
          also: [
            {
              san: 'Bd3',
              text: {
                en: 'Playable at once. Black then takes on c4, and the bishop has spent two moves; the rook move waits to see what Black does.',
                ru: 'Можно и сразу. Но чёрные возьмут на c4, и слон потратит два хода. Ход ладьёй позволяет сперва посмотреть, что они сделают.',
                kk: 'Бірден солай жүруге де болады. Онда қаралар c4 сарбазын алады да, піл екі жүріс жұмсайды. Турамен жүрсеңіз, қаралардың не істейтінін көріп аласыз.',
              },
            },
            {
              san: 'Qc2',
              text: {
                en: 'Just as good. From there the queen helps with e4 later; the rook then goes to d1 or c1, depending on which file opens.',
                ru: 'Ничуть не хуже. Оттуда ферзь потом поможет с ходом e4, а ладья встанет на d1 или c1: смотря какая линия вскроется.',
                kk: 'Одан кем емес. Уәзір кейін e4 жүрісіне көмектеседі, ал тура қай жол ашылғанына қарай d1 не c1 шаршысына тұрады.',
              },
            },
          ],
        },
        {
          san: 'c6',
          text: {
            en: 'A wall against your rook: with a pawn on c6 the file stays closed and d5 has yet another guard. But the bishop on c8 is now behind two walls.',
            ru: 'Стена против вашей ладьи: с пешкой на c6 вертикаль закрыта, и у d5 ещё один защитник. Зато слон c8 теперь за двумя заборами.',
            kk: 'Тураңызға қарсы қабырға: c6 сарбазы тұрғанда тік жол жабық, d5 сарбазында да тағы бір қорғаушы бар. Есесіне c8 пілі енді екі дуалдың ар жағында қалды.',
          },
          arrows: [['c6', 'd5']],
          squares: ['c8'],
        },
        {
          san: 'Bd3',
          lead: {
            en: 'One light piece still blocks your castling. Which diagonal points at the black king?',
            ru: 'Одна лёгкая фигура ещё мешает рокировке. Какая диагональ ведёт к чёрному королю?',
            kk: 'Бір жеңіл тас әлі рокировкаға кедергі. Қай диагональ қара патшаға апарады?',
          },
          text: {
            en: 'The bishop looks along the diagonal at h7, and your king can castle. Honestly, Black will now take on c4 and make it move again; that is a small price for having every piece out.',
            ru: 'Слон смотрит по диагонали на h7, и король готов к рокировке. Скажем честно: чёрные теперь возьмут на c4 и заставят его сходить ещё раз. Это небольшая плата за то, что все фигуры в игре.',
            kk: 'Піл диагональ бойымен h7 сарбазына қарап тұр, патша рокировкаға дайын. Шынын айтсақ, қаралар енді c4 сарбазын алып, оны тағы бір рет жүргізеді. Барлық тасты шығарғаныңыз үшін бұл көп емес.',
          },
          arrows: [['d3', 'h7']],
          also: [
            {
              san: 'Qc2',
              text: {
                en: 'A clever waiting move: the bishop stays at home, and if Black takes on c4, it goes there in one move instead of two. Castling has to wait, though.',
                ru: 'Хитрый выжидательный ход: слон остаётся дома, и если чёрные возьмут на c4, он выйдет туда за один ход. Зато рокировка откладывается.',
                kk: 'Айлалы күту жүрісі: піл үйінде қалады, қаралар c4 сарбазын алса, ол сонда бір-ақ жүріспен шығады. Есесіне рокировка кейінге қалады.',
              },
            },
          ],
        },
        {
          san: 'dxc4',
          text: {
            en: 'Black waited until the bishop had moved and only then took, to win a move. In return the pawn from d5 is gone, and your centre pawn stands there without a rival.',
            ru: 'Чёрные дождались, пока слон сходит, и только тогда взяли: так они выиграли ход. Но и пешка ушла с d5, и у вашей центральной пешки больше нет соперницы.',
            kk: 'Қаралар піл жүргенше күтіп, содан кейін ғана алды: осылай бір жүріс ұтты. Есесіне d5 сарбазы кетті, енді орталықтағы сарбазыңыздың қарсыласы жоқ.',
          },
          arrows: [['c4', 'd3']],
        },
        {
          san: 'Bxc4',
          lead: {
            en: 'Your pawn has been taken, and a bishop is attacked as well. Settle both with one capture.',
            ru: 'Пешку у вас взяли, да ещё и слон под боем. Решите обе задачи одним взятием.',
            kk: 'Сарбазыңызды алды, пілге де шабуыл жасап тұр. Екеуін бір алумен шешіңіз.',
          },
          text: {
            en: 'The bishop is back in material and stands well: it bears on e6, and when Black plays b5 it simply steps back to d3. Everything is ready for castling and then for e4.',
            ru: 'Пешка отыграна, и слон стоит хорошо: давит на e6, а на ход b5 просто отойдёт на d3. Всё готово к рокировке, а потом и к ходу e4.',
            kk: 'Сарбаз қайтарылды, піл де жақсы тұр: e6 сарбазына қысым жасайды, ал b5 жүрісіне d3 шаршысына шегіне салады. Енді бәрі рокировкаға, одан кейін e4 жүрісіне дайын.',
          },
          arrows: [
            ['c4', 'e6'],
            ['e3', 'e4'],
          ],
          wrong: [
            {
              san: 'Bxh7+',
              text: {
                en: 'The knight on f6 takes the bishop, and you have one pawn for it. This blow needs that knight driven away first; you will see it in another line.',
                ru: 'Слона возьмёт конь f6, и у вас за него всего пешка. Чтобы такой удар прошёл, этого коня надо сперва прогнать: увидите в другом варианте.',
                kk: 'Пілді f6 шаршысындағы ат алады, ал сізде оның орнына бір-ақ сарбаз қалады. Мұндай соққы үшін алдымен сол атты қуу керек: оны басқа нұсқадан көресіз.',
              },
            },
          ],
        },
      ],
      end: {
        text: {
          en: 'You have more room, and Black has a solid position without weaknesses. Castle, put the queen on e2 and prepare e4. Black usually plays the knight to d5 to exchange: take on e7, castle, and if the knight takes on c3, take back with the rook. It then rules the c-file.',
          ru: 'У вас больше места, у чёрных крепкая позиция без слабостей. Рокируйтесь, ставьте ферзя на e2 и готовьте e4. Чёрные обычно идут конём на d5, чтобы разменяться: берите на e7, рокируйтесь, а если конь возьмёт на c3, отвечайте ладьёй — вертикаль c будет её.',
          kk: 'Сіздің орныңыз кеңірек, ал қаралардың позициясы берік, әлсіз жері жоқ. Рокировка жасап, уәзірді e2 шаршысына қойыңыз да, e4 жүрісін дайындаңыз. Қаралар әдетте айырбас үшін атын d5 шаршысына қояды: e7 пілін алып, рокировка жасаңыз. Ат c3 шаршысында алса, турамен қайтарып алыңыз: c тік жолы соныкі болады.',
        },
        arrows: [
          ['e1', 'g1'],
          ['d1', 'e2'],
          ['e3', 'e4'],
          ['f6', 'd5'],
        ],
      },
    },
    {
      id: 'elephant-trap',
      kind: 'trap',
      title: {
        en: 'The Elephant Trap: 4…Nbd7',
        ru: 'Слоновая ловушка: 4…Кbd7',
        kk: 'Піл тұзағы: 4…Кbd7',
      },
      about: {
        en: 'Black brings out the knight and seems to forget the pawn on d5: the knight on f6 is pinned, so it looks as if you could take for free. Many have lost a piece here. You walk past the bait and get a good game.',
        ru: 'Чёрные выводят коня и как будто забывают о пешке d5: конь f6 связан, и кажется, что её можно взять даром. Многие теряли здесь фигуру. Вы пройдёте мимо приманки и получите хорошую игру.',
        kk: 'Қаралар атын шығарып, d5 сарбазын ұмытқандай болады: f6 шаршысындағы ат байланған, сондықтан сарбазды тегін алуға болатын сияқты. Осы жерде көп ойыншы тасынан айырылған. Сіз жемге тиіспей, жақсы ойын аласыз.',
      },
      from: { line: 'main', move: '4. Bg5' },
      moves: [
        {
          san: 'Nbd7',
          text: {
            en: 'The knight looks modest, and behind it lies a trap: Black wants you to believe that the pinned knight cannot take back on d5.',
            ru: 'С виду скромный ход, а за ним ловушка: чёрные хотят, чтобы вы поверили, будто связанный конь не может взять на d5.',
            kk: 'Сырттай қарапайым жүріс, ал астарында тұзақ бар: қаралар байланған ат d5 шаршысында қайтарып ала алмайды деп сенгеніңізді қалайды.',
          },
          arrows: [['d7', 'f6']],
          squares: ['d5'],
        },
        {
          san: 'cxd5',
          lead: {
            en: 'Two pawns stand face to face, and only yours can be lost. Exchange them.',
            ru: 'Две пешки стоят лицом к лицу, и потерять можно только вашу. Разменяйте их.',
            kk: 'Екі сарбаз бетпе-бет тұр, айырылып қалу қаупі тек сіздікінде. Оларды айырбастаңыз.',
          },
          text: {
            en: 'You settle the matter in the centre. Your c-pawn is exchanged for a centre pawn, the file is half open for your rook, and nothing of yours hangs on c4 any more.',
            ru: 'Вы проясняете дело в центре. Пешка c разменяна на центральную, вертикаль полуоткрыта для ладьи, и на c4 у вас больше ничего не висит.',
            kk: 'Орталықтағы мәселені шешесіз. c сарбазыңыз орталық сарбазға айырбасталды, тік жол тураңызға жартылай ашылды, c4 шаршысында қорғаусыз ештеңеңіз қалған жоқ.',
          },
          arrows: [
            ['d5', 'e6'],
            ['a1', 'c1'],
          ],
          squares: ['c4'],
          also: [
            {
              san: 'e3',
              text: {
                en: 'c4 is guarded and the trap stays unused. By exchanging first you decide what the centre will look like.',
                ru: 'c4 защищена, ловушка не сработала. Но разменяв сначала, вы сами решаете, каким будет центр.',
                kk: 'c4 қорғалған, тұзақ іске аспады. Бірақ алдымен айырбастасаңыз, орталықтың қандай болатынын өзіңіз шешесіз.',
              },
            },
            {
              san: 'Nf3',
              text: {
                en: 'A calm move, and nothing is lost. The exchange, however, takes the pawn off c4 before Black thinks of winning it.',
                ru: 'Спокойный ход, и ничего не теряется. Но размен уводит пешку с c4, пока чёрные не надумали её выиграть.',
                kk: 'Байсалды жүріс, ештеңе жоғалмайды. Бірақ айырбас c4 сарбазын қаралар ұтып алуды ойламай тұрғанда алып кетеді.',
              },
            },
          ],
        },
        {
          san: 'exd5',
          text: {
            en: 'The bait is set: the pawn on d5 has no guard but the pinned knight. By the way, the bishop on c8 is free at last.',
            ru: 'Приманка готова: у пешки d5 нет другого защитника, кроме связанного коня. А заодно наконец свободен слон c8.',
            kk: 'Жем дайын: d5 сарбазын байланған аттан басқа ешкім қорғамайды. Айтпақшы, c8 пілі де ақыры босады.',
          },
          arrows: [['c8', 'g4']],
          squares: ['d5'],
        },
        {
          san: 'e3',
          lead: {
            en: 'Something looks free here and is not. Before you take, ask what the black bishop could do on b4. Then make a quiet move.',
            ru: 'Здесь что-то кажется бесплатным, но это не так. Подумайте, что чёрный слон сделает с b4, и сыграйте спокойно.',
            kk: 'Мұнда бір нәрсе тегін сияқты, бірақ олай емес. Қара піл b4 шаршысынан не істей алатынын ойлап, байсалды жүріңіз.',
          },
          text: {
            en: 'You leave d5 alone and let your bishop out. Above all, your king gets e2 to step to, so a check from b4 can no longer cost you anything.',
            ru: 'Пешку d5 вы не трогаете и выпускаете слона. А главное, у короля появилось поле e2, и шах с b4 уже ничего не стоит.',
            kk: 'd5 сарбазына тиіспей, пілге жол ашасыз. Ең бастысы, патшаға e2 шаршысы босады: енді b4 шаршысынан берілген шах сізге зиян келтірмейді.',
          },
          arrows: [
            ['f1', 'd3'],
            ['e3', 'd4'],
          ],
          also: [
            {
              san: 'Nf3',
              text: {
                en: 'Safe too, and it covers d2 against a check. The pawn move lets the bishop out as well.',
                ru: 'Тоже безопасно, и d2 теперь прикрыто от шаха. А ход пешкой ещё и выпускает слона.',
                kk: 'Бұл да қауіпсіз, d2 шаршысы шахтан қорғалады. Ал сарбазбен жүрсеңіз, пілге де жол ашылады.',
              },
            },
          ],
          wrong: [
            {
              san: 'Nxd5',
              text: {
                en: 'The trap closes: Nxd5, and if you take the queen, Bb4+ comes. Only Qd2 is left; Black takes it and then your bishop on d8. You are a knight down for a pawn.',
                ru: 'Ловушка закрылась: К:d5, и если вы берёте ферзя, следует Сb4+. Остаётся только Фd2; чёрные возьмут ферзя, а потом и слона d8. У вас за коня одна пешка.',
                kk: 'Тұзақ жабылды: К:d5, уәзірді алсаңыз, Сb4+ шахы келеді. Жалғыз жауап — Фd2, ал қаралар оны алып, кейін d8 пілін де алады. Сізде ат орнына бір сарбаз қалады.',
              },
            },
          ],
        },
        {
          san: 'c6',
          text: {
            en: 'The trap has not worked, so Black gives d5 a proper guard. Now the pawn stands firm, and the exchange of plans begins.',
            ru: 'Ловушка не сработала, и чёрные ставят пешке d5 настоящего защитника. Теперь она стоит прочно, и пора думать о планах.',
            kk: 'Тұзақ іске аспады, сондықтан қаралар d5 сарбазына нағыз қорғаушы қойды. Енді ол берік тұр, жоспар туралы ойлайтын кез келді.',
          },
          arrows: [['c6', 'd5']],
        },
        {
          san: 'Bd3',
          lead: {
            en: 'Black’s light-squared bishop wants a good square on this side. Take the diagonal first.',
            ru: 'Белопольный слон чёрных присмотрел себе хорошее поле. Займите эту диагональ раньше.',
            kk: 'Қаралардың ақ шаршылы пілі жақсы шаршыға көз тігіп тұр. Сол диагональды бұрын алыңыз.',
          },
          text: {
            en: 'The bishop aims at h7 and takes f5 from the bishop on c8, which would love to stand there. If you left it on f1, Black would come to f5 first and exchange your attacker.',
            ru: 'Слон целится в h7 и отнимает поле f5 у слона c8, который так хочет там встать. Останься он на f1 — чёрные заняли бы f5 первыми и разменяли бы вашего атакующего слона.',
            kk: 'Піл h7 сарбазын көздеп, сол жерге шыққысы келетін c8 пілінен f5 шаршысын тартып алады. Ол f1 шаршысында қалса, қаралар f5 шаршысына бірінші шығып, шабуылшы піліңізді айырбастар еді.',
          },
          arrows: [
            ['d3', 'h7'],
            ['d3', 'f5'],
          ],
          also: [
            {
              san: 'Nf3',
              text: {
                en: 'Good. Only remember the black bishop: it could now come to f5 before yours covers that square.',
                ru: 'Хорошо. Только помните о чёрном слоне: теперь он может успеть на f5 раньше, чем ваш закроет это поле.',
                kk: 'Жақсы. Тек қара пілді ұмытпаңыз: ол f5 шаршысына піліңізден бұрын шығып үлгеруі мүмкін.',
              },
            },
            {
              san: 'Qc2',
              text: {
                en: 'The queen covers f5 just as well, and the bishop comes next. In the end you reach the same set-up.',
                ru: 'Ферзь держит f5 не хуже, а слон выйдет следом. В итоге получится та же расстановка.',
                kk: 'Уәзір f5 шаршысын одан кем бақыламайды, піл келесі жүрісте шығады. Ақырында сол орналасу шығады.',
              },
            },
          ],
        },
        {
          san: 'Be7',
          text: {
            en: 'The queen is covered and the pin is over. With it the trap is gone for good: from now on the pieces are simply developed.',
            ru: 'Ферзь прикрыт, связка кончилась, а с ней и ловушка. Дальше идёт обычное развитие.',
            kk: 'Уәзір қорғалды, байлам бітті, онымен бірге тұзақ та жоқ. Енді тастар жай ғана өрістейді.',
          },
          arrows: [['e7', 'g5']],
          squares: ['d8'],
        },
        {
          san: 'Qc2',
          lead: {
            en: 'Your bishop looks at the square beside the black castle alone. Give it company on the same diagonal.',
            ru: 'Ваш слон в одиночку смотрит на пешку у будущей рокировки чёрных. Дайте ему напарника на той же диагонали.',
            kk: 'Піліңіз қара патша баратын жердегі сарбазға жалғыз қарап тұр. Сол диагональға серігін қойыңыз.',
          },
          text: {
            en: 'Queen and bishop stand one behind the other on the way to h7. They also hold e4: if the black knight jumps in there, you can take it off.',
            ru: 'Ферзь и слон встали друг за другом на пути к h7. Ещё они держат e4: прыгнет туда чёрный конь — его можно будет взять.',
            kk: 'Уәзір мен піл h7 сарбазына баратын жолда бірінің артына бірі тұрды. Олар e4 шаршысын да ұстап тұр: қара ат сонда секірсе, оны алуға болады.',
          },
          arrows: [
            ['c2', 'h7'],
            ['d3', 'h7'],
          ],
          also: [
            {
              san: 'Nf3',
              text: {
                en: 'The king can castle next. The queen comes first here to keep the black knight off e4.',
                ru: 'Следом можно рокироваться. Здесь первым идёт ферзь, чтобы не пустить чёрного коня на e4.',
                kk: 'Одан кейін рокировка жасауға болады. Мұнда қара атты e4 шаршысына жібермеу үшін алдымен уәзір жүреді.',
              },
            },
            {
              san: 'Nge2',
              text: {
                en: 'A set-up of its own: the pawn goes to f3 later and supports e4. The knight on f3 is easier to handle, with the jump to e5.',
                ru: 'Другая расстановка: потом пешка идёт на f3 и поддерживает e4. С конём на f3 играть проще, у него есть прыжок на e5.',
                kk: 'Бұл — басқа орналасу: кейін сарбаз f3 шаршысына барып, e4 жүрісін қолдайды. f3 шаршысындағы атпен ойнау оңайырақ: ол e5 шаршысына секіре алады.',
              },
            },
          ],
        },
        {
          san: 'O-O',
          text: {
            en: 'The king himself looks after h7, together with the knight. As long as that knight stays on f6, there is nothing to win there.',
            ru: 'Король сам присматривает за h7, и конь ему помогает. Пока этот конь на f6, взять там нечего.',
            kk: 'h7 сарбазын патшаның өзі атпен бірге қорғап тұр. Сол ат f6 шаршысынан кетпейінше, ол жерден ештеңе ұта алмайсыз.',
          },
          arrows: [
            ['g8', 'h7'],
            ['f6', 'h7'],
          ],
        },
        {
          san: 'Nf3',
          lead: {
            en: 'Your king still cannot castle on the short side. Free his way, with an outpost in the middle in mind.',
            ru: 'Короткая рокировка ещё невозможна. Освободите дорогу королю и присмотрите фигуре форпост в центре.',
            kk: 'Қысқа рокировкаға әлі жол жоқ. Патшаның жолын босатыңыз, шығатын тасқа орталықтан берік орын қараңыз.',
          },
          text: {
            en: 'The knight has a dream square, e5, where no black pawn can drive it off without weakening the castle. And the king may castle on the next move.',
            ru: 'У коня есть мечта — поле e5: прогнать его оттуда можно только ходом f6, а он ослабит чёрную рокировку. Королю же осталось подождать один ход.',
            kk: 'Аттың арманы — e5 шаршысы: оны ол жерден тек f6 жүрісімен қууға болады, ал ол қара патшаның қорғанысын әлсіретеді. Патшаңызға рокировкаға дейін бір-ақ жүріс қалды.',
          },
          arrows: [['f3', 'e5']],
          also: [
            {
              san: 'h3',
              text: {
                en: 'The bishop on g5 gets h2 as a place to hide. Still, one piece is at home, and it deserves the move more.',
                ru: 'У слона появится укрытие на h2. Но одна фигура ещё дома, и ход ей нужнее.',
                kk: 'Пілге h2 шаршысында паналайтын орын шығады. Бірақ бір тас әлі үйінде, бұл жүріс соған қажетірек.',
              },
            },
          ],
          wrong: [
            {
              san: 'Bxh7+',
              text: {
                en: 'Two attack h7 and two guard it, so the count does not work: the knight takes, and you have a pawn for a bishop.',
                ru: 'На h7 нападают двое, но и защищают двое, так что счёт не сходится: конь возьмёт, и за слона у вас одна пешка.',
                kk: 'h7 сарбазына екеу шабуыл жасайды, қорғайтыны да екеу, сондықтан есеп шықпайды: ат алады да, піл орнына бір сарбаз ғана қалады.',
              },
            },
          ],
        },
        {
          san: 'Re8',
          text: {
            en: 'The rook takes the only file that is open on Black’s side and backs a jump of the knight to e4.',
            ru: 'Ладья заняла линию, открытую с чёрной стороны, и поддерживает прыжок коня на e4.',
            kk: 'Қара тура өз жағынан ашық жалғыз тік жолды алып, аттың e4 шаршысына секіруін қолдап тұр.',
          },
          arrows: [['e8', 'e4']],
          squares: ['e4'],
        },
        {
          san: 'O-O',
          lead: {
            en: 'Everything is out but one rook. Bring your king to safety before you make plans.',
            ru: 'Развиты все, кроме ладей. Прежде чем строить планы, уберите короля в безопасное место.',
            kk: 'Туралардан басқаның бәрі шықты. Жоспар құрмас бұрын патшаны қауіпсіз жерге апарыңыз.',
          },
          text: {
            en: 'The king is safe, and now you can turn to the other wing: there you have two pawns against three, and that is exactly the side on which you attack here.',
            ru: 'Король в безопасности, теперь можно заняться другим флангом. Там у вас две пешки против трёх, и всё же именно там вы будете наступать.',
            kk: 'Патша қауіпсіз, енді екінші қанатпен айналысуға болады. Ол жақта сіздің екі сарбазыңыз қаралардың үшеуіне қарсы, соған қарамастан шабуыл дәл сол жерде басталады.',
          },
          arrows: [
            ['a1', 'b1'],
            ['b2', 'b4'],
          ],
          also: [
            {
              san: 'h3',
              text: {
                en: 'A good small move: it makes a hole for your bishop on h2. Castling is more important and costs nothing.',
                ru: 'Хороший маленький ход: у слона появится норка на h2. Но рокировка важнее и ничего не стоит.',
                kk: 'Кішкентай жақсы жүріс: піл h2 шаршысына тығыла алады. Бірақ рокировка маңыздырақ, әрі ешқандай шығыны жоқ.',
              },
            },
          ],
        },
      ],
      end: {
        text: {
          en: 'Put a rook on b1 and march with b4 and b5. When the pawns meet on c6, Black is left with a weak pawn on c6 or on d5, and your pieces have a target. A knight on e5 helps. Watch e4 all the time: that is where Black wants to jump in.',
          ru: 'Ставьте ладью на b1 и идите пешкой: b4, потом b5. После размена на c6 у чёрных останется слабая пешка, c6 или d5, и вашим фигурам будет на что нападать. Помогает и конь на e5. И всё время следите за e4: туда стремится чёрный конь.',
          kk: 'Тураны b1 шаршысына қойып, сарбазбен b4, содан кейін b5 жүріңіз. c6 шаршысындағы айырбастан кейін қараларда c6 не d5 әлсіз сарбазы қалады, тастарыңызға шабуылдайтын нысана болады. e5 шаршысындағы ат та көмектеседі. e4 шаршысын үнемі бақылаңыз: қара ат сонда ұмтылады.',
        },
        arrows: [
          ['a1', 'b1'],
          ['b2', 'b4'],
          ['b4', 'b5'],
          ['f3', 'e5'],
        ],
      },
    },
    {
      id: 'keeping-the-pawn',
      kind: 'trap',
      title: {
        en: 'Black takes and holds on: 3…b5',
        ru: 'Чёрные взяли и держат: 3…b5',
        kk: 'Алып алып, жібермейді: 3…b5',
      },
      about: {
        en: 'At this level nearly everyone who takes on c4 tries to keep the pawn. The line begins with 2…dxc4, and it shows how three natural pawn moves cost Black a knight.',
        ru: 'На этом уровне почти каждый, кто взял на c4, пытается пешку удержать. Вариант начинается с 2…d:c4 и показывает, как три естественных хода пешками стоят чёрным коня.',
        kk: 'Бұл деңгейде c4 сарбазын алған ойыншының бәрі дерлік оны ұстап қалуға тырысады. Нұсқа 2…d:c4 жүрісінен басталады да, сарбаздың үш табиғи жүрісі қараларға бір атқа түсетінін көрсетеді.',
      },
      from: { line: 'main', move: '2. c4' },
      moves: [
        {
          san: 'dxc4',
          text: {
            en: 'A pawn is won, and the centre is given up for it: nothing holds e4 any more. The question is only whether Black will let the pawn go again.',
            ru: 'Пешка выиграна, но за неё отдан центр: поле e4 больше никто не держит. Вопрос лишь в том, вернут ли чёрные пешку.',
            kk: 'Бір сарбаз ұтты, бірақ оның орнына орталықты берді: e4 шаршысын енді ешкім бақыламайды. Мәселе — қаралар сарбазды қайтара ма, жоқ па.',
          },
          arrows: [
            ['c4', 'b3'],
            ['c4', 'd3'],
          ],
          squares: ['e4'],
        },
        {
          san: 'e3',
          lead: {
            en: 'Your bishop would like to visit c4. Open its door, quietly.',
            ru: 'Вашему слону хочется на c4. Спокойно откройте ему дверь.',
            kk: 'Піліңіз c4 шаршысына барғысы келеді. Асықпай, оған есік ашыңыз.',
          },
          text: {
            en: 'The bishop now attacks c4 from home. There is no hurry with it: Black has no healthy way to protect the pawn, and every try makes holes on the queen’s side.',
            ru: 'Теперь слон прямо с места бьёт на c4. Торопиться некуда: здорового способа защитить пешку у чёрных нет, а каждая попытка дырявит ферзевый фланг.',
            kk: 'Енді піл орнынан тұрып-ақ c4 сарбазына шабуыл жасайды. Асығудың қажеті жоқ: қаралардың оны қорғайтын дұрыс жолы жоқ, әр талпыныс уәзір қанатында тесік қалдырады.',
          },
          arrows: [['f1', 'c4']],
          squares: ['c4'],
          also: [
            {
              san: 'e4',
              text: {
                en: 'The big move: two pawns in the centre at once. It is good and sharper, because Black answers e5. The small step keeps everything protected.',
                ru: 'Широкий ход: сразу две пешки в центре. Хорошо, но острее, ведь чёрные ответят e5. А скромный шаг оставляет всё под защитой.',
                kk: 'Кең жүріс: орталықта бірден екі сарбаз. Жақсы, бірақ өткірірек, өйткені қаралар e5 деп жауап береді. Ал кішкентай қадамда бәрі қорғалған болып қалады.',
              },
            },
            {
              san: 'Nf3',
              text: {
                en: 'A sound move that stops e5. The bishop then gets out a move later, and Black has the same trouble with c4.',
                ru: 'Надёжный ход, который мешает e5. Слон выйдет ходом позже, а хлопоты с c4 у чёрных останутся те же.',
                kk: 'e5 жүрісіне кедергі жасайтын сенімді жүріс. Піл бір жүріс кейін шығады, ал қаралардың c4 сарбазымен әуресі сол күйі қалады.',
              },
            },
          ],
          wrong: [
            {
              san: 'b3',
              text: {
                en: 'The pawn on c4 takes once more, on b3. You recapture there, but the first pawn is gone for good, and a gambit it is after all.',
                ru: 'Пешка c4 возьмёт ещё раз, на b3. Там вы отыграетесь, но первая пешка пропала насовсем: вот тогда это и правда гамбит.',
                kk: 'c4 сарбазы b3 шаршысында тағы алады. Оны қайтарып аласыз, бірақ алғашқы сарбаз біржола кетті: міне, сонда бұл шын гамбит болады.',
              },
            },
          ],
        },
        {
          san: 'b5',
          text: {
            en: 'One pawn holds the other, and it looks solid. But look at the long diagonal: with the b-pawn gone from b7, nothing stands between f3 and the rook in the corner except air.',
            ru: 'Одна пешка держит другую, и с виду всё крепко. Но взгляните на длинную диагональ: пешка ушла с b7, и между f3 и ладьёй в углу теперь пусто.',
            kk: 'Бір сарбаз екіншісін ұстап тұр, сырттай берік көрінеді. Бірақ ұзын диагональға қараңыз: сарбаз b7 шаршысынан кетті де, f3 шаршысы мен бұрыштағы тураның арасы бос қалды.',
          },
          arrows: [['b5', 'c4']],
          squares: ['a8', 'b7', 'c6', 'd5', 'e4', 'f3'],
        },
        {
          san: 'a4',
          lead: {
            en: 'The pawn on c4 hangs on one support. Knock at that support.',
            ru: 'Пешка c4 держится на одной подпорке. Стучите по подпорке.',
            kk: 'c4 сарбазы бір тіреуге сүйеніп тұр. Сол тіреудің өзіне соққы беріңіз.',
          },
          text: {
            en: 'You hit the pawn that holds the other one. Black has to keep b5 on its square, and one more pawn must leave its place for that. If it is a6, take on b5 all the same: that pawn is pinned, for the rook stands behind it.',
            ru: 'Вы бьёте по той пешке, что держит другую. Чёрным надо сохранить её на b5, и для этого с места сойдёт ещё одна. На a6 тоже берите на b5: пешка a6 связана, за ней стоит ладья.',
            kk: 'Екіншісін ұстап тұрған сарбазға соққы бересіз. Қаралар оны b5 шаршысында сақтауы керек, ол үшін тағы бір сарбазы орнынан қозғалады. a6 жүрсе де b5 сарбазын алыңыз: a6 сарбазы байланған, артында тура тұр.',
          },
          arrows: [['a4', 'b5']],
        },
        {
          san: 'c6',
          mistake: true,
          text: {
            en: 'The most natural support, and a mistake: when the pawns on b5 are exchanged, this pawn will leave c6, and the diagonal to the rook is open from end to end.',
            ru: 'Самая естественная поддержка — и ошибка: когда пешки на b5 разменяются, эта уйдёт с c6, и диагональ до ладьи откроется целиком.',
            kk: 'Ең табиғи қолдау, бірақ бұл — қате: b5 шаршысындағы айырбаста бұл сарбаз c6 шаршысынан кетеді де, тураға дейінгі диагональ түгел ашылады.',
          },
          arrows: [['c6', 'b5']],
        },
        {
          san: 'axb5',
          lead: {
            en: 'Open the queen’s side with an exchange, and make a pawn leave the long diagonal.',
            ru: 'Вскройте ферзевый фланг разменом и уведите пешку с длинной диагонали.',
            kk: 'Уәзір қанатын айырбаспен ашып, сарбазды ұзын диагональдан кетіріңіз.',
          },
          text: {
            en: 'You force the c-pawn to choose: take back and open the diagonal, or leave b5 to you together with the pawn on c4, which nobody will hold any more.',
            ru: 'Вы ставите пешку c перед выбором: взять и открыть диагональ — или отдать вам b5, а с ней и c4, которую держать будет некому.',
            kk: 'c сарбазын таңдау алдына қоясыз: не қайтарып алып, диагональды ашады, не b5 сарбазын да, енді ешкім ұстамайтын c4 сарбазын да сізге береді.',
          },
          arrows: [['b5', 'c6']],
        },
        {
          san: 'cxb5',
          mistake: true,
          text: {
            en: 'Black takes back, the pawns look neat again, and this is the losing mistake: b7, c6 and d5 are all empty.',
            ru: 'Чёрные взяли назад, пешки снова стоят красиво — и это решающая ошибка: поля b7, c6 и d5 теперь пусты.',
            kk: 'Қаралар қайтарып алды, сарбаздар тағы әдемі тұр, бірақ бұл — шешуші қате: b7, c6 және d5 шаршыларының бәрі бос.',
          },
          arrows: [['b5', 'c4']],
          squares: ['b7', 'c6', 'd5'],
        },
        {
          san: 'Qf3',
          lead: {
            en: 'From the corner on a8 to your side of the board every square is free. Who can use that diagonal?',
            ru: 'От угла a8 до вашей половины доски все поля свободны. Кто воспользуется этой диагональю?',
            kk: 'a8 бұрышынан сіздің жағыңызға дейін барлық шаршы бос. Бұл диагональды кім пайдалана алады?',
          },
          text: {
            en: 'The queen looks from f3 straight into the corner. The rook has no square to run to, so Black must put a piece in the way, and that piece will be lost.',
            ru: 'Ферзь смотрит с f3 прямо в угол. Бежать ладье некуда, и чёрным придётся чем-то закрыться, а эту фигуру они потеряют.',
            kk: 'Уәзір f3 шаршысынан бұрыштағы тураға қарап тұр. Тураның қашатын жері жоқ, сондықтан қаралар жолға бір тас қоюы керек, ал ол тастан айырылады.',
          },
          arrows: [['f3', 'a8']],
          wrong: [
            {
              san: 'b3',
              text: {
                en: 'It wins back a pawn at best. A whole piece is on offer: look at the empty squares between a8 and your side.',
                ru: 'Так вы в лучшем случае отыграете пешку. А можно выиграть целую фигуру: посмотрите на пустые поля от a8 до вашей половины.',
                kk: 'Олай жүрсеңіз, әрі кетсе бір сарбаз қайтарасыз. Ал тұтас бір тас ұтуға болады: a8 шаршысынан сіздің жағыңызға дейінгі бос шаршыларға қараңыз.',
              },
            },
          ],
        },
        {
          san: 'Nc6',
          text: {
            en: 'The cheapest way to save the rook: the knight throws itself in the way. After Qc7 or a6 the rook would be gone at once.',
            ru: 'Самый дешёвый способ спасти ладью: на дороге встаёт конь. Без этого ладья пропала бы сразу.',
            kk: 'Тураны құтқарудың ең арзан жолы: жолға ат тұра қалды. Әйтпесе тура бірден кетер еді.',
          },
          arrows: [['f3', 'c6']],
        },
        {
          san: 'Qxc6+',
          lead: {
            en: 'The piece in the way has no protection. Take it.',
            ru: 'Фигуру, вставшую на дороге, никто не защищает. Заберите её.',
            kk: 'Жолға тұрған тасты ешкім қорғамайды. Оны алыңыз.',
          },
          text: {
            en: 'A knight for nothing, and with check. Rook and king are both in the queen’s sight, so Black will cover with the bishop on d7, and your queen goes home rich.',
            ru: 'Конь даром, да ещё с шахом. На прицеле и король, и ладья; чёрные закроются слоном на d7, и ваш ферзь уйдёт домой с добычей.',
            kk: 'Ат тегін, оның үстіне шахпен. Уәзір патша мен тураға қатар қарап тұр. Қаралар d7 шаршысында пілмен жабылады, ал уәзіріңіз олжасымен үйіне қайтады.',
          },
          arrows: [
            ['c6', 'e8'],
            ['c6', 'a8'],
          ],
        },
      ],
      end: {
        text: {
          en: 'You are a knight up for a pawn. After Bd7 take the queen back to f3 and develop: knight, bishop to e2, castle. Keep an eye on the pawns on b5 and c4 and do not let them run: Black has no other hope. And if Black lets c4 go early, take it with the bishop: your centre is then the better one.',
          ru: 'У вас лишний конь за пешку. После Сd7 верните ферзя на f3 и развивайтесь: конь, слон на e2, рокировка. Следите за пешками b5 и c4 и не пускайте их вперёд: других надежд у чёрных нет. А если чёрные сразу отпустят c4, берите её слоном: центр у вас будет лучше.',
          kk: 'Сізде бір сарбаз үшін артық ат бар. Сd7 жүрісінен кейін уәзірді f3 шаршысына қайтарып, тастарыңызды өрістетіңіз: ат, e2 шаршысына піл, рокировка. b5 пен c4 сарбаздарын бақылап, алға жібермеңіз: қаралардың басқа үміті жоқ. Ал қаралар c4 сарбазын ерте берсе, оны пілмен алыңыз: орталығыңыз жақсырақ болады.',
        },
        arrows: [
          ['c6', 'f3'],
          ['g1', 'e2'],
          ['f1', 'e2'],
          ['e1', 'g1'],
        ],
      },
    },
    {
      id: 'slav-early-bishop',
      kind: 'line',
      title: {
        en: 'The Slav and a bishop out too soon',
        ru: 'Славянская: слон вышел рано',
        kk: 'Славян қорғанысы: піл ерте шықты',
      },
      about: {
        en: 'Black supports d5 with c6 and not with e6, to keep the bishop on c8 free. That is a good idea. But if the bishop runs out too early, b7 is left without a guard, and this line shows how to use it.',
        ru: 'Чёрные подпирают d5 ходом c6, а не e6, чтобы не запирать слона c8. Мысль хорошая. Но если слон убегает слишком рано, у b7 не остаётся защитника, и здесь видно, как этим воспользоваться.',
        kk: 'Қаралар d5 сарбазын e6 емес, c6 жүрісімен тірейді: c8 пілі қамалмасын дейді. Ой жақсы. Бірақ піл тым ерте шығып кетсе, b7 сарбазы қорғаушысыз қалады. Бұл нұсқа соны қалай пайдалану керегін көрсетеді.',
      },
      from: { line: 'main', move: '2. c4' },
      moves: [
        {
          san: 'c6',
          text: {
            en: 'The same support for d5, but the bishop on c8 keeps its way to f5. The price is paid by the knight on b8: its best square is taken.',
            ru: 'Та же опора для d5, но слону c8 открыта дорога на f5. Платит за это конь b8: его лучшее поле занято.',
            kk: 'd5 сарбазына сол тірек, бірақ c8 пілінің f5 шаршысына жолы ашық. Оның құнын b8 шаршысындағы ат төлейді: ең жақсы шаршысы бос емес.',
          },
          arrows: [
            ['c6', 'd5'],
            ['c8', 'f5'],
          ],
        },
        {
          san: 'Nc3',
          lead: {
            en: 'The support of d5 has changed; your task has not. Who joins the attack on it?',
            ru: 'Опора у d5 другая, а задача у вас та же. Кто ещё нападёт на эту пешку?',
            kk: 'd5 сарбазының тірегі өзгерді, ал міндетіңіз сол қалпы. Оған тағы кім шабуыл жасайды?',
          },
          text: {
            en: 'Against the Slav you do the same: a second attacker on d5. Black may well take on c4 later; then you get e4 with the knight behind it.',
            ru: 'Против славянской вы делаете то же самое: второй нападающий на d5. Возьмут потом на c4 — вы получите e4, и конь эту пешку поддержит.',
            kk: 'Славян қорғанысына қарсы да сол әдіс: d5 сарбазына екінші шабуылшы. Кейін c4 сарбазын алса, сіз e4 жүресіз, ал ат сол сарбазды қолдайды.',
          },
          arrows: [['c3', 'd5']],
          also: [
            {
              san: 'Nf3',
              text: {
                en: 'Good, and many players prefer this order. The other knight is chosen here so that you always answer d5 in the same way.',
                ru: 'Хорошо, и многие предпочитают этот порядок. Здесь выбран другой конь, чтобы на d5 вы всегда отвечали одинаково.',
                kk: 'Жақсы, көп ойыншы осы ретті қалайды. Мұнда d5 сарбазына әрдайым бірдей жауап беруіңіз үшін екінші ат таңдалды.',
              },
            },
          ],
        },
        {
          san: 'Nf6',
          text: {
            en: 'Black guards d5 a third time, counting the queen, and stops e4. The bishop on c8 is now dying to come out.',
            ru: 'Третий защитник d5, если считать ферзя, и заодно запрет на e4. А слону c8 уже не терпится выйти.',
            kk: 'Уәзірді қосқанда d5 сарбазының үшінші қорғаушысы, әрі e4 жүрісіне тыйым. Ал c8 пілі шығуға асығып тұр.',
          },
          arrows: [
            ['f6', 'd5'],
            ['f6', 'e4'],
          ],
        },
        {
          san: 'Nf3',
          lead: {
            en: 'Black threatens nothing yet. Make a move you will need in any case, and wait for the bishop on c8.',
            ru: 'Чёрные пока ничем не грозят. Сделайте ход, который пригодится всегда, и подождите, что скажет слон c8.',
            kk: 'Қаралар әзірге ештеңемен қорқытып тұрған жоқ. Қалай болғанда да керек жүріс жасап, c8 пілінің не істейтінін күтіңіз.',
          },
          text: {
            en: 'You keep the choice for your bishop on c1 and cover e5. Black now has to say what will happen to the bishop on c8, and many say it wrongly.',
            ru: 'Вы держите e5 и не спешите решать за своего слона c1. Теперь чёрным надо определиться со слоном c8, и многие определяются неверно.',
            kk: 'e5 шаршысын бақылап, c1 піліңіздің жолын әзірге ашық қалдырасыз. Енді қаралар c8 пілі туралы шешім қабылдауы керек, көбі қате шешеді.',
          },
          arrows: [['f3', 'e5']],
          also: [
            {
              san: 'e3',
              text: {
                en: 'c4 is protected, though your own bishop on c1 has to wait behind the pawn.',
                ru: 'Крепко: c4 защищена, хотя вашему слону c1 придётся подождать за пешкой.',
                kk: 'Берік: c4 қорғалды, бірақ c1 піліңіз сарбаздың артында күтуге мәжбүр.',
              },
            },
            {
              san: 'cxd5',
              text: {
                en: 'A calm way: the pawns are level and nobody has a weakness. By waiting you give Black the chance to go wrong.',
                ru: 'Спокойный путь: пешки одинаковые, слабостей нет ни у кого. Подождав, вы даёте чёрным шанс ошибиться.',
                kk: 'Тыныш жол: сарбаздар тең, ешкімде әлсіз жер жоқ. Ал күтсеңіз, қараларға қателесу мүмкіндігін бересіз.',
              },
            },
          ],
        },
        {
          san: 'Bf5',
          text: {
            en: 'The bishop is out before e6, just as Black wished. But it was the only guard of b7, and that pawn is alone now.',
            ru: 'Слон вышел до хода e6, как чёрные и мечтали. Но только он защищал пешку b7, и теперь она осталась одна.',
            kk: 'Піл e6 жүрісінен бұрын шықты, қаралар осыны қалаған. Бірақ b7 сарбазын қорғап тұрған жалғыз тас сол еді, енді ол сарбаз жалғыз қалды.',
          },
          arrows: [['f5', 'b1']],
          squares: ['b7'],
        },
        {
          san: 'cxd5',
          lead: {
            en: 'You want to hit b7 with the queen. Which exchange first takes the c-pawn away from Black’s centre pawn?',
            ru: 'Вы хотите ударить ферзём по b7. Какой размен сначала отнимет опору у чёрной пешки в центре?',
            kk: 'Уәзірмен b7 сарбазына соққы бергіңіз келеді. Алдымен қандай айырбас қаралардың орталық сарбазын тірегінен айырады?',
          },
          text: {
            en: 'First you exchange. After the c-pawn takes back, d5 has lost its support from c6, and your queen will find two targets where there was one.',
            ru: 'Сначала размен. Когда пешка c возьмёт назад, у d5 не станет опоры на c6, и ваш ферзь найдёт сразу две цели вместо одной.',
            kk: 'Алдымен айырбас. c сарбазы қайтарып алғаннан кейін d5 сарбазының c6 шаршысындағы тірегі жоғалады, уәзіріңіз бір емес, екі нысана табады.',
          },
          arrows: [['d5', 'c6']],
          also: [
            {
              san: 'Qb3',
              text: {
                en: 'Strong at once, too. Black covers b7 with the queen on b6 and you push c5. Here we open first and strike after.',
                ru: 'Сильно и сразу. Чёрные закроют b7 ферзём с b6, а вы двинете c5. Здесь мы сначала вскрываем, потом бьём.',
                kk: 'Бірден жүрсе де күшті. Қаралар b7 сарбазын b6 шаршысынан уәзірмен қорғайды, ал сіз c5 жүресіз. Мұнда алдымен ашып, содан кейін соққы береміз.',
              },
            },
          ],
        },
        {
          san: 'cxd5',
          text: {
            en: 'Black keeps the centre pawn. Count its guards: the knight and the queen, no pawn any more.',
            ru: 'Чёрные сохранили пешку в центре. Посчитайте её защитников: конь и ферзь, а пешек больше нет.',
            kk: 'Қаралар орталықтағы сарбазын сақтады. Қорғаушыларын санаңыз: ат пен уәзір, ал сарбаздан тірек қалмады.',
          },
          arrows: [
            ['f6', 'd5'],
            ['d8', 'd5'],
          ],
        },
        {
          san: 'Qb3',
          lead: {
            en: 'The bishop that guarded b7 has left home. Find the square from which your queen sees two pawns.',
            ru: 'Слон, защищавший b7, ушёл из дома. Найдите поле, с которого ферзь видит сразу две пешки.',
            kk: 'b7 сарбазын қорғаған піл үйінен кетті. Уәзірге екі сарбаз бірден көрінетін шаршыны табыңыз.',
          },
          text: {
            en: 'Two pawns are attacked at once: b7, which the bishop has left, and d5 together with your knight. One black move can hardly look after both.',
            ru: 'Под боем сразу две пешки: b7, которую бросил слон, и d5, на которую вместе с ферзём бьёт конь. Одним ходом обе не спасти.',
            kk: 'Бірден екі сарбаз шабуыл астында: піл тастап кеткен b7 және уәзірмен бірге ат көздеп тұрған d5. Бір жүріспен екеуін қорғау қиын.',
          },
          arrows: [
            ['b3', 'b7'],
            ['b3', 'd5'],
          ],
          also: [
            {
              san: 'Bf4',
              text: {
                en: 'A healthy move, but it gives Black the time to cover b7. The bishop has just left it: ask your question now.',
                ru: 'Здоровый ход, но он даёт чёрным время прикрыть b7. Слон только что её бросил: спрашивайте сейчас.',
                kk: 'Дұрыс жүріс, бірақ қараларға b7 сарбазын қорғауға уақыт береді. Піл оны жаңа ғана тастап кетті: дәл қазір пайдаланыңыз.',
              },
            },
          ],
        },
        {
          san: 'Qb6',
          text: {
            en: 'The queen protects b7 and offers an exchange. What she no longer protects is d5: she has stepped off the d-file.',
            ru: 'Ферзь защитил b7 и предлагает размен. Но d5 он защищать перестал: он сошёл с вертикали d.',
            kk: 'Уәзір b7 сарбазын қорғап, айырбас ұсынып тұр. Бірақ d5 сарбазын енді қорғамайды: ол d тік жолынан кетіп қалды.',
          },
          arrows: [
            ['b6', 'b7'],
            ['b6', 'b3'],
          ],
        },
        {
          san: 'Nxd5',
          lead: {
            en: 'The black queen has gone to help one pawn. Which one has she left?',
            ru: 'Чёрный ферзь ушёл помогать одной пешке. А какую он бросил?',
            kk: 'Қара уәзір бір сарбазға көмекке кетті. Ал қайсысын тастап кетті?',
          },
          text: {
            en: 'The knight takes and attacks the queen. If she takes yours on b3, you first take on f6 with check and then on b3: a clean pawn. Exchange queens first, and this chance would be gone.',
            ru: 'Конь берёт и нападает на ферзя. Возьмёт ферзь вашего на b3 — вы сначала бьёте на f6 с шахом, а потом на b3: чистая пешка. Разменяй вы ферзей сразу, этой возможности уже не было бы.',
            kk: 'Ат алып, уәзірге шабуыл жасайды. Ол b3 шаршысындағы уәзіріңізді алса, сіз алдымен f6 шаршысында шахпен аласыз, содан кейін b3 шаршысында: таза бір сарбаз. Уәзірлерді бірден айырбастасаңыз, бұл мүмкіндік жоғалар еді.',
          },
          arrows: [
            ['d5', 'b6'],
            ['d5', 'f6'],
          ],
          also: [
            {
              san: 'Qxb6',
              text: {
                en: 'You get a good endgame, because Black’s pawns on the b-file are doubled. But there is a whole pawn to be had.',
                ru: 'Получится хороший эндшпиль: у чёрных сдвоенные пешки на вертикали b. Но здесь можно взять целую пешку.',
                kk: 'Жақсы эндшпиль шығады: қаралардың b тік жолындағы сарбаздары қосарланған. Бірақ мұнда тұтас бір сарбаз ұтуға болады.',
              },
            },
          ],
        },
        {
          san: 'Nxd5',
          text: {
            en: 'The best answer: the knight takes, and your queen has to do the rest. After Qxb3 you would have taken on f6 with check.',
            ru: 'Лучший ответ: конь берёт, и дело доделывать вашему ферзю. На Ф:b3 вы взяли бы на f6 с шахом.',
            kk: 'Ең жақсы жауап: ат алды, қалғанын уәзіріңіз бітіреді. Ф:b3 жүрісіне f6 шаршысында шахпен алар едіңіз.',
          },
          arrows: [['d5', 'c3']],
          squares: ['d5'],
        },
        {
          san: 'Qxd5',
          lead: {
            en: 'Take back, and see which piece your queen meets on the way.',
            ru: 'Возьмите назад и посмотрите, на кого при этом нападёт ферзь.',
            kk: 'Қайтарып алыңыз да, уәзіріңіз тағы кімге шабуыл жасайтынын көріңіз.',
          },
          text: {
            en: 'You are a pawn up, and the queen attacks the bishop on f5 as well. Nobody can chase her with a knight right now: one is gone, the other still stands on b8.',
            ru: 'У вас лишняя пешка, и ферзь нападает ещё и на слона f5. Конём его сразу не прогнать: один ушёл с доски, второй стоит на b8.',
            kk: 'Бір сарбазыңыз артық, уәзір f5 пілін де көздеп тұр. Оны атпен бірден қуа алмайды: біреуі тақтадан кетті, екіншісі b8 шаршысында тұр.',
          },
          arrows: [
            ['d5', 'f5'],
            ['d5', 'b7'],
          ],
        },
        {
          san: 'e6',
          text: {
            en: 'One pawn move does three things: it protects the bishop, attacks your queen and opens the way for a check on b4.',
            ru: 'Один ход пешкой — и три дела: слон защищён, ваш ферзь под боем, а чёрному слону открыта дорога к шаху с b4.',
            kk: 'Сарбаздың бір жүрісі үш іс бітірді: піл қорғалды, уәзіріңізге шабуыл жасалды, b4 шаршысынан шах беруге жол ашылды.',
          },
          arrows: [
            ['e6', 'd5'],
            ['e6', 'f5'],
            ['f8', 'b4'],
          ],
        },
        {
          san: 'Qb3',
          lead: {
            en: 'Your queen is attacked and b2 needs a guard. One square solves both and offers an exchange besides.',
            ru: 'Ферзь под боем, а b2 просит защиты. Есть поле, которое решает и то и другое, да ещё предлагает размен.',
            kk: 'Уәзір шабуыл астында, ал b2 сарбазына қорғаушы керек. Екеуін де шешіп, айырбас та ұсынатын бір шаршы бар.',
          },
          text: {
            en: 'Back to a safe square: b2 is protected, and Black is asked to exchange queens. With a pawn more you are glad of that. If the queen stayed out in the middle, she would be chased.',
            ru: 'Назад, на надёжное поле: b2 защищена, и вы предлагаете размен ферзей. С лишней пешкой он вам только в радость. А посреди доски за ферзём начали бы гоняться.',
            kk: 'Сенімді шаршыға қайттыңыз: b2 сарбазы қорғалды, әрі уәзір айырбастауды ұсынасыз. Бір сарбаз артық кезде бұл сізге тиімді. Тақтаның ортасында қалса, уәзірді қуалай бастар еді.',
          },
          arrows: [
            ['b3', 'b6'],
            ['b3', 'b2'],
          ],
          wrong: [
            {
              san: 'Qe5',
              text: {
                en: 'The queen wins nothing there and stays in the open. The knight comes to c6 and then to b4, looking at c2, where it would fork king and rook.',
                ru: 'Там ферзь ничего не выигрывает и стоит на виду. Конь выйдет на c6, потом на b4 и нацелится на c2, где устроит вилку королю и ладье.',
                kk: 'Уәзір ол жерден ештеңе ұтпайды, әрі ашықта қалады. Ат c6, одан b4 шаршысына шығып, c2 шаршысына көз тігеді: сол жерден патша мен тураға шанышқы қояды.',
              },
            },
          ],
        },
      ],
      end: {
        text: {
          en: 'You are a pawn up, and Black’s pieces come out a little faster. If the bishop checks on b4, put yours on d2. Then e3, the bishop to e2, and castle. If Black takes on b3, take back with the a-pawn: your rook gets an open file for it. After that every exchange helps you.',
          ru: 'У вас лишняя пешка, а чёрные чуть быстрее выводят фигуры. На шах с b4 закройтесь слоном на d2. Дальше e3, слон на e2 и рокировка. Возьмут на b3 — берите пешкой a: ладья получит открытую вертикаль. После этого любой размен вам на руку.',
          kk: 'Сізде бір сарбаз артық, ал қаралар тастарын сәл тезірек шығарады. b4 шаршысынан шах берсе, d2 шаршысында пілмен жабылыңыз. Содан кейін e3, e2 шаршысына піл және рокировка. b3 шаршысында алса, a сарбазымен қайтарып алыңыз: ақ тураға ашық тік жол шығады. Одан кейін әр айырбас сізге пайдалы.',
        },
        arrows: [
          ['c1', 'd2'],
          ['e2', 'e3'],
          ['f1', 'e2'],
          ['e1', 'g1'],
        ],
      },
    },
    {
      id: 'early-knight',
      kind: 'trap',
      title: {
        en: 'The knight on d5 and the blow on h7',
        ru: 'Конь на d5 и удар на h7',
        kk: 'd5 шаршысындағы ат пен h7 соққысы',
      },
      about: {
        en: 'Very common: Black defends d5 with the knight, 2…Nf6. You exchange and drive the knight away with e4, so the whole centre is yours. If Black then castles without a thought, there is a sacrifice on h7 that every player should know.',
        ru: 'Очень частый ход: чёрные защищают d5 конём, 2…Кf6. Вы меняетесь, прогоняете коня ходом e4, и весь центр ваш. А если чёрные не глядя рокируются, есть жертва на h7, которую должен знать каждый.',
        kk: 'Өте жиі кездеседі: қаралар d5 сарбазын атпен қорғайды, 2…Кf6. Сіз айырбастап, e4 жүрісімен атты қуасыз, бүкіл орталық сіздікі болады. Ал қаралар ойланбай рокировка жасаса, h7 шаршысында әр ойыншы білуі керек құрбан ету тәсілі бар.',
      },
      from: { line: 'main', move: '2. c4' },
      moves: [
        {
          san: 'Nf6',
          text: {
            en: 'It develops a piece and protects d5, so what is wrong? That a knight will have to take back on d5, and a knight in the middle can be chased by pawns.',
            ru: 'Фигура вышла, d5 защищена — что же не так? То, что брать на d5 придётся конём, а коня в центре можно гонять пешками.',
            kk: 'Тас шықты, d5 қорғалды, сонда қай жері дұрыс емес? d5 шаршысында атпен қайтарып алуға тура келеді, ал орталықтағы атты сарбаздар қуа алады.',
          },
          arrows: [['f6', 'd5']],
        },
        {
          san: 'cxd5',
          lead: {
            en: 'No pawn backs up Black’s centre. Make Black take back there with a piece.',
            ru: 'Центр чёрных не подпёрт пешкой. Заставьте их взять там фигурой.',
            kk: 'Қаралардың орталығын басқа сарбаз тіремейді. Оларды сол жерде атпен не уәзірмен алуға мәжбүр етіңіз.',
          },
          text: {
            en: 'Now that no black pawn supports d5, you exchange at once. Black’s only pawn in the centre disappears, and yours on d4 stays.',
            ru: 'Пока d5 не подпёрта пешкой, вы сразу меняетесь. Единственная пешка чёрных в центре исчезает, а ваша на d4 остаётся.',
            kk: 'd5 сарбазын басқа сарбаз тіремей тұрғанда бірден айырбастайсыз. Қаралардың орталықтағы жалғыз сарбазы жоғалады, ал сіздің d4 сарбазыңыз қалады.',
          },
          arrows: [
            ['d5', 'e6'],
            ['d5', 'c6'],
          ],
          also: [
            {
              san: 'Nc3',
              text: {
                en: 'Good, but Black can now put a pawn behind d5 and we are back in the main line. The exchange uses the moment.',
                ru: 'Хорошо, но теперь чёрные поставят за d5 пешку, и мы вернёмся к главному варианту. Размен ловит момент.',
                kk: 'Жақсы, бірақ енді қаралар d5 артына сарбаз қойып үлгереді де, негізгі нұсқаға қайтамыз. Айырбас сәтті пайдаланады.',
              },
            },
          ],
        },
        {
          san: 'Nxd5',
          text: {
            en: 'The knight stands proudly in the middle, but it has no pawn to lean on, and e4 is free for you.',
            ru: 'Конь красуется в центре, но опереться ему не на что, а поле e4 для вас свободно.',
            kk: 'Ат орталықта мақтанып тұр, бірақ сүйенетін сарбазы жоқ, ал e4 шаршысы сізге бос.',
          },
          squares: ['d5', 'e4'],
        },
        {
          san: 'e4',
          lead: {
            en: 'The square you have wanted since the second move is free, and there is something to attack from it.',
            ru: 'Поле, о котором вы мечтали со второго хода, свободно, и с него есть на кого напасть.',
            kk: 'Екінші жүрістен бері армандаған шаршыңыз бос, әрі ол жерден шабуыл жасайтын тас бар.',
          },
          text: {
            en: 'You take the centre, and Black has to spend a move on the knight. Two pawns side by side on move four: that is the dream the gambit began with.',
            ru: 'Вы занимаете центр, а чёрным надо тратить ход на коня. Две пешки рядом уже на четвёртом ходу: ради этого гамбит и затевался.',
            kk: 'Сіз орталықты аласыз, ал қаралар атына жүріс жұмсауға мәжбүр. Төртінші жүрісте-ақ екі сарбаз қатар тұр: гамбит осы үшін басталған.',
          },
          arrows: [['e4', 'd5']],
          also: [
            {
              san: 'Nf3',
              text: {
                en: 'You prevent Black’s e5 first and push your pawn a move later. The direct way wins time against the knight.',
                ru: 'Вы сперва мешаете ходу e5, а пешку двигаете позже. Прямой путь сразу выигрывает время на коне.',
                kk: 'Алдымен қаралардың e5 жүрісіне кедергі жасап, сарбазды кейін жылжытасыз. Ал төте жол атты қуып, уақыт ұтады.',
              },
            },
          ],
        },
        {
          san: 'Nf6',
          text: {
            en: 'The knight goes back and attacks e4. It has moved three times, and nothing else of Black’s has moved at all.',
            ru: 'Конь возвращается и нападает на e4. Он сходил уже трижды, а больше у чёрных не сходил никто.',
            kk: 'Ат қайтып келіп, e4 сарбазына шабуыл жасады. Ол үш рет жүрді, ал қаралардың басқа бірде-бір тасы қозғалған жоқ.',
          },
          arrows: [['f6', 'e4']],
        },
        {
          san: 'Nc3',
          lead: {
            en: 'The pawn on e4 is attacked. Protect it with a piece that also keeps the black knight out of the centre.',
            ru: 'Пешка e4 под боем. Защитите её фигурой, которая заодно не пустит чёрного коня в центр.',
            kk: 'e4 сарбазы шабуыл астында. Оны қара атты орталыққа жібермейтін таспен қорғаңыз.',
          },
          text: {
            en: 'The pawn is protected by a piece that comes out, and the black knight will not get back to d5 for free. Pushing on to e5 would invite it there.',
            ru: 'Пешку защитила фигура, которая заодно вышла в игру, и на d5 чёрного коня даром больше не пустят. А ход e5 сам пригласил бы его туда.',
            kk: 'Сарбазды ойынға шыққан тас қорғады, қара ат енді d5 шаршысына тегін бара алмайды. Ал e5 жүрсеңіз, оны сол жерге өзіңіз шақырар едіңіз.',
          },
          arrows: [
            ['c3', 'e4'],
            ['c3', 'd5'],
          ],
          also: [
            {
              san: 'Bd3',
              text: {
                en: 'Good as well; the bishop will come there anyway. The knight protects e4 and watches d5 on top of that.',
                ru: 'Тоже хорошо, слон всё равно туда придёт. Но конь защищает e4 и вдобавок следит за d5.',
                kk: 'Бұл да жақсы, піл бәрібір сонда барады. Бірақ ат e4 сарбазын қорғап қана қоймай, d5 шаршысын да бақылайды.',
              },
            },
            {
              san: 'e5',
              text: {
                en: 'You gain space and the knight has to move once more. But it gets d5, and with your pawn on e4 it would not even have that square.',
                ru: 'Вы захватываете место, и коню снова ходить. Но он получает поле d5, а пока пешка стоит на e4, у него нет и этого.',
                kk: 'Орын аласыз, ат тағы жүруге мәжбүр. Бірақ оған d5 шаршысы тиеді, ал сарбаз e4 шаршысында тұрса, ол да болмас еді.',
              },
            },
          ],
        },
        {
          san: 'e6',
          text: {
            en: 'Black wants to bring out the bishop from f8 and castle. The other bishop pays for it, as so often in this opening.',
            ru: 'Чёрные хотят вывести слона f8 и рокироваться. Расплачивается за это другой слон, как часто бывает в этом дебюте.',
            kk: 'Қаралар f8 пілін шығарып, рокировка жасағысы келеді. Бұл дебютте жиі болатындай, оның құнын екінші піл төлейді.',
          },
          arrows: [['f8', 'b4']],
          squares: ['c8'],
        },
        {
          san: 'Nf3',
          lead: {
            en: 'You have the centre; now bring troops. Which knight is still at home?',
            ru: 'Центр у вас есть, теперь нужны войска. Какой конь ещё дома?',
            kk: 'Орталық сіздікі, енді күш керек. Қай ат әлі үйінде тұр?',
          },
          text: {
            en: 'A second knight, and the king’s side clears for castling. Notice g5: from there this knight will soon speak to the black king.',
            ru: 'Второй конь в игре, и королевский фланг освобождается для рокировки. Приметьте поле g5: оттуда этот конь скоро заговорит с чёрным королём.',
            kk: 'Екінші ат ойынға қосылды, патша қанаты рокировкаға босап келеді. g5 шаршысын байқап қойыңыз: бұл ат жақында қара патшаға сол жерден шабуыл жасайды.',
          },
          arrows: [
            ['f3', 'g5'],
            ['f3', 'e5'],
          ],
          also: [
            {
              san: 'Bd3',
              text: {
                en: 'The bishop goes there in any case. In this line the knight moves first and prepares castling.',
                ru: 'Слон туда всё равно пойдёт. В этом варианте первым выходит конь и готовит рокировку.',
                kk: 'Піл бәрібір сонда барады. Бұл нұсқада алдымен ат шығып, рокировканы дайындайды.',
              },
            },
          ],
        },
        {
          san: 'Bb4',
          text: {
            en: 'Your knight is pinned to the king and no longer guards e4. The threat is real: the black knight takes the pawn.',
            ru: 'Ваш конь связан и больше не защищает e4. Угроза настоящая: чёрный конь заберёт пешку.',
            kk: 'Атыңыз патшаға байланды, e4 сарбазын енді қорғамайды. Қауіп шын: қара ат сарбазды алмақ.',
          },
          arrows: [
            ['b4', 'c3'],
            ['f6', 'e4'],
          ],
          squares: ['e4'],
        },
        {
          san: 'Bd3',
          lead: {
            en: 'The pinned knight no longer protects your pawn. Find it a new guard, one that looks further than the pawn.',
            ru: 'Связанный конь больше не защищает пешку. Найдите ей нового защитника — такого, что смотрит дальше неё.',
            kk: 'Байланған ат сарбазды енді қорғамайды. Сарбаздың ар жағына да қарап тұратын жаңа қорғаушы табыңыз.',
          },
          text: {
            en: 'The bishop guards e4, and behind that pawn its diagonal runs on to h7. When the pawn steps forward, the bishop will see it all.',
            ru: 'Слон защитил e4, а за этой пешкой его диагональ идёт дальше, до h7. Стоит пешке шагнуть вперёд — и слон увидит всё.',
            kk: 'Піл e4 сарбазын қорғады, ал сарбаздың ар жағында оның диагоналі h7 шаршысына дейін созылады. Сарбаз алға жүрсе, пілге бәрі ашылады.',
          },
          arrows: [
            ['d3', 'e4'],
            ['e4', 'h7'],
          ],
          also: [
            {
              san: 'Qc2',
              text: {
                en: 'It protects e4 and c3 together, and that is good. The bishop, though, takes aim at the king’s side.',
                ru: 'Защищает сразу e4 и c3, и это хорошо. Но слон ещё и берёт на прицел королевский фланг.',
                kk: 'e4 пен c3 шаршыларын бірден қорғайды, бұл жақсы. Бірақ піл патша қанатын да көздейді.',
              },
            },
          ],
          wrong: [
            {
              san: 'e5',
              text: {
                en: 'The black knight jumps to e4 and attacks your pinned knight a second time. Suddenly it is you who has to defend.',
                ru: 'Чёрный конь прыгнет на e4 и второй раз нападёт на вашего связанного коня. И защищаться вдруг придётся вам.',
                kk: 'Қара ат e4 шаршысына секіріп, байланған атыңызға екінші рет шабуыл жасайды. Енді қорғанатын жақ сіз болып қаласыз.',
              },
            },
          ],
        },
        {
          san: 'O-O',
          mistake: true,
          text: {
            en: 'Castling is usually right, and here it is a mistake: the king walks into the bishop’s diagonal, and only one knight stands between him and your attack.',
            ru: 'Рокировка обычно верна, но здесь это ошибка: король пришёл прямо на диагональ слона, и от атаки его прикрывает один-единственный конь.',
            kk: 'Рокировка әдетте дұрыс, ал мұнда — қате: патша пілдің диагоналіне өзі келді, оны шабуылдан жалғыз ат қана қорғап тұр.',
          },
          arrows: [['d3', 'h7']],
          squares: ['h7'],
        },
        {
          san: 'e5',
          lead: {
            en: 'One knight guards the black king. Drive it away and open your bishop’s line with the same move.',
            ru: 'Чёрного короля сторожит один конь. Прогоните его и тем же ходом откройте линию слону.',
            kk: 'Қара патшаны бір ат күзетіп тұр. Сол жүріспен оны қуып, пілдің жолын да ашыңыз.',
          },
          text: {
            en: 'Two things at once: the knight must leave f6, and the bishop’s diagonal is open. Castle first, and Black would have time to put a defender in place.',
            ru: 'Сразу два дела: конь должен уйти с f6, а диагональ слона открыта. Рокируйтесь вы сначала — чёрные успели бы подтянуть защитника.',
            kk: 'Бірден екі іс: ат f6 шаршысынан кетуі керек, ал пілдің диагоналі ашылды. Алдымен рокировка жасасаңыз, қаралар қорғаушысын жеткізіп үлгерер еді.',
          },
          arrows: [
            ['e5', 'f6'],
            ['d3', 'h7'],
          ],
        },
        {
          san: 'Nd5',
          text: {
            en: 'The knight comes back to its favourite square and hits c3 again. But f6 is empty, and so is h5, and your queen has seen it.',
            ru: 'Конь вернулся на любимое поле и снова бьёт на c3. Но f6 опустело, h5 никто не держит, и ваш ферзь это заметил.',
            kk: 'Ат сүйікті шаршысына қайтып, c3 шаршысын тағы көздеді. Бірақ f6 босады, h5 шаршысын ешкім бақыламайды, уәзіріңіз мұны көріп тұр.',
          },
          arrows: [['d5', 'c3']],
          squares: ['h7'],
        },
        {
          san: 'Bxh7+',
          offer: true,
          lead: {
            en: 'The guard is gone from f6. Which piece can be given up to bring the king into the open?',
            ru: 'Сторожа на f6 больше нет. Какой фигурой пожертвовать, чтобы вытащить короля?',
            kk: 'f6 шаршысындағы күзетші кетті. Патшаны сыртқа шығару үшін қай тасты құрбан етуге болады?',
          },
          text: {
            en: 'You sacrifice the bishop to pull the king out. It works because everything is ready: the knight reaches g5 with check, the queen reaches h5, and if the black knight runs back to f6, your pawn takes it.',
            ru: 'Вы жертвуете слона, чтобы вытащить короля. Это работает, потому что готово всё: конь идёт на g5 с шахом, ферзь — на h5, а вернётся чёрный конь на f6 — его возьмёт ваша пешка.',
            kk: 'Патшаны сыртқа шығару үшін пілді құрбан етесіз. Бәрі дайын болғандықтан бұл іске асады: ат g5 шаршысына шахпен барады, уәзір h5 шаршысына шығады, ал қара ат f6 шаршысына қайтса, оны сарбазыңыз алады.',
          },
          arrows: [
            ['h7', 'g8'],
            ['f3', 'g5'],
            ['d1', 'h5'],
          ],
        },
        {
          san: 'Kxh7',
          text: {
            en: 'He takes, and now he stands alone on h7. If he steps into the corner instead, he has lost a pawn and the attack goes on.',
            ru: 'Король взял и стоит на h7 один. Если бы он ушёл в угол, у чёрных не было бы пешки, а атака продолжалась бы.',
            kk: 'Патша алды, енді h7 шаршысында жалғыз тұр. Бұрышқа кетсе, қаралардың бір сарбазы кем болар еді де, шабуыл бәрібір жалғасар еді.',
          },
          arrows: [
            ['f3', 'g5'],
            ['d1', 'h5'],
          ],
          squares: ['h7'],
        },
        {
          san: 'Ng5+',
          lead: {
            en: 'Give a check that lets the queen come to the h-file next. The bishop on c1 will help.',
            ru: 'Дайте шах, после которого ферзь выйдет на вертикаль h. Слон c1 поможет.',
            kk: 'Уәзірдің h тік жолына шығуына жол ашатын шах беріңіз. c1 пілі көмектеседі.',
          },
          text: {
            en: 'Knight first. The bishop on c1 protects it, and the king has only bad squares: on g8 the queen comes to h5, on g6 the pawn runs to h4 and h5.',
            ru: 'Сначала конь. Его защищает слон c1, а у короля все поля плохие: на g8 придёт ферзь h5, на g6 побежит пешка — h4 и h5.',
            kk: 'Алдымен ат. Оны c1 пілі қорғап тұр, ал патшаның барлық шаршысы жаман: g8 шаршысына кетсе, уәзір h5 шаршысына шығады, g6 шаршысына шықса, сарбаз h4, h5 деп жүгіреді.',
          },
          arrows: [
            ['g5', 'h7'],
            ['d1', 'h5'],
          ],
          wrong: [
            {
              san: 'Qd3+',
              text: {
                en: 'The king hides: g6 closes the diagonal, and he steps back to g7. You have given a bishop for a pawn and have one check less.',
                ru: 'Король спрячется: g6 закроет диагональ, и он отойдёт на g7. Слон отдан за пешку, а шахи кончились.',
                kk: 'Патша тығылып үлгереді: g6 диагональды жабады, ол g7 шаршысына шегінеді. Бір сарбаз үшін піл берілді, ал шах таусылды.',
              },
            },
          ],
        },
        {
          san: 'Kg8',
          text: {
            en: 'Home again, but the house has no door left: h7 is open, and your knight looks at it.',
            ru: 'Снова дома, но дверь выбита: поле h7 открыто, и на него смотрит ваш конь.',
            kk: 'Қайтадан үйінде, бірақ есігі жоқ: h7 шаршысы ашық, атыңыз соған қарап тұр.',
          },
          arrows: [['d1', 'h5']],
          squares: ['h7'],
        },
        {
          san: 'Qh5',
          lead: {
            en: 'Mate on h7 needs one more piece. Bring it to the h-file; it need not be with check.',
            ru: 'Для мата на h7 не хватает одной фигуры. Поставьте её на вертикаль h, можно и без шаха.',
            kk: 'h7 шаршысындағы матқа бір тас жетпей тұр. Оны h тік жолына қойыңыз, шахсыз да болады.',
          },
          text: {
            en: 'The threat is mate on h7: the knight protects the queen, and the rook on f8 takes the king’s last way out. A check on h7 at once was not possible, so this quiet move is the point of it all.',
            ru: 'Грозит мат на h7: ферзя там защищает конь, а собственная ладья f8 перекрыла королю последний выход. Спокойный ход, ради которого всё и начиналось.',
            kk: 'h7 шаршысында мат қаупі бар: уәзірді ол жерде ат қорғайды, ал өзінің f8 турасы патшаның соңғы жолын жауып тұр. Бәрі осы үнсіз жүріс үшін басталған.',
          },
          arrows: [['h5', 'h7']],
        },
      ],
      end: {
        text: {
          en: 'Only the queen can stop the mate: Black gives her for the knight on g5, and you take back with the bishop. If the rook steps to e8, take on f7 with check and hunt the king from h5, h7 and h8 until it is mate on g7. Had the king gone to g6, h4 with the threat of h5 would decide.',
          ru: 'Мат чёрные остановят только ферзём: отдадут его за коня g5, а вы возьмёте слоном. Уйдёт ладья на e8 — берите на f7 с шахом и гоните короля с h5, h7 и h8 до мата на g7. А если бы король вышел на g6, решало h4 с угрозой h5.',
          kk: 'Матты тек уәзір тоқтата алады: қаралар оны g5 шаршысындағы ат үшін береді, ал сіз пілмен қайтарып аласыз. Тура e8 шаршысына кетсе, f7 сарбазын шахпен алып, патшаны h5, h7, h8 шаршыларынан қуып, g7 шаршысында мат қойыңыз. Патша g6 шаршысына шыққан болса, h5 қаупі бар h4 жүрісі шешер еді.',
        },
        arrows: [
          ['c1', 'g5'],
          ['h5', 'f7'],
          ['g5', 'h7'],
        ],
      },
    },
  ],
};
