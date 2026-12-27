import type { Opening } from '../schema';

// The Pirc for Black: the bishop on g7, a king that is safe early, and a blow at the centre that
// White has built.
//
// Its lines: the quiet main line with e5 and the knight on c5; the fork trick against a bishop on
// c4; the attack with Be3 and Qd2, against which the king waits and the b-pawn runs; the three
// pawns with f4; and 3. e5, which costs White a pawn. The learner answers e4-e5 the same way
// every time: d6 takes first.
export const opening: Opening = {
  id: 'pirc-defence',
  summary: {
    en: 'White builds a big centre. You castle quickly behind the bishop on g7 and then strike at it.',
    ru: 'Белые строят большой центр, а вы быстро рокируетесь за слоном g7 и потом бьёте по этому центру.',
    kk: 'Ақтар үлкен орталық құрады, ал сіз тез рокировка жасап, кейін сол орталыққа соққы бересіз.',
  },
  idea: [
    {
      text: {
        en: 'You let White have both centre squares on purpose. Two pawns that stand so far forward have to be guarded, and your knight is already asking about e4.',
        ru: 'Вы нарочно пустили белых в центр, на d4 и e4. Но пешки, которые ушли так далеко, надо охранять, и ваш конь уже нацелился на e4.',
        kk: 'Орталықтағы екі шаршыны ақтарға әдейі бердіңіз. Алға шығып кеткен сарбаздарды күзету керек, ал атыңыз e4 сарбазын қазірдің өзінде мазалап тұр.',
      },
      arrows: [['f6', 'e4']],
      squares: ['e4', 'd4'],
    },
    {
      text: {
        en: 'The bishop goes to g7 and looks down the long diagonal at d4. Your king hides behind it: two moves, and he has castled.',
        ru: 'Слон встанет на g7 и по длинной диагонали посмотрит на d4. За ним спрячется король: ещё два хода — и рокировка сделана.',
        kk: 'Піл g7 шаршысына шығып, ұзын диагональ бойымен d4 сарбазына қарайды. Патша соның артына тығылады: екі жүрістен кейін рокировка дайын.',
      },
      arrows: [
        ['f8', 'g7'],
        ['g7', 'd4'],
        ['e8', 'g8'],
      ],
    },
    {
      text: {
        en: 'Only then comes the blow: one of these pawns attacks d4. If you never strike, White’s centre will slowly push you off the board.',
        ru: 'И только потом удар: одна из этих пешек нападает на d4. Если его не нанести, белый центр понемногу вытеснит вас с доски.',
        kk: 'Соққы содан кейін ғана беріледі: осы сарбаздардың бірі d4 сарбазына шабуыл жасайды. Соққы бермесеңіз, ақ сарбаздар сізді біртіндеп қысып тастайды.',
      },
      arrows: [
        ['e7', 'e5'],
        ['c7', 'c5'],
      ],
    },
    {
      text: {
        en: 'Before every move ask what happens if White pushes to e5 and hits the knight. The answer is nearly always the same: first take that pawn with d6.',
        ru: 'Перед каждым ходом спросите себя: а если белые пойдут e5 и нападут на коня? Ответ почти всегда один: сначала взять эту пешку пешкой d6.',
        kk: 'Әр жүріс алдында ойланыңыз: ақтар e5 жүріп, атқа шабуыл жасаса ше? Жауап көбіне біреу: алдымен сол сарбазды d6 сарбазымен алу.',
      },
      arrows: [
        ['e4', 'e5'],
        ['d6', 'e5'],
      ],
    },
  ],
  plans: {
    white: {
      text: {
        en: 'The dangerous plan: queen and bishop exchange your bishop on h6, the king goes to the queenside, and the h-pawn runs at you. The quiet one: Be2, castling, and the push to e5 when it hurts most.',
        ru: 'Опасный план: ферзь и слон меняют вашего слона через h6, король уходит на ферзевый фланг, а пешка h бежит на вас. Спокойный: Сe2, рокировка и ход e5 в самый неприятный для вас момент.',
        kk: 'Қауіпті жоспар: уәзір мен піл h6 шаршысы арқылы піліңізді айырбастайды, патша уәзір қанатына кетеді, ал h сарбазы сізге қарай жүгіреді. Тынышы: Сe2, рокировка және ең қолайсыз сәтте e5 жүрісі.',
      },
      at: { line: 'queen-d2', move: '7. f3' },
      arrows: [
        ['e3', 'h6'],
        ['h2', 'h4'],
        ['h4', 'h5'],
      ],
    },
    black: {
      text: {
        en: 'When White has castled short: lock the centre with e5, give the knight c5, and attack e4 with the f-pawn. When White castles long, leave the king where he is and run at the other king with the b-pawn.',
        ru: 'Если белые рокировались коротко: закройте центр ходом e5, поставьте коня на c5 и нападите на e4 пешкой f. Если длинно — не спешите прятать своего короля, а бегите пешкой b на чужого.',
        kk: 'Ақтар қысқа рокировка жасаса: орталықты e5 жүрісімен жауып, атты c5 шаршысына қойыңыз да, e4 сарбазына f сарбазымен шабуыл жасаңыз. Ұзын рокировка жасаса, патшаңызды жасыруға асықпай, b сарбазын ақ патшаға қарай жүгіртіңіз.',
      },
      at: { line: 'main', move: '10... Nfd7' },
      arrows: [
        ['f7', 'f5'],
        ['f5', 'e4'],
        ['d7', 'f6'],
      ],
    },
  },
  lines: [
    {
      id: 'main',
      kind: 'main',
      title: { en: 'Quiet development', ru: 'Спокойное развитие', kk: 'Тыныш өрістету' },
      about: {
        en: 'White brings out both knights, puts the bishop on e2 and castles. Nothing is attacked, so this is the best place to see your whole plan: castle, e5, a knight to c5, and the f-pawn. You will meet this set-up more often than any other.',
        ru: 'Белые выводят обоих коней, ставят слона на e2 и рокируются. Никто ни на что не нападает, и здесь лучше всего виден весь ваш план: рокировка, e5, конь на c5 и пешка f. Такую расстановку вы встретите чаще всего.',
        kk: 'Ақтар екі атын шығарып, пілін e2 шаршысына қояды да, рокировка жасайды. Ешкім шабуылдамайды, сондықтан бүкіл жоспарыңыз осы жерде жақсы көрінеді: рокировка, e5, ат c5 шаршысына, содан кейін f сарбазы. Бұл орналасу ең жиі кездеседі.',
      },
      moves: [
        {
          san: 'e4',
          text: {
            en: 'White takes the centre and lets out bishop and queen. Remember one thing: nobody guards this pawn yet. That is where your first attack will go.',
            ru: 'Белые заняли центр и выпустили слона с ферзём. Запомните одно: эту пешку пока никто не защищает. Туда и придётся ваше первое нападение.',
            kk: 'Ақтар орталықты алып, піл мен уәзірге жол ашты. Бір нәрсені есте сақтаңыз: бұл сарбазды әзірге ешкім қорғамайды. Алғашқы шабуылыңыз соған бағытталады.',
          },
          arrows: [['e4', 'd5']],
          squares: ['e4'],
        },
        {
          san: 'd6',
          lead: {
            en: 'Which small pawn move keeps White’s pawn from coming to e5 and lets a bishop out as well?',
            ru: 'Какой скромный ход пешкой не пустит белую пешку на e5 и заодно выпустит слона?',
            kk: 'Сарбаздың қай шағын жүрісі ақ сарбазды e5 шаршысына жібермей, әрі пілге жол ашады?',
          },
          text: {
            en: 'The pawn guards e5, so your knight can come to f6 and will not be kicked for free. The price is the bishop on f8, which is shut in now. It will get another door.',
            ru: 'Пешка держит e5, и коня на f6 уже не прогонят даром. Цена — слон f8: ему теперь закрыта дорога. Ничего, откроем другую.',
            kk: 'Сарбаз e5 шаршысын бақылайды, сондықтан f6 шаршысына шыққан атыңызды тегін қуа алмайды. Есесіне f8 пілінің жолы жабылды. Оған басқа есік ашамыз.',
          },
          arrows: [
            ['d6', 'e5'],
            ['c8', 'g4'],
          ],
          also: [
            {
              san: 'e5',
              text: {
                en: 'The most direct answer: Black takes an equal share of the centre. That is the open game, another opening of this section. In the Pirc you wait and strike later.',
                ru: 'Самый прямой ответ: чёрные берут равную долю центра. Это открытый дебют, он у нас разобран отдельно. В защите Пирца вы ждёте и бьёте позже.',
                kk: 'Ең тура жауап: қаралар орталықтан тең үлес алады. Бұл — ашық дебют, ол бөлек қаралады. Пирц қорғанысында күтіп тұрып, кейінірек соққы бересіз.',
              },
            },
            {
              san: 'c6',
              text: {
                en: 'Then d5 follows: that is the Caro-Kann, a sound defence with its own plans. This opening keeps the pawn at d6 and lets White come forward.',
                ru: 'Дальше последует d5: это защита Каро — Канн, надёжная и со своими планами. Здесь же пешка стоит на d6, а белых пускают вперёд.',
                kk: 'Содан кейін d5 жүріледі: бұл — Каро — Канн қорғанысы, сенімді, жоспары басқа. Ал мұнда сарбаз d6 шаршысында тұрып, ақтарды алға шығарады.',
              },
            },
          ],
        },
        {
          san: 'd4',
          text: {
            en: 'The second pawn joins the first, and White has the whole centre. It looks frightening and is not: a big centre needs many helpers, and White has none out yet.',
            ru: 'К первой пешке встала вторая, и весь центр белый. Выглядит грозно, но пугаться нечего: большому центру нужно много помощников, а у белых пока никто не вышел.',
            kk: 'Бірінші сарбаздың қасына екіншісі тұрды, орталық түгел ақтардікі. Қорқынышты көрінеді, бірақ үлкен орталыққа көп көмекші керек, ал ақтардың әлі бірде-бір тасы шыққан жоқ.',
          },
          squares: ['d4', 'e4'],
        },
        {
          san: 'Nf6',
          lead: {
            en: 'The pawn on e4 has no guard. Bring out a piece that attacks it.',
            ru: 'Пешка e4 без защиты. Выведите фигуру, которая на неё нападёт.',
            kk: 'e4 сарбазы қорғаусыз. Соған шабуыл жасайтын тасты шығарыңыз.',
          },
          text: {
            en: 'Now White must spend a move on e4. The most natural defence is a knight on c3, and that knight blocks the c-pawn: it will not be able to hold d4 later.',
            ru: 'Теперь белым нужен ход на защиту e4. Естественнее всего конь на c3, но там он загородит пешку c, и она уже не поддержит d4.',
            kk: 'Енді ақтар e4 сарбазын қорғауға жүріс жұмсайды. Ең табиғи жауап — атты c3 шаршысына шығару, бірақ ол c сарбазының жолын жауып, d4 сарбазын қолдауға кедергі болады.',
          },
          arrows: [['f6', 'e4']],
          squares: ['e4'],
          also: [
            {
              san: 'g6',
              text: {
                en: 'The same set-up in another order, and it usually comes to the same position. With the knight first, White has to think about e4 at once and has less choice.',
                ru: 'Та же расстановка в другом порядке, и позиция обычно выходит та же. Но если начать с коня, белым сразу надо думать об e4, и выбора у них меньше.',
                kk: 'Дәл сол орналасу, тек реті басқа, көбіне сол позиция шығады. Бірақ аттан бастасаңыз, ақтар бірден e4 сарбазын ойлауға мәжбүр, таңдауы да азаяды.',
              },
            },
            {
              san: 'e5',
              text: {
                en: 'Playable, but White may exchange pawns and then queens on d8. Your king has to take back and can no longer castle, and the game becomes dry.',
                ru: 'Играть можно, но белые разменяют пешки, а потом ферзей на d8. Королю придётся брать, рокировки уже не будет, и партия станет сухой.',
                kk: 'Ойнауға болады, бірақ ақтар сарбаздарды, сосын d8 шаршысында уәзірлерді айырбастайды. Патшаңыз қайтарып алып, рокировкадан айырылады, ойын да қызықсыз болады.',
              },
            },
          ],
        },
        {
          san: 'Nc3',
          text: {
            en: 'The knight guards e4 and looks at d5. But the pawn on c2 is stuck behind it: from now on only pieces can protect d4. You will play on that.',
            ru: 'Конь защитил e4 и смотрит на d5. Зато пешка c2 застряла позади него: теперь d4 смогут прикрывать только фигуры. На этом вы и сыграете.',
            kk: 'Ат e4 сарбазын қорғап, d5 шаршысына қарап тұр. Бірақ c2 сарбазы соның артында қалып қойды: енді d4 сарбазын тек басқа тастар қорғай алады. Сіз осыны пайдаланасыз.',
          },
          arrows: [
            ['c3', 'e4'],
            ['c3', 'd5'],
          ],
          squares: ['c2'],
        },
        {
          san: 'g6',
          lead: {
            en: 'Your own pawn on d6 has shut in the bishop from f8. Make it another way out.',
            ru: 'Слона f8 закрыла ваша же пешка d6. Сделайте ему другой выход.',
            kk: 'f8 пілінің жолын өз d6 сарбазыңыз жауып тұр. Оған басқа жол ашыңыз.',
          },
          text: {
            en: 'This is the Pirc. From g7 the bishop will see d4 through half the board and cover your king. On e7, behind its own pawn, it would see nothing.',
            ru: 'Это и есть защита Пирца — Уфимцева. С g7 слон увидит d4 через полдоски и прикроет короля. На e7, за своей пешкой, он не видел бы ничего.',
            kk: 'Пирц — Уфимцев қорғанысы деген осы. Піл g7 шаршысынан жарты тақта арқылы d4 сарбазын көреді және патшаны қорғайды. e7 шаршысында ол ештеңе көрмес еді.',
          },
          arrows: [
            ['f8', 'g7'],
            ['g7', 'd4'],
          ],
          also: [
            {
              san: 'e5',
              text: {
                en: 'A good move, only another opening: the Philidor. The bishop then goes to e7, and the position is tighter and calmer. Here it is meant to see the whole diagonal.',
                ru: 'Хороший ход, но это уже защита Филидора: слон пойдёт на e7, а позиция будет теснее и спокойнее. Здесь мы хотим открыть ему всю диагональ.',
                kk: 'Жақсы жүріс, бірақ бұл — Филидор қорғанысы: піл e7 шаршысына барады, позиция тар әрі тыныш болады. Ал мұнда біз оған бүкіл диагональды ашқымыз келеді.',
              },
            },
          ],
          wrong: [
            {
              san: 'Bg4',
              text: {
                en: 'There is no knight on f3 to pin. The pawn goes to f3, drives the bishop away, and White’s e4 is stronger than before.',
                ru: 'Связывать на f3 пока некого. Пешка пойдёт на f3, прогонит слона, и e4 станет только крепче.',
                kk: 'f3 шаршысында байлайтын ат әлі жоқ. Ақтар f3 жүріп, пілді қуады, ал e4 сарбазы бұрынғыдан да мықты болады.',
              },
            },
          ],
        },
        {
          san: 'Nf3',
          text: {
            en: 'White’s favourite move here. The knight protects d4 and helps the e-pawn to go to e5. It also steps in front of the f-pawn, so the sharp f4 is off for now.',
            ru: 'Любимый ход белых. Конь защищает d4 и помогает пешке пойти на e5. Заодно он встал перед пешкой f, так что острого f4 пока не будет.',
            kk: 'Ақтардың ең сүйікті жүрісі. Ат d4 сарбазын қорғайды және e5 жүрісіне көмектеседі. Әрі ол f сарбазының алдында тұр, сондықтан өткір f4 жүрісі әзірге болмайды.',
          },
          arrows: [
            ['f3', 'd4'],
            ['f3', 'e5'],
          ],
        },
        {
          san: 'Bg7',
          lead: {
            en: 'The door you made with the g-pawn is open. Use it: after that you may castle.',
            ru: 'Пешка g открыла дверь. Пройдите в неё — и можно рокироваться.',
            kk: 'g сарбазы ашқан есік дайын. Содан өтіңіз, одан кейін рокировка жасауға болады.',
          },
          text: {
            en: 'The bishop stands behind its knight like an archer behind a wall: the moment the knight steps aside, d4 is attacked. And nothing is left between your king and the rook.',
            ru: 'Слон стоит за конём, как лучник за стеной: стоит коню отойти — и d4 под обстрелом. А между королём и ладьёй больше никого.',
            kk: 'Піл аттың артында қорған артындағы садақшыдай тұр: ат шетке шықса болды, d4 сарбазы шабуыл астында қалады. Патша мен тураның арасы да босады.',
          },
          arrows: [
            ['g7', 'd4'],
            ['e8', 'g8'],
          ],
          wrong: [
            {
              san: 'Bg4',
              text: {
                en: 'Too early: h3, and you have to give the bishop for the knight. The white queen lands well on f3, while your king is two moves away from safety.',
                ru: 'Рано: последует h3, и слона придётся отдать за коня. Белый ферзь удобно встанет на f3, а вашему королю до рокировки ещё два хода.',
                kk: 'Ерте: h3 жүрісінен кейін пілді атқа беруге тура келеді. Ақ уәзір f3 шаршысына ыңғайлы шығады, ал патшаңызға рокировкаға дейін әлі екі жүріс бар.',
              },
            },
          ],
        },
        {
          san: 'Be2',
          text: {
            en: 'A modest square. From here the bishop takes the sting out of Bg4, but it does not look at f7 and does not hurry you. You have time for your own plan.',
            ru: 'Скромное место. Отсюда слон обезвреживает ход Сg4, но на f7 не смотрит и вас не торопит. Время на свой план у вас есть.',
            kk: 'Қарапайым орын. Піл осыдан Сg4 жүрісінің күшін азайтады, бірақ f7 сарбазына қарамайды, сізді де асықтырмайды. Өз жоспарыңызға уақыт бар.',
          },
          arrows: [['e1', 'g1']],
          squares: ['e2'],
        },
        {
          san: 'O-O',
          lead: {
            en: 'You are going to open the centre soon. What has to be done before that?',
            ru: 'Скоро вы вскроете центр. Что нужно успеть до этого?',
            kk: 'Жақында орталықты ашасыз. Оған дейін не істеп үлгеру керек?',
          },
          text: {
            en: 'The king is behind three pawns and a bishop. Strike in the centre first, and the open file in front of him would be White’s to use.',
            ru: 'Король за тремя пешками и слоном. Если ударить в центре раньше, открытая вертикаль перед ним досталась бы белым.',
            kk: 'Патша үш сарбаз бен пілдің артында. Орталыққа одан бұрын соққы берсеңіз, оның алдындағы ашық тік жолды ақтар пайдаланар еді.',
          },
          squares: ['g8', 'g7'],
          also: [
            {
              san: 'Bg4',
              text: {
                en: 'Sensible now: the bishop helps against d4 by pinning the knight, though from e2 White has already loosened the pin. Castling is needed anyway, so it goes first.',
                ru: 'Слон держит коня, защитника d4, хотя с e2 белые связку уже ослабили. Рокировка всё равно нужна, поэтому она раньше.',
                kk: 'Піл d4 сарбазын қорғап тұрған атты ұстайды, бірақ e2 пілі байламды әлсіретіп қойған. Рокировка бәрібір керек, сондықтан ол бірінші.',
              },
            },
          ],
          wrong: [
            {
              san: 'Nxe4',
              text: {
                en: 'You know this trick with a white bishop on c4: d5 then forks it. On e2 there is nothing to fork. The knight takes back, and you have a pawn for a whole piece.',
                ru: 'Этот приём работает, когда белый слон на c4: ход d5 даёт вилку. На e2 вилки нет. Конь просто возьмёт, и у вас пешка за целую фигуру.',
                kk: 'Бұл тәсіл ақ піл c4 шаршысында тұрғанда ғана жүреді: d5 жүрісі шанышқы болады. Ал e2 шаршысында шанышқы жоқ. Ат қайтарып алады, сізде тас орнына бір сарбаз ғана қалады.',
              },
            },
          ],
        },
        {
          san: 'O-O',
          text: {
            en: 'White is safe as well. But look at e4: the knight on c3 is still its only guard, and White has spent the move on something else.',
            ru: 'Белые тоже в безопасности. Но взгляните на e4: её по-прежнему держит один конь c3, а ход белые потратили на другое.',
            kk: 'Ақтар да қауіпсіз. Бірақ e4 сарбазына қараңыз: оны бұрынғыдай жалғыз c3 шаршысындағы ат қорғап тұр, ал жүріс басқа нәрсеге жұмсалды.',
          },
          squares: ['g1', 'e4'],
        },
        {
          san: 'e5',
          lead: {
            en: 'The king is safe: time for the blow. Which pawn can hit d4 and is supported from behind?',
            ru: 'Король в безопасности — пора бить. Какая пешка нападёт на d4 и сама будет под защитой?',
            kk: 'Патша қауіпсіз, соққы беретін уақыт келді. Қай сарбаз d4 сарбазына шабуыл жасап, өзі қорғалған болады?',
          },
          text: {
            en: 'The blow falls. Do not fear for the pawn: if White exchanges on e5, then queens on d8, and takes e5 with the knight, yours takes on e4, and the bishop on g7 sees e5. But a white bishop on d3 instead of e2 guards e4: then play Nc6 first and e5 after it.',
            ru: 'Вот и удар. За пешку не бойтесь: если белые разменяют на e5, потом ферзей на d8 и возьмут e5 конём, ваш конь возьмёт на e4, а слон g7 смотрит на e5. Но стоит белый слон на d3, а не на e2, — он держит e4. Тогда сначала Кc6 и только потом e5.',
            kk: 'Соққы берілді. Сарбаз үшін қорықпаңыз: ақтар e5 пен d8 шаршыларында айырбастап, e5 сарбазын атпен алса, атыңыз e4 сарбазын алады, ал g7 пілі e5 шаршысына қарап тұр. Бірақ ақ піл e2 емес, d3 шаршысында тұрса, e4 қорғалған. Онда алдымен Кc6, содан кейін ғана e5.',
          },
          arrows: [
            ['e5', 'd4'],
            ['g7', 'e5'],
            ['f6', 'e4'],
          ],
          also: [
            {
              san: 'Nc6',
              text: {
                en: 'Also attacks d4 and invites the pawn to d5, when the knight jumps to e5. A good way to play. Here the pawn strikes first, and the knight will find a better road.',
                ru: 'Тоже нападение на d4: если пешка пойдёт на d5, конь прыгнет на e5. Играть так хорошо. Здесь сначала бьёт пешка, а у коня будет дорога получше.',
                kk: 'Бұл да d4 сарбазына шабуыл: сарбаз d5 жүрсе, ат e5 шаршысына секіреді. Жақсы жол. Мұнда алдымен сарбаз соққы береді, ал атқа бұдан жақсы жол табылады.',
              },
            },
            {
              san: 'Bg4',
              text: {
                en: 'It ties the knight that guards d4. Many play this way and follow with Nc6 and e5. This line strikes at once and keeps the bishop for later.',
                ru: 'Слон сковал коня, защитника d4. Многие так и играют, а потом Кc6 и e5. В этом варианте удар идёт сразу, а слон пока ждёт.',
                kk: 'Піл d4 сарбазын қорғайтын атты ұстап қалды. Көбі солай ойнап, кейін Кc6 мен e5 жүреді. Бұл нұсқада соққы бірден беріледі, ал піл күте тұрады.',
              },
            },
          ],
        },
        {
          san: 'd5',
          text: {
            en: 'White steps past you and shuts the centre. Your bishop is walled in for a while, but the black king has nothing to fear now, and both sides will play on the wings.',
            ru: 'Белые прошли мимо и закрыли центр. Ваш слон на время замурован, зато королю теперь ничего не грозит, а играть обе стороны будут на флангах.',
            kk: 'Ақтар жаныңыздан өтіп, орталықты жауып тастады. Піліңіз біраз уақытқа қамалды, есесіне патшаңызға қауіп жоқ, енді екі жақ та қанаттарда ойнайды.',
          },
          arrows: [
            ['d5', 'c6'],
            ['d5', 'e6'],
          ],
        },
        {
          san: 'a5',
          lead: {
            en: 'There is a wonderful square for your knight on c5. Which pawn move stops White from chasing it away with b4?',
            ru: 'Для вашего коня есть чудесное поле c5. Какой ход пешкой не даст белым прогнать его ходом b4?',
            kk: 'Атыңызға тамаша орын бар: c5 шаршысы. Сарбаздың қай жүрісі ақтарға оны b4 арқылы қуып жіберуге мүмкіндік бермейді?',
          },
          text: {
            en: 'First the square is made safe, then the knight moves in. The other way round, b4 would throw it out at once, and White would win space with every step.',
            ru: 'Сначала поле делают безопасным, потом туда въезжает конь. В обратном порядке ход b4 тут же выгнал бы его, и белые с каждым шагом занимали бы доску.',
            kk: 'Алдымен шаршы қауіпсіз болады, содан кейін ат сонда барады. Керісінше істесеңіз, b4 жүрісі оны бірден қуар еді де, ақтар әр жүрісімен кеңістік алар еді.',
          },
          arrows: [
            ['a5', 'b4'],
            ['b8', 'a6'],
            ['a6', 'c5'],
          ],
          also: [
            {
              san: 'Nbd7',
              text: {
                en: 'This knight heads for c5 too, and the move is fully good. The line only makes sure of the square first, so that you do not have to calculate b4 every time.',
                ru: 'Этот конь тоже идёт на c5, и ход вполне хорош. Просто здесь сначала закрепляют поле, чтобы не считать каждый раз b4.',
                kk: 'Бұл ат та c5 шаршысына бет алды, жүріс әбден жақсы. Мұнда тек алдымен сол шаршыны бекітеміз, сонда b4 жүрісін үнемі есептеп отырмайсыз.',
              },
            },
          ],
        },
        {
          san: 'h3',
          text: {
            en: 'White takes g4 away from your bishop and your knight. Useful, but slow: it does nothing against your plan on the other side.',
            ru: 'Белые отняли поле g4 у вашего слона и коня. Полезно, но небыстро: вашему плану на другом фланге это не мешает.',
            kk: 'Ақтар g4 шаршысын піліңіз бен атыңыздан тартып алды. Пайдалы, бірақ баяу: басқа қанаттағы жоспарыңызға бұл кедергі емес.',
          },
          arrows: [['h3', 'g4']],
          squares: ['g4'],
        },
        {
          san: 'Na6',
          lead: {
            en: 'The last knight sets out for c5. Which road leaves the bishop on c8 its view?',
            ru: 'Последний конь отправляется на c5. Какая дорога не закроет обзор слону c8?',
            kk: 'Соңғы ат c5 шаршысына бет алады. Қай жол c8 пілінің көзін жаппайды?',
          },
          text: {
            en: 'A knight on the edge is usually bad, but this one is only passing through. On d7 it would stand in the way of the bishop, which now looks all the way to h3.',
            ru: 'Конь на краю обычно плох, но этот здесь проездом. На d7 он встал бы на пути слона, а так слон видит всё до самого h3.',
            kk: 'Шеттегі ат әдетте нашар, бірақ бұл — өтіп бара жатқан ат. d7 шаршысында ол пілдің жолын жабар еді, ал қазір піл h3 шаршысына дейін көріп тұр.',
          },
          arrows: [
            ['a6', 'c5'],
            ['c8', 'h3'],
          ],
          also: [
            {
              san: 'Nbd7',
              text: {
                en: 'It reaches c5 as well and looks more natural. The difference is small: here it blocks the bishop on c8 for a move or two.',
                ru: 'И отсюда можно попасть на c5, да и выглядит естественнее. Разница мала: ход-другой конь загораживает слона c8.',
                kk: 'Бұдан да c5 шаршысына жетуге болады, әрі табиғирақ көрінеді. Айырмасы аз: ат бірер жүріске c8 пілінің жолын жабады.',
              },
            },
          ],
        },
        {
          san: 'Be3',
          text: {
            en: 'The bishop aims at c5 and offers to exchange whatever lands there. Let it: White would give a good bishop for a knight.',
            ru: 'Слон целится в c5 и готов меняться на всё, что туда придёт. Пусть: белые отдадут хорошего слона за коня.',
            kk: 'Піл c5 шаршысын көздеп, сонда келген тасты айырбастауға дайын. Мейлі: ақтар атқа жақсы пілін береді.',
          },
          arrows: [['e3', 'c5']],
        },
        {
          san: 'Nc5',
          lead: {
            en: 'Only one white piece guards e4, and one of yours attacks it. Add a second.',
            ru: 'На e4 нападает одна ваша фигура, и защищает её одна белая. Добавьте вторую.',
            kk: 'e4 сарбазына бір тасыңыз шабуыл жасап тұр, оны бір ақ тас қорғайды. Екіншісін қосыңыз.',
          },
          text: {
            en: 'Two knights hit e4, one guards it: White has to answer. If the bishop takes on c5, your d-pawn takes back, holds d4, and you keep two bishops against one.',
            ru: 'Два коня бьют на e4, защищает один: белые обязаны ответить. Если слон возьмёт на c5, вы возьмёте пешкой d: она держит d4, а у вас остаются два слона против одного.',
            kk: 'Екі ат e4 сарбазын көздейді, қорғайтын біреу: ақтар жауап беруге мәжбүр. Піл c5 шаршысында алса, d сарбазымен қайтарып аласыз: ол d4 шаршысын ұстайды, ал сізде бір пілге қарсы екі піл қалады.',
          },
          arrows: [
            ['c5', 'e4'],
            ['f6', 'e4'],
          ],
          squares: ['e4'],
          wrong: [
            {
              san: 'Nb4',
              text: {
                en: 'It looks active, but a3 sends the knight back to a6. You lose two moves, and the pawn on a3 helps White to play b4.',
                ru: 'Выглядит бойко, но ход a3 отправит коня обратно на a6. Вы теряете два хода, а пешка a3 ещё и поможет белым сыграть b4.',
                kk: 'Белсенді көрінеді, бірақ a3 жүрісі атты a6 шаршысына қайтарады. Екі жүріс жоғалады, ал a3 сарбазы ақтарға b4 жүруге көмектеседі.',
              },
            },
          ],
        },
        {
          san: 'Nd2',
          text: {
            en: 'The knight protects e4 and wants to go to c4, from where it would look at your pawns on d6 and a5. But it has left the kingside, and that is where you play.',
            ru: 'Конь защитил e4 и хочет на c4, чтобы смотреть на пешки d6 и a5. Но с королевского фланга он ушёл, а играть вы будете именно там.',
            kk: 'Ат e4 сарбазын қорғап, c4 шаршысына барғысы келеді: сонда d6 мен a5 сарбаздарына қарайды. Бірақ ол патша қанатынан кетті, ал сіз дәл сонда ойнайсыз.',
          },
          arrows: [
            ['d2', 'e4'],
            ['d2', 'c4'],
          ],
        },
        {
          san: 'Nfd7',
          lead: {
            en: 'The f-pawn would like to attack e4, but something stands on its road. Clear the way without losing touch with c5.',
            ru: 'Пешка f хочет напасть на e4, но дорога занята. Освободите её и не теряйте связи с c5.',
            kk: 'f сарбазы e4 сарбазына шабуыл жасағысы келеді, бірақ жолы бос емес. c5 шаршысын назардан шығармай, жолды босатыңыз.',
          },
          text: {
            en: 'The road for f5 is open, and the knight backs up its friend: if White takes on c5 now, a piece can take back. Without this step the f-pawn would sit at home, and White would play alone.',
            ru: 'Дорога для f5 свободна, и конь поддержал товарища: если возьмут на c5, можно взять и фигурой. Без этого хода пешка f сидела бы дома, а играли бы одни белые.',
            kk: 'f5 жүрісіне жол ашық, ат серігін де қолдады: c5 шаршысында алса, енді атпен де қайтарып алуға болады. Бұл жүріссіз f сарбазы орнында отырар еді де, тек ақтар ойнар еді.',
          },
          arrows: [
            ['f7', 'f5'],
            ['d7', 'c5'],
          ],
          also: [
            {
              san: 'Ne8',
              text: {
                en: 'The same thought: the f-pawn is free. On e8 the knight guards d6 instead of c5. Both moves are good; choose one and remember it.',
                ru: 'Та же мысль: пешка f свободна. С e8 конь охраняет d6, а не c5. Оба хода хороши; выберите один и запомните.',
                kk: 'Дәл сол ой: f сарбазы босады. e8 шаршысынан ат c5 емес, d6 шаршысын қорғайды. Екеуі де жақсы, біреуін таңдап, есте сақтаңыз.',
              },
            },
          ],
          wrong: [
            {
              san: 'Nfxe4',
              text: {
                en: 'Count: two of your knights attack e4, and two white knights guard it. After all the exchanges you have given two knights for one and a pawn.',
                ru: 'Посчитайте: на e4 нападают два ваших коня, а защищают два белых. После всех разменов вы отдали двух коней за одного и пешку.',
                kk: 'Санаңыз: e4 сарбазына екі атыңыз шабуыл жасайды, оны екі ақ ат қорғайды. Барлық айырбастан кейін бір ат пен бір сарбазға екі атыңызды бересіз.',
              },
            },
            {
              san: 'Nh5',
              text: {
                en: 'With the white knight gone from f3 the bishop on e2 sees h5. It takes, your g-pawn takes back, and the queen picks up the next pawn next to your king.',
                ru: 'Конь ушёл с f3, и слон e2 увидел h5. Он возьмёт, вы возьмёте пешкой g, а ферзь заберёт и её — прямо возле вашего короля.',
                kk: 'Ат f3 шаршысынан кетті, енді e2 пілі h5 шаршысын көреді. Ол алады, сіз g сарбазымен аласыз, ал уәзір оны да патшаңыздың дәл қасында алып қояды.',
              },
            },
          ],
        },
      ],
      end: {
        text: {
          en: 'Next comes f5. If White takes, take back with the g-pawn: two pawns stand side by side on e5 and f5, and the next step, f4, hits the bishop. White has more room on the queenside and will play a3 and b4 there. You are nearer to the king, so do not wait.',
          ru: 'Дальше — f5. Если белые возьмут, берите пешкой g: на e5 и f5 встанут рядом две пешки, и следующий ход f4 ударит по слону. У белых больше места на ферзевом фланге, там они готовят a3 и b4. Зато вы ближе к королю, так что не медлите.',
          kk: 'Келесі жүріс — f5. Ақтар алса, g сарбазымен қайтарыңыз: e5 пен f5 шаршыларында екі сарбаз қатар тұрады, ал келесі f4 жүрісі пілге соққы береді. Уәзір қанатында ақтардың орны кең, олар сонда a3 пен b4 дайындайды. Есесіне сіз патшаға жақынсыз, кідірмеңіз.',
        },
        arrows: [
          ['f7', 'f5'],
          ['f5', 'e4'],
        ],
        squares: ['e5', 'd6'],
      },
    },
    {
      id: 'bishop-d3',
      kind: 'line',
      title: {
        en: 'The bishop on d3: first Nc6',
        ru: 'Слон на d3: сначала Кc6',
        kk: 'Піл d3 шаршысында: алдымен Кc6',
      },
      about: {
        en: 'White puts the bishop on d3, where it guards e4, and not on e2. It looks like the main line, and there lies the catch: e5 at once now loses a pawn. One move of the knight puts that right. After it your plan is the old one: e5, a knight to d7, and the f-pawn.',
        ru: 'Белые ставят слона не на e2, а на d3, где он защищает e4. Похоже на главный вариант, и в этом подвох: сразу e5 теперь теряет пешку. Один ход конём всё исправляет, а дальше план прежний: e5, конь на d7 и пешка f.',
        kk: 'Ақтар пілді e2 емес, d3 шаршысына қояды, ол e4 сарбазын қорғайды. Негізгі нұсқаға ұқсайды, айласы да сонда: бірден e5 жүрсеңіз, сарбаздан айырыласыз. Аттың бір жүрісі бәрін түзетеді, содан кейін жоспар бұрынғыдай: e5, ат d7 шаршысына және f сарбазы.',
      },
      from: { line: 'main', move: '4... Bg7' },
      moves: [
        {
          san: 'Bd3',
          text: {
            en: 'The bishop stands behind e4, so your knight on f6 has nothing to take there for the moment. But look at d4: the bishop now stands between that pawn and the queen.',
            ru: 'Слон встал за пешкой e4, и вашему коню f6 там пока нечего взять. Но взгляните на d4: слон загородил эту пешку от ферзя.',
            kk: 'Піл e4 сарбазының артына тұрды, f6 шаршысындағы атыңызға онда әзірге алатын ештеңе жоқ. Бірақ d4 сарбазына қараңыз: піл оны уәзірден бөліп тұр.',
          },
          arrows: [['d3', 'e4']],
          squares: ['d4'],
        },
        {
          san: 'O-O',
          lead: {
            en: 'Nothing is attacked yet. Which move will you need in every line of this opening?',
            ru: 'Пока ничего не атаковано. Какой ход нужен вам в любом варианте этого дебюта?',
            kk: 'Әзірге ештеңеге шабуыл жоқ. Бұл дебюттің кез келген нұсқасында қай жүріс керек?',
          },
          text: {
            en: 'The king is out of the centre before it opens. From d3 the bishop aims at h7, but the pawn on e4 stands in its way, and the one on g6 covers h7 as well.',
            ru: 'Король ушёл из центра раньше, чем тот вскроется. Слон с d3 смотрит в сторону h7, но на пути стоит его же пешка e4, да и ваша g6 прикрывает это поле.',
            kk: 'Орталық ашылмай тұрып, патша одан кетті. Піл d3 шаршысынан h7 жаққа қарайды, бірақ жолында өзінің e4 сарбазы тұр, әрі g6 сарбазыңыз ол шаршыны жабады.',
          },
          arrows: [['d3', 'h7']],
          squares: ['g8', 'g6'],
          wrong: [
            {
              san: 'e5',
              text: {
                en: 'Too early: White takes on e5, you take back, and the knight takes once more. On e4 there is nothing to win back, for the bishop on d3 guards it.',
                ru: 'Рано: белые берут на e5, вы — в ответ, и тогда берёт ещё конь. Отыграться на e4 нечем: её стережёт слон d3.',
                kk: 'Ерте: ақтар e5 шаршысында алады, сіз қайтарасыз, сосын ат тағы алады. e4 шаршысында қайтарып ала алмайсыз: оны d3 пілі күзетіп тұр.',
              },
            },
          ],
        },
        {
          san: 'O-O',
          text: {
            en: 'The same picture as in the main line, with one difference: the bishop is on d3. Before you play e5 out of habit, count who guards that square.',
            ru: 'Та же картина, что в главном варианте, с одним отличием: слон на d3. Прежде чем по привычке ходить e5, посчитайте, кто держит это поле.',
            kk: 'Негізгі нұсқадағыдай көрініс, бір ғана айырмасы бар: піл d3 шаршысында. Әдетпен e5 жүрмес бұрын, ол шаршыны кім ұстап тұрғанын санаңыз.',
          },
          squares: ['d3', 'e5'],
        },
        {
          san: 'Nc6',
          lead: {
            en: 'e5 needs one more helper first. Which piece can give it and attack d4 at the same time?',
            ru: 'Для хода e5 нужен ещё один помощник. Какая фигура поможет и заодно нападёт на d4?',
            kk: 'e5 жүрісіне тағы бір көмекші керек. Қай тас көмектесіп, әрі d4 сарбазына шабуыл жасайды?',
          },
          text: {
            en: 'The knight supports e5 and attacks d4, which the bishop on d3 has cut off from the queen. If the pawn goes to d5 at once, jump to b4 or e5: either way you ask the bishop on d3 to leave.',
            ru: 'Конь поддержал e5 и напал на d4, а её слон d3 отрезал от ферзя. Если пешка сразу пойдёт на d5, прыгайте на b4 или e5: и оттуда, и оттуда конь нападает на слона d3.',
            kk: 'Ат e5 жүрісін қолдап, d4 сарбазына шабуыл жасады, ал оны d3 пілі уәзірден бөліп тұр. Сарбаз бірден d5 жүрсе, b4 не e5 шаршысына секіріңіз: екеуінен де ат d3 піліне шабуыл жасайды.',
          },
          arrows: [
            ['c6', 'd4'],
            ['c6', 'e5'],
          ],
          squares: ['e5'],
          also: [
            {
              san: 'Bg4',
              text: {
                en: 'The bishop ties the knight that guards d4 and e5, and Nc6 with e5 will follow. This line sends the knight out first and keeps both bishops.',
                ru: 'Слон сковал коня, который держит d4 и e5, а следом пойдут Кc6 и e5. Здесь первым выходит конь, и оба слона остаются у вас.',
                kk: 'Піл d4 пен e5 шаршыларын ұстап тұрған атты байлады, артынан Кc6 мен e5 келеді. Мұнда алдымен ат шығады, екі піл де сізде қалады.',
              },
            },
          ],
          wrong: [
            {
              san: 'e5',
              text: {
                en: 'This is what the bishop on d3 waits for. White takes on e5, you take back, the knight takes again, and your knight finds nothing on e4: the bishop guards it. A pawn is gone.',
                ru: 'Этого слон на d3 и ждёт. Белые берут на e5, вы берёте, потом берёт конь, а вашему коню на e4 взять нельзя: её держит слон. Пешки нет.',
                kk: 'd3 пілі дәл осыны күтіп тұр. Ақтар e5 шаршысында алады, сіз қайтарасыз, сосын ат алады, ал атыңыз e4 сарбазын ала алмайды: оны піл қорғайды. Бір сарбаз кетті.',
              },
            },
          ],
        },
        {
          san: 'h3',
          text: {
            en: 'White does not want your bishop on g4, where it would tie the knight that holds d4. A sensible move, but it costs time, and you are ready.',
            ru: 'Белые не пускают вашего слона на g4: оттуда он сковал бы коня, который держит d4. Ход разумный, но на него ушло время, а у вас всё готово.',
            kk: 'Ақтар піліңізді g4 шаршысына жібермейді: одан ол d4 сарбазын қорғайтын атты байлар еді. Орынды жүріс, бірақ уақыт кетті, ал сізде бәрі дайын.',
          },
          arrows: [['h3', 'g4']],
          squares: ['g4', 'd4'],
        },
        {
          san: 'e5',
          lead: {
            en: 'Everything is prepared. Strike in the centre.',
            ru: 'Всё готово. Бейте в центре.',
            kk: 'Бәрі дайын. Орталыққа соққы беріңіз.',
          },
          text: {
            en: 'Now the blow works: knight and bishop both support the pawn. If White takes on e5, take back with the pawn, and nothing is lost. If White leaves it, you take on d4.',
            ru: 'Теперь удар проходит: пешку поддерживают и конь, и слон g7. Возьмут на e5 — берите пешкой, и ничего не потеряно. Не возьмут — вы сами возьмёте на d4.',
            kk: 'Енді соққы өтеді: сарбазды ат та, g7 пілі де қолдайды. e5 шаршысында алса, сарбазбен қайтарыңыз, ештеңе жоғалмайды. Алмаса, d4 сарбазын өзіңіз аласыз.',
          },
          arrows: [
            ['e5', 'd4'],
            ['c6', 'e5'],
            ['g7', 'e5'],
          ],
          also: [
            {
              san: 'Nb4',
              text: {
                en: 'The knight goes after the bishop on d3 and will take it or drive it off. That is playable, but White’s centre stays whole. The blow at d4 is what all the moves before were for.',
                ru: 'Конь идёт за слоном d3: возьмёт его или прогонит. Играть можно, но белый центр останется цел, а ведь все прежние ходы готовили удар по d4.',
                kk: 'Ат d3 пілінің соңына түседі: алады не қуып жібереді. Ойнауға болады, бірақ ақтардың орталығы бүтін қалады, ал алдыңғы жүрістердің бәрі d4 сарбазына соққы дайындаған еді.',
              },
            },
          ],
        },
        {
          san: 'd5',
          text: {
            en: 'White closes the centre and drives the knight away. Now look at the bishop on d3: its own pawns on e4 and d5 leave it little to do.',
            ru: 'Белые закрыли центр и прогнали коня. А теперь взгляните на слона d3: собственные пешки e4 и d5 почти ничего ему не оставили.',
            kk: 'Ақтар орталықты жауып, атты қуды. Енді d3 піліне қараңыз: өзінің e4 пен d5 сарбаздары оған көп жұмыс қалдырмады.',
          },
          arrows: [['d5', 'c6']],
          squares: ['d3', 'e4'],
        },
        {
          san: 'Ne7',
          lead: {
            en: 'The knight has to go. Where will it help on the kingside, where you want to play?',
            ru: 'Коню пора уходить. Где он пригодится на королевском фланге, на котором вы будете играть?',
            kk: 'Ат кетуі керек. Ойнайтын жағыңызда, патша қанатында, ол қай жерде пайдалы болады?',
          },
          text: {
            en: 'From here the knight supports f5 and can go on to g6. On b8 it would have to start again from the beginning, far away from the place where things will happen.',
            ru: 'Отсюда конь поддержит ход f5 и сможет перейти на g6. На b8 ему пришлось бы начинать сначала, вдали от места, где всё решится.',
            kk: 'Бұл жерден ат f5 жүрісін қолдайды және g6 шаршысына бара алады. b8 шаршысында бәрін басынан бастар еді, әрі шешуші жерден алыс қалар еді.',
          },
          arrows: [
            ['e7', 'f5'],
            ['e7', 'g6'],
          ],
          squares: ['f5'],
          also: [
            {
              san: 'Nd4',
              text: {
                en: 'A bold jump into the centre. White should not hurry to take: a pawn on d4 would open the diagonal of your bishop. But the knight needs watching there; on e7 it is simpler.',
                ru: 'Смелый прыжок в центр: если белые возьмут, на d4 встанет пешка и откроет дорогу слону g7. Но за этим конём придётся следить, а с e7 проще.',
                kk: 'Орталыққа батыл секіріс: ақтар алса, d4 шаршысына сарбаз тұрып, g7 піліне жол ашады. Бірақ ол атты қадағалап отыру керек, ал e7 шаршысында оңайырақ.',
              },
            },
          ],
        },
        {
          san: 'Re1',
          text: {
            en: 'The rook backs up e4. But with the centre closed nothing will open on this file soon, and White has shown no plan yet. You have one.',
            ru: 'Ладья подкрепила e4. Но центр закрыт, и линия e откроется не скоро. Плана белые пока не показали, а у вас он есть.',
            kk: 'Тура e4 сарбазын бекітті. Бірақ орталық жабық, e тік жолы жақын арада ашылмайды. Ақтар әлі жоспарын көрсеткен жоқ, ал сізде жоспар бар.',
          },
          arrows: [['e1', 'e4']],
        },
        {
          san: 'Nd7',
          lead: {
            en: 'The same plan as in the main line: one of your pawns wants to run, and a piece stands before it.',
            ru: 'План тот же, что в главном варианте: одна пешка рвётся вперёд, а перед ней стоит фигура.',
            kk: 'Жоспар негізгі нұсқадағыдай: бір сарбаз алға ұмтылады, ал алдында тас тұр.',
          },
          text: {
            en: 'The f-pawn is free. From here the knight can also go to c5 and attack the bishop on d3, or come back to f6 once the pawn has passed.',
            ru: 'Пешка f свободна. Отсюда конь может пойти и на c5, где нападёт на слона d3, или вернуться на f6, когда пешка пройдёт.',
            kk: 'f сарбазы босады. Бұдан ат c5 шаршысына барып, d3 піліне шабуыл жасай алады немесе сарбаз өткеннен кейін f6 шаршысына қайтады.',
          },
          arrows: [
            ['f7', 'f5'],
            ['d7', 'c5'],
          ],
          also: [
            {
              san: 'a5',
              text: {
                en: 'It secures c5 for a knight, as in the main line. It is only a little slower: White has no pieces on the queenside yet, so you can begin on the other wing.',
                ru: 'Закрепляет поле c5 за конём, как в главном варианте. Только чуть медленнее: на ферзевом фланге белые ещё не начали, и можно сразу играть на другом.',
                kk: 'Негізгі нұсқадағыдай c5 шаршысын атқа бекітеді. Тек сәл баяу: уәзір қанатында ақтар әлі бастаған жоқ, сондықтан бірден екінші қанатта ойнауға болады.',
              },
            },
          ],
        },
        {
          san: 'Be3',
          text: {
            en: 'A natural square for the bishop, and a dangerous one: a black pawn on f4 would attack it there. Remember that before you choose your next move.',
            ru: 'Естественное поле для слона, но опасное: чёрная пешка на f4 нападёт на него. Вспомните об этом, прежде чем выбирать ход.',
            kk: 'Пілге табиғи шаршы, бірақ қауіпті: f4 шаршысына шыққан қара сарбаз оған шабуыл жасайды. Жүріс таңдамас бұрын осыны еске алыңыз.',
          },
          squares: ['e3', 'f4'],
        },
        {
          san: 'f5',
          lead: {
            en: 'The road is free, and a white bishop stands two steps ahead. Off you go.',
            ru: 'Дорога свободна, а белый слон стоит в двух шагах впереди. Вперёд.',
            kk: 'Жол ашық, ал ақ піл екі қадам алда тұр. Алға.',
          },
          text: {
            en: 'The pawn attacks e4 and threatens to go on to f4. If the white queen steps to d2 without thinking, she takes the bishop’s last way back, and f4 wins it.',
            ru: 'Пешка бьёт на e4 и грозит пойти на f4. Если белый ферзь не подумав встанет на d2, он отнимет у слона последнюю дорогу назад, и ход f4 его выиграет.',
            kk: 'Сарбаз e4 сарбазына соққы беріп, f4 шаршысына шығамын деп қорқытады. Ақ уәзір ойланбай d2 шаршысына тұрса, пілдің шегінетін соңғы жолын жабады да, f4 жүрісі пілді ұтады.',
          },
          arrows: [
            ['f5', 'e4'],
            ['f5', 'f4'],
          ],
          squares: ['e3'],
        },
      ],
      end: {
        text: {
          en: 'If White takes on f5, take back with the g-pawn. Then two threats hang in the air: f4 against the bishop on e3, and e4, a fork of the bishop on d3 and the knight on f3. If White leaves f5 alone, play f4 and bring the pieces after it: a knight to g6, the g-pawn forward.',
          ru: 'Возьмут на f5 — берите пешкой g. Тогда в воздухе две угрозы: f4 против слона e3 и e4 — вилка слону d3 и коню f3. Не возьмут — играйте f4 и ведите следом фигуры: коня на g6, пешку g вперёд.',
          kk: 'f5 шаршысында алса, g сарбазымен қайтарыңыз. Сонда екі қауіп туады: e3 піліне қарсы f4 және e4 — d3 пілі мен f3 шаршысындағы атқа шанышқы. Алмаса, f4 жүріп, артынан тастарды жеткізіңіз: ат g6 шаршысына, g сарбазы алға.',
        },
        arrows: [
          ['g6', 'f5'],
          ['f5', 'f4'],
          ['e5', 'e4'],
        ],
        squares: ['d3', 'f3'],
      },
    },
    {
      id: 'fork-trick',
      kind: 'trap',
      title: {
        en: 'The fork that punishes Bc4',
        ru: 'Вилка против слона c4',
        kk: 'c4 піліне қарсы шанышқы',
      },
      about: {
        en: 'Many players put the bishop on c4 in every game and look at f7. Against your set-up that has a drawback: a black pawn on d5 would hit the bishop. Castle first, let White castle, and then take on e4.',
        ru: 'Многие в каждой партии ставят слона на c4 и смотрят на f7. Против вашей расстановки у этого есть изъян: чёрная пешка с d5 бьёт слона. Рокируйтесь, дайте рокироваться белым — и берите на e4.',
        kk: 'Көп ойыншы әр партияда пілін c4 шаршысына қойып, f7 сарбазын көздейді. Сіздің орналасуыңызға қарсы оның кемшілігі бар: d5 шаршысындағы қара сарбаз пілге соққы береді. Рокировка жасаңыз, ақтар да жасасын, содан кейін e4 сарбазын алыңыз.',
      },
      from: { line: 'main', move: '4... Bg7' },
      moves: [
        {
          san: 'Bc4',
          text: {
            en: 'The bishop dreams of f7 and of a knight on g5. But it stands on a square that your d-pawn can reach in one step, and that will decide this line.',
            ru: 'Слон мечтает об f7 и о коне на g5. Но стоит он там, куда одним шагом достаёт ваша пешка d, и это решит весь вариант.',
            kk: 'Піл f7 сарбазын және g5 шаршысына шығатын атты армандайды. Бірақ ол d сарбазыңыздың бір жүрісі жететін жерде тұр, бүкіл нұсқаны осы шешеді.',
          },
          arrows: [['c4', 'f7']],
          squares: ['c4'],
        },
        {
          san: 'O-O',
          lead: {
            en: 'A bishop looks at f7, and only the king guards it. One move brings him to safety and adds a defender.',
            ru: 'Слон смотрит на f7, а защищает её один король. Есть ход, который и короля спрячет, и защитника добавит.',
            kk: 'Піл f7 сарбазына қарап тұр, оны жалғыз патша қорғайды. Бір жүріс патшаны да жасырады, қорғаушы да қосады.',
          },
          text: {
            en: 'The rook has joined the king in guarding f7, so a knight on g5 frightens nobody. You are also ready for the trick, which works much better with the king away from e8.',
            ru: 'Ладья вместе с королём стережёт f7, и конь на g5 уже никого не пугает. К тому же вы готовы к фокусу: он куда лучше, когда короля нет на e8.',
            kk: 'Тура патшамен бірге f7 сарбазын күзетеді, g5 шаршысындағы аттан енді қорықпайсыз. Оған қоса айлаға да дайынсыз: патша e8 шаршысынан кеткенде ол әлдеқайда жақсы жүреді.',
          },
          arrows: [['f8', 'f7']],
          squares: ['f7'],
          also: [
            {
              san: 'Nxe4',
              text: {
                en: 'The right idea one move early: White first takes f7 with check, your king has to take back and cannot castle any more. Castle, and the same blow costs you nothing.',
                ru: 'Верная мысль, но на ход раньше: белые сначала возьмут на f7 с шахом, король возьмёт и рокироваться уже не сможет. После рокировки тот же удар ничего вам не стоит.',
                kk: 'Ой дұрыс, бірақ бір жүріс ерте: ақтар алдымен f7 сарбазын шахпен алады, патша қайтарып алып, рокировкадан айырылады. Рокировкадан кейін сол соққы сізге тегін түседі.',
              },
            },
          ],
          wrong: [
            {
              san: 'Bg4',
              text: {
                en: 'White pushes e5. Your knight is attacked, and if you take with d6, the bishop takes f7 with check, and castling is gone for good.',
                ru: 'Белые пойдут e5. Конь под боем, а если взять пешкой d6, слон берёт на f7 с шахом, и рокировка пропала.',
                kk: 'Ақтар e5 жүреді. Ат шабуыл астында, ал d6 сарбазымен алсаңыз, піл f7 сарбазын шахпен алады да, рокировка мүмкіндігі жоғалады.',
              },
            },
          ],
        },
        {
          san: 'O-O',
          text: {
            en: 'White castles without thinking, and that is the moment. The pawn on e4 hangs on one knight, and that knight can be drawn to a square beside the bishop.',
            ru: 'Белые рокируются не задумываясь — вот и момент. Пешка e4 держится на одном коне, а этого коня можно заманить поближе к слону.',
            kk: 'Ақтар ойланбай рокировка жасады, дәл сәті осы. e4 сарбазын бір-ақ ат қорғайды, ал ол атты пілдің қасына алдап тартуға болады.',
          },
          arrows: [['c3', 'e4']],
          squares: ['e4'],
        },
        {
          san: 'Nxe4',
          lead: {
            en: 'Give something for one move, and get it back with a pawn that attacks two pieces at once.',
            ru: 'Отдайте кое-что на один ход — и верните пешкой, которая нападёт сразу на две фигуры.',
            kk: 'Бірдеңені бір жүріске беріп, екі тасқа қатар шабуыл жасайтын сарбазбен қайтарып алыңыз.',
          },
          text: {
            en: 'You lend a knight for one move. When the other knight takes it, your pawn steps to d5 and attacks knight and bishop. If White first takes on f7, your rook takes back, material is equal, and you have both bishops.',
            ru: 'Вы одалживаете коня на один ход. Когда его возьмут конём, пешка шагнёт на d5 и нападёт на коня и слона. Если белые сначала возьмут на f7, берите ладьёй: материал равный, а у вас два слона.',
            kk: 'Атты бір жүріске қарызға бересіз. Оны екінші ат алғанда, сарбазыңыз d5 шаршысына шығып, ат пен пілге қатар шабуыл жасайды. Ақтар алдымен f7 сарбазын алса, турамен алыңыз: материал тең, ал сізде екі піл бар.',
          },
          arrows: [
            ['c3', 'e4'],
            ['d6', 'd5'],
            ['d5', 'c4'],
          ],
          also: [
            {
              san: 'Bg4',
              text: {
                en: 'Quiet and good. But the chance to break up White’s centre for nothing is on the board now, and after h3 or Bb3 it is gone.',
                ru: 'Спокойно и хорошо. Но возможность даром разрушить белый центр есть именно сейчас, а после h3 или Сb3 её уже не будет.',
                kk: 'Тыныш әрі жақсы. Бірақ ақ орталықты тегін бұзу мүмкіндігі дәл қазір бар, h3 не Сb3 жүрісінен кейін ол жоғалады.',
              },
            },
          ],
          wrong: [
            {
              san: 'e5',
              text: {
                en: 'Against a bishop on e2 this was right. Here White exchanges pawns and queens and takes on e5 with the knight, and that knight and the bishop hit f7 together.',
                ru: 'Против слона на e2 это было верно. Здесь белые разменяют пешки и ферзей, возьмут на e5 конём, и вдвоём со слоном он ударит по f7.',
                kk: 'Піл e2 шаршысында тұрғанда бұл дұрыс еді. Мұнда ақтар сарбаздар мен уәзірлерді айырбастап, e5 сарбазын атпен алады да, ол пілмен бірге f7 сарбазына соққы береді.',
              },
            },
          ],
        },
        {
          san: 'Nxe4',
          text: {
            en: 'White takes the knight and is a piece up, for exactly one move. Look at the two white pieces: there is one square between them on the d-file.',
            ru: 'Белые взяли коня, и у них лишняя фигура — ровно на один ход. Взгляните на две белые фигуры: между ними одно поле на вертикали d.',
            kk: 'Ақтар атты алды, бір тасы артық, бірақ тек бір жүріске. Екі ақ тасқа қараңыз: олардың арасында d тік жолында бір ғана шаршы бар.',
          },
          squares: ['e4', 'c4'],
        },
        {
          san: 'd5',
          lead: {
            en: 'A pawn that attacks two pieces at once is worth a knight. Where does it go?',
            ru: 'Пешка, которая нападает на две фигуры сразу, стоит коня. Куда ей пойти?',
            kk: 'Екі тасқа бірден шабуыл жасаған сарбаз бір атқа тұрады. Ол қайда жүреді?',
          },
          text: {
            en: 'The fork: knight and bishop, and White can save only one. The queen on d8 guards the pawn, so taking it with the bishop just returns the piece another way.',
            ru: 'Вилка: конь и слон, спасти можно только одного. Пешку держит ферзь d8, так что взятие слоном лишь вернёт вам фигуру другим способом.',
            kk: 'Шанышқы: ат пен піл, ақтар біреуін ғана құтқарады. Сарбазды d8 уәзірі қорғап тұр, сондықтан оны пілмен алса да, тасты басқа жолмен қайтарасыз.',
          },
          arrows: [
            ['d5', 'e4'],
            ['d5', 'c4'],
          ],
        },
        {
          san: 'Bd3',
          text: {
            en: 'The best way: the bishop gets out of the pawn’s reach and stands ready to take back on e4. White keeps everything in order, but the proud pawn from e4 is gone.',
            ru: 'Лучшее: слон ушёл из-под боя и готов взять назад на e4. У белых всё в порядке, но гордой пешки e4 больше нет.',
            kk: 'Ең дұрысы: піл шабуылдан кетіп, e4 шаршысында қайтарып алуға дайын тұр. Ақтардың бәрі орнында, бірақ e4 шаршысындағы мықты сарбазы жоқ.',
          },
          arrows: [['d3', 'e4']],
        },
        {
          san: 'dxe4',
          lead: {
            en: 'Collect what you lent before White can move it away.',
            ru: 'Заберите то, что одолжили, пока белые это не увели.',
            kk: 'Қарызға бергеніңізді ақтар алып кеткенше қайтарып алыңыз.',
          },
          text: {
            en: 'White takes back in a moment, and the accounts are settled: a knight and a pawn each. But of the two white pawns in the centre one is left, and your queen looks at it down the d-file.',
            ru: 'Сейчас белые возьмут назад, и счёт закрыт: по коню и по пешке с каждой стороны. Но из двух белых пешек в центре осталась одна, и по вертикали d на неё смотрит ваш ферзь.',
            kk: 'Қазір ақтар қайтарып алады да, есеп жабылады: екі жақ та бір ат пен бір сарбаздан айырылады. Бірақ орталықтағы екі ақ сарбаздың біреуі ғана қалды, оған d тік жолымен уәзіріңіз қарап тұр.',
          },
          arrows: [['e4', 'd3']],
        },
        {
          san: 'Bxe4',
          text: {
            en: 'The bishop takes back and now looks at b7. That is a small threat to remember: the bishop on c8 is tied to the pawn for the moment.',
            ru: 'Слон взял назад и теперь смотрит на b7. Небольшая угроза, но помните о ней: слон c8 пока привязан к этой пешке.',
            kk: 'Піл қайтарып алып, енді b7 сарбазына қарап тұр. Кішкентай қауіп, бірақ ұмытпаңыз: c8 пілі әзірге сол сарбазға байлаулы.',
          },
          arrows: [['e4', 'b7']],
          squares: ['b7'],
        },
        {
          san: 'Nd7',
          lead: {
            en: 'Bring out a piece, but not the bishop that guards b7, and leave the c-pawn free: it has work to do.',
            ru: 'Выведите фигуру, но не слона, который держит b7, и не загораживайте пешку c: у неё есть дело.',
            kk: 'Тас шығарыңыз, бірақ b7 сарбазын қорғап тұрған пілді емес. c сарбазының жолын да жаппаңыз: оның ісі бар.',
          },
          text: {
            en: 'The knight can go to f6 and bother the bishop on e4, and it supports c5, your next blow. White has nothing special to show for the lost centre.',
            ru: 'Конь может пойти на f6 и потревожить слона e4, а заодно поддерживает c5, ваш следующий удар. Взамен потерянного центра у белых ничего особенного нет.',
            kk: 'Ат f6 шаршысына барып, e4 пілін мазалай алады, әрі келесі соққыңыз — c5 жүрісін қолдайды. Жоғалтқан орталығының орнына ақтар ерекше ештеңе алған жоқ.',
          },
          arrows: [
            ['d7', 'f6'],
            ['c7', 'c5'],
          ],
          also: [
            {
              san: 'c5',
              text: {
                en: 'Straight away is fine too: if White takes, the knight comes to d7 and hunts the pawn. The line develops first and gives nothing even for a moment.',
                ru: 'Можно и сразу: если белые возьмут, конь с d7 будет охотиться за пешкой. В этом варианте сначала развиваются и ничего не отдают даже на время.',
                kk: 'Бірден де болады: ақтар алса, ат d7 шаршысынан сол сарбазды аулайды. Бұл нұсқада алдымен тас шығарамыз, уақытша болса да ештеңе бермейміз.',
              },
            },
          ],
          wrong: [
            {
              san: 'Nc6',
              text: {
                en: 'The bishop takes the knight, and your pawns on the c-file stand one behind the other. The pawn that should attack d4 is spoilt.',
                ru: 'Слон возьмёт коня, и пешки на вертикали c встанут одна за другой. А ведь одна из них должна была напасть на d4.',
                kk: 'Піл атты алады, c тік жолындағы сарбаздарыңыз бірінің артында бірі қалады. Ал d4 сарбазына шабуыл жасайтын дәл солар еді.',
              },
            },
            {
              san: 'Bg4',
              text: {
                en: 'The bishop leaves b7 alone: the white one takes the pawn and then attacks the rook in the corner, which has nowhere to go.',
                ru: 'Слон бросил b7: белый возьмёт пешку и нападёт на ладью в углу, а уйти ей некуда.',
                kk: 'Піл b7 сарбазын тастап кетті: ақ піл сарбазды алып, бұрыштағы тураға шабуыл жасайды, ал оның кететін жері жоқ.',
              },
            },
          ],
        },
        {
          san: 'c3',
          text: {
            en: 'White props up the last centre pawn. A solid move, and also a sign: from now on White defends in the centre and you attack.',
            ru: 'Белые подпёрли последнюю центральную пешку. Ход солидный и показательный: теперь в центре защищаются они, а нападаете вы.',
            kk: 'Ақтар орталықтағы соңғы сарбазын тіреп қойды. Сенімді жүріс, әрі бір нәрсені көрсетеді: енді орталықта олар қорғанады, сіз шабуылдайсыз.',
          },
          arrows: [['c3', 'd4']],
          squares: ['d4'],
        },
        {
          san: 'c5',
          lead: {
            en: 'One white pawn is left in the centre, and your bishop already looks at it. Bring a pawn against it.',
            ru: 'В центре осталась одна белая пешка, и ваш слон на неё уже смотрит. Нападите на неё ещё и пешкой.',
            kk: 'Орталықта бір ақ сарбаз қалды, піліңіз оған қарап тұр. Енді оған сарбазбен де шабуыл жасаңыз.',
          },
          text: {
            en: 'Bishop and pawn hit d4 together. Whatever White does, the long diagonal opens for your bishop. If you let the pawn stand there in peace, White would soon have the freer game again.',
            ru: 'Слон и пешка вдвоём бьют на d4. Что бы ни ответили белые, длинная диагональ откроется для вашего слона. Оставьте пешку в покое — и белым скоро снова станет вольготно.',
            kk: 'Піл мен сарбаз d4 сарбазына бірге шабуыл жасайды. Ақтар не істесе де, ұзын диагональ піліңізге ашылады. Ол сарбазды тыныш қалдырсаңыз, ақтардың ойыны қайтадан еркін болады.',
          },
          arrows: [
            ['c5', 'd4'],
            ['g7', 'd4'],
          ],
          squares: ['d4'],
          also: [
            {
              san: 'e5',
              text: {
                en: 'The other pawn does the same job: it attacks d4 and opens lines. Both are good; from c5 you exchange it for a pawn from the side.',
                ru: 'Другая пешка делает ту же работу: бьёт на d4 и открывает линии. Хорошо и так, и так; с c5 вы меняете боковую пешку на центральную.',
                kk: 'Екінші сарбаз да сол істі атқарады: d4 сарбазына соққы беріп, жол ашады. Екеуі де жақсы, бірақ c5 арқылы шеткі сарбазды орталықтағы сарбазға айырбастайсыз.',
              },
            },
            {
              san: 'Nf6',
              text: {
                en: 'The bishop on e4 has to declare itself. After that c5 comes anyway, so you may choose the order.',
                ru: 'Слону e4 придётся определиться. А ход c5 всё равно последует, так что порядок можно выбрать.',
                kk: 'e4 пілі орнын таңдауға мәжбүр. Содан кейін c5 бәрібір жүріледі, ретін өзіңіз таңдай аласыз.',
              },
            },
          ],
          wrong: [
            {
              san: 'f5',
              text: {
                en: 'The bishop gives a check from d5, and the knight jumps to g5. Your f-pawn has opened the very diagonal it was guarding.',
                ru: 'Слон даст шах с d5, а конь прыгнет на g5. Пешка f сама открыла диагональ, которую прикрывала.',
                kk: 'Піл d5 шаршысынан шах береді, ат g5 шаршысына секіреді. f сарбазы өзі жауып тұрған диагональды өзі ашып берді.',
              },
            },
          ],
        },
      ],
      end: {
        text: {
          en: 'The game is level, and White’s big centre is gone: that is all you wanted. Take on d4 when it suits you, put the queen on c7 and the knight on f6 or c5, where it bothers the bishop. If White takes on c5, your knight takes back and comes into play for nothing.',
          ru: 'Позиция равная, а большого белого центра больше нет — этого вы и добивались. Берите на d4, когда удобно, ставьте ферзя на c7, коня на f6 или c5: там он тревожит слона. Если белые сами возьмут на c5, конь возьмёт в ответ и выйдет даром.',
          kk: 'Позиция тең, ал ақтардың үлкен орталығы жоқ: көздегеніңіз де осы еді. Ыңғайлы кезде d4 шаршысында алыңыз, уәзірді c7, атты f6 не c5 шаршысына қойыңыз: сонда ол пілді мазалайды. Ақтар c5 сарбазын алса, атыңыз қайтарып алып, ойынға тегін қосылады.',
        },
        arrows: [
          ['c5', 'd4'],
          ['d7', 'f6'],
          ['d8', 'c7'],
          ['g7', 'd4'],
        ],
      },
    },
    {
      id: 'queen-d2',
      kind: 'line',
      title: {
        en: 'The attack with Be3 and Qd2',
        ru: 'Атака Сe3 и Фd2',
        kk: 'Сe3 пен Фd2 шабуылы',
      },
      about: {
        en: 'Queen and bishop line up towards h6, White castles long and wants to open the h-file. The same comes after Bg5 or f3. The answer: do not hurry to castle. While your king stays in the middle, White has nothing to aim at, and your b-pawn is faster.',
        ru: 'Ферзь и слон выстраиваются на h6, белые рокируются длинно и хотят вскрыть вертикаль h. То же бывает после Сg5 или f3. Ответ: не спешите с рокировкой. Пока король в центре, целиться не в кого, а ваша пешка b быстрее.',
        kk: 'Уәзір мен піл h6 шаршысына қарай сапқа тұрады, ақтар ұзын рокировка жасап, h тік жолын ашпақ. Сg5 не f3 жүрісінен кейін де солай болады. Жауабы: рокировкаға асықпаңыз. Патшаңыз ортада тұрғанда көздейтін ештеңе жоқ, ал b сарбазыңыз жылдамырақ.',
      },
      from: { line: 'main', move: '3... g6' },
      moves: [
        {
          san: 'Be3',
          text: {
            en: 'The bishop protects d4 and points at h6. When the queen steps behind it, the two will want to exchange your best defender.',
            ru: 'Слон защищает d4 и показывает на h6. Когда за ним встанет ферзь, вдвоём они захотят разменять вашего лучшего защитника.',
            kk: 'Піл d4 сарбазын қорғайды және h6 шаршысын көздейді. Артына уәзір тұрса, екеуі ең жақсы қорғаушыңызды айырбастамақ болады.',
          },
          arrows: [
            ['e3', 'h6'],
            ['d1', 'd2'],
          ],
        },
        {
          san: 'Bg7',
          lead: {
            en: 'White would like to exchange a certain bishop. Bring it out all the same: it is still your best piece.',
            ru: 'Белые мечтают разменять одного вашего слона. Всё равно выводите его: это по-прежнему ваша лучшая фигура.',
            kk: 'Ақтар бір піліңізді айырбастауды ойлап жүр. Соған қарамай оны шығарыңыз: ол бәрібір ең жақсы тасыңыз.',
          },
          text: {
            en: 'Let White spend moves on the exchange: until then the bishop holds the dark squares and looks at d4. Leave it on f8, and it guards h6 but does nothing else.',
            ru: 'Пусть белые тратят ходы на размен: до тех пор слон держит чёрные поля и смотрит на d4. На f8 он стерёг бы h6 — и только.',
            kk: 'Айырбасқа жүрісті ақтар жұмсасын: оған дейін піл қара шаршыларды ұстап, d4 сарбазына қарап тұрады. f8 шаршысында ол тек h6 шаршысын күзетер еді.',
          },
          arrows: [['g7', 'd4']],
          also: [
            {
              san: 'c6',
              text: {
                en: 'Clever as well: White loses a move if the bishop goes to h6 while yours is still on f8. The two orders often lead to the same position.',
                ru: 'Тоже хитро: пока ваш слон на f8, белые на размене через h6 теряют ход. Часто оба порядка ведут к одной позиции.',
                kk: 'Бұл да айлалы: піліңіз f8 шаршысында тұрғанда, h6 арқылы айырбаста ақтар бір жүріс жоғалтады. Екі реттілік те көбіне бір позицияға апарады.',
              },
            },
            {
              san: 'Ng4',
              text: {
                en: 'It bothers the bishop, which goes to g5; then h3 sends the knight home. Playable, but you have moved it twice and gained little.',
                ru: 'Конь тревожит слона, тот уйдёт на g5, а ход h3 отправит коня домой. Играть можно, но два хода потрачены, а выиграно мало.',
                kk: 'Ат пілді мазалайды, ол g5 шаршысына кетеді, ал h3 жүрісі атты үйіне қайтарады. Болады, бірақ екі жүріс кетіп, пайдасы аз.',
              },
            },
          ],
        },
        {
          san: 'Qd2',
          text: {
            en: 'Now it is plain: bishop to h6, king to c1, pawn to h5. Everything points at g8, where White expects your king to be.',
            ru: 'Теперь всё ясно: слон на h6, король на c1, пешка на h5. Всё это нацелено на g8, где белые ждут вашего короля.',
            kk: 'Енді бәрі айқын: піл h6, патша c1, сарбаз h5 шаршысына. Барлығы g8 шаршысына бағытталған: ақтар патшаңызды сонда күтіп отыр.',
          },
          arrows: [
            ['d2', 'h6'],
            ['e1', 'c1'],
          ],
        },
        {
          san: 'c6',
          lead: {
            en: 'Do not show White where your king will live. Prepare the advance of another pawn instead.',
            ru: 'Не показывайте белым, где будет жить ваш король. Лучше подготовьте поход другой пешки.',
            kk: 'Патшаңыз қай жерде тұратынын ақтарға көрсетпеңіз. Оның орнына басқа сарбаздың шабуылын дайындаңыз.',
          },
          text: {
            en: 'A small move with a point: b5 comes next, against the side where White is about to castle. And d5 is closed to the white knight. Your king waits, and White’s guns have no target.',
            ru: 'Маленький ход со смыслом: дальше b5 — туда, где белые собираются рокироваться. И поле d5 для белого коня закрыто. Король ждёт, и целиться белым не в кого.',
            kk: 'Мәні бар шағын жүріс: келесіде b5 — ақтар рокировка жасамақ болған жаққа қарай. d5 шаршысы да ақ атқа жабылды. Патшаңыз күтіп тұр, ақтардың көздейтін нысанасы жоқ.',
          },
          arrows: [
            ['b7', 'b5'],
            ['c6', 'd5'],
          ],
          also: [
            {
              san: 'O-O',
              text: {
                en: 'Quite playable, and many do it. But then White’s whole plan fits: Bh6, h4, h5. You would have to know exactly when to strike back.',
                ru: 'Так вполне можно, и многие рокируются. Но тогда план белых ложится как влитой: Сh6, h4, h5. Надо точно знать, когда бить в ответ.',
                kk: 'Әбден болады, көбі солай ойнайды. Бірақ онда ақтардың жоспары дәл келеді: Сh6, h4, h5. Қашан қарсы соққы беруді дәл білу керек.',
              },
            },
          ],
        },
        {
          san: 'O-O-O',
          text: {
            en: 'The white king has chosen his side, and the board is clear now: your pawns a, b and c are standing right in front of him.',
            ru: 'Белый король выбрал сторону, и на доске стало ясно: прямо напротив него стоят ваши пешки a, b и c.',
            kk: 'Ақ патша жағын таңдады, енді бәрі белгілі: оның дәл қарсысында a, b, c сарбаздарыңыз тұр.',
          },
          squares: ['c1'],
        },
        {
          san: 'b5',
          lead: {
            en: 'You know where the white king lives now. Which pawn starts running at him?',
            ru: 'Теперь известно, где живёт белый король. Какая пешка побежит на него первой?',
            kk: 'Ақ патшаның тұрағы енді белгілі. Оған қарай алдымен қай сарбаз жүгіреді?',
          },
          text: {
            en: 'The threat is b4: the knight on c3 has to leave, and it is the one that guards e4. You attack with a pawn while White still has to bring one up. That is why the king could wait.',
            ru: 'Грозит b4: коню c3 придётся уйти, а он один держит e4. Вы уже атакуете пешкой, а белым свою ещё вести и вести. Вот почему король мог подождать.',
            kk: 'Қауіп — b4: c3 шаршысындағы ат кетуге мәжбүр болады, ал e4 сарбазын қорғап тұрған сол. Сіз шабуылды бастадыңыз, ал ақ сарбаз әлі жолда. Патшаның күте алғаны да сондықтан.',
          },
          arrows: [
            ['b5', 'b4'],
            ['b4', 'c3'],
          ],
          wrong: [
            {
              san: 'O-O',
              text: {
                en: 'Now of all times? The white pawns run at g8, and your own attack is a move behind. In this race one move is everything.',
                ru: 'Именно теперь? Белые пешки побегут на g8, а ваша атака отстанет на ход. В такой гонке один ход решает всё.',
                kk: 'Дәл қазір ме? Ақ сарбаздар g8 шаршысына қарай жүгіреді, ал шабуылыңыз бір жүріске кешігеді. Мұндай жарыста бір жүріс бәрін шешеді.',
              },
            },
            {
              san: 'd5',
              text: {
                en: 'White answers e5. The knight has to leave f6, the centre is shut, and White can attack in peace. With the pawn on d6 that push would open lines for you.',
                ru: 'Белые ответят e5. Конь уйдёт с f6, центр закроется, и белые будут атаковать спокойно. Пока пешка на d6, такой ход открывал бы линии вам.',
                kk: 'Ақтар e5 деп жауап береді. Ат f6 шаршысынан кетеді, орталық жабылады, ақтар алаңсыз шабуылдайды. Сарбаз d6 шаршысында тұрса, ол жүріс жолды сізге ашар еді.',
              },
            },
          ],
        },
        {
          san: 'f3',
          text: {
            en: 'White gives e4 a second guard in good time and prepares g4. But the move costs time, and time is what this race is about.',
            ru: 'Белые заранее дают e4 второго защитника и готовят g4. Но это потраченный ход, а вся гонка идёт именно за ходы.',
            kk: 'Ақтар e4 сарбазына алдын ала екінші қорғаушы қойып, g4 жүрісін дайындайды. Бірақ бұған жүріс кетті, ал бұл жарыста ең қымбаты — сол.',
          },
          arrows: [
            ['f3', 'e4'],
            ['g2', 'g4'],
          ],
        },
        {
          san: 'Nbd7',
          lead: {
            en: 'A pawn alone does not win a race. One of your pieces has not moved: which one helps on that side?',
            ru: 'Одна пешка гонку не выиграет. Какая фигура ещё не ходила и поможет на этом фланге?',
            kk: 'Жалғыз сарбаз жарыста жеңбейді. Қай тасыңыз әлі жүрген жоқ, әрі сол қанатта көмектеседі?',
          },
          text: {
            en: 'The knight supports c5 and can go on to b6. It also stands behind the one on f6: if White pushes e5, that knight has someone to take back.',
            ru: 'Конь поддерживает c5 и может пойти дальше на b6. А ещё он прикрыл своего собрата на f6: на e5 теперь не так страшно.',
            kk: 'Ат c5 жүрісін қолдайды және әрі қарай b6 шаршысына бара алады. Ол f6 шаршысындағы серігін де қорғады: енді e5 жүрісі онша қорқынышты емес.',
          },
          arrows: [
            ['d7', 'b6'],
            ['c6', 'c5'],
          ],
          also: [
            {
              san: 'Qa5',
              text: {
                en: 'The queen looks at a2 and at the knight on c3. She will go there soon anyway; first the knight comes out, so that c5 has a helper.',
                ru: 'Ферзь смотрит на a2 и на коня c3. Скоро он туда и пойдёт, а сначала выходит конь, чтобы у c5 был помощник.',
                kk: 'Уәзір a2 сарбазына және c3 шаршысындағы атқа қарайды. Ол жақында сонда бәрібір барады, бірақ c5 жүрісіне көмекші болсын деп алдымен ат шығады.',
              },
            },
          ],
          wrong: [
            {
              san: 'O-O',
              text: {
                en: 'The queen stands ready, the pawns g and h are free to run: this is the castle White has been waiting for. Your king is safer on e8.',
                ru: 'Ферзь наготове, пешки g и h свободны: этой рокировки белые и ждали. На e8 вашему королю спокойнее.',
                kk: 'Ақ уәзір дайын тұр, g мен h сарбаздарының жолы ашық: ақтар дәл осы рокировканы күткен. Патшаңызға e8 шаршысы қауіпсіздеу.',
              },
            },
          ],
        },
        {
          san: 'Bh6',
          text: {
            en: 'White carries out the plan and attacks your bishop. Only one thing is missing: behind it there is no king.',
            ru: 'Белые исполняют план и нападают на слона. Не хватает одного: короля за ним нет.',
            kk: 'Ақтар жоспарын орындап, піліңізге шабуыл жасады. Бір-ақ нәрсе жетпейді: оның артында патша жоқ.',
          },
          arrows: [['h6', 'g7']],
        },
        {
          san: 'Bxh6',
          lead: {
            en: 'Your bishop is attacked, and nothing guards it while the king is on e8. Exchange, and see where the white queen lands.',
            ru: 'Слон под боем, и, пока король на e8, его никто не защищает. Меняйтесь и посмотрите, куда попадёт белый ферзь.',
            kk: 'Піліңіз шабуыл астында, патша e8 шаршысында тұрғанда оны ешкім қорғамайды. Айырбастап, ақ уәзірдің қайда баратынын көріңіз.',
          },
          text: {
            en: 'The queen has to take back and ends up on h6, far from her own king and with nobody to attack. Let White take on g7 instead, and your rook in the corner is next.',
            ru: 'Ферзю придётся взять, и он окажется на h6: далеко от своего короля, а атаковать там некого. Дайте белым самим взять на g7 — и следующей под боем будет ладья в углу.',
            kk: 'Уәзір қайтарып алуға мәжбүр, сөйтіп h6 шаршысына түседі: өз патшасынан алыс, ал онда шабуылдайтын ештеңе жоқ. Ақтар g7 шаршысында бірінші алса, кезек бұрыштағы тураңызға келер еді.',
          },
          arrows: [['d2', 'h6']],
          wrong: [
            {
              san: 'b4',
              text: {
                en: 'The counter-attack comes too late: the white bishop takes on g7 and looks at your rook and your knight at once.',
                ru: 'Контратака опоздала: белый слон возьмёт на g7 и посмотрит сразу на ладью и на коня.',
                kk: 'Қарсы шабуыл кешікті: ақ піл g7 шаршысында алып, тураңызға да, атыңызға да бірден қарайды.',
              },
            },
            {
              san: 'O-O',
              text: {
                en: 'You castle straight into the attack. White has the open road h4 and h5, and the queen is already pointing at your king.',
                ru: 'Вы рокируетесь прямо под атаку. У белых готовая дорога h4 и h5, а ферзь уже нацелен на вашего короля.',
                kk: 'Шабуылдың дәл астына рокировка жасайсыз. Ақтарда h4, h5 жолы дайын, уәзір де патшаңызды көздеп тұр.',
              },
            },
          ],
        },
        {
          san: 'Qxh6',
          text: {
            en: 'From h6 the queen covers f8, so you cannot castle short for now. You were not going to. The white king has lost his best defender.',
            ru: 'С h6 ферзь держит f8, и коротко рокироваться пока нельзя. Вы и не собирались. А белый король остался без своего главного защитника.',
            kk: 'h6 шаршысынан уәзір f8 шаршысын ұстап тұр, сондықтан әзірге қысқа рокировка жасай алмайсыз. Оған асықпаған да едіңіз. Ал ақ патша ең мықты қорғаушысынан айырылды.',
          },
          arrows: [['h6', 'f8']],
          squares: ['h6'],
        },
        {
          san: 'Qa5',
          lead: {
            en: 'The white queen has gone hunting. Send yours to where the white king lives.',
            ru: 'Белый ферзь ушёл на охоту. Отправьте своего туда, где живёт белый король.',
            kk: 'Ақ уәзір аңға кетіп қалды. Өз уәзіріңізді ақ патша тұрған жаққа жіберіңіз.',
          },
          text: {
            en: 'Two targets: the pawn on a2, which nobody guards once the knight has gone, and the knight on c3 itself. Compare the queens: yours has work, White’s has none.',
            ru: 'Две цели: пешка a2, которую держит только конь, и сам конь c3. Сравните ферзей: у вашего есть работа, у белого — нет.',
            kk: 'Екі нысана: a2 сарбазы (оны тек ат қорғайды) және c3 шаршысындағы аттың өзі. Уәзірлерді салыстырыңыз: сіздікінің жұмысы бар, ақтардікі бос.',
          },
          arrows: [
            ['a5', 'a2'],
            ['a5', 'c3'],
          ],
          also: [
            {
              san: 'b4',
              text: {
                en: 'The knight is driven off first, and the queen follows. In this line she comes first and White must already think about a2.',
                ru: 'Сначала прогнать коня, а ферзя следом. Здесь первым идёт он, и белым уже надо думать об a2.',
                kk: 'Алдымен атты қуып, уәзірді кейін шығарасыз. Мұнда уәзір бірінші барады, ақтар бірден a2 сарбазын ойлауға мәжбүр.',
              },
            },
          ],
          wrong: [
            {
              san: 'Bb7',
              text: {
                en: 'The bishop comes out to a closed diagonal, and White gets the push e5 in: the pawns there open the way to your king in the middle.',
                ru: 'Слон выходит на закрытую диагональ, а белые успевают пойти e5: линии вскроются к вашему королю в центре.',
                kk: 'Піл жабық диагональға шығады, ал ақтар e5 жүріп үлгереді: ортадағы патшаңызға қарай жолдар ашылады.',
              },
            },
          ],
        },
        {
          san: 'Kb1',
          text: {
            en: 'The king steps aside and guards a2 himself. White has used one more move for defence, and the pawn on h2 has not taken a step yet.',
            ru: 'Король отошёл и сам взялся стеречь a2. Ещё один ход белых ушёл на защиту, а пешка h2 пока не сделала ни шага.',
            kk: 'Патша шетке шығып, a2 сарбазын өзі қорғады. Ақтар қорғануға тағы бір жүріс жұмсады, ал h2 сарбазы әлі орнынан қозғалған жоқ.',
          },
          arrows: [['b1', 'a2']],
          squares: ['c1'],
        },
        {
          san: 'b4',
          lead: {
            en: 'The knight on c3 is in your way. Chase it with the piece it cannot take.',
            ru: 'Конь c3 вам мешает. Прогоните его той, кого ему не взять.',
            kk: 'c3 шаршысындағы ат кедергі. Оны өзі ала алмайтын таспен қуыңыз.',
          },
          text: {
            en: 'The knight has to go, most likely to e2, where it shuts in its own bishop. Wait with this, and White gets h4 and h5 in; now White is answering you.',
            ru: 'Коню надо уходить, скорее всего на e2, а там он закроет собственного слона. Промедлите — и белые успеют h4 и h5; пока же отвечают вам.',
            kk: 'Ат кетуге мәжбүр, бәлкім e2 шаршысына барып, өз пілін қамап тастайды. Кешіксеңіз, ақтар h4 пен h5 жүріп үлгереді, ал қазір олар сізге жауап беріп отыр.',
          },
          arrows: [
            ['b4', 'c3'],
            ['c3', 'e2'],
          ],
          squares: ['f1'],
          also: [
            {
              san: 'Ba6',
              text: {
                en: 'The bishop looks at f1 through your own pawn, and b4 comes next with more force. The line pushes at once so that White gets no time.',
                ru: 'Слон смотрит на f1 сквозь свою пешку, и b4 потом будет ещё сильнее. Здесь идут сразу, чтобы у белых не было времени.',
                kk: 'Піл өз сарбазыңыз арқылы f1 шаршысына қарайды, кейінгі b4 одан да күшті болады. Мұнда ақтарға уақыт бермеу үшін бірден жүреміз.',
              },
            },
          ],
          wrong: [
            {
              san: 'c5',
              text: {
                en: 'One move too soon: the pawn on c6 was guarding b5, and now the bishop takes that pawn for nothing.',
                ru: 'На ход раньше, чем надо: пешка c6 защищала b5, а теперь слон возьмёт её даром.',
                kk: 'Бір жүріс ерте: c6 сарбазы b5 сарбазын қорғап тұрған еді, енді піл оны тегін алады.',
              },
            },
          ],
        },
      ],
      end: {
        text: {
          en: 'You are first. Play c5 and open the files against the king, put the bishop on a6 and the rook on b8. Your own king stands well on e8 as long as the pawns e7 and d6 are in place; he cannot castle short before the queen leaves h6. Keep attacking: a slow move gives White time for h4.',
          ru: 'Вы успели первым. Играйте c5, вскрывайте линии против короля, слона на a6, ладью на b8. Вашему королю хорошо и на e8, пока стоят пешки e7 и d6; коротко рокироваться нельзя, пока ферзь на h6. Не останавливайтесь: лишняя пауза даст белым время на h4.',
          kk: 'Бірінші үлгердіңіз. c5 жүріп, патшаға қарсы жолдарды ашыңыз, пілді a6, тураны b8 шаршысына қойыңыз. e7 мен d6 сарбаздары тұрғанда патшаңызға e8 шаршысы да жақсы, ал уәзір h6 шаршысынан кетпей, қысқа рокировка болмайды. Тоқтамаңыз: кідіріс ақтарға h4 жүруге уақыт береді.',
        },
        arrows: [
          ['c6', 'c5'],
          ['c8', 'a6'],
          ['a8', 'b8'],
        ],
      },
    },
    {
      id: 'three-pawns',
      kind: 'line',
      title: {
        en: 'Three pawns in a row: 4. f4',
        ru: 'Три пешки в ряд: 4. f4',
        kk: 'Қатар тұрған үш сарбаз: 4. f4',
      },
      about: {
        en: 'The most aggressive answer: White wants to push e5 and roll over you. Stay calm and castle. When the pawn comes to e5 too soon, take it, jump forward with the knight, and hit what is left of the centre from the side.',
        ru: 'Самый агрессивный ответ: белые хотят пойти e5 и смести вас. Спокойно рокируйтесь. Когда пешка придёт на e5 слишком рано, берите её, прыгайте конём вперёд и бейте по остаткам центра сбоку.',
        kk: 'Ең өршіл жауап: ақтар e5 жүріп, сізді таптап өткісі келеді. Сабырмен рокировка жасаңыз. Сарбаз e5 шаршысына ерте келсе, оны алып, атпен алға секіріңіз де, орталықтың қалғанына бүйірден соққы беріңіз.',
      },
      from: { line: 'main', move: '3... g6' },
      moves: [
        {
          san: 'f4',
          text: {
            en: 'Three pawns side by side, and e5 is coming. But count the pieces White has out: one knight. And the f-pawn no longer covers the diagonal to the king’s side.',
            ru: 'Три пешки рядом, и дальше e5. Но посчитайте, сколько фигур вышло: один конь. А пешка f больше не прикрывает диагональ к g1.',
            kk: 'Үш сарбаз қатар тұр, келесісі — e5. Бірақ ақтардың неше тасы шыққанын санаңыз: бір ат. Ал f сарбазы g1 шаршысына апаратын диагональды енді жаппайды.',
          },
          arrows: [
            ['f4', 'e5'],
            ['e4', 'e5'],
          ],
        },
        {
          san: 'Bg7',
          lead: {
            en: 'Do not touch the pawns yet. Which piece will look at them best from far away?',
            ru: 'Пешки пока не трогайте. Какая фигура лучше всего посмотрит на них издалека?',
            kk: 'Сарбаздарға әзірге тиіспеңіз. Оларға алыстан қай тас жақсы қарайды?',
          },
          text: {
            en: 'The longer the row of pawns, the more the bishop has to shoot at: d4 and e5 both lie on its diagonal. And castling is one move away.',
            ru: 'Чем длиннее ряд пешек, тем больше у слона целей: и d4, и e5 лежат на его диагонали. А до рокировки один ход.',
            kk: 'Сарбаздар қатары ұзарған сайын піліңіздің нысанасы көбейеді: d4 те, e5 те соның диагоналінде. Рокировкаға бір жүріс қалды.',
          },
          arrows: [
            ['g7', 'd4'],
            ['g7', 'e5'],
          ],
          wrong: [
            {
              san: 'e5',
              text: {
                en: 'Too early here: White takes twice, the queens go, your king is stuck on d8, and the knight on f6 is attacked by the pawn that has come to e5.',
                ru: 'Здесь рано: белые возьмут дважды, ферзи разменяются, король застрянет на d8, а коня f6 атакует пешка, пришедшая на e5.',
                kk: 'Мұнда ерте: ақтар екі рет алады, уәзірлер айырбасталады, патшаңыз d8 шаршысында қалады, ал e5 шаршысына келген сарбаз f6 шаршысындағы атқа шабуыл жасайды.',
              },
            },
            {
              san: 'c5',
              text: {
                en: 'The bishop is not on g7 yet, so this blow has no force: White takes on c5 and then on d6, and you are simply a pawn short.',
                ru: 'Слона на g7 ещё нет, и удар выходит вхолостую: белые возьмут на c5, потом на d6, и пешки у вас просто не хватает.',
                kk: 'Піл әлі g7 шаршысында емес, соққының күші жоқ: ақтар c5, кейін d6 сарбазын алады, сізде бір сарбаз кем қалады.',
              },
            },
          ],
        },
        {
          san: 'Nf3',
          text: {
            en: 'A second piece comes out and stands behind both pawns. The threat of e5 is real now, and White has not castled.',
            ru: 'Вышла вторая фигура и подпёрла обе пешки. Угроза e5 теперь настоящая, но и белые ещё не рокировались.',
            kk: 'Екінші тас шығып, екі сарбазды да қолдады. e5 қаупі енді шын, бірақ ақтар да рокировка жасаған жоқ.',
          },
          arrows: [
            ['f3', 'e5'],
            ['f3', 'd4'],
          ],
        },
        {
          san: 'O-O',
          lead: {
            en: 'A storm is coming in the centre. Whose king should be out of it first?',
            ru: 'В центре собирается гроза. Чей король должен уйти оттуда первым?',
            kk: 'Орталықта дауыл басталғалы тұр. Одан кімнің патшасы бірінші кетуі керек?',
          },
          text: {
            en: 'Yours is safe, and White’s still stands in the middle. If the pawns rush forward now, the lines they open will be open against White.',
            ru: 'Ваш в безопасности, а белый ещё в центре. Если пешки сейчас рванут вперёд, линии откроются против самих белых.',
            kk: 'Сіздікі қауіпсіз, ал ақ патша әлі ортада. Сарбаздар қазір алға ұмтылса, ашылған жолдар ақтардың өзіне қарсы болады.',
          },
          squares: ['g8', 'e1'],
          also: [
            {
              san: 'c5',
              text: {
                en: 'The sharpest way, and a good one: it hits d4 before White has castled. It asks for exact play after a check on b5, so this line castles first.',
                ru: 'Самый острый и хороший путь: удар по d4, пока белые не рокировались. Но после шаха с b5 нужна точность, поэтому здесь сначала рокировка.',
                kk: 'Ең өткір әрі жақсы жол: ақтар рокировка жасамай тұрғанда d4 сарбазына соққы. Бірақ b5 шаршысынан шахтан кейін дәлдік керек, сондықтан мұнда алдымен рокировка.',
              },
            },
          ],
          wrong: [
            {
              san: 'Nbd7',
              text: {
                en: 'It takes the last good square from the knight on f6. After e5 it has to go all the way back to g8.',
                ru: 'Этот ход отнимает у коня f6 последнее хорошее поле. После e5 ему придётся возвращаться на g8.',
                kk: 'Бұл жүріс f6 шаршысындағы аттың соңғы жақсы шаршысын алып қояды. e5 жүрісінен кейін ол g8 шаршысына қайтуға мәжбүр болады.',
              },
            },
          ],
        },
        {
          san: 'e5',
          text: {
            en: 'White cannot wait and attacks your knight. The pawn looks strong, but the pieces that should support it are still at home.',
            ru: 'Белым не терпится: пешка напала на коня. Выглядит грозно, но фигуры, которые должны её поддержать, ещё дома.',
            kk: 'Ақтар шыдай алмады: сарбаз атқа шабуыл жасады. Қорқынышты көрінеді, бірақ оны қолдайтын тастар әлі орнында тұр.',
          },
          arrows: [
            ['e5', 'f6'],
            ['e5', 'd6'],
          ],
        },
        {
          san: 'dxe5',
          lead: {
            en: 'The knight is attacked. You know the rule of this opening: what comes before moving it?',
            ru: 'Конь под боем. Правило этого дебюта вы знаете: что делают прежде, чем уйти?',
            kk: 'Ат шабуыл астында. Бұл дебюттің ережесін білесіз: ол кетпес бұрын не істеледі?',
          },
          text: {
            en: 'First the pawn. The d-file opens for your queen, and the row of three pawns is broken. If the d-pawn takes back, you exchange queens, and White’s attack is over before it has begun.',
            ru: 'Сначала пешка. Ферзю открылась вертикаль d, а ряд из трёх пешек сломан. Возьмут пешкой d — разменяйте ферзей, и атака белых кончится, не начавшись.',
            kk: 'Алдымен сарбазды. Уәзірге d тік жолы ашылды, үш сарбаздың қатары бұзылды. d сарбазымен қайтарып алса, уәзірлерді айырбастаңыз, сонда ақтардың шабуылы басталмай жатып бітеді.',
          },
          arrows: [
            ['e5', 'd4'],
            ['d8', 'd4'],
          ],
          wrong: [
            {
              san: 'Nfd7',
              text: {
                en: 'Going back leaves White the proud pawns and the free push h4. Your bishop on g7 stares at a wall.',
                ru: 'Отступите — и у белых останутся и гордые пешки, и свободный ход h4. А ваш слон на g7 упрётся в стену.',
                kk: 'Шегінсеңіз, ақтарда мықты сарбаздар да, h4 жүрісіне еркін жол да қалады. Ал g7 піліңіз қабырғаға қарап қалады.',
              },
            },
          ],
        },
        {
          san: 'fxe5',
          text: {
            en: 'White keeps a strong pawn on e5 and opens the f-file. But now d4 has only pieces to lean on, and your knight has to choose a square.',
            ru: 'У белых крепкая пешка на e5 и открытая вертикаль f. Но d4 теперь держат одни фигуры, а коню пора выбирать поле.',
            kk: 'Ақтардың e5 шаршысында мықты сарбазы бар, f тік жолы ашылды. Бірақ d4 сарбазын енді тек тастар қорғайды, ал атыңызға орын таңдайтын уақыт келді.',
          },
          arrows: [['e5', 'f6']],
          squares: ['d4'],
        },
        {
          san: 'Nd5',
          lead: {
            en: 'The knight must move. Forward or back? Look for a square from which no white pawn can chase it.',
            ru: 'Коню надо уйти. Вперёд или назад? Ищите поле, откуда его не прогонит ни одна белая пешка.',
            kk: 'Ат кетуі керек. Алға ма, артқа ма? Бірде-бір ақ сарбаз қуа алмайтын шаршы іздеңіз.',
          },
          text: {
            en: 'Forward. The c-pawn is stuck behind its own knight and cannot come to c4, so nobody drives you away. If White exchanges, your queen stands in the middle of the board, and she answers c4 with a check on e4.',
            ru: 'Вперёд. Пешка c застряла за своим конём и не может пойти на c4, прогнать вас некому. Если белые разменяют, ваш ферзь встанет посреди доски, а на c4 ответит шахом с e4.',
            kk: 'Алға. c сарбазы өз атының артында қалып, c4 шаршысына жүре алмайды, сізді қуатын ешкім жоқ. Ақтар айырбастаса, уәзіріңіз тақтаның ортасына шығады, ал c4 жүрсе, e4 шаршысынан шах береді.',
          },
          arrows: [['d5', 'c3']],
          squares: ['d5'],
          wrong: [
            {
              san: 'Ng4',
              text: {
                en: 'It looks at e3, but h3 sends it to the edge, to h6, and there the bishop takes aim at it. You have moved the knight three times to stand badly.',
                ru: 'Конь смотрит на e3, но ход h3 отправит его на край, на h6, а там на него нацелится слон. Три хода конём — и стоит он плохо.',
                kk: 'Ат e3 шаршысына қарайды, бірақ h3 оны шетке, h6 шаршысына қуады, сонда оны піл көздейді. Атпен үш рет жүріп, нашар орынға келесіз.',
              },
            },
            {
              san: 'Nfd7',
              text: {
                en: 'Too modest: from d7 it does nothing against e5, and it blocks the bishop and the queen. White gets time to finish what was started too early.',
                ru: 'Слишком скромно: с d7 конь ничем не вредит пешке e5 и закрывает слона с ферзём. Белые успеют доделать то, что начали слишком рано.',
                kk: 'Тым ұялшақ: d7 шаршысынан ат e5 сарбазына зиян тигізбейді, піл мен уәзірді де жауып қояды. Ақтар ерте бастаған ісін аяқтап үлгереді.',
              },
            },
          ],
        },
        {
          san: 'Bc4',
          text: {
            en: 'Two pieces attack your knight, and one guards it. White hopes that you will step back to b6 and lose more time.',
            ru: 'На вашего коня нападают двое, а защищает один. Белые надеются, что вы отойдёте на b6 и потеряете ещё время.',
            kk: 'Атыңызға екі тас шабуыл жасайды, оны біреу қорғайды. Ақтар b6 шаршысына шегініп, тағы уақыт жоғалтады деп үміттенеді.',
          },
          arrows: [
            ['c4', 'd5'],
            ['c3', 'd5'],
          ],
        },
        {
          san: 'Nxc3',
          lead: {
            en: 'The knight is attacked twice. Exchange it, and choose the exchange that leaves White’s pawns in a bad row.',
            ru: 'Коня бьют дважды. Разменяйте его — и так, чтобы белым пешкам стало хуже.',
            kk: 'Атқа екі рет шабуыл жасалды. Оны айырбастаңыз, бірақ айырбас ақ сарбаздардың орналасуын бұзатындай болсын.',
          },
          text: {
            en: 'A clean answer: a piece that was attacked is exchanged for the best white one. The b-pawn has to take, and two pawns stand on the c-file, one behind the other, easy to attack.',
            ru: 'Чистое решение: атакованная фигура меняется на лучшую белую. Брать придётся пешкой b, и на вертикали c встанут две пешки одна за другой — удобная цель.',
            kk: 'Таза шешім: шабуыл астындағы тас ақтардың ең жақсы тасына айырбасталды. b сарбазымен алуға тура келеді, сонда c тік жолында екі сарбаз бірінің артында бірі тұрып, оңай нысанаға айналады.',
          },
          arrows: [['b2', 'c3']],
          squares: ['c3'],
          also: [
            {
              san: 'Nb6',
              text: {
                en: 'The bishop has to move again, and then c5 follows. You keep more pieces on the board; the exchange makes the plan simpler to remember.',
                ru: 'Слону снова ходить, а потом последует c5. Фигур на доске останется больше; после размена план проще запомнить.',
                kk: 'Піл тағы жүруі керек, содан кейін c5. Тақтада тас көбірек қалады, ал айырбастан кейін жоспарды есте сақтау оңайырақ.',
              },
            },
          ],
          wrong: [
            {
              san: 'c6',
              text: {
                en: 'The pawn protects the knight, but the square was meant for the knight from b8, and the blow at d4 with this pawn now costs a second move.',
                ru: 'Пешка защитила коня, но поле c6 нужно другому коню, а удар этой пешкой по d4 будет стоить ещё одного хода.',
                kk: 'Сарбаз атты қорғады, бірақ c6 шаршысы екінші атқа керек еді, ал бұл сарбазбен d4 сарбазына соққы беруге тағы бір жүріс кетеді.',
              },
            },
          ],
        },
        {
          san: 'bxc3',
          text: {
            en: 'The centre got one more prop, c3. In return the pawn on c2 is alone for good, and the squares in front of these pawns are yours.',
            ru: 'У центра появилась ещё одна подпорка — c3. Зато пешка c2 осталась одна навсегда, а поля перед этими пешками ваши.',
            kk: 'Орталыққа тағы бір тірек қосылды: c3. Есесіне c2 сарбазы біржола жалғыз қалды, ал бұл сарбаздардың алдындағы шаршылар сіздікі.',
          },
          arrows: [['c3', 'd4']],
          squares: ['c2', 'c3'],
        },
        {
          san: 'c5',
          lead: {
            en: 'White has a broad centre and no moves to spare. Hit it from the side.',
            ru: 'У белых широкий центр и ни одного лишнего хода. Ударьте по нему сбоку.',
            kk: 'Ақтардың орталығы кең, бірақ артық жүрісі жоқ. Оған бүйірден соққы беріңіз.',
          },
          text: {
            en: 'The pawn attacks d4, the support of e5. Once d4 is gone, your bishop sees e5. Every quiet move instead would give White the time to castle and to attack along the f-file.',
            ru: 'Пешка бьёт на d4, опору пешки e5. Не станет d4 — и слон увидит e5. Любой тихий ход дал бы белым время рокироваться и пойти в атаку по вертикали f.',
            kk: 'Сарбаз d4 сарбазына, яғни e5 сарбазының тірегіне соққы береді. d4 кетсе, піліңіз e5 сарбазын көреді. Кез келген тыныш жүріс ақтарға рокировка жасап, f тік жолымен шабуылдауға уақыт берер еді.',
          },
          arrows: [
            ['c5', 'd4'],
            ['g7', 'e5'],
          ],
        },
        {
          san: 'O-O',
          text: {
            en: 'The king is safe at last, and the rook looks down the f-file at f7. So be careful with that pawn: king and rook must both keep an eye on it.',
            ru: 'Король наконец в безопасности, а ладья по вертикали f смотрит на f7. С этой пешкой осторожнее: король и ладья должны её стеречь.',
            kk: 'Патша ақыры қауіпсіз, ақ тура f тік жолымен f7 сарбазына қарап тұр. Бұл сарбазға абай болыңыз: патша мен тура оны күзетіп тұруы керек.',
          },
          arrows: [['f1', 'f7']],
          squares: ['g1'],
        },
        {
          san: 'Bg4',
          lead: {
            en: 'A white knight holds d4 and would like to jump to g5. One move takes both from it.',
            ru: 'Белый конь держит d4 и хочет прыгнуть на g5. Один ход лишит его и того и другого.',
            kk: 'Ақ ат d4 сарбазын ұстап тұр және g5 шаршысына секіргісі келеді. Бір жүріс оның екеуін де тоқтатады.',
          },
          text: {
            en: 'The knight on f3 is pinned to the queen: it cannot jump to g5, and it hardly protects d4 any more. With Nc6 first, Ng5 would come and f7 would be in trouble.',
            ru: 'Конь f3 связан с ферзём: на g5 ему не прыгнуть, да и d4 он уже почти не держит. А после Кc6 последовало бы Кg5, и пешке f7 пришлось бы туго.',
            kk: 'f3 шаршысындағы ат уәзірге байланды: g5 шаршысына секіре алмайды, d4 сарбазын да әрең қорғайды. Алдымен Кc6 жүрсеңіз, Кg5 болып, f7 сарбазы қиын жағдайда қалар еді.',
          },
          arrows: [
            ['g4', 'f3'],
            ['f3', 'd4'],
          ],
          squares: ['g4'],
          wrong: [
            {
              san: 'Nc6',
              text: {
                en: 'Natural, and one move too early: the white knight jumps to g5, and bishop, knight and rook all look at f7. First tie that knight down.',
                ru: 'Естественно, но на ход рано: белый конь прыгнет на g5, и на f7 посмотрят слон, конь и ладья. Сначала свяжите этого коня.',
                kk: 'Табиғи жүріс, бірақ бір жүріс ерте: ақ ат g5 шаршысына секіріп, f7 сарбазына піл, ат, тура үшеуі қарайды. Алдымен сол атты байлаңыз.',
              },
            },
          ],
        },
      ],
      end: {
        text: {
          en: 'Three of your pieces aim at d4: play Nc6, exchange on d4, bring the rook to c8 against the weak pawns. If h3 comes, take the knight on f3 without regret. If the bishop takes on f7 with check, take it with the rook. Only when the white queen already stands on f3 may you not, for she takes next: then the king goes to h8.',
          ru: 'Три ваши фигуры нацелены на d4: играйте Кc6, меняйте на d4, ставьте ладью на c8 против слабых пешек. На h3 без сожаления берите коня f3. Возьмёт слон на f7 с шахом — берите его ладьёй. Только если на f3 уже стоит белый ферзь, брать нельзя: он побьёт следом. Тогда уходите королём на h8.',
          kk: 'Үш тасыңыз d4 сарбазына бағытталған: Кc6 жүріңіз, d4 шаршысында айырбастаңыз, тураны c8 шаршысына қойыңыз. Ақтар h3 жүрсе, f3 шаршысындағы атты еш өкінбей алыңыз. Піл f7 сарбазын шахпен алса, оны турамен алыңыз. Тек f3 шаршысында ақ уәзір тұрса, алуға болмайды: артынан сол алады. Онда патшамен h8 шаршысына кетіңіз.',
        },
        arrows: [
          ['b8', 'c6'],
          ['c5', 'd4'],
          ['a8', 'c8'],
          ['g4', 'f3'],
        ],
      },
    },
    {
      id: 'early-e5',
      kind: 'trap',
      title: { en: 'White hurries: 3. e5', ru: 'Белые спешат: 3. e5', kk: 'Ақтар асығады: 3. e5' },
      about: {
        en: 'Instead of guarding the pawn on e4 White pushes it and attacks your knight. It looks like a gain of time and loses a pawn. Two captures, a check, and a knight move that attacks twice: learn them once and you will win many games with them.',
        ru: 'Вместо того чтобы защитить e4, белые двигают пешку и нападают на коня. Кажется, что выиграно время, а на деле теряется пешка. Два взятия, шах и ход конём с двойным нападением: выучите один раз — пригодится часто.',
        kk: 'e4 сарбазын қорғаудың орнына ақтар оны алға жылжытып, атыңызға шабуыл жасайды. Уақыт ұтқандай көрінеді, шын мәнінде бір сарбаздан айырылады. Екі рет алу, шах және атпен қос соққы: бір рет үйренсеңіз, талай рет керек болады.',
      },
      from: { line: 'main', move: '2... Nf6' },
      moves: [
        {
          san: 'e5',
          text: {
            en: 'The knight is attacked, and beginners like this move very much. It is a mistake: White has not a single piece out, and the pawn has walked up to yours alone.',
            ru: 'Конь под боем, и новички этот ход очень любят. Но это ошибка: у белых не вышла ни одна фигура, а пешка в одиночку подошла прямо к вашей.',
            kk: 'Ат шабуыл астында, жаңадан бастағандар бұл жүрісті жақсы көреді. Бірақ бұл — қате: ақтардың бірде-бір тасы шыққан жоқ, ал сарбаз сіздің сарбазыңызға жалғыз келіп тұр.',
          },
          mistake: true,
          arrows: [['e5', 'f6']],
          squares: ['e5'],
        },
        {
          san: 'dxe5',
          lead: {
            en: 'Do not move the knight yet. What can your d-pawn do first?',
            ru: 'Коня пока не трогайте. Что может сначала сделать ваша пешка d?',
            kk: 'Атқа әзірге тиіспеңіз. Алдымен d сарбазыңыз не істей алады?',
          },
          text: {
            en: 'The pawn takes and opens the d-file for the queen. After dxe5 the knight is attacked again, but by then you have a check. Run with the knight at once, and White gets the centre for nothing.',
            ru: 'Пешка берёт и открывает ферзю вертикаль d. После d:e5 конь снова под боем, но у вас уже есть шах. Уведите коня сразу — и белые получат центр даром.',
            kk: 'Сарбаз алып, уәзірге d тік жолын ашты. Ақтар d:e5 алса, ат тағы шабуыл астында қалады, бірақ онда сізде шах бар. Атты бірден әкетсеңіз, ақтар орталықты тегін алар еді.',
          },
          arrows: [
            ['d8', 'd4'],
            ['e5', 'd4'],
          ],
          wrong: [
            {
              san: 'Nd5',
              text: {
                en: 'The knight jumps away and will be chased again by c4. White keeps the pawns and the time. You had something better: the pawn on e5 could simply be taken.',
                ru: 'Конь отпрыгнет, и его снова погонит ход c4. У белых и пешки, и время. А ведь пешку e5 можно было просто взять.',
                kk: 'Ат секіріп кетеді, оны c4 жүрісі тағы қуады. Сарбаздар да, уақыт та ақтарда қалады. Ал e5 сарбазын жай ғана алуға болатын еді.',
              },
            },
          ],
        },
        {
          san: 'dxe5',
          text: {
            en: 'White takes back, and the knight is attacked for the second time. But look at the d-file: the two queens face each other, and it is your move.',
            ru: 'Белые взяли назад, и конь снова под боем. Но взгляните на вертикаль d: ферзи стоят друг против друга, а ход ваш.',
            kk: 'Ақтар қайтарып алды, ат екінші рет шабуыл астында. Бірақ d тік жолына қараңыз: екі уәзір бетпе-бет тұр, ал жүріс сіздікі.',
          },
          arrows: [
            ['e5', 'f6'],
            ['d1', 'd8'],
          ],
        },
        {
          san: 'Qxd1+',
          lead: {
            en: 'Your knight is attacked, but the d-file is open. Find a move that White has to answer at once.',
            ru: 'Конь под боем, зато вертикаль d открыта. Найдите ход, на который белым придётся ответить немедленно.',
            kk: 'Ат шабуыл астында, есесіне d тік жолы ашық. Ақтар бірден жауап беруге мәжбүр болатын жүріс табыңыз.',
          },
          text: {
            en: 'Check, so there is no time to take the knight. The king must come to d1: he loses the right to castle and lands on a square that suits you very well.',
            ru: 'Шах, и взять коня некогда. Королю придётся встать на d1: рокировки больше не будет, а поле это для вас очень удобное.',
            kk: 'Шах, атты алуға уақыт жоқ. Патша d1 шаршысына шығуға мәжбүр: рокировкадан айырылады, әрі ол шаршы сізге өте қолайлы.',
          },
          arrows: [['e1', 'd1']],
          squares: ['d1'],
          wrong: [
            {
              san: 'Ng4',
              text: {
                en: 'The right jump at the wrong moment: White exchanges queens on d8, and now it is your king that stands in the middle. Then f4 protects the pawn, and you have nothing.',
                ru: 'Прыжок верный, но не вовремя: белые сами разменяют ферзей на d8, и в центре окажется ваш король. Потом f4 защитит пешку, и у вас ничего нет.',
                kk: 'Секіріс дұрыс, бірақ уақыты емес: ақтар уәзірлерді d8 шаршысында өздері айырбастап, ортада сіздің патшаңыз қалады. Сосын f4 сарбазды қорғайды, сізде ештеңе қалмайды.',
              },
            },
          ],
        },
        {
          san: 'Kxd1',
          text: {
            en: 'Forced. The king stands in the middle without a queen beside him, and the pawn on f2 has lost its only guard.',
            ru: 'Вынужденно. Король стоит посреди доски, а пешка f2 осталась без единственного защитника.',
            kk: 'Амалсыз жүріс. Патша тақтаның ортасында тұр, ал f2 сарбазы жалғыз қорғаушысынан айырылды.',
          },
          squares: ['d1', 'f2'],
        },
        {
          san: 'Ng4',
          lead: {
            en: 'The knight can move at last. Look for a square from which it attacks two pawns, and one of them with a fork behind it.',
            ru: 'Наконец ходит конь. Найдите поле, с которого он нападёт на две пешки, причём за одной из них — вилка.',
            kk: 'Ат ақыры жүреді. Ол екі сарбазға қатар шабуыл жасайтын шаршыны табыңыз: біреуінің артында шанышқы тұр.',
          },
          text: {
            en: 'Two threats: the pawn on e5, and Nf2+, which would attack the king and the rook in the corner. White can stop only one of them. Any other square saves the knight and wins nothing.',
            ru: 'Две угрозы: пешка e5 и Кf2+ с нападением на короля и ладью в углу. Отразить можно только одну. С любого другого поля конь спасся бы, но ничего не выиграл.',
            kk: 'Екі қауіп: e5 сарбазы және Кf2+, ол патша мен бұрыштағы тураға шабуыл жасайды. Ақтар біреуіне ғана қарсы тұра алады. Басқа шаршыға барса, ат аман қалар еді, бірақ ештеңе ұтпас еді.',
          },
          arrows: [
            ['g4', 'f2'],
            ['g4', 'e5'],
          ],
          squares: ['f2', 'e5'],
          wrong: [
            {
              san: 'Nfd7',
              text: {
                en: 'Safe, and the chance is gone: White protects e5 with the knight and has a free game. From one other square the knight attacks two things.',
                ru: 'Безопасно, но случай упущен: белые прикроют e5 конём и заживут спокойно. А ведь есть поле, откуда конь нападает сразу на двоих.',
                kk: 'Қауіпсіз, бірақ мүмкіндік кетті: ақтар e5 сарбазын атпен қорғап, еркін ойнайды. Ал ат екі нысанаға қатар шабуыл жасайтын шаршы бар еді.',
              },
            },
          ],
        },
        {
          san: 'Ke1',
          text: {
            en: 'The fork on f2 is worse than the loss of a pawn, so the king goes back and guards it. Now e5 is on its own.',
            ru: 'Вилка на f2 хуже потери пешки, поэтому король вернулся её стеречь. Теперь e5 брошена.',
            kk: 'f2 шаршысындағы шанышқы бір сарбаздан айырылудан жаман, сондықтан патша оны қорғауға қайтты. Енді e5 сарбазы жалғыз қалды.',
          },
          arrows: [['e1', 'f2']],
        },
        {
          san: 'Nxe5',
          lead: {
            en: 'One of the two targets has been covered. Take the other.',
            ru: 'Одну из двух целей прикрыли. Берите вторую.',
            kk: 'Екі нысананың бірі қорғалды. Екіншісін алыңыз.',
          },
          text: {
            en: 'A clean pawn up, and the white king cannot castle any more. All that from one hasty pawn move. Now play simply: every exchange helps you.',
            ru: 'Чистая лишняя пешка, и белый король уже не рокируется. И всё из-за одного поспешного хода. Дальше играйте просто: каждый размен вам на руку.',
            kk: 'Таза бір сарбаз артық, ақ патша енді рокировка жасай алмайды. Бәрі бір асығыс жүрістен. Әрі қарай қарапайым ойнаңыз: әр айырбас сізге пайдалы.',
          },
          squares: ['e5', 'e1'],
        },
        {
          san: 'Nf3',
          text: {
            en: 'White develops with an attack on your knight and hopes that you will retreat. But an attacked piece may also take.',
            ru: 'Белые развиваются с нападением и надеются, что вы отступите. Но фигура под боем может и сама взять.',
            kk: 'Ақтар шабуылмен тас шығарып, шегінесіз деп үміттенеді. Бірақ шабуыл астындағы тас өзі де ала алады.',
          },
          arrows: [['f3', 'e5']],
        },
        {
          san: 'Nxf3+',
          lead: {
            en: 'You are a pawn up. Remember what the side with more material likes to do.',
            ru: 'У вас лишняя пешка. Вспомните, что любит делать сторона, у которой материала больше.',
            kk: 'Сізде бір сарбаз артық. Материалы көп жақ не істегенді ұнататынын еске түсіріңіз.',
          },
          text: {
            en: 'An exchange with check, and White has to take with the g-pawn. Two pawns stand on the f-file, one behind the other, and there is one knight less that could make trouble.',
            ru: 'Размен с шахом, и брать приходится пешкой g. На вертикали f теперь две пешки одна за другой, а конём, который мог бы вам досадить, меньше.',
            kk: 'Шахпен айырбас, ақтар g сарбазымен алуға мәжбүр. f тік жолында екі сарбаз бірінің артында бірі тұр, ал сізге зиян келтіре алатын бір ат азайды.',
          },
          arrows: [['g2', 'f3']],
          squares: ['f3', 'f2'],
          wrong: [
            {
              san: 'Nbc6',
              text: {
                en: 'Then the white knight takes on e5, yours takes back, and Bf4 comes with an attack on it: White picks up the pawn on c7 and has the material back.',
                ru: 'Тогда белый конь возьмёт на e5, ваш возьмёт в ответ, а Сf4 нападёт на него, и пешка c7 пропадёт: материал снова равный.',
                kk: 'Онда ақ ат e5 шаршысында алады, атыңыз қайтарады, ал Сf4 оған шабуыл жасап, c7 сарбазын алады: материал қайтадан теңеседі.',
              },
            },
          ],
        },
        {
          san: 'gxf3',
          text: {
            en: 'Three weak pawns, f2, f3 and h2, and none of them can protect another. You will meet them again in the endgame.',
            ru: 'Три слабые пешки — f2, f3 и h2, и ни одна не защитит другую. В эндшпиле вы с ними ещё встретитесь.',
            kk: 'Үш әлсіз сарбаз: f2, f3 және h2, бірі екіншісін қорғай алмайды. Эндшпильде олармен тағы кездесесіз.',
          },
          squares: ['f2', 'f3', 'h2'],
        },
        {
          san: 'Bf5',
          lead: {
            en: 'Develop with a threat: one white pawn near the king is undefended.',
            ru: 'Развивайтесь с угрозой: одна белая пешка рядом с королём не защищена.',
            kk: 'Қауіп төндіріп, тас шығарыңыз: патшаның жанындағы бір ақ сарбаз қорғаусыз.',
          },
          text: {
            en: 'The bishop comes out and attacks c2. White has to find a guard for it and again does not develop as he would like. From d7 the bishop would only look on.',
            ru: 'Слон вышел и напал на c2. Белым снова искать защиту, а не развиваться, как хочется. С d7 слон только наблюдал бы.',
            kk: 'Піл шығып, c2 сарбазына шабуыл жасады. Ақтар қалағанынша тас өрістетудің орнына тағы қорғаныс іздейді. d7 шаршысында піл тек бақылап отырар еді.',
          },
          arrows: [['f5', 'c2']],
          squares: ['c2'],
          also: [
            {
              san: 'Nc6',
              text: {
                en: 'A good developing move as well. The bishop goes first here because it comes out with a threat, and White must answer.',
                ru: 'Тоже хорошее развитие. Просто слон выходит с угрозой, и белым надо отвечать, поэтому здесь он первый.',
                kk: 'Бұл да жақсы өрістету. Бірақ піл қауіп төндіріп шығады, ақтар жауап беруге мәжбүр, сондықтан мұнда ол бірінші.',
              },
            },
          ],
        },
        {
          san: 'Na3',
          text: {
            en: 'The knight guards c2 from the edge and looks at b5 and c7. Keep that jump in mind; otherwise it stands far from everything.',
            ru: 'Конь стережёт c2 с края и посматривает на b5 и c7. Про этот прыжок помните; в остальном он стоит в стороне от всего.',
            kk: 'Ат c2 сарбазын шеттен қорғап, b5 пен c7 шаршыларына көз салып тұр. Сол секірісті ұмытпаңыз, ал басқа жағынан ол бәрінен алыс.',
          },
          arrows: [
            ['a3', 'c2'],
            ['a3', 'b5'],
          ],
        },
        {
          san: 'Nc6',
          lead: {
            en: 'Clear the back rank so that the king and the rook can both go to work in one move.',
            ru: 'Освободите последнюю горизонталь, чтобы король и ладья одним ходом взялись за дело.',
            kk: 'Патша мен тура бір жүрісте іске кірісетіндей соңғы көлденең жолды босатыңыз.',
          },
          text: {
            en: 'Next you castle long, and the rook lands on the open d-file against a king that has no shelter. The knight on b5 will not frighten you then: the king guards c7.',
            ru: 'Дальше длинная рокировка, и ладья сразу попадает на открытую вертикаль d, против короля без укрытия. И конь на b5 тогда не страшен: c7 защитит король.',
            kk: 'Келесі жүріс — ұзын рокировка: тура ашық d тік жолына, панасыз патшаға қарсы шығады. Сонда b5 шаршысындағы ат та қорқынышты емес: c7 сарбазын патша қорғайды.',
          },
          arrows: [['e8', 'c8']],
          squares: ['c6'],
        },
      ],
      end: {
        text: {
          en: 'You are a pawn up, and White’s pawns are weak. Castle long, play e6, bring out the last bishop, put both rooks on the d-file. Offer exchanges: the fewer pieces are left, the more the extra pawn counts. Do not chase the next pawn before your king is safe.',
          ru: 'У вас лишняя пешка, а у белых слабые. Рокируйтесь длинно, играйте e6, выводите последнего слона, ладьи — на вертикаль d. Предлагайте размены: чем меньше фигур, тем заметнее лишняя пешка. За второй не гонитесь, пока король не в безопасности.',
          kk: 'Сізде бір сарбаз артық, ал ақ сарбаздар әлсіз. Ұзын рокировка жасап, e6 жүріңіз, соңғы пілді шығарыңыз, екі тураны d тік жолына қойыңыз. Айырбас ұсыныңыз: тас азайған сайын артық сарбаздың салмағы өседі. Патша қауіпсіз болмай, екінші сарбазды қумаңыз.',
        },
        arrows: [
          ['e8', 'c8'],
          ['e7', 'e6'],
          ['f8', 'c5'],
          ['h8', 'd8'],
        ],
      },
    },
  ],
};
