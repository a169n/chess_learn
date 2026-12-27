import type { Opening } from '../schema';

// The Advance Variation (3. e5) for White, against the French.
//
// Its lines: the chain when Black exchanges on d4 and develops; the sacrifice on h7 when Black
// castles into it; the queen on b6 against d4, first with the pawn offered as it should be, then
// with the pawn taken too soon, which loses the queen; and 3... f6 at once. Bd3 is the bishop's
// square in every one of them.
export const opening: Opening = {
  id: 'french-advance',
  idea: [
    {
      text: {
        en: 'Your pawn on e5 takes f6 from the knight, its best square and the usual guard of a castled king. Black will feel that for the whole game.',
        ru: 'Пешка e5 отняла у коня f6 — его лучшее поле и обычный пост у своего короля. Чёрные будут чувствовать это всю партию.',
        kk: 'e5 сарбазы аттан f6 шаршысын тартып алды: бұл — оның ең жақсы орны, патшаны күзететін жері. Қаралар мұны бүкіл партия бойы сезінеді.',
      },
      arrows: [
        ['e5', 'f6'],
        ['e5', 'd6'],
      ],
      squares: ['f6', 'd6'],
    },
    {
      text: {
        en: 'A chain is attacked at its foot, and yours stands on d4. Black hits it with c5, and you hold it with c3. While d4 lives, e5 lives too.',
        ru: 'Цепь бьют в основание, а у вашей оно на d4. Чёрные нападают на него ходом c5, вы держите ходом c3. Пока жива d4, жива и e5.',
        kk: 'Сарбаздар тізбегін түбінен соғады, ал сіздің тізбегіңіздің түбі — d4. Қаралар оған c5 жүрісімен соққы береді, сіз c3 жүрісімен ұстайсыз. d4 тұрса, e5 сарбазы да тұрады.',
      },
      arrows: [
        ['c7', 'c5'],
        ['c2', 'c3'],
        ['c3', 'd4'],
      ],
      squares: ['d4'],
    },
    {
      text: {
        en: 'Look at the bishop on c8: its own pawns on e6 and d5 stand on the light squares and shut it in. In many games it is Black’s worst piece.',
        ru: 'Посмотрите на слона c8: собственные пешки e6 и d5 стоят на белых полях и запирают его. Во многих партиях это худшая фигура чёрных.',
        kk: 'c8 піліне қараңыз: өзінің e6 мен d5 сарбаздары ақ шаршыларда тұрып, оны қамап қойған. Көп партияда бұл — қаралардың ең нашар тасы.',
      },
      arrows: [['c8', 'e6']],
      squares: ['c8', 'e6', 'd5'],
    },
    {
      text: {
        en: 'Your pieces look to the right: the bishop goes to d3 and sees h7, the queen can reach g4 and g7. If the black bishop leaves f8, for b4 for example, g7 has no guard.',
        ru: 'Ваши фигуры смотрят вправо: слон с d3 видит h7, ферзь с g4 — g7. Если чёрный слон уйдёт с f8, скажем на b4, пешку g7 никто не защищает.',
        kk: 'Тастарыңыз оң жаққа қарайды: піл d3 шаршысынан h7 сарбазын, уәзір g4 шаршысынан g7 сарбазын көреді. Қара піл f8 шаршысынан, мысалы, b4 шаршысына кетсе, g7 қорғаусыз қалады.',
      },
      arrows: [
        ['f1', 'd3'],
        ['d1', 'g4'],
      ],
      squares: ['g7', 'h7'],
    },
  ],
  plans: {
    white: {
      at: {
        line: 'main',
        move: '9. O-O',
      },
      text: {
        en: 'Play on the king’s side, where e5 gives you room. One simple arrangement: the bishop goes back to c2, the queen stands before it on d3, and both look at h7. A knight that could defend from f6 is not there. Keep a guard on d4 all the time.',
        ru: 'Играйте на королевском фланге: там e5 даёт вам место. Простая расстановка: слон отходит на c2, ферзь встаёт перед ним на d3, и оба смотрят на h7. Коня, который защитил бы с f6, у чёрных нет. И всё время держите d4 под защитой.',
        kk: 'Патша қанатында ойнаңыз: e5 сарбазы сол жақта орын береді. Қарапайым орналасу: піл c2 шаршысына шегінеді, уәзір оның алдына, d3 шаршысына тұрады да, екеуі h7 сарбазына қарайды. f6 шаршысынан қорғайтын ат қараларда жоқ. d4 сарбазын үнемі қорғап жүріңіз.',
      },
      arrows: [
        ['d3', 'c2'],
        ['d1', 'd3'],
        ['d3', 'h7'],
      ],
      squares: ['h7'],
    },
    black: {
      at: {
        line: 'main',
        move: '9. O-O',
      },
      text: {
        en: 'Black wants to pull the chain down. From below: a knight on f5 and a queen on b6 go for d4. From above: the pawn strikes at e5 with f6 and opens a file for the rook. The bishop on c8 comes out by d7, if at all.',
        ru: 'Чёрные хотят развалить цепь. Снизу — конь с f5 и ферзь с b6 возьмутся за d4. Сверху — пешка бьёт по e5 ходом f6 и открывает вертикаль ладье. Слон c8 выходит через d7, если вообще выходит.',
        kk: 'Қаралар тізбекті құлатқысы келеді. Төменнен: f5 шаршысындағы ат пен b6 шаршысындағы уәзір d4 сарбазына жабылады. Жоғарыдан: сарбаз f6 жүрісімен e5 сарбазына соққы беріп, тураға тік жол ашады. c8 пілі d7 арқылы шығады, әйтеуір шықса.',
      },
      arrows: [
        ['f7', 'f6'],
        ['e7', 'f5'],
        ['f5', 'd4'],
      ],
      squares: ['d4', 'e5'],
    },
  },
  lines: [
    {
      id: 'main',
      kind: 'main',
      title: {
        en: 'The chain holds',
        ru: 'Цепь держится',
        kk: 'Тізбек берік тұр',
      },
      about: {
        en: 'Black attacks the foot of the chain with c5, exchanges on d4 and brings the pieces out. This is what most players do who have not studied the opening. You lose nothing, hold d4 with pieces and get ready to play against the black king.',
        ru: 'Чёрные бьют в основание цепи ходом c5, меняются на d4 и выводят фигуры. Так играет большинство тех, кто дебют специально не учил. Вы ничего не теряете, держите d4 фигурами и готовите игру против чёрного короля.',
        kk: 'Қаралар c5 жүрісімен тізбектің түбіне соққы беріп, d4 шаршысында айырбастайды да, тастарын шығарады. Дебютті арнайы үйренбегендердің көбі осылай ойнайды. Сіз ештеңе жоғалтпайсыз: d4 сарбазын тастармен ұстап, қара патшаға қарсы ойынға дайындаласыз.',
      },
      moves: [
        {
          san: 'e4',
          lead: {
            en: 'Begin with the pawn that frees two pieces and may later run one square further.',
            ru: 'Начните с пешки, которая освобождает две фигуры, а потом может шагнуть ещё дальше.',
            kk: 'Екі тасты босататын және кейін тағы бір шаршы алға жүре алатын сарбаздан бастаңыз.',
          },
          text: {
            en: 'The queen may go to g4 or h5 one day, the bishop to d3. Against the French this pawn has another future as well: two moves from now it goes on to e5.',
            ru: 'Ферзь когда-нибудь выйдет на g4 или h5, слон — на d3. А против французской у этой пешки есть и другое будущее: через два хода она пойдёт на e5.',
            kk: 'Уәзір бір күні g4 немесе h5 шаршысына, піл d3 шаршысына шығады. Француз қорғанысына қарсы бұл сарбаздың басқа да болашағы бар: екі жүрістен кейін ол e5 шаршысына барады.',
          },
          arrows: [
            ['e4', 'e5'],
            ['d1', 'g4'],
          ],
        },
        {
          san: 'e6',
          text: {
            en: 'The French Defence. The small step prepares d5, so that a pawn can take back there. It also shuts in the bishop on c8, on the very first move.',
            ru: 'Французская защита. Маленький шаг готовит d5, чтобы там было чем взять. Но он же первым ходом запирает слона c8.',
            kk: 'Француз қорғанысы. Бұл кішкентай қадам d5 жүрісін дайындайды: ол жерде қайтарып алатын сарбаз болады. Бірақ бірінші жүрісте-ақ c8 пілі қамалды.',
          },
          arrows: [
            ['e6', 'd5'],
            ['d7', 'd5'],
          ],
          squares: ['c8'],
        },
        {
          san: 'd4',
          lead: {
            en: 'Black has left the centre to you for one move. Take the other half.',
            ru: 'Чёрные на один ход оставили центр вам. Займите вторую половину.',
            kk: 'Қаралар орталықты бір жүріске сізге қалдырды. Екінші жартысын да алыңыз.',
          },
          text: {
            en: 'Two pawns abreast, and the bishop from c1 has a long diagonal. Only one of the two can be attacked at a time, and Black starts with e4.',
            ru: 'Две пешки в ряд, а у слона c1 длинная диагональ. Напасть сразу можно лишь на одну из них, и чёрные начнут с e4.',
            kk: 'Екі сарбаз қатар тұр, c1 пілінің алдында ұзын диагональ бар. Олардың біріне ғана бірден шабуыл жасауға болады, қаралар e4 сарбазынан бастайды.',
          },
          arrows: [['c1', 'h6']],
          squares: ['d4', 'e4'],
          also: [
            {
              san: 'Nf3',
              text: {
                en: 'a piece comes out first. But the pawn on this square is what makes e5 strong later, so do not wait with it for long.',
                ru: 'Сначала выходит фигура. Но пешка на соседнем поле и делает e5 сильным, так что долго с ней не тяните.',
                kk: 'Алдымен тас шығады. Бірақ e5 жүрісіне күш беретін — d сарбазы, сондықтан оны ұзақ кешіктірмеңіз.',
              },
            },
          ],
          wrong: [
            {
              san: 'Bc4',
              text: {
                en: 'Black has already prepared the answer: d5 attacks the bishop and the pawn on e4 together, and the bishop has to run.',
                ru: 'Ответ у чёрных уже готов: d5 нападает сразу на слона и на пешку e4, и слону приходится бежать.',
                kk: 'Қаралардың жауабы дайын тұр: d5 жүрісі пілге де, e4 сарбазына да бірден шабуылдайды, піл қашуға мәжбүр.',
              },
            },
            {
              san: 'Qh5',
              text: {
                en: 'The usual early raid runs into d5, and f7 is not even weak, for no bishop can look at it past e6. The queen will only be chased.',
                ru: 'Ранний набег упирается в d5, а поле f7 здесь и не слабое: слону мимо e6 на него не посмотреть. Ферзя будут только гонять.',
                kk: 'Ерте шабуыл d5 жүрісіне тіреледі, ал f7 мұнда әлсіз де емес: піл e6 сарбазынан өтіп, оған қарай алмайды. Уәзірді тек қуалай береді.',
              },
            },
          ],
        },
        {
          san: 'd5',
          text: {
            en: 'Black attacks e4 with a pawn that is well backed. You may protect, exchange or go past; each of the three makes a different game.',
            ru: 'Чёрные нападают на e4, и пешка у них хорошо защищена. Можно защитить свою, разменять или пройти мимо: каждый раз выйдет другая игра.',
            kk: 'Қаралар e4 сарбазына шабуыл жасады, олардың сарбазы жақсы қорғалған. Өз сарбазыңызды қорғауға, айырбастауға немесе жанынан өтуге болады: әрқайсысынан басқа ойын шығады.',
          },
          arrows: [['d5', 'e4']],
          squares: ['e4'],
        },
        {
          san: 'e5',
          lead: {
            en: 'Go past the attack and take a good square away from the king’s knight.',
            ru: 'Пройдите мимо и отнимите хорошее поле у королевского коня.',
            kk: 'Шабуылдың жанынан өтіп, патша жағындағы аттан жақсы шаршысын тартып алыңыз.',
          },
          text: {
            en: 'The centre is closed, and the knight from g8 will not see f6 for a long time. From now on both sides know their work: Black attacks the chain, you hold it and play on the right.',
            ru: 'Центр закрыт, и конь g8 ещё долго не увидит поля f6. Теперь каждый знает своё дело: чёрные бьют по цепи, вы её держите и играете справа.',
            kk: 'Орталық жабылды, g8 шаршысындағы ат f6 шаршысын көпке дейін көрмейді. Енді әр жақ өз ісін біледі: қаралар тізбекке соққы береді, сіз оны ұстап, оң жақта ойнайсыз.',
          },
          arrows: [
            ['e5', 'f6'],
            ['d4', 'e5'],
          ],
          squares: ['f6'],
          also: [
            {
              san: 'Nc3',
              text: {
                en: 'The chief alternative: the knight protects e4 and the centre stays open to change. There is more to learn there, because Black can pin it from b4.',
                ru: 'Главный другой путь: конь защищает e4, и центр остаётся подвижным. Но учить там больше: чёрные могут связать коня с b4.',
                kk: 'Басты балама: ат e4 сарбазын қорғайды, орталық өзгеруге дайын күйінде қалады. Бірақ онда үйренетін нәрсе көп: қаралар атты b4 шаршысынан байлай алады.',
              },
            },
            {
              san: 'exd5',
              text: {
                en: 'Simple and safe, and it leads to an even game. But it opens the way for the bishop on c8, the very piece that suffers in this line.',
                ru: 'Просто и надёжно, игра равная. Но так вы открываете дорогу слону c8 — той самой фигуре, которая в этом варианте страдает.',
                kk: 'Қарапайым әрі сенімді, ойын тең. Бірақ бұлай c8 піліне жол ашасыз, ал ол осы нұсқада қиналатын тас еді.',
              },
            },
          ],
          wrong: [
            {
              san: 'Bd3',
              text: {
                en: 'The bishop gets hit at once: Black takes on e4, you take back with it, and a knight comes to f6 with an attack. Here f6 is still free.',
                ru: 'Слон сразу попадает под удар: чёрные берут на e4, вы берёте слоном, и конь выходит на f6 с нападением. Ведь f6 ещё свободно.',
                kk: 'Піл бірден соққыға ұшырайды: қаралар e4 сарбазын алады, сіз пілмен қайтарып аласыз, ат f6 шаршысына шығып, оған шабуылдайды. Ол шаршы әлі бос қой.',
              },
            },
          ],
        },
        {
          san: 'c5',
          text: {
            en: 'The right idea: a chain is attacked at its foot. If d4 falls, the pawn on e5 hangs in the air.',
            ru: 'Верная мысль: цепь бьют в основание. Упадёт d4 — и пешка e5 повиснет в воздухе.',
            kk: 'Дұрыс ой: тізбекті түбінен соғады. d4 құласа, e5 сарбазы ауада қалады.',
          },
          arrows: [['c5', 'd4']],
          squares: ['d4'],
        },
        {
          san: 'c3',
          lead: {
            en: 'The foot of your chain is under attack. Put another pawn under it.',
            ru: 'Основание цепи под ударом. Подставьте под него ещё одну пешку.',
            kk: 'Тізбегіңіздің түбі шабуыл астында. Оның астына тағы бір сарбаз қойыңыз.',
          },
          text: {
            en: 'The chain grows by one link. If Black exchanges on d4, a pawn takes back there and e5 keeps its support. That is worth more than the square you take from your knight.',
            ru: 'Цепь стала на звено длиннее. Разменяют чёрные на d4 — там возьмёт пешка, и у e5 останется опора. Это важнее, чем поле, которое вы отняли у своего коня.',
            kk: 'Тізбек бір буынға ұзарды. Қаралар d4 шаршысында айырбастаса, сарбаз қайтарып алады да, e5 тірегінен айырылмайды. Бұл өз атыңыздан тартып алған шаршыдан маңыздырақ.',
          },
          arrows: [['c3', 'd4']],
          squares: ['d4'],
          wrong: [
            {
              san: 'Nf3',
              text: {
                en: 'You develop, but after the exchange on d4 only a piece can take back. Then e5 has lost its support and becomes a target.',
                ru: 'Развитие хорошее, но после размена на d4 взять может только фигура. Опоры у e5 больше нет, и пешка станет мишенью.',
                kk: 'Тас шықты, бірақ d4 шаршысындағы айырбастан кейін тек ат немесе уәзір қайтарып ала алады. e5 тірегінен айырылып, нысанаға айналады.',
              },
            },
            {
              san: 'dxc5',
              text: {
                en: 'You break your own chain. The bishop takes on c5 and comes out for nothing, and the pawn on e5 is left alone.',
                ru: 'Вы сами ломаете свою цепь. Слон возьмёт на c5 и даром выйдет в игру, а пешка e5 останется одна.',
                kk: 'Тізбегіңізді өзіңіз бұзасыз. Піл c5 шаршысында алып, ойынға тегін қосылады, ал e5 сарбазы жалғыз қалады.',
              },
            },
          ],
        },
        {
          san: 'Nc6',
          text: {
            en: 'The knight looks at both links, d4 and e5. Two attackers on d4 now, and the queen may come to b6 as the third.',
            ru: 'Конь смотрит на оба звена, d4 и e5. На d4 нападают уже двое, а третьим может выйти ферзь на b6.',
            kk: 'Ат тізбектің екі буынына да, d4 пен e5 сарбаздарына қарап тұр. d4 сарбазына екеуі шабуылдап тұр, үшінші болып b6 шаршысына уәзір шығуы мүмкін.',
          },
          arrows: [
            ['c6', 'd4'],
            ['c6', 'e5'],
          ],
        },
        {
          san: 'Nf3',
          lead: {
            en: 'Which developing move guards both pawns of the chain at once?',
            ru: 'Какой развивающий ход защищает сразу обе пешки цепи?',
            kk: 'Қай тасты шығарсаңыз, тізбектің екі сарбазы да бірден қорғалады?',
          },
          text: {
            en: 'One knight holds d4 and e5 together. It stays on this square for a long time, so do not let it be exchanged without a reason.',
            ru: 'Один конь держит и d4, и e5. На этом поле он простоит долго, поэтому без причины его не отдавайте.',
            kk: 'Бір ат d4 пен e5 сарбаздарын бірге ұстап тұр. Ол бұл шаршыда ұзақ тұрады, сондықтан себепсіз айырбастатпаңыз.',
          },
          arrows: [
            ['f3', 'd4'],
            ['f3', 'e5'],
          ],
          wrong: [
            {
              san: 'dxc5',
              text: {
                en: 'A pawn won and a better one lost: with d4 gone, the knight takes on e5.',
                ru: 'Одну пешку выиграли, другую, получше, потеряли: без d4 конь просто берёт на e5.',
                kk: 'Бір сарбаз ұтып, одан жақсысынан айырыласыз: d4 кеткен соң ат e5 сарбазын ала салады.',
              },
            },
            {
              san: 'Bd3',
              text: {
                en: 'A good square, but too early: the bishop stands between your queen and d4. Black exchanges there, and the knight picks up the pawn.',
                ru: 'Поле хорошее, но рано: слон встал между вашим ферзём и d4. Чёрные разменяются там, и конь заберёт пешку.',
                kk: 'Шаршы жақсы, бірақ ерте: піл уәзіріңіз бен d4 сарбазының арасына тұрып қалды. Қаралар сонда айырбастап, сарбазды атпен алады.',
              },
            },
          ],
        },
        {
          san: 'cxd4',
          text: {
            en: 'Black exchanges early. That takes the tension off d4 and gives your knight the square c3, so it helps you a little.',
            ru: 'Чёрные меняются рано. Напряжение на d4 спало, а ваш конь получит поле c3: немного вам помогли.',
            kk: 'Қаралар ерте айырбастады. d4 шаршысындағы шиеленіс басылды, атыңыз c3 шаршысын алады: сізге сәл көмектесті.',
          },
          arrows: [['d4', 'c3']],
        },
        {
          san: 'cxd4',
          lead: {
            en: 'Repair the chain: what should stand on the empty link?',
            ru: 'Почините цепь: чем закрыть пустое звено?',
            kk: 'Тізбекті жөндеңіз: бос қалған буынға не тұруы керек?',
          },
          text: {
            en: 'The chain is whole again, and the knight on b1 has got its square back. The pawn on d4 has no pawn behind it now: that work falls to your pieces.',
            ru: 'Цепь снова цела, а конь b1 вернул себе поле. Сзади у d4 пешек больше нет: теперь эта работа для фигур.',
            kk: 'Тізбек қайтадан бүтін, b1 шаршысындағы ат та өз орнын алды. Енді d4 сарбазының артында сарбаз жоқ: оны қорғау — басқа тастардың ісі.',
          },
          arrows: [
            ['d4', 'e5'],
            ['b1', 'c3'],
          ],
          squares: ['c3'],
          wrong: [
            {
              san: 'Nxd4',
              text: {
                en: 'The knight leaves the pawn on e5 without a guard, and the black knight takes it.',
                ru: 'Конь бросил пешку e5 без защиты, и чёрный конь её берёт.',
                kk: 'Ат e5 сарбазын қорғаусыз қалдырды, оны қара ат алады.',
              },
            },
          ],
        },
        {
          san: 'Bb4+',
          text: {
            en: 'A check that brings the bishop out past its pawns. But the bishop was the guard of g7, and it will miss that work when your pieces come nearer.',
            ru: 'Шах, и слон вышел за свои пешки. Но он сторожил g7, и когда ваши фигуры подойдут ближе, его там будет не хватать.',
            kk: 'Шах, әрі піл сарбаздарының сыртына шықты. Бірақ ол g7 сарбазын күзететін еді: тастарыңыз жақындағанда ол жерде жетіспейді.',
          },
          arrows: [['b4', 'e1']],
          squares: ['g7'],
        },
        {
          san: 'Nc3',
          lead: {
            en: 'Answer the check with the piece whose square has just become free.',
            ru: 'Закройтесь фигурой, чьё поле только что освободилось.',
            kk: 'Шахтан шаршысы жаңа ғана босаған таспен жабылыңыз.',
          },
          text: {
            en: 'The knight covers the king and stands on its best square. It is pinned for the moment; castling will free it.',
            ru: 'Конь закрыл короля и встал на лучшее поле. Пока он связан; рокировка его освободит.',
            kk: 'Ат патшаны жауып, ең жақсы шаршысына тұрды. Әзірге ол байланған, рокировка оны босатады.',
          },
          arrows: [['c3', 'd5']],
          squares: ['c3'],
          also: [
            {
              san: 'Nbd2',
              text: {
                en: 'Solid, and nothing can be spoilt on c3. But from here the knight looks at neither d5 nor b5.',
                ru: 'Крепко, и на c3 ничего не испортят. Но отсюда конь не смотрит ни на d5, ни на b5.',
                kk: 'Мықты, c3 шаршысында ештеңе бүлінбейді. Бірақ бұл жерден ат d5 шаршысына да, b5 шаршысына да қарамайды.',
              },
            },
          ],
          wrong: [
            {
              san: 'Bd2',
              text: {
                en: 'Not a disaster, but the bishops are exchanged, and yours was the better one: it moves on the dark squares that the black pawns have left open.',
                ru: 'Не беда, но слонов разменяют, а ваш был лучше: он ходит по чёрным полям, которые пешки чёрных оставили открытыми.',
                kk: 'Апат емес, бірақ пілдер айырбасталады, ал сіздікі жақсырақ еді: ол қара сарбаздар ашық қалдырған қара шаршылармен жүреді.',
              },
            },
          ],
        },
        {
          san: 'Nge7',
          text: {
            en: 'With f6 closed the knight has to take the side entrance. From e7 it can go to f5 and attack d4, or to g6 against e5.',
            ru: 'Поле f6 закрыто, и коню пришлось идти через чёрный ход. С e7 он может пойти на f5, против d4, или на g6, против e5.',
            kk: 'f6 шаршысы жабық, ат бүйір есіктен шығуға мәжбүр болды. e7 шаршысынан ол f5 шаршысына барып, d4 сарбазына немесе g6 шаршысына барып, e5 сарбазына шабуылдай алады.',
          },
          arrows: [['e7', 'f5']],
          squares: ['e7', 'f6'],
        },
        {
          san: 'Bd3',
          lead: {
            en: 'Which square gives your bishop a view of the place where the black king will probably live?',
            ru: 'С какого поля слон увидит место, где, скорее всего, поселится чёрный король?',
            kk: 'Қай шаршыдан піл қара патша барып орналасатын жерді көреді?',
          },
          text: {
            en: 'The bishop looks at h7 and also keeps watch over f5, where the knight would like to go. If Black castles now without thinking, there is a sacrifice on h7: the next line shows it.',
            ru: 'Слон смотрит на h7 и заодно следит за f5, куда хочет конь. Если чёрные рокируются не подумав, на h7 есть жертва: её показывает следующий вариант.',
            kk: 'Піл h7 сарбазына қарайды, ат барғысы келетін f5 шаршысын да бақылайды. Қаралар ойланбай рокировка жасаса, h7 шаршысында құрбан ету бар: оны келесі нұсқа көрсетеді.',
          },
          arrows: [
            ['d3', 'h7'],
            ['d3', 'f5'],
          ],
          squares: ['h7'],
          also: [
            {
              san: 'Be2',
              text: {
                en: 'Sound, and the king can castle. But behind the queen’s back the bishop threatens nothing, and Black castles without a care.',
                ru: 'Надёжно, и можно рокироваться. Но оттуда слон ничем не грозит, и чёрные спокойно рокируются тоже.',
                kk: 'Сенімді, рокировка жасауға болады. Бірақ піл ол жерден ешкімге қауіп төндірмейді, қаралар да алаңсыз рокировка жасайды.',
              },
            },
          ],
          wrong: [
            {
              san: 'Bg5',
              text: {
                en: 'Nothing is pinned here that matters, and h6 asks the bishop at once. It has to go back, and you have lost a move.',
                ru: 'Связывать здесь по-настоящему некого, а ход h6 сразу спросит слона, чего он хочет. Он отойдёт, и ход потерян.',
                kk: 'Бұл жерде байлайтын маңызды тас жоқ, ал h6 жүрісі пілден бірден сұрайды. Ол шегінеді, бір жүріс жоғалады.',
              },
            },
          ],
        },
        {
          san: 'h6',
          text: {
            en: 'A careful player: neither knight nor bishop gets to g5 now, and castling is safe from the blow on h7. It costs a move and loosens the squares around the king a little.',
            ru: 'Осторожный соперник: на g5 теперь не попасть ни коню, ни слону, и рокировка уже не проигрывает из-за удара на h7. Цена — ход и чуть ослабленные поля у короля.',
            kk: 'Сақ қарсылас: енді g5 шаршысына ат та, піл де бара алмайды, h7 шаршысындағы соққы рокировкаға қауіп емес. Есесіне бір жүріс кетті, патша маңындағы шаршылар сәл әлсіреді.',
          },
          arrows: [['h6', 'g5']],
          squares: ['g5', 'h7'],
        },
        {
          san: 'O-O',
          lead: {
            en: 'Your knight on c3 is pinned. Solve that and bring a rook into play with one move.',
            ru: 'Конь c3 связан. Решите это и введите в игру ладью одним ходом.',
            kk: 'c3 шаршысындағы ат байланған. Мұны шешіп, тураны да бір жүріспен ойынға қосыңыз.',
          },
          text: {
            en: 'The pin is gone, and with it Black’s only threat: if the bishop takes on c3 now, it is no longer check. The rook will find work on e1, behind the pawn on e5.',
            ru: 'Связки больше нет, а с ней и единственной угрозы чёрных: возьмёт слон на c3 — это уже не шах. Ладье найдётся дело на e1, за пешкой e5.',
            kk: 'Байлам жойылды, онымен бірге қаралардың жалғыз қаупі де кетті: піл c3 шаршысында алса, енді шах болмайды. Тураға e1 шаршысында, e5 сарбазының артында іс табылады.',
          },
          arrows: [
            ['g1', 'h1'],
            ['f1', 'e1'],
          ],
          squares: ['c3'],
          wrong: [
            {
              san: 'a3',
              text: {
                en: 'First the king: now Bxc3 comes with check, Black gains a move by it, and your king still stands in the middle.',
                ru: 'Сначала король: сейчас взятие на c3 — это шах, чёрные выигрывают на нём ход, а ваш король всё ещё в центре.',
                kk: 'Алдымен патша: қазір c3 шаршысында алу шахпен болады, қаралар бір жүріс ұтады, ал патшаңыз әлі ортада тұр.',
              },
            },
          ],
        },
        {
          san: 'O-O',
          text: {
            en: 'Black is developed, all but the bishop on c8. The next thing you may expect is f6, a blow at the upper end of the chain.',
            ru: 'Чёрные развились — все, кроме слона c8. Дальше ждите хода f6, удара по верхнему концу цепи.',
            kk: 'Қаралар тастарын шығарды, тек c8 пілі қалды. Енді f6 жүрісін, тізбектің жоғарғы ұшына соққыны күтіңіз.',
          },
          arrows: [['f7', 'f6']],
          squares: ['g8'],
        },
        {
          san: 'a3',
          lead: {
            en: 'A black bishop stands on your side of the board. Ask it whether it wants to stay.',
            ru: 'На вашей половине доски стоит чёрный слон. Спросите его, останется ли он.',
            kk: 'Тақтаның сіз жағында қара піл тұр. Одан қала ма, кете ме, соны сұраңыз.',
          },
          text: {
            en: 'If the bishop takes the knight, your b-pawn takes back and gives d4 the support it was missing. If it goes to a5, b4 drives it on. Either way you gain something.',
            ru: 'Возьмёт слон коня — пешка b возьмёт в ответ и даст d4 недостающую опору. Отойдёт на a5 — ход b4 прогонит его дальше. Вы выигрываете в обоих случаях.',
            kk: 'Піл атты алса, b сарбазы қайтарып алып, d4 сарбазына жетпей тұрған тіректі береді. a5 шаршысына шегінсе, b4 жүрісі оны әрі қуады. Екі жағдайда да ұтасыз.',
          },
          arrows: [
            ['a3', 'b4'],
            ['b2', 'c3'],
          ],
          squares: ['b4'],
          also: [
            {
              san: 'Re1',
              text: {
                en: 'The rook stands behind e5 before Black attacks it with f6. Asking the bishop first only settles one question more.',
                ru: 'Ладья встала за e5 раньше, чем чёрные ударят ходом f6. Но если сначала спросить слона, одним вопросом станет меньше.',
                kk: 'Қаралар f6 жүрісімен соққанша тура e5 сарбазының артына тұрды. Бірақ алдымен пілден сұрасаңыз, бір мәселе азаяды.',
              },
            },
            {
              san: 'Bc2',
              text: {
                en: 'The bishop makes room for the queen on d3 and will stand behind her: exactly your plan. Only the question to the black bishop can come first.',
                ru: 'Слон уступает ферзю поле d3 и встаёт за ним: ровно ваш план. Только сначала можно задать вопрос чёрному слону.',
                kk: 'Піл уәзірге d3 шаршысын босатып, оның артына тұрады: жоспарыңыз дәл осы. Тек алдымен қара пілден сұрап алуға болады.',
              },
            },
          ],
          wrong: [
            {
              san: 'Bxh6',
              text: {
                en: 'Two pawns for a bishop, and no second piece is near: a knight cannot come to g5, and Black covers the king with a knight on g6.',
                ru: 'Две пешки за слона, а подмоги рядом нет: конь на g5 не попадёт, и чёрные закроют короля конём с g6.',
                kk: 'Піл үшін екі сарбаз, ал көмекке келетін тас жоқ: ат g5 шаршысына бара алмайды, қаралар патшасын g6 шаршысындағы атпен жабады.',
              },
            },
          ],
        },
      ],
      end: {
        text: {
          en: 'You have more room, and the black king has no knight on f6. Put the bishop on c2 and the queen on d3 in front of it: then mate on h7 is threatened. A rook goes to e1 to support e5 when f6 comes. If the knight reaches f5 and attacks d4, exchange it with your bishop or add a guard.',
          ru: 'У вас больше места, а у чёрного короля нет коня на f6. Слона на c2, ферзя перед ним на d3 — и грозит мат на h7. Ладью на e1, чтобы поддержать e5, когда последует f6. Если конь придёт на f5 и нападёт на d4, разменяйте его слоном или добавьте защитника.',
          kk: 'Орын сізде көбірек, қара патшаның f6 шаршысында аты жоқ. Пілді c2 шаршысына, уәзірді оның алдына, d3 шаршысына қойыңыз: сонда h7 шаршысында мат қаупі туады. f6 жүрісі болса, e5 сарбазын қолдау үшін тураны e1 шаршысына апарыңыз. Ат f5 шаршысынан d4 сарбазына шабуылдаса, оны пілмен айырбастаңыз не қорғаушы қосыңыз.',
        },
        arrows: [
          ['d3', 'c2'],
          ['d1', 'd3'],
          ['d3', 'h7'],
          ['f1', 'e1'],
        ],
        squares: ['h7'],
      },
    },
    {
      id: 'sacrifice-on-h7',
      kind: 'trap',
      title: {
        en: 'Castling into the sacrifice on h7',
        ru: 'Рокировка под удар на h7',
        kk: 'Соққы астына жасалған рокировка',
      },
      about: {
        en: 'Black castles one move too soon. The pawn on e5 keeps every knight from f6, the bishop looks at h7, and your knight can jump to g5: these three things together make the most famous sacrifice in chess work. Learn how it looks, and you will meet it in other openings too.',
        ru: 'Чёрные рокируются на ход раньше, чем можно. Пешка e5 не пускает коня на f6, слон смотрит на h7, а ваш конь может прыгнуть на g5: втроём они и делают возможной самую знаменитую жертву в шахматах. Запомните картину — она встретится и в других дебютах.',
        kk: 'Қаралар бір жүріс ерте рокировка жасайды. e5 сарбазы атты f6 шаршысына жібермейді, піл h7 сарбазына қарап тұр, атыңыз g5 шаршысына секіре алады: шахматтағы ең атақты құрбан ету осы үшеуінің арқасында мүмкін болады. Көрінісін есте сақтаңыз: ол басқа дебюттерде де кездеседі.',
      },
      from: {
        line: 'main',
        move: '8. Bd3',
      },
      moves: [
        {
          san: 'O-O',
          mistake: true,
          text: {
            en: 'The most natural move in the world, and here it is a mistake. h7 has only the king to guard it, no knight can come to f6, and g5 is open for yours.',
            ru: 'Самый естественный ход на свете, а здесь — ошибка. Пешку h7 защищает один король, коню на f6 не попасть, а поле g5 для вашего открыто.',
            kk: 'Дүниедегі ең табиғи жүріс, ал мұнда ол — қате. h7 сарбазын жалғыз патша қорғайды, қара ат f6 шаршысына келе алмайды, ал g5 шаршысы атыңызға ашық.',
          },
          arrows: [['d3', 'h7']],
          squares: ['h7', 'g5', 'f6'],
        },
        {
          san: 'Bxh7+',
          offer: true,
          lead: {
            en: 'Three of your pieces can reach the black king within three moves. How do you pull him out?',
            ru: 'Три ваши фигуры за три хода доберутся до чёрного короля. Чем его выманить?',
            kk: 'Үш тасыңыз үш жүрісте қара патшаға жетеді. Оны немен сыртқа шығарасыз?',
          },
          text: {
            en: 'You give the bishop for a pawn to open the king’s door. Knight and queen follow with checks, and the pieces that should help him are all on the other side.',
            ru: 'Вы отдаёте слона за пешку, чтобы открыть дверь к королю. Конь и ферзь войдут следом с шахами, а все его защитники — на другой стороне.',
            kk: 'Патшаның есігін ашу үшін бір сарбазға піл бересіз. Артынан ат пен уәзір шахпен кіреді, ал оған көмектесетін тастардың бәрі басқа жақта.',
          },
          arrows: [
            ['h7', 'g8'],
            ['f3', 'g5'],
            ['d1', 'h5'],
          ],
          squares: ['h7'],
          wrong: [
            {
              san: 'O-O',
              text: {
                en: 'Not bad in itself, but the moment is gone: after h6 or f6 the black king is safe, and such a chance does not come twice.',
                ru: 'Сам по себе ход неплох, но момент упущен: после h6 или f6 чёрный король в безопасности, а такой случай дважды не приходит.',
                kk: 'Жүрістің өзі жаман емес, бірақ сәт өтіп кетті: h6 немесе f6 жүрісінен кейін қара патша қауіпсіз, мұндай мүмкіндік екі рет келмейді.',
              },
            },
            {
              san: 'Ng5',
              text: {
                en: 'The right pieces in the wrong order: h6 sends the knight away, and the king has not left his house.',
                ru: 'Фигуры те, порядок не тот: h6 прогонит коня, а король так и не вышел из дома.',
                kk: 'Тастар дұрыс, реті теріс: h6 жүрісі атты қуады, ал патша үйінен шыққан жоқ.',
              },
            },
          ],
        },
        {
          san: 'Kxh7',
          text: {
            en: 'The king takes. If he goes to h8 instead, he is a pawn down and just as badly placed.',
            ru: 'Король берёт. Уйти на h8 не лучше: пешки уже нет, и стоит он там ничуть не безопаснее.',
            kk: 'Патша алды. h8 шаршысына кетсе де жақсы болмайды: сарбаз жоқ, ол жерде де қауіпті.',
          },
          arrows: [['f3', 'g5']],
          squares: ['h7'],
        },
        {
          san: 'Ng5+',
          lead: {
            en: 'Keep the king in the open: which piece gives check and makes way for the queen?',
            ru: 'Не дайте королю спрятаться. Какая фигура даст шах и освободит дорогу ферзю?',
            kk: 'Патшаны жасырындырмаңыз. Қай тас шах беріп, уәзірге жол ашады?',
          },
          text: {
            en: 'The knight gives check and opens the way from d1 to h5. If the king goes forward to g6, continue with h4 and the threat of h5+. If he goes back, the queen comes at once.',
            ru: 'Конь даёт шах и открывает ферзю путь с d1 на h5. Пойдёт король вперёд, на g6, — играйте h4 с угрозой h5+. Отступит — сразу выходит ферзь.',
            kk: 'Ат шах беріп, уәзірге d1 шаршысынан h5 шаршысына жол ашты. Патша алға, g6 шаршысына шықса, h4 ойнап, h5+ қаупін төндіріңіз. Шегінсе, уәзір бірден шығады.',
          },
          arrows: [
            ['g5', 'h7'],
            ['d1', 'h5'],
            ['g5', 'f7'],
          ],
          wrong: [
            {
              san: 'Qd3+',
              text: {
                en: 'The check looks good, but the king steps back to h8 and has time: a knight goes to f5 and covers everything.',
                ru: 'Шах красивый, но король отойдёт на h8 и получит передышку: конь пойдёт на f5 и всё закроет.',
                kk: 'Шах әдемі, бірақ патша h8 шаршысына шегініп, дем алады: ат f5 шаршысына барып, бәрін жабады.',
              },
            },
          ],
        },
        {
          san: 'Kg8',
          mistake: true,
          text: {
            en: 'Back home, where it feels safest, and that is a mistake: the pawn on h7 was the wall of this house, and it is gone. On g6 the king would have held out longer.',
            ru: 'Домой, где как будто спокойнее, и это ошибка: пешка h7 была стеной этого дома, а её больше нет. На g6 король продержался бы дольше.',
            kk: 'Үйіне қайтты, ол жерде тынышырақ сияқты, бірақ бұл — қате: h7 сарбазы осы үйдің қабырғасы еді, енді ол жоқ. g6 шаршысында патша ұзағырақ шыдар еді.',
          },
        },
        {
          san: 'Qh5',
          lead: {
            en: 'Bring the strongest piece. It should threaten mate next to the king.',
            ru: 'Подведите сильнейшую фигуру так, чтобы рядом с королём грозил мат.',
            kk: 'Ең күшті тасты патшаның жанында мат қаупі туатындай етіп әкеліңіз.',
          },
          text: {
            en: 'Mate on h7 is threatened, and no black piece can cover that square. The king can only try to run by f8, so a rook has to make room for him.',
            ru: 'Грозит мат на h7, и прикрыть это поле нечем. Королю остаётся бежать через f8, а для этого ладья должна уступить место.',
            kk: 'h7 шаршысында мат қаупі бар, ал ол шаршыны жабатын тас жоқ. Патшаға f8 арқылы қашу ғана қалды, ол үшін тура орын босатуы керек.',
          },
          arrows: [
            ['h5', 'h7'],
            ['g5', 'h7'],
            ['h5', 'f7'],
          ],
          squares: ['h7'],
          wrong: [
            {
              san: 'Qg4',
              text: {
                en: 'From here the queen threatens nothing yet, and Black gets time for f6: the pawn chases the knight and gives the king air.',
                ru: 'Отсюда ферзь пока ничем не грозит, и чёрные успевают сыграть f6: пешка гонит коня и даёт королю воздух.',
                kk: 'Уәзір бұл жерден әзірге қауіп төндірмейді, қаралар f6 ойнап үлгереді: сарбаз атты қуып, патшаға ауа береді.',
              },
            },
          ],
        },
        {
          san: 'Re8',
          text: {
            en: 'The rook opens f8 for the king. It is the only way to live a little longer.',
            ru: 'Ладья освобождает королю f8. Иначе мат сразу.',
            kk: 'Қара тура патшаға f8 шаршысын босатты. Әйтпесе бірден мат болады.',
          },
          arrows: [['g8', 'f8']],
          squares: ['f8'],
        },
        {
          san: 'Qh7+',
          lead: {
            en: 'Drive the king the way you want him to go. Start with the check next to him.',
            ru: 'Гоните короля туда, куда вам нужно. Начните с шаха вплотную.',
            kk: 'Патшаны өзіңізге керек жаққа қуыңыз. Дәл қасынан берілетін шахтан бастаңыз.',
          },
          text: {
            en: 'The king must go to f8, and every following move is a check: queen to h8, knight to h7, bishop to g5. He never gets a quiet moment to bring help.',
            ru: 'Королю одна дорога, на f8, и дальше каждый ход — шах: ферзь на h8, конь на h7, слон на g5. Позвать на помощь он не успеет.',
            kk: 'Патшаға бір ғана жол бар: f8 шаршысы. Әрі қарай әр жүріс — шах: уәзір h8, ат h7, піл g5 шаршысына барады. Көмек шақыруға уақыты болмайды.',
          },
          arrows: [
            ['h7', 'g8'],
            ['h7', 'h8'],
            ['g5', 'h7'],
          ],
          squares: ['f8'],
          wrong: [
            {
              san: 'Qxf7+',
              text: {
                en: 'A pawn with check, but the king slips into the corner on h8 and gets a rest. The check on the next square drives him out into the middle.',
                ru: 'Пешка с шахом, но король юркнет в угол, на h8, и отдышится. А шах с соседнего поля выгоняет его на середину доски.',
                kk: 'Сарбазды шахпен аласыз, бірақ патша бұрышқа, h8 шаршысына тығылып, дем алады. Ал көрші шаршыдан берілген шах оны тақтаның ортасына қуады.',
              },
            },
          ],
        },
      ],
      end: {
        text: {
          en: 'Remember the order: Kf8, Qh8+, a knight steps in on g8, Nh7+ drives the king to e7, and the bishop checks from g5. Every black piece is in the way of another one, and Black loses far more than the bishop you gave. In other games look for the same three signs: no knight on f6, a bishop on d3, a free jump to g5.',
          ru: 'Запомните порядок: Крf8, Фh8+, конь закрывается на g8, Кh7+ гонит короля на e7, и слон даёт шах с g5. Чёрные фигуры мешают друг другу и теряют куда больше отданного слона. В других партиях ищите те же три признака: нет коня на f6, ваш слон на d3, свободен прыжок на g5.',
          kk: 'Ретін есте сақтаңыз: Крf8, Фh8+, ат g8 шаршысында жабады, Кh7+ патшаны e7 шаршысына қуады, піл g5 шаршысынан шах береді. Қара тастар біріне-бірі кедергі, қаралар сіз берген пілден әлдеқайда көп жоғалтады. Басқа партияларда да осы үш белгіні іздеңіз: f6 шаршысында ат жоқ, піліңіз d3 шаршысында, g5 шаршысына секіру бос.',
        },
        arrows: [
          ['h7', 'h8'],
          ['g5', 'h7'],
          ['c1', 'g5'],
        ],
        squares: ['f8', 'e7'],
      },
    },
    {
      id: 'queen-b6',
      kind: 'line',
      title: {
        en: 'The queen attacks d4: 5…Qb6',
        ru: 'Ферзь нападает на d4: 5…Фb6',
        kk: 'Уәзір d4 сарбазына шабуылдайды: 5…Фb6',
      },
      about: {
        en: 'Players who know the French bring the queen to b6: she attacks d4 and b2. You develop all the same and let Black have the pawn on d4. You will be a pawn down for a while; for that all your pieces are out, and the black king has not moved.',
        ru: 'Кто знает французскую, выводит ферзя на b6: он бьёт на d4 и на b2. Вы всё равно развиваетесь и отдаёте пешку d4. Какое-то время пешки не хватает, зато ваши фигуры вышли, а чёрный король не тронулся с места.',
        kk: 'Француз қорғанысын білетіндер уәзірін b6 шаршысына шығарады: ол d4 пен b2 сарбаздарына шабуылдайды. Сіз бәрібір тастарды өрістетіп, d4 сарбазын бересіз. Біраз уақыт бір сарбаз кем болады, есесіне тастарыңыз шықты, ал қара патша орнынан қозғалған жоқ.',
      },
      from: {
        line: 'main',
        move: '5. Nf3',
      },
      moves: [
        {
          san: 'Qb6',
          text: {
            en: 'The queen is the third attacker of d4 and looks at b2 as well, so your bishop on c1 is tied to home. But she stands in front of her own b-pawn and moves early.',
            ru: 'Ферзь стал третьим, кто бьёт на d4, а ещё смотрит на b2, и слон c1 привязан к дому. Но вышел он рано и загородил свою пешку b.',
            kk: 'Уәзір d4 сарбазына шабуылдаған үшінші тас болды, b2 сарбазына да қарап тұр, сондықтан c1 пілі үйіне байланды. Бірақ ол ерте шығып, өзінің b сарбазын жауып қойды.',
          },
          arrows: [
            ['b6', 'd4'],
            ['b6', 'b2'],
          ],
          squares: ['d4', 'b2'],
        },
        {
          san: 'Bd3',
          lead: {
            en: 'You could guard d4 once more. Better: put the bishop on its best square and count what happens if Black takes.',
            ru: 'Можно ещё раз защитить d4. Но лучше поставить слона на лучшее поле и посчитать, что будет, если чёрные возьмут.',
            kk: 'd4 сарбазын тағы бір рет қорғауға болады. Бірақ пілді ең жақсы шаршысына қойып, қаралар алса не болатынын санаған дұрысырақ.',
          },
          text: {
            en: 'It looks as if you had forgotten d4, for the bishop now stands between it and your queen. But the pawn is protected by a trick: whoever takes it too soon loses the queen to a check on b5.',
            ru: 'Кажется, вы забыли про d4: слон загородил её от ферзя. Но пешку защищает тактика: кто возьмёт слишком рано, потеряет ферзя из-за шаха с b5.',
            kk: 'd4 сарбазын ұмытып кеткендей көрінесіз: піл оны уәзірден жауып қойды. Бірақ сарбазды тактика қорғап тұр: тым ерте алған адам b5 шаршысындағы шахтан уәзірінен айырылады.',
          },
          arrows: [
            ['d3', 'h7'],
            ['e1', 'g1'],
          ],
          squares: ['d4'],
          also: [
            {
              san: 'Be2',
              text: {
                en: 'Quieter, and very good: the queen still guards d4 from d1. You then need patience, because Black brings a knight to f5 against that pawn.',
                ru: 'Спокойнее, и очень хорошо: ферзь с d1 по-прежнему защищает d4. Тогда нужно терпение: чёрные приведут против пешки коня на f5.',
                kk: 'Тынышырақ әрі өте жақсы: уәзір d1 шаршысынан d4 сарбазын қорғап тұра береді. Онда шыдам керек: қаралар бұл сарбазға қарсы атын f5 шаршысына әкеледі.',
              },
            },
            {
              san: 'a3',
              text: {
                en: 'A useful little move: next comes b4, and the pawns on the left gain room. Many choose it; here you get the pieces out faster.',
                ru: 'Полезный маленький ход: дальше b4, и пешки слева захватывают место. Его выбирают многие; здесь вы быстрее выводите фигуры.',
                kk: 'Пайдалы кішкентай жүріс: келесіде b4, сол жақтағы сарбаздар орын алады. Оны көп адам таңдайды; мұнда тастарды тезірек шығарасыз.',
              },
            },
          ],
          wrong: [
            {
              san: 'dxc5',
              text: {
                en: 'The chain breaks, and the black bishop comes to c5 with an attack on f2. Queen and bishop on one diagonal are a real danger.',
                ru: 'Цепь рушится, а чёрный слон выходит на c5 с нападением на f2. Ферзь и слон на одной диагонали — это уже опасно.',
                kk: 'Тізбек бұзылады, қара піл c5 шаршысына шығып, f2 сарбазына шабуыл жасайды. Бір диагональдағы уәзір мен піл — нағыз қауіп.',
              },
            },
          ],
        },
        {
          san: 'cxd4',
          text: {
            en: 'Black begins to clear d4. Now the pawn there will have two attackers, the knight and the queen.',
            ru: 'Чёрные расчищают d4. Теперь на пешку там будут нападать двое, конь и ферзь.',
            kk: 'Қаралар d4 шаршысын тазалай бастады. Енді ондағы сарбазға екеу шабуылдайды: ат пен уәзір.',
          },
          arrows: [
            ['c6', 'd4'],
            ['b6', 'd4'],
          ],
          squares: ['d4'],
        },
        {
          san: 'cxd4',
          lead: {
            en: 'Restore the chain. Do not take with the piece that guards e5.',
            ru: 'Восстановите цепь. Только не той фигурой, что защищает e5.',
            kk: 'Тізбекті қалпына келтіріңіз. Бірақ e5 сарбазын қорғап тұрған таспен емес.',
          },
          text: {
            en: 'Two attackers against one guard, your knight: the pawn on d4 looks lost. This is the moment when Black has to be careful, and many are not.',
            ru: 'Двое нападают, а защитник один — ваш конь: пешка d4 как будто потеряна. Именно здесь чёрным нужна осторожность, и её часто не хватает.',
            kk: 'Екеу шабуылдап тұр, қорғаушы біреу — атыңыз: d4 сарбазы кеткендей көрінеді. Қараларға дәл осы сәтте сақтық керек, ал ол көбіне жетіспейді.',
          },
          arrows: [
            ['d4', 'e5'],
            ['f3', 'd4'],
          ],
          squares: ['d4'],
          also: [
            {
              san: 'O-O',
              text: {
                en: 'A real gambit: you leave the pawn on d4 and castle. It is playable, but if you take back first you give up less.',
                ru: 'Настоящий гамбит: пешку на d4 вы не трогаете и рокируетесь. Так играть можно, но если сначала взять, отдадите меньше.',
                kk: 'Нағыз гамбит: d4 сарбазына тиіспей, рокировка жасайсыз. Олай ойнауға болады, бірақ алдымен алсаңыз, азырақ бересіз.',
              },
            },
          ],
          wrong: [
            {
              san: 'Nxd4',
              text: {
                en: 'The knight was holding e5 as well, and now the black one takes it with a gain of time: it attacks your bishop on d3.',
                ru: 'Конь держал и e5, а теперь её берёт чёрный конь, и сразу с нападением на слона d3.',
                kk: 'Ат e5 сарбазын да ұстап тұрған еді, енді оны қара ат алып, бірден d3 піліне шабуылдайды.',
              },
            },
          ],
        },
        {
          san: 'Bd7',
          text: {
            en: 'The careful move: the bishop covers b5, so the check there is no longer dangerous. Now Black really threatens to take on d4.',
            ru: 'Осторожный ход: слон прикрыл b5, и шах оттуда больше не страшен. Теперь чёрные и вправду грозят взять на d4.',
            kk: 'Сақ жүріс: піл b5 шаршысын жапты, ол жерден берілетін шах енді қорқынышты емес. Қаралар d4 сарбазын шынымен алмақ.',
          },
          arrows: [['d7', 'b5']],
          squares: ['b5'],
        },
        {
          san: 'O-O',
          offer: true,
          lead: {
            en: 'You can defend the pawn or be faster than Black. How do you finish your development?',
            ru: 'Можно защищать пешку, а можно опередить чёрных. Чем закончить развитие?',
            kk: 'Сарбазды қорғауға болады, ал қаралардан озуға да болады. Тастарды өрістетуді немен аяқтайсыз?',
          },
          text: {
            en: 'You give up the pawn on d4 on purpose. To take it Black has to move first the knight and then the queen, and your rook and knight will use that time to get at the king.',
            ru: 'Вы нарочно отдаёте пешку d4. Чтобы её взять, чёрным придётся ходить конём и ферзём, а ваши ладья и конь за это время подберутся к королю.',
            kk: 'd4 сарбазын әдейі бересіз. Оны алу үшін қаралар аты мен уәзірін жүргізеді, ал сіздің тура мен ат сол уақытта патшаға жақындайды.',
          },
          arrows: [
            ['f1', 'e1'],
            ['b1', 'c3'],
          ],
          squares: ['d4'],
          also: [
            {
              san: 'Be2',
              text: {
                en: 'If you would rather not give anything, this is sound: the queen on d1 guards d4 again. It costs a move, and the game is even.',
                ru: 'Если отдавать ничего не хочется, это надёжно: ферзь d1 снова защищает d4. Стоит это одного хода, игра равная.',
                kk: 'Ештеңе бергіңіз келмесе, бұл сенімді: d1 уәзірі d4 сарбазын қайтадан қорғайды. Оның құны — бір жүріс, ойын тең.',
              },
            },
          ],
          wrong: [
            {
              san: 'Be3',
              text: {
                en: 'The guard of d4 leaves another door open: the queen takes on b2 and settles beside your rook and knight.',
                ru: 'Защитили d4 и открыли другую дверь: ферзь берёт на b2 и хозяйничает рядом с вашей ладьёй.',
                kk: 'd4 сарбазын қорғап, басқа есікті аштыңыз: уәзір b2 сарбазын алып, бұрыштағы тураңызға жақындайды.',
              },
            },
          ],
        },
        {
          san: 'Nxd4',
          text: {
            en: 'Black accepts. The knight is well placed for a moment, but it will be exchanged, and then the queen has to come far out.',
            ru: 'Чёрные принимают подарок. Конь стоит красиво, но недолго: его разменяют, и ферзю придётся далеко выйти.',
            kk: 'Қаралар сыйды қабылдады. Ат бір сәт әдемі тұр, бірақ ол айырбасталады да, уәзірге алысқа шығуға тура келеді.',
          },
          arrows: [['d4', 'f3']],
          squares: ['d4'],
        },
        {
          san: 'Nxd4',
          lead: {
            en: 'Exchange, so that the queen has to take back in the middle of the board.',
            ru: 'Разменяйте, чтобы бить пришлось ферзём, посреди доски.',
            kk: 'Айырбастаңыз: қайтарып алатын — тақтаның ортасына шығатын уәзір болсын.',
          },
          text: {
            en: 'The only black piece that stood well is gone. The queen will take on d4, and there every developing move of yours can attack her.',
            ru: 'Единственной хорошо стоявшей фигуры у чёрных больше нет. На d4 возьмёт ферзь, а там его тревожит любой ваш развивающий ход.',
            kk: 'Қаралардың жақсы тұрған жалғыз тасы кетті. d4 шаршысында уәзір алады, ал ол жерде оны тастарыңыз шыққан сайын мазалайды.',
          },
          arrows: [['d1', 'd4']],
          squares: ['d4'],
          also: [
            {
              san: 'Nbd2',
              text: {
                en: 'You leave the knight on d4 alone and bring out your own: that is sound. But the exchange is easier to play, because it draws the queen out.',
                ru: 'Коня d4 вы не трогаете, а выводите своего: ход верный. Но с разменом играть проще, он вытаскивает ферзя.',
                kk: 'd4 шаршысындағы атқа тиіспей, өз атыңызды шығарасыз: дұрыс жүріс. Бірақ айырбаспен ойнау оңайырақ: ол уәзірді сыртқа шығарады.',
              },
            },
          ],
        },
        {
          san: 'Qxd4',
          text: {
            en: 'A pawn for Black, and the next one on e5 is attacked. The queen is alone, though: not one of the other pieces but the bishop on d7 has moved.',
            ru: 'Пешка у чёрных, и под боем следующая, на e5. Но ферзь один: из остальных фигур вышел только слон d7.',
            kk: 'Сарбаз қараларда, келесісі, e5, шабуыл астында. Бірақ уәзір жалғыз: басқа тастардан тек d7 пілі ғана шықты.',
          },
          arrows: [['d4', 'e5']],
          squares: ['d4', 'e5'],
        },
        {
          san: 'Nc3',
          lead: {
            en: 'Do not count pawns now. Bring out the last knight, close to the black queen.',
            ru: 'Не считайте сейчас пешки. Выведите последнего коня поближе к чёрному ферзю.',
            kk: 'Қазір сарбаз санамаңыз. Соңғы атты қара уәзірге жақын шығарыңыз.',
          },
          text: {
            en: 'The knight is ready to jump to b5 or to take on d5. The pawn on e5 may be taken: it stands on the file where your rook wants to be, with the king at its end.',
            ru: 'Конь готов прыгнуть на b5 или взять на d5. Пешку e5 можно и отдать: она стоит на вертикали, куда рвётся ладья, а в конце её — король.',
            kk: 'Ат b5 шаршысына секіруге немесе d5 сарбазын алуға дайын. e5 сарбазын беруге де болады: ол тура барғысы келетін тік жолда тұр, ал жолдың соңында — патша.',
          },
          arrows: [
            ['c3', 'b5'],
            ['c3', 'd5'],
            ['f1', 'e1'],
          ],
          also: [
            {
              san: 'Qe2',
              text: {
                en: 'It guards e5 and is a sound way to play the gambit. The knight move sets more problems to a player who likes to take pawns.',
                ru: 'Защищает e5, и так гамбит играют тоже. Но ход конём ставит больше вопросов тому, кто любит брать пешки.',
                kk: 'e5 сарбазын қорғайды, гамбитті бұлай да ойнайды. Бірақ ат жүрісі сарбаз алғанды жақсы көретін ойыншыға қиынырақ.',
              },
            },
          ],
          wrong: [
            {
              san: 'Bb5',
              text: {
                en: 'That check wins the queen only when d7 is empty. Here the bishop guards it, the queens are exchanged, and you have nothing for the pawn.',
                ru: 'Этот удар выигрывает ферзя, только когда поле d7 пусто. Здесь там слон: ферзей разменяют, и за пешку у вас ничего нет.',
                kk: 'Бұл соққы d7 шаршысы бос кезде ғана уәзірді ұтады. Мұнда онда піл тұр: уәзірлер айырбасталады да, сарбаз үшін ештеңеңіз болмайды.',
              },
            },
          ],
        },
        {
          san: 'Qxe5',
          text: {
            en: 'Greedy, and it opens the file to the king for your rook. Better was a6 to keep the knight from b5. You are two pawns down now, so play quickly and with threats.',
            ru: 'Жадный ход: он открывает вашей ладье вертикаль к королю. Осторожнее было a6, чтобы не пустить коня на b5. Двух пешек уже нет, поэтому каждый ваш ход должен чем-то грозить.',
            kk: 'Ашкөз жүріс: ол тураңызға патшаға апаратын тік жолды ашты. Атты b5 шаршысына жібермейтін a6 абайырақ еді. Екі сарбазыңыз кем, сондықтан әр жүрісіңіз қауіп төндірсін.',
          },
          arrows: [
            ['e5', 'e1'],
            ['e8', 'e1'],
          ],
          squares: ['e5', 'e8'],
        },
        {
          san: 'Re1',
          lead: {
            en: 'Queen and king stand on one file. Which piece belongs there?',
            ru: 'Ферзь и король стоят на одной вертикали. Какой фигуре туда?',
            kk: 'Уәзір мен патша бір тік жолда тұр. Ол жерге қай тас керек?',
          },
          text: {
            en: 'The rook wins a move, for the queen has to run again. And even when she is gone, it goes on looking at the pawn on e6 and at the king behind it.',
            ru: 'Ладья выигрывает ход: ферзю опять бежать. А когда он уйдёт, она по-прежнему смотрит на пешку e6 и на короля за ней.',
            kk: 'Ақ тура бір жүріс ұтты: уәзір тағы қашады. Ол кеткенде де тура e6 сарбазына және оның артындағы патшаға қарай береді.',
          },
          arrows: [
            ['e1', 'e5'],
            ['e5', 'e8'],
          ],
          squares: ['e5'],
          wrong: [
            {
              san: 'Nb5',
              text: {
                en: 'The knight looks at c7, but the queen guards that square, and a6 sends it away. The rook would have attacked her with every right to stay.',
                ru: 'Конь смотрит на c7, но это поле держит ферзь, а ход a6 коня прогонит. Нападать лучше ладьёй: её с места не сдвинуть.',
                kk: 'Ат c7 шаршысына қарап тұр, бірақ оны уәзір бақылайды, ал a6 жүрісі атты қуады. Турамен шабуылдаған дұрыс: оны орнынан ешкім қуа алмайды.',
              },
            },
          ],
        },
        {
          san: 'Qb8',
          text: {
            en: 'The queen is almost back where she started, after four moves. Black has won two pawns and still needs three moves to castle.',
            ru: 'Ферзь почти вернулся туда, откуда вышел, и потратил четыре хода. Чёрные взяли две пешки, а до рокировки им ещё далеко.',
            kk: 'Уәзір төрт жүріс жұмсап, шыққан жеріне қайта жақындады. Қаралар екі сарбаз алды, ал рокировкаға дейін оларға әлі алыс.',
          },
          arrows: [['b8', 'h2']],
          squares: ['b8', 'e8'],
        },
        {
          san: 'Nxd5',
          lead: {
            en: 'The rook on e1 pins something. Which pawn is guarded only in appearance?',
            ru: 'Ладья e1 кое-что связала. Какая пешка защищена только с виду?',
            kk: 'e1 турасы бірдеңені байлап тұр. Қай сарбаз тек сырттай ғана қорғалған?',
          },
          text: {
            en: 'The pawn on e6 cannot take back: it is pinned to its king by your rook. So one of the two pawns is home again, and your knight stands in the middle of Black’s position.',
            ru: 'Пешка e6 взять не может: она связана с королём вашей ладьёй. Одна из двух пешек вернулась, и ваш конь стоит посреди лагеря чёрных.',
            kk: 'e6 сарбазы қайтарып ала алмайды: оны тураңыз патшаға байлап тұр. Екі сарбаздың бірі қайтты, атыңыз қаралардың дәл ортасында тұр.',
          },
          arrows: [
            ['e1', 'e6'],
            ['e6', 'e8'],
            ['d5', 'c7'],
          ],
          squares: ['e6', 'd5'],
          wrong: [
            {
              san: 'Qh5',
              text: {
                en: 'A threat too few: Nf6 develops with an attack on the queen, and Black gets the king into safety.',
                ru: 'Угрозы не хватает: Кf6 развивает фигуру с нападением на ферзя, и чёрные уводят короля в безопасность.',
                kk: 'Қауіп жеткіліксіз: Кf6 уәзірге шабуыл жасай шығады да, қаралар патшасын қауіпсіз жерге әкетеді.',
              },
            },
          ],
        },
      ],
      end: {
        text: {
          en: 'You are one pawn down, and the black king is still in the middle: the game is about even, and easier for the side that attacks. Bring the queen to g4 or h5 and the bishop to f4 or g5, and keep the rook on e1. Watch h2: queen and bishop may aim at it. If Black castles in peace, the pawn will count, so do not lose time.',
          ru: 'Пешки не хватает, но чёрный король всё ещё в центре: шансы примерно равны, а атаковать легче. Ферзя на g4 или h5, слона на f4 или g5, ладья остаётся на e1. Следите за h2: туда могут целиться ферзь и слон. Если чёрные спокойно рокируются, пешка скажется, так что времени не теряйте.',
          kk: 'Бір сарбазыңыз кем, бірақ қара патша әлі ортада: ойын шамамен тең, ал шабуылдаған жаққа оңайырақ. Уәзірді g4 немесе h5, пілді f4 немесе g5 шаршысына шығарыңыз, тура e1 шаршысында қалсын. h2 сарбазын қадағалаңыз: оны уәзір мен піл көздеуі мүмкін. Қаралар алаңсыз рокировка жасаса, артық сарбаз сезіледі, сондықтан уақыт жоғалтпаңыз.',
        },
        arrows: [
          ['d1', 'g4'],
          ['c1', 'f4'],
          ['e1', 'e6'],
        ],
        squares: ['e6', 'e8'],
      },
    },
    {
      id: 'lost-queen',
      kind: 'trap',
      title: {
        en: 'Taking on d4 too soon',
        ru: 'Взятие на d4 раньше времени',
        kk: 'd4 сарбазын ерте алу',
      },
      about: {
        en: 'The same position, but Black does not play Bd7 first. Two pieces attack d4 and only one guards it, so why not take? Because of a check that turns up when the board is cleared. It is the best-known trap of this opening, and people still fall into it every day.',
        ru: 'Та же позиция, но чёрные обошлись без хода Сd7. На d4 нападают двое, защищает один — почему бы не взять? Потому что, когда поле расчистится, найдётся шах. Это самая известная ловушка дебюта, и в неё до сих пор попадаются.',
        kk: 'Позиция сол, бірақ қаралар алдымен Сd7 ойнамады. d4 сарбазына екеу шабуылдайды, біреу ғана қорғайды: неге алмасқа? Өйткені шаршы тазарған соң шах табылады. Бұл — дебюттің ең белгілі тұзағы, оған әлі күнге дейін түседі.',
      },
      from: {
        line: 'queen-b6',
        move: '7. cxd4',
      },
      moves: [
        {
          san: 'Nxd4',
          mistake: true,
          text: {
            en: 'The count is right, and the move is a mistake. With the knight gone from c6, the diagonal from b5 to the king lies open.',
            ru: 'Подсчёт верный, а ход — ошибка. Конь ушёл с c6, и диагональ от b5 до короля открылась.',
            kk: 'Есеп дұрыс, ал жүріс — қате. Ат c6 шаршысынан кетіп, b5 шаршысынан патшаға дейінгі диагональ ашылды.',
          },
          arrows: [['d4', 'f3']],
          squares: ['b5', 'd7'],
        },
        {
          san: 'Nxd4',
          lead: {
            en: 'Take what is offered, and leave it to the queen to take back.',
            ru: 'Берите, что дают, и пусть в ответ берёт ферзь.',
            kk: 'Бергенін алыңыз, қайтарып алатын уәзір болсын.',
          },
          text: {
            en: 'A knight for a pawn already. Black can still stop here and be only a piece down; but the pawn has been counted, and so the queen goes on.',
            ru: 'Конь за пешку — уже неплохо. Чёрные ещё могут остановиться и остаться просто без фигуры, но они ведь всё посчитали, и ферзь идёт дальше.',
            kk: 'Бір сарбаз үшін ат — жаман емес. Қаралар осы жерде тоқтай алады, сонда тек бір тасы кем болады, бірақ олар бәрін санап қойған, сондықтан уәзір әрі қарай жүреді.',
          },
          arrows: [['d1', 'd4']],
          squares: ['d4'],
          wrong: [
            {
              san: 'O-O',
              text: {
                en: 'Now there is no need to offer the pawn: the knight on d4 can simply be taken. Black would exchange on f3 and escape.',
                ru: 'Теперь жертвовать пешку незачем: коня d4 можно просто взять. А так чёрные разменяются на f3 и спасутся.',
                kk: 'Енді сарбазды құрбан етудің қажеті жоқ: d4 шаршысындағы атты жай ғана алуға болады. Әйтпесе қаралар f3 шаршысында айырбастап, құтылып кетеді.',
              },
            },
          ],
        },
        {
          san: 'Qxd4',
          mistake: true,
          text: {
            en: 'The second mistake, and the one that costs the queen. She and your queen look at each other on the d-file; only your bishop on d3 stands between.',
            ru: 'Вторая ошибка, и она стоит ферзя. Два ферзя смотрят друг на друга по вертикали d, а между ними только ваш слон d3.',
            kk: 'Екінші қате, оның құны — уәзір. Екі уәзір d тік жолында бір-біріне қарап тұр, аралығында тек сіздің d3 піліңіз бар.',
          },
          arrows: [
            ['d3', 'b5'],
            ['b5', 'e8'],
            ['d1', 'd4'],
          ],
          squares: ['d4', 'e8'],
        },
        {
          san: 'Bb5+',
          lead: {
            en: 'One of your pieces stands between the two queens. Move it so that Black has to answer something else.',
            ru: 'Между двумя ферзями стоит ваша фигура. Уйдите ею так, чтобы чёрным пришлось отвечать на другое.',
            kk: 'Екі уәзірдің арасында сіздің тасыңыз тұр. Оны қаралар басқа нәрсеге жауап беретіндей етіп кетіріңіз.',
          },
          text: {
            en: 'A discovered attack: the bishop gives check, and behind it your queen attacks hers. The check comes first, so the queen cannot be saved.',
            ru: 'Вскрытое нападение: слон даёт шах, а за ним открылся ваш ферзь и напал на чёрного. Сначала надо отвечать на шах, и ферзя уже не спасти.',
            kk: 'Ашық шабуыл: піл шах береді, ал оның артынан уәзіріңіз қара уәзірге шабуыл жасайды. Алдымен шахқа жауап беру керек, уәзірді енді құтқара алмайды.',
          },
          arrows: [
            ['b5', 'e8'],
            ['d1', 'd4'],
          ],
          squares: ['d4'],
          wrong: [
            {
              san: 'O-O',
              text: {
                en: 'The queen keeps her pawn and may take another one on e5. The check was the whole point.',
                ru: 'Ферзь останется с пешкой, а то и возьмёт вторую, на e5. Весь смысл был в шахе.',
                kk: 'Уәзір алған сарбазымен қалады, тіпті e5 сарбазын да алуы мүмкін. Бар мән шахта еді.',
              },
            },
          ],
        },
        {
          san: 'Bd7',
          text: {
            en: 'The bishop covers the king. It is one move too late: on d7 before the exchange it would have prevented all this.',
            ru: 'Слон закрыл короля. На ход позже, чем нужно: будь он на d7 до размена, ничего бы этого не было.',
            kk: 'Піл патшаны жапты. Бір жүріс кешікті: ол айырбасқа дейін d7 шаршысында тұрса, мұның бірі де болмас еді.',
          },
          arrows: [
            ['b5', 'd7'],
            ['d1', 'd4'],
          ],
          squares: ['d7', 'd4'],
        },
        {
          san: 'Bxd7+',
          lead: {
            en: 'The black queen cannot run away. Is there something else to take first, again with check?',
            ru: 'Чёрный ферзь никуда не денется. Нельзя ли сначала взять ещё что-нибудь, снова с шахом?',
            kk: 'Қара уәзір ешқайда кетпейді. Алдымен тағы бірдеңені, тағы да шахпен алуға бола ма?',
          },
          text: {
            en: 'First the bishop, because it is check again and the queen still waits. Taking her at once would win less: Black would answer by taking your bishop on b5.',
            ru: 'Сначала слон: это снова шах, и ферзь подождёт. Взять его сразу — выиграть меньше: чёрные ответили бы взятием на b5.',
            kk: 'Алдымен піл: бұл тағы да шах, ал уәзір күте тұрады. Уәзірді бірден алсаңыз, аз ұтасыз: қаралар b5 шаршысындағы піліңізді алар еді.',
          },
          arrows: [
            ['d7', 'e8'],
            ['d1', 'd4'],
          ],
          squares: ['d4'],
          wrong: [
            {
              san: 'Qxd4',
              text: {
                en: 'That wins the queen, but then Black takes on b5. With the check first you keep that bishop’s worth.',
                ru: 'Ферзь выигран, но чёрные возьмут на b5. Если начать с шаха, слона вы не потеряете даром.',
                kk: 'Уәзір ұтылды, бірақ қаралар b5 шаршысында алады. Шахтан бастасаңыз, пілден тегін айырылмайсыз.',
              },
            },
          ],
        },
        {
          san: 'Kxd7',
          text: {
            en: 'The king takes the bishop and steps onto the open file himself. The queen in front of him has no guard.',
            ru: 'Король взял слона и сам вышел на открытую вертикаль. Ферзь перед ним без защиты.',
            kk: 'Патша пілді алып, ашық тік жолға өзі шықты. Алдындағы уәзір қорғаусыз.',
          },
          arrows: [['d1', 'd4']],
          squares: ['d7', 'd4'],
        },
        {
          san: 'Qxd4',
          lead: {
            en: 'Now nothing is in the way any more.',
            ru: 'Теперь на дороге больше никого.',
            kk: 'Енді жолда ешкім жоқ.',
          },
          text: {
            en: 'Knights and bishops have been exchanged evenly, and on top of that you have the queen. The black king has lost castling as well. All this for one pawn on d4.',
            ru: 'Кони и слоны разменялись поровну, а ферзь достался вам. Да и рокировки у чёрного короля больше нет. И всё ради одной пешки d4.',
            kk: 'Аттар мен пілдер теңдей айырбасталды, ал уәзір сізге тиді. Қара патша рокировкасыз да қалды. Мұның бәрі жалғыз d4 сарбазы үшін.',
          },
          arrows: [['d4', 'a7']],
          squares: ['d7'],
        },
      ],
      end: {
        text: {
          en: 'You have an extra queen. Castle, put the knight on c3 and the rooks on the c- and d-files, near the black king. Every exchange helps you now. One thing to watch: a black bishop may come to c5 or a rook to c8 with an attack on your queen, so look before you leave her somewhere.',
          ru: 'У вас лишний ферзь. Рокируйтесь, коня на c3, ладьи на вертикали c и d, поближе к чёрному королю. Любой размен теперь вам на руку. Следите только за своим ферзём: на него могут напасть слон с c5 или ладья с c8.',
          kk: 'Сізде бір уәзір артық. Рокировка жасаңыз, атты c3 шаршысына, тураларды c мен d тік жолдарына, қара патшаға жақын қойыңыз. Енді кез келген айырбас сізге пайдалы. Тек өз уәзіріңізді қадағалаңыз: оған c5 шаршысынан піл немесе c8 шаршысынан тура шабуылдауы мүмкін.',
        },
        arrows: [
          ['b1', 'c3'],
          ['e1', 'g1'],
          ['c1', 'e3'],
        ],
      },
    },
    {
      id: 'early-f6',
      kind: 'trap',
      title: {
        en: 'Black hits e5 at once: 3…f6',
        ru: 'Чёрные сразу бьют по e5: 3…f6',
        kk: 'Қаралар e5 сарбазына бірден соғады: 3…f6',
      },
      about: {
        en: 'Some players go straight for the pawn on e5. But f6 opens the diagonal from h5 to the black king, and Black has no piece out to cover it. You put the bishop on d3 and wait: if Black takes on e5, the queen is there.',
        ru: 'Некоторые сразу берутся за пешку e5. Но ход f6 открывает диагональ от h5 к чёрному королю, а закрыться нечем: ни одна фигура не вышла. Вы ставите слона на d3 и ждёте: возьмут на e5 — выйдет ферзь.',
        kk: 'Кейбіреулер бірден e5 сарбазына кіріседі. Бірақ f6 жүрісі h5 шаршысынан қара патшаға апаратын диагональды ашады, ал жабатын ештеңе жоқ: бірде-бір тас шықпаған. Пілді d3 шаршысына қойып, күтесіз: e5 сарбазын алса, уәзір шығады.',
      },
      from: {
        line: 'main',
        move: '3. e5',
      },
      moves: [
        {
          san: 'f6',
          text: {
            en: 'It hits the head of the chain, which is the harder end to break. And f6 is the pawn that covered the king: look at the line from h5 to e8.',
            ru: 'Удар по голове цепи, а она крепче основания. К тому же эта пешка прикрывала короля: взгляните на линию от h5 до e8.',
            kk: 'Соққы тізбектің басына тиді, ал ол түбінен берік. Оның үстіне бұл сарбаз патшаны жауып тұрған: h5 шаршысынан e8 шаршысына дейінгі жолға қараңыз.',
          },
          arrows: [['f6', 'e5']],
          squares: ['h5', 'e8'],
        },
        {
          san: 'Bd3',
          lead: {
            en: 'Leave e5 where it is. Develop a bishop so that a queen’s check on h5 would hurt.',
            ru: 'Пешку e5 не трогайте. Выведите слона так, чтобы шах ферзём с h5 стал опасным.',
            kk: 'e5 сарбазына тиіспеңіз. Пілді уәзірдің h5 шаршысынан беретін шахы қауіпті болатындай етіп шығарыңыз.',
          },
          text: {
            en: 'Now a check on h5 could no longer be answered calmly with g6, because the bishop would take there. That is how you protect e5: whoever takes it runs into the check.',
            ru: 'Теперь на шах с h5 уже не ответить спокойно g6: там возьмёт слон. Так вы и защитили e5 — кто её возьмёт, получит шах.',
            kk: 'Енді h5 шаршысынан берілген шахқа g6 деп тыныш жауап бере алмайды: ол жерде піл алады. e5 сарбазын осылай қорғадыңыз: алған адам шахқа тап болады.',
          },
          arrows: [
            ['d3', 'h7'],
            ['d1', 'h5'],
          ],
          squares: ['h5', 'g6'],
          also: [
            {
              san: 'Bb5+',
              text: {
                en: 'After Bd7 the bishop can still go to d3. But that gives Black a developing move for nothing.',
                ru: 'После Сd7 слон ещё успеет на d3. Но чёрным вы подарили развивающий ход.',
                kk: 'Сd7 жүрісінен кейін піл d3 шаршысына үлгереді. Бірақ қараларға тас шығаратын жүрісті сыйлап қоясыз.',
              },
            },
          ],
          wrong: [
            {
              san: 'exf6',
              text: {
                en: 'You solve Black’s problem: a knight takes back on f6, the square it could not have before, and your chain is gone.',
                ru: 'Вы решаете за чёрных их задачу: на f6 возьмёт конь, поле, о котором он мечтал, теперь его, а цепи больше нет.',
                kk: 'Қаралардың мәселесін өзіңіз шешесіз: f6 шаршысында ат қайтарып алады, арманы орындалды, ал тізбегіңіз жоқ.',
              },
            },
            {
              san: 'Qh5+',
              text: {
                en: 'One move too early: Black answers g6, and the queen has to leave. With a bishop on d3 the same check is a different thing.',
                ru: 'На ход раньше срока: чёрные ответят g6, и ферзю уходить. Со слоном на d3 тот же шах — совсем другое дело.',
                kk: 'Бір жүріс ерте: қаралар g6 деп жауап береді, уәзір кетеді. Піл d3 шаршысында тұрса, дәл осы шах мүлде басқа.',
              },
            },
          ],
        },
        {
          san: 'fxe5',
          text: {
            en: 'The pawn falls into Black’s hand, and the last cover of the king with it. Better was g6 at once, before the queen comes.',
            ru: 'Пешка у чёрных в руках, но вместе с ней исчезло последнее прикрытие короля. Лучше было сразу g6, пока ферзя ещё нет.',
            kk: 'Сарбаз қаралардың қолында, бірақ онымен бірге патшаның соңғы қалқаны да жойылды. Уәзір шықпай тұрғанда бірден g6 ойнаған дұрысырақ еді.',
          },
          arrows: [['d1', 'h5']],
          squares: ['e8', 'h5'],
        },
        {
          san: 'Qh5+',
          lead: {
            en: 'The road to the king is open. Who takes it?',
            ru: 'Дорога к королю открыта. Кто по ней пойдёт?',
            kk: 'Патшаға апаратын жол ашық. Онымен кім жүреді?',
          },
          text: {
            en: 'Check on the diagonal that f6 has opened. The king can go to e7 or d7, into the way of all his pieces. The pawn move g6 looks better, but the bishop on d3 has been waiting for it.',
            ru: 'Шах по диагонали, которую открыл ход f6. Король может уйти на e7 или d7, поперёк дороги всем своим фигурам. Ход g6 выглядит лучше, но его-то и ждёт слон d3.',
            kk: 'f6 жүрісі ашқан диагональмен шах. Патша e7 немесе d7 шаршысына шығып, өз тастарының жолын жаба алады. g6 жүрісі жақсырақ көрінеді, бірақ d3 пілі дәл соны күтіп тұр.',
          },
          arrows: [
            ['h5', 'e8'],
            ['d3', 'g6'],
          ],
          squares: ['e8', 'g6'],
          wrong: [
            {
              san: 'dxe5',
              text: {
                en: 'You have your pawn back, but the chance is gone: Black gets a knight out to e7 and can meet the check.',
                ru: 'Пешку вы вернули, но случай упущен: чёрные выведут коня на e7, и шах уже не страшен.',
                kk: 'Сарбазды қайтардыңыз, бірақ мүмкіндік өтті: қаралар атын e7 шаршысына шығарады да, шах қорқынышты болмайды.',
              },
            },
          ],
        },
        {
          san: 'g6',
          text: {
            en: 'Black covers with a pawn. It is guarded by another one, but that one guards the rook on h8 too, by standing in front of it.',
            ru: 'Чёрные закрылись пешкой. Её защищает соседка с h7, но та же соседка заслоняет и ладью h8.',
            kk: 'Қаралар сарбазбен жабылды. Оны h7 сарбазы қорғайды, бірақ дәл сол сарбаз h8 турасын да жауып тұр.',
          },
          arrows: [['d3', 'g6']],
          squares: ['g6', 'h8'],
        },
        {
          san: 'Bxg6+',
          offer: true,
          lead: {
            en: 'Black’s h-pawn has two jobs. Make it choose.',
            ru: 'У чёрной пешки h две работы. Заставьте её выбирать.',
            kk: 'Қаралардың h сарбазының екі міндеті бар. Оны таңдауға мәжбүр етіңіз.',
          },
          text: {
            en: 'You offer the bishop. If the h-pawn takes, the h-file opens and your queen has the rook in the corner. If it does not, your pawn is won back and the king must walk.',
            ru: 'Вы предлагаете слона. Возьмёт пешка h — откроется вертикаль, и ферзь заберёт ладью в углу. Не возьмёт — пешка отыграна, а королю гулять.',
            kk: 'Пілді ұсынасыз. h сарбазы алса, тік жол ашылып, уәзір бұрыштағы тураны алады. Алмаса, сарбаз қайтарылды, ал патша серуенге шығады.',
          },
          arrows: [
            ['g6', 'e8'],
            ['h5', 'h8'],
          ],
          squares: ['g6', 'h8'],
          wrong: [
            {
              san: 'Qxe5',
              text: {
                en: 'A pawn back and an attack on the rook, but Nf6 covers it and Black breathes again. The h-pawn was the real target.',
                ru: 'Пешка отыграна, и ладья под боем, но Кf6 всё закрывает, и чёрные вздохнули свободно. Настоящей целью была пешка h.',
                kk: 'Сарбаз қайтарылды, тура шабуыл астында, бірақ Кf6 бәрін жабады, қаралар еркін тыныстайды. Нағыз нысана h сарбазы еді.',
              },
            },
          ],
        },
        {
          san: 'hxg6',
          mistake: true,
          text: {
            en: 'A mistake: the pawn leaves the h-file, and the rook stands there without a guard. The king had to go to d7 and give up only a pawn.',
            ru: 'Ошибка: пешка ушла с вертикали h, и ладья осталась без защиты. Надо было идти королём на d7 и терять только пешку.',
            kk: 'Қате: сарбаз h тік жолынан кетіп, тура қорғаусыз қалды. Патшамен d7 шаршысына жүріп, тек бір сарбаз беру керек еді.',
          },
          arrows: [['h5', 'h8']],
          squares: ['h8'],
        },
        {
          san: 'Qxh8',
          lead: {
            en: 'The h-file is open. What stands at the other end?',
            ru: 'Вертикаль h открыта. Кто стоит на другом конце?',
            kk: 'h тік жолы ашық. Екінші ұшында кім тұр?',
          },
          text: {
            en: 'A rook for a bishop, and the knight on g8 is attacked next. Your queen is deep in the corner, so make sure she keeps a way back.',
            ru: 'Ладья за слона, и следующий под боем — конь g8. Ферзь забрался в самый угол, так что следите, чтобы у него была дорога назад.',
            kk: 'Піл үшін тура, енді g8 шаршысындағы ат шабуыл астында. Уәзіріңіз түкпірдегі бұрышта, сондықтан қайтар жолын қадағалаңыз.',
          },
          arrows: [['h8', 'g8']],
          squares: ['h8'],
          wrong: [
            {
              san: 'Qxg6+',
              text: {
                en: 'The pawn looks nice with check, but the king steps to d7 and you are a bishop down. The rook was worth far more.',
                ru: 'Пешка с шахом — приятно, но король отойдёт на d7, и у вас не хватает слона. Ладья стоила куда дороже.',
                kk: 'Сарбазды шахпен алу жағымды, бірақ патша d7 шаршысына кетеді де, сізде бір піл кем болады. Бұрыштағы тура әлдеқайда қымбат еді.',
              },
            },
          ],
        },
        {
          san: 'Nf6',
          text: {
            en: 'The knight gets away from the queen and shuts her way back along the diagonal. Black hopes to catch her with the king on f7 and the bishop on g7.',
            ru: 'Конь ушёл от ферзя и перекрыл ему диагональ для отступления. Чёрные надеются его поймать: король на f7, слон на g7.',
            kk: 'Ат уәзірден қашып, оның диагональмен қайтар жолын жапты. Қаралар оны ұстамақ: патша f7 шаршысына, піл g7 шаршысына барады.',
          },
          arrows: [['f6', 'h7']],
          squares: ['g7', 'h8'],
        },
        {
          san: 'dxe5',
          lead: {
            en: 'The knight blocks your queen’s way home. Drive it off, and take something with the same move.',
            ru: 'Конь перекрыл ферзю дорогу домой. Прогоните его и заодно кое-что возьмите.',
            kk: 'Ат уәзірдің үйіне қайтар жолын жауып тұр. Оны қуып, сол жүріспен бірдеңе алыңыз.',
          },
          text: {
            en: 'The pawn comes back, attacks the knight, and soon the diagonal is open for the queen again. Three uses in one move.',
            ru: 'Пешка вернулась, напала на коня, и скоро диагональ для ферзя снова откроется. Три дела одним ходом.',
            kk: 'Сарбаз қайтарылды, атқа шабуыл жасалды, жақында уәзірге диагональ қайта ашылады. Бір жүріспен үш іс.',
          },
          arrows: [
            ['e5', 'f6'],
            ['h8', 'e5'],
          ],
          squares: ['f6'],
        },
        {
          san: 'Nfd7',
          text: {
            en: 'The knight goes back and attacks e5. The diagonal from h8 is open, so your queen guards that pawn from far away.',
            ru: 'Конь отступил и напал на e5. Но диагональ от h8 открыта, и ваш ферзь издалека защищает эту пешку.',
            kk: 'Ат шегініп, e5 сарбазына шабуыл жасады. Бірақ h8 шаршысынан басталатын диагональ ашық, уәзіріңіз бұл сарбазды алыстан қорғап тұр.',
          },
          arrows: [['d7', 'e5']],
          squares: ['e5'],
        },
        {
          san: 'Nf3',
          lead: {
            en: 'Your queen has fought alone so far. Bring out a helper that also guards the advanced pawn.',
            ru: 'До сих пор ферзь воевал один. Выведите помощника, который защитит и передовую пешку.',
            kk: 'Уәзір осы уақытқа дейін жалғыз соғысты. Алға шыққан сарбазды да қорғайтын көмекшіні шығарыңыз.',
          },
          text: {
            en: 'The knight holds e5 and is ready for g5, near the open king. Everything Black hoped for with f6 has turned round: the king has no cover, and your pawn is still on e5.',
            ru: 'Конь держит e5 и готов пойти на g5, поближе к раскрытому королю. Всё, на что рассчитывал ход f6, вышло наоборот: король открыт, а ваша пешка по-прежнему на e5.',
            kk: 'Ат e5 сарбазын ұстап, ашық патшаға жақын g5 шаршысына баруға дайын. f6 жүрісіндегі үміттің бәрі керісінше болды: патша ашық, ал сарбазыңыз әлі e5 шаршысында.',
          },
          arrows: [
            ['f3', 'e5'],
            ['f3', 'g5'],
            ['e1', 'g1'],
          ],
          also: [
            {
              san: 'Nc3',
              text: {
                en: 'This knight looks at b5 and d5. The one on the right guards e5 as well and lets you castle, so it goes first.',
                ru: 'Этот конь смотрит на b5 и d5. Но правый заодно защищает e5 и открывает дорогу рокировке, поэтому первым идёт он.',
                kk: 'Бұл ат b5 пен d5 шаршыларына қарайды. Бірақ оң жақтағысы e5 сарбазын да қорғап, рокировкаға жол ашады, сондықтан алдымен сол.',
              },
            },
          ],
        },
      ],
      end: {
        text: {
          en: 'You have a rook for a bishop and a pawn more, and the black king has nowhere to hide. Castle, bring the knight to c3 and the bishop to g5. If Black offers the queens with Qe7 and Qg7, accept: in a quiet game the extra material wins by itself.',
          ru: 'У вас ладья за слона и ещё лишняя пешка, а чёрному королю негде спрятаться. Рокируйтесь, коня на c3, слона на g5. Если чёрные предложат размен ферзей ходами Фe7 и Фg7, соглашайтесь: в спокойной игре лишний материал выигрывает сам.',
          kk: 'Сізде піл үшін тура, оған қоса бір сарбаз артық, ал қара патшаның тығылар жері жоқ. Рокировка жасаңыз, атты c3 шаршысына, пілді g5 шаршысына шығарыңыз. Қаралар Фe7 мен Фg7 арқылы уәзір айырбастауды ұсынса, келісіңіз: тыныш ойында артық материал өзі жеңіске жеткізеді.',
        },
        arrows: [
          ['e1', 'g1'],
          ['b1', 'c3'],
          ['c1', 'g5'],
        ],
        squares: ['e8', 'g6'],
      },
    },
  ],
  summary: {
    en: 'A pawn on e5 takes the king’s side from Black. Closed centre, clear plans.',
    ru: 'Пешка e5 отнимает у чёрных королевский фланг. Закрытый центр, ясные планы.',
    kk: 'e5 сарбазы патша қанатында қараларға орын бермейді. Орталық жабық, жоспар айқын.',
  },
};
