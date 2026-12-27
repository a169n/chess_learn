import type { Opening } from '../schema';

// The Sicilian for Black, in one set-up a beginner can carry: e6, the knights to f6 and c6, the
// bishop to b4 or d6, and d5 in one go. No Najdorf, no long theory.
//
// Its lines: the open Sicilian; the push to e5 that loses a pawn to a check; 2. Bc4, met by e6
// and d5; 2. d4 with the queen out early; and 2. c3, the one line in which d5 comes at once
// because no knight can come to c3.
export const opening: Opening = {
  id: 'sicilian-defence',
  summary: {
    en: 'Uneven and lively from the first move. One simple set-up with e6 and d5 carries you through.',
    ru: 'Живая, несимметричная игра с первого же хода. Выручает простая расстановка: e6 и d5.',
    kk: 'Бірінші жүрістен-ақ өткір ойын. Бір қарапайым орналасу көмектеседі: e6 және d5.',
  },
  idea: [
    {
      text: {
        en: 'You fight for d4 from the side. When White plays d4, you give a wing pawn for a centre pawn, and afterwards you have two pawns in the middle against one.',
        ru: 'Вы боретесь за d4 сбоку. На ход d4 вы отдаёте боковую пешку за центральную, и потом у вас в центре две пешки против одной.',
        kk: 'd4 шаршысы үшін бүйірден күресесіз. Ақтар d4 жүрсе, шеткі сарбазды орталық сарбазға айырбастайсыз, сонда орталықта бір сарбазға қарсы екі сарбазыңыз болады.',
      },
      arrows: [['c5', 'd4']],
      squares: ['e7', 'd7'],
    },
    {
      text: {
        en: 'One rule for nearly every line: first e6, then d5. The first pawn shuts the road to f7, the second breaks White’s centre and lets your pieces out.',
        ru: 'Одно правило почти на все случаи: сначала e6, потом d5. Первая пешка закрывает дорогу на f7, вторая ломает белый центр и выпускает фигуры.',
        kk: 'Барлық жағдайға дерлік бір ереже: алдымен e6, содан кейін d5. Бірінші сарбаз f7 сарбазына апаратын жолды жабады, екіншісі ақтардың орталығын бұзып, тастарыңызды босатады.',
      },
      arrows: [
        ['e7', 'e6'],
        ['d7', 'd5'],
        ['e6', 'd5'],
      ],
    },
    {
      text: {
        en: 'The pieces take natural squares, and all of them bear down on the centre: one knight hits e4, one hits d4, and the bishop holds the defender on c3.',
        ru: 'Фигуры встают на естественные поля и все давят на центр: один конь бьёт на e4, другой на d4, а слон держит защитника на c3.',
        kk: 'Тастар табиғи шаршыларға шығып, бәрі орталыққа қысым жасайды: бір ат e4, екіншісі d4 шаршысына соғады, ал піл c3 шаршысындағы қорғаушыны ұстап тұрады.',
      },
      at: { line: 'main', move: '6... Bb4' },
      arrows: [
        ['f6', 'e4'],
        ['b4', 'c3'],
        ['c6', 'd4'],
      ],
    },
    {
      text: {
        en: 'The price: White comes out faster. So do not hunt pawns and do not play with one piece. Knights, bishop, castling: that comes before everything else.',
        ru: 'Цена: белые развиваются быстрее. Поэтому не гоняйтесь за пешками и не ходите одной фигурой. Кони, слон, рокировка — всё остальное потом.',
        kk: 'Құны: ақтардың тастары тезірек шығады. Сондықтан сарбаз қумаңыз, бір таспен қайта-қайта жүрмеңіз. Аттар, піл, рокировка — қалғаны кейін.',
      },
      at: { line: 'main', move: '4. Nxd4' },
      arrows: [
        ['e8', 'g8'],
        ['f8', 'b4'],
        ['g8', 'f6'],
      ],
    },
  ],
  plans: {
    white: {
      text: {
        en: 'White uses the lead in development while it lasts: the push to e5, a knight jump to b5 and d6, pieces aimed at your king before he has castled. If nothing comes of it in the first ten moves, time works for you.',
        ru: 'Белые спешат использовать опережение в развитии: ход e5, прыжок коня на b5 и d6, фигуры против короля, пока он не рокировался. Если за первые десять ходов ничего не вышло, время работает на вас.',
        kk: 'Ақтар тастарының тез шыққанын пайдаланбақ: e5 жүрісі, аттың b5 пен d6 шаршыларына секіруі, рокировка жасамаған патшаңызға қарсы тастар. Алғашқы он жүрісте ештеңе шықпаса, уақыт сізге жұмыс істейді.',
      },
      at: { line: 'main', move: '5. Nc3' },
      arrows: [
        ['e4', 'e5'],
        ['d4', 'b5'],
        ['c1', 'g5'],
      ],
    },
    black: {
      text: {
        en: 'Get d5 in: every exchange after it frees you. Then the half-open files on the queenside belong to your rooks, and the extra centre pawn can walk to e5. Castle short and early, always.',
        ru: 'Проведите d5: каждый размен после этого вас освобождает. Дальше полуоткрытые линии на ферзевом фланге достаются вашим ладьям, а лишняя центральная пешка идёт на e5. И всегда рано рокируйтесь.',
        kk: 'd5 жүрісін жасаңыз: одан кейінгі әр айырбас сізді босатады. Содан соң уәзір қанатындағы жартылай ашық тік жолдар тураларыңыздікі, ал орталықтағы сарбаз e5 шаршысына барады. Рокировканы әрдайым ерте жасаңыз.',
      },
      at: { line: 'main', move: '10... O-O' },
      arrows: [
        ['a8', 'b8'],
        ['e6', 'e5'],
        ['d8', 'c7'],
      ],
    },
  },
  lines: [
    {
      id: 'main',
      kind: 'main',
      title: { en: 'The open Sicilian', ru: 'Открытая сицилианская', kk: 'Ашық Сицилия қорғанысы' },
      about: {
        en: 'White plays d4, and the pawns are exchanged. Now the pieces decide. You bring out both knights and pin the knight on c3, and before White can start anything you strike with d5.',
        ru: 'Белые играют d4, пешки размениваются, и дальше всё решают фигуры. Вы выводите обоих коней, связываете коня c3 и бьёте d5 раньше, чем белые успели что-то начать.',
        kk: 'Ақтар d4 жүреді, сарбаздар айырбасталады, енді бәрін тастар шешеді. Екі атты шығарып, c3 шаршысындағы атты байлайсыз да, ақтар бірдеңе бастағанша d5 жүрісімен соққы бересіз.',
      },
      moves: [
        {
          san: 'e4',
          text: {
            en: 'White begins in the centre and has an eye on f7. The square d4 is next: a white pawn there would complete the picture.',
            ru: 'Белые начинают в центре и уже поглядывают на f7. На очереди d4: с пешкой там картина была бы полной.',
            kk: 'Ақтар орталықтан бастап, f7 сарбазына көз салып отыр. Кезекте d4 шаршысы: сонда сарбаз тұрса, бәрі толық болар еді.',
          },
          arrows: [
            ['e4', 'd5'],
            ['f1', 'c4'],
          ],
        },
        {
          san: 'c5',
          lead: {
            en: 'Fight for d4 without copying White. Which pawn can do it from the side?',
            ru: 'Поборитесь за d4, но не повторяйте ход белых. Какая пешка сделает это сбоку?',
            kk: 'Ақтардың жүрісін қайталамай, d4 шаршысы үшін күресіңіз. Мұны бүйірден қай сарбаз істей алады?',
          },
          text: {
            en: 'The Sicilian. White may still play d4, but only by exchanging a centre pawn for this one. And your queen gets a way out to a5, which will win you a pawn one day.',
            ru: 'Сицилианская защита. Пойти d4 белые всё ещё могут, но только ценой центральной пешки за боковую. А ферзю открылась дорога на a5: однажды она принесёт вам пешку.',
            kk: 'Бұл — Сицилия қорғанысы. Ақтар d4 жүре алады, бірақ ол үшін орталық сарбазын шеткі сарбазға береді. Уәзіріңізге a5 шаршысына жол ашылды: бір күні ол сізге сарбаз әкеледі.',
          },
          arrows: [
            ['c5', 'd4'],
            ['d8', 'a5'],
          ],
          also: [
            {
              san: 'e5',
              text: {
                en: 'Black takes an equal share of the centre at once: the open game. That is simpler; the Sicilian gives a less even fight.',
                ru: 'Чёрные сразу берут равную долю центра: открытый дебют. Он проще, а в сицилианской борьба менее ровная.',
                kk: 'Қаралар орталықтан бірден тең үлес алады: ашық дебют. Ол қарапайымырақ, ал Сицилия қорғанысында күрес өткірірек.',
              },
            },
            {
              san: 'e6',
              text: {
                en: 'That is the French: d5 comes next and a closed centre. If White answers d4, you may even return here with c5.',
                ru: 'Это французская защита: дальше d5 и закрытый центр. А на d4 можно ответить c5 — и нередко попасть сюда же.',
                kk: 'Бұл — француз қорғанысы: келесіде d5 және жабық орталық. Ал d4 жүрісіне c5 деп жауап беріп, осында қайта оралуға да болады.',
              },
            },
          ],
        },
        {
          san: 'Nf3',
          text: {
            en: 'The knight supports d4 and gets ready for castling. White will open the centre on the next move.',
            ru: 'Конь поддержал d4 и приблизил рокировку. Следующим ходом белые вскроют центр.',
            kk: 'Ат d4 жүрісін қолдап, рокировканы жақындатты. Келесі жүрісте ақтар орталықты ашады.',
          },
          arrows: [
            ['f3', 'd4'],
            ['f1', 'b5'],
          ],
        },
        {
          san: 'e6',
          lead: {
            en: 'You want to play d5 in one go later. Which pawn prepares it and lets the bishop out?',
            ru: 'Позже вы хотите одним махом сыграть d5. Какая пешка это подготовит и выпустит слона?',
            kk: 'Кейін d5 жүрісін бірден жасағыңыз келеді. Оны қай сарбаз дайындап, пілге де жол ашады?',
          },
          text: {
            en: 'The first half of the set-up. The pawn shuts the diagonal to f7, supports d5 and frees the bishop from f8. The bishop on c8 has to wait for that; it will come out by b7 or after d5.',
            ru: 'Первая половина расстановки. Пешка закрыла диагональ к f7, поддержала d5 и выпустила слона f8. Слону c8 придётся подождать: он выйдет через b7 или после d5.',
            kk: 'Орналасудың бірінші жартысы. Сарбаз f7 сарбазына апаратын диагональды жауып, d5 жүрісін қолдады, f8 піліне жол ашты. c8 пілі күтеді: ол b7 арқылы не d5 жүрісінен кейін шығады.',
          },
          arrows: [
            ['e6', 'd5'],
            ['f8', 'b4'],
          ],
          also: [
            {
              san: 'Nc6',
              text: {
                en: 'Just as good, and often the same position later. With e6 first you never have to think about a bishop on b5 or c4.',
                ru: 'Ничуть не хуже, и позиция потом часто та же. Но если начать с e6, о слоне на b5 или c4 можно не думать.',
                kk: 'Кем түспейді, кейін көбіне сол позиция шығады. Бірақ e6 жүрісінен бастасаңыз, b5 не c4 шаршысындағы пілді ойламайсыз.',
              },
            },
            {
              san: 'd6',
              text: {
                en: 'The road to the famous sharp variations. They are strong and take a long time to learn. This set-up keeps d5 for one single step.',
                ru: 'Дорога к знаменитым острым вариантам. Они сильны, но учить их долго. Здесь пешка d бережёт свой ход, чтобы пойти сразу на d5.',
                kk: 'Әйгілі өткір нұсқаларға апаратын жол. Олар күшті, бірақ үйренуге көп уақыт керек. Мұнда d сарбазы жүрісін сақтап, бірден d5 шаршысына барады.',
              },
            },
          ],
        },
        {
          san: 'd4',
          text: {
            en: 'White opens the game. For the pieces that is wonderful, for the centre it is a small sacrifice: one of the two proud pawns leaves.',
            ru: 'Белые вскрывают игру. Для фигур это праздник, а для центра — небольшая жертва: одной из двух гордых пешек не станет.',
            kk: 'Ақтар ойынды ашты. Тастар үшін бұл жақсы, ал орталық аздап зиян шегеді: екі мықты сарбаздың бірі кетеді.',
          },
          arrows: [['d4', 'c5']],
          squares: ['d4'],
        },
        {
          san: 'cxd4',
          lead: {
            en: 'Make the exchange you came for: a wing pawn for a centre pawn.',
            ru: 'Сделайте размен, ради которого всё начиналось: боковая пешка за центральную.',
            kk: 'Бәрі осы үшін басталған айырбасты жасаңыз: шеткі сарбазды орталық сарбазға.',
          },
          text: {
            en: 'From now on you have two centre pawns, White has one. The c-file is half open for your rook. If you let White take on c5 or push to d5 instead, you would have had the trouble without the reward.',
            ru: 'Теперь у вас две центральные пешки, у белых одна, а вертикаль c полуоткрыта для ладьи. Дай вы белым взять на c5 или пройти на d5, остались бы заботы без награды.',
            kk: 'Енді сізде екі орталық сарбаз, ақтарда бір сарбаз бар, c тік жолы тураңызға жартылай ашық. Ақтарға c5 шаршысында алуға не d5 шаршысына өтуге жол берсеңіз, қиындығы қалып, пайдасы болмас еді.',
          },
          squares: ['d7', 'e7', 'd4'],
          also: [
            {
              san: 'd5',
              text: {
                en: 'Playable, though early: White takes on d5 and checks from b5, and your d-pawn will stand alone. Exchange first, and d5 will come with more force.',
                ru: 'Можно, хотя рано: белые возьмут на d5, дадут шах с b5, и ваша пешка d останется одна. Сначала размен, и тогда ход d5 будет сильнее.',
                kk: 'Болады, бірақ ерте: ақтар d5 сарбазын алып, b5 шаршысынан шах береді, d сарбазыңыз жалғыз қалады. Алдымен айырбас жасаңыз, сонда d5 күштірек болады.',
              },
            },
          ],
          wrong: [
            {
              san: 'd6',
              text: {
                en: 'White takes on c5, and your d-pawn cannot simply take back: the queens would come off and leave your king on d8. You end up running after a pawn.',
                ru: 'Белые возьмут на c5, а просто взять назад пешкой d неприятно: ферзи разменяются, и король застрянет на d8. Придётся бегать за пешкой.',
                kk: 'Ақтар c5 сарбазын алады, d сарбазымен қайтарсаңыз, уәзірлер айырбасталып, патшаңыз d8 шаршысында қалады. Сарбаз қуып кетесіз.',
              },
            },
          ],
        },
        {
          san: 'Nxd4',
          text: {
            en: 'A strong knight in the middle, looking at b5 and c6. But the pawn on e4 has lost its neighbour, and nobody protects it.',
            ru: 'Сильный конь в центре смотрит на b5 и c6. Зато пешка e4 осталась без соседки, и её никто не защищает.',
            kk: 'Ортадағы мықты ат b5 пен c6 шаршыларына қарайды. Бірақ e4 сарбазы көршісінен айырылды, оны ешкім қорғамайды.',
          },
          arrows: [
            ['d4', 'b5'],
            ['d4', 'c6'],
          ],
        },
        {
          san: 'Nf6',
          lead: {
            en: 'Develop with a threat. What in White’s camp is undefended?',
            ru: 'Развивайтесь с угрозой. Что у белых не защищено?',
            kk: 'Қауіп төндіріп, тас шығарыңыз. Ақтарда не қорғаусыз тұр?',
          },
          text: {
            en: 'White must protect e4 and will do it with the knight. That is worth a lot: with a pawn on c4 White would hold d5 for ever, and your freeing move would never come.',
            ru: 'Белым надо защитить e4, и сделают они это конём. Это важно: с пешкой на c4 белые навсегда взяли бы d5 под контроль, и вы бы не освободились.',
            kk: 'Ақтар e4 сарбазын қорғауы керек, оны атпен істейді. Бұл маңызды: c4 шаршысына сарбаз шықса, d5 шаршысы біржола солардікі болып, босататын жүрісіңіз жасалмас еді.',
          },
          arrows: [['f6', 'e4']],
          squares: ['e4'],
          also: [
            {
              san: 'Nc6',
              text: {
                en: 'The other knight first is good, too. Only this one asks White a question straight away and does not leave time for c4.',
                ru: 'Сначала другой конь — тоже хорошо. Но этот сразу задаёт белым вопрос и не оставляет времени на c4.',
                kk: 'Алдымен екінші ат шықса да жақсы. Бірақ бұл ат бірден сұрақ қойып, c4 жүрісіне уақыт қалдырмайды.',
              },
            },
          ],
          wrong: [
            {
              san: 'e5',
              text: {
                en: 'You drive the knight to b5, where it wants to be. It looks at d6, and you have given up d5 and d6 for good.',
                ru: 'Вы гоните коня на b5, а он туда и хотел. Оттуда виден d6, и поля d5 и d6 вы отдали насовсем.',
                kk: 'Атты b5 шаршысына қуасыз, ол соны қалаған. Одан d6 шаршысы көрінеді, ал d5 пен d6 шаршыларын біржола бердіңіз.',
              },
            },
            {
              san: 'd5',
              text: {
                en: 'Your king has not castled, and the bishop checks from b5. When you block, White takes on d5 and the pawn cannot be held.',
                ru: 'Король не рокирован, и слон даёт шах с b5. Вы закроетесь, белые возьмут на d5, и пешку не удержать.',
                kk: 'Рокировка жасалмаған, піл b5 шаршысынан шах береді. Жолын жапсаңыз, ақтар d5 сарбазын алады, оны ұстап қалу мүмкін емес.',
              },
            },
          ],
        },
        {
          san: 'Nc3',
          text: {
            en: 'The knight protects e4 and thinks of b5 and d5. White has three pieces’ worth of ideas now, so keep developing.',
            ru: 'Конь защищает e4 и поглядывает на b5 и d5. Замыслов у белых теперь хватает, так что развивайтесь дальше.',
            kk: 'Ат e4 сарбазын қорғап, b5 пен d5 шаршыларына көз салады. Ақтардың ойы көп, сондықтан тас өрістетуді жалғастырыңыз.',
          },
          arrows: [
            ['c3', 'e4'],
            ['c3', 'b5'],
          ],
        },
        {
          san: 'Nc6',
          lead: {
            en: 'Ask the strong knight on d4 a question, with another developing move.',
            ru: 'Задайте вопрос сильному коню d4 — и снова с развитием.',
            kk: 'd4 шаршысындағы мықты атқа тағы бір тас өрістете отырып, сұрақ қойыңыз.',
          },
          text: {
            en: 'If White exchanges on c6, the b-pawn takes back, and then d5 comes with a full centre. If the knight jumps to b5, your bishop goes to b4 and answers with threats of its own.',
            ru: 'Если белые разменяют на c6, берите пешкой b, а потом d5 — и центр ваш. Если конь прыгнет на b5, слон выйдет на b4 и ответит своими угрозами.',
            kk: 'Ақтар c6 шаршысында айырбастаса, b сарбазымен алып, d5 жүріңіз, сонда орталық сіздікі. Ат b5 шаршысына секірсе, піл b4 шаршысына шығып, өз қаупімен жауап береді.',
          },
          arrows: [
            ['c6', 'd4'],
            ['b7', 'c6'],
          ],
          wrong: [
            {
              san: 'Bb4',
              text: {
                en: 'One move early. White pushes e5, your knight has to leave f6, and the queen comes to g4 and attacks g7, which the bishop no longer guards.',
                ru: 'На ход раньше. Белые пойдут e5, конь уйдёт с f6, а ферзь с g4 нападёт на g7: слон её больше не защищает.',
                kk: 'Бір жүріс ерте. Ақтар e5 жүреді, ат f6 шаршысынан кетеді, ал уәзір g4 шаршысынан g7 сарбазына шабуыл жасайды: піл оны енді қорғамайды.',
              },
            },
            {
              san: 'a6',
              text: {
                en: 'It keeps the knight from b5 and allows something worse: e5, and your knight has only g8 or d5. With a knight on c6 that push would lose a pawn.',
                ru: 'На b5 конь не прыгнет, зато последует e5, и вашему коню останутся g8 да d5. Будь ваш конь уже на c6, ход e5 стоил бы белым пешки.',
                kk: 'Ат b5 шаршысына секірмейді, есесіне e5 жүріледі, атыңызға g8 не d5 ғана қалады. c6 шаршысында ат тұрса, бұл жүріс ақтарға бір сарбазға түсер еді.',
              },
            },
          ],
        },
        {
          san: 'Be3',
          text: {
            en: 'White protects the knight on d4 and prepares to castle long. The pawn on e4 still leans on the knight on c3 alone.',
            ru: 'Белые прикрыли коня d4 и готовят длинную рокировку. А пешка e4 по-прежнему держится на одном коне c3.',
            kk: 'Ақтар d4 шаршысындағы атты қорғап, ұзын рокировкаға дайындалады. e4 сарбазы бұрынғыдай жалғыз c3 шаршысындағы атқа сүйеніп тұр.',
          },
          arrows: [
            ['e3', 'd4'],
            ['d1', 'd2'],
          ],
        },
        {
          san: 'Bb4',
          lead: {
            en: 'The knight on c3 carries the pawn on e4. What happens to the pawn if that knight is not free to move?',
            ru: 'Конь c3 держит пешку e4. Что станет с пешкой, если этого коня связать?',
            kk: 'c3 шаршысындағы ат e4 сарбазын ұстап тұр. Сол ат байланса, сарбазға не болады?',
          },
          text: {
            en: 'The knight is pinned to the king, so nothing really guards e4: your threat is to take it. And your king can castle on the next move. A bishop on e7 would only sit and watch.',
            ru: 'Конь связан с королём, и e4 по-настоящему никто не защищает: вы грозите её взять. А следующим ходом можно рокироваться. На e7 слон только смотрел бы.',
            kk: 'Ат патшаға байланды, e4 сарбазын шын мәнінде ешкім қорғамайды: оны алмақсыз. Келесі жүрісте рокировка да жасауға болады. e7 шаршысында піл тек қарап отырар еді.',
          },
          arrows: [
            ['b4', 'c3'],
            ['f6', 'e4'],
          ],
          squares: ['e4'],
          also: [
            {
              san: 'd5',
              text: {
                en: 'The blow at once: also playable. White exchanges and you get a lonely pawn on d5 with free pieces. With the pin first it comes with more force.',
                ru: 'Сразу удар: тоже можно. После размена у вас одинокая пешка d5 и свободные фигуры. Но со связкой этот удар сильнее.',
                kk: 'Бірден соққы: бұл да болады. Айырбастан кейін сізде жалғыз d5 сарбазы мен еркін тастар қалады. Бірақ алдымен байласаңыз, соққы күштірек.',
              },
            },
            {
              san: 'Be7',
              text: {
                en: 'The king castles, and nothing can go wrong. It just does not bother White, who gets time for f4 and an attack.',
                ru: 'Король рокируется, и ничего не случится. Только белых это не тревожит, и они успеют f4 и атаку.',
                kk: 'Патша рокировка жасайды, қауіп жоқ. Бірақ ақтарды мазаламайды, олар f4 жүріп, шабуыл бастап үлгереді.',
              },
            },
          ],
          wrong: [
            {
              san: 'e5',
              text: {
                en: 'The knight goes to b5 and looks at the hole on d6 that you have just made. The pin on c3 was the stronger question.',
                ru: 'Конь пойдёт на b5 и посмотрит на дыру d6, которую вы только что сделали. Связка на c3 была бы неприятнее.',
                kk: 'Ат b5 шаршысына барып, жаңа ғана жасаған d6 тесігіне қарайды. c3 шаршысындағы байлам әлдеқайда жайсыз болар еді.',
              },
            },
          ],
        },
        {
          san: 'Bd3',
          text: {
            en: 'White protects e4 with the bishop and wants to castle out of the pin. This is your moment, while the king is still on e1.',
            ru: 'Белые защитили e4 слоном и хотят рокировкой уйти от связки. Вот ваш момент: король ещё на e1.',
            kk: 'Ақтар e4 сарбазын пілмен қорғап, рокировкамен байламнан кетпек. Сіздің сәтіңіз осы: патша әлі e1 шаршысында.',
          },
          arrows: [
            ['d3', 'e4'],
            ['e1', 'g1'],
          ],
        },
        {
          san: 'd5',
          lead: {
            en: 'Everything is ready for the freeing move of this set-up. Play it before White castles.',
            ru: 'Всё готово к освобождающему ходу. Сделайте его, пока белые не рокировались.',
            kk: 'Босататын жүріске бәрі дайын. Ақтар рокировка жасамай тұрып, соны жасаңыз.',
          },
          text: {
            en: 'The second half of the rule. Pinned as it is, the knight on c3 cannot take on d5. White has to exchange pawns, and each exchange opens the board for your pieces. Wait, and e5 would come first.',
            ru: 'Вторая половина правила. Связанный конь c3 не может взять на d5. Белым приходится менять пешки, и доска открывается вашим фигурам. Промедлите — и первым будет ход e5.',
            kk: 'Ереженің екінші жартысы. Байланған c3 шаршысындағы ат d5 шаршысында ала алмайды. Ақтар сарбаз айырбастауға мәжбүр, тақта тастарыңызға ашылады. Кешіксеңіз, алдымен e5 жүріледі.',
          },
          arrows: [
            ['d5', 'e4'],
            ['e6', 'd5'],
          ],
          squares: ['d5'],
          also: [
            {
              san: 'O-O',
              text: {
                en: 'Never wrong to castle, and d5 comes a move later. But then White has castled too, and the pin is gone.',
                ru: 'Рокировка не бывает ошибкой, а d5 последует ходом позже. Но тогда рокируются и белые, и связки уже не будет.',
                kk: 'Рокировка артық болмайды, d5 бір жүрістен кейін жүріледі. Бірақ онда ақтар да рокировка жасап, байлам жоғалады.',
              },
            },
          ],
          wrong: [
            {
              san: 'Nxd4',
              text: {
                en: 'You do White a favour: the bishop takes back, stands in the middle, looks at your knight on f6 and at g7.',
                ru: 'Вы оказали белым услугу: слон возьмёт и встанет в центре, глядя на f6 и g7.',
                kk: 'Ақтарға көмектестіңіз: піл қайтарып алып, ортаға тұрады да, f6 мен g7 шаршыларына қарайды.',
              },
            },
          ],
        },
        {
          san: 'exd5',
          text: {
            en: 'White takes, and for a moment three black pieces and pawns are under fire. Look first at what you attack yourself.',
            ru: 'Белые взяли, и на миг под боем сразу несколько ваших фигур. Сначала посмотрите, на что нападаете вы.',
            kk: 'Ақтар алды, бір сәтке бірнеше тасыңыз шабуыл астында қалды. Алдымен өзіңіз неге шабуыл жасайтыныңызды қараңыз.',
          },
          arrows: [
            ['d5', 'c6'],
            ['d5', 'e6'],
          ],
        },
        {
          san: 'Nxd5',
          lead: {
            en: 'Take back with the piece that then attacks two white ones.',
            ru: 'Берите назад фигурой, которая с этого поля нападёт сразу на две белые.',
            kk: 'Сол шаршыдан екі ақ тасқа бірден шабуыл жасайтын таспен қайтарып алыңыз.',
          },
          text: {
            en: 'The knight hits c3, which is pinned and attacked twice now, and the bishop on e3. White has no time for an attack. The pinned knight cannot even take yours.',
            ru: 'Конь бьёт на c3, где связанная фигура атакована уже дважды, и на слона e3. На атаку у белых нет времени, а связанный конь даже взять вашего не может.',
            kk: 'Ат c3 шаршысындағы байланған тасқа (оған енді екеу шабуыл жасайды) және e3 піліне соғады. Ақтардың шабуылға уақыты жоқ, ал байланған ат сіздікін ала да алмайды.',
          },
          arrows: [
            ['d5', 'e3'],
            ['d5', 'c3'],
            ['b4', 'c3'],
          ],
          also: [
            {
              san: 'exd5',
              text: {
                en: 'a lonely pawn on d5, and in return every black piece comes out quickly. If you like open positions, remember this one.',
                ru: 'Пешка d5 одинока, зато все чёрные фигуры быстро выходят. Если любите открытую игру, запомните и этот ход.',
                kk: 'd5 сарбазы жалғыз, есесіне барлық қара тас тез шығады. Ашық ойын ұнаса, осы жүрісті де есте сақтаңыз.',
              },
            },
          ],
          wrong: [
            {
              san: 'Qxd5',
              text: {
                en: 'The queen is in the middle too early. White castles, and to keep her there you have to give your bishop for the knight on c3.',
                ru: 'Ферзь рано вышел в центр. Белые рокируются, и чтобы он там остался, вам придётся отдать слона за коня c3.',
                kk: 'Уәзір орталыққа ерте шықты. Ақтар рокировка жасайды, оны сонда қалдыру үшін піліңізді c3 шаршысындағы атқа беруге тура келеді.',
              },
            },
          ],
        },
        {
          san: 'Nxc6',
          text: {
            en: 'White exchanges with a gain of time: the knight on c6 looks at your queen and at your bishop.',
            ru: 'Белые меняются с темпом: конь на c6 смотрит и на ферзя, и на слона.',
            kk: 'Ақтар уақыт ұтып айырбастады: c6 шаршысындағы ат уәзіріңізге де, піліңізге де қарап тұр.',
          },
          arrows: [
            ['c6', 'd8'],
            ['c6', 'b4'],
          ],
        },
        {
          san: 'bxc6',
          lead: {
            en: 'Take back, and give your knight on d5 a support at the same time.',
            ru: 'Возьмите назад и заодно дайте опору коню d5.',
            kk: 'Қайтарып алыңыз да, d5 шаршысындағы атыңызға тірек беріңіз.',
          },
          text: {
            en: 'Towards the centre: the pawn on c6 holds d5, and the b-file is open for your rook. The queen need not move, and the knight stands like a rock.',
            ru: 'Ближе к центру: пешка c6 держит d5, а вертикаль b открыта вашей ладье. Ферзю ходить не нужно, а конь стоит как скала.',
            kk: 'Орталыққа қарай алдыңыз: c6 сарбазы d5 шаршысын ұстайды, b тік жолы тураңызға ашық. Уәзір жүрмейді, ал ат жартастай берік тұр.',
          },
          arrows: [
            ['c6', 'd5'],
            ['a8', 'b8'],
          ],
          also: [
            {
              san: 'Nxe3',
              text: {
                en: 'Clever: first the bishop, then take back on c6. White’s pawns are broken, but the queen gets to g4 with an attack on g7. The simple way is enough.',
                ru: 'Хитро: сначала слон, потом взятие на c6. Пешки у белых испорчены, но ферзь выйдет на g4 с ударом по g7. Хватит и простого пути.',
                kk: 'Айлалы: алдымен піл, содан кейін c6 шаршысында алу. Ақ сарбаздар бұзылады, бірақ уәзір g4 шаршысынан g7 сарбазына соғады. Қарапайым жол да жетеді.',
              },
            },
          ],
        },
        {
          san: 'Bd2',
          text: {
            en: 'The bishop steps back from the knight’s attack and breaks the pin. White is finally going to castle.',
            ru: 'Слон ушёл из-под удара коня и снял связку. Теперь белые наконец рокируются.',
            kk: 'Піл аттың соққысынан кетіп, байламды шешті. Енді ақтар ақыры рокировка жасайды.',
          },
          arrows: [
            ['d2', 'c3'],
            ['d2', 'b4'],
          ],
        },
        {
          san: 'O-O',
          lead: {
            en: 'The centre is open. What is the last thing your position needs before the rooks go to work?',
            ru: 'Центр открыт. Чего ещё не хватает позиции, прежде чем ладьи возьмутся за дело?',
            kk: 'Орталық ашық. Туралар іске кіріспес бұрын позицияға тағы не керек?',
          },
          text: {
            en: 'The king is safe, and all your pieces have a road. White’s lead in development has melted away: that is what the exchanges after d5 were for.',
            ru: 'Король в безопасности, у каждой фигуры есть дорога. От белого опережения в развитии ничего не осталось: ради этого и были размены после d5.',
            kk: 'Патша қауіпсіз, әр тасыңыздың жолы бар. Ақтардың тас өрістетудегі артықшылығы еріп кетті: d5 жүрісінен кейінгі айырбастар сол үшін керек еді.',
          },
          arrows: [['f8', 'e8']],
          squares: ['g8'],
          also: [
            {
              san: 'Rb8',
              text: {
                en: 'The rook takes the open file at once. Good; but the king still stands on e8, and the e-file may open. Castling first is safer.',
                ru: 'Ладья сразу берёт открытую вертикаль. Хорошо, но король ещё на e8, а вертикаль e может вскрыться. Сначала рокировка надёжнее.',
                kk: 'Тура ашық тік жолды бірден алады. Жақсы, бірақ патша әлі e8 шаршысында, e тік жолы ашылуы мүмкін. Алдымен рокировка сенімдірек.',
              },
            },
          ],
        },
      ],
      end: {
        text: {
          en: 'Level, and easy to play. The rook goes to b8, the queen to c7, and when it is prepared the pawn moves to e5 and opens a diagonal for your last bishop. The pawn on c6 is a little weak: keep a piece near it. If the white queen comes to h5, answer with f5 or g6.',
          ru: 'Равная и простая позиция. Ладья на b8, ферзь на c7, а потом подготовленное e5 откроет диагональ последнему слону. Пешка c6 чуть слабая: держите рядом фигуру. Если белый ферзь придёт на h5, отвечайте f5 или g6.',
          kk: 'Позиция тең, ойнауға оңай. Тура b8, уәзір c7 шаршысына, кейін дайындалған e5 жүрісі соңғы пілге диагональ ашады. c6 сарбазы сәл әлсіз: қасында бір тас тұрсын. Ақ уәзір h5 шаршысына келсе, f5 не g6 жүріңіз.',
        },
        arrows: [
          ['a8', 'b8'],
          ['e6', 'e5'],
          ['d8', 'c7'],
          ['c8', 'e6'],
        ],
      },
    },
    {
      id: 'early-e5',
      kind: 'trap',
      title: {
        en: 'White attacks the knight: 5. e5',
        ru: 'Белые бьют по коню: 5. e5',
        kk: 'Ақтар атқа соғады: 5. e5',
      },
      about: {
        en: 'Instead of protecting e4 White pushes it on. The knight is attacked, but your queen has had an open road to a5 since the first move. One check, and the proud pawn is yours. Remember the picture: it comes up in many Sicilian games.',
        ru: 'Вместо защиты e4 белые двигают её вперёд. Конь под боем, но у ферзя с первого хода открыта дорога на a5. Один шах — и гордая пешка ваша. Запомните картинку: в сицилианской она встречается постоянно.',
        kk: 'Ақтар e4 сарбазын қорғамай, алға жылжытты. Ат шабуыл астында, бірақ уәзірдің a5 шаршысына жолы бірінші жүрістен ашық. Бір шах, сосын мықты сарбаз сіздікі. Бұл көріністі есте сақтаңыз: Сицилия қорғанысында жиі кездеседі.',
      },
      from: { line: 'main', move: '4... Nf6' },
      moves: [
        {
          san: 'e5',
          text: {
            en: 'It looks strong and is a mistake: White’s king is on an open diagonal, and nobody protects the pawn that has gone so far.',
            ru: 'Выглядит сильно, но это ошибка: король белых стоит на открытой диагонали, а пешку, ушедшую так далеко, никто не защищает.',
            kk: 'Күшті көрінеді, бірақ бұл — қате: ақ патша ашық диагональда тұр, ал алысқа кеткен сарбазды ешкім қорғамайды.',
          },
          mistake: true,
          arrows: [['e5', 'f6']],
          squares: ['e5'],
        },
        {
          san: 'Qa5+',
          lead: {
            en: 'Before the knight runs: is there a check that attacks something else as well?',
            ru: 'Прежде чем уводить коня: нет ли шаха, который нападает ещё на что-нибудь?',
            kk: 'Атты әкетпес бұрын: тағы бірдеңеге шабуыл жасайтын шах жоқ па?',
          },
          text: {
            en: 'One move, two targets: the king on e1 and, along the fifth rank, the pawn on e5. White must answer the check, and then the pawn falls. Move the knight, and White has a splendid pawn for nothing.',
            ru: 'Один ход, две цели: король e1 и по пятой горизонтали пешка e5. Белым надо ответить на шах, и пешка падает. Уведёте коня — и белые получат отличную пешку даром.',
            kk: 'Бір жүріс, екі нысана: e1 шаршысындағы патша және бесінші көлденең жолдағы e5 сарбазы. Ақтар шахқа жауап береді, сонда сарбаз кетеді. Атты әкетсеңіз, ақтар тамаша сарбазды тегін алар еді.',
          },
          arrows: [
            ['a5', 'e1'],
            ['a5', 'e5'],
          ],
          squares: ['e5'],
          wrong: [
            {
              san: 'Nd5',
              text: {
                en: 'The knight is safe for one move, and c4 chases it at once. White keeps the pawn on e5 that you could have had.',
                ru: 'Конь в безопасности ровно на ход: его тут же погонит c4. А пешка e5, которую можно было взять, останется у белых.',
                kk: 'Ат бір жүріске ғана қауіпсіз: оны c4 бірден қуады. Алуға болатын e5 сарбазы ақтарда қалады.',
              },
            },
            {
              san: 'Ne4',
              text: {
                en: 'In the middle of White’s pieces the knight has no friend. White brings a knight to d2, and you have exchanged without winning anything.',
                ru: 'Посреди белых фигур коню никто не поможет. Белый конь выйдет на d2, и вы разменяетесь, ничего не выиграв.',
                kk: 'Ақ тастардың ортасында атқа ешкім көмектеспейді. Ақ ат d2 шаршысына шығады, ештеңе ұтпай айырбасталасыз.',
              },
            },
          ],
        },
        {
          san: 'Nc3',
          text: {
            en: 'White blocks the check and brings out a piece. The pawn on e5 cannot be saved with the same move.',
            ru: 'Белые закрылись от шаха и вывели фигуру. Спасти тем же ходом ещё и e5 нельзя.',
            kk: 'Ақтар шахты жауып, тас шығарды. Сол жүріспен e5 сарбазын да құтқару мүмкін емес.',
          },
          arrows: [['c3', 'b5']],
          squares: ['e5'],
        },
        {
          san: 'Qxe5+',
          lead: {
            en: 'Collect what the check was for.',
            ru: 'Заберите то, ради чего был шах.',
            kk: 'Шах не үшін берілсе, соны алыңыз.',
          },
          text: {
            en: 'A pawn, and with check again. White has to block on the e-file and gets no time to chase the queen. Your king is not in danger, for White’s pieces are busy.',
            ru: 'Пешка, да ещё снова с шахом. Белым надо закрываться на вертикали e, и гнать ферзя некогда. Вашему королю ничего не грозит: белые заняты.',
            kk: 'Сарбаз алынды, әрі тағы шахпен. Ақтар e тік жолында жабылуға мәжбүр, уәзірді қууға уақыты жоқ. Патшаңызға қауіп жоқ: ақтардың қолы бос емес.',
          },
          arrows: [
            ['e5', 'e1'],
            ['e5', 'd4'],
          ],
        },
        {
          san: 'Be2',
          text: {
            en: 'The bishop covers the king, and White wants to castle with tempo. Now watch two things: your queen in the open, and the knight on d4 that wants to go to b5.',
            ru: 'Слон закрыл короля, и белые готовы рокироваться. Следите за двумя вещами: ваш ферзь на виду, а конь d4 хочет на b5.',
            kk: 'Піл патшаны жапты, ақтар рокировкаға дайын. Екі нәрсені қадағалаңыз: уәзіріңіз ашық жерде, ал d4 шаршысындағы ат b5 шаршысына барғысы келеді.',
          },
          arrows: [
            ['e2', 'f3'],
            ['d4', 'b5'],
          ],
        },
        {
          san: 'Nc6',
          lead: {
            en: 'Develop and protect your queen with the same move.',
            ru: 'Одним ходом выведите фигуру и поддержите ферзя.',
            kk: 'Бір жүріспен тас шығарып, уәзірді де қолдаңыз.',
          },
          text: {
            en: 'The knight protects the queen and attacks d4. If White exchanges on c6, your b-pawn takes back and you get a full centre into the bargain.',
            ru: 'Конь поддержал ферзя и напал на d4. Разменяют на c6 — возьмёте пешкой b и вдобавок получите крепкий центр.',
            kk: 'Ат уәзірді қорғап, d4 шаршысындағы атқа шабуыл жасады. c6 шаршысында айырбастаса, b сарбазымен алып, оған қоса мықты орталық аласыз.',
          },
          arrows: [
            ['c6', 'd4'],
            ['c6', 'e5'],
          ],
          also: [
            {
              san: 'Be7',
              text: {
                en: 'You prepare castling. With the knight first your queen gets support before White starts to chase her.',
                ru: 'Вы готовите рокировку. Но если первым выйдет конь, ферзь получит поддержку раньше, чем его начнут гонять.',
                kk: 'Рокировкаға дайындаласыз. Бірақ алдымен ат шықса, уәзір оны қуа бастағанша қолдау табады.',
              },
            },
          ],
          wrong: [
            {
              san: 'Qxd4',
              text: {
                en: 'Greed: the queen on d1 guards that knight. She takes yours, and the game is over before it has begun.',
                ru: 'Жадность: коня защищает ферзь d1. Он возьмёт вашего, и партия закончена, не начавшись.',
                kk: 'Ашкөздік: атты d1 уәзірі қорғап тұр. Ол уәзіріңізді алады да, партия басталмай жатып бітеді.',
              },
            },
            {
              san: 'Qc7',
              text: {
                en: 'She steps back too soon: the knight jumps to b5, attacks her again and looks at d6. The knight on c6 is needed first.',
                ru: 'Рано отступать: конь прыгнет на b5, снова нападёт на ферзя и посмотрит на d6. Сначала нужен свой конь на c6.',
                kk: 'Шегінуге ерте: ат b5 шаршысына секіріп, уәзірге тағы шабуыл жасап, d6 шаршысына қарайды. Алдымен c6 шаршысында өз атыңыз тұруы керек.',
              },
            },
          ],
        },
        {
          san: 'Be3',
          text: {
            en: 'White protects the knight and does not exchange it: with a pawn less, every exchange hurts. Next come the queen to d2 and a white king on the queenside.',
            ru: 'Белые защитили коня и меняться не хотят: без пешки каждый размен им во вред. Дальше ферзь пойдёт на d2, а король — на ферзевый фланг.',
            kk: 'Ақтар атты қорғады, бірақ айырбастағысы келмейді: сарбазы кем жаққа әр айырбас зиян. Келесіде уәзір d2 шаршысына, патша уәзір қанатына барады.',
          },
          arrows: [
            ['e3', 'd4'],
            ['d1', 'd2'],
          ],
        },
        {
          san: 'd5',
          lead: {
            en: 'The queen is safe for a moment. Use it for the move that this whole set-up is built around.',
            ru: 'Ферзю пока ничего не грозит. Потратьте ход на то, ради чего всё в этой расстановке и строится.',
            kk: 'Уәзірге әзірге қауіп жоқ. Бұл жүрісті осы орналасудың басты мақсатына жұмсаңыз.',
          },
          text: {
            en: 'You are a pawn up, and now that pawn stands proudly in the centre and lets both bishops out. White has nobody left on e4 to fight it. Hold back here, and g4 comes with a hunt for your knight.',
            ru: 'У вас лишняя пешка, и теперь она гордо стоит в центре и выпускает обоих слонов. Спорить с ней на e4 у белых некому. Промедлите — и ход g4 начнёт охоту на вашего коня.',
            kk: 'Бір сарбазыңыз артық, енді ол орталықта мықты тұрып, екі пілге де жол ашты. e4 шаршысында онымен таласатын ақ сарбаз жоқ. Кешіксеңіз, g4 жүрісі атыңызды аулай бастайды.',
          },
          arrows: [
            ['e6', 'd5'],
            ['f8', 'd6'],
            ['c8', 'd7'],
          ],
          also: [
            {
              san: 'a6',
              text: {
                en: 'No knight will ever come to b5. The centre can wait a move, though nothing tells White to give you that move.',
                ru: 'На b5 конь уже не придёт. Центр ход подождёт, если только белые вам этот ход подарят.',
                kk: 'b5 шаршысына ат енді келмейді. Орталық бір жүріс күте алады, тек ақтар соған мүмкіндік берсе.',
              },
            },
          ],
          wrong: [
            {
              san: 'Nxd4',
              text: {
                en: 'Exchange when you are ahead, yes, but not like this: the bishop takes back in the middle and attacks your queen at once.',
                ru: 'Меняться с лишней пешкой верно, но не так: слон возьмёт, встанет в центре и сразу нападёт на ферзя.',
                kk: 'Артық сарбазбен айырбастау дұрыс, бірақ бұлай емес: піл қайтарып алып, ортаға тұрады да, уәзірге бірден шабуыл жасайды.',
              },
            },
          ],
        },
        {
          san: 'O-O',
          text: {
            en: 'White castles and wants to open the e-file, where your king and your queen stand one behind the other. That is the only thing to look out for.',
            ru: 'Белые рокировались и хотят вскрыть вертикаль e, а на ней друг за другом стоят ваши ферзь и король. Только за этим и надо следить.',
            kk: 'Ақтар рокировка жасап, e тік жолын ашқысы келеді, ал онда уәзіріңіз бен патшаңыз бірінің артында бірі тұр. Қадағалайтын жалғыз нәрсе осы.',
          },
          arrows: [['f1', 'e1']],
          squares: ['g1'],
        },
        {
          san: 'Be7',
          lead: {
            en: 'Close the file in front of your king and get ready to castle. Do not let a mate threat tempt you.',
            ru: 'Закройте вертикаль перед королём и приготовьте рокировку. И не соблазняйтесь угрозой мата.',
            kk: 'Патшаның алдындағы тік жолды жауып, рокировкаға дайындалыңыз. Мат қаупіне қызықпаңыз.',
          },
          text: {
            en: 'The king is covered, castling is next, and the queen keeps the way back to c7. The extra pawn is safe. Quiet moves win such games, not attacks.',
            ru: 'Король прикрыт, следующим ходом рокировка, а у ферзя остаётся дорога на c7. Лишняя пешка никуда не денется. Такие партии выигрывают тихими ходами, а не атакой.',
            kk: 'Патша жабылды, келесіде рокировка, уәзірдің c7 шаршысына қайтатын жолы бар. Артық сарбаз аман. Мұндай партияны шабуыл емес, тыныш жүрістер ұтады.',
          },
          arrows: [
            ['e8', 'g8'],
            ['e5', 'c7'],
          ],
          also: [
            {
              san: 'Bd7',
              text: {
                en: 'A calm developing move, and no mistake. But the king is still on the open file; the other bishop solves two tasks at once.',
                ru: 'Спокойное развитие, и ошибки тут нет. Но король всё ещё на открытой вертикали, а другой слон решает сразу две задачи.',
                kk: 'Сабырлы өрістету, қате емес. Бірақ патша әлі ашық тік жолда, ал екінші піл бірден екі міндетті шешеді.',
              },
            },
          ],
          wrong: [
            {
              san: 'Bd6',
              text: {
                en: 'You threaten mate on h2, and that is the bait: Nf3 covers it and attacks your queen, who has shut herself in with her own bishop.',
                ru: 'Вы грозите матом на h2, но это приманка: Кf3 защищает и нападает на ферзя, а собственный слон отрезал ему дорогу назад.',
                kk: 'h2 шаршысында мат қаупін төндіресіз, бірақ бұл — жем: Кf3 оны жауып, уәзірге шабуыл жасайды, ал кері жолын өз піліңіз кесіп тастады.',
              },
            },
          ],
        },
      ],
      end: {
        text: {
          en: 'You are a pawn up, and it is a centre pawn. Castle now, bring the queen back to c7 when somebody attacks her, play a6 against a knight on b5, and develop the last bishop to d7. After that offer exchanges: in the endgame the pawns on d5 and e6 will tell.',
          ru: 'У вас лишняя пешка, причём центральная. Рокируйтесь, на нападение уводите ферзя на c7, ходом a6 закройте b5 от коня, последнего слона ставьте на d7. А потом предлагайте размены: в эндшпиле пешки d5 и e6 своё возьмут.',
          kk: 'Сізде бір сарбаз артық, ол да орталық сарбазы. Рокировка жасаңыз, шабуыл жасаса, уәзірді c7 шаршысына қайтарыңыз, a6 жүріп, b5 шаршысын аттан жабыңыз, соңғы пілді d7 шаршысына қойыңыз. Содан кейін айырбас ұсыныңыз: эндшпильде d5 пен e6 сарбаздары сөзін айтады.',
        },
        arrows: [
          ['e8', 'g8'],
          ['e5', 'c7'],
          ['a7', 'a6'],
          ['c8', 'd7'],
        ],
      },
    },
    {
      id: 'bishop-c4',
      kind: 'line',
      title: {
        en: 'The bishop aims at f7: 2. Bc4',
        ru: 'Слон целится в f7: 2. Сc4',
        kk: 'Піл f7 сарбазын көздейді: 2. Сc4',
      },
      about: {
        en: 'You will see this move again and again, because the bishop on c4 is a habit from other openings. Against the Sicilian it is a present: e6 shuts its diagonal, and d5 attacks it. You also play e6 and d5 against 2. Nc3, only a little later.',
        ru: 'Этот ход вы увидите много раз: слон на c4 — привычка из других дебютов. Против сицилианской это подарок: e6 закрывает диагональ, d5 нападает. Те же e6 и d5, только чуть позже, хороши и против 2. Кc3.',
        kk: 'Бұл жүрісті талай көресіз: пілді c4 шаршысына қою — басқа дебюттерден қалған әдет. Сицилия қорғанысына қарсы ол — сыйлық: e6 диагональды жабады, d5 шабуыл жасайды. 2. Кc3 жүрісіне қарсы да сол e6 мен d5, тек сәл кейінірек.',
      },
      from: { line: 'main', move: '1... c5' },
      moves: [
        {
          san: 'Bc4',
          text: {
            en: 'The bishop looks at f7, and White hopes for a quick mate with the queen. Nothing has happened yet; one quiet move ends the dream.',
            ru: 'Слон смотрит на f7, и белые мечтают о быстром мате ферзём. Пока ничего не случилось, и один тихий ход эту мечту закончит.',
            kk: 'Піл f7 сарбазына қарайды, ақтар уәзірмен тез мат қоюды армандайды. Әзірге ештеңе болған жоқ, бір тыныш жүріс бұл арманды бітіреді.',
          },
          arrows: [['c4', 'f7']],
          squares: ['f7'],
        },
        {
          san: 'e6',
          lead: {
            en: 'Shut the bishop’s diagonal with a pawn that has a second plan in mind.',
            ru: 'Закройте слону диагональ пешкой, у которой есть и второй замысел.',
            kk: 'Піл диагоналін екінші мақсаты да бар сарбазбен жабыңыз.',
          },
          text: {
            en: 'The bishop now bites on a stone, and d5 is coming with an attack on it. After Qh5 or Qf3 nothing hangs on f7. You have gained time without having moved a piece.',
            ru: 'Слон упёрся в камень, а дальше d5 с нападением на него. И после Фh5 или Фf3 на f7 ничего не висит. Вы выиграли время, ещё не тронув ни одной фигуры.',
            kk: 'Піл тасқа тірелді, келесіде оған шабуыл жасайтын d5 жүріледі. Фh5 не Фf3 жүрсе де, f7 сарбазына қауіп жоқ. Бірде-бір таспен жүрмей-ақ уақыт ұттыңыз.',
          },
          arrows: [
            ['e6', 'c4'],
            ['d7', 'd5'],
          ],
          squares: ['e6'],
          also: [
            {
              san: 'Nc6',
              text: {
                en: 'Good, too, and you may play e6 later. But every move with an open diagonal to f7 has to be checked twice. The pawn makes life easier.',
                ru: 'Тоже хорошо, а e6 можно сыграть позже. Но пока диагональ к f7 открыта, каждый ход надо проверять дважды. С пешкой живётся спокойнее.',
                kk: 'Бұл да жақсы, e6 кейін жүріледі. Бірақ f7 сарбазына диагональ ашық тұрғанда әр жүрісті екі рет тексеру керек. Сарбазбен тынышырақ.',
              },
            },
          ],
          wrong: [
            {
              san: 'e5',
              text: {
                en: 'You open the bishop’s view for ever: no black pawn can come to e6 any more. And d5 now belongs to White’s pieces.',
                ru: 'Вы навсегда открыли слону обзор: на e6 чёрной пешке больше не встать. И поле d5 теперь для белых фигур.',
                kk: 'Пілдің жолын біржола аштыңыз: e6 шаршысына қара сарбаз енді тұра алмайды. d5 шаршысы да ақ тастардікі болды.',
              },
            },
          ],
        },
        {
          san: 'Nf3',
          text: {
            en: 'White gives up on the quick mate and develops. The bishop stays where it is, and that is your chance.',
            ru: 'От быстрого мата белые отказались и развиваются. Слон остался на месте, и это ваш шанс.',
            kk: 'Ақтар тез маттан бас тартып, тас өрістетеді. Піл орнында қалды, бұл — сіздің мүмкіндігіңіз.',
          },
          arrows: [
            ['f3', 'e5'],
            ['e1', 'g1'],
          ],
        },
        {
          san: 'd5',
          lead: {
            en: 'Second half of the rule, and this time it attacks two things at once.',
            ru: 'Вторая половина правила — и на этот раз с двойным нападением.',
            kk: 'Ереженің екінші жартысы, бұл жолы қос соққымен.',
          },
          text: {
            en: 'Bishop and pawn are under fire, and White has to take. In one move you have the centre, open lines for your bishops, and a gain of time.',
            ru: 'Под боем и слон, и пешка, и белым приходится брать. Одним ходом вы получили центр, линии для слонов и темп в придачу.',
            kk: 'Піл де, сарбаз да шабуыл астында, ақтар алуға мәжбүр. Бір жүріспен орталықты, пілдерге жол және уақыт ұттыңыз.',
          },
          arrows: [
            ['d5', 'c4'],
            ['d5', 'e4'],
          ],
          squares: ['d5'],
          also: [
            {
              san: 'Nf6',
              text: {
                en: 'The knight attacks e4. But White may answer e5, and you have to find d5 then. Play it at once and there is nothing to find.',
                ru: 'Конь нападает на e4. Но белые ответят e5, и тогда надо найти ход d5. Сыграйте его сразу — и искать нечего.',
                kk: 'Ат e4 сарбазына шабуыл жасайды. Бірақ ақтар e5 деп жауап берсе, d5 жүрісін табу керек. Бірден жүрсеңіз, іздейтін ештеңе жоқ.',
              },
            },
          ],
        },
        {
          san: 'exd5',
          text: {
            en: 'Necessary: if the bishop runs, your pawn takes on e4 for nothing.',
            ru: 'Необходимо: если слон уйдёт, вы даром возьмёте пешку e4.',
            kk: 'Амалсыз: піл қашса, e4 сарбазын тегін аласыз.',
          },
          arrows: [
            ['d5', 'e6'],
            ['c4', 'd5'],
          ],
        },
        {
          san: 'exd5',
          lead: {
            en: 'Take back and keep the bishop under attack.',
            ru: 'Возьмите назад и не давайте слону передышки.',
            kk: 'Қайтарып алып, пілге тыныштық бермеңіз.',
          },
          text: {
            en: 'The bishop is attacked again, and your bishop on c8 is free with a view to g4. The pawn on d5 has no neighbour, but it holds e4 and c4: here it is strong.',
            ru: 'Слон снова под боем, а ваш слон c8 свободен и смотрит на g4. У пешки d5 нет соседок, зато она держит e4 и c4: здесь это сила.',
            kk: 'Піл тағы шабуыл астында, ал c8 піліңіз босап, g4 шаршысына қарап тұр. d5 сарбазының көршісі жоқ, бірақ ол e4 пен c4 шаршыларын ұстайды: мұнда бұл — күш.',
          },
          arrows: [
            ['d5', 'c4'],
            ['c8', 'g4'],
          ],
        },
        {
          san: 'Bb5+',
          text: {
            en: 'White saves the bishop with a check. That is its third square already, and it will probably exchange itself for a knight.',
            ru: 'Белые спасают слона с шахом. Он ходит уже во второй раз и, скорее всего, разменяется на коня.',
            kk: 'Ақтар пілін шахпен құтқарды. Ол екінші рет жүріп тұр, бәлкім, атқа айырбасталады.',
          },
          arrows: [['b5', 'e8']],
          squares: ['c4'],
        },
        {
          san: 'Nc6',
          lead: {
            en: 'Answer the check with a piece that wants to come out anyway.',
            ru: 'Закройтесь от шаха фигурой, которой и так пора выходить.',
            kk: 'Шахты бәрібір шығатын таспен жабыңыз.',
          },
          text: {
            en: 'A block and a developing move in one. If White takes on c6, your b-pawn takes back, supports d5, and you have two bishops.',
            ru: 'Защита и развитие одним ходом. Возьмут на c6 — берите пешкой b: она поддержит d5, а у вас останутся два слона.',
            kk: 'Бір жүрісте қорғаныс та, өрістету де бар. c6 шаршысында алса, b сарбазымен қайтарыңыз: ол d5 сарбазын қолдайды, ал сізде екі піл қалады.',
          },
          arrows: [
            ['c6', 'd4'],
            ['c6', 'b4'],
          ],
          also: [
            {
              san: 'Bd7',
              text: {
                en: 'The bishops come off, and your queen takes back. Fewer pieces also mean that the pawn on d5 is easier to attack later.',
                ru: 'Слоны разменяются, назад возьмёт ферзь. Только чем меньше фигур, тем легче потом нападать на пешку d5.',
                kk: 'Пілдер айырбасталып, уәзір қайтарып алады. Бірақ тас азайған сайын d5 сарбазына шабуылдау оңайлайды.',
              },
            },
          ],
        },
        {
          san: 'O-O',
          text: {
            en: 'White castles, and a rook check on e1 is in the air. You still have two pieces to bring out before your king can go.',
            ru: 'Белые рокировались, и в воздухе висит шах ладьёй с e1. А вам до рокировки надо вывести ещё две фигуры.',
            kk: 'Ақтар рокировка жасады, енді e1 шаршысынан тура шахы болуы мүмкін. Рокировкаға дейін тағы екі тас шығаруыңыз керек.',
          },
          arrows: [['f1', 'e1']],
          squares: ['g1'],
        },
        {
          san: 'Bd6',
          lead: {
            en: 'Bring the bishop to its best diagonal, and leave a square free for the knight that will shield the king.',
            ru: 'Выведите слона на лучшую диагональ и оставьте свободным поле для коня, который прикроет короля.',
            kk: 'Пілді ең жақсы диагональға шығарып, патшаны жабатын атқа шаршы қалдырыңыз.',
          },
          text: {
            en: 'The bishop looks at h2, and e7 stays free: on Re1+ your knight steps in and nothing is pinned for long. Then you castle.',
            ru: 'Слон смотрит на h2, а поле e7 свободно: на Лe1+ туда встанет конь, и можно рокироваться.',
            kk: 'Піл h2 сарбазына қарайды, e7 шаршысы бос: Лe1+ жүрсе, оған ат тұрады да, рокировка жасауға болады.',
          },
          arrows: [
            ['d6', 'h2'],
            ['g8', 'e7'],
          ],
          also: [
            {
              san: 'Nf6',
              text: {
                en: 'A natural square for the knight, and good. On Re1+ the bishop goes to e7 then. With the bishop on d6 your set-up is more active.',
                ru: 'Естественное поле для коня, ход хороший. Тогда на Лe1+ слон закроется на e7. Со слоном на d6 расстановка активнее.',
                kk: 'Атқа табиғи шаршы, жақсы жүріс. Онда Лe1+ жүрсе, піл e7 шаршысында жабады. Ал піл d6 шаршысында тұрса, орналасу белсендірек.',
              },
            },
          ],
          wrong: [
            {
              san: 'Bd7',
              text: {
                en: 'The check on e1 comes at the wrong time: the bishop has to block on e7, and White opens the centre with d4 while you are tied up.',
                ru: 'Шах с e1 придётся некстати: слон закроется на e7, а белые вскроют центр ходом d4, пока вы связаны.',
                kk: 'e1 шаршысынан шах жайсыз сәтте беріледі: піл e7 шаршысында жабады, ал ақтар қолыңыз байлаулы кезде d4 жүріп, орталықты ашады.',
              },
            },
            {
              san: 'Ne7',
              text: {
                en: 'The knight shuts in its own bishop: it needs one more move, and White uses it for d4. First the bishop, then the knight.',
                ru: 'Конь запер собственного слона, и белые используют это время для d4. Сначала слон, потом конь.',
                kk: 'Ат өз пілін қамап қойды, ақтар бұл уақытты d4 жүруге пайдаланады. Алдымен піл, содан кейін ат.',
              },
            },
          ],
        },
        {
          san: 'd4',
          text: {
            en: 'White opens the centre after all and attacks c5. No reason to be afraid: you are one move away from castling.',
            ru: 'Белые всё-таки вскрывают центр и бьют на c5. Бояться нечего: до рокировки один ход.',
            kk: 'Ақтар бәрібір орталықты ашып, c5 сарбазына соғады. Қорқатын ештеңе жоқ: рокировкаға бір жүріс қалды.',
          },
          arrows: [
            ['d4', 'c5'],
            ['c1', 'g5'],
          ],
        },
        {
          san: 'Ne7',
          lead: {
            en: 'Your king wants to leave, and the e-file is open. One move takes care of both.',
            ru: 'Королю пора уходить, а вертикаль e открыта. Один ход решает обе задачи.',
            kk: 'Патша кетуі керек, ал e тік жолы ашық. Бір жүріс екеуін де шешеді.',
          },
          text: {
            en: 'The e-file is closed, castling is next, and the pawn on c5 can wait: if White takes it, your bishop takes back on a fine square. The knight cannot be pinned here as it could on f6.',
            ru: 'Вертикаль e закрыта, на очереди рокировка, а c5 подождёт: возьмут — слон возьмёт в ответ и встанет прекрасно. И связать коня, как на f6, здесь нельзя.',
            kk: 'e тік жолы жабылды, кезекте рокировка, c5 сарбазы күте тұрады: алса, піл қайтарып алып, тамаша орынға тұрады. Атты мұнда f6 шаршысындағыдай байлай алмайды.',
          },
          arrows: [
            ['e8', 'g8'],
            ['e7', 'f5'],
          ],
          also: [
            {
              san: 'cxd4',
              text: {
                en: 'You may exchange first. White takes back with the knight and gets the square d4; if you wait, White has to decide.',
                ru: 'Можно сначала разменять. Но конь возьмёт и получит поле d4; если подождать, решать придётся белым.',
                kk: 'Алдымен айырбастауға да болады. Бірақ ат алып, d4 шаршысына тұрады; күтсеңіз, ақтар шешуге мәжбүр.',
              },
            },
          ],
          wrong: [
            {
              san: 'c4',
              text: {
                en: 'It looks like space, but b3 breaks the chain at once, and White’s rook gets a file. Your king is still in the middle.',
                ru: 'Похоже на захват пространства, но b3 сразу ломает цепь, и белая ладья получает линию. А король у вас ещё в центре.',
                kk: 'Кеңістік алғандай көрінеді, бірақ b3 тізбекті бірден бұзып, ақ тураға жол ашылады. Ал патшаңыз әлі ортада.',
              },
            },
          ],
        },
        {
          san: 'dxc5',
          text: {
            en: 'White wins a pawn for a moment and attacks the bishop on d6.',
            ru: 'Белые на миг выиграли пешку и напали на слона d6.',
            kk: 'Ақтар бір сәтке сарбаз ұтып, d6 піліне шабуыл жасады.',
          },
          arrows: [
            ['c5', 'd6'],
            ['d1', 'd5'],
          ],
        },
        {
          san: 'Bxc5',
          lead: {
            en: 'The attacked bishop can solve the problem by itself.',
            ru: 'Слон под боем сам решит эту задачу.',
            kk: 'Шабуыл астындағы піл бұл мәселені өзі шешеді.',
          },
          text: {
            en: 'Taken back, and the bishop now looks at f2, the weak point beside the white king. White has the square d4, you have free pieces.',
            ru: 'Пешка отыграна, а слон теперь смотрит на f2, слабое место рядом с белым королём. У белых поле d4, у вас свободные фигуры.',
            kk: 'Сарбаз қайтарылды, піл енді ақ патшаның жанындағы осал f2 сарбазына қарайды. Ақтарда d4 шаршысы, сізде еркін тастар бар.',
          },
          arrows: [['c5', 'f2']],
          squares: ['f2'],
        },
        {
          san: 'Nc3',
          text: {
            en: 'White attacks d5 with knight and queen. Two of yours protect it: count again before each exchange.',
            ru: 'Белые бьют на d5 конём и ферзём. Защищают её двое ваших: считайте заново перед каждым разменом.',
            kk: 'Ақтар d5 сарбазына ат пен уәзірмен соғады. Оны екі тасыңыз қорғайды: әр айырбас алдында қайта санаңыз.',
          },
          arrows: [
            ['c3', 'd5'],
            ['c3', 'a4'],
          ],
        },
        {
          san: 'O-O',
          lead: {
            en: 'Everything is protected. Do the most important thing you have not done.',
            ru: 'Всё под защитой. Сделайте самое важное из несделанного.',
            kk: 'Бәрі қорғалған. Әлі істелмеген ең маңызды істі істеңіз.',
          },
          text: {
            en: 'Your king is safe, and the bishop can go to g4 with a pin. Take a move for something else, and Re1 or Bg5 would find you with the king on an open file.',
            ru: 'Король в безопасности, а слон готов на g4 со связкой. Потратьте ход на другое — и Лe1 или Сg5 застали бы короля на открытой вертикали.',
            kk: 'Патша қауіпсіз, піл g4 шаршысына шығып байлауға дайын. Жүрісті басқаға жұмсасаңыз, Лe1 не Сg5 кезінде патшаңыз ашық тік жолда қалар еді.',
          },
          arrows: [['c8', 'g4']],
          squares: ['g8'],
          wrong: [
            {
              san: 'd4',
              text: {
                en: 'The knight goes to a4 and attacks your bishop. Then Bg5 pins the knight on e7, and your king is still sitting behind it.',
                ru: 'Конь пойдёт на a4 и нападёт на слона. Потом Сg5 свяжет коня e7, а за ним по-прежнему ваш король.',
                kk: 'Ат a4 шаршысына барып, пілге шабуыл жасайды. Содан кейін Сg5 e7 шаршысындағы атты байлайды, ал оның артында әлі патшаңыз тұр.',
              },
            },
          ],
        },
      ],
      end: {
        text: {
          en: 'All your pieces have good squares: bishop to g4, rooks to c8 and e8. The pawn on d5 stands alone. As long as many pieces are on the board it is strong; when they come off, it needs protection. So keep the pieces on, and push it to d4 at a good moment. Level.',
          ru: 'У всех фигур хорошие поля: слон на g4, ладьи на c8 и e8. Пешка d5 одинока: пока фигур много, это сила, а с каждым разменом ей нужнее защита. Поэтому не спешите меняться и двиньте её на d4 в удобный момент. Позиция равная.',
          kk: 'Барлық тасқа жақсы орын бар: піл g4, туралар c8 мен e8 шаршысына. d5 сарбазы жалғыз: тас көп кезде бұл — күш, ал азайса, оған қорғаныс керек. Сондықтан айырбасқа асықпай, ыңғайлы сәтте d4 шаршысына жүргізіңіз. Позиция тең.',
        },
        arrows: [
          ['c8', 'g4'],
          ['d5', 'd4'],
          ['a8', 'c8'],
          ['f8', 'e8'],
        ],
      },
    },
    {
      id: 'queen-d4',
      kind: 'line',
      title: {
        en: 'The queen comes out: 2. d4 and 3. Qxd4',
        ru: 'Ферзь выходит: 2. d4 и 3. Ф:d4',
        kk: 'Уәзір шығады: 2. d4 және 3. Ф:d4',
      },
      about: {
        en: 'Many players open the centre on move two and take back with the queen. She looks mighty on d4 and is only a target there: your knight comes out with an attack, and from then on you are the one who develops faster.',
        ru: 'Многие вскрывают центр уже вторым ходом и берут ферзём. На d4 он выглядит грозно, а на деле это мишень: конь выходит с нападением, и дальше быстрее развиваетесь уже вы.',
        kk: 'Көбі екінші жүрісте-ақ орталықты ашып, уәзірмен алады. Ол d4 шаршысында айбатты көрінеді, бірақ шын мәнінде нысана: ат шабуылмен шығады да, енді тастарды тезірек сіз өрістетесіз.',
      },
      from: { line: 'main', move: '1... c5' },
      moves: [
        {
          san: 'd4',
          text: {
            en: 'White wants to have it open at once, without preparing with the knight. The pawn is offered for exchange.',
            ru: 'Белые хотят открытой игры сразу, не готовя её конём, и предлагают размен.',
            kk: 'Ақтар атпен дайындамай-ақ, бірден ашық ойын іздеп, айырбас ұсынады.',
          },
          arrows: [['d4', 'c5']],
          squares: ['d4'],
        },
        {
          san: 'cxd4',
          lead: {
            en: 'This exchange is always good for you in the Sicilian. Why? Think of centre and wing.',
            ru: 'В сицилианской этот размен вам всегда выгоден. Почему? Вспомните про центр и фланг.',
            kk: 'Сицилия қорғанысында бұл айырбас сізге әрдайым тиімді. Неге? Орталық пен қанатты ойлаңыз.',
          },
          text: {
            en: 'Again a wing pawn for a centre pawn, and White has no knight on f3 to take back with. The queen must do it, or White gives a pawn with c3. Then take that one too and set up d6, Nc6 and e6.',
            ru: 'Снова боковая пешка за центральную, а коня на f3, чтобы взять назад, у белых нет. Придётся ферзём — или отдать пешку ходом c3. Тогда берите и там, а потом ставьте d6, Кc6 и e6.',
            kk: 'Тағы да шеткі сарбаз орталық сарбазға кетті, ал ақтарда қайтарып алатын f3 шаршысындағы ат жоқ. Не уәзірмен алады, не c3 жүріп, сарбаз береді. Онда оны да алыңыз, содан кейін d6, Кc6 және e6 жүріңіз.',
          },
          arrows: [['d1', 'd4']],
          squares: ['d4'],
          wrong: [
            {
              san: 'e6',
              text: {
                en: 'White is not forced to exchange and pushes to d5 instead. Then a white pawn sits in the middle of your set-up.',
                ru: 'Менять белые не обязаны: они пройдут на d5, и белая пешка окажется посреди вашей расстановки.',
                kk: 'Ақтар айырбастауға міндетті емес: d5 шаршысына өтеді де, ақ сарбаз орналасуыңыздың ортасына тұрып алады.',
              },
            },
            {
              san: 'd5',
              text: {
                en: 'White takes on d5, and now it is your queen that would come out too early. Do not take over the other side’s mistake.',
                ru: 'Белые возьмут на d5, и рано выходить придётся уже вашему ферзю. Не перенимайте чужую ошибку.',
                kk: 'Ақтар d5 сарбазын алады, енді ерте шығатын — сіздің уәзіріңіз. Қарсыластың қатесін қайталамаңыз.',
              },
            },
          ],
        },
        {
          san: 'Qxd4',
          text: {
            en: 'The queen rules the board for one move. She looks at g7 and a7, but she stands where every knight likes to jump at.',
            ru: 'Один ход ферзь царит на доске. Он смотрит на g7 и a7, но стоит как раз там, куда любят прыгать кони.',
            kk: 'Уәзір бір жүріс бойы тақтаны билейді. Ол g7 мен a7 сарбаздарына қарайды, бірақ аттар шабуылдауды ұнататын жерде тұр.',
          },
          arrows: [['d4', 'g7']],
          squares: ['d4'],
        },
        {
          san: 'Nc6',
          lead: {
            en: 'A queen in the centre on move three: bring out a piece and make her run.',
            ru: 'Ферзь в центре на третьем ходу: выведите фигуру и заставьте его бежать.',
            kk: 'Үшінші жүрісте уәзір орталықта: тас шығарып, оны қашуға мәжбүрлеңіз.',
          },
          text: {
            en: 'You develop, White does not: the queen has to spend a second move. No other move on the board gives you so much for so little.',
            ru: 'Вы развиваетесь, белые нет: ферзю нужен второй ход подряд. Ни один другой ход не даёт так много так дёшево.',
            kk: 'Сіз тас өрістетесіз, ақтар жоқ: уәзір қатарынан екінші рет жүруге мәжбүр. Басқа ешбір жүріс мұнша арзанға мұнша пайда бермейді.',
          },
          arrows: [['c6', 'd4']],
          squares: ['d4'],
          also: [
            {
              san: 'Nf6',
              text: {
                en: 'It develops too and attacks e4. But the queen may stay in the middle for the time being. The other knight drives her away.',
                ru: 'Тоже развитие, и e4 под боем. Но ферзь может пока остаться в центре, а другой конь его прогонит.',
                kk: 'Бұл да өрістету, e4 сарбазына шабуыл. Бірақ уәзір әзірге орталықта қала алады, ал екінші ат оны қуады.',
              },
            },
          ],
        },
        {
          san: 'Qd1',
          text: {
            en: 'Home again. After three moves by White not a single piece is out, and it is your turn. White has lost the advantage of the first move.',
            ru: 'Снова дома. Белые сделали четыре хода, а не вышла ни одна фигура, и ход ваш. Преимущества первого хода больше нет.',
            kk: 'Қайта үйінде. Ақтар төрт жүріс жасады, бірде-бір тасы шыққан жоқ, жүріс сіздікі. Бірінші жүрістің артықшылығы жоғалды.',
          },
          squares: ['d1', 'd4'],
        },
        {
          san: 'e6',
          lead: {
            en: 'Now you have time for your usual set-up. Begin with the first pawn of it.',
            ru: 'Теперь есть время на привычную расстановку. Начните с её первой пешки.',
            kk: 'Енді үйреншікті орналасуға уақыт бар. Оның бірінші сарбазынан бастаңыз.',
          },
          text: {
            en: 'The set-up you know: e6, knights, bishop to b4, then d5. This time you are even a move ahead of the open Sicilian.',
            ru: 'Знакомая расстановка: e6, кони, слон на b4, потом d5. На этот раз вы даже на ход впереди по сравнению с открытой сицилианской.',
            kk: 'Таныс орналасу: e6, аттар, піл b4 шаршысына, кейін d5. Бұл жолы ашық Сицилия қорғанысындағыдан бір жүріс алдасыз.',
          },
          arrows: [
            ['d7', 'd5'],
            ['f8', 'b4'],
          ],
          squares: ['e6'],
          also: [
            {
              san: 'g6',
              text: {
                en: 'Another good set-up, with the bishop on g7. If you also play the Pirc, you may feel at home there. Here we keep to one plan for all lines.',
                ru: 'Другая хорошая расстановка, со слоном на g7. Кто играет защиту Пирца, почувствует себя как дома. Здесь у нас один план на все варианты.',
                kk: 'Тағы бір жақсы орналасу, піл g7 шаршысында. Пирц қорғанысын ойнайтындарға таныс. Мұнда барлық нұсқаға бір жоспарымыз бар.',
              },
            },
          ],
          wrong: [
            {
              san: 'd5',
              text: {
                en: 'Too eager: White takes, and the pawn is gone, for the queen on d1 guards everything down the file. Prepare it with e6.',
                ru: 'Слишком рьяно: белые возьмут, и пешки нет, ведь по вертикали всё держит ферзь d1. Сначала e6.',
                kk: 'Тым асығыс: ақтар алады, сарбаз кетеді, өйткені тік жолдағының бәрін d1 уәзірі ұстап тұр. Алдымен e6.',
              },
            },
          ],
        },
        {
          san: 'Nc3',
          text: {
            en: 'White starts to develop. The knight guards e4 and watches d5, the square you want to use.',
            ru: 'Белые начинают развиваться. Конь держит e4 и следит за d5, а это поле нужно вам.',
            kk: 'Ақтар тас өрістете бастады. Ат e4 сарбазын қорғап, сізге керек d5 шаршысын бақылайды.',
          },
          arrows: [
            ['c3', 'e4'],
            ['c3', 'd5'],
          ],
        },
        {
          san: 'Nf6',
          lead: {
            en: 'Bring a piece that helps d5 and bothers e4.',
            ru: 'Выведите фигуру, которая поможет ходу d5 и потревожит e4.',
            kk: 'd5 жүрісіне көмектесіп, e4 сарбазын мазалайтын тасты шығарыңыз.',
          },
          text: {
            en: 'Two knights out against one, and both your plans get support: the pin on c3 and the push to d5.',
            ru: 'Два коня против одного, и оба замысла получили поддержку: связка на c3 и удар d5.',
            kk: 'Бір атқа қарсы екі атыңыз шықты, екі ойыңыз да қолдау тапты: c3 шаршысындағы байлам және d5 соққысы.',
          },
          arrows: [
            ['f6', 'e4'],
            ['f6', 'd5'],
          ],
          also: [
            {
              san: 'Bb4',
              text: {
                en: 'The pin first is just as good. With the knight out as well there is a second threat, on e4, so most players bring it first.',
                ru: 'Сначала связка — ничуть не хуже. Но когда вышел и конь, есть вторая угроза, на e4, поэтому обычно начинают с него.',
                kk: 'Алдымен байлам да кем емес. Бірақ ат шықса, екінші қауіп — e4 сарбазы пайда болады, сондықтан көбіне содан бастайды.',
              },
            },
          ],
        },
        {
          san: 'Nf3',
          text: {
            en: 'A sound move. White is catching up, so do not lose time now: the bishop has a target.',
            ru: 'Хороший ход. Белые догоняют, так что времени не теряйте: у слона есть цель.',
            kk: 'Жақсы жүріс. Ақтар қуып жетіп келеді, уақыт жоғалтпаңыз: піліңіздің нысанасы бар.',
          },
          arrows: [
            ['f3', 'e5'],
            ['f3', 'd4'],
          ],
        },
        {
          san: 'Bb4',
          lead: {
            en: 'Once more e4 leans on one knight. You know what to do with that knight.',
            ru: 'Снова e4 держится на одном коне. Что делать с этим конём, вы знаете.',
            kk: 'Тағы да e4 сарбазы бір атқа сүйеніп тұр. Ол атпен не істеу керегін білесіз.',
          },
          text: {
            en: 'The same pin as in the open Sicilian, and the same threat to e4. On e7 the bishop would let White push e5 and gain room.',
            ru: 'Та же связка, что в открытой сицилианской, и та же угроза e4. Стой слон на e7, белые пошли бы e5 и захватили пространство.',
            kk: 'Ашық Сицилия қорғанысындағы сол байлам, e4 сарбазына сол қауіп. Піл e7 шаршысында болса, ақтар e5 жүріп, кеңістік алар еді.',
          },
          arrows: [
            ['b4', 'c3'],
            ['f6', 'e4'],
          ],
          squares: ['e4'],
          also: [
            {
              san: 'd5',
              text: {
                en: 'At once is playable as well. White exchanges, and your pawn on d5 stands alone. With the pin first the knight cannot take there.',
                ru: 'Можно и сразу. После размена пешка d5 останется одна. А если сначала связать коня, взять там он не сможет.',
                kk: 'Бірден де болады. Айырбастан кейін d5 сарбазы жалғыз қалады. Ал алдымен атты байласаңыз, ол сонда ала алмайды.',
              },
            },
          ],
          wrong: [
            {
              san: 'Be7',
              text: {
                en: 'White pushes e5, your knight has to go to g4 or d5, and it is White who asks the questions.',
                ru: 'Белые пойдут e5, коню придётся идти на g4 или d5, и вопросы задавать будут уже они.',
                kk: 'Ақтар e5 жүреді, ат g4 не d5 шаршысына кетеді, енді сұрақ қоятын — солар.',
              },
            },
          ],
        },
        {
          san: 'Bd3',
          text: {
            en: 'Protected again, and the bishop looks at h7 as well. That matters if you think of castling now.',
            ru: 'Защитили, а слон заодно смотрит на h7. Об этом стоит помнить, если вы уже думаете о рокировке.',
            kk: 'Тағы қорғалды, піл h7 сарбазына да қарап тұр. Рокировканы ойласаңыз, соны ұмытпаңыз.',
          },
          arrows: [
            ['d3', 'e4'],
            ['d3', 'h7'],
          ],
        },
        {
          san: 'd5',
          lead: {
            en: 'The move this set-up lives for. Every condition is met.',
            ru: 'Ход, ради которого всё строилось. Условия выполнены.',
            kk: 'Бәрі осы жүріс үшін құрылған. Шарттардың бәрі орындалды.',
          },
          text: {
            en: 'In the centre before White gets e5 in: that push would have driven your knight away and opened the bishop’s road to h7. Now White has to exchange or lose the pawn on e4.',
            ru: 'Удар в центре раньше, чем белые пойдут e5: тот ход прогнал бы коня и открыл слону дорогу на h7. Теперь надо менять, иначе пешка e4 пропадёт.',
            kk: 'Ақтар e5 жүргенше орталыққа соққы: ол жүріс атыңызды қуып, пілге h7 шаршысына жол ашар еді. Енді айырбастау керек, әйтпесе e4 сарбазы кетеді.',
          },
          arrows: [
            ['d5', 'e4'],
            ['e6', 'd5'],
          ],
          squares: ['d5'],
          also: [
            {
              san: 'O-O',
              text: {
                en: 'Possible, but you must be ready for e5: your knight leaves f6, and the bishop takes on h7 with check. A blow in the centre first spares you all that.',
                ru: 'Возможно, но готовьтесь к e5: конь уйдёт с f6, и слон возьмёт на h7 с шахом. Удар в центре избавит вас от этих хлопот.',
                kk: 'Мүмкін, бірақ e5 жүрісіне дайын болыңыз: ат f6 шаршысынан кетеді, піл h7 сарбазын шахпен алады. Алдымен орталыққа соққы берсеңіз, бұл қиындық болмайды.',
              },
            },
          ],
        },
        {
          san: 'exd5',
          text: {
            en: 'White opens the e-file. For a moment your knight on c6 is attacked by a pawn.',
            ru: 'Белые вскрыли вертикаль e. На миг ваш конь c6 под боем у пешки.',
            kk: 'Ақтар e тік жолын ашты. Бір сәтке c6 шаршысындағы атыңызға сарбаз шабуыл жасап тұр.',
          },
          arrows: [
            ['d5', 'c6'],
            ['d5', 'e6'],
          ],
        },
        {
          san: 'exd5',
          lead: {
            en: 'Take back so that your last bishop comes to life.',
            ru: 'Возьмите так, чтобы ожил последний слон.',
            kk: 'Соңғы піліңіз тірілетіндей етіп алыңыз.',
          },
          text: {
            en: 'The bishop on c8 is free, and the pawn takes c4 and e4 from White’s pieces. It stands alone, but around it all your pieces are active.',
            ru: 'Слон c8 свободен, а пешка отнимает у белых поля c4 и e4. Она одинока, зато вокруг неё все ваши фигуры в деле.',
            kk: 'c8 пілі босады, ал сарбаз ақ тастардан c4 пен e4 шаршыларын тартып алды. Ол жалғыз, бірақ айналасындағы барлық тасыңыз белсенді.',
          },
          arrows: [
            ['d5', 'c4'],
            ['c8', 'g4'],
          ],
          also: [
            {
              san: 'Nxd5',
              text: {
                en: 'No lonely pawn, and the knight hits c3. White castles and gives a pawn for quick play. If you like it tidy, choose this one.',
                ru: 'Одинокой пешки нет, конь бьёт на c3. Белые рокируются и отдадут пешку за быструю игру.',
                kk: 'Жалғыз сарбаз жоқ, ат c3 шаршысына соғады. Ақтар рокировка жасап, жылдам ойын үшін сарбаз береді.',
              },
            },
          ],
        },
        {
          san: 'O-O',
          text: {
            en: 'White has castled. The rook is coming to e1 and the bishop to g5: your king has no business on e8 any more.',
            ru: 'Белые рокировались. Дальше Лe1 и Сg5, и вашему королю на e8 больше нечего делать.',
            kk: 'Ақтар рокировка жасады. Енді Лe1 мен Сg5, патшаңыздың e8 шаршысында қалуына болмайды.',
          },
          arrows: [
            ['f1', 'e1'],
            ['c1', 'g5'],
          ],
          squares: ['g1'],
        },
        {
          san: 'O-O',
          lead: {
            en: 'The e-file is open. Which move cannot wait?',
            ru: 'Вертикаль e открыта. Какой ход не терпит отлагательства?',
            kk: 'e тік жолы ашық. Қай жүрісті кейінге қалдыруға болмайды?',
          },
          text: {
            en: 'In time. The pawn on d5 is protected, both knights stand well, and your rook goes to e8 next. White moved the queen twice at the start, and you have used that well.',
            ru: 'Вовремя. Пешка d5 под защитой, оба коня стоят хорошо, ладья идёт на e8. Белые в начале дважды сходили ферзём, и вы этим воспользовались.',
            kk: 'Дер кезінде. d5 сарбазы қорғалған, екі ат та жақсы тұр, тура e8 шаршысына барады. Ақтар басында уәзірмен екі рет жүрді, сіз соны пайдаландыңыз.',
          },
          arrows: [['f8', 'e8']],
          squares: ['g8'],
          also: [
            {
              san: 'Bxc3',
              text: {
                en: 'You may double White’s pawns first. But the bishop is a good piece in an open position; keep it until White asks.',
                ru: 'Можно сначала сдвоить белым пешки. Но в открытой игре слон — хорошая фигура: берегите его, пока не спросят.',
                kk: 'Алдымен ақ сарбаздарды қосарландыруға болады. Бірақ ашық ойында піл — жақсы тас: сұрағанша сақтаңыз.',
              },
            },
          ],
        },
      ],
      end: {
        text: {
          en: 'Equal, and your pieces come out by themselves: bishop to g4, rook to e8. If White pins your knight with Bg5, take on c3 at once: otherwise the pawn on d5 falls, for its guard is tied. Watch d5, and push it to d4 as soon as it drives something away.',
          ru: 'Равенство, и фигуры выходят сами собой: слон на g4, ладья на e8. На связку Сg5 сразу берите на c3: иначе пропадёт d5, ведь её защитник связан. Следите за d5 и двигайте её на d4, как только она кого-нибудь прогонит.',
          kk: 'Ойын тең, тастарыңыз өздігінен шығады: піл g4, тура e8 шаршысына. Сg5 жүріп байласа, бірден c3 шаршысында алыңыз: әйтпесе d5 сарбазы кетеді, оның қорғаушысы байлаулы. d5 сарбазын қадағалап, бірдеңені қуатын сәтте d4 шаршысына жүргізіңіз.',
        },
        arrows: [
          ['c8', 'g4'],
          ['f8', 'e8'],
          ['b4', 'c3'],
          ['d5', 'd4'],
        ],
      },
    },
    {
      id: 'c3-line',
      kind: 'line',
      title: {
        en: 'White prepares d4: 2. c3',
        ru: 'Белые готовят d4: 2. c3',
        kk: 'Ақтар d4 дайындайды: 2. c3',
      },
      about: {
        en: 'White wants to take back on d4 with a pawn and keep two in the centre. This is the one line where you play d5 at once: the pawn on c3 has taken the square from the knight, and nobody can chase your queen.',
        ru: 'Белые хотят взять на d4 пешкой и сохранить две пешки в центре. Это единственный вариант, где d5 играют сразу: пешка c3 отняла поле у коня, и гнать вашего ферзя некому.',
        kk: 'Ақтар d4 шаршысында сарбазбен қайтарып алып, орталықта екі сарбаз сақтағысы келеді. d5 бірден жүрілетін жалғыз нұсқа осы: c3 сарбазы аттың орнын алып қойды, уәзіріңізді қуатын ешкім жоқ.',
      },
      from: { line: 'main', move: '1... c5' },
      moves: [
        {
          san: 'c3',
          text: {
            en: 'A quiet move with a big aim: d4 with a pawn behind it. But look at the knight on b1: its best square is taken.',
            ru: 'Тихий ход с большой целью: d4, а сзади пешка. Но взгляните на коня b1: его лучшее поле занято.',
            kk: 'Мақсаты үлкен тыныш жүріс: артында сарбазы бар d4. Бірақ b1 шаршысындағы атқа қараңыз: оның ең жақсы шаршысы бос емес.',
          },
          arrows: [
            ['c3', 'd4'],
            ['b1', 'c3'],
          ],
        },
        {
          san: 'd5',
          lead: {
            en: 'White’s knight cannot come to c3. Which blow in the centre becomes possible at once?',
            ru: 'Белый конь не может выйти на c3. Какой удар в центре поэтому возможен сразу?',
            kk: 'Ақ ат c3 шаршысына шыға алмайды. Сондықтан орталыққа қай соққыны бірден беруге болады?',
          },
          text: {
            en: 'You hit e4 before White gets d4 in. The queen may take back here without fear. Wait with e6, and White would build the broad centre in peace.',
            ru: 'Вы бьёте на e4 раньше, чем белые пойдут d4. И ферзём здесь можно брать без страха. Начните с e6 — и белые спокойно построят широкий центр.',
            kk: 'Ақтар d4 жүргенше e4 сарбазына соғасыз. Мұнда уәзірмен қайтарып алуға қорықпаңыз. e6 жүрісінен бастасаңыз, ақтар кең орталықты алаңсыз құрар еді.',
          },
          arrows: [
            ['d5', 'e4'],
            ['d8', 'd5'],
          ],
          also: [
            {
              san: 'Nf6',
              text: {
                en: 'The other main answer: the knight attacks e4, and after e5 it goes to d5. Good, but you have to know more of it by heart.',
                ru: 'Второй главный ответ: конь нападает на e4, а после e5 идёт на d5. Хорошо, но помнить надо больше.',
                kk: 'Екінші басты жауап: ат e4 сарбазына шабуыл жасап, e5 жүрісінен кейін d5 шаршысына барады. Жақсы, бірақ көбірек жаттау керек.',
              },
            },
            {
              san: 'e6',
              text: {
                en: 'In keeping with the rule, and playable: after d4 and d5 White pushes to e5, and you have a French Defence on the board. If you know that, go for it.',
                ru: 'По правилу и вполне годится: после d4 и d5 белые пройдут на e5, и на доске французская защита. Если она вам знакома — пожалуйста.',
                kk: 'Ережеге сай, әбден болады: d4 пен d5 жүрісінен кейін ақтар e5 шаршысына өтеді, тақтада француз қорғанысы пайда болады. Оны білсеңіз, ойнай беріңіз.',
              },
            },
          ],
        },
        {
          san: 'exd5',
          text: {
            en: 'White takes and waits for your queen. In other openings she would now be chased by Nc3.',
            ru: 'Белые берут и ждут вашего ферзя. В других дебютах его сейчас погнал бы Кc3.',
            kk: 'Ақтар алып, уәзіріңізді күтеді. Басқа дебюттерде оны қазір Кc3 қуар еді.',
          },
          squares: ['d5', 'e4'],
        },
        {
          san: 'Qxd5',
          lead: {
            en: 'Take back. Nobody can attack the piece you need for it.',
            ru: 'Берите назад. На фигуру, которая для этого нужна, никто не нападёт.',
            kk: 'Қайтарып алыңыз. Оған керек тасқа ешкім шабуыл жасай алмайды.',
          },
          text: {
            en: 'The queen stands in the middle and cannot be driven off: c4 would leave a hole on d4, and the knight has no c3. From d5 she looks at g2 and holds d4 back.',
            ru: 'Ферзь стоит в центре, и прогнать его нечем: ход c4 оставил бы дыру на d4, а коню закрыто c3. С d5 он смотрит на g2 и сдерживает d4.',
            kk: 'Уәзір орталықта тұр, оны қуатын ештеңе жоқ: c4 жүрсе, d4 шаршысында тесік қалады, ал атқа c3 жабық. d5 шаршысынан ол g2 сарбазына қарап, d4 жүрісін тежейді.',
          },
          arrows: [
            ['d5', 'g2'],
            ['d5', 'd4'],
          ],
        },
        {
          san: 'd4',
          text: {
            en: 'White has the pawn on d4 now, supported by c3. But the pawn on e4 is gone: half of the big centre has disappeared.',
            ru: 'Пешка белых теперь на d4, её держит c3. Но e4 больше нет: половина большого центра исчезла.',
            kk: 'Ақ сарбаз енді d4 шаршысында, оны c3 ұстап тұр. Бірақ e4 жоқ: үлкен орталықтың жартысы жоғалды.',
          },
          arrows: [
            ['d4', 'c5'],
            ['c3', 'd4'],
          ],
        },
        {
          san: 'Nc6',
          lead: {
            en: 'Another piece against d4, please.',
            ru: 'Против d4 нужна ещё одна фигура.',
            kk: 'd4 сарбазына қарсы тағы бір тас керек.',
          },
          text: {
            en: 'Pawn, queen and knight all look at d4. White has to defend it with every move now. If White takes on c5, your queen takes back or exchanges herself on d1.',
            ru: 'На d4 смотрят пешка, ферзь и конь. Белым каждым ходом надо её защищать. Если они возьмут на c5, ферзь возьмёт в ответ или разменяется на d1.',
            kk: 'd4 сарбазына сарбаз, уәзір, ат үшеуі қарап тұр. Ақтар оны әр жүрісте қорғауға мәжбүр. c5 сарбазын алса, уәзір қайтарып алады не d1 шаршысында айырбасталады.',
          },
          arrows: [
            ['c6', 'd4'],
            ['c5', 'd4'],
            ['d5', 'd4'],
          ],
          also: [
            {
              san: 'Nf6',
              text: {
                en: 'A good square for the other knight. The one on c6 puts the question to d4 a move earlier.',
                ru: 'Хорошее поле для другого коня. Но конь c6 спрашивает о d4 на ход раньше.',
                kk: 'Екінші атқа жақсы шаршы. Бірақ c6 шаршысындағы ат d4 сарбазына бір жүріс бұрын қысым жасайды.',
              },
            },
            {
              san: 'cxd4',
              text: {
                en: 'At once is fine: White takes back with the pawn, and then the knight on b1 has c3 again. That is why we wait a little with this exchange.',
                ru: 'Можно сразу. Но белые возьмут пешкой, и коню b1 снова откроется c3. Поэтому с этим разменом мы чуть подождём.',
                kk: 'Бірден де болады. Бірақ ақтар сарбазбен қайтарады, сонда b1 шаршысындағы атқа c3 қайта ашылады. Сондықтан бұл айырбасты сәл күттіреміз.',
              },
            },
          ],
        },
        {
          san: 'Nf3',
          text: {
            en: 'The most natural defender. Now d4 is held by the pawn, the knight and the queen behind.',
            ru: 'Самый естественный защитник. Теперь d4 держат пешка, конь и ферзь за ними.',
            kk: 'Ең табиғи қорғаушы. Енді d4 сарбазын сарбаз, ат және олардың артындағы уәзір ұстап тұр.',
          },
          arrows: [
            ['f3', 'd4'],
            ['f3', 'e5'],
          ],
        },
        {
          san: 'Bg4',
          lead: {
            en: 'One of the defenders of d4 can be tied down, by the piece that would otherwise be shut in later.',
            ru: 'Одного из защитников d4 можно связать — фигурой, которую потом закроет пешка e6.',
            kk: 'd4 қорғаушыларының бірін байлауға болады: кейін e6 сарбазы жабатын таспен.',
          },
          text: {
            en: 'The bishop leaves before e6 and pins the knight. In your usual set-up it has to wait for a long time; here it is the first one out.',
            ru: 'Слон выходит раньше хода e6 и связывает коня. В обычной расстановке он долго ждёт, а здесь выходит первым.',
            kk: 'Піл e6 жүрісінен бұрын шығып, атты байлады. Әдеттегі орналасуда ол ұзақ күтеді, ал мұнда алдымен шығады.',
          },
          arrows: [
            ['g4', 'f3'],
            ['f3', 'd4'],
          ],
          also: [
            {
              san: 'Nf6',
              text: {
                en: 'Solid. Only remember to get the bishop out before the pawn moves to e6. White may take that chance away with h3.',
                ru: 'Надёжно. Только не забудьте вывести слона до хода e6: белые могут помешать этому ходом h3.',
                kk: 'Сенімді. Тек e6 жүрмес бұрын пілді шығаруды ұмытпаңыз: ақтар оған h3 арқылы кедергі жасауы мүмкін.',
              },
            },
          ],
        },
        {
          san: 'Be2',
          text: {
            en: 'White breaks the pin in the simplest way. The knight on f3 is free again, but d4 has three attackers.',
            ru: 'Белые самым простым ходом сняли связку. Конь f3 снова свободен, но у d4 трое нападающих.',
            kk: 'Ақтар байламды ең қарапайым жүріспен шешті. f3 шаршысындағы ат қайта босады, бірақ d4 сарбазына үш шабуылшы бар.',
          },
          arrows: [
            ['e2', 'f3'],
            ['e1', 'g1'],
          ],
        },
        {
          san: 'cxd4',
          lead: {
            en: 'Now make the exchange that leaves White with a pawn that no other pawn can protect.',
            ru: 'Теперь сделайте размен, после которого останется пешка, не защищённая другими.',
            kk: 'Енді басқа сарбаздар қорғай алмайтын сарбаз қалдыратын айырбасты жасаңыз.',
          },
          text: {
            en: 'White takes back with a pawn, and it will stand on d4 all alone. It needs pieces to guard it, and pieces that guard do not attack.',
            ru: 'Белые возьмут пешкой, и она останется на d4 в одиночестве. Стеречь её придётся фигурам, а кто стережёт, тот не нападает.',
            kk: 'Ақтар сарбазбен қайтарады, ол d4 шаршысында жалғыз қалады. Оны тастар күзетуі керек, ал күзеткен тас шабуылдай алмайды.',
          },
          arrows: [['c3', 'd4']],
          squares: ['d4'],
          also: [
            {
              san: 'e6',
              text: {
                en: 'Useful and calm: d5 has support, and the bishop on f8 can come out. The exchange may follow later.',
                ru: 'Полезно и спокойно: d5 под опорой, слон f8 может выйти. А размен успеется.',
                kk: 'Пайдалы әрі тыныш: d5 шаршысына тірек бар, f8 пілі шыға алады. Айырбас кейін де болады.',
              },
            },
          ],
          wrong: [
            {
              san: 'Bxf3',
              text: {
                en: 'The bishop takes back and hits your queen on d5 and, behind her, b7. You have helped White to develop with a gain of time.',
                ru: 'Слон возьмёт и ударит по ферзю d5, а за ним по b7. Вы сами помогли белым развиться с темпом.',
                kk: 'Піл қайтарып алып, d5 уәзіріне, артындағы b7 сарбазына соғады. Ақтарға тасын уақыт ұтып шығаруға өзіңіз көмектестіңіз.',
              },
            },
          ],
        },
        {
          san: 'cxd4',
          text: {
            en: 'As planned, the pawn on d4 stands alone. The price: the square c3 is free for the knight now, and your queen will have to move.',
            ru: 'Как и задумано, пешка d4 одна. Цена: поле c3 освободилось для коня, и ферзю скоро уходить.',
            kk: 'Ойлағандай, d4 сарбазы жалғыз. Құны: c3 шаршысы атқа босады, уәзір жақында кетуі керек.',
          },
          arrows: [['b1', 'c3']],
          squares: ['d4'],
        },
        {
          san: 'e6',
          lead: {
            en: 'Nobody is left behind the door now. Give the square in front of the lonely pawn a firm hold.',
            ru: 'За дверью больше никого. Укрепите поле перед одинокой пешкой.',
            kk: 'Есік артында енді ешкім жоқ. Жалғыз сарбаздың алдындағы шаршыны бекітіңіз.',
          },
          text: {
            en: 'Whoever holds the square in front of a lonely pawn holds the pawn itself. e6 guards d5, and the bishop from f8 comes to b4 or e7.',
            ru: 'Кто владеет полем перед одинокой пешкой, тот владеет и ею самой. Пешка e6 держит d5, а слон f8 выйдет на b4 или e7.',
            kk: 'Жалғыз сарбаздың алдындағы шаршы кімдікі болса, сарбаз да соныкі. e6 сарбазы d5 шаршысын ұстайды, f8 пілі b4 не e7 шаршысына шығады.',
          },
          arrows: [
            ['e6', 'd5'],
            ['f8', 'b4'],
          ],
          squares: ['d5'],
          also: [
            {
              san: 'Nf6',
              text: {
                en: 'Also good, and the two moves may change places. The pawn move now makes sure that the queen has support when the knight attacks her.',
                ru: 'Тоже хорошо, ходы можно переставить. Но с пешкой на e6 у ферзя есть опора, когда на него нападёт конь.',
                kk: 'Бұл да жақсы, жүрістердің орнын ауыстыруға болады. Бірақ e6 сарбазы тұрса, ат шабуылдағанда уәзірдің тірегі болады.',
              },
            },
          ],
          wrong: [
            {
              san: 'e5',
              text: {
                en: 'You want to attack the pawn, but the knight comes to c3 and hits your queen first. When she has moved, the other white knight takes on e5.',
                ru: 'Вы хотите напасть на пешку, но сначала конь выйдет на c3 и нападёт на ферзя. Тот уйдёт, и второй белый конь возьмёт на e5.',
                kk: 'Сарбазға шабуылдағыңыз келеді, бірақ алдымен ат c3 шаршысына шығып, уәзірге шабуыл жасайды. Уәзір кеткен соң екінші ақ ат e5 сарбазын алады.',
              },
            },
          ],
        },
        {
          san: 'Nc3',
          text: {
            en: 'The knight has got its square back and attacks the queen. She has had her time in the middle.',
            ru: 'Конь получил своё поле и напал на ферзя. В центре тот уже своё отстоял.',
            kk: 'Ат өз шаршысын қайтарып алып, уәзірге шабуыл жасады. Ол орталықта жеткілікті тұрды.',
          },
          arrows: [
            ['c3', 'd5'],
            ['c3', 'b5'],
          ],
        },
        {
          san: 'Qa5',
          lead: {
            en: 'Your queen must move. Where can she help the bishop from f8 against the knight on c3?',
            ru: 'Ферзю пора уходить. Откуда он поможет слону f8 против коня c3?',
            kk: 'Уәзір кетуі керек. Ол f8 піліне c3 шаршысындағы атқа қарсы қай жерден көмектеседі?',
          },
          text: {
            en: 'From a5 she looks at c3, and with a bishop on b4 the knight will be pinned. Go back to d8, and White would have the whole centre for the pieces.',
            ru: 'С a5 он смотрит на c3, а со слоном на b4 конь окажется связан. Уйдёте на d8 — и в центре хозяевами станут белые фигуры.',
            kk: 'a5 шаршысынан ол c3 шаршысына қарайды, b4 шаршысына піл шықса, ат байланады. d8 шаршысына кетсеңіз, орталықты ақ тастар билейді.',
          },
          arrows: [
            ['a5', 'c3'],
            ['f8', 'b4'],
          ],
          also: [
            {
              san: 'Qd6',
              text: {
                en: 'She guards d5 and looks at the kingside. But White may push to d5 at once, and a knight can hit her from b5 or e4. On a5 she is out of reach.',
                ru: 'Ферзь держит d5 и смотрит на королевский фланг. Но белые могут сразу двинуть d5, а конь — напасть с b5 или e4. На a5 ферзя не достать.',
                kk: 'Уәзір d5 шаршысын ұстап, патша қанатына қарайды. Бірақ ақтар бірден d5 жүруі мүмкін, ат та b5 не e4 шаршысынан шабуылдай алады. a5 шаршысында оған жету қиын.',
              },
            },
          ],
        },
        {
          san: 'O-O',
          text: {
            en: 'White castles. The dream is the push d4–d5: it would open the whole centre while your king is still at home.',
            ru: 'Белые рокировались. Их мечта — ход d4–d5: он вскрыл бы центр, пока ваш король дома.',
            kk: 'Ақтар рокировка жасады. Олардың арманы — d4–d5: патшаңыз үйінде тұрғанда орталықты түгел ашар еді.',
          },
          arrows: [['d4', 'd5']],
          squares: ['g1'],
        },
        {
          san: 'Nf6',
          lead: {
            en: 'White would like to push the lonely pawn. Put one more guard on the square in front of it.',
            ru: 'Белые хотят двинуть одинокую пешку. Поставьте ещё одного сторожа на поле перед ней.',
            kk: 'Ақтар жалғыз сарбазын жылжытқысы келеді. Оның алдындағы шаршыға тағы бір күзетші қойыңыз.',
          },
          text: {
            en: 'The knight controls d5, and the pawn on d4 stays where it is. One move of the bishop from f8 now, and you castle.',
            ru: 'Конь держит d5, и пешка d4 останется на месте. Ещё ход слоном f8 — и рокировка.',
            kk: 'Ат d5 шаршысын бақылайды, d4 сарбазы орнында қалады. f8 пілінің бір жүрісі, содан кейін рокировка.',
          },
          arrows: [
            ['f6', 'd5'],
            ['f6', 'e4'],
          ],
        },
      ],
      end: {
        text: {
          en: 'A calm position with one clear target, d4. Bishop to e7 or b4, castle, a rook to d8 and a knight to d5, right in front of the pawn. Exchange light pieces when you can: with fewer attackers on the board the lonely pawn turns from White’s pride into White’s worry.',
          ru: 'Спокойная позиция с одной ясной целью — d4. Слон на e7 или b4, рокировка, ладья на d8, конь на d5, прямо перед пешкой. По возможности меняйте лёгкие фигуры: чем их меньше, тем вернее одинокая пешка из гордости белых превращается в заботу.',
          kk: 'Бір айқын нысанасы бар тыныш позиция: d4. Піл e7 не b4 шаршысына, рокировка, тура d8, ат d5 шаршысына, сарбаздың дәл алдына. Мүмкін болса, жеңіл тастарды айырбастаңыз: олар азайған сайын жалғыз сарбаз ақтардың мақтанышынан уайымына айналады.',
        },
        arrows: [
          ['f8', 'e7'],
          ['e8', 'g8'],
          ['a8', 'd8'],
          ['f6', 'd5'],
        ],
      },
    },
  ],
};
