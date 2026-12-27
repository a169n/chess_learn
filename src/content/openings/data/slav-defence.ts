import type { Opening } from '../schema';

// The Slav Defence for Black.
//
// The pawn on c6 supports d5 and leaves the bishop on c8 free: that bishop is the thread through
// all lines. It goes to f5 when White has spent a move that keeps the queen from b7 (a4, e3) or
// when the knight can guard b7 by its answer. In two lines the pawn on c4 is taken and kept.
export const opening: Opening = {
  id: 'slav-defence',
  summary: {
    en: 'As solid as a wall, and the bishop from c8 is not shut in. Few traps to fear.',
    ru: 'Прочно, как стена, и слон c8 не заперт. Ловушек, которых стоит бояться, мало.',
    kk: 'Қабырғадай берік, c8 пілі де қамалмайды. Қорқатын тұзақ аз.',
  },
  idea: [
    {
      text: {
        en: 'The pawn on c6 holds d5, and the diagonal of the bishop on c8 stays open. That is the whole difference from e6, where this bishop has to wait for ten moves.',
        ru: 'Пешка c6 держит d5, а диагональ слона c8 остаётся открытой. В этом вся разница с ходом e6, после которого слон ждёт своей очереди ходов десять.',
        kk: 'c6 сарбазы d5 сарбазын қорғайды, ал c8 пілінің диагоналі ашық қалады. e6 жүрісінен бар айырмасы осы: онда бұл піл он шақты жүріс күтеді.',
      },
      arrows: [
        ['c6', 'd5'],
        ['c8', 'f5'],
      ],
    },
    {
      text: {
        en: 'There is a second threat in this move: you may take on c4 and protect the pawn with b5. White has to spend time on that, usually with a4.',
        ru: 'В этом ходе есть и вторая угроза: взять на c4 и защитить пешку ходом b5. Белым приходится тратить на это время, обычно ходом a4.',
        kk: 'Бұл жүрістің екінші қаупі бар: c4 сарбазын алып, оны b5 жүрісімен қорғау. Ақтар бұған уақыт жұмсауға мәжбүр, әдетте a4 жүреді.',
      },
      arrows: [
        ['d5', 'c4'],
        ['b7', 'b5'],
      ],
    },
    {
      text: {
        en: 'Your weak spot is b7. Once the bishop has left c8, a white queen on b3 attacks that pawn. So the bishop goes out when you have an answer ready, not before.',
        ru: 'Ваше слабое место — b7. Как только слон ушёл с c8, белый ферзь с b3 нападает на эту пешку. Поэтому слон выходит, когда ответ готов, и не раньше.',
        kk: 'Әлсіз жеріңіз — b7. Піл c8 шаршысынан кетсе, ақ уәзір b3 шаршысынан сол сарбазға шабуыл жасайды. Сондықтан піл жауабыңыз дайын болғанда ғана шығады.',
      },
      arrows: [
        ['d1', 'b3'],
        ['b3', 'b7'],
      ],
      squares: ['b7'],
    },
  ],
  plans: {
    white: {
      at: { line: 'main', move: '8. O-O' },
      text: {
        en: 'White dreams of e4: that would shut your bishop out and win space. The queen goes to e2 and a rook to d1 for it. The hole on b4 is the price White paid for a4.',
        ru: 'Белые мечтают о ходе e4: он прогонит вашего слона и захватит место. Для этого ферзь идёт на e2, ладья на d1. А слабое поле b4 — цена, которую они заплатили за a4.',
        kk: 'Ақтар e4 жүрісін армандайды: ол піліңізді қуып, орын алады. Ол үшін уәзір e2, тура d1 шаршысына барады. Ал b4 шаршысының әлсіздігі — a4 жүрісінің құны.',
      },
      arrows: [
        ['e3', 'e4'],
        ['d1', 'e2'],
      ],
      squares: ['b4'],
    },
    black: {
      at: { line: 'main', move: '8. O-O' },
      text: {
        en: 'Hold e4 with knight and bishop, castle, and bring the other knight to d7. Then a pawn hits d4: c5 or e5. With the bishop outside your pawns, nothing of yours is in the way of anything else.',
        ru: 'Держите e4 конём и слоном, рокируйтесь и ставьте второго коня на d7. Потом пешка бьёт на d4: c5 или e5. Слон стоит снаружи, и фигуры друг другу не мешают.',
        kk: 'e4 шаршысын ат пен пілмен ұстап, рокировка жасаңыз да, екінші атты d7 шаршысына қойыңыз. Сосын сарбаз d4 сарбазына соққы береді: c5 не e5. Піл сыртта, тастарыңыз бір-біріне кедергі жасамайды.',
      },
      arrows: [
        ['f5', 'e4'],
        ['b8', 'd7'],
        ['c6', 'c5'],
        ['e6', 'e5'],
      ],
    },
  },
  lines: [
    {
      id: 'main',
      kind: 'main',
      title: {
        en: 'White gets the pawn back: 5. a4',
        ru: 'Белые отыгрывают пешку: 5. a4',
        kk: 'Ақтар сарбазын қайтарады: 5. a4',
      },
      about: {
        en: 'You take on c4, White stops b5 with a4 and collects the pawn. In that time your bishop comes to f5 and the other one to b4. Everything of yours stands well, and you have learned most of the Slav.',
        ru: 'Вы берёте на c4, белые мешают ходу b5 своим a4 и забирают пешку. За это время ваш слон выходит на f5, а второй — на b4. Все фигуры стоят хорошо, и главное в славянской защите вы уже знаете.',
        kk: 'Сіз c4 сарбазын аласыз, ақтар a4 жүрісімен b5 жүрісіне жол бермей, сарбазын қайтарады. Осы уақытта бір піліңіз f5, екіншісі b4 шаршысына шығады. Барлық тасыңыз жақсы тұрады, Славян қорғанысының негізгісін біліп алдыңыз.',
      },
      moves: [
        {
          san: 'd4',
          text: {
            en: 'White puts a guarded pawn in the centre. The next wish is another one on c4 or e4.',
            ru: 'Белые ставят в центр защищённую пешку. Следующее желание — ещё одна, на c4 или e4.',
            kk: 'Ақтар орталыққа қорғалған сарбаз қойды. Келесі тілегі — c4 не e4 шаршысында тағы біреуі.',
          },
          arrows: [
            ['c2', 'c4'],
            ['e2', 'e4'],
          ],
        },
        {
          san: 'd5',
          lead: {
            en: 'Take your own share of the centre before White takes it all.',
            ru: 'Возьмите свою долю центра, пока белые не забрали всё.',
            kk: 'Ақтар бәрін алып қоймай тұрғанда, орталықтан өз үлесіңізді алыңыз.',
          },
          text: {
            en: 'Your pawn stops e4 and stays there for the whole opening. The c-pawn will soon be its bodyguard.',
            ru: 'Ваша пешка не пускает белых на e4 и простоит здесь весь дебют. Скоро её телохранителем станет пешка c.',
            kk: 'Сарбазыңыз e4 шаршысына жол бермейді, бүкіл дебют бойы осында тұрады. Жақында c сарбазы оның күзетшісі болады.',
          },
          arrows: [['d5', 'e4']],
          also: [
            {
              san: 'Nf6',
              text: {
                en: 'It stops e4 as well, and d5 can follow. With the pawn first you know which opening you will get.',
                ru: 'Тоже мешает e4, а d5 можно сыграть потом. Но если начать с пешки, вы точно знаете, какой будет дебют.',
                kk: 'Бұл да e4 жүрісіне кедергі, d5 кейін де болады. Бірақ сарбаздан бастасаңыз, қандай дебют шығатынын анық білесіз.',
              },
            },
            {
              san: 'c6',
              text: {
                en: 'You can begin like this too. After 2. e4, though, it is a Caro-Kann and not a Slav.',
                ru: 'Можно начать и с этого хода. Только после 2. e4 это уже Каро — Канн, а не славянская.',
                kk: 'Осы жүрістен бастауға да болады. Бірақ 2. e4 жүрісінен кейін бұл Славян емес, Каро — Канн қорғанысы болады.',
              },
            },
          ],
        },
        {
          san: 'c4',
          text: {
            en: 'The Queen’s Gambit: White attacks d5 and offers the c-pawn. If d5 disappears, e4 comes.',
            ru: 'Ферзевый гамбит: белые бьют на d5 и предлагают пешку c. Исчезнет d5 — последует e4.',
            kk: 'Уәзір гамбиті: ақтар d5 сарбазына шабуыл жасап, c сарбазын ұсынды. d5 жоғалса, e4 жүреді.',
          },
          arrows: [
            ['c4', 'd5'],
            ['e2', 'e4'],
          ],
        },
        {
          san: 'c6',
          lead: {
            en: 'Support d5 with a pawn, but keep the door of your bishop on c8 open.',
            ru: 'Подоприте d5 пешкой, но не закрывайте дверь слону c8.',
            kk: 'd5 сарбазын сарбазбен қолдаңыз, бірақ c8 пілінің есігін жаппаңыз.',
          },
          text: {
            en: 'The Slav Defence. If White takes, a pawn takes back, and the bishop on c8 looks out freely. The price is small: the knight from b8 loses its square c6 and will go to d7.',
            ru: 'Славянская защита. Возьмут на d5 — возьмёт в ответ пешка, а слон c8 смотрит на волю. Цена невелика: конь b8 лишился поля c6 и пойдёт на d7.',
            kk: 'Славян қорғанысы. Ақтар алса, сарбаз қайтарып алады, ал c8 пілінің жолы ашық. Құны аз: b8 шаршысындағы ат c6 шаршысынан айырылды, ол d7 шаршысына барады.',
          },
          arrows: [
            ['c6', 'd5'],
            ['c8', 'f5'],
          ],
          also: [
            {
              san: 'e6',
              text: {
                en: 'The Queen’s Gambit Declined, just as strong. But then the bishop on c8 stays behind its own pawn.',
                ru: 'Отказанный ферзевый гамбит, ничуть не слабее. Но слон c8 останется за своей пешкой.',
                kk: 'Қабылданбаған уәзір гамбиті, одан кем емес. Бірақ c8 пілі өз сарбазының артында қалады.',
              },
            },
            {
              san: 'dxc4',
              text: {
                en: 'White gets the pawn back and more centre with it. In the Slav you take on c4 a little later.',
                ru: 'Белые вернут пешку и получат больше центра. В славянской на c4 берут чуть позже.',
                kk: 'Ақтар сарбазды қайтарып, орталықтан көбірек орын алады. Славян қорғанысында c4 сәл кейінірек алынады.',
              },
            },
          ],
          wrong: [
            {
              san: 'Nf6',
              text: {
                en: 'White takes on d5, the knight takes back and e4 drives it away. Only a pawn holds this square.',
                ru: 'Белые возьмут на d5, конь возьмёт назад, и ход e4 его прогонит. Это поле удержит только пешка.',
                kk: 'Ақтар d5 сарбазын алады, ат қайтарып алады, e4 жүрісі оны қуады. Бұл шаршыны сарбаз ғана ұстай алады.',
              },
            },
          ],
        },
        {
          san: 'Nf3',
          text: {
            en: 'White develops and leaves c4 without protection for the moment. The knight also keeps you from e5.',
            ru: 'Белые развиваются и пока не защищают c4. Заодно конь мешает вашему ходу e5.',
            kk: 'Ақтар тасын шығарып, c4 сарбазын әзірге қорғаусыз қалдырды. Ат e5 жүрісіңізге де кедергі.',
          },
          arrows: [['f3', 'e5']],
          squares: ['c4'],
        },
        {
          san: 'Nf6',
          lead: {
            en: 'Watch e4 once more, with a piece this time.',
            ru: 'Возьмите e4 под контроль ещё раз, теперь фигурой.',
            kk: 'e4 шаршысын тағы бақылауға алыңыз, бұл жолы таспен.',
          },
          text: {
            en: 'Knight and pawn both watch e4. The bishop waits one more move: on f5 already, it would leave b7 alone when the white queen comes to b3.',
            ru: 'За полем e4 следят конь и пешка. Слон подождёт ещё ход: выйди он на f5 сейчас, пешка b7 осталась бы одна против ферзя с b3.',
            kk: 'e4 шаршысын ат пен сарбаз бақылайды. Піл тағы бір жүріс күтеді: қазір f5 шаршысына шықса, b3 шаршысынан келетін уәзірге қарсы b7 жалғыз қалар еді.',
          },
          arrows: [
            ['f6', 'e4'],
            ['d5', 'e4'],
          ],
          squares: ['b7'],
          also: [
            {
              san: 'e6',
              text: {
                en: 'Solid; it becomes a Semi-Slav. But the bishop on c8 loses its view, and that is what c6 was for.',
                ru: 'Прочно, получится полуславянская. Но слон c8 потеряет обзор, а ради него и был ход c6.',
                kk: 'Берік, жартылай славян қорғанысы шығады. Бірақ c8 пілінің жолы жабылады, ал c6 жүрісі сол үшін еді.',
              },
            },
          ],
        },
        {
          san: 'Nc3',
          text: {
            en: 'The knight attacks d5 and prepares e4. But it does not protect c4, and that is your chance.',
            ru: 'Конь бьёт на d5 и готовит e4. Но пешку c4 он не защитил.',
            kk: 'Ат d5 сарбазына шабуыл жасап, e4 жүрісін дайындайды. Бірақ c4 сарбазын қорғаған жоқ.',
          },
          arrows: [
            ['c3', 'd5'],
            ['c3', 'e4'],
          ],
          squares: ['c4'],
        },
        {
          san: 'dxc4',
          lead: {
            en: 'White’s c-pawn has no guard. What could you do to keep it once it is yours?',
            ru: 'Пешка c у белых без защиты. А если взять её, чем её потом удержать?',
            kk: 'Ақтардың c сарбазы қорғаусыз. Оны алсаңыз, кейін немен ұстайсыз?',
          },
          text: {
            en: 'The threat is b5, and then the pawn stays with you. White has to do something about it, and that is the time your bishop needs to get out.',
            ru: 'Грозит b5, и тогда пешка останется у вас. Белым приходится этому мешать, а ваш слон тем временем выйдет.',
            kk: 'Қаупі — b5, сонда сарбаз сізде қалады. Ақтар оған кедергі жасауға мәжбүр, ал сол уақытта піліңіз шығып үлгереді.',
          },
          arrows: [
            ['b7', 'b5'],
            ['b5', 'c4'],
          ],
          also: [
            {
              san: 'e6',
              text: {
                en: 'A good solid move, but the bishop on c8 is shut in then. Taking on c4 opens another way for it.',
                ru: 'Хороший прочный ход, но слон c8 окажется взаперти. А взятие на c4 даёт ему выйти.',
                kk: 'Жақсы, берік жүріс, бірақ c8 пілі қамалады. Ал c4 сарбазын алу оған шығуға мүмкіндік береді.',
              },
            },
            {
              san: 'a6',
              text: {
                en: 'A modern waiting move: b5 comes next. Good, though the plan of this line is easier to understand.',
                ru: 'Современный выжидательный ход: дальше b5. Хорошо, но план этого варианта понятнее.',
                kk: 'Қазіргі заманғы күту жүрісі: келесісі b5. Жақсы, бірақ бұл нұсқаның жоспары түсініктірек.',
              },
            },
            {
              san: 'Bf5',
              text: {
                en: 'It can be played, but White takes on d5 and goes Qb3, against b7 and d5 at once, and you have to know your way. Taking on c4 first is easier.',
                ru: 'Так можно, но белые возьмут на d5 и сыграют Фb3 — сразу против b7 и d5, и надо точно знать, что делать. Сначала взять на c4 проще.',
                kk: 'Болады, бірақ ақтар d5 сарбазын алып, Фb3 жүреді: b7 мен d5 бірден шабуыл астында, жауабын дәл білу керек. Алдымен c4 сарбазын алу оңайырақ.',
              },
            },
          ],
        },
        {
          san: 'a4',
          text: {
            en: 'White prevents b5 and will take the pawn back in peace. But a pawn that goes to a4 can never guard b4 again.',
            ru: 'Белые не дают сыграть b5 и спокойно вернут пешку. Но пешка, ушедшая на a4, никогда уже не защитит поле b4.',
            kk: 'Ақтар b5 жүрісіне жол бермейді, сарбазын алаңсыз қайтарады. Бірақ a4 шаршысына кеткен сарбаз b4 шаршысын енді ешқашан қорғай алмайды.',
          },
          arrows: [['a4', 'b5']],
          squares: ['b4'],
        },
        {
          san: 'Bf5',
          lead: {
            en: 'The pawn will go anyway. Use the moment for the piece you have kept free.',
            ru: 'Пешку всё равно вернут. Используйте момент для фигуры, которую вы берегли.',
            kk: 'Сарбазды бәрібір қайтарады. Осы сәтті сақтап келген тасыңызға пайдаланыңыз.',
          },
          text: {
            en: 'This is what c6 was for: the bishop stands outside and holds e4 together with the knight. And the white queen has no time for b7 yet: your pawn on c4 even covers b3.',
            ru: 'Ради этого и был ход c6: слон снаружи и вместе с конём держит e4. А белому ферзю сейчас не до b7: поле b3 держит ваша же пешка c4.',
            kk: 'c6 жүрісі осы үшін еді: піл сыртта, атпен бірге e4 шаршысын ұстайды. Ал ақ уәзір әзірге b7 сарбазына жете алмайды: b3 шаршысын c4 сарбазыңыз бақылап тұр.',
          },
          arrows: [
            ['f5', 'e4'],
            ['f6', 'e4'],
            ['c4', 'b3'],
          ],
          also: [
            {
              san: 'e6',
              text: {
                en: 'Sound, only the bishop on c8 then stays inside. Here it is allowed out for once.',
                ru: 'Надёжно, но слон c8 останется внутри. А здесь его наконец можно выпустить.',
                kk: 'Сенімді, бірақ c8 пілі іште қалады. Ал мұнда оны ақыры шығаруға болады.',
              },
            },
            {
              san: 'Bg4',
              text: {
                en: 'A lively alternative: the bishop goes after the knight on f3. From f5 it keeps e4 closed.',
                ru: 'Живая альтернатива: слон берётся за коня f3. А с f5 он не пускает белых на e4.',
                kk: 'Белсенді балама: піл f3 шаршысындағы атқа шабуыл жасайды. Ал f5 шаршысынан ол e4 шаршысын жауып тұрады.',
              },
            },
          ],
          wrong: [
            {
              san: 'b5',
              text: {
                en: 'White’s last move was made against this: a4 takes b5, your pawn takes, and the knight from c3 takes for free.',
                ru: 'Против этого и был последний ход белых: пешка a4 возьмёт на b5, вы ответите, и конь c3 заберёт пешку даром.',
                kk: 'Ақтардың соңғы жүрісі дәл осыған қарсы: a4 сарбазы b5 шаршысында алады, сіз қайтарасыз, ал c3 шаршысындағы ат сарбазды тегін алады.',
              },
            },
          ],
        },
        {
          san: 'e3',
          text: {
            en: 'White opens the bishop’s way to c4 and gives up e4 for now. The bishop on c1 is shut in by this pawn: now White has the problem you avoided.',
            ru: 'Белые открывают слону дорогу на c4 и пока отказываются от e4. Зато слон c1 заперт этой пешкой: теперь ваша старая беда — у белых.',
            kk: 'Ақтар піліне c4 шаршысына жол ашып, e4 жүрісінен әзірге бас тартты. Есесіне c1 пілі осы сарбаздың артында қамалды: сіз қашқан мәселе енді ақтарда.',
          },
          arrows: [['f1', 'c4']],
          squares: ['c1'],
        },
        {
          san: 'e6',
          lead: {
            en: 'Your first bishop is out. Now let the second one follow.',
            ru: 'Первый слон вышел. Теперь очередь второго.',
            kk: 'Бірінші піл шықты. Енді екіншісінің кезегі.',
          },
          text: {
            en: 'Now this pawn move shuts nobody in. It protects d5 and f5, and the bishop from f8 has b4 in view, the hole White left with a4.',
            ru: 'Теперь этот ход никого не запирает. Пешка держит d5 и f5, а слон f8 уже видит b4 — слабость, оставшуюся после a4.',
            kk: 'Енді бұл жүріс ешкімді қамамайды. Сарбаз d5 пен f5 шаршыларын ұстайды, ал f8 пілі a4 жүрісінен қалған әлсіз b4 шаршысын көріп тұр.',
          },
          arrows: [
            ['f8', 'b4'],
            ['e6', 'f5'],
          ],
          squares: ['b4'],
          also: [
            {
              san: 'Nbd7',
              text: {
                en: 'Good; the pawn move comes next anyway. This way round your dark-squared bishop gets out sooner.',
                ru: 'Хорошо, а e6 всё равно будет следом. Но так ваш чернопольный слон выйдет позже.',
                kk: 'Жақсы, e6 бәрібір содан кейін болады. Бірақ онда қара шаршылы піліңіз кешірек шығады.',
              },
            },
            {
              san: 'h6',
              text: {
                en: 'A hiding place for the bishop on h7, in case a knight comes to h4. It can wait a little.',
                ru: 'Укрытие для слона на h7, если на h4 придёт конь. Но это может подождать.',
                kk: 'Ат h4 шаршысына келсе, пілге h7 шаршысында баспана. Бірақ бұл күте тұрады.',
              },
            },
          ],
        },
        {
          san: 'Bxc4',
          text: {
            en: 'The pawn is back, and the material is level. The bishop looks at e6, which is well protected.',
            ru: 'Пешка возвращена, материал равен. Слон смотрит на e6, но там всё защищено.',
            kk: 'Сарбаз қайтарылды, материал тең. Піл e6 сарбазына қарайды, бірақ ол жақсы қорғалған.',
          },
          arrows: [['c4', 'e6']],
        },
        {
          san: 'Bb4',
          lead: {
            en: 'A white pawn has left a hole on the queenside. Fill it.',
            ru: 'На ферзевом фланге белая пешка оставила дыру. Займите её.',
            kk: 'Уәзір қанатында ақ сарбаз саңылау қалдырды. Соны толтырыңыз.',
          },
          text: {
            en: 'The a-pawn can no longer chase the bishop from here. And it pins the knight on c3, which White needs for e4.',
            ru: 'Отсюда слона не прогонит ни одна пешка a. К тому же он сковал коня c3, который нужен белым для хода e4.',
            kk: 'Бұл жерден пілді a сарбазы қуа алмайды. Оның үстіне ол ақтарға e4 жүрісі үшін керек c3 шаршысындағы атты байлап тұр.',
          },
          arrows: [
            ['b4', 'c3'],
            ['b4', 'e1'],
          ],
          also: [
            {
              san: 'Nbd7',
              text: {
                en: 'Also good, and the bishop follows. b4 is not going to run away.',
                ru: 'Тоже хорошо, а слон выйдет следом. Поле b4 никуда не денется.',
                kk: 'Бұл да жақсы, піл содан кейін шығады. b4 шаршысы ешқайда кетпейді.',
              },
            },
            {
              san: 'h6',
              text: {
                en: 'Useful for the bishop on f5. First the last light piece out, then small moves.',
                ru: 'Полезно для слона f5. Но сначала выведите второго слона, а мелочи потом.',
                kk: 'f5 піліне пайдалы. Бірақ алдымен екінші пілді шығарыңыз, ұсақ жүрістер кейін.',
              },
            },
          ],
        },
        {
          san: 'O-O',
          text: {
            en: 'White castles and unpins the knight. Next comes the queen to e2 with the threat of e4.',
            ru: 'Белые рокировались и освободили коня от связки. Дальше ферзь пойдёт на e2, и будет грозить e4.',
            kk: 'Ақтар рокировка жасап, атын байламнан босатты. Әрі қарай уәзір e2 шаршысына барып, e4 қаупін төндіреді.',
          },
          arrows: [
            ['d1', 'e2'],
            ['e3', 'e4'],
          ],
        },
        {
          san: 'O-O',
          lead: {
            en: 'White wants to open the centre with e4. Where would you like your king to be then?',
            ru: 'Белые хотят вскрыть центр ходом e4. Где к этому времени должен быть ваш король?',
            kk: 'Ақтар e4 жүрісімен орталықты ашқысы келеді. Ол кезде патшаңыз қайда болғаны дұрыс?',
          },
          text: {
            en: 'All that matters is done after eight moves: both bishops are active, the king is safe. If e4 comes, the bishop goes back to g6 and keeps looking at that pawn.',
            ru: 'За восемь ходов сделано всё главное: оба слона активны, король в безопасности. На e4 слон отойдёт на g6 и продолжит смотреть на эту пешку.',
            kk: 'Сегіз жүрісте негізгінің бәрі жасалды: екі піл де белсенді, патша қауіпсіз. e4 жүрсе, піл g6 шаршысына шегініп, сол сарбазға қарай береді.',
          },
          arrows: [
            ['f5', 'g6'],
            ['f8', 'e8'],
          ],
          also: [
            {
              san: 'Nbd7',
              text: {
                en: 'The knight is needed there. Castling and this move are both coming, in either order.',
                ru: 'Конь там нужен. И он, и рокировка всё равно будут, порядок неважен.',
                kk: 'Ат сонда керек. Ол да, рокировка да бәрібір болады, реті маңызды емес.',
              },
            },
          ],
        },
      ],
      end: {
        text: {
          en: 'Level, and easy to play. Knight to d7, bishop to g6 when e4 comes, queen to e7 or c7. Then hit the centre with c5 or e5. If a white knight jumps to h4 to take your bishop, let it happen on g6 and take back with the h-pawn.',
          ru: 'Позиция равная, играть в ней легко. Коня на d7, слона на g6, когда пойдёт e4, ферзя на e7 или c7. Потом бейте по центру ходом c5 или e5. Если конь прыгнет на h4 за вашим слоном, пусть меняются на g6: возьмёте пешкой h.',
          kk: 'Позиция тең, ойнау жеңіл. Ат d7 шаршысына, e4 жүрсе, піл g6 шаршысына, уәзір e7 не c7 шаршысына барады. Сосын орталыққа c5 не e5 жүрісімен соққы беріңіз. Ат піліңізді алуға h4 шаршысына секірсе, g6 шаршысында айырбастай берсін: h сарбазымен қайтарасыз.',
        },
        arrows: [
          ['b8', 'd7'],
          ['f5', 'g6'],
          ['d8', 'e7'],
          ['c6', 'c5'],
        ],
      },
    },
    {
      id: 'exchange',
      kind: 'line',
      title: {
        en: 'White exchanges on d5',
        ru: 'Белые меняются на d5',
        kk: 'Ақтар d5 шаршысында айырбастайды',
      },
      about: {
        en: 'White takes on d5 at once, and the position is a mirror: same pawns, same squares. Many are bored by it and careless. The only thing to watch is b7 when your bishop has gone to f5.',
        ru: 'Белые сразу берут на d5, и позиция становится зеркальной: те же пешки, те же поля. Многие здесь скучают и играют небрежно. Следить нужно только за b7, когда слон уйдёт на f5.',
        kk: 'Ақтар d5 сарбазын бірден алады, позиция айнадағыдай болады: сарбаздар да, шаршылар да бірдей. Көбі мұнда зерігіп, салақ ойнайды. Піл f5 шаршысына кеткенде b7 сарбазын ғана қадағалаңыз.',
      },
      from: { line: 'main', move: '2... c6' },
      moves: [
        {
          san: 'cxd5',
          text: {
            en: 'White removes the tension and with it the threat to c4. In return your knight gets the square c6 back.',
            ru: 'Белые снимают напряжение, а с ним и угрозу пешке c4. Зато вашему коню вернулось поле c6.',
            kk: 'Ақтар шиеленісті, сонымен бірге c4 сарбазына төнген қауіпті жойды. Есесіне c6 шаршысы атыңызға қайтып келеді.',
          },
          squares: ['d5', 'c6'],
        },
        {
          san: 'cxd5',
          lead: {
            en: 'Take back so that the centre stays the same for both.',
            ru: 'Возьмите назад так, чтобы центр у обоих остался одинаковым.',
            kk: 'Орталық екі жақта бірдей болып қалатындай қайтарып алыңыз.',
          },
          text: {
            en: 'The c-file is open for both sides, and the knight from b8 may now use c6. The bishop on c8 still has its free way.',
            ru: 'Вертикаль c открыта для обоих, а коню b8 снова доступно c6. И слон c8 по-прежнему свободен.',
            kk: 'c тік жолы екі жаққа да ашық, b8 шаршысындағы атқа c6 қайта ашылды. c8 пілінің жолы да бұрынғыша бос.',
          },
          arrows: [
            ['b8', 'c6'],
            ['c8', 'f5'],
          ],
          wrong: [
            {
              san: 'Qxd5',
              text: {
                en: 'The queen comes out too early: Nc3 attacks her, and White gains a move and the centre with e4.',
                ru: 'Ферзь выходит слишком рано: Кc3 нападёт на него, белые выиграют ход и захватят центр ходом e4.',
                kk: 'Уәзір тым ерте шығады: Кc3 оған шабуыл жасайды, ақтар жүріс ұтып, e4 жүрісімен орталықты алады.',
              },
            },
          ],
        },
        {
          san: 'Nc3',
          text: {
            en: 'White attacks d5 and is a move ahead in the mirror. A move is not much, as long as you do not copy everything blindly.',
            ru: 'Белые бьют на d5 и опережают вас в этом зеркале на ход. Это немного, если не повторять всё вслепую.',
            kk: 'Ақтар d5 сарбазына шабуыл жасап, бұл айнада бір жүріс алда. Бәрін көзжұмбай қайталамасаңыз, бұл көп емес.',
          },
          arrows: [['c3', 'd5']],
        },
        {
          san: 'Nf6',
          lead: {
            en: 'd5 is attacked by a knight. Guard it with one of your own.',
            ru: 'На d5 напал конь. Защитите её своим.',
            kk: 'd5 сарбазына ат шабуыл жасады. Оны өз атыңызбен қорғаңыз.',
          },
          text: {
            en: 'The pawn is protected, and e4 is not to be had for White. The bishop still waits: you want to see where the white queen’s bishop goes first.',
            ru: 'Пешка защищена, и ход e4 белым не провести. А слон пока подождёт: посмотрим, куда пойдёт слон c1.',
            kk: 'Сарбаз қорғалды, ақтар e4 жүре алмайды. Піл әзірге күтеді: алдымен c1 пілі қайда баратынын көреміз.',
          },
          arrows: [
            ['f6', 'd5'],
            ['f6', 'e4'],
          ],
          also: [
            {
              san: 'Nc6',
              text: {
                en: 'Both knights come out here. With the king’s knight first d5 has its guard at once.',
                ru: 'Выйдут оба коня. Но если первым пойдёт конь g8, у d5 сразу есть защитник.',
                kk: 'Екі ат та шығады. Бірақ g8 шаршысындағы ат бұрын шықса, d5 сарбазының қорғаушысы бірден болады.',
              },
            },
            {
              san: 'e6',
              text: {
                en: 'Firm, but the bishop on c8 is shut in, and there is no need for that in this structure.',
                ru: 'Крепко, но слон c8 заперт, а здесь в этом нет нужды.',
                kk: 'Берік, бірақ c8 пілі қамалады, ал мұнда оның қажеті жоқ.',
              },
            },
          ],
        },
        {
          san: 'Bf4',
          text: {
            en: 'The bishop goes outside before e3, just as yours is going to do. It looks at b8 and c7.',
            ru: 'Слон выходит до хода e3 — точно так же поступите и вы. Он смотрит на c7 и b8.',
            kk: 'Піл e3 жүрісіне дейін сыртқа шықты, сіз де дәл солай жасайсыз. Ол c7 мен b8 шаршыларына қарайды.',
          },
          arrows: [['f4', 'c7']],
        },
        {
          san: 'Nc6',
          lead: {
            en: 'The exchange gave a knight its best square back. Use it.',
            ru: 'Размен вернул коню лучшее поле. Займите его.',
            kk: 'Айырбас атқа ең жақсы шаршысын қайтарды. Соны алыңыз.',
          },
          text: {
            en: 'The knight attacks d4 and will guard b4, which matters soon. In the other Slav lines a pawn stands here, and the knight has to be content with d7.',
            ru: 'Конь бьёт на d4 и держит b4, и скоро это пригодится. В других вариантах славянской здесь стоит пешка, и коню приходится идти на d7.',
            kk: 'Ат d4 сарбазына шабуыл жасап, b4 шаршысын қорғайды, бұл жақында керек болады. Басқа нұсқаларда мұнда сарбаз тұрады, ат d7 шаршысына баруға мәжбүр.',
          },
          arrows: [
            ['c6', 'd4'],
            ['c6', 'b4'],
          ],
          also: [
            {
              san: 'a6',
              text: {
                en: 'A careful move against Nb5. Playable, but the knight first is more natural.',
                ru: 'Осторожный ход против Кb5. Можно, но естественнее сначала развить коня.',
                kk: 'Кb5 жүрісіне қарсы сақ жүріс. Болады, бірақ алдымен атты шығарған табиғи.',
              },
            },
            {
              san: 'e6',
              text: {
                en: 'Solid; White keeps a small plus because your bishop on c8 has no view. Bring it out first.',
                ru: 'Прочно, но слон c8 ничего не видит. Лучше сначала его вывести.',
                kk: 'Берік, бірақ c8 пілі ештеңе көрмейді. Алдымен оны шығарған жақсы.',
              },
            },
          ],
        },
        {
          san: 'e3',
          text: {
            en: 'White supports d4 and frees the bishop on f1. Now both sides have to decide about their light-squared bishops.',
            ru: 'Белые укрепили d4 и выпускают слона f1. Теперь обоим пора решать, куда поставить белопольных слонов.',
            kk: 'Ақтар d4 сарбазын бекітіп, f1 піліне жол ашты. Енді екі жаққа да ақ шаршылы пілдерін қайда қоюды шешетін уақыт келді.',
          },
          arrows: [['f1', 'd3']],
        },
        {
          san: 'Bf5',
          lead: {
            en: 'Follow White’s good example with your own bishop.',
            ru: 'Последуйте хорошему примеру белых: у вас тоже есть слон.',
            kk: 'Ақтардың жақсы үлгісіне еріңіз: сізде де піл бар.',
          },
          text: {
            en: 'Out before e6 closes the way. The bishop takes d3 from its colleague. Yes, b7 is loose now, but you will have an answer to Qb3.',
            ru: 'Наружу, пока e6 не закрыл дорогу. Слон отнимает у коллеги поле d3. Да, b7 теперь слаба, но на Фb3 у вас найдётся ответ.',
            kk: 'e6 жолды жаппай тұрғанда сыртқа. Піл әріптесінен d3 шаршысын тартып алды. Иә, b7 енді әлсіз, бірақ Фb3 жүрісіне жауабыңыз бар.',
          },
          arrows: [['f5', 'd3']],
          squares: ['b7'],
          also: [
            {
              san: 'e6',
              text: {
                en: 'Safe. The bishop on c8 stays inside, though, and White’s stands outside: the mirror is broken in White’s favour.',
                ru: 'Надёжно. Но слон c8 останется внутри, а белый снаружи: зеркало нарушено в пользу белых.',
                kk: 'Сенімді. Бірақ c8 пілі іште қалады, ал ақтардікі сыртта: айна ақтардың пайдасына бұзылды.',
              },
            },
            {
              san: 'a6',
              text: {
                en: 'Useful against a bishop or knight on b5. The bishop first, while its way is open.',
                ru: 'Полезно против слона или коня на b5. Но сначала слон, пока дорога открыта.',
                kk: 'b5 шаршысындағы пілге не атқа қарсы пайдалы. Бірақ жол ашық тұрғанда алдымен піл.',
              },
            },
          ],
        },
        {
          san: 'Nf3',
          text: {
            en: 'White completes the development of the knights. Now e5 is an outpost for one of them.',
            ru: 'Белые вывели второго коня. Теперь для него присмотрено поле e5.',
            kk: 'Ақтар екінші атын шығарды. Енді ол e5 шаршысын көздейді.',
          },
          arrows: [['f3', 'e5']],
        },
        {
          san: 'e6',
          lead: {
            en: 'Your bishop has got away. Close the centre behind it.',
            ru: 'Ваш слон ушёл. Закройте за ним центр.',
            kk: 'Піліңіз шығып кетті. Артынан орталықты жабыңыз.',
          },
          text: {
            en: 'd5 is protected for good, and the bishop from f8 comes to b4 or d6. Everything is as in White’s camp, only nobody has castled yet.',
            ru: 'Пешка d5 защищена надолго, а слон f8 пойдёт на b4 или d6. Всё как у белых, только никто ещё не рокировался.',
            kk: 'd5 сарбазы ұзаққа қорғалды, f8 пілі b4 не d6 шаршысына барады. Бәрі ақтардағыдай, тек ешкім әлі рокировка жасаған жоқ.',
          },
          arrows: [
            ['f8', 'b4'],
            ['e6', 'd5'],
          ],
          also: [
            {
              san: 'a6',
              text: {
                en: 'It keeps the white pieces from b5. Good, if you do not mind that the king waits a move longer.',
                ru: 'Не пускает белых на b5. Хорошо, если не жаль, что король подождёт лишний ход.',
                kk: 'Ақтарды b5 шаршысына жібермейді. Патшаның бір жүріс артық күтуі өкінішті болмаса, жақсы.',
              },
            },
          ],
        },
        {
          san: 'Qb3',
          text: {
            en: 'There it is, the attack on b7: the bishop is not at home. This is the only real question White can ask in this line.',
            ru: 'Вот и нападение на b7: слона дома нет. Это единственный серьёзный вопрос, который белые могут здесь задать.',
            kk: 'Міне, b7 сарбазына шабуыл: піл үйінде жоқ. Бұл нұсқада ақтар қоя алатын жалғыз салмақты сұрақ осы.',
          },
          arrows: [['b3', 'b7']],
          squares: ['b7'],
        },
        {
          san: 'Bb4',
          lead: {
            en: 'Do not defend b7 with a clumsy move. Put a piece into the queen’s way.',
            ru: 'Не защищайте b7 неуклюжим ходом. Поставьте фигуру ферзю на дороге.',
            kk: 'b7 сарбазын олақ жүріспен қорғамаңыз. Уәзірдің жолына тас қойыңыз.',
          },
          text: {
            en: 'The bishop blocks the b-file, pins the knight and gets you ready to castle: three jobs in one. The knight on c6 protects it.',
            ru: 'Слон перекрыл вертикаль b, связал коня и подготовил рокировку: три дела разом. А защищает его конь c6.',
            kk: 'Піл b тік жолын жауып, атты байлап, рокировканы дайындады: бірден үш іс. Оны c6 шаршысындағы ат қорғайды.',
          },
          arrows: [
            ['b4', 'c3'],
            ['c6', 'b4'],
          ],
          squares: ['b7'],
          wrong: [
            {
              san: 'b6',
              text: {
                en: 'It holds the pawn and leaves holes: White checks on b5 and the knight on c6 has no good defence.',
                ru: 'Пешку спасает, но оставляет дыры: слон встанет на b5, и коню c6 придётся туго.',
                kk: 'Сарбазды құтқарады, бірақ саңылау қалдырады: піл b5 шаршысына тұрады да, c6 шаршысындағы атқа қиын болады.',
              },
            },
          ],
        },
        {
          san: 'Bb5',
          text: {
            en: 'White attacks the guard of your bishop: if the knight on c6 goes, b4 hangs. That is the point of this move.',
            ru: 'Белые напали на защитника вашего слона: не станет коня c6 — повиснет b4. В этом смысл хода.',
            kk: 'Ақтар піліңіздің қорғаушысына шабуыл жасады: c6 шаршысындағы ат кетсе, b4 қорғаусыз қалады. Жүрістің мәні осы.',
          },
          arrows: [
            ['b5', 'c6'],
            ['b3', 'b4'],
          ],
        },
        {
          san: 'O-O',
          lead: {
            en: 'The threat is smaller than it looks, because you can answer it with a check. Finish your own work.',
            ru: 'Угроза меньше, чем кажется: на неё есть ответ с шахом. Закончите своё дело.',
            kk: 'Қауіп көрінгеннен аз: оған шахпен жауап бар. Өз ісіңізді бітіріңіз.',
          },
          text: {
            en: 'If White takes on c6 now, you first take on c3 with check and only then on c6. Nothing is lost, and your king is safe.',
            ru: 'Если белые возьмут на c6, вы сначала возьмёте на c3 с шахом и только потом на c6. Ничего не потеряно, а король в безопасности.',
            kk: 'Ақтар c6 шаршысында алса, алдымен c3 шаршысында шахпен, содан кейін ғана c6 шаршысында аласыз. Ештеңе жоғалмайды, патша қауіпсіз.',
          },
          arrows: [
            ['b4', 'c3'],
            ['b7', 'c6'],
          ],
          squares: ['g8'],
          also: [
            {
              san: 'Bxc3+',
              text: {
                en: 'The simple way: the bishop is exchanged before it can hang. Good; castling keeps one more option.',
                ru: 'Простой путь: слон меняется раньше, чем повиснет. Хорошо, но рокировка оставляет больше выбора.',
                kk: 'Қарапайым жол: піл қорғаусыз қалмай тұрып айырбасталады. Жақсы, бірақ рокировка таңдауды кеңірек қалдырады.',
              },
            },
          ],
        },
      ],
      end: {
        text: {
          en: 'A level game with an open c-file. Put a rook on c8, take on c3 when White castles and jump to e4 with the knight. Whoever gets the c-file first has the easier life, so do not waste time with small pawn moves.',
          ru: 'Равная игра с открытой вертикалью c. Поставьте ладью на c8, разменяйтесь на c3, когда белые рокируются, и прыгайте конём на e4. Легче будет тому, кто первым займёт вертикаль c, поэтому не тратьте время на мелкие ходы пешками.',
          kk: 'c тік жолы ашық, тең ойын. Тураны c8 шаршысына қойып, ақтар рокировка жасаған соң c3 шаршысында айырбастаңыз да, атпен e4 шаршысына секіріңіз. c тік жолын кім бұрын алса, соған жеңіл, сондықтан сарбаздың ұсақ жүрістеріне уақыт жоғалтпаңыз.',
        },
        arrows: [
          ['a8', 'c8'],
          ['b4', 'c3'],
          ['f6', 'e4'],
        ],
      },
    },
    {
      id: 'quiet-e3',
      kind: 'line',
      title: {
        en: 'White plays quietly: 4. e3',
        ru: 'Белые играют тихо: 4. e3',
        kk: 'Ақтар тыныш ойнайды: 4. e3',
      },
      about: {
        en: 'White protects c4 with e3 and shuts in the bishop on c1. That is your cue: your own bishop goes to f5 at once and is exchanged for White’s good one. A calm game in which you have no weak piece.',
        ru: 'Белые защищают c4 ходом e3 и запирают слона c1. Это сигнал для вас: свой слон сразу идёт на f5 и меняется на хорошего белого. Спокойная игра, в которой у вас нет плохих фигур.',
        kk: 'Ақтар c4 сарбазын e3 жүрісімен қорғап, c1 пілін қамап қояды. Бұл — сізге белгі: өз піліңіз бірден f5 шаршысына шығып, ақтардың жақсы піліне айырбасталады. Нашар тасыңыз жоқ тыныш ойын.',
      },
      from: { line: 'main', move: '3... Nf6' },
      moves: [
        {
          san: 'e3',
          text: {
            en: 'White holds c4 and is content with a small set-up. The bishop on c1 disappears behind its pawns for a long time.',
            ru: 'Белые удержали c4 и довольны скромной расстановкой. Слон c1 надолго скрылся за своими пешками.',
            kk: 'Ақтар c4 сарбазын сақтап, қарапайым орналасуға риза. c1 пілі сарбаздарының артына ұзаққа жасырынды.',
          },
          arrows: [
            ['f1', 'c4'],
            ['e3', 'd4'],
          ],
          squares: ['c1'],
        },
        {
          san: 'Bf5',
          lead: {
            en: 'White has just locked up a bishop. Do not make the same mistake.',
            ru: 'Белые только что заперли своего слона. Не повторяйте за ними.',
            kk: 'Ақтар жаңа ғана өз пілін қамап қойды. Оларды қайталамаңыз.',
          },
          text: {
            en: 'Now is the time: with the pawn on e3 White has no quick e4, and an attack on b7 can be met by Qb6 or Qc7. Next e6, and your set-up is complete.',
            ru: 'Самое время: с пешкой на e3 быстрого e4 у белых нет, а на атаку b7 вы ответите Фb6 или Фc7. Дальше e6 — и расстановка готова.',
            kk: 'Нағыз уақыты: сарбаз e3 шаршысында тұрғанда ақтар тез e4 жүре алмайды, ал b7 сарбазына шабуылға Фb6 не Фc7 деп жауап бересіз. Әрі қарай e6, орналасу дайын.',
          },
          arrows: [
            ['f5', 'b1'],
            ['e7', 'e6'],
          ],
          also: [
            {
              san: 'e6',
              text: {
                en: 'Fully playable, but then both sides have a bishop behind bars. You have the chance to be better off.',
                ru: 'Вполне можно, но тогда слон заперт у обоих. А вы можете устроиться лучше.',
                kk: 'Әбден болады, бірақ онда екі жақтың да пілі қамалады. Ал сіз жақсырақ орналаса аласыз.',
              },
            },
            {
              san: 'Bg4',
              text: {
                en: 'The bishop pins the knight. On f5 it cannot be chased so easily by h3 and g4.',
                ru: 'Слон связывает коня. Но на f5 его не так просто прогнать ходом h3.',
                kk: 'Піл атты байлайды. Бірақ f5 шаршысында оны h3 жүрісімен қуу оңай емес.',
              },
            },
            {
              san: 'g6',
              text: {
                en: 'Another sound set-up, with the bishop on g7. We take the open door from c8 first.',
                ru: 'Другая надёжная расстановка, со слоном на g7. Мы сначала пользуемся открытой дорогой с c8.',
                kk: 'g7 шаршысындағы пілі бар басқа сенімді орналасу. Біз алдымен c8 пілінің ашық жолын пайдаланамыз.',
              },
            },
          ],
        },
        {
          san: 'Nc3',
          text: {
            en: 'White develops and looks at e4 again. If the queen goes to b3 instead, the queens meet on b6, and you are fine.',
            ru: 'Белые развиваются и снова посматривают на e4. Если бы вместо этого вышел ферзь на b3, вы бы встретили его своим на b6.',
            kk: 'Ақтар тасын шығарып, e4 шаршысына тағы қарайды. Оның орнына уәзір b3 шаршысына шықса, оны өз уәзіріңізбен b6 шаршысында қарсы алар едіңіз.',
          },
          arrows: [
            ['c3', 'e4'],
            ['d1', 'b3'],
          ],
        },
        {
          san: 'e6',
          lead: {
            en: 'The bishop is outside. Now build the wall behind it.',
            ru: 'Слон снаружи. Теперь стройте за ним стенку.',
            kk: 'Піл сыртта. Енді артынан қабырға тұрғызыңыз.',
          },
          text: {
            en: 'Pawns on c6, d5 and e6 stand like a small fortress, and no bishop is locked inside. That is the dream position of every Slav player.',
            ru: 'Пешки c6, d5 и e6 стоят маленькой крепостью, и ни один слон в ней не заперт. О такой позиции мечтает каждый, кто играет славянскую.',
            kk: 'c6, d5 және e6 сарбаздары кішкентай қамалдай тұр, ішінде бірде-бір піл қамалған жоқ. Славян қорғанысын ойнайтын әркім осындай позицияны армандайды.',
          },
          arrows: [['f8', 'e7']],
          squares: ['c6', 'd5', 'e6'],
          also: [
            {
              san: 'Nbd7',
              text: {
                en: 'The knight goes there anyway. The pawn move first protects the bishop on f5.',
                ru: 'Конь туда и пойдёт. Но сначала пешка — она прикроет слона f5.',
                kk: 'Ат бәрібір сонда барады. Бірақ алдымен сарбаз: ол f5 пілін қорғайды.',
              },
            },
          ],
        },
        {
          san: 'Bd3',
          text: {
            en: 'White offers an exchange of bishops. The good white bishop would go, and the bad one on c1 would stay.',
            ru: 'Белые предлагают размен слонов. Уйдёт хороший белый слон, а плохой, на c1, останется.',
            kk: 'Ақтар піл айырбастауды ұсынды. Ақтардың жақсы пілі кетеді де, c1 шаршысындағы нашары қалады.',
          },
          arrows: [['d3', 'f5']],
          squares: ['c1'],
        },
        {
          san: 'Bxd3',
          lead: {
            en: 'White is about to part with the better of the two bishops. Say yes.',
            ru: 'Белые готовы расстаться с лучшим из двух слонов. Соглашайтесь.',
            kk: 'Ақтар екі пілінің жақсысымен қоштасуға дайын. Келісіңіз.',
          },
          text: {
            en: 'A trade in your favour: White is left with the bishop on c1, which stares at its own pawns, and e4 has lost its best helper.',
            ru: 'Размен в вашу пользу: у белых остался слон c1, который упирается в собственные пешки, а ход e4 потерял лучшего помощника.',
            kk: 'Сізге тиімді айырбас: ақтарда өз сарбаздарына тірелген c1 пілі қалды, ал e4 жүрісі ең жақсы көмекшісінен айырылды.',
          },
          squares: ['c1', 'd3'],
          also: [
            {
              san: 'Bg6',
              text: {
                en: 'You let White do the exchanging and get the h-file for your rook. A good choice, too.',
                ru: 'Пусть меняют белые, а ваша ладья получит вертикаль h. Тоже хороший выбор.',
                kk: 'Айырбасты ақтар жасасын, сонда тураңыз h тік жолын алады. Бұл да жақсы таңдау.',
              },
            },
            {
              san: 'Bb4',
              text: {
                en: 'It pins the knight and leaves the exchange to White. Fine; taking first is simply clearer.',
                ru: 'Связывает коня и оставляет размен белым. Хорошо, но взять сразу проще и понятнее.',
                kk: 'Атты байлап, айырбасты ақтарға қалдырады. Жақсы, бірақ бірден алу оңай әрі түсініктірек.',
              },
            },
          ],
        },
        {
          san: 'Qxd3',
          text: {
            en: 'The queen takes back and supports e4 from d3. That push is the only active plan White has.',
            ru: 'Ферзь взял назад и с d3 поддерживает e4. Других активных планов у белых нет.',
            kk: 'Уәзір қайтарып алып, d3 шаршысынан e4 жүрісін қолдайды. Ақтардың басқа белсенді жоспары жоқ.',
          },
          arrows: [
            ['d3', 'e4'],
            ['e3', 'e4'],
          ],
        },
        {
          san: 'Nbd7',
          lead: {
            en: 'A knight is still at home, and its usual square belongs to a pawn. Which way out?',
            ru: 'Один конь ещё дома, а его обычное поле занято пешкой. Куда ему выйти?',
            kk: 'Бір ат әлі үйінде, ал үйреншікті шаршысында сарбаз тұр. Ол қайда шығады?',
          },
          text: {
            en: 'From here the knight backs up the one on f6 and prepares e5 or c5. If e4 comes and pieces are exchanged there, you always have a second knight to take back.',
            ru: 'Отсюда конь подстраховывает собрата на f6 и готовит e5 или c5. Начнутся размены на e4 — второй конь всегда сможет заменить первого.',
            kk: 'Осы жерден ат f6 шаршысындағы серігін қолдап, e5 не c5 жүрісін дайындайды. e4 шаршысында айырбас басталса, екінші ат біріншісін алмастырады.',
          },
          arrows: [
            ['d7', 'f6'],
            ['c6', 'c5'],
            ['e6', 'e5'],
          ],
          also: [
            {
              san: 'Be7',
              text: {
                en: 'Castling is one step nearer. Both moves are part of the same set-up.',
                ru: 'До рокировки на шаг ближе. Оба хода из одной расстановки.',
                kk: 'Рокировкаға бір қадам жақын. Екі жүріс те бір орналасудан.',
              },
            },
            {
              san: 'Bb4',
              text: {
                en: 'Active: the bishop pins the knight that wants e4. The knight move keeps everything simple.',
                ru: 'Активно: слон связывает коня, которому нужно e4. А ход конём ничего не усложняет.',
                kk: 'Белсенді: піл e4 жүрісіне керек атты байлайды. Ал ат жүрісі ештеңені күрделендірмейді.',
              },
            },
            {
              san: 'Bd6',
              text: {
                en: 'A more active square than e7, but after e4 White may threaten a fork with e5. Keep an eye on it.',
                ru: 'Поле активнее, чем e7, но после e4 может грозить вилка ходом e5. Следите за этим.',
                kk: 'e7 шаршысынан белсендірек, бірақ e4 жүрісінен кейін e5 шанышқысы қауіп төндіруі мүмкін. Соны қадағалаңыз.',
              },
            },
          ],
        },
        {
          san: 'O-O',
          text: {
            en: 'White castles before opening the centre. The pawn from e3 is ready for its step.',
            ru: 'Белые рокируются, прежде чем вскрывать центр. Пешка e3 готова шагнуть.',
            kk: 'Ақтар орталықты ашпас бұрын рокировка жасады. e3 сарбазы жүруге дайын.',
          },
          arrows: [['e3', 'e4']],
        },
        {
          san: 'Be7',
          lead: {
            en: 'One piece stands between your king and safety. Give it a quiet, solid square.',
            ru: 'Между королём и рокировкой одна фигура. Поставьте её скромно, но надёжно.',
            kk: 'Патша мен рокировканың арасында бір тас тұр. Оны қарапайым, бірақ сенімді жерге қойыңыз.',
          },
          text: {
            en: 'Here no pawn fork can reach the bishop. On d6 the step from e4 to e5 would hit it together with the knight on f6.',
            ru: 'Здесь слону не страшна вилка. На d6 ход пешкой с e4 на e5 ударил бы по нему и по коню f6 сразу.',
            kk: 'Мұнда піл шанышқыдан қорықпайды. d6 шаршысында сарбаз e4 шаршысынан e5 шаршысына жүріп, оған да, f6 шаршысындағы атқа да шабуыл жасар еді.',
          },
          arrows: [['e8', 'g8']],
          also: [
            {
              san: 'Bd6',
              text: {
                en: 'More active and quite good, as long as you answer e4 by taking. Then no fork comes.',
                ru: 'Активнее и вполне хорошо, если на e4 сразу брать. Тогда вилки не будет.',
                kk: 'Белсендірек әрі жақсы, тек e4 жүрісіне бірден алып жауап беріңіз. Сонда шанышқы болмайды.',
              },
            },
            {
              san: 'Bb4',
              text: {
                en: 'The bishop bothers the knight on c3 and slows e4 down. Good; you may take on c3 later.',
                ru: 'Слон тревожит коня c3 и мешает ходу e4. Хорошо, потом можно и взять на c3.',
                kk: 'Піл c3 шаршысындағы атты мазалап, e4 жүрісін тежейді. Жақсы, кейін c3 шаршысында алуға да болады.',
              },
            },
          ],
        },
        {
          san: 'e4',
          text: {
            en: 'The one big step White has. Now the pawn on e4 attacks d5, and with e5 it would chase your knight.',
            ru: 'Единственный большой шаг белых. Теперь пешка бьёт на d5, а ходом e5 прогнала бы вашего коня.',
            kk: 'Ақтардың жалғыз үлкен қадамы. Енді сарбаз d5 сарбазына шабуыл жасап тұр, ал e5 жүрісімен атыңызды қуар еді.',
          },
          arrows: [
            ['e4', 'd5'],
            ['e4', 'e5'],
          ],
        },
        {
          san: 'dxe4',
          lead: {
            en: 'Do not let this pawn get to e5. Settle it in the centre now.',
            ru: 'Не пускайте эту пешку на e5. Разберитесь с ней прямо сейчас.',
            kk: 'Бұл сарбазды e5 шаршысына жібермеңіз. Мәселені қазір шешіңіз.',
          },
          text: {
            en: 'The pawn disappears before it can go on. White is left with a pawn on d4 that needs care, and c5 will attack it.',
            ru: 'Пешка исчезает раньше, чем успеет пройти дальше. У белых остаётся d4, за которой нужен присмотр: ход c5 на неё нападёт.',
            kk: 'Сарбаз әрі қарай жүргенше жоғалады. Ақтарда күтімді қажет ететін d4 сарбазы қалады: оған c5 жүрісі шабуыл жасайды.',
          },
          arrows: [['c6', 'c5']],
          squares: ['d4', 'e4'],
          also: [
            {
              san: 'Nxe4',
              text: {
                en: 'The knight takes and the exchange is the same. With the pawn you keep both knights a little longer.',
                ru: 'Возьмёте конём — размен будет тот же. А если пешкой, оба коня ещё немного поживут.',
                kk: 'Атпен алсаңыз да, айырбас сол. Ал сарбазбен алсаңыз, екі ат та әзірге қалады.',
              },
            },
          ],
        },
        {
          san: 'Nxe4',
          text: {
            en: 'White has more room, but only one centre pawn. Every piece that is exchanged makes that pawn harder to guard.',
            ru: 'У белых больше места, но центральная пешка всего одна. С каждым разменом защищать её труднее.',
            kk: 'Ақтардың орны кеңірек, бірақ орталықта бір ғана сарбазы бар. Әр айырбас сайын оны қорғау қиындай береді.',
          },
          arrows: [['e4', 'f6']],
          squares: ['d4'],
        },
        {
          san: 'O-O',
          lead: {
            en: 'Files are opening. The most important piece should not be in the middle.',
            ru: 'Линии вскрываются. Самой важной фигуре не место в центре.',
            kk: 'Жолдар ашылып жатыр. Ең маңызды тас ортада тұрмауы керек.',
          },
          text: {
            en: 'The king is home, the rook comes to d8 or e8, and the next blow is yours: c5 against d4.',
            ru: 'Король дома, ладья встанет на d8 или e8, а следующий удар за вами: c5 против d4.',
            kk: 'Патша орнында, тура d8 не e8 шаршысына барады, келесі соққы сіздікі: d4 сарбазына қарсы c5.',
          },
          arrows: [
            ['c6', 'c5'],
            ['f8', 'e8'],
          ],
          also: [
            {
              san: 'c5',
              text: {
                en: 'You may hit d4 at once. The king is only one step from safety, so take that step first.',
                ru: 'Можно сразу ударить по d4. Но королю до безопасности один ход — сделайте сначала его.',
                kk: 'd4 сарбазына бірден соққы беруге болады. Бірақ патшаға қауіпсіздікке дейін бір жүріс, алдымен соны жасаңыз.',
              },
            },
            {
              san: 'Nxe4',
              text: {
                en: 'An exchange that suits you: fewer pieces, and d4 stays weak. Castling first is just as good.',
                ru: 'Выгодный размен: фигур меньше, а d4 всё так же слаба. Но и сначала рокироваться не хуже.',
                kk: 'Тиімді айырбас: тастар азаяды, ал d4 бәрібір әлсіз. Бірақ алдымен рокировка жасау да одан кем емес.',
              },
            },
          ],
        },
      ],
      end: {
        text: {
          en: 'Level and without worries. Play c5 soon, exchange on d4 and put a rook on d8 against whatever stands there. Exchange knights gladly. White’s bishop on c1 is freer now, so do not wait too long with c5.',
          ru: 'Позиция равная и спокойная. Скоро играйте c5, меняйтесь на d4 и ставьте ладью на d8, против того, что там окажется. Коней меняйте охотно. Слон c1 теперь свободнее, поэтому с c5 долго не ждите.',
          kk: 'Позиция тең әрі тыныш. Көп ұзамай c5 жүріп, d4 шаршысында айырбастаңыз да, d8 шаршысына тура қойыңыз. Аттарды қуана айырбастаңыз. c1 пілі енді еркінірек, сондықтан c5 жүрісін көп созбаңыз.',
        },
        arrows: [
          ['c6', 'c5'],
          ['c5', 'd4'],
          ['f6', 'e4'],
        ],
      },
    },
    {
      id: 'gambit-e4',
      kind: 'trap',
      title: {
        en: 'White wants it all: 5. e4',
        ru: 'Белые хотят всего: 5. e4',
        kk: 'Ақтар бәрін қалайды: 5. e4',
      },
      about: {
        en: 'White does not stop b5, but builds the big centre instead and hopes to frighten you. If you know four moves, you stay a pawn up. If not, the pawn that comes to e5 will scare you.',
        ru: 'Белые не мешают ходу b5, а строят большой центр и надеются вас напугать. Кто знает четыре хода, останется с лишней пешкой. Кто не знает, того напугает пешка на e5.',
        kk: 'Ақтар b5 жүрісіне кедергі жасамай, үлкен орталық құрып, сізді қорқытпақ. Төрт жүрісті білсеңіз, артық сарбаз сізде қалады. Білмесеңіз, e5 шаршысындағы сарбаз үрейлендіреді.',
      },
      from: { line: 'main', move: '4... dxc4' },
      moves: [
        {
          san: 'e4',
          text: {
            en: 'Two pawns side by side in the centre: beautiful to look at. But c4 is still yours, and nothing stops you from protecting it now.',
            ru: 'Две пешки рядом в центре — красиво. Но пешка c4 по-прежнему ваша, и защитить её никто не мешает.',
            kk: 'Орталықта қатар тұрған екі сарбаз — әдемі. Бірақ c4 сарбазы әлі сіздікі, оны қорғауға ешкім кедергі емес.',
          },
          arrows: [['e4', 'e5']],
          squares: ['c4', 'd4', 'e4'],
        },
        {
          san: 'b5',
          lead: {
            en: 'You are a pawn up. Hold on to it with its neighbour.',
            ru: 'У вас лишняя пешка. Удержите её с помощью соседки.',
            kk: 'Сізде артық сарбаз бар. Оны көршісінің көмегінсіз қалдырмаңыз.',
          },
          text: {
            en: 'The pawn on c4 is protected, and White’s bishop on f1 has lost its natural square. Now White must show something for the pawn, and quickly.',
            ru: 'Пешка c4 защищена, а слон f1 лишился своего поля. Теперь белым надо доказать, что пешка отдана не зря, и поскорее.',
            kk: 'c4 сарбазы қорғалды, f1 пілі өз шаршысынан айырылды. Енді ақтар сарбазды бекер бермегенін тез дәлелдеуі керек.',
          },
          arrows: [
            ['b5', 'c4'],
            ['c6', 'b5'],
          ],
          wrong: [
            {
              san: 'Bg4',
              text: {
                en: 'You pin the knight, and White takes on c4 with a splendid position: centre, development and the pawn back.',
                ru: 'Вы связали коня, а белые возьмут на c4, и у них будет всё: центр, развитие и пешка.',
                kk: 'Атты байладыңыз, ал ақтар c4 сарбазын алады, сонда оларда бәрі болады: орталық, өрістеген тастар және сарбаз.',
              },
            },
          ],
        },
        {
          san: 'e5',
          text: {
            en: 'The first scare: your knight is attacked. The pawn has also left d5 behind, though, and that square is now yours for good.',
            ru: 'Первый испуг: конь под боем. Но, шагнув вперёд, пешка отдала поле d5, и оно теперь навсегда ваше.',
            kk: 'Бірінші қорқыныш: ат шабуыл астында. Бірақ сарбаз алға жүріп, d5 шаршысын берді, ол енді біржола сіздікі.',
          },
          arrows: [['e5', 'f6']],
          squares: ['d5'],
        },
        {
          san: 'Nd5',
          lead: {
            en: 'White’s pawn has just given up a fine square in the centre. Go there.',
            ru: 'Белая пешка только что уступила прекрасное поле в центре. Идите туда.',
            kk: 'Ақ сарбаз орталықтағы тамаша шаршыны жаңа ғана босатты. Сонда барыңыз.',
          },
          text: {
            en: 'In the centre, protected by c6, and attacking the knight on c3. On d7 it would have stood in the way of everybody else.',
            ru: 'В центре, под защитой пешки c6, и сам нападает на коня c3. На d7 он мешал бы всем остальным.',
            kk: 'Орталықта, c6 сарбазының қорғауында, әрі c3 шаршысындағы атқа шабуыл жасап тұр. d7 шаршысында ол басқаларға кедергі болар еді.',
          },
          arrows: [
            ['d5', 'c3'],
            ['c6', 'd5'],
          ],
          wrong: [
            {
              san: 'b4',
              text: {
                en: 'A counter-attack that fails: the white knight steps calmly to a4, and yours is still attacked.',
                ru: 'Контратака не проходит: на неё белые ответят спокойно, конём на a4, а ваш конь так и останется под боем.',
                kk: 'Қарсы шабуыл өтпейді: ақтар атын a4 шаршысына сабырмен шегіндіреді, ал атыңыз сол күйі шабуыл астында қалады.',
              },
            },
            {
              san: 'Nfd7',
              text: {
                en: 'White has the push e6 ready against f7, and your king gets into trouble. The centre is a much better home.',
                ru: 'У белых готов удар e6 по пункту f7, и вашему королю станет неуютно. В центре коню гораздо лучше.',
                kk: 'Ақтардың f7 шаршысына қарсы e6 соққысы дайын, патшаңызға жайсыз болады. Атқа орталық әлдеқайда жақсы.',
              },
            },
          ],
        },
        {
          san: 'a4',
          text: {
            en: 'White attacks the chain at its base. If b5 falls, c4 falls with it.',
            ru: 'Белые бьют по основанию цепи. Упадёт b5 — упадёт и c4.',
            kk: 'Ақтар тізбектің түбіне соққы береді. b5 құласа, c4 те құлайды.',
          },
          arrows: [['a4', 'b5']],
          squares: ['b5', 'c4'],
        },
        {
          san: 'e6',
          lead: {
            en: 'Do not touch the queenside pawns. Give the knight in the centre a firm footing.',
            ru: 'Пешек на ферзевом фланге не трогайте. Дайте коню в центре прочную опору.',
            kk: 'Уәзір қанатындағы сарбаздарға тимеңіз. Орталықтағы атқа берік тірек беріңіз.',
          },
          text: {
            en: 'Calm wins here: the knight has a second guard, so c6 is free to take back on b5. And the bishop on f8 gets out.',
            ru: 'Здесь побеждает спокойствие: у коня второй защитник, и пешка c6 вольна взять на b5. Да и слон f8 теперь может выйти.',
            kk: 'Мұнда сабыр жеңеді: атта екінші қорғаушы бар, енді c6 сарбазы b5 шаршысында еркін ала алады. f8 пілі де шыға алады.',
          },
          arrows: [
            ['e6', 'd5'],
            ['c6', 'b5'],
            ['f8', 'b4'],
          ],
          wrong: [
            {
              san: 'b4',
              text: {
                en: 'The white knight jumps to e4, and c4 has lost its guard. The chain must stay together.',
                ru: 'Белый конь прыгнет на e4, а c4 останется без защиты. Цепочку разрывать нельзя.',
                kk: 'Ақ ат e4 шаршысына секіреді, ал c4 қорғаусыз қалады. Тізбекті үзуге болмайды.',
              },
            },
          ],
        },
        {
          san: 'axb5',
          text: {
            en: 'White opens the a-file and hopes that you take back at once: then the knight on c3 takes on b5 as well.',
            ru: 'Белые вскрывают вертикаль a и надеются, что вы сразу возьмёте назад: тогда на b5 возьмёт и конь c3.',
            kk: 'Ақтар a тік жолын ашып, бірден қайтарып алғаныңызды күтеді: онда c3 шаршысындағы ат та b5 шаршысында алады.',
          },
          arrows: [
            ['b5', 'c6'],
            ['c3', 'b5'],
          ],
        },
        {
          san: 'Nxc3',
          lead: {
            en: 'One white piece is waiting to take on b5. Remove it first.',
            ru: 'Одна белая фигура ждёт, чтобы взять на b5. Сначала уберите её.',
            kk: 'Бір ақ тас b5 шаршысында алуды күтіп тұр. Алдымен соны жойыңыз.',
          },
          text: {
            en: 'The order decides: first the knight that attacks b5, then the pawn. If you take on b5 at once, White wins the pawn back with the knight.',
            ru: 'Всё решает порядок: сначала конь, который бьёт на b5, потом пешка. Возьмёте на b5 сразу — белые отыграют пешку конём.',
            kk: 'Бәрін рет шешеді: алдымен b5 шаршысына қарап тұрған ат, сосын сарбаз. b5 шаршысында бірден алсаңыз, ақтар сарбазды атпен қайтарады.',
          },
          arrows: [['c3', 'd1']],
          squares: ['b5', 'c3'],
          wrong: [
            {
              san: 'cxb5',
              text: {
                en: 'The knight on c3 takes on b5, and the extra pawn is gone. Exchange that knight first.',
                ru: 'Конь c3 возьмёт на b5, и лишней пешки больше нет. Сначала разменяйте этого коня.',
                kk: 'c3 шаршысындағы ат b5 шаршысында алады, артық сарбаз жоғалады. Алдымен сол атты айырбастаңыз.',
              },
            },
          ],
        },
        {
          san: 'bxc3',
          text: {
            en: 'White takes the knight, and the pawn on c3 blocks White’s own way to c4. The pawn on b5 is still in the air.',
            ru: 'Белые взяли коня. Пешка c3 теперь стоит у них на дороге, а пешка b5 так и висит.',
            kk: 'Ақтар атты алды. c3 сарбазы енді өздеріне кедергі, ал b5 сарбазы сол күйі қорғаусыз.',
          },
          squares: ['b5', 'c3'],
        },
        {
          san: 'cxb5',
          lead: {
            en: 'The knight is gone, and a white pawn has been left alone on your side. Collect.',
            ru: 'Коня больше нет, а белая пешка осталась на вашей половине одна. Забирайте.',
            kk: 'Ат жоқ, ал ақ сарбаз сіз жақта жалғыз қалды. Алыңыз.',
          },
          text: {
            en: 'You are a pawn up, and two connected pawns on b5 and c4 have a clear road once the pieces are gone. White has the freer pieces and will try to attack.',
            ru: 'У вас лишняя пешка, а связанной паре b5 и c4 в эндшпиле открыта дорога. У белых зато свободнее фигуры, и они попробуют атаковать.',
            kk: 'Сізде бір сарбаз артық, b5 пен c4 жұбына эндшпильде жол ашық. Есесіне ақтардың тастары еркінірек, олар шабуылдап көреді.',
          },
          arrows: [
            ['b5', 'c4'],
            ['b5', 'b4'],
            ['c8', 'b7'],
          ],
          squares: ['b5', 'c4'],
        },
      ],
      end: {
        text: {
          en: 'A pawn up, but the attack comes first: White will bring the knight to g5 and the queen to h5 or g4. Bishop to b7, bishop to e7, and h6 or g6 when needed. Exchange pieces whenever you can. In the endgame the pawns on b5 and c4 win by themselves.',
          ru: 'Лишняя пешка есть, но сначала отбейте атаку: конь пойдёт на g5, ферзь на h5 или g4. Слон на b7, слон на e7, а если нужно, h6 или g6. Меняйте фигуры при каждом случае: в эндшпиле пешки b5 и c4 сделают своё дело.',
          kk: 'Артық сарбаз бар, бірақ алдымен шабуылға тойтарыс беріңіз: ат g5, уәзір h5 не g4 шаршысына барады. Бір піл b7, екіншісі e7 шаршысына, керек болса, h6 не g6. Мүмкіндік болса, тастарды айырбастаңыз: эндшпильде b5 пен c4 сарбаздары өз ісін істейді.',
        },
        arrows: [
          ['c8', 'b7'],
          ['f8', 'e7'],
          ['h7', 'h6'],
        ],
      },
    },
    {
      id: 'pawn-on-b4',
      kind: 'line',
      title: {
        en: 'White plays e3 first and a4 later',
        ru: 'Белые играют сначала e3, потом a4',
        kk: 'Ақтар алдымен e3, кейін a4 жүреді',
      },
      about: {
        en: 'White answers the capture on c4 with e3 and thinks the bishop will get the pawn at once. You protect it with b5, and only then comes a4. The pawn goes back in the end, but you have gained room on the queenside.',
        ru: 'На взятие c4 белые отвечают e3 и думают, что слон сразу вернёт пешку. Вы защищаете её ходом b5, и только теперь следует a4. Пешку вы в итоге отдадите, но на ферзевом фланге вам станет просторно.',
        kk: 'c4 сарбазын алғанда ақтар e3 жүріп, піл сарбазды бірден қайтарады деп ойлайды. Сіз оны b5 жүрісімен қорғайсыз, сонда ғана a4 жүреді. Ақырында сарбазды қайтарасыз, бірақ уәзір қанатында орныңыз кеңейеді.',
      },
      from: { line: 'main', move: '4... dxc4' },
      moves: [
        {
          san: 'e3',
          text: {
            en: 'The bishop on f1 looks at c4. But White has forgotten something: nothing prevents your b-pawn from stepping up.',
            ru: 'Слон f1 смотрит на c4. Но кое-что белые забыли: вашей пешке b никто не мешает.',
            kk: 'f1 пілі c4 сарбазына қарап тұр. Бірақ ақтар бірдеңені ұмытты: b сарбазыңызға ешкім кедергі емес.',
          },
          arrows: [['f1', 'c4']],
          squares: ['b5'],
        },
        {
          san: 'b5',
          lead: {
            en: 'The bishop wants its pawn back. Say no, with a pawn.',
            ru: 'Слон хочет вернуть пешку. Откажите ему — пешкой.',
            kk: 'Піл сарбазын қайтармақ. Оған сарбазбен «жоқ» деңіз.',
          },
          text: {
            en: 'Now the capture on c4 would cost White the bishop. White has to attack the chain with a4, and that takes another move.',
            ru: 'Теперь взятие на c4 стоило бы белым слона. Придётся бить по цепочке ходом a4, а это ещё один ход.',
            kk: 'Енді c4 сарбазын алу ақтарға пілдің құнына түседі. Тізбекке a4 жүрісімен соққы беру керек, ал бұл — тағы бір жүріс.',
          },
          arrows: [
            ['b5', 'c4'],
            ['c6', 'b5'],
          ],
          wrong: [
            {
              san: 'Be6',
              text: {
                en: 'The bishop protects the pawn, but it stands in the way of e6, and the knight on f3 jumps to g5 against it.',
                ru: 'Слон защищает пешку, но мешает собственной пешке e, и конь f3 прыгнет на g5 ему навстречу.',
                kk: 'Піл сарбазды қорғайды, бірақ өз e сарбазына кедергі, f3 шаршысындағы ат оған қарсы g5 шаршысына секіреді.',
              },
            },
          ],
        },
        {
          san: 'a4',
          text: {
            en: 'The usual blow, a move later than in the main line. The question is which pawn you want to keep.',
            ru: 'Обычный удар, только на ход позже, чем в главном варианте. Вопрос в том, что вы хотите сохранить.',
            kk: 'Әдеттегі соққы, негізгі нұсқадан бір жүріс кеш. Мәселе — нені сақтап қалғыңыз келетінінде.',
          },
          arrows: [
            ['a4', 'b5'],
            ['c3', 'b5'],
          ],
        },
        {
          san: 'b4',
          lead: {
            en: 'Your pawn is attacked twice. Move on with it, and chase something.',
            ru: 'На вашу пешку нападают двое. Двиньте её дальше и кого-нибудь прогоните.',
            kk: 'Сарбазыңызға екеу шабуыл жасап тұр. Оны әрі жылжытып, біреуді қуыңыз.',
          },
          text: {
            en: 'The pawn runs past the attack and hits the knight on c3. White gets c4 back, but the knight has to go to a poor square first.',
            ru: 'Пешка ушла из-под удара и сама напала на коня c3. Пешку c4 белые вернут, но сначала коню придётся искать себе место.',
            kk: 'Сарбаз соққыдан шығып, c3 шаршысындағы атқа шабуыл жасады. Ақтар c4 сарбазын қайтарады, бірақ алдымен атына орын іздейді.',
          },
          arrows: [['b4', 'c3']],
          wrong: [
            {
              san: 'a6',
              text: {
                en: 'It looks protected, but White takes on b5, you take back, and the knight takes too: your a-pawn is pinned to the rook on a8.',
                ru: 'Кажется, что всё защищено, но белые возьмут на b5, потом ещё раз конём, а ваша пешка a связана: за ней ладья a8.',
                kk: 'Бәрі қорғалған сияқты, бірақ ақтар b5 шаршысында алады, сосын атпен тағы алады, ал a сарбазыңыз байланған: артында a8 турасы.',
              },
            },
            {
              san: 'bxa4',
              text: {
                en: 'You break your own chain: the bishop takes on c4, and the pawns on a4 and a7 are left without friends.',
                ru: 'Вы сами разбили свою цепочку: слон возьмёт на c4, а пешки a4 и a7 останутся одни.',
                kk: 'Тізбегіңізді өзіңіз бұздыңыз: піл c4 сарбазын алады, a4 пен a7 сарбаздары жалғыз қалады.',
              },
            },
          ],
        },
        {
          san: 'Na2',
          text: {
            en: 'The knight goes to the edge and attacks b4. From there it sees very little else.',
            ru: 'Конь отступил на край и напал на b4. Больше ему оттуда почти ничего не видно.',
            kk: 'Ат тақтаның шетіне шегініп, b4 сарбазына шабуыл жасады. Ол жерден басқа көрінетіні аз.',
          },
          arrows: [['a2', 'b4']],
        },
        {
          san: 'e6',
          lead: {
            en: 'Protect the pawn on b4 by opening a diagonal.',
            ru: 'Защитите пешку b4, открыв диагональ.',
            kk: 'b4 сарбазын диагональ ашып қорғаңыз.',
          },
          text: {
            en: 'The bishop on f8 covers b4 now. You let c4 go on purpose: White needs a move to take it, and you get your pieces out.',
            ru: 'Теперь b4 прикрывает слон f8. Пешку c4 вы отпускаете нарочно: белым нужен ход, чтобы её взять, а вы развиваетесь.',
            kk: 'Енді b4 сарбазын f8 пілі қорғайды. c4 сарбазын әдейі жібересіз: оны алуға ақтарға бір жүріс керек, ал сіз тастарыңызды шығарасыз.',
          },
          arrows: [['f8', 'b4']],
          also: [
            {
              san: 'a5',
              text: {
                en: 'It holds b4 too. But the pawn move on the other side also frees the bishop, so it does two jobs.',
                ru: 'Тоже держит b4. Но e6 вдобавок выпускает слона, то есть делает сразу два дела.',
                kk: 'Бұл да b4 сарбазын қорғайды. Бірақ e6 жүрісі пілге де жол ашады, яғни бірден екі іс істейді.',
              },
            },
          ],
        },
        {
          san: 'Bxc4',
          text: {
            en: 'White has the pawn back and is ready to castle. The knight on a2 and the bishop on c1 are not happy, though.',
            ru: 'Белые вернули пешку и готовы рокироваться. Но конём a2 и слоном c1 они похвастаться не могут.',
            kk: 'Ақтар сарбазын қайтарып, рокировкаға дайын. Бірақ a2 шаршысындағы аты мен c1 пілі нашар тұр.',
          },
          squares: ['a2', 'c1'],
        },
        {
          san: 'Be7',
          lead: {
            en: 'Material is level. Your king is still in the middle: prepare to change that.',
            ru: 'Материал равен. Ваш король ещё в центре — готовьтесь его увести.',
            kk: 'Материал тең. Патшаңыз әлі ортада, оны әкетуге дайындалыңыз.',
          },
          text: {
            en: 'The bishop keeps guarding b4 from e7, and castling follows. Its twin on c8 will find b7, on the diagonal that c5 opens.',
            ru: 'С e7 слон по-прежнему охраняет b4, а дальше рокировка. Второй слон встанет на b7: ход c5 откроет ему диагональ.',
            kk: 'e7 шаршысынан піл b4 сарбазын бұрынғыша күзетеді, әрі қарай рокировка. Екінші піл b7 шаршысына тұрады: оған диагональды c5 жүрісі ашады.',
          },
          arrows: [
            ['e7', 'b4'],
            ['e8', 'g8'],
            ['c8', 'b7'],
          ],
          also: [
            {
              san: 'Bb7',
              text: {
                en: 'The bishop gets its place first. Both bishops and the king will be settled in three moves.',
                ru: 'Первым своё место занимает слон c8. За три хода устроятся оба слона и король.',
                kk: 'Алдымен c8 пілі орнына тұрады. Үш жүрісте екі піл де, патша да орналасады.',
              },
            },
            {
              san: 'Nbd7',
              text: {
                en: 'The knight supports c5. The king is a little more urgent.',
                ru: 'Конь поддерживает c5. Но король чуть важнее.',
                kk: 'Ат c5 жүрісін қолдайды. Бірақ патша сәл маңыздырақ.',
              },
            },
            {
              san: 'a5',
              text: {
                en: 'It makes b4 firm for good. White cannot attack it quickly, so you may castle first.',
                ru: 'Навсегда укрепляет b4. Но быстро напасть на неё белые не могут, так что сначала можно рокироваться.',
                kk: 'b4 сарбазын біржола бекітеді. Бірақ ақтар оған тез шабуылдай алмайды, сондықтан алдымен рокировка жасауға болады.',
              },
            },
          ],
        },
        {
          san: 'O-O',
          text: {
            en: 'White is castled and level. Next the knight from a2 has to find a way back into the game.',
            ru: 'Белые рокировались, всё поровну. Теперь им надо вернуть в игру коня a2.',
            kk: 'Ақтар рокировка жасады, бәрі тең. Енді оларға a2 шаршысындағы атты ойынға қайтару керек.',
          },
          arrows: [['d1', 'e2']],
          squares: ['a2'],
        },
        {
          san: 'O-O',
          lead: {
            en: 'One quiet move, and you can think about c5.',
            ru: 'Ещё один спокойный ход — и можно думать о c5.',
            kk: 'Тағы бір тыныш жүріс, сосын c5 туралы ойлауға болады.',
          },
          text: {
            en: 'Both kings are safe. You have a pawn on b4 that cramps White’s queenside, and c5 will hit the centre from the side.',
            ru: 'Оба короля в безопасности. Ваша пешка b4 стесняет ферзевый фланг белых, а c5 ударит по центру сбоку.',
            kk: 'Екі патша да қауіпсіз. b4 сарбазыңыз ақтардың уәзір қанатын қысып тұр, ал c5 орталыққа бүйірден соққы береді.',
          },
          arrows: [
            ['c6', 'c5'],
            ['c8', 'b7'],
          ],
          also: [
            {
              san: 'Bb7',
              text: {
                en: 'No difference in the end: the bishop belongs there. Castle on the next move.',
                ru: 'В итоге разницы нет: слону там и место. Рокируйтесь следующим ходом.',
                kk: 'Ақырында айырма жоқ: пілдің орны сонда. Рокировканы келесі жүрісте жасаңыз.',
              },
            },
            {
              san: 'Nbd7',
              text: {
                en: 'Also part of the plan: the knight helps c5. The king can follow.',
                ru: 'Тоже часть плана: конь помогает ходу c5. Король уйдёт следом.',
                kk: 'Бұл да жоспардың бір бөлігі: ат c5 жүрісіне көмектеседі. Патша содан кейін кетеді.',
              },
            },
          ],
        },
      ],
      end: {
        text: {
          en: 'A level game with more room for you on the left than usual. Bishop to b7, knight to d7, then c5: after that the bishop on b7 looks at the white king. Keep the pawn on b4 protected, it holds a white knight in the corner.',
          ru: 'Равная игра, и слева у вас просторнее, чем обычно. Слона на b7, коня на d7, потом c5 — и слон b7 смотрит на белого короля. Пешку b4 берегите: она держит белого коня на краю.',
          kk: 'Тең ойын, сол жақта орныңыз әдеттегіден кең. Піл b7, ат d7 шаршысына, сосын c5: содан кейін b7 пілі ақ патша жаққа қарайды. b4 сарбазын сақтаңыз: ол ақ атты тақта шетінде ұстап тұр.',
        },
        arrows: [
          ['c8', 'b7'],
          ['b8', 'd7'],
          ['c6', 'c5'],
        ],
      },
    },
  ],
};
