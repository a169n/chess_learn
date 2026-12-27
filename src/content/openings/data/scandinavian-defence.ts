import type { Opening } from '../schema';

// The Scandinavian Defence for Black.
//
// The queen has one home, a5, in every line where the knight attacks her. The main line shows the
// set-up c6, Bf5, e6 and why the bishop goes to b4; the second what the hunt with Bd2 is about; then
// White lets the queen stand (3. Nf3), gives a pawn away (3. d4 Nc6 4. c4?), or walks past (2. e5).
export const opening: Opening = {
  id: 'scandinavian-defence',
  summary: {
    en: 'You hit the centre on move one, and your bishop gets out. The price: an early queen.',
    ru: 'Удар по центру первым же ходом и свободный слон c8. Цена — ранний выход ферзя.',
    kk: 'Бірінші жүрістен-ақ орталыққа соққы, c8 пілі еркін. Есесіне уәзір ерте шығады.',
  },
  idea: [
    {
      text: {
        en: 'Your pawn attacks e4 at once. White wanted to put a second pawn beside it in peace, and now has to deal with yours first.',
        ru: 'Ваша пешка сразу нападает на e4. Белые хотели спокойно поставить рядом вторую, а теперь им сначала надо разобраться с вашей.',
        kk: 'Сарбазыңыз бірден e4 сарбазына шабуыл жасайды. Ақтар оның қасына екіншісін асықпай қоймақ еді, енді алдымен сіздікімен айналысуға мәжбүр.',
      },
      arrows: [['d5', 'e4']],
    },
    {
      at: { line: 'main', move: '2... Qxd5' },
      text: {
        en: 'After the exchange your queen stands in the middle. She is active there, and she is a target: the knight will come to c3 and attack her.',
        ru: 'После размена ваш ферзь стоит в центре. Там он активен, но там он и мишень: конь выйдет на c3 с нападением.',
        kk: 'Айырбастан кейін уәзіріңіз орталықта тұрады. Ол жерде ол белсенді, бірақ нысана да: ат c3 шаршысына шабуылмен шығады.',
      },
      arrows: [
        ['b1', 'c3'],
        ['c3', 'd5'],
      ],
    },
    {
      at: { line: 'main', move: '5... c6' },
      text: {
        en: 'This is what you get for it: the bishop goes to f5 or g4 first, and only then comes e6. In many defences the same bishop sits behind its own pawns for half the game.',
        ru: 'Вот ради чего всё это: сначала слон выходит на f5 или g4, и только потом вы играете e6. Во многих защитах этот слон полпартии сидит за своими пешками.',
        kk: 'Мұның есесіне алатыныңыз мынау: алдымен піл f5 не g4 шаршысына шығады, e6 содан кейін ғана жүреді. Көп қорғаныста бұл піл партияның жартысында өз сарбаздарының артында отырады.',
      },
      arrows: [
        ['c8', 'f5'],
        ['c8', 'g4'],
        ['e7', 'e6'],
      ],
    },
    {
      at: { line: 'main', move: '4. d4' },
      text: {
        en: 'The queen’s home is a5. From there she looks along the diagonal at the white king, and once the pawn has left d2, the knight on c3 is pinned.',
        ru: 'Дом ферзя — поле a5. Оттуда он смотрит по диагонали на белого короля, и как только пешка уходит с d2, конь c3 оказывается связан.',
        kk: 'Уәзірдің үйі — a5 шаршысы. Ол сол жерден диагональ бойымен ақ патшаға қарайды, ал d2 шаршысындағы сарбаз кетсе, c3 шаршысындағы ат байланып қалады.',
      },
      arrows: [['a5', 'e1']],
      squares: ['c3'],
    },
  ],
  plans: {
    white: {
      at: { line: 'main', move: '8. Bd2' },
      text: {
        en: 'White wants to win time on your queen. The bishop hides on d2 behind the knight, and every jump of that knight then attacks her. The other knight looks for e5, to trouble your bishop on f5.',
        ru: 'Белые хотят выиграть время на вашем ферзе. Слон прячется на d2 за конём, и тогда каждый прыжок этого коня — нападение на ферзя. Второй конь метит на e5, чтобы тревожить слона f5.',
        kk: 'Ақтар уәзіріңізді қуып, уақыт ұтқысы келеді. Піл d2 шаршысында аттың артына тығылады, сонда сол аттың әр секірісі уәзірге шабуыл болады. Екінші ат f5 піліңізді мазалау үшін e5 шаршысын көздейді.',
      },
      arrows: [
        ['d2', 'a5'],
        ['c3', 'd5'],
        ['f3', 'e5'],
      ],
    },
    black: {
      at: { line: 'main', move: '10... Qc7' },
      text: {
        en: 'Your pawns on c6 and e6 hold d5, and there is no weak spot to attack. Castle, put the last knight on d7, and then free yourself with c5, because White has a little more room.',
        ru: 'Пешки c6 и e6 держат поле d5, и нападать у вас не на что. Рокируйтесь, поставьте последнего коня на d7, а потом освобождайтесь ходом c5: места у белых немного больше.',
        kk: 'c6 мен e6 сарбаздары d5 шаршысын ұстап тұр, сізде шабуылдайтын әлсіз жер жоқ. Рокировка жасаңыз, соңғы атты d7 шаршысына қойыңыз, содан кейін c5 жүрісімен кеңіңіз: ақтардың орны сәл кеңірек.',
      },
      arrows: [
        ['e8', 'g8'],
        ['b8', 'd7'],
        ['c6', 'c5'],
      ],
    },
  },
  lines: [
    {
      id: 'main',
      kind: 'main',
      title: {
        en: 'The queen goes to a5',
        ru: 'Ферзь уходит на a5',
        kk: 'Уәзір a5 шаршысына кетеді',
      },
      about: {
        en: 'White takes on d5, attacks your queen with the knight and builds a centre. You answer with the same few moves every time: queen to a5, knight to f6, pawn to c6, bishop to f5, pawn to e6. Here you see why in this order.',
        ru: 'Белые берут на d5, нападают конём на ферзя и строят центр. Вы отвечаете одними и теми же ходами: ферзь на a5, конь на f6, пешка на c6, слон на f5, пешка на e6. Здесь видно, почему именно в таком порядке.',
        kk: 'Ақтар d5 сарбазын алып, уәзіріңізге атпен шабуыл жасайды да, орталық құрады. Сіз әр жолы бірдей жүрістермен жауап бересіз: уәзір a5, ат f6, сарбаз c6, піл f5, сарбаз e6 шаршысына барады. Неге дәл осы ретпен екенін осы жерден көресіз.',
      },
      moves: [
        {
          san: 'e4',
          text: {
            en: 'The pawn takes its place in the centre and lets the bishop and the queen out. It has one flaw: nothing protects it yet.',
            ru: 'Пешка заняла центр и открыла дорогу слону и ферзю. Изъян у неё один: её пока никто не защищает.',
            kk: 'Сарбаз орталықтан орын алып, піл мен уәзірге жол ашты. Бір кемшілігі бар: оны әзірге ешкім қорғап тұрған жоқ.',
          },
          squares: ['e4'],
        },
        {
          san: 'd5',
          lead: {
            en: 'The white pawn stands there without protection. Attack it at once with a pawn of your own.',
            ru: 'Белая пешка стоит без защиты. Нападите на неё сразу своей пешкой.',
            kk: 'Ақ сарбаз қорғаусыз тұр. Оған өз сарбазыңызбен бірден шабуыл жасаңыз.',
          },
          text: {
            en: 'You do not wait until White has pawns on both e4 and d4: you ask the question now. After a quiet move such as a6 White would play d4 and own the whole centre.',
            ru: 'Вы не ждёте, пока у белых встанут пешки и на e4, и на d4, а задаёте вопрос сейчас. После тихого хода вроде a6 белые сыграли бы d4 и забрали весь центр.',
            kk: 'Ақтардың сарбаздары e4 пен d4 шаршыларына бірдей тұрғанша күтпейсіз, сұрақты қазір қоясыз. a6 сияқты тыныш жүрістен кейін ақтар d4 жүріп, бүкіл орталықты алар еді.',
          },
          arrows: [['d5', 'e4']],
          also: [
            {
              san: 'e5',
              text: {
                en: 'The oldest answer, and a very good one: Black takes half of the centre. It leads to other openings, with an early fight over f7.',
                ru: 'Самый старый и очень хороший ответ: чёрные берут себе половину центра. Но это уже другие дебюты, с ранней борьбой за f7.',
                kk: 'Ең көне әрі өте жақсы жауап: қаралар орталықтың жартысын алады. Бірақ бұл — f7 үшін күрес ерте басталатын басқа дебюттер.',
              },
            },
            {
              san: 'c6',
              text: {
                en: 'The Caro-Kann: the same blow in the centre, but prepared, so that a pawn takes back and not the queen. Reliable, only not our opening today.',
                ru: 'Каро — Канн: тот же удар в центре, но подготовленный, чтобы взять назад пешкой, а не ферзём. Надёжно, просто сегодня мы учим другое.',
                kk: 'Каро — Канн: орталыққа сол соққы, бірақ дайындықпен, қайтарып уәзір емес, сарбаз алады. Сенімді, тек бүгін басқа дебютті үйренеміз.',
              },
            },
          ],
        },
        {
          san: 'exd5',
          text: {
            en: 'White takes, and that is the best move. The proud pawn from e4 is gone, but if you leave the one on d5 alone, you are simply a pawn down.',
            ru: 'Белые берут, и это лучший ход. Гордой пешки на e4 больше нет, но если не тронуть ту, что встала на d5, у вас просто не хватит пешки.',
            kk: 'Ақтар алды, бұл — үздік жүріс. e4 шаршысында сарбаз қалмады, бірақ d5 шаршысына келгенін алмасаңыз, бір сарбазыңыз кем болып қалады.',
          },
          squares: ['d5'],
        },
        {
          san: 'Qxd5',
          lead: {
            en: 'You are a pawn down for a moment. Take it back, even if it brings out your strongest piece.',
            ru: 'Сейчас у вас не хватает пешки. Отыграйте её, даже если придётся вывести самую сильную фигуру.',
            kk: 'Қазір бір сарбазыңыз кем. Ең күшті тасыңызды шығаруға тура келсе де, оны қайтарып алыңыз.',
          },
          text: {
            en: 'Material is level, and White has no pawn left in the centre. The queen will have to move once more, but the bishop on c8 is already free to go.',
            ru: 'Материал равен, а в центре у белых не осталось ни одной пешки. Ферзю придётся сходить ещё раз, зато слон c8 уже свободен.',
            kk: 'Материал тең, ал ақтардың орталықта бірде-бір сарбазы қалмады. Уәзірге тағы бір рет жүруге тура келеді, есесіне c8 пілі қазірдің өзінде еркін.',
          },
          arrows: [['c8', 'g4']],
          also: [
            {
              san: 'Nf6',
              text: {
                en: 'The knight will take on d5 and the queen stays at home. But White can hold on to the pawn for a while, so there is more to know.',
                ru: 'На d5 возьмёт конь, а ферзь останется дома. Но белые могут какое-то время держать пешку, и знать придётся больше.',
                kk: 'd5 сарбазын ат алады, уәзір үйінде қалады. Бірақ ақтар сарбазды біраз ұстап тұра алады, сондықтан көбірек білу керек.',
              },
            },
          ],
          wrong: [
            {
              san: 'e6',
              text: {
                en: 'White takes on e6, your bishop takes back, and a pawn is missing. One bishop move is not worth a pawn.',
                ru: 'Белые возьмут на e6, вы возьмёте слоном, и пешки не хватает. Выход одного слона пешки не стоит.',
                kk: 'Ақтар e6 шаршысында алады, сіз пілмен аласыз, сонда бір сарбазыңыз кем болады. Бір пілдің шығуы сарбазға татымайды.',
              },
            },
          ],
        },
        {
          san: 'Nc3',
          text: {
            en: 'A piece comes out and attacks your queen: this is what White took on d5 for. You will meet this move most often, so have your answer ready.',
            ru: 'Фигура вышла и напала на ферзя: ради этого белые и брали на d5. Этот ход вы встретите чаще всего, так что держите ответ наготове.',
            kk: 'Тас ойынға шығып, уәзіріңізге шабуыл жасады: ақтар d5 сарбазын осы үшін алған. Бұл жүрісті ең жиі кездестіресіз, жауабыңыз дайын тұрсын.',
          },
          arrows: [['c3', 'd5']],
        },
        {
          san: 'Qa5',
          lead: {
            en: 'The queen is attacked. Take her to the edge, where few pieces reach her and she still looks at the king.',
            ru: 'Ферзь под боем. Уведите его на край, где его трудно достать и откуда он всё же смотрит на короля.',
            kk: 'Уәзір шабуыл астында. Оны тастар жете бермейтін, бірақ патшаға қарап тұратын шетке апарыңыз.',
          },
          text: {
            en: 'At the edge she is out of the way and looks through c3 towards e1. In the middle, Nf3 and d4 would come with a new attack on her each time.',
            ru: 'На краю ферзь никому не мешает и смотрит через c3 на e1. А в центре ходы Кf3 и d4 каждый раз нападали бы на него снова.',
            kk: 'Шетте уәзір ешкімге кедергі емес және c3 арқылы e1 шаршысына қарап тұр. Ал орталықта қалса, Кf3 пен d4 жүрістері оған қайта-қайта шабуыл жасар еді.',
          },
          arrows: [['a5', 'c3']],
          also: [
            {
              san: 'Qd8',
              text: {
                en: 'Modest and sound: at home nobody attacks her. But two queen moves have brought you nothing, and she no longer bothers the knight on c3.',
                ru: 'Скромно и надёжно: дома на ферзя никто не нападёт. Но два хода ничего вам не дали, и коню c3 он больше не мешает.',
                kk: 'Үйінде оған ешкім шабуыл жасамайды. Бірақ екі жүріс ештеңе бермеді, ол c3 шаршысындағы атқа да кедергі емес.',
              },
            },
            {
              san: 'Qd6',
              text: {
                en: 'A respected move: from there she watches the centre. You then have to think of Nb5, though, which would attack her again.',
                ru: 'Уважаемый ход: оттуда ферзь следит за центром. Но тогда надо помнить о коне на b5, который снова на него нападёт.',
                kk: 'Беделді жүріс: уәзір ол жерден орталықты бақылайды. Бірақ онда b5 шаршысына келіп, қайта шабуыл жасайтын атты ұмытпау керек.',
              },
            },
          ],
          wrong: [
            {
              san: 'Qe5+',
              text: {
                en: 'A check that helps White: the bishop covers on e2, and then Nf3 attacks your queen again. White castles, and you are still running.',
                ru: 'Шах на пользу белым: слон закроется на e2, а потом Кf3 снова нападёт на ферзя. Белые уже рокируются, а вы всё ещё убегаете.',
                kk: 'Бұл шах ақтарға пайдалы: піл e2 шаршысында жабады, содан кейін Кf3 уәзіріңізге тағы шабуыл жасайды. Ақтар рокировка жасап жатқанда, сіз әлі қашып жүресіз.',
              },
            },
            {
              san: 'Qc6',
              text: {
                en: 'The queen is lost: the bishop goes to b5, and she cannot step off the line to her king. If she takes the bishop, the knight takes her.',
                ru: 'Ферзь потерян: слон встанет на b5, а сойти с линии, на которой стоит король, ферзь не может. Возьмёт слона — его возьмёт конь.',
                kk: 'Уәзірден айырыласыз: піл b5 шаршысына келеді, ал уәзір патшасы тұрған диагональдан кете алмайды. Пілді алса, оны ат алады.',
              },
            },
          ],
        },
        {
          san: 'd4',
          text: {
            en: 'White takes the centre and frees the bishop on c1. But the pawn has left d2, and so the knight on c3 is pinned: behind it stands the king.',
            ru: 'Белые заняли центр и открыли слона c1. Но пешка ушла с d2, и конь c3 теперь связан: за ним стоит король.',
            kk: 'Ақтар орталықты алып, c1 піліне жол ашты. Бірақ сарбаз d2 шаршысынан кетті де, c3 шаршысындағы ат байланып қалды: оның артында патша тұр.',
          },
          arrows: [['a5', 'e1']],
          squares: ['d4'],
        },
        {
          san: 'Nf6',
          lead: {
            en: 'The pawn on d4 would like to go further. Bring out a piece that guards the square in front of it.',
            ru: 'Пешка d4 не прочь пойти дальше. Выведите фигуру, которая держит поле перед ней.',
            kk: 'd4 сарбазы әрі қарай жүргісі келеді. Оның алдындағы шаршыны бақылайтын тасты шығарыңыз.',
          },
          text: {
            en: 'The knight guards d5 and e4, so the pawn on d4 stays where it is. It also covers g4: that will matter when your bishop stands on f5.',
            ru: 'Конь держит d5 и e4, и пешка d4 пока никуда не пойдёт. А ещё он держит g4: это пригодится, когда ваш слон встанет на f5.',
            kk: 'Ат d5 пен e4 шаршыларын бақылайды, сондықтан d4 сарбазы әзірге орнында қалады. Ол g4 шаршысын да ұстап тұр: піліңіз f5 шаршысына тұрғанда бұл керек болады.',
          },
          arrows: [
            ['f6', 'd5'],
            ['f6', 'e4'],
            ['f6', 'g4'],
          ],
          also: [
            {
              san: 'c6',
              text: {
                en: 'Good, and you will play it in a moment: it opens the queen’s way home. With the knight first you develop and lose nothing.',
                ru: 'Хорошо, и этот ход скоро будет: он открывает ферзю дорогу домой. Но сначала конь: так вы заодно развиваетесь.',
                kk: 'Жақсы, бұл жүрістің кезегі жақында келеді: ол уәзірдің үйге қайтар жолын ашады. Алдымен ат шықса, әрі тас өрістетесіз.',
              },
            },
            {
              san: 'Bf5',
              text: {
                en: 'The bishop does belong there. Only wait one move: without a knight on f6 White can chase it with g4.',
                ru: 'Слону там самое место. Только подождите ход: пока на f6 нет коня, белые могут гнать его ходом g4.',
                kk: 'Пілдің орны сол жер. Тек бір жүріс күтіңіз: f6 шаршысында ат тұрмағанда ақтар оны g4 жүрісімен қуа алады.',
              },
            },
          ],
          wrong: [
            {
              san: 'Nc6',
              text: {
                en: 'You invite the pawn: it goes to d5 and attacks the knight, which finds no good square. White has won space and a move.',
                ru: 'Вы сами зовёте пешку вперёд: она пойдёт на d5 и нападёт на коня, а хорошего поля у него нет. Белые выиграли место и ход.',
                kk: 'Сарбазды өзіңіз шақырасыз: ол d5 шаршысына барып, атқа шабуыл жасайды, ал атқа жақсы шаршы жоқ. Ақтар кеңістік пен бір жүріс ұтады.',
              },
            },
          ],
        },
        {
          san: 'Nf3',
          text: {
            en: 'The knight protects d4 and makes room for castling. It also has a dream square, e5: from there it would bother every light piece you bring out.',
            ru: 'Конь защитил d4 и освободил место для рокировки. Есть у него и мечта — поле e5: оттуда он мешал бы каждой вашей лёгкой фигуре.',
            kk: 'Ат d4 сарбазын қорғап, рокировкаға орын босатты. Оның арманы да бар — e5 шаршысы: сол жерден ол шыққан әр жеңіл тасыңызды мазалар еді.',
          },
          arrows: [
            ['f3', 'd4'],
            ['f3', 'e5'],
          ],
        },
        {
          san: 'c6',
          lead: {
            en: 'The queen’s way home is blocked, and white pieces may come to b5 and d5. One pawn solves both.',
            ru: 'Дорога ферзя домой закрыта, а на b5 и d5 могут прийти белые фигуры. Обе задачи решает одна пешка.',
            kk: 'Уәзірдің үйге қайтар жолы жабық, ал b5 пен d5 шаршыларына ақ тастар келе алады. Екеуін де бір сарбаз шешеді.',
          },
          text: {
            en: 'With the pawn off c7 the queen can go back to c7 or d8, and b5 and d5 are guarded. Forget this move, and the hunt for her becomes serious.',
            ru: 'Пешка ушла с c7, и ферзь может вернуться на c7 или d8, а поля b5 и d5 под присмотром. Забудьте этот ход — и охота на ферзя станет опасной.',
            kk: 'Сарбаз c7 шаршысынан кетті: уәзір енді c7 не d8 шаршысына қайта алады, b5 пен d5 де бақылауда. Бұл жүрісті ұмытсаңыз, уәзірді қуу шынымен қауіпті болады.',
          },
          arrows: [
            ['a5', 'd8'],
            ['c6', 'd5'],
            ['c6', 'b5'],
          ],
          also: [
            {
              san: 'Bf5',
              text: {
                en: 'Possible at once. In our order the pawn goes first, so that the queen has her way back whatever White thinks of.',
                ru: 'Можно и сразу. В нашем порядке сначала идёт пешка, чтобы у ферзя был путь назад, что бы белые ни придумали.',
                kk: 'Бірден де болады. Біздің ретте алдымен сарбаз жүреді: ақтар не ойлап тапса да, уәзірдің қайтар жолы дайын тұрады.',
              },
            },
            {
              san: 'Bg4',
              text: {
                en: 'The pin is a nuisance for White. But h3 asks the bishop a question, and you will usually have to exchange it.',
                ru: 'Связка белым неприятна. Но ход h3 задаст слону вопрос, и обычно его приходится менять.',
                kk: 'Байлам ақтарға жайсыз. Бірақ h3 жүрісі пілге сұрақ қояды, оны көбіне айырбастауға тура келеді.',
              },
            },
          ],
          wrong: [
            {
              san: 'Nc6',
              text: {
                en: 'The knight stands in front of the c-pawn, and the queen stays without a way home. White answers d5, and the knight must run.',
                ru: 'Конь загородил пешку c, и ферзь остался без дороги домой. Белые ответят d5, и коню придётся убегать.',
                kk: 'Ат c сарбазының алдын жауып, уәзір қайтар жолсыз қалды. Ақтар d5 деп жауап береді де, ат қашуға мәжбүр болады.',
              },
            },
          ],
        },
        {
          san: 'Bc4',
          text: {
            en: 'The bishop aims at f7. The cure is a pawn on e6, but not yet: first your own bishop has to come out from c8.',
            ru: 'Слон нацелился на f7. Лекарство — пешка на e6, но не сразу: сначала должен выйти ваш слон с c8.',
            kk: 'Піл f7 сарбазын көздейді. Емі — e6 шаршысындағы сарбаз, бірақ асықпаңыз: алдымен c8 піліңіз шығуы керек.',
          },
          arrows: [['c4', 'f7']],
          squares: ['e6'],
        },
        {
          san: 'Bf5',
          lead: {
            en: 'Soon a pawn on e6 will shut one of your diagonals. Which piece should be outside by then?',
            ru: 'Скоро пешка на e6 закроет одну из ваших диагоналей. Кто к тому времени должен быть снаружи?',
            kk: 'Жақында e6 шаршысындағы сарбаз бір диагональды жабады. Оған дейін қай тас сыртқа шығып үлгеруі керек?',
          },
          text: {
            en: 'The bishop is out while the door is open, and it keeps an eye on c2 and e4. Play e6 first, and it would look at its own pawn for a long time.',
            ru: 'Слон вышел, пока дверь открыта, и следит за c2 и e4. Сыграйте сначала e6 — и он надолго упёрся бы в собственную пешку.',
            kk: 'Есік ашық тұрғанда піл шығып үлгерді, енді c2 мен e4 шаршыларын бақылайды. Алдымен e6 жүрсеңіз, ол өз сарбазына қарап ұзақ отырар еді.',
          },
          arrows: [['f5', 'c2']],
          squares: ['e4'],
          also: [
            {
              san: 'Bg4',
              text: {
                en: 'The bishop is outside too, and the knight on f3 is pinned. After h3 it is best to exchange, and White keeps both bishops.',
                ru: 'Слон тоже снаружи, а конь f3 связан. После h3 лучше всего разменяться, и у белых останутся оба слона.',
                kk: 'Піл бұлай да сыртта, f3 шаршысындағы ат байланады. h3 жүрісінен кейін айырбастаған дұрыс, сонда ақтардың екі пілі де қалады.',
              },
            },
          ],
          wrong: [
            {
              san: 'Be6',
              text: {
                en: 'White exchanges on e6, and your pawn from f7 has to take back. Then a knight on g5 attacks e6, and your king has lost its shelter.',
                ru: 'Белые разменяют слонов на e6, и брать придётся пешкой f7. Потом конь с g5 нападёт на e6, а ваш король остался без укрытия.',
                kk: 'Ақтар e6 шаршысында айырбастайды, f7 сарбазымен алуға мәжбүрсіз. Кейін g5 шаршысындағы ат e6 сарбазына шабуыл жасайды, ал патшаңыз панасыз қалады.',
              },
            },
          ],
        },
        {
          san: 'O-O',
          text: {
            en: 'The white king leaves the line of your queen, and the knight on c3 is no longer pinned. From now on it can jump.',
            ru: 'Белый король ушёл с линии вашего ферзя, и конь c3 больше не связан. С этой минуты он может прыгать.',
            kk: 'Ақ патша уәзіріңіздің диагоналінен кетті, c3 шаршысындағы ат енді байланбаған. Осы сәттен бастап ол секіре алады.',
          },
          squares: ['c3', 'g1'],
        },
        {
          san: 'e6',
          lead: {
            en: 'Your bishop is out. Now close the way of the white one to f7, and open the way for your other bishop.',
            ru: 'Ваш слон уже вышел. Теперь закройте белому дорогу к f7 и откройте путь своему второму слону.',
            kk: 'Піліңіз шығып алды. Енді ақ пілдің f7 шаршысына баратын жолын жауып, екінші піліңізге жол ашыңыз.',
          },
          text: {
            en: 'The bishop on c4 now looks at a wall, and yours on f8 can come out. Together with c6 this pawn keeps d5 closed.',
            ru: 'Слон c4 теперь смотрит в стену, а ваш на f8 может выйти. Вместе с пешкой c6 эта пешка держит поле d5 на замке.',
            kk: 'c4 пілі енді қабырғаға қарап қалды, ал сіздің f8 піліңіз шыға алады. Бұл сарбаз c6 сарбазымен бірге d5 шаршысын жауып тұр.',
          },
          arrows: [
            ['e6', 'd5'],
            ['f8', 'b4'],
          ],
          also: [
            {
              san: 'Nbd7',
              text: {
                en: 'A useful move that will come anyway: the knight guards e5. The pawn first is simpler, because it settles f7 for good.',
                ru: 'Полезный ход, он всё равно пригодится: конь держит e5. Но сначала пешкой проще: вопрос с f7 закрыт насовсем.',
                kk: 'Бәрібір керек болатын пайдалы жүріс: ат e5 шаршысын ұстайды. Бірақ алдымен сарбазбен оңайырақ: f7 мәселесі біржола шешіледі.',
              },
            },
          ],
          wrong: [
            {
              san: 'Bxc2',
              text: {
                en: 'The pawn is protected: the white queen takes the bishop. A pawn for a bishop is a bad trade.',
                ru: 'Пешка защищена: слона заберёт белый ферзь. Слон за пешку — плохая сделка.',
                kk: 'Сарбаз қорғалған: пілді ақ уәзір алады. Бір сарбаз үшін піл беру тиімсіз.',
              },
            },
            {
              san: 'Ne4',
              text: {
                en: 'White takes on f7 with check, then the knight on e4, and when your bishop takes back, Ng5+ picks it up as well.',
                ru: 'Белые возьмут на f7 с шахом, потом коня e4, а когда вы возьмёте слоном, Кg5+ заберёт и его.',
                kk: 'Ақтар f7 сарбазын шахпен алады, сосын e4 шаршысындағы атты, ал сіз пілмен қайтарып алсаңыз, Кg5+ жүрісімен оны да ұтады.',
              },
            },
          ],
        },
        {
          san: 'Bd2',
          text: {
            en: 'Quiet, but it has a point: the bishop stands behind the knight and looks through it at your queen. When the knight jumps to d5 or b5, she is attacked.',
            ru: 'Тихий ход с умыслом: слон встал за конём и смотрит сквозь него на вашего ферзя. Прыгнет конь на d5 или b5 — и ферзь под боем.',
            kk: 'Тыныш, бірақ астары бар жүріс: піл аттың артына тұрып, ол арқылы уәзіріңізге қарап тұр. Ат d5 не b5 шаршысына секірсе, уәзір шабуыл астында қалады.',
          },
          arrows: [
            ['d2', 'a5'],
            ['c3', 'd5'],
          ],
        },
        {
          san: 'Bb4',
          lead: {
            en: 'The knight on c3 is ready to uncover an attack on your queen. Put a piece between that can answer it.',
            ru: 'Конь c3 готов открыть нападение на ферзя. Поставьте между ними фигуру, которая сможет ответить.',
            kk: 'c3 шаршысындағы ат уәзіріңізге шабуыл ашуға дайын. Араға жауап бере алатын тас қойыңыз.',
          },
          text: {
            en: 'If the knight jumps now, your bishop takes on d2 and the queen is out of danger. From e7 it could not help her, and would be hit by Nd5 itself.',
            ru: 'Прыгнет конь — ваш слон возьмёт на d2, и ферзь вне опасности. С e7 он не помог бы и сам попал бы под удар после Кd5.',
            kk: 'Енді ат секірсе, піліңіз d2 пілін алады да, уәзірге қауіп қалмайды. Ол e7 шаршысында тұрса, көмектесе алмас еді, Кd5 жүрісінен кейін өзі де соққыға ұшырар еді.',
          },
          arrows: [['b4', 'd2']],
          also: [
            {
              san: 'Qc7',
              text: {
                en: 'The queen leaves before anything happens. In this line another piece comes out first.',
                ru: 'Ферзь уходит раньше, чем что-то случится. В этом варианте сначала выходит ещё одна фигура.',
                kk: 'Бірдеңе болғанша уәзір кетіп үлгереді. Бұл нұсқада алдымен тағы бір тас шығады.',
              },
            },
            {
              san: 'Nbd7',
              text: {
                en: 'Nd5 is met by Qd8, and the knight stands ready to take back on f6. Then the bishop on f8 waits a little.',
                ru: 'На Кd5 есть Фd8, а конь готов взять на f6. Только слон f8 тогда ещё подождёт.',
                kk: 'Кd5 жүрісіне Фd8 бар, ал ат f6 шаршысында қайтарып алуға дайын. Тек f8 пілі әлі күтеді.',
              },
            },
            {
              san: 'Be7',
              text: {
                en: 'Playable, but Nd5 comes at once: your queen goes home to d8, and the knight takes the bishop on e7. White then has both bishops.',
                ru: 'Играть можно, но сразу последует Кd5: ферзь уйдёт домой на d8, а конь возьмёт слона e7. У белых останутся оба слона.',
                kk: 'Ойнауға болады, бірақ бірден Кd5 жүреді: уәзір d8 шаршысына қайтады, ал ат e7 пілін алады. Ақтардың екі пілі де қалады.',
              },
            },
          ],
        },
        {
          san: 'a3',
          text: {
            en: 'The pawn asks your bishop to decide. Going back is what White hopes for: then the knight jumps and the queen is attacked.',
            ru: 'Пешка требует от слона решения. Белые надеются, что он отступит: тогда конь прыгнет, и ферзь под боем.',
            kk: 'Сарбаз пілден шешім талап етеді. Ақтар оның шегінгенін күтеді: сонда ат секіреді де, уәзір шабуыл астында қалады.',
          },
          arrows: [['a3', 'b4']],
        },
        {
          san: 'Bxc3',
          lead: {
            en: 'A pawn attacks your bishop. Do not retreat: remove the piece that threatens to jump.',
            ru: 'На слона напала пешка. Не отступайте, а уберите фигуру, которая грозит прыгнуть.',
            kk: 'Піліңізге сарбаз шабуыл жасады. Шегінбеңіз, секіргелі тұрған тасты жойыңыз.',
          },
          text: {
            en: 'The knight that wanted to jump is gone, and the idea of Bd2 with it. White keeps two bishops, but c6 and e6 leave the one on c4 little to do.',
            ru: 'Коня, который хотел прыгнуть, больше нет, а с ним и всей затеи с Сd2. У белых два слона, но пешки c6 и e6 оставляют слона c4 почти без дела.',
            kk: 'Секіргісі келген ат жоқ, онымен бірге Сd2 жүрісінің де мәні кетті. Ақтарда екі піл қалды, бірақ c6 мен e6 сарбаздары c4 піліне көп жұмыс қалдырмайды.',
          },
          squares: ['c3', 'c6', 'e6'],
          wrong: [
            {
              san: 'Bd6',
              text: {
                en: 'The knight goes to b5. The bishop on d2 attacks your queen, and once she has moved, the knight takes on d6.',
                ru: 'Конь идёт на b5. Слон d2 нападает на ферзя, а когда тот уйдёт, конь возьмёт на d6.',
                kk: 'Ат b5 шаршысына барады. d2 пілі уәзіріңізге шабуыл жасайды, уәзір кеткен соң ат d6 пілін алады.',
              },
            },
            {
              san: 'O-O',
              text: {
                en: 'The pawn takes your bishop and attacks the queen as well. She can take one pawn on b4, and you stay a piece down.',
                ru: 'Пешка возьмёт слона и заодно нападёт на ферзя. Одну пешку на b4 он заберёт, но фигуры вам не вернуть.',
                kk: 'Сарбаз пілді алып, уәзірге де шабуыл жасайды. Уәзір b4 шаршысында бір сарбаз алады, бірақ піл қайтпайды.',
              },
            },
          ],
        },
        {
          san: 'Bxc3',
          text: {
            en: 'White takes back with the bishop, and it attacks your queen. It is the last time in this line that she has to move.',
            ru: 'Белые взяли слоном, и он напал на ферзя. В этом варианте это последний раз, когда ему приходится уходить.',
            kk: 'Ақтар пілмен қайтарып алды, ол уәзіріңізге шабуыл жасап тұр. Бұл нұсқада уәзірдің кетуіне соңғы рет тура келеді.',
          },
          arrows: [['c3', 'a5']],
        },
        {
          san: 'Qc7',
          lead: {
            en: 'The queen is attacked once more. Find her a quiet place behind the pawns that still looks at e5.',
            ru: 'Ферзь снова под боем. Найдите ему спокойное место за пешками, откуда видно e5.',
            kk: 'Уәзір тағы да шабуыл астында. Сарбаздардың артынан e5 шаршысы көрінетін тыныш орын табыңыз.',
          },
          text: {
            en: 'She used the way home that c6 opened. Here no white piece reaches her easily, and a white knight on e5 can be taken or driven off.',
            ru: 'Вот и пригодилась дорога, которую открыл ход c6. Здесь ферзя трудно достать, а белого коня на e5 можно будет разменять или прогнать.',
            kk: 'c6 жүрісі ашқан жол осы жерде керек болды. Мұнда уәзірге жету қиын, ал e5 шаршысына келген ақ атты айырбастауға не қууға болады.',
          },
          arrows: [['c7', 'e5']],
          also: [
            {
              san: 'Qd8',
              text: {
                en: 'Safe as well. She only does less there: from the seventh rank she watches e5 and leaves the last rank to the rooks.',
                ru: 'Тоже безопасно. Просто дел у него там меньше: с седьмой горизонтали он держит e5 и не мешает ладьям.',
                kk: 'Бұл да қауіпсіз. Тек ол жерде пайдасы азырақ: 7-көлденең жолдан e5 шаршысын бақылап, тураларға кедергі болмайды.',
              },
            },
          ],
        },
      ],
      end: {
        text: {
          en: 'White has a little more room and two bishops; you have no weakness and nothing hanging. Castle, bring the knight from b8 to d7 and a rook to d8. Then play c5: once the pawn on d4 is exchanged, your game is free.',
          ru: 'У белых чуть больше места и два слона, у вас нет слабостей и ничего не висит. Рокируйтесь, выведите коня с b8 на d7, ладью поставьте на d8. Затем играйте c5: когда пешка d4 разменяется, вам станет свободно.',
          kk: 'Ақтардың орны сәл кең және екі пілі бар, ал сізде әлсіз жер де, қорғаусыз тас та жоқ. Рокировка жасаңыз, b8 шаршысындағы атты d7, тураны d8 шаршысына қойыңыз. Содан кейін c5 жүріңіз: d4 сарбазы айырбасталса, ойыныңыз кеңиді.',
        },
        arrows: [
          ['e8', 'g8'],
          ['b8', 'd7'],
          ['c6', 'c5'],
        ],
      },
    },
    {
      id: 'queen-hunt',
      kind: 'line',
      title: {
        en: 'They hunt the queen: Bc4, d3, Bd2',
        ru: 'Охота на ферзя: Сc4, d3, Сd2',
        kk: 'Уәзірді қуу: Сc4, d3, Сd2',
      },
      about: {
        en: 'White leaves the pawn at home and brings the bishop to c4 first. This is how players go who like quick attacks on f7 and on the queen. One discovered attack decides many such games, and here you learn to see it coming.',
        ru: 'Белые не спешат с d4 и сначала выводят слона на c4. Так играют те, кто любит быстрые нападения на f7 и на ферзя. Многие такие партии решает одно вскрытое нападение, и здесь вы научитесь замечать его заранее.',
        kk: 'Ақтар d4 жүрісіне асықпай, алдымен пілін c4 шаршысына шығарады. f7 сарбазына және уәзірге тез шабуылдағанды ұнататындар осылай ойнайды. Мұндай партиялардың көбін бір ашық шабуыл шешеді, оны алдын ала көруді осы жерде үйренесіз.',
      },
      from: { line: 'main', move: '3... Qa5' },
      moves: [
        {
          san: 'Bc4',
          text: {
            en: 'The bishop looks at f7, and White dreams of a queen beside it. From h5 it will not come: your queen on a5 guards that square along the rank.',
            ru: 'Слон смотрит на f7, и белые мечтают добавить к нему ферзя. С h5 не выйдет: это поле по горизонтали держит ваш ферзь с a5.',
            kk: 'Піл f7 сарбазына қарап тұр, ақтар оған уәзірін қосуды армандайды. h5 шаршысынан болмайды: оны a5 уәзіріңіз көлденең жолмен бақылап тұр.',
          },
          arrows: [
            ['c4', 'f7'],
            ['a5', 'h5'],
          ],
        },
        {
          san: 'Nf6',
          lead: {
            en: 'A white queen on f3 would look at f7 as well. Put a piece in her way.',
            ru: 'С f3 белый ферзь тоже увидел бы f7. Поставьте фигуру у него на пути.',
            kk: 'Ақ уәзір f3 шаршысына келсе, f7 сарбазын да көрер еді. Жолына тас қойыңыз.',
          },
          text: {
            en: 'A queen on f3 now looks at your knight and not at f7. And you stay calm: the bishop on c4 alone can do nothing.',
            ru: 'Теперь ферзь с f3 увидел бы только коня, а не f7. Можно не волноваться: один слон на c4 ничего не сделает.',
            kk: 'Енді f3 шаршысындағы уәзір f7 сарбазын емес, атыңызды ғана көреді. Абыржымаңыз: c4 пілі жалғыз өзі ештеңе істей алмайды.',
          },
          squares: ['f3', 'f6', 'f7'],
          also: [
            {
              san: 'Bf5',
              text: {
                en: 'The bishop may come out now. The knight first is a little safer, because it also covers d5 and blocks the way to f7.',
                ru: 'Слона можно вывести и сейчас. С конём чуть надёжнее: он держит ещё и d5 и закрывает дорогу к f7.',
                kk: 'Пілді қазір де шығаруға болады. Атпен сәл сенімдірек: ол d5 шаршысын да ұстайды, f7 сарбазына баратын жолды да жабады.',
              },
            },
            {
              san: 'c6',
              text: {
                en: 'It fits our set-up and will be your next move. The knight goes first because it develops a piece.',
                ru: 'Ход из нашей расстановки, он и будет следующим. Конь идёт первым, потому что это развитие.',
                kk: 'Біздің орналасуымызға сай жүріс, келесі жүрісіңіз де осы болады. Ат алдымен шығады, себебі ол тас өрістетеді.',
              },
            },
          ],
          wrong: [
            {
              san: 'b5',
              text: {
                en: 'The bishop does not retreat, it takes on f7 with check. After the king takes, the queen checks on h5 and d5 and picks up your rook on a8.',
                ru: 'Слон не отступит, а возьмёт на f7 с шахом. Король возьмёт, а ферзь даст шахи с h5 и d5 и заберёт ладью a8.',
                kk: 'Піл шегінбейді, f7 сарбазын шахпен алады. Патша алған соң уәзір h5 пен d5 шаршыларынан шах беріп, a8 тураңызды алады.',
              },
            },
            {
              san: 'e5',
              text: {
                en: 'The pawn closes the rank your queen looks along. Now the white queen may go to h5, and mate on f7 is threatened.',
                ru: 'Пешка перекрыла горизонталь, по которой смотрел ваш ферзь. Теперь белый ферзь выйдет на h5 с угрозой мата на f7.',
                kk: 'Сарбаз уәзіріңіз қарап тұрған көлденең жолды жауып қойды. Енді ақ уәзір h5 шаршысына шығып, f7 шаршысында мат қаупін төндіреді.',
              },
            },
          ],
        },
        {
          san: 'd3',
          text: {
            en: 'It looks shy, but it opens the way for the other bishop. Watch where that one goes: d2, right behind the knight.',
            ru: 'Ход выглядит робким, но он открыл дорогу второму слону. Следите, куда тот пойдёт: на d2, прямо за коня.',
            kk: 'Жасқаншақ көрінгенімен, бұл жүріс екінші пілге жол ашты. Оның қайда баратынын қадағалаңыз: d2, яғни аттың дәл артына.',
          },
          arrows: [['c1', 'd2']],
        },
        {
          san: 'c6',
          lead: {
            en: 'Look at the way from your queen back to d8. One of your own pawns stands in it.',
            ru: 'Посмотрите на путь ферзя обратно к d8. На нём стоит ваша собственная пешка.',
            kk: 'Уәзіріңіздің d8 шаршысына қайтар жолына қараңыз. Оның үстінде өз сарбазыңыз тұр.',
          },
          text: {
            en: 'The way back is open: b6, c7, d8. Do it now, before the bishop is on d2, because after that you will want to spend the move on the queen herself.',
            ru: 'Дорога назад открыта: b6, c7, d8. Сделайте это сейчас, пока слон не встал на d2: потом ход понадобится уже самому ферзю.',
            kk: 'Кері жол ашылды: b6, c7, d8. Мұны піл d2 шаршысына тұрғанша жасаңыз: одан кейін жүріс уәзірдің өзіне керек болады.',
          },
          arrows: [['a5', 'd8']],
          squares: ['b6', 'c7', 'd8'],
          also: [
            {
              san: 'Bg4',
              text: {
                en: 'A good move with an attack on the white queen. After Ne2 she is safe, though, and yours still has no way home.',
                ru: 'Хороший ход с нападением на белого ферзя. Но после Кe2 ему ничего не грозит, а у вашего всё ещё нет дороги домой.',
                kk: 'Ақ уәзірге шабуыл жасайтын жақсы жүріс. Бірақ Кe2 жүрісінен кейін оған қауіп жоқ, ал сіздің уәзіріңізде әлі қайтар жол жоқ.',
              },
            },
          ],
          wrong: [
            {
              san: 'e5',
              text: {
                en: 'White plays Nf3 and attacks the pawn. Your queen has to guard it, and just then Bd2 threatens to attack her.',
                ru: 'Белые сыграют Кf3 и нападут на пешку. Ферзю придётся её защищать, и тут Сd2 создаёт угрозу ему самому.',
                kk: 'Ақтар Кf3 жүріп, сарбазға шабуыл жасайды. Уәзір оны қорғауға мәжбүр болады, дәл сол кезде Сd2 оның өзіне қауіп төндіреді.',
              },
            },
          ],
        },
        {
          san: 'Bd2',
          text: {
            en: 'Here it is. If the knight moves now, the bishop attacks your queen, and the knight may hit something else at the same time. That is a discovered attack.',
            ru: 'Вот оно. Стоит коню уйти, как слон нападёт на ферзя, а сам конь в тот же миг может ударить ещё куда-нибудь. Это и есть вскрытое нападение.',
            kk: 'Міне, сол сәт. Ат кетсе, піл уәзіріңізге шабуыл жасайды, ал аттың өзі сол мезетте басқа жерге де соққы бере алады. Ашық шабуыл деген осы.',
          },
          arrows: [
            ['d2', 'a5'],
            ['c3', 'd5'],
          ],
          squares: ['c3'],
        },
        {
          san: 'Qc7',
          lead: {
            en: 'Do not wait for the knight to jump. Take your queen off the diagonal of that bishop.',
            ru: 'Не ждите прыжка коня. Уберите ферзя с диагонали этого слона.',
            kk: 'Аттың секіргенін күтпеңіз. Уәзірді сол пілдің диагоналінен әкетіңіз.',
          },
          text: {
            en: 'The queen left in time, and the bishop on d2 looks at an empty square. From her new place she keeps the white knights out of e5 and helps your pawns in the centre.',
            ru: 'Ферзь ушёл вовремя, и слон d2 смотрит в пустоту. С нового места он не пускает коня на e5 и поддержит ваши пешки в центре.',
            kk: 'Уәзір дер кезінде кетті, d2 пілі бос шаршыға қарап қалды. Жаңа орнынан ол атты e5 шаршысына жібермейді және орталықтағы сарбаздарыңызды қолдайды.',
          },
          arrows: [['c7', 'e5']],
          squares: ['a5'],
          also: [
            {
              san: 'Nbd7',
              text: {
                en: 'It holds: after Nd5 the queen goes to d8, and a knight takes back on f6. But she has to leave a5 sooner or later.',
                ru: 'Держится: после Кd5 ферзь уйдёт на d8, а на f6 возьмёт конь. Но с a5 ему рано или поздно всё равно уходить.',
                kk: 'Бұл да шыдайды: Кd5 жүрісінен кейін уәзір d8 шаршысына кетеді, f6 шаршысында ат алады. Бірақ a5 шаршысынан ерте ме, кеш пе, кету керек.',
              },
            },
          ],
          wrong: [
            {
              san: 'Bf5',
              text: {
                en: 'The knight jumps to d5 and the bishop attacks your queen. She gets home, but the knight takes on f6 with check and your pawns are doubled.',
                ru: 'Конь прыгает на d5, а слон нападает на ферзя. Домой он успеет, но конь возьмёт на f6 с шахом, и пешки у вас сдвоены.',
                kk: 'Ат d5 шаршысына секіреді, піл уәзірге шабуыл жасайды. Уәзір үйіне жетеді, бірақ ат f6 шаршысында шахпен алып, сарбаздарыңыз қосарланып қалады.',
              },
            },
            {
              san: 'e5',
              text: {
                en: 'White attacks the pawn twice, with Nf3 and Qe2. While you defend it, the queen on a5 is still in the bishop’s sight.',
                ru: 'Белые нападут на пешку дважды: Кf3 и Фe2. Пока вы её защищаете, ферзь a5 всё ещё под прицелом слона.',
                kk: 'Ақтар сарбазға екі рет шабуыл жасайды: Кf3 және Фe2. Сіз оны қорғап жатқанда, a5 уәзірі әлі пілдің нысанасында тұрады.',
              },
            },
          ],
        },
        {
          san: 'Nf3',
          text: {
            en: 'White goes on developing. The knight looks at g5: together with the bishop on c4 it would attack f7 twice.',
            ru: 'Белые развиваются дальше. Конь поглядывает на g5: вместе со слоном c4 он напал бы на f7 дважды.',
            kk: 'Ақтар тастарын өрістетуді жалғастырды. Ат g5 шаршысына көз тігіп тұр: c4 пілімен бірге f7 сарбазына екі тас шабуыл жасар еді.',
          },
          arrows: [
            ['f3', 'g5'],
            ['c4', 'f7'],
          ],
        },
        {
          san: 'Bg4',
          lead: {
            en: 'Your bishop can still leave home before a pawn stands on e6. Let it hold a white knight fast.',
            ru: 'Слон ещё успевает выйти, пока на e6 нет пешки. Пусть он удержит белого коня на месте.',
            kk: 'e6 шаршысына сарбаз тұрғанша піліңіз шығып үлгереді. Ол ақ атты орнында ұстап тұрсын.',
          },
          text: {
            en: 'The knight is pinned: if it goes to g5, your bishop takes the queen on d1. Next comes e6, and f7 has nothing more to fear.',
            ru: 'Конь связан: пойдёт на g5 — ваш слон возьмёт ферзя d1. Следующим будет e6, и за f7 можно больше не бояться.',
            kk: 'Ат байланды: g5 шаршысына кетсе, піліңіз d1 уәзірін алады. Келесі жүріс — e6, сонда f7 үшін қорқудың қажеті болмайды.',
          },
          arrows: [['g4', 'd1']],
          squares: ['f3'],
          also: [
            {
              san: 'Bf5',
              text: {
                en: 'Our usual square, and fine here too. The pin is a little more annoying for White, because the knight wanted to go to g5.',
                ru: 'Наше обычное поле, и здесь оно тоже годится. Но связка белым чуть неприятнее: конь-то хотел на g5.',
                kk: 'Біздің үйреншікті шаршымыз, мұнда да жарайды. Бірақ байлам ақтарға жайсыздау: ат g5 шаршысына бармақ еді ғой.',
              },
            },
            {
              san: 'e6',
              text: {
                en: 'f7 is safe at once. But then the bishop stays behind this pawn, and you had time to bring it out.',
                ru: 'Крепко: за f7 сразу спокойно. Но слон останется за этой пешкой, а вывести его вы успевали.',
                kk: 'Берік: f7 бірден қауіпсіз. Бірақ піл осы сарбаздың артында қалады, ал оны шығарып үлгерер едіңіз.',
              },
            },
          ],
          wrong: [
            {
              san: 'g6',
              text: {
                en: 'The knight goes to g5 and f7 is attacked twice. You must play e6, and now f6 and d6 are full of holes for the white knights.',
                ru: 'Конь идёт на g5, и f7 атакована дважды. Приходится играть e6, а поля f6 и d6 остаются дырами для белых коней.',
                kk: 'Ат g5 шаршысына барады да, f7 сарбазын екі тас шабуылдайды. e6 жүруге мәжбүрсіз, ал f6 мен d6 шаршылары ақ аттарға ашық қалады.',
              },
            },
          ],
        },
        {
          san: 'h3',
          text: {
            en: 'White asks at once: exchange or retreat? Exchanging is not bad, but the pin is worth keeping while it costs nothing.',
            ru: 'Белые сразу спрашивают: размен или отступление? Менять не страшно, но связку стоит сохранить, раз это ничего не стоит.',
            kk: 'Ақтар бірден сұрақ қояды: айырбас па, шегіну ме? Айырбас та қорқынышты емес, бірақ тегін тұрғанда байламды сақтаған жөн.',
          },
          arrows: [['h3', 'g4']],
        },
        {
          san: 'Bh5',
          lead: {
            en: 'Your bishop is attacked. Keep the knight pinned and step back along the same diagonal.',
            ru: 'Слон под боем. Сохраните связку: отступите по той же диагонали.',
            kk: 'Піліңіз шабуыл астында. Байламды сақтаңыз: сол диагональ бойымен шегініңіз.',
          },
          text: {
            en: 'The knight is still pinned. White can only end that by pushing g4, and each such pawn makes the white king’s house draughty.',
            ru: 'Конь по-прежнему связан. Избавиться от этого можно только ходом g4, а каждая такая пешка оголяет дом белого короля.',
            kk: 'Ат бұрынғыша байлаулы. Одан тек g4 жүрісімен құтылуға болады, ал мұндай әр сарбаз ақ патшаның үйін ашып тастайды.',
          },
          arrows: [['h5', 'd1']],
          squares: ['g4'],
          also: [
            {
              san: 'Bxf3',
              text: {
                en: 'The queen takes back, you play e6 and are solid. White has the two bishops for it.',
                ru: 'Белые возьмут ферзём, вы сыграете e6 и стоите крепко. Зато у белых два слона.',
                kk: 'Ақтар уәзірмен алады, сіз e6 жүріп, берік тұрасыз. Есесіне ақтарда екі піл қалады.',
              },
            },
          ],
          wrong: [
            {
              san: 'Be6',
              text: {
                en: 'The bishops are exchanged, and your f-pawn lands on e6. White plays Qe2 and attacks it, and your king stands on an open diagonal.',
                ru: 'Слоны размениваются, и ваша пешка f оказывается на e6. Белые нападут на неё ходом Фe2, а король остался без прикрытия.',
                kk: 'Пілдер айырбасталады, f сарбазыңыз e6 шаршысына түседі. Ақтар Фe2 жүріп, оған шабуыл жасайды, ал патшаңыз ашық қалады.',
              },
            },
          ],
        },
        {
          san: 'g4',
          text: {
            en: 'The pin is broken, but look at the squares behind these pawns. On the king’s side White has no safe house any more.',
            ru: 'Связка снята, но посмотрите на поля позади этих пешек. Надёжного дома на королевском фланге у белых больше нет.',
            kk: 'Байлам бұзылды, бірақ осы сарбаздардың артындағы шаршыларға қараңыз. Патша қанатында ақтардың сенімді үйі қалмады.',
          },
          arrows: [['g4', 'h5']],
          squares: ['f3', 'h3', 'g1'],
        },
        {
          san: 'Bg6',
          lead: {
            en: 'The bishop has to go back again. Two of your pawns can protect it: where?',
            ru: 'Слону снова отступать. Где его защитят сразу две ваши пешки?',
            kk: 'Піл тағы да шегінуі керек. Оны екі сарбазыңыз бірдей қорғайтын жер қайда?',
          },
          text: {
            en: 'The pawns on f7 and h7 protect the bishop, and it looks at d3 and e4. You have lost nothing, and White has pawns on g4 and h3 that cannot go back.',
            ru: 'Слона защищают пешки f7 и h7, а сам он смотрит на e4 и d3. Вы ничего не потеряли, а белые пешки с g4 и h3 назад уже не вернутся.',
            kk: 'Пілді f7 мен h7 сарбаздары қорғап тұр, ал ол e4 пен d3 шаршыларына қарайды. Сіз ештеңе жоғалтқан жоқсыз, ал ақтардың g4 пен h3 сарбаздары енді артқа қайтпайды.',
          },
          arrows: [['g6', 'd3']],
          wrong: [
            {
              san: 'Nxg4',
              text: {
                en: 'After hxg4 and Bxg4 White takes on f7 with check. If the king takes, Ng5+ uncovers the queen against your bishop.',
                ru: 'После h:g4 и С:g4 белые возьмут на f7 с шахом. Возьмёте королём — Кg5+ откроет ферзя против вашего слона.',
                kk: 'h:g4 мен С:g4 жүрістерінен кейін ақтар f7 сарбазын шахпен алады. Патша алса, Кg5+ піліңізге қарсы ақ уәзірдің жолын ашады.',
              },
            },
          ],
        },
      ],
      end: {
        text: {
          en: 'The hunt is over, and your queen is safe. Play e6 and Nbd7. White can hardly castle short behind the pawns on g4 and h3; if the king goes to c1, push b5 with an attack on the bishop, and then a5.',
          ru: 'Охота окончена, ферзь цел. Играйте e6 и Кbd7. За пешками g4 и h3 белым уже не спрятаться короткой рокировкой, а если король уйдёт на c1, двигайте b5 с нападением на слона, а потом a5.',
          kk: 'Қуғын бітті, уәзіріңіз аман. e6 мен Кbd7 жүріңіз. g4 пен h3 сарбаздарының артына ақтар қысқа рокировка жасап тығыла алмайды, ал патша c1 шаршысына кетсе, пілге шабуыл жасап b5, содан кейін a5 жүріңіз.',
        },
        arrows: [
          ['e7', 'e6'],
          ['b8', 'd7'],
          ['b7', 'b5'],
        ],
      },
    },
    {
      id: 'knight-f3',
      kind: 'line',
      title: {
        en: 'The queen may stay: 3. Nf3',
        ru: 'Ферзь может остаться: 3. Кf3',
        kk: 'Уәзір орнында қалады: 3. Кf3',
      },
      about: {
        en: 'White develops the other knight, and nothing attacks your queen. So she stays in the middle and works: with a bishop on g4, a knight on c6 and long castling everything you have looks at d4.',
        ru: 'Белые развивают другого коня, и на ферзя никто не нападает. Значит, он остаётся в центре и работает: слон на g4, конь на c6, длинная рокировка — и все ваши фигуры смотрят на d4.',
        kk: 'Ақтар басқа атын шығарады, уәзіріңізге ешкім шабуыл жасамайды. Демек, ол орталықта қалып, жұмыс істейді: піл g4, ат c6 шаршысында, ұзын рокировка, сонда барлық тасыңыз d4 шаршысына қарайды.',
      },
      from: { line: 'main', move: '2... Qxd5' },
      moves: [
        {
          san: 'Nf3',
          text: {
            en: 'A calm move, but it lets the chance go: your queen is not attacked, and you have a free move to develop.',
            ru: 'Спокойный ход, но шанс упущен: ферзь не под боем, и у вас есть свободный ход на развитие.',
            kk: 'Сабырлы жүріс, бірақ мүмкіндік кетіп қалды: уәзіріңізге шабуыл жоқ, тас өрістетуге бос жүрісіңіз бар.',
          },
          squares: ['c3', 'd5'],
        },
        {
          san: 'Bg4',
          lead: {
            en: 'Nobody attacks your queen, so use the move for a bishop. The knight on f3 is a good target.',
            ru: 'На ферзя никто не нападает, так что ход можно отдать слону. Хорошая цель — конь f3.',
            kk: 'Уәзірге ешкім шабуыл жасаған жоқ, жүрісті пілге жұмсаңыз. f3 шаршысындағы ат — жақсы нысана.',
          },
          text: {
            en: 'Bishop and queen both look at f3, and the knight is pinned to its queen. If White plays Nc3 all the same, do not take on f3: the knight would take your queen. Give a check from e6, and the queen gets away without losing time.',
            ru: 'На f3 смотрят и слон, и ферзь, а конь связан: за ним белый ферзь. Если белые всё же ответят Кc3, на f3 не берите: конь возьмёт вашего ферзя. Дайте шах с e6, и ферзь уйдёт без потери времени.',
            kk: 'f3 шаршысына піл де, уәзір де қарап тұр, ат байланған: артында ақ уәзір. Ақтар бәрібір Кc3 жүрсе, f3 шаршысында алмаңыз: ат уәзіріңізді алады. e6 шаршысынан шах беріңіз, сонда уәзір уақыт жоғалтпай кетеді.',
          },
          arrows: [
            ['g4', 'd1'],
            ['d5', 'f3'],
          ],
          also: [
            {
              san: 'Nf6',
              text: {
                en: 'Sound development. But then Nc3 comes with a gain of time, and you have not made use of the free move.',
                ru: 'Здоровое развитие. Но тогда Кc3 придёт с нападением на ферзя, а свободный ход вы толком не использовали.',
                kk: 'Дұрыс өрістету. Бірақ онда Кc3 уәзірге шабуылмен келеді, ал бос жүрісті толық пайдаланбаған боласыз.',
              },
            },
          ],
          wrong: [
            {
              san: 'Qe4+',
              text: {
                en: 'The bishop covers on e2, White can castle, and Nc3 will attack your queen on e4. The check has only helped White.',
                ru: 'Слон закроется на e2, белые готовы к рокировке, а Кc3 нападёт на ферзя e4. Шах помог только белым.',
                kk: 'Піл e2 шаршысында жабады, ақтар рокировкаға дайын, ал Кc3 e4 уәзіріңізге шабуыл жасайды. Бұл шах тек ақтарға көмектесті.',
              },
            },
            {
              san: 'e5',
              text: {
                en: 'White answers Nc3, and your queen has two worries at once: she is attacked, and she must keep protecting e5.',
                ru: 'Белые ответят Кc3, и у ферзя сразу две заботы: на него напали, а ему ещё надо защищать e5.',
                kk: 'Ақтар Кc3 деп жауап береді де, уәзірдің екі бірдей уайымы болады: өзіне шабуыл жасалды, әрі e5 сарбазын қорғау керек.',
              },
            },
          ],
        },
        {
          san: 'Be2',
          text: {
            en: 'The bishop steps between, and the pin is lifted. White can castle on the next move. The centre is still empty: d4 is where the fight will be.',
            ru: 'Слон встал между ними, и связки больше нет. Следующим ходом белые рокируются. А центр ещё пуст: борьба пойдёт за d4.',
            kk: 'Піл араға тұрып, байламды шешті. Ақтар келесі жүрісте рокировка жасай алады. Орталық әлі бос: күрес d4 шаршысы үшін болады.',
          },
          squares: ['e2', 'd4'],
        },
        {
          san: 'Nc6',
          lead: {
            en: 'White will want a pawn on d4. Develop a piece that looks at that square.',
            ru: 'Белые захотят поставить пешку на d4. Выведите фигуру, которая смотрит на это поле.',
            kk: 'Ақтар d4 шаршысына сарбаз қойғысы келеді. Сол шаршыға қарап тұратын тасты шығарыңыз.',
          },
          text: {
            en: 'Knight and queen watch d4, and nothing stands between your king and the rook on a8 any more. A few moves, and nearly all your pieces play.',
            ru: 'Конь и ферзь держат d4, а между королём и ладьёй a8 никого не осталось. Всего несколько ходов, и играют почти все ваши фигуры.',
            kk: 'Ат пен уәзір d4 шаршысын бақылайды, ал патша мен a8 турасының арасында ешкім қалмады. Бірнеше жүрісте-ақ тастарыңыздың көбі ойынға қосылды.',
          },
          arrows: [
            ['c6', 'd4'],
            ['d5', 'd4'],
            ['e8', 'c8'],
          ],
          also: [
            {
              san: 'Nf6',
              text: {
                en: 'Sound, but it looks at e4 and d5 and not at d4. For the pressure on that pawn you want the other knight.',
                ru: 'Надёжно, но этот конь смотрит на e4 и d5, а не на d4. Для давления на эту пешку нужен другой.',
                kk: 'Сенімді, бірақ бұл ат d4 шаршысына емес, e4 пен d5 шаршыларына қарайды. Сол сарбазға қысым жасау үшін екінші ат керек.',
              },
            },
          ],
          wrong: [
            {
              san: 'Bxf3',
              text: {
                en: 'The white bishop takes back and stands on a fine diagonal: your queen is attacked, and b7 behind her. You gave the bishop for nothing.',
                ru: 'Белый слон возьмёт и встанет на прекрасную диагональ: под боем ферзь, а за ним пешка b7. Слона вы отдали ни за что.',
                kk: 'Ақ піл қайтарып алып, тамаша диагональға тұрады: уәзіріңіз шабуыл астында, артында b7 сарбазы. Пілді босқа айырбастадыңыз.',
              },
            },
          ],
        },
        {
          san: 'd4',
          text: {
            en: 'The pawn takes the centre. Knight and queen protect it, but the knight can be exchanged, and your queen stands right in front of it.',
            ru: 'Пешка заняла центр. Её защищают конь и ферзь, но коня можно разменять, а ваш ферзь стоит прямо перед ней.',
            kk: 'Сарбаз орталықты алды. Оны ат пен уәзір қорғап тұр, бірақ атты айырбастауға болады, ал уәзіріңіз сарбаздың дәл алдында.',
          },
          arrows: [
            ['d5', 'd4'],
            ['c6', 'd4'],
          ],
        },
        {
          san: 'O-O-O',
          lead: {
            en: 'One rook could join the attack on d4 this very move, and your king would be safer too.',
            ru: 'Одна ладья может вступить в игру против d4 прямо сейчас, а король заодно окажется в безопасности.',
            kk: 'Бір тураңыз d4 сарбазына қарсы дәл қазір қосыла алады, патшаңыз да қауіпсіз болады.',
          },
          text: {
            en: 'The rook stands behind the queen, against d4. And the king has left e8: now a bishop that takes on c6 gives no check, so your threat to win d4 is real.',
            ru: 'Ладья встала за ферзём, против d4. И король ушёл с e8: теперь взятие слоном на c6 не будет шахом, и угроза выиграть d4 настоящая.',
            kk: 'Тура уәзірдің артына, d4 сарбазына қарсы тұрды. Патша да e8 шаршысынан кетті: енді піл c6 шаршысында алса, шах болмайды, яғни d4 сарбазын ұту қаупі шын.',
          },
          arrows: [
            ['d8', 'd4'],
            ['c6', 'd4'],
          ],
          also: [
            {
              san: 'Nf6',
              text: {
                en: 'Just as good, and usually it comes to the same thing. Castling first brings the rook against d4 one move sooner.',
                ru: 'Ничуть не хуже, и обычно всё сводится к тому же. Но рокировка ходом раньше ставит ладью против d4.',
                kk: 'Бұл да кем емес, көбіне сол позицияға алып келеді. Бірақ рокировка тураны d4 сарбазына қарсы бір жүріс ерте қояды.',
              },
            },
          ],
          wrong: [
            {
              san: 'Bxf3',
              text: {
                en: 'The bishop takes back and hits your queen. If she takes on d4, White takes on c6 with check, and then your queen.',
                ru: 'Белый слон возьмёт и нападёт на ферзя. Если тот возьмёт на d4, белые возьмут на c6 с шахом, а потом и ферзя.',
                kk: 'Ақ піл қайтарып алып, уәзірге шабуыл жасайды. Уәзір d4 сарбазын алса, ақтар c6 шаршысында шахпен алады, содан кейін уәзірді де алады.',
              },
            },
          ],
        },
        {
          san: 'Be3',
          text: {
            en: 'One more guard for d4. White wants to castle now and then drive your queen away with c4.',
            ru: 'Ещё один защитник для d4. Теперь белые хотят рокироваться, а потом прогнать ферзя ходом c4.',
            kk: 'd4 сарбазына тағы бір қорғаушы. Енді ақтар рокировка жасап, содан кейін уәзіріңізді c4 жүрісімен қумақ.',
          },
          arrows: [
            ['e3', 'd4'],
            ['c2', 'c4'],
          ],
        },
        {
          san: 'e5',
          lead: {
            en: 'All your pieces look at d4, and no pawn has helped yet. The white king is still in the centre: open the game.',
            ru: 'На d4 смотрят все ваши фигуры, а пешки ещё не помогали. Белый король пока в центре: вскрывайте игру.',
            kk: 'd4 сарбазына барлық тасыңыз қарап тұр, ал сарбаздарыңыз әлі көмектескен жоқ. Ақ патша әзірге орталықта: ойынды ашыңыз.',
          },
          text: {
            en: 'You strike before White has castled. If White takes on e5, the queens come off, then Bxf3 and your knight takes the pawn back: level and simple.',
            ru: 'Вы бьёте, пока белые не рокировались. Возьмут на e5 — ферзи разменяются, затем С:f3, и ваш конь отыграет пешку: равно и просто.',
            kk: 'Ақтар рокировка жасағанша соққы бересіз. Олар e5 сарбазын алса, уәзірлер айырбасталады, сосын С:f3, ал атыңыз сарбазды қайтарып алады: тең әрі түсінікті.',
          },
          arrows: [['e5', 'd4']],
          also: [
            {
              san: 'Nf6',
              text: {
                en: 'Playable, but White gets the time to drive your queen off with c4. The blow in the centre is stronger while the king is on e1.',
                ru: 'Играть можно, но белые успеют прогнать ферзя ходом c4. Удар в центре сильнее, пока король стоит на e1.',
                kk: 'Ойнауға болады, бірақ ақтар c4 жүрісімен уәзірді қуып үлгереді. Патша e1 шаршысында тұрғанда орталыққа соққы күштірек.',
              },
            },
          ],
          wrong: [
            {
              san: 'Nb4',
              text: {
                en: 'The jump aims at c2, but the white queen protects it, and a3 sends the knight back where it came from.',
                ru: 'Прыжок нацелен на c2, но эту пешку защищает белый ферзь, а ход a3 отправит коня туда, откуда он пришёл.',
                kk: 'Бұл секіріс c2 сарбазын көздейді, бірақ оны ақ уәзір қорғап тұр, ал a3 жүрісі атты келген жеріне қайтарады.',
              },
            },
            {
              san: 'Bxf3',
              text: {
                en: 'Too early: the bishop on e3 holds d4, and after Bxf3 your queen is the one that has to run.',
                ru: 'Рано: пешку d4 держит слон e3, а после С:f3 убегать придётся вашему ферзю.',
                kk: 'Ерте: d4 сарбазын e3 пілі ұстап тұр, ал С:f3 жүрісінен кейін уәзіріңіз қашуға мәжбүр болады.',
              },
            },
          ],
        },
        {
          san: 'c4',
          text: {
            en: 'The pawn chases your queen, and the next one wants to go to d5 and hit the knight. You need a move that White has to answer.',
            ru: 'Пешка гонит ферзя, а следующая хочет на d5, чтобы ударить по коню. Нужен ход, на который белым придётся отвечать.',
            kk: 'Сарбаз уәзіріңізді қуды, ал келесісі d5 шаршысына барып, атқа соққы бермек. Ақтар жауап беруге мәжбүр болатын жүріс керек.',
          },
          arrows: [
            ['c4', 'd5'],
            ['d4', 'd5'],
          ],
        },
        {
          san: 'Qa5+',
          lead: {
            en: 'The queen must leave. Find a square from which White gets no time to push d5.',
            ru: 'Ферзю надо уходить. Найдите поле, с которого у белых не будет времени на d5.',
            kk: 'Уәзір кетуі керек. Ақтарға d5 жүруге уақыт қалдырмайтын шаршы табыңыз.',
          },
          text: {
            en: 'It is check, so White has to answer it and the pawn does not get to d5 yet. A quiet retreat would let it come with an attack on your knight.',
            ru: 'Это шах: белым надо отвечать, и на d5 пешка пока не успевает. При тихом отступлении она пришла бы туда с нападением на коня.',
            kk: 'Бұл — шах: ақтар жауап беруге мәжбүр, сарбаз d5 шаршысына әзірге үлгермейді. Жай шегінсеңіз, ол атыңызға шабуылмен келер еді.',
          },
          arrows: [['a5', 'e1']],
          wrong: [
            {
              san: 'Qd7',
              text: {
                en: 'The pawn goes to d5 at once: your knight is attacked, and the file on which rook and queen worked is closed.',
                ru: 'Пешка сразу идёт на d5: конь под боем, а вертикаль, на которой работали ладья и ферзь, закрыта.',
                kk: 'Сарбаз бірден d5 шаршысына барады: ат шабуыл астында, ал тура мен уәзір жұмыс істеген тік жол жабылады.',
              },
            },
            {
              san: 'Qe4',
              text: {
                en: 'Nc3 attacks her again, and after she has gone to g6, d5 follows. White wins a move each time.',
                ru: 'Кc3 снова нападёт на ферзя, а когда он уйдёт на g6, последует d5. Белые каждый раз выигрывают ход.',
                kk: 'Кc3 уәзірге қайта шабуыл жасайды, ол g6 шаршысына кеткенде d5 жүреді. Ақтар әр жолы бір жүріс ұтады.',
              },
            },
          ],
        },
        {
          san: 'Bd2',
          text: {
            en: 'The bishop covers the check and attacks your queen. But it has left e3, and d4 has one guard less.',
            ru: 'Слон закрылся от шаха и напал на ферзя. Но он ушёл с e3, и у d4 одним защитником меньше.',
            kk: 'Піл шахты жауып, уәзіріңізге шабуыл жасады. Бірақ ол e3 шаршысынан кетті, d4 сарбазының бір қорғаушысы азайды.',
          },
          arrows: [['d2', 'a5']],
          squares: ['d4'],
        },
        {
          san: 'Bb4',
          lead: {
            en: 'Your queen is attacked. Which piece can step in between and develop at the same time?',
            ru: 'Ферзь под боем. Какая фигура может встать между ними и заодно вступить в игру?',
            kk: 'Уәзір шабуыл астында. Қай тас араға тұрып, әрі ойынға шыға алады?',
          },
          text: {
            en: 'It shields the queen, attacks the bishop on d2 and brings out another piece. On b6 she would only have been chased on by c5.',
            ru: 'Слон прикрыл ферзя, напал на d2 и вступил в игру. А с b6 ферзя тут же погнал бы дальше ход c5.',
            kk: 'Піл уәзірді қалқалап, d2 піліне шабуыл жасады және ойынға қосылды. Уәзір b6 шаршысына кетсе, c5 жүрісі оны әрі қарай қуар еді.',
          },
          arrows: [['b4', 'd2']],
          also: [
            {
              san: 'Qa6',
              text: {
                en: 'From there she looks at c4. The move of the line does more, because it brings out your bishop.',
                ru: 'Оттуда ферзь смотрит на c4. Но ход варианта полезнее: он выводит слона.',
                kk: 'Ол жерден уәзір c4 сарбазына қарайды. Бірақ нұсқадағы жүріс пайдалырақ: ол пілді ойынға шығарады.',
              },
            },
          ],
          wrong: [
            {
              san: 'Bxf3',
              text: {
                en: 'You take a knight, White takes your queen on a5. First look at what is attacked, then at what you can take.',
                ru: 'Вы берёте коня, а белые — ферзя на a5. Сначала смотрите, что у вас под боем, и только потом — что можно взять.',
                kk: 'Сіз атты аласыз, ақтар a5 уәзірін алады. Алдымен өзіңізде не шабуыл астында екенін қараңыз, содан кейін ғана не алуға болатынын.',
              },
            },
          ],
        },
        {
          san: 'd5',
          text: {
            en: 'The pawn hits your knight. It looks strong, but it has left d4, and no white pawn guards that square now.',
            ru: 'Пешка бьёт по коню. Выглядит сильно, но она ушла с d4, и ни одна белая пешка это поле больше не защищает.',
            kk: 'Сарбаз атқа соққы берді. Күшті көрінеді, бірақ ол d4 шаршысынан кетті, енді бұл шаршыны бірде-бір ақ сарбаз қорғап тұрған жоқ.',
          },
          arrows: [['d5', 'c6']],
          squares: ['d4'],
        },
        {
          san: 'Bxf3',
          lead: {
            en: 'Your knight dreams of d4, but one white piece still guards it. Remove that piece first.',
            ru: 'Конь мечтает о d4, но это поле ещё держит одна белая фигура. Сначала уберите её.',
            kk: 'Атыңыз d4 шаршысын армандайды, бірақ оны әлі бір ақ тас қорғап тұр. Алдымен соны жойыңыз.',
          },
          text: {
            en: 'Now the exchange is right: the knight was the guard of d4. White has to take back, and your attacked knight still has time to jump.',
            ru: 'Теперь размен к месту: этот конь и держал d4. Белым надо взять назад, и ваш атакованный конь успеет прыгнуть.',
            kk: 'Енді айырбас орынды: d4 шаршысын ұстап тұрған осы ат еді. Ақтар қайтарып алуға мәжбүр, ал шабуыл астындағы атыңыз секіріп үлгереді.',
          },
          arrows: [
            ['c6', 'd4'],
            ['f3', 'e2'],
          ],
          wrong: [
            {
              san: 'Nd4',
              text: {
                en: 'Right square, wrong moment: the knight from f3 takes yours, and when you take on e2, it takes back there. You are a piece down.',
                ru: 'Поле верное, но рано: конь f3 возьмёт вашего, а когда вы возьмёте на e2, он возьмёт и там. У вас нет фигуры.',
                kk: 'Шаршы дұрыс, бірақ ерте: f3 шаршысындағы ат сіздікін алады, e2 пілін алсаңыз, оны да қайтарады. Бір тасыңыз кем қалады.',
              },
            },
          ],
        },
        {
          san: 'Bxf3',
          text: {
            en: 'White takes back. Your knight is still attacked by the pawn, but the square in the middle is free now.',
            ru: 'Белые взяли назад. Пешка всё ещё нападает на коня, зато поле в центре теперь свободно.',
            kk: 'Ақтар қайтарып алды. Сарбаз атыңызға әлі шабуыл жасап тұр, есесіне ортадағы шаршы енді бос.',
          },
          arrows: [['d5', 'c6']],
          squares: ['d4'],
        },
        {
          san: 'Nd4',
          lead: {
            en: 'The way is clear. Where will no white pawn attack your knight?',
            ru: 'Путь свободен. Где вашего коня не достанет ни одна белая пешка?',
            kk: 'Жол ашық. Атыңызға бірде-бір ақ сарбаз жете алмайтын жер қайда?',
          },
          text: {
            en: 'The knight stands in the middle, the pawn on e5 protects it, and no white pawn can drive it out. It may take the bishop on f3 whenever that suits you.',
            ru: 'Конь стоит посреди доски, его защищает пешка e5, и ни одна белая пешка его не прогонит. Слона f3 он возьмёт тогда, когда вам будет удобно.',
            kk: 'Ат тақтаның ортасында тұр, оны e5 сарбазы қорғайды, бірде-бір ақ сарбаз қуып шыға алмайды. f3 пілін ол сізге ыңғайлы кезде алады.',
          },
          arrows: [['d4', 'f3']],
          squares: ['d4'],
          wrong: [
            {
              san: 'Nf6',
              text: {
                en: 'One knight comes out, and the pawn takes the other. Pushing e4 afterwards wins back only part of it.',
                ru: 'Один конь вышел, а второго заберёт пешка. Ход e4 вернёт потом лишь часть потерянного.',
                kk: 'Бір ат шықты, екіншісін сарбаз алады. Кейін e4 жүрісі жоғалтқаныңыздың бір бөлігін ғана қайтарады.',
              },
            },
          ],
        },
      ],
      end: {
        text: {
          en: 'The game is about level, and you have the best piece on the board: the knight on d4. If White asks with a3, exchange on d2. Then bring the other knight to f6 and the rook to e8, and hit the pawn on d5 with c6.',
          ru: 'Игра примерно равная, но лучшая фигура на доске ваша: конь d4. Если белые спросят ходом a3, меняйтесь на d2. Потом выводите второго коня на f6, ладью на e8 и подрывайте пешку d5 ходом c6.',
          kk: 'Ойын шамамен тең, бірақ тақтадағы ең жақсы тас сіздікі: d4 шаршысындағы ат. Ақтар a3 жүріп сұраса, d2 шаршысында айырбастаңыз. Сосын екінші атты f6, тураны e8 шаршысына шығарып, d5 сарбазына c6 жүрісімен соққы беріңіз.',
        },
        arrows: [
          ['b4', 'd2'],
          ['g8', 'f6'],
          ['h8', 'e8'],
          ['c7', 'c6'],
        ],
      },
    },
    {
      id: 'gift-on-d4',
      kind: 'trap',
      title: {
        en: 'A present on d4: 3. d4 and 4. c4',
        ru: 'Подарок на d4: 3. d4 и 4. c4',
        kk: 'd4 шаршысындағы сыйлық: 3. d4 және 4. c4',
      },
      about: {
        en: 'White builds a centre at once and then chases your queen with the next pawn. It feels natural, and it loses the pawn on d4. Many players at the start of their path do just this.',
        ru: 'Белые сразу строят центр, а следующей пешкой гонят ферзя. Ход напрашивается, и он теряет пешку d4. Новички играют так то и дело.',
        kk: 'Ақтар бірден орталық құрып, келесі сарбазымен уәзіріңізді қуады. Бұл табиғи көрінеді, бірақ d4 сарбазынан айырады. Жаңадан бастаған ойыншылар жиі осылай ойнайды.',
      },
      from: { line: 'main', move: '2... Qxd5' },
      moves: [
        {
          san: 'd4',
          text: {
            en: 'The pawn steps right in front of your queen. Only the white queen protects it, and every other white piece is still at home.',
            ru: 'Пешка встала прямо перед ферзём. Защищает её только белый ферзь, а все остальные белые фигуры дома.',
            kk: 'Сарбаз уәзіріңіздің дәл алдына тұрды. Оны тек ақ уәзір қорғайды, ал ақтардың қалған тастары әлі үйінде.',
          },
          arrows: [
            ['d1', 'd4'],
            ['d5', 'd4'],
          ],
        },
        {
          san: 'Nc6',
          lead: {
            en: 'The pawn on d4 has one defender. Bring out a second attacker.',
            ru: 'У пешки d4 один защитник. Выведите второго нападающего.',
            kk: 'd4 сарбазының бір қорғаушысы бар. Оған шабуыл жасайтын екінші тасты шығарыңыз.',
          },
          text: {
            en: 'Two attackers against one defender: White has to do something about d4 now. That leaves no time for Nc3, the move that would chase your queen.',
            ru: 'Двое нападают, один защищает: белым надо срочно заняться пешкой d4. И на Кc3, который прогнал бы ферзя, времени нет.',
            kk: 'Екі тас шабуылдап, біреуі ғана қорғап тұр: ақтар d4 сарбазымен бірден айналысуы керек. Уәзірді қуатын Кc3 жүрісіне уақыт жоқ.',
          },
          arrows: [
            ['c6', 'd4'],
            ['d5', 'd4'],
          ],
          also: [
            {
              san: 'e5',
              text: {
                en: 'You attack d4 with a pawn. The knight does the same and sets a small trap as well.',
                ru: 'Вы нападаете на d4 пешкой. Конь делает то же самое и вдобавок ставит маленькую ловушку.',
                kk: 'd4 сарбазына сарбазбен шабуыл жасайсыз. Ат та соны істейді, оның үстіне кішкентай тұзақ құрады.',
              },
            },
            {
              san: 'Nf6',
              text: {
                en: 'Playable, but it lets White breathe: Nc3 comes with an attack on your queen, and nothing threatens d4.',
                ru: 'Играть можно, но белые переведут дух: Кc3 придёт с нападением на ферзя, а пешке d4 ничего не грозит.',
                kk: 'Ойнауға болады, бірақ ақтар тыныстап қалады: Кc3 уәзірге шабуылмен келеді, ал d4 сарбазына қауіп жоқ.',
              },
            },
          ],
          wrong: [
            {
              san: 'Qe4+',
              text: {
                en: 'White covers with the bishop on e3, and that also protects d4. Then Nc3 sends your queen off again.',
                ru: 'Белые закроются слоном на e3 и заодно защитят d4. А потом Кc3 снова прогонит ферзя.',
                kk: 'Ақтар e3 шаршысында пілмен жауып, d4 сарбазын да қорғайды. Содан кейін Кc3 уәзірді тағы қуады.',
              },
            },
          ],
        },
        {
          san: 'c4',
          mistake: true,
          text: {
            en: 'The pawn attacks your queen, and it is a mistake: White wanted to win time and has forgotten d4. Two of your pieces attack it, one protects it.',
            ru: 'Пешка напала на ферзя, и это ошибка: белые хотели выиграть время и забыли про d4. Нападают на неё двое, защищает один.',
            kk: 'Сарбаз уәзіріңізге шабуыл жасады, бірақ бұл — қате: ақтар уақыт ұтпақ болып, d4 сарбазын ұмытып кетті. Оған екі тас шабуылдап тұр, қорғайтыны біреу.',
          },
          arrows: [['c4', 'd5']],
          squares: ['d4'],
        },
        {
          san: 'Qxd4',
          lead: {
            en: 'Your queen has to move anyway. Count attackers and defenders of the pawn in front of her.',
            ru: 'Ферзю всё равно уходить. Посчитайте, сколько фигур нападает на пешку перед ним и сколько её защищает.',
            kk: 'Уәзір бәрібір кетуі керек. Оның алдындағы сарбазға неше тас шабуылдап, нешеуі қорғап тұрғанын санаңыз.',
          },
          text: {
            en: 'The attacked queen takes the pawn, and the knight stands behind her: if White takes, you take back. Any other queen move gives White time to protect d4.',
            ru: 'Атакованный ферзь берёт пешку, а за ним стоит конь: возьмут белые — возьмёте и вы. Любой другой ход ферзём дал бы белым время защитить d4.',
            kk: 'Шабуыл астындағы уәзір сарбазды алды, артында ат тұр: ақтар алса, сіз де аласыз. Уәзірдің басқа жүрісі ақтарға d4 сарбазын қорғауға уақыт берер еді.',
          },
          arrows: [
            ['c6', 'd4'],
            ['d4', 'd1'],
          ],
          wrong: [
            {
              san: 'Qa5+',
              text: {
                en: 'After Bd2 your queen is attacked again and has to move, and then Nf3 protects d4. The present is gone.',
                ru: 'После Сd2 ферзь снова под боем и должен уходить, а там Кf3 защитит d4. Подарок пропал.',
                kk: 'Сd2 жүрісінен кейін уәзір тағы шабуыл астында, кетуі керек, ал Кf3 d4 сарбазын қорғап үлгереді. Сыйлық қолдан кетті.',
              },
            },
            {
              san: 'Qd8',
              text: {
                en: 'Too modest: Nf3 protects d4, White has two pawns in the centre, and a free pawn stayed on the board.',
                ru: 'Слишком скромно: Кf3 защитит d4, у белых две пешки в центре, а бесплатная пешка осталась на доске.',
                kk: 'Тым сыпайы: Кf3 d4 сарбазын қорғайды, ақтардың орталықта екі сарбазы бар, ал тегін сарбаз алынбай қалды.',
              },
            },
          ],
        },
        {
          san: 'Qxd4',
          text: {
            en: 'White exchanges queens. That suits the side that has more, and that is you now.',
            ru: 'Белые меняют ферзей. Такой размен выгоден тому, у кого больше материала, а это теперь вы.',
            kk: 'Ақтар уәзірлерді айырбастады. Мұндай айырбас материалы көп жаққа тиімді, ал ол қазір — сіз.',
          },
          squares: ['d4'],
        },
        {
          san: 'Nxd4',
          lead: {
            en: 'Take back, and see what your piece attacks from its new square.',
            ru: 'Возьмите назад и посмотрите, на что ваша фигура нападает с нового поля.',
            kk: 'Қайтарып алыңыз да, тасыңыз жаңа шаршысынан неге шабуыл жасайтынына қараңыз.',
          },
          text: {
            en: 'You are a pawn up, and there is a new threat: the knight goes to c2 with check and then takes the rook in the corner.',
            ru: 'У вас лишняя пешка и новая угроза: конь прыгнет на c2 с шахом, а потом заберёт ладью в углу.',
            kk: 'Сізде бір сарбаз артық, оған қоса жаңа қауіп бар: ат c2 шаршысына шахпен секіріп, сосын бұрыштағы тураны алады.',
          },
          arrows: [
            ['d4', 'c2'],
            ['c2', 'a1'],
            ['c2', 'e1'],
          ],
        },
        {
          san: 'Bd3',
          text: {
            en: 'The bishop covers c2, and the fork is off. Next White would like to drive your knight away, for example with Be3.',
            ru: 'Слон прикрыл c2, и вилки больше нет. Дальше белые хотели бы прогнать коня, например ходом Сe3.',
            kk: 'Піл c2 шаршысын қорғап, шанышқының алдын алды. Енді ақтар атыңызды, мысалы, Сe3 жүрісімен қуғысы келеді.',
          },
          arrows: [
            ['d3', 'c2'],
            ['c1', 'e3'],
          ],
        },
        {
          san: 'e5',
          lead: {
            en: 'Your knight stands well but on its own. Give it a pawn for support and free a bishop.',
            ru: 'Конь стоит хорошо, но сам по себе. Подкрепите его пешкой и откройте дорогу слону.',
            kk: 'Атыңыз жақсы тұр, бірақ жалғыз. Оны сарбазбен қолдап, пілге жол ашыңыз.',
          },
          text: {
            en: 'The pawn holds the knight in the centre and opens the diagonal for the bishop on f8. Without it Be3 would drive the knight home.',
            ru: 'Пешка держит коня в центре и открывает диагональ слону f8. Без неё ход Сe3 прогнал бы коня домой.',
            kk: 'Сарбаз атты орталықта ұстап, f8 піліне диагональ ашады. Ол болмаса, Сe3 атты үйіне қуар еді.',
          },
          arrows: [
            ['e5', 'd4'],
            ['f8', 'c5'],
          ],
          also: [
            {
              san: 'Nf6',
              text: {
                en: 'Development is never wrong here. But the knight on d4 hangs in the air until a pawn supports it.',
                ru: 'Развиваться здесь полезно всегда. Но конь d4 висит в воздухе, пока его не поддержит пешка.',
                kk: 'Мұнда тас өрістету әрқашан пайдалы. Бірақ сарбаз қолдағанша d4 шаршысындағы ат тірексіз тұрады.',
              },
            },
            {
              san: 'Nc6',
              text: {
                en: 'Safe, and the extra pawn stays. Only the knight goes back before anybody has asked it to.',
                ru: 'Надёжно, и лишняя пешка на месте. Только конь уходит раньше, чем его об этом попросили.',
                kk: 'Сенімді, артық сарбаз сақталады. Тек ат оны ешкім қумай тұрып шегінеді.',
              },
            },
          ],
          wrong: [
            {
              san: 'e6',
              text: {
                en: 'Too short a step: the bishop comes to f4 and attacks c7, and the pawn still does not support your knight on d4. The extra pawn stays, but White gets the easier game.',
                ru: 'Шаг слишком короткий: слон выйдет на f4 и нападёт на c7, а коня d4 пешка так и не поддержала. Лишняя пешка останется, но играть станет легче белым.',
                kk: 'Қадам тым қысқа: піл f4 шаршысына шығып, c7 сарбазына шабуыл жасайды, ал d4 шаршысындағы атты сарбаз әлі қолдамайды. Артық сарбаз қалады, бірақ ақтарға ойнау жеңілдейді.',
              },
            },
          ],
        },
        {
          san: 'Ne2',
          text: {
            en: 'White wants to exchange your best piece, the knight on d4. You decide whether that happens.',
            ru: 'Белые хотят разменять вашу лучшую фигуру — коня d4. Быть размену или нет, решаете вы.',
            kk: 'Ақтар ең жақсы тасыңызды — d4 шаршысындағы атты айырбастағысы келеді. Айырбас бола ма, жоқ па, оны сіз шешесіз.',
          },
          arrows: [['e2', 'd4']],
        },
        {
          san: 'Nc6',
          lead: {
            en: 'Keep your knight on the board. Where does it protect e5 and look at b4?',
            ru: 'Сохраните коня. Откуда он защитит e5 и посмотрит на b4?',
            kk: 'Атты сақтаңыз. Ол e5 сарбазын қорғап, b4 шаршысына қай жерден қарайды?',
          },
          text: {
            en: 'The knight protects e5 and has a new aim: b4, with an attack on the bishop on d3. White’s knight on e2 has nothing left to exchange.',
            ru: 'Конь защищает e5, и у него новая цель — b4, с нападением на слона d3. А белому коню на e2 больше не с кем меняться.',
            kk: 'Ат e5 сарбазын қорғайды, жаңа нысанасы да бар: b4 шаршысы, одан d3 піліне шабуыл жасайды. Ал ақтардың e2 шаршысындағы атына айырбасқа ештеңе қалмады.',
          },
          arrows: [
            ['c6', 'e5'],
            ['c6', 'b4'],
            ['b4', 'd3'],
          ],
          also: [
            {
              san: 'Nxe2',
              text: {
                en: 'With an extra pawn every exchange helps you. The white king takes back and stands well for an endgame, so it is a matter of taste.',
                ru: 'С лишней пешкой любой размен вам на руку. Белый король возьмёт и встанет удобно для эндшпиля, так что дело вкуса.',
                kk: 'Артық сарбазыңыз барда әр айырбас сізге тиімді. Ақ патша қайтарып алып, эндшпильге ыңғайлы тұрады, сондықтан бұл — талғам ісі.',
              },
            },
          ],
        },
        {
          san: 'Nbc3',
          text: {
            en: 'Another white piece is out, with an eye on b5 and d5. The pawn on c4 is guarded by nothing but the bishop.',
            ru: 'Вышла ещё одна белая фигура и смотрит на b5 и d5. А пешку c4 защищает один слон.',
            kk: 'Ақтардың тағы бір тасы шығып, b5 пен d5 шаршыларына қарап тұр. Ал c4 сарбазын жалғыз піл қорғайды.',
          },
          arrows: [
            ['c3', 'b5'],
            ['c3', 'd5'],
            ['d3', 'c4'],
          ],
        },
        {
          san: 'Be6',
          lead: {
            en: 'Develop your bishop with an attack on a pawn, and make room for long castling.',
            ru: 'Выведите слона с нападением на пешку и освободите место для длинной рокировки.',
            kk: 'Пілді сарбазға шабуылмен шығарып, ұзын рокировкаға орын босатыңыз.',
          },
          text: {
            en: 'The bishop attacks c4 and guards d5. After long castling your rook will stand on the open d-file, right against the bishop on d3.',
            ru: 'Слон нападает на c4 и держит d5. После длинной рокировки ладья встанет на открытую вертикаль d, прямо против слона d3.',
            kk: 'Піл c4 сарбазына шабуыл жасап, d5 шаршысын бақылайды. Ұзын рокировкадан кейін тура ашық d тік жолына, d3 піліне қарсы тұрады.',
          },
          arrows: [
            ['e6', 'c4'],
            ['e8', 'c8'],
          ],
          squares: ['d5'],
          wrong: [
            {
              san: 'Bf5',
              text: {
                en: 'Nothing protects the bishop there: White takes it with the bishop from d3.',
                ru: 'Там слона никто не защищает: белые просто возьмут его слоном d3.',
                kk: 'Ол жерде пілді ешкім қорғамайды: ақтар оны d3 пілімен ала салады.',
              },
            },
          ],
        },
      ],
      end: {
        text: {
          en: 'You are a pawn up, and the queens are off. Castle long, bring the knight from g8 to e7 or f6, and put questions to the bishop on d3 with Nb4. Exchange pieces, not pawns: the fewer pieces are left, the more the extra pawn counts.',
          ru: 'У вас лишняя пешка, ферзей нет. Рокируйтесь в длинную сторону, выведите коня с g8 на e7 или f6 и тревожьте слона d3 ходом Кb4. Меняйте фигуры, а не пешки: чем меньше фигур, тем больше значит лишняя пешка.',
          kk: 'Сізде бір сарбаз артық, уәзірлер жоқ. Ұзын рокировка жасаңыз, g8 шаршысындағы атты e7 не f6 шаршысына шығарып, d3 пілін Кb4 жүрісімен мазалаңыз. Сарбаздарды емес, басқа тастарды айырбастаңыз: тас азайған сайын артық сарбаздың күші артады.',
        },
        arrows: [
          ['e8', 'c8'],
          ['g8', 'e7'],
          ['c6', 'b4'],
        ],
      },
    },
    {
      id: 'advance',
      kind: 'line',
      title: {
        en: 'White walks past: 2. e5',
        ru: 'Белые проходят мимо: 2. e5',
        kk: 'Ақтар өтіп кетеді: 2. e5',
      },
      about: {
        en: 'White does not want to exchange and pushes the pawn on. Your queen stays at home, and so the game changes: the pawns lock, and you attack the chain where it is held together, on d4.',
        ru: 'Белые не хотят меняться и двигают пешку дальше. Ферзь остаётся дома, и игра другая: пешки сцепились, а вы бьёте по цепи там, где она держится, — по d4.',
        kk: 'Ақтар айырбастағысы келмей, сарбазын әрі қарай жылжытады. Уәзіріңіз үйінде қалады, ойын да басқаша: сарбаздар түйісіп қалады, ал сіз тізбекке оны ұстап тұрған жерден, d4 шаршысынан соққы бересіз.',
      },
      from: { line: 'main', move: '1... d5' },
      moves: [
        {
          san: 'e5',
          text: {
            en: 'The pawn steps past yours and takes f6 from your knight. On the other hand, your pawn on d5 now stands in the centre unopposed.',
            ru: 'Пешка прошла мимо вашей и отняла у коня поле f6. Зато ваша пешка d5 стоит в центре, и никто ей не мешает.',
            kk: 'Сарбаз сіздікінің жанынан өтіп, аттан f6 шаршысын тартып алды. Есесіне d5 сарбазыңыз орталықта алаңсыз тұр.',
          },
          arrows: [['e5', 'f6']],
          squares: ['d5'],
        },
        {
          san: 'Bf5',
          lead: {
            en: 'A pawn on e6 will come soon. Which piece would it lock in?',
            ru: 'Скоро понадобится пешка на e6. Какую фигуру она запрёт?',
            kk: 'Жақында e6 шаршысына сарбаз керек болады. Ол қай тасты қамап қояды?',
          },
          text: {
            en: 'Out with the bishop first, then e6. You will get the firm pawns of the French Defence without its one unhappy piece.',
            ru: 'Сначала слон, потом e6. Получится крепкая цепь, как во французской защите, но без её единственной несчастной фигуры.',
            kk: 'Алдымен піл, сосын e6. Сарбаздарыңыз француз қорғанысындағыдай берік тұрады, бірақ оның жалғыз жолы болмаған тасы сыртта болады.',
          },
          arrows: [
            ['f5', 'c2'],
            ['e7', 'e6'],
          ],
          also: [
            {
              san: 'c5',
              text: {
                en: 'It makes d4 harder for White. You will play it too, after the bishop is out and e6 stands.',
                ru: 'Белым труднее сыграть d4. Этот ход будет и у вас, когда выйдет слон и встанет пешка e6.',
                kk: 'Ақтарға d4 жүру қиындайды. Піл шығып, e6 тұрған соң бұл жүрісті сіз де жасайсыз.',
              },
            },
          ],
          wrong: [
            {
              san: 'e6',
              text: {
                en: 'You lock your own bishop in on c8. It is the French Defence, playable, but why put up with it when the door stands open?',
                ru: 'Вы сами заперли слона c8. Это французская защита, играть можно, но зачем терпеть, если дверь открыта?',
                kk: 'c8 піліңізді өзіңіз қамап қойдыңыз. Бұл — француз қорғанысы, ойнауға болады, бірақ есік ашық тұрғанда неге шыдау керек?',
              },
            },
          ],
        },
        {
          san: 'd4',
          text: {
            en: 'The second pawn supports the first. A chain has its weak point where it begins, so remember this square: you will attack d4.',
            ru: 'Вторая пешка подпёрла первую. Слабое место цепи — её основание, так что запомните поле d4: туда вы и будете бить.',
            kk: 'Екінші сарбаз біріншісін тіреді. Тізбектің әлсіз жері — түбі, сондықтан d4 шаршысын есте сақтаңыз: соққыны соған бересіз.',
          },
          arrows: [['d4', 'e5']],
          squares: ['d4'],
        },
        {
          san: 'e6',
          lead: {
            en: 'The bishop is outside. Now make d5 firm and let the other bishop breathe.',
            ru: 'Слон снаружи. Теперь укрепите d5 и дайте вздохнуть второму слону.',
            kk: 'Піл сыртта. Енді d5 сарбазын бекітіп, екінші пілге тыныс беріңіз.',
          },
          text: {
            en: 'The pawn protects d5 and also the bishop on f5, and the one on f8 can move. Now everything is ready for the blow with c5.',
            ru: 'Пешка защитила и d5, и слона f5, а слон f8 получил дорогу. Теперь всё готово для удара c5.',
            kk: 'Сарбаз d5 сарбазын да, f5 пілін де қорғады, f8 піліне жол ашылды. Енді c5 соққысына бәрі дайын.',
          },
          arrows: [
            ['e6', 'd5'],
            ['e6', 'f5'],
            ['c7', 'c5'],
          ],
          also: [
            {
              san: 'c5',
              text: {
                en: 'The right idea, only a little early: White can take the pawn and hold it for a while with b4, because your bishop on f8 is still shut in.',
                ru: 'Мысль верная, просто чуть рано: белые могут взять пешку и какое-то время держать её ходом b4, ведь ваш слон f8 ещё заперт.',
                kk: 'Ой дұрыс, тек сәл ертерек: ақтар сарбазды алып, b4 жүрісімен біраз ұстай алады, өйткені f8 піліңіз әлі қамаулы.',
              },
            },
          ],
        },
        {
          san: 'Bd3',
          text: {
            en: 'White offers to exchange bishops. Look at the white pawns on d4 and e5: both stand on dark squares, so the bishop White gives away is the better one.',
            ru: 'Белые предлагают размен слонов. Посмотрите на пешки d4 и e5: обе стоят на чёрных полях, а значит, белые отдают своего лучшего слона.',
            kk: 'Ақтар піл айырбастауды ұсынды. d4 пен e5 сарбаздарына қараңыз: екеуі де қара шаршыда тұр, демек, ақтар өзінің жақсырақ пілін беріп жатыр.',
          },
          arrows: [['d3', 'f5']],
          squares: ['d4', 'e5'],
        },
        {
          san: 'Bxd3',
          lead: {
            en: 'An exchange is offered. White’s pawns stand on dark squares: which bishop will White miss?',
            ru: 'Вам предлагают размен. Белые пешки стоят на чёрных полях: какого слона белым будет не хватать?',
            kk: 'Сізге айырбас ұсынылды. Ақ сарбаздар қара шаршыларда тұр: ақтарға кейін қай піл жетіспейді?',
          },
          text: {
            en: 'With pleasure. The bishop that stays on c1 has its own pawns in the way, and light squares such as f5 and c4 will belong to your knights.',
            ru: 'С удовольствием. Оставшемуся слону c1 мешают свои же пешки, а белые поля вроде f5 и c4 достанутся вашим коням.',
            kk: 'Қуана келісесіз. c1 шаршысында қалған пілге өз сарбаздары кедергі, ал f5 пен c4 сияқты ақ шаршылар сіздің аттарыңызға тиеді.',
          },
          squares: ['f5', 'c4'],
          also: [
            {
              san: 'Bg6',
              text: {
                en: 'If White takes there, your pawn from h7 takes back and the rook gets an open file.',
                ru: 'Если белые возьмут там, вы возьмёте пешкой h7, и ладья получит открытую вертикаль.',
                kk: 'Ақтар сол жерде алса, h7 сарбазымен аласыз да, тураңызға тік жол ашылады.',
              },
            },
          ],
          wrong: [
            {
              san: 'Be4',
              text: {
                en: 'White takes, and your pawn lands on e4, far from its friends. It has to be guarded for the rest of the game.',
                ru: 'Белые возьмут, и ваша пешка окажется на e4, вдали от своих. Сторожить её придётся до конца партии.',
                kk: 'Ақтар алады да, сарбазыңыз e4 шаршысына, өз сарбаздарынан алысқа түседі. Оны партияның соңына дейін күзетуге тура келеді.',
              },
            },
            {
              san: 'Bg4',
              text: {
                en: 'The bishop attacks the queen, but she simply takes it: on g4 nothing protects it.',
                ru: 'Слон напал на ферзя, но тот его просто возьмёт: на g4 слона никто не защищает.',
                kk: 'Піл уәзірге шабуыл жасады, бірақ уәзір оны ала салады: g4 шаршысында пілді ешкім қорғамайды.',
              },
            },
          ],
        },
        {
          san: 'Qxd3',
          text: {
            en: 'The queen has taken back. She looks at b5, from where she could give check and attack b7: keep that in mind when you move your pieces.',
            ru: 'Ферзь взял назад. Он поглядывает на b5: оттуда он даст шах и нападёт на b7. Помните об этом, когда ходите.',
            kk: 'Уәзір қайтарып алды. Ол b5 шаршысына көз тігіп тұр: сол жерден шах беріп, b7 сарбазына шабуыл жасай алады. Жүргенде осыны есте ұстаңыз.',
          },
          arrows: [['d3', 'b5']],
          squares: ['b7'],
        },
        {
          san: 'c5',
          lead: {
            en: 'The pawn on d4 holds up the one on e5. Attack the foot of the chain.',
            ru: 'Пешка d4 держит пешку e5. Ударьте по основанию цепи.',
            kk: 'd4 сарбазы e5 сарбазын ұстап тұр. Тізбектің түбіне соққы беріңіз.',
          },
          text: {
            en: 'If d4 goes, e5 has nothing to stand on. Leave the chain in peace, and White has all the time for an attack on the king’s side, where the pawns point.',
            ru: 'Не будет d4 — не на чем держаться и e5. Оставьте цепь в покое, и белые спокойно пойдут в атаку на королевском фланге, куда она и смотрит.',
            kk: 'd4 кетсе, e5 сарбазына да тірек қалмайды. Тізбекке тиіспесеңіз, ақтар ол қарап тұрған патша қанатында асықпай шабуыл бастайды.',
          },
          arrows: [
            ['c5', 'd4'],
            ['d4', 'e5'],
          ],
          also: [
            {
              san: 'Ne7',
              text: {
                en: 'A useful developing move, on the way to f5. The blow against d4 is more urgent only because White has not supported it yet.',
                ru: 'Конь идёт на f5. Просто удар по d4 срочнее, пока белые его не подкрепили.',
                kk: 'Ат f5 шаршысына бара жатыр. Тек d4 сарбазына соққы шұғылырақ, оны ақтар әлі бекітпеген.',
              },
            },
          ],
          wrong: [
            {
              san: 'Bb4+',
              text: {
                en: 'The answer c3 drives the bishop back and supports d4. Then Qb5+ comes, and b7 falls.',
                ru: 'Ответ c3 прогонит слона и заодно укрепит d4. А потом Фb5+, и пешка b7 потеряна.',
                kk: 'c3 жүрісі пілді қуып, d4 сарбазын да бекітеді. Содан кейін Фb5+, сонда b7 сарбазынан айырыласыз.',
              },
            },
          ],
        },
        {
          san: 'c3',
          text: {
            en: 'White props up d4 with another pawn. If you exchange there, a pawn takes back, so more attackers are needed.',
            ru: 'Белые подпёрли d4 ещё одной пешкой. После размена они возьмут пешкой, так что вам нужны новые нападающие.',
            kk: 'Ақтар d4 сарбазын тағы бір сарбазбен тіреді. Айырбастасаңыз, олар сарбазбен алады, демек, шабуылға жаңа тастар керек.',
          },
          arrows: [['c3', 'd4']],
        },
        {
          san: 'Nc6',
          lead: {
            en: 'One attacker is not enough. Add a piece that also looks at e5.',
            ru: 'Одного нападающего мало. Добавьте фигуру, которая смотрит ещё и на e5.',
            kk: 'Бір шабуылшы аз. e5 сарбазына да қарайтын тас қосыңыз.',
          },
          text: {
            en: 'The knight attacks both links of the chain, d4 and e5. White will have to keep pieces at home to guard them.',
            ru: 'Конь нападает на оба звена цепи, d4 и e5. Белым придётся держать фигуры дома, чтобы их сторожить.',
            kk: 'Ат тізбектің екі буынына да шабуыл жасайды: d4 және e5. Ақтар оларды күзету үшін тастарын үйде ұстауға мәжбүр болады.',
          },
          arrows: [
            ['c6', 'd4'],
            ['c6', 'e5'],
          ],
          also: [
            {
              san: 'Qb6',
              text: {
                en: 'The queen goes there anyway, so this only changes the order. The knight first hides a little longer where she belongs.',
                ru: 'Ферзь туда всё равно пойдёт, меняется лишь порядок ходов. С конём вы чуть дольше не раскрываете планов.',
                kk: 'Уәзір бәрібір сонда барады, тек жүріс реті өзгереді. Алдымен ат шықса, жоспарыңызды сәл ұзағырақ жасырасыз.',
              },
            },
          ],
          wrong: [
            {
              san: 'c4',
              text: {
                en: 'You gain a move on the queen and lose your target: with the pawn on c4 nothing attacks d4 any more, and White is at ease.',
                ru: 'Вы выиграли ход на ферзе, но потеряли цель: когда пешка на c4, на d4 больше ничто не давит, и белым спокойно.',
                kk: 'Уәзірді қуып, бір жүріс ұттыңыз, бірақ нысанадан айырылдыңыз: сарбаз c4 шаршысында тұрса, d4 сарбазына қысым жоқ, ақтар алаңсыз.',
              },
            },
          ],
        },
        {
          san: 'Nf3',
          text: {
            en: 'The knight backs up d4 and e5 together. White is ready to castle and thinks the centre is solid.',
            ru: 'Конь подпёр сразу и d4, и e5. Белые готовы рокироваться и считают, что центр у них прочный.',
            kk: 'Ат d4 пен e5 сарбаздарын қатар қолдады. Ақтар рокировкаға дайын және орталығымыз берік деп ойлайды.',
          },
          arrows: [
            ['f3', 'd4'],
            ['f3', 'e5'],
          ],
        },
        {
          san: 'Qb6',
          lead: {
            en: 'The bishop on c1 has to guard b2. Bring out a piece that keeps it tied there.',
            ru: 'Слон c1 должен сторожить b2. Выведите фигуру, которая не даст ему уйти.',
            kk: 'c1 пілі b2 сарбазын күзетуі керек. Оны сол жерде байлап ұстайтын тасты шығарыңыз.',
          },
          text: {
            en: 'The queen looks at b2, and the bishop on c1 cannot leave without losing that pawn. When the c-file opens, she will see d4 as well.',
            ru: 'Ферзь смотрит на b2, и слон c1 не может уйти, не потеряв эту пешку. А когда пешка c5 разменяется, ферзь увидит и d4.',
            kk: 'Уәзір b2 сарбазына қарап тұр: c1 пілі кетсе, ақтар одан айырылады. Ал c5 сарбазы айырбасталса, уәзір d4 шаршысын да көреді.',
          },
          arrows: [
            ['b6', 'b2'],
            ['c1', 'b2'],
          ],
          squares: ['d4'],
          also: [
            {
              san: 'Nge7',
              text: {
                en: 'The knight heads for f5. The queen goes first here because her move ties a white piece down at once.',
                ru: 'Конь держит путь на f5. Здесь первым идёт ферзь, потому что сразу связывает белых делом.',
                kk: 'Ат f5 шаршысына бет алды. Мұнда алдымен уәзір жүреді, себебі ол ақтардың бір тасын бірден іске байлап қояды.',
              },
            },
          ],
        },
        {
          san: 'O-O',
          text: {
            en: 'White castles and trusts the guards of d4. Count them: the pawn, the queen and the knight.',
            ru: 'Белые рокировались и полагаются на защитников d4. Посчитайте их: пешка, ферзь и конь.',
            kk: 'Ақтар рокировка жасап, d4 сарбазының қорғаушыларына сенді. Санап көріңіз: сарбаз, уәзір және ат.',
          },
          arrows: [
            ['c3', 'd4'],
            ['d3', 'd4'],
            ['f3', 'd4'],
          ],
        },
        {
          san: 'cxd4',
          lead: {
            en: 'Leave the foot of the chain without a pawn that can protect it, and open a file for your rook.',
            ru: 'Лишите основание цепи пешечной защиты и откройте вертикаль для ладьи.',
            kk: 'Тізбектің түбін сарбаз қорғанысынан айырып, тураңызға тік жол ашыңыз.',
          },
          text: {
            en: 'When White takes back with the pawn, nothing but pieces can protect d4 any more. And the c-file is open for your rook.',
            ru: 'Когда белые возьмут пешкой, защищать d4 смогут уже только фигуры. А вертикаль c открыта для вашей ладьи.',
            kk: 'Ақтар сарбазбен қайтарып алса, d4 сарбазын енді тек басқа тастар қорғай алады. Ал c тік жолы тураңызға ашық.',
          },
          arrows: [['a8', 'c8']],
          squares: ['d4'],
          also: [
            {
              san: 'Nge7',
              text: {
                en: 'Development is fine. But White might then take on c5 and get rid of the weak spot, so the exchange comes first.',
                ru: 'Развиваться можно. Но тогда белые могут взять на c5 и избавиться от слабого места, поэтому сначала размен.',
                kk: 'Тас өрістетуге болады. Бірақ онда ақтар c5 сарбазын алып, әлсіз жерінен құтыла алады, сондықтан алдымен айырбас.',
              },
            },
          ],
          wrong: [
            {
              san: 'Qxb2',
              text: {
                en: 'The bishop on c1 is still at home and takes your queen. She ties it to b2, she cannot take there.',
                ru: 'Слон c1 всё ещё дома и заберёт ферзя. Ферзь лишь держит его при пешке b2, а брать её нельзя.',
                kk: 'c1 пілі әлі үйінде, ол уәзіріңізді алады. Уәзір пілді b2 сарбазына байлап ұстайды, бірақ сарбазды ала алмайды.',
              },
            },
          ],
        },
        {
          san: 'cxd4',
          text: {
            en: 'The pawn on d4 now has no neighbour on c3 or e3. It cannot run away either, because your pawn on d5 stands in front of it.',
            ru: 'Теперь у пешки d4 нет соседок ни на c3, ни на e3. И убежать она не может: перед ней стоит ваша пешка d5.',
            kk: 'Енді d4 сарбазының c3 те, e3 те көршісі жоқ. Қаша да алмайды: алдында d5 сарбазыңыз тұр.',
          },
          arrows: [['b6', 'd4']],
          squares: ['d4', 'd5'],
        },
        {
          san: 'Nge7',
          lead: {
            en: 'Your other knight cannot use f6. By which square does it get to f5?',
            ru: 'Второму коню поле f6 закрыто. Через какое поле он попадёт на f5?',
            kk: 'Екінші атыңызға f6 жабық. f5 шаршысына ол қай шаршы арқылы жетеді?',
          },
          text: {
            en: 'On f5 the knight will be the third attacker of d4. Only g4 could drive it away, and that would open the white king’s own house.',
            ru: 'На f5 конь станет третьим, кто нападает на d4. Прогнать его можно только ходом g4, а это раскроет дом белого короля.',
            kk: 'f5 шаршысында ат d4 сарбазына шабуылдайтын үшінші тас болады. Оны тек g4 жүрісі қуа алады, ал ол ақ патшаның өз үйін ашып тастайды.',
          },
          arrows: [
            ['e7', 'f5'],
            ['f5', 'd4'],
          ],
          also: [
            {
              san: 'Nb4',
              text: {
                en: 'An active move: the queen on d3 has to go. The knight comes back to c6 later, with the queen on a worse square.',
                ru: 'Активный ход: ферзю d3 придётся уйти. Потом конь вернётся на c6, а ферзь встанет уже похуже.',
                kk: 'Белсенді жүріс: d3 уәзірі кетуге мәжбүр. Кейін ат c6 шаршысына қайтады, ал уәзір нашарлау шаршыда қалады.',
              },
            },
            {
              san: 'Qa6',
              text: {
                en: 'You offer to exchange queens, and an endgame suits you: d4 stays weak. But keep the pieces if you want a fuller game.',
                ru: 'Вы предлагаете размен ферзей, и эндшпиль вам подходит: d4 слаба. Но если хочется живой игры, ферзей лучше оставить.',
                kk: 'Уәзір айырбастауды ұсынасыз, эндшпиль сізге қолайлы: d4 әлсіз болып қалады. Бірақ қызу ойын керек болса, уәзірлерді қалдырған жөн.',
              },
            },
          ],
          wrong: [
            {
              san: 'Nxd4',
              text: {
                en: 'The knight from f3 takes yours, and your queen cannot take back: the queen on d3 protects d4. You lose a knight for a pawn.',
                ru: 'Коня возьмёт конь f3, а ваш ферзь взять назад не может: d4 защищает ферзь d3. Конь отдан за пешку.',
                kk: 'Атыңызды f3 шаршысындағы ат алады, ал уәзіріңіз қайтарып ала алмайды: d4 шаршысын d3 уәзірі қорғап тұр. Бір сарбаз үшін аттан айырыласыз.',
              },
            },
          ],
        },
      ],
      end: {
        text: {
          en: 'Both sides are equal, and you know what you play against: d4. Put the knight on f5, the bishop on e7 and castle; a rook goes to c8. Nb4 at the right moment drives the queen from d3. White will look for play near your king, so do not let the knight be chased from f5.',
          ru: 'Силы равны, и вы знаете, против чего играете: против d4. Конь на f5, слон на e7, рокировка, ладья на c8. В удобный момент Кb4 прогонит ферзя с d3. Белые будут искать игру у вашего короля, поэтому берегите коня на f5.',
          kk: 'Екі жақ тең, ал сіз неге қарсы ойнайтыныңызды білесіз: d4 сарбазына. Ат f5, піл e7 шаршысына барады, рокировка, тура c8 шаршысына. Ыңғайлы сәтте Кb4 уәзірді d3 шаршысынан қуады. Ақтар патшаңызға жақын жерден ойын іздейді, сондықтан f5 шаршысындағы атты сақтаңыз.',
        },
        arrows: [
          ['e7', 'f5'],
          ['f5', 'd4'],
          ['a8', 'c8'],
          ['c6', 'b4'],
        ],
      },
    },
  ],
};
