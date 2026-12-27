import type { Opening } from '../schema';

// Against the London System, for Black.
//
// One thought runs through all lines: the bishop has left c1, so the pawn on b2 has no guard, and
// the queen comes to b6. Before that the knight stands on f6: without it 4... Qb6 is met by 5. Nc3,
// and in the trap on f5 the white queen would take on d5 as well.
export const opening: Opening = {
  id: 'against-the-london',
  summary: {
    en: 'You go for the pawn on b2, which the bishop has left behind. Clear play from move two.',
    ru: 'Вы охотитесь за пешкой b2, которую бросил слон. Ясная игра уже со второго хода.',
    kk: 'Піл тастап кеткен b2 сарбазын аулайсыз. Екінші жүрістен бастап ойын түсінікті.',
  },
  idea: [
    {
      text: {
        en: 'When the bishop went to f4, it stopped guarding b2. Your queen goes to b6, and White has to do something about that pawn.',
        ru: 'Слон ушёл на f4 и перестал охранять b2. Ваш ферзь выйдет на b6, и белым придётся что-то делать с этой пешкой.',
        kk: 'Піл f4 шаршысына кетіп, b2 сарбазын қорғауды қойды. Уәзіріңіз b6 шаршысына шығады да, ақтар ол сарбаздың қамын ойлауға мәжбүр болады.',
      },
      arrows: [
        ['d8', 'b6'],
        ['b6', 'b2'],
      ],
      squares: ['b2'],
    },
    {
      text: {
        en: 'The pawn on c5 has cleared the way for the queen and attacks d4. The knight on c6 will add to it. White’s whole set-up leans on that one pawn.',
        ru: 'Пешка c5 открыла дорогу ферзю и напала на d4. Конь с c6 добавит давления. На этой пешке держится вся расстановка белых.',
        kk: 'c5 сарбазы уәзірге жол ашып, d4 сарбазына шабуыл жасады. c6 шаршысындағы ат қысымды күшейтеді. Ақтардың бүкіл орналасуы осы сарбазға сүйенеді.',
      },
      arrows: [
        ['c5', 'd4'],
        ['b8', 'c6'],
        ['c6', 'd4'],
      ],
    },
    {
      text: {
        en: 'London players like to make the same moves against everything: e3, c3, Nf3, Bd3. Here at least one of them comes too late or loses a pawn.',
        ru: 'Любители лондонской играют одно и то же против всего: e3, c3, Кf3, Сd3. Здесь хотя бы один из этих ходов опоздает или будет стоить пешки.',
        kk: 'Лондон жүйесін ұнататындар бәріне қарсы бірдей ойнайды: e3, c3, Кf3, Сd3. Мұнда солардың кемінде біреуі кешігеді немесе сарбаздан айырады.',
      },
      arrows: [
        ['e2', 'e3'],
        ['c2', 'c3'],
        ['g1', 'f3'],
      ],
    },
    {
      text: {
        en: 'Your own bishop from c8 goes out before you play e6. From f5 it looks at c2, and that will matter more than you think.',
        ru: 'Свой слон с c8 выводите до хода e6. С f5 он смотрит на c2, и это окажется важнее, чем кажется.',
        kk: 'c8 піліңізді e6 жүрісіне дейін шығарыңыз. f5 шаршысынан ол c2 шаршысына қарайды, мұның маңызы сіз ойлағаннан зор.',
      },
      arrows: [
        ['c8', 'f5'],
        ['f5', 'c2'],
      ],
    },
  ],
  plans: {
    white: {
      at: { line: 'main', move: '10. Be2' },
      text: {
        en: 'White wants to undo the clamp on c4 with b3 or to open the centre with e4. The knight likes e5, backed by the bishop on f4. As long as the queen has to stay near b2, none of it is easy.',
        ru: 'Белые хотят подорвать пешку c4 ходом b3 или вскрыть центр ходом e4. Коня тянет на e5, под защиту слона f4. Но пока ферзь привязан к b2, всё это даётся нелегко.',
        kk: 'Ақтар c4 сарбазын b3 жүрісімен бұзғысы немесе e4 жүрісімен орталықты ашқысы келеді. Аты f4 пілі қорғайтын e5 шаршысына ұмтылады. Бірақ уәзір b2 сарбазына байланып тұрғанда, мұның бәрі оңай емес.',
      },
      arrows: [
        ['b2', 'b3'],
        ['e3', 'e4'],
        ['f3', 'e5'],
      ],
    },
    black: {
      at: { line: 'main', move: '10. Be2' },
      text: {
        en: 'Get rid of the bishop on f4: your knight goes to h5 and takes it. On the other wing you have more room. The queen steps aside, and the b-pawn runs to b5 and b4 against c3.',
        ru: 'Избавьтесь от слона f4: конь идёт на h5 и меняет его. На другом фланге у вас больше места. Ферзь отойдёт, и пешка b побежит на b5 и b4, против c3.',
        kk: 'f4 пілінен құтылыңыз: ат h5 шаршысына барып, оны айырбастайды. Екінші қанатта сіздің орныңыз кең. Уәзір шеттейді де, b сарбазы b5 пен b4 арқылы c3 сарбазына қарсы жүреді.',
      },
      arrows: [
        ['f6', 'h5'],
        ['h5', 'f4'],
        ['b6', 'a5'],
        ['b7', 'b5'],
      ],
    },
  },
  lines: [
    {
      id: 'main',
      kind: 'main',
      title: {
        en: 'White guards b2 with the queen',
        ru: 'Белые защищают b2 ферзём',
        kk: 'Ақтар b2 сарбазын уәзірмен қорғайды',
      },
      about: {
        en: 'White builds the usual wall of pawns: d4, e3, c3. You attack b2, chase the white queen twice, and your bishop comes out to f5 for free. Most of your games against the London begin like this.',
        ru: 'Белые строят обычную стенку из пешек: d4, e3, c3. Вы нападаете на b2, дважды гоните белого ферзя и бесплатно выводите слона на f5. Так начинается большинство партий против лондонской.',
        kk: 'Ақтар үйреншікті сарбаз қабырғасын құрады: d4, e3, c3. Сіз b2 сарбазына шабуыл жасап, ақ уәзірді екі рет қуасыз, ал піліңіз f5 шаршысына тегін шығады. Лондон жүйесіне қарсы партиялардың көбі осылай басталады.',
      },
      moves: [
        {
          san: 'd4',
          text: {
            en: 'The pawn is protected by the queen from the first moment. White can now bring out the bishop from c1 at once, and London players do just that.',
            ru: 'Пешку с первой секунды защищает ферзь. Слон c1 теперь может выйти сразу, и любители лондонской так и делают.',
            kk: 'Сарбазды алғашқы сәттен уәзір қорғайды. Енді c1 пілі бірден шыға алады, Лондон жүйесін ұнататындар дәл солай жасайды.',
          },
          arrows: [
            ['d1', 'd4'],
            ['c1', 'f4'],
          ],
        },
        {
          san: 'd5',
          lead: {
            en: 'Keep White from putting a second pawn in the centre next move.',
            ru: 'Не дайте белым следующим ходом поставить в центр вторую пешку.',
            kk: 'Ақтар келесі жүрісте орталыққа екінші сарбазын қоймасын.',
          },
          text: {
            en: 'A pawn of your own in the centre, and e4 is taken from White. In this opening it will also be the anchor of a pawn on c4.',
            ru: 'Своя пешка в центре, и поле e4 у белых отнято. В этом дебюте она к тому же станет опорой для пешки на c4.',
            kk: 'Орталықта өз сарбазыңыз бар, e4 шаршысы ақтардан тартып алынды. Бұл дебютте ол c4 шаршысына баратын сарбазға да тірек болады.',
          },
          arrows: [
            ['d5', 'e4'],
            ['d5', 'c4'],
          ],
          also: [
            {
              san: 'Nf6',
              text: {
                en: 'Just as good, and d5 may follow. We begin with the pawn, because it fits every answer in this opening.',
                ru: 'Не хуже, а d5 можно сыграть следом. Мы начинаем с пешки: она подходит ко всем вариантам этого дебюта.',
                kk: 'Одан кем емес, d5 жүрісін кейін жасауға болады. Біз сарбаздан бастаймыз: ол осы дебюттің барлық нұсқасына сай келеді.',
              },
            },
          ],
        },
        {
          san: 'Bf4',
          text: {
            en: 'The London System. The bishop gets out before the pawn on e2 moves, which is sensible. But look back at b2: its guard has gone.',
            ru: 'Лондонская система. Слон вышел раньше, чем пойдёт пешка e2, и это разумно. Но взгляните на b2: её сторож ушёл.',
            kk: 'Лондон жүйесі. Піл e2 сарбазынан бұрын шықты, бұл — орынды. Бірақ b2 сарбазына қараңыз: оның күзетшісі кетіп қалды.',
          },
          arrows: [['f4', 'c7']],
          squares: ['b2'],
        },
        {
          san: 'c5',
          lead: {
            en: 'Attack White’s centre pawn, and open a path for your queen while you are at it.',
            ru: 'Нападите на центральную пешку белых и заодно откройте дорогу своему ферзю.',
            kk: 'Ақтардың орталық сарбазына шабуыл жасап, өз уәзіріңізге де жол ашыңыз.',
          },
          text: {
            en: 'Two jobs in one move: d4 is attacked, and the queen can go to b6. If you develop quietly instead, White finishes the wall in peace and starts an attack on your king.',
            ru: 'Один ход — два дела: пешка d4 под боем, а ферзю открылась дорога на b6. Сыграйте тихо — и белые спокойно достроят стенку, а потом займутся вашим королём.',
            kk: 'Бір жүрісте екі іс: d4 сарбазы шабуыл астында, уәзірге b6 шаршысына жол ашылды. Жай ғана тас шығарсаңыз, ақтар қабырғасын алаңсыз бітіріп, патшаңызға шабуыл бастайды.',
          },
          arrows: [
            ['c5', 'd4'],
            ['d8', 'b6'],
          ],
          also: [
            {
              san: 'Nf6',
              text: {
                en: 'Natural and good. You can play c5 a move later; the only thing you miss is making White think at once.',
                ru: 'Естественно и хорошо. Ход c5 можно сделать и позже, только белым пока не придётся думать.',
                kk: 'Табиғи әрі жақсы жүріс. c5 жүрісін кейін де жасауға болады, тек ақтар әзірге ойланбайды.',
              },
            },
            {
              san: 'Bf5',
              text: {
                en: 'You mirror White and get a sound game. This opening looks for more: it goes after d4 and b2.',
                ru: 'Вы повторяете ход белых и получаете надёжную игру. Но этот дебют хочет большего: он берётся за d4 и b2.',
                kk: 'Ақтардың жүрісін қайталап, сенімді ойын аласыз. Бірақ бұл дебют одан көпті көздейді: d4 пен b2 сарбаздарын.',
              },
            },
            {
              san: 'e6',
              text: {
                en: 'Solid, but it shuts in your bishop on c8 while White’s stands outside. Here that bishop comes out first.',
                ru: 'Прочно, но слон c8 окажется взаперти, а белый уже гуляет. Здесь сначала выйдет ваш слон.',
                kk: 'Берік жүріс, бірақ c8 піліңіз қамалып қалады, ал ақтардікі сыртта. Мұнда алдымен сіздің піліңіз шығады.',
              },
            },
          ],
        },
        {
          san: 'e3',
          text: {
            en: 'The pawn holds d4. It cannot help b2, and it closes the way back to c1 for the bishop.',
            ru: 'Пешка подпёрла d4. Помочь b2 она не может, а слону закрыла дорогу обратно на c1.',
            kk: 'Сарбаз d4 сарбазын қолдады. b2 сарбазына ол көмектесе алмайды, ал пілдің c1 шаршысына қайтар жолын жауып тастады.',
          },
          arrows: [['e3', 'd4']],
          squares: ['b2'],
        },
        {
          san: 'Nc6',
          lead: {
            en: 'One piece of yours should join the pawn against d4.',
            ru: 'Против d4 пешке нужна подмога: подключите фигуру.',
            kk: 'd4 сарбазына қарсы сарбазыңызға көмекші керек: бір тасыңызды қосыңыз.',
          },
          text: {
            en: 'Pawn and knight both weigh on d4 now. From d7 the knight would be out as well, but nothing in White’s camp would mind it.',
            ru: 'Теперь на d4 давят двое: пешка и конь. С d7 конь тоже был бы в игре, но белым до него не было бы дела.',
            kk: 'Енді d4 сарбазына екеуі қысым жасайды: сарбаз бен ат. d7 шаршысынан да ат ойынға қосылар еді, бірақ ақтарға одан қауіп болмас еді.',
          },
          arrows: [
            ['c6', 'd4'],
            ['c5', 'd4'],
          ],
          also: [
            {
              san: 'Nf6',
              text: {
                en: 'Both knights come out in this line, and it does not matter which one goes first.',
                ru: 'В этом варианте выйдут оба коня, и неважно, который первым.',
                kk: 'Бұл нұсқада екі ат та шығады, қайсысы бірінші екені маңызды емес.',
              },
            },
            {
              san: 'cxd4',
              text: {
                en: 'Sound. After exd4 White gets the e-file half open and the wall is gone; we keep the tension a little longer.',
                ru: 'Надёжно. После e:d4 стенки нет, но у белых полуоткрытая вертикаль e. Мы с разменом подождём.',
                kk: 'Сенімді. e:d4 жүрісінен кейін қабырға жоқ, бірақ ақтардың e тік жолы жартылай ашық. Біз айырбасты күте тұрамыз.',
              },
            },
          ],
        },
        {
          san: 'Nf3',
          text: {
            en: 'White defends d4 once more and wants e5 for this knight. The set-up is nearly complete.',
            ru: 'Белые ещё раз защитили d4, а коня метят на e5. Расстановка почти готова.',
            kk: 'Ақтар d4 сарбазын тағы қорғады, атын e5 шаршысына апармақ. Орналасу дерлік дайын.',
          },
          arrows: [
            ['f3', 'd4'],
            ['f3', 'e5'],
          ],
        },
        {
          san: 'Nf6',
          lead: {
            en: 'Do not send the queen out yet: d5 needs a second guard first.',
            ru: 'Ферзя пока не выводите: сначала у d5 должен появиться второй защитник.',
            kk: 'Уәзірді әзірге шығармаңыз: алдымен d5 сарбазына екінші қорғаушы керек.',
          },
          text: {
            en: 'A patient move with a sharp point. The knight holds d5, and only with that support do the tricks against b2 work.',
            ru: 'Терпеливый ход с острым смыслом. Конь держит d5, и только с этой опорой сработают все фокусы вокруг b2.',
            kk: 'Сабырлы, бірақ астарлы жүріс. Ат d5 сарбазын қорғайды, b2 сарбазына қарсы айлалардың бәрі тек осы тіректің арқасында іске асады.',
          },
          arrows: [['f6', 'd5']],
          squares: ['d5'],
          also: [
            {
              san: 'e6',
              text: {
                en: 'Safe and sound. But your bishop on c8 would then stay at home, and in this line it has a job on f5.',
                ru: 'Надёжно. Но слон c8 тогда останется дома, а в этом варианте у него есть работа на f5.',
                kk: 'Сенімді. Бірақ онда c8 піліңіз үйде қалады, ал бұл нұсқада оның f5 шаршысында ісі бар.',
              },
            },
            {
              san: 'Bg4',
              text: {
                en: 'The bishop pins the knight that guards d4. Here it goes to f5 instead, against the white queen.',
                ru: 'Слон связывает коня, который защищает d4. А здесь он пойдёт на f5, против белого ферзя.',
                kk: 'Піл d4 сарбазын қорғайтын атты байлайды. Ал мұнда ол f5 шаршысына, ақ уәзірге қарсы шығады.',
              },
            },
          ],
          wrong: [
            {
              san: 'Qb6',
              text: {
                en: 'One move too soon. White answers Nc3: the knight attacks d5 and is ready for b5 and c7, and your queen has no time for b2.',
                ru: 'На ход раньше, чем надо. Белые ответят Кc3: конь бьёт на d5 и готов прыгнуть на b5, а вашему ферзю уже не до b2.',
                kk: 'Бір жүріс ерте. Ақтар Кc3 деп жауап береді: ат d5 сарбазына шабуыл жасап, b5 шаршысына секіруге дайын, уәзіріңіз b2 сарбазын алып үлгермейді.',
              },
            },
          ],
        },
        {
          san: 'c3',
          text: {
            en: 'The London triangle c3, d4, e3 is complete. It is firm, but the knight on b1 has lost c3, its best square, and b2 is as lonely as before.',
            ru: 'Лондонский треугольник c3, d4, e3 готов. Он прочный, но конь b1 лишился лучшего поля c3, а b2 всё так же одна.',
            kk: 'c3, d4, e3 үшбұрышы дайын. Ол берік, бірақ b1 шаршысындағы ат ең жақсы c3 шаршысынан айырылды, ал b2 бұрынғыдай жалғыз.',
          },
          arrows: [['c3', 'd4']],
          squares: ['b2'],
        },
        {
          san: 'Qb6',
          lead: {
            en: 'The bishop left home on move two. What has been unguarded ever since?',
            ru: 'Слон ушёл из дома на втором ходу. Что с тех пор стоит без охраны?',
            kk: 'Піл екінші жүрісте үйінен кетті. Содан бері не күзетсіз тұр?',
          },
          text: {
            en: 'The queen attacks b2, and White has no light piece to guard it. As a rule the white queen has to do it herself, and from then on she is tied to that pawn.',
            ru: 'Ферзь нападает на b2, а защитить её лёгкой фигурой белые не могут. Обычно это приходится делать ферзю, и с этой минуты он привязан к пешке.',
            kk: 'Уәзір b2 сарбазына шабуыл жасады, ал ақтар оны жеңіл таспен қорғай алмайды. Әдетте мұны ақ уәзірдің өзі істейді, содан бастап ол осы сарбазға байланып қалады.',
          },
          arrows: [['b6', 'b2']],
          also: [
            {
              san: 'e6',
              text: {
                en: 'A good solid move. Only it leaves White in peace, and the question about b2 is not asked.',
                ru: 'Хороший прочный ход. Только белым от него спокойно: вопрос про b2 так и не задан.',
                kk: 'Жақсы, берік жүріс. Бірақ одан ақтарға тыныш: b2 туралы сұрақ қойылмай қалады.',
              },
            },
            {
              san: 'Bg4',
              text: {
                en: 'The bishop pins the knight on f3. In this line it goes to f5 a little later, with an attack on the queen.',
                ru: 'Слон связывает коня f3. В этом варианте он чуть позже выйдет на f5 — с нападением на ферзя.',
                kk: 'Піл f3 шаршысындағы атты байлайды. Бұл нұсқада ол сәл кейін f5 шаршысына, уәзірге шабуылмен барады.',
              },
            },
          ],
        },
        {
          san: 'Qb3',
          text: {
            en: 'White guards b2 and offers to exchange queens. If you take, White takes back with the a-pawn and the rook on a1 wakes up.',
            ru: 'Белые защищают b2 и предлагают размен ферзей. Возьмёте вы — они возьмут пешкой a, и оживёт ладья a1.',
            kk: 'Ақтар b2 сарбазын қорғап, уәзір айырбастауды ұсынды. Сіз алсаңыз, олар a сарбазымен қайтарып алып, a1 турасы жанданады.',
          },
          arrows: [
            ['b3', 'b6'],
            ['a2', 'b3'],
          ],
        },
        {
          san: 'c4',
          lead: {
            en: 'Let White do the exchanging. Attack the queen with something cheap.',
            ru: 'Пусть меняют белые. Нападите на ферзя чем-нибудь дешёвым.',
            kk: 'Айырбасты ақтар жасасын. Уәзірге арзан таспен шабуыл жасаңыз.',
          },
          text: {
            en: 'The queen has to choose: exchange on b6, which opens the a-file for you, or go back. And the pawn on c4 takes d3 from the bishop on f1.',
            ru: 'Ферзю выбирать: меняться на b6, открывая вам вертикаль a, или отступать. А слону f1 пешка c4 закрыла поле d3.',
            kk: 'Уәзір таңдауы керек: b6 шаршысында айырбастап, сізге a тік жолын ашып беру немесе шегіну. Ал f1 піліне c4 сарбазы d3 шаршысын жапты.',
          },
          arrows: [['c4', 'b3']],
          squares: ['d3'],
        },
        {
          san: 'Qc2',
          text: {
            en: 'The queen steps back and still holds b2. But she now stands on a light diagonal, and your light-squared bishop has not moved yet.',
            ru: 'Ферзь отошёл и по-прежнему держит b2. Но теперь он стоит на белой диагонали, а ваш белопольный слон ещё не ходил.',
            kk: 'Уәзір шегініп, b2 сарбазын бәрібір ұстап тұр. Бірақ ол енді ақ диагональда, ал ақ шаршылы піліңіз әлі жүрген жоқ.',
          },
          arrows: [
            ['c2', 'b2'],
            ['c8', 'f5'],
          ],
        },
        {
          san: 'Bf5',
          lead: {
            en: 'Disturb the queen where she stands. She must not leave b2 out of sight.',
            ru: 'Потревожьте ферзя: выпускать b2 из виду ему нельзя.',
            kk: 'Уәзірді мазалаңыз: оған b2 сарбазын назардан шығаруға болмайды.',
          },
          text: {
            en: 'You offer the bishop. If the queen takes it, yours takes on b2 and then the rook in the corner. But first look at the white knight on b1. If it already stands on d2, the trick fails: the queen comes back from f5 to b1, and your bishop is gone. Then play Nh5 instead.',
            ru: 'Вы предлагаете слона. Возьмёт ферзь — ваш возьмёт на b2, а потом и ладью в углу. Но сначала взгляните на белого коня b1. Если он уже на d2, приём не проходит: ферзь вернётся с f5 на b1, и слона нет. Тогда вместо Сf5 играйте Кh5.',
            kk: 'Пілді ұсынасыз. Уәзір оны алса, сіздікі b2 сарбазын, сосын бұрыштағы тураны алады. Бірақ алдымен b1 шаршысындағы ақ атқа қараңыз. Ол d2 шаршысына шығып қойса, тәсіл жүрмейді: уәзір f5 шаршысынан b1 шаршысына қайтады, ал піл жоқ. Онда Сf5 орнына Кh5 жүріңіз.',
          },
          arrows: [
            ['f5', 'c2'],
            ['b6', 'b2'],
            ['b2', 'a1'],
          ],
          also: [
            {
              san: 'Nh5',
              text: {
                en: 'A good idea: the knight hunts the bishop on f4. First gain a move against the queen, the knight can go there later.',
                ru: 'Хорошая мысль: конь охотится за слоном f4. Но сначала выиграйте ход у ферзя, а конь туда ещё успеет.',
                kk: 'Жақсы ой: ат f4 пілін аулайды. Бірақ алдымен уәзірден бір жүріс ұтыңыз, ат ол жаққа кейін де барады.',
              },
            },
            {
              san: 'g6',
              text: {
                en: 'It prepares the same bishop move, slowly. You do not need the support: d5 is held by the knight.',
                ru: 'Готовит тот же ход слоном, но медленно. Поддержка не нужна: d5 держит конь.',
                kk: 'Сол піл жүрісін баяу дайындайды. Тірек керек емес: d5 сарбазын ат қорғап тұр.',
              },
            },
          ],
        },
        {
          san: 'Qc1',
          text: {
            en: 'The wise answer: the queen leaves the bishop alone and guards b2 from c1. But there she stands in the way of her own rook.',
            ru: 'Мудрый ответ: ферзь не трогает слона и охраняет b2 с c1. Но там он мешает собственной ладье.',
            kk: 'Ақылды жауап: уәзір пілге тимей, b2 сарбазын c1 шаршысынан қорғайды. Бірақ онда өз турасына кедергі болады.',
          },
          arrows: [['c1', 'b2']],
          squares: ['a1'],
        },
        {
          san: 'e6',
          lead: {
            en: 'Your light-squared bishop is outside. Now the other one wants out.',
            ru: 'Белопольный слон уже на воле. Теперь выйти хочет второй.',
            kk: 'Ақ шаршылы піл сыртта. Енді екіншісі шыққысы келеді.',
          },
          text: {
            en: 'On move two this step would have locked up the bishop from c8. Now it stands on f5, and the pawn frees the other bishop and supports d5.',
            ru: 'На втором ходу эта пешка заперла бы слона c8. Теперь он на f5, и она выпускает второго слона и подпирает d5.',
            kk: 'Екінші жүрісте бұл сарбаз c8 пілін қамап қояр еді. Енді ол f5 шаршысында, ал сарбаз екінші пілге жол ашып, d5 сарбазын қолдайды.',
          },
          arrows: [
            ['f8', 'e7'],
            ['e6', 'd5'],
          ],
          also: [
            {
              san: 'Nh5',
              text: {
                en: 'The knight goes for the bishop at once. We finish the development first and do it afterwards.',
                ru: 'Конь сразу идёт на слона. Мы сначала закончим развитие, а потом сыграем так же.',
                kk: 'Ат пілге бірден шабуыл жасайды. Біз алдымен тастарды шығарып бітіп, сосын солай жүреміз.',
              },
            },
            {
              san: 'h6',
              text: {
                en: 'The bishop on f5 gets a hiding place on h7. It can wait until a white knight looks at it.',
                ru: 'У слона f5 появится укрытие на h7. Но это подождёт, пока на него не нападёт конь.',
                kk: 'f5 піліне h7 шаршысында баспана болады. Бірақ оған ат шабуылдағанша күтуге болады.',
              },
            },
          ],
        },
        {
          san: 'Nbd2',
          text: {
            en: 'The knight takes the only square that is left and prepares b3 or e4, the two moves that could loosen your grip.',
            ru: 'Конь занял единственное оставшееся поле и готовит b3 или e4 — два хода, которые могли бы ослабить вашу хватку.',
            kk: 'Ат қалған жалғыз шаршыға шығып, b3 не e4 жүрісін дайындады: осы екеуі ғана қысымыңызды босата алады.',
          },
          arrows: [
            ['b2', 'b3'],
            ['e3', 'e4'],
          ],
        },
        {
          san: 'Be7',
          lead: {
            en: 'One more piece, and your king can leave the centre.',
            ru: 'Ещё одна фигура — и король сможет уйти из центра.',
            kk: 'Тағы бір тас шықса, патша орталықтан кете алады.',
          },
          text: {
            en: 'A modest square, but the right one: from d6 the bishop would be exchanged for the one on f4, which your knight is going to win from h5 anyway.',
            ru: 'Поле скромное, но верное: на d6 слон разменялся бы на слона f4, а за тем и так придёт ваш конь через h5.',
            kk: 'Қарапайым, бірақ дұрыс шаршы: d6 шаршысында піл f4 піліне айырбасталар еді, ал оған атыңыз h5 арқылы онсыз да барады.',
          },
          arrows: [
            ['e8', 'g8'],
            ['f6', 'h5'],
          ],
          also: [
            {
              san: 'h6',
              text: {
                en: 'If a white knight comes to h4, the bishop slips to h7. Castling can follow a move later.',
                ru: 'Придёт конь на h4 — слон спрячется на h7. Рокировка будет ходом позже.',
                kk: 'Ат h4 шаршысына келсе, піл h7 шаршысына тығылады. Рокировка бір жүріс кейін болады.',
              },
            },
            {
              san: 'Rc8',
              text: {
                en: 'The rook backs up c4 before White can play b3. Sensible; only the king has to wait for it.',
                ru: 'Ладья подпирает c4, пока белые не сыграли b3. Разумно, только королю придётся подождать.',
                kk: 'Тура ақтар b3 жүргенше c4 сарбазын қолдайды. Орынды, тек патша күте тұрады.',
              },
            },
          ],
        },
        {
          san: 'Be2',
          text: {
            en: 'The bishop would have loved d3, but your pawn on c4 forbids it. So it stands on e2 and looks at nothing much.',
            ru: 'Слону хотелось на d3, но туда не пускает ваша пешка c4. Вот он и стоит на e2, где дел у него немного.',
            kk: 'Піл d3 шаршысына барғысы келген еді, бірақ c4 сарбазыңыз жібермейді. Сондықтан ол e2 шаршысында, онда ісі аз.',
          },
          arrows: [['e1', 'g1']],
          squares: ['d3', 'e2'],
        },
        {
          san: 'O-O',
          lead: {
            en: 'All your light pieces are out. What is the last thing to do before you attack?',
            ru: 'Все лёгкие фигуры в игре. Что осталось сделать перед наступлением?',
            kk: 'Жеңіл тастардың бәрі шықты. Шабуыл алдында не істеу қалды?',
          },
          text: {
            en: 'Your development is finished, and White’s queen and rook still get in each other’s way on c1 and a1. You have solved the opening.',
            ru: 'Развитие закончено, а у белых ферзь c1 и ладья a1 всё ещё мешают друг другу. С дебютом вы справились.',
            kk: 'Тастарыңыз түгел шықты, ал ақтардың c1 шаршысындағы уәзірі мен a1 турасы әлі бір-біріне кедергі. Дебюттен жақсы өттіңіз.',
          },
          arrows: [['f8', 'c8']],
          squares: ['g8', 'c1'],
          also: [
            {
              san: 'h6',
              text: {
                en: 'The bishop on f5 gets a retreat. The king can castle right after it.',
                ru: 'У слона f5 появится отступление. А рокировка сразу за этим.',
                kk: 'f5 піліне шегінетін жер болады. Рокировка содан кейін бірден.',
              },
            },
          ],
        },
      ],
      end: {
        text: {
          en: 'A level game that is easier for you to play. Knight to h5, and the bishop on f4 is exchanged or driven off. Then move the queen from b6 to a5 or d8 and push the b-pawn to b5 and b4. If White plays b3, take it: your rooks will use the open lines.',
          ru: 'Игра равная, но играть вам легче. Конь идёт на h5, и слона f4 меняют или гонят. Потом уведите ферзя с b6 на a5 или d8 и двигайте пешку b на b5 и b4. На b3 берите: открытые линии пригодятся вашим ладьям.',
          kk: 'Ойын тең, бірақ сізге жеңілірек. Ат h5 шаршысына барып, f4 пілін айырбастайды не қуады. Сосын уәзірді b6 шаршысынан a5 не d8 шаршысына әкетіп, b сарбазын b5 пен b4 шаршыларына жылжытыңыз. Ақтар b3 жүрсе, алыңыз: ашық жолдар тураларыңызға керек.',
        },
        arrows: [
          ['f6', 'h5'],
          ['h5', 'f4'],
          ['b6', 'a5'],
          ['b7', 'b5'],
        ],
      },
    },
    {
      id: 'queen-takes-f5',
      kind: 'trap',
      title: { en: 'The queen takes on f5', ru: 'Ферзь берёт на f5', kk: 'Уәзір f5 пілін алады' },
      about: {
        en: 'White cannot resist the bishop on f5. You take on b2 and win the rook in the corner. There is one thing to know: the order of your moves. Take the rook too early and your own queen is caught there.',
        ru: 'Белые не удержались и взяли слона f5. Вы берёте на b2 и выигрываете ладью в углу. Важно знать одно — порядок ходов: если забрать ладью слишком рано, в углу поймают уже вашего ферзя.',
        kk: 'Ақтар шыдамай, f5 пілін алды. Сіз b2 сарбазын алып, бұрыштағы тураны ұтасыз. Бір нәрсені білу керек — жүрістердің ретін: тураны тым ерте алсаңыз, бұрышта өз уәзіріңіз ұсталып қалады.',
      },
      from: { line: 'main', move: '7... Bf5' },
      moves: [
        {
          san: 'Qxf5',
          mistake: true,
          text: {
            en: 'A mistake that is easy to understand: the bishop looked free. But the queen was the only guard of b2, and she has just left her post.',
            ru: 'Понятная ошибка: слон казался бесплатным. Но ферзь был единственным сторожем b2, и он только что покинул пост.',
            kk: 'Түсінікті қате: піл тегін сияқты көрінді. Бірақ b2 сарбазын жалғыз уәзір күзететін, ол жаңа ғана орнынан кетті.',
          },
          arrows: [['b6', 'b2']],
          squares: ['b2', 'f5'],
        },
        {
          san: 'Qxb2',
          lead: {
            en: 'The guard of a certain pawn has gone hunting. Go in.',
            ru: 'Сторож одной пешки ушёл на охоту. Заходите.',
            kk: 'Бір сарбаздың күзетшісі аңға кетті. Кіріңіз.',
          },
          text: {
            en: 'Pawn taken, and the rook on a1 is attacked. The queen also covers c2, so the white queen cannot come home the way she left. If the knight were not on f6, she could now take on d5.',
            ru: 'Пешка взята, ладья a1 под боем. К тому же ферзь держит c2: белому ферзю тем же путём домой не вернуться. Не будь вашего коня на f6, белый ферзь мог бы ещё взять на d5.',
            kk: 'Сарбаз алынды, a1 турасы шабуыл астында. Уәзіріңіз c2 шаршысын да бақылайды: ақ уәзір келген жолымен қайта алмайды. Атыңыз f6 шаршысында тұрмаса, ол d5 сарбазын алар еді.',
          },
          arrows: [
            ['b2', 'a1'],
            ['b2', 'c2'],
            ['f6', 'd5'],
          ],
          wrong: [
            {
              san: 'e6',
              text: {
                en: 'It attacks the queen, but she returns to c2 with your bishop in her pocket. First take what she left unguarded.',
                ru: 'Нападает на ферзя, но тот вернётся на c2 с вашим слоном в кармане. Сначала берите то, что он бросил.',
                kk: 'Уәзірге шабуыл жасайды, бірақ ол піліңізді алып, c2 шаршысына қайтады. Алдымен оның тастап кеткенін алыңыз.',
              },
            },
          ],
        },
        {
          san: 'Be2',
          text: {
            en: 'White gives up the rook and prepares to castle. The hidden thought: if you take at once, White castles and comes back to c2 with the queen, and yours sits locked in the corner.',
            ru: 'Белые махнули рукой на ладью и готовят рокировку. Тайная мысль: возьмёте сразу — они рокируются, вернут ферзя на c2, и ваш окажется заперт в углу.',
            kk: 'Ақтар турадан күдер үзіп, рокировкаға дайындалды. Құпия ойы: бірден алсаңыз, рокировка жасап, уәзірін c2 шаршысына қайтарады, сонда сіздікі бұрышта қамалып қалады.',
          },
          arrows: [
            ['e1', 'g1'],
            ['f5', 'c2'],
          ],
          squares: ['a1'],
        },
        {
          san: 'e6',
          lead: {
            en: 'The rook will not run away. First send the white queen far from c2.',
            ru: 'Ладья никуда не денется. Сначала прогоните белого ферзя подальше от c2.',
            kk: 'Тура ешқайда кетпейді. Алдымен ақ уәзірді c2 шаршысынан алысқа қуыңыз.',
          },
          text: {
            en: 'The key move of the line. The queen is attacked, and as long as yours stands on b2, c2 is not safe for her. She has to go to the far side, and nobody will be left to lock you in.',
            ru: 'Ключевой ход варианта. Ферзь под боем, а c2 ему недоступно, пока ваш стоит на b2. Уходить придётся на другой край, и запереть вас будет некому.',
            kk: 'Нұсқаның басты жүрісі. Уәзір шабуыл астында, ал сіздікі b2 шаршысында тұрғанда оған c2 қауіпті. Ол басқа шетке кетуге мәжбүр, сонда сізді қамайтын ешкім қалмайды.',
          },
          arrows: [
            ['e6', 'f5'],
            ['b2', 'c2'],
          ],
          also: [
            {
              san: 'g6',
              text: {
                en: 'The other way to drive the queen off, and just as good. With e6 your bishop on f8 comes out faster.',
                ru: 'Другой способ прогнать ферзя, ничуть не хуже. Но после e6 быстрее выйдет слон f8.',
                kk: 'Уәзірді қуудың екінші жолы, одан кем емес. Бірақ e6 жүрісінен кейін f8 пілі тезірек шығады.',
              },
            },
          ],
          wrong: [
            {
              san: 'Qxa1',
              text: {
                en: 'This is what White hopes for. After castling the queen comes back to c2, the knight leaves b1, and the rook on f1 attacks your queen in the corner.',
                ru: 'На это белые и надеются. После рокировки ферзь вернётся на c2, конь уйдёт с b1, и ладья f1 нападёт на вашего ферзя в углу.',
                kk: 'Ақтар осыны күтіп отыр. Рокировкадан кейін уәзір c2 шаршысына қайтады, ат b1 шаршысынан кетеді, ал f1 турасы бұрыштағы уәзіріңізге шабуыл жасайды.',
              },
            },
          ],
        },
        {
          san: 'Qh3',
          text: {
            en: 'The queen saves herself on the far edge. From there she sees h7 and nothing that could disturb you.',
            ru: 'Ферзь спасся на самом краю. Оттуда ему видна разве что пешка h7, а вам он не помеха.',
            kk: 'Уәзір тақтаның шетіне барып құтылды. Ол жерден оған h7 ғана көрінеді, сізге кедергі жоқ.',
          },
          squares: ['h3', 'c2'],
        },
        {
          san: 'Qxa1',
          lead: {
            en: 'Now the corner is safe. Collect.',
            ru: 'Теперь в углу безопасно. Забирайте.',
            kk: 'Енді бұрыш қауіпсіз. Алыңыз.',
          },
          text: {
            en: 'A rook and a pawn for the bishop. The white queen is too far away to shut the door, and a2 and b2 are open for your way back.',
            ru: 'Ладья и пешка за слона. Белый ферзь слишком далеко, чтобы захлопнуть дверь, а для возвращения у вас есть a2 и b2.',
            kk: 'Піл үшін тура мен сарбаз алдыңыз. Ақ уәзір есікті жабуға тым алыс, ал қайтуға a2 мен b2 шаршылары ашық.',
          },
          arrows: [
            ['a1', 'a2'],
            ['a1', 'b2'],
          ],
          also: [
            {
              san: 'Be7',
              text: {
                en: 'Strong as well, the rook on a1 still cannot escape. But why wait: now it is safe to take.',
                ru: 'Ладья a1 по-прежнему никуда не уйдёт. Но зачем ждать, если брать уже безопасно?',
                kk: 'a1 турасы бәрібір қашпайды. Бірақ алу қауіпсіз болса, күтудің не керегі бар?',
              },
            },
          ],
        },
        {
          san: 'O-O',
          text: {
            en: 'White is castled at last. When the knight leaves b1, the rook on f1 will look at your queen, so keep her exit in mind.',
            ru: 'Белые наконец рокировались. Когда конь уйдёт с b1, ладья f1 посмотрит на вашего ферзя, так что помните о выходе.',
            kk: 'Ақтар ақыры рокировка жасады. Ат b1 шаршысынан кетсе, f1 турасы уәзіріңізге қарайды, сондықтан шығар жолды ұмытпаңыз.',
          },
          arrows: [
            ['b1', 'd2'],
            ['f1', 'a1'],
          ],
        },
        {
          san: 'Be7',
          lead: {
            en: 'You have won enough. Now look after your own king: he is still in the centre.',
            ru: 'Вы выиграли достаточно. Теперь позаботьтесь о своём короле: он ещё в центре.',
            kk: 'Жеткілікті ұттыңыз. Енді өз патшаңыздың қамын ойлаңыз: ол әлі ортада.',
          },
          text: {
            en: 'One move from castling. If the knight goes to d2 and uncovers the rook, your queen takes on a2 and is out of the corner with another pawn.',
            ru: 'До рокировки один ход. Если конь уйдёт на d2 и откроет ладью, ваш ферзь возьмёт на a2 и выйдет из угла ещё с одной пешкой.',
            kk: 'Рокировкаға бір жүріс қалды. Ат d2 шаршысына кетіп, турасын ашса, уәзіріңіз a2 сарбазын алып, бұрыштан тағы бір сарбазбен шығады.',
          },
          arrows: [
            ['e8', 'g8'],
            ['a1', 'a2'],
          ],
          also: [
            {
              san: 'Qb2',
              text: {
                en: 'Careful: the queen leaves the corner at once. There is no hurry, a2 stays open for her, but it does no harm.',
                ru: 'Осторожно: ферзь сразу уходит из угла. Спешить незачем, поле a2 ему открыто, но и вреда нет.',
                kk: 'Сақ жүріс: уәзір бұрыштан бірден кетеді. Асығудың қажеті жоқ, a2 ашық, бірақ зияны да жоқ.',
              },
            },
          ],
        },
      ],
      end: {
        text: {
          en: 'A rook and a pawn for a bishop is a winning lead. Castle, take on a2 when you like and bring the queen home. Watch the white queen and a pawn on g4 near your king. After that exchange queens if you can: then only your extra rook is left to talk.',
          ru: 'Ладья и пешка за слона — это выигрыш. Рокируйтесь, заберите на a2, когда удобно, и верните ферзя домой. Следите за белым ферзём и ходом g4 у вашего короля. А потом меняйте ферзей: без них всё решит лишняя ладья.',
          kk: 'Піл үшін тура мен сарбаз — жеңіске жететін артықшылық. Рокировка жасап, ыңғайлы кезде a2 сарбазын алыңыз да, уәзірді үйіне қайтарыңыз. Патшаңыздың жанындағы ақ уәзір мен g4 жүрісін қадағалаңыз. Сосын уәзірлерді айырбастаңыз: онсыз бәрін артық тура шешеді.',
        },
        arrows: [
          ['e8', 'g8'],
          ['a1', 'a2'],
        ],
      },
    },
    {
      id: 'queens-off',
      kind: 'line',
      title: {
        en: 'White exchanges queens on b6',
        ru: 'Белые меняют ферзей на b6',
        kk: 'Ақтар b6 шаршысында уәзір айырбастайды',
      },
      about: {
        en: 'Chased by the pawn, the white queen takes on b6. Many think your doubled pawns are weak then. In truth they give you an open file for the rook and a pawn that runs down the board first.',
        ru: 'Пешка гонит ферзя, и он меняется на b6. Многие думают, что ваши сдвоенные пешки слабы. На деле они дают вам открытую вертикаль для ладьи и пешку, которая первой побежит вперёд.',
        kk: 'Сарбаз қуған ақ уәзір b6 шаршысында айырбастайды. Көбі қосарланған сарбаздарыңыз әлсіз деп ойлайды. Шындығында олар тураңызға ашық жол береді, ал бір сарбаз алға бірінші болып жүреді.',
      },
      from: { line: 'main', move: '6... c4' },
      moves: [
        {
          san: 'Qxb6',
          text: {
            en: 'White takes the easy way: no more worries about the queen. But the pawn that takes back gives your rook on a8 its file without a single move.',
            ru: 'Белые выбирают лёгкий путь: о ферзе больше думать не надо. Но пешка, которая возьмёт назад, даром откроет вертикаль ладье a8.',
            kk: 'Ақтар оңай жолды таңдады: уәзір туралы ойлаудың қажеті жоқ. Бірақ қайтарып алатын сарбаз a8 тураңызға жолды тегін ашып береді.',
          },
          arrows: [
            ['a7', 'b6'],
            ['a8', 'a2'],
          ],
          squares: ['b6'],
        },
        {
          san: 'axb6',
          lead: {
            en: 'There is only one way to get the queen back, and it opens something for you.',
            ru: 'Вернуть ферзя можно только одним способом, и он вам кое-что откроет.',
            kk: 'Уәзірді қайтарудың жалғыз жолы бар, ол сізге бірдеңе ашып береді.',
          },
          text: {
            en: 'The rook looks down the a-file at a2 without having moved. And your two b-pawns are no burden: the front one has a road to b5 and b4.',
            ru: 'Ладья, не сделав ни хода, смотрит по вертикали на a2. И сдвоенные пешки не обуза: передняя пойдёт на b5 и b4.',
            kk: 'Тура бір де жүріс жасамай, a тік жолымен a2 сарбазына қарап тұр. Қосарланған сарбаздар да жүк емес: алдыңғысы b5 пен b4 шаршыларына барады.',
          },
          arrows: [
            ['a8', 'a2'],
            ['b6', 'b5'],
          ],
          squares: ['b6', 'b7'],
        },
        {
          san: 'Nbd2',
          text: {
            en: 'The knight develops and looks at c4. White would like to break your chain with b3 or e4.',
            ru: 'Конь развивается и посматривает на c4. Белые хотели бы разбить вашу цепь ходом b3 или e4.',
            kk: 'Ат ойынға қосылып, c4 сарбазына қарайды. Ақтар тізбегіңізді b3 не e4 жүрісімен бұзғысы келеді.',
          },
          arrows: [
            ['d2', 'c4'],
            ['b2', 'b3'],
          ],
        },
        {
          san: 'b5',
          lead: {
            en: 'A white knight looks at your foremost pawn. One of the twins can protect it.',
            ru: 'На вашу переднюю пешку смотрит конь. Её может защитить одна из двух сдвоенных.',
            kk: 'Алдыңғы сарбазыңызға ат қарап тұр. Оны қосарланған екеудің бірі қорғай алады.',
          },
          text: {
            en: 'The doubled pawn does a job already: it holds c4 and is on its way to b4. An undoubled pawn on b7 would still be asleep.',
            ru: 'Сдвоенная пешка уже при деле: держит c4 и собирается на b4. Стой она на b7, она бы ещё спала.',
            kk: 'Қосарланған сарбаз іске кірісті: c4 сарбазын ұстап тұр, әрі b4 шаршысына барады. b7 шаршысында тұрса, әлі ұйықтап жатар еді.',
          },
          arrows: [
            ['b5', 'c4'],
            ['b5', 'b4'],
          ],
          also: [
            {
              san: 'Bf5',
              text: {
                en: 'The bishop takes its diagonal. The pawn first or the bishop first, both will stand there.',
                ru: 'Слон занимает свою диагональ. Пешка или слон первым — неважно, встанут оба.',
                kk: 'Піл өз диагоналіне шығады. Сарбаз бұрын ба, піл бұрын ба, бәрібір екеуі де орнына тұрады.',
              },
            },
            {
              san: 'h6',
              text: {
                en: 'It keeps a home for the bishop on h7. Useful later; now c4 is attacked by a knight, so support it first.',
                ru: 'Готовит слону домик на h7. Пригодится позже, а сейчас лучше поддержать c4: на неё смотрит конь.',
                kk: 'Пілге h7 шаршысында орын дайындайды. Кейін керек болады, ал қазір c4 сарбазын қолдаған дұрыс: оған ат қарап тұр.',
              },
            },
          ],
        },
        {
          san: 'Be2',
          text: {
            en: 'Again the bishop finds d3 closed and has to be content with e2. White is going to castle.',
            ru: 'И снова поле d3 закрыто, слону пришлось довольствоваться e2. Белые готовят рокировку.',
            kk: 'Тағы да d3 жабық, піл e2 шаршысына риза болуға мәжбүр. Ақтар рокировкаға дайындалып жатыр.',
          },
          arrows: [['e1', 'g1']],
          squares: ['d3'],
        },
        {
          san: 'Bf5',
          lead: {
            en: 'One of your bishops can still get outside your pawns. Do it before they close.',
            ru: 'Один из слонов ещё может выйти за пешки. Успейте, пока они не закрылись.',
            kk: 'Піліңіздің бірі әлі сарбаздардың сыртына шыға алады. Жол жабылмай тұрғанда үлгеріңіз.',
          },
          text: {
            en: 'From f5 the bishop looks at b1 and c2, squares the white rooks would like to use. After e6 it would have sat behind its own pawns.',
            ru: 'С f5 слон смотрит на c2 и b1 — поля, нужные белым ладьям. После e6 он сидел бы за своими пешками.',
            kk: 'f5 шаршысынан піл ақ тураларға керек c2 мен b1 шаршыларына қарайды. e6 жүрісінен кейін ол өз сарбаздарының артында отырып қалар еді.',
          },
          arrows: [
            ['f5', 'c2'],
            ['f5', 'b1'],
          ],
          also: [
            {
              san: 'e6',
              text: {
                en: 'Playable, and your centre is firm. Only the bishop on c8 then has no good way out.',
                ru: 'Можно, и центр крепкий. Только слону c8 тогда не выйти на хорошее поле.',
                kk: 'Болады, орталық берік. Бірақ онда c8 пілі жақсы шаршыға шыға алмайды.',
              },
            },
            {
              san: 'h6',
              text: {
                en: 'A careful preparation for the bishop. You can also go to f5 at once, there is no knight on h4 yet.',
                ru: 'Осторожная подготовка к выходу слона. Но на f5 можно и сразу: коня на h4 ещё нет.',
                kk: 'Пілдің шығуына сақ дайындық. Бірақ f5 шаршысына бірден де болады: h4 шаршысында ат әлі жоқ.',
              },
            },
          ],
        },
        {
          san: 'O-O',
          text: {
            en: 'White castles. Without queens the king would have been safe in the centre too, close to the queenside where the fight will be.',
            ru: 'Белые рокируются. Без ферзей королю и в центре было бы спокойно, зато ближе к ферзевому флангу, где пойдёт борьба.',
            kk: 'Ақтар рокировка жасады. Уәзірлерсіз патша ортада да қауіпсіз болар еді, әрі күрес болатын уәзір қанатына жақын тұрар еді.',
          },
          squares: ['g1', 'b2'],
        },
        {
          san: 'e6',
          lead: {
            en: 'The bishop is out. Now support your centre and wake the other one.',
            ru: 'Слон вышел. Теперь укрепите центр и разбудите второго.',
            kk: 'Піл шықты. Енді орталықты бекітіп, екіншісін оятыңыз.',
          },
          text: {
            en: 'The chain b5, c4, d5, e6 holds together: each pawn is covered by the next. Now b4 is coming, and the bishop from f8 helps with it.',
            ru: 'Цепочка b5, c4, d5, e6 держится сама: пешки прикрывают друг друга. Теперь готовится b4, и слон f8 ему поможет.',
            kk: 'b5, c4, d5, e6 тізбегі берік: сарбаздар бірін-бірі қорғап тұр. Енді b4 жүрісі дайындалады, оған f8 пілі көмектеседі.',
          },
          arrows: [
            ['f8', 'b4'],
            ['b5', 'b4'],
          ],
          also: [
            {
              san: 'h6',
              text: {
                en: 'Now the bishop on f5 has h7 if a knight attacks it. The pawn on e6 can follow.',
                ru: 'Теперь у слона f5 есть поле h7, если нападёт конь. А e6 будет следующим.',
                kk: 'Ат шабуылдаса, f5 піліне h7 шаршысы бар. e6 жүрісі содан кейін болады.',
              },
            },
            {
              san: 'b4',
              text: {
                en: 'Tempting and good: the pawn already hits c3. In this line your king side gets ready a move earlier.',
                ru: 'Заманчиво и хорошо: пешка уже бьёт на c3. В этом варианте сначала готовят королевский фланг.',
                kk: 'Қызықтырады, әрі жақсы: сарбаз c3 сарбазына соққы береді. Бұл нұсқада алдымен патша қанаты дайындалады.',
              },
            },
          ],
        },
      ],
      end: {
        text: {
          en: 'You are the one who plays here. Push b4: if White takes, the pawn on b2 or a2 will be weak, and your rook on a8 already looks there. Bring the bishop to e7, and the king may stay in the centre or castle. Exchanges do not hurt you, the open file stays yours.',
          ru: 'Играете здесь вы. Двигайте b4: если белые возьмут, ослабеет b2 или a2, а туда уже смотрит ладья a8. Слона на e7, король может и рокироваться, и остаться в центре. Размены вам не страшны: открытая вертикаль останется вашей.',
          kk: 'Мұнда бастама сізде. b4 жүріңіз: ақтар алса, b2 не a2 сарбазы әлсірейді, ал a8 тураңыз сол жаққа қарап тұр. Пілді e7 шаршысына шығарыңыз, патша рокировка жасай да, ортада қала да алады. Айырбастан қорықпаңыз: ашық жол сізде қалады.',
        },
        arrows: [
          ['b5', 'b4'],
          ['f8', 'e7'],
          ['a8', 'a2'],
        ],
      },
    },
    {
      id: 'free-pawn-b2',
      kind: 'line',
      title: {
        en: 'White forgets b2: 5. Bd3',
        ru: 'Белые забыли о b2: 5. Сd3',
        kk: 'Ақтар b2 сарбазын ұмытты: 5. Сd3',
      },
      about: {
        en: 'Here White begins with the knight on f3 and plays the London by habit: bishop to d3, castles. Nobody has looked at b2. You win the pawn, and you learn how the queen gets out again safely.',
        ru: 'Белые начинают с коня f3 и играют лондонскую по привычке: слон на d3, рокировка. На b2 никто не посмотрел. Вы выигрываете пешку и узнаёте, как ферзю оттуда безопасно уйти.',
        kk: 'Ақтар Кf3 жүрісінен бастап, Лондон жүйесін әдетпен ойнайды: піл d3 шаршысында, рокировка. b2 сарбазына ешкім қараған жоқ. Сіз сарбазды ұтасыз және уәзірдің ол жерден қалай аман шығатынын білесіз.',
      },
      from: { line: 'main', move: '1... d5' },
      moves: [
        {
          san: 'Nf3',
          text: {
            en: 'White holds back the bishop for one move. It may still be a London, but it could also become a Queen’s Gambit.',
            ru: 'Белые на ход придержали слона. Это ещё может стать лондонской, а может и ферзевым гамбитом.',
            kk: 'Ақтар пілін бір жүріске кідіртті. Бұл әлі Лондон жүйесі де, уәзір гамбиті де болуы мүмкін.',
          },
          arrows: [
            ['c1', 'f4'],
            ['c2', 'c4'],
          ],
        },
        {
          san: 'Nf6',
          lead: {
            en: 'White has not shown the plan yet. Answer with the piece you will need in every case.',
            ru: 'Белые ещё не показали план. Ответьте фигурой, которая нужна в любом случае.',
            kk: 'Ақтар жоспарын әлі көрсеткен жоқ. Қалай болғанда да керек таспен жауап беріңіз.',
          },
          text: {
            en: 'The knight belongs here against everything: it guards d5 and e4. You wait with c5 until you see where the white bishop goes.',
            ru: 'Этому коню здесь место против всего: он держит d5 и e4. А ход c5 подождёт, пока не станет ясно, куда пойдёт белый слон.',
            kk: 'Бұл аттың орны кез келген жағдайда осы жер: ол d5 пен e4 шаршыларын бақылайды. c5 жүрісі ақ пілдің қайда баратыны белгілі болғанша күтеді.',
          },
          arrows: [
            ['f6', 'e4'],
            ['f6', 'd5'],
          ],
          also: [
            {
              san: 'Bf5',
              text: {
                en: 'Good, and the bishop is outside at once. Remember to look after b7 when White answers c4 and Qb3.',
                ru: 'Хорошо, слон сразу на воле. Только следите за b7, если белые ответят c4 и Фb3.',
                kk: 'Жақсы, піл бірден сыртта. Тек ақтар c4 пен Фb3 деп жауап берсе, b7 сарбазын қадағалаңыз.',
              },
            },
            {
              san: 'e6',
              text: {
                en: 'Solid and safe. Here we keep the way of the bishop on c8 open as long as we can.',
                ru: 'Прочно и безопасно. Здесь мы как можно дольше не закрываем дорогу слону c8.',
                kk: 'Берік әрі қауіпсіз. Мұнда c8 пілінің жолын мүмкіндігінше ұзақ жаппаймыз.',
              },
            },
          ],
        },
        {
          san: 'Bf4',
          text: {
            en: 'So it is a London after all. The bishop has gone past the pawn chain, and b2 is alone again.',
            ru: 'Значит, всё-таки лондонская. Слон ушёл за пешечную цепь, и b2 снова одна.',
            kk: 'Демек, бәрібір Лондон жүйесі. Піл сарбаздар тізбегінің сыртына шықты, b2 тағы да жалғыз.',
          },
          arrows: [['f4', 'c7']],
          squares: ['b2'],
        },
        {
          san: 'c5',
          lead: {
            en: 'Now that you know the plan, hit the centre and free the queen’s diagonal.',
            ru: 'Теперь план ясен. Ударьте по центру и откройте диагональ ферзю.',
            kk: 'Енді жоспар белгілі. Орталыққа соққы беріп, уәзіріңіздің диагоналін ашыңыз.',
          },
          text: {
            en: 'The same key as on move two of the main line: d4 is attacked and b6 is within the queen’s reach.',
            ru: 'Тот же ключ, что и на втором ходу главного варианта: d4 под боем, а ферзю доступно поле b6.',
            kk: 'Негізгі нұсқаның екінші жүрісіндегі кілттің өзі: d4 сарбазы шабуыл астында, уәзір b6 шаршысына жете алады.',
          },
          arrows: [
            ['c5', 'd4'],
            ['d8', 'b6'],
          ],
          also: [
            {
              san: 'Bf5',
              text: {
                en: 'A sound mirror of White’s own move. The pawn move makes White solve problems, and that is what you want.',
                ru: 'Надёжное зеркало хода белых. Но пешка ставит перед ними задачи, а этого мы и хотим.',
                kk: 'Ақтардың жүрісін қайталайтын сенімді жүріс. Бірақ сарбаз олардың алдына мәселе қояды, бізге керегі осы.',
              },
            },
            {
              san: 'e6',
              text: {
                en: 'Fine for a quiet game. It locks the bishop on c8 in, though, and leaves b2 unasked.',
                ru: 'Для спокойной игры годится. Но слон c8 окажется взаперти, а про b2 никто не спросит.',
                kk: 'Тыныш ойынға жарайды. Бірақ c8 пілі қамалады, b2 туралы ешкім сұрамайды.',
              },
            },
          ],
        },
        {
          san: 'e3',
          text: {
            en: 'White props up d4 by habit. The next habitual moves are c3 and Bd3, and their order will decide about a pawn.',
            ru: 'Белые по привычке подпирают d4. Дальше по привычке идут c3 и Сd3, и от их порядка зависит пешка.',
            kk: 'Ақтар әдетпен d4 сарбазын қолдады. Әрі қарай әдеттегі c3 пен Сd3 жүрістері, бір сарбаздың тағдыры солардың ретіне байланысты.',
          },
          arrows: [
            ['c2', 'c3'],
            ['f1', 'd3'],
          ],
        },
        {
          san: 'Nc6',
          lead: {
            en: 'Bring the last knight to the square where it troubles d4.',
            ru: 'Поставьте второго коня туда, откуда он тревожит d4.',
            kk: 'Екінші атты d4 сарбазын мазалайтын жерге қойыңыз.',
          },
          text: {
            en: 'Both knights stand where they belong, and we are back in the position of the main line. Now watch closely whether White takes care of b2.',
            ru: 'Оба коня на местах, и мы снова в позиции главного варианта. Теперь внимательно следите, позаботятся ли белые о b2.',
            kk: 'Екі ат та орнында, біз негізгі нұсқаның позициясына қайттық. Енді ақтар b2 сарбазының қамын ойлай ма, соны мұқият қадағалаңыз.',
          },
          arrows: [['c6', 'd4']],
          squares: ['b2'],
          also: [
            {
              san: 'Qb6',
              text: {
                en: 'It attacks b2 at once and can be played, but Nc3 is a lively answer. The knight first costs you nothing.',
                ru: 'Сразу нападает на b2, и так можно, но белые живо ответят Кc3. Сначала конь — вы ничего не теряете.',
                kk: 'b2 сарбазына бірден шабуыл жасайды, солай да болады, бірақ ақтар Кc3 деп белсенді жауап береді. Алдымен ат шықса, ештеңе жоғалтпайсыз.',
              },
            },
            {
              san: 'e6',
              text: {
                en: 'A normal move. The knight on c6 does more, because it joins in against d4.',
                ru: 'Обычный ход. Но конь на c6 давит сильнее, потому что бьёт на d4.',
                kk: 'Кәдімгі жүріс. Бірақ c6 шаршысындағы ат d4 сарбазына қарап, көбірек қысым жасайды.',
              },
            },
          ],
        },
        {
          san: 'Bd3',
          text: {
            en: 'The bishop goes to its favourite square and looks at h7. White has forgotten that it can be attacked there by a pawn.',
            ru: 'Слон пришёл на любимое поле и смотрит на h7. Белые забыли, что здесь его может прогнать пешка.',
            kk: 'Піл сүйікті шаршысына барып, h7 сарбазына қарайды. Ақтар оны ол жерде сарбаз қуа алатынын ұмытты.',
          },
          arrows: [
            ['d3', 'h7'],
            ['c5', 'c4'],
          ],
        },
        {
          san: 'Qb6',
          lead: {
            en: 'Everything is ready behind the queen. Which pawn has nobody looked after?',
            ru: 'Тыл готов, ферзю пора. О какой пешке никто не позаботился?',
            kk: 'Арт жағы дайын, уәзірдің уақыты келді. Қай сарбаздың қамын ешкім ойлаған жоқ?',
          },
          text: {
            en: 'The queen attacks b2. The bishop that guarded it has gone, so White must spend a move: b3, or the queen to c1. Castling does nothing for that pawn.',
            ru: 'Ферзь нападает на b2. Слон, который её охранял, ушёл, и белым нужен ход на защиту: b3 или ферзь на c1. Рокировка этой пешке не поможет.',
            kk: 'Уәзір b2 сарбазына шабуыл жасады. Оны қорғайтын піл кетіп қалған, сондықтан ақтарға қорғаныс жүрісі керек: b3 немесе уәзір c1 шаршысына. Рокировка бұл сарбазға көмектеспейді.',
          },
          arrows: [['b6', 'b2']],
          also: [
            {
              san: 'Bg4',
              text: {
                en: 'The bishop pins the knight, and the queen can come to b6 later. The direct way asks the question sooner.',
                ru: 'Слон связывает коня, а ферзь выйдет на b6 потом. Прямой путь задаёт вопрос раньше.',
                kk: 'Піл атты байлайды, уәзір b6 шаршысына кейін шығады. Ал бұл нұсқа сұрақты ертерек қояды.',
              },
            },
            {
              san: 'e6',
              text: {
                en: 'Nothing wrong with it, but White gets a free move and will use it for c3.',
                ru: 'Ничего плохого, но белые получат свободный ход и потратят его на c3.',
                kk: 'Жаман емес, бірақ ақтар бос жүріс алып, оны c3 жүрісіне жұмсайды.',
              },
            },
          ],
        },
        {
          san: 'O-O',
          mistake: true,
          text: {
            en: 'The king is safe, but the pawn on b2 is still hanging, and that is the mistake. White has made the usual moves without asking what you are doing.',
            ru: 'Король в безопасности, но пешка b2 всё ещё висит, и в этом ошибка. Белые сделали привычные ходы и не спросили, чем заняты вы.',
            kk: 'Патша қауіпсіз, бірақ b2 сарбазы сол күйі қорғаусыз, қате де осында. Ақтар үйреншікті жүрістерін жасап, сіздің не істеп жатқаныңызды сұраған жоқ.',
          },
          arrows: [['b6', 'b2']],
          squares: ['d3'],
        },
        {
          san: 'c4',
          lead: {
            en: 'Before you take the pawn, gain a move: a white bishop stands within reach.',
            ru: 'Прежде чем брать пешку, выиграйте ход: одного слона можно прогнать.',
            kk: 'Сарбазды алмас бұрын бір жүріс ұтыңыз: бір пілді қууға болады.',
          },
          text: {
            en: 'The bishop has to run, and White cannot use this move for b2. You also shut d3, so it will not come back to that diagonal soon.',
            ru: 'Слону надо бежать, и на защиту b2 хода у белых нет. Заодно закрыто d3: на эту диагональ он вернётся не скоро.',
            kk: 'Піл қашуға мәжбүр, ақтардың b2 сарбазын қорғауға жүрісі жоқ. d3 де жабылды: піл ол диагональға жақында қайтпайды.',
          },
          arrows: [
            ['c4', 'd3'],
            ['b6', 'b2'],
          ],
          also: [
            {
              san: 'Qxb2',
              text: {
                en: 'It wins the pawn as well. Chasing the bishop first is a present you should not refuse: White loses a move.',
                ru: 'Пешку это тоже выигрывает. Но сначала прогнать слона — подарок, от которого не отказываются: белые теряют ход.',
                kk: 'Бұл да сарбазды ұтады. Бірақ алдымен пілді қуу — бас тартпайтын сыйлық: ақтар бір жүріс жоғалтады.',
              },
            },
          ],
        },
        {
          san: 'Be2',
          text: {
            en: 'The bishop goes back to e2. Two moves for the way of one, and b2 is still without a guard.',
            ru: 'Слон отошёл на e2. Два хода вместо одного, а сторожа у b2 так и нет.',
            kk: 'Піл e2 шаршысына шегінді. Бірдің орнына екі жүріс, ал b2 сарбазының күзетшісі әлі жоқ.',
          },
          squares: ['b2', 'e2'],
        },
        {
          san: 'Qxb2',
          lead: {
            en: 'White had to spend the move elsewhere. Now help yourself.',
            ru: 'Белым пришлось потратить ход на другое. Теперь угощайтесь.',
            kk: 'Ақтар жүрісін басқаға жұмсауға мәжбүр болды. Енді алыңыз.',
          },
          text: {
            en: 'A clean pawn. People say a queen should not take on b2, because she may be trapped there. So check before you go in: here a3 is free for her way out.',
            ru: 'Чистая лишняя пешка. Говорят, ферзю нельзя брать на b2: могут поймать. Поэтому сначала проверьте выход: здесь для него есть поле a3.',
            kk: 'Таза артық сарбаз. Уәзірге b2 сарбазын алуға болмайды, ұстап алады дейді. Сондықтан кірмес бұрын шығар жолды тексеріңіз: мұнда a3 бос.',
          },
          arrows: [
            ['b2', 'a3'],
            ['b2', 'a1'],
          ],
        },
        {
          san: 'Nbd2',
          text: {
            en: 'The knight has opened the queen’s way to the rook on a1 and the rook’s way to b1. White wants to catch your queen.',
            ru: 'Конь освободил ферзю дорогу к ладье a1, а ладье — поле b1. Белые хотят поймать вашего ферзя.',
            kk: 'Ат орнынан кетіп, уәзірге a1 турасына, ал тураға b1 шаршысына жол ашты. Ақтар уәзіріңізді ұстамақ.',
          },
          arrows: [
            ['a1', 'b1'],
            ['d1', 'a1'],
          ],
        },
        {
          san: 'e6',
          lead: {
            en: 'The queen has time for one more useful move. Think of the bishop on f8: what could it cover for her?',
            ru: 'У вас есть ещё один полезный ход. Подумайте о слоне f8: какое поле он прикроет ферзю?',
            kk: 'Тағы бір пайдалы жүрісіңіз бар. f8 пілін ойлаңыз: ол уәзірге қай шаршыны қорғап береді?',
          },
          text: {
            en: 'The bishop now looks all the way from f8 to a3. If the queen has to run there, she stands protected. The pawn also backs up d5 against e4.',
            ru: 'Слон с f8 теперь смотрит до самого a3. Если ферзю придётся бежать туда, он будет под защитой. А ещё пешка укрепила d5 на случай e4.',
            kk: 'Піл енді f8 шаршысынан сонау a3 шаршысына дейін қарайды. Уәзір соған қашса, қорғаулы болады. Сарбаз e4 жүрісіне қарсы d5 сарбазын да бекітті.',
          },
          arrows: [
            ['f8', 'a3'],
            ['b2', 'a3'],
          ],
          also: [
            {
              san: 'Bf5',
              text: {
                en: 'A fine square, and it watches b1 and c2. But then the queen has no protected way out: e6 opens it.',
                ru: 'Отличное поле, оттуда видны b1 и c2. Но защищённого выхода у ферзя ещё нет: его открывает e6.',
                kk: 'Тамаша шаршы, одан b1 мен c2 көрінеді. Бірақ уәзірдің қорғаулы шығар жолы әлі жоқ: оны e6 ашады.',
              },
            },
          ],
        },
        {
          san: 'Rb1',
          text: {
            en: 'The rook attacks the queen. This is the moment when players who grabbed the pawn without looking lose her.',
            ru: 'Ладья напала на ферзя. Вот тут его и теряют те, кто взял пешку не глядя.',
            kk: 'Тура уәзірге шабуыл жасады. Сарбазды қарамай алғандар уәзірінен дәл осы жерде айырылады.',
          },
          arrows: [['b1', 'b2']],
        },
        {
          san: 'Qa3',
          lead: {
            en: 'Leave by the door you have prepared.',
            ru: 'Уходите через дверь, которую вы приготовили.',
            kk: 'Өзіңіз дайындаған есіктен шығыңыз.',
          },
          text: {
            en: 'The bishop on f8 covers her here, and the way home over a5 is open. White has nothing for the pawn except a small lead in development.',
            ru: 'Здесь его прикрывает слон f8, а дорога домой через a5 открыта. За пешку у белых только небольшой перевес в развитии.',
            kk: 'Мұнда оны f8 пілі қорғайды, a5 арқылы үйіне жол ашық. Сарбаз үшін ақтарда тастары сәл тезірек шыққаны ғана бар.',
          },
          arrows: [
            ['a3', 'a5'],
            ['f8', 'a3'],
          ],
        },
      ],
      end: {
        text: {
          en: 'You are a pawn up. Bring the queen back to a5 and d8, the bishop to e7 and castle: until then keep the centre closed. Later b5 supports c4, and on the queenside three of your pawns face two.',
          ru: 'У вас лишняя пешка. Верните ферзя через a5 на d8, слона на e7 и рокируйтесь; до этого держите центр закрытым. Потом b5 укрепит c4, и на ферзевом фланге три ваши пешки будут против двух.',
          kk: 'Сізде бір сарбаз артық. Уәзірді a5 арқылы d8 шаршысына қайтарып, пілді e7 шаршысына шығарып, рокировка жасаңыз; оған дейін орталықты жабық ұстаңыз. Кейін b5 жүрісі c4 сарбазын бекітеді, уәзір қанатында үш сарбазыңыз екеуіне қарсы болады.',
        },
        arrows: [
          ['a3', 'a5'],
          ['a5', 'd8'],
          ['f8', 'e7'],
          ['b7', 'b5'],
        ],
      },
    },
    {
      id: 'greedy-b4',
      kind: 'trap',
      title: {
        en: 'White takes on c5 and holds on',
        ru: 'Белые берут на c5 и не отдают',
        kk: 'Ақтар c5 сарбазын алып, жібермейді',
      },
      about: {
        en: 'White takes the pawn on c5 and tries to keep it with b4. That opens the diagonal from f6 to a1, and one queen move attacks a bishop and a rook. You win a piece before move six.',
        ru: 'Белые берут пешку c5 и пытаются удержать её ходом b4. Но так открывается диагональ от f6 до a1, и один ход ферзём нападает на слона и ладью. Фигуру вы выиграете ещё до шестого хода.',
        kk: 'Ақтар c5 сарбазын алып, b4 жүрісімен сақтап қалмақ. Бірақ сонда f6 мен a1 арасындағы диагональ ашылып, уәзірдің бір жүрісі піл мен тураға қатар шабуыл жасайды. Алтыншы жүріске дейін бір тас ұтасыз.',
      },
      from: { line: 'main', move: '2... c5' },
      moves: [
        {
          san: 'dxc5',
          text: {
            en: 'White takes a pawn but gives up the one on d4 for it. The pawn on c5 has no friends nearby, and you will get it back whenever White is not greedy.',
            ru: 'Белые взяли пешку, но увели свою с d4. Пешка c5 стоит одна, и, если белые не пожадничают, вы её спокойно вернёте.',
            kk: 'Ақтар сарбаз алды, бірақ өзінікін d4 шаршысынан әкетті. c5 сарбазы жалғыз тұр, ақтар ашкөздік қылмаса, оны алаңсыз қайтарасыз.',
          },
          squares: ['c5', 'd4'],
        },
        {
          san: 'e6',
          lead: {
            en: 'No need to run after the pawn with the queen. Which piece can take it if you open its way?',
            ru: 'Гнаться за пешкой ферзём не нужно. Какая фигура возьмёт её, если открыть ей дорогу?',
            kk: 'Сарбазды уәзірмен қуудың қажеті жоқ. Жолын ашса, оны қай тас алады?',
          },
          text: {
            en: 'The bishop on f8 looks at c5, and d5 is supported. If White develops calmly, you take back and stand well. Everything now depends on whether White can let the pawn go.',
            ru: 'Слон f8 смотрит на c5, а d5 укреплена. Если белые спокойно развиваются, вы берёте пешку, и всё хорошо. Вопрос лишь, смогут ли они с ней расстаться.',
            kk: 'f8 пілі c5 сарбазына қарап тұр, d5 сарбазы бекіді. Ақтар тастарын жай шығарса, сарбазды қайтарасыз, бәрі жақсы. Мәселе — олар содан айырыла ала ма.',
          },
          arrows: [
            ['f8', 'c5'],
            ['e6', 'd5'],
          ],
          also: [
            {
              san: 'Nc6',
              text: {
                en: 'The knight comes out and e5 may follow. Here the bishop takes the pawn under fire first.',
                ru: 'Конь выходит, а там и e5. Здесь пешку сначала берёт на прицел слон.',
                kk: 'Ат шығады, кейін e5 де болады. Мұнда сарбазды алдымен піл көздейді.',
              },
            },
            {
              san: 'Nf6',
              text: {
                en: 'A healthy developing move. The pawn on c5 waits; it only takes you a little longer to get it.',
                ru: 'Здоровый ход. Пешка c5 подождёт, просто вернёте вы её чуть позже.',
                kk: 'Пайдалы жүріс. c5 сарбазы күте тұрады, тек оны сәл кейін қайтарасыз.',
              },
            },
          ],
        },
        {
          san: 'b4',
          mistake: true,
          text: {
            en: 'Greed, and a mistake. The pawn holds c5, but it was also the lock on the long diagonal: from b2 it covered the rook on a1. And who guards the bishop on f4?',
            ru: 'Жадность, и это ошибка. Пешка держит c5, но на b2 она была замком на длинной диагонали и прикрывала ладью a1. А кто защищает слона f4?',
            kk: 'Ашкөздік, әрі қате. Сарбаз c5 сарбазын ұстап тұр, бірақ b2 шаршысында ол ұзын диагональдың құлпы болып, a1 турасын жауып тұратын. Ал f4 пілін кім қорғайды?',
          },
          arrows: [['b4', 'c5']],
          squares: ['a1', 'f4', 'b2'],
        },
        {
          san: 'Qf6',
          lead: {
            en: 'The bishop on f4 has no guard, and the way to a1 is open. One piece can see both.',
            ru: 'Слон f4 не защищён, дорога к a1 открыта. Одна фигура может увидеть и то и другое.',
            kk: 'f4 пілі қорғаусыз, a1 турасына жол ашық. Бір тас екеуін де көре алады.',
          },
          text: {
            en: 'A fork by the queen: bishop on f4 and rook on a1. White has one move and cannot save everything. The queen usually stays at home so early, but not when two pieces hang.',
            ru: 'Двойной удар ферзём: слон f4 и ладья a1. У белых один ход, и всё не спасти. Обычно ферзя так рано не выводят, но не тогда, когда висят две фигуры.',
            kk: 'Уәзірдің қос соққысы: f4 пілі мен a1 турасы. Ақтарда бір ғана жүріс бар, бәрін құтқару мүмкін емес. Әдетте уәзірді сонша ерте шығармайды, бірақ екі тас қорғаусыз тұрса, басқа әңгіме.',
          },
          arrows: [
            ['f6', 'f4'],
            ['f6', 'a1'],
          ],
          wrong: [
            {
              san: 'a5',
              text: {
                en: 'You will win the pawn on c5 like this, and that is not bad. But a whole piece is hanging: look at f4 and a1.',
                ru: 'Так вы отыграете пешку c5, и это неплохо. Но висит целая фигура: посмотрите на f4 и a1.',
                kk: 'Осылай c5 сарбазын қайтарасыз, жаман емес. Бірақ бүтін бір тас қорғаусыз тұр: f4 пен a1 шаршыларына қараңыз.',
              },
            },
          ],
        },
        {
          san: 'c3',
          mistake: true,
          text: {
            en: 'White locks the diagonal and saves the rook, but forgets the bishop. Another mistake: taking the knight on b8 first would have cost less, a rook for a knight.',
            ru: 'Белые закрыли диагональ и спасли ладью, а про слона забыли. Снова ошибка: взять сначала коня b8 обошлось бы дешевле — ладья за коня.',
            kk: 'Ақтар диагональды жауып, тураны құтқарды, ал пілді ұмытты. Тағы бір қате: алдымен b8 шаршысындағы атты алса, шығын аз болар еді — ат үшін тура.',
          },
          arrows: [['f6', 'f4']],
          squares: ['f4', 'c3'],
        },
        {
          san: 'Qxf4',
          lead: {
            en: 'The rook is covered now. What is not?',
            ru: 'Ладья теперь прикрыта. А что нет?',
            kk: 'Тура енді жабық. Ал не ашық қалды?',
          },
          text: {
            en: 'A whole bishop for nothing. After this White still has two weak pawns on b4 and c5 to look after.',
            ru: 'Целый слон даром. А белым ещё присматривать за слабыми пешками b4 и c5.',
            kk: 'Бүтін бір піл тегін. Ал ақтар әлі b4 пен c5 әлсіз сарбаздарын күзетуі керек.',
          },
          squares: ['b4', 'c5', 'f4'],
          wrong: [
            {
              san: 'Bxc5',
              text: {
                en: 'One pawn, when a piece can be had: White takes back with the pawn from b4, and the bishop you win on f4 only makes it even.',
                ru: 'Пешка вместо фигуры: белые возьмут пешкой b4, и слон f4 лишь возместит потерю.',
                kk: 'Тастың орнына сарбаз: ақтар b4 сарбазымен қайтарып алады, f4 пілі тек сол шығынның орнын толтырады.',
              },
            },
          ],
        },
        {
          san: 'e3',
          text: {
            en: 'White gains a move against your queen and opens the bishop’s way to b5. Do not get careless now, you have only one piece out.',
            ru: 'Белые выигрывают ход у ферзя и открывают слону дорогу на b5. Не расслабляйтесь: из ваших фигур вышел только ферзь.',
            kk: 'Ақтар уәзірден бір жүріс ұтып, піліне b5 шаршысына жол ашты. Босаңсымаңыз: тастарыңыздан тек уәзір шықты.',
          },
          arrows: [
            ['e3', 'f4'],
            ['f1', 'b5'],
          ],
        },
        {
          san: 'Qc7',
          lead: {
            en: 'Bring the queen home to a square from which she keeps c5 under fire.',
            ru: 'Верните ферзя домой, но так, чтобы c5 осталась под ударом.',
            kk: 'Уәзірді үйіне қайтарыңыз, бірақ c5 сарбазы соққы астында қалсын.',
          },
          text: {
            en: 'Safe from every white piece, and she looks down the c-file at c5. In the middle of the board she would be chased again.',
            ru: 'Здесь его никто не достанет, а по вертикали он смотрит на c5. Посреди доски его погнали бы снова.',
            kk: 'Мұнда оған ешкім жетпейді, ал тік жолмен c5 сарбазына қарап тұр. Тақтаның ортасында оны қайта қуар еді.',
          },
          arrows: [['c7', 'c5']],
          also: [
            {
              san: 'Qf6',
              text: {
                en: 'It works too, the queen looks at c3. On c7 she is safer and has a target of her own.',
                ru: 'Ферзь смотрит на c3. Но на c7 ему спокойнее, и там у него своя цель.',
                kk: 'Уәзір c3 сарбазына қарайды. Бірақ c7 шаршысында тынышырақ, онда өз нысанасы бар.',
              },
            },
          ],
        },
        {
          san: 'Nf3',
          text: {
            en: 'White goes on developing and hopes that the pawns on b4 and c5 will keep you busy.',
            ru: 'Белые продолжают развиваться и надеются, что пешки b4 и c5 доставят вам хлопот.',
            kk: 'Ақтар тастарын шығара береді, b4 пен c5 сарбаздары сізге кедергі болады деп үміттенеді.',
          },
          arrows: [
            ['b4', 'c5'],
            ['f1', 'b5'],
          ],
        },
        {
          san: 'a5',
          lead: {
            en: 'The pawn on c5 lives only by its neighbour. Attack the neighbour.',
            ru: 'Пешка c5 жива только благодаря соседке. Нападите на соседку.',
            kk: 'c5 сарбазы көршісінің арқасында ғана тірі. Соның өзіне шабуыл жасаңыз.',
          },
          text: {
            en: 'You hit the base of the chain. If White supports it with a3, take on b4: the pawn on a3 cannot take back, because then your rook takes on a1.',
            ru: 'Удар по основанию цепочки. Поддержат её ходом a3 — берите на b4: пешка a3 взять в ответ не может, иначе ваша ладья возьмёт на a1.',
            kk: 'Тізбектің түбіне соққы. Оны a3 жүрісімен қолдаса, b4 сарбазын алыңыз: a3 сарбазы қайтарып ала алмайды, әйтпесе тураңыз a1 турасын алады.',
          },
          arrows: [
            ['a5', 'b4'],
            ['a8', 'a1'],
          ],
          also: [
            {
              san: 'Nf6',
              text: {
                en: 'You are a piece up, and every developing move brings the win nearer. The pawns stay weak anyway.',
                ru: 'У вас лишняя фигура, и каждый развивающий ход приближает победу. Пешки всё равно слабые.',
                kk: 'Бір тасыңыз артық, әр өрістету жүрісі жеңісті жақындатады. Сарбаздар бәрібір әлсіз.',
              },
            },
            {
              san: 'Be7',
              text: {
                en: 'Calm: next comes the knight, then castling. Nothing White has can stop you from catching up.',
                ru: 'Спокойно: дальше конь и рокировка. Помешать вам догнать развитие белые не могут.',
                kk: 'Тыныш: әрі қарай ат пен рокировка. Ақтар сізге тастарды шығаруға кедергі жасай алмайды.',
              },
            },
          ],
        },
      ],
      end: {
        text: {
          en: 'A bishop up, and only one thing left to do: catch up in development. Knight to f6, bishop to e7, castle. Take the pawns on b4 and c5 when they fall by themselves. If White checks on b5, put the bishop on d7 and exchange with pleasure.',
          ru: 'У вас лишний слон, и осталось одно: догнать развитие. Конь на f6, слон на e7, рокировка. Пешки b4 и c5 берите, когда они упадут сами. На шах с b5 ставьте слона на d7 и охотно меняйтесь.',
          kk: 'Сізде бір піл артық, енді бір-ақ іс қалды: тастарды шығару. Ат f6 шаршысына, піл e7 шаршысына, сосын рокировка. b4 пен c5 сарбаздарын реті келгенде алыңыз. b5 шаршысынан шах берсе, пілді d7 шаршысына қойып, қуана айырбастаңыз.',
        },
        arrows: [
          ['g8', 'f6'],
          ['f8', 'e7'],
          ['e8', 'g8'],
          ['a5', 'b4'],
        ],
      },
    },
  ],
};
