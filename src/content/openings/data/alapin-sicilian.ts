import type { Opening } from '../schema';

// The Alapin (2. c3) for White, against every Sicilian.
//
// Its lines: the full centre against quiet moves of Black's, in whatever order they come; the pin
// on g4 that is none; the two good answers, 2... d5 and 2... Nf6; and the pawn on d4 that costs
// Black the queen. 2... e6 with ... d5 is the French, and the overview says so.
export const opening: Opening = {
  id: 'alapin-sicilian',
  idea: [
    {
      text: {
        en: 'The pawn on c3 has one job: when Black exchanges on d4, it takes back. So a pawn of yours stays in the centre, and not a lonely piece.',
        ru: 'У пешки c3 одна работа: когда чёрные разменяют на d4, взять обратно. Тогда в центре останется ваша пешка, а не одинокая фигура.',
        kk: 'c3 сарбазының бір ғана міндеті бар: қаралар d4 шаршысында айырбастаса, қайтарып алу. Сонда орталықта жалғыз тас емес, өз сарбазыңыз қалады.',
      },
      arrows: [
        ['d2', 'd4'],
        ['c3', 'd4'],
      ],
      squares: ['d4'],
    },
    {
      text: {
        en: 'The price is a knight without its square: the pawn stands on c3. Be patient. Once that pawn has gone to d4, the square is free again.',
        ru: 'Расплата — конь без своего поля: на c3 стоит пешка. Потерпите: как только она уйдёт на d4, поле снова свободно.',
        kk: 'Есесіне ат өз шаршысынан айырылды: c3 шаршысында сарбаз тұр. Сәл шыдаңыз: ол d4 шаршысына кетсе, орын қайтадан босайды.',
      },
      arrows: [
        ['b1', 'a3'],
        ['b1', 'd2'],
      ],
      squares: ['c3'],
    },
    {
      text: {
        en: 'Nobody guards e4 for the moment. The two best answers use that at once: Black attacks the pawn with d5 or with the knight.',
        ru: 'Пешку e4 пока никто не защищает. Оба лучших ответа этим пользуются: чёрные сразу нападают на неё ходом d5 или конём.',
        kk: 'e4 сарбазын әзірге ешкім қорғамайды. Ең жақсы екі жауап осыны пайдаланады: қаралар оған d5 жүрісімен немесе атпен бірден шабуыл жасайды.',
      },
      arrows: [
        ['d7', 'd5'],
        ['g8', 'f6'],
      ],
      squares: ['e4'],
    },
    {
      text: {
        en: 'If Black puts pawns on e6 and d5, push yours to e5. That is no longer a Sicilian but the French Defence, and you play it by the plan with e5.',
        ru: 'Если чёрные ставят пешки на e6 и d5, двигайте свою на e5. Это уже не сицилианская, а французская защита, и играйте её по плану с пешкой e5.',
        kk: 'Қаралар сарбаздарын e6 мен d5 шаршыларына қойса, өз сарбазыңызды e5 шаршысына жылжытыңыз. Бұл енді Сицилия емес, Француз қорғанысы: оны e5 сарбазы бар жоспармен ойнаңыз.',
      },
      arrows: [
        ['e7', 'e6'],
        ['d7', 'd5'],
        ['e4', 'e5'],
      ],
      squares: ['e5'],
    },
  ],
  plans: {
    white: {
      at: {
        line: 'main',
        move: '9. Re1',
      },
      text: {
        en: 'You have more room, so there is no hurry. First everything stands behind the two pawns, then e5 drives the knight from f6. It was the guard of h7, and there your bishop is looking already. The queen joins it from c2 or e4.',
        ru: 'У вас больше места, и спешить некуда. Сначала все фигуры встают за двумя пешками, потом e5 прогоняет коня с f6. А он сторожил h7, куда давно смотрит ваш слон. Ферзь поможет ему с c2 или с e4.',
        kk: 'Сізде орын көбірек, асығудың қажеті жоқ. Алдымен барлық тас екі сарбаздың артына жиналады, содан кейін e5 жүрісі f6 шаршысындағы атты қуады. Ал ол h7 сарбазын күзетіп тұрған, піліңіз сонда көптен қарап тұр. Уәзір оған c2 немесе e4 шаршысынан көмектеседі.',
      },
      arrows: [
        ['e4', 'e5'],
        ['d3', 'h7'],
        ['d1', 'c2'],
      ],
      squares: ['h7'],
    },
    black: {
      at: {
        line: 'main',
        move: '9. Re1',
      },
      text: {
        en: 'Black has to break up your pair of pawns, or it will crush the position slowly. The usual target is d4: the queen goes to b6, the knight on c6 is there already, and the pawn may strike from e6 to e5.',
        ru: 'Чёрным надо разбить вашу пару пешек, иначе она их понемногу задавит. Цель обычно одна — d4: ферзь идёт на b6, конь с c6 уже смотрит туда же, а пешка может ударить ходом e5.',
        kk: 'Қаралар қатар тұрған екі сарбазыңызды бұзуы керек, әйтпесе олар біртіндеп қысып тастайды. Нысана әдетте біреу — d4 сарбазы: уәзір b6 шаршысына шығады, c6 шаршысындағы ат оған онсыз да қарап тұр, ал сарбаз e5 жүрісімен соққы бере алады.',
      },
      arrows: [
        ['d8', 'b6'],
        ['b6', 'd4'],
        ['c6', 'd4'],
        ['e6', 'e5'],
      ],
      squares: ['d4'],
    },
  },
  lines: [
    {
      id: 'main',
      kind: 'main',
      title: {
        en: 'The full centre',
        ru: 'Полный центр',
        kk: 'Толық орталық',
      },
      about: {
        en: 'Black plays the usual quiet moves: a knight to c6, pawns to d6 and e6, in whatever order. Nobody attacks e4 in time, so you get both centre pawns and put a piece behind each. Most of your games with 2. c3 will go like this.',
        ru: 'Чёрные делают обычные тихие ходы: конь на c6, пешки на d6 и e6, порядок не важен. На e4 никто вовремя не нападает, поэтому вы получаете обе центральные пешки и ставите за ними фигуры. Так пойдёт большинство партий с 2. c3.',
        kk: 'Қаралар әдеттегі тыныш жүрістер жасайды: ат c6 шаршысына, сарбаздар d6 мен e6 шаршыларына барады, реті маңызды емес. e4 сарбазына дер кезінде ешкім шабуылдамайды, сондықтан орталықтағы екі сарбаз да сізде болады, тастарды солардың артына қоясыз. 2. c3 ойналған партияларыңыздың көбі осылай өтеді.',
      },
      moves: [
        {
          san: 'e4',
          lead: {
            en: 'Which pawn opens the way for the queen and for a bishop at once?',
            ru: 'Какая пешка откроет дорогу сразу и ферзю, и слону?',
            kk: 'Қай сарбаз уәзірге де, пілге де бірден жол ашады?',
          },
          text: {
            en: 'Queen and bishop can come out, and d5 is under guard. Remember this pawn: in the Sicilian all of Black’s good play begins with an attack on it.',
            ru: 'Ферзь и слон могут выходить, поле d5 под присмотром. Запомните эту пешку: в сицилианской вся хорошая игра чёрных начинается с нападения на неё.',
            kk: 'Уәзір мен піл шыға алады, d5 шаршысы бақылауда. Осы сарбазды есте сақтаңыз: Сицилия қорғанысында қаралардың жақсы ойыны соған шабуылдан басталады.',
          },
          arrows: [
            ['e4', 'd5'],
            ['f1', 'b5'],
          ],
        },
        {
          san: 'c5',
          text: {
            en: 'The Sicilian Defence. The pawn watches d4 from the side: if yours comes there, Black gives a pawn from the edge of the centre for one from its heart.',
            ru: 'Сицилианская защита. Пешка сбоку следит за d4: придёт туда ваша — и чёрные отдадут за центральную пешку свою, с края центра.',
            kk: 'Сицилия қорғанысы. Сарбаз d4 шаршысын бүйірден бақылайды: сіздікі сонда келсе, қаралар шеткі сарбазын орталық сарбазға айырбастайды.',
          },
          arrows: [['c5', 'd4']],
          squares: ['d4'],
        },
        {
          san: 'c3',
          lead: {
            en: 'Your pawn wants to go to d4, and Black wants to exchange it there. Who should take back?',
            ru: 'Ваша пешка хочет на d4, а чёрные хотят её там разменять. Кто возьмёт обратно?',
            kk: 'Сарбазыңыз d4 шаршысына барғысы келеді, қаралар оны сол жерде айырбастамақ. Кім қайтарып алады?',
          },
          text: {
            en: 'Now a pawn will take back on d4, and your centre stays whole. You pay with the knight’s square and leave e4 without a guard for a move or two.',
            ru: 'Теперь на d4 возьмёт пешка, и центр останется целым. Платите вы полем для коня, а пешка e4 на ход-другой остаётся без защиты.',
            kk: 'Енді d4 шаршысында сарбаз қайтарып алады да, орталық бүтін қалады. Есесіне ат шаршысынан айырылды, ал e4 сарбазы бір-екі жүріс қорғаусыз тұрады.',
          },
          arrows: [['c3', 'd4']],
          squares: ['d4'],
          also: [
            {
              san: 'Nf3',
              text: {
                en: 'The usual way against the Sicilian, and a good one. But there Black chooses between many systems, and each wants an answer of its own. Here you choose.',
                ru: 'Самый частый ход против сицилианской, и хороший. Но там чёрные выбирают из множества систем, и на каждую нужен свой ответ. Здесь выбираете вы.',
                kk: 'Сицилия қорғанысына қарсы ең жиі жүріс, әрі жақсы. Бірақ онда қаралар көп жүйенің бірін таңдайды, әрқайсысына бөлек жауап керек. Мұнда таңдайтын — сіз.',
              },
            },
            {
              san: 'Nc3',
              text: {
                en: 'Sound and slow: e4 is guarded from the start. Only the c-pawn is then shut in behind the knight, and the pair of pawns in the centre never comes.',
                ru: 'Надёжно и неторопливо: e4 сразу под защитой. Только пешка c заперта за конём, и пары пешек в центре уже не будет.',
                kk: 'Сенімді әрі баяу жүріс: e4 сарбазы бірден қорғалды. Бірақ c сарбазы аттың артында қамалып қалады, орталықта қатар тұратын екі сарбаз болмайды.',
              },
            },
          ],
          wrong: [
            {
              san: 'Qh5',
              text: {
                en: 'The queen looks at c5 and f7, but the modest e6 answers both: the bishop now covers c5. Then a knight on f6 sends her home.',
                ru: 'Ферзь смотрит на c5 и f7, но скромное e6 отвечает на всё: слон прикрыл c5. А потом конь с f6 прогонит ферзя домой.',
                kk: 'Уәзір c5 пен f7 сарбаздарына қарап тұр, бірақ қарапайым e6 жүрісі жеткілікті: c5 сарбазын піл қорғады. Кейін f6 шаршысына шыққан ат уәзірді үйіне қуады.',
              },
            },
          ],
        },
        {
          san: 'Nc6',
          text: {
            en: 'The knight joins the pawn against d4. That is natural, but it leaves e4 in peace, and so you get exactly what c3 was played for.',
            ru: 'Конь вместе с пешкой смотрит на d4. Естественный ход, но e4 он не трогает, и вы получаете ровно то, ради чего играли c3.',
            kk: 'Ат сарбазбен бірге d4 шаршысын бақылайды. Табиғи жүріс, бірақ e4 сарбазына тимейді, сондықтан c3 не үшін ойналса, соны аласыз.',
          },
          arrows: [
            ['c6', 'd4'],
            ['c5', 'd4'],
          ],
        },
        {
          san: 'd4',
          lead: {
            en: 'Your centre pawn is not attacked. Use the free move for what you prepared.',
            ru: 'Вашу центральную пешку никто не тронул. Сделайте то, что готовили.',
            kk: 'Орталықтағы сарбазыңызға ешкім тиіспеді. Дайындаған жүрісіңізді жасаңыз.',
          },
          text: {
            en: 'Two pawns side by side, and the next step is already a threat: d5 would send the knight running. That is why Black nearly always exchanges now.',
            ru: 'Две пешки рядом, и следующий шаг — уже угроза: после d5 коню пришлось бы бежать. Поэтому чёрные почти всегда сразу меняют.',
            kk: 'Екі сарбаз қатар тұр, келесі қадамның өзі — қауіп: d5 жүрісінен кейін ат қашуға мәжбүр болады. Сондықтан қаралар әдетте бірден айырбастайды.',
          },
          arrows: [
            ['d4', 'd5'],
            ['d4', 'c5'],
          ],
          squares: ['d4', 'e4'],
          also: [
            {
              san: 'Nf3',
              text: {
                en: 'A good move, it backs d4. But Black gets time for a knight on f6, and e4 is under fire before your centre stands.',
                ru: 'Хороший ход, он поддерживает d4. Но чёрные успевают вывести коня на f6 и напасть на e4 раньше, чем вы построите центр.',
                kk: 'Жақсы жүріс, d4 шаршысын қолдайды. Бірақ қаралар атын f6 шаршысына шығарып үлгереді де, орталық құрылғанша e4 сарбазына шабуыл жасайды.',
              },
            },
          ],
          wrong: [
            {
              san: 'Bc4',
              text: {
                en: 'The bishop will be a target here: Black plays Nf6, then e6 and d5, and it has to move again. And the centre you prepared is Black’s.',
                ru: 'Здесь слон станет мишенью: чёрные сыграют Кf6, потом e6 и d5, и ему снова уходить. А центр, который вы готовили, достанется им.',
                kk: 'Бұл жерде піл нысанаға айналады: қаралар Кf6, кейін e6 мен d5 ойнайды, пілге тағы кету керек. Ал сіз дайындаған орталық соларға бұйырады.',
              },
            },
          ],
        },
        {
          san: 'cxd4',
          text: {
            en: 'Black exchanges before the pawn can go on to d5. The capture opens the c-file, and later the rooks of both sides will meet there.',
            ru: 'Чёрные меняют, пока пешка не пошла на d5. Открылась вертикаль c, и позже на ней встретятся ладьи обеих сторон.',
            kk: 'Сарбаз d5 шаршысына жүргенше қаралар айырбастап үлгерді. c тік жолы ашылды, кейін екі жақтың туралары сонда кездеседі.',
          },
          arrows: [['d4', 'c3']],
        },
        {
          san: 'cxd4',
          lead: {
            en: 'Take back so that two pawns stand next to each other.',
            ru: 'Возьмите так, чтобы две пешки встали рядом.',
            kk: 'Екі сарбаз қатар тұратындай етіп қайтарып алыңыз.',
          },
          text: {
            en: 'Together the two pawns cover c5, d5, e5 and f5: no black piece can settle there. And c3 is empty again, so your knight has its square back.',
            ru: 'Вдвоём пешки держат c5, d5, e5 и f5: чёрной фигуре там не закрепиться. А поле c3 опустело, и конь получил его обратно.',
            kk: 'Екі сарбаз бірігіп c5, d5, e5, f5 шаршыларын бақылайды: қара тас ол жерге орныға алмайды. Ал c3 шаршысы босап, атыңызға қайтарылды.',
          },
          wrong: [
            {
              san: 'Nf3',
              text: {
                en: 'This gives a pawn away: Black takes on c3, and the knight that takes back does not bring it home again. You can have the centre and the pawn.',
                ru: 'Так вы отдаёте пешку: чёрные берут на c3, конь берёт в ответ, но её уже не вернуть. А ведь можно иметь и центр, и пешку.',
                kk: 'Бұлай сарбаз беріп қоясыз: қаралар c3 сарбазын алады, атпен қайтарып алсаңыз да, бір сарбаз кем қалады. Ал сізге орталық та, сарбаз да тиесілі еді.',
              },
            },
            {
              san: 'Qxd4',
              text: {
                en: 'The knight on c6 has been looking at this square since move two: it takes the queen.',
                ru: 'Конь с c6 смотрит на это поле со второго хода: он возьмёт ферзя.',
                kk: 'c6 шаршысындағы ат екінші жүрістен бері осы шаршыға қарап тұр: ол уәзірді алады.',
              },
            },
          ],
        },
        {
          san: 'd6',
          text: {
            en: 'Black keeps your pawn from going to e5 and lets the bishop out. The livelier way was d5, to break up the pair at once; now it stays on the board.',
            ru: 'Чёрные не пускают вашу пешку на e5 и выпускают слона. Живее было d5, чтобы сразу разбить пару; теперь она остаётся на доске.',
            kk: 'Қаралар сарбазыңызды e5 шаршысына жібермей, піліне жол ашты. d5 жүрісі белсендірек еді: ол қос сарбазды бірден бұзар еді. Енді олар орнында қалады.',
          },
          arrows: [
            ['d6', 'e5'],
            ['c8', 'g4'],
          ],
        },
        {
          san: 'Nf3',
          lead: {
            en: 'Black attacks d4 once more than you would like. Guard it with a piece, and move closer to castling.',
            ru: 'На d4 смотрит чёрный конь. Поддержите пешку фигурой и заодно приблизьте рокировку.',
            kk: 'd4 сарбазына қара ат қарап тұр. Оны таспен қолдап, рокировкаға да жақындаңыз.',
          },
          text: {
            en: 'The knight backs d4 and also has its eye on e5. If a black bishop now pins it from g4, you need not worry: a line of its own shows the answer.',
            ru: 'Конь поддержал d4 и присматривает за e5. Если чёрный слон свяжет его с g4, не беда: ответ показан в отдельном варианте.',
            kk: 'Ат d4 сарбазын қолдады және e5 шаршысына көз салып тұр. Қара піл оны g4 шаршысынан байласа, қорықпаңыз: жауабы бөлек нұсқада көрсетілген.',
          },
          arrows: [
            ['f3', 'd4'],
            ['f3', 'e5'],
          ],
          also: [
            {
              san: 'd5',
              text: {
                en: 'This wins room at once: the knight on c6 has to leave. The line brings the pieces out first and lets the pawn keep this step in reserve.',
                ru: 'Коню c6 приходится уходить, и места у вас сразу больше. Здесь сначала выходят фигуры, а этот шаг пешка держит в запасе.',
                kk: 'c6 шаршысындағы ат кетуге мәжбүр, сізде бірден орын көбейеді. Мұнда алдымен тастар шығады, ал сарбаз бұл қадамды қорда сақтайды.',
              },
            },
            {
              san: 'Nc3',
              text: {
                en: 'You guard e4 before anybody attacks it, and that is never wrong. The knights only change their turns.',
                ru: 'Вы защитили e4 раньше, чем на неё напали, и ошибки тут нет. Кони просто меняются очередью.',
                kk: 'e4 сарбазын шабуылға дейін-ақ қорғадыңыз, мұның қатесі жоқ. Аттар тек кезегін ауыстырды.',
              },
            },
          ],
          wrong: [
            {
              san: 'Bb5',
              text: {
                en: 'It pins the knight for one move only: a6 asks the bishop to decide, and when it goes back, Black has d5 for nothing.',
                ru: 'Связка продержится один ход: a6 спрашивает слона, что дальше, он отходит, и чёрные даром получают d5.',
                kk: 'Бұл байлам бір-ақ жүріске жетеді: a6 жүрісі пілді кетіреді де, қаралар d5 жүрісін тегін жасайды.',
              },
            },
          ],
        },
        {
          san: 'Nf6',
          text: {
            en: 'Now at last somebody attacks e4, and nobody protects it. Since your c-pawn is gone from c3, that is easy to mend.',
            ru: 'Вот наконец и нападение на e4, а защиты у пешки нет. Но пешка c с поля c3 ушла, так что поправить это легко.',
            kk: 'Міне, ақыры e4 сарбазына шабуыл жасалды, ал оны ешкім қорғап тұрған жоқ. c3 шаршысы босағандықтан, мұны түзету оңай.',
          },
          arrows: [['f6', 'e4']],
          squares: ['e4'],
        },
        {
          san: 'Nc3',
          lead: {
            en: 'Your e-pawn needs a guard. Which piece has been waiting for its square since move two?',
            ru: 'Пешке e нужен защитник. Какая фигура со второго хода ждёт своего поля?',
            kk: 'e сарбазына қорғаушы керек. Қай тас екінші жүрістен бері өз шаршысын күтіп тұр?',
          },
          text: {
            en: 'The patience has paid off: the knight stands on its best square, guards e4 and looks at d5. Both pawns are firm, and nothing of yours hangs.',
            ru: 'Терпение окупилось: конь на лучшем поле, защищает e4 и смотрит на d5. Обе пешки стоят крепко, и ничего не висит.',
            kk: 'Шыдамдылық ақталды: ат ең жақсы шаршысында тұр, e4 сарбазын қорғап, d5 шаршысына қарайды. Екі сарбаз да мықты, қорғаусыз тас жоқ.',
          },
          arrows: [
            ['c3', 'e4'],
            ['c3', 'd5'],
          ],
          also: [
            {
              san: 'Bd3',
              text: {
                en: 'The bishop guards e4 too, and it is going there anyway. The knight goes first, because no other square suits it as well.',
                ru: 'Слон тоже защищает e4 и всё равно скоро туда пойдёт. Конь выходит первым: ему ни одно другое поле так не подходит.',
                kk: 'Піл де e4 сарбазын қорғайды, ол бәрібір сонда барады. Алдымен ат шығады: оған бұдан қолайлы шаршы жоқ.',
              },
            },
          ],
          wrong: [
            {
              san: 'e5',
              text: {
                en: 'Too soon: Black takes, exchanges queens on d1, and your king has to take back. Then Ng4 attacks e5 and f2, and a pawn falls.',
                ru: 'Рано: чёрные берут, меняют ферзей на d1, и бить приходится королём. А потом Кg4 нападает на e5 и f2, и пешка теряется.',
                kk: 'Ерте: қаралар алады да, d1 шаршысында уәзір айырбастайды, қайтарып алатын — патша. Содан кейін Кg4 e5 пен f2 сарбаздарына шабуыл жасап, бірі жоғалады.',
              },
            },
            {
              san: 'Bc4',
              text: {
                en: 'The bishop finds a fine diagonal and forgets the pawn: the knight takes on e4.',
                ru: 'Слон нашёл красивую диагональ и забыл о пешке: конь берёт на e4.',
                kk: 'Піл әдемі диагональ тапты, бірақ сарбазды ұмытты: ат e4 сарбазын алады.',
              },
            },
          ],
        },
        {
          san: 'e6',
          text: {
            en: 'Black builds a wall: e6 and d6 guard d5 and e5 against your pawns. Behind it sits the bishop on c8, and it will need time to get out by b7.',
            ru: 'Чёрные строят стенку: e6 и d6 держат d5 и e5 против ваших пешек. За ней остался слон c8, и выбираться ему придётся долго, через b7.',
            kk: 'Қаралар қабырға тұрғызды: e6 мен d6 сарбаздары d5 пен e5 шаршыларын күзетеді. Оның артында c8 пілі қалды, оған b7 арқылы шығуға уақыт керек.',
          },
          arrows: [
            ['e6', 'd5'],
            ['d6', 'e5'],
          ],
          squares: ['c8'],
        },
        {
          san: 'Bd3',
          lead: {
            en: 'Black will castle short. From which square does your bishop look at that corner and support e4 as well?',
            ru: 'Чёрные рокируются в короткую сторону. Откуда слон смотрит в тот угол и заодно поддерживает e4?',
            kk: 'Қаралар қысқа рокировка жасайды. Піл қай шаршыдан сол бұрышқа қарап, e4 сарбазын да қолдай алады?',
          },
          text: {
            en: 'The bishop hides behind its own pawn, but not for ever: on the day the pawn goes to e5, the diagonal to h7 is open. Until then it helps to hold e4.',
            ru: 'Слон спрятался за своей пешкой, но не навсегда: в тот день, когда она пойдёт на e5, откроется диагональ до h7. А пока он помогает держать e4.',
            kk: 'Піл өз сарбазының артына жасырынды, бірақ мәңгіге емес: сарбаз e5 шаршысына жүрген күні h7 сарбазына дейінгі диагональ ашылады. Оған дейін e4 сарбазын ұстауға көмектеседі.',
          },
          arrows: [
            ['d3', 'h7'],
            ['e4', 'e5'],
          ],
          squares: ['h7'],
          also: [
            {
              san: 'Be2',
              text: {
                en: 'Safe, but modest: from here the bishop attacks nothing. You have the room for something bolder.',
                ru: 'Надёжно, но скромно: отсюда слон ни на что не нападает. А места у вас хватает и на большее.',
                kk: 'Сенімді, бірақ жұпыны жүріс: бұл жерден піл ештеңеге шабуыл жасамайды. Ал сізде батылырақ ойнауға орын жетеді.',
              },
            },
          ],
        },
        {
          san: 'Be7',
          text: {
            en: 'Black gets ready to castle. The bishop has made one small step and looks at the back of its own pawn on d6: that is what the wall costs.',
            ru: 'Чёрные готовят рокировку. Слон сделал один маленький шаг и смотрит в спину своей же пешке d6: такова цена стенки.',
            kk: 'Қаралар рокировкаға дайындалды. Піл бір кішкентай қадам жасап, өзінің d6 сарбазының артында тұр: қабырғаның құны осындай.',
          },
          arrows: [['e8', 'g8']],
        },
        {
          san: 'O-O',
          lead: {
            en: 'Any pawn move in the centre may open lines now. What should you do before that?',
            ru: 'Любой ход пешкой в центре теперь может вскрыть линии. Что нужно сделать до этого?',
            kk: 'Енді орталықтағы кез келген сарбаз жүрісі жолдарды ашуы мүмкін. Оған дейін не істеу керек?',
          },
          text: {
            en: 'Your king steps out of the way of what is coming: e5 will open the files in the middle. With the king on e1, you would have to count every check first.',
            ru: 'Король ушёл с дороги того, что будет: e5 вскроет линии посередине. Останься он на e1 — и перед каждым ходом пришлось бы считать шахи.',
            kk: 'Патша алда болатын оқиғаның жолынан кетті: e5 жүрісі ортадағы жолдарды ашады. Ол e1 шаршысында қалса, әр жүріс сайын шахтарды санау керек болар еді.',
          },
          arrows: [['f1', 'e1']],
          squares: ['g1'],
          wrong: [
            {
              san: 'e5',
              text: {
                en: 'Wait with it: after the exchange on e5 the knight goes to d7, and two knights attack your pawn while only one of yours guards it.',
                ru: 'С этим подождите: после размена на e5 конь уйдёт на d7, и на пешку нападут два коня, а защищает её один ваш.',
                kk: 'Асықпаңыз: e5 шаршысындағы айырбастан кейін ат d7 шаршысына кетеді де, сарбазға екі ат шабуылдайды, ал қорғайтыны — жалғыз атыңыз.',
              },
            },
          ],
        },
        {
          san: 'O-O',
          text: {
            en: 'The black king has gone where your bishop is looking. Two things still protect him: the knight on f6 guards h7, and your own pawn on e4 is in the way.',
            ru: 'Чёрный король ушёл туда, куда смотрит ваш слон. Пока его спасают две вещи: конь f6 сторожит h7, а на дороге стоит ваша же пешка e4.',
            kk: 'Қара патша піліңіз қарап тұрған жаққа кетті. Оны әзірге екі нәрсе құтқарып тұр: f6 шаршысындағы ат h7 сарбазын күзетеді, ал жолда өзіңіздің e4 сарбазыңыз тұр.',
          },
          arrows: [['f6', 'h7']],
          squares: ['h7', 'e4'],
        },
        {
          san: 'Re1',
          lead: {
            en: 'One pawn move would solve both problems. Which piece should stand behind that pawn first?',
            ru: 'Один ход пешкой решил бы обе задачи. Какую фигуру сначала поставить за эту пешку?',
            kk: 'Сарбаздың бір жүрісі екі мәселені де шешер еді. Алдымен сол сарбаздың артына қай тасты қою керек?',
          },
          text: {
            en: 'Now e5 is a real threat: it chases the knight, opens the bishop’s diagonal, and after an exchange on e5 the rook guards the pawn. Without the rook that pawn would be weak.',
            ru: 'Теперь e5 — настоящая угроза: ход прогоняет коня, открывает слону диагональ, а после размена на e5 пешку защитит ладья. Без неё пешка была бы слабой.',
            kk: 'Енді e5 — нағыз қауіп: ол атты қуады, пілдің диагоналін ашады, ал e5 шаршысындағы айырбастан кейін сарбазды тура қорғайды. Турасыз ол сарбаз әлсіз болар еді.',
          },
          arrows: [
            ['e1', 'e4'],
            ['e4', 'e5'],
            ['d3', 'h7'],
          ],
          also: [
            {
              san: 'h3',
              text: {
                en: 'g4 is closed to bishop and knight. You will have time for it later, and the rook move brings the threat closer.',
                ru: 'g4 закрыто и для слона, и для коня. На это время ещё будет, а ход ладьёй приближает угрозу.',
                kk: 'g4 шаршысы пілге де, атқа да жабылды. Оған кейін де уақыт болады, ал тура жүрісі қауіпті жақындатады.',
              },
            },
            {
              san: 'Be3',
              text: {
                en: 'The pawn on d4 gets its guard before the queen comes to b6. A sensible plan; only the bishop stands in the way of a rook on the e-file.',
                ru: 'd4 под защитой ещё до того, как ферзь выйдет на b6. Разумный план, только на вертикали e слон мешает ладье.',
                kk: 'Уәзір b6 шаршысына шыққанша d4 сарбазы қорғалды. Орынды жоспар, бірақ піл e тік жолында тураға кедергі жасайды.',
              },
            },
          ],
          wrong: [
            {
              san: 'e5',
              text: {
                en: 'One move early. After the exchange the knight drops back to d7, and the pawn on e5 has two attackers and one guard.',
                ru: 'На ход раньше, чем нужно. После размена конь отойдёт на d7, и на e5 будут двое нападать, а один защищать.',
                kk: 'Бір жүріс ерте. Айырбастан кейін ат d7 шаршысына шегінеді де, e5 сарбазына екеуі шабуылдап, біреуі ғана қорғайды.',
              },
            },
          ],
        },
      ],
      end: {
        text: {
          en: 'You have the centre and more room, and Black has no weakness yet. Your plan is e5: the knight leaves f6, and bishop and queen turn to h7. Keep an eye on d4. If the queen comes to b6, two black pieces attack it: put the bishop on c2, and your own queen guards the pawn again.',
          ru: 'У вас центр и больше места, но слабостей у чёрных пока нет. План — e5: конь уйдёт с f6, а слон и ферзь возьмутся за h7. Следите за d4. Если ферзь выйдет на b6, на неё нападут двое: отведите слона на c2, и пешку снова защитит ваш ферзь.',
          kk: 'Орталық сіздікі, орын да көбірек, бірақ қараларда әзірге әлсіз жер жоқ. Жоспарыңыз — e5: ат f6 шаршысынан кетеді, піл мен уәзір h7 сарбазына бет бұрады. d4 сарбазын қадағалаңыз. Уәзір b6 шаршысына шықса, оған екі тас шабуылдайды: пілді c2 шаршысына қойыңыз, сонда сарбазды өз уәзіріңіз қайтадан қорғайды.',
        },
        arrows: [
          ['e4', 'e5'],
          ['d3', 'h7'],
          ['d3', 'c2'],
        ],
        squares: ['d4', 'h7'],
      },
    },
    {
      id: 'false-pin',
      kind: 'trap',
      title: {
        en: 'A pin that does not hold: 5…Bg4',
        ru: 'Связка, которая не держит: 5…Сg4',
        kk: 'Ұстап тұра алмайтын байлам: 5…Сg4',
      },
      about: {
        en: 'Black pins your knight as soon as it is out. You answer d5, and the knight from c6 wants to jump to e5, where it seems to win something. It is the wrong square: your pinned knight may move after all, and the queen it leaves behind costs Black a whole piece.',
        ru: 'Чёрные связывают коня, едва он вышел. Вы отвечаете d5, и конь с c6 хочет на e5, где он как будто что-то выигрывает. Это не то поле: ваш связанный конь всё-таки может уйти, а брошенный им ферзь обойдётся чёрным в целую фигуру.',
        kk: 'Атыңыз шыға салысымен қаралар оны байлайды. Сіз d5 деп жауап бересіз, c6 шаршысындағы ат e5 шаршысына секіргісі келеді: ол жерде бірдеңе ұтатын сияқты. Бұл — теріс шаршы: байланған атыңыз бәрібір кете алады, ал артында қалған уәзір қараларға тұтас бір тасқа түседі.',
      },
      from: {
        line: 'main',
        move: '5. Nf3',
      },
      moves: [
        {
          san: 'Bg4',
          text: {
            en: 'The bishop pins the knight to the queen, and so d4 loses a good part of its protection. A natural move; everything depends on what Black does next.',
            ru: 'Слон связал коня с ферзём, и защита d4 заметно ослабла. Ход естественный; всё зависит от того, что чёрные сделают дальше.',
            kk: 'Піл атты уәзірге байлады, d4 сарбазының қорғанысы әлсіреді. Табиғи жүріс; бәрі қаралардың келесі жүрісіне байланысты.',
          },
          arrows: [['g4', 'f3']],
          squares: ['d4'],
        },
        {
          san: 'd5',
          lead: {
            en: 'Your d-pawn has lost its guard. Do not defend it: let it attack.',
            ru: 'Пешка d лишилась защитника. Не защищайте её — пусть нападает сама.',
            kk: 'd сарбазы қорғаушысынан айырылды. Оны қорғамаңыз: өзі шабуылдасын.',
          },
          text: {
            en: 'The pawn leaves the square Black was aiming at and hits the knight. Now Black has to find the right answer at once: exchange on f3 first. The jump forward looks better and loses.',
            ru: 'Пешка ушла с поля, куда целились чёрные, и напала на коня. Верный ответ надо найти сразу: сначала разменять на f3. Прыжок вперёд выглядит лучше и проигрывает.',
            kk: 'Сарбаз қаралар көздеп тұрған шаршыдан кетіп, атқа шабуыл жасады. Дұрыс жауапты бірден табу керек: алдымен f3 шаршысында айырбастау. Алға секіру әдемірек көрінеді, бірақ ұтылады.',
          },
          arrows: [
            ['d5', 'c6'],
            ['c6', 'e5'],
          ],
          squares: ['c6'],
          also: [
            {
              san: 'Be3',
              text: {
                en: 'It guards d4 and is perfectly good. But Black then gets time for e6, while the attack on the knight gives no time at all.',
                ru: 'Защищает d4, и это вполне хорошо. Но чёрные успеют сыграть e6, а нападение на коня не даёт им ни одного хода.',
                kk: 'd4 сарбазын қорғайды, жақсы жүріс. Бірақ қаралар e6 ойнап үлгереді, ал атқа шабуыл оларға бір де жүріс бермейді.',
              },
            },
          ],
          wrong: [
            {
              san: 'h3',
              text: {
                en: 'The bishop takes on f3. If your queen takes back, Nxd4 wins a pawn and attacks her; if the g-pawn does, your king has lost its shelter.',
                ru: 'Слон возьмёт на f3. Побьёте ферзём — К:d4 выигрывает пешку с нападением на него, пешкой g — и у короля нет укрытия.',
                kk: 'Піл f3 шаршысында алады. Уәзірмен алсаңыз, К:d4 сарбазды ұтып, уәзірге шабуыл жасайды, g сарбазымен алсаңыз, патшаңыз панасыз қалады.',
              },
            },
          ],
        },
        {
          san: 'Ne5',
          mistake: true,
          text: {
            en: 'This is the mistake. It looks strong, because two pieces now attack the pinned knight. But on e5 the black knight can be taken, if you are not afraid for the queen.',
            ru: 'Вот и ошибка. Ход кажется сильным: на связанного коня нападают двое. Но сам чёрный конь на e5 под боем, если не бояться за ферзя.',
            kk: 'Міне, қате. Жүріс күшті көрінеді: байланған атқа екі тас шабуылдап тұр. Бірақ уәзір үшін қорықпасаңыз, e5 шаршысындағы қара аттың өзін алуға болады.',
          },
          arrows: [
            ['e5', 'f3'],
            ['g4', 'f3'],
          ],
          squares: ['f3'],
        },
        {
          san: 'Nxe5',
          offer: true,
          lead: {
            en: 'The knight is pinned to the queen, not to the king, so it may move. What can it take?',
            ru: 'Конь связан с ферзём, а не с королём, — значит, ходить ему можно. Что он может взять?',
            kk: 'Ат патшаға емес, уәзірге байланған, демек, жүре алады. Ол нені ала алады?',
          },
          text: {
            en: 'You offer the queen. If the bishop takes her, a check on b5 wins her back and more. If the pawn takes the knight, your queen takes the bishop on g4: a piece up.',
            ru: 'Вы жертвуете ферзя. Возьмёт его слон — шах с b5 вернёт ферзя с прибылью. Возьмёт пешка коня — ваш ферзь возьмёт слона g4, и у вас лишняя фигура.',
            kk: 'Уәзірді құрбан етуді ұсынасыз. Піл оны алса, b5 шаршысынан берілген шах уәзірді артығымен қайтарады. Сарбаз атты алса, уәзіріңіз g4 пілін алады да, бір тасыңыз артық болады.',
          },
          arrows: [
            ['g4', 'd1'],
            ['f1', 'b5'],
            ['d1', 'g4'],
          ],
          wrong: [
            {
              san: 'Be2',
              text: {
                en: 'You cover the queen and let the chance go: the black knight steps back or takes on f3, and a whole piece has escaped.',
                ru: 'Вы прикрыли ферзя и упустили случай: чёрный конь отойдёт или возьмёт на f3, и целая фигура спаслась.',
                kk: 'Уәзірді жауып, мүмкіндікті жібердіңіз: қара ат шегінеді немесе f3 шаршысында алады, сөйтіп тұтас бір тас құтылып кетеді.',
              },
            },
          ],
        },
        {
          san: 'Bxd1',
          text: {
            en: 'Hard to resist, and a piece is lost in any case. But look at the way to e8: the knight has gone from c6 and the pawn from d7, so the king stands on an open diagonal.',
            ru: 'Устоять трудно, да и фигура уже всё равно потеряна. Но взгляните на дорогу к e8: конь ушёл с c6, пешка — с d7, и король стоит на открытой диагонали.',
            kk: 'Қызықпау қиын, бір тас онсыз да жоғалды. Бірақ e8 шаршысына апаратын жолға қараңыз: ат c6 шаршысынан, сарбаз d7 шаршысынан кеткен, патша ашық диагональда тұр.',
          },
        },
        {
          san: 'Bb5+',
          lead: {
            en: 'The diagonal to the black king is empty. Who can use it?',
            ru: 'Диагональ к чёрному королю пуста. Кто ею воспользуется?',
            kk: 'Қара патшаға апаратын диагональ бос. Оны кім пайдаланады?',
          },
          text: {
            en: 'Check, and Black has exactly one legal move: the queen must step between. The king cannot run, because his own pieces stand around him and your knight covers d7.',
            ru: 'Шах, и разрешённый ответ ровно один: закрыться ферзём. Королю не уйти: вокруг стоят свои фигуры и пешки, а поле d7 держит ваш конь.',
            kk: 'Шах, ал мүмкін жауап біреу-ақ: уәзірмен жабылу. Патша қаша алмайды: айналасында өз тастары тұр, d7 шаршысын атыңыз бақылайды.',
          },
          arrows: [
            ['b5', 'e8'],
            ['e5', 'd7'],
          ],
          squares: ['d7'],
          wrong: [
            {
              san: 'Kxd1',
              text: {
                en: 'A bishop for the queen is far too little, and the pawn takes your knight as well. First the check, then the bishop: it will not run far.',
                ru: 'Слон за ферзя — слишком мало, а пешка заберёт ещё и коня. Сначала шах, потом слон: далеко он не убежит.',
                kk: 'Уәзір үшін піл тым аз, оның үстіне сарбаз атыңызды да алады. Алдымен шах, содан кейін піл: ол алысқа кете алмайды.',
              },
            },
          ],
        },
        {
          san: 'Qd7',
          text: {
            en: 'There was no other move. The queen stands before her king like a shield, and two of your pieces attack her.',
            ru: 'Другого хода не было. Ферзь стоит перед королём как щит, и на него нападают две ваши фигуры.',
            kk: 'Басқа жүріс жоқ еді. Уәзір патшаның алдында қалқан болып тұр, оған екі тасыңыз шабуылдап тұр.',
          },
          arrows: [
            ['b5', 'd7'],
            ['e5', 'd7'],
          ],
          squares: ['d7'],
        },
        {
          san: 'Bxd7+',
          lead: {
            en: 'Take back what you lent, and leave Black no free move.',
            ru: 'Верните одолженное — и так, чтобы у чёрных не было свободного хода.',
            kk: 'Берген қарызыңызды қайтарып алыңыз, қараларға бос жүріс қалдырмаңыз.',
          },
          text: {
            en: 'The queen is back, and with check again: the bishop on d1 still has no time to get away. The king may not take on d7, because your knight stands behind.',
            ru: 'Ферзь отыгран, и снова с шахом: слону d1 так и некогда уйти. Брать на d7 король не может — поле защищает ваш конь.',
            kk: 'Уәзір қайтарылды, тағы да шахпен: d1 пілінің қашуға әлі уақыты жоқ. Патша d7 шаршысындағы пілді ала алмайды, оны атыңыз қорғап тұр.',
          },
          arrows: [
            ['d7', 'e8'],
            ['e5', 'd7'],
          ],
          also: [
            {
              san: 'Nxd7',
              text: {
                en: 'That wins the queen back as well. But the bishop does it with check, and a check leaves Black no choice.',
                ru: 'Так ферзь тоже отыгран. Но слон делает это с шахом, а после шаха у чёрных нет выбора.',
                kk: 'Бұлай да уәзір қайтарылады. Бірақ піл мұны шахпен жасайды, ал шахтан кейін қараларда таңдау болмайды.',
              },
            },
          ],
        },
        {
          san: 'Kd8',
          text: {
            en: 'The king steps aside and attacks your bishop, and the pawn on d6 attacks the knight. Two of your pieces hang, but so does the black bishop on d1.',
            ru: 'Король отошёл и напал на слона, а пешка d6 бьёт коня. Под боем две ваши фигуры, но и чёрный слон на d1 никуда не делся.',
            kk: 'Патша шетке шығып, піліңізге шабуыл жасады, ал d6 сарбазы атты көздеп тұр. Екі тасыңыз шабуыл астында, бірақ d1 шаршысындағы қара піл де сондай күйде.',
          },
          arrows: [
            ['d8', 'd7'],
            ['d6', 'e5'],
          ],
          squares: ['d7', 'e5'],
        },
        {
          san: 'Nxf7+',
          lead: {
            en: 'Two of your pieces are attacked. Move one of them with check, and let it take something on the way.',
            ru: 'Под боем две ваши фигуры. Уведите одну с шахом, и пусть она по пути что-нибудь возьмёт.',
            kk: 'Екі тасыңыз шабуыл астында. Біреуін шахпен әкетіңіз, жолай бірдеңе ала кетсін.',
          },
          text: {
            en: 'The knight escapes with check, picks up a pawn and looks at the rook in the corner. The bishop on d7 will fall, but it has already paid for itself with a queen.',
            ru: 'Конь ушёл с шахом, прихватил пешку и смотрит на ладью в углу. Слона d7 заберут, но он уже отработал: выиграл ферзя.',
            kk: 'Ат шахпен құтылып, сарбазды ала кетті, енді бұрыштағы тураға қарап тұр. d7 пілін алады, бірақ ол өз ісін бітірді: уәзірді ұтып берді.',
          },
          arrows: [
            ['f7', 'd8'],
            ['f7', 'h8'],
          ],
          squares: ['f7'],
          also: [
            {
              san: 'Kxd1',
              text: {
                en: 'This wins too: a piece more after the pawn takes the knight. The check first brings a pawn and the rook in the corner on top.',
                ru: 'Тоже выигрывает: после взятия коня у вас лишняя фигура. Но шах сначала даёт вдобавок пешку и ладью в углу.',
                kk: 'Бұл да ұтады: сарбаз атты алған соң бір тасыңыз артық болады. Бірақ алдымен шах берсеңіз, үстіне сарбаз бен бұрыштағы тура қосылады.',
              },
            },
          ],
        },
        {
          san: 'Kxd7',
          text: {
            en: 'Now count what hangs: the bishop beside your king and the rook on h8. You can take only one of them at a time.',
            ru: 'Посчитайте, что под боем: слон рядом с вашим королём и ладья на h8. За один ход берётся только что-то одно.',
            kk: 'Не шабуыл астында екенін санаңыз: патшаңыздың жанындағы піл мен h8 турасы. Бір жүрісте тек біреуін алуға болады.',
          },
          arrows: [
            ['e1', 'd1'],
            ['f7', 'h8'],
          ],
          squares: ['d1', 'h8'],
        },
        {
          san: 'Kxd1',
          lead: {
            en: 'One of the two hanging pieces can run away, the other cannot. Take the one that can.',
            ru: 'Из двух фигур под боем одна может убежать, а другая нет. Берите ту, что может.',
            kk: 'Шабуыл астындағы екі тастың бірі қаша алады, екіншісі қаша алмайды. Қаша алатынын алыңыз.',
          },
          text: {
            en: 'The bishop would have slipped away. The rook cannot: its own knight and pawn shut it in, so it waits for you until the next move.',
            ru: 'Слон успел бы скрыться. А ладье деваться некуда: её заперли свои конь и пешка, и она дождётся следующего хода.',
            kk: 'Піл қашып үлгерер еді. Ал тура ешқайда бара алмайды: оны өз аты мен сарбазы қамап тұр, келесі жүріске дейін орнында қалады.',
          },
          arrows: [['f7', 'h8']],
          squares: ['h8'],
          wrong: [
            {
              san: 'Nxh8',
              text: {
                en: 'The rook would have waited, but the bishop does not: it goes to h5, and your knight sits in the corner without a way out.',
                ru: 'Ладья подождала бы, а слон ждать не станет: он уйдёт на h5, а ваш конь останется в углу без дороги назад.',
                kk: 'Қара тура күте тұрар еді, ал піл күтпейді: ол h5 шаршысына кетеді, атыңыз бұрышта шығар жолсыз қалады.',
              },
            },
          ],
        },
      ],
      end: {
        text: {
          en: 'You are a knight and a pawn up, and the rook on h8 falls next. After that bring out what is still asleep: the knight to c3, the bishop to e3, a rook to c1. If your knight does not get out of the corner again, do not mind: it has won a rook there.',
          ru: 'У вас лишние конь и пешка, а следующим ходом падает ладья h8. Потом разбудите остальных: коня на c3, слона на e3, ладью на c1. Если ваш конь уже не выберется из угла, не жалейте: он выиграл там ладью.',
          kk: 'Сізде бір ат пен бір сарбаз артық, келесі жүрісте h8 турасы да алынады. Содан кейін ұйықтап жатқандарды оятыңыз: ат c3 шаршысына, піл e3 шаршысына, тура c1 шаршысына барады. Атыңыз бұрыштан шыға алмай қалса, өкінбеңіз: ол сол жерде тура ұтты.',
        },
        arrows: [
          ['f7', 'h8'],
          ['b1', 'c3'],
          ['c1', 'e3'],
        ],
        squares: ['h8'],
      },
    },
    {
      id: 'queen-out',
      kind: 'line',
      title: {
        en: 'Black strikes at once: 2…d5',
        ru: 'Чёрные бьют сразу: 2…d5',
        kk: 'Қаралар бірден соққы береді: 2…d5',
      },
      about: {
        en: 'The best answer to c3, together with 2…Nf6. Black exchanges your e-pawn and puts the queen in the middle, knowing that no knight can come to c3 and chase her. Your task is to develop quietly until that square is free.',
        ru: 'Вместе с 2…Кf6 это лучший ответ на c3. Чёрные меняют вашу пешку e и ставят ферзя в центр: коню на c3 пока не выйти, и прогнать его некому. Ваша задача — спокойно развиваться, пока это поле не освободится.',
        kk: '2…Кf6 жүрісімен бірге бұл — c3 жүрісіне ең жақсы жауап. Қаралар e сарбазыңызды айырбастап, уәзірін ортаға қояды: ат c3 шаршысына әзірге шыға алмайды, уәзірді қуатын ешкім жоқ. Сіздің міндетіңіз — сол шаршы босағанша тастарды асықпай өрістету.',
      },
      from: {
        line: 'main',
        move: '2. c3',
      },
      moves: [
        {
          san: 'd5',
          text: {
            en: 'Black hits e4 at the very moment when it has no guard. There is no comfortable way to hold it: with d3 the queens would go and your king would lose castling.',
            ru: 'Чёрные бьют по e4 именно тогда, когда пешку никто не защищает. Удобно её не удержать: после d3 разменяют ферзей, и ваш король останется без рокировки.',
            kk: 'Қаралар e4 сарбазына дәл қорғаусыз сәтінде соққы берді. Оны ыңғайлы ұстап қалу мүмкін емес: d3 ойналса, уәзірлер айырбасталып, патшаңыз рокировкасыз қалады.',
          },
          arrows: [['d5', 'e4']],
          squares: ['e4'],
        },
        {
          san: 'exd5',
          lead: {
            en: 'Do not defend and do not run. What is left?',
            ru: 'Не защищайтесь и не убегайте. Что остаётся?',
            kk: 'Қорғанбаңыз да, қашпаңыз да. Не қалды?',
          },
          text: {
            en: 'You exchange, and the black queen has to come out on move three. Normally a knight would jump to c3 and gain time; here you keep that move for later.',
            ru: 'Вы меняете, и чёрному ферзю приходится выйти на третьем ходу. Обычно конь тут же прыгает на c3 с нападением; здесь вы прибережёте этот ход.',
            kk: 'Айырбастайсыз, қара уәзір үшінші жүрісте-ақ шығуға мәжбүр. Әдетте ат бірден c3 шаршысына секіріп, шабуыл жасайды; мұнда бұл жүрісті кейінге сақтайсыз.',
          },
          arrows: [['d8', 'd5']],
          also: [
            {
              san: 'e5',
              text: {
                en: 'You may close the centre, too. But then the bishop from c8 gets out to f5 at once, and Black has none of the trouble that usually goes with such a chain.',
                ru: 'Можно и закрыть центр. Но тогда слон c8 сразу выйдет на f5, и обычных забот при такой пешечной цепи у чёрных не будет.',
                kk: 'Орталықты жабуға да болады. Бірақ онда c8 пілі бірден f5 шаршысына шығады да, мұндай сарбаз тізбегіндегі әдеттегі қиындық қараларда болмайды.',
              },
            },
          ],
          wrong: [
            {
              san: 'd3',
              text: {
                en: 'The pawn is guarded, but Black takes on e4 and then the queen on d1. Your king has to take back and will never castle.',
                ru: 'Пешка защищена, но чёрные возьмут на e4, а потом ферзя на d1. Бить придётся королём, и рокировки уже не будет.',
                kk: 'Сарбаз қорғалды, бірақ қаралар алдымен e4 сарбазын, кейін d1 уәзірін алады. Патшамен қайтарып аласыз да, рокировка жасай алмайсыз.',
              },
            },
          ],
        },
        {
          san: 'Qxd5',
          text: {
            en: 'For now the queen stands well: your own pawn keeps the knight off c3. She also looks down the diagonal at g2, so the bishop on f1 cannot simply leave.',
            ru: 'Пока ферзь стоит хорошо: ваша же пешка не пускает коня на c3. К тому же он смотрит по диагонали на g2, и слону f1 просто так не уйти.',
            kk: 'Әзірге уәзір жақсы тұр: атты c3 шаршысына өз сарбазыңыз жібермейді. Оған қоса ол диагональмен g2 сарбазына қарайды, сондықтан f1 пілі жай кете салмайды.',
          },
          arrows: [['d5', 'g2']],
          squares: ['c3'],
        },
        {
          san: 'd4',
          lead: {
            en: 'The square in front of your queen’s pawn is attacked twice, but you prepared it on move two. Go ahead.',
            ru: 'Поле перед вашей ферзевой пешкой под ударом, но вы готовили его ещё на втором ходу. Смелее.',
            kk: 'Уәзір алдындағы сарбазыңыздың жолы шабуыл астында, бірақ оны екінші жүрісте-ақ дайындағансыз. Батыл жүріңіз.',
          },
          text: {
            en: 'The pawn takes its place and asks a question. If Black exchanges on d4, your c-pawn leaves c3, and the knight gets there with an attack on the queen.',
            ru: 'Пешка заняла своё место и задала вопрос. Разменяют чёрные на d4 — ваша пешка уйдёт с c3, и туда с нападением на ферзя выйдет конь.',
            kk: 'Сарбаз орнын алып, сұрақ қойды. Қаралар d4 шаршысында айырбастаса, сарбазыңыз c3 шаршысынан кетеді де, оған ат шығып, уәзірге шабуыл жасайды.',
          },
          arrows: [
            ['c3', 'd4'],
            ['b1', 'c3'],
          ],
          squares: ['d4'],
          also: [
            {
              san: 'Nf3',
              text: {
                en: 'It covers g2 and prepares the same pawn move. You will soon be back in this line, with nothing lost.',
                ru: 'Конь прикрывает g2 и готовит тот же ход пешкой. Скоро вы вернётесь в этот вариант и ничего не потеряете.',
                kk: 'Ат g2 сарбазын жауып, сарбаздың сол жүрісін дайындайды. Көп ұзамай осы нұсқаға қайтасыз, ештеңе жоғалтпайсыз.',
              },
            },
          ],
          wrong: [
            {
              san: 'c4',
              text: {
                en: 'The queen goes home, but look at what stays behind: no pawn of yours can ever guard d4 again, and a black knight will settle there.',
                ru: 'Ферзь уйдёт домой, но посмотрите, что осталось: поле d4 больше не защитит ни одна пешка, и там поселится чёрный конь.',
                kk: 'Уәзір үйіне кетеді, бірақ артында не қалғанын қараңыз: d4 шаршысын енді бірде-бір сарбаз қорғай алмайды, оған қара ат орнығады.',
              },
            },
          ],
        },
        {
          san: 'Nc6',
          text: {
            en: 'Three black pieces now look at d4: pawn, knight and queen. You have two guards there, the pawn and your own queen.',
            ru: 'Теперь на d4 смотрят трое: пешка, конь и ферзь. А защитников у вас двое — пешка и ферзь.',
            kk: 'Енді d4 сарбазына үшеуі қарап тұр: сарбаз, ат және уәзір. Ал қорғаушыңыз екеу: сарбаз бен уәзір.',
          },
          arrows: [
            ['c6', 'd4'],
            ['d5', 'd4'],
            ['c5', 'd4'],
          ],
          squares: ['d4'],
        },
        {
          san: 'Nf3',
          lead: {
            en: 'Your d-pawn needs a third guard. Choose the piece that also shuts the diagonal to g2.',
            ru: 'Пешке d нужен третий защитник. Выберите того, кто заодно закроет диагональ к g2.',
            kk: 'd сарбазына үшінші қорғаушы керек. g2 сарбазына апаратын диагональды да жабатын тасты таңдаңыз.',
          },
          text: {
            en: 'Three against three, so d4 holds. And because the knight stands in the queen’s way to g2, your bishop is free to leave f1 at last.',
            ru: 'Трое против троих, и d4 держится. А раз конь загородил ферзю дорогу к g2, слон наконец может уйти с f1.',
            kk: 'Үшке қарсы үш, d4 сарбазы шыдайды. Ат уәзірдің g2 сарбазына жолын жапқандықтан, піл енді f1 шаршысынан кете алады.',
          },
          arrows: [['f3', 'd4']],
          squares: ['g2'],
          also: [
            {
              san: 'dxc5',
              text: {
                en: 'The queens go off on d1 and you hold an extra pawn for a while. We keep the queens on, because the black one is about to become a target.',
                ru: 'Ферзи меняются на d1, и лишняя пешка какое-то время ваша. Мы оставляем ферзей: чёрный скоро станет мишенью.',
                kk: 'Уәзірлер d1 шаршысында айырбасталып, біраз уақыт бір сарбазыңыз артық тұрады. Біз уәзірлерді қалдырамыз: қара уәзір жақында нысанаға айналады.',
              },
            },
          ],
          wrong: [
            {
              san: 'c4',
              text: {
                en: 'The queen need not run: she takes on d4, and if you exchange, the knight takes back. The pawn is gone for nothing.',
                ru: 'Ферзю незачем бежать: он берёт на d4, а если вы разменяете, возьмёт конь. Пешка отдана даром.',
                kk: 'Уәзірдің қашуы міндетті емес: ол d4 сарбазын алады, айырбастасаңыз, ат қайтарып алады. Сарбаз тегін кетті.',
              },
            },
          ],
        },
        {
          san: 'Bg4',
          text: {
            en: 'The third guard is pinned, so the count at d4 is open again. It is a good developing move, too: this bishop will not be shut in behind e6.',
            ru: 'Третьего защитника связали, и счёт на d4 снова под вопросом. Да и развитие хорошее: этот слон уже не окажется заперт за пешкой e6.',
            kk: 'Үшінші қорғаушы байланды, d4 шаршысындағы есеп қайтадан белгісіз. Өрістету де жақсы: бұл піл енді e6 сарбазының артында қамалып қалмайды.',
          },
          arrows: [['g4', 'f3']],
          squares: ['d4'],
        },
        {
          san: 'Be2',
          lead: {
            en: 'Free the pinned knight with the piece that is in the way of castling.',
            ru: 'Развяжите коня той фигурой, которая мешает рокировке.',
            kk: 'Байланған атты рокировкаға кедергі болып тұрған таспен босатыңыз.',
          },
          text: {
            en: 'The bishop steps in between, and the knight may move again. If Black exchanges on f3, this bishop takes back and looks straight at the queen: that is worth remembering.',
            ru: 'Слон встал между, и конь снова свободен. Если чёрные возьмут на f3, этот слон побьёт в ответ и посмотрит прямо на ферзя — это стоит запомнить.',
            kk: 'Піл ортаға тұрды, ат қайтадан бос. Қаралар f3 шаршысында айырбастаса, осы піл қайтарып алып, уәзірдің өзіне қарайды: мұны есте сақтаңыз.',
          },
          arrows: [
            ['e2', 'f3'],
            ['e1', 'g1'],
          ],
        },
        {
          san: 'cxd4',
          text: {
            en: 'Black clears the tension, and this is what you were waiting for: your pawn may leave c3.',
            ru: 'Чёрные снимают напряжение, и именно этого вы ждали: пешка может уйти с c3.',
            kk: 'Қаралар шиеленісті шешті, сіз осыны күткенсіз: сарбазыңыз c3 шаршысынан кете алады.',
          },
          arrows: [['d4', 'c3']],
          squares: ['c3'],
        },
        {
          san: 'cxd4',
          lead: {
            en: 'Take back in the way that gives your other knight its square.',
            ru: 'Возьмите так, чтобы второй конь получил своё поле.',
            kk: 'Екінші атыңыз өз шаршысын алатындай етіп қайтарып алыңыз.',
          },
          text: {
            en: 'Now the knight threatens to come to c3 and hit the queen. In return the pawn on d4 has lost its neighbours: from here on only pieces can protect it.',
            ru: 'Теперь конь грозит выйти на c3 с нападением на ферзя. Зато у пешки d4 не осталось соседок: защищать её отныне могут только фигуры.',
            kk: 'Енді ат c3 шаршысына шығып, уәзірге шабуыл жасамақ. Есесіне d4 сарбазының көршілері қалмады: оны бұдан былай тек басқа тастар қорғай алады.',
          },
          arrows: [
            ['b1', 'c3'],
            ['c3', 'd5'],
          ],
          squares: ['c3'],
          wrong: [
            {
              san: 'Nxd4',
              text: {
                en: 'The knight was the door in front of g2. Now the queen takes there and attacks the rook in the corner.',
                ru: 'Конь был дверью перед g2. Теперь ферзь берёт там пешку и нападает на ладью в углу.',
                kk: 'Ат g2 сарбазының алдындағы есік еді. Енді уәзір сол сарбазды алып, бұрыштағы тураға шабуыл жасайды.',
              },
            },
          ],
        },
        {
          san: 'e6',
          text: {
            en: 'Black gives the queen a support on d5 and lets the other bishop out. No weak move so far: the bishop on g4 stands outside the pawns.',
            ru: 'Чёрные подпёрли ферзя на d5 и выпускают второго слона. Слабых ходов пока нет: слон g4 стоит снаружи своих пешек.',
            kk: 'Қаралар d5 шаршысындағы уәзіріне тірек беріп, екінші піліне жол ашты. Әзірге әлсіз жүріс жоқ: g4 пілі сарбаздарының сыртында тұр.',
          },
          arrows: [
            ['f8', 'b4'],
            ['e6', 'd5'],
          ],
          squares: ['d5'],
        },
        {
          san: 'Nc3',
          lead: {
            en: 'The square you waited for is free. Come out and win a move.',
            ru: 'Поле, которого вы ждали, свободно. Выходите и выигрывайте ход.',
            kk: 'Күткен шаршыңыз бос. Ойынға шығып, бір жүріс ұтыңыз.',
          },
          text: {
            en: 'Here is the move you saved on move three: a piece comes out, and the queen has to look for a new place. Black loses the time you had lost with c3.',
            ru: 'Вот ход, который вы приберегли на третьем: фигура выходит, а ферзю искать новое место. Чёрные теряют время, которое вы потратили на c3.',
            kk: 'Үшінші жүрісте сақтап қойған жүрісіңіз осы: тас шығады, ал уәзір жаңа орын іздейді. Сіз c3 жүрісіне жұмсаған уақытты енді қаралар жоғалтады.',
          },
          arrows: [['c3', 'd5']],
          squares: ['d5'],
          also: [
            {
              san: 'O-O',
              text: {
                en: 'Castling is good as well. Only the queen keeps her fine square for one more move.',
                ru: 'Рокировка тоже хороша. Только ферзь ещё на ход останется на своём отличном поле.',
                kk: 'Рокировка да жақсы. Бірақ уәзір өзінің тамаша шаршысында тағы бір жүріс тұра береді.',
              },
            },
          ],
          wrong: [
            {
              san: 'h3',
              text: {
                en: 'Black exchanges on f3 and brings the queen to c4: she attacks d4 and keeps your king from castling. First drive her off d5.',
                ru: 'Чёрные разменяют на f3 и пойдут ферзём на c4: он нападёт на d4 и не даст рокироваться. Сначала прогоните его с d5.',
                kk: 'Қаралар f3 шаршысында айырбастап, уәзірін c4 шаршысына қояды: ол d4 сарбазына шабуылдап, рокировкаға жол бермейді. Алдымен оны d5 шаршысынан қуыңыз.',
              },
            },
          ],
        },
        {
          san: 'Qa5',
          text: {
            en: 'The queen does not go home, she pins the knight: behind it, on e1, stands your king. With a bishop on b4 the pressure would grow.',
            ru: 'Ферзь не ушёл домой, а связал коня: за ним, на e1, стоит ваш король. Со слоном на b4 давление усилится.',
            kk: 'Уәзір үйіне кетпей, атты байлады: оның артында, e1 шаршысында, патшаңыз тұр. Піл b4 шаршысына шықса, қысым күшейеді.',
          },
          arrows: [['a5', 'c3']],
          squares: ['c3', 'e1'],
        },
        {
          san: 'O-O',
          lead: {
            en: 'Your knight is pinned to the king. Which move ends that and is useful anyway?',
            ru: 'Конь связан с королём. Какой ход снимает связку и полезен сам по себе?',
            kk: 'Ат патшаға байланған. Қай жүріс байламды шешеді, әрі өзі де пайдалы?',
          },
          text: {
            en: 'The king has left the diagonal, and the knight is free. Now d5 is in the air: with the black king still on e8, every file that opens is yours.',
            ru: 'Король ушёл с диагонали, и конь свободен. Теперь в воздухе висит d5: пока чёрный король на e8, любая открытая линия ваша.',
            kk: 'Патша диагональдан кетті, ат босады. Енді d5 жүрісінің қаупі бар: қара патша e8 шаршысында тұрғанда, ашылған әр жол сіздікі.',
          },
          arrows: [
            ['d4', 'd5'],
            ['c1', 'f4'],
          ],
          squares: ['g1'],
          also: [
            {
              san: 'Bd2',
              text: {
                en: 'That breaks the pin too and puts the queen in the bishop’s line. The king has to castle in any case, so that goes first.',
                ru: 'Связки больше нет, и ферзь попадает на линию слона. Но рокироваться всё равно придётся, и это важнее.',
                kk: 'Байлам шешілді, уәзір пілдің жолында қалады. Бірақ рокировка бәрібір керек, сондықтан алдымен сол.',
              },
            },
          ],
        },
        {
          san: 'Nf6',
          text: {
            en: 'The knight takes hold of d5, the square in front of your lonely pawn. Black wants to stop the pawn there first and to attack it later.',
            ru: 'Конь взял под контроль d5, поле перед вашей одинокой пешкой. Чёрные хотят сначала остановить её, а потом напасть.',
            kk: 'Ат жалғыз сарбазыңыздың алдындағы d5 шаршысын бақылауға алды. Қаралар оны алдымен тоқтатып, кейін шабуылдағысы келеді.',
          },
          arrows: [['f6', 'd5']],
          squares: ['d5'],
        },
        {
          san: 'h3',
          lead: {
            en: 'Your king is safe now. Ask the bishop that has troubled your knight what it wants to do.',
            ru: 'Король в безопасности. Спросите слона, который мешал вашему коню, что он собирается делать.',
            kk: 'Патша қауіпсіз. Атыңызды мазалап тұрған пілден не істейтінін сұраңыз.',
          },
          text: {
            en: 'If the bishop takes, yours comes to f3 and looks at c6 and b7. If it goes to h5, you can play g4 when you need to be rid of it. Before castling this question was too early.',
            ru: 'Возьмёт слон — ваш придёт на f3 и посмотрит на c6 и b7. Отойдёт на h5 — ход g4 прогонит его, когда понадобится. До рокировки этот вопрос был преждевременным.',
            kk: 'Піл алса, сіздікі f3 шаршысына келіп, c6 мен b7 шаршыларына қарайды. h5 шаршысына шегінсе, керек кезде g4 жүрісімен қуасыз. Рокировкаға дейін бұл сұрақ ерте еді.',
          },
          arrows: [
            ['h3', 'g4'],
            ['e2', 'f3'],
          ],
          squares: ['g4'],
          also: [
            {
              san: 'Be3',
              text: {
                en: 'The lonely pawn gets a lasting guard. The bishop on g4 may be asked first, since the answer costs you nothing.',
                ru: 'У одинокой пешки появится постоянный защитник. Но слона g4 можно спросить сначала, вам это ничего не стоит.',
                kk: 'Жалғыз сарбазға тұрақты қорғаушы келеді. Бірақ алдымен g4 пілінен сұрауға болады, ол сізге шығын емес.',
              },
            },
          ],
        },
      ],
      end: {
        text: {
          en: 'The game is level, and the pawn on d4 decides what you do. It has no neighbours, so surround it with pieces: the bishop on e3, the queen on b3, where she also looks at b7, a rook on c1. Wait for d5. Do not exchange everything: with few pieces left the pawn becomes weak.',
          ru: 'Игра равная, и ваш план зависит от пешки d4. Соседок у неё нет, поэтому окружите её фигурами: слон на e3, ферзь на b3, откуда он смотрит и на b7, ладья на c1. Ждите момента для d5. Всё подряд не меняйте: когда фигур мало, пешка слабеет.',
          kk: 'Ойын тең, не істейтініңіз d4 сарбазына байланысты. Оның көршісі жоқ, сондықтан айналасына тас жинаңыз: піл e3 шаршысына, уәзір b7 сарбазына да қарайтын b3 шаршысына, тура c1 шаршысына барады. d5 жүрісінің сәтін күтіңіз. Бәрін айырбастай бермеңіз: тас азайса, сарбаз әлсірейді.',
        },
        arrows: [
          ['c1', 'e3'],
          ['d1', 'b3'],
          ['a1', 'c1'],
          ['d4', 'd5'],
        ],
      },
    },
    {
      id: 'hands-off-d4',
      kind: 'trap',
      title: {
        en: 'The pawn on d4 may not be taken',
        ru: 'Пешку d4 брать нельзя',
        kk: 'd4 сарбазын алуға болмайды',
      },
      about: {
        en: 'The same position, but Black counts at d4 and finds a win of a pawn: exchange the knight that guards it, then take. The sum is right, and still it costs the queen. After 2…d5 this happens to many players.',
        ru: 'Та же позиция, но чёрные посчитали на d4 и нашли выигрыш пешки: разменять коня, который её защищает, и взять. Счёт верный, а ферзь всё равно теряется. После 2…d5 на это попадаются многие.',
        kk: 'Позиция сол, бірақ қаралар d4 шаршысындағы күшті санап, сарбаз ұтатын жол тапты: оны қорғап тұрған атты айырбастап, содан кейін алу. Есеп дұрыс, бірақ бәрібір уәзірден айырылады. 2…d5 жүрісінен кейін көп ойыншы осыған түседі.',
      },
      from: {
        line: 'queen-out',
        move: '7. cxd4',
      },
      moves: [
        {
          san: 'Bxf3',
          mistake: true,
          text: {
            en: 'Black removes the guard of d4. That is a mistake: a bishop will take back on f3, and there it stands on one diagonal with the queen, the knight on c6 and the pawn on b7.',
            ru: 'Чёрные убирают защитника пешки d4. Это ошибка: на f3 возьмёт слон и окажется на одной диагонали с ферзём, конём c6 и пешкой b7.',
            kk: 'Қаралар d4 сарбазының қорғаушысын жояды. Бұл — қате: f3 шаршысында піл қайтарып алады да, уәзірмен, c6 шаршысындағы атпен және b7 сарбазымен бір диагональда тұрады.',
          },
          arrows: [
            ['e2', 'f3'],
            ['d5', 'd4'],
          ],
          squares: ['f3', 'd4'],
        },
        {
          san: 'Bxf3',
          lead: {
            en: 'Take back with the piece that attacks the queen.',
            ru: 'Возьмите той фигурой, которая нападёт на ферзя.',
            kk: 'Уәзірге шабуыл жасайтын таспен қайтарып алыңыз.',
          },
          text: {
            en: 'The queen is attacked and has to move. Wherever she goes quietly, your pawn follows with d5 and drives the knight as well.',
            ru: 'Ферзь под боем, ему надо уходить. Отойдёт спокойно — следом пойдёт ваша пешка на d5 и прогонит ещё и коня.',
            kk: 'Уәзір шабуыл астында, оған кету керек. Жай шегінсе, артынан сарбазыңыз d5 шаршысына жүріп, атты да қуады.',
          },
          arrows: [['f3', 'd5']],
          squares: ['c6', 'd5'],
          wrong: [
            {
              san: 'gxf3',
              text: {
                en: 'Nothing attacks the queen then, and Black takes on d4 in peace. A pawn less, and no roof over your king.',
                ru: 'Тогда на ферзя никто не нападает, и чёрные спокойно берут на d4. Пешкой меньше, и у короля нет крыши над головой.',
                kk: 'Онда уәзірге ешкім шабуылдамайды да, қаралар d4 сарбазын алаңсыз алады. Бір сарбаз кем, патшаңыздың паналайтын жері де жоқ.',
              },
            },
          ],
        },
        {
          san: 'Qxd4',
          mistake: true,
          text: {
            en: 'The queen gets away and takes a pawn on top. That loses her: on d4 she lives by the knight on c6 alone, and your bishop has just found it.',
            ru: 'Ферзь ушёл из-под боя и прихватил пешку. Это ошибка: на d4 его защищает один конь c6, а на коня смотрит ваш слон.',
            kk: 'Уәзір шабуылдан шығып, сарбазды ала кетті. Бұл — қате: d4 шаршысында оны c6 шаршысындағы жалғыз ат қорғап тұр, ал атқа піліңіз қарап тұр.',
          },
          arrows: [
            ['c6', 'd4'],
            ['d1', 'd4'],
          ],
          squares: ['d4'],
        },
        {
          san: 'Bxc6+',
          lead: {
            en: 'Only one piece guards the black queen. Remove it so that Black has no time to save her.',
            ru: 'Чёрного ферзя защищает одна фигура. Уберите её так, чтобы спасать его было некогда.',
            kk: 'Қара уәзірді бір ғана тас қорғап тұр. Оны уәзірді құтқаруға уақыт қалмайтындай етіп алып тастаңыз.',
          },
          text: {
            en: 'The guard is gone, and because it is check, Black has to think of the king first. Your queen on d1 has been looking at d4 the whole time.',
            ru: 'Защитника нет, и это шах: чёрным сначала придётся подумать о короле. А ваш ферзь с d1 всё это время смотрел на d4.',
            kk: 'Қорғаушы жоқ, әрі бұл — шах: қаралар алдымен патшасын ойлауға мәжбүр. Ал d1 уәзіріңіз осы уақыт бойы d4 шаршысына қарап тұрған.',
          },
          arrows: [
            ['c6', 'e8'],
            ['d1', 'd4'],
          ],
          squares: ['d4'],
          wrong: [
            {
              san: 'Qxd4',
              text: {
                en: 'In the wrong order the knight takes back and hits your bishop on f3. You have exchanged queens and are a pawn down.',
                ru: 'Порядок ходов не тот: конь возьмёт в ответ и нападёт на слона f3. Ферзи разменяны, а у вас пешкой меньше.',
                kk: 'Жүріс реті теріс: ат қайтарып алып, f3 піліне шабуыл жасайды. Уәзірлер айырбасталды, ал сізде бір сарбаз кем.',
              },
            },
          ],
        },
        {
          san: 'bxc6',
          text: {
            en: 'Black has to answer the check, and this is the only way to get something for it: a bishop. The queen stays where she is, without a guard.',
            ru: 'На шах надо отвечать, и так чёрные получают за него хотя бы слона. А ферзь остаётся на месте, и защиты у него нет.',
            kk: 'Шахқа жауап беру керек, бұлай қаралар тым болмаса піл алады. Ал уәзір орнында қорғаусыз қалады.',
          },
          arrows: [['d1', 'd4']],
          squares: ['d4'],
        },
        {
          san: 'Qxd4',
          lead: {
            en: 'The check has done its work. Collect.',
            ru: 'Шах своё дело сделал. Забирайте.',
            kk: 'Шах өз ісін бітірді. Енді алыңыз.',
          },
          text: {
            en: 'A queen for a pawn. The count at d4 was correct; what Black forgot was that a check in between changes every count.',
            ru: 'Ферзь за пешку. На d4 чёрные посчитали верно; забыли они, что промежуточный шах меняет любой счёт.',
            kk: 'Бір сарбаз үшін уәзір. Қаралар d4 шаршысындағы күшті дұрыс санады, бірақ арадағы шах кез келген есепті өзгертетінін ұмытты.',
          },
        },
      ],
      end: {
        text: {
          en: 'You have an extra queen, so nothing has to be won by force any more. Bring the knight to c3, castle, put the bishop on e3. Offer exchanges of rooks and light pieces: when nothing but your queen is left, Black cannot defend. Before each move look once at what is attacked.',
          ru: 'У вас лишний ферзь, и силой больше ничего добиваться не нужно. Коня на c3, рокировка, слона на e3. Предлагайте размены ладей и лёгких фигур: когда останется один ваш ферзь, защищаться чёрным будет нечем. Перед каждым ходом проверяйте, что под боем.',
          kk: 'Сізде бір уәзір артық, енді ештеңені күшпен алудың қажеті жоқ. Атты c3 шаршысына қойыңыз, рокировка жасаңыз, пілді e3 шаршысына шығарыңыз. Туралар мен жеңіл тастарды айырбастаңыз: тек уәзіріңіз қалса, қаралар қорғана алмайды. Әр жүріс алдында не шабуыл астында екенін тексеріңіз.',
        },
        arrows: [
          ['b1', 'c3'],
          ['e1', 'g1'],
          ['c1', 'e3'],
        ],
      },
    },
    {
      id: 'knight-chase',
      kind: 'line',
      title: {
        en: 'The knight attacks e4: 2…Nf6',
        ru: 'Конь нападает на e4: 2…Кf6',
        kk: 'Ат e4 сарбазына шабуылдайды: 2…Кf6',
      },
      about: {
        en: 'Black uses the unguarded pawn at once. You push it and the knight lands in the middle of the board. From then on everything turns round your pawn on e5: it takes f6 from the black pieces, and Black tries to undermine it.',
        ru: 'Чёрные сразу пользуются тем, что пешка без защиты. Вы её двигаете, и конь оказывается посреди доски. Дальше всё вертится вокруг вашей пешки e5: она отнимает у чёрных поле f6, а они стараются её подорвать.',
        kk: 'Қаралар сарбаздың қорғаусыз тұрғанын бірден пайдаланады. Сіз оны жылжытасыз, ат тақтаның ортасына келеді. Содан кейін бәрі e5 сарбазыңыздың айналасында өтеді: ол қаралардан f6 шаршысын тартып алады, ал олар оны құлатқысы келеді.',
      },
      from: {
        line: 'main',
        move: '2. c3',
      },
      moves: [
        {
          san: 'Nf6',
          text: {
            en: 'In other openings your knight would go to c3 and guard e4. That square is taken, and Black knows it.',
            ru: 'В других дебютах ваш конь вышел бы на c3 и защитил e4. Но это поле занято, и чёрные это знают.',
            kk: 'Басқа дебюттерде атыңыз c3 шаршысына шығып, e4 сарбазын қорғар еді. Бірақ ол шаршы бос емес, қаралар мұны біледі.',
          },
          arrows: [['f6', 'e4']],
          squares: ['e4', 'c3'],
        },
        {
          san: 'e5',
          lead: {
            en: 'The attacked pawn can answer with an attack of its own.',
            ru: 'Пешка под боем может сама ответить нападением.',
            kk: 'Шабуыл астындағы сарбаз өзі де шабуылмен жауап бере алады.',
          },
          text: {
            en: 'The pawn is safe and the knight has to go. Its only good square is d5: on e4 you would catch it with d3, because g5 is guarded by your bishop.',
            ru: 'Пешка спаслась, а коню надо уходить. Хорошее поле у него одно — d5: на e4 вы поймаете его ходом d3, ведь g5 держит ваш слон.',
            kk: 'Сарбаз құтылды, ал атқа кету керек. Оның бір ғана жақсы шаршысы бар — d5: e4 шаршысына барса, d3 жүрісімен ұстайсыз, өйткені g5 шаршысын піліңіз бақылайды.',
          },
          arrows: [['e5', 'f6']],
          squares: ['e4', 'd5'],
          also: [
            {
              san: 'd3',
              text: {
                en: 'It keeps the pawn, and you can play like that. But c3 was meant for a big centre, and with this modest move you give up the idea.',
                ru: 'Пешку сохраняет, и так играть можно. Но c3 задумано ради большого центра, а этот скромный ход от него отказывается.',
                kk: 'Сарбазды сақтайды, олай ойнауға болады. Бірақ c3 үлкен орталық үшін ойналған еді, ал бұл жұпыны жүріс одан бас тартады.',
              },
            },
          ],
          wrong: [
            {
              san: 'Nf3',
              text: {
                en: 'You develop and lose a pawn: the knight takes on e4, and it is not caught there.',
                ru: 'Развитие стоит вам пешки: конь берёт на e4, и поймать его там нечем.',
                kk: 'Тасты шығардыңыз, бірақ сарбаздан айырыласыз: ат e4 сарбазын алады, оны ол жерде ұстай алмайсыз.',
              },
            },
          ],
        },
        {
          san: 'Nd5',
          text: {
            en: 'The knight is well placed, but it stands in front of its own pawn: d5 is no longer possible. So Black will attack your chain with d6.',
            ru: 'Конь стоит красиво, но загораживает собственную пешку: хода d5 у чёрных больше нет. Поэтому бить по вашей пешке они будут ходом d6.',
            kk: 'Ат әдемі тұр, бірақ өз сарбазының жолын жауып қойды: қаралар енді d5 жүрісін жасай алмайды. Сондықтан сарбазыңызға d6 жүрісімен соққы береді.',
          },
          arrows: [['d7', 'd6']],
          squares: ['d5'],
        },
        {
          san: 'd4',
          lead: {
            en: 'Your e-pawn has run ahead alone. Give it a companion.',
            ru: 'Пешка e убежала вперёд одна. Дайте ей спутницу.',
            kk: 'e сарбазы алға жалғыз шығып кетті. Оған серік беріңіз.',
          },
          text: {
            en: 'The pawn on e5 has a support, and the bishop on c1 can see. If you delay this, d6 comes first and your advanced pawn is alone.',
            ru: 'У пешки e5 появилась опора, а слон c1 прозрел. Промедлите — и чёрные раньше сыграют d6, а ваша передовая пешка останется одна.',
            kk: 'e5 сарбазына тірек пайда болды, c1 пілінің де жолы ашылды. Кешіксеңіз, қаралар d6 жүрісін бұрын жасап, алға шыққан сарбазыңыз жалғыз қалады.',
          },
          arrows: [
            ['d4', 'e5'],
            ['d4', 'c5'],
          ],
          squares: ['d4'],
          also: [
            {
              san: 'Nf3',
              text: {
                en: 'Equally good; the pawn follows a move later, and the game comes back to this line.',
                ru: 'Так же хорошо; пешка пойдёт ходом позже, и игра вернётся в этот вариант.',
                kk: 'Бұл да сондай жақсы; сарбаз бір жүріс кейін барады да, ойын осы нұсқаға қайтады.',
              },
            },
          ],
          wrong: [
            {
              san: 'c4',
              text: {
                en: 'The knight does not go back but forward, to b4, and looks at d3 and c2. And your pawn can no longer support d4.',
                ru: 'Конь уйдёт не назад, а вперёд, на b4, и посмотрит на d3 и c2. А поле d4 вашей пешке больше не поддержать.',
                kk: 'Ат артқа емес, алға, b4 шаршысына барып, d3 пен c2 шаршыларына қарайды. Ал сарбазыңыз d4 шаршысын енді қолдай алмайды.',
              },
            },
          ],
        },
        {
          san: 'cxd4',
          text: {
            en: 'Black exchanges a side pawn for one of the two in your centre. Whoever takes back decides what the middle of the board looks like.',
            ru: 'Чёрные меняют боковую пешку на одну из двух ваших центральных. От того, чем вы возьмёте, зависит, каким будет центр.',
            kk: 'Қаралар бүйірдегі сарбазын орталықтағы екі сарбазыңыздың біріне айырбастайды. Орталықтың қандай болатыны немен қайтарып алатыныңызға байланысты.',
          },
          arrows: [['d4', 'c3']],
          squares: ['d4'],
        },
        {
          san: 'cxd4',
          lead: {
            en: 'Take back so that the chain stays whole and your knight gets its square.',
            ru: 'Возьмите так, чтобы пешечная цепь осталась целой, а конь получил своё поле.',
            kk: 'Сарбаздар тізбегі бүтін қалып, ат өз шаршысын алатындай етіп қайтарып алыңыз.',
          },
          text: {
            en: 'The chain d4 and e5 takes the squares d6 and f6 from the black pieces. And from c3 your knight will soon ask the one on d5 whether it wants to stay.',
            ru: 'Цепь d4–e5 отнимает у чёрных фигур поля d6 и f6. А с c3 ваш конь скоро спросит коня d5, надолго ли он там.',
            kk: 'd4 пен e5 сарбаздары қара тастардан d6 мен f6 шаршыларын тартып алды. Ал атыңыз жақында c3 шаршысынан d5 шаршысындағы аттың қанша тұратынын сұрайды.',
          },
          arrows: [
            ['e5', 'd6'],
            ['e5', 'f6'],
            ['b1', 'c3'],
          ],
          squares: ['d6', 'f6'],
          also: [
            {
              san: 'Nf3',
              text: {
                en: 'Often played: first a piece, and the pawn on d4 is taken back later. It leads to much the same positions.',
                ru: 'Так часто играют: сначала фигура, а пешку на d4 берут потом. Позиции получаются почти те же.',
                kk: 'Жиі ойналады: алдымен тас шығады, d4 сарбазы кейін алынады. Шығатын позициялар дерлік бірдей.',
              },
            },
            {
              san: 'Qxd4',
              text: {
                en: 'Not bad, but after e6 and Nc6 the queen has to move again. A pawn on this square is not so easily chased away.',
                ru: 'Неплохо, но после e6 и Кc6 ферзю снова уходить. Прогнать с этого поля пешку гораздо труднее, поэтому здесь берёт она.',
                kk: 'Жаман емес, бірақ e6 мен Кc6 жүрістерінен кейін уәзір тағы кетеді. Ал сарбазды бұл шаршыдан оңай қуа алмайды.',
              },
            },
          ],
        },
        {
          san: 'd6',
          text: {
            en: 'Here is the attack on the chain. Black wants to take on e5; if you are not ready for that, the queens go off and nothing is left of your centre.',
            ru: 'Вот и удар по цепи. Чёрные хотят взять на e5; если к этому не подготовиться, ферзи разменяются, а от центра ничего не останется.',
            kk: 'Міне, тізбекке соққы. Қаралар e5 сарбазын алғысы келеді; дайындалмасаңыз, уәзірлер айырбасталып, орталықтан ештеңе қалмайды.',
          },
          arrows: [['d6', 'e5']],
          squares: ['e5'],
        },
        {
          san: 'Nf3',
          lead: {
            en: 'Your advanced pawn is attacked. Bring out a piece that stands behind it.',
            ru: 'Передовая пешка под ударом. Выведите фигуру, которая её поддержит.',
            kk: 'Алға шыққан сарбазыңыз шабуыл астында. Оны қолдайтын тасты шығарыңыз.',
          },
          text: {
            en: 'Two guards for e5, a pawn and a knight. If Black takes there now, you can choose with what to take back.',
            ru: 'У e5 два защитника, пешка и конь. Если чёрные теперь возьмут, вы сами выберете, чем бить в ответ.',
            kk: 'e5 сарбазында екі қорғаушы бар: сарбаз бен ат. Қаралар енді алса, немен қайтарып алуды өзіңіз таңдайсыз.',
          },
          arrows: [
            ['f3', 'e5'],
            ['d4', 'e5'],
          ],
          also: [
            {
              san: 'Bc4',
              text: {
                en: 'Here the knight on d5 is attacked first. Your own knight follows on the next move, and the position is the same again.',
                ru: 'Сначала нападение на коня d5, а следом выйдет и ваш конь: позиция получится та же.',
                kk: 'Алдымен d5 шаршысындағы атқа шабуыл, келесі жүрісте өз атыңыз шығады: позиция сол қалпы болады.',
              },
            },
            {
              san: 'exd6',
              text: {
                en: 'Playable. But the piece that takes back on d6 comes out for free, and your pawn on e5 was doing good work: it kept f6 closed.',
                ru: 'Играть можно. Но фигура, которая возьмёт на d6, выйдет даром, а пешка e5 хорошо работала: закрывала поле f6.',
                kk: 'Ойнауға болады. Бірақ d6 шаршысында қайтарып алған тас тегін шығады, ал e5 сарбазы пайдалы еді: f6 шаршысын жауып тұрған.',
              },
            },
          ],
          wrong: [
            {
              san: 'Nc3',
              text: {
                en: 'The knights are exchanged, and then Black takes on e5: if you take back, the queens go off on d1 and your king cannot castle.',
                ru: 'Коней меняют, а потом чёрные берут на e5: побьёте в ответ — разменяют ферзей на d1, и рокировки не будет.',
                kk: 'Аттар айырбасталады да, қаралар e5 сарбазын алады: қайтарып алсаңыз, уәзірлер d1 шаршысында айырбасталып, рокировка болмайды.',
              },
            },
          ],
        },
        {
          san: 'Nc6',
          text: {
            en: 'One knight attacks both pawns of the chain. So far each is guarded well enough, but Black is building up.',
            ru: 'Один конь нападает сразу на обе пешки цепи. Пока защиты хватает, но чёрные собирают силы.',
            kk: 'Бір ат тізбектің екі сарбазына да қатар шабуыл жасап тұр. Әзірге қорғаныс жетеді, бірақ қаралар күш жинап жатыр.',
          },
          arrows: [
            ['c6', 'e5'],
            ['c6', 'd4'],
          ],
          squares: ['e5', 'd4'],
        },
        {
          san: 'Bc4',
          lead: {
            en: 'One black piece in the centre has nobody to guard it. Attack it with a move that develops.',
            ru: 'Одну чёрную фигуру в центре никто не защищает. Нападите на неё развивающим ходом.',
            kk: 'Орталықтағы бір қара тасты ешкім қорғамайды. Оған жаңа тас шығарып, шабуыл жасаңыз.',
          },
          text: {
            en: 'The knight on d5 has no guard, so Black must do something about it. If it goes to b6, your bishop steps back to b3 and still looks at f7.',
            ru: 'У коня d5 нет защитника, и чёрным надо что-то делать. Уйдёт он на b6 — слон отступит на b3 и по-прежнему будет смотреть на f7.',
            kk: 'd5 шаршысындағы аттың қорғаушысы жоқ, қаралар бірдеңе істеуі керек. Ол b6 шаршысына кетсе, піл b3 шаршысына шегініп, f7 сарбазына қарай береді.',
          },
          arrows: [
            ['c4', 'd5'],
            ['c4', 'b3'],
          ],
          squares: ['d5'],
          also: [
            {
              san: 'Nc3',
              text: {
                en: 'You ask the same knight with yours. But after some exchanges the queens may go off early.',
                ru: 'Того же коня спрашивает ваш конь. Но после разменов рано могут исчезнуть и ферзи.',
                kk: 'Сол атқа өз атыңызбен шабуылдайсыз. Бірақ айырбастардан кейін уәзірлер де ерте кетуі мүмкін.',
              },
            },
          ],
          wrong: [
            {
              san: 'Bb5',
              text: {
                en: 'Another good-looking pin with a hole in it: Qa5+ attacks the bishop with check, and after Nc3 the knight takes there. A pawn is lost.',
                ru: 'Красивая связка с дырой: Фa5+ нападает на слона с шахом, а после Кc3 конь там берёт. Пешка потеряна.',
                kk: 'Әдемі, бірақ осал байлам: Фa5+ пілге шахпен шабуылдайды, Кc3 жүрісінен кейін ат сонда алады. Бір сарбаз жоғалады.',
              },
            },
          ],
        },
        {
          san: 'e6',
          text: {
            en: 'The knight has a firm support, and Black pays for it with the bishop on c8: the way out is shut for a long time.',
            ru: 'У коня появилась прочная опора, а платит за неё слон c8: выход ему закрыт надолго.',
            kk: 'Атқа мықты тірек пайда болды, оның құнын c8 пілі төлейді: шығатын жолы ұзаққа жабылды.',
          },
          arrows: [['e6', 'd5']],
          squares: ['c8'],
        },
        {
          san: 'O-O',
          lead: {
            en: 'The pawns on d6 and e5 may be exchanged at any time. Who should not stand on the e-file then?',
            ru: 'Пешки d6 и e5 могут разменяться в любой момент. Кому тогда не место на вертикали e?',
            kk: 'd6 мен e5 сарбаздары кез келген сәтте айырбасталуы мүмкін. Сонда e тік жолында кім тұрмауы керек?',
          },
          text: {
            en: 'When the e-file opens, a rook of yours will stand there and not your king. Black still needs two moves to do the same.',
            ru: 'Когда вертикаль e вскроется, на ней будет ваша ладья, а не король. Чёрным до этого ещё два хода.',
            kk: 'e тік жолы ашылғанда онда патша емес, тураңыз тұрады. Қараларға бұған жету үшін әлі екі жүріс керек.',
          },
          arrows: [['f1', 'e1']],
          squares: ['g1'],
        },
        {
          san: 'Be7',
          text: {
            en: 'From here the bishop sees g5, since no knight stands on f6: your knight and bishop will not get there so easily.',
            ru: 'Отсюда слон видит g5, ведь на f6 нет коня: вашим коню и слону туда так просто не попасть.',
            kk: 'Піл осыдан g5 шаршысын көреді, өйткені f6 шаршысында ат жоқ: ат пен піліңіз ол жерге оңай бара алмайды.',
          },
          arrows: [
            ['e7', 'g5'],
            ['e8', 'g8'],
          ],
          squares: ['g5'],
        },
        {
          san: 'Qe2',
          lead: {
            en: 'Find a place for the queen from which she holds the advanced pawn and can go on towards the black king.',
            ru: 'Найдите ферзю место, откуда он держит передовую пешку и может пойти дальше, к чёрному королю.',
            kk: 'Уәзірге алға шыққан сарбазды ұстайтын және әрі қарай қара патшаға бара алатын орын табыңыз.',
          },
          text: {
            en: 'The queen guards e5 and has the next stop in sight: from e4 she looks at h7. On d1 she would have watched the attack from far away.',
            ru: 'Ферзь держит e5 и уже видит следующую остановку: с e4 он смотрит на h7. На d1 он наблюдал бы за атакой издалека.',
            kk: 'Уәзір e5 сарбазын ұстап тұр және келесі аялдамасын көріп отыр: e4 шаршысынан ол h7 сарбазына қарайды. d1 шаршысында шабуылды алыстан бақылап қалар еді.',
          },
          arrows: [
            ['e2', 'e4'],
            ['e2', 'e5'],
          ],
          squares: ['e4', 'e5'],
          also: [
            {
              san: 'Re1',
              text: {
                en: 'The rook does the same work on e5. The queen goes first here because she has a second aim, the square e4.',
                ru: 'Ладья так же защищает e5. Ферзь идёт первым, потому что у него есть и вторая цель — поле e4.',
                kk: 'Ақ тура да e5 сарбазын солай қорғайды. Мұнда алдымен уәзір жүреді, өйткені оның екінші мақсаты бар: e4 шаршысы.',
              },
            },
          ],
        },
        {
          san: 'O-O',
          text: {
            en: 'The king castles, but his best defender is missing: a black knight on f6 would guard h7, and your pawn on e5 does not let it in.',
            ru: 'Король рокировался, но без главного защитника: чёрный конь на f6 сторожил бы h7, а ваша пешка e5 его туда не пускает.',
            kk: 'Патша рокировка жасады, бірақ басты қорғаушысы жоқ: f6 шаршысындағы қара ат h7 сарбазын күзетер еді, ал e5 сарбазыңыз оны жібермейді.',
          },
        },
        {
          san: 'Nc3',
          lead: {
            en: 'One of your pieces has had a free square for five moves. Use it, and ask the strongest black piece a question.',
            ru: 'Одну вашу фигуру свободное поле ждёт уже пять ходов. Займите его и задайте вопрос лучшей фигуре чёрных.',
            kk: 'Бір тасыңызды бос шаршы бес жүрістен бері күтіп тұр. Соны алып, қаралардың ең жақсы тасына сұрақ қойыңыз.',
          },
          text: {
            en: 'The knight comes out against its rival on d5. If Black exchanges, the b-pawn takes back and gives d4 a new support.',
            ru: 'Конь выходит против своего соперника на d5. Разменяют чёрные — возьмёт пешка b и даст d4 новую опору.',
            kk: 'Ат d5 шаршысындағы қарсыласына қарсы шықты. Қаралар айырбастаса, b сарбазы қайтарып алып, d4 сарбазына жаңа тірек болады.',
          },
          arrows: [
            ['c3', 'd5'],
            ['b2', 'c3'],
          ],
          squares: ['d5'],
          also: [
            {
              san: 'Rd1',
              text: {
                en: 'The rook supports d4 from behind, which is always useful. But the knight has waited longer, so it goes first here.',
                ru: 'Ладья подпирает d4 сзади, это пригодится всегда. Но конь ждал дольше, и здесь первый он.',
                kk: 'Тураңыз d4 сарбазын артынан қолдайды, бұл әрқашан пайдалы. Бірақ ат ұзағырақ күтті, сондықтан мұнда алдымен сол шығады.',
              },
            },
          ],
        },
      ],
      end: {
        text: {
          en: 'Black stands solidly, but you have more room near the king. When pawns and knights have been exchanged, put the bishop on d3 and the queen on e4: together they threaten mate on h7. Black will answer g6, and then your other bishop goes to h6, where no pawn can chase it.',
          ru: 'Чёрные стоят прочно, но рядом с их королём места больше у вас. Когда разменяются пешки и кони, ставьте слона на d3, а ферзя на e4: вдвоём они грозят матом на h7. Чёрные ответят g6, и тогда второй слон пойдёт на h6, откуда его не прогонит ни одна пешка.',
          kk: 'Қаралар мықты тұр, бірақ олардың патшасының маңында орын сізде көбірек. Сарбаздар мен аттар айырбасталғанда пілді d3 шаршысына, уәзірді e4 шаршысына қойыңыз: екеуі h7 шаршысында мат қаупін төндіреді. Қаралар g6 деп жауап береді, сонда екінші піл h6 шаршысына барады: оны ол жерден бірде-бір сарбаз қуа алмайды.',
        },
        arrows: [
          ['c4', 'd3'],
          ['e2', 'e4'],
          ['e4', 'h7'],
          ['c1', 'h6'],
        ],
        squares: ['h7'],
      },
    },
  ],
  summary: {
    en: 'Two pawns side by side in the centre, and one plan against every Sicilian.',
    ru: 'Две пешки рядом в центре и один план против любой сицилианской.',
    kk: 'Орталықта қатар тұрған екі сарбаз және кез келген Сицилия қорғанысына қарсы бір жоспар.',
  },
};
