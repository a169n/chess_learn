import type { Opening } from '../schema';

// The King's Gambit for White.
//
// Its lines: the pawn on f4 held with 3... g5 and stormed with 4. h4, the main one; 4... f6, which
// opens the black king; 3... d5 with the queen that loses time; 3... d6, where White simply gets
// the pawn back and the whole centre; and the gambit declined with 2... Bc5.
export const opening: Opening = {
  id: 'kings-gambit',
  summary: {
    en: 'A pawn on move two for the centre and an attack. Wild, risky, never dull.',
    ru: 'Пешка на втором ходу за центр и атаку. Дико, рискованно, скучно не бывает.',
    kk: 'Екінші жүрісте орталық пен шабуыл үшін бір сарбаз. Қауіпті, бірақ ешқашан іш пыстырмайды.',
  },
  idea: [
    {
      text: {
        en: 'You offer the f-pawn to pull the black pawn away from e5. If it takes, nothing stops you from putting a second pawn on d4.',
        ru: 'Вы предлагаете пешку f, чтобы увести чёрную с e5. Если она возьмёт, никто не помешает вам поставить вторую пешку на d4.',
        kk: 'Қара сарбазды e5 шаршысынан әкету үшін f сарбазын ұсынасыз. Ол алса, d4 шаршысына екінші сарбазды қоюға ешкім кедергі болмайды.',
      },
      arrows: [
        ['f4', 'e5'],
        ['d2', 'd4'],
      ],
      squares: ['e5'],
    },
    {
      at: { line: 'queen-loses-time', move: '9. O-O' },
      text: {
        en: 'The second prize is the f-file. After castling your rook looks down it at f7, the weakest pawn in the black camp, and the bishop helps from c4.',
        ru: 'Вторая награда — вертикаль f. После рокировки ладья смотрит по ней на f7, самую слабую пешку чёрных, а слон помогает с c4.',
        kk: 'Екінші сыйлық — f тік жолы. Рокировкадан кейін тура сол жолмен қаралардың ең әлсіз f7 сарбазына қарайды, ал піл c4 шаршысынан көмектеседі.',
      },
      arrows: [
        ['f1', 'f4'],
        ['c4', 'f7'],
      ],
      squares: ['f7'],
    },
    {
      at: { line: 'main', move: '2... exf4' },
      text: {
        en: 'The price is your own king. The diagonal from h4 to e1 is open, and the black queen would love to give check there. So the knight goes to f3 before anything else.',
        ru: 'Цена — ваш собственный король. Диагональ от h4 до e1 открыта, и чёрный ферзь с радостью дал бы там шах. Поэтому прежде всего конь идёт на f3.',
        kk: 'Оның құны — өз патшаңыз. h4 шаршысынан e1 шаршысына дейінгі диагональ ашық, қара уәзір сол жерден шах беруге құмар. Сондықтан бәрінен бұрын ат f3 шаршысына шығады.',
      },
      arrows: [
        ['d8', 'h4'],
        ['h4', 'e1'],
        ['g1', 'f3'],
      ],
      squares: ['h4'],
    },
    {
      at: { line: 'main', move: '3... g5' },
      text: {
        en: 'Do not mourn the pawn on f4. The more moves Black spends on keeping it, the more holes appear around the black king, and the longer the other pieces sleep.',
        ru: 'Не горюйте о пешке f4. Чем больше ходов чёрные тратят на её защиту, тем больше дыр вокруг их короля и тем дольше спят остальные фигуры.',
        kk: 'f4 сарбазына қайғырмаңыз. Қаралар оны сақтауға неғұрлым көп жүріс жұмсаса, патшасының айналасында соғұрлым көп тесік пайда болады, қалған тастары да ұйқыда қалады.',
      },
      arrows: [['g5', 'f4']],
      squares: ['f5', 'f6', 'h5'],
    },
  ],
  plans: {
    white: {
      at: { line: 'queen-loses-time', move: '9. O-O' },
      text: {
        en: 'Put pieces on the open lines: the knight to e5, the queen to d2 or e2, the other rook to e1. Everything aims at f7 and h7. In this opening an active piece is worth more than a pawn, so do not stop to collect.',
        ru: 'Ставьте фигуры на открытые линии: коня на e5, ферзя на d2 или e2, вторую ладью на e1. Всё смотрит на f7 и h7. В этом дебюте активная фигура дороже пешки, поэтому не отвлекайтесь на мелкую добычу.',
        kk: 'Тастарды ашық жолдарға қойыңыз: ат e5 шаршысына, уәзір d2 не e2 шаршысына, екінші тура e1 шаршысына. Бәрі f7 мен h7 сарбаздарына қарайды. Бұл дебютте белсенді тас сарбаздан қымбат, сондықтан ұсақ олжаға алаңдамаңыз.',
      },
      arrows: [
        ['f3', 'e5'],
        ['d1', 'd2'],
        ['a1', 'e1'],
      ],
    },
    black: {
      at: { line: 'main', move: '3. Nf3' },
      text: {
        en: 'Black has two ways. The greedy one holds the pawn with g5 and drives your knight with g4. The wise one gives the pawn back with d5, opens the centre and develops while your king is still at home.',
        ru: 'У чёрных два пути. Жадный: удержать пешку ходом g5 и погнать коня ходом g4. Мудрый: вернуть её ходом d5, вскрыть центр и развиваться, пока ваш король ещё дома.',
        kk: 'Қараларда екі жол бар. Ашкөзі: сарбазды g5 жүрісімен ұстап, атты g4 жүрісімен қуу. Ақылдысы: оны d5 жүрісімен қайтарып, орталықты ашу және патшаңыз әлі үйінде тұрғанда тастарын өрістету.',
      },
      arrows: [
        ['g7', 'g5'],
        ['d7', 'd5'],
      ],
      squares: ['f4'],
    },
  },
  lines: [
    {
      id: 'main',
      kind: 'main',
      title: {
        en: 'Black keeps the pawn: 3…g5 4. h4',
        ru: 'Чёрные держат пешку: 3…g5 4. h4',
        kk: 'Қаралар сарбазды бермейді: 3…g5 4. h4',
      },
      about: {
        en: 'The oldest battle of this opening. Black builds a wall of pawns, and you break it with the h-pawn. Your knight jumps into e5, and your king ends up in the middle, quite safe behind his pieces. Do not play it if you need a quiet evening.',
        ru: 'Самая старая битва этого дебюта. Чёрные строят стену из пешек, вы ломаете её пешкой h. Конь прыгает на e5, а король остаётся в центре, под надёжной охраной своих фигур. Не играйте так, если хотите тихого вечера.',
        kk: 'Бұл дебюттің ең ескі шайқасы. Қаралар сарбаздан қабырға тұрғызады, сіз оны h сарбазымен бұзасыз. Ат e5 шаршысына секіреді, ал патшаңыз ортада, өз тастарының сенімді күзетінде қалады. Тыныш ойын қаласаңыз, бұлай ойнамаңыз.',
      },
      moves: [
        {
          san: 'e4',
          lead: {
            en: 'You plan to give a pawn on the next move. First take your share of the centre.',
            ru: 'Следующим ходом вы отдадите пешку. А сначала возьмите свою долю центра.',
            kk: 'Келесі жүрісте бір сарбаз бересіз. Алдымен орталықтан өз үлесіңізді алыңыз.',
          },
          text: {
            en: 'Everything in this opening needs speed, and this move opens the bishop from f1 and the queen in one go. With the d-pawn first there would be no King’s Gambit: Black would not have to put a pawn on e5.',
            ru: 'В этом дебюте всё решает скорость, а этот ход разом открывает слона f1 и ферзя. Начни игру пешка d — королевского гамбита не вышло бы: чёрным незачем было бы ставить пешку на e5.',
            kk: 'Бұл дебютте бәрін жылдамдық шешеді, ал бұл жүріс f1 пілі мен уәзірге бірден жол ашады. Ойынды d сарбазы бастаса, патша гамбиті болмас еді: қараларға e5 шаршысына сарбаз қоюдың қажеті жоқ.',
          },
          arrows: [
            ['f1', 'c4'],
            ['e4', 'd5'],
          ],
        },
        {
          san: 'e5',
          text: {
            en: 'The pawn stops yours and stands on a square that two of your pawns can attack: one from d4 and one from f4. You choose the bolder of the two.',
            ru: 'Пешка остановила вашу и встала туда, где на неё могут напасть две ваши пешки: с d4 и с f4. Вы выбираете ту, что смелее.',
            kk: 'Бұл сарбаз сіздікін тоқтатты, бірақ оған екі сарбазыңыз шабуыл жасай алады: d4 және f4 шаршыларынан. Сіз батылырағын таңдайсыз.',
          },
          arrows: [
            ['f2', 'f4'],
            ['d2', 'd4'],
          ],
          squares: ['e5'],
        },
        {
          san: 'f4',
          offer: true,
          lead: {
            en: 'Attack e5 from the side, even if it costs a pawn and opens your king a little.',
            ru: 'Нападите на e5 сбоку, даже если это стоит пешки и немного открывает короля.',
            kk: 'e5 сарбазына қапталдан шабуыл жасаңыз, бұл бір сарбазға түсіп, патшаңызды сәл ашса да.',
          },
          text: {
            en: 'The King’s Gambit. You give a wing pawn for the centre and an open f-file. Be honest with yourself: with perfect play Black is fine. But perfect play is hard here, and it is your opponent who has to find it.',
            ru: 'Королевский гамбит. Вы отдаёте боковую пешку за центр и открытую вертикаль f. Скажем честно: при безошибочной игре у чёрных всё хорошо. Но играть здесь безошибочно трудно, и искать верные ходы придётся сопернику.',
            kk: 'Патша гамбиті. Орталық пен ашық f тік жолы үшін шеткі сарбазды бересіз. Шынын айтсақ, қатесіз ойнаса, қаралардың жағдайы жақсы. Бірақ мұнда қатесіз ойнау қиын, ал дұрыс жүрісті қарсыласыңыз іздейді.',
          },
          arrows: [['f4', 'e5']],
          squares: ['e5'],
          also: [
            {
              san: 'Nf3',
              text: {
                en: 'The sober way: the knight attacks e5, and nothing is given. It leads to the Italian Game, the Scotch and the Ruy Lopez; the gambit begins with the pawn.',
                ru: 'Трезвый путь: конь бьёт на e5, и ничего не отдано. Отсюда идут итальянская, шотландская и испанская партии, а гамбит начинается с пешки.',
                kk: 'Байсалды жол: ат e5 сарбазына шабуылдайды, ештеңе берілмейді. Бұдан Итальян, Шотланд және Испан партиялары шығады, ал гамбит сарбаздан басталады.',
              },
            },
            {
              san: 'Nc3',
              text: {
                en: 'The Vienna Game: first a guard for e4, then the f-pawn. The same idea with less risk, and with less surprise.',
                ru: 'Венская партия: сначала защита e4, а потом уже пешка f. Та же мысль, только риска меньше, да и неожиданности тоже.',
                kk: 'Вена партиясы: алдымен e4 сарбазына қорғаушы, содан кейін f сарбазы. Ойы сол, тек тәуекелі де, тосындығы да азырақ.',
              },
            },
          ],
        },
        {
          san: 'exf4',
          text: {
            en: 'Accepted. Black is a pawn up and threatens a check on h4, which you could not cover with g3 in comfort any more. The centre, on the other hand, is yours.',
            ru: 'Гамбит принят. У чёрных лишняя пешка и угроза шаха с h4, от которого ходом g3 уже не закрыться. Зато центр теперь ваш.',
            kk: 'Гамбит қабылданды. Қараларда бір сарбаз артық, h4 шаршысынан шах беру қаупі де бар, одан g3 жүрісімен жабыла алмайсыз. Есесіне орталық енді сіздікі.',
          },
          arrows: [
            ['d8', 'h4'],
            ['h4', 'e1'],
          ],
          squares: ['h4'],
        },
        {
          san: 'Nf3',
          lead: {
            en: 'One black check would send your king for a walk. Prevent it with a piece that comes out anyway.',
            ru: 'Один шах отправил бы вашего короля на прогулку. Предупредите его фигурой, которая всё равно выйдет.',
            kk: 'Бір шах патшаңызды орнынан қозғап жіберер еді. Онсыз да шығатын таспен соның алдын алыңыз.',
          },
          text: {
            en: 'The knight covers h4, and from here it can go to e5 and g5. If you rush after the pawn on f4 instead, the queen gives check, and your king loses the right to castle on move four.',
            ru: 'Конь прикрыл h4, а отсюда ему открыты e5 и g5. Кинетесь вместо этого за пешкой f4 — ферзь даст шах, и уже на четвёртом ходу король лишится рокировки.',
            kk: 'Ат h4 шаршысын жапты, бұл жерден оған e5 пен g5 шаршылары ашық. Оның орнына f4 сарбазын қусаңыз, уәзір шах беріп, төртінші жүрісте-ақ патша рокировкадан айырылады.',
          },
          arrows: [
            ['f3', 'h4'],
            ['f3', 'e5'],
          ],
          squares: ['h4'],
          also: [
            {
              san: 'Bc4',
              text: {
                en: 'The Bishop’s Gambit: you allow the check and step to f1 with the king. Playable, but it takes strong nerves; the knight is easier to handle.',
                ru: 'Гамбит слона: вы допускаете шах и отходите королём на f1. Так играют, но нужны крепкие нервы. С конём проще.',
                kk: 'Піл гамбиті: шахқа жол беріп, патшамен f1 шаршысына шығасыз. Олай ойнайды, бірақ жүйке мықты болуы керек. Атпен жүрген оңайырақ.',
              },
            },
          ],
          wrong: [
            {
              san: 'd4',
              text: {
                en: 'The centre looks lovely, but the queen gives check on h4, and your king has to step to e2 in front of everybody.',
                ru: 'Центр красивый, но ферзь даёт шах с h4, и королю придётся выйти на e2 у всех на виду.',
                kk: 'Орталық әдемі, бірақ уәзір h4 шаршысынан шах береді де, патша бәрінің көзінше e2 шаршысына шығуға мәжбүр.',
              },
            },
          ],
        },
        {
          san: 'g5',
          text: {
            en: 'Black holds the pawn and plans g4 against your knight. But look what has moved so far: only pawns, and those in front of the place where the king would like to live.',
            ru: 'Чёрные держат пешку и готовят g4 против коня. Но посмотрите, что сдвинулось: одни пешки, причём те, за которыми хотел бы спрятаться король.',
            kk: 'Қаралар сарбазды ұстап, атыңызға қарсы g4 жүрісін дайындады. Бірақ не қозғалғанына қараңыз: тек сарбаздар, оның үстіне патша тасаланғысы келетіндері.',
          },
          arrows: [
            ['g5', 'f4'],
            ['g5', 'g4'],
          ],
          squares: ['g8', 'h8'],
        },
        {
          san: 'h4',
          lead: {
            en: 'A chain of pawns is attacked where it begins. Which of yours can reach it?',
            ru: 'Цепочку пешек бьют там, где она держится. Какая из ваших до неё дотянется?',
            kk: 'Сарбаз тізбегін тірегінен соғады. Сіздің қай сарбазыңыз оған жетеді?',
          },
          text: {
            en: 'If Black supports g5 with h6, you exchange there, and the rook on h1 looks at an unprotected rook on h8. So Black must push on. Wait a move, and h6 would make the wall solid.',
            ru: 'Если чёрные поддержат g5 ходом h6, вы разменяетесь, и ладья h1 заберёт ладью h8. Значит, пешке надо идти дальше. Промедлите ход — и после h6 стена окрепнет.',
            kk: 'Қаралар g5 сарбазын h6 жүрісімен қолдаса, айырбастайсыз да, h1 турасы h8 турасын алады. Демек, сарбаз әрі қарай жүруге мәжбүр. Бір жүріс кешіксеңіз, h6 жүрісінен кейін қабырға бекиді.',
          },
          arrows: [
            ['h4', 'g5'],
            ['h1', 'h8'],
          ],
          squares: ['g5'],
          also: [
            {
              san: 'd4',
              text: {
                en: 'A good move for the centre. Black will push g4 all the same, and then you decide whether to give the knight or to jump to e5.',
                ru: 'Хороший ход в центре. Чёрные всё равно сыграют g4, и тогда решать вам: отдать коня или прыгнуть на e5.',
                kk: 'Орталықтағы жақсы жүріс. Қаралар бәрібір g4 деп жүреді, сонда атты беру не e5 шаршысына секіру — сіздің шешіміңіз.',
              },
            },
            {
              san: 'Nc3',
              text: {
                en: 'Modern and tricky: development first. It has many sharp branches; the h-pawn forces Black to show the plan at once.',
                ru: 'Современно и хитро: сначала развитие. Там много острых ответвлений, а пешка h сразу заставляет чёрных раскрыть карты.',
                kk: 'Заманауи әрі айлалы: алдымен тас шығару. Онда өткір тармақ көп, ал h сарбазы қараларды жоспарын бірден ашуға мәжбүр етеді.',
              },
            },
          ],
        },
        {
          san: 'g4',
          text: {
            en: 'The pawn attacks your knight, and the square g5 is free again. The pawn on f4, however, has lost its supporter: it stands alone now.',
            ru: 'Пешка напала на коня, поле g5 снова свободно. Зато пешка f4 лишилась поддержки: теперь она стоит одна.',
            kk: 'Сарбаз атқа шабуыл жасады, g5 шаршысы қайтадан бос. Есесіне f4 сарбазы тіреусіз қалды: енді ол жалғыз тұр.',
          },
          arrows: [['g4', 'f3']],
          squares: ['f4'],
        },
        {
          san: 'Ne5',
          lead: {
            en: 'Your knight is attacked. Go forward with it, to a square from which it hits two pawns.',
            ru: 'Конь под боем. Идите им вперёд, на поле, откуда он бьёт сразу на две пешки.',
            kk: 'Ат шабуыл астында. Онымен алға, екі сарбазға бірден шабуыл жасайтын шаршыға жүріңіз.',
          },
          text: {
            en: 'The knight attacks g4 and f7 from the middle of the board. Back on g1 it would undo everything, and Black would have a free move for d5. No black pawn can chase it quickly except with d6.',
            ru: 'Из центра конь бьёт на g4 и на f7. На g1 он вернул бы всё к началу, а чёрные получили бы даром ход d5. Прогнать его могут только пешкой d6.',
            kk: 'Ат тақтаның ортасынан g4 пен f7 сарбаздарын көздейді. g1 шаршысына қайтса, бәрі басынан басталып, қаралар d5 жүрісін тегін жасар еді. Оны тек d6 сарбазы қуа алады.',
          },
          arrows: [
            ['e5', 'g4'],
            ['e5', 'f7'],
          ],
          squares: ['f7', 'g4'],
          wrong: [
            {
              san: 'Ng1',
              text: {
                en: 'You have spent three moves with this knight and it is home again. Black answers d5, and all the black pieces come out at once.',
                ru: 'Конь сделал столько ходов и снова дома. Чёрные отвечают d5, и все их фигуры выходят разом.',
                kk: 'Ат талай жүріп, қайтадан үйінде қалды. Қаралар d5 деп жауап береді де, барлық тасы бірден шығады.',
              },
            },
            {
              san: 'Nd4',
              text: {
                en: 'The knight is safe but attacks neither g4 nor f7. Black has time for d5 and nothing to be afraid of.',
                ru: 'Конь цел, но ни на g4, ни на f7 не нападает. Чёрные успевают сыграть d5, и бояться им нечего.',
                kk: 'Ат аман, бірақ g4 сарбазына да, f7 сарбазына да шабуыл жасамайды. Қаралар d5 деп үлгереді, енді қорқатын ештеңесі жоқ.',
              },
            },
          ],
        },
        {
          san: 'h5',
          mistake: true,
          text: {
            en: 'Black clings to the pawn on g4, as most people do, and that is a mistake: f7 is left to the king alone. Right was the knight to f6; you would play d4 against it and win the pawn on f4 back.',
            ru: 'Чёрные вцепились в пешку g4, как делает большинство, и это ошибка: f7 остаётся на попечении одного короля. Верно было вывести коня на f6; тогда играйте d4 и отыгрывайте пешку f4.',
            kk: 'Қаралар көбі сияқты g4 сарбазына жабысты, бұл — қате: f7 сарбазы жалғыз патшаның қарауында қалды. Атты f6 шаршысына шығару дұрыс еді, оған d4 деп жауап беріп, f4 сарбазын қайтарар едіңіз.',
          },
          arrows: [
            ['h5', 'g4'],
            ['g8', 'f6'],
          ],
          squares: ['f7'],
        },
        {
          san: 'Bc4',
          lead: {
            en: 'One attacker already looks at f7. Bring the second.',
            ru: 'На f7 уже смотрит одна фигура. Подведите вторую.',
            kk: 'f7 сарбазына бір тас қарап тұр. Екіншісін әкеліңіз.',
          },
          text: {
            en: 'Knight and bishop together attack f7, and Black has to find a defence that hurts. Protect e4 with a slow move instead, and d6 would drive your knight away while nothing is threatened.',
            ru: 'Конь и слон вместе бьют на f7, и любая защита причинит чёрным неудобства. А после медленного хода они сыграли бы d6 и прогнали коня, который ничем не грозит.',
            kk: 'Ат пен піл f7 сарбазын бірге көздеп тұр, қандай қорғаныс болса да, қараларға ыңғайсыз. Баяу жүрсеңіз, олар d6 деп, ештеңеге қауіп төндірмеген атты қуып жіберер еді.',
          },
          arrows: [
            ['c4', 'f7'],
            ['e5', 'f7'],
          ],
          squares: ['f7'],
        },
        {
          san: 'Nh6',
          text: {
            en: 'The knight protects f7 and g4 from the edge of the board. It does its duty, but your bishop on c1 has it in view as soon as the pawn on f4 falls.',
            ru: 'С края доски конь защищает f7 и g4. Службу он несёт, но как только падёт пешка f4, на него посмотрит ваш слон c1.',
            kk: 'Ат тақтаның шетінен f7 мен g4 сарбаздарын қорғады. Қызметін атқарып тұр, бірақ f4 сарбазы құласа, оған c1 піліңіз қарайды.',
          },
          arrows: [
            ['h6', 'f7'],
            ['h6', 'g4'],
          ],
          squares: ['f4'],
        },
        {
          san: 'd4',
          lead: {
            en: 'Your knight stands without support, and a bishop is asleep. One pawn move helps both.',
            ru: 'Конь стоит без поддержки, а один слон спит. Помогите обоим одним ходом пешки.',
            kk: 'Ат тіреусіз тұр, ал бір піл ұйықтап жатыр. Сарбаздың бір жүрісімен екеуіне де көмектесіңіз.',
          },
          text: {
            en: 'The full centre at last, and the bishop from c1 attacks f4. The pawn also holds your knight on e5. Bring the other knight out first, and Black plays f3 while that bishop still sees nothing.',
            ru: 'Наконец полный центр, и слон c1 бьёт на f4. К тому же пешка поддержала коня e5. А выйди сначала другой конь, чёрные успели бы сыграть f3.',
            kk: 'Ақыры толық орталық, c1 пілі f4 сарбазын көздеп тұр. Сарбаз e5 шаршысындағы атты да қолдады. Алдымен екінші ат шықса, қаралар f3 деп үлгерер еді.',
          },
          arrows: [
            ['d4', 'e5'],
            ['c1', 'f4'],
          ],
          squares: ['f4'],
          wrong: [
            {
              san: 'Nc3',
              text: {
                en: 'A developing move, but Black answers with the pawn to f3, and your knight on e5 has neither support nor a good way back.',
                ru: 'Фигура вышла, но чёрные отвечают пешкой на f3, а коня e5 никто не поддерживает и отступить ему трудно.',
                kk: 'Тас шықты, бірақ қаралар сарбазын f3 шаршысына жылжытады, ал e5 шаршысындағы атта тірек те, жақсы шегінетін жер де жоқ.',
              },
            },
          ],
        },
        {
          san: 'd6',
          text: {
            en: 'Your knight must go. Black hopes for a sacrifice on f7: it looks tempting and is just a little short.',
            ru: 'Коню пора уходить. Чёрные надеются, что вы отдадите фигуру на f7: это заманчиво, но атаки там не хватает.',
            kk: 'Атқа кететін уақыт келді. Қаралар f7 шаршысында тас құрбан етесіз деп үміттенеді: қызықтырады, бірақ шабуылға күш жетпейді.',
          },
          arrows: [['d6', 'e5']],
          squares: ['e5', 'f7'],
        },
        {
          san: 'Nd3',
          lead: {
            en: 'Resist the capture on f7. Retreat so that the knight still attacks a pawn.',
            ru: 'Удержитесь от взятия на f7. Отступите так, чтобы конь всё ещё нападал на пешку.',
            kk: 'f7 шаршысында алудан бас тартыңыз. Ат әлі де бір сарбазды көздейтіндей етіп шегініңіз.',
          },
          text: {
            en: 'The knight joins the bishop from c1 against f4: two attackers, no defender. On f7 you would have given two pieces for a rook and a pawn, and the attack would have died.',
            ru: 'Конь вместе со слоном c1 бьёт на f4: нападают двое, защитников нет. А на f7 вы отдали бы две фигуры за ладью и пешку, и атака бы угасла.',
            kk: 'Ат c1 пілімен бірге f4 сарбазына шабуыл жасады: шабуылдаушы екеу, қорғаушы жоқ. Ал f7 шаршысында бір тура мен сарбаз үшін екі тас берер едіңіз де, шабуыл сөнер еді.',
          },
          arrows: [
            ['d3', 'f4'],
            ['c1', 'f4'],
          ],
          squares: ['f4'],
          wrong: [
            {
              san: 'Nxf7',
              text: {
                en: 'Black takes, you take with check, the king takes. Two pieces for a rook, and yours are too few now to trouble that king.',
                ru: 'Чёрные берут, вы берёте с шахом, король берёт. Две фигуры за ладью, а чтобы тревожить короля, ваших осталось мало.',
                kk: 'Қаралар алады, сіз шахпен аласыз, патша алады. Бір тура үшін екі тас бердіңіз, ал патшаны мазалауға қалған тастарыңыз аз.',
              },
            },
          ],
        },
        {
          san: 'f3',
          text: {
            en: 'The pawn cannot be saved, so it sells itself dearly: it breaks the pawns before your king. But those pawns were not going to be his home anyway.',
            ru: 'Пешку не спасти, и она продаёт себя дорого: ломает пешки у вашего короля. Но он и не собирался за ними жить.',
            kk: 'Сарбазды құтқару мүмкін емес, сондықтан ол өзін қымбатқа сатты: патшаңыздың алдындағы сарбаздарды бұзады. Бірақ патша онсыз да сол жерде тұрмақшы емес еді.',
          },
          arrows: [['f3', 'g2']],
          squares: ['g2'],
        },
        {
          san: 'gxf3',
          lead: {
            en: 'A black pawn stands right in front of your camp. Remove it before it goes on.',
            ru: 'Чёрная пешка стоит у самых ваших ворот. Уберите её, пока не пошла дальше.',
            kk: 'Қара сарбаз дәл қақпаңыздың алдында тұр. Әрі кетпей тұрғанда оны алып тастаңыз.',
          },
          text: {
            en: 'You are level in pawns again, and the g-file will be open soon. Leave it, and it takes on g2 with an attack on your rook. The bishop from c1 now has the whole diagonal to h6.',
            ru: 'По пешкам снова равенство, а вертикаль g скоро откроется. Не возьмёте — пешка сама возьмёт на g2 и нападёт на ладью. А слон c1 теперь видит всю диагональ до h6.',
            kk: 'Сарбаз саны қайтадан тең, ал g тік жолы жақында ашылады. Алмасаңыз, ол g2 сарбазын алып, тураға шабуыл жасайды. c1 пілі енді h6 шаршысына дейінгі бүкіл диагональды көреді.',
          },
          arrows: [
            ['f3', 'g4'],
            ['c1', 'h6'],
          ],
          squares: ['h6'],
        },
        {
          san: 'Be7',
          text: {
            en: 'The bishop attacks h4, and a check there would drive your king from e1. You need not prevent it: ask first where he would go.',
            ru: 'Слон нападает на h4, а оттуда последует и шах. Мешать этому не обязательно: сначала решите, куда пойдёт король.',
            kk: 'Піл h4 сарбазына шабуыл жасады, сол жерден шах та беріледі. Оған кедергі болу міндетті емес: алдымен патша қайда баратынын шешіңіз.',
          },
          arrows: [
            ['e7', 'h4'],
            ['h4', 'e1'],
          ],
          squares: ['h4'],
        },
        {
          san: 'Be3',
          lead: {
            en: 'Your king will leave by d2. Bring out the bishop so that it does not stand in his way.',
            ru: 'Король уйдёт через d2. Выведите слона так, чтобы он не мешал.',
            kk: 'Патша d2 арқылы кетеді. Пілді оның жолын бөгемейтіндей етіп шығарыңыз.',
          },
          text: {
            en: 'You let the pawn on h4 go. In exchange the bishop protects d4, eyes the knight on h6, and d2 is ready for the king. Every black move with the bishop is a move not made by the sleeping queenside.',
            ru: 'Пешку h4 вы отпускаете. Зато слон защищает d4, смотрит на коня h6, а поле d2 готово для короля. Каждый ход чёрного слона — это ход, которого не сделал их ферзевый фланг.',
            kk: 'h4 сарбазын жібересіз. Есесіне піл d4 сарбазын қорғап, h6 шаршысындағы атқа қарап тұр, ал d2 шаршысы патшаға дайын. Қара пілдің әр жүрісі — ұйқыдағы уәзір қанаты жасамаған жүріс.',
          },
          arrows: [
            ['e3', 'd4'],
            ['e3', 'h6'],
          ],
          squares: ['d2'],
          also: [
            {
              san: 'Bf4',
              text: {
                en: 'The bishop is active and d2 stays free. From e3 it guards d4 as well, and that matters when Black’s knight comes to c6.',
                ru: 'Слон активен, и d2 свободно. С e3 он ещё и защищает d4, а это важно, когда чёрный конь выйдет на c6.',
                kk: 'Піл белсенді, d2 шаршысы да бос. Ал e3 шаршысынан ол d4 сарбазын да қорғайды: қара ат c6 шаршысына шыққанда бұл керек болады.',
              },
            },
          ],
        },
        {
          san: 'Bxh4+',
          text: {
            en: 'A pawn with check. But the bishop has gone far from its king, and it stands on a file where your rook has been waiting since the first move.',
            ru: 'Пешка с шахом. Но слон ушёл далеко от своего короля и встал на вертикаль, где с первого хода ждёт ваша ладья.',
            kk: 'Сарбаз шахпен алынды. Бірақ піл өз патшасынан алыстап, тураңыз бірінші жүрістен бері күтіп тұрған тік жолға шықты.',
          },
          arrows: [
            ['h4', 'e1'],
            ['h1', 'h4'],
          ],
          squares: ['h4'],
        },
        {
          san: 'Kd2',
          lead: {
            en: 'Your king has a quiet square behind the centre, and leaving e1 connects the queen with the rook.',
            ru: 'У короля есть спокойное поле за центром. Уйдя туда, он ещё и соединит ферзя с ладьёй.',
            kk: 'Патшаға орталықтың артында тыныш шаршы бар. Сонда барса, уәзір мен тураны да қосады.',
          },
          text: {
            en: 'A strange sight, but nobody can get at him: pawns and pieces stand around, and Black has three pieces at home. On f1 he would have stood in the way of the attack along the g- and h-files.',
            ru: 'Зрелище странное, но добраться до него некому: вокруг свои пешки и фигуры, а у чёрных почти весь ферзевый фланг дома. На f1 он сам мешал бы атаке по вертикалям g и h.',
            kk: 'Оғаш көрінеді, бірақ оған ешкім жете алмайды: айналасында өз тастары, ал қаралардың уәзір қанаты түгел дерлік орнында. f1 шаршысында ол g мен h тік жолдарындағы шабуылға өзі кедергі болар еді.',
          },
          arrows: [
            ['d1', 'h1'],
            ['h1', 'h4'],
          ],
          squares: ['d2'],
          wrong: [
            {
              san: 'Rxh4',
              text: {
                en: 'Tempting, but the queen takes back with check, and you have given a rook for a bishop. The file will still be yours later.',
                ru: 'Заманчиво, но ферзь берёт в ответ с шахом, и ладья отдана за слона. А вертикаль и так останется вашей.',
                kk: 'Қызықтырады, бірақ уәзір шахпен қайтарып алады, сонда піл үшін тура бердіңіз. Тік жол бәрібір кейін де сіздікі.',
              },
            },
          ],
        },
      ],
      end: {
        text: {
          en: 'You are a pawn down with the better pieces. Bring the knight to c3, the queen to f3 when the pawns there are exchanged, and the other rook to g1 or f1. The knight on h6 and the pawn on h5 are your targets. Do not exchange queens: your king is safe, and Black’s is not.',
          ru: 'У вас на пешку меньше, но фигуры лучше. Выводите коня на c3, ферзя на f3, когда там разменяются пешки, вторую ладью на g1 или f1. Цели — конь h6 и пешка h5. Ферзей не меняйте: ваш король в безопасности, а чёрный нет.',
          kk: 'Бір сарбазыңыз кем, бірақ тастарыңыз жақсырақ тұр. Атты c3 шаршысына, сарбаздар айырбасталған соң уәзірді f3 шаршысына, екінші тураны g1 не f1 шаршысына шығарыңыз. Нысана — h6 шаршысындағы ат пен h5 сарбазы. Уәзірлерді айырбастамаңыз: патшаңыз қауіпсіз, ал қара патша олай емес.',
        },
        arrows: [
          ['b1', 'c3'],
          ['d1', 'f3'],
          ['e3', 'h6'],
          ['h1', 'h4'],
        ],
      },
    },
    {
      id: 'weak-diagonal',
      kind: 'trap',
      title: {
        en: 'The support that opens the king: 4…f6',
        ru: 'Опора, которая открывает короля: 4…f6',
        kk: 'Патшаны ашатын тірек: 4…f6',
      },
      about: {
        en: 'Black does not want to push the g-pawn and props it up with the f-pawn. That opens the diagonal from h5 to the black king. You give a knight for two pawns and get it back soon, and by then the king stands in the middle of the board.',
        ru: 'Чёрные не хотят двигать пешку g и подпирают её пешкой f. Так открывается диагональ от h5 до их короля. Вы отдаёте коня за две пешки, скоро возвращаете его, а король к тому времени стоит посреди доски.',
        kk: 'Қаралар g сарбазын жылжытқысы келмей, оны f сарбазымен тірейді. Сонда h5 шаршысынан өз патшасына дейінгі диагональ ашылады. Сіз екі сарбаз үшін атты бересіз, оны жақында қайтарасыз, ал ол кезде қара патша тақтаның ортасында тұрады.',
      },
      from: { line: 'main', move: '4. h4' },
      moves: [
        {
          san: 'f6',
          mistake: true,
          text: {
            en: 'It protects g5 and looks firm. It is a mistake: the last pawn that covered the king on the diagonal from h5 has stepped aside, and the knight has lost f6.',
            ru: 'Пешка g5 защищена, всё вроде крепко. Но это ошибка: пешка, которая закрывала короля на диагонали от h5, ушла, а у коня отняли поле f6.',
            kk: 'g5 сарбазы қорғалды, берік сияқты. Бірақ бұл — қате: h5 шаршысынан келетін диагональда патшаны жауып тұрған сарбаз кетті, ал аттан f6 шаршысы тартып алынды.',
          },
          arrows: [
            ['f6', 'g5'],
            ['d1', 'h5'],
            ['h5', 'e8'],
          ],
          squares: ['e8', 'f7'],
        },
        {
          san: 'Nxg5',
          offer: true,
          lead: {
            en: 'The way for your queen to h5 is blocked by your own knight. Move it so that it does not cost time.',
            ru: 'Дорогу ферзю на h5 закрывает ваш же конь. Уберите его так, чтобы не терять времени.',
            kk: 'Уәзірдің h5 шаршысына баратын жолын өз атыңыз жауып тұр. Оны уақыт жоғалтпай алып кетіңіз.',
          },
          text: {
            en: 'You sacrifice the knight for a pawn and open the diagonal for your queen. If Black takes, the check on h5 brings the king out. Retreat or defend instead, and Black covers the hole with a queen on e7 and is a pawn up in peace.',
            ru: 'Вы жертвуете коня за пешку и открываете дорогу ферзю. Возьмут — шах с h5 вытащит короля. А после тихого хода чёрные закроют дыру и спокойно останутся с лишней пешкой.',
            kk: 'Бір сарбаз үшін атты құрбан етіп, уәзірге жол ашасыз. Алса, h5 шаршысынан берілген шах патшаны сыртқа шығарады. Ал тыныш жүрсеңіз, қаралар тесікті жауып, артық сарбазымен алаңсыз қалады.',
          },
          arrows: [
            ['d1', 'h5'],
            ['h5', 'e8'],
          ],
          squares: ['h5'],
          wrong: [
            {
              san: 'Nc3',
              text: {
                en: 'A piece comes out, but the weakness will not wait: Black closes the hole with d6 and the bishop on g7, and the chance is gone.',
                ru: 'Фигура вышла, но слабость ждать не станет: чёрные сыграют d6, поставят слона на g7, и случай упущен.',
                kk: 'Тас шықты, бірақ әлсіз жер күтіп тұрмайды: қаралар d6 деп жүріп, пілін g7 шаршысына қояды да, сәт өтіп кетеді.',
              },
            },
          ],
        },
        {
          san: 'fxg5',
          mistake: true,
          text: {
            en: 'Black takes, and that is the second mistake: between h5 and e8 there is nothing left. The h-pawn on h5 would at least have kept your queen out.',
            ru: 'Чёрные взяли, и это вторая ошибка: между h5 и e8 не осталось никого. Ход пешкой на h5 хотя бы не пустил бы туда вашего ферзя.',
            kk: 'Қаралар алды, бұл — екінші қате: h5 пен e8 арасында ешкім қалмады. Сарбазын h5 шаршысына жүргізсе, ең болмаса уәзіріңізді ол жерге жібермес еді.',
          },
          squares: ['f7', 'g6', 'h5'],
        },
        {
          san: 'Qh5+',
          lead: {
            en: 'You gave the knight for this diagonal. Use it before Black covers it.',
            ru: 'Ради этой диагонали вы и отдали коня. Используйте её, пока не закрыли.',
            kk: 'Атты осы диагональ үшін бердіңіз. Жабылып қалмай тұрғанда пайдаланыңыз.',
          },
          text: {
            en: 'There is only one legal answer: the king steps to e7 and shuts in his own queen and bishop. Take on g5 with the pawn instead, and the queen on e7 would hold everything.',
            ru: 'Ответ возможен один: король идёт на e7 и запирает собственных ферзя и слона. Возьмёте вместо этого пешкой на g5 — чёрный ферзь с e7 всё удержит.',
            kk: 'Жауап біреу-ақ: патша e7 шаршысына шығып, өз уәзірі мен пілін қамап тастайды. Оның орнына g5 шаршысында сарбазбен алсаңыз, қара уәзір e7 шаршысынан бәрін ұстап қалар еді.',
          },
          arrows: [
            ['h5', 'e8'],
            ['e8', 'e7'],
          ],
          squares: ['e7'],
        },
        {
          san: 'Ke7',
          text: {
            en: 'The king is in front of his whole army, and nobody behind him can come out. All that stands between him and your queen now is the pawn on g5.',
            ru: 'Король стоит впереди всего войска, и никто за его спиной не может выйти. Между ним и ферзём осталась одна пешка g5.',
            kk: 'Патша бүкіл әскерінің алдында тұр, артындағы ешкім шыға алмайды. Оны уәзіріңізден бөліп тұрған — жалғыз g5 сарбазы.',
          },
          arrows: [['h5', 'g5']],
          squares: ['e7', 'g5'],
        },
        {
          san: 'Qxg5+',
          lead: {
            en: 'Give the next check so that a pawn comes with it.',
            ru: 'Дайте следующий шах так, чтобы заодно взять пешку.',
            kk: 'Келесі шахты бір сарбазды алып беріңіз.',
          },
          text: {
            en: 'The second pawn for the knight. If the king steps aside to e8, you give check on h5 again; the knight on f6 is his only real shield, and a pawn can hit it.',
            ru: 'Вторая пешка за коня. Отойдёт король на e8 — снова шах с h5. Настоящий щит у него один — конь на f6, а по нему может ударить пешка.',
            kk: 'Ат үшін екінші сарбаз. Патша e8 шаршысына кетсе, h5 шаршысынан тағы шах бересіз. Оның нағыз қалқаны біреу — f6 шаршысындағы ат, ал оған сарбаз соққы бере алады.',
          },
          arrows: [
            ['g5', 'e7'],
            ['e4', 'e5'],
          ],
          squares: ['f6'],
          wrong: [
            {
              san: 'Bc4',
              text: {
                en: 'It threatens mate on f7, but Black has d5: the pawn stops the bishop and lets out the other one. Take the pawn with check first.',
                ru: 'Грозит мат с f7, но у чёрных есть d5: пешка останавливает слона и выпускает своего. Сначала возьмите пешку с шахом.',
                kk: 'f7 шаршысында мат қаупі бар, бірақ қараларда d5 жүрісі бар: сарбаз пілді тоқтатып, өз піліне жол ашады. Алдымен сарбазды шахпен алыңыз.',
              },
            },
          ],
        },
        {
          san: 'Nf6',
          text: {
            en: 'The shield is up. But it is pinned: behind the knight stands the king, and behind the king the queen. A pinned piece should be attacked by a pawn.',
            ru: 'Щит поставлен. Но он связан: за конём король, а за королём ферзь. На связанную фигуру лучше всего нападать пешкой.',
            kk: 'Қалқан қойылды. Бірақ ол байлаулы: аттың артында патша, патшаның артында уәзір. Байланған тасқа сарбазбен шабуылдаған жақсы.',
          },
          arrows: [
            ['g5', 'f6'],
            ['f6', 'e7'],
          ],
          squares: ['f6'],
        },
        {
          san: 'e5',
          lead: {
            en: 'A pinned knight and a pawn that can reach it. Do not let the pin go to waste.',
            ru: 'Связанный конь и пешка, которая до него достаёт. Не упустите связку.',
            kk: 'Байланған ат пен оған жететін сарбаз. Байламды босқа жібермеңіз.',
          },
          text: {
            en: 'The knight cannot leave, so you win the piece back. Quiet development would give Black the rook on g8 with an attack on your queen, and the shield would hold.',
            ru: 'Конь уйти не может, и фигуру вы возвращаете. А дай вы чёрным передышку, ладья с g8 напала бы на ферзя, и щит бы устоял.',
            kk: 'Ат кете алмайды, сондықтан тасты қайтарасыз. Қараларға тыныстауға мүмкіндік берсеңіз, тура g8 шаршысынан уәзірге шабуыл жасап, қалқан сақталар еді.',
          },
          arrows: [['e5', 'f6']],
          squares: ['f6', 'e7'],
          wrong: [
            {
              san: 'Qxf4',
              text: {
                en: 'A third pawn, but the pin is gone. Black has time for d6 and a move with a rook or a bishop, and keeps the extra piece.',
                ru: 'Третья пешка, но связки больше нет. Чёрные успеют сыграть d6 и вывести фигуры, а лишний конь останется у них.',
                kk: 'Үшінші сарбаз, бірақ байлам жоғалды. Қаралар d6 деп, тастарын шығарып үлгереді, артық аты да өзінде қалады.',
              },
            },
            {
              san: 'Nc3',
              text: {
                en: 'Good in general, slow here: the rook comes to g8 and hits your queen, and the pin that wins the knight is broken.',
                ru: 'Вообще ход хороший, но здесь медленный: ладья с g8 нападёт на ферзя, и связка, которая выигрывала коня, исчезнет.',
                kk: 'Жалпы жақсы жүріс, бірақ мұнда баяу: тура g8 шаршысынан уәзірге шабуыл жасайды да, атты ұтатын байлам жойылады.',
              },
            },
          ],
        },
        {
          san: 'Kf7',
          text: {
            en: 'The king steps out of the pin and protects the knight. It does not help: a pawn attacks a knight, so protection counts for nothing.',
            ru: 'Король вышел из-под связки и защитил коня. Не помогает: коня бьёт пешка, а от пешки защита не спасает.',
            kk: 'Патша байламнан шығып, атты қорғады. Бұл көмектеспейді: атқа сарбаз шабуылдап тұр, сарбаздан қорғаныс құтқармайды.',
          },
          arrows: [
            ['f7', 'f6'],
            ['e5', 'f6'],
          ],
          squares: ['f6'],
        },
        {
          san: 'exf6',
          lead: {
            en: 'Take the piece you have been working for.',
            ru: 'Возьмите фигуру, ради которой трудились.',
            kk: 'Соншама еңбек сіңірген тасыңызды алыңыз.',
          },
          text: {
            en: 'A knight for a knight, and you have a pawn on f6 that Black must deal with. Count what is developed on the other side: nothing but the king.',
            ru: 'Конь за коня, да ещё пешка f6, с которой надо что-то делать. Посчитайте, кто у чёрных вышел в игру: один король.',
            kk: 'Атқа ат, оның үстіне қаралар бірдеңе істеуі керек f6 сарбазы бар. Қаралардан ойынға кім шыққанын санаңыз: жалғыз патша.',
          },
          arrows: [
            ['g5', 'g7'],
            ['f1', 'c4'],
          ],
          squares: ['f7'],
        },
        {
          san: 'Qxf6',
          text: {
            en: 'Black offers the exchange of queens. Material is level. Still, you need not take at once: the king on f7 is on another open diagonal.',
            ru: 'Чёрные предлагают размен ферзей. Материал равен. Но брать сразу не обязательно: король f7 стоит ещё на одной открытой диагонали.',
            kk: 'Қаралар уәзірлерді айырбастауды ұсынды. Материал тең. Бірақ бірден алу міндетті емес: f7 шаршысындағы патша тағы бір ашық диагональда тұр.',
          },
          arrows: [
            ['f6', 'g5'],
            ['f1', 'c4'],
            ['c4', 'f7'],
          ],
          squares: ['f7'],
        },
        {
          san: 'Bc4+',
          lead: {
            en: 'Before queens come off, bring out a piece with check.',
            ru: 'Прежде чем менять ферзей, выведите фигуру с шахом.',
            kk: 'Уәзірлерді айырбастамай тұрып, бір тасты шахпен шығарыңыз.',
          },
          text: {
            en: 'A free developing move: the king has to go back to e7 or allow the bishop to take on d5 with check. After that the exchange on f6 comes on your terms, and the lonely pawn on f4 falls next.',
            ru: 'Фигура вышла даром: королю идти на e7, а если закроются пешкой d5, слон возьмёт её с шахом. Потом размен на f6 пройдёт на ваших условиях, а следом упадёт и одинокая пешка f4.',
            kk: 'Тас тегін шықты: патша e7 шаршысына қайтуы керек, ал d5 сарбазымен жапса, піл оны шахпен алады. Содан кейін f6 шаршысындағы айырбас сіздің шартыңызбен өтеді, артынан жалғыз f4 сарбазы да құлайды.',
          },
          arrows: [
            ['c4', 'f7'],
            ['g5', 'f6'],
            ['g5', 'f4'],
          ],
          squares: ['d5', 'f4'],
        },
      ],
      end: {
        text: {
          en: 'Material is level, but look at the board: Black has nobody out, and the pawn on f4 will fall. Exchange queens on f6 when it draws the king forward, then play d4 and take on f4 with the bishop. Knight to c3, castle long, and the rooks have open files to chase him.',
          ru: 'Материал равен, но взгляните на доску: у чёрных никто не вышел, а пешка f4 обречена. Меняйте ферзей на f6, когда это вытащит короля вперёд, играйте d4 и берите на f4 слоном. Конь на c3, длинная рокировка — и ладьи погонят короля по открытым линиям.',
          kk: 'Материал тең, бірақ тақтаға қараңыз: қаралардың ешбір тасы шыққан жоқ, f4 сарбазы да құлайды. Патшаны алға шығаратын кезде f6 шаршысында уәзірлерді айырбастап, d4 деп жүріңіз де, f4 сарбазын пілмен алыңыз. Ат c3 шаршысына, ұзын рокировка — тураларға ашық жолдар дайын.',
        },
        arrows: [
          ['g5', 'f6'],
          ['d2', 'd4'],
          ['b1', 'c3'],
        ],
      },
    },
    {
      id: 'queen-loses-time',
      kind: 'line',
      title: {
        en: 'The pawn given back: 3…d5',
        ru: 'Пешку возвращают: 3…d5',
        kk: 'Сарбаз қайтарылды: 3…d5',
      },
      about: {
        en: 'A sensible opponent does not cling to the pawn but opens the centre. The careless part comes next: the queen takes on d5 and has to run from your knight. You get the pawn on f4 back and stand better, with no risk at all.',
        ru: 'Разумный соперник не цепляется за пешку, а вскрывает центр. Но дальше он неосторожен: ферзь берёт на d5 и убегает от вашего коня. Вы отыгрываете пешку f4 и стоите лучше, причём без всякого риска.',
        kk: 'Ақылды қарсылас сарбазға жабыспай, орталықты ашады. Бірақ әрі қарай абайламайды: уәзір d5 сарбазын алып, атыңыздан қашады. Сіз f4 сарбазын қайтарып, жақсырақ позицияға шығасыз, тәуекел де жоқ.',
      },
      from: { line: 'main', move: '3. Nf3' },
      moves: [
        {
          san: 'd5',
          text: {
            en: 'The classical cure for every gambit: give the pawn back and open lines for your own pieces. The bishop on c8 can come out, and e4 is attacked.',
            ru: 'Старое лекарство от любого гамбита: верни пешку и открой линии своим фигурам. Слон c8 на свободе, пешка e4 под боем.',
            kk: 'Кез келген гамбитке қарсы ескі ем: сарбазды қайтарып, өз тастарына жол ашу. c8 пілі босады, e4 сарбазы шабуыл астында.',
          },
          arrows: [
            ['d5', 'e4'],
            ['c8', 'g4'],
          ],
          squares: ['e4'],
        },
        {
          san: 'exd5',
          lead: {
            en: 'Your centre pawn is attacked. Take, and see which black piece wants to take back.',
            ru: 'Центральная пешка под боем. Возьмите и посмотрите, кто захочет взять в ответ.',
            kk: 'Орталықтағы сарбазыңыз шабуыл астында. Алыңыз да, кім қайтарып алғысы келетінін көріңіз.',
          },
          text: {
            en: 'If the knight comes to f6 and attacks d5, put the bishop on c4 and castle. If you pushed to e5 instead, the pawn on f4 would stay alive with g5, and your centre would have a hole on e4.',
            ru: 'Нападёт на d5 конь с f6 — ставьте слона на c4 и рокируйтесь. А пройди вы на e5, пешка f4 осталась бы жить под защитой g5, и у вас появилась бы дыра на e4.',
            kk: 'Ат f6 шаршысынан d5 сарбазына шабуыл жасаса, пілді c4 шаршысына қойып, рокировка жасаңыз. e5 деп өтіп кетсеңіз, f4 сарбазы g5 қорғауында аман қалып, сізде e4 шаршысында тесік пайда болар еді.',
          },
          arrows: [
            ['g8', 'f6'],
            ['f6', 'd5'],
          ],
          squares: ['d5'],
          wrong: [
            {
              san: 'e5',
              text: {
                en: 'The pawn runs past, and Black keeps f4 with g5. You are a pawn down, and your d-pawn cannot open your bishop with an attack any more.',
                ru: 'Пешка проходит мимо, а чёрные удерживают f4 ходом g5. Пешки у вас нет, а линии для фигур так и не открылись.',
                kk: 'Сарбаз жанынан өтіп кетеді, ал қаралар f4 сарбазын g5 жүрісімен сақтайды. Бір сарбазыңыз кем, ал тастарыңызға жол ашылған жоқ.',
              },
            },
          ],
        },
        {
          san: 'Qxd5',
          text: {
            en: 'Black takes with the queen because it is quick. She stands in the middle now, and one of your knights has not moved yet.',
            ru: 'Чёрные взяли ферзём, так быстрее. Теперь он стоит в центре, а один ваш конь ещё не ходил.',
            kk: 'Қаралар уәзірмен алды, солай тезірек. Енді ол орталықта тұр, ал бір атыңыз әлі жүрген жоқ.',
          },
          arrows: [
            ['b1', 'c3'],
            ['c3', 'd5'],
          ],
          squares: ['d5'],
        },
        {
          san: 'Nc3',
          lead: {
            en: 'A queen in the centre is a gift for the side with a sleeping knight.',
            ru: 'Ферзь в центре — подарок тому, у кого ещё дремлет конь.',
            kk: 'Орталықтағы уәзір — аты әлі ұйықтап жатқан жаққа сыйлық.',
          },
          text: {
            en: 'The knight comes out and the queen has to move again: you have gained a whole move. Chase her with a pawn on c4, and you would weaken d4 and keep the knight at home.',
            ru: 'Конь вышел, а ферзю снова ходить: целый ход выигран. Погнав его пешкой c4, вы ослабили бы d4, а конь остался бы дома.',
            kk: 'Ат шықты, ал уәзір тағы жүруге мәжбүр: тұтас бір жүріс ұттыңыз. Оны c4 сарбазымен қусаңыз, d4 шаршысы әлсіреп, ат үйінде қалар еді.',
          },
          arrows: [['c3', 'd5']],
          squares: ['d5'],
          also: [
            {
              san: 'd4',
              text: {
                en: 'The bishop attacks f4 at once. But the queen may stay where she is; with the knight you make her move first.',
                ru: 'Слон сразу нападает на f4. Но ферзь остаётся на месте, а конём вы сначала заставите его уйти.',
                kk: 'Піл f4 сарбазына бірден шабуыл жасайды. Бірақ уәзір орнында қалады, ал атпен оны алдымен кетуге мәжбүр етесіз.',
              },
            },
          ],
        },
        {
          san: 'Qd8',
          text: {
            en: 'Home. A check on e6 would have been more annoying for you. In five moves not one black piece has come out; there is only the pawn on f4.',
            ru: 'Домой. Шах с e6 был бы для вас неприятнее. За пять ходов у чёрных не вышла ни одна фигура, стоит только пешка f4.',
            kk: 'Үйіне қайтты. e6 шаршысынан шах берсе, сізге жайсыздау болар еді. Бес жүрісте қаралардың бірде-бір тасы шықпады, тек f4 сарбазы тұр.',
          },
          squares: ['d8', 'f4'],
        },
        {
          san: 'd4',
          lead: {
            en: 'You are ahead. Take the centre, and open the way to the pawn on f4.',
            ru: 'Вы впереди. Займите центр и откройте дорогу к пешке f4.',
            kk: 'Сіз оздыңыз. Орталықты алып, f4 сарбазына жол ашыңыз.',
          },
          text: {
            en: 'The bishop attacks f4, and Black can only hold it with g5, which would be reckless now with your pieces out. The pawn on d4 also keeps black pieces from c5 and e5.',
            ru: 'Слон бьёт на f4, а удержать её можно только ходом g5: когда ваши фигуры вышли, это безрассудно. Ещё пешка d4 не пускает чёрных на c5 и e5.',
            kk: 'Піл f4 сарбазына шабуыл жасады, оны тек g5 жүрісімен ұстауға болады, ал тастарыңыз шығып қойғанда бұл — ойсыз тәуекел. d4 сарбазы қараларды c5 пен e5 шаршыларына да жібермейді.',
          },
          arrows: [
            ['c1', 'f4'],
            ['d4', 'e5'],
          ],
          squares: ['c5', 'e5'],
          also: [
            {
              san: 'Bc4',
              text: {
                en: 'The bishop belongs on this diagonal, and it will come in two moves. First the pawn, so that f4 is attacked before Black can protect it.',
                ru: 'Слону место на этой диагонали, и через пару ходов он туда придёт. Но сначала пешка: пусть f4 окажется под боем раньше, чем её защитят.',
                kk: 'Пілдің орны осы диагональда, екі жүрістен кейін барады. Бірақ алдымен сарбаз: f4 сарбазы қорғалмай тұрып шабуыл астында қалсын.',
              },
            },
          ],
        },
        {
          san: 'Nf6',
          text: {
            en: 'At last a piece. It guards d5 and h5 against your queen and knight, but it lets the pawn on f4 go.',
            ru: 'Наконец-то фигура. Конь прикрывает d5 и h5, но пешку f4 отпускает.',
            kk: 'Ақыры бір тас шықты. Ат d5 пен h5 шаршыларын жабады, бірақ f4 сарбазын жібереді.',
          },
          arrows: [['f6', 'd5']],
          squares: ['f4'],
        },
        {
          san: 'Bxf4',
          lead: {
            en: 'Nobody defends the gambit pawn any more. Take it with a developing move.',
            ru: 'Гамбитную пешку больше никто не защищает. Возьмите её с развитием.',
            kk: 'Гамбит сарбазын енді ешкім қорғамайды. Оны тас шығара отырып алыңыз.',
          },
          text: {
            en: 'Material is level, and you have three pieces out against one. The bishop looks at c7, too. That is what a gambit is for: the pawn comes back, and the time does not.',
            ru: 'Материал равен, а в игре три ваши фигуры против одной. Слон ещё и смотрит на c7. Для этого гамбит и нужен: пешка вернулась, а время чёрным не вернуть.',
            kk: 'Материал тең, ал ойында бір тасқа қарсы үш тасыңыз бар. Піл c7 сарбазына да қарап тұр. Гамбиттің мәні осы: сарбаз қайтты, ал қаралардың уақыты қайтпайды.',
          },
          arrows: [['f4', 'c7']],
          squares: ['c7'],
        },
        {
          san: 'Be7',
          text: {
            en: 'A modest square, but Black is in a hurry: the king has to get off the e-file before your queen or rook arrives there.',
            ru: 'Скромное поле, но чёрные спешат: королю надо уйти с вертикали e, пока туда не пришли ваш ферзь или ладья.',
            kk: 'Қарапайым шаршы, бірақ қаралар асығыс: уәзіріңіз не тураңыз келгенше патша e тік жолынан кетуі керек.',
          },
          arrows: [['e8', 'g8']],
          squares: ['e8'],
        },
        {
          san: 'Bc4',
          lead: {
            en: 'The rook will soon stand on the f-file. Prepare its target.',
            ru: 'Скоро ладья встанет на вертикаль f. Подготовьте ей цель.',
            kk: 'Жақында тура f тік жолына шығады. Оған нысана дайындаңыз.',
          },
          text: {
            en: 'From here the bishop attacks f7, and after castling your rook will look at the same pawn. On d3 it would aim at h7, which is also good, but f7 is the pawn that only king and rook can guard.',
            ru: 'Отсюда слон бьёт на f7, а после рокировки туда же посмотрит ладья. На d3 он целил бы в h7, тоже неплохо, но f7 защищать труднее.',
            kk: 'Піл осыдан f7 сарбазына шабуылдайды, рокировкадан кейін сол жаққа тура да қарайды. d3 шаршысында ол h7 сарбазын көздер еді, бұл да жаман емес, бірақ f7 сарбазын қорғау қиынырақ.',
          },
          arrows: [
            ['c4', 'f7'],
            ['e1', 'g1'],
          ],
          squares: ['f7'],
          also: [
            {
              san: 'Bd3',
              text: {
                en: 'A good square as well, against h7. In this line everything is turned on f7, where the rook helps.',
                ru: 'Тоже хорошее поле, против h7. В этом варианте всё направлено на f7: там поможет ладья.',
                kk: 'Бұл да жақсы шаршы, h7 сарбазына қарсы. Бұл нұсқада бәрі f7 сарбазына бағытталған: онда тура көмектеседі.',
              },
            },
            {
              san: 'Qd2',
              text: {
                en: 'With the plan to castle long: sharper and quite strong. Here the king goes the short way and frees the rook on the f-file.',
                ru: 'С замыслом рокироваться в длинную: острее и весьма сильно. Здесь король идёт в короткую сторону и выпускает ладью на вертикаль f.',
                kk: 'Ұзын рокировка жасау ойымен: өткірірек әрі едәуір күшті. Мұнда патша қысқа жаққа кетіп, тураны f тік жолына шығарады.',
              },
            },
          ],
        },
        {
          san: 'O-O',
          text: {
            en: 'The black king is in time, but he has only the knight from f6 as company. The whole queenside has yet to be developed.',
            ru: 'Чёрный король успел, но рядом с ним только конь f6. Ферзевый фланг ещё целиком предстоит развить.',
            kk: 'Қара патша үлгерді, бірақ қасында f6 шаршысындағы ат қана бар. Уәзір қанатындағы тастар әлі түгел орнында.',
          },
          squares: ['b8', 'c8', 'g8'],
        },
        {
          san: 'O-O',
          lead: {
            en: 'Your f-pawn has gone. Which piece has been hoping for that since move two?',
            ru: 'Пешки f у вас больше нет. Какая фигура мечтала об этом со второго хода?',
            kk: 'f сарбазыңыз жоқ. Мұны екінші жүрістен бері қай тас армандап еді?',
          },
          text: {
            en: 'The rook comes into the game with this one move, and only your own bishop and knight stand before it. When they jump away, it hits f6 and f7. Your king is as safe as his neighbour.',
            ru: 'Одним ходом ладья вступила в игру, и перед ней только свои слон и конь. Прыгнет конь — и ладья уже бьёт на f6 и f7. А король спрятан не хуже чёрного.',
            kk: 'Бір жүріспен тура ойынға қосылды, алдында тек өз пілі мен аты тұр. Олар кетсе, ол f6 мен f7 шаршыларына соққы береді. Патшаңыз да қара патшадан кем жасырылған жоқ.',
          },
          arrows: [
            ['f1', 'f4'],
            ['f3', 'e5'],
            ['c4', 'f7'],
          ],
          squares: ['f7'],
          also: [
            {
              san: 'Qe2',
              text: {
                en: 'The queen looks at e7 and makes room for a rook on d1. Your king should follow at once.',
                ru: 'Ферзь смотрит на e7 и освобождает d1 для ладьи. Королю стоит сразу последовать в укрытие.',
                kk: 'Уәзір e7 піліне қарап, тураға d1 шаршысын босатады. Содан кейін патшаны бірден жасырған дұрыс.',
              },
            },
          ],
        },
      ],
      end: {
        text: {
          en: 'The gambit has worked without a sacrifice. The knight goes to e5 and opens the rook’s way to f7; the queen to d2 or d3, the other rook to e1. If the bishop pins your knight from g4, h3 asks it to decide. Your only weak point is d4: keep a piece near it.',
          ru: 'Гамбит удался, и пешка вернулась. Конь идёт на e5 и открывает ладье дорогу к f7, ферзь на d2 или d3, вторая ладья на e1. Свяжет слон коня с g4 — спросите его ходом h3. Слабое место у вас одно, пешка d4: держите рядом фигуру.',
          kk: 'Гамбит нәтиже берді, сарбаз да қайтты. Ат e5 шаршысына шығып, тураға f7 сарбазына жол ашады, уәзір d2 не d3 шаршысына, екінші тура e1 шаршысына барады. Піл g4 шаршысынан атты байласа, h3 деп сұраңыз. Әлсіз жеріңіз біреу — d4 сарбазы: қасында бір тас тұрсын.',
        },
        arrows: [
          ['f3', 'e5'],
          ['d1', 'd2'],
          ['a1', 'e1'],
        ],
      },
    },
    {
      id: 'full-centre',
      kind: 'line',
      title: {
        en: 'A centre for nothing: 3…d6',
        ru: 'Центр даром: 3…d6',
        kk: 'Тегін орталық: 3…d6',
      },
      about: {
        en: 'Black takes the pawn, but then plays small natural moves and forgets to hold it. You need no attack and no trick: put two pawns in the centre, take back on f4 and enjoy the better game. This happens more often than all the sharp lines together.',
        ru: 'Чёрные взяли пешку, а дальше делают скромные естественные ходы и забывают её удержать. Ни атаки, ни хитростей не нужно: две пешки в центр, взятие на f4 — и ваша игра лучше. Такое бывает чаще всех острых вариантов.',
        kk: 'Қаралар сарбазды алды, бірақ әрі қарай қарапайым табиғи жүрістер жасап, оны ұстап қалуды ұмытады. Шабуыл да, айла да керек емес: орталыққа екі сарбаз, f4 шаршысында алу — ойыныңыз жақсырақ. Бұл өткір нұсқалардан жиірек кездеседі.',
      },
      from: { line: 'main', move: '3. Nf3' },
      moves: [
        {
          san: 'd6',
          text: {
            en: 'A clever little move if g5 follows, because your knight will not have e5. If g5 does not follow, it only shuts in the bishop on f8.',
            ru: 'Хитрый ход, если следом пойдёт g5: тогда у вашего коня не будет поля e5. А если не пойдёт, он только запирает слона f8.',
            kk: 'Артынан g5 жүрісі келсе, айлалы жүріс: онда атыңызға e5 шаршысы болмайды. Ал келмесе, ол тек f8 пілін қамайды.',
          },
          arrows: [
            ['d6', 'e5'],
            ['g7', 'g5'],
          ],
          squares: ['e5'],
        },
        {
          san: 'd4',
          lead: {
            en: 'Black has left the centre to you. Fill it.',
            ru: 'Чёрные оставили центр вам. Займите его.',
            kk: 'Қаралар орталықты сізге қалдырды. Оны толтырыңыз.',
          },
          text: {
            en: 'Two pawns side by side, and the bishop on c1 attacks f4. This is what you gave the pawn for. If Black holds it with g5 now, you strike with h4, just as in the main line.',
            ru: 'Две пешки рядом, и слон c1 бьёт на f4. Ради этого вы пешку и отдавали. Если чёрные сейчас удержат её ходом g5, бейте ходом h4, как в главном варианте.',
            kk: 'Екі сарбаз қатар тұр, c1 пілі f4 сарбазына шабуыл жасайды. Сарбазды осы үшін бердіңіз. Қаралар оны қазір g5 жүрісімен ұстаса, негізгі нұсқадағыдай h4 деп соққы беріңіз.',
          },
          arrows: [
            ['c1', 'f4'],
            ['d4', 'e5'],
          ],
          squares: ['d4', 'e4'],
          also: [
            {
              san: 'Bc4',
              text: {
                en: 'A good square against f7. The pawn move comes first here, because it attacks f4 at the same time.',
                ru: 'Хорошее поле, против f7. Но здесь сначала ходит пешка: заодно она открывает нападение на f4.',
                kk: 'f7 сарбазына қарсы жақсы шаршы. Бірақ мұнда алдымен сарбаз жүреді: ол f4 сарбазына шабуылға да жол ашады.',
              },
            },
          ],
        },
        {
          san: 'Nf6',
          text: {
            en: 'The knight attacks e4 and forgets f4. From now on Black is playing without the extra pawn, only the board does not show it yet.',
            ru: 'Конь нападает на e4 и забывает про f4. С этой минуты лишней пешки у чёрных уже нет, просто на доске этого пока не видно.',
            kk: 'Ат e4 сарбазына шабуылдап, f4 сарбазын ұмытты. Осы сәттен бастап қараларда артық сарбаз жоқ, тек тақтада ол әлі көрінбейді.',
          },
          arrows: [['f6', 'e4']],
          squares: ['f4'],
        },
        {
          san: 'Nc3',
          lead: {
            en: 'The pawn on f4 cannot run away. Protect e4 first.',
            ru: 'Пешка f4 никуда не убежит. Сначала защитите e4.',
            kk: 'f4 сарбазы ешқайда қашпайды. Алдымен e4 сарбазын қорғаңыз.',
          },
          text: {
            en: 'A new piece guards e4 and looks at d5. Take on f4 at once, and the knight takes on e4: you would have changed your best pawn for a doubled one.',
            ru: 'Новая фигура держит e4 и смотрит на d5. Возьмёте сразу на f4 — конь возьмёт на e4, и вы отдадите лучшую пешку за гамбитную.',
            kk: 'Жаңа тас e4 сарбазын қорғап, d5 шаршысына қарап тұр. f4 сарбазын бірден алсаңыз, ат e4 сарбазын алады да, гамбит сарбазы үшін ең жақсы сарбазыңызды бересіз.',
          },
          arrows: [
            ['c3', 'e4'],
            ['c3', 'd5'],
          ],
          squares: ['e4'],
          also: [
            {
              san: 'Bd3',
              text: {
                en: 'It protects the pawn too, and you may castle soon. But the d-pawn then has no queen behind it, and the knight still has to come out.',
                ru: 'Тоже защищает пешку, и рокировка близко. Но слон встаёт между ферзём и пешкой d4, а конь всё ещё дома.',
                kk: 'Бұл да сарбазды қорғайды, рокировка да жақын. Бірақ піл уәзір мен d4 сарбазының арасына тұрады, ал ат әлі үйінде.',
              },
            },
          ],
        },
        {
          san: 'Be7',
          text: {
            en: 'Black wants to castle. The bishop has only this square, because its own pawn on d6 stands in the way of all the better ones.',
            ru: 'Чёрные хотят рокироваться. Другого поля у слона нет: дорогу к хорошим закрыла собственная пешка d6.',
            kk: 'Қаралар рокировка жасағысы келеді. Пілдің басқа шаршысы жоқ: жақсыларына баратын жолды өз d6 сарбазы жауып тұр.',
          },
          arrows: [['e8', 'g8']],
          squares: ['d6', 'e7'],
        },
        {
          san: 'Bxf4',
          lead: {
            en: 'Everything in the centre is protected. Now collect your loan.',
            ru: 'В центре всё защищено. Теперь заберите свой долг.',
            kk: 'Орталықта бәрі қорғалған. Енді қарызыңызды алыңыз.',
          },
          text: {
            en: 'The pawn is back, and you have the whole centre and three pieces out. That is more than White gets in most openings. Wait longer, and Black might still remember g5.',
            ru: 'Пешка вернулась, а у вас весь центр и три фигуры в игре. Больше белые редко получают в дебюте. Промедлите — и чёрные ещё могут вспомнить про g5.',
            kk: 'Сарбаз қайтты, ал сізде бүкіл орталық және ойында үш тас бар. Дебютте ақтарға бұдан артық сирек бұйырады. Кешіксеңіз, қаралар g5 жүрісін есіне алуы мүмкін.',
          },
          arrows: [['f4', 'd6']],
          squares: ['d4', 'e4'],
        },
        {
          san: 'O-O',
          text: {
            en: 'The king is safe for now, but he sits where your open f-file, your bishops and your centre pawns all point.',
            ru: 'Король пока в безопасности, но он сел туда, куда смотрят открытая вертикаль f, ваши слоны и центральные пешки.',
            kk: 'Патша әзірге қауіпсіз, бірақ ол ашық f тік жолыңыз, пілдеріңіз бен орталық сарбаздарыңыз қарап тұрған жерге барды.',
          },
          squares: ['f7', 'g8', 'h7'],
        },
        {
          san: 'Bd3',
          lead: {
            en: 'The black king has castled. Put your bishop on the diagonal that opens when the e-pawn moves.',
            ru: 'Чёрный король рокировался. Поставьте слона на диагональ, которая откроется с ходом пешки e.',
            kk: 'Қара патша рокировка жасады. Пілді e сарбазы жүргенде ашылатын диагональға қойыңыз.',
          },
          text: {
            en: 'One day e5 will open this bishop against h7 and chase the knight that guards it. From e2 it would only watch. The short way for your king is clear now as well.',
            ru: 'Однажды ход e5 откроет слону дорогу на h7 и прогонит коня, который его сторожит. С e2 слон только наблюдал бы. Путь для короткой рокировки тоже свободен.',
            kk: 'Бір күні e5 жүрісі пілге h7 сарбазына жол ашып, оны күзеткен атты қуады. e2 шаршысынан піл тек қарап отырар еді. Қысқа рокировкаға да жол ашылды.',
          },
          arrows: [
            ['d3', 'e4'],
            ['e4', 'h7'],
          ],
          squares: ['h7'],
          also: [
            {
              san: 'Qd2',
              text: {
                en: 'Good, with the plan to castle long and push the g- and h-pawns. Here we keep both ways of castling open for a move.',
                ru: 'Хорошо, с замыслом рокироваться в длинную и двинуть пешки g и h. Здесь мы ещё ход оставляем себе выбор.',
                kk: 'Жақсы, ұзын рокировка жасап, g мен h сарбаздарын жүргізу ойымен. Мұнда біз таңдауды тағы бір жүріске қалдырамыз.',
              },
            },
          ],
        },
        {
          san: 'Bg4',
          text: {
            en: 'The bishop pins your knight, the guard of d4. If it is allowed to stay, the knight from b8 comes to c6 and adds to the trouble.',
            ru: 'Слон связал коня, защитника d4. Если дать ему остаться, на c6 выйдет конь с b8, и забот прибавится.',
            kk: 'Піл d4 сарбазын қорғап тұрған атты байлады. Оны қалдырсаңыз, b8 шаршысындағы ат c6 шаршысына шығып, уайым көбейеді.',
          },
          arrows: [
            ['g4', 'f3'],
            ['b8', 'c6'],
            ['c6', 'd4'],
          ],
          squares: ['d4'],
        },
        {
          san: 'h3',
          lead: {
            en: 'Ask the bishop at once what it wants.',
            ru: 'Сразу спросите слона, чего он хочет.',
            kk: 'Пілден не қалайтынын бірден сұраңыз.',
          },
          text: {
            en: 'If it retreats to h5, you can chase it on with g4; if it takes, your queen comes to a splendid square. Castle first, and Black gets time to attack d4 with the knight.',
            ru: 'Отойдёт на h5 — погоните его дальше ходом g4. Возьмёт — ферзь выйдет на прекрасное поле. Рокируетесь сначала — дадите чёрным время напасть на d4 конём.',
            kk: 'h5 шаршысына шегінсе, g4 жүрісімен әрі қуасыз. Алса, уәзіріңіз тамаша шаршыға шығады. Алдымен рокировка жасасаңыз, қараларға d4 сарбазына атпен шабуылдауға уақыт бересіз.',
          },
          arrows: [
            ['h3', 'g4'],
            ['d1', 'f3'],
          ],
          squares: ['g4'],
        },
        {
          san: 'Bxf3',
          text: {
            en: 'Black gives up the bishop for the knight and so has nobody left to guard the light squares. d4 is a little weaker now, and that is the only thing Black has gained.',
            ru: 'Чёрные отдают слона за коня, и белые поля защищать теперь некому. Пешка d4 стала чуть слабее — вот и вся их выгода.',
            kk: 'Қаралар пілін атқа берді, енді ақ шаршыларды қорғайтын ешкімі жоқ. d4 сарбазы сәл әлсіреді — бар пайдасы сол.',
          },
          squares: ['d4', 'f5'],
        },
        {
          san: 'Qxf3',
          lead: {
            en: 'Take back so that a new piece reaches the open file.',
            ru: 'Возьмите так, чтобы на открытую вертикаль вышла новая фигура.',
            kk: 'Ашық тік жолға жаңа тас шығатындай етіп алыңыз.',
          },
          text: {
            en: 'The queen stands on the f-file, and a rook will soon be behind her. With the pawn you would have opened your own king. Two bishops, a full centre, no pawn lost: a gambit can hardly go better.',
            ru: 'Ферзь на вертикали f, скоро за ним встанет ладья. Взятие пешкой раскрыло бы собственного короля. Два слона, полный центр и ни одной потерянной пешки: лучше гамбит и не разыграть.',
            kk: 'Уәзір f тік жолында, жақында артына тура тұрады. Сарбазбен алсаңыз, өз патшаңызды ашар едіңіз. Екі піл, толық орталық, бірде-бір сарбаз жоғалған жоқ: гамбит бұдан жақсы болмайды.',
          },
          arrows: [
            ['f3', 'f7'],
            ['h1', 'f1'],
          ],
          squares: ['f6', 'f7'],
          wrong: [
            {
              san: 'gxf3',
              text: {
                en: 'The pawn takes, and your king has no safe side any more. Black strikes at d4 with c5 while the check on h4 is in the air.',
                ru: 'После взятия пешкой вашему королю негде укрыться. Чёрные бьют по d4 ходом c5, а в воздухе висит шах с h4.',
                kk: 'Сарбазбен алсаңыз, патшаңызға қауіпсіз жақ қалмайды. Қаралар c5 жүрісімен d4 сарбазына соққы береді, h4 шаршысынан шах беру қаупі де бар.',
              },
            },
          ],
        },
      ],
      end: {
        text: {
          en: 'You have the centre and two bishops. When the knight comes to c6 and attacks d4, answer with the bishop to e3. Castle, bring a rook to e1, and wait for the moment when e5 opens both the f-file and the diagonal to h7. Until then, do not let Black exchange the bishop on d3 for a knight.',
          ru: 'У вас центр и два слона. Когда конь выйдет на c6 и нападёт на d4, ответьте слоном на e3. Рокируйтесь, поставьте ладью на e1 и ждите минуты, когда e5 откроет и вертикаль f, и диагональ на h7. А до того не давайте разменять слона d3 на коня.',
          kk: 'Сізде орталық пен екі піл бар. Ат c6 шаршысына шығып, d4 сарбазына шабуылдаса, пілді e3 шаршысына қойып жауап беріңіз. Рокировка жасап, тураны e1 шаршысына шығарыңыз да, e5 жүрісі f тік жолын да, h7 сарбазына апаратын диагональды да ашатын сәтті күтіңіз. Оған дейін d3 пілін атқа айырбастатпаңыз.',
        },
        arrows: [
          ['f4', 'e3'],
          ['e1', 'g1'],
          ['e4', 'e5'],
          ['d3', 'h7'],
        ],
      },
    },
    {
      id: 'declined',
      kind: 'line',
      title: {
        en: 'Thank you, no: 2…Bc5',
        ru: 'Спасибо, не надо: 2…Сc5',
        kk: 'Рақмет, керек емес: 2…Сc5',
      },
      about: {
        en: 'Black leaves the pawn and aims a bishop at the hole you have just made near your king. First of all there is a trap you must not fall into. Then you build up, shut the centre with f5 and attack on the kingside.',
        ru: 'Чёрные не берут пешку, а нацеливают слона на дыру, которая появилась у вашего короля. Прежде всего здесь есть ловушка, куда нельзя попадать. А дальше вы развиваетесь, закрываете центр ходом f5 и атакуете на королевском фланге.',
        kk: 'Қаралар сарбазды алмай, патшаңыздың жанында пайда болған тесікті пілмен көздейді. Ең алдымен, мұнда сақ болатын тұзақ бар. Содан кейін тастарды өрістетіп, орталықты f5 жүрісімен жауып, патша қанатында шабуылдайсыз.',
      },
      from: { line: 'main', move: '2. f4' },
      moves: [
        {
          san: 'Bc5',
          text: {
            en: 'The bishop looks at g1 through the square your f-pawn has left, so you cannot castle for a while. And e5 seems to hang; that is the bait.',
            ru: 'Слон смотрит на g1 через поле, которое покинула пешка f, и рокироваться вы пока не сможете. А пешка e5 будто бы висит: это приманка.',
            kk: 'Піл f сарбазы кеткен шаршы арқылы g1 шаршысына қарап тұр, сондықтан әзірге рокировка жасай алмайсыз. Ал e5 сарбазы қорғаусыз сияқты: бұл — жем.',
          },
          arrows: [['c5', 'g1']],
          squares: ['e5', 'g1'],
        },
        {
          san: 'Nf3',
          lead: {
            en: 'Before you think about e5, look at the check from h4 once more.',
            ru: 'Прежде чем думать о e5, ещё раз посмотрите на шах с h4.',
            kk: 'e5 сарбазы туралы ойламас бұрын h4 шаршысынан берілетін шахқа тағы бір қараңыз.',
          },
          text: {
            en: 'Now h4 is guarded, and the threat to take on e5 is real. Had you taken there at once, the check from h4 would have cost you the rook on h1 or the king’s last shelter.',
            ru: 'Теперь h4 под охраной, и угроза взять на e5 настоящая. После немедленного взятия шах с h4 стоил бы вам ладьи h1 или последнего укрытия короля.',
            kk: 'Енді h4 шаршысы қорғалды, e5 сарбазын алу қаупі де шын. Бірден алсаңыз, h4 шаршысынан берілген шах сізге h1 турасына немесе патшаның соңғы панасына түсер еді.',
          },
          arrows: [
            ['f3', 'h4'],
            ['f3', 'e5'],
            ['f4', 'e5'],
          ],
          squares: ['h4'],
          also: [
            {
              san: 'Nc3',
              text: {
                en: 'A good move that turns into the Vienna Game. The other knight is more urgent, because it guards h4.',
                ru: 'Хороший ход, получится венская партия. Но другой конь нужнее: он сторожит h4.',
                kk: 'Жақсы жүріс, Вена партиясы шығады. Бірақ екінші ат керегірек: ол h4 шаршысын күзетеді.',
              },
            },
          ],
          wrong: [
            {
              san: 'fxe5',
              text: {
                en: 'This is the trap. The queen gives check on h4. After g3 she takes on e4 with check and then the rook on h1; if the king goes to e2, he is mated on e4.',
                ru: 'Это и есть ловушка. Ферзь даёт шах с h4. После g3 он берёт на e4 с шахом, а потом и ладью h1. А пойдёт король на e2 — получит мат с e4.',
                kk: 'Тұзақ дегеніміз осы. Уәзір h4 шаршысынан шах береді. g3 жүрісінен кейін ол e4 сарбазын шахпен, сосын h1 турасын алады. Патша e2 шаршысына шықса, e4 шаршысынан мат алады.',
              },
            },
          ],
        },
        {
          san: 'd6',
          text: {
            en: 'e5 is protected, and the bishop on c8 is free. Black has a healthy position; it is your f-pawn that makes the difference.',
            ru: 'Пешка e5 защищена, слон c8 свободен. Позиция у чёрных здоровая, а всю разницу делает ваша пешка f.',
            kk: 'e5 сарбазы қорғалды, c8 пілі босады. Қаралардың позициясы сау, ал бар айырмашылық — f сарбазыңызда.',
          },
          arrows: [
            ['d6', 'e5'],
            ['c8', 'g4'],
          ],
          squares: ['e5'],
        },
        {
          san: 'Nc3',
          lead: {
            en: 'Black’s next knight will attack e4. Be one move ahead.',
            ru: 'Следующий чёрный конь нападёт на e4. Опередите его на ход.',
            kk: 'Қаралардың келесі аты e4 сарбазына шабуыл жасайды. Одан бір жүріс озыңыз.',
          },
          text: {
            en: 'The knight protects e4 and looks at d5, where it will be a real nuisance later. You could also build with c3 and d4, but that needs exact play; this way you simply develop.',
            ru: 'Конь защищает e4 и смотрит на d5, где потом станет очень неприятен. Можно было и строить центр ходами c3 и d4, но там нужна точность, а так вы просто развиваетесь.',
            kk: 'Ат e4 сарбазын қорғап, кейін өте жайсыз болатын d5 шаршысына қарап тұр. c3 пен d4 арқылы орталық құруға да болар еді, бірақ онда дәлдік керек, ал мұнда жай ғана тас шығарасыз.',
          },
          arrows: [
            ['c3', 'e4'],
            ['c3', 'd5'],
          ],
          squares: ['d5'],
          also: [
            {
              san: 'c3',
              text: {
                en: 'The ambitious way: d4 comes next and drives the bishop back. Good, if you know what to do when Black attacks e4.',
                ru: 'Честолюбивый путь: следом d4, и слону придётся отступать. Хорошо, если знаете, что делать, когда нападут на e4.',
                kk: 'Батыл жол: келесі жүріс d4 пілді шегіндіреді. e4 сарбазына шабуыл жасалғанда не істеуді білсеңіз, жақсы.',
              },
            },
            {
              san: 'Bc4',
              text: {
                en: 'Equally good; the bishop will stand there in a moment. The knight goes first only because e4 needs a guard soon.',
                ru: 'Ничем не хуже, слон туда скоро и придёт. Конь идёт первым только потому, что e4 вот-вот понадобится защита.',
                kk: 'Бұдан кем емес, піл жақында сонда барады. Ат тек e4 сарбазына қорғаныс керек болатындықтан бірінші жүреді.',
              },
            },
          ],
        },
        {
          san: 'Nf6',
          text: {
            en: 'The expected knight. It attacks e4 in vain, but it also stands ready to jump to g4, towards e3 and f2.',
            ru: 'Ожидаемый конь. На e4 он нападает напрасно, зато готов прыгнуть на g4, поближе к e3 и f2.',
            kk: 'Күткен ат шықты. e4 сарбазына шабуылы нәтижесіз, есесіне ол g4 шаршысына, e3 пен f2 жағына секіруге дайын.',
          },
          arrows: [
            ['f6', 'e4'],
            ['f6', 'g4'],
          ],
          squares: ['f2'],
        },
        {
          san: 'Bc4',
          lead: {
            en: 'Answer the bishop on c5 with one that looks at the matching weak point on the other side.',
            ru: 'Ответьте слону c5 своим: пусть он смотрит на такую же слабую точку у чёрных.',
            kk: 'c5 піліне өз піліңізбен жауап беріңіз: ол қаралардың дәл сондай әлсіз жеріне қарасын.',
          },
          text: {
            en: 'The bishop aims at f7 and keeps d5 under control, so Black cannot free the game with that push. On e2 it would be in nobody’s way, but nobody would fear it either.',
            ru: 'Слон целит на f7 и держит d5, так что освободиться этим ходом чёрные не смогут. На e2 он бы никому не мешал, но никто бы его и не боялся.',
            kk: 'Піл f7 сарбазын көздеп, d5 шаршысын ұстап тұр, сондықтан қаралар бұл жүріспен босай алмайды. e2 шаршысында ол ешкімге кедергі болмас еді, бірақ одан ешкім қорықпас та еді.',
          },
          arrows: [
            ['c4', 'f7'],
            ['c4', 'd5'],
          ],
          squares: ['f7'],
        },
        {
          san: 'Nc6',
          text: {
            en: 'A third piece for Black, and the knight looks at d4 and a5. From a5 it could demand your bishop.',
            ru: 'Третья фигура чёрных, и конь смотрит на d4 и a5. С a5 он может потребовать вашего слона.',
            kk: 'Қаралардың үшінші тасы шықты, ат d4 пен a5 шаршыларына қарайды. a5 шаршысынан ол піліңізді талап ете алады.',
          },
          arrows: [
            ['c6', 'a5'],
            ['a5', 'c4'],
            ['c6', 'd4'],
          ],
        },
        {
          san: 'd3',
          lead: {
            en: 'Make the centre solid and let the last light piece out.',
            ru: 'Укрепите центр и выпустите последнюю лёгкую фигуру.',
            kk: 'Орталықты бекітіп, соңғы жеңіл тасқа жол ашыңыз.',
          },
          text: {
            en: 'e4 has a pawn behind it, and the bishop on c1 looks through f4 and later to g5. Take on e5 too early, and you open lines for the side whose king is already able to castle.',
            ru: 'За e4 встала пешка, а слон c1 скоро увидит g5. Возьмёте слишком рано на e5 — откроете линии тому, чей король уже может рокироваться.',
            kk: 'e4 сарбазының артына сарбаз тұрды, c1 пілі жақында g5 шаршысын көреді. e5 шаршысында тым ерте алсаңыз, рокировкаға дайын жаққа жол ашасыз.',
          },
          arrows: [
            ['d3', 'e4'],
            ['f4', 'f5'],
            ['c1', 'g5'],
          ],
          squares: ['e4'],
        },
        {
          san: 'O-O',
          text: {
            en: 'Black castles into the side where your pawn is. That tells you the plan: close the centre and go there with everything.',
            ru: 'Чёрные рокируются туда, где стоит ваша пешка f. Это и подсказывает план: закрыть центр и идти туда всеми силами.',
            kk: 'Қаралар f сарбазыңыз тұрған жаққа рокировка жасады. Жоспар да осыдан көрінеді: орталықты жауып, бар күшпен сол жаққа бару.',
          },
          arrows: [['f4', 'f5']],
          squares: ['g8'],
        },
        {
          san: 'f5',
          lead: {
            en: 'Shut the door on the bishop from c8, and open the diagonal of your own.',
            ru: 'Закройте дверь слону c8 и откройте диагональ своему.',
            kk: 'c8 пілінің жолын жауып, өз піліңізге диагональ ашыңыз.',
          },
          text: {
            en: 'The bishop on c8 is locked in, and yours on c1 gets g5, where it pins the knight. The pawn is also the spearhead of the attack: g4 and g5 may follow. Take on e5 instead, and all of this disappears.',
            ru: 'Слон c8 заперт, а ваш c1 получил поле g5, где свяжет коня. Сама пешка — остриё атаки: за ней могут пойти g4 и g5. А после взятия на e5 ничего этого не будет.',
            kk: 'c8 пілі қамалды, ал c1 піліңіз атты байлайтын g5 шаршысына ие болды. Сарбаздың өзі — шабуылдың ұшы: артынан g4 пен g5 жүруі мүмкін. e5 шаршысында алсаңыз, мұның бірі де болмайды.',
          },
          arrows: [
            ['c1', 'g5'],
            ['g5', 'f6'],
            ['g2', 'g4'],
          ],
          squares: ['c8', 'f5'],
          also: [
            {
              san: 'Na4',
              text: {
                en: 'The knight hunts the bishop on c5, and when it is gone you may castle. Here you leave it alone and attack.',
                ru: 'Конь охотится на слона c5, и когда того не станет, можно рокироваться. Здесь вы его не трогаете, а атакуете.',
                kk: 'Ат c5 пілін аулайды, ол жоғалса, рокировка жасауға болады. Ал мұнда оған тиіспей, шабуылдайсыз.',
              },
            },
          ],
          wrong: [
            {
              san: 'h3',
              text: {
                en: 'You keep a piece from g4, but Black gets time for the knight to a5, and your bishop on c4 is exchanged before the attack begins.',
                ru: 'Поле g4 закрыто, но чёрные успевают пойти конём на a5, и слон c4 разменян раньше, чем началась атака.',
                kk: 'g4 шаршысы жабылды, бірақ қаралар атын a5 шаршысына апарып үлгереді, ал c4 пілі шабуыл басталмай тұрып айырбасталады.',
              },
            },
          ],
        },
        {
          san: 'Na5',
          text: {
            en: 'The knight goes for your bishop, the piece that watches f7 and d5. But every move it makes on the edge is one it does not make near its king.',
            ru: 'Конь идёт за вашим слоном, который следит за f7 и d5. Но пока он гуляет по краю, возле короля защитником меньше.',
            kk: 'Ат f7 мен d5 шаршыларын бақылап тұрған пілге шабуыл жасады. Бірақ ол шетте жүргенде патшаның қасында бір қорғаушы кем.',
          },
          arrows: [['a5', 'c4']],
          squares: ['c4'],
        },
        {
          san: 'Bg5',
          lead: {
            en: 'Let Black have that bishop. Bring the other one where it hurts.',
            ru: 'Пусть забирают этого слона. Выведите второго туда, где он опаснее всего.',
            kk: 'Ол пілді ала берсін. Екіншісін ең қауіпті жерге шығарыңыз.',
          },
          text: {
            en: 'The knight on f6 is pinned to the queen, and your next guest is the knight on d5, which attacks it again. If you save the bishop first, Black plays c6 and d5 and has the centre.',
            ru: 'Конь f6 связан: за ним ферзь. Следующим гостем будет ваш конь на d5, который нападёт на него ещё раз. Начнёте спасать слона — чёрные сыграют c6 и d5, и центр у них.',
            kk: 'f6 шаршысындағы ат байланды: артында уәзір бар. Келесі қонақ — d5 шаршысына шығып, оған тағы шабуылдайтын атыңыз. Алдымен пілді құтқарсаңыз, қаралар c6 мен d5 деп жүріп, орталықты алады.',
          },
          arrows: [
            ['g5', 'f6'],
            ['c3', 'd5'],
            ['d5', 'f6'],
          ],
          squares: ['f6'],
          also: [
            {
              san: 'Bb3',
              text: {
                en: 'You keep the bishop on its diagonal, and if it is taken, the a-file opens for your rook. Good; the pin only comes a move later.',
                ru: 'Слон остаётся на своей диагонали, а если его возьмут, ладье откроется вертикаль a. Хорошо, только связка будет на ход позже.',
                kk: 'Піл өз диагоналінде қалады, ал алса, тураға a тік жолы ашылады. Жақсы, тек байлам бір жүріске кешігеді.',
              },
            },
          ],
        },
        {
          san: 'Nxc4',
          text: {
            en: 'Black has the two bishops now, but one of them is shut in on c8. And no black knight is left to come to d4 or e7 in time.',
            ru: 'Теперь у чёрных два слона, но один заперт на c8. А коня, который успел бы на d4 или e7, больше нет.',
            kk: 'Енді қараларда екі піл бар, бірақ бірі c8 шаршысында қамаулы. Ал d4 не e7 шаршысына үлгеретін ат қалмады.',
          },
          squares: ['c4', 'c8'],
        },
        {
          san: 'dxc4',
          lead: {
            en: 'Take back. Doubled pawns do not matter here: ask what they control.',
            ru: 'Возьмите в ответ. Сдвоенных пешек не бойтесь: посмотрите, что они держат.',
            kk: 'Қайтарып алыңыз. Қосарланған сарбаздан қорықпаңыз: олардың нені ұстап тұрғанына қараңыз.',
          },
          text: {
            en: 'The pawn on c4 keeps d5 for your knight, and the d-file is open for your queen and rook. The pawns are ugly and useful. If Black does not close d5 with c6, your knight lands there next.',
            ru: 'Пешка c4 стережёт d5 для вашего коня, а вертикаль d открыта ферзю и ладье. Некрасиво, зато полезно. Если чёрные не закроют d5 ходом c6, следом туда встанет ваш конь.',
            kk: 'c4 сарбазы d5 шаршысын атыңызға сақтап тұр, d тік жолы уәзір мен тураға ашық. Әдемі емес, есесіне пайдалы. Қаралар c6 жүрісімен d5 шаршысын жаппаса, келесіде сонда атыңыз шығады.',
          },
          arrows: [
            ['c4', 'd5'],
            ['c3', 'd5'],
            ['d1', 'd6'],
          ],
          squares: ['d5'],
        },
      ],
      end: {
        text: {
          en: 'The attack plays itself. The knight goes to d5 and hits f6 again, the queen to d3 or e2, and you castle long, where the bishop on c5 cannot trouble you. Then g4 and h4 roll forward. If Black keeps your knight out with c6, look at the pawn on d6: nobody protects it but the pieces.',
          ru: 'Дальше атака идёт сама. Конь на d5 снова бьёт на f6, ферзь на d3 или e2, и рокировка в длинную: там слон c5 вам не страшен. Потом вперёд идут пешки g и h. Если чёрные закроются ходом c6, смотрите на d6: эту пешку теперь защищают только фигуры.',
          kk: 'Әрі қарай шабуыл өзі жүреді. Ат d5 шаршысынан f6 шаршысындағы атқа тағы шабуылдайды, уәзір d3 не e2 шаршысына барады, содан кейін ұзын рокировка: онда c5 пілі сізге қорқынышты емес. Сосын g мен h сарбаздары алға шығады. Қаралар c6 деп жапса, d6 сарбазына қараңыз: оны енді тек тастар қорғайды.',
        },
        arrows: [
          ['c3', 'd5'],
          ['d1', 'd3'],
          ['e1', 'c1'],
          ['g2', 'g4'],
        ],
      },
    },
  ],
};
