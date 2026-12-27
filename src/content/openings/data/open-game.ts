import type { Opening } from '../schema';

// 1... e5 for Black: what to do against the beginnings a club beginner really meets.
//
// The main line is the Italian with the jump to g5, the one that has to be known; the quiet 4. d3
// is answered in the overview. Then the Ruy Lopez with the pawns that catch the bishop on b3, the
// Scotch, the early queen and the King's Gambit.
export const opening: Opening = {
  id: 'open-game',
  summary: {
    en: 'You take your half of the centre at once. Lively games, and you must watch f7.',
    ru: 'Вы сразу берёте половину центра. Живая игра, и надо присматривать за f7.',
    kk: 'Орталықтың жартысын бірден аласыз. Қызу ойын, f7 сарбазына көз салып жүру керек.',
  },
  idea: [
    {
      text: {
        en: 'Your pawn stops White from taking the whole centre: a white pawn that comes to d4 can be exchanged. Your bishop on f8 is free as well.',
        ru: 'Ваша пешка не даёт белым забрать весь центр: если их пешка придёт на d4, её можно разменять. Заодно свободен слон f8.',
        kk: 'Сарбазыңыз ақтарға бүкіл орталықты алдырмайды: олардың сарбазы d4 шаршысына келсе, оны айырбастауға болады. f8 піліңізге де жол ашық.',
      },
      arrows: [
        ['e5', 'd4'],
        ['f8', 'c5'],
      ],
    },
    {
      at: { line: 'main', move: '3. Bc4' },
      text: {
        en: 'Your sore point is f7: until you castle, only the king protects it. Whenever a second white piece looks there, stop and think.',
        ru: 'Ваше больное место — f7: до рокировки её защищает только король. Как только туда посмотрит вторая белая фигура, остановитесь и подумайте.',
        kk: 'Осал жеріңіз — f7: рокировкаға дейін оны жалғыз патша қорғайды. Ол жерге екінші ақ тас қараса, тоқтап, ойланыңыз.',
      },
      arrows: [['c4', 'f7']],
      squares: ['f7'],
    },
    {
      at: { line: 'main', move: '3... Nf6' },
      text: {
        en: 'Most often White goes on quietly with d3. Then put the bishop on c5, the pawn on d6 and castle. If the knight jumps to g5 after that, castling has already protected f7.',
        ru: 'Чаще всего белые продолжают тихо, ходом d3. Тогда слон на c5, пешка на d6 и рокировка. Если конь прыгнет на g5 потом, f7 уже защищена рокировкой.',
        kk: 'Ақтар көбіне d3 жүріп, тыныш жалғастырады. Онда пілді c5, сарбазды d6 шаршысына қойып, рокировка жасаңыз. Ат содан кейін g5 шаршысына секірсе, f7 сарбазын рокировка қорғап қойған.',
      },
      arrows: [
        ['f8', 'c5'],
        ['d7', 'd6'],
        ['e8', 'g8'],
      ],
    },
    {
      at: { line: 'main', move: '4... d5' },
      text: {
        en: 'The best answer to an early attack is a blow in the centre. The pawn on d5 shuts the bishop’s diagonal and opens yours.',
        ru: 'Лучший ответ на раннюю атаку — удар в центре. Пешка на d5 закрывает диагональ белому слону и открывает вашему.',
        kk: 'Ерте шабуылға үздік жауап — орталыққа соққы. d5 шаршысындағы сарбаз ақ пілдің диагоналін жауып, сіздікін ашады.',
      },
      arrows: [
        ['d5', 'c4'],
        ['c8', 'g4'],
      ],
    },
  ],
  plans: {
    white: {
      at: { line: 'main', move: '3. Bc4' },
      text: {
        en: 'White aims at f7 and at the centre: a knight on g5 joins the bishop, or c3 prepares the push to d4. Nearly every early move of White’s serves one of these two aims, so ask of each which one it is.',
        ru: 'Белые целятся в f7 и в центр: либо конь с g5 помогает слону, либо c3 готовит ход d4. Почти каждый их ход в начале партии служит одной из этих целей. Спрашивайте себя, какой именно.',
        kk: 'Ақтар f7 сарбазы мен орталықты көздейді: не ат g5 шаршысынан пілге көмектеседі, не c3 жүрісі d4 жүрісін дайындайды. Партия басындағы жүрістерінің бәрі дерлік осы екі мақсаттың біріне қызмет етеді. Қайсысы екенін өзіңізден сұрап отырыңыз.',
      },
      arrows: [
        ['c4', 'f7'],
        ['f3', 'g5'],
        ['c2', 'c3'],
        ['d2', 'd4'],
      ],
    },
    black: {
      at: { line: 'main', move: '3... Nf6' },
      text: {
        en: 'You want your pieces out faster than White’s: attack something with every move, castle early, and strike with d5 as soon as it works. A pawn given for that is no loss as long as White’s pieces keep running.',
        ru: 'Ваша цель — вывести фигуры быстрее белых: каждым ходом на что-нибудь нападайте, рано рокируйтесь и бейте d5, как только это возможно. Отданной ради этого пешки не жаль, пока белые фигуры бегают.',
        kk: 'Мақсатыңыз — тастарды ақтардан тез шығару: әр жүріспен бірдеңеге шабуылдаңыз, ерте рокировка жасаңыз, мүмкіндік туса, d5 соққысын беріңіз. Ол үшін берілген сарбаз өкінішті емес, тек ақ тастар қашып жүрсе болғаны.',
      },
      arrows: [
        ['f6', 'e4'],
        ['e8', 'g8'],
        ['d7', 'd5'],
      ],
    },
  },
  lines: [
    {
      id: 'main',
      kind: 'main',
      title: {
        en: 'The Italian: the knight jumps to g5',
        ru: 'Итальянская: конь прыгает на g5',
        kk: 'Итальян партиясы: ат g5 шаршысына секіреді',
      },
      about: {
        en: 'The bishop comes to c4 and the knight to g5: f7 is attacked twice. This beats many beginners, because only one answer is good. You give a pawn, and White’s pieces run home while yours come out. The quiet 4. d3 is the next line.',
        ru: 'Слон выходит на c4, конь прыгает на g5, и f7 атакована дважды. Многие новички на этом попадаются: хороший ответ всего один. Вы отдаёте пешку, зато белые фигуры бегут домой, а ваши выходят в игру. Тихий ход 4. d3 — в следующем варианте.',
        kk: 'Піл c4 шаршысына шығады, ат g5 шаршысына секіреді, сонда f7 сарбазына екі тас шабуыл жасайды. Мұнда көп жаңадан бастаушы жеңіледі: жақсы жауап біреу ғана. Сіз сарбаз бересіз, есесіне ақ тастар үйіне қашады. Тыныш 4. d3 жүрісі келесі нұсқада.',
      },
      moves: [
        {
          san: 'e4',
          text: {
            en: 'White takes the centre and opens two diagonals. If you do nothing, d4 follows, and your pieces will be short of room.',
            ru: 'Белые занимают центр и открывают две диагонали. Если ничего не делать, следующим будет d4, и вашим фигурам станет тесно.',
            kk: 'Ақтар орталықты алып, екі диагональ ашты. Ештеңе істемесеңіз, келесі жүріс d4 болады да, тастарыңызға орын тарылады.',
          },
          arrows: [['d2', 'd4']],
          squares: ['e4'],
        },
        {
          san: 'e5',
          lead: {
            en: 'Take an equal share of the centre, face to face with the white pawn.',
            ru: 'Возьмите себе такую же долю центра — лицом к лицу с белой пешкой.',
            kk: 'Орталықтан тең үлес алыңыз: ақ сарбазға бетпе-бет тұрыңыз.',
          },
          text: {
            en: 'Now neither side owns the centre. The pawn guards d4 and f4, and the bishop on f8 can come out. It needs a protector, though, and White will ask for it at once.',
            ru: 'Теперь центр не принадлежит никому. Пешка держит d4 и f4, слон f8 может выйти. Но ей нужен защитник, и белые проверят это сразу.',
            kk: 'Енді орталық ешкімдікі емес. Сарбаз d4 пен f4 шаршыларын ұстайды, f8 пілі шыға алады. Бірақ оған қорғаушы керек, ақтар мұны бірден тексереді.',
          },
          arrows: [
            ['e5', 'd4'],
            ['f8', 'c5'],
          ],
          also: [
            {
              san: 'd5',
              text: {
                en: 'The Scandinavian: you attack the pawn instead of facing it. A sound opening with a page of its own here.',
                ru: 'Скандинавская защита: вы не встаёте напротив пешки, а нападаете на неё. Хороший дебют, у него здесь своя страница.',
                kk: 'Скандинавия қорғанысы: сарбазға қарсы тұрмай, оған шабуыл жасайсыз. Жақсы дебют, мұнда оның өз беті бар.',
              },
            },
            {
              san: 'c5',
              text: {
                en: 'The Sicilian: you guard d4 from the side and get an unbalanced game. It is good, but there is much more to learn.',
                ru: 'Сицилианская: вы держите d4 сбоку и получаете неравную, острую игру. Хорошо, но учить придётся гораздо больше.',
                kk: 'Сицилия қорғанысы: d4 шаршысын бүйірден ұстап, өткір ойын аласыз. Жақсы, бірақ үйренетіні әлдеқайда көп.',
              },
            },
          ],
        },
        {
          san: 'Nf3',
          text: {
            en: 'The first real threat of the game: the knight will take on e5 if you play something else.',
            ru: 'Первая настоящая угроза в партии: займётесь другим — и конь возьмёт на e5.',
            kk: 'Партиядағы алғашқы нақты қауіп: басқа нәрсемен айналыссаңыз, ат e5 сарбазын алады.',
          },
          arrows: [['f3', 'e5']],
        },
        {
          san: 'Nc6',
          lead: {
            en: 'Your centre pawn is attacked. Protect it with a piece, not with a pawn.',
            ru: 'Ваша центральная пешка под боем. Защитите её фигурой, а не пешкой.',
            kk: 'Орталықтағы сарбазыңыз шабуыл астында. Оны сарбазбен емес, тас шығарып қорғаңыз.',
          },
          text: {
            en: 'The pawn is safe and a piece is out. The knight has its eye on d4 too, the square White wants for the second pawn.',
            ru: 'Пешка в безопасности, и фигура уже в игре. А ещё конь присматривает за d4, куда белые хотят поставить вторую пешку.',
            kk: 'Сарбаз аман, бір тас ойынға шықты. Ат ақтар екінші сарбазын қойғысы келетін d4 шаршысына да қарап тұр.',
          },
          arrows: [
            ['c6', 'e5'],
            ['c6', 'd4'],
          ],
          also: [
            {
              san: 'Nf6',
              text: {
                en: 'The Petrov Defence: you attack e4 in return. After Nxe5 play d6 first and take on e4 only then. Good, but another opening.',
                ru: 'Русская партия: вы в ответ нападаете на e4. После К:e5 сначала d6 и только потом берите на e4. Хорошо, но это другой дебют.',
                kk: 'Петров қорғанысы: жауап ретінде e4 сарбазына шабуылдайсыз. К:e5 болса, алдымен d6, e4 сарбазын содан кейін алыңыз. Жақсы, бірақ басқа дебют.',
              },
            },
            {
              san: 'd6',
              text: {
                en: 'It protects the pawn and is solid. But your bishop on f8 is shut in, and White gets the centre with d4.',
                ru: 'Пешка защищена, и всё крепко. Но слон f8 заперт, а белые получают центр ходом d4.',
                kk: 'Сарбаз қорғалды, бәрі берік. Бірақ f8 пілі қамалып қалды, ал ақтар d4 жүрісімен орталықты алады.',
              },
            },
          ],
          wrong: [
            {
              san: 'f6',
              text: {
                en: 'This pawn protects e5 badly and opens the way to your king. The knight loses f6, and the white bishop on c4 will keep you from castling.',
                ru: 'Эта пешка плохо защищает e5 и открывает дорогу к королю. Конь остался без поля f6, а белый слон с c4 не даст рокироваться.',
                kk: 'Бұл сарбаз e5 сарбазын нашар қорғайды, патшаға жол ашады. Ат f6 шаршысынан айырылды, ал c4 шаршысынан ақ піл рокировкаға жол бермейді.',
              },
            },
            {
              san: 'Qf6',
              text: {
                en: 'The queen does a knight’s work and stands on the knight’s square. After Nc3 the jump to d5 or b5 will chase her.',
                ru: 'Ферзь делает работу коня и стоит на его поле. После Кc3 белый конь прыгнет на d5 или b5 и погонит его.',
                kk: 'Уәзір аттың жұмысын істеп, оның шаршысында тұр. Кc3 жүрісінен кейін ақ ат d5 не b5 шаршысына секіріп, оны қуады.',
              },
            },
          ],
        },
        {
          san: 'Bc4',
          text: {
            en: 'The Italian Game. The bishop looks past d5 at f7, the pawn that nobody but your king protects.',
            ru: 'Итальянская партия. Слон смотрит через d5 на f7 — пешку, которую защищает только король.',
            kk: 'Итальян партиясы. Піл d5 арқылы f7 сарбазына қарайды, ал оны патшаңыздан басқа ешкім қорғамайды.',
          },
          arrows: [['c4', 'f7']],
          squares: ['f7'],
        },
        {
          san: 'Nf6',
          lead: {
            en: 'White has left the pawn on e4 without protection. Bring out a piece against it.',
            ru: 'Белые оставили пешку e4 без защиты. Выведите фигуру, которая на неё нападёт.',
            kk: 'Ақтар e4 сарбазын қорғаусыз қалдырды. Оған шабуыл жасайтын тас шығарыңыз.',
          },
          text: {
            en: 'A counter-attack: White must think of e4 before anything else. And with this knight out you are close to castling, which is the best medicine for f7.',
            ru: 'Встречное нападение: сначала белым надо подумать о e4. А ещё рокировка теперь близко, и для f7 это лучшее лекарство.',
            kk: 'Қарсы шабуыл: ақтар алдымен e4 сарбазын ойлауы керек. Оған қоса рокировка жақындады, ал f7 үшін бұл — ең жақсы ем.',
          },
          arrows: [['f6', 'e4']],
          squares: ['e4'],
          also: [
            {
              san: 'Bc5',
              text: {
                en: 'Just as good, and calmer: nobody can jump to g5, because your queen still sees that square. Here you learn the more active knight.',
                ru: 'Ничуть не хуже и спокойнее: на g5 никто не прыгнет, это поле видит ваш ферзь. Здесь мы учим более активный ход конём.',
                kk: 'Бұл да кем емес, әрі тынышырақ: g5 шаршысына ешкім секіре алмайды, оны уәзіріңіз көріп тұр. Мұнда белсендірек жүрісті, атты үйренеміз.',
              },
            },
          ],
          wrong: [
            {
              san: 'Nd4',
              text: {
                en: 'A trick that hopes for Nxe5. White takes the knight instead, and your pawn on d4 stands alone while no other piece is out.',
                ru: 'Уловка в расчёте на К:e5. Но белые просто возьмут коня, и ваша пешка d4 останется одна, а фигуры все дома.',
                kk: 'К:e5 жүрісінен үміттенген айла. Ақтар оның орнына атты алады: d4 сарбазыңыз жалғыз қалады, ал басқа тас шыққан жоқ.',
              },
            },
          ],
        },
        {
          san: 'Ng5',
          text: {
            en: 'Bishop and knight both hit f7. If the knight takes there, it attacks your queen and rook together. Your own knight on f6 stops the queen from taking on g5.',
            ru: 'Слон и конь вместе бьют на f7. Возьмёт конь — нападёт сразу на ферзя и ладью. А взять на g5 ферзём мешает ваш же конь f6.',
            kk: 'Піл мен ат бірге f7 сарбазына шабуыл жасады. Ат алса, уәзір мен тураңызға қатар шабуылдайды. Ал уәзіріңізге g5 шаршысында алуға өз атыңыз кедергі.',
          },
          arrows: [
            ['g5', 'f7'],
            ['c4', 'f7'],
          ],
          squares: ['f7'],
        },
        {
          san: 'd5',
          lead: {
            en: 'You cannot protect f7 a second time. So cut one of the attackers off from it.',
            ru: 'Второй раз защитить f7 нечем. Значит, отрежьте от неё одного из нападающих.',
            kk: 'f7 сарбазын екінші рет қорғайтын ештеңе жоқ. Демек, шабуылдап тұрғандардың бірінің жолын жабыңыз.',
          },
          text: {
            en: 'The pawn blocks the bishop, attacks it and frees yours on c8. It costs a pawn for a time, and it is still the only good move: everything else leaves f7 to White.',
            ru: 'Пешка перекрыла слона, напала на него и освободила вашего на c8. Она на время теряется, и всё же это единственный хороший ход: остальные отдают f7.',
            kk: 'Сарбаз ақ пілдің жолын жауып, оған шабуыл жасады және c8 піліңізді босатты. Ол уақытша беріледі, бірақ жалғыз жақсы жүріс осы: қалғандары f7 сарбазын береді.',
          },
          arrows: [
            ['d5', 'c4'],
            ['c8', 'g4'],
          ],
          wrong: [
            {
              san: 'd6',
              text: {
                en: 'The knight takes on f7 and attacks queen and rook. If the king takes it, he is in the line of the bishop: that is not allowed. The rook is lost.',
                ru: 'Конь возьмёт на f7 с нападением на ферзя и ладью. Королю брать нельзя: поле держит слон. Ладья потеряна.',
                kk: 'Ат f7 сарбазын алып, уәзір мен тураға шабуыл жасайды. Патша ала алмайды: ол шаршыны піл ұстап тұр. Турадан айырыласыз.',
              },
            },
            {
              san: 'Bc5',
              text: {
                en: 'A famous wild answer, but White has a calm one: Bxf7+, the king moves, the bishop goes home. You are a pawn down and cannot castle.',
                ru: 'Знаменитый лихой ответ, но у белых есть спокойный: С:f7+, король уходит, слон отступает. У вас нет пешки и нет рокировки.',
                kk: 'Атақты батыл жауап, бірақ ақтарда сабырлысы бар: С:f7+, патша кетеді, піл шегінеді. Бір сарбазыңыз кем, рокировка да жоқ.',
              },
            },
          ],
        },
        {
          san: 'exd5',
          text: {
            en: 'White takes with the pawn and attacks your knight on c6. Your hand reaches for the pawn on d5 by itself: hold it back.',
            ru: 'Белые взяли пешкой и напали на коня c6. Рука сама тянется взять на d5 — удержите её.',
            kk: 'Ақтар сарбазбен алып, c6 шаршысындағы атқа шабуыл жасады. Қол өзі d5 сарбазына созылады, бірақ сабыр етіңіз.',
          },
          arrows: [['d5', 'c6']],
          squares: ['d5'],
        },
        {
          san: 'Na5',
          lead: {
            en: 'Your knight is attacked. Let it attack the piece that carries White’s whole plan.',
            ru: 'Конь под боем. Пусть он сам нападёт на фигуру, на которой держится весь план белых.',
            kk: 'Атыңыз шабуыл астында. Ол ақтардың бүкіл жоспары сүйенген тасқа өзі шабуыл жасасын.',
          },
          text: {
            en: 'The knight is safe and hits the bishop on c4. White has to look after it, and f7 can breathe. A knight at the edge is rarely good, but here it wins time.',
            ru: 'Конь в безопасности и бьёт на слона c4. Белым надо его спасать, и f7 можно не трогать. На краю коню редко хорошо, но здесь он выигрывает время.',
            kk: 'Ат аман, c4 піліне шабуыл жасап тұр. Ақтар пілін құтқаруы керек, f7 де тыныстап қалды. Шеттегі ат сирек жақсы болады, бірақ мұнда уақыт ұтады.',
          },
          arrows: [['a5', 'c4']],
          wrong: [
            {
              san: 'Nxd5',
              text: {
                en: 'White gives a knight on f7 to bring out your king, and Qf3+ attacks him and the knight on d5. He has to walk to e6, into the middle of the board.',
                ru: 'Белые отдадут коня на f7, чтобы вытащить короля, а Фf3+ нападёт и на него, и на коня d5. Королю придётся идти на e6, в середину доски.',
                kk: 'Ақтар патшаңызды шығару үшін f7 шаршысында атын береді, ал Фf3+ оған да, d5 шаршысындағы атқа да шабуыл жасайды. Патша e6 шаршысына, тақта ортасына шығуға мәжбүр.',
              },
            },
          ],
        },
        {
          san: 'Bb5+',
          text: {
            en: 'The bishop saves itself with check. You can block, and you can block with an attack.',
            ru: 'Слон спасся с шахом. Закрыться можно по-разному, а лучше — с нападением.',
            kk: 'Піл шахпен құтылды. Шахты жабуға болады, ал шабуыл жасап жапқан тіпті жақсы.',
          },
          arrows: [['b5', 'e8']],
        },
        {
          san: 'c6',
          lead: {
            en: 'Cover the check so that the bishop is attacked again, even if it costs another pawn for a move.',
            ru: 'Закройтесь от шаха так, чтобы слон снова попал под бой, пусть даже на ход уйдёт ещё одна пешка.',
            kk: 'Шахты піл қайтадан шабуыл астында қалатындай етіп жабыңыз, оған бір жүріске тағы бір сарбаз кетсе де.',
          },
          text: {
            en: 'The bishop has to move a third time, or White takes and opens the b-file for your rook. With the bishop on d7 White would simply keep the pawn in peace.',
            ru: 'Слону ходить в третий раз, а если белые возьмут, вертикаль b откроется для вашей ладьи. Закройся вы слоном на d7, белые спокойно сохранили бы пешку.',
            kk: 'Піл үшінші рет жүруі керек, ал ақтар алса, b тік жолы тураңызға ашылады. d7 шаршысында пілмен жапсаңыз, ақтар сарбазын алаңсыз сақтап қалар еді.',
          },
          arrows: [
            ['c6', 'b5'],
            ['c6', 'd5'],
          ],
          also: [
            {
              san: 'Bd7',
              text: {
                en: 'You get your pieces out. But White keeps the extra pawn and is not hurried.',
                ru: 'Фигуры выходят. Но белые сохраняют лишнюю пешку, и никто их не торопит.',
                kk: 'Тастар шығады. Бірақ ақтар артық сарбазын сақтайды, оларды ешкім асықтырмайды.',
              },
            },
          ],
        },
        {
          san: 'dxc6',
          text: {
            en: 'White has two extra pawns for a moment. Take back at once: the pawn on c6 has its eye on b7 as well.',
            ru: 'На миг у белых две лишние пешки. Берите сразу: пешка c6 смотрит ещё и на b7.',
            kk: 'Бір сәтке ақтарда екі сарбаз артық. Бірден қайтарып алыңыз: c6 сарбазы b7 шаршысына да көз тігіп тұр.',
          },
          arrows: [['c6', 'b7']],
        },
        {
          san: 'bxc6',
          lead: {
            en: 'Take back with the piece that attacks the bishop at the same time.',
            ru: 'Возьмите тем, что заодно нападёт на слона.',
            kk: 'Пілге де шабуыл жасайтын тасыңызбен қайтарып алыңыз.',
          },
          text: {
            en: 'The bishop is hit once more. You are a pawn down, and look what for: three of White’s first eight moves will have gone to this bishop.',
            ru: 'Слон снова под боем. У вас нет одной пешки, но посмотрите, за что: белые тратят на этого слона ход за ходом.',
            kk: 'Піл тағы да шабуыл астында. Бір сарбазыңыз кем, бірақ не үшін екеніне қараңыз: ақтар осы пілге жүріс соңынан жүріс жұмсап жатыр.',
          },
          arrows: [
            ['c6', 'b5'],
            ['a8', 'b8'],
          ],
          also: [
            {
              san: 'Nxc6',
              text: {
                en: 'The knight comes back to the centre, and that is sound. But the bishop is left in peace, and White gets time to castle.',
                ru: 'Конь возвращается в центр, это надёжно. Но слона никто не трогает, и белые успевают рокироваться.',
                kk: 'Ат орталыққа қайтады, бұл сенімді. Бірақ пілге ешкім тимейді, ақтар рокировка жасап үлгереді.',
              },
            },
          ],
          wrong: [
            {
              san: 'a6',
              text: {
                en: 'You attack the bishop and leave the pawn: it takes on b7 with check from behind, and next it takes your rook on a8.',
                ru: 'Вы напали на слона, а пешку оставили: она возьмёт на b7, откроет шах слоном, а потом заберёт ладью a8.',
                kk: 'Пілге шабуыл жасап, сарбазды қалдырдыңыз: ол b7 сарбазын алып, піл шахын ашады, содан кейін a8 турасын алады.',
              },
            },
          ],
        },
        {
          san: 'Be2',
          text: {
            en: 'The bishop goes home at last. White’s only other piece in play is the knight on g5, and that one is standing in the open.',
            ru: 'Слон наконец вернулся домой. Кроме него у белых в игре только конь g5, да и тот стоит на виду.',
            kk: 'Піл ақыры үйіне қайтты. Одан басқа ақтардың ойындағы тасы — g5 шаршысындағы ат қана, оның өзі ашықта тұр.',
          },
          squares: ['g5', 'e2'],
        },
        {
          san: 'h6',
          lead: {
            en: 'The other attacker of f7 is still there. Send it home too.',
            ru: 'Второй нападающий на f7 ещё на месте. Отправьте домой и его.',
            kk: 'f7 сарбазына шабуылдаған екінші тас әлі орнында. Оны да үйіне қайтарыңыз.',
          },
          text: {
            en: 'The knight must go back, and the attack on f7 is over. In the meantime your pawns get ready to follow it.',
            ru: 'Коню надо отступать, и с атакой на f7 покончено. А ваши пешки уже готовы гнать его дальше.',
            kk: 'Ат шегінуге мәжбүр, f7 сарбазына шабуыл бітті. Ал сарбаздарыңыз оны әрі қарай қууға дайын.',
          },
          arrows: [['h6', 'g5']],
          squares: ['f7'],
          wrong: [
            {
              san: 'Nd5',
              text: {
                en: 'Your queen attacks the knight on g5, but d3 lets the bishop from c1 protect it, and it stays where it annoys you.',
                ru: 'Ферзь напал на коня g5, но после d3 его защитит слон c1, и конь останется там, где он вам мешает.',
                kk: 'Уәзіріңіз g5 шаршысындағы атқа шабуыл жасады, бірақ d3 жүрісінен кейін оны c1 пілі қорғайды, ол сізге кедергі болып қала береді.',
              },
            },
            {
              san: 'Bd6',
              text: {
                en: 'A good square, but too early: d3 stops your e-pawn from going forward, and the knight finds e4.',
                ru: 'Поле хорошее, но рано: ход d3 остановит вашу пешку e, а конь получит поле e4.',
                kk: 'Шаршы жақсы, бірақ ерте: d3 жүрісі e сарбазыңызды тоқтатады, ал ат e4 шаршысына ие болады.',
              },
            },
          ],
        },
        {
          san: 'Nf3',
          text: {
            en: 'Back it goes, with a look at e5. White hopes to play d3 next and stand comfortably with an extra pawn.',
            ru: 'Конь вернулся и поглядывает на e5. Белые надеются сыграть d3 и спокойно стоять с лишней пешкой.',
            kk: 'Ат қайтып келіп, e5 сарбазына қарап тұр. Ақтар d3 жүріп, артық сарбазбен алаңсыз тұрмақшы.',
          },
          arrows: [['f3', 'e5']],
        },
        {
          san: 'e4',
          lead: {
            en: 'The pawn is attacked. Do not protect it: use it to give the knight no rest.',
            ru: 'Пешка под боем. Не защищайте её, а погоните ею коня дальше.',
            kk: 'Сарбаз шабуыл астында. Оны қорғамаңыз, керісінше сонымен атты қуыңыз.',
          },
          text: {
            en: 'The knight has to move a fourth time. The pawn takes away d3 and f3 from White’s pieces, and that keeps them cramped for a long time.',
            ru: 'Коню ходить уже в четвёртый раз. А пешка отняла у белых поля d3 и f3, и их фигурам ещё долго будет тесно.',
            kk: 'Ат төртінші рет жүруге мәжбүр. Ал сарбаз ақ тастардан d3 пен f3 шаршыларын тартып алды, оларға ұзақ уақыт тар болады.',
          },
          arrows: [['e4', 'f3']],
          squares: ['d3', 'f3'],
          wrong: [
            {
              san: 'Bd6',
              text: {
                en: 'It protects the pawn, but White plays d3 and your pawn can no longer go to e4. The initiative you paid for is gone.',
                ru: 'Пешка защищена, но белые сыграют d3, и на e4 ей уже не пойти. А за эту инициативу вы и отдали пешку.',
                kk: 'Сарбаз қорғалды, бірақ ақтар d3 жүреді, енді ол e4 шаршысына бара алмайды. Ал сіз сарбазды дәл осы тегеурін үшін берген едіңіз.',
              },
            },
            {
              san: 'Qd5',
              text: {
                en: 'The queen protects e5, and Nc3 attacks her with gain of time. Now White is the one who develops quickly.',
                ru: 'Ферзь защищает e5, но Кc3 нападёт на него и выиграет ход. Теперь уже белые быстро развиваются.',
                kk: 'Уәзір e5 сарбазын қорғайды, бірақ Кc3 оған шабуыл жасап, жүріс ұтады. Енді тез өрістейтін — ақтар.',
              },
            },
          ],
        },
        {
          san: 'Ne5',
          text: {
            en: 'The knight goes forward, where it looks proud. But only pawns could give it lasting support, and none is there yet.',
            ru: 'Конь пошёл вперёд и выглядит гордо. Но прочно поддержать его могут только пешки, а их рядом пока нет.',
            kk: 'Ат алға шығып, айбатты көрінеді. Бірақ оны тек сарбаздар берік қолдай алады, ал олар әзірге жоқ.',
          },
          squares: ['e5'],
        },
        {
          san: 'Bd6',
          lead: {
            en: 'Bring out a bishop and chase the knight once again with the same move.',
            ru: 'Выведите слона и тем же ходом снова потревожьте коня.',
            kk: 'Піл шығарып, сол жүріспен атты тағы мазалаңыз.',
          },
          text: {
            en: 'The bishop attacks the knight and looks on towards h2, where White will castle. You are ready to castle yourself.',
            ru: 'Слон напал на коня и смотрит дальше, на h2, куда белые будут рокироваться. А вы сами уже готовы к рокировке.',
            kk: 'Піл атқа шабуыл жасап, одан әрі h2 сарбазына қарайды, ал ақтар сол жаққа рокировка жасайды. Өзіңіз де рокировкаға дайынсыз.',
          },
          arrows: [
            ['d6', 'e5'],
            ['e5', 'h2'],
          ],
          also: [
            {
              san: 'Bc5',
              text: {
                en: 'This bishop looks at f2. The move of the line asks the knight a question at once, so it is easier to play on from.',
                ru: 'Слон смотрит на f2. Но ход варианта сразу задаёт вопрос коню, и продолжать после него проще.',
                kk: 'Піл f2 сарбазына қарайды. Бірақ нұсқадағы жүріс атқа бірден сұрақ қояды, одан әрі ойнау оңайырақ.',
              },
            },
          ],
          wrong: [
            {
              san: 'Qd5',
              text: {
                en: 'White protects the knight with d4. If you take that pawn in passing, the knight takes back, and your queen is only waiting for Nc3.',
                ru: 'Белые защитят коня ходом d4. Возьмёте на проходе — конь возьмёт назад, а ферзя уже ждёт Кc3.',
                kk: 'Ақтар атты d4 жүрісімен қорғайды. Оны өткелде алсаңыз, ат қайтарып алады, ал уәзіріңізді Кc3 күтіп тұр.',
              },
            },
          ],
        },
      ],
      end: {
        text: {
          en: 'You are a pawn down, and White has two pieces out against your three. Do not rush to win it back: castle, put a rook on e8 and play c5 against the centre. The knight on a5 comes back by b7. The pawn on e4 is your pride, so protect it.',
          ru: 'У вас нет пешки, зато в игре три фигуры против двух. Не спешите отыгрываться: рокируйтесь, ладью на e8, потом c5 против центра. Конь a5 вернётся через b7. Пешка e4 — ваша гордость, берегите её.',
          kk: 'Бір сарбазыңыз кем, есесіне ойында екі тасқа қарсы үш тасыңыз бар. Қайтарып алуға асықпаңыз: рокировка жасаңыз, тура e8 шаршысына, сосын орталыққа қарсы c5. a5 шаршысындағы ат b7 арқылы қайтады. e4 сарбазы — мақтанышыңыз, оны сақтаңыз.',
        },
        arrows: [
          ['e8', 'g8'],
          ['c6', 'c5'],
          ['a5', 'b7'],
          ['d6', 'e5'],
        ],
      },
    },
    {
      id: 'quiet-italian',
      kind: 'line',
      title: {
        en: 'The quiet Italian and the pin on g5',
        ru: 'Тихая итальянская и связка с g5',
        kk: 'Тыныш итальян партиясы және g5 байламы',
      },
      about: {
        en: 'White plays the bishop to c4 and protects everything with d3. Most of your games will go like this. Watch what happens when White pins your knight from g5 while your king is still in the centre: then the pawns in front of it may go forward.',
        ru: 'Белые ставят слона на c4 и всё защищают ходом d3. Так пойдёт большинство ваших партий. Смотрите, что будет, если белые свяжут коня с g5, пока ваш король ещё в центре: тогда пешкам можно идти вперёд.',
        kk: 'Ақтар пілді c4 шаршысына қойып, бәрін d3 жүрісімен қорғайды. Партияларыңыздың көбі осылай өтеді. Патшаңыз әлі орталықта тұрғанда ақтар атты g5 шаршысынан байласа не болатынына қараңыз: онда сарбаздар алға жүре алады.',
      },
      from: { line: 'main', move: '3... Nf6' },
      moves: [
        {
          san: 'd3',
          text: {
            en: 'A calm answer: e4 is protected and the bishop on c1 is let out. White is in no hurry, so you need not be either.',
            ru: 'Спокойный ответ: e4 защищена, слон c1 выпущен. Белые никуда не спешат, так что и вам незачем.',
            kk: 'Сабырлы жауап: e4 қорғалды, c1 піліне жол ашылды. Ақтар асықпайды, сізге де асығудың қажеті жоқ.',
          },
          arrows: [['d3', 'e4']],
        },
        {
          san: 'Bc5',
          lead: {
            en: 'One bishop can come out to a square from which it sees White’s weak point, f2.',
            ru: 'Один из слонов может выйти туда, откуда видно слабое место белых — f2.',
            kk: 'Бір піліңіз ақтардың осал жері — f2 көрінетін шаршыға шыға алады.',
          },
          text: {
            en: 'White has a bishop against f7, you have one against f2. It leaves e7 free too, and the way for castling is open.',
            ru: 'У белых слон против f7, у вас — против f2. И путь для рокировки открыт.',
            kk: 'Ақтардың пілі f7 сарбазына қарсы, сіздікі f2 сарбазына қарсы тұр. Рокировкаға да жол ашылды.',
          },
          arrows: [['c5', 'f2']],
          squares: ['f2'],
          also: [
            {
              san: 'Be7',
              text: {
                en: 'Modest and very solid: the knight on f6 can never be pinned. The bishop only has less to look at.',
                ru: 'Скромно и очень крепко: коня f6 уже не свяжут. Просто слону оттуда меньше видно.',
                kk: 'Қарапайым әрі өте берік: f6 шаршысындағы атты енді байлай алмайды. Тек пілдің ол жерден көретіні аз.',
              },
            },
          ],
          wrong: [
            {
              san: 'Na5',
              text: {
                en: 'You chase the bishop and forget e5: White takes the pawn, and after you take on c4 the d-pawn takes back.',
                ru: 'Вы гонитесь за слоном и забываете про e5: белые берут пешку, а после размена на c4 она так и остаётся лишней.',
                kk: 'Пілді қуамын деп e5 сарбазын ұмыттыңыз: ақтар оны алады, c4 шаршысындағы айырбастан кейін де ол артық болып қалады.',
              },
            },
          ],
        },
        {
          san: 'O-O',
          text: {
            en: 'White castles first. Remember that: the white king has chosen its side, and yours is still free to choose.',
            ru: 'Белые рокируются первыми. Запомним это: их король сторону уже выбрал, а ваш ещё волен выбирать.',
            kk: 'Ақтар бірінші болып рокировка жасады. Есте сақтаңыз: олардың патшасы қанатын таңдап қойды, ал сіздікі әлі таңдай алады.',
          },
          squares: ['g1', 'e8'],
        },
        {
          san: 'd6',
          lead: {
            en: 'One light piece cannot get out yet, and e5 could use a second guard. A small pawn move does both.',
            ru: 'Одной лёгкой фигуре пока не выйти, и для e5 нужен второй защитник. Всё это сделает скромный ход пешкой.',
            kk: 'Бір жеңіл тас әлі шыға алмай тұр, e5 сарбазына да екінші қорғаушы керек. Екеуін де кішкентай сарбаз жүрісі шешеді.',
          },
          text: {
            en: 'e5 stands firm, and the bishop on c8 looks out to g4. The pawn could not do this earlier: with d6 first, your other bishop would sit behind it.',
            ru: 'Пешка e5 стоит твёрдо, а слон c8 смотрит на g4. Раньше этот ход был бы хуже: другой слон остался бы за пешкой.',
            kk: 'e5 берік тұр, ал c8 пілі g4 шаршысына қарап тұр. Бұл жүрісті ертерек жасасаңыз, екінші піліңіз сарбаздың артында қалар еді.',
          },
          arrows: [
            ['d6', 'e5'],
            ['c8', 'g4'],
          ],
          also: [
            {
              san: 'O-O',
              text: {
                en: 'Quite good. In this line you wait with it, because White likes to pin the knight from g5, and then a king on g8 gets in the way of g5.',
                ru: 'Вполне хорошо. Но здесь мы с рокировкой ждём: белые любят связку с g5, а с королём на g8 трудно ответить пешкой g.',
                kk: 'Әбден жақсы. Бірақ мұнда рокировканы күтеміз: ақтар g5 шаршысынан байлағанды ұнатады, ал патша g8 шаршысында болса, g сарбазымен жауап беру қиын.',
              },
            },
          ],
          wrong: [
            {
              san: 'Ng4',
              text: {
                en: 'It looks at f2, but White takes on f7 with check, and Ng5+ follows: the white queen picks up your knight on g4.',
                ru: 'Конь смотрит на f2, но белые возьмут на f7 с шахом, потом Кg5+, и белый ферзь заберёт вашего коня g4.',
                kk: 'Ат f2 сарбазына қарайды, бірақ ақтар f7 сарбазын шахпен алады, сосын Кg5+, сонда ақ уәзір g4 шаршысындағы атыңызды алады.',
              },
            },
            {
              san: 'Nd4',
              text: {
                en: 'The knight leaves e5 alone, and White simply takes the pawn. Two of your pieces are out, and they do not work together.',
                ru: 'Конь бросил e5, и белые просто берут пешку. Фигуры вышли, но друг другу не помогают.',
                kk: 'Ат e5 сарбазын тастап кетті, ақтар оны ала салады. Тастар шықты, бірақ бір-біріне көмектеспейді.',
              },
            },
          ],
        },
        {
          san: 'c3',
          text: {
            en: 'White prepares d4, and the pawn would then hit your bishop on c5. Also b4 is possible now, with the same aim.',
            ru: 'Белые готовят d4, и эта пешка нападёт на слона c5. С той же целью теперь возможно и b4.',
            kk: 'Ақтар d4 жүрісін дайындады, сонда бұл сарбаз c5 піліне шабуыл жасайды. Сол мақсатпен b4 жүруге де болады.',
          },
          arrows: [
            ['d3', 'd4'],
            ['b2', 'b4'],
          ],
        },
        {
          san: 'a6',
          lead: {
            en: 'White’s pawns are coming for your bishop. Prepare a hiding place for it with a pawn move.',
            ru: 'Белые пешки собираются на вашего слона. Приготовьте ему укрытие ходом пешки.',
            kk: 'Ақ сарбаздар піліңізге бет алды. Сарбаз жүрісімен оған тығылатын жер дайындаңыз.',
          },
          text: {
            en: 'The bishop now has a7, where it stays on its diagonal and no pawn reaches it. Without this move b4 and a4 could one day catch it on b6.',
            ru: 'Теперь у слона есть поле a7: там он на той же диагонали, и пешки его не достанут. Без этого хода его могли бы поймать на b6 пешками b и a.',
            kk: 'Енді пілдің a7 шаршысы бар: ол сол диагональда қалады, сарбаздар оған жете алмайды. Бұл жүріссіз оны b6 шаршысында a мен b сарбаздары ұстап алуы мүмкін еді.',
          },
          squares: ['a7'],
          arrows: [['c5', 'a7']],
          also: [
            {
              san: 'O-O',
              text: {
                en: 'Good and natural. You then have to live with a bishop on g5, though: your pawns can no longer drive it off without baring the king.',
                ru: 'Хорошо и естественно. Но тогда придётся терпеть слона на g5: прогнать его пешками, не раскрывая короля, уже нельзя.',
                kk: 'Жақсы әрі табиғи. Бірақ онда g5 шаршысындағы пілге шыдауға тура келеді: патшаны ашпай, оны сарбаздармен қуа алмайсыз.',
              },
            },
            {
              san: 'Bb6',
              text: {
                en: 'The bishop leaves before anything attacks it. Sound; from a7 it is only a little safer from the pawns.',
                ru: 'Слон уходит заранее. Надёжно, просто на a7 от пешек ещё чуть безопаснее.',
                kk: 'Піл алдын ала кетеді. Сенімді, тек a7 шаршысында сарбаздардан сәл қауіпсіздеу.',
              },
            },
          ],
          wrong: [
            {
              san: 'Ng4',
              text: {
                en: 'A lone jump: b4 drives your bishop away and h3 the knight. White has gained two useful moves.',
                ru: 'Прыжок в одиночку: b4 прогонит слона, h3 — коня. Белые выиграли два полезных хода.',
                kk: 'Жалғыз секіріс: b4 пілді, h3 атты қуады. Ақтар екі пайдалы жүріс ұтады.',
              },
            },
          ],
        },
        {
          san: 'Bg5',
          text: {
            en: 'The pin you will see again and again: the knight on f6 cannot move without giving up the queen. But White has done it before you castled, and that matters.',
            ru: 'Связка, которую вы увидите ещё не раз: конь f6 не может уйти, за ним ферзь. Но белые поторопились: вы ещё не рокировались, и это важно.',
            kk: 'Қайта-қайта кездесетін байлам: f6 шаршысындағы ат кете алмайды, артында уәзір тұр. Бірақ ақтар асықты: сіз әлі рокировка жасаған жоқсыз, бұл маңызды.',
          },
          arrows: [['g5', 'd8']],
          squares: ['f6'],
        },
        {
          san: 'h6',
          lead: {
            en: 'Ask the bishop whether it means to exchange or to go.',
            ru: 'Спросите слона, что он выбирает: размен или отступление.',
            kk: 'Пілден сұраңыз: айырбастай ма, әлде кете ме?',
          },
          text: {
            en: 'If White takes on f6, your queen takes back and stands well, and you have the two bishops. If the bishop goes to h4, you have one more move in store.',
            ru: 'Возьмут на f6 — вы возьмёте ферзём, он встанет хорошо, и у вас останутся два слона. Уйдёт слон на h4 — у вас в запасе ещё один ход.',
            kk: 'f6 шаршысында алса, уәзірмен қайтарасыз: ол жақсы орналасады, екі піліңіз де қалады. Піл h4 шаршысына кетсе, сізде тағы бір жүріс дайын.',
          },
          arrows: [['h6', 'g5']],
          also: [
            {
              san: 'Ba7',
              text: {
                en: 'Useful in any case. Yet the bishop on g5 is the more urgent guest: ask it first.',
                ru: 'Полезно в любом случае. Но гость на g5 важнее: сначала разберитесь с ним.',
                kk: 'Қалай болғанда да пайдалы. Бірақ g5 шаршысындағы «қонақ» шұғылырақ: алдымен соны анықтаңыз.',
              },
            },
          ],
        },
        {
          san: 'Bh4',
          text: {
            en: 'The bishop keeps the pin. White expects you to castle now, and then the pin would really hurt.',
            ru: 'Слон сохраняет связку. Белые ждут, что вы сейчас рокируетесь: вот тогда она стала бы по-настоящему неприятной.',
            kk: 'Піл байламды сақтады. Ақтар қазір рокировка жасағаныңызды күтіп отыр: байлам сонда шынымен жайсыз болар еді.',
          },
          arrows: [['h4', 'd8']],
        },
        {
          san: 'g5',
          lead: {
            en: 'Your king is not on g8, so the pawns there have no house to guard. Break the pin.',
            ru: 'Вашего короля на g8 нет, и пешкам там некого охранять. Снимите связку.',
            kk: 'Патшаңыз g8 шаршысында емес, ол жақтағы сарбаздардың күзететіні жоқ. Байламды бұзыңыз.',
          },
          text: {
            en: 'The pin is gone, and the pawn gains room towards the white king. With your own king on g8 the same move would be risky: White could give the knight on g5 for two pawns and an attack.',
            ru: 'Связки нет, а пешка идёт в сторону белого короля. Стой ваш король на g8, ход был бы рискованным: белые могли бы отдать коня на g5 за две пешки и атаку.',
            kk: 'Байлам жоқ, сарбаз ақ патшаға қарай жылжыды. Өз патшаңыз g8 шаршысында тұрса, бұл жүріс қатерлі болар еді: ақтар g5 шаршысында атын екі сарбаз бен шабуыл үшін бере алатын.',
          },
          arrows: [['g5', 'h4']],
          squares: ['g8'],
          also: [
            {
              san: 'Ba7',
              text: {
                en: 'You may wait: White cannot do much with the pin yet. But why not get rid of it at once.',
                ru: 'Можно и подождать: пока связка белым мало что даёт. Но проще избавиться от неё сразу.',
                kk: 'Күте тұруға болады: байлам ақтарға әзірге көп нәрсе бермейді. Бірақ одан бірден құтылған оңай.',
              },
            },
            {
              san: 'O-O',
              text: {
                en: 'Playable, but now the pin stays: with the king on g8 you would not like to push the g-pawn.',
                ru: 'Играть можно, но связка остаётся: с королём на g8 пешку g двигать уже не хочется.',
                kk: 'Ойнауға болады, бірақ байлам қалады: патша g8 шаршысында тұрғанда g сарбазын жылжытқыңыз келмейді.',
              },
            },
          ],
        },
        {
          san: 'Bg3',
          text: {
            en: 'The bishop looks at e5 from here, but your pawn on d6 holds everything. It has little to do behind your pawn on g5.',
            ru: 'Отсюда слон смотрит на e5, но пешка d6 всё держит. Больше дел у него тут почти нет.',
            kk: 'Піл бұл жерден e5 сарбазына қарайды, бірақ d6 сарбазыңыз бәрін ұстап тұр. Одан басқа оның жұмысы жоқтың қасы.',
          },
          arrows: [['g3', 'e5']],
        },
        {
          san: 'Ba7',
          lead: {
            en: 'White can still attack one of your bishops with b4 or d4. Step out of the way in good time.',
            ru: 'Белые всё ещё могут напасть на одного из слонов ходом b4 или d4. Уйдите заранее.',
            kk: 'Ақтар бір піліңізге b4 не d4 жүрісімен әлі шабуыл жасай алады. Алдын ала кетіңіз.',
          },
          text: {
            en: 'Now d4 gains no time for White, and the bishop still looks at f2 from far away. This is what a6 was for.',
            ru: 'Теперь ход d4 не выиграет у вас времени, а слон издалека по-прежнему смотрит на f2. Для этого и был нужен ход a6.',
            kk: 'Енді d4 жүрісі ақтарға уақыт ұттырмайды, ал піл алыстан бұрынғыдай f2 сарбазына қарайды. a6 жүрісі осы үшін керек болған.',
          },
          arrows: [['a7', 'f2']],
          squares: ['d4'],
          also: [
            {
              san: 'Bg4',
              text: {
                en: 'Good as well, and you will play it on the next move. The order hardly matters here.',
                ru: 'Тоже хорошо, и следующим ходом вы так и сыграете. Порядок здесь почти не важен.',
                kk: 'Бұл да жақсы, келесі жүрісте дәл солай ойнайсыз. Мұнда реттің мәні аз.',
              },
            },
          ],
          wrong: [
            {
              san: 'Nh5',
              text: {
                en: 'White takes on e5 with the knight, and the way of the white queen to h5 is open: your knight there has no protection.',
                ru: 'Белые возьмут конём на e5 и откроют своему ферзю дорогу на h5, а ваш конь там не защищён.',
                kk: 'Ақтар e5 сарбазын атпен алады да, ақ уәзірге h5 шаршысына жол ашылады, ал ондағы атыңыз қорғаусыз.',
              },
            },
            {
              san: 'h5',
              text: {
                en: 'One pawn move too many: White opens the centre with d4 while your king stands there, and the pawn on g5 hangs.',
                ru: 'Один лишний ход пешкой: белые вскроют центр ходом d4, пока там ваш король, и пешка g5 повиснет.',
                kk: 'Артық бір сарбаз жүрісі: патшаңыз орталықта тұрғанда ақтар d4 жүріп, ойынды ашады, ал g5 сарбазы қорғаусыз қалады.',
              },
            },
          ],
        },
        {
          san: 'Nbd2',
          text: {
            en: 'White’s last light piece comes out and protects f3 and e4. The white pieces stand a little on top of each other here.',
            ru: 'Вышла последняя лёгкая фигура белых, она защищает f3 и e4. Стоят их фигуры тут немного тесно.',
            kk: 'Ақтардың соңғы жеңіл тасы шығып, f3 пен e4 шаршыларын қорғады. Олардың тастары мұнда сәл тығыз тұр.',
          },
          arrows: [
            ['d2', 'f3'],
            ['d2', 'e4'],
          ],
        },
        {
          san: 'Bg4',
          lead: {
            en: 'Now it is your turn to pin a knight.',
            ru: 'Теперь ваша очередь связать коня.',
            kk: 'Енді атты байлаудың кезегі сізге келді.',
          },
          text: {
            en: 'The same pin the other way round, and White cannot answer in your way: h3 and g4 would open the white king, who has already castled there.',
            ru: 'Та же связка, только наоборот, и ответить по-вашему белые не могут: h3 и g4 раскроют их короля, он-то уже рокировался.',
            kk: 'Сол байлам, бірақ керісінше, ал ақтар сіздей жауап бере алмайды: h3 пен g4 олардың патшасын ашып тастайды, ол рокировка жасап қойған.',
          },
          arrows: [['g4', 'd1']],
          squares: ['f3', 'g1'],
          also: [
            {
              san: 'O-O',
              text: {
                en: 'Possible, but your pawn on g5 has left holes there. The king is happier in the centre for a while, or on the other side.',
                ru: 'Можно, но пешка g5 оставила там дыры. Королю пока лучше в центре или на другом фланге.',
                kk: 'Болады, бірақ g5 сарбазы ол жақта осал жерлер қалдырды. Патшаға әзірге орталықта немесе екінші қанатта жақсырақ.',
              },
            },
          ],
          wrong: [
            {
              san: 'g4',
              text: {
                en: 'You attack the knight and open the diagonal again: Bh4 pins yours, and White gets more than the knight is worth.',
                ru: 'Вы напали на коня, но снова открыли диагональ: Сh4 связывает вашего, и белые вернут больше, чем отдали.',
                kk: 'Атқа шабуыл жасап, диагональды қайта аштыңыз: Сh4 атыңызды байлайды, ақтар бергенінен көбін қайтарып алады.',
              },
            },
          ],
        },
      ],
      end: {
        text: {
          en: 'The game is level, and it is easier to find moves for you. The queen goes to d7, the king to c8, and the h-pawn may run. The knight wants to come to h5 and f4, but only when the white queen no longer sees h5.',
          ru: 'Игра равная, но ходы вам искать легче. Ферзь идёт на d7, король на c8, а пешка h может бежать вперёд. Конь хочет на h5 и f4, но только когда белый ферзь не видит поля h5.',
          kk: 'Ойын тең, бірақ жүріс табу сізге жеңілірек. Уәзір d7, патша c8 шаршысына барады, h сарбазы алға жүре алады. Ат h5 пен f4 шаршыларына бармақ, бірақ ақ уәзір h5 шаршысын көрмейтін кезде ғана.',
        },
        arrows: [
          ['d8', 'd7'],
          ['e8', 'c8'],
          ['f6', 'h5'],
          ['h5', 'f4'],
        ],
      },
    },
    {
      id: 'ruy-lopez',
      kind: 'trap',
      title: {
        en: 'The Ruy Lopez: 3. Bb5',
        ru: 'Испанская партия: 3. Сb5',
        kk: 'Испан партиясы: 3. Сb5',
      },
      about: {
        en: 'The bishop goes one square further than in the Italian and bothers the knight that protects e5. You drive it back with a6 and b5. If White then opens the centre too soon, your pawns catch the bishop on b3.',
        ru: 'Слон идёт на поле дальше, чем в итальянской, и тревожит коня, защитника e5. Вы оттесняете его ходами a6 и b5. А если белые поспешат вскрыть центр, ваши пешки поймают слона на b3.',
        kk: 'Піл итальян партиясындағыдан бір шаршы әрі барып, e5 сарбазын қорғап тұрған атты мазалайды. Сіз оны a6 мен b5 жүрістерімен кері ығыстырасыз. Ақтар орталықты асығыс ашса, сарбаздарыңыз b3 пілін ұстап алады.',
      },
      from: { line: 'main', move: '2... Nc6' },
      moves: [
        {
          san: 'Bb5',
          text: {
            en: 'The bishop attacks the guard of e5. It is no threat yet, but it will be one as soon as e4 is protected.',
            ru: 'Слон напал на защитника e5. Угрозы пока нет, но она появится, как только белые защитят e4.',
            kk: 'Піл e5 сарбазының қорғаушысына шабуыл жасады. Әзірге қауіп жоқ, бірақ ақтар e4 сарбазын қорғаған бойда пайда болады.',
          },
          arrows: [
            ['b5', 'c6'],
            ['f3', 'e5'],
          ],
        },
        {
          san: 'a6',
          lead: {
            en: 'Let the bishop say at once what it wants: to exchange or to retreat.',
            ru: 'Пусть слон сразу скажет, чего хочет: размена или отступления.',
            kk: 'Піл бірден айтсын: айырбас па, шегіну ме?',
          },
          text: {
            en: 'If White takes on c6, take back with the d-pawn. The pawn on e5 is then not really hanging: after Nxe5 your queen goes to d4, hits knight and e4, and wins the pawn back.',
            ru: 'Возьмут на c6 — берите пешкой d. И пешка e5 тогда не висит: на К:e5 ферзь выходит на d4, нападает на коня и на e4 и отыгрывает пешку.',
            kk: 'c6 шаршысында алса, d сарбазымен алыңыз. Сонда e5 сарбазы қорғаусыз емес: К:e5 болса, уәзір d4 шаршысына шығып, атқа да, e4 сарбазына да шабуыл жасап, сарбазды қайтарады.',
          },
          arrows: [
            ['a6', 'b5'],
            ['d7', 'c6'],
          ],
          also: [
            {
              san: 'Nf6',
              text: {
                en: 'A great defence too, loved by those who like endgames. First drive the bishop, and you can still attack e4 a move later.',
                ru: 'Тоже отличная защита, её ценят любители эндшпиля. Но сначала прогоним слона, а напасть на e4 успеем и ходом позже.',
                kk: 'Бұл да тамаша қорғаныс, оны эндшпильді сүйетіндер бағалайды. Бірақ алдымен пілді қуамыз, e4 сарбазына бір жүріс кейін де шабуылдап үлгереміз.',
              },
            },
            {
              san: 'd6',
              text: {
                en: 'Solid, but the knight on c6 is now pinned to your king, and White opens the centre with d4.',
                ru: 'Крепко, но конь c6 теперь связан: за ним король. А белые вскроют центр ходом d4.',
                kk: 'Берік, бірақ c6 шаршысындағы ат байланды: артында патша тұр. Ал ақтар d4 жүріп, орталықты ашады.',
              },
            },
          ],
        },
        {
          san: 'Ba4',
          text: {
            en: 'The bishop keeps the knight under attack. It also steps into a corner of the board where your pawns can follow it.',
            ru: 'Слон по-прежнему держит коня под боем. Но он зашёл туда, где его могут преследовать ваши пешки.',
            kk: 'Піл атқа шабуылын сақтады. Бірақ ол сарбаздарыңыз соңынан қуа алатын жерге барды.',
          },
          arrows: [
            ['a4', 'c6'],
            ['b7', 'b5'],
          ],
        },
        {
          san: 'Nf6',
          lead: {
            en: 'You have b5 in reserve, so there is time to develop. Which white pawn has no protection?',
            ru: 'Ход b5 у вас в запасе, значит, есть время на развитие. Какая белая пешка не защищена?',
            kk: 'b5 жүрісі қорда тұр, демек, тас өрістетуге уақыт бар. Қай ақ сарбаз қорғаусыз?',
          },
          text: {
            en: 'The knight attacks e4 and prepares castling. As long as you can push b5 at any moment, the pressure on c6 is no worry.',
            ru: 'Конь нападает на e4 и готовит рокировку. Пока в любой момент возможен ход b5, давления на c6 можно не бояться.',
            kk: 'Ат e4 сарбазына шабуыл жасап, рокировканы дайындайды. Кез келген сәтте b5 жүре алатын болсаңыз, c6 шаршысына қысымнан қорықпаңыз.',
          },
          arrows: [
            ['f6', 'e4'],
            ['b7', 'b5'],
          ],
          also: [
            {
              san: 'b5',
              text: {
                en: 'You may chase the bishop now. Keeping this move in hand only gives White one more thing to think about.',
                ru: 'Слона можно погнать и сейчас. Но если придержать этот ход, белым придётся всё время о нём помнить.',
                kk: 'Пілді қазір де қууға болады. Бірақ бұл жүрісті сақтап қойсаңыз, ақтар оны үнемі ойлап жүреді.',
              },
            },
            {
              san: 'd6',
              text: {
                en: 'Good and firm: e5 is protected for the long run. You will play it a few moves later in this line too.',
                ru: 'Хорошо и крепко: e5 защищена надолго. В этом варианте вы сделаете его чуть позже.',
                kk: 'Жақсы әрі берік: e5 ұзаққа қорғалады. Бұл нұсқада оны сәл кейінірек жасайсыз.',
              },
            },
          ],
          wrong: [
            {
              san: 'f6',
              text: {
                en: 'The knight loses its best square and your king his shelter. White plays d4, and the bishop from a4 comes back to b3 and stops you from castling.',
                ru: 'Конь лишился лучшего поля, а король — укрытия. Белые сыграют d4, а слон через b3 помешает вам рокироваться.',
                kk: 'Ат ең жақсы шаршысынан, патша панасынан айырылды. Ақтар d4 жүреді, ал піл b3 шаршысынан рокировкаңызға кедергі жасайды.',
              },
            },
          ],
        },
        {
          san: 'O-O',
          text: {
            en: 'White leaves e4 where it is: if you take it, the rook comes to e1 or the pawn to d4, and lines open against your king.',
            ru: 'Белые оставили e4 под боем: возьмёте — и ладья встанет на e1 или пешка пойдёт на d4, а линии вскроются против вашего короля.',
            kk: 'Ақтар e4 сарбазын қорғамады: алсаңыз, тура e1 шаршысына келеді не d4 жүреді де, патшаңызға қарсы жолдар ашылады.',
          },
          arrows: [
            ['f1', 'e1'],
            ['f6', 'e4'],
          ],
        },
        {
          san: 'Be7',
          lead: {
            en: 'The e-file may open soon. Put a piece in front of your king and get ready to castle.',
            ru: 'Вертикаль e может скоро открыться. Прикройте короля фигурой и приготовьтесь к рокировке.',
            kk: 'e тік жолы жақында ашылуы мүмкін. Патшаны бір таспен қалқалап, рокировкаға дайындалыңыз.',
          },
          text: {
            en: 'The king is covered, and castling is one move away. From c5 the bishop would look better, but once the e-pawns are gone, your king would face a white rook on e1.',
            ru: 'Король прикрыт, до рокировки один ход. На c5 слон был бы активнее, но, когда пешки e исчезнут, король оказался бы один на один с белой ладьёй на e1.',
            kk: 'Патша қорғалды, рокировкаға бір жүріс қалды. c5 шаршысында піл белсендірек болар еді, бірақ e сарбаздары жоғалса, патша e1 шаршысындағы ақ турамен бетпе-бет қалатын.',
          },
          squares: ['e7', 'e8'],
          arrows: [['e8', 'g8']],
          also: [
            {
              san: 'Nxe4',
              text: {
                en: 'Good and sharp: White answers d4 and opens the centre. The way here is calmer, and your king is safe sooner.',
                ru: 'Хорошо, но остро: белые ответят d4 и вскроют центр. Наш путь спокойнее, и король раньше окажется в безопасности.',
                kk: 'Жақсы, бірақ өткір: ақтар d4 деп жауап беріп, орталықты ашады. Біздің жол тынышырақ, патша да ертерек қауіпсіз болады.',
              },
            },
            {
              san: 'b5',
              text: {
                en: 'The bishop goes to b3. You will have to do it one move later at the latest.',
                ru: 'Слон уйдёт на b3. Самое позднее ходом позже это всё равно придётся сделать.',
                kk: 'Піл b3 шаршысына кетеді. Ең кешінде бір жүрістен кейін мұны бәрібір жасауға тура келеді.',
              },
            },
          ],
          wrong: [
            {
              san: 'Ng4',
              text: {
                en: 'The knight hopes for f2, but h3 drives it back. Then White takes on c6 and on e5, and a pawn is gone.',
                ru: 'Конь мечтает об f2, но h3 его прогонит. Потом белые возьмут на c6 и на e5, и пешки нет.',
                kk: 'Ат f2 сарбазын армандайды, бірақ h3 оны қуады. Содан кейін ақтар c6 мен e5 шаршыларында алып, сарбаз ұтады.',
              },
            },
          ],
        },
        {
          san: 'Re1',
          text: {
            en: 'A quiet move with a real threat: e4 is protected, and so White can now take on c6 and then on e5.',
            ru: 'Тихий ход с настоящей угрозой: e4 защищена, и теперь белые могут взять на c6, а потом на e5.',
            kk: 'Нақты қаупі бар тыныш жүріс: e4 қорғалды, енді ақтар алдымен c6, сосын e5 шаршысында ала алады.',
          },
          arrows: [
            ['a4', 'c6'],
            ['f3', 'e5'],
            ['e1', 'e4'],
          ],
        },
        {
          san: 'b5',
          lead: {
            en: 'White threatens to take on c6 and then on e5. Now is the moment to drive the attacker away.',
            ru: 'Белые грозят взять на c6, а потом на e5. Пора прогнать нападающего.',
            kk: 'Ақтар алдымен c6, сосын e5 шаршысында алмақ. Шабуылшыны қуатын кез келді.',
          },
          text: {
            en: 'The knight on c6 is free of the bishop, and e5 is safe. Castle here instead, and White wins that pawn.',
            ru: 'Конь c6 освободился от слона, и e5 в безопасности. Рокируйтесь вместо этого — и белые выиграют пешку.',
            kk: 'c6 шаршысындағы ат пілден құтылды, e5 қауіпсіз. Оның орнына рокировка жасасаңыз, ақтар ол сарбазды ұтады.',
          },
          arrows: [
            ['b5', 'a4'],
            ['c6', 'e5'],
          ],
          also: [
            {
              san: 'd6',
              text: {
                en: 'It protects e5 a second time, so the threat is met. The bishop stays on a4, though, and keeps the knight pinned.',
                ru: 'Пешка e5 защищена второй раз, угрозы нет. Но слон остаётся на a4, и конь связан.',
                kk: 'e5 екінші рет қорғалды, қауіп жоқ. Бірақ піл a4 шаршысында қалады, ат байланған.',
              },
            },
          ],
          wrong: [
            {
              san: 'O-O',
              text: {
                en: 'Too early by one move: White takes on c6 and then on e5, and there is no Qd4 this time to win the pawn back safely.',
                ru: 'На ход раньше времени: белые возьмут на c6, потом на e5, и отыграть пешку на этот раз не получится.',
                kk: 'Бір жүріс ерте: ақтар c6, сосын e5 шаршысында алады, бұл жолы сарбазды қайтарып ала алмайсыз.',
              },
            },
          ],
        },
        {
          san: 'Bb3',
          text: {
            en: 'The bishop is back on the diagonal to f7. Look at its squares: a4 belongs to your pawn, and a2 and c2 are taken by White’s own.',
            ru: 'Слон снова на диагонали к f7. Посмотрите на его поля: a4 держит ваша пешка, а a2 и c2 заняты своими.',
            kk: 'Піл f7 сарбазына баратын диагональға қайтты. Оның шаршыларына қараңыз: a4 сарбазыңыздың бақылауында, ал a2 мен c2 шаршыларында өз сарбаздары тұр.',
          },
          arrows: [['b3', 'f7']],
          squares: ['a4', 'a2', 'c2'],
        },
        {
          san: 'd6',
          lead: {
            en: 'Make e5 firm for good and open the way for your last bishop.',
            ru: 'Укрепите e5 надолго и откройте дорогу последнему слону.',
            kk: 'e5 сарбазын біржола бекітіп, соңғы пілге жол ашыңыз.',
          },
          text: {
            en: 'Now e5 needs no worry, and the knight on c6 may move. A plan appears as well: c5 and c4 would shut the bishop in on b3.',
            ru: 'За e5 можно не волноваться, и конь c6 свободен. Появился и замысел: пешка c через c5 на c4 запрёт слона b3.',
            kk: 'Енді e5 үшін алаңдамаңыз, c6 шаршысындағы ат та еркін. Жаңа ой да пайда болды: c сарбазы c5 арқылы c4 шаршысына барса, b3 пілі қамалады.',
          },
          arrows: [
            ['d6', 'e5'],
            ['c7', 'c5'],
            ['c5', 'c4'],
          ],
          also: [
            {
              san: 'O-O',
              text: {
                en: 'Just as good now that e5 is not in danger. The pawn move comes next in any case.',
                ru: 'Теперь, когда e5 ничего не грозит, это ничуть не хуже. Ход пешкой всё равно будет следующим.',
                kk: 'Енді e5 сарбазына қауіп жоқ, сондықтан бұл да кем емес. Сарбаз жүрісі бәрібір келесі болады.',
              },
            },
          ],
          wrong: [
            {
              san: 'Na5',
              text: {
                en: 'The idea is good, but the knight was protecting e5: White takes the pawn before you take the bishop.',
                ru: 'Мысль хорошая, но конь защищал e5: белые возьмут пешку раньше, чем вы слона.',
                kk: 'Ой жақсы, бірақ ат e5 сарбазын қорғап тұр еді: сіз пілді алғанша ақтар сарбазды алады.',
              },
            },
          ],
        },
        {
          san: 'd4',
          text: {
            en: 'The careful move is c3, which also gives the bishop c2. This one looks more active and leaves the bishop without a way out. It is not lost yet, but White is on thin ice.',
            ru: 'Осторожнее было c3: тогда у слона есть поле c2. Этот ход выглядит активнее, но оставляет слона без выхода. Ещё ничего не потеряно, но белые ступили на тонкий лёд.',
            kk: 'Абайлап ойнаса, c3 жүрер еді: онда пілге c2 шаршысы босайды. Бұл жүріс белсендірек көрінеді, бірақ піл шығар жолсыз қалды. Әлі ештеңе жоғалған жоқ, бірақ ақтар жұқа мұзға шықты.',
          },
          arrows: [['d4', 'e5']],
          squares: ['b3', 'c2'],
        },
        {
          san: 'Nxd4',
          lead: {
            en: 'The pawn in the centre can be taken. Take so that the knights come off.',
            ru: 'Центральную пешку можно взять. Возьмите так, чтобы разменялись кони.',
            kk: 'Орталықтағы сарбазды алуға болады. Аттар айырбасталатындай етіп алыңыз.',
          },
          text: {
            en: 'You exchange the knight that stood in front of your c-pawn. That is the secret of this line: the pawn from c7 is needed for the hunt.',
            ru: 'Вы меняете коня, который стоял перед пешкой c. В этом и секрет варианта: пешка c7 нужна для охоты.',
            kk: 'c сарбазыңыздың алдында тұрған атты айырбастайсыз. Нұсқаның сыры осында: c7 сарбазы аңға керек.',
          },
          arrows: [
            ['d4', 'b3'],
            ['c7', 'c5'],
          ],
          also: [
            {
              san: 'exd4',
              text: {
                en: 'Good too, a pawn is a pawn. But your knight stays in front of the c-pawn, and the bishop on b3 has nothing to fear.',
                ru: 'Пешка есть пешка. Но конь остаётся перед пешкой c, и слону b3 бояться нечего.',
                kk: 'Сарбаз — сарбаз. Бірақ атыңыз c сарбазының алдында қалады, b3 пілі қорықпайды.',
              },
            },
          ],
          wrong: [
            {
              san: 'Bg4',
              text: {
                en: 'You pin the knight and give White a move: c3 supports d4, and the bishop on b3 can breathe again.',
                ru: 'Вы связали коня и подарили белым ход: c3 укрепит d4, и слон b3 снова может дышать.',
                kk: 'Атты байлап, ақтарға бір жүріс сыйладыңыз: c3 d4 сарбазын бекітеді, b3 пілі де тыныстап қалады.',
              },
            },
          ],
        },
        {
          san: 'Nxd4',
          text: {
            en: 'The knights are coming off. Your e-pawn will take back, and it will stand on d4 like bait.',
            ru: 'Кони размениваются. Вы возьмёте пешкой e, и на d4 она окажется приманкой.',
            kk: 'Аттар айырбасталып жатыр. e сарбазымен қайтарып аласыз, ол d4 шаршысында жем болып тұрады.',
          },
          squares: ['d4'],
        },
        {
          san: 'exd4',
          lead: {
            en: 'A white knight stands in the middle. Take back.',
            ru: 'Посреди доски стоит белый конь. Возьмите его.',
            kk: 'Тақтаның ортасында ақ ат тұр. Қайтарып алыңыз.',
          },
          text: {
            en: 'You are a pawn up for the moment. White’s queen can win it back, and that is just what you would like her to do.',
            ru: 'Пока у вас лишняя пешка. Белый ферзь может её отыграть — и именно этого вы от него и ждёте.',
            kk: 'Әзірге сізде бір сарбаз артық. Ақ уәзір оны қайтарып ала алады, ал сіздің күтетініңіз де дәл осы.',
          },
          arrows: [['d1', 'd4']],
          squares: ['d4'],
        },
        {
          san: 'Qxd4',
          mistake: true,
          text: {
            en: 'The natural move, and a mistake. The queen stands where a pawn can attack her, and behind her the bishop on b3 has no way out.',
            ru: 'Естественный ход — и ошибка. Ферзь встал туда, где на него нападёт пешка, а слону b3 отступать некуда.',
            kk: 'Табиғи жүріс, бірақ қате. Уәзір сарбаз шабуыл жасай алатын жерге тұрды, ал b3 пілінің шегінетін жері жоқ.',
          },
          arrows: [['d4', 'g7']],
          squares: ['b3'],
        },
        {
          san: 'c5',
          lead: {
            en: 'Attack the queen with the pawn that wants to go one step further afterwards.',
            ru: 'Нападите на ферзя той пешкой, которая потом сделает ещё один шаг.',
            kk: 'Уәзірге келесі жүрісте тағы бір қадам жасайтын сарбазбен шабуыл жасаңыз.',
          },
          text: {
            en: 'The queen has to leave, and White has no time to make a hole for the bishop. If you castle first, White gets that move and the trap is over.',
            ru: 'Ферзю надо уходить, и на спасение слона у белых нет времени. Рокируйтесь сначала — и белые этот ход получат, а ловушки не будет.',
            kk: 'Уәзір кетуге мәжбүр, пілді құтқаруға ақтардың уақыты жоқ. Алдымен рокировка жасасаңыз, олар сол жүрісті алады да, тұзақ бітеді.',
          },
          arrows: [
            ['c5', 'd4'],
            ['c5', 'c4'],
          ],
          wrong: [
            {
              san: 'O-O',
              text: {
                en: 'Safe, but you let the bishop go: White moves the queen back in peace and next opens c2 with a pawn move.',
                ru: 'Надёжно, но слон ускользнул: белые спокойно уведут ферзя, а потом ходом пешки c откроют ему дорогу.',
                kk: 'Сенімді, бірақ піл құтылып кетті: ақтар уәзірін асықпай әкетіп, кейін c сарбазымен оған жол ашады.',
              },
            },
          ],
        },
        {
          san: 'Qd1',
          text: {
            en: 'The queen goes home. It does not matter where she goes: she cannot make a square for the bishop.',
            ru: 'Ферзь вернулся домой. Куда бы он ни пошёл, поля для слона он не создаст.',
            kk: 'Уәзір үйіне қайтты. Қайда барса да, ол пілге шаршы босата алмайды.',
          },
          squares: ['b3', 'a2', 'c2'],
        },
        {
          san: 'c4',
          lead: {
            en: 'The bishop on b3 has no free square behind it. Close the last door.',
            ru: 'Позади слона b3 нет ни одного свободного поля. Закройте последнюю дверь.',
            kk: 'b3 пілінің артында бірде-бір бос шаршы жоқ. Соңғы есікті жабыңыз.',
          },
          text: {
            en: 'Three pawns have caught a bishop. It can take one of them on c4 before it goes, but a bishop for a pawn or two is still a very good bargain for you.',
            ru: 'Три пешки поймали слона. Напоследок он может взять одну на c4, но слон за пешку-другую — всё равно отличная для вас сделка.',
            kk: 'Үш сарбаз пілді ұстап алды. Ол кетерінде c4 шаршысында біреуін ала алады, бірақ бір-екі сарбаз үшін піл — бәрібір сізге өте тиімді.',
          },
          arrows: [['c4', 'b3']],
          squares: ['a6', 'b5', 'c4'],
          wrong: [
            {
              san: 'O-O',
              text: {
                en: 'White now plays the c-pawn to c4 himself, and the bishop gets c2. One move decides here.',
                ru: 'Теперь белые сами сыграют пешкой на c4, и у слона появится поле c2. Здесь всё решает один ход.',
                kk: 'Енді ақтар c сарбазын өзі c4 шаршысына жүреді, пілге c2 шаршысы босайды. Мұнда бәрін бір жүріс шешеді.',
              },
            },
          ],
        },
      ],
      end: {
        text: {
          en: 'Take the bishop, then castle and put your own bishop on b7 against e4. With a piece more, exchange what you can. And if White is careful and plays c3 before d4? Then castle calmly: the game is level, and nothing is wrong with your position.',
          ru: 'Заберите слона, рокируйтесь и поставьте своего на b7, против e4. С лишней фигурой меняйте всё, что можно. А если белые осторожны и до d4 сыграют c3? Тогда спокойно рокируйтесь: игра равная, и позиция у вас хорошая.',
          kk: 'Пілді алып, рокировка жасаңыз да, өз піліңізді b7 шаршысына, e4 сарбазына қарсы қойыңыз. Тасыңыз артық болса, мүмкін нәрсенің бәрін айырбастаңыз. Ал ақтар сақ болып, d4 алдында c3 жүрсе ше? Онда асықпай рокировка жасаңыз: ойын тең, позицияңыз жақсы.',
        },
        arrows: [
          ['c4', 'b3'],
          ['e8', 'g8'],
          ['c8', 'b7'],
        ],
      },
    },
    {
      id: 'scotch',
      kind: 'line',
      title: {
        en: 'The Scotch: 3. d4',
        ru: 'Шотландская партия: 3. d4',
        kk: 'Шотланд партиясы: 3. d4',
      },
      about: {
        en: 'White opens the centre on move three and gets a knight in the middle. You attack e4 with everything that comes out and then play d5 yourself. Remember one danger: the check on b5 while your king is still at home.',
        ru: 'Белые вскрывают центр на третьем ходу и ставят коня в середину. Вы нападаете на e4 каждой новой фигурой, а потом сами играете d5. Помните об одной опасности: шах с b5, пока ваш король дома.',
        kk: 'Ақтар үшінші жүрісте орталықты ашып, атын ортаға қояды. Сіз әр жаңа тасыңызбен e4 сарбазына шабуыл жасап, сосын өзіңіз d5 жүресіз. Бір қауіпті есте сақтаңыз: патшаңыз үйінде тұрғанда b5 шаршысынан берілетін шах.',
      },
      from: { line: 'main', move: '2... Nc6' },
      moves: [
        {
          san: 'd4',
          text: {
            en: 'White does not prepare anything and strikes at once. The pawn on d4 attacks yours on e5 and is protected by queen and knight.',
            ru: 'Белые ничего не готовят, а сразу бьют в центр. Пешка d4 напала на вашу e5, а её саму защищают ферзь и конь.',
            kk: 'Ақтар ештеңе дайындамай, орталыққа бірден соққы берді. d4 сарбазы e5 сарбазыңызға шабуыл жасады, ал оның өзін уәзір мен ат қорғайды.',
          },
          arrows: [
            ['d4', 'e5'],
            ['f3', 'e5'],
          ],
        },
        {
          san: 'exd4',
          lead: {
            en: 'Your centre pawn has two attackers and one guard. The simplest way out is to take.',
            ru: 'На вашу центральную пешку нападают двое, а защитник один. Проще всего взять самому.',
            kk: 'Орталықтағы сарбазыңызға екі тас шабуылдап тұр, қорғаушысы біреу. Ең оңайы — өзіңіз алу.',
          },
          text: {
            en: 'You exchange the pawn that was in danger, and the e-file opens towards e4. If you support it with d6 instead, White pushes d5 and chases your knight.',
            ru: 'Вы меняете пешку, которой грозила беда, и открываете себе вид на e4. А после d6 белые пошли бы d5 и погнали коня.',
            kk: 'Қауіпте тұрған сарбазды айырбастап, e4 сарбазына жол ашасыз. Ал d6 деп қолдасаңыз, ақтар d5 жүріп, атыңызды қуар еді.',
          },
          squares: ['d4', 'e4'],
          also: [
            {
              san: 'Nxd4',
              text: {
                en: 'You can take with the knight, but after the exchange White’s queen stands proudly on d4, and your knight from b8, which could chase her, is gone.',
                ru: 'Можно взять и конём, но после размена белый ферзь гордо встанет на d4, а коня с b8, который мог бы его прогнать, уже нет.',
                kk: 'Атпен де алуға болады, бірақ айырбастан кейін ақ уәзір d4 шаршысына айбаттанып тұрады, ал оны қуа алатын b8 шаршысындағы ат енді жоқ.',
              },
            },
          ],
          wrong: [
            {
              san: 'f6',
              text: {
                en: 'The pawn keeps e5 but opens the diagonal to your king: a white bishop on c4 will not let you castle.',
                ru: 'Пешка удержит e5, но откроет диагональ к королю: белый слон с c4 не даст вам рокироваться.',
                kk: 'Сарбаз e5 сарбазын ұстайды, бірақ патшаға диагональ ашады: c4 шаршысындағы ақ піл рокировкаға жол бермейді.',
              },
            },
          ],
        },
        {
          san: 'Nxd4',
          text: {
            en: 'The white knight stands in the middle and sees both b5 and f5. But it has left e5 alone, and the pawn on e4 has no guard.',
            ru: 'Белый конь встал в центре и видит и b5, и f5. Зато на e5 он больше не смотрит, а пешка e4 осталась без защиты.',
            kk: 'Ақ ат орталыққа тұрып, b5 пен f5 шаршыларын көреді. Бірақ e5 шаршысына енді қарамайды, ал e4 сарбазы қорғаусыз қалды.',
          },
          arrows: [
            ['d4', 'b5'],
            ['d4', 'f5'],
          ],
          squares: ['e4'],
        },
        {
          san: 'Nf6',
          lead: {
            en: 'White has one pawn in the centre, and nobody protects it. You know what to do.',
            ru: 'В центре у белых одна пешка, и её никто не защищает. Что делать, вы знаете.',
            kk: 'Ақтардың орталықта бір сарбазы бар, оны ешкім қорғамайды. Не істеу керегін білесіз.',
          },
          text: {
            en: 'White has to look after e4. If you exchange knights on d4 instead, you bring the white queen into play for nothing.',
            ru: 'Белым надо заняться пешкой e4. А размен коней на d4 только даром вывел бы в игру белого ферзя.',
            kk: 'Ақтар e4 сарбазын ойлауы керек. Ал d4 шаршысында ат айырбастасаңыз, ақ уәзірді ойынға тегін шығарып берер едіңіз.',
          },
          arrows: [
            ['f6', 'e4'],
            ['f8', 'b4'],
          ],
          also: [
            {
              san: 'Bc5',
              text: {
                en: 'The bishop attacks the knight on d4 a second time. Here we take aim at e4, the pawn that will decide this line.',
                ru: 'Слон ещё раз нападает на коня d4. Но здесь мы целимся в e4: вокруг этой пешки всё и вертится.',
                kk: 'Піл d4 шаршысындағы атқа тағы бір рет шабуыл жасайды. Бірақ мұнда біз e4 сарбазын көздейміз: бәрі соған байланысты.',
              },
            },
          ],
        },
        {
          san: 'Nc3',
          text: {
            en: 'The knight protects e4. It is the only guard, though, and it stands on the line between a bishop on b4 and the white king.',
            ru: 'Конь защитил e4. Но защитник он единственный и стоит как раз между полем b4 и своим королём.',
            kk: 'Ат e4 сарбазын қорғады. Бірақ ол — жалғыз қорғаушы, әрі b4 шаршысы мен өз патшасының дәл арасында тұр.',
          },
          arrows: [['c3', 'e4']],
          squares: ['b4'],
        },
        {
          san: 'Bb4',
          lead: {
            en: 'The pawn on e4 has a single guard. Pin it.',
            ru: 'У пешки e4 один защитник. Свяжите его.',
            kk: 'e4 сарбазының жалғыз қорғаушысы бар. Оны байлаңыз.',
          },
          text: {
            en: 'The knight is pinned, and you threaten to take on e4. The easy answer Bd2 even loses a piece: the queen no longer sees d4, and your knight takes there.',
            ru: 'Конь связан, и вы грозите взять на e4. Простой ответ Сd2 даже теряет фигуру: ферзь перестаёт видеть d4, и ваш конь берёт там.',
            kk: 'Ат байланды, енді сіз e4 сарбазын алмақсыз. Оңай жауап Сd2 тіпті тастан айырады: уәзір d4 шаршысын көрмей қалады, оны атыңыз алады.',
          },
          arrows: [
            ['b4', 'e1'],
            ['f6', 'e4'],
            ['c6', 'd4'],
          ],
          wrong: [
            {
              san: 'Nxd4',
              text: {
                en: 'The white queen takes back and stands in the centre, where nothing of yours can chase her. Your threats are gone.',
                ru: 'Белый ферзь возьмёт и встанет в центре, где его некому тревожить. Угроз у вас больше нет.',
                kk: 'Ақ уәзір қайтарып алып, орталыққа тұрады, оны мазалайтын тасыңыз жоқ. Қауіптеріңіз де бітті.',
              },
            },
            {
              san: 'd6',
              text: {
                en: 'You leave the knight on c3 in peace, and it calmly protects e4. A white bishop will soon pin yours from b5.',
                ru: 'Коня c3 вы оставили в покое, и он спокойно защищает e4. А вашего скоро свяжет белый слон с b5.',
                kk: 'c3 шаршысындағы атқа тиіспедіңіз, ол e4 сарбазын алаңсыз қорғайды. Ал сіздің атыңызды жақында b5 шаршысынан ақ піл байлайды.',
              },
            },
          ],
        },
        {
          san: 'Nxc6',
          text: {
            en: 'White exchanges the knight that was attacked and doubles your pawns. In return you get a pawn that can support d5.',
            ru: 'Белые разменяли атакованного коня и сдвоили вам пешки. Взамен у вас появится пешка, которая поддержит ход d5.',
            kk: 'Ақтар шабуыл астындағы атын айырбастап, сарбаздарыңызды қосарлады. Есесіне d5 жүрісін қолдайтын сарбаз аласыз.',
          },
          squares: ['c6', 'd5'],
        },
        {
          san: 'bxc6',
          lead: {
            en: 'Take back so that the queens stay on and your centre grows.',
            ru: 'Возьмите так, чтобы ферзи остались на доске, а ваш центр вырос.',
            kk: 'Уәзірлер тақтада қалып, орталығыңыз нығаятындай етіп қайтарып алыңыз.',
          },
          text: {
            en: 'You take towards the centre, and the pawn on c6 is ready to back up d5. The other capture opens the d-file, and your king loses the right to castle.',
            ru: 'Вы берёте в сторону центра, и пешка c6 готова поддержать d5. Другое взятие открыло бы вертикаль d, и король лишился бы рокировки.',
            kk: 'Орталыққа қарай аласыз, c6 сарбазы d5 жүрісін қолдауға дайын. Екінші сарбазбен алсаңыз, d тік жолы ашылып, патша рокировкадан айырылар еді.',
          },
          arrows: [
            ['c6', 'd5'],
            ['d7', 'd5'],
          ],
          wrong: [
            {
              san: 'dxc6',
              text: {
                en: 'White exchanges queens on d8, and your king has to take: no castling any more, and he stands in the way of the rooks.',
                ru: 'Белые разменяют ферзей на d8, и взять придётся королём: рокировки не будет, а сам он мешает ладьям.',
                kk: 'Ақтар d8 шаршысында уәзір айырбастайды, оны патшамен алуға тура келеді: рокировка жоқ, ал патша тураларға кедергі.',
              },
            },
            {
              san: 'Bxc3+',
              text: {
                en: 'You give your good bishop first, and White gets both bishops on open diagonals. The pin was worth more than the knight.',
                ru: 'Вы отдаёте хорошего слона, а у белых остаются оба, и диагонали для них открыты. Связка стоила дороже коня.',
                kk: 'Жақсы піліңізді бересіз, ал ақтардың екі пілі де ашық диагональдарда қалады. Байлам аттан қымбат еді.',
              },
            },
          ],
        },
        {
          san: 'Bd3',
          text: {
            en: 'The bishop gives e4 a second guard and clears the way for castling. It also looks along the diagonal to h7.',
            ru: 'Слон ещё раз защитил e4 и освободил место для рокировки. И по диагонали он смотрит на h7.',
            kk: 'Піл e4 сарбазын екінші рет қорғап, рокировкаға орын босатты. Ол диагональ бойымен h7 сарбазына да қарайды.',
          },
          arrows: [
            ['d3', 'e4'],
            ['e4', 'h7'],
          ],
        },
        {
          san: 'd5',
          lead: {
            en: 'e4 is well guarded now, so attack it with a pawn and free your bishop on c8.',
            ru: 'Теперь e4 защищена надёжно. Нападите на неё пешкой и освободите слона c8.',
            kk: 'Енді e4 жақсы қорғалған. Оған сарбазбен шабуыл жасап, c8 піліне жол ашыңыз.',
          },
          text: {
            en: 'The blow you have been preparing: White’s last centre pawn must go, and your pieces get open lines. Wait too long, and e5 comes and chases your knight.',
            ru: 'Удар, который вы готовили: последней центральной пешке белых не устоять, а вашим фигурам открываются линии. Промедлите — и ход e5 прогонит коня.',
            kk: 'Өзіңіз дайындаған соққы: ақтардың орталықтағы соңғы сарбазы кетеді, тастарыңызға жолдар ашылады. Кешіксеңіз, e5 жүрісі атыңызды қуады.',
          },
          arrows: [
            ['d5', 'e4'],
            ['c8', 'g4'],
          ],
          also: [
            {
              san: 'O-O',
              text: {
                en: 'The king first, and d5 on the next move. Usually both ways lead to the same position.',
                ru: 'Сначала король, а d5 следующим ходом. Обычно получается одна и та же позиция.',
                kk: 'Алдымен патша, ал d5 келесі жүрісте. Көбіне сол бір позиция шығады.',
              },
            },
          ],
          wrong: [
            {
              san: 'Bc5',
              text: {
                en: 'The pin is lifted, and White is free to push e5: your knight must leave, and Ne4 attacks the bishop next.',
                ru: 'Связка снята, и белые вольны сыграть e5: коню придётся уйти, а потом Кe4 нападёт на слона.',
                kk: 'Байлам шешілді, ақтар енді e5 жүре алады: атыңыз кетуге мәжбүр, сосын Кe4 пілге шабуыл жасайды.',
              },
            },
          ],
        },
        {
          san: 'exd5',
          text: {
            en: 'White takes, and the e-file is wide open. Both kings are still at home, so whoever castles later may be sorry.',
            ru: 'Белые взяли, и вертикаль e открыта настежь. Оба короля ещё дома, и опоздавший с рокировкой может об этом пожалеть.',
            kk: 'Ақтар алды, e тік жолы толық ашылды. Екі патша да әлі үйінде, рокировкаға кешіккені өкінуі мүмкін.',
          },
          arrows: [['d5', 'c6']],
          squares: ['e1', 'e8'],
        },
        {
          san: 'cxd5',
          lead: {
            en: 'Take back and undo the doubled pawns.',
            ru: 'Возьмите назад и заодно избавьтесь от сдвоенных пешек.',
            kk: 'Қайтарып алып, қосарланған сарбаздардан да құтылыңыз.',
          },
          text: {
            en: 'The doubled pawns are gone, and you hold the centre with c7 and d5. With the knight on d5 they would have stayed, and the piece would stand less firmly.',
            ru: 'Сдвоенных пешек больше нет, и центр держат ваши пешки c7 и d5. При взятии конём они бы остались, а сам он стоял бы непрочно.',
            kk: 'Қосарланған сарбаздар жоқ, орталықты c7 мен d5 сарбаздары ұстап тұр. Атпен алсаңыз, олар қалар еді, ал аттың өзі берік тұрмас еді.',
          },
          squares: ['c7', 'd5'],
          also: [
            {
              san: 'O-O',
              text: {
                en: 'Good, the pawn on d5 does not run away. In the line you take first, because it is easier to remember.',
                ru: 'Пешка d5 никуда не денется. В этом варианте сначала берут — так проще запомнить.',
                kk: 'd5 сарбазы ешқайда қашпайды. Бұл нұсқада алдымен аламыз, солай есте сақтау оңай.',
              },
            },
          ],
          wrong: [
            {
              san: 'Nxd5',
              text: {
                en: 'The pawns on c6 and c7 stay doubled, and after castling Ne4 White has an easy game against them.',
                ru: 'Пешки c6 и c7 остались сдвоенными, и после рокировки белым легко играть против них конём с e4.',
                kk: 'c6 мен c7 сарбаздары қосарланған күйі қалды, рокировкадан кейін ақтарға e4 шаршысындағы атпен оларға қарсы ойнау оңай.',
              },
            },
          ],
        },
        {
          san: 'O-O',
          text: {
            en: 'White’s king has left the open file. Yours has not, and two checks are in the air: from b5 and from e1.',
            ru: 'Белый король ушёл с открытой вертикали. Ваш ещё нет, и в воздухе висят два шаха: с b5 и с e1.',
            kk: 'Ақ патша ашық тік жолдан кетті. Сіздікі әлі жоқ, ал екі шах қаупі бар: b5 және e1 шаршыларынан.',
          },
          arrows: [
            ['d3', 'b5'],
            ['f1', 'e1'],
          ],
          squares: ['e8'],
        },
        {
          san: 'O-O',
          lead: {
            en: 'Nothing is more urgent now than your king.',
            ru: 'Сейчас нет ничего важнее вашего короля.',
            kk: 'Қазір патшаңыздан маңызды ештеңе жоқ.',
          },
          text: {
            en: 'Both checks have lost their point. Now you can think about your pieces, and for the first time White has no threat at all.',
            ru: 'Оба шаха потеряли смысл. Теперь можно думать о фигурах, а у белых впервые нет ни одной угрозы.',
            kk: 'Екі шахтың да мәні кетті. Енді тастарыңызды ойлай аласыз, ал ақтарда алғаш рет бірде-бір қауіп жоқ.',
          },
          squares: ['g8'],
          arrows: [['f8', 'e8']],
          wrong: [
            {
              san: 'd4',
              text: {
                en: 'You attack the knight and forget the check: Bb5+ comes, and your king has to give up castling or a pawn.',
                ru: 'Вы напали на коня и забыли про шах: последует Сb5+, и придётся отдать либо рокировку, либо пешку.',
                kk: 'Атқа шабуыл жасап, шахты ұмыттыңыз: Сb5+ болады да, не рокировкадан, не сарбаздан айырыласыз.',
              },
            },
            {
              san: 'Bg4',
              text: {
                en: 'The bishop attacks the queen, but White answers Bb5+, and your king must walk to f8. The rook on h8 is locked in.',
                ru: 'Слон напал на ферзя, но белые ответят Сb5+, и королю придётся идти на f8. Ладья h8 окажется взаперти.',
                kk: 'Піл уәзірге шабуыл жасады, бірақ ақтар Сb5+ деп жауап береді, патша f8 шаршысына кетуге мәжбүр. h8 турасы қамалып қалады.',
              },
            },
          ],
        },
        {
          san: 'Bg5',
          text: {
            en: 'The bishop pins the knight, and the knight is the guard of d5. So White really attacks your centre pawn.',
            ru: 'Слон связал коня, а конь защищает d5. Значит, на самом деле белые нападают на вашу центральную пешку.',
            kk: 'Піл атты байлады, ал ат d5 сарбазын қорғап тұр. Демек, ақтар шын мәнінде орталықтағы сарбазыңызға шабуыл жасап отыр.',
          },
          arrows: [
            ['g5', 'd8'],
            ['c3', 'd5'],
          ],
        },
        {
          san: 'c6',
          lead: {
            en: 'Your knight is pinned and can no longer be trusted as a guard. Give d5 another one.',
            ru: 'Конь связан, и как защитник он ненадёжен. Дайте пешке d5 другого.',
            kk: 'Ат байланған, қорғаушы ретінде оған сенуге болмайды. d5 сарбазына басқа қорғаушы беріңіз.',
          },
          text: {
            en: 'd5 stands on a pawn now, and the pin has lost its sting. Later the bishop goes to d6 and looks at h2.',
            ru: 'Теперь d5 опирается на пешку, и связка уже не страшна. Потом слон уйдёт на d6 и посмотрит на h2.',
            kk: 'Енді d5 сарбазға сүйеніп тұр, байламның қаупі қалмады. Кейін піл d6 шаршысына барып, h2 сарбазына қарайды.',
          },
          arrows: [
            ['c6', 'd5'],
            ['b4', 'd6'],
          ],
          also: [
            {
              san: 'Be7',
              text: {
                en: 'The bishop unpins the knight. It gives up its active place for that, though.',
                ru: 'Слон снимает связку. Правда, ради этого он уходит с активного места.',
                kk: 'Піл байламды шешеді. Бірақ ол үшін белсенді орнын тастайды.',
              },
            },
            {
              san: 'Be6',
              text: {
                en: 'The bishop protects d5 as well as the pawn does. It is a good square for it, only the pawn is a cheaper guard.',
                ru: 'Слон защищает d5 не хуже пешки, и поле у него хорошее. Просто пешка — защитник подешевле.',
                kk: 'Піл d5 сарбазын сарбаздан кем қорғамайды, шаршысы да жақсы. Тек сарбаз — арзанырақ қорғаушы.',
              },
            },
          ],
          wrong: [
            {
              san: 'h6',
              text: {
                en: 'White takes your knight, and when the queen takes back, the knight goes to d5: it attacks her and the bishop on b4.',
                ru: 'Белые возьмут коня, вы — ферзём, а белый конь возьмёт на d5 и нападёт и на ферзя, и на слона b4.',
                kk: 'Ақтар атты алады, сіз уәзірмен қайтарасыз, ал ақ ат d5 сарбазын алып, уәзірге де, b4 піліне де шабуыл жасайды.',
              },
            },
          ],
        },
      ],
      end: {
        text: {
          en: 'A level game with open lines. Put the bishop on d6, a rook on e8 and the other on b8, where it bothers b2. When the queen comes to f3, do not play Bg4 while your knight is pinned: White takes on f6 first. Ask the bishop with h6 once d5 is safe.',
          ru: 'Равная игра с открытыми линиями. Слона на d6, одну ладью на e8, другую на b8, против b2. Если ферзь выйдет на f3, не играйте Сg4, пока конь связан: белые сначала возьмут на f6. А слона g5 тревожьте ходом h6: теперь d5 защищена.',
          kk: 'Жолдары ашық, тең ойын. Пілді d6, бір тураны e8, екіншісін b8 шаршысына, b2 сарбазына қарсы қойыңыз. Уәзір f3 шаршысына шықса, ат байлаулы тұрғанда Сg4 жүрмеңіз: ақтар алдымен f6 шаршысында алады. d5 қорғалған соң, g5 пілін h6 жүрісімен мазалаңыз.',
        },
        arrows: [
          ['b4', 'd6'],
          ['f8', 'e8'],
          ['a8', 'b8'],
          ['h7', 'h6'],
        ],
      },
    },
    {
      id: 'early-queen',
      kind: 'trap',
      title: {
        en: 'Hunting for mate: 2. Qh5',
        ru: 'В погоне за матом: 2. Фh5',
        kk: 'Мат іздеп: 2. Фh5',
      },
      about: {
        en: 'The queen comes out on the second move and wants to mate on f7. Below a rating of 1000 you will meet it often. Answer each threat with a developing move, and it is the queen who gets into trouble.',
        ru: 'Ферзь выходит вторым ходом и метит в мат на f7. При рейтинге до 1000 это встречается часто. Отвечайте на каждую угрозу развитием — и в беду попадёт сам ферзь.',
        kk: 'Уәзір екінші жүрісте-ақ шығып, f7 шаршысында мат қойғысы келеді. Рейтингі мыңнан төмен ойыншыларда бұл жиі кездеседі. Әр қауіпке тас өрістетумен жауап беріңіз, сонда уәзірдің өзі қиын жағдайға түседі.',
      },
      from: { line: 'main', move: '1... e5' },
      moves: [
        {
          san: 'Qh5',
          text: {
            en: 'The queen attacks e5 and looks at f7. One of the two you have to mind right now: the pawn on e5.',
            ru: 'Ферзь напал на e5 и смотрит на f7. Прямо сейчас надо позаботиться об одном: о пешке e5.',
            kk: 'Уәзір e5 сарбазына шабуыл жасап, f7 сарбазына қарап тұр. Дәл қазір ойлайтыныңыз біреу: e5 сарбазы.',
          },
          arrows: [
            ['h5', 'e5'],
            ['h5', 'f7'],
          ],
        },
        {
          san: 'Nc6',
          lead: {
            en: 'First things first: e5 is attacked. Protect it and develop.',
            ru: 'Сначала главное: e5 под боем. Защитите её развивающим ходом.',
            kk: 'Алдымен ең маңыздысы: e5 шабуыл астында. Оны тас өрістетіп қорғаңыз.',
          },
          text: {
            en: 'The pawn is protected. Driving the queen with g6 at once is the classic slip: she would take on e5 with check, and the rook on h8 after that.',
            ru: 'Пешка защищена. А сразу гнать ферзя ходом g6 — классический промах: он возьмёт на e5 с шахом, а потом и ладью h8.',
            kk: 'Сарбаз қорғалды. Уәзірді бірден g6 жүрісімен қуу — белгілі қате: ол e5 сарбазын шахпен алып, содан кейін h8 турасын алады.',
          },
          arrows: [['c6', 'e5']],
          also: [
            {
              san: 'd6',
              text: {
                en: 'It protects e5 as well. The knight does it and comes into play, and you will need him in the centre soon.',
                ru: 'Тоже защищает e5. Но конь при этом ещё и вступает в игру, а в центре он скоро понадобится.',
                kk: 'Бұл да e5 сарбазын қорғайды. Бірақ ат оған қоса ойынға шығады, ал орталықта ол жақында керек болады.',
              },
            },
          ],
          wrong: [
            {
              san: 'g6',
              text: {
                en: 'The queen takes on e5: check to the king and an attack on the rook on h8 at once. The rook is lost.',
                ru: 'Ферзь возьмёт на e5: шах королю и сразу нападение на ладью h8. Ладья потеряна.',
                kk: 'Уәзір e5 сарбазын алады: патшаға шах және h8 турасына қатар шабуыл. Турадан айырыласыз.',
              },
            },
          ],
        },
        {
          san: 'Bc4',
          text: {
            en: 'Now it is serious: queen and bishop look at f7, and the queen takes there next with mate.',
            ru: 'Теперь серьёзно: ферзь и слон смотрят на f7, и следующим ходом ферзь возьмёт там с матом.',
            kk: 'Енді қауіп шын: уәзір мен піл f7 сарбазына қарап тұр, келесі жүрісте уәзір оны алып, мат қояды.',
          },
          arrows: [
            ['h5', 'f7'],
            ['c4', 'f7'],
          ],
          squares: ['f7'],
        },
        {
          san: 'g6',
          lead: {
            en: 'Mate on f7 is threatened. Close the queen’s way, and make her move.',
            ru: 'Грозит мат на f7. Закройте ферзю дорогу и заставьте его уйти.',
            kk: 'f7 шаршысында мат қаупі бар. Уәзірдің жолын жауып, оны кетуге мәжбүр етіңіз.',
          },
          text: {
            en: 'Now the pawn move is right: e5 is protected, the line to f7 is closed, and the queen is attacked. The bishop on f8 gets a good square on g7, too.',
            ru: 'Вот теперь этот ход верен: e5 защищена, путь к f7 закрыт, а ферзь под боем. Да и слон f8 получит хорошее поле g7.',
            kk: 'Енді бұл жүріс дұрыс: e5 қорғалған, f7 сарбазына жол жабық, уәзірдің өзі шабуыл астында. f8 піліне де жақсы шаршы — g7 дайын.',
          },
          arrows: [['g6', 'h5']],
          squares: ['f7', 'g7'],
          also: [
            {
              san: 'Qe7',
              text: {
                en: 'It covers f7 and is good enough. But your queen stands in front of the bishop on f8, while the white one is left in peace.',
                ru: 'Мат закрыт, и так тоже можно. Но ферзь загородил слона f8, а белого ферзя никто не тревожит.',
                kk: 'f7 қорғалды, бұлай да болады. Бірақ уәзіріңіз f8 пілінің жолын жапты, ал ақ уәзірді ешкім мазаламайды.',
              },
            },
          ],
          wrong: [
            {
              san: 'Nf6',
              text: {
                en: 'You attack the queen and get mated: she takes on f7, the bishop protects her, and the king has no square.',
                ru: 'Вы напали на ферзя и получили мат: он берёт на f7, его защищает слон, а королю некуда идти.',
                kk: 'Уәзірге шабуыл жасап, мат алдыңыз: ол f7 сарбазын алады, оны піл қорғайды, патшаның баратын жері жоқ.',
              },
            },
            {
              san: 'Nh6',
              text: {
                en: 'The knight guards f7, but d3 lets the bishop on c1 look at it. If White takes it on h6, f7 is weak again.',
                ru: 'Конь защитил f7, но после d3 на него посмотрит слон c1. Возьмут на h6 — и f7 снова слаба.',
                kk: 'Ат f7 сарбазын қорғады, бірақ d3 жүрісінен кейін оған c1 пілі қарайды. h6 шаршысында алса, f7 қайтадан әлсіз.',
              },
            },
          ],
        },
        {
          san: 'Qf3',
          text: {
            en: 'The same idea from another side: the queen threatens mate on f7 again, down the f-file this time.',
            ru: 'Та же мысль с другой стороны: ферзь снова грозит матом на f7, теперь по вертикали f.',
            kk: 'Сол ой, басқа жақтан: уәзір f7 шаршысында тағы мат қаупін төндірді, бұл жолы f тік жолымен.',
          },
          arrows: [
            ['f3', 'f7'],
            ['c4', 'f7'],
          ],
        },
        {
          san: 'Nf6',
          lead: {
            en: 'Mate is threatened once more. Block the f-file with a developing move.',
            ru: 'Снова грозит мат. Перекройте вертикаль f развивающим ходом.',
            kk: 'Тағы да мат қаупі бар. f тік жолын тас өрістетіп жабыңыз.',
          },
          text: {
            en: 'The knight stands between the queen and f7. Count the pieces: you have two knights out, White a queen and a bishop that already had to move twice.',
            ru: 'Конь встал между ферзём и f7. Посчитайте: у вас вышли два коня, а у белых слон и ферзь, который ходил уже дважды.',
            kk: 'Ат уәзір мен f7 сарбазының арасына тұрды. Санаңыз: сіздің екі атыңыз шықты, ал ақтардың пілі мен екі рет жүріп үлгерген уәзірі ғана.',
          },
          arrows: [['f6', 'e4']],
          squares: ['f6', 'f7'],
          also: [
            {
              san: 'Qe7',
              text: {
                en: 'It stops the mate too. Your knight does the same job, and the way of your bishop stays free.',
                ru: 'Мата тоже нет. Но конь делает ту же работу, а дорога слону остаётся свободной.',
                kk: 'Бұл да матты тоқтатады. Бірақ ат сол жұмысты істейді, ал пілдің жолы бос қалады.',
              },
            },
          ],
          wrong: [
            {
              san: 'Nd4',
              text: {
                en: 'You attack the queen, and she mates on f7. A threat of yours means nothing while mate stands on the board.',
                ru: 'Вы напали на ферзя, а он ставит мат на f7. Ваша угроза ничего не стоит, пока вам грозит мат.',
                kk: 'Сіз уәзірге шабуыл жасайсыз, ал ол f7 шаршысында мат қояды. Өзіңізге мат қаупі тұрғанда қаупіңіздің құны жоқ.',
              },
            },
            {
              san: 'Bg7',
              text: {
                en: 'A good square for the bishop, one move too soon: the queen takes on f7, and it is mate.',
                ru: 'Поле для слона хорошее, но на ход раньше: ферзь берёт на f7, и это мат.',
                kk: 'Пілге жақсы шаршы, бірақ бір жүріс ерте: уәзір f7 сарбазын алады, бұл — мат.',
              },
            },
          ],
        },
        {
          san: 'Qb3',
          mistake: true,
          text: {
            en: 'A third try at f7, and this one is a mistake: White has moved the queen three times and forgotten the pawn on c2 and your knight.',
            ru: 'Третья попытка на f7, и это ошибка: ферзь сходил трижды, а белые забыли про пешку c2 и вашего коня.',
            kk: 'f7 сарбазына үшінші әрекет, бірақ бұл — қате: уәзір үш рет жүрді, ал ақтар c2 сарбазы мен атыңызды ұмытып кетті.',
          },
          arrows: [
            ['b3', 'f7'],
            ['c4', 'f7'],
          ],
          squares: ['c2'],
        },
        {
          san: 'Nd4',
          lead: {
            en: 'Do not defend f7 this time. Find a jump that attacks the queen and one more thing.',
            ru: 'На этот раз не защищайте f7. Найдите прыжок, который нападает на ферзя и ещё на кое-что.',
            kk: 'Бұл жолы f7 сарбазын қорғамаңыз. Уәзірге және тағы бір нәрсеге шабуыл жасайтын секіріс табыңыз.',
          },
          text: {
            en: 'The knight attacks the queen and c2, where it would give check and hit the rook on a1. White may take on f7, but that costs far more than a pawn.',
            ru: 'Конь напал на ферзя и на c2: там он даст шах и нападёт на ладью a1. Белые могут взять на f7, но заплатят куда больше пешки.',
            kk: 'Ат уәзірге және c2 сарбазына шабуыл жасады: сол жерден ол шах беріп, a1 турасына шабуылдайды. Ақтар f7 сарбазын ала алады, бірақ төлейтіні бір сарбаздан әлдеқайда көп.',
          },
          arrows: [
            ['d4', 'b3'],
            ['d4', 'c2'],
          ],
          wrong: [
            {
              san: 'd6',
              text: {
                en: 'You open a way for the bishop and forget f7: White takes there with check, and your king can never castle.',
                ru: 'Вы открыли дорогу слону и забыли про f7: белые возьмут там с шахом, и рокировки у вас уже не будет.',
                kk: 'Пілге жол ашып, f7 сарбазын ұмыттыңыз: ақтар оны шахпен алады, енді рокировка жасай алмайсыз.',
              },
            },
          ],
        },
        {
          san: 'Bxf7+',
          text: {
            en: 'White takes the pawn with check. But the queen on b3 is still attacked, and now the bishop on f7 is in danger too.',
            ru: 'Белые взяли пешку с шахом. Но ферзь b3 по-прежнему под боем, а теперь в опасности ещё и слон f7.',
            kk: 'Ақтар сарбазды шахпен алды. Бірақ b3 уәзірі әлі шабуыл астында, енді f7 пілі де қауіпте.',
          },
          arrows: [
            ['f7', 'e8'],
            ['d4', 'b3'],
          ],
        },
        {
          san: 'Ke7',
          lead: {
            en: 'The bishop is protected by the queen, so the king cannot take it. He has one square.',
            ru: 'Слона защищает ферзь, и королю его не взять. Поле у короля всего одно.',
            kk: 'Пілді уәзір қорғап тұр, патша оны ала алмайды. Патшаның баратын бір ғана шаршысы бар.',
          },
          text: {
            en: 'It looks dangerous, but which white piece can hurt your king? Only two are out, and both are attacked themselves.',
            ru: 'Выглядит страшно, но какая белая фигура может навредить королю? Вышли всего две, и обе сами под ударом.',
            kk: 'Қорқынышты көрінеді, бірақ патшаңызға қай ақ тас зиян келтіре алады? Шыққаны екеу ғана, олардың өзі шабуыл астында.',
          },
          arrows: [
            ['d4', 'b3'],
            ['e7', 'f7'],
          ],
        },
        {
          san: 'Qc4',
          text: {
            en: 'The queen tries to do three things at once: she protects f7, guards c2 and attacks your knight on d4. That is too much for one piece.',
            ru: 'Ферзь пытается успеть всё сразу: защищает f7, держит c2 и нападает на коня d4. Для одной фигуры это слишком.',
            kk: 'Уәзір үш істі бірден атқармақ: f7 пілін қорғайды, c2 сарбазын ұстайды, d4 шаршысындағы атқа шабуыл жасайды. Бір тасқа бұл тым көп.',
          },
          arrows: [
            ['c4', 'f7'],
            ['c4', 'c2'],
            ['c4', 'd4'],
          ],
        },
        {
          san: 'b5',
          lead: {
            en: 'The queen has too many duties. Attack her with something small.',
            ru: 'У ферзя слишком много обязанностей. Нападите на него чем-нибудь мелким.',
            kk: 'Уәзірдің міндеті тым көп. Оған кішкентай тасыңызбен шабуыл жасаңыз.',
          },
          text: {
            en: 'She must go, and no safe square lets her guard f7 and c2 both. If you hurry with Nxc2+ instead, she simply takes the knight.',
            ru: 'Ему надо уходить, и ни с одного безопасного поля он не удержит сразу f7 и c2. А поспешите с К:c2+ — и он просто возьмёт коня.',
            kk: 'Ол кетуі керек, ал бірде-бір қауіпсіз шаршыдан f7 мен c2 шаршыларын қатар ұстай алмайды. К:c2+ жүрісіне асықсаңыз, ол атты ала салады.',
          },
          arrows: [['b5', 'c4']],
          squares: ['f7', 'c2'],
          also: [
            {
              san: 'c6',
              text: {
                en: 'd5 comes next and hits queen and bishop. The pawn from b7 simply does it a move sooner.',
                ru: 'Следующим пойдёт d5 с ударом по ферзю и слону. Просто пешка b7 успевает на ход раньше.',
                kk: 'Келесі d5 уәзір мен пілге соққы береді. Тек b7 сарбазы бір жүріс ерте үлгереді.',
              },
            },
          ],
          wrong: [
            {
              san: 'Nxc2+',
              text: {
                en: 'The square is guarded: the queen on c4 takes the knight. Drive her away first.',
                ru: 'Поле под защитой: ферзь c4 возьмёт коня. Сначала прогоните ферзя.',
                kk: 'Бұл шаршы қорғалған: c4 уәзірі атты алады. Алдымен уәзірді қуыңыз.',
              },
            },
          ],
        },
        {
          san: 'Qd3',
          text: {
            en: 'The queen keeps c2 and gives up the bishop. With Qd5 she would have kept f7, and your knight from f6 would have taken her.',
            ru: 'Ферзь удержал c2 и бросил слона. С поля d5 он защищал бы f7, но там его взял бы конь f6.',
            kk: 'Уәзір c2 сарбазын сақтап, пілін тастап кетті. d5 шаршысынан ол f7 пілін қорғар еді, бірақ оны ол жерде f6 шаршысындағы ат алар еді.',
          },
          arrows: [['d3', 'c2']],
          squares: ['f7'],
        },
        {
          san: 'Kxf7',
          lead: {
            en: 'One of White’s pieces has lost its protector.',
            ru: 'Одна из белых фигур осталась без защиты.',
            kk: 'Ақтардың бір тасы қорғаушысынан айырылды.',
          },
          text: {
            en: 'A bishop for one pawn. Your king stands on f7, yes, but White has only the queen in play, and nobody attacks with a queen alone.',
            ru: 'Слон за одну пешку. Да, король стоит на f7, но у белых в игре один ферзь, а в одиночку он не атакует.',
            kk: 'Бір сарбаз үшін піл. Иә, патша f7 шаршысында тұр, бірақ ақтардың ойындағы тасы — жалғыз уәзір, ол бір өзі шабуыл жасай алмайды.',
          },
          squares: ['f7'],
          arrows: [['f8', 'g7']],
          wrong: [
            {
              san: 'Nxc2+',
              text: {
                en: 'Greedy: the queen takes on c2 and saves something, while the bishop was yours for nothing.',
                ru: 'Жадность: ферзь возьмёт на c2, и белые кое-что спасут, а ведь слон был ваш даром.',
                kk: 'Ашкөздік: уәзір c2 шаршысында алады да, ақтар бірдеңе құтқарып қалады, ал пілді тегін алуға болатын еді.',
              },
            },
          ],
        },
      ],
      end: {
        text: {
          en: 'You are a piece up. White will play c3: then the knight goes back to e6, from where it still looks at the centre. Put the king on g7 and the bishop from c8 on b7, and White’s attack is only a memory. Exchange pieces and win calmly.',
          ru: 'У вас лишняя фигура. Белые сыграют c3 — конь отойдёт на e6 и останется при деле. Короля поставьте на g7, слона с c8 на b7, и от атаки белых останется одно воспоминание. Меняйте фигуры и спокойно выигрывайте.',
          kk: 'Сізде бір тас артық. Ақтар c3 жүреді, сонда ат e6 шаршысына шегініп, іске араласа береді. Патшаны g7, c8 пілін b7 шаршысына қойыңыз, ақтардың шабуылынан естелік қана қалады. Тастарды айырбастап, асықпай жеңіңіз.',
        },
        arrows: [
          ['d4', 'e6'],
          ['f7', 'g7'],
          ['c8', 'b7'],
        ],
      },
    },
    {
      id: 'kings-gambit',
      kind: 'line',
      title: {
        en: 'The King’s Gambit: 2. f4',
        ru: 'Королевский гамбит: 2. f4',
        kk: 'Патша гамбиті: 2. f4',
      },
      about: {
        en: 'White offers a pawn on the second move to open the f-file against f7. Take it, but do not hold on to it: give the pawn on d5 back, bring out your pieces and castle quickly. Then the open king is White’s, not yours.',
        ru: 'Вторым ходом белые предлагают пешку, чтобы открыть вертикаль f против f7. Берите, но не держитесь за неё: верните пешку ходом d5, выведите фигуры и быстро рокируйтесь. Тогда открытым окажется король белых, а не ваш.',
        kk: 'Екінші жүрісте ақтар f7 сарбазына қарсы f тік жолын ашу үшін сарбаз ұсынады. Алыңыз, бірақ оған жабыспаңыз: d5 жүрісімен сарбазды қайтарып, тастарды шығарып, тез рокировка жасаңыз. Сонда сіздікі емес, ақтардың патшасы ашық қалады.',
      },
      from: { line: 'main', move: '1... e5' },
      moves: [
        {
          san: 'f4',
          text: {
            en: 'A pawn is offered. White wants your e-pawn out of the centre, and pays for it with the shelter of the white king.',
            ru: 'Вам предлагают пешку. Белые хотят увести вашу пешку из центра и платят за это укрытием своего короля.',
            kk: 'Сізге сарбаз ұсынылды. Ақтар e сарбазыңызды орталықтан әкеткісі келеді, ал төлемі — өз патшасының панасы.',
          },
          arrows: [['f4', 'e5']],
          squares: ['e1'],
        },
        {
          san: 'exf4',
          lead: {
            en: 'The offered pawn can be taken without danger. Look what opens towards the white king.',
            ru: 'Предложенную пешку можно взять без опаски. Смотрите, что открывается в сторону белого короля.',
            kk: 'Ұсынылған сарбазды қауіпсіз алуға болады. Ақ патшаға қарай не ашылатынына қараңыз.',
          },
          text: {
            en: 'You are a pawn up, and the diagonal from h4 to e1 is open: White must first stop a check from your queen. If you decline with a timid move, White gets the centre for nothing.',
            ru: 'У вас лишняя пешка, и открылась диагональ от h4 к e1: белым сначала надо помешать шаху вашего ферзя. Откажетесь робким ходом — и центр достанется белым даром.',
            kk: 'Сізде бір сарбаз артық, h4 шаршысынан e1 шаршысына диагональ ашылды: ақтар алдымен уәзіріңіздің шахын тоқтатуы керек. Жасқанып бас тартсаңыз, орталық ақтарға тегін тиеді.',
          },
          arrows: [['d8', 'h4']],
          squares: ['e1'],
          also: [
            {
              san: 'd5',
              text: {
                en: 'The counter-gambit: you strike in the centre and do not take. Good, and you will play this blow one move later.',
                ru: 'Встречный гамбит: вы не берёте, а бьёте в центр. Хорошо, и этот удар у нас будет ходом позже.',
                kk: 'Қарсы гамбит: алмай, орталыққа соққы бересіз. Жақсы, бұл соққыны бір жүріс кейін жасаймыз.',
              },
            },
          ],
          wrong: [
            {
              san: 'Qh4+',
              text: {
                en: 'White simply answers g3, and your queen has to run while e5 is still attacked. First take, then the diagonal really hurts.',
                ru: 'Белые просто ответят g3, и ферзю придётся убегать, а e5 всё ещё под боем. Сначала возьмите, тогда диагональ и заработает.',
                kk: 'Ақтар g3 деп жауап береді де, уәзір қашуға мәжбүр, ал e5 әлі шабуыл астында. Алдымен алыңыз, диагональ сонда ғана қауіпті болады.',
              },
            },
          ],
        },
        {
          san: 'Nf3',
          text: {
            en: 'The knight covers h4, so the check is off. Now White will play d4 and take on f4 with the bishop, if you let that happen.',
            ru: 'Конь прикрыл h4, и шаха уже не будет. Дальше белые сыграют d4 и заберут на f4 слоном — если вы им дадите.',
            kk: 'Ат h4 шаршысын бақылап, шахқа жол бермеді. Енді ақтар d4 жүріп, f4 сарбазын пілмен алмақ, егер мүмкіндік берсеңіз.',
          },
          arrows: [
            ['f3', 'h4'],
            ['d2', 'd4'],
          ],
        },
        {
          san: 'd5',
          lead: {
            en: 'Do not sit on the extra pawn. Open the centre while White’s king stands there.',
            ru: 'Не сидите на лишней пешке. Вскрывайте центр, пока там стоит белый король.',
            kk: 'Артық сарбазды күзетіп отырмаңыз. Ақ патша орталықта тұрғанда ойынды ашыңыз.',
          },
          text: {
            en: 'The centre opens, and so does the diagonal of your bishop on c8. You can also defend f4 with g5, but then you run after pawns while White attacks.',
            ru: 'Центр вскрывается, и слон c8 получает диагональ. Можно защищать f4 ходом g5, но тогда вы заняты пешками, а белые — атакой.',
            kk: 'Орталық ашылады, c8 піліне диагональ шығады. f4 сарбазын g5 жүрісімен қорғауға да болады, бірақ онда сіз сарбаздармен, ал ақтар шабуылмен айналысады.',
          },
          arrows: [
            ['d5', 'e4'],
            ['c8', 'g4'],
          ],
          also: [
            {
              san: 'g5',
              text: {
                en: 'The old and strong way: you keep the pawn. But h4 attacks your chain at once, and you must know what to do.',
                ru: 'Старый и сильный путь: пешка остаётся у вас. Но h4 сразу бьёт по вашей цепи, и тут надо знать ответы.',
                kk: 'Ескі әрі күшті жол: сарбаз сізде қалады. Бірақ h4 тізбегіңізге бірден соққы береді, жауабын білу керек.',
              },
            },
            {
              san: 'd6',
              text: {
                en: 'A clever, quiet move: it keeps the knight out of e5, so that g5 can follow. It suits those who love to defend.',
                ru: 'Хитрый тихий ход: он не пускает коня на e5, чтобы потом сыграть g5. Подойдёт тем, кто любит защищаться.',
                kk: 'Қулығы бар тыныш жүріс: атты e5 шаршысына жібермейді, кейін g5 жүруге болады. Қорғануды сүйетіндерге лайық.',
              },
            },
          ],
          wrong: [
            {
              san: 'Qf6',
              text: {
                en: 'The queen guards the pawn from your knight’s square. After Nc3 the jump to d5 hits her and c7 at once.',
                ru: 'Ферзь сторожит пешку с поля вашего коня. После Кc3 прыжок на d5 ударит сразу по нему и по c7.',
                kk: 'Уәзір сарбазды атыңыздың шаршысынан күзетіп тұр. Кc3 жүрісінен кейін d5 шаршысына секірген ат оған да, c7 сарбазына да соққы береді.',
              },
            },
          ],
        },
        {
          san: 'exd5',
          text: {
            en: 'White takes. The e-file is open now, and the white king looks out on it from e1.',
            ru: 'Белые взяли. Теперь открыта вертикаль e, и белый король с e1 смотрит прямо на неё.',
            kk: 'Ақтар алды. Енді e тік жолы ашық, ал ақ патша e1 шаршысында дәл соның үстінде тұр.',
          },
          squares: ['e1', 'e8'],
        },
        {
          san: 'Nf6',
          lead: {
            en: 'You will win the pawn on d5 back, but not with the queen. Which piece should come out?',
            ru: 'Пешку d5 вы отыграете, но не ферзём. Какой фигуре пора выйти?',
            kk: 'd5 сарбазын қайтарасыз, бірақ уәзірмен емес. Қай тастың шығатын кезі келді?',
          },
          text: {
            en: 'The knight attacks d5 and clears the way for castling. If the queen took there, Nc3 would chase her and White would be ahead.',
            ru: 'Конь нападает на d5 и освобождает место для рокировки. Если взять ферзём, Кc3 его прогонит, и вперёд выйдут белые.',
            kk: 'Ат d5 сарбазына шабуыл жасап, рокировкаға орын босатады. Уәзірмен алсаңыз, Кc3 оны қуып, ақтар алға шығар еді.',
          },
          arrows: [['f6', 'd5']],
          wrong: [
            {
              san: 'Qxd5',
              text: {
                en: 'The pawn is back, but Nc3 follows and the queen has to leave. White gets d4 and the bishop on f4 while she runs.',
                ru: 'Пешка отыграна, но следует Кc3, и ферзю надо уходить. Пока он бегает, белые успеют сыграть d4 и С:f4.',
                kk: 'Сарбаз қайтты, бірақ Кc3 болады да, уәзір кетуге мәжбүр. Ол қашып жүргенде ақтар d4 пен С:f4 жүріп үлгереді.',
              },
            },
          ],
        },
        {
          san: 'Bc4',
          text: {
            en: 'The bishop holds d5 and dreams of f7: when the f-file opens, the rook will look there too.',
            ru: 'Слон держит d5 и мечтает об f7: когда вертикаль f откроется, туда посмотрит и ладья.',
            kk: 'Піл d5 сарбазын ұстап, f7 сарбазын армандайды: f тік жолы ашылса, оған тура да қарайды.',
          },
          arrows: [
            ['c4', 'd5'],
            ['c4', 'f7'],
          ],
        },
        {
          san: 'Nxd5',
          lead: {
            en: 'White’s far pawn is protected once, and your queen backs you up. Count: it can be taken.',
            ru: 'Дальнюю белую пешку защищает один слон, а за вами стоит ферзь. Посчитайте: её можно брать.',
            kk: 'Алға кеткен ақ сарбазды бір піл ғана қорғайды, ал артыңызда уәзір тұр. Санаңыз: оны алуға болады.',
          },
          text: {
            en: 'The knight stands in the middle, blocks the bishop’s way to f7 and even protects your pawn on f4. The queen on d8 backs it up.',
            ru: 'Конь встал в центре, закрыл слону дорогу к f7 и заодно защищает вашу пешку f4. А его самого поддерживает ферзь d8.',
            kk: 'Ат орталыққа тұрып, пілдің f7 сарбазына баратын жолын жапты, тіпті f4 сарбазыңызды да қорғайды. Оның өзін d8 уәзірі қолдап тұр.',
          },
          arrows: [
            ['d5', 'f4'],
            ['d8', 'd5'],
          ],
          also: [
            {
              san: 'c6',
              text: {
                en: 'You offer to give a pawn and get a fine centre. Taking with the knight is easier to play.',
                ru: 'Вы готовы отдать пешку за отличный центр. Но взять конём проще.',
                kk: 'Тамаша орталық үшін сарбаз беруге дайынсыз. Бірақ атпен алған оңайырақ.',
              },
            },
          ],
        },
        {
          san: 'O-O',
          text: {
            en: 'The king has left the e-file, and the rook wants to work on the f-file. For the moment two pieces stand in its way: the knight on f3 and your pawn.',
            ru: 'Король ушёл с вертикали e, а ладья хочет работать по вертикали f. Пока ей мешают двое: свой конь f3 и ваша пешка.',
            kk: 'Патша e тік жолынан кетті, ал тура f тік жолында жұмыс істегісі келеді. Әзірге оған екеуі кедергі: өз аты f3 шаршысында және сарбазыңыз.',
          },
          arrows: [['f1', 'f4']],
          squares: ['f3', 'f4'],
        },
        {
          san: 'Be7',
          lead: {
            en: 'White has castled. Do the same as fast as you can, but leave the knight on d5 its guard.',
            ru: 'Белые рокировались. Поспешите и вы, но не отнимайте у коня d5 его защитника.',
            kk: 'Ақтар рокировка жасады. Сіз де асығыңыз, бірақ d5 шаршысындағы атты қорғаушысынан айырмаңыз.',
          },
          text: {
            en: 'The e-file is closed and you can castle. On d6 the bishop would protect f4 but stand in front of your queen, and the knight on d5 would be lost.',
            ru: 'Вертикаль e закрыта, можно рокироваться. На d6 слон защищал бы f4, но загородил бы ферзя, и конь d5 погиб бы.',
            kk: 'e тік жолы жабылды, рокировка жасауға болады. d6 шаршысында піл f4 сарбазын қорғар еді, бірақ уәзірдің алдын жауып, d5 шаршысындағы аттан айырылар едіңіз.',
          },
          arrows: [
            ['d8', 'd5'],
            ['e8', 'g8'],
          ],
          also: [
            {
              san: 'Be6',
              text: {
                en: 'A good square for this bishop. The other one is in more of a hurry, because your king is waiting for it.',
                ru: 'Хорошее поле для этого слона. Но другой нужнее: его ждёт ваш король.',
                kk: 'Бұл пілге жақсы шаршы. Бірақ екіншісі шұғылырақ: оны патшаңыз күтіп тұр.',
              },
            },
          ],
          wrong: [
            {
              san: 'Bd6',
              text: {
                en: 'It looks natural to protect f4, but the queen on d8 no longer sees d5: White takes your knight for nothing.',
                ru: 'Защитить f4 кажется естественным, но ферзь d8 больше не видит d5: белые возьмут коня даром.',
                kk: 'f4 сарбазын қорғау табиғи көрінеді, бірақ d8 уәзірі енді d5 шаршысын көрмейді: ақтар атты тегін алады.',
              },
            },
            {
              san: 'g5',
              text: {
                en: 'You hold the pawn and leave your king on the open file. Qe2+ comes, and castling is far away.',
                ru: 'Вы держите пешку, а король стоит на открытой вертикали. Последует Фe2+, а до рокировки далеко.',
                kk: 'Сарбазды ұстайсыз, ал патша ашық тік жолда тұр. Фe2+ болады, рокировкаға әлі алыс.',
              },
            },
          ],
        },
        {
          san: 'd4',
          text: {
            en: 'White has the centre, and the bishop on c1 is looking at f4. It seems that the pawn can be taken now. Remember that thought.',
            ru: 'Центр у белых, а слон c1 смотрит на f4. Кажется, что пешку уже можно брать. Запомните эту мысль.',
            kk: 'Орталық ақтарда, c1 пілі f4 сарбазына қарап тұр. Енді оны алуға болатындай көрінеді. Осы ойды есте сақтаңыз.',
          },
          arrows: [['c1', 'f4']],
          squares: ['f4'],
        },
        {
          san: 'O-O',
          lead: {
            en: 'Your king first. The pawn on f4 has its guard already.',
            ru: 'Сначала король. У пешки f4 защитник уже есть.',
            kk: 'Алдымен патша. f4 сарбазының қорғаушысы бар.',
          },
          text: {
            en: 'The king is safe, and nothing of White’s attack has begun. From here on the open lines serve both sides, and you are a pawn up for the moment.',
            ru: 'Король в безопасности, а атака белых и не начиналась. Теперь открытые линии служат обоим, и пока у вас лишняя пешка.',
            kk: 'Патша қауіпсіз, ал ақтардың шабуылы басталған да жоқ. Енді ашық жолдар екі жаққа да қызмет етеді, әзірге сізде бір сарбаз артық.',
          },
          squares: ['g8'],
          arrows: [['d5', 'f4']],
          also: [
            {
              san: 'Be6',
              text: {
                en: 'The bishop asks the one on c4 to exchange. Castling first is simply the safer habit.',
                ru: 'Слон предлагает размен слону c4. Просто рокироваться сначала — привычка понадёжнее.',
                kk: 'Піл c4 піліне айырбас ұсынады. Бірақ алдымен рокировка жасау — сенімдірек әдет.',
              },
            },
            {
              san: 'c6',
              text: {
                en: 'It gives the knight on d5 a pawn for support. Sound, and it can wait until your king has moved.',
                ru: 'Конь d5 получает опору — пешку. Надёжно, но это подождёт, пока не уйдёт король.',
                kk: 'd5 шаршысындағы ат сарбаздан тірек алады. Сенімді, бірақ патша кеткенше күте тұрады.',
              },
            },
          ],
          wrong: [
            {
              san: 'Ne3',
              text: {
                en: 'The knight attacks queen, rook and bishop, but the bishop from c1 just takes it. You are left with a lone pawn on e3.',
                ru: 'Конь напал на ферзя, ладью и слона, но его просто возьмёт слон c1. Останется одинокая пешка на e3.',
                kk: 'Ат уәзірге, тураға және пілге шабуыл жасады, бірақ оны c1 пілі ала салады. Сізде e3 шаршысында жалғыз сарбаз қалады.',
              },
            },
          ],
        },
        {
          san: 'Bxf4',
          mistake: true,
          text: {
            en: 'It looks as if the rook protected the bishop, but this is a mistake: the knight on f3 stands between them. Many players forget their own pieces.',
            ru: 'Кажется, что слона защищает ладья, но это ошибка: между ними стоит конь f3. Про свои фигуры забывают многие.',
            kk: 'Пілді тура қорғап тұрғандай көрінеді, бірақ бұл — қате: араларында f3 шаршысындағы ат тұр. Өз тастарын көп ойыншы ұмытады.',
          },
          arrows: [['f1', 'f3']],
          squares: ['f3', 'f4'],
        },
        {
          san: 'Nxf4',
          lead: {
            en: 'Look along the f-file: does the white rook really protect the bishop?',
            ru: 'Посмотрите вдоль вертикали f: правда ли, что ладья защищает слона?',
            kk: 'f тік жолына қараңыз: ақ тура пілді шынымен қорғап тұр ма?',
          },
          text: {
            en: 'You have won a bishop. Now be careful: when the knight on f3 moves, the rook attacks yours on f4 and the bishop looks at f7.',
            ru: 'Вы выиграли слона. Теперь осторожно: когда конь f3 уйдёт, ладья нападёт на вашего коня f4, а слон смотрит на f7.',
            kk: 'Піл ұттыңыз. Енді сақ болыңыз: f3 шаршысындағы ат кетсе, тура f4 шаршысындағы атыңызға шабуыл жасайды, ал піл f7 сарбазына қарап тұр.',
          },
          arrows: [
            ['f3', 'e5'],
            ['f1', 'f4'],
            ['c4', 'f7'],
          ],
          wrong: [
            {
              san: 'Be6',
              text: {
                en: 'A sensible move, but a free bishop stands on f4. Before you develop, always check what can be taken.',
                ru: 'Разумный ход, но на f4 стоит бесплатный слон. Прежде чем развиваться, проверьте, что можно взять.',
                kk: 'Орынды жүріс, бірақ f4 шаршысында тегін піл тұр. Тас өрістетпес бұрын не алуға болатынын тексеріңіз.',
              },
            },
          ],
        },
      ],
      end: {
        text: {
          en: 'You are a piece up. If the knight jumps to e5, it attacks f7 and opens the rook’s way to f4: answer Bf6 and hit the knight in turn. Then bring out the rest and exchange. And if White is careful and develops with Nc3 instead? Play Be6, and the game is level.',
          ru: 'У вас лишняя фигура. Если конь прыгнет на e5, он нападёт на f7 и откроет ладье путь к f4: отвечайте Сf6 и сами бейте на коня. Потом выводите остальных и меняйтесь. А если белые осторожны и вместо взятия выйдут Кc3? Играйте Сe6 — игра равная.',
          kk: 'Сізде бір тас артық. Ат e5 шаршысына секірсе, f7 сарбазына шабуыл жасап, тураға f4 шаршысына жол ашады: Сf6 деп жауап беріп, атқа өзіңіз шабуылдаңыз. Сосын қалған тастарды шығарып, айырбастаңыз. Ал ақтар сақ болып, Кc3 жүрсе ше? Сe6 жүріңіз, ойын тең.',
        },
        arrows: [
          ['f3', 'e5'],
          ['e7', 'f6'],
          ['c8', 'e6'],
        ],
      },
    },
  ],
};
