import type { Opening } from '../schema';

// Petrov's Defence (2... Nf6) for Black.
//
// Its lines: the main road, in which Black takes the pawn back in the right order; the knight
// given on f7; 3. Nc3 with the fork on d5; 3. Bc4, which leaves e4 to Black; and 3. d4. The
// well-known danger, 3... Nxe4 with the queen coming to e2, is told where it can happen.
export const opening: Opening = {
  id: 'petrov-defence',
  idea: [
    {
      text: {
        en: 'White attacks your pawn on e5, and you attack the one on e4. One pawn for the other: that is the whole idea, and nothing has to be protected.',
        ru: 'Белые нападают на вашу пешку e5, а вы — на их пешку e4. Пешка за пешку: в этом вся мысль, и защищать ничего не нужно.',
        kk: 'Ақтар e5 сарбазыңызға шабуыл жасайды, ал сіз олардың e4 сарбазына шабуылдайсыз. Сарбазға сарбаз: бар ой осы, ештеңені қорғаудың қажеті жоқ.',
      },
      arrows: [
        ['f6', 'e4'],
        ['f3', 'e5'],
      ],
      squares: ['e4', 'e5'],
    },
    {
      at: {
        line: 'main',
        move: '3... d6',
      },
      text: {
        en: 'The order matters. When White has taken on e5, first send the knight away with d6, and only then take on e4.',
        ru: 'Важен порядок. Когда белые взяли на e5, сначала прогоните коня ходом d6 и лишь потом берите на e4.',
        kk: 'Реті маңызды. Ақтар e5 сарбазын алған соң, алдымен атты d6 жүрісімен қуыңыз, содан кейін ғана e4 сарбазын алыңыз.',
      },
      arrows: [
        ['d6', 'e5'],
        ['f6', 'e4'],
      ],
      squares: ['e5'],
    },
    {
      at: {
        line: 'main',
        move: '4... Nxe4',
      },
      text: {
        en: 'The e-file opens early, and your king still stands on it. So always ask what a white queen on e2 or a rook on e1 would do, and castle soon.',
        ru: 'Вертикаль e вскрывается рано, а ваш король ещё стоит на ней. Поэтому всегда спрашивайте себя, что сделают ферзь с e2 или ладья с e1, и не тяните с рокировкой.',
        kk: 'e тік жолы ерте ашылады, ал патшаңыз әлі сонда тұр. Сондықтан e2 шаршысындағы уәзір не e1 шаршысындағы тура не істейтінін үнемі ойлаңыз, рокировканы кешіктірмеңіз.',
      },
      arrows: [
        ['d1', 'e2'],
        ['e2', 'e4'],
      ],
      squares: ['e8', 'e4'],
    },
    {
      at: {
        line: 'main',
        move: '7... O-O',
      },
      text: {
        en: 'Your best piece is the knight on e4. The pawn on d5 holds it there, and White will spend the next moves trying to drive it off.',
        ru: 'Ваша лучшая фигура — конь e4. Его держит пешка d5, и ближайшие ходы белые потратят на то, чтобы его прогнать.',
        kk: 'Ең жақсы тасыңыз — e4 шаршысындағы ат. Оны d5 сарбазы ұстап тұр, ақтар таяудағы жүрістерін соны қууға жұмсайды.',
      },
      arrows: [
        ['d5', 'e4'],
        ['d6', 'h2'],
      ],
      squares: ['e4'],
    },
  ],
  plans: {
    white: {
      at: {
        line: 'main',
        move: '7... O-O',
      },
      text: {
        en: 'White wants the knight gone from e4. The rook looks at it from e1, a knight from c3 offers to exchange it, and c4 shakes the pawn on d5 that supports it. If one of these is overlooked, something falls.',
        ru: 'Белые хотят убрать коня с e4. Ладья посмотрит на него с e1, конь с c3 предложит размен, а ход c4 расшатает пешку d5, на которой он держится. Стоит одно упустить — и что-нибудь упадёт.',
        kk: 'Ақтар атты e4 шаршысынан кетіргісі келеді. Ақ тура оған e1 шаршысынан қарайды, c3 шаршысындағы ат айырбас ұсынады, ал c4 жүрісі оны ұстап тұрған d5 сарбазын шайқалтады. Біреуін байқамасаңыз, бірдеңе жоғалады.',
      },
      arrows: [
        ['c2', 'c4'],
        ['f1', 'e1'],
        ['b1', 'c3'],
      ],
      squares: ['d5', 'e4'],
    },
    black: {
      at: {
        line: 'main',
        move: '7... O-O',
      },
      text: {
        en: 'You have the same number of pieces out as White, so play for good squares. Support d5 with c6, put a rook on e8 and the bishop on g4. The bishop on d6 looks at h2: when the queen or a knight joins it, White has to take care.',
        ru: 'Фигур у вас вышло столько же, сколько у белых, поэтому боритесь за хорошие поля. Поддержите d5 ходом c6, ладью на e8, слона на g4. Слон d6 смотрит на h2: придут ему на помощь ферзь или конь — и белым станет тревожно.',
        kk: 'Ойынға шыққан тастарыңыз ақтардікімен бірдей, сондықтан жақсы шаршылар үшін күресіңіз. d5 сарбазын c6 жүрісімен қолдап, тураны e8, пілді g4 шаршысына қойыңыз. d6 пілі h2 сарбазына қарап тұр: оған уәзір не ат қосылса, ақтар сақтануға мәжбүр.',
      },
      arrows: [
        ['c7', 'c6'],
        ['f8', 'e8'],
        ['c8', 'g4'],
        ['d6', 'h2'],
      ],
      squares: ['h2'],
    },
  },
  lines: [
    {
      id: 'main',
      kind: 'main',
      title: {
        en: 'The pawn comes back',
        ru: 'Пешка возвращается',
        kk: 'Сарбаз қайтарылады',
      },
      about: {
        en: 'White takes on e5, you send the knight away and take on e4. Then both sides build up quickly round the open file, with a black knight in the middle that White wants to remove. This is what you will see most often.',
        ru: 'Белые берут на e5, вы прогоняете коня и берёте на e4. Потом обе стороны быстро развиваются вокруг открытой вертикали, а посередине стоит чёрный конь, которого белые хотят убрать. Это вы увидите чаще всего.',
        kk: 'Ақтар e5 сарбазын алады, сіз атты қуып, e4 сарбазын аласыз. Содан кейін екі жақ та ашық тік жолдың айналасында тастарын тез шығарады, ал ортада ақтар кетіргісі келетін қара ат тұрады. Көбіне осыны көресіз.',
      },
      moves: [
        {
          san: 'e4',
          text: {
            en: 'White takes the centre with a pawn that nothing protects yet. Keep that in mind, your whole defence is built on it.',
            ru: 'Белые занимают центр пешкой, которую пока никто не защищает. Запомните это: на ней и построена вся ваша защита.',
            kk: 'Ақтар орталықты әзірге ешкім қорғамаған сарбазбен алды. Мұны есте сақтаңыз: бүкіл қорғанысыңыз соған құрылған.',
          },
          arrows: [['e4', 'd5']],
          squares: ['e4'],
        },
        {
          san: 'e5',
          lead: {
            en: 'Do not let White have both centre pawns for nothing. Put one of yours against them.',
            ru: 'Не отдавайте белым весь центр даром. Поставьте против них свою пешку.',
            kk: 'Ақтарға бүкіл орталықты тегін бермеңіз. Қарсы өз сарбазыңызды қойыңыз.',
          },
          text: {
            en: 'Your pawn stops d4 for the moment and opens the way for the bishop on f8. White has only one natural way to trouble it.',
            ru: 'Ваша пешка пока не пускает белых на d4 и выпускает слона f8. Потревожить её белые могут, по сути, только одним ходом.',
            kk: 'Сарбазыңыз әзірге d4 жүрісіне жол бермейді, f8 піліне де жол ашты. Оны мазалаудың табиғи жолы ақтарда біреу-ақ.',
          },
          arrows: [['e5', 'd4']],
          squares: ['d4'],
          also: [
            {
              san: 'c6',
              text: {
                en: 'The Caro-Kann, a sound defence of another kind. Petrov’s Defence begins with the pawn in the middle, face to face with White’s.',
                ru: 'Защита Каро — Канн, надёжная, но совсем другая. А русская партия начинается с пешки в центре, лицом к лицу с белой.',
                kk: 'Каро — Канн қорғанысы, сенімді, бірақ мүлде басқа. Ал бұл дебют ақ сарбазға қарсы, орталыққа қойылған сарбаздан басталады.',
              },
            },
            {
              san: 'c5',
              text: {
                en: 'The Sicilian: sharper, with much more to learn. Here the lines open sooner and the plans are simpler.',
                ru: 'Сицилианская: острее, и учить куда больше. Здесь линии открываются раньше, а планы проще.',
                kk: 'Сицилия қорғанысы: өткірірек, үйренетіні де әлдеқайда көп. Мұнда жолдар ертерек ашылады, жоспары қарапайым.',
              },
            },
          ],
        },
        {
          san: 'Nf3',
          text: {
            en: 'The knight attacks your pawn. Most players now look for a way to protect it.',
            ru: 'Конь напал на вашу пешку. Большинство сейчас ищет, чем бы её защитить.',
            kk: 'Ат сарбазыңызға шабуыл жасады. Көпшілік қазір оны немен қорғауды іздейді.',
          },
          arrows: [['f3', 'e5']],
          squares: ['e5'],
        },
        {
          san: 'Nf6',
          lead: {
            en: 'Your pawn is attacked. Is there a white one that is attacked just as easily?',
            ru: 'На вашу пешку напали. А нет ли белой, на которую так же легко напасть?',
            kk: 'Сарбазыңызға шабуыл жасалды. Дәл солай оңай шабуылдауға болатын ақ сарбаз жоқ па?',
          },
          text: {
            en: 'Petrov’s Defence: you answer an attack with an attack and bring out a piece at the same time. If White takes on e5, you will have e4, only not in the very next move.',
            ru: 'Русская партия: на нападение вы отвечаете нападением и заодно выводите фигуру. Возьмут белые на e5 — вы получите e4, только не следующим же ходом.',
            kk: 'Орыс партиясы: шабуылға шабуылмен жауап беріп, тасты да шығардыңыз. Ақтар e5 сарбазын алса, сіз e4 сарбазын аласыз, бірақ дәл келесі жүрісте емес.',
          },
          arrows: [['f6', 'e4']],
          squares: ['e4'],
          also: [
            {
              san: 'Nc6',
              text: {
                en: 'The natural defence, and a very good one. It leads to the Italian Game and the Ruy Lopez, where White has the choice; here you decide what is played.',
                ru: 'Естественная и очень хорошая защита. Но она ведёт в итальянскую и испанскую партии, где выбирают белые; здесь выбираете вы.',
                kk: 'Табиғи әрі өте жақсы қорғаныс. Бірақ ол Итальян және Испан партияларына апарады, онда ақтар таңдайды; мұнда таңдайтын — сіз.',
              },
            },
          ],
          wrong: [
            {
              san: 'f6',
              text: {
                en: 'It looks firm and is not: White takes on e5 all the same. If you take back, Qh5+ comes, and either the king runs or the rook in the corner falls.',
                ru: 'Выглядит прочно, но белые всё равно берут на e5. Побьёте в ответ — последует Фh5+, и тогда либо король побежит, либо пропадёт ладья в углу.',
                kk: 'Мықты көрінеді, бірақ ақтар e5 сарбазын бәрібір алады. Қайтарып алсаңыз, Фh5+ болады: не патша қашады, не бұрыштағы тура жоғалады.',
              },
            },
          ],
        },
        {
          san: 'Nxe5',
          text: {
            en: 'White takes the pawn. The knight looks at f7 now, but it stands alone and can be chased by a pawn.',
            ru: 'Белые взяли пешку. Теперь конь смотрит на f7, но стоит он один, и прогнать его может простая пешка.',
            kk: 'Ақтар сарбазды алды. Ат енді f7 сарбазына қарап тұр, бірақ ол жалғыз, оны қарапайым сарбаз қуа алады.',
          },
          arrows: [['e5', 'f7']],
          squares: ['e5'],
        },
        {
          san: 'd6',
          lead: {
            en: 'Your pawn on the e-file is gone, and White’s is waiting for you. What has to leave first?',
            ru: 'Вашей пешки e больше нет, а белая вас дождётся. Кто сначала должен уйти?',
            kk: 'e сарбазыңыз жоқ, ал ақ сарбаз күте тұрады. Алдымен кім кетуі керек?',
          },
          text: {
            en: 'Patience for one move: the knight must go, and then e4 is yours without any danger on the e-file. The bishop on c8 gets out as well.',
            ru: 'Потерпите один ход: конь уйдёт, и пешка e4 станет вашей без всякой опасности по вертикали e. Заодно открылся слон c8.',
            kk: 'Бір жүріс шыдаңыз: ат кетеді де, e4 сарбазы e тік жолындағы қауіпсіз-ақ сіздікі болады. c8 піліне де жол ашылды.',
          },
          arrows: [
            ['d6', 'e5'],
            ['f6', 'e4'],
          ],
          squares: ['e5'],
          wrong: [
            {
              san: 'Nxe4',
              risky: true,
              text: {
                en: 'The best-known trap here. After Qe2 your knight may not run, or Nc6+ opens the file and wins your queen. Only Qe7 holds, and you give the pawn back all the same.',
                ru: 'Самая известная ловушка этого дебюта. После Фe2 конь уйти не может, иначе Кc6+ со вскрытым шахом выигрывает ферзя. Держит только Фe7, и пешку вы всё равно отдадите.',
                kk: 'Бұл дебюттің ең белгілі тұзағы. Фe2 жүрісінен кейін ат кете алмайды, әйтпесе Кc6+ ашық шахпен уәзірді ұтады. Тек Фe7 ұстап қалады, бірақ сарбаз бәрібір кетеді.',
              },
            },
            {
              san: 'Nc6',
              text: {
                en: 'A gambit full of tricks: White takes on c6, and you hope for a mistake. If White then develops quietly, you are simply a pawn down.',
                ru: 'Гамбит, полный ловушек: белые берут на c6, а вы надеетесь на ошибку. Если они спокойно разовьются, у вас просто не хватает пешки.',
                kk: 'Тұзаққа толы гамбит: ақтар c6 шаршысындағы атты алады, сіз қате күтесіз. Олар тастарын тыныш шығарса, сізде жай ғана бір сарбаз кем.',
              },
            },
          ],
        },
        {
          san: 'Nf3',
          text: {
            en: 'The knight goes home, from where it watches d4 and e5. It has now made three moves, and e4 is as unprotected as before.',
            ru: 'Конь вернулся домой и держит оттуда d4 и e5. Он сделал уже три хода, а пешка e4 по-прежнему без защиты.',
            kk: 'Ат үйіне қайтып, d4 пен e5 шаршыларын бақылайды. Ол үш жүріс жасады, ал e4 сарбазы бұрынғыдай қорғаусыз.',
          },
          arrows: [['f3', 'd4']],
          squares: ['e4'],
        },
        {
          san: 'Nxe4',
          lead: {
            en: 'The way is free. Take back what you are owed.',
            ru: 'Дорога свободна. Верните долг.',
            kk: 'Жол бос. Қарызыңызды қайтарып алыңыз.',
          },
          text: {
            en: 'Pawns are level again, and your knight stands in the middle while White’s is back at the start. Had you waited any longer, White would have protected the pawn and kept the other one.',
            ru: 'Пешек снова поровну, ваш конь стоит посередине, а белый вернулся назад. Промедли вы ещё ход — белые защитили бы пешку и остались с лишней.',
            kk: 'Сарбаздар тең, атыңыз ортада тұр, ал ақ ат бастапқы жақта. Тағы бір жүріс кешіксеңіз, ақтар сарбазын қорғап, бір сарбазы артық қалар еді.',
          },
          arrows: [
            ['e4', 'c3'],
            ['e4', 'f2'],
          ],
          squares: ['e4'],
          wrong: [
            {
              san: 'Be7',
              text: {
                en: 'Development can wait for one move: White protects e4 with Nc3, and you have given a pawn for nothing.',
                ru: 'Развитие подождёт один ход: белые защитят e4 ходом Кc3, и пешка отдана даром.',
                kk: 'Тас шығару бір жүріс күте тұрады: ақтар Кc3 жүрісімен e4 сарбазын қорғайды да, сарбаз тегін кетеді.',
              },
            },
            {
              san: 'Bg4',
              text: {
                en: 'The pin looks active, but the pawn on e4 stays where it is. White guards it with the other knight and is a pawn up.',
                ru: 'Связка выглядит активно, но пешка e4 остаётся. Белые защитят её вторым конём, и она лишняя.',
                kk: 'Байлам белсенді көрінеді, бірақ e4 сарбазы орнында қалады. Ақтар оны екінші атпен қорғап, бір сарбазы артық болады.',
              },
            },
          ],
        },
        {
          san: 'd4',
          text: {
            en: 'White takes the centre, and both white bishops can move. If the queen comes to e2 instead, put yours on e7 opposite her: then the knight can go back safely.',
            ru: 'Белые занимают центр и открывают обоих слонов. Если вместо этого ферзь выйдет на e2, поставьте своего напротив, на e7: тогда конь спокойно отойдёт.',
            kk: 'Ақтар орталықты алып, екі піліне де жол ашты. Оның орнына уәзір e2 шаршысына шықса, өз уәзіріңізді қарсысына, e7 шаршысына қойыңыз: сонда ат аман шегінеді.',
          },
          arrows: [
            ['c1', 'f4'],
            ['f1', 'd3'],
          ],
          squares: ['d4'],
        },
        {
          san: 'd5',
          lead: {
            en: 'Your knight in the centre stands without support. Give it a firm one.',
            ru: 'Конь в центре стоит без опоры. Дайте ему прочную.',
            kk: 'Орталықтағы атыңыз тірексіз тұр. Оған берік тірек беріңіз.',
          },
          text: {
            en: 'The pawn has taken a second step, and now the knight on e4 has solid ground under it. Without this pawn it would have to leave at the first attack.',
            ru: 'Пешка сделала второй шаг, и под конём e4 теперь твёрдая земля. Без неё он ушёл бы при первом же нападении.',
            kk: 'Сарбаз екінші қадамын жасады, енді e4 шаршысындағы аттың астында берік жер бар. Онсыз ол бірінші шабуылда-ақ кетер еді.',
          },
          arrows: [
            ['d5', 'e4'],
            ['c8', 'g4'],
          ],
          squares: ['e4'],
          also: [
            {
              san: 'Be7',
              text: {
                en: 'You may prepare castling first and push the pawn a move later. Only do not forget it, for the knight cannot stand without it for long.',
                ru: 'Можно сначала подготовить рокировку, а пешкой пойти ходом позже. Только не забудьте о ней: долго конь без опоры не простоит.',
                kk: 'Алдымен рокировканы дайындап, сарбазбен бір жүріс кейін жүруге болады. Тек оны ұмытпаңыз: ат тірексіз ұзақ тұра алмайды.',
              },
            },
            {
              san: 'Nf6',
              text: {
                en: 'Quiet and sound. But the knight gives up its fine post of its own free will, before anybody has asked it to.',
                ru: 'Спокойно и надёжно. Но конь сам уходит с прекрасного поста, хотя его ещё никто не просил.',
                kk: 'Тыныш әрі сенімді. Бірақ ат әлі ешкім қумай тұрып, тамаша орнын өзі тастап кетеді.',
              },
            },
          ],
        },
        {
          san: 'Bd3',
          text: {
            en: 'The bishop attacks your knight and prepares castling. It also looks past it at h7, so do not move the knight away without a thought.',
            ru: 'Слон нападает на коня и готовит рокировку. А за конём он видит h7, так что не уводите коня не подумав.',
            kk: 'Піл атыңызға шабуыл жасап, рокировканы дайындайды. Аттың ар жағында h7 сарбазын көреді, сондықтан атты ойланбай кетірмеңіз.',
          },
          arrows: [
            ['d3', 'e4'],
            ['d3', 'h7'],
          ],
          squares: ['e4'],
        },
        {
          san: 'Bd6',
          lead: {
            en: 'Your knight is protected. Clear the way for castling with a bishop that looks at White’s future home.',
            ru: 'Конь защищён. Освободите дорогу для рокировки слоном, который посмотрит на будущий дом белого короля.',
            kk: 'Ат қорғалған. Рокировкаға жолды ақ патшаның болашақ үйіне қарайтын піл арқылы босатыңыз.',
          },
          text: {
            en: 'You mirror White, and that is all right here: the bishop looks at h2 as White’s looks at h7. The e-file stays free for your rook.',
            ru: 'Вы повторяете за белыми, и здесь это не страшно: ваш слон смотрит на h2, как их слон на h7. Вертикаль e остаётся свободной для ладьи.',
            kk: 'Ақтарды қайталайсыз, мұнда оның зияны жоқ: олардың пілі h7 сарбазына қараса, сіздікі h2 сарбазына қарайды. e тік жолы тураңызға бос қалады.',
          },
          arrows: [
            ['d6', 'h2'],
            ['e8', 'g8'],
          ],
          squares: ['h2'],
          also: [
            {
              san: 'Be7',
              text: {
                en: 'Solid and well tried. The bishop only stands more modestly there, and it is in the way of a rook on e8.',
                ru: 'Прочно и проверено. Только слон там скромнее и мешает ладье на e8.',
                kk: 'Мықты әрі сыналған. Бірақ піл ол жерде жұпынырақ тұрады, e8 шаршысындағы тураға кедергі болады.',
              },
            },
            {
              san: 'Nc6',
              text: {
                en: 'A good square, with an eye on d4. In this line the king goes first, because the e-file is open.',
                ru: 'Хорошее поле с прицелом на d4. Но здесь сначала прячется король: ведь вертикаль e открыта.',
                kk: 'Жақсы шаршы, d4 сарбазын көздейді. Бірақ мұнда алдымен патша жасырынады: e тік жолы ашық қой.',
              },
            },
          ],
          wrong: [
            {
              san: 'Nxf2',
              text: {
                en: 'A fork of queen and rook, but the king simply takes, and you have nothing near enough to follow it up.',
                ru: 'Вилка на ферзя и ладью, но король просто берёт, а продолжить атаку нечем: ваши фигуры далеко.',
                kk: 'Уәзір мен тураға шанышқы, бірақ патша ала салады, ал шабуылды жалғастыратын тас жоқ: бәрі алыста.',
              },
            },
          ],
        },
        {
          san: 'O-O',
          text: {
            en: 'White’s king is safe, and the rook is one step from e1. There it would look straight at your knight and, behind it, at your king.',
            ru: 'Белый король в безопасности, а ладья в шаге от e1. Оттуда она посмотрит прямо на вашего коня, а за ним и на короля.',
            kk: 'Ақ патша қауіпсіз, ал тура e1 шаршысына бір қадам қалды. Ол жерден атыңызға, оның артындағы патшаңызға қарайды.',
          },
          arrows: [['f1', 'e1']],
          squares: ['e1'],
        },
        {
          san: 'O-O',
          lead: {
            en: 'What should not be on the e-file when a white rook gets there?',
            ru: 'Чего не должно быть на вертикали e, когда туда придёт белая ладья?',
            kk: 'Ақ тура келгенде e тік жолында не тұрмауы керек?',
          },
          text: {
            en: 'Your king leaves the file in time, and your own rook gets ready for e8. Now the knight is attacked only by pieces you can count: no pin can surprise you.',
            ru: 'Король вовремя ушёл с вертикали, а своя ладья готова к e8. Теперь на коня нападают только те, кого легко пересчитать: никакая связка вас не застанет врасплох.',
            kk: 'Патша тік жолдан дер кезінде кетті, өз тураңыз e8 шаршысына дайын. Енді атқа шабуылдайтындарды санау оңай: ешқандай байлам сізді қапы қалдырмайды.',
          },
          arrows: [['f8', 'e8']],
          squares: ['g8'],
          also: [
            {
              san: 'Bg4',
              text: {
                en: 'The pin is a good idea and will come. Castle first: the king in the middle is a worry you do not need.',
                ru: 'Связка — мысль хорошая, до неё дойдёт. Но сначала рокировка: король в центре — лишняя забота.',
                kk: 'Байлам — жақсы ой, оған да кезек келеді. Бірақ алдымен рокировка: ортада тұрған патша — артық уайым.',
              },
            },
          ],
          wrong: [
            {
              san: 'Bxh2+',
              text: {
                en: 'A bishop for one pawn, and no queen can come to h4: the knight on f3 guards that square. Nothing follows.',
                ru: 'Слон за одну пешку, а ферзю на h4 не выйти: это поле держит конь f3. Продолжения нет.',
                kk: 'Бір сарбаз үшін піл, ал уәзір h4 шаршысына шыға алмайды: оны f3 шаршысындағы ат бақылайды. Жалғасы жоқ.',
              },
            },
          ],
        },
        {
          san: 'c4',
          text: {
            en: 'White does not attack the knight but what it stands on. If the pawn on d5 disappears, the knight on e4 falls.',
            ru: 'Белые бьют не по коню, а по его опоре. Исчезнет пешка d5 — упадёт и конь e4.',
            kk: 'Ақтар аттың өзіне емес, тірегіне соғады. d5 сарбазы жойылса, e4 шаршысындағы ат та құлайды.',
          },
          arrows: [['c4', 'd5']],
          squares: ['d5'],
        },
        {
          san: 'c6',
          lead: {
            en: 'The pawn that carries your knight is attacked. Put another one behind it.',
            ru: 'На пешку, которая держит коня, напали. Подставьте сзади ещё одну.',
            kk: 'Атты ұстап тұрған сарбазға шабуыл жасалды. Артына тағы бір сарбаз қойыңыз.',
          },
          text: {
            en: 'If White takes on d5 now, a pawn takes back, and the knight keeps its footing. The knight on b8 has to do without c6, but it is happy to go to d7.',
            ru: 'Если белые возьмут на d5, вы возьмёте пешкой, и конь останется при опоре. Коню b8 придётся обойтись без c6, но ему неплохо и на d7.',
            kk: 'Ақтар d5 сарбазын алса, сарбазбен қайтарып аласыз, аттың тірегі сақталады. b8 шаршысындағы ат c6 шаршысынсыз қалды, бірақ оған d7 де жаман емес.',
          },
          arrows: [['c6', 'd5']],
          squares: ['d5'],
          also: [
            {
              san: 'Be6',
              text: {
                en: 'This guards d5 too, with a piece. But a pawn does such work more cheaply, and the bishop has better plans on g4.',
                ru: 'Защита для d5 есть, только из фигуры. Пешке такая работа обходится дешевле, а у слона есть дела на g4.',
                kk: 'd5 сарбазы қорғалды, бірақ таспен. Ондай жұмыс сарбазға арзанырақ түседі, ал пілдің g4 шаршысында ісі бар.',
              },
            },
          ],
          wrong: [
            {
              san: 'dxc4',
              text: {
                en: 'You remove your own support: the bishop takes the knight on e4, and you have a pawn for a piece.',
                ru: 'Вы сами убираете опору: слон берёт коня e4, и у вас пешка за фигуру.',
                kk: 'Тіректі өзіңіз алып тастайсыз: піл e4 шаршысындағы атты алады, бір тас үшін сізде жалғыз сарбаз қалады.',
              },
            },
            {
              san: 'Nc6',
              text: {
                en: 'It develops into a fork: White takes on d5, the pawn attacks this knight, and the other one has lost its support.',
                ru: 'Развитие под удар: белые берут на d5, пешка нападает на этого коня, а второй остаётся без опоры.',
                kk: 'Тас соққы астына шықты: ақтар d5 сарбазын алады, сарбаз осы атқа шабуылдайды, ал екіншісі тірексіз қалады.',
              },
            },
          ],
        },
        {
          san: 'Nc3',
          text: {
            en: 'White asks the knight directly and looks at d5 as well. Two white pieces attack e4 now, bishop and knight.',
            ru: 'Белые спрашивают коня напрямую, а заодно смотрят на d5. Теперь на e4 нападают двое, слон и конь.',
            kk: 'Ақтар аттың өзінен сұрады, әрі d5 сарбазына да қарап тұр. Енді e4 шаршысына екеу шабуылдап тұр: піл мен ат.',
          },
          arrows: [
            ['c3', 'e4'],
            ['c3', 'd5'],
          ],
          squares: ['e4', 'd5'],
        },
        {
          san: 'Nxc3',
          lead: {
            en: 'Your best piece is attacked again. Give it for its attacker, and leave White with a pawn to look after.',
            ru: 'На вашу лучшую фигуру снова напали. Отдайте её за нападающего и оставьте белым пешку, о которой надо заботиться.',
            kk: 'Ең жақсы тасыңызға тағы шабуыл жасалды. Оны шабуылдаушыға айырбастап, ақтарға қамын ойлайтын сарбаз қалдырыңыз.',
          },
          text: {
            en: 'The exchange removes the white knight before it takes on d5. When the b-pawn takes back, White has a pawn on c3 that no other pawn can protect.',
            ru: 'Размен убирает белого коня раньше, чем он успеет взять на d5. Когда возьмёт пешка b, у белых появится пешка c3, которую другой пешкой не защитить.',
            kk: 'Айырбас ақ атты d5 сарбазын алғанша жояды. b сарбазы қайтарып алғанда, ақтарда басқа сарбаз қорғай алмайтын c3 сарбазы пайда болады.',
          },
          arrows: [['b2', 'c3']],
          squares: ['c3'],
          wrong: [
            {
              san: 'f5',
              text: {
                en: 'It props up the knight and forgets d5: White exchanges there and takes the pawn with the knight.',
                ru: 'Конь получил опору, но забыта d5: белые разменяются там и возьмут пешку конём.',
                kk: 'Ат тірек алды, бірақ d5 ұмытылды: ақтар сонда айырбастап, сарбазды атпен алады.',
              },
            },
            {
              san: 'Bg4',
              text: {
                en: 'First things first: White takes on e4 twice and has won a pawn. The pin comes when the knights are gone.',
                ru: 'Сначала главное: белые дважды возьмут на e4 и выиграют пешку. Связка хороша, когда кони уже разменяны.',
                kk: 'Алдымен маңыздысы: ақтар e4 шаршысында екі рет алып, бір сарбаз ұтады. Байлам аттар айырбасталған соң жақсы.',
              },
            },
          ],
        },
        {
          san: 'bxc3',
          text: {
            en: 'White’s centre has become broader, and a rook may come to b1 against b7. The next threat is c5, which would push your bishop off its diagonal.',
            ru: 'Центр белых стал шире, а ладья может выйти на b1, против b7. Следующая угроза — c5: ход прогнал бы вашего слона с диагонали.',
            kk: 'Ақтардың орталығы кеңейді, тура b1 шаршысына, b7 сарбазына қарсы шыға алады. Келесі қауіп — c5: ол піліңізді диагоналінен қуар еді.',
          },
          arrows: [
            ['c3', 'd4'],
            ['a1', 'b1'],
          ],
          squares: ['c3', 'b2'],
        },
        {
          san: 'dxc4',
          lead: {
            en: 'White would like to step forward and hit your bishop. Do away with that pawn first.',
            ru: 'Белые хотели бы шагнуть вперёд и ударить по вашему слону. Сначала уберите эту пешку.',
            kk: 'Ақтар алға жүріп, піліңізге соққысы келеді. Алдымен сол сарбазды алып тастаңыз.',
          },
          text: {
            en: 'No c5 any more. White’s bishop has to move a second time to take back, and it leaves the diagonal to h7. What remains are two pawns, c3 and d4, that need care.',
            ru: 'Хода c5 больше нет. Чтобы взять обратно, белый слон ходит второй раз и уходит с диагонали, что смотрит на h7. Остаются две пешки, c3 и d4, за которыми нужен уход.',
            kk: 'Енді c5 жүрісі жоқ. Қайтарып алу үшін ақ піл екінші рет жүреді де, h7 сарбазына қараған диагональдан кетеді. Қамқорлық керек екі сарбаз қалады: c3 пен d4.',
          },
          arrows: [['d3', 'c4']],
          squares: ['c5', 'c4'],
          also: [
            {
              san: 'Bg4',
              text: {
                en: 'Playable, only then c5 comes, and your bishop has to step back to c7. Exchanging first keeps it where it is.',
                ru: 'Можно, но тогда последует c5, и слону придётся отойти на c7. Если сначала разменять, он останется на месте.',
                kk: 'Болады, бірақ онда c5 ойналады да, піл c7 шаршысына шегінеді. Алдымен айырбастасаңыз, ол орнында қалады.',
              },
            },
          ],
        },
        {
          san: 'Bxc4',
          text: {
            en: 'The bishop looks at f7 now, but your rook and king both guard it. White’s pieces stand freely; so should yours.',
            ru: 'Теперь слон смотрит на f7, но её защищают и ладья, и король. Фигуры белых стоят свободно — пора и вашим.',
            kk: 'Енді піл f7 сарбазына қарап тұр, бірақ оны тура да, патша да қорғайды. Ақ тастар еркін тұр, сіздікіне де кезек келді.',
          },
          arrows: [['c4', 'f7']],
          squares: ['f7'],
        },
        {
          san: 'Bg4',
          lead: {
            en: 'One bishop is still at home. From where does it bother the knight that guards d4?',
            ru: 'Один слон ещё дома. Откуда он потревожит коня, который защищает d4?',
            kk: 'Бір піл әлі үйінде. d4 сарбазын қорғайтын атты ол қай жерден мазалайды?',
          },
          text: {
            en: 'The knight on f3 is pinned to the queen, and so the pawn on d4 has lost a guard. Your last knight goes to d7 next, and then all your pieces are in play.',
            ru: 'Конь f3 связан с ферзём, и пешка d4 лишилась защитника. Следующим ходом на d7 выйдет последний конь, и все ваши фигуры в игре.',
            kk: 'f3 шаршысындағы ат уәзірге байланды, d4 сарбазы бір қорғаушысынан айырылды. Келесі жүрісте соңғы ат d7 шаршысына шығады, сонда барлық тасыңыз ойында.',
          },
          arrows: [
            ['g4', 'f3'],
            ['b8', 'd7'],
          ],
          squares: ['f3', 'd4'],
          also: [
            {
              san: 'Nd7',
              text: {
                en: 'The knight wants to go to b6 or f6 and then to d5. The bishop can come out to g4 a move later.',
                ru: 'Конь пойдёт на b6 или f6, а оттуда на d5. Слон выйдет на g4 ходом позже.',
                kk: 'Ат b6 не f6 шаршысына, одан d5 шаршысына барады. Піл g4 шаршысына бір жүріс кейін шығады.',
              },
            },
            {
              san: 'Bf5',
              text: {
                en: 'A fine diagonal, too. But from there the bishop attacks nothing, while on g4 it holds the knight that guards d4.',
                ru: 'И эта диагональ хороша. Но оттуда слон ни на что не нападает, а с g4 держит коня, защитника d4.',
                kk: 'Бұл диагональ да нашар емес. Бірақ піл ол жерден ештеңеге шабуылдамайды, ал g4 шаршысынан d4 сарбазын қорғайтын атты ұстайды.',
              },
            },
          ],
        },
      ],
      end: {
        text: {
          en: 'The game is level. Bring the knight to d7 and on by b6 to d5, where it looks at c3. White can drive it off only with the c-pawn, and that leaves d4 without support. The rook goes to e8. If White asks your bishop with h3, it goes back to h5 and keeps the pin. Exchanges suit you, because the pawns on c3 and d4 then become weaker.',
          ru: 'Игра равная. Коня ведите на d7 и через b6 на d5: оттуда он смотрит на c3. Прогнать его может только пешка c, но тогда d4 лишится опоры. Ладью на e8. На h3 слон отходит на h5 и держит связку. Размены вам на руку: пешки c3 и d4 тогда слабеют.',
          kk: 'Ойын тең. Атты d7 шаршысына, одан b6 арқылы d5 шаршысына апарыңыз: ол жерден c3 сарбазына қарайды. Оны тек c сарбазы қуа алады, бірақ онда d4 тірексіз қалады. Тураңыз e8 шаршысына барады. h3 жүрісіне піл h5 шаршысына шегініп, байламды сақтайды. Айырбас сізге пайдалы: сонда c3 пен d4 сарбаздары әлсірейді.',
        },
        arrows: [
          ['b8', 'd7'],
          ['d7', 'b6'],
          ['b6', 'd5'],
          ['f8', 'e8'],
        ],
        squares: ['d5', 'c3'],
      },
    },
    {
      id: 'knight-on-f7',
      kind: 'line',
      title: {
        en: 'A knight for two pawns: 4. Nxf7',
        ru: 'Конь за две пешки: 4. К:f7',
        kk: 'Екі сарбаз үшін ат: 4. К:f7',
      },
      about: {
        en: 'Instead of going back, White gives the knight on f7 to keep your king in the middle. It is meant to frighten, and in fast games it often does. Keep calm: you are a piece up, and there is a simple way to bring the king to safety without castling.',
        ru: 'Вместо отступления белые отдают коня на f7, чтобы ваш король остался в центре. Расчёт на испуг, и в быстрых партиях он часто оправдывается. Спокойно: у вас лишняя фигура, и есть простой способ спрятать короля без рокировки.',
        kk: 'Ақтар шегінудің орнына f7 шаршысында ат беріп, патшаңызды ортада қалдырмақ. Мақсаты — қорқыту, жылдам партияда бұл жиі нәтиже береді. Сабыр сақтаңыз: бір тасыңыз артық, ал патшаны рокировкасыз-ақ қауіпсіз жерге апарудың оңай жолы бар.',
      },
      from: {
        line: 'main',
        move: '3... d6',
      },
      moves: [
        {
          san: 'Nxf7',
          text: {
            en: 'The knight attacks queen and rook at once, so you have to take it. White has two pawns for it and hopes for your king.',
            ru: 'Конь напал сразу на ферзя и ладью, так что брать придётся. За него у белых две пешки и надежда на вашего короля.',
            kk: 'Ат уәзір мен тураға бірден шабуыл жасады, сондықтан оны алуға тура келеді. Ақтарда ол үшін екі сарбаз бар, үміті — патшаңыз.',
          },
          arrows: [
            ['f7', 'd8'],
            ['f7', 'h8'],
          ],
          squares: ['f7'],
        },
        {
          san: 'Kxf7',
          lead: {
            en: 'Your queen and your rook are attacked by one piece. Who can put an end to it?',
            ru: 'На ферзя и ладью напала одна фигура. Кто с ней покончит?',
            kk: 'Уәзір мен тураға бір тас шабуылдап тұр. Оны кім тоқтатады?',
          },
          text: {
            en: 'The king takes and loses the right to castle. But look: once the bishop on f8 and the rook have moved, he can step back to g8, and it is as if he had castled.',
            ru: 'Король берёт и теряет право на рокировку. Но посмотрите: когда уйдут слон f8 и ладья, он вернётся на g8, и выйдет почти рокировка.',
            kk: 'Патша алады да, рокировка құқығынан айырылады. Бірақ қараңыз: f8 пілі мен тура кеткен соң, ол g8 шаршысына қайтады, сонда рокировка жасағандай болады.',
          },
          arrows: [
            ['h8', 'f8'],
            ['f7', 'g8'],
          ],
          squares: ['f7', 'g8'],
          wrong: [
            {
              san: 'Qe7',
              text: {
                en: 'You save the queen, but the knight takes the rook, and taking on e4 with check does not bring it back.',
                ru: 'Ферзя вы спасли, но конь заберёт ладью, а взятие на e4 с шахом её не вернёт.',
                kk: 'Уәзірді құтқардыңыз, бірақ ат тураны алады, e4 сарбазын шахпен алу оны қайтармайды.',
              },
            },
            {
              san: 'Nxe4',
              text: {
                en: 'You look at the pawn and lose the queen: the knight on f7 takes her.',
                ru: 'Засмотревшись на пешку, вы теряете ферзя: его возьмёт конь f7.',
                kk: 'Сарбазға қызығып, уәзірден айырыласыз: оны f7 шаршысындағы ат алады.',
              },
            },
          ],
        },
        {
          san: 'Bc4+',
          mistake: true,
          text: {
            en: 'The check everybody gives, and it is a mistake: you can block it with a gain of time. The quiet d4 would have set you more problems; against that you answer with c5.',
            ru: 'Этот шах дают почти все, и это ошибка: вы закроетесь с выигрышем времени. Спокойное d4 доставило бы больше хлопот; на него отвечают ходом c5.',
            kk: 'Бұл шахты дерлік бәрі береді, бірақ ол — қате: сіз уақыт ұтып жабыласыз. Тыныш d4 көбірек қиындық тудырар еді; оған c5 деп жауап береді.',
          },
          arrows: [['c4', 'f7']],
          squares: ['f7', 'd5'],
        },
        {
          san: 'd5',
          lead: {
            en: 'Do not run from the check. Shut the diagonal with something that attacks the bishop.',
            ru: 'Не бегите от шаха. Закройте диагональ тем, что само нападёт на слона.',
            kk: 'Шахтан қашпаңыз. Диагональды пілдің өзіне шабуыл жасайтын нәрсемен жабыңыз.',
          },
          text: {
            en: 'You give one pawn back and win time. When White takes, a white pawn stands on d5, and it is White’s own bishop that sees nothing any more.',
            ru: 'Вы возвращаете пешку и выигрываете время. Когда белые возьмут, на d5 встанет их же пешка, и слон c4 больше ничего не увидит.',
            kk: 'Бір сарбазды қайтарып, уақыт ұтасыз. Ақтар алса, d5 шаршысында өз сарбазы тұрады да, c4 пілі енді ештеңе көрмейді.',
          },
          arrows: [['d5', 'c4']],
          squares: ['d5'],
          wrong: [
            {
              san: 'Be6',
              text: {
                en: 'White exchanges, and your king has to take back on e6. There he stands in the middle of the board, with the lines about to open.',
                ru: 'Белые разменяются, и бить на e6 придётся королём. Он окажется посреди доски, когда вот-вот вскроются линии.',
                kk: 'Ақтар айырбастайды, e6 шаршысында патшамен қайтарып алуға тура келеді. Жолдар ашылғалы тұрғанда ол тақтаның ортасында қалады.',
              },
            },
            {
              san: 'Kg6',
              text: {
                en: 'Away from the check, but also away from every shelter: your king goes for a walk with White’s queen still on the board.',
                ru: 'От шаха ушли, но и от всякого укрытия тоже: король отправился гулять, когда на доске ещё ферзь.',
                kk: 'Шахтан құтылдыңыз, бірақ панадан да кеттіңіз: тақтада уәзір тұрғанда патша серуенге шықты.',
              },
            },
          ],
        },
        {
          san: 'exd5',
          text: {
            en: 'Three pawns for the knight now, which sounds like enough. But White has only one piece out, and its diagonal is blocked.',
            ru: 'Уже три пешки за коня — как будто достаточно. Но у белых вышла всего одна фигура, и та упирается в собственную пешку.',
            kk: 'Ат үшін үш сарбаз — жеткілікті сияқты. Бірақ ақтардың бір-ақ тасы шықты, оның да жолын өз сарбазы жапқан.',
          },
          arrows: [['c4', 'd5']],
          squares: ['d5'],
        },
        {
          san: 'Bd6',
          lead: {
            en: 'Leave the pawn on d5 alone: it is your shield. Which piece is in the way of your rook?',
            ru: 'Пешку d5 не трогайте: она ваш щит. Кто мешает вашей ладье?',
            kk: 'd5 сарбазына тиіспеңіз: ол — сіздің қалқаныңыз. Тураңызға не кедергі болып тұр?',
          },
          text: {
            en: 'The bishop develops with a view of h2 and clears the back rank. Now the rook can come out to e8 or f8, and the king gets his way home.',
            ru: 'Слон вышел, посмотрел на h2 и освободил последнюю горизонталь. Теперь ладья может пойти на e8 или f8, а король — домой.',
            kk: 'Піл h2 сарбазына қарап шығып, соңғы көлденең жолды босатты. Енді тура e8 не f8 шаршысына шыға алады, патшаның үйіне жолы да ашылды.',
          },
          arrows: [
            ['h8', 'e8'],
            ['h8', 'f8'],
            ['d6', 'h2'],
          ],
          squares: ['e8', 'f8'],
          also: [
            {
              san: 'Bc5',
              text: {
                en: 'From here the bishop stops d4 for a moment, and that is worth something. On d6, though, a pawn on d4 does not chase it.',
                ru: 'Отсюда слон на время мешает ходу d4, и это чего-то стоит. Зато с d6 его ходом d4 уже не прогнать.',
                kk: 'Бұл жерден піл d4 жүрісіне біраз кедергі болады, оның пайдасы бар. Бірақ d6 шаршысынан оны d4 сарбазы қуа алмайды.',
              },
            },
          ],
          wrong: [
            {
              san: 'Nxd5',
              text: {
                en: 'The shield is broken, and Qf3+ attacks king and knight together. You lose the knight and stay in the storm.',
                ru: 'Щит сломан, и Фf3+ нападает сразу на короля и коня. Конь потерян, а король под огнём.',
                kk: 'Қалқан сынды, Фf3+ патша мен атқа бірден шабуылдайды. Ат жоғалды, патша оқ астында қалды.',
              },
            },
          ],
        },
        {
          san: 'O-O',
          text: {
            en: 'White castles and hopes for f4 and open lines. But all that takes time, and you need only two moves.',
            ru: 'Белые рокируются и рассчитывают на открытые линии. Но на это нужно время, а вам хватит двух ходов.',
            kk: 'Ақтар рокировка жасап, ашық жолдарға үміттенеді. Бірақ оған уақыт керек, ал сізге екі жүріс жетеді.',
          },
        },
        {
          san: 'Rf8',
          lead: {
            en: 'Castle by hand: the rook goes first, and leaves a square for the king.',
            ru: 'Рокируйтесь вручную: сначала ладья, но поле для короля оставьте свободным.',
            kk: 'Рокировканы «қолмен» жасаңыз: алдымен тура жүреді, бірақ патшаға шаршы қалдырыңыз.',
          },
          text: {
            en: 'The rook stands on the f-file, where no pawn of yours is in its way, and beside it g8 is empty. One more step and your king is as safe as after castling.',
            ru: 'Ладья встала на вертикаль f, где у вас нет пешки и ей просторно, а поле g8 свободно. Ещё шаг — и король укрыт не хуже, чем после рокировки.',
            kk: 'Тураңыз сарбаз тұрмаған f тік жолына шықты, оған орын кең, ал g8 шаршысы бос. Тағы бір қадам — патша рокировкадан кейінгідей қауіпсіз.',
          },
          arrows: [['f7', 'g8']],
          squares: ['g8'],
          wrong: [
            {
              san: 'Re8',
              text: {
                en: 'The open file is tempting, but the rook is needed nearer home: from f8 it will protect the knight on f6, which Bg5 is going to pin.',
                ru: 'Открытая вертикаль манит, но ладья нужнее дома: с f8 она защитит коня f6, которого скоро свяжет ход Сg5.',
                kk: 'Ашық тік жол қызықтырады, бірақ тура үйге жақын керек: f8 шаршысынан ол f6 шаршысындағы атты қорғайды, ал оны жақында Сg5 байлайды.',
              },
            },
            {
              san: 'b5',
              text: {
                en: 'Clever, but the bishop takes the pawn, and your king is still on f7. You need safety, not tricks.',
                ru: 'Хитро, но слон просто возьмёт пешку, а король всё ещё на f7. Сейчас нужна безопасность, а не уловки.',
                kk: 'Айлакер жүріс, бірақ піл сарбазды алады, ал патша әлі f7 шаршысында. Қазір айла емес, қауіпсіздік керек.',
              },
            },
          ],
        },
        {
          san: 'd4',
          text: {
            en: 'White opens the bishop on c1 and holds e5 and c5. Three pawns and two bishops, yet no attack: the king is leaving.',
            ru: 'Белые открывают слона c1 и держат e5 и c5. Три пешки, два слона, а атаки нет: король уходит.',
            kk: 'Ақтар c1 піліне жол ашып, e5 пен c5 шаршыларын бақылайды. Үш сарбаз, екі піл бар, бірақ шабуыл жоқ: патша кетіп барады.',
          },
          arrows: [
            ['c1', 'f4'],
            ['c1', 'g5'],
          ],
        },
        {
          san: 'Kg8',
          lead: {
            en: 'The door is open. Finish what the rook began.',
            ru: 'Дверь открыта. Закончите то, что начала ладья.',
            kk: 'Есік ашық. Тураңыз бастаған істі аяқтаңыз.',
          },
          text: {
            en: 'The king is where castling would have put him, only two moves later. When the knight leaves f6, the rook will look down to f2. What White gave the knight for is gone.',
            ru: 'Король там, куда его привела бы рокировка, только на пару ходов позже. Уйдёт конь с f6 — и ладья посмотрит до самого f2. Того, ради чего белые отдали коня, больше нет.',
            kk: 'Патша рокировка апаратын жерде тұр, тек бірер жүріс кеш. Ат f6 шаршысынан кетсе, тура f2 сарбазына дейін қарайды. Ақтар ат берген мақсат жойылды.',
          },
          arrows: [
            ['f8', 'f2'],
            ['c8', 'g4'],
          ],
          squares: ['g8'],
          wrong: [
            {
              san: 'Nbd7',
              text: {
                en: 'Developing is good, but first the king: White’s bishop goes to d3 and the queen may follow with checks.',
                ru: 'Развиваться хорошо, но сначала король: слон пойдёт на d3, а за ним с шахами может выйти ферзь.',
                kk: 'Тас шығару жақсы, бірақ алдымен патша: піл d3 шаршысына барады, артынан уәзір шахпен шығуы мүмкін.',
              },
            },
          ],
        },
      ],
      end: {
        text: {
          en: 'You have a knight for three pawns, and your king is safe. In the endgame those pawns would count, so use your pieces now: the bishop to g4 or f5, the knight to d7, the queen by e8 to h5. Bishop, knight, queen and the rook on f8 all look at White’s king. Do not hurry to win the pawn on d5; it blocks White’s bishop.',
          ru: 'У вас конь за три пешки, и король укрыт. В эндшпиле эти пешки скажутся, поэтому играйте фигурами сейчас: слона на g4 или f5, коня на d7, ферзя через e8 на h5. Все они смотрят на белого короля. Пешку d5 отыгрывать не спешите: она закрывает белого слона.',
          kk: 'Үш сарбаз үшін атыңыз бар, патшаңыз қауіпсіз. Эндшпильде ол сарбаздар күшін көрсетеді, сондықтан қазір тастармен ойнаңыз: піл g4 не f5, ат d7, уәзір e8 арқылы h5 шаршысына барады. Бәрі ақ патшаға қарайды. d5 сарбазын алуға асықпаңыз: ол ақ пілдің жолын жауып тұр.',
        },
        arrows: [
          ['c8', 'g4'],
          ['b8', 'd7'],
          ['d8', 'e8'],
          ['d6', 'h2'],
        ],
        squares: ['h2'],
      },
    },
    {
      id: 'fork-trick',
      kind: 'line',
      title: {
        en: 'The fork on d5: 3. Nc3 and 4. Bc4',
        ru: 'Вилка на d5: 3. Кc3 и 4. Сc4',
        kk: 'd5 шаршысындағы шанышқы: 3. Кc3, 4. Сc4',
      },
      about: {
        en: 'White protects e4 with the knight and then puts the bishop on c4, as in so many games. Just then you have a small combination that breaks up White’s centre. Against the timid 3. d3 bring the knight to c6 too, and look for d5.',
        ru: 'Белые защищают e4 конём, а потом ставят слона на c4, как в тысяче других партий. Тут-то и есть маленькая комбинация, которая разбивает их центр. На робкое 3. d3 тоже выводите коня на c6 и готовьте d5.',
        kk: 'Ақтар e4 сарбазын атпен қорғап, кейін пілін c4 шаршысына қояды, мыңдаған партиядағыдай. Дәл осы кезде олардың орталығын бұзатын шағын комбинация бар. Жасқаншақ 3. d3 жүрісіне де атты c6 шаршысына шығарып, d5 жүрісін дайындаңыз.',
      },
      from: {
        line: 'main',
        move: '2... Nf6',
      },
      moves: [
        {
          san: 'Nc3',
          text: {
            en: 'White protects the pawn and leaves yours alone for the moment. The attack on e5 is still there, though.',
            ru: 'Белые защитили свою пешку, а вашу пока не трогают. Но нападение на e5 никуда не делось.',
            kk: 'Ақтар өз сарбазын қорғады, сіздікіне әзірге тиіспейді. Бірақ e5 сарбазына шабуыл әлі бар.',
          },
          arrows: [['c3', 'e4']],
          squares: ['e4'],
        },
        {
          san: 'Nc6',
          lead: {
            en: 'Your counterattack has been parried, and your own pawn is still attacked. Now protect it.',
            ru: 'Вашу контратаку отбили, а своя пешка всё ещё под боем. Теперь её надо защитить.',
            kk: 'Қарсы шабуылыңыз тойтарылды, ал өз сарбазыңыз әлі шабуыл астында. Енді оны қорғау керек.',
          },
          text: {
            en: 'All four knights are out, and the position is the same for both. If White now plays Bb5, answer in kind with your bishop on b4.',
            ru: 'Вышли все четыре коня, и позиция симметрична. Если белые сыграют Сb5, ответьте тем же: слоном на b4.',
            kk: 'Төрт ат та шықты, позиция екі жаққа бірдей. Ақтар Сb5 ойнаса, дәл солай жауап беріңіз: пілді b4 шаршысына қойыңыз.',
          },
          arrows: [
            ['c6', 'e5'],
            ['c6', 'd4'],
          ],
          squares: ['e5'],
          also: [
            {
              san: 'Bb4',
              text: {
                en: 'Instead of protecting e5 you attack the guard of e4. A fair way to play, but it takes a little more calculation.',
                ru: 'Вместо защиты e5 вы нападаете на защитника e4. Играть так вполне можно, но считать придётся чуть больше.',
                kk: 'e5 сарбазын қорғаудың орнына e4 сарбазының қорғаушысына шабуылдайсыз. Олай ойнауға болады, бірақ сәл көбірек есептеу керек.',
              },
            },
          ],
          wrong: [
            {
              san: 'Bc5',
              text: {
                en: 'It looks at f2 and forgets e5: the knight takes the pawn, and a blow with Bxf2+ would only cost you more.',
                ru: 'Слон смотрит на f2, а e5 забыта: конь берёт пешку, а удар С:f2+ обойдётся вам ещё дороже.',
                kk: 'Піл f2 сарбазына қарайды, ал e5 ұмытылды: ат сарбазды алады, ал С:f2+ соққысы одан да қымбатқа түседі.',
              },
            },
          ],
        },
        {
          san: 'Bc4',
          text: {
            en: 'Natural and very common, with an eye on f7. But bishop and pawn now stand side by side on c4 and e4, and a pawn on d5 would hit both.',
            ru: 'Естественный и очень частый ход с прицелом на f7. Но слон c4 и пешка e4 теперь стоят так, что пешка с d5 ударит по обоим полям.',
            kk: 'Табиғи әрі өте жиі жүріс, f7 сарбазын көздейді. Бірақ енді c4 пен e4 шаршыларындағы тастарға d5 шаршысындағы сарбаз бірден соға алады.',
          },
          arrows: [['c4', 'f7']],
          squares: ['c4', 'e4'],
        },
        {
          san: 'Nxe4',
          offer: true,
          lead: {
            en: 'A pawn on d5 would attack two squares at once. How do you get a white piece onto the second of them?',
            ru: 'Пешка на d5 нападала бы сразу на два поля. Как заманить на второе из них белую фигуру?',
            kk: 'd5 шаршысындағы сарбаз бірден екі шаршыға шабуылдар еді. Екіншісіне ақ тасты қалай тартасыз?',
          },
          text: {
            en: 'You give the knight for one move only. When White takes, two white pieces stand on c4 and e4, and d5 attacks both.',
            ru: 'Вы отдаёте коня всего на один ход. Когда белые возьмут, на c4 и e4 будут стоять две их фигуры, и ход d5 нападёт на обе.',
            kk: 'Атты бір-ақ жүріске бересіз. Ақтар алғанда, c4 пен e4 шаршыларында олардың екі тасы тұрады, d5 жүрісі екеуіне де шабуылдайды.',
          },
          arrows: [
            ['d7', 'd5'],
            ['c3', 'e4'],
          ],
          squares: ['e4', 'd5'],
          also: [
            {
              san: 'Bc5',
              text: {
                en: 'Quite playable; then you are in the Italian Game. But the chance to break up White’s centre comes only now.',
                ru: 'Вполне можно; получится итальянская партия. Но разбить белый центр удастся только сейчас.',
                kk: 'Әбден болады; Итальян партиясы шығады. Бірақ ақтардың орталығын тек қазір бұза аласыз.',
              },
            },
          ],
          wrong: [
            {
              san: 'd6',
              text: {
                en: 'It leaves the chance and opens the way for Ng5: f7 is attacked twice, and your position gets uncomfortable.',
                ru: 'Случай упущен, и открыта дорога ходу Кg5: на f7 нападают дважды, и вам неуютно.',
                kk: 'Мүмкіндік өтті, Кg5 жүрісіне жол ашылды: f7 сарбазына екеу шабуылдайды, жағдайыңыз қиындайды.',
              },
            },
          ],
        },
        {
          san: 'Nxe4',
          text: {
            en: 'White takes. If the bishop goes to f7 with check first, take it with the king: after Nxe4 comes d5 all the same, and the centre is yours.',
            ru: 'Белые взяли. Если сначала слон ударит на f7 с шахом, берите королём: после К:e4 всё равно последует d5, и центр ваш.',
            kk: 'Ақтар алды. Піл алдымен f7 шаршысында шахпен алса, патшамен алыңыз: К:e4 жүрісінен кейін бәрібір d5 болады, орталық сіздікі.',
          },
          arrows: [['e4', 'f6']],
          squares: ['e4', 'c4'],
        },
        {
          san: 'd5',
          lead: {
            en: 'Two white pieces, one pawn. Attack both.',
            ru: 'Две белые фигуры, одна пешка. Нападите на обе.',
            kk: 'Екі ақ тас, бір сарбаз. Екеуіне де шабуылдаңыз.',
          },
          text: {
            en: 'The fork. White can save only one of the two, so your knight comes back, and the pawn on e4 has disappeared in the meantime.',
            ru: 'Вот и вилка. Спасти белые успеют лишь одну из двух, так что фигура вернётся, а пешка e4 тем временем исчезла.',
            kk: 'Міне, шанышқы. Ақтар екеуінің бірін ғана құтқарып үлгереді, сондықтан тасыңыз қайтарылады, ал e4 сарбазы бұл арада жойылды.',
          },
          arrows: [
            ['d5', 'c4'],
            ['d5', 'e4'],
          ],
          squares: ['c4', 'e4'],
        },
        {
          san: 'Bd3',
          text: {
            en: 'The best answer: the bishop steps out of the attack and protects the knight, so that White gets one piece for the other.',
            ru: 'Лучший ответ: слон ушёл из-под боя и защитил коня, чтобы за него взять вашу пешку.',
            kk: 'Ең жақсы жауап: піл шабуылдан шығып, атты қорғады, енді ол үшін сарбазыңызды алады.',
          },
          arrows: [['d3', 'e4']],
          squares: ['e4'],
        },
        {
          san: 'dxe4',
          lead: {
            en: 'Take what the fork has won.',
            ru: 'Возьмите то, что выиграла вилка.',
            kk: 'Шанышқы ұтқан олжаны алыңыз.',
          },
          text: {
            en: 'Material is level. Your knight has gone, but so has White’s best centre pawn, and your queen looks down the open d-file.',
            ru: 'Материал равен. Вашего коня нет, но нет и лучшей центральной пешки белых, а ферзь смотрит по открытой вертикали d.',
            kk: 'Материал тең. Атыңыз жоқ, бірақ ақтардың ең жақсы орталық сарбазы да жоқ, уәзіріңіз ашық d тік жолына қарап тұр.',
          },
          arrows: [['d3', 'e4']],
          squares: ['e4'],
        },
        {
          san: 'Bxe4',
          text: {
            en: 'White takes back and has a small threat: Bxc6+ and then the pawn on e5, which has lost its guard.',
            ru: 'Белые взяли обратно, и у них есть небольшая угроза: С:c6+, а потом пешка e5, оставшаяся без защитника.',
            kk: 'Ақтар қайтарып алды, олардың шағын қаупі бар: С:c6+, содан кейін қорғаушысынан айырылған e5 сарбазы.',
          },
          arrows: [
            ['e4', 'c6'],
            ['f3', 'e5'],
          ],
          squares: ['c6', 'e5'],
        },
        {
          san: 'Bd6',
          lead: {
            en: 'Your knight may be exchanged with check. Who then looks after the pawn in the centre?',
            ru: 'Вашего коня могут разменять с шахом. Кто тогда присмотрит за пешкой в центре?',
            kk: 'Атыңызды шахпен айырбастауы мүмкін. Сонда орталықтағы сарбазды кім қорғайды?',
          },
          text: {
            en: 'The bishop guards e5, whatever happens to the knight, and clears the way for castling. The pawn on e5 is now the only one in the centre, and it is yours.',
            ru: 'Слон держит e5, что бы ни случилось с конём, и освобождает путь для рокировки. Пешка e5 теперь единственная в центре — и она ваша.',
            kk: 'Атқа не болса да, піл e5 сарбазын ұстайды, рокировкаға жол да ашты. e5 — енді орталықтағы жалғыз сарбаз, ол — сіздікі.',
          },
          arrows: [
            ['d6', 'e5'],
            ['e8', 'g8'],
          ],
          squares: ['e5'],
          also: [
            {
              san: 'Bg4',
              text: {
                en: 'Active and playable. But White can exchange on c6 with check, and then the pawn on e5 needs looking after. Here it gets its guard first.',
                ru: 'Активно, и так можно. Но белые разменяются на c6 с шахом, и о пешке e5 придётся заботиться. Здесь она сначала получает защитника.',
                kk: 'Белсенді, болатын жүріс. Бірақ ақтар c6 шаршысында шахпен айырбастайды да, e5 сарбазының қамын ойлауға тура келеді. Мұнда ол алдымен қорғаушы алады.',
              },
            },
          ],
          wrong: [
            {
              san: 'f5',
              text: {
                en: 'You chase the bishop, and it leaves with check on c6. Then the knight takes on e5, and your king is out in the open.',
                ru: 'Вы гоните слона, а он уходит с шахом на c6. Потом конь берёт на e5, и ваш король раскрыт.',
                kk: 'Пілді қуасыз, ал ол c6 шаршысында шахпен алады. Содан кейін ат e5 сарбазын алады, патшаңыз ашық қалады.',
              },
            },
          ],
        },
        {
          san: 'O-O',
          text: {
            en: 'White castles, and the rook may come to e1 against your pawn. Everything will turn on whether e5 is strong or weak.',
            ru: 'Белые рокировались, и ладья может выйти на e1, против вашей пешки. Всё решит, сильна пешка e5 или слаба.',
            kk: 'Ақтар рокировка жасады, тура e1 шаршысына, сарбазыңызға қарсы шыға алады. Бәрі e5 сарбазының күшті не әлсіз болуына байланысты.',
          },
          arrows: [['f1', 'e1']],
          squares: ['e5'],
        },
        {
          san: 'O-O',
          lead: {
            en: 'The f-pawn would like to chase the bishop. What has to be done before that?',
            ru: 'Пешке f не терпится погнать слона. Что нужно сделать до этого?',
            kk: 'f сарбазы пілді қуғысы келеді. Оған дейін не істеу керек?',
          },
          text: {
            en: 'Now f5 is a real threat, because no check on c6 disturbs you any more. The rook on f8 stands behind that pawn already.',
            ru: 'Теперь f5 — настоящая угроза: шах с c6 вам больше не страшен. А ладья f8 уже стоит за этой пешкой.',
            kk: 'Енді f5 — нағыз қауіп: c6 шаршысындағы шах сізге қорқынышты емес. f8 турасы осы сарбаздың артында дайын тұр.',
          },
          arrows: [['f7', 'f5']],
          squares: ['f5'],
          wrong: [
            {
              san: 'f5',
              text: {
                en: 'One move too soon: Bxc6+ is check, and after bxc6, Nxe5 you are a pawn down with an open king.',
                ru: 'На ход раньше, чем можно: С:c6+ — это шах, и после b:c6, К:e5 у вас нет пешки, а король раскрыт.',
                kk: 'Бір жүріс ерте: С:c6+ — шах, b:c6, К:e5 жүрістерінен кейін бір сарбазыңыз кем, патшаңыз ашық.',
              },
            },
          ],
        },
        {
          san: 'd3',
          text: {
            en: 'White supports the bishop and lets the other one out. The plan is to hold everything and then to attack e5 with a rook.',
            ru: 'Белые подпёрли слона и выпустили второго. Теперь они хотят всё укрепить, а потом взяться за e5 ладьёй.',
            kk: 'Ақтар пілін қолдап, екіншісіне жол ашты. Енді бәрін нығайтып, кейін турамен e5 сарбазына кіріспек.',
          },
          arrows: [
            ['c1', 'g5'],
            ['d3', 'e4'],
          ],
        },
        {
          san: 'Bg4',
          lead: {
            en: 'Which white piece guards d4 and attacks e5? Make life hard for it.',
            ru: 'Какая белая фигура держит d4 и нападает на e5? Осложните ей жизнь.',
            kk: 'Қай ақ тас d4 шаршысын бақылап, e5 сарбазына шабуылдайды? Оған қиындық туғызыңыз.',
          },
          text: {
            en: 'The knight on f3 is pinned, and your own would like to jump to d4 and attack it a second time. White has to be careful with every move of the queen.',
            ru: 'Конь f3 связан, а ваш мечтает прыгнуть на d4 и напасть на него ещё раз. Белым придётся думать над каждым ходом ферзя.',
            kk: 'f3 шаршысындағы ат байланды, ал сіздің ат d4 шаршысына секіріп, оған тағы шабуылдағысы келеді. Ақтар уәзірінің әр жүрісін ойлауға мәжбүр.',
          },
          arrows: [
            ['g4', 'f3'],
            ['c6', 'd4'],
          ],
          squares: ['f3', 'd4'],
          also: [
            {
              san: 'Ne7',
              text: {
                en: 'A good plan: the knight leaves the bishop’s line, and f5 follows. The pin first is simply more active.',
                ru: 'Хороший план: конь уходит с линии слона, и дальше f5. Просто связка активнее.',
                kk: 'Жақсы жоспар: ат пілдің жолынан кетеді, кейін f5 болады. Бірақ байлам белсендірек.',
              },
            },
            {
              san: 'f5',
              text: {
                en: 'Possible now: after Bd5+ the king goes to h8, and your pawns begin to roll. First the pin makes White’s answer harder.',
                ru: 'После Сd5+ король уходит на h8, и ваши пешки покатятся вперёд. Но со связкой белым ещё труднее.',
                kk: 'Сd5+ жүрісінен кейін патша h8 шаршысына кетеді, сарбаздарыңыз алға жылжиды. Бірақ байлам болса, ақтарға одан да қиын.',
              },
            },
          ],
          wrong: [
            {
              san: 'Be6',
              text: {
                en: 'The square is unlucky: Ng5 attacks h7 and this bishop at once. To save the pawn you give the bishop for the knight, and your pawns are broken up.',
                ru: 'Неудачное поле: Кg5 нападает сразу на h7 и на этого слона. Спасая пешку, вы отдаёте слона за коня и портите себе пешки.',
                kk: 'Сәтсіз шаршы: Кg5 h7 сарбазына да, осы пілге де шабуылдайды. Сарбазды құтқарсаңыз, пілді атқа беріп, сарбаздарыңызды бұзасыз.',
              },
            },
          ],
        },
      ],
      end: {
        text: {
          en: 'You have the only pawn in the centre and free play. Your plan is f5, to drive the bishop away and to move on with e4. Put the king on h8 first or be ready to: a check from d5 is the usual answer. If White asks with h3, go back to h5. The knight jumps to d4 when it hurts.',
          ru: 'У вас единственная пешка в центре и свободная игра. План — f5: прогнать слона и двинуться дальше, на e4. Сначала отведите короля на h8 или будьте к этому готовы: обычный ответ — шах с d5. На h3 слон отходит на h5. Конь прыгает на d4, когда это больнее всего.',
          kk: 'Орталықтағы жалғыз сарбаз сіздікі, ойыныңыз еркін. Жоспарыңыз — f5: пілді қуып, әрі қарай e4 жүрісі. Алдымен патшаны h8 шаршысына қойыңыз немесе соған дайын болыңыз: әдеттегі жауап — d5 шаршысынан шах. h3 жүрісіне піл h5 шаршысына шегінеді. Ат d4 шаршысына ең тиімді сәтте секіреді.',
        },
        arrows: [
          ['g8', 'h8'],
          ['f7', 'f5'],
          ['c6', 'd4'],
        ],
        squares: ['e5', 'f5'],
      },
    },
    {
      id: 'bishop-c4',
      kind: 'line',
      title: {
        en: 'White forgets e4: 3. Bc4',
        ru: 'Белые забыли про e4: 3. Сc4',
        kk: 'Ақтар e4 сарбазын ұмытты: 3. Сc4',
      },
      about: {
        en: 'White wants to play the Italian Game and brings the bishop out as always. But you have attacked e4, and this move does not protect it. Take the pawn. White gets yours on e5 back, and you will have a fine centre and easy development.',
        ru: 'Белые хотят играть итальянскую и выводят слона по привычке. Но вы напали на e4, а этот ход её не защищает. Берите пешку. Белые отыграют вашу на e5, а у вас будут хороший центр и лёгкое развитие.',
        kk: 'Ақтар Итальян партиясын ойнағысы келіп, пілін әдеттегідей шығарады. Бірақ сіз e4 сарбазына шабуыл жасадыңыз, ал бұл жүріс оны қорғамайды. Сарбазды алыңыз. Ақтар e5 сарбазыңызды қайтарып алады, сізде жақсы орталық болады, тастарыңыз оңай шығады.',
      },
      from: {
        line: 'main',
        move: '2... Nf6',
      },
      moves: [
        {
          san: 'Bc4',
          text: {
            en: 'The bishop aims at f7, but nobody guards e4. White is counting on your being afraid of the check on f7. You need not be.',
            ru: 'Слон целится в f7, а e4 никто не защищает. Белые рассчитывают, что вы испугаетесь удара на f7. Бояться нечего.',
            kk: 'Піл f7 сарбазын көздейді, ал e4 сарбазын ешкім қорғамайды. Ақтар f7 шаршысындағы соққыдан қорқады деп ойлайды. Қорықпаңыз.',
          },
          arrows: [['c4', 'f7']],
          squares: ['e4'],
        },
        {
          san: 'Nxe4',
          lead: {
            en: 'You attacked something on move two. Is it guarded now?',
            ru: 'На втором ходу вы на что-то напали. Защищено ли оно теперь?',
            kk: 'Екінші жүрісте бірдеңеге шабуыл жасадыңыз. Ол енді қорғалған ба?',
          },
          text: {
            en: 'You simply take. If White answers Bxf7+, take with the king, and after Nxe5+ he goes back to g8: you are a piece up. If the queen comes to e2, play d5.',
            ru: 'Просто берёте. На С:f7+ бейте королём, а после К:e5+ уходите им на g8: у вас лишняя фигура. Выйдет ферзь на e2 — играйте d5.',
            kk: 'Жай ғана аласыз. С:f7+ болса, патшамен алып, К:e5+ жүрісінен кейін g8 шаршысына қайтыңыз: бір тасыңыз артық. Уәзір e2 шаршысына шықса, d5 ойнаңыз.',
          },
          arrows: [
            ['e4', 'f2'],
            ['e4', 'c3'],
          ],
          squares: ['e4'],
          wrong: [
            {
              san: 'Nc6',
              text: {
                en: 'A move from another opening. It is playable, but you leave a pawn on the board that was yours, and allow Ng5 against f7.',
                ru: 'Ход из другого дебюта. Играть так можно, но вы оставляете пешку, которая была вашей, и разрешаете Кg5 с ударом на f7.',
                kk: 'Басқа дебюттің жүрісі. Олай ойнауға болады, бірақ сіздікі болатын сарбазды қалдырып, f7 сарбазына қарсы Кg5 жүрісіне жол бересіз.',
              },
            },
            {
              san: 'Bc5',
              text: {
                en: 'Copying is wrong here: White takes on e5 with the knight, and f7 is attacked twice.',
                ru: 'Повторять здесь нельзя: белые берут конём на e5, и на f7 нападают уже двое.',
                kk: 'Мұнда қайталауға болмайды: ақтар e5 сарбазын атпен алады, f7 сарбазына екеу шабуылдайды.',
              },
            },
          ],
        },
        {
          san: 'd3',
          text: {
            en: 'White drives the knight off and plans to take on e5 next, with an attack on f7 by two pieces.',
            ru: 'Белые прогоняют коня и собираются взять на e5, чтобы на f7 смотрели уже двое.',
            kk: 'Ақтар атты қуып, келесіде e5 сарбазын алмақ: сонда f7 сарбазына екі тас қарайды.',
          },
          arrows: [['d3', 'e4']],
          squares: ['e4'],
        },
        {
          san: 'Nf6',
          lead: {
            en: 'The knight has to leave. From where does it help the pawn move that shuts the bishop out?',
            ru: 'Коню надо уходить. Откуда он поможет ходу пешкой, который закроет слону дорогу?',
            kk: 'Атқа кету керек. Ол пілдің жолын жабатын сарбаз жүрісіне қай жерден көмектеседі?',
          },
          text: {
            en: 'Back to its good square, with a view of d5. You will need that support in a moment, when a pawn goes there to stop the bishop.',
            ru: 'Назад, на хорошее поле с видом на d5. Эта поддержка понадобится сразу же: там встанет пешка, чтобы остановить слона.',
            kk: 'd5 шаршысына қарайтын жақсы орнына қайтты. Бұл қолдау қазір-ақ керек болады: пілді тоқтату үшін ол жерге сарбаз барады.',
          },
          arrows: [['f6', 'd5']],
          squares: ['d5'],
          also: [
            {
              san: 'Nc5',
              text: {
                en: 'If the bishop goes back to b3 later, the knight can exchange it from here. The usual square is simpler to play, that is all.',
                ru: 'Отойдёт слон на b3 — конь сможет его отсюда разменять. Просто с привычного поля играть легче.',
                kk: 'Піл кейін b3 шаршысына шегінсе, ат оны осы жерден айырбастай алады. Тек үйреншікті шаршыдан ойнау оңайырақ.',
              },
            },
            {
              san: 'Nd6',
              text: {
                en: 'The knight attacks the bishop, but it stands in the way of its own d-pawn, and the bishop on c8 has to wait.',
                ru: 'Конь нападает на слона, но встаёт на дороге у своей пешки d, и слону c8 придётся подождать.',
                kk: 'Ат пілге шабуыл жасайды, бірақ өзінің d сарбазының жолында тұрады, c8 пілі күтуге мәжбүр.',
              },
            },
          ],
          wrong: [
            {
              san: 'Nxf2',
              text: {
                en: 'The king takes, and for a piece you have two pawns. White’s king is a little open, but you have nothing out to use it.',
                ru: 'Король берёт, и за фигуру у вас две пешки. Белый король чуть раскрыт, но воспользоваться этим вам нечем.',
                kk: 'Патша алады, бір тас үшін екі сарбазыңыз бар. Ақ патша сәл ашық, бірақ оны пайдаланатын тасыңыз жоқ.',
              },
            },
          ],
        },
        {
          san: 'Nxe5',
          text: {
            en: 'Pawns are level again, and now f7 is attacked twice, by bishop and knight. Only your king guards it.',
            ru: 'Пешек снова поровну, а на f7 теперь нападают двое: слон и конь. Защищает её один король.',
            kk: 'Сарбаздар тағы тең, ал f7 сарбазына енді екеу шабуылдап тұр: піл мен ат. Оны жалғыз патша қорғайды.',
          },
          arrows: [
            ['e5', 'f7'],
            ['c4', 'f7'],
          ],
          squares: ['f7'],
        },
        {
          san: 'd5',
          lead: {
            en: 'Two attackers on f7. Shut one of them out and gain a move as well.',
            ru: 'На f7 нападают двое. Закройте дорогу одному из них и выиграйте ход.',
            kk: 'f7 сарбазына екеу шабуылдап тұр. Біреуінің жолын жауып, бір жүріс ұтыңыз.',
          },
          text: {
            en: 'The pawn stands in the bishop’s way and attacks it. It is supported by knight and queen, so you give nothing for it.',
            ru: 'Пешка встала на пути слона и сама на него напала. Её держат конь и ферзь, так что ничего отдавать не пришлось.',
            kk: 'Сарбаз пілдің жолына тұрып, өзіне шабуыл жасады. Оны ат пен уәзір қолдап тұр, сондықтан ештеңе берген жоқсыз.',
          },
          arrows: [['d5', 'c4']],
          squares: ['d5', 'f7'],
          wrong: [
            {
              san: 'd6',
              text: {
                en: 'You ask the knight and forget the bishop: Nxf7 forks queen and rook, and the bishop stands behind it.',
                ru: 'Вы спросили коня, а про слона забыли: К:f7 бьёт ферзя и ладью, а коня поддерживает слон.',
                kk: 'Аттан сұрап, пілді ұмыттыңыз: К:f7 уәзір мен тураға шанышқы салады, ал атты піл қолдап тұр.',
              },
            },
            {
              san: 'Be7',
              text: {
                en: 'Castling would come one move late: the knight takes on f7 at once and attacks queen and rook.',
                ru: 'Рокировка опоздает на ход: конь сразу берёт на f7 и нападает на ферзя и ладью.',
                kk: 'Рокировка бір жүріс кешігеді: ат бірден f7 сарбазын алып, уәзір мен тураға шабуылдайды.',
              },
            },
          ],
        },
        {
          san: 'Bb3',
          text: {
            en: 'The bishop stays on its diagonal, but it bites on the pawn at d5. The knight on e5 is now alone in front.',
            ru: 'Слон остался на диагонали, но упёрся в пешку d5. Конь e5 теперь впереди один.',
            kk: 'Піл диагоналінде қалды, бірақ d5 сарбазына тірелді. Енді e5 шаршысындағы ат алда жалғыз.',
          },
          arrows: [['b3', 'd5']],
          squares: ['d5'],
        },
        {
          san: 'Bd6',
          lead: {
            en: 'Bring out a bishop with an attack on White’s only active piece.',
            ru: 'Выведите слона с нападением на единственную активную фигуру белых.',
            kk: 'Ақтардың жалғыз белсенді тасына шабуыл жасап, пілді шығарыңыз.',
          },
          text: {
            en: 'The bishop asks the knight, and the way for castling is free. White has to spend a move on the knight, and you are ahead in development.',
            ru: 'Слон спрашивает коня, а путь для рокировки свободен. Белым нужен ход на коня, и в развитии вы впереди.',
            kk: 'Піл атқа шабуыл жасады, рокировкаға жол ашық. Ақтар атқа бір жүріс жұмсауға мәжбүр, тастарыңыз тезірек өрістеді.',
          },
          arrows: [
            ['d6', 'e5'],
            ['e8', 'g8'],
          ],
          squares: ['e5'],
          also: [
            {
              san: 'Be7',
              text: {
                en: 'Safe enough. But there the bishop troubles nobody, and White’s knight can stay on e5 as long as it likes.',
                ru: 'Вполне надёжно. Но там слон никого не тревожит, и белый конь останется на e5 сколько захочет.',
                kk: 'Жеткілікті сенімді. Бірақ піл ол жерде ешкімді мазаламайды, ақ ат e5 шаршысында қалағанынша тұрады.',
              },
            },
          ],
          wrong: [
            {
              san: 'Bc5',
              text: {
                en: 'The bishop runs into d4, which White wants to play anyway: a move is lost.',
                ru: 'Слон попадает под d4, а этот ход белые и так хотят сделать: темп потерян.',
                kk: 'Піл d4 жүрісінің астына түседі, ал ақтар оны онсыз да жасамақ: бір жүріс жоғалды.',
              },
            },
          ],
        },
        {
          san: 'd4',
          text: {
            en: 'White holds the knight with a pawn that has now moved twice. Everything is solid, but your pieces are quicker.',
            ru: 'Белые подпёрли коня пешкой, которая ходила уже дважды. Всё прочно, но ваши фигуры быстрее.',
            kk: 'Ақтар атты екі рет жүрген сарбазбен қолдады. Бәрі мықты, бірақ сіздің тастарыңыз жылдамырақ.',
          },
          arrows: [['d4', 'e5']],
          squares: ['e5'],
        },
        {
          san: 'O-O',
          lead: {
            en: 'The e-file is open. Whose rook gets there first?',
            ru: 'Вертикаль e открыта. Чья ладья будет там первой?',
            kk: 'e тік жолы ашық. Ол жерге кімнің турасы бірінші барады?',
          },
          text: {
            en: 'King safe, and the rook is ready for e8 before White has castled. Your position plays itself: every piece has a good square waiting.',
            ru: 'Король укрыт, а ладья готова к e8 раньше, чем белые рокировались. Играть легко: у каждой фигуры есть хорошее поле.',
            kk: 'Патша қауіпсіз, тура ақтар рокировка жасағанша e8 шаршысына дайын. Ойнау оңай: әр тастың жақсы шаршысы бар.',
          },
          arrows: [['f8', 'e8']],
          squares: ['e8'],
          wrong: [
            {
              san: 'Bxe5',
              text: {
                en: 'You give the good bishop, and the white pawn that takes back drives your knight from f6. The queen on d1 then looks at d5.',
                ru: 'Вы отдаёте хорошего слона, а белая пешка, взяв, прогоняет коня с f6. Ферзь d1 тогда смотрит на d5.',
                kk: 'Жақсы піліңізді бересіз, қайтарып алған ақ сарбаз атты f6 шаршысынан қуады. Сонда d1 уәзірі d5 сарбазына қарайды.',
              },
            },
          ],
        },
        {
          san: 'O-O',
          text: {
            en: 'White is safe, too. Look at the pawn on d4: it carries the knight on e5, and the queen alone guards it.',
            ru: 'И белые в безопасности. Взгляните на пешку d4: на ней держится конь e5, а защищает её один ферзь.',
            kk: 'Ақтар да қауіпсіз. d4 сарбазына қараңыз: e5 шаршысындағы ат соған сүйенеді, ал оны жалғыз уәзір қорғайды.',
          },
        },
        {
          san: 'c5',
          lead: {
            en: 'A white pawn carries the knight in the centre. Shake it.',
            ru: 'Конь в центре держится на белой пешке. Расшатайте её.',
            kk: 'Орталықтағы ат ақ сарбазға сүйеніп тұр. Соны шайқалтыңыз.',
          },
          text: {
            en: 'You attack the knight’s support from the side. If White takes on c5, your bishop takes back on a better diagonal and the knight on e5 is left without a leg to stand on.',
            ru: 'Вы бьёте сбоку по опоре коня. Возьмут белые на c5 — слон возьмёт в ответ, а конь e5 останется без поддержки.',
            kk: 'Аттың тірегіне бүйірден соғасыз. Ақтар c5 сарбазын алса, піл қайтарып алады, ал e5 шаршысындағы ат тірексіз қалады.',
          },
          arrows: [['c5', 'd4']],
          squares: ['d4'],
          also: [
            {
              san: 'Nc6',
              text: {
                en: 'It attacks the knight and d4 at once, which is good. But then the c-pawn stands behind it and cannot strike.',
                ru: 'Нападает и на коня, и на d4. Но тогда пешка c остаётся позади и ударить уже не может.',
                kk: 'Атқа да, d4 сарбазына да шабуылдайды. Бірақ онда c сарбазы артта қалып, соққы бере алмайды.',
              },
            },
          ],
        },
        {
          san: 'c3',
          text: {
            en: 'White supports d4 with a pawn. That is firm, but it takes the best square from the knight on b1.',
            ru: 'Белые подпёрли d4 пешкой. Прочно, но лучшее поле у коня b1 теперь занято.',
            kk: 'Ақтар d4 сарбазын сарбазбен қолдады. Берік, бірақ b1 шаршысындағы аттың ең жақсы орны енді бос емес.',
          },
          arrows: [['c3', 'd4']],
          squares: ['d4'],
        },
        {
          san: 'Nc6',
          lead: {
            en: 'Your last knight has a square from which it attacks two things.',
            ru: 'У последнего коня есть поле, откуда он бьёт сразу на две цели.',
            kk: 'Соңғы аттың екі нысанаға бірден шабуылдайтын шаршысы бар.',
          },
          text: {
            en: 'All your light pieces but one are in play, and e5 and d4 are both under pressure. White has to decide how to exchange, and you take back with a good game.',
            ru: 'В игре все лёгкие фигуры, кроме одной, а e5 и d4 под давлением. Как меняться, решать белым, но в любом случае у вас хорошая игра.',
            kk: 'Біреуінен басқа жеңіл тастардың бәрі ойында, e5 пен d4 қысым астында. Қалай айырбастауды ақтар шешеді, бірақ қалай болғанда да ойыныңыз жақсы.',
          },
          arrows: [
            ['c6', 'e5'],
            ['c6', 'd4'],
          ],
          squares: ['e5', 'd4'],
          also: [
            {
              san: 'c4',
              text: {
                en: 'You gain room and drive the bishop off. But on c2 it looks at h7, and d4 is no longer attacked by anything.',
                ru: 'Вы захватываете место и гоните слона. Но с c2 он посмотрит на h7, а на d4 больше никто не нападает.',
                kk: 'Орын алып, пілді қуасыз. Бірақ c2 шаршысынан ол h7 сарбазына қарайды, ал d4 сарбазына енді ешкім шабуылдамайды.',
              },
            },
          ],
        },
      ],
      end: {
        text: {
          en: 'A pleasant, even game: your pieces are out, and White still has two at home. Put the rook on e8, the queen on c7 and the bishop on f5; all of them look at the centre or at h2. Exchange on d4 when White’s knight on b1 would have liked to take there. Remember that d5 needs a guard as long as the bishop is on b3.',
          ru: 'Приятная равная игра: ваши фигуры вышли, а у белых две ещё дома. Ладью на e8, ферзя на c7, слона на f5: все они смотрят на центр или на h2. Разменивайте на d4, когда это выгодно вам, а не белым. И помните: пока слон на b3, пешке d5 нужна защита.',
          kk: 'Жағымды тең ойын: тастарыңыз шықты, ал ақтардың екеуі әлі үйінде. Тураны e8, уәзірді c7, пілді f5 шаршысына қойыңыз: бәрі орталыққа не h2 сарбазына қарайды. d4 шаршысында өзіңізге тиімді кезде айырбастаңыз. Есте сақтаңыз: піл b3 шаршысында тұрғанда d5 сарбазына қорғаныс керек.',
        },
        arrows: [
          ['f8', 'e8'],
          ['d8', 'c7'],
          ['c8', 'f5'],
        ],
        squares: ['e5', 'd4'],
      },
    },
    {
      id: 'centre-opens',
      kind: 'line',
      title: {
        en: 'White opens the centre: 3. d4',
        ru: 'Белые вскрывают центр: 3. d4',
        kk: 'Ақтар орталықты ашады: 3. d4',
      },
      about: {
        en: 'White attacks e5 a second time and does not mind losing e4. Then most players take on e5 and chase your knight. You support it with d5, the queens look at each other on an open file, and all the pieces come out quickly.',
        ru: 'Белые нападают на e5 второй раз и не жалеют e4. Потом большинство берёт на e5 и гонит вашего коня. Вы подпираете его ходом d5, ферзи смотрят друг на друга по открытой линии, и все фигуры быстро выходят.',
        kk: 'Ақтар e5 сарбазына екінші рет шабуылдап, e4 сарбазын аямайды. Кейін көпшілігі e5 сарбазын алып, атыңызды қуады. Сіз оны d5 жүрісімен қолдайсыз, уәзірлер ашық жолда бір-біріне қарайды, барлық тас тез шығады.',
      },
      from: {
        line: 'main',
        move: '2... Nf6',
      },
      moves: [
        {
          san: 'd4',
          text: {
            en: 'Two white pieces attack e5 now, a pawn and a knight. But e4 is still without protection, and it is your move.',
            ru: 'На e5 теперь нападают двое, пешка и конь. Но e4 по-прежнему без защиты, и ход ваш.',
            kk: 'e5 сарбазына енді екеу шабуылдап тұр: сарбаз бен ат. Бірақ e4 әлі қорғаусыз, ал жүріс сіздікі.',
          },
          arrows: [
            ['d4', 'e5'],
            ['f3', 'e5'],
          ],
          squares: ['e5'],
        },
        {
          san: 'Nxe4',
          lead: {
            en: 'White attacks, and you may do the same thing first. What is hanging?',
            ru: 'Белые нападают, но первым взять можете вы. Что висит?',
            kk: 'Ақтар шабуылдап тұр, бірақ бірінші болып сіз ала аласыз. Қорғаусыз тұрған не?',
          },
          text: {
            en: 'You take before White does. The knight stands well here, but soon a pawn on e5 will bar its way back to f6, so think at once of its support.',
            ru: 'Вы берёте первым. Конь стоит хорошо, но скоро пешка с e5 отрежет ему путь на f6, так что сразу думайте об опоре.',
            kk: 'Сіз бірінші болып аласыз. Ат жақсы тұр, бірақ жақында e5 шаршысындағы сарбаз оның f6 шаршысына жолын кеседі, сондықтан бірден тірегін ойлаңыз.',
          },
          arrows: [
            ['e4', 'c3'],
            ['e4', 'f2'],
          ],
          squares: ['e4'],
          also: [
            {
              san: 'exd4',
              text: {
                en: 'After e5 the knight goes to e4 and stands well. But the pawn on d4 falls, and White’s queen comes out without being chased at once.',
                ru: 'После e5 конь идёт на e4 и стоит неплохо. Но пешка d4 потеряется, и белый ферзь выйдет, а сразу его не прогнать.',
                kk: 'e5 жүрісінен кейін ат e4 шаршысына барып, жаман тұрмайды. Бірақ d4 сарбазы алынып, ақ уәзір шығады, оны бірден қуа алмайсыз.',
              },
            },
          ],
          wrong: [
            {
              san: 'Nc6',
              text: {
                en: 'The pawn comes to d5 and hits this knight. While it looks for a new square, White takes on e5.',
                ru: 'Пешка пойдёт на d5 и нападёт на коня. Пока он ищет себе поле, белые возьмут на e5.',
                kk: 'Сарбаз d5 шаршысына жүріп, атқа шабуылдайды. Ол жаңа шаршы іздегенше, ақтар e5 сарбазын алады.',
              },
            },
          ],
        },
        {
          san: 'dxe5',
          text: {
            en: 'White has the pawn back and takes f6 and d6 from your knight. It must be supported now, or it will be driven to the edge.',
            ru: 'Белые вернули пешку и отняли у коня поля f6 и d6. Нужна опора, иначе его загонят на край.',
            kk: 'Ақтар сарбазын қайтарып, аттан f6 мен d6 шаршыларын тартып алды. Енді тірек керек, әйтпесе оны шетке қуады.',
          },
          arrows: [
            ['e5', 'f6'],
            ['e5', 'd6'],
          ],
          squares: ['f6'],
        },
        {
          san: 'd5',
          lead: {
            en: 'Your knight cannot go back to f6. Make its place in the centre firm.',
            ru: 'На f6 коню не вернуться. Укрепите его место в центре.',
            kk: 'Ат f6 шаршысына қайта алмайды. Оның орталықтағы орнын бекітіңіз.',
          },
          text: {
            en: 'The pawn supports the knight and opens the bishop on c8. White can take it in passing, and that is what usually happens.',
            ru: 'Пешка держит коня и открывает слона c8. Белые могут взять её на проходе — обычно так и бывает.',
            kk: 'Сарбаз атты қолдап, c8 піліне жол ашты. Ақтар оны өткелде ала алады, көбіне солай болады.',
          },
          arrows: [
            ['d5', 'e4'],
            ['c8', 'f5'],
          ],
          squares: ['e4'],
          wrong: [
            {
              san: 'Nc5',
              text: {
                en: 'It leaves before anyone has asked. White brings out pieces with Nc3 and Bc4, and your centre is empty.',
                ru: 'Конь уходит, хотя его ещё не гонят. Белые выводят фигуры, Кc3 и Сc4, а ваш центр пуст.',
                kk: 'Ат ешкім қумай тұрып кетеді. Ақтар Кc3, Сc4 деп тастарын шығарады, ал сіздің орталығыңыз бос.',
              },
            },
            {
              san: 'Nc6',
              text: {
                en: 'The knight on e4 is still without support, and the queen comes to d5: it has to run at once.',
                ru: 'Конь e4 по-прежнему без опоры, и ферзь выходит на d5: коню сразу надо бежать.',
                kk: 'e4 шаршысындағы ат әлі тірексіз, уәзір d5 шаршысына шығады: ат бірден қашуға мәжбүр.',
              },
            },
          ],
        },
        {
          san: 'exd6',
          text: {
            en: 'Your pawn moved two squares, so White may take it as if it had moved one: that is capture in passing. The d-file is open now, with a queen at each end.',
            ru: 'Ваша пешка шагнула на два поля, и белые берут её так, будто она шагнула на одно: взятие на проходе. Вертикаль d открыта, на концах её — ферзи.',
            kk: 'Сарбазыңыз екі шаршыға жүрді, ақтар оны бір шаршыға жүргендей алады: бұл — өткелде алу. d тік жолы ашық, екі ұшында уәзірлер тұр.',
          },
          arrows: [['d1', 'd8']],
          squares: ['d6'],
        },
        {
          san: 'Bxd6',
          lead: {
            en: 'Take back with a piece that wants to come out anyway.',
            ru: 'Возьмите фигурой, которой всё равно пора выходить.',
            kk: 'Бәрібір шығуы керек таспен қайтарып алыңыз.',
          },
          text: {
            en: 'The bishop comes out with the capture, and castling is one move away. The exchange has cost you no time at all.',
            ru: 'Слон вышел одновременно со взятием, и до рокировки один ход. Размен не стоил вам ни одного хода.',
            kk: 'Піл ала отырып шықты, рокировкаға бір жүріс қалды. Айырбас сізден уақыт алған жоқ.',
          },
          arrows: [
            ['d6', 'h2'],
            ['e8', 'g8'],
          ],
          squares: ['d6'],
          also: [
            {
              san: 'Nxd6',
              text: {
                en: 'The knight is out of danger there. But the bishop on f8 has to look for another way out.',
                ru: 'Там коню ничто не грозит. Но слону f8 придётся искать другой выход.',
                kk: 'Атқа ол жерде қауіп жоқ. Бірақ f8 пілі басқа жол іздейді.',
              },
            },
          ],
          wrong: [
            {
              san: 'cxd6',
              text: {
                en: 'Your pawn on d6 stands alone on an open file, and it shuts in the bishop on f8. The piece should take.',
                ru: 'Пешка d6 остаётся одна на открытой вертикали и запирает слона f8. Брать надо фигурой.',
                kk: 'd6 сарбазы ашық тік жолда жалғыз қалып, f8 пілін қамайды. Таспен алу керек.',
              },
            },
            {
              san: 'Nxf2',
              text: {
                en: 'A known trick at the wrong moment: Qe2+ comes with check, and then the queen takes your knight.',
                ru: 'Известный приём не вовремя: последует Фe2+ с шахом, а потом ферзь заберёт коня.',
                kk: 'Белгілі тәсіл, бірақ сәті келген жоқ: алдымен Фe2+ шахы, кейін уәзір атыңызды алады.',
              },
            },
          ],
        },
        {
          san: 'Bd3',
          text: {
            en: 'The knight on e4 is attacked and has lost its pawn. It also stands before your king on an open file, so quick action is needed.',
            ru: 'Конь e4 под боем, а его опоры больше нет. К тому же он стоит перед королём на открытой линии, так что медлить нельзя.',
            kk: 'e4 шаршысындағы ат шабуыл астында, ал тірек сарбазы жоқ. Оның үстіне ол ашық жолда патшаңыздың алдында тұр, кідіруге болмайды.',
          },
          arrows: [['d3', 'e4']],
          squares: ['e4'],
        },
        {
          san: 'Nc5',
          lead: {
            en: 'Move the knight out of danger, to a square from which it attacks the attacker.',
            ru: 'Уведите коня из-под боя туда, откуда он сам нападёт на обидчика.',
            kk: 'Атты шабуылдан шығарып, шабуылдаушының өзіне соғатын шаршыға қойыңыз.',
          },
          text: {
            en: 'The knight leaves the dangerous file and threatens to take the bishop on d3. White has to let it be exchanged or move it once more.',
            ru: 'Конь ушёл с опасной линии и грозит взять слона d3. Белым придётся разрешить размен или ходить слоном ещё раз.',
            kk: 'Ат қауіпті жолдан кетіп, d3 пілін алмақ. Ақтар айырбасқа көнеді немесе пілмен тағы жүреді.',
          },
          arrows: [['c5', 'd3']],
          squares: ['d3'],
          wrong: [
            {
              san: 'O-O',
              text: {
                en: 'You castle and leave the knight behind: the bishop takes it, and a rook on e8 does not win it back.',
                ru: 'Вы рокировались, а коня бросили: слон его берёт, и ладья с e8 его уже не отыграет.',
                kk: 'Рокировка жасап, атты тастап кеттіңіз: піл оны алады, e8 шаршысындағы тура оны қайтара алмайды.',
              },
            },
            {
              san: 'Nf6',
              text: {
                en: 'Playable, but Qe2+ is unpleasant: you have to put your queen on e7, she is exchanged, and White is ahead in development.',
                ru: 'Играть можно, но неприятно Фe2+: закрываться придётся ферзём на e7, его разменяют, и белые опередят вас в развитии.',
                kk: 'Ойнауға болады, бірақ Фe2+ жағымсыз: e7 шаршысында уәзірмен жабыласыз, оны айырбастайды да, ақтар тастарын тезірек шығарады.',
              },
            },
          ],
        },
        {
          san: 'O-O',
          text: {
            en: 'White lets you have the bishop and castles: a rook is coming to e1. Your king should not wait for it.',
            ru: 'Белые не спасают слона, а рокируются: ладья идёт на e1. Вашему королю её ждать не стоит.',
            kk: 'Ақтар пілін құтқармай, рокировка жасайды: тура e1 шаршысына бара жатыр. Патшаңыз оны күтпегені жөн.',
          },
          arrows: [['f1', 'e1']],
          squares: ['e1'],
        },
        {
          san: 'O-O',
          lead: {
            en: 'You could take at once. But what would a rook on e1 do to your king?',
            ru: 'Можно сразу брать. Но что сделает ладья с e1 вашему королю?',
            kk: 'Бірден алуға болады. Бірақ e1 шаршысындағы тура патшаңызға не істейді?',
          },
          text: {
            en: 'Safety first: the bishop on d3 can only get away by losing a move. Now no check on the e-file can disturb you.',
            ru: 'Сначала безопасность: слон d3 может уйти, только потеряв ход. Теперь никакой шах по вертикали e вам не помешает.',
            kk: 'Алдымен қауіпсіздік: d3 пілі тек бір жүріс жоғалтып қана кете алады. Енді e тік жолындағы шах сізге кедергі болмайды.',
          },
          arrows: [['f8', 'e8']],
          squares: ['g8'],
          also: [
            {
              san: 'Nxd3',
              text: {
                en: 'You get the two bishops at once. The queen takes back, and you castle a move later: no harm in that.',
                ru: 'Пара слонов сразу ваша. Ферзь возьмёт обратно, а вы рокируетесь ходом позже, и ничего страшного в этом нет.',
                kk: 'Қос піл бірден сізде болады. Уәзір қайтарып алады, сіз бір жүріс кейін рокировка жасайсыз, оның зияны жоқ.',
              },
            },
            {
              san: 'Nc6',
              text: {
                en: 'Good development. Only keep the e-file in mind: a check from e1 would then have to be answered.',
                ru: 'Хорошее развитие. Только помните о вертикали e: на шах с e1 придётся отвечать.',
                kk: 'Тас жақсы шықты. Тек e тік жолын есте сақтаңыз: e1 шаршысынан шах болса, жауап беруге тура келеді.',
              },
            },
          ],
        },
        {
          san: 'Nc3',
          text: {
            en: 'White develops the last knight and may go to b5, against your bishop on d6. The one on d3 is still there to be taken.',
            ru: 'Белые вывели последнего коня: с b5 он может напасть на слона d6. А их слон d3 всё ещё под боем.',
            kk: 'Ақтар соңғы атын шығарды: ол b5 шаршысынан d6 піліне шабуылдай алады. Ал олардың d3 пілі әлі шабуыл астында.',
          },
          arrows: [
            ['c3', 'b5'],
            ['c3', 'd5'],
          ],
        },
        {
          san: 'Nxd3',
          lead: {
            en: 'In an open position two bishops are worth more than bishop and knight. Get them.',
            ru: 'В открытой позиции два слона лучше слона с конём. Получите их.',
            kk: 'Ашық позицияда екі піл бір піл мен бір аттан жақсы. Соларға ие болыңыз.',
          },
          text: {
            en: 'Your knight has moved four times and gone, but it took the bishop that would have looked at h7. You have two bishops, and the lines are open for them.',
            ru: 'Конь сходил четыре раза и исчез, но забрал слона, который смотрел бы на h7. У вас два слона, и линии для них открыты.',
            kk: 'Ат төрт рет жүріп, тақтадан кетті, бірақ h7 сарбазына қарайтын пілді ала кетті. Сізде екі піл бар, олар үшін жолдар ашық.',
          },
          arrows: [['d1', 'd3']],
          squares: ['d3'],
          also: [
            {
              san: 'Nc6',
              text: {
                en: 'You bring out a piece, and White has to lose a move to save the bishop. But taking at once makes sure of it.',
                ru: 'Вы вывели фигуру, а слону d3 на уход нужен ход. Но если взять сразу, он ваш наверняка.',
                kk: 'Сіз тас шығардыңыз, ал d3 піліне кету үшін бір жүріс керек. Бірақ бірден алсаңыз, ол сөзсіз сіздікі.',
              },
            },
          ],
          wrong: [
            {
              san: 'Be6',
              text: {
                en: 'The knight jumps to g5 and attacks h7 and this bishop together. Keep an eye on that square in this line.',
                ru: 'Конь прыгает на g5 и нападает сразу на h7 и на этого слона. За этим полем здесь надо следить.',
                kk: 'Ат g5 шаршысына секіріп, h7 сарбазына да, осы пілге де шабуылдайды. Бұл нұсқада сол шаршыны қадағалаңыз.',
              },
            },
          ],
        },
        {
          san: 'Qxd3',
          text: {
            en: 'The queen takes back and looks at h7. If the knight comes to g5, she threatens mate there, so have an answer ready: g6.',
            ru: 'Ферзь взял обратно и смотрит на h7. Прыгнет конь на g5 — будет грозить мат, так что держите наготове ответ g6.',
            kk: 'Уәзір қайтарып алып, h7 сарбазына қарап тұр. Ат g5 шаршысына секірсе, мат қаупі туады, сондықтан жауабын дайындап қойыңыз: g6.',
          },
          arrows: [
            ['d3', 'h7'],
            ['f3', 'g5'],
          ],
          squares: ['h7'],
        },
        {
          san: 'Nc6',
          lead: {
            en: 'Bring out the knight so that it can bother White’s queen.',
            ru: 'Выведите коня так, чтобы он мог потревожить белого ферзя.',
            kk: 'Атты ақ уәзірді мазалай алатындай етіп шығарыңыз.',
          },
          text: {
            en: 'The knight can jump to b4 or e5, and both squares attack the queen. Now only the bishop on c8 is still at home, and it has several good squares.',
            ru: 'Конь может прыгнуть на b4 или на e5, и с обоих полей он нападёт на ферзя. Дома остался один слон c8, и хороших полей у него хватает.',
            kk: 'Ат b4 немесе e5 шаршысына секіре алады, екеуінен де уәзірге шабуылдайды. Үйінде тек c8 пілі қалды, оның жақсы шаршылары жеткілікті.',
          },
          arrows: [
            ['c6', 'b4'],
            ['c6', 'e5'],
          ],
          squares: ['b4', 'e5'],
          also: [
            {
              san: 'Qf6',
              text: {
                en: 'Active: the queen leaves the open file and looks at the king’s side. The knight follows to c6 anyway.',
                ru: 'Активно: ферзь уходит с открытой линии и смотрит на королевский фланг. Конь всё равно потом выйдет на c6.',
                kk: 'Белсенді: уәзір ашық жолдан кетіп, патша қанатына қарайды. Ат бәрібір кейін c6 шаршысына шығады.',
              },
            },
            {
              san: 'h6',
              text: {
                en: 'Careful and useful: g5 is closed to knight and bishop. You can play it a move later as well.',
                ru: 'Осторожно и полезно: g5 закрыто и для коня, и для слона. Но это можно сделать и ходом позже.',
                kk: 'Сақ әрі пайдалы: g5 шаршысы атқа да, пілге де жабылды. Бірақ мұны бір жүріс кейін де жасауға болады.',
              },
            },
          ],
          wrong: [
            {
              san: 'Bg4',
              text: {
                en: 'Again Ng5: mate on h7 is threatened, and after g6 the queen goes to c4 and attacks f7 and your bishop together.',
                ru: 'Снова Кg5: грозит мат на h7, а после g6 ферзь идёт на c4 и нападает сразу на f7 и на вашего слона.',
                kk: 'Тағы да Кg5: h7 шаршысында мат қаупі бар, g6 жүрісінен кейін уәзір c4 шаршысына барып, f7 сарбазы мен піліңізге бірден шабуылдайды.',
              },
            },
          ],
        },
      ],
      end: {
        text: {
          en: 'The game is even, and you have two bishops in an open position. Play h6 when you have a moment, so that no knight comes to g5. The queen goes to f6 and the rooks to the e- and d-files. If White’s knight comes to b5 and takes on d6, take back with the c-pawn; the other bishop then becomes your best piece.',
          ru: 'Игра равная, а у вас два слона в открытой позиции. При первой возможности сыграйте h6, чтобы конь не пришёл на g5. Ферзя на f6, ладьи на вертикали e и d. Если белый конь через b5 возьмёт на d6, бейте пешкой c; лучшей фигурой станет второй слон.',
          kk: 'Ойын тең, ашық позицияда сізде екі піл бар. Мүмкіндік болғанда h6 ойнаңыз, сонда ат g5 шаршысына келмейді. Уәзір f6 шаршысына, туралар e мен d тік жолдарына барады. Ақ ат b5 арқылы d6 пілін алса, c сарбазымен қайтарып алыңыз; сонда екінші піл ең жақсы тасыңыз болады.',
        },
        arrows: [
          ['h7', 'h6'],
          ['d8', 'f6'],
          ['c8', 'f5'],
          ['f8', 'e8'],
        ],
      },
    },
  ],
  summary: {
    en: 'You do not defend, you hit back. Open lines, few secrets and an even game.',
    ru: 'Вы не защищаетесь, а отвечаете ударом. Открытые линии и равная игра без тайн.',
    kk: 'Қорғанбайсыз, соққыға соққымен жауап бересіз. Жолдар ашық, ойын тең, құпиясы аз.',
  },
};
