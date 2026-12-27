import type { Opening } from '../schema';

// The Scotch Game for White.
//
// Its lines: 4... Bc5 with the queen on f6, the main one; the natural 5... Nf6, which loses a
// piece; 4... Nf6, where the learner exchanges on c6; the exchange 4... Nxd4, after which the
// white queen stands in the centre and nobody can drive her away; and 3... d6, which ends without
// queens and with a pawn for White.
export const opening: Opening = {
  id: 'scotch-game',
  summary: {
    en: 'The centre opens on move three. Free pieces, few pawns in the way, little to learn.',
    ru: 'Центр вскрывается уже на третьем ходу. Фигурам просторно, учить почти нечего.',
    kk: 'Орталық үшінші жүрісте-ақ ашылады. Тастарға кең жол бар, жаттайтыны аз.',
  },
  idea: [
    {
      text: {
        en: 'You do not wait. The second pawn goes to the centre at once and asks Black about e5: take, or defend it a second time?',
        ru: 'Вы не ждёте. Вторая пешка сразу идёт в центр и спрашивает чёрных о пешке e5: брать или защищать ещё раз?',
        kk: 'Сіз күтпейсіз. Екінші сарбаз бірден орталыққа шығып, қаралардың алдына сұрақ қояды: алу керек пе, әлде e5 сарбазын тағы қорғау керек пе?',
      },
      arrows: [['d4', 'e5']],
      squares: ['e5'],
    },
    {
      at: { line: 'main', move: '4. Nxd4' },
      text: {
        en: 'As a rule Black takes, and your knight takes back. It now stands in the very middle and sees b5, c6 and f5.',
        ru: 'Обычно чёрные берут, а ваш конь берёт в ответ. Теперь он стоит в самой середине и видит b5, c6 и f5.',
        kk: 'Әдетте қаралар алады, ал ақ ат қайтарып алады. Енді ол тақтаның дәл ортасында тұрып, b5, c6 және f5 шаршыларын көреді.',
      },
      arrows: [
        ['d4', 'b5'],
        ['d4', 'c6'],
        ['d4', 'f5'],
      ],
    },
    {
      text: {
        en: 'Look at your bishops: neither has a pawn of its own in front of it. In quiet openings the one on c1 often waits ten moves for that.',
        ru: 'Посмотрите на своих слонов: ни одному не мешает собственная пешка. В тихих дебютах слон c1 ждёт этого ходов десять.',
        kk: 'Пілдеріңізге қараңыз: екеуінің де жолын өз сарбазы жауып тұрған жоқ. Тыныш дебюттерде c1 пілі мұны он шақты жүріс күтеді.',
      },
      arrows: [
        ['c1', 'g5'],
        ['f1', 'c4'],
      ],
    },
    {
      at: { line: 'main', move: '4... Bc5' },
      text: {
        en: 'There is a price: Black’s pieces come out quickly too, and all of them aim at your knight. So the first question on every move is who protects d4.',
        ru: 'Есть и цена: фигуры чёрных тоже выходят быстро и все целятся в вашего коня. Поэтому на каждом ходу сначала спросите себя, кто защищает d4.',
        kk: 'Мұның да құны бар: қара тастар да тез шығады, бәрі сіздің атыңызды көздейді. Сондықтан әр жүрісте алдымен d4 шаршысын кім қорғап тұрғанын тексеріңіз.',
      },
      arrows: [
        ['c5', 'd4'],
        ['c6', 'd4'],
      ],
      squares: ['d4'],
    },
  ],
  plans: {
    white: {
      at: { line: 'main', move: '9. Na3' },
      text: {
        en: 'Bring the knight from a3 to c2: then d4 is held by three pieces and the bishop on e3 is free. The queen goes to d2, a rook to e1. In the middle you have more room, so do not hurry to exchange everything.',
        ru: 'Переведите коня с a3 на c2: тогда d4 держат сразу несколько фигур, и слон e3 свободен. Ферзь встаёт на d2, ладья на e1. В центре у вас больше места, поэтому не спешите всё менять.',
        kk: 'Атты a3 шаршысынан c2 шаршысына апарыңыз: сонда d4 шаршысын бірнеше тас ұстап тұрады да, e3 пілі босайды. Уәзір d2 шаршысына, тура e1 шаршысына барады. Орталықта сізге орын көбірек, сондықтан бәрін айырбастауға асықпаңыз.',
      },
      arrows: [
        ['a3', 'c2'],
        ['d1', 'd2'],
        ['f1', 'e1'],
      ],
    },
    black: {
      at: { line: 'main', move: '9. Na3' },
      text: {
        en: 'Black waits for the moment to push d5: the pawn hits e4 and your bishop at once. The knight may jump to e5 first and attack the same bishop. If both work, Black has nothing to complain of.',
        ru: 'Чёрные ждут минуты для d5: пешка ударит сразу по e4 и по слону. А сначала конь может прыгнуть на e5 и напасть на того же слона. Если удастся и то и другое, жаловаться им не на что.',
        kk: 'Қаралар d5 жүрісінің сәтін күтеді: ол сарбаз e4 сарбазына да, пілге де бірден шабуыл жасайды. Оған дейін ат e5 шаршысына секіріп, сол пілді мазалауы мүмкін. Екеуі де орындалса, қаралардың ойыны жақсы болады.',
      },
      arrows: [
        ['d7', 'd5'],
        ['c6', 'e5'],
        ['e5', 'c4'],
      ],
    },
  },
  lines: [
    {
      id: 'main',
      kind: 'main',
      title: {
        en: 'Everything against d4: 4…Bc5',
        ru: 'Все против d4: 4…Сc5',
        kk: 'Бәрі d4 шаршысына қарсы: 4…Сc5',
      },
      about: {
        en: 'Black brings out one piece after another, each with an attack on your knight in the middle. You answer every attack with a new defender, and in the end your own pieces are all out as well. Nobody is better, but you have more space.',
        ru: 'Чёрные выводят фигуру за фигурой, и каждая нападает на вашего коня в центре. Вы каждый раз отвечаете новым защитником, и в итоге ваши фигуры тоже все в игре. Позиция равная, но места у вас больше.',
        kk: 'Қаралар тастарын бірінен соң бірін шығарады, әрқайсысы орталықтағы атыңызға шабуыл жасайды. Сіз әр шабуылға жаңа қорғаушымен жауап бересіз, ақырында өз тастарыңыз да түгел ойынға шығады. Позиция тең, бірақ сізге орын көбірек.',
      },
      moves: [
        {
          san: 'e4',
          lead: {
            en: 'You want an open game. Which pawn gives both the queen and a bishop their first diagonal?',
            ru: 'Вам нужна открытая игра. Какая пешка сразу даёт дорогу и ферзю, и слону?',
            kk: 'Сізге ашық ойын керек. Қай сарбаз уәзірге де, пілге де бірден жол ашады?',
          },
          text: {
            en: 'One half of your centre. The other half, the pawn from d2, follows on move three: that is the whole plan of this opening. Start with a quiet move on the edge, and Black gets there first.',
            ru: 'Половина вашего центра. Вторая половина, пешка с d2, выйдет на третьем ходу: в этом весь замысел дебюта. Начнёте с тихого хода на краю — и первыми центр займут чёрные.',
            kk: 'Орталығыңыздың бір жартысы дайын. Екінші жартысы — d2 сарбазы — үшінші жүрісте шығады, дебюттің бүкіл ойы осы. Тақтаның шетінен бастасаңыз, орталықты алдымен қаралар алады.',
          },
          arrows: [
            ['e4', 'd5'],
            ['d2', 'd4'],
          ],
        },
        {
          san: 'e5',
          text: {
            en: 'Black stops your pawn from going further and would like to keep d4 closed to you. You will play there all the same.',
            ru: 'Чёрные остановили вашу пешку и хотели бы не пустить вас на d4. Но вы туда всё равно пойдёте.',
            kk: 'Қаралар сарбазыңызды тоқтатты, енді сізді d4 шаршысына жібергісі келмейді. Бірақ сіз бәрібір сонда барасыз.',
          },
          arrows: [['e5', 'd4']],
          squares: ['d4'],
        },
        {
          san: 'Nf3',
          lead: {
            en: 'Prepare the second pawn: bring out a piece that attacks e5 and will be able to take on d4.',
            ru: 'Подготовьте вторую пешку: выведите фигуру, которая нападёт на e5 и сможет потом взять на d4.',
            kk: 'Екінші сарбаздың жүрісін дайындаңыз: e5 сарбазына шабуыл жасап, кейін d4 шаршысында ала алатын тасты шығарыңыз.',
          },
          text: {
            en: 'The knight has two jobs here. It attacks e5 now, and on the next move but one it will take back on d4. With the pawn on d4 at once, your queen would have to do that, and a black knight would chase her.',
            ru: 'У коня здесь две обязанности: он бьёт на e5 сейчас, а через ход возьмёт на d4. Если пешка пойдёт на d4 сразу, брать придётся ферзём, и чёрный конь погонит его прочь.',
            kk: 'Мұнда аттың екі міндеті бар: қазір e5 сарбазына шабуыл жасайды, ал бір жүрістен кейін d4 шаршысында алады. Сарбаз d4 шаршысына бірден жүрсе, уәзірмен алуға мәжбүр болар едіңіз де, оны қара ат қуар еді.',
          },
          arrows: [
            ['f3', 'e5'],
            ['f3', 'd4'],
          ],
          also: [
            {
              san: 'd4',
              text: {
                en: 'This is the Centre Game. After the exchange your queen comes to d4 early, and the knight from b8 attacks her at once. With your knight out first you avoid that.',
                ru: 'Это центральный дебют. После размена ваш ферзь рано выходит на d4, и на него тут же нападает конь с b8. Если сначала вывести коня, этого не будет.',
                kk: 'Бұл — орталық дебют. Айырбастан кейін уәзіріңіз d4 шаршысына ерте шығып, b8 шаршысындағы ат оған бірден шабуыл жасайды. Алдымен ат шықса, ондай болмайды.',
              },
            },
          ],
        },
        {
          san: 'Nc6',
          text: {
            en: 'The knight holds e5 and, as a second duty, watches d4. In this opening the second duty turns out to be the harder one.',
            ru: 'Конь держит e5, а заодно и d4. В этом дебюте вторая обязанность окажется труднее первой.',
            kk: 'Ат e5 сарбазын қорғап, d4 шаршысын да бақылап тұр. Бұл дебютте оның екінші міндеті біріншісінен қиынырақ болады.',
          },
          arrows: [
            ['c6', 'e5'],
            ['c6', 'd4'],
          ],
        },
        {
          san: 'd4',
          lead: {
            en: 'Two of your units can already take back in the centre. Open it now.',
            ru: 'В центре уже есть кому взять в ответ. Вскрывайте его прямо сейчас.',
            kk: 'Орталықта қайтарып алатын тасыңыз бар. Оны дәл қазір ашыңыз.',
          },
          text: {
            en: 'This is the Scotch Game. The pawn threatens to win e5, and every line you open now helps the side to move, which is you. Wait one move with d3, and it becomes a closed game with less room for you.',
            ru: 'Это шотландская партия. Пешка грозит выиграть e5, а каждая вскрытая линия помогает тому, кто впереди на ход, то есть вам. С ходом d3 игра закрылась бы, и места у вас было бы меньше.',
            kk: 'Бұл — Шотланд партиясы. Сарбаз e5 сарбазын ұтып алмақ, ал ашылған әр жол бір жүріс озып тұрған жаққа, яғни сізге көмектеседі. d3 деп жүрсеңіз, ойын жабылып, сізге орын азаяды.',
          },
          arrows: [['d4', 'e5']],
          squares: ['e5'],
          also: [
            {
              san: 'Bc4',
              text: {
                en: 'The Italian Game, just as good: there the bishop looks at f7 first and the d-pawn waits. In the Scotch the pawn goes first.',
                ru: 'Итальянская партия, ничуть не хуже: там слон сначала смотрит на f7, а пешка d ждёт. В шотландской первой идёт пешка.',
                kk: 'Итальян партиясы, одан кем емес: онда алдымен піл f7 сарбазын көздейді, ал d сарбазы күтеді. Шотланд партиясында бірінші болып сарбаз жүреді.',
              },
            },
            {
              san: 'Bb5',
              text: {
                en: 'The Ruy Lopez: a fine opening with a longer fight ahead. Here we want open lines on this very move.',
                ru: 'Испанская партия: прекрасный дебют, но борьба там долгая. Здесь мы хотим открытых линий прямо сейчас.',
                kk: 'Испан партиясы: тамаша дебют, бірақ ондағы күрес ұзақ. Ал біз бұл жерде жолдарды дәл қазір ашқымыз келеді.',
              },
            },
          ],
        },
        {
          san: 'exd4',
          text: {
            en: 'Black takes, and that is right: a pawn that stays on e5 would be attacked by pawn and knight together. Now Black has no pawn left in the centre.',
            ru: 'Чёрные берут, и правильно: на e5 их пешку били бы сразу пешка и конь. Зато своей пешки в центре у них больше нет.',
            kk: 'Қаралар алды, бұл — дұрыс: e5 сарбазы орнында қалса, оған сарбаз да, ат та шабуыл жасап тұрар еді. Есесіне енді олардың орталықта сарбазы жоқ.',
          },
          squares: ['d4', 'e4'],
        },
        {
          san: 'Nxd4',
          lead: {
            en: 'A pawn of yours is gone. Take back, but not with the piece that the knight on c6 would chase.',
            ru: 'У вас взяли пешку. Возьмите в ответ, но не той фигурой, которую погонит конь c6.',
            kk: 'Сарбазыңызды алды. Қайтарып алыңыз, бірақ c6 шаршысындағы ат қуатын таспен емес.',
          },
          text: {
            en: 'The knight stands in the centre, and only you have a pawn there. If your queen had taken, the knight on c6 would take her, so she waits behind and protects d4 from home.',
            ru: 'Конь стоит в центре, и пешка там есть только у вас. Ферзём брать нельзя: его взял бы конь c6. Пусть ферзь остаётся дома и защищает d4 оттуда.',
            kk: 'Ат орталықта тұр, ал ондағы сарбаз тек сізде бар. Уәзірмен алуға болмайды: оны c6 шаршысындағы ат алар еді. Сондықтан уәзір үйінде тұрып, d4 шаршысын сол жерден қорғайды.',
          },
          arrows: [
            ['d1', 'd4'],
            ['d4', 'c6'],
          ],
          also: [
            {
              san: 'Bc4',
              text: {
                en: 'The Scotch Gambit: you leave the pawn for a while and bring out the bishop. It is playable and sharper; here you simply take what is yours.',
                ru: 'Шотландский гамбит: пешку пока оставляют и выводят слона. Так играют, но это острее. Здесь вы просто забираете своё.',
                kk: 'Шотланд гамбиті: сарбазды әзірге қалдырып, пілді шығарады. Олай да ойнайды, бірақ ойын өткірірек болады. Мұнда сіз өз сарбазыңыздың орнын бірден толтырасыз.',
              },
            },
          ],
          wrong: [
            {
              san: 'Qxd4',
              text: {
                en: 'The knight on c6 looks at d4. It takes the queen, and all you get for her is a knight.',
                ru: 'На d4 смотрит конь c6. Он берёт ферзя, а взамен вы получаете только коня.',
                kk: 'd4 шаршысына c6 шаршысындағы ат қарап тұр. Ол уәзірді алады, ал сіз оның орнына бір ғана ат аласыз.',
              },
            },
          ],
        },
        {
          san: 'Bc5',
          text: {
            en: 'The bishop comes out with an attack: together with the knight on c6 it hits d4, which only your queen protects. If you do nothing, you lose the knight.',
            ru: 'Слон вышел с нападением: вместе с конём c6 он бьёт на d4, а защищает это поле один ферзь. Ничего не предпримете — потеряете коня.',
            kk: 'Піл шабуылмен шықты: ол c6 шаршысындағы атпен бірге d4 шаршысын көздейді, ал оны жалғыз уәзір қорғап тұр. Шара қолданбасаңыз, аттан айырыласыз.',
          },
          arrows: [
            ['c5', 'd4'],
            ['c6', 'd4'],
          ],
          squares: ['d4'],
        },
        {
          san: 'Be3',
          lead: {
            en: 'Your knight is attacked twice. Protect it with a new piece that also looks at the attacker behind it.',
            ru: 'Коня атакуют двое. Защитите его новой фигурой, которая заодно смотрит на того, кто за ним.',
            kk: 'Атыңызға екі тас шабуыл жасап тұр. Оны жаңа таспен қорғаңыз, ол шабуылдаушының біріне де қарап тұрсын.',
          },
          text: {
            en: 'The bishop protects d4, and behind the knight it already aims at c5. That is a real threat: if the knight now takes on c6, both black pieces hang at once.',
            ru: 'Слон защищает d4, а за конём уже целится в c5. Это настоящая угроза: возьмёт конь на c6 — и под боем окажутся сразу две чёрные фигуры.',
            kk: 'Піл d4 шаршысын қорғады, әрі аттың ар жағындағы c5 пілін көздеп тұр. Бұл — нағыз қауіп: ат c6 шаршысында алса, қаралардың екі тасы бірден шабуыл астында қалады.',
          },
          arrows: [
            ['e3', 'd4'],
            ['d4', 'c5'],
          ],
          squares: ['c5'],
          also: [
            {
              san: 'Nb3',
              text: {
                en: 'The knight steps away and attacks the bishop. But it leaves the centre, and in this line it stays there.',
                ru: 'Конь уходит и сам нападает на слона. Но при этом он покидает центр, а в этом варианте остаётся там.',
                kk: 'Ат кетіп, өзі пілге шабуыл жасайды. Бірақ ол орталықты тастайды, ал бұл нұсқада сонда қалады.',
              },
            },
            {
              san: 'Nxc6',
              text: {
                en: 'Black answers with the queen on f6, which looks at f2 and at your knight, and you defend with your own queen. The bishop move keeps more tension.',
                ru: 'Чёрные ответят ферзём на f6, он смотрит и на f2, и на вашего коня, а вы защититесь своим ферзём. Ход слоном сохраняет больше борьбы.',
                kk: 'Қаралар уәзірін f6 шаршысына шығарып, f2 сарбазы мен атты көздейді, сіз өз уәзіріңізбен қорғанасыз. Пілмен жүрсеңіз, күрес қызығырақ.',
              },
            },
          ],
          wrong: [
            {
              san: 'Nf5',
              text: {
                en: 'It aims at g7, but Black plays d5 and opens the bishop from c8 against your knight. If it does take on g7, the king steps aside and the knight has a hard way home.',
                ru: 'Конь целит на g7, но чёрные отвечают d5 и открывают на него слона c8. А если он всё же возьмёт на g7, король отойдёт в сторону, и коню будет трудно вернуться.',
                kk: 'Ат g7 сарбазын көздейді, бірақ қаралар d5 деп жүріп, c8 пілін соған қарсы ашады. Ал g7 сарбазын алса, патша сәл шетке шығады да, аттың қайтуы қиын болады.',
              },
            },
          ],
        },
        {
          san: 'Qf6',
          text: {
            en: 'A third piece against d4, and the threat on c5 is met: when your knight leaves, the queen sees b2. On this square, though, she takes the best place of her own knight.',
            ru: 'Уже третья фигура против d4, и угроза слону отражена: уйдёт ваш конь — ферзь увидит b2. Правда, он занял лучшее поле собственного коня.',
            kk: 'Бұл — d4 шаршысына қарсы үшінші тас. c5 піліне төнген қауіп те тоқтады: ат кетсе, уәзір b2 сарбазын көреді. Бірақ ол өз атының ең жақсы шаршысын алып қойды.',
          },
          arrows: [
            ['f6', 'd4'],
            ['d4', 'b2'],
          ],
          squares: ['b2'],
        },
        {
          san: 'c3',
          lead: {
            en: 'Three attackers on d4, two defenders, and the pawn on b2 is in view. One small pawn move answers both.',
            ru: 'На d4 нападают трое, защищают двое, и ещё под прицелом b2. Один скромный ход пешкой решает обе задачи.',
            kk: 'd4 шаршысына үшеу шабуылдап, екеуі қорғап тұр, оған қоса b2 сарбазы да нысанада. Сарбаздың бір қарапайым жүрісі екеуін де шешеді.',
          },
          text: {
            en: 'The pawn gives d4 its third guard and closes the long diagonal to b2. The knight on b1 loses c3 by it, so it will come out by a3 or d2. That is a small loss; the knight in the centre would be a large one.',
            ru: 'У d4 появился третий защитник, а диагональ до b2 закрыта. Коню b1 теперь не выйти на c3, он пойдёт через a3 или d2. Это небольшая потеря, а вот конь в центре стоил бы дорого.',
            kk: 'd4 шаршысының үшінші қорғаушысы бар, b2 сарбазына апаратын диагональ да жабылды. b1 шаршысындағы ат енді c3 шаршысына шыға алмайды, ол a3 не d2 арқылы жүреді. Бұл — кішкентай шығын, орталықтағы аттан айырылу әлдеқайда қымбат.',
          },
          arrows: [['c3', 'd4']],
          squares: ['b2', 'd4'],
          wrong: [
            {
              san: 'Nxc6',
              text: {
                en: 'A move ago this was a threat; now the bishop takes on e3 first. You take back with the f-pawn, your pawns are broken, and the queen hits b2.',
                ru: 'Ход назад это была угроза, а теперь слон сначала возьмёт на e3. Вы берёте пешкой f, пешки у вас сломаны, а ферзь бьёт на b2.',
                kk: 'Бір жүріс бұрын бұл қауіп еді, енді піл алдымен e3 шаршысында алады. Сіз f сарбазымен қайтарасыз, сарбаздарыңыз бұзылады, ал уәзір b2 сарбазын көздейді.',
              },
            },
            {
              san: 'Nf5',
              text: {
                en: 'The knight leaves the diagonal of the queen: she takes on b2 and attacks the rook in the corner.',
                ru: 'Конь открыл ферзю диагональ: тот берёт на b2 и нападает на ладью в углу.',
                kk: 'Ат уәзірге диагональды ашып берді: ол b2 сарбазын алып, бұрыштағы тураға шабуыл жасайды.',
              },
            },
          ],
        },
        {
          san: 'Nge7',
          text: {
            en: 'The queen has f6, so the knight goes the short way. From here it backs up c6 and prepares d5, the move that would free Black’s whole game.',
            ru: 'На f6 стоит ферзь, поэтому конь вышел скромнее. Отсюда он поддерживает c6 и готовит d5 — ход, который освободил бы чёрным всю игру.',
            kk: 'f6 шаршысында уәзір тұр, сондықтан ат жақынырақ шықты. Ол осы жерден c6 шаршысындағы атты қолдап, d5 жүрісін дайындайды: ол жүріс қара тастардың бәрін босатар еді.',
          },
          arrows: [
            ['d7', 'd5'],
            ['e7', 'd5'],
          ],
        },
        {
          san: 'Bc4',
          lead: {
            en: 'Black prepares to push the d-pawn. Put your last bishop where it makes that harder.',
            ru: 'Чёрные готовят ход пешкой d. Поставьте последнего слона так, чтобы этому помешать.',
            kk: 'Қаралар d сарбазын жүргізуге дайындалып жатыр. Соңғы піліңізді соған кедергі болатын жерге қойыңыз.',
          },
          text: {
            en: 'The bishop watches d5 and, further on, f7, where the queen on f6 has to help the king. On e2 it would be safe and Black would play d5 at once, with an easy game.',
            ru: 'Слон держит d5, а дальше смотрит на f7: там королю помогает ферзь. С e2 он ничему бы не мешал, и чёрные сразу сыграли бы d5 с лёгкой игрой.',
            kk: 'Піл d5 шаршысын бақылап, одан әрі f7 сарбазына қарап тұр. Ол e2 шаршысында тұрса, ештеңеге кедергі жасамас еді де, қаралар бірден d5 деп жүріп, ойынын жеңілдетер еді.',
          },
          arrows: [
            ['c4', 'd5'],
            ['d5', 'f7'],
          ],
          squares: ['d5'],
          also: [
            {
              san: 'Bb5',
              text: {
                en: 'The bishop bothers the knight on c6, one of the attackers of d4. The other diagonal has the advantage that it slows down d5.',
                ru: 'Слон тревожит коня c6, одного из тех, кто бьёт на d4. Другая диагональ лучше тем, что мешает ходу d5.',
                kk: 'Піл d4 шаршысын көздеп тұрған c6 шаршысындағы атты мазалайды. Ал екінші диагональдың артықшылығы — ол d5 жүрісіне кедергі жасайды.',
              },
            },
          ],
        },
        {
          san: 'O-O',
          text: {
            en: 'Black’s king leaves the e-file, and the rook on f8 now protects f7. The threat of d5 is still there.',
            ru: 'Король ушёл с вертикали e, а ладья f8 теперь защищает f7. Мысль о d5 никуда не делась.',
            kk: 'Қара патша e тік жолынан кетті, ал f8 турасы енді f7 сарбазын қорғайды. d5 жүрісінің қаупі сол күйі қалды.',
          },
          arrows: [['d7', 'd5']],
        },
        {
          san: 'O-O',
          lead: {
            en: 'If d5 comes, the e-file may open. Which of your pieces should not be standing on it then?',
            ru: 'После d5 может вскрыться вертикаль e. Кому из ваших тогда лучше на ней не стоять?',
            kk: 'd5 жүрісінен кейін e тік жолы ашылуы мүмкін. Сол кезде қай тасыңыз онда тұрмағаны дұрыс?',
          },
          text: {
            en: 'Now Black may open the centre: your king is out of it, and the rook is ready for e1. With the king on e1 the same exchange on d5 would end in a check along the file.',
            ru: 'Теперь пусть вскрывают центр: ваш король уже не там, а ладья готова встать на e1. Если бы он остался на e1, размен на d5 кончился бы шахом по вертикали.',
            kk: 'Енді орталықты аша берсін: патшаңыз ол жерде жоқ, ал ақ тура e1 шаршысына дайын. Патша e1 шаршысында қалса, d5 шаршысындағы айырбас тік жол бойымен шахқа апарар еді.',
          },
          arrows: [['f1', 'e1']],
          squares: ['g1'],
        },
        {
          san: 'Bb6',
          text: {
            en: 'The bishop steps back before anything happens on c5: there it stood without protection behind your knight. From b6 it looks at d4 just the same.',
            ru: 'Слон заранее уходит с c5: там он стоял без защиты за вашим конём. А на d4 с b6 он давит точно так же.',
            kk: 'Піл c5 шаршысынан алдын ала кетті: ол жерде атыңыздың ар жағында қорғаусыз тұрған еді. b6 шаршысынан да ол d4 шаршысын бұрынғыдай көздейді.',
          },
          arrows: [['b6', 'd4']],
        },
        {
          san: 'Na3',
          lead: {
            en: 'One knight is still at home, and its usual square has a pawn on it. Find the way to c2.',
            ru: 'Один конь всё ещё дома, а его обычное поле занято пешкой. Найдите дорогу на c2.',
            kk: 'Бір ат әлі орнында тұр, ал оның үйреншікті шаршысында сарбаз бар. c2 шаршысына баратын жолды табыңыз.',
          },
          text: {
            en: 'A knight on the edge is usually badly placed, but this one is only passing through: from c2 it will hold d4 and let the bishop and the queen go. Your rook on a1 is free as well.',
            ru: 'Конь на краю доски обычно стоит плохо, но этот там проездом: с c2 он поддержит d4 и отпустит слона и ферзя. Заодно освободилась ладья a1.',
            kk: 'Тақтаның шетіндегі ат әдетте нашар тұрады, бірақ бұл жерде ол тек өтіп барады: c2 шаршысынан d4 шаршысын қорғап, піл мен уәзірді босатады. a1 турасына да жол ашылды.',
          },
          arrows: [
            ['a3', 'c2'],
            ['c2', 'd4'],
          ],
          also: [
            {
              san: 'Re1',
              text: {
                en: 'A sound move that supports e4. The line brings out the last knight first, because d4 needs it more.',
                ru: 'Ладья поддержала e4. В этом варианте сначала выходит последний конь, на d4 он нужнее.',
                kk: 'Тура e4 сарбазын қолдайды. Бұл нұсқада алдымен соңғы ат шығады, ол d4 шаршысына көбірек керек.',
              },
            },
          ],
        },
      ],
      end: {
        text: {
          en: 'The game is level, with more room on your side. Next comes the knight to c2, then the queen to d2 and a rook to e1. When Black plays d5, take with the pawn, and remember that a black knight on e5 will ask where your bishop from c4 is going: b3 is ready for it.',
          ru: 'Позиция равная, но простора у вас больше. Дальше конь идёт на c2, ферзь на d2, ладья на e1. На d5 берите пешкой и помните: чёрный конь с e5 спросит, куда пойдёт слон c4. Для него готово поле b3.',
          kk: 'Позиция тең, бірақ сізге орын көбірек. Әрі қарай ат c2 шаршысына, уәзір d2 шаршысына, тура e1 шаршысына барады. d5 жүрісінен кейін сарбазбен алыңыз. Қара ат e5 шаршысына келсе, c4 пілін мазалайды: оған b3 шаршысы дайын.',
        },
        arrows: [
          ['a3', 'c2'],
          ['d1', 'd2'],
          ['f1', 'e1'],
          ['c4', 'b3'],
        ],
      },
    },
    {
      id: 'loose-bishop',
      kind: 'trap',
      title: {
        en: 'A natural move that loses: 5…Nf6',
        ru: 'Естественный ход, который проигрывает: 5…Кf6',
        kk: 'Табиғи, бірақ қате жүріс: 5…Кf6',
      },
      about: {
        en: 'Instead of the queen Black brings out the knight and attacks e4, as in so many other openings. Here it loses a bishop at once. You will meet this often, so learn to see it without thinking.',
        ru: 'Вместо ферзя чёрные выводят коня и нападают на e4, как в десятке других дебютов. Здесь это сразу стоит слона. Встречается такое часто, поэтому научитесь видеть удар не раздумывая.',
        kk: 'Қаралар уәзірдің орнына атын шығарып, басқа дебюттердегідей e4 сарбазына шабуыл жасайды. Бұл жерде ол бірден бір пілге түседі. Мұндай жағдай жиі кездеседі, сондықтан соққыны бірден көруге үйреніңіз.',
      },
      from: { line: 'main', move: '5. Be3' },
      moves: [
        {
          san: 'Nf6',
          mistake: true,
          text: {
            en: 'It develops and attacks e4, and still it is a mistake: Black has not asked what your last move wanted. The bishop on c5 has no protection, and only your own knight stands before it.',
            ru: 'Ход развивает фигуру, нападает на e4 — и всё же это ошибка: чёрные не спросили, чего хотел ваш последний ход. Слона c5 никто не защищает, его прикрывает только ваш собственный конь.',
            kk: 'Ат ойынға шықты, e4 сарбазына шабуыл жасады, бәрібір бұл — қате: қаралар соңғы жүрісіңіздің ойын байқамады. c5 пілін ешкім қорғап тұрған жоқ, оның алдында тек өз атыңыз тұр.',
          },
          arrows: [
            ['f6', 'e4'],
            ['e3', 'c5'],
          ],
          squares: ['c5'],
        },
        {
          san: 'Nxc6',
          lead: {
            en: 'Your knight blocks your own bishop. Move it out of the way so that it attacks something too.',
            ru: 'Ваш конь загораживает вашего же слона. Уберите его с дороги так, чтобы он и сам напал.',
            kk: 'Атыңыз өз піліңіздің жолын жауып тұр. Оны жолдан алыңыз, бірақ оның өзі де шабуыл жасайтын болсын.',
          },
          text: {
            en: 'You take a knight, attack the queen on d8 and open your bishop against c5, all in one move. Black can answer only one of these. Protect e4 first, and Black takes on d4 and the chance is gone.',
            ru: 'Вы взяли коня, напали на ферзя d8 и открыли своего слона на c5 — всё одним ходом. Ответить чёрные могут только на одно. Займётесь сначала защитой e4 — они возьмут на d4, и случай упущен.',
            kk: 'Бір жүрісте атты алдыңыз, d8 уәзіріне шабуыл жасадыңыз және піліңіздің c5 шаршысына жолын аштыңыз. Қаралар соның біріне ғана жауап бере алады. Алдымен e4 сарбазын қорғасаңыз, олар d4 шаршысында алып, сәт өтіп кетеді.',
          },
          arrows: [
            ['c6', 'd8'],
            ['e3', 'c5'],
          ],
          squares: ['c5', 'd8'],
          wrong: [
            {
              san: 'Nc3',
              text: {
                en: 'It protects e4, and a whole piece stays on the board: Black exchanges on d4 and everything of theirs is protected again.',
                ru: 'Пешка e4 защищена, но целая фигура упущена: чёрные разменяются на d4, и всё у них снова под защитой.',
                kk: 'e4 сарбазы қорғалды, бірақ тұтас бір тас қолдан шықты: қаралар d4 шаршысында айырбас жасап, бәрін қайтадан қорғап алады.',
              },
            },
          ],
        },
        {
          san: 'bxc6',
          text: {
            en: 'Black takes the knight and leaves the bishop. It would not help to take on e3 first: then your knight takes the queen.',
            ru: 'Чёрные берут коня и оставляют слона. Взять сначала на e3 тоже не спасало: тогда ваш конь забирает ферзя.',
            kk: 'Қаралар атты алып, пілін қалдырды. Алдымен e3 шаршысында алса да, көмектеспес еді: онда атыңыз уәзірді алады.',
          },
          squares: ['c5'],
        },
        {
          san: 'Bxc5',
          lead: {
            en: 'One piece each so far. Which black piece stands on an open line and has no guard?',
            ru: 'Пока все при своих: конь за коня. Какая чёрная фигура стоит на открытой линии без защиты?',
            kk: 'Әзірге тең: атқа ат. Қай қара тас ашық диагональда қорғаусыз тұр?',
          },
          text: {
            en: 'A bishop for nothing. And look where yours stands now: it covers f8, and as long as it does, the black king cannot castle.',
            ru: 'Слон даром. И посмотрите, где стоит ваш: он держит поле f8, и пока он там, чёрный король не может рокироваться.',
            kk: 'Піл тегін алынды. Енді өз піліңіздің қайда тұрғанына қараңыз: ол f8 шаршысын бақылап тұр, сол жерде тұрғанда қара патша рокировка жасай алмайды.',
          },
          arrows: [['c5', 'f8']],
          squares: ['f8'],
        },
        {
          san: 'Nxe4',
          text: {
            en: 'Black takes a pawn back and attacks your bishop. It looks active, but the knight stands on the open file in front of its own king.',
            ru: 'Чёрные отыграли пешку и напали на слона. Выглядит бойко, но конь встал на открытую вертикаль прямо перед своим королём.',
            kk: 'Қаралар бір сарбазды қайтарып, пілге шабуыл жасады. Белсенді көрінеді, бірақ ат ашық тік жолда, өз патшасының дәл алдында тұр.',
          },
          arrows: [['e4', 'c5']],
          squares: ['e8'],
        },
        {
          san: 'Qe2',
          lead: {
            en: 'The knight attacks your bishop. Can you make it impossible for the knight to move at all?',
            ru: 'Конь напал на слона. А можно ли сделать так, чтобы конь вообще не смог ходить?',
            kk: 'Ат пілге шабуыл жасады. Ол атты мүлде жүре алмайтындай ету мүмкін бе?',
          },
          text: {
            en: 'The knight is pinned: behind it stands the king, so it may not take your bishop. Move the bishop away instead, and Black castles with only one piece lost and no trouble.',
            ru: 'Конь связан: за ним король, и взять слона он не имеет права. Если бы вы просто увели слона, чёрные рокировались бы и отделались одной фигурой.',
            kk: 'Ат байланды: артында патша тұр, сондықтан ол пілді ала алмайды. Пілді жай ғана алып кетсеңіз, қаралар рокировка жасап, бір таспен ғана құтылар еді.',
          },
          arrows: [
            ['e2', 'e4'],
            ['e4', 'e8'],
          ],
          squares: ['e4'],
          also: [
            {
              san: 'Qd4',
              text: {
                en: 'The queen protects the bishop and attacks the knight and g7. The other queen move ties the knight down, so it can do no harm.',
                ru: 'Ферзь защищает слона и нападает на коня и на g7. Другой ход ферзём связывает коня, и вреда от него уже не будет.',
                kk: 'Уәзір пілді қорғап, атқа және g7 сарбазына шабуыл жасайды. Уәзірдің екінші жүрісі атты байлайды, сонда ол зиян келтіре алмайды.',
              },
            },
          ],
        },
        {
          san: 'd5',
          text: {
            en: 'The pawn holds the knight and lets the bishop out. The knight is still pinned, and a pinned piece is a target.',
            ru: 'Пешка поддержала коня и выпустила слона. Но конь по-прежнему связан, а связанная фигура — удобная цель.',
            kk: 'Сарбаз атты қолдап, пілге жол ашты. Бірақ ат әлі байлаулы, ал байланған тас — қолайлы нысана.',
          },
          arrows: [['d5', 'e4']],
          squares: ['e4'],
        },
        {
          san: 'Nd2',
          lead: {
            en: 'A pinned piece cannot run away. Attack it once more, and bring out a sleeping piece while you do it.',
            ru: 'Связанной фигуре некуда деться. Нападите на неё ещё раз, причём той, что пока спит.',
            kk: 'Байланған тас қаша алмайды. Оған әлі ұйықтап жатқан тасыңызбен тағы бір рет шабуыл жасаңыз.',
          },
          text: {
            en: 'Now queen and knight both hit e4, and the way to castle long is clear. Do not go hunting for pawns: you are a piece up, so exchanges matter more.',
            ru: 'Теперь на e4 бьют ферзь и конь, и путь для длинной рокировки свободен. Гнаться за пешками не нужно: важнее размены, ведь у вас лишняя фигура.',
            kk: 'Енді e4 шаршысындағы атқа уәзір де, ат та шабуыл жасап тұр, ұзын рокировкаға жол да ашылды. Сарбаз қуудың керегі жоқ: бір тасыңыз артық, сондықтан айырбас маңыздырақ.',
          },
          arrows: [
            ['d2', 'e4'],
            ['e2', 'e4'],
            ['e1', 'c1'],
          ],
          also: [
            {
              san: 'Nc3',
              text: {
                en: 'The same idea from the other side: a second attack on the pinned knight. After the exchange on c3 your pawns would be doubled; from the square of this line they stay whole.',
                ru: 'Та же мысль с другого поля: второе нападение на связанного коня. Когда он освободится, размен на c3 испортит вам пешки, а с поля из этого варианта — нет.',
                kk: 'Сол ой, басқа шаршыдан: байланған атқа екінші шабуыл. Бірақ ат босаса, c3 шаршысындағы айырбас сарбаздарыңызды қосарлайды, ал бұл нұсқадағы шаршыда олай болмайды.',
              },
            },
          ],
        },
        {
          san: 'Be6',
          text: {
            en: 'Black closes the e-file behind the knight, so that it is free again. But it is still attacked twice and protected once.',
            ru: 'Чёрные закрыли вертикаль за спиной коня, и он снова свободен. Но нападают на него двое, а защищает одна пешка.',
            kk: 'Қаралар аттың артындағы тік жолды жапты, енді ол бос. Бірақ оған екеуі шабуыл жасап, бір сарбаз ғана қорғап тұр.',
          },
          arrows: [['e6', 'e8']],
          squares: ['e4'],
        },
        {
          san: 'Nxe4',
          lead: {
            en: 'You are a piece up. What do you do with the last black piece that is active?',
            ru: 'У вас лишняя фигура. Что сделать с последней активной фигурой чёрных?',
            kk: 'Сізде бір тас артық. Қаралардың соңғы белсенді тасымен не істеу керек?',
          },
          text: {
            en: 'Exchange it. After the pawn takes back, the black king is still in the middle, your bishop keeps f8, and Black has nothing left that could attack.',
            ru: 'Разменять. Когда пешка возьмёт, чёрный король так и останется в центре, ваш слон держит f8, а атаковать чёрным больше нечем.',
            kk: 'Оны айырбастаңыз. Сарбаз қайтарып алған соң қара патша әлі ортада қалады, піліңіз f8 шаршысын ұстап тұрады, ал қараларда шабуылдайтын ештеңе қалмайды.',
          },
          arrows: [
            ['d5', 'e4'],
            ['c5', 'f8'],
          ],
        },
      ],
      end: {
        text: {
          en: 'You are a bishop up. When the pawn takes on e4, castle long: the rook comes to the open d-file with an attack on the queen. After that exchange pieces whenever you can, and leave the pawns alone: with a piece more every exchange brings the win closer.',
          ru: 'У вас лишний слон. Когда пешка возьмёт на e4, рокируйтесь в длинную сторону: ладья сразу встанет на открытую вертикаль d и нападёт на ферзя. Дальше меняйте фигуры при каждом случае: с лишней фигурой каждый размен приближает победу.',
          kk: 'Сізде бір піл артық. Сарбаз e4 шаршысында алған соң ұзын рокировка жасаңыз: тура бірден ашық d тік жолына шығып, уәзірге шабуыл жасайды. Әрі қарай мүмкіндік болса, тастарды айырбастай беріңіз: артық таспен әр айырбас жеңісті жақындатады.',
        },
        arrows: [
          ['e1', 'c1'],
          ['a1', 'd1'],
          ['d1', 'd8'],
        ],
      },
    },
    {
      id: 'nf6',
      kind: 'line',
      title: {
        en: 'The attack on e4: 4…Nf6',
        ru: 'Нападение на e4: 4…Кf6',
        kk: 'e4 сарбазына шабуыл: 4…Кf6',
      },
      about: {
        en: 'Black leaves your knight alone and attacks the pawn. This is the soundest answer to the Scotch. You exchange on c6 first, and then your bishop has time to protect e4. It ends in a level game with open lines for both.',
        ru: 'Чёрные не трогают коня, а нападают на пешку. Это самый надёжный ответ на шотландскую. Вы сначала меняетесь на c6, и слон успевает защитить e4. Получается равная игра с открытыми линиями у обеих сторон.',
        kk: 'Қаралар атқа тиіспей, сарбазға шабуыл жасайды. Бұл — Шотланд партиясына берілетін ең сенімді жауап. Сіз алдымен c6 шаршысында айырбас жасайсыз, сонда піл e4 сарбазын қорғап үлгереді. Ойын тең, екі жақта да ашық жолдар болады.',
      },
      from: { line: 'main', move: '4. Nxd4' },
      moves: [
        {
          san: 'Nf6',
          text: {
            en: 'The pawn on e4 has lost its neighbour from d2 and nobody protects it. Your knight on d4 is attacked by one piece and guarded by one, so it is safe for now.',
            ru: 'Пешка e4 осталась без соседки с d2, и защитить её некому. А конь d4 атакован одной фигурой и одной же защищён, так что ему пока ничего не грозит.',
            kk: 'e4 сарбазының d2 шаршысындағы көршісі жоқ, оны ешкім қорғап тұрған жоқ. Ал d4 шаршысындағы атқа бір тас шабуыл жасап, бір тас қорғап тұр, оған әзірге қауіп жоқ.',
          },
          arrows: [['f6', 'e4']],
          squares: ['e4'],
        },
        {
          san: 'Nxc6',
          lead: {
            en: 'You need a move to protect e4. Make an exchange first that Black has to answer.',
            ru: 'Вам нужен ход, чтобы защитить e4. Сначала сделайте размен, на который придётся ответить.',
            kk: 'e4 сарбазын қорғауға бір жүріс керек. Алдымен қаралар жауап беруге мәжбүр болатын айырбас жасаңыз.',
          },
          text: {
            en: 'The knight would have needed care on d4; now it is exchanged for the piece that attacked it. Black must take back, the turn is yours again, and e4 is still there.',
            ru: 'За конём на d4 пришлось бы присматривать, а так он разменян на того, кто на него нападал. Чёрные обязаны взять, ход снова ваш, и пешка e4 на месте.',
            kk: 'd4 шаршысындағы атты үнемі қорғап отыру керек болар еді, енді ол өзіне шабуылдаған тасқа айырбасталды. Қаралар қайтарып алуға мәжбүр, жүріс қайтадан сізде, e4 сарбазы орнында тұр.',
          },
          arrows: [['c6', 'd8']],
          squares: ['c6'],
          also: [
            {
              san: 'Nc3',
              text: {
                en: 'The natural move, and a good one. Black pins the knight with a bishop on b4, and then you exchange on c6 anyway; this line does it at once and avoids the pin.',
                ru: 'Естественный и хороший ход. Чёрные свяжут коня слоном с b4, и меняться на c6 всё равно придётся. Здесь вы делаете это сразу и обходитесь без связки.',
                kk: 'Табиғи әрі жақсы жүріс. Қаралар пілін b4 шаршысына қойып, атты байлайды, сонда бәрібір c6 шаршысында айырбас жасайсыз. Бұл нұсқада оны бірден жасап, байламнан құтыласыз.',
              },
            },
          ],
          wrong: [
            {
              san: 'e5',
              text: {
                en: 'The pawn attacks the knight, but there is another knight on c6 looking at e5: it simply takes.',
                ru: 'Пешка нападает на коня, но на e5 смотрит другой конь, с c6: он её просто берёт.',
                kk: 'Сарбаз атқа шабуыл жасайды, бірақ e5 шаршысына c6 шаршысындағы екінші ат қарап тұр: ол сарбазды ала салады.',
              },
            },
          ],
        },
        {
          san: 'bxc6',
          text: {
            en: 'Towards the centre: from c6 the pawn supports d5. If Black takes with the other pawn, you exchange queens, and the king who takes back can never castle.',
            ru: 'К центру: с c6 пешка поддержит d5. Взяли бы чёрные другой пешкой — вы разменяли бы ферзей, и король, взявший на d8, уже не рокировался бы.',
            kk: 'Орталыққа қарай алды: c6 сарбазы d5 жүрісін қолдайды. Екінші сарбазбен алса, сіз уәзірлерді айырбастар едіңіз де, d8 шаршысында алған патша енді рокировка жасай алмас еді.',
          },
          arrows: [
            ['c6', 'd5'],
            ['d7', 'd5'],
          ],
        },
        {
          san: 'Bd3',
          lead: {
            en: 'Now protect e4 with a piece that has to leave its square anyway before you can castle.',
            ru: 'Теперь защитите e4 той фигурой, которой всё равно надо уйти, чтобы вы могли рокироваться.',
            kk: 'Енді e4 сарбазын рокировка үшін бәрібір орнынан кетуі керек таспен қорғаңыз.',
          },
          text: {
            en: 'The bishop guards the pawn, looks past it at h7 and clears f1 for castling. The knight on c3 could also have guarded e4, but then the king would have waited longer.',
            ru: 'Слон защищает пешку, смотрит сквозь неё на h7 и освобождает f1 для рокировки. Конь с c3 защитил бы e4 не хуже, но королю пришлось бы дольше ждать.',
            kk: 'Піл сарбазды қорғайды, оның ар жағындағы h7 сарбазына қарап тұр және рокировка үшін f1 шаршысын босатты. c3 шаршысынан ат та e4 сарбазын қорғар еді, бірақ онда патша ұзағырақ күтер еді.',
          },
          arrows: [
            ['d3', 'e4'],
            ['e4', 'h7'],
          ],
          also: [
            {
              san: 'e5',
              text: {
                en: 'The sharp way: Black pins the pawn with the queen on e7, yours must defend it from e2, and both kings are stuck behind their queens. Here you develop in peace.',
                ru: 'Острый путь: чёрные связывают пешку ферзём с e7, вы защищаете её своим с e2, и оба короля заперты за ферзями. Здесь вы спокойно развиваетесь.',
                kk: 'Өткір жол: қара уәзір e7 шаршысынан сарбазға шабуылдайды, сіздікі e2 шаршысынан қорғайды, екі патша да уәзірлердің артында қамалып қалады. Мұнда тастарыңызды асықпай шығарасыз.',
              },
            },
          ],
        },
        {
          san: 'd5',
          text: {
            en: 'The move the whole defence is made for: Black attacks e4 with pawn and knight and opens the bishop on c8.',
            ru: 'Ради этого хода вся защита и задумана: чёрные бьют на e4 пешкой и конём и открывают слона c8.',
            kk: 'Бүкіл қорғаныс осы жүріс үшін ойластырылған: қаралар e4 сарбазына сарбазымен де, атымен де шабуыл жасап, c8 пілін ашады.',
          },
          arrows: [
            ['d5', 'e4'],
            ['f6', 'e4'],
          ],
          squares: ['e4'],
        },
        {
          san: 'exd5',
          lead: {
            en: 'The pawns face each other. Settle it before your king stands on the open file.',
            ru: 'Пешки сошлись в центре. Разменяйте их, пока вам это удобно.',
            kk: 'Сарбаздар орталықта бетпе-бет келді. Өзіңізге қолайлы кезде айырбастаңыз.',
          },
          text: {
            en: 'The exchange takes away Black’s strong centre: one pawn is left on d5, and you know where to aim. The e-file is open now, and you will be the first to have a rook on it.',
            ru: 'Размен убирает сильный центр чёрных: остаётся одна пешка d5, и ясно, куда целиться. Вертикаль e открылась, и первой на ней окажется ваша ладья.',
            kk: 'Айырбас қаралардың мықты орталығын жояды: d5 шаршысында бір ғана сарбаз қалады, қайда көздеу керегі белгілі. e тік жолы ашылды, оған бірінші болып сіздің тураңыз шығады.',
          },
          arrows: [['d5', 'c6']],
          squares: ['d5'],
          wrong: [
            {
              san: 'e5',
              text: {
                en: 'The knight jumps to g4 and attacks the pawn that has gone too far. With a bishop on c5 it will look at f2 as well.',
                ru: 'Конь прыгает на g4 и нападает на пешку, которая ушла слишком далеко. А вместе со слоном на c5 он посмотрит и на f2.',
                kk: 'Ат g4 шаршысына секіріп, тым алысқа кеткен сарбазға шабуыл жасайды. Піл c5 шаршысына шықса, екеуі f2 сарбазын да көздейді.',
              },
            },
          ],
        },
        {
          san: 'cxd5',
          text: {
            en: 'Black has a pawn in the centre and you have none, but it has only the pawn from c7 to help it one day. The b-file is open for a black rook.',
            ru: 'У чёрных есть пешка в центре, у вас нет. Но помочь ей когда-нибудь сможет только пешка c7. Вертикаль b открыта для чёрной ладьи.',
            kk: 'Қаралардың орталықта сарбазы бар, сізде жоқ. Бірақ оған кейін тек c7 сарбазы көмектесе алады. b тік жолы қара тураға ашық.',
          },
          squares: ['d5', 'b8'],
        },
        {
          san: 'O-O',
          lead: {
            en: 'The e-file has just opened. Whose king will leave it first?',
            ru: 'Вертикаль e только что вскрылась. Чей король уйдёт с неё первым?',
            kk: 'e тік жолы жаңа ғана ашылды. Одан кімнің патшасы бірінші кетеді?',
          },
          text: {
            en: 'Yours. Next the rook could give check on e1, so Black has to hurry and will put the bishop on the modest square e7. Had you waited, the queen would have come to e7 with check instead.',
            ru: 'Ваш. Следующим ходом ладья грозит шахом с e1, поэтому чёрным придётся спешить и поставить слона скромно, на e7. Промедлите — и уже их ферзь даст шах с e7.',
            kk: 'Сіздікі. Келесі жүрісте тура e1 шаршысынан шах бере алады, сондықтан қаралар асығып, пілін жай ғана e7 шаршысына қояды. Кешіксеңіз, керісінше қара уәзір e7 шаршысынан шах берер еді.',
          },
          arrows: [
            ['f1', 'e1'],
            ['e1', 'e8'],
          ],
        },
        {
          san: 'Be7',
          text: {
            en: 'The bishop shields the king from your rook. On d6 or c5 it would do more, but the check on e1 came too soon.',
            ru: 'Слон заслонил короля от вашей ладьи. На d6 или c5 он стоял бы активнее, но чёрные боятся шаха с e1.',
            kk: 'Піл патшаны тураңыздан қорғады. Ол d6 не c5 шаршысында белсендірек тұрар еді, бірақ қаралар e1 шаршысынан берілетін шахтан сақтанды.',
          },
          squares: ['e7'],
        },
        {
          san: 'Nc3',
          lead: {
            en: 'One black pawn stands alone in the centre. Bring out a piece that looks at it.',
            ru: 'В центре стоит одна чёрная пешка. Выведите фигуру, которая смотрит на неё.',
            kk: 'Орталықта жалғыз қара сарбаз тұр. Соған қарап тұратын тасты шығарыңыз.',
          },
          text: {
            en: 'The knight attacks d5, and one black piece is tied to its defence. On d2 it would shut in your own bishop and look at nothing.',
            ru: 'Конь напал на d5, и одной чёрной фигуре придётся всё время её сторожить. На d2 он закрыл бы вашего слона и ни на что бы не смотрел.',
            kk: 'Ат d5 сарбазына шабуыл жасады, енді бір қара тас оны үнемі күзетуге мәжбүр. d2 шаршысында ол өз піліңіздің жолын жауып, ештеңеге қарамас еді.',
          },
          arrows: [
            ['c3', 'd5'],
            ['c1', 'f4'],
          ],
          squares: ['d5'],
          also: [
            {
              san: 'c4',
              text: {
                en: 'You attack d5 with a pawn and hope to exchange it. The knight move does the same with a piece and keeps your pawns at home.',
                ru: 'Вы нападаете на d5 пешкой и надеетесь её разменять. Ход конём делает то же самое фигурой, а пешки остаются дома.',
                kk: 'd5 сарбазына сарбазбен шабуыл жасап, оны айырбастамақсыз. Атпен жүрсеңіз, сол істі тас атқарады, ал сарбаздарыңыз орнында қалады.',
              },
            },
          ],
        },
        {
          san: 'O-O',
          text: {
            en: 'Both sides are ready. Black’s next wish is the bishop on g4: there it would attack your queen and win a move.',
            ru: 'Обе стороны готовы. Следующее желание чёрных — слон на g4: оттуда он нападёт на ферзя и выиграет ход.',
            kk: 'Екі жақ та дайын. Қаралардың келесі арманы — пілін g4 шаршысына қою: ол жерден уәзірге шабуыл жасап, бір жүріс ұтады.',
          },
          arrows: [
            ['c8', 'g4'],
            ['g4', 'd1'],
          ],
        },
        {
          san: 'h3',
          lead: {
            en: 'A black bishop wants to attack your queen. Close its square with a pawn.',
            ru: 'Чёрный слон хочет напасть на ферзя. Закройте ему поле пешкой.',
            kk: 'Қара піл уәзіріңізге шабуыл жасағысы келеді. Оның шаршысын сарбазбен жабыңыз.',
          },
          text: {
            en: 'Now neither the bishop nor the knight can come to g4, and your queen will have f3 to herself: from there she looks at d5. Without this move you would spend one running from the bishop.',
            ru: 'Теперь на g4 не придёт ни слон, ни конь, а вашему ферзю достаётся поле f3: оттуда он смотрит на d5. Иначе пришлось бы тратить ход, убегая от слона.',
            kk: 'Енді g4 шаршысына піл де, ат та келмейді, ал уәзіріңізге f3 шаршысы тиеді: ол жерден d5 сарбазына қарап тұрады. Бұл жүріс болмаса, пілден қашып, бір жүріс жоғалтар едіңіз.',
          },
          arrows: [['h3', 'g4']],
          squares: ['g4'],
          also: [
            {
              san: 'Bf4',
              text: {
                en: 'The bishop belongs there, and it will go there next. First the pawn, because Black’s bishop is about to come to g4 with gain of time.',
                ru: 'Слону там самое место, и он туда пойдёт. Но сначала пешка: иначе чёрный слон выйдет на g4 с нападением.',
                kk: 'Пілдің орны сонда, ол жақында барады. Бірақ алдымен сарбаз: әйтпесе қара піл g4 шаршысына шабуылмен шығады.',
              },
            },
          ],
        },
      ],
      end: {
        text: {
          en: 'A level game with clear squares for everyone. The bishop goes to f4, the queen to f3, the rooks to e1 and d1, and all of them look at d5 and c7. If Black pushes a pawn to c5 or d4, a square behind it becomes free for your pieces: watch for it.',
          ru: 'Равная игра, и у каждой фигуры есть своё поле. Слон идёт на f4, ферзь на f3, ладьи на e1 и d1, и все смотрят на d5 и c7. Двинут чёрные пешку на c5 или d4 — у неё за спиной освободится поле для вашей фигуры.',
          kk: 'Ойын тең, әр тастың өз шаршысы бар. Піл f4 шаршысына, уәзір f3 шаршысына, туралар e1 мен d1 шаршыларына барады, бәрі d5 және c7 сарбаздарына қарап тұрады. Қаралар сарбазын c5 не d4 шаршысына жылжытса, артындағы шаршы сіздің тасыңызға босайды.',
        },
        arrows: [
          ['c1', 'f4'],
          ['d1', 'f3'],
          ['f1', 'e1'],
          ['c3', 'd5'],
        ],
      },
    },
    {
      id: 'queen-in-the-centre',
      kind: 'line',
      title: {
        en: 'The queen nobody can chase: 4…Nxd4',
        ru: 'Ферзь, которого не прогнать: 4…К:d4',
        kk: 'Ешкім қуа алмайтын уәзір: 4…К:d4',
      },
      about: {
        en: 'Many beginners exchange knights at once, because it is the simplest thing to do. It gives you something for nothing: your queen lands in the middle of the board, and the only knight that could drive her away has just been exchanged.',
        ru: 'Многие новички сразу меняют коней: так проще всего. Но это подарок. Ваш ферзь встаёт посередине доски, а конь, который мог бы его прогнать, только что разменян.',
        kk: 'Жаңадан бастағандардың көбі аттарды бірден айырбастайды: бұл — ең оңай жол. Бірақ бұл — сыйлық. Уәзіріңіз тақтаның ортасына шығады, ал оны қуа алатын ат жаңа ғана айырбасталып кетті.',
      },
      from: { line: 'main', move: '4. Nxd4' },
      moves: [
        {
          san: 'Nxd4',
          text: {
            en: 'Black gives up the only piece that was out, and after your answer has nothing developed at all. The exchange loses no material, only time.',
            ru: 'Чёрные отдают единственную фигуру, которую успели вывести, и после вашего ответа у них не развито ничего. Материал они не теряют, только время.',
            kk: 'Қаралар ойынға шыққан жалғыз тасын береді, сіздің жауабыңыздан кейін оларда өрістеген бірде-бір тас қалмайды. Материалдан емес, уақыттан ұтылады.',
          },
          squares: ['d4', 'b8'],
        },
        {
          san: 'Qxd4',
          lead: {
            en: 'Take back. This time the danger that kept your queen at home is gone.',
            ru: 'Возьмите в ответ. То, из-за чего ферзь сидел дома, на этот раз исчезло.',
            kk: 'Қайтарып алыңыз. Уәзірді үйінде ұстап тұрған қауіп бұл жолы жоқ.',
          },
          text: {
            en: 'An early queen is usually a target. Here she is not: no knight can come to c6, and the bishop on f8 is tied to g7, which she attacks. She stops Black from developing just by standing there.',
            ru: 'Обычно ранний ферзь — мишень. Но не здесь: коня на c6 больше нет, а слон f8 прикован к g7, на которую ферзь нападает. Он мешает чёрным развиваться уже тем, что стоит на месте.',
            kk: 'Әдетте ерте шыққан уәзір — нысана. Бірақ мұнда олай емес: c6 шаршысындағы ат жоқ, ал f8 пілі g7 сарбазын қорғап қалуы керек, өйткені уәзір соған шабуыл жасап тұр. Ол жай тұрып-ақ қараларға кедергі жасайды.',
          },
          arrows: [
            ['d4', 'g7'],
            ['f8', 'g7'],
          ],
          squares: ['d4'],
        },
        {
          san: 'Nf6',
          text: {
            en: 'The most natural reply: the knight covers g7 and attacks e4. But it has come out in front of a pawn that is ready to step forward.',
            ru: 'Самый естественный ответ: конь закрыл g7 и напал на e4. Но он вышел прямо под пешку, которая готова шагнуть вперёд.',
            kk: 'Ең табиғи жауап: ат g7 сарбазын жауып, e4 сарбазына шабуыл жасады. Бірақ ол алға жүруге дайын сарбаздың дәл алдына шықты.',
          },
          arrows: [['f6', 'e4']],
          squares: ['e5'],
        },
        {
          san: 'e5',
          lead: {
            en: 'The attacked pawn can attack in its turn. Count the squares the knight would have left.',
            ru: 'Атакованная пешка может напасть сама. Посчитайте, какие поля останутся коню.',
            kk: 'Шабуыл астындағы сарбаз өзі де шабуыл жасай алады. Атқа қандай шаршылар қалатынын санаңыз.',
          },
          text: {
            en: 'The queen in the centre guards d5, e4 and g4, and on h5 the knight would be caught by g4. So it has to go all the way back. Protect e4 quietly, and it stands well on f6.',
            ru: 'Ферзь из центра держит d5, e4 и g4, а на h5 коня поймает ход g4. Значит, ему одна дорога — домой. Защитите e4 тихим ходом — и конь останется стоять на f6.',
            kk: 'Уәзір орталықтан d5, e4 және g4 шаршыларын бақылап тұр, ал h5 шаршысында атты g4 жүрісі ұстайды. Демек, оған жалғыз жол — үйіне қайту. e4 сарбазын жай ғана қорғасаңыз, ат f6 шаршысында қала берер еді.',
          },
          arrows: [
            ['e5', 'f6'],
            ['d4', 'd5'],
            ['d4', 'g4'],
          ],
          squares: ['d5', 'e4', 'g4', 'h5'],
          also: [
            {
              san: 'Nc3',
              text: {
                en: 'A healthy move that protects e4 and brings out a piece. The pawn move is stronger, because it sends Black’s only piece home.',
                ru: 'И e4 защищена, и фигура вышла. Но ход пешкой сильнее: он отправляет домой единственную вышедшую фигуру чёрных.',
                kk: 'e4 сарбазы да қорғалды, тас та шықты. Бірақ сарбаздың жүрісі күштірек: ол қаралардың шыққан жалғыз тасын үйіне қайтарады.',
              },
            },
          ],
        },
        {
          san: 'Ng8',
          text: {
            en: 'Back to where it came from. Six moves have been made and Black has not one piece out: it is as if you had started the game a few moves early.',
            ru: 'Туда, откуда пришёл. Шесть ходов сделано, а у чёрных не вышла ни одна фигура, словно вы начали партию с форой в несколько ходов.',
            kk: 'Келген жеріне қайтты. Алты жүріс жасалды, ал қаралардың бірде-бір тасы шыққан жоқ: партияны бірнеше жүріс артық бастағандай болдыңыз.',
          },
          squares: ['g8', 'f8', 'c8', 'b8'],
        },
        {
          san: 'Nc3',
          lead: {
            en: 'You are far ahead. Do not start hunting yet: which piece comes out next with a view of d5 and e4?',
            ru: 'Вы далеко впереди. Охоту начинать рано: какая фигура выйдет следующей и посмотрит на d5 и e4?',
            kk: 'Сіз көп оздыңыз. Аң аулауға әлі ерте: d5 пен e4 шаршыларына қарайтын қай тас келесі болып шығады?',
          },
          text: {
            en: 'A lead in time is worth something only while you keep adding pieces. The knight can go on to e4 or b5, and d6 is a hole in the black camp that it would love to reach.',
            ru: 'Выигрыш во времени чего-то стоит, только пока вы подводите новые фигуры. Конь пойдёт дальше на e4 или b5, а поле d6 в лагере чёрных для него просто мечта.',
            kk: 'Уақыттан озу жаңа тастар қосылып отырғанда ғана пайда береді. Ат әрі қарай e4 не b5 шаршысына бара алады, ал қаралар жағындағы d6 шаршысы — оған таптырмас орын.',
          },
          arrows: [
            ['c3', 'e4'],
            ['c3', 'b5'],
            ['e4', 'd6'],
          ],
          squares: ['d6'],
          also: [
            {
              san: 'Bf4',
              text: {
                en: 'The bishop stands behind the pawn on e5. In the next moves both come out, only the order differs.',
                ru: 'Слон встал за пешку e5. За ближайшие ходы выйдут обе фигуры, разница только в порядке.',
                kk: 'Піл e5 сарбазын қолдап тұрады. Жақын жүрістерде екеуі де шығады, айырмашылығы — ретінде ғана.',
              },
            },
          ],
        },
        {
          san: 'd6',
          text: {
            en: 'Black must get rid of the pawn on e5, or the pieces will never come out. The trouble is the d-file: once it opens, your queen looks straight down it at hers.',
            ru: 'Пешку e5 нужно убрать, иначе фигурам не выйти. Беда в вертикали d: стоит ей вскрыться, и ваш ферзь смотрит по ней прямо на чёрного.',
            kk: 'e5 сарбазынан құтылу керек, әйтпесе тастар шыға алмайды. Қиындығы — d тік жолы: ол ашылса, уәзіріңіз қара уәзірге бетпе-бет келеді.',
          },
          arrows: [['d6', 'e5']],
          squares: ['e5'],
        },
        {
          san: 'Bf4',
          lead: {
            en: 'The pawn on e5 is attacked. Support it with a piece that has not moved.',
            ru: 'На пешку e5 напали. Поддержите её фигурой, которая ещё не ходила.',
            kk: 'e5 сарбазына шабуыл жасалды. Оны әлі жүрмеген таспен қолдаңыз.',
          },
          text: {
            en: 'The bishop holds e5, and behind it, along the same diagonal, waits c7. It also clears c1, so you can castle long and put a rook on the d-file. Exchange on d6 instead, and you help the bishop from f8 out.',
            ru: 'Слон держит e5, а за ней на той же диагонали ждёт c7. Освободилось и поле c1: можно рокироваться в длинную и поставить ладью на вертикаль d. А размен на d6 только помог бы выйти слону f8.',
            kk: 'Піл e5 сарбазын ұстап тұр, ал сол диагональдың ар жағында c7 сарбазы бар. c1 шаршысы да босады: ұзын рокировка жасап, тураны d тік жолына қоюға болады. d6 шаршысында айырбастасаңыз, f8 піліне жол ашып берер едіңіз.',
          },
          arrows: [
            ['f4', 'e5'],
            ['e5', 'c7'],
            ['e1', 'c1'],
          ],
          squares: ['c7'],
          wrong: [
            {
              san: 'exd6',
              text: {
                en: 'The bishop takes back and is out, with an open game for Black. Keep the pawn on e5 as long as you can: it is what holds them in.',
                ru: 'Слон берёт в ответ и выходит на волю, игра у чёрных свободна. Держите пешку на e5 как можно дольше: она-то их и запирает.',
                kk: 'Піл қайтарып алып, еркіндікке шығады, қаралардың ойыны ашылады. e5 сарбазын мүмкіндігінше ұзақ ұстаңыз: оларды қамап тұрған — сол.',
              },
            },
          ],
        },
        {
          san: 'dxe5',
          mistake: true,
          text: {
            en: 'Black hopes for an exchange of queens, but this is a mistake: your queen takes on e5 with check, and c7 and g7 lie open before her.',
            ru: 'Чёрные надеются разменять ферзей, но это ошибка: ваш ферзь возьмёт на e5 с шахом, и перед ним откроются сразу c7 и g7.',
            kk: 'Қаралар уәзірлерді айырбастаймын деп үміттенеді, бірақ бұл — қате: уәзіріңіз e5 шаршысында шахпен алады да, алдында c7 мен g7 сарбаздары ашық қалады.',
          },
          arrows: [
            ['d4', 'e5'],
            ['e5', 'c7'],
            ['e5', 'g7'],
          ],
        },
        {
          san: 'Qxe5+',
          lead: {
            en: 'There are two ways to take back, and an exchange of queens would help Black. Keep yours, with check.',
            ru: 'Взять можно по-разному, а размен ферзей выручил бы чёрных. Сохраните своего — и дайте шах.',
            kk: 'Екі түрлі алуға болады, ал уәзірлердің айырбасы қараларға көмектесер еді. Уәзіріңізді сақтап, шах беріңіз.',
          },
          text: {
            en: 'The check leaves Black no time to exchange. The king has to be covered by a piece that then stands badly, while queen and bishop already look at c7 together.',
            ru: 'Шах не даёт чёрным времени на размен. Короля придётся прикрывать фигурой, которая встанет неудачно, а ваши ферзь и слон уже вместе смотрят на c7.',
            kk: 'Шах қараларға айырбасқа уақыт бермейді. Патшаны ыңғайсыз тұратын таспен жабу керек болады, ал уәзіріңіз бен піліңіз c7 сарбазын бірге көздеп тұр.',
          },
          arrows: [
            ['e5', 'e8'],
            ['e5', 'c7'],
            ['e5', 'g7'],
          ],
          squares: ['c7', 'g7'],
          wrong: [
            {
              san: 'Bxe5',
              text: {
                en: 'Black exchanges queens on d4 and breathes out: without queens the king in the middle is hardly in danger. Your lead in time wants the queens on the board.',
                ru: 'Чёрные меняют ферзей на d4 и облегчённо вздыхают: без ферзей королю в центре почти ничто не грозит. Когда вы впереди в развитии, ферзи нужны на доске.',
                kk: 'Қаралар d4 шаршысында уәзірлерді айырбастап, жеңілдеп қалады: уәзірсіз ортадағы патшаға қауіп аз. Тастарыңыз тезірек өрістегенде уәзірлер тақтада тұрғаны керек.',
              },
            },
          ],
        },
        {
          san: 'Be7',
          text: {
            en: 'The bishop covers the king, but it has left g7 without protection, and nobody was guarding c7 except the queen.',
            ru: 'Слон закрыл короля, но оставил без защиты g7. А c7 и так держит один ферзь.',
            kk: 'Піл патшаны жапты, бірақ g7 сарбазын қорғаусыз қалдырды. Ал c7 сарбазын онсыз да жалғыз уәзір қорғап тұр.',
          },
          squares: ['g7', 'c7'],
        },
        {
          san: 'Nb5',
          lead: {
            en: 'You could take a pawn on g7. But two of your pieces look at c7: add a third.',
            ru: 'Можно взять пешку g7. Но на c7 уже смотрят две ваши фигуры: добавьте третью.',
            kk: 'g7 сарбазын алуға болады. Бірақ c7 сарбазына екі тасыңыз қарап тұр: үшіншісін қосыңыз.',
          },
          text: {
            en: 'Three pieces against c7 and one defender. If the knight lands there with check, the rook in the corner goes next, and g7 still hangs. A pawn could have waited; this wins far more.',
            ru: 'Трое против c7 и один защитник. Конь возьмёт там с шахом, следом пропадёт ладья в углу, а g7 всё ещё висит. Пешка подождёт: так вы выиграете гораздо больше.',
            kk: 'c7 сарбазына үш тас шабуылдап, біреуі ғана қорғап тұр. Ат оны шахпен алса, кейін бұрыштағы тура да кетеді, ал g7 сарбазы әлі қорғаусыз. Сарбаз күте тұрады: бұлай әлдеқайда көп ұтасыз.',
          },
          arrows: [
            ['b5', 'c7'],
            ['e5', 'c7'],
            ['c7', 'a8'],
          ],
          squares: ['c7'],
          wrong: [
            {
              san: 'Qxg7',
              text: {
                en: 'One pawn, and then the bishop on f6 protects the rook and drives your queen away. The attack on c7 wins a rook: do not sell it for a pawn.',
                ru: 'Одна пешка, а потом слон с f6 прикроет ладью и прогонит ферзя. Удар по c7 выигрывает ладью: не продавайте его за пешку.',
                kk: 'Бір сарбаз аласыз, содан кейін піл f6 шаршысына шығып, тураны қорғайды да, уәзірді қуады. c7 шаршысындағы соққы тура ұтады: оны бір сарбазға айырбастамаңыз.',
              },
            },
          ],
        },
      ],
      end: {
        text: {
          en: 'You are winning at least a pawn, and Black still has nothing out. Take on c7 with the knight if the king allows it, castle long, and bring the rook to d1 against the queen. With such a lead do not exchange queens unless it wins something.',
          ru: 'Вы выигрываете как минимум пешку, а чёрные всё ещё не развиты. Берите на c7 конём, если можно, рокируйтесь в длинную и ставьте ладью на d1 против ферзя. С таким перевесом в развитии не меняйте ферзей просто так.',
          kk: 'Сіз кемінде бір сарбаз ұтасыз, ал қаралардың тастары әлі шыққан жоқ. Мүмкін болса, c7 сарбазын атпен алыңыз, ұзын рокировка жасап, тураны қара уәзірге қарсы d1 шаршысына қойыңыз. Мұндай басымдықпен уәзірлерді пайдасыз айырбастамаңыз.',
        },
        arrows: [
          ['b5', 'c7'],
          ['e1', 'c1'],
          ['e5', 'g7'],
        ],
      },
    },
    {
      id: 'd6-no-queens',
      kind: 'line',
      title: {
        en: 'Black defends e5: 3…d6',
        ru: 'Чёрные защищают e5: 3…d6',
        kk: 'Қаралар e5 сарбазын қорғайды: 3…d6',
      },
      about: {
        en: 'Black does not want to open the centre and supports the pawn. You open it anyway and exchange queens. Then everything depends on how Black takes back, and the usual way costs a pawn and, soon after, a piece.',
        ru: 'Чёрные не хотят вскрывать центр и укрепляют пешку. Вы вскрываете его сами и меняете ферзей. Дальше всё решает, чем они возьмут: обычный ответ стоит пешки, а вскоре и фигуры.',
        kk: 'Қаралар орталықты ашқысы келмей, сарбазын қолдайды. Сіз оны бәрібір ашып, уәзірлерді айырбастайсыз. Әрі қарай бәрі қай таспен алатынына байланысты: үйреншікті жауап бір сарбазға, кейін бір тасқа түседі.',
      },
      from: { line: 'main', move: '3. d4' },
      moves: [
        {
          san: 'd6',
          text: {
            en: 'A cautious move: the pawn on e5 now has two guards. But the bishop on f8 is shut in behind it, and the queens are about to face each other on the d-file.',
            ru: 'Осторожный ход: у пешки e5 теперь два защитника. Но слон f8 оказался взаперти, а на вертикали d вот-вот встретятся ферзи.',
            kk: 'Сақ жүріс: e5 сарбазында енді екі қорғаушы бар. Бірақ f8 пілі қамалып қалды, ал d тік жолында уәзірлер бетпе-бет келгелі тұр.',
          },
          arrows: [['d6', 'e5']],
          squares: ['f8'],
        },
        {
          san: 'dxe5',
          lead: {
            en: 'Black would like to keep things closed. Do the opposite.',
            ru: 'Чёрным хочется, чтобы всё оставалось закрытым. Сделайте наоборот.',
            kk: 'Қаралар орталықтың жабық қалғанын қалайды. Керісінше жасаңыз.',
          },
          text: {
            en: 'The d-file opens, and the queens look at each other with your move to come. If you leave the pawns as they are, Black gets time to develop behind them.',
            ru: 'Вертикаль d вскрывается, ферзи смотрят друг на друга, и ход после размена будет ваш. Оставите пешки как есть — чёрные спокойно разовьются за ними.',
            kk: 'd тік жолы ашылады, уәзірлер бір-біріне қарап қалады, ал айырбастан кейін жүріс сіздікі. Сарбаздарды сол күйі қалдырсаңыз, қаралар солардың артында тастарын асықпай шығарады.',
          },
          arrows: [
            ['d1', 'd8'],
            ['e5', 'd6'],
          ],
          also: [
            {
              san: 'Bb5',
              text: {
                en: 'The knight that guards e5 is pinned. That leads to a slower game; here you learn how to use the open file.',
                ru: 'Конь, защитник e5, связан. Но игра там медленнее, а здесь вы учитесь использовать открытую вертикаль.',
                kk: 'e5 сарбазын қорғап тұрған ат байланады. Бірақ онда ойын баяуырақ, ал мұнда ашық тік жолды пайдалануды үйренесіз.',
              },
            },
            {
              san: 'Nc3',
              text: {
                en: 'A calm and good developing move; the pawns stay as they are for now. This line shows what happens when you open the file at once.',
                ru: 'Спокойный хороший ход, пешки пока остаются на местах. А этот вариант показывает, что будет, если вскрыть вертикаль сразу.',
                kk: 'Байсалды, жақсы жүріс, сарбаздар әзірге орнында қалады. Ал бұл нұсқа тік жол бірден ашылса, не болатынын көрсетеді.',
              },
            },
          ],
        },
        {
          san: 'dxe5',
          text: {
            en: 'The pawns are exchanged, and nothing stands between the queens. The pawn on e5 is guarded by the knight on c6 alone.',
            ru: 'Пешки разменяны, между ферзями никого. А пешку e5 защищает один только конь c6.',
            kk: 'Сарбаздар айырбасталды, уәзірлердің арасында ешкім жоқ. Ал e5 сарбазын жалғыз c6 шаршысындағы ат қорғап тұр.',
          },
          arrows: [
            ['d8', 'd1'],
            ['c6', 'e5'],
          ],
          squares: ['e5'],
        },
        {
          san: 'Qxd8+',
          lead: {
            en: 'Offer an exchange that Black cannot refuse, and see what is left without a guard.',
            ru: 'Предложите размен, от которого не отказаться, и посмотрите, что останется без защиты.',
            kk: 'Қаралар бас тарта алмайтын айырбас ұсынып, қай тас қорғаусыз қалатынына қараңыз.',
          },
          text: {
            en: 'It is check, so Black must take. If the king does it, he may never castle; if the knight does it, nobody guards e5 any more. Both cost Black something, and you have lost nothing.',
            ru: 'Это шах, брать придётся. Возьмёт король — он уже не рокируется. Возьмёт конь — пешку e5 некому защищать. Чёрным не нравится ни то ни другое, а вы ничего не потеряли.',
            kk: 'Бұл — шах, қаралар алуға мәжбүр. Патша алса, енді рокировка жасай алмайды. Ат алса, e5 сарбазын қорғайтын ешкім қалмайды. Екеуі де қараларға шығын, ал сіз ештеңе жоғалтпадыңыз.',
          },
          arrows: [
            ['c6', 'd8'],
            ['e8', 'd8'],
          ],
          squares: ['d8', 'e5'],
        },
        {
          san: 'Nxd8',
          mistake: true,
          text: {
            en: 'Black wants to keep the right to castle, and that is the mistake: the knight was the only guard of e5. After the king’s capture you would play Bc4 and look at f7.',
            ru: 'Чёрные хотят сохранить рокировку, и это ошибка: конь был единственным защитником e5. После взятия королём вы сыграли бы Сc4 с прицелом на f7.',
            kk: 'Қаралар рокировка құқығын сақтағысы келді, бірақ бұл — қате: ат e5 сарбазының жалғыз қорғаушысы еді. Патша алса, сіз Сc4 деп жүріп, f7 сарбазын көздер едіңіз.',
          },
          arrows: [['f3', 'e5']],
          squares: ['e5'],
        },
        {
          san: 'Nxe5',
          lead: {
            en: 'The guard has gone. What did it guard?',
            ru: 'Защитник ушёл. Что он защищал?',
            kk: 'Қорғаушы кетті. Ол нені қорғап тұр еді?',
          },
          text: {
            en: 'A clean pawn, and your knight stands well in the middle. Without queens on the board Black has no quick attack to show for it.',
            ru: 'Чистая лишняя пешка, и конь прекрасно стоит в центре. Ферзей нет, так что быстрой атаки взамен у чёрных не будет.',
            kk: 'Таза артық сарбаз, ал атыңыз орталықта жақсы тұр. Тақтада уәзір жоқ, сондықтан қаралар оның орнына тез шабуыл жасай алмайды.',
          },
          squares: ['e5'],
          arrows: [['e5', 'f7']],
        },
        {
          san: 'Bd6',
          text: {
            en: 'The bishop attacks your knight and gets ready for castling. Nobody protects the bishop itself except the pawn on c7.',
            ru: 'Слон напал на коня и готовит рокировку. Самого слона защищает только пешка c7.',
            kk: 'Піл атқа шабуыл жасап, рокировкаға дайындалды. Пілдің өзін тек c7 сарбазы қорғап тұр.',
          },
          arrows: [['d6', 'e5']],
          squares: ['e5'],
        },
        {
          san: 'Nc4',
          lead: {
            en: 'Your knight is attacked. Find it a square from which it attacks the bishop in turn.',
            ru: 'Конь под боем. Найдите ему поле, откуда он сам нападёт на слона.',
            kk: 'Ат шабуыл астында. Оған пілге өзі шабуыл жасайтын шаршы табыңыз.',
          },
          text: {
            en: 'The knight is safe and hits d6. Just as important is what it leaves: e5 is empty, and your pawn could go there and attack two squares at once.',
            ru: 'Конь в безопасности и бьёт на d6. Не менее важно, что он освободил: поле e5 пусто, и туда может шагнуть ваша пешка, а она бьёт сразу на два поля.',
            kk: 'Ат аман, әрі d6 пілін көздеп тұр. Босатқан шаршысы да маңызды: e5 енді бос, оған сарбазыңыз жүре алады, ал сарбаз екі шаршыны бірден шабуылдайды.',
          },
          arrows: [
            ['c4', 'd6'],
            ['e4', 'e5'],
          ],
          squares: ['e5'],
          also: [
            {
              san: 'Nd3',
              text: {
                en: 'Safe, and the extra pawn stays. From there the knight only blocks your bishop, though, while from the square of this line it attacks.',
                ru: 'Надёжно, и лишняя пешка на месте. Но там конь только мешает вашему слону, а с поля из этого варианта он нападает.',
                kk: 'Сенімді, артық сарбаз да сақталады. Бірақ ол жерде ат өз піліңізге кедергі болады, ал бұл нұсқадағы шаршыдан шабуыл жасайды.',
              },
            },
          ],
          wrong: [
            {
              san: 'f4',
              text: {
                en: 'You support the knight with a pawn, but Black takes it and then attacks the weak pawn on e5 with the knight from d8. The extra pawn will not live long.',
                ru: 'Пешка поддержала коня, но чёрные его возьмут, а потом нападут конём с d8 на слабую пешку e5. Лишняя пешка долго не проживёт.',
                kk: 'Сарбаз атты қолдады, бірақ қаралар оны алып, кейін d8 шаршысындағы атымен әлсіз e5 сарбазына шабуыл жасайды. Артық сарбаз ұзаққа шыдамайды.',
              },
            },
          ],
        },
        {
          san: 'Nf6',
          mistake: true,
          text: {
            en: 'It attacks e4 and looks like good development. It is a mistake all the same: bishop and knight now stand side by side, with one free square between them and your pawn.',
            ru: 'Нападение на e4, развитие — всё как надо. И всё же это ошибка: слон и конь стоят на одном ряду, а поле e5 перед вашей пешкой свободно.',
            kk: 'e4 сарбазына шабуыл, өрістету — бәрі дұрыс сияқты. Сонда да бұл — қате: піл мен ат бір көлденең жолда тұр, ал сарбазыңыздың алдындағы e5 шаршысы бос.',
          },
          arrows: [
            ['f6', 'e4'],
            ['e4', 'e5'],
          ],
          squares: ['d6', 'f6'],
        },
        {
          san: 'e5',
          lead: {
            en: 'Two black pieces on one rank, two squares apart. Which of your units attacks both?',
            ru: 'Две чёрные фигуры на одной горизонтали, через поле друг от друга. Кто нападёт сразу на обеих?',
            kk: 'Екі қара тас бір көлденең жолда, арасында бір шаршы бар. Екеуіне бірден не шабуыл жасай алады?',
          },
          text: {
            en: 'A fork with the pawn: bishop and knight are both attacked, and if the bishop takes the pawn, your knight takes back from c4. One of the two will fall.',
            ru: 'Вилка пешкой: под боем и слон, и конь. Взять пешку слоном нельзя, её защищает конь c4. Одну из фигур чёрные потеряют.',
            kk: 'Сарбазбен шанышқы: піл де, ат та шабуыл астында. Сарбазды піл алса, оны c4 шаршысындағы ат қайтарып алады. Қаралар екі тастың бірінен айырылады.',
          },
          arrows: [
            ['e5', 'd6'],
            ['e5', 'f6'],
            ['c4', 'e5'],
          ],
          squares: ['d6', 'f6'],
          wrong: [
            {
              san: 'Nxd6+',
              text: {
                en: 'You exchange a knight for a bishop and stay a pawn up. That is not bad, but there was a move here that wins a whole piece.',
                ru: 'Вы меняете коня на слона и остаётесь с лишней пешкой. Неплохо, но здесь был ход, который выигрывает целую фигуру.',
                kk: 'Атты пілге айырбастап, бір артық сарбазбен қаласыз. Жаман емес, бірақ мұнда тұтас бір тасты ұтатын жүріс бар еді.',
              },
            },
          ],
        },
        {
          san: 'Bb4+',
          text: {
            en: 'The best try: the bishop runs away with check, and Black hopes to save the knight next. But the check can be met by a move that attacks again.',
            ru: 'Лучшая попытка: слон уходит с шахом, а следующим ходом чёрные надеются спасти коня. Но от шаха можно закрыться так, чтобы снова напасть.',
            kk: 'Ең жақсы амал: піл шахпен қашты, келесі жүрісте атын құтқармақ. Бірақ шахты тағы шабуыл жасап тұрып жабуға болады.',
          },
          arrows: [
            ['b4', 'e1'],
            ['e5', 'f6'],
          ],
        },
        {
          san: 'c3',
          lead: {
            en: 'Answer the check so that the bishop has to run a second time.',
            ru: 'Закройтесь от шаха так, чтобы слону пришлось убегать ещё раз.',
            kk: 'Шахты піл тағы қашуға мәжбүр болатындай етіп жабыңыз.',
          },
          text: {
            en: 'The pawn stops the check and attacks the bishop, while the other pawn still attacks the knight. Black has one move for two pieces. Put a bishop on d2, and the exchange there would let the knight go.',
            ru: 'Пешка закрыла короля и напала на слона, а вторая пешка всё ещё бьёт коня. У чёрных один ход на две фигуры. Если закрыться слоном на d2, размен спасёт им коня.',
            kk: 'Сарбаз шахты жауып, пілге шабуыл жасады, ал екінші сарбаз атты әлі көздеп тұр. Қараларда екі тасқа бір жүріс бар. d2 шаршысына піл қойсаңыз, айырбас олардың атын құтқарар еді.',
          },
          arrows: [
            ['c3', 'b4'],
            ['e5', 'f6'],
          ],
          squares: ['b4', 'f6'],
          wrong: [
            {
              san: 'Bd2',
              text: {
                en: 'Black exchanges bishops on d2 with check, you take back, and in the meantime the knight gets away. The fork has won nothing.',
                ru: 'Чёрные меняют слонов на d2 с шахом, вы берёте, а конь тем временем уходит. Вилка ничего не выиграла.',
                kk: 'Қаралар d2 шаршысында пілдерді шахпен айырбастайды, сіз аласыз, осы кезде ат кетіп қалады. Шанышқы ештеңе ұтпады.',
              },
            },
          ],
        },
        {
          san: 'Nd5',
          text: {
            en: 'Black saves the knight and gives the bishop. From d5 the knight can take back on b4, so one pawn will be returned.',
            ru: 'Чёрные спасают коня и отдают слона. С d5 конь сможет взять на b4, так что одну пешку они вернут.',
            kk: 'Қаралар атын құтқарып, пілін береді. Ат d5 шаршысынан b4 шаршысында ала алады, яғни бір сарбазды қайтарады.',
          },
          arrows: [['d5', 'b4']],
          squares: ['b4'],
        },
        {
          san: 'cxb4',
          lead: {
            en: 'Collect what the two pawn moves have earned.',
            ru: 'Заберите то, что заработали два хода пешками.',
            kk: 'Сарбаздардың екі жүрісі не ұтып берсе, соны алыңыз.',
          },
          text: {
            en: 'A bishop for a pawn. If the knight now takes on b4, look at c2: from there it would give check and attack your rook. You answer in time with the knight on a3.',
            ru: 'Слон за пешку. Если конь возьмёт на b4, взгляните на c2: оттуда он дал бы шах и напал на ладью. Вовремя ответьте конём на a3.',
            kk: 'Бір сарбазға — бір піл. Ат b4 шаршысында алса, c2 шаршысына қараңыз: ол жерден шах беріп, тураға шабуыл жасар еді. Уақытында атыңызды a3 шаршысына шығарып жауап беріңіз.',
          },
          arrows: [
            ['d5', 'b4'],
            ['b4', 'c2'],
            ['b1', 'a3'],
          ],
          squares: ['c2'],
        },
      ],
      end: {
        text: {
          en: 'You are a piece up without queens on the board: that is a win if you play calmly. Cover c2 with the knight on a3 when needed, bring the bishop to e3 and castle long. Then exchange rooks and light pieces one by one and let the extra piece decide.',
          ru: 'У вас лишняя фигура, и ферзей уже нет: при спокойной игре это победа. Если нужно, прикройте c2 конём с a3, слона поставьте на e3 и рокируйтесь в длинную. Потом меняйте фигуру за фигурой, и лишняя всё решит.',
          kk: 'Сізде бір тас артық, тақтада уәзір жоқ: асықпай ойнасаңыз, бұл — жеңіс. Керек болса, a3 шаршысындағы атпен c2 шаршысын қорғаңыз, пілді e3 шаршысына қойып, ұзын рокировка жасаңыз. Содан кейін тастарды бірінен соң бірін айырбастаңыз.',
        },
        arrows: [
          ['b1', 'a3'],
          ['c1', 'e3'],
          ['e1', 'c1'],
        ],
      },
    },
  ],
};
