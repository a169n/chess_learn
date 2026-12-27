import type { Opening } from '../schema';

// The English Opening for White.
//
// Its lines: the main one with an open centre and the bishop on g2; the knight on d5 that is lost
// when Black forgets to count; the bishop that is locked out after Bg4; the queen that comes out
// to a5; and the game in which Black copies White's moves.
export const opening: Opening = {
  id: 'english-opening',
  summary: {
    en: 'A side pawn and a bishop on g2 rule the light squares. A quiet game with hidden stings.',
    ru: 'Боковая пешка и слон g2 держат белые поля. Тихая игра со скрытыми уколами.',
    kk: 'Бүйірдегі сарбаз бен g2 пілі ақ шаршыларды бақылайды. Астарында қаупі бар тыныш ойын.',
  },
  idea: [
    {
      text: {
        en: 'You fight for d5 from the side and keep your centre pawns at home. If Black puts a pawn there, you swap a side pawn for it, and that is a good bargain.',
        ru: 'Вы боретесь за d5 сбоку, а центральные пешки бережёте. Поставят чёрные туда пешку — вы отдадите за неё боковую, и сделка вам выгодна.',
        kk: 'd5 шаршысы үшін бүйірден күресіп, орталық сарбаздарды үйде сақтайсыз. Қаралар сонда сарбаз қойса, оған бүйірдегіні айырбастайсыз, бұл сізге тиімді.',
      },
      arrows: [['c4', 'd5']],
    },
    {
      text: {
        en: 'The star is the bishop on g2. From there it looks through d5 as far as b7, and most tricks of this opening are played along that diagonal.',
        ru: 'Главный герой — слон на g2. Оттуда он смотрит через d5 до самой b7, и почти все уловки этого дебюта случаются на этой диагонали.',
        kk: 'Басты кейіпкер — g2 шаршысындағы піл. Ол d5 арқылы b7 сарбазына дейін қарайды, бұл дебюттің айла-тәсілінің көбі осы диагональда болады.',
      },
      arrows: [
        ['g2', 'g3'],
        ['f1', 'g2'],
        ['g2', 'b7'],
      ],
    },
    {
      text: {
        en: 'The knight on c3 is the bishop’s partner. Both work on d5 and e4, so a black piece on those squares never feels at home.',
        ru: 'Конь c3 — напарник слона. Вдвоём они держат d5 и e4, и чёрной фигуре на этих полях неуютно.',
        kk: 'c3 шаршысындағы ат — пілдің серігі. Екеуі d5 пен e4 шаршыларын бақылайды, сондықтан қара тасқа ол жер жайсыз.',
      },
      arrows: [
        ['b1', 'c3'],
        ['c3', 'd5'],
        ['c3', 'e4'],
      ],
    },
    {
      text: {
        en: 'You show your plan late. First Black says where the pieces stand; then you choose between b4 on the wing and d4 in the centre.',
        ru: 'План вы раскрываете поздно. Сначала чёрные расставят фигуры, а потом вы выберете: b4 на фланге или d4 в центре.',
        kk: 'Жоспарыңызды кеш ашасыз. Алдымен қаралар тастарын орналастырады, содан кейін сіз таңдайсыз: қанатта b4 ме, орталықта d4 ме.',
      },
      arrows: [
        ['b2', 'b4'],
        ['d2', 'd4'],
      ],
    },
  ],
  plans: {
    white: {
      at: { line: 'main', move: '10. b4' },
      text: {
        en: 'Push the pawn to b5: the knight on c6 has to go, and with it the guard of e5. The bishop from c1 then looks at that pawn from b2, and the one on g2 sees all the way to b7.',
        ru: 'Двигайте пешку на b5: конь c6 уйдёт, и e5 останется без защитника. Слон c1 встанет на b2 и нападёт на эту пешку, а слон g2 увидит всё до самой b7.',
        kk: 'Сарбазды b5 шаршысына жылжытыңыз: c6 шаршысындағы ат кетеді, e5 сарбазы қорғаушысынан айырылады. c1 пілі b2 шаршысынан сол сарбазға шабуыл жасайды, ал g2 пілі b7 сарбазына дейін көреді.',
      },
      arrows: [
        ['b4', 'b5'],
        ['c1', 'b2'],
        ['g2', 'b7'],
        ['c3', 'e4'],
      ],
    },
    black: {
      at: { line: 'main', move: '10. b4' },
      text: {
        en: 'Black holds e5 with f6 and hits your wing with a5. The best square on the board is d4: a knight there blocks everything, so be ready to exchange it.',
        ru: 'Чёрные укрепляют e5 ходом f6 и бьют по вашему флангу ходом a5. Лучшее поле на доске — d4: конь там мешает всему, поэтому будьте готовы его разменять.',
        kk: 'Қаралар e5 сарбазын f6 жүрісімен нығайтып, a5 жүрісімен қанатыңызға соққы береді. Тақтадағы ең жақсы шаршы — d4: сондағы ат бәріне кедергі, сондықтан оны айырбастауға дайын болыңыз.',
      },
      arrows: [
        ['c6', 'd4'],
        ['a7', 'a5'],
        ['f7', 'f6'],
      ],
    },
  },
  lines: [
    {
      id: 'main',
      kind: 'main',
      title: {
        en: 'Open centre, bishop on g2',
        ru: 'Открытый центр и слон на g2',
        kk: 'Ашық орталық және g2 пілі',
      },
      about: {
        en: 'Black takes the centre with e5 and opens it at once with d5. The pawns are exchanged, your bishop on g2 gets a clear view, and you play on the queen’s side with a3 and b4. Whoever starts with 1. c4 sees this position often.',
        ru: 'Чёрные занимают центр ходом e5 и сразу вскрывают его ходом d5. Пешки размениваются, у слона g2 открывается обзор, а вы играете на ферзевом фланге: a3 и b4. Кто начинает с 1. c4, видит эту позицию часто.',
        kk: 'Қаралар e5 жүрісімен орталықты алып, d5 жүрісімен бірден ашады. Сарбаздар айырбасталады, g2 піліне көрініс ашылады, ал сіз уәзір қанатында a3 пен b4 жүрістерін ойнайсыз. 1. c4 деп бастаған ойыншы бұл позицияны жиі көреді.',
      },
      moves: [
        {
          san: 'c4',
          lead: {
            en: 'Take a centre square under control without putting a pawn in the centre.',
            ru: 'Возьмите под контроль центральное поле, не ставя пешку в центр.',
            kk: 'Орталыққа сарбаз қоймай-ақ, орталықтағы бір шаршыны бақылауға алыңыз.',
          },
          text: {
            en: 'A pawn from the side watches d5, and both centre pawns stay flexible. The king’s side is untouched, which makes this a safe opening for you.',
            ru: 'Боковая пешка следит за d5, а обе центральные ещё могут выбирать. Королевский фланг не тронут, поэтому рано атаковать вас трудно.',
            kk: 'Бүйірдегі сарбаз d5 шаршысын бақылайды, ал екі орталық сарбаздың таңдауы әлі алда. Патша қанаты қозғалған жоқ, сондықтан сізге ерте шабуыл жасау қиын.',
          },
          arrows: [['c4', 'd5']],
          also: [
            {
              san: 'e4',
              text: {
                en: 'The most popular first move of all, and it leads to quite different games: Italian, Sicilian, French.',
                ru: 'Самый популярный первый ход, но ведёт он к совсем другим партиям: итальянской, сицилианской, французской.',
                kk: 'Ең көп ойналатын алғашқы жүріс, бірақ ол мүлде басқа партияларға апарады: итальян, сицилия, француз.',
              },
            },
            {
              san: 'd4',
              text: {
                en: 'Excellent as well. With the c-pawn to follow it becomes a Queen’s Gambit; today the c-pawn goes alone.',
                ru: 'Тоже отлично. Если следом пойдёт пешка c, получится ферзевый гамбит, а сегодня она идёт одна.',
                kk: 'Бұл да тамаша. Соңынан c сарбазы жүрсе, уәзір гамбиті шығады, ал бүгін ол жалғыз жүреді.',
              },
            },
            {
              san: 'Nf3',
              text: {
                en: 'A flexible start: the c-pawn can follow next move. In this opening the pawn speaks first.',
                ru: 'Гибкое начало, а пешка c может пойти следующим ходом. В английском начале первое слово за ней.',
                kk: 'Икемді бастау, c сарбазы келесі жүрісте шыға алады. Ағылшын дебютінде алғашқы сөз соныкі.',
              },
            },
          ],
        },
        {
          san: 'e5',
          text: {
            en: 'Black accepts the invitation and takes the centre. But a pawn on e5 can no longer guard d5, and that square is what you are after.',
            ru: 'Чёрные приняли приглашение и заняли центр. Но с e5 пешка уже не может защищать d5, а вам нужно именно это поле.',
            kk: 'Қаралар шақыруды қабылдап, орталықты алды. Бірақ e5 шаршысындағы сарбаз енді d5 шаршысын қорғай алмайды, ал сізге керегі дәл сол.',
          },
          arrows: [['e5', 'd4']],
          squares: ['d5'],
        },
        {
          san: 'Nc3',
          lead: {
            en: 'Which piece helps your c-pawn to watch d5?',
            ru: 'Какая фигура поможет пешке c следить за d5?',
            kk: 'd5 шаршысын бақылауға c сарбазына қай тас көмектеседі?',
          },
          text: {
            en: 'The knight joins the pawn against d5 and also stops e5–e4 from coming with force. Nothing is attacked yet; you are laying a net.',
            ru: 'Конь вместе с пешкой берёт на прицел d5 и заодно не даёт чёрной пешке спокойно пойти на e4. Пока ни на что не нападаем: плетём сеть.',
            kk: 'Ат сарбазбен бірге d5 шаршысын көздейді, әрі қара сарбазды e4 шаршысына оңай жібермейді. Әзірге ешкімге шабуыл жоқ: тор құрып жатырсыз.',
          },
          arrows: [
            ['c3', 'd5'],
            ['c3', 'e4'],
          ],
          also: [
            {
              san: 'g3',
              text: {
                en: 'Just as good; the bishop goes to g2 and the knight comes next. We begin with the knight so that d5 is watched twice at once.',
                ru: 'Слон идёт на g2, конь выходит следом. Мы начинаем с коня, чтобы за d5 сразу следили двое.',
                kk: 'Піл g2 шаршысына барады, ат соңынан шығады. Біз d5 шаршысын бірден екеу бақыласын деп аттан бастаймыз.',
              },
            },
            {
              san: 'Nf3',
              text: {
                en: 'It attacks e5 at once. Black may push past to e4 and gain some space, so we wait with this knight.',
                ru: 'Сразу нападает на e5. Но чёрные могут пройти пешкой на e4 и захватить место, поэтому этого коня мы придержим.',
                kk: 'e5 сарбазына бірден шабуыл жасайды. Бірақ қаралар сарбазын e4 шаршысына өткізіп, орын алуы мүмкін, сондықтан бұл атты әзірге ұстай тұрамыз.',
              },
            },
          ],
        },
        {
          san: 'Nf6',
          text: {
            en: 'Black watches the same two squares and prepares the pawn move d5. The fight is about light squares now.',
            ru: 'Чёрные следят за теми же двумя полями и готовят ход d5. Весь спор теперь о белых полях.',
            kk: 'Қаралар да сол екі шаршыны бақылап, d5 жүрісін дайындайды. Енді бүкіл талас ақ шаршылар үшін.',
          },
          arrows: [
            ['f6', 'd5'],
            ['f6', 'e4'],
          ],
        },
        {
          san: 'g3',
          lead: {
            en: 'Your light-squared bishop belongs on the diagonal that crosses d5. Open the door for it.',
            ru: 'Белопольному слону место на диагонали, которая проходит через d5. Приоткройте ему дверь.',
            kk: 'Ақ шаршылы пілдің орны — d5 арқылы өтетін диагональ. Оған есік ашыңыз.',
          },
          text: {
            en: 'You make room for the bishop on the long diagonal. From e2 or d3 it would only see its own pawns.',
            ru: 'Вы готовите слону место на длинной диагонали. С e2 или d3 он видел бы только собственные пешки.',
            kk: 'Пілге ұзын диагональдан орын дайындайсыз. e2 не d3 шаршысынан ол тек өз сарбаздарын көрер еді.',
          },
          arrows: [
            ['f1', 'g2'],
            ['g2', 'd5'],
          ],
          also: [
            {
              san: 'Nf3',
              text: {
                en: 'e5 has to be defended. In this line the bishop is set on its diagonal first.',
                ru: 'Чёрным надо защищать e5. Но в этом варианте сначала готовят диагональ для слона.',
                kk: 'Қаралар e5 сарбазын қорғауы керек. Бірақ бұл нұсқада алдымен піл диагоналі дайындалады.',
              },
            },
            {
              san: 'e3',
              text: {
                en: 'Solid, and it prepares d4. Then the bishop stays on the other diagonal, so that is a different English.',
                ru: 'Надёжно, и готовится d4. Но слон тогда останется на другой диагонали: это уже иная английская партия.',
                kk: 'Сенімді, d4 жүрісін дайындайды. Бірақ онда піл басқа диагональда қалады: бұл — басқаша ағылшын дебюті.',
              },
            },
          ],
        },
        {
          san: 'd5',
          text: {
            en: 'Black goes straight for freedom: all the pieces will have room. The other side of it: the diagonal of your future bishop opens as well.',
            ru: 'Чёрные сразу рвутся на свободу: всем их фигурам станет просторно. Но откроется и диагональ вашего будущего слона.',
            kk: 'Қаралар бірден еркіндікке ұмтылады: барлық тасына орын кеңейеді. Бірақ болашақ піліңіздің диагоналі де ашылады.',
          },
          arrows: [['d5', 'c4']],
          squares: ['d5'],
        },
        {
          san: 'cxd5',
          lead: {
            en: 'Black’s pawn is about to walk on and hit your knight. Do not let it.',
            ru: 'Чёрная пешка вот-вот шагнёт дальше и ударит коня. Не дайте ей этого сделать.',
            kk: 'Қара сарбаз тағы бір қадам жасап, атыңызға соққы бермек. Оған жол бермеңіз.',
          },
          text: {
            en: 'A side pawn for a centre pawn: a trade you should always like. Leave it, and Black pushes on to d4, right into your knight.',
            ru: 'Боковая пешка за центральную: такой размен всегда приятен. Не возьмёте — чёрная пешка пойдёт дальше, на d4, прямо на вашего коня.',
            kk: 'Орталық сарбаз үшін бүйірдегі сарбаз: мұндай айырбас әрдайым тиімді. Алмасаңыз, қара сарбаз әрі қарай d4 шаршысына, тура атыңыздың үстіне жүреді.',
          },
          squares: ['d5'],
          arrows: [['c3', 'd5']],
          wrong: [
            {
              san: 'Bg2',
              text: {
                en: 'It looks consistent, but the pawn goes to d4 and your knight must run. Black then has the centre and more room.',
                ru: 'Кажется логичным, но пешка пойдёт на d4, и коню придётся бежать. Тогда у чёрных и центр, и простор.',
                kk: 'Қисынды көрінеді, бірақ сарбаз d4 шаршысына жүріп, атыңыз қашуға мәжбүр болады. Сонда орталық та, кең орын да қараларда.',
              },
            },
          ],
        },
        {
          san: 'Nxd5',
          text: {
            en: 'The knight takes back and stands in the middle. The queen alone protects it, and your bishop is about to come out against it.',
            ru: 'Конь взял назад и встал в центре. Защищает его один ферзь, а против него вот-вот выйдет ваш слон.',
            kk: 'Ат қайтарып алып, орталыққа тұрды. Оны жалғыз уәзір қорғайды, ал піліңіз жақында соған қарсы шығады.',
          },
          arrows: [['d5', 'c3']],
        },
        {
          san: 'Bg2',
          lead: {
            en: 'The knight in the centre has one guard. Bring a second attacker to where it has always wanted to stand.',
            ru: 'У коня в центре один защитник. Подведите второго нападающего туда, куда он давно собирался.',
            kk: 'Орталықтағы аттың бір-ақ қорғаушысы бар. Екінші шабуылшыны көптен бері барғысы келген жеріне қойыңыз.',
          },
          text: {
            en: 'Two of your pieces hit the knight on d5, and only the queen protects it: Black must react now. Exchange knights first, and the queen would stand in the centre with nobody to chase her.',
            ru: 'Теперь на коня d5 нападают двое, а защищает его один ферзь: чёрным надо отвечать сразу. Разменяйте коней сами — и ферзь встанет в центре, а прогнать его будет некому.',
            kk: 'Енді d5 шаршысындағы атқа екеу шабуыл жасап тұр, ал оны жалғыз уәзір қорғайды: қаралар бірден жауап беруі керек. Аттарды өзіңіз айырбастасаңыз, уәзір орталыққа тұрады да, оны қуатын ешкім болмайды.',
          },
          arrows: [
            ['g2', 'd5'],
            ['c3', 'd5'],
          ],
          also: [
            {
              san: 'Nf3',
              text: {
                en: 'e5 is attacked at once. The bishop is even more pointed, because it asks about the knight.',
                ru: 'Под боем e5. Но слон ставит вопрос острее: он спрашивает про коня.',
                kk: 'e5 сарбазы шабуыл астында. Бірақ піл сұрақты өткірірек қояды: ат туралы сұрайды.',
              },
            },
          ],
          wrong: [
            {
              san: 'Nxd5',
              text: {
                en: 'The queen takes back, looks at your rook on h1, and you have no knight left on c3 to drive her away. You have helped Black.',
                ru: 'Ферзь возьмёт назад и посмотрит на ладью h1, а прогнать его с c3 уже некому. Вы помогли чёрным развиться.',
                kk: 'Уәзір қайтарып алып, h1 турасына қарайды, ал оны c3 шаршысынан қуатын ат жоқ. Сіз қараларға көмектестіңіз.',
              },
            },
          ],
        },
        {
          san: 'Nb6',
          text: {
            en: 'A sensible retreat: from b6 the knight still watches d5 and c4. Had it taken on c3, your b-pawn would take back and give your rook an open file against b7.',
            ru: 'Разумное отступление: с b6 конь по-прежнему смотрит на d5 и c4. Если бы он взял на c3, вы ответили бы пешкой b, и ладья получила бы вертикаль против b7.',
            kk: 'Орынды шегініс: b6 шаршысынан ат бұрынғыша d5 пен c4 шаршыларына қарайды. c3 шаршысында алса, b сарбазымен қайтарып алар едіңіз де, тура b7 сарбазына қарсы тік жол алар еді.',
          },
          arrows: [
            ['b6', 'd5'],
            ['b6', 'c4'],
          ],
          squares: ['b7'],
        },
        {
          san: 'Nf3',
          lead: {
            en: 'Black’s centre pawn has no guard at the moment. Come out with an attack on it.',
            ru: 'Центральную пешку чёрных сейчас никто не защищает. Выйдите с нападением на неё.',
            kk: 'Қаралардың орталық сарбазын қазір ешкім қорғамайды. Соған шабуыл жасап шығыңыз.',
          },
          text: {
            en: 'The pawn on e5 is attacked, and you are one move from castling. On e2 the knight would be safer from pins but would not trouble anybody.',
            ru: 'Пешка e5 под боем, а до рокировки один ход. На e2 коню никакая связка не страшна, но он никому бы и не мешал.',
            kk: 'e5 сарбазы шабуыл астында, рокировкаға бір жүріс қалды. e2 шаршысында ат байламнан қорықпас еді, бірақ ешкімге кедергі де болмас еді.',
          },
          arrows: [
            ['f3', 'e5'],
            ['e1', 'g1'],
          ],
          also: [
            {
              san: 'd3',
              text: {
                en: 'Useful in any case: it keeps e4 from Black. But then e5 gets its guard without being asked.',
                ru: 'Пригодится в любом случае: чёрная пешка не пройдёт на e4. Но тогда e5 получит защиту без всякой спешки.',
                kk: 'Қалай болғанда да керек: қара сарбаз e4 шаршысына өтпейді. Бірақ онда e5 сарбазы асықпай қорғалады.',
              },
            },
          ],
        },
        {
          san: 'Nc6',
          text: {
            en: 'The knight protects e5 and hopes for d4. Notice that your bishop on g2 would love to see c6 once your own knight has jumped away.',
            ru: 'Конь защитил e5 и мечтает о d4. А ваш слон g2 посматривает на c6: стоит вашему коню f3 отойти, и диагональ откроется.',
            kk: 'Ат e5 сарбазын қорғап, d4 шаршысын армандайды. Ал g2 піліңіз c6 шаршысына көз тігіп тұр: f3 шаршысындағы ат кетсе, диагональ ашылады.',
          },
          arrows: [
            ['c6', 'e5'],
            ['c6', 'd4'],
          ],
        },
        {
          san: 'O-O',
          lead: {
            en: 'The centre is open. Finish the job that cannot wait in an open centre.',
            ru: 'Центр открыт. Закончите дело, с которым в открытом центре нельзя тянуть.',
            kk: 'Орталық ашық. Мұндайда кейінге қалдыруға болмайтын істі бітіріңіз.',
          },
          text: {
            en: 'The king is safe behind the bishop. Now you can open the game anywhere without worrying about him, and that is worth more than one attacking move.',
            ru: 'Король укрыт за слоном. Теперь можно вскрывать игру где угодно и не оглядываться на него. Это важнее любого лишнего выпада.',
            kk: 'Патша пілдің артында қауіпсіз. Енді ойынды қай жерде ашсаңыз да, ол туралы алаңдамайсыз. Бұл кез келген артық шабуылдан маңызды.',
          },
          arrows: [['f1', 'e1']],
          squares: ['g1'],
          also: [
            {
              san: 'd3',
              text: {
                en: 'Good, and it comes next. The king goes first only because it costs nothing and spares you all checks.',
                ru: 'Хорошо, это и есть следующий ход. Король идёт первым лишь потому, что так спокойнее: никаких шахов.',
                kk: 'Жақсы, келесі жүріс те сол. Патша бірінші жүрсе, тек тыныштау болады: ешқандай шах жоқ.',
              },
            },
            {
              san: 'a3',
              text: {
                en: 'It takes b4 from the knights and starts your plan. With the king still on e1 we castle first.',
                ru: 'Отнимает b4 у коней и начинает ваш план. Но пока король на e1, сначала рокировка.',
                kk: 'Аттардан b4 шаршысын алып, жоспарыңызды бастайды. Бірақ патша e1 шаршысында тұрғанда алдымен рокировка.',
              },
            },
          ],
          wrong: [
            {
              san: 'Nxe5',
              text: {
                en: 'The trick of taking and then forking with d4 does not work here: the knight from e5 jumps to c4 and is safe. You are a knight down.',
                ru: 'Взять, а потом сыграть d4 с вилкой здесь не выйдет: конь с e5 прыгнет на c4 и спасётся. У вас не хватает коня.',
                kk: 'Алып, кейін d4 жүрісімен шанышқы қою мұнда шықпайды: ат e5 шаршысынан c4 шаршысына секіріп құтылады. Сізде бір ат кем қалады.',
              },
            },
          ],
        },
        {
          san: 'Be7',
          text: {
            en: 'A quiet square. On c5 the bishop would look more active, but b4 would hit it there one day with gain of time.',
            ru: 'Спокойное поле. На c5 слон выглядел бы активнее, но там его однажды достал бы ход b4 с выигрышем времени.',
            kk: 'Тыныш шаршы. c5 шаршысында піл белсендірек көрінер еді, бірақ ол жерде b4 жүрісі оған шабуыл жасап, уақыт ұтар еді.',
          },
          arrows: [['e8', 'g8']],
        },
        {
          san: 'd3',
          lead: {
            en: 'One bishop has no way out, and Black’s e-pawn would like to go on. One modest move answers both.',
            ru: 'Одному слону некуда выйти, а чёрная пешка e хотела бы шагнуть дальше. Один скромный ход решает обе задачи.',
            kk: 'Бір пілдің шығар жолы жоқ, ал қаралардың e сарбазы әрі қарай жүргісі келеді. Бір қарапайым жүріс екеуін де шешеді.',
          },
          text: {
            en: 'A small pawn step with two uses: the black pawn is stopped at e5, and the bishop on c1 gets out. Push it to d4 at once, and Black takes; that is another game.',
            ru: 'Маленький шаг с двойной пользой: чёрная пешка застряла на e5, а слон c1 может выйти. На d4 пока рано: сначала закончите развитие.',
            kk: 'Екі пайдасы бар кішкентай қадам: қара сарбаз e5 шаршысында қалды, ал c1 пілі шыға алады. d4 жүрісіне әлі ерте: алдымен тастарды өрістетіп алыңыз.',
          },
          arrows: [
            ['c1', 'e3'],
            ['d3', 'e4'],
          ],
          also: [
            {
              san: 'a3',
              text: {
                en: 'The same plan in another order: b4 comes next, and the d-pawn moves a little later.',
                ru: 'Тот же план в другом порядке: следующим будет b4, а пешка d пойдёт чуть позже.',
                kk: 'Сол жоспар, реті басқа: келесі b4 болады, ал d сарбазы сәл кейінірек жүреді.',
              },
            },
            {
              san: 'b3',
              text: {
                en: 'The other bishop will look at e5 from b2. That is sound, but the queen’s side pawns then stay where they are.',
                ru: 'Слон с b2 посмотрит на e5. Это надёжно, но ферзевые пешки тогда останутся на месте.',
                kk: 'Піл b2 шаршысынан e5 сарбазына қарайды. Сенімді, бірақ онда уәзір қанатындағы сарбаздар орнында қалады.',
              },
            },
          ],
        },
        {
          san: 'O-O',
          text: {
            en: 'Both kings have castled on the same side. No storm is coming soon, so the question is who has the better plan.',
            ru: 'Оба короля рокировались в одну сторону. Штурма скоро не будет, и решает, у кого лучше план.',
            kk: 'Екі патша да бір жаққа рокировка жасады. Жақын арада шабуыл болмайды, кімнің жоспары жақсы — сол маңызды.',
          },
          arrows: [
            ['f7', 'f5'],
            ['c8', 'e6'],
          ],
        },
        {
          san: 'a3',
          lead: {
            en: 'Your bishop on g2 works towards the queen’s side. Prepare a pawn advance on that wing.',
            ru: 'Слон g2 работает в сторону ферзевого фланга. Подготовьте там наступление пешек.',
            kk: 'g2 піліңіз уәзір қанатына қарай жұмыс істейді. Сол қанатта сарбаздар шабуылын дайындаңыз.',
          },
          text: {
            en: 'You announce b4. With that pawn you take c5 from Black’s pieces and threaten to chase the knight that holds e5. Without a3 the pawn would simply be taken.',
            ru: 'Вы объявляете о ходе b4. Эта пешка отнимет у чёрных поле c5 и пригрозит прогнать коня, который держит e5. Без a3 её просто взяли бы.',
            kk: 'b4 жүрісін жариялайсыз. Ол сарбаз қаралардан c5 шаршысын алып, e5 сарбазын ұстап тұрған атты қуамын деп қорқытады. a3 болмаса, оны ала салар еді.',
          },
          arrows: [
            ['b2', 'b4'],
            ['a3', 'b4'],
          ],
          also: [
            {
              san: 'Be3',
              text: {
                en: 'The bishop comes out and looks at the knight on b6. Fine; you can still go a3 and b4 afterwards.',
                ru: 'Слон выходит и смотрит на коня b6. Прекрасно, а a3 и b4 можно сыграть и потом.',
                kk: 'Піл шығып, b6 шаршысындағы атқа қарайды. Өте жақсы, a3 пен b4 кейін де болады.',
              },
            },
            {
              san: 'b3',
              text: {
                en: 'A quieter set-up with the bishop on b2. In this line the pawn wants to go two steps and win space.',
                ru: 'Расстановка поспокойнее, со слоном на b2. А здесь пешка хочет пойти на два поля и захватить место.',
                kk: 'b2 шаршысындағы пілмен тыныштау орналасу. Ал мұнда сарбаз екі шаршыға жүріп, орын алғысы келеді.',
              },
            },
          ],
        },
        {
          san: 'Be6',
          text: {
            en: 'The bishop eyes b3, a square you have just weakened, and covers d5. It also blocks its own f-pawn’s helper: f6 will be needed to hold e5.',
            ru: 'Слон смотрит на b3, которое вы только что ослабили, и держит d5. Но для защиты e5 чёрным скоро понадобится ещё и ход f6.',
            kk: 'Піл сіз жаңа ғана әлсіреткен b3 шаршысына қарап, d5 шаршысын ұстап тұр. Бірақ e5 сарбазын қорғау үшін қараларға жақында f6 жүрісі де керек болады.',
          },
          arrows: [
            ['e6', 'b3'],
            ['e6', 'd5'],
          ],
        },
        {
          san: 'b4',
          lead: {
            en: 'Everything is prepared on the queen’s side. Who goes two steps and aims at the knight on c6?',
            ru: 'На ферзевом фланге всё готово. Кто пойдёт на два поля и нацелится на коня c6?',
            kk: 'Уәзір қанатында бәрі дайын. Кім екі шаршыға жүріп, c6 шаршысындағы атты көздейді?',
          },
          text: {
            en: 'You have the space, and b5 is in the air: the knight on c6 would have to go, and e5 would hang. Wait too long, and Black plays a5 and your wing stands still.',
            ru: 'Вы захватили место и грозите ходом b5: конь c6 уйдёт, а e5 повиснет. Промедлите — чёрные сыграют a5, и ваш фланг остановится.',
            kk: 'Орын алып, b5 жүрісімен қорқытасыз: c6 шаршысындағы ат кетеді, e5 сарбазы қорғаусыз қалады. Кешіксеңіз, қаралар a5 жүріп, қанатыңыз тоқтап қалады.',
          },
          arrows: [
            ['b4', 'b5'],
            ['b4', 'c5'],
            ['c1', 'b2'],
          ],
          also: [
            {
              san: 'Be3',
              text: {
                en: 'Good development; the pawn can go next. The advance comes first here so that Black has no time for a5.',
                ru: 'Хорошее развитие, а пешка пойдёт потом. Здесь сначала наступление, чтобы чёрные не успели сыграть a5.',
                kk: 'Жақсы өрістету, сарбаз кейін жүреді. Мұнда қаралар a5 жүрісіне үлгермесін деп алдымен алға жылжимыз.',
              },
            },
          ],
          wrong: [
            {
              san: 'Ng5',
              text: {
                en: 'You want the bishop on e6, but g5 is guarded by the bishop on e7 and the queen behind it. The knight is simply taken.',
                ru: 'Вам нужен слон e6, но поле g5 держит слон e7, а за ним ферзь. Коня просто заберут.',
                kk: 'Сізге e6 пілі керек, бірақ g5 шаршысын e7 пілі, оның артынан уәзір бақылап тұр. Атты ала салады.',
              },
            },
          ],
        },
      ],
      end: {
        text: {
          en: 'A level game with a clear plan. Play b5 when it drives the knight from e5; put the bishop on b2 and a rook on c1, where the file is half open. A knight on e4 can go on to c5. If a black knight lands on d4, exchange it before it settles.',
          ru: 'Игра равная, но план ясен. Играйте b5, когда это прогоняет защитника e5. Слона ставьте на b2, ладью — на c1, на полуоткрытую вертикаль. Конь через e4 идёт на c5. Если чёрный конь встанет на d4, разменяйте его, пока он там не закрепился.',
          kk: 'Ойын тең, бірақ жоспар айқын. b5 жүрісі e5 қорғаушысын қуатын кезде жасаңыз. Пілді b2 шаршысына, тураны жартылай ашық c тік жолына, c1 шаршысына қойыңыз. Ат e4 арқылы c5 шаршысына барады. Қара ат d4 шаршысына тұрса, орнығып алмай тұрғанда айырбастаңыз.',
        },
        arrows: [
          ['b4', 'b5'],
          ['c1', 'b2'],
          ['a1', 'c1'],
          ['c3', 'e4'],
        ],
      },
    },
    {
      id: 'hanging-knight',
      kind: 'trap',
      title: {
        en: 'Count the attackers of d5: 5…Nc6',
        ru: 'Кто бьёт на d5: 5…Кc6',
        kk: 'd5 шаршысын кім көздейді: 5…Кc6',
      },
      about: {
        en: 'Black brings out a knight, a move that is right in almost every opening, and here it loses a piece. The line is short on tactics and long on use: it shows how to count, and what to do when you are a knight up.',
        ru: 'Чёрные выводят коня: почти в любом дебюте это верный ход, а здесь он теряет фигуру. Тактика тут простая, зато польза большая: вы научитесь считать удары и играть с лишним конём.',
        kk: 'Қаралар атын шығарады: дебюттердің көбінде бұл дұрыс жүріс, ал мұнда тастан айырады. Тактикасы қарапайым, пайдасы көп: соққыларды санауды және артық атпен қалай ойнау керегін үйренесіз.',
      },
      from: { line: 'main', move: '5. Bg2' },
      moves: [
        {
          san: 'Nc6',
          mistake: true,
          text: {
            en: 'A natural developing move and a mistake: nobody has looked at d5. Two white pieces attack the knight there, and only the queen protects it.',
            ru: 'Естественный ход — и ошибка: на d5 никто не посмотрел. Коня там атакуют две белые фигуры, а защищает один ферзь.',
            kk: 'Табиғи жүріс, бірақ — қате: d5 шаршысына ешкім қараған жоқ. Ондағы атқа екі ақ тас шабуыл жасап тұр, ал қорғайтыны жалғыз уәзір.',
          },
          arrows: [
            ['g2', 'd5'],
            ['c3', 'd5'],
            ['d8', 'd5'],
          ],
        },
        {
          san: 'Nxd5',
          lead: {
            en: 'Count: how many of yours attack the knight in the centre, and how many protect it? Then act.',
            ru: 'Посчитайте, сколько ваших бьют на коня в центре и сколько чёрных его защищают. И действуйте.',
            kk: 'Санаңыз: орталықтағы атқа неше тасыңыз шабуыл жасайды, оны нешеу қорғайды? Содан кейін әрекет етіңіз.',
          },
          text: {
            en: 'The knight takes, and the bishop on g2 stands behind it: if the queen takes back, she is lost. Two attackers against one guard, so the piece is yours.',
            ru: 'Конь берёт, а сзади его держит слон g2: возьмёт ферзь — и пропадёт сам. Двое против одного, и фигура ваша.',
            kk: 'Ат алды, артынан оны g2 пілі қорғап тұр: уәзір алса, өзі жойылады. Екеуге қарсы біреу, демек, тас сіздікі.',
          },
          arrows: [
            ['g2', 'd5'],
            ['d5', 'c7'],
          ],
          also: [
            {
              san: 'Bxd5',
              text: {
                en: 'It wins the knight as well. But then your proud bishop stands in the middle and will be chased; the knight does the work for less.',
                ru: 'Тоже выигрывает коня. Но тогда гордый слон окажется в центре, и его начнут гонять. Конём взять проще.',
                kk: 'Бұл да атты ұтады. Бірақ онда мақтан тұтар піліңіз орталықта қалып, оны қуа бастайды. Атпен алған оңайырақ.',
              },
            },
          ],
        },
        {
          san: 'Be6',
          text: {
            en: 'Black looks for something in return and attacks your knight. The bishop on g2 protects it, but it is the only one of yours in the enemy camp.',
            ru: 'Чёрные ищут возмещения и нападают на вашего коня. Слон g2 его защищает, но больше ваших фигур впереди нет.',
            kk: 'Қаралар өтем іздеп, атыңызға шабуыл жасады. Оны g2 пілі қорғайды, бірақ алда басқа тасыңыз жоқ.',
          },
          arrows: [['e6', 'd5']],
        },
        {
          san: 'Nc3',
          lead: {
            en: 'You are a knight up. Take it out of the line of fire and open your bishop’s diagonal again.',
            ru: 'У вас лишний конь. Уведите его из-под огня и снова откройте диагональ слону.',
            kk: 'Сізде артық ат бар. Оны шабуылдан шығарып, пілдің диагоналін қайта ашыңыз.',
          },
          text: {
            en: 'You carry the loot home. A piece up you need no adventures: the diagonal of the bishop is open again, down to c6 and b7.',
            ru: 'Вы уносите добычу домой. С лишней фигурой приключения ни к чему, а диагональ слона снова открыта до c6 и b7.',
            kk: 'Олжаны үйге апарасыз. Бір тасыңыз артық кезде тәуекелдің қажеті жоқ, ал пілдің диагоналі c6 мен b7 шаршыларына дейін қайта ашылды.',
          },
          arrows: [
            ['c3', 'e4'],
            ['g2', 'c6'],
          ],
          wrong: [
            {
              san: 'e4',
              text: {
                en: 'The knight is held, but by a pawn that shuts in your own bishop, and the hole on d3 stays for the whole game.',
                ru: 'Конь защищён, но пешка закрыла вашего же слона, а поле d3 осталось слабым до конца партии.',
                kk: 'Ат қорғалды, бірақ сарбаз өз піліңізді жауып қойды, ал d3 шаршысы партия соңына дейін әлсіз қалады.',
              },
            },
          ],
        },
        {
          san: 'Bc5',
          text: {
            en: 'Black develops quickly and points at f2. That is all the hope there is: a fast attack before your extra piece takes part.',
            ru: 'Чёрные быстро развиваются и целятся в f2. Другой надежды нет: только атака, пока ваша лишняя фигура не вступила в игру.',
            kk: 'Қаралар тез өрістеп, f2 сарбазын көздейді. Басқа үміті жоқ: артық тасыңыз ойынға қосылғанша шабуылдап қалу ғана.',
          },
          arrows: [['c5', 'f2']],
        },
        {
          san: 'Nf3',
          lead: {
            en: 'Black’s only hope is an attack on f2. How do you get your king out of it soonest?',
            ru: 'Вся надежда чёрных — атака на f2. Как быстрее всего увести оттуда короля?',
            kk: 'Қаралардың бар үміті — f2 сарбазына шабуыл. Патшаны одан қалай тезірек алып кетуге болады?',
          },
          text: {
            en: 'The simplest way to kill an attack: bring out another defender and make ready to castle. The knight also ties the one on c6 to the pawn on e5.',
            ru: 'Лучший способ погасить атаку — вывести ещё одного защитника и подготовить рокировку. К тому же конь c6 теперь привязан к пешке e5.',
            kk: 'Шабуылды басудың ең оңай жолы — тағы бір қорғаушыны шығарып, рокировкаға дайындалу. Оған қоса c6 шаршысындағы ат енді e5 сарбазын қорғаудан кете алмайды.',
          },
          arrows: [
            ['f3', 'e5'],
            ['e1', 'g1'],
          ],
          also: [
            {
              san: 'd3',
              text: {
                en: 'The bishop on c1 is free and e4 is closed. The knight only helps the king to safety one move sooner.',
                ru: 'Слон c1 свободен, поле e4 закрыто. Просто с конём король скроется на ход раньше.',
                kk: 'c1 пілі босады, e4 шаршысы жабылды. Тек ат шықса, патша бір жүріс бұрын жасырынады.',
              },
            },
          ],
        },
        {
          san: 'O-O',
          text: {
            en: 'Black castles and gets the f-pawn ready to run. Before it does, your king will be home.',
            ru: 'Чёрные рокировались и готовят к бегу пешку f. Но ваш король успеет домой раньше.',
            kk: 'Қаралар рокировка жасап, f сарбазын алға жүгіртуге дайындайды. Бірақ патшаңыз одан бұрын үйіне жетеді.',
          },
          arrows: [
            ['f8', 'e8'],
            ['f7', 'f5'],
          ],
        },
        {
          san: 'O-O',
          lead: {
            en: 'One move makes f2 safe and brings a rook nearer to the centre.',
            ru: 'Один ход и защитит f2, и приблизит ладью к центру.',
            kk: 'Бір жүріс f2 сарбазын да қорғайды, тураны да орталыққа жақындатады.',
          },
          text: {
            en: 'The rook now protects f2 as well, and the attack has lost its target. From here you may exchange everything that comes your way.',
            ru: 'Теперь f2 защищает и ладья, и у атаки не осталось цели. Дальше меняйте всё, что попадётся под руку.',
            kk: 'Енді f2 сарбазын тура да қорғайды, шабуылдың нысанасы қалмады. Бұдан әрі мүмкіндік болса, бәрін айырбастай беріңіз.',
          },
          squares: ['g1', 'f2'],
          arrows: [['f1', 'f2']],
        },
      ],
      end: {
        text: {
          en: 'You are a knight up, and no pawn is missing. Play d3 and let the last bishop out, put a rook on c1, and offer exchanges: knight to g5 against the bishop on e6 is a good one. With every pair that goes, your extra knight grows. Do not hunt for more pawns before that.',
          ru: 'У вас лишний конь, и пешек поровну. Играйте d3, выводите последнего слона, ставьте ладью на c1 и предлагайте размены: например, конём с g5 на слона e6. С каждой разменянной парой лишний конь всё сильнее. А за пешками пока не гонитесь.',
          kk: 'Сізде артық ат бар, сарбаздар тең. d3 жүріп, соңғы пілді шығарыңыз, тураны c1 шаршысына қойып, айырбас ұсыныңыз: мысалы, g5 шаршысындағы атпен e6 піліне қарсы. Әр айырбастан кейін артық аттың күші өседі. Ал сарбаз қууға әзірге асықпаңыз.',
        },
        arrows: [
          ['d2', 'd3'],
          ['c1', 'g5'],
          ['a1', 'c1'],
          ['f3', 'g5'],
        ],
      },
    },
    {
      id: 'locked-bishop',
      kind: 'trap',
      title: {
        en: 'The bishop that is locked out: 7…Bg4',
        ru: 'Слон, которого не пустили домой: 7…Сg4',
        kk: 'Үйіне қайта алмаған піл: 7…Сg4',
      },
      about: {
        en: 'Black develops as in the Italian, with the bishop on c5, and then pins your knight on e2. It is the most natural plan at this level. Your pawns answer it: first they chase the bishop, then they close the door behind it.',
        ru: 'Чёрные развиваются как в итальянской, со слоном на c5, а потом связывают вашего коня e2. На этом уровне так играют чаще всего. Отвечают пешки: сначала гонят слона, потом закрывают за ним дверь.',
        kk: 'Қаралар итальян партиясындағыдай c5 шаршысына піл шығарып, кейін e2 шаршысындағы атыңызды байлайды. Бұл деңгейде осылай жиі ойнайды. Оған сарбаздарыңыз жауап береді: алдымен пілді қуады, содан кейін артынан есікті жабады.',
      },
      from: { line: 'main', move: '2. Nc3' },
      moves: [
        {
          san: 'Nc6',
          text: {
            en: 'Black strengthens e5 and takes hold of d4 before attacking anything. The pawn move d5 has become harder now, and your bishop will make it harder still.',
            ru: 'Чёрные укрепляют e5 и берут под контроль d4. Зато сыграть d5 теперь труднее, а ваш слон сделает это ещё труднее.',
            kk: 'Қаралар e5 сарбазын нығайтып, d4 шаршысын бақылауға алды. Есесіне d5 жүрісін жасау қиындады, піліңіз оны бұрынғыдан да қиындатады.',
          },
          arrows: [
            ['c6', 'e5'],
            ['c6', 'd4'],
          ],
        },
        {
          san: 'g3',
          lead: {
            en: 'Another knight has come out, but your best diagonal is still the same. Prepare it.',
            ru: 'Вышел другой конь, но лучшая диагональ у вас всё та же. Готовьте её.',
            kk: 'Басқа ат шықты, бірақ ең жақсы диагональ сол қалпы. Соны дайындаңыз.',
          },
          text: {
            en: 'The plan does not change: the bishop goes to g2. From there it will meet the knight on c6 as well as d5, and later that matters.',
            ru: 'План не меняется: слон идёт на g2. Оттуда он будет смотреть и на d5, и на коня c6, и позже это скажется.',
            kk: 'Жоспар өзгермейді: піл g2 шаршысына барады. Ол жерден d5 шаршысына да, c6 шаршысындағы атқа да қарайды, кейін мұның пайдасы тиеді.',
          },
          arrows: [
            ['f1', 'g2'],
            ['g2', 'c6'],
          ],
          also: [
            {
              san: 'Nf3',
              text: {
                en: 'A good move too, attacking e5. Later in this line, though, that knight is happier on e2, where it does not block the bishop.',
                ru: 'Тоже хороший ход, с нападением на e5. Но в этом варианте коню лучше будет на e2: там он не закрывает слона.',
                kk: 'e5 сарбазына шабуыл жасайтын жақсы жүріс. Бірақ бұл нұсқада атқа e2 шаршысы жақсырақ: ол жерде пілдің жолын жаппайды.',
              },
            },
          ],
        },
        {
          san: 'Nf6',
          text: {
            en: 'Everybody’s next move. The knight will be the first piece to feel your pawns on the king’s side.',
            ru: 'Ход, который напрашивается. Но именно этому коню скоро достанется от ваших королевских пешек.',
            kk: 'Өзінен-өзі сұранып тұрған жүріс. Бірақ патша қанатындағы сарбаздарыңыздың күшін алдымен осы ат сезеді.',
          },
          arrows: [
            ['f6', 'e4'],
            ['f6', 'd5'],
          ],
        },
        {
          san: 'Bg2',
          lead: {
            en: 'The door is open. Take the diagonal before the centre opens.',
            ru: 'Дверь открыта. Займите диагональ раньше, чем вскроется центр.',
            kk: 'Есік ашық. Орталық ашылғанша диагональды алыңыз.',
          },
          text: {
            en: 'The bishop takes its throne. The move d5 is no longer easy for Black, so the centre belongs to nobody yet, and you will be the one to open it.',
            ru: 'Слон занял свой трон. Ход d5 чёрным теперь даётся нелегко, центр пока ничей, а вскрывать его будете вы.',
            kk: 'Піл өз тағына отырды. Қараларға d5 жүрісі енді оңай емес, орталық әзірге ешкімдікі емес, оны ашатын — сіз.',
          },
          arrows: [
            ['g2', 'd5'],
            ['g2', 'c6'],
          ],
          also: [
            {
              san: 'Nf3',
              text: {
                en: 'Fine, though Black can then open the centre with d5 while your bishop is still at home.',
                ru: 'Можно, но тогда чёрные сыграют d5, пока ваш слон ещё дома.',
                kk: 'Болады, бірақ онда қаралар піліңіз әлі үйінде тұрғанда d5 жүріп үлгереді.',
              },
            },
          ],
        },
        {
          san: 'Bc5',
          text: {
            en: 'The Italian habit: the bishop aims at f2. Here it meets a wall, because your centre pawns have not moved yet and can still build one.',
            ru: 'Итальянская привычка: слон целится в f2. Но здесь он упрётся в стену: ваши центральные пешки ещё не ходили и могут её построить.',
            kk: 'Итальян партиясының әдеті: піл f2 сарбазын көздейді. Бірақ мұнда ол қабырғаға тіреледі: орталық сарбаздарыңыз әлі жүрген жоқ, соны тұрғыза алады.',
          },
          arrows: [['c5', 'f2']],
        },
        {
          san: 'e3',
          lead: {
            en: 'The bishop on c5 is shooting at f2. Put up a wall that also prepares an advance in the centre.',
            ru: 'Слон c5 обстреливает f2. Поставьте стенку, которая заодно подготовит продвижение в центре.',
            kk: 'c5 пілі f2 сарбазын көздеп тұр. Орталықта алға жүруді де дайындайтын қабырға қойыңыз.',
          },
          text: {
            en: 'The bishop on c5 now bites into a pawn, and d4 will soon hit it. The knight will go to e2, where it does not stand in your own bishop’s light.',
            ru: 'Слон c5 упёрся в пешку, а скоро его ударит ход d4. Конь же пойдёт на e2, чтобы не заслонять вашего слона.',
            kk: 'c5 пілі сарбазға тірелді, жақында оған d4 жүрісі соққы береді. Ал ат піліңізді қалқаламау үшін e2 шаршысына барады.',
          },
          arrows: [
            ['e3', 'd4'],
            ['g1', 'e2'],
          ],
          also: [
            {
              san: 'a3',
              text: {
                en: 'You plan b4 against the bishop: a good idea. The other pawn first closes its line to f2, and that is safer.',
                ru: 'Вы готовите b4 против слона, и это хорошая мысль. Но надёжнее сначала закрыть ему дорогу к f2.',
                kk: 'Пілге қарсы b4 жүрісін дайындайсыз, ойыңыз жақсы. Бірақ алдымен оның f2 сарбазына жолын жапқан сенімдірек.',
              },
            },
            {
              san: 'Nf3',
              text: {
                en: 'You castle next and stand well. The knight then hides the bishop’s diagonal, and the plan of this line is gone.',
                ru: 'Потом рокировка, и всё в порядке. Но конь закроет диагональ слону, и план этого варианта пропадёт.',
                kk: 'Кейін рокировка, бәрі жақсы. Бірақ ат пілдің диагоналін жабады да, бұл нұсқаның жоспары жоғалады.',
              },
            },
          ],
        },
        {
          san: 'O-O',
          text: {
            en: 'Black has developed without a slip so far. Only the light-squared bishop has not found a place, and it is about to choose the wrong one.',
            ru: 'Пока чёрные развивались безупречно. Только белопольный слон ещё не нашёл места, и он вот-вот ошибётся с выбором.',
            kk: 'Әзірге қаралар мінсіз өрістеді. Тек ақ шаршылы пілі әлі орнын тапқан жоқ, жақында қате таңдау жасайды.',
          },
          arrows: [['f8', 'e8']],
        },
        {
          san: 'Nge2',
          lead: {
            en: 'Bring out the last knight without blocking the bishop on g2 or the f-pawn.',
            ru: 'Выведите последнего коня, но не загораживайте ни слона g2, ни пешку f.',
            kk: 'Соңғы атты шығарыңыз, бірақ g2 пілін де, f сарбазын да жаппаңыз.',
          },
          text: {
            en: 'From e2 the knight supports d4 and leaves two roads free: the bishop’s diagonal and the way of the f-pawn. You will need both.',
            ru: 'С e2 конь поддерживает d4 и оставляет свободными две дороги: диагональ слона и путь пешки f. Пригодятся обе.',
            kk: 'e2 шаршысынан ат d4 жүрісін қолдап, екі жолды бос қалдырады: пілдің диагоналін және f сарбазының жолын. Екеуі де керек болады.',
          },
          arrows: [
            ['e2', 'd4'],
            ['e2', 'f4'],
          ],
          also: [
            {
              san: 'a3',
              text: {
                en: 'The threat is b4. You may do it, but the king is still in the middle, and the knight has to come out for castling.',
                ru: 'Грозит ход b4. Так можно, но король ещё в центре, а для рокировки должен выйти конь.',
                kk: 'b4 жүрісімен қорқытасыз. Болады, бірақ патша әлі орталықта, рокировка үшін ат шығуы керек.',
              },
            },
          ],
        },
        {
          san: 'd6',
          text: {
            en: 'The bishop on c8 is free to go. Look at the squares it can reach and at what your h- and g-pawns can do there.',
            ru: 'Слон c8 может выходить. Посмотрите, куда он достаёт и что там могут сделать ваши пешки h и g.',
            kk: 'c8 пілі енді шыға алады. Оның қайда бара алатынына және ол жерде h пен g сарбаздарыңыз не істей алатынына қараңыз.',
          },
          arrows: [
            ['c8', 'g4'],
            ['d6', 'e5'],
          ],
        },
        {
          san: 'O-O',
          lead: {
            en: 'Before you start pushing pawns, who has to leave the middle?',
            ru: 'Прежде чем двигать пешки, кто должен уйти из центра?',
            kk: 'Сарбаздарды жылжытпас бұрын орталықтан кім кетуі керек?',
          },
          text: {
            en: 'You castle before anything opens. The rook stands behind the f-pawn, and that is no accident: this pawn will have the last word.',
            ru: 'Вы рокируетесь раньше, чем что-то вскроется. Ладья встала за пешкой f, и это не случайно: последнее слово будет за ней.',
            kk: 'Бірдеңе ашылғанша рокировка жасайсыз. Тура f сарбазының артына тұрды, бұл кездейсоқ емес: соңғы сөз сол сарбаздыкі.',
          },
          arrows: [['f1', 'f2']],
          squares: ['g1'],
          also: [
            {
              san: 'h3',
              text: {
                en: 'It keeps the bishop from g4 altogether. But then Black does not make the mistake that you are hoping for.',
                ru: 'На g4 слон уже не выйдет. Но тогда чёрные и не сделают той ошибки, на которую вы надеетесь.',
                kk: 'Піл g4 шаршысына шыға алмайды. Бірақ онда қаралар сіз күтіп отырған қатені де жасамайды.',
              },
            },
            {
              san: 'd4',
              text: {
                en: 'The pawn hits the bishop, which goes to b6. The king first is the careful order in an open position.',
                ru: 'Пешка бьёт слона, и он уходит на b6. Но в открытой игре осторожнее сначала увести короля.',
                kk: 'Сарбаз пілге шабуыл жасап, ол b6 шаршысына кетеді. Бірақ ашық ойында алдымен патшаны алып кеткен сақтау.',
              },
            },
          ],
        },
        {
          san: 'Bg4',
          text: {
            en: 'A pin that feels strong: the knight on e2 may not move, for the queen stands behind it. That is why d4 does not work at this moment.',
            ru: 'Связка выглядит сильно: коню e2 ходить нельзя, за ним ферзь. Из-за неё и ход d4 сейчас не проходит.',
            kk: 'Байлам күшті көрінеді: e2 шаршысындағы ат жүре алмайды, артында уәзір тұр. Сол себепті қазір d4 жүрісі де өтпейді.',
          },
          arrows: [
            ['g4', 'e2'],
            ['e2', 'd1'],
          ],
        },
        {
          san: 'h3',
          lead: {
            en: 'A pinning bishop should be asked what it wants. Which pawn does that?',
            ru: 'Связавшего слона надо спросить, чего он хочет. Какая пешка это сделает?',
            kk: 'Байлап тұрған пілден не қалайтынын сұрау керек. Оны қай сарбаз сұрайды?',
          },
          text: {
            en: 'You ask the bishop at once. If it takes the knight, your queen takes back and you have both bishops; if it goes back to h5, the pawns go after it.',
            ru: 'Вы сразу спрашиваете слона о намерениях. Возьмёт коня — возьмёт ваш ферзь, и у вас два слона. Отойдёт на h5 — за ним пойдут пешки.',
            kk: 'Пілден бірден ойын сұрайсыз. Атты алса, уәзіріңіз қайтарып алады, сізде екі піл қалады. h5 шаршысына шегінсе, соңынан сарбаздар барады.',
          },
          arrows: [['h3', 'g4']],
          wrong: [
            {
              san: 'd4',
              text: {
                en: 'The pin bites: Black takes on d4, and if your pawn takes back, the knight from c6 takes again, because yours on e2 may not move.',
                ru: 'Связка кусается: чёрные возьмут на d4, а когда возьмёт ваша пешка, следом возьмёт конь c6: ваш конь e2 ответить не может.',
                kk: 'Байлам әсер етеді: қаралар d4 шаршысында алады, сарбазыңыз қайтарса, c6 шаршысындағы ат тағы алады: e2 шаршысындағы атыңыз жауап бере алмайды.',
              },
            },
          ],
        },
        {
          san: 'Bh5',
          mistake: true,
          text: {
            en: 'Black keeps the pin, and that is the mistake: from h5 the bishop has a single way back, over g6, and all your king’s side pawns are ready to follow it.',
            ru: 'Чёрные сохраняют связку, и это ошибка: с h5 у слона одна дорога назад, через g6, а все ваши королевские пешки готовы идти следом.',
            kk: 'Қаралар байламды сақтайды, бірақ бұл — қате: h5 шаршысынан пілдің кері қайтар жолы біреу-ақ, g6 арқылы, ал патша қанатындағы сарбаздарыңыз соңынан жүруге дайын.',
          },
          arrows: [['h5', 'e2']],
          squares: ['g6'],
        },
        {
          san: 'g4',
          lead: {
            en: 'The bishop has only one square left. Send it there and break the pin.',
            ru: 'У слона осталось одно поле. Отправьте его туда и снимите связку.',
            kk: 'Пілде бір-ақ шаршы қалды. Оны сонда жіберіп, байламды шешіңіз.',
          },
          text: {
            en: 'The pin is over and the bishop has to go to g6. Pushing pawns in front of your king needs a reason, and here every step wins time. If Black gives the knight for two pawns on g4, take it and then play f3: the bishop leaves, and you are a piece up.',
            ru: 'Связке конец, слону остаётся только g6. Двигать пешки перед своим королём можно лишь с причиной, и здесь она есть: каждый шаг выигрывает время. Отдадут чёрные коня за две пешки на g4 — берите, а потом f3: слон уйдёт, и у вас лишняя фигура.',
            kk: 'Байлам бітті, пілге g6 ғана қалды. Өз патшаңыздың алдындағы сарбаздарды себепсіз жылжытуға болмайды, мұнда себеп бар: әр қадам уақыт ұтады. Қаралар g4 шаршысында екі сарбазға атын берсе, алыңыз, сосын f3: піл кетеді, сізде бір тас артық.',
          },
          arrows: [['g4', 'h5']],
          squares: ['g6'],
          wrong: [
            {
              san: 'd4',
              text: {
                en: 'One move too soon: the knight on e2 is still pinned, Black takes twice on d4, and your centre is gone. First chase the bishop.',
                ru: 'На ход раньше срока: конь e2 ещё связан, чёрные дважды возьмут на d4, и центра нет. Сначала прогоните слона.',
                kk: 'Бір жүріс ерте: e2 шаршысындағы ат әлі байланған, қаралар d4 шаршысында екі рет алады да, орталық жоғалады. Алдымен пілді қуыңыз.',
              },
            },
          ],
        },
        {
          san: 'Bg6',
          text: {
            en: 'The bishop is safe for a moment and looks at d3. Behind it stand its own pawns on f7 and h7: remember that.',
            ru: 'На минуту слон в безопасности и смотрит на d3. А позади него собственные пешки f7 и h7. Запомните это.',
            kk: 'Піл бір сәтке қауіпсіз, d3 шаршысына қарап тұр. Ал артында өзінің f7 мен h7 сарбаздары. Осыны есте сақтаңыз.',
          },
          arrows: [['g6', 'd3']],
          squares: ['g6', 'h7'],
        },
        {
          san: 'd4',
          lead: {
            en: 'The pin is gone. Which advance attacks two things in the centre at once?',
            ru: 'Связки больше нет. Какой ход пешкой нападёт в центре сразу на двоих?',
            kk: 'Байлам жоқ. Сарбаздың қай жүрісі орталықта екеуіне бірдей шабуыл жасайды?',
          },
          text: {
            en: 'Now the knight on e2 is free, so this works: the pawn attacks the bishop on c5 and the pawn on e5 together. Black has to give way in the centre.',
            ru: 'Теперь конь e2 свободен, и ход проходит: пешка нападает сразу на слона c5 и на пешку e5. В центре чёрным придётся уступить.',
            kk: 'Енді e2 шаршысындағы ат бос, сондықтан бұл жүріс өтеді: сарбаз c5 піліне де, e5 сарбазына да шабуыл жасайды. Қаралар орталықта шегінуге мәжбүр.',
          },
          arrows: [
            ['d4', 'c5'],
            ['d4', 'e5'],
          ],
          wrong: [
            {
              san: 'd3',
              text: {
                en: 'Solid but tame: it shuts out the bishop on g6 and lets the other one live quietly on c5. You have earned more than that.',
                ru: 'Прочно, но робко: слону g6 вы диагональ закрыли, зато другой спокойно живёт на c5. Вы заслужили большего.',
                kk: 'Берік, бірақ тартыншақ: g6 пілінің диагоналін жаптыңыз, ал екіншісі c5 шаршысында тыныш тұра береді. Сізге бұдан артығы лайық.',
              },
            },
          ],
        },
        {
          san: 'exd4',
          text: {
            en: 'Black exchanges and hopes to breathe. But the pawn on e5 was the one that held your f-pawn back.',
            ru: 'Чёрные меняются и надеются вздохнуть. Но именно пешка e5 сдерживала вашу пешку f.',
            kk: 'Қаралар айырбастап, тыныстамақшы. Бірақ f сарбазыңызды тежеп тұрған дәл осы e5 сарбазы еді.',
          },
          arrows: [['d4', 'e3']],
        },
        {
          san: 'exd4',
          lead: {
            en: 'Take back so that the bishop on c5 has to move once more.',
            ru: 'Возьмите назад так, чтобы слону c5 снова пришлось уходить.',
            kk: 'c5 пілі тағы кетуге мәжбүр болатындай етіп қайтарып алыңыз.',
          },
          text: {
            en: 'The pawn takes back with an attack on the bishop, so you win another move. Take with the knight, and Black exchanges it and is out of trouble.',
            ru: 'Пешка берёт назад и снова бьёт слона: ещё один выигранный ход. Возьмите конём — чёрные его разменяют, и беды их позади.',
            kk: 'Сарбаз қайтарып алып, пілге тағы шабуыл жасады: тағы бір жүріс ұттыңыз. Атпен алсаңыз, қаралар оны айырбастап, қиындықтан құтылады.',
          },
          arrows: [['d4', 'c5']],
          wrong: [
            {
              san: 'Nxd4',
              text: {
                en: 'Black exchanges knights, and there is nothing left that chases the bishop on c5. Your pawns lose their march.',
                ru: 'Чёрные разменяют коней, и слона c5 больше никто не тревожит. Наступление пешек остановится.',
                kk: 'Қаралар аттарды айырбастайды, c5 пілін енді ешкім мазаламайды. Сарбаздарыңыздың шабуылы тоқтайды.',
              },
            },
          ],
        },
        {
          san: 'Bb6',
          text: {
            en: 'This bishop has found a home and attacks d4. The other one on g6 has not, and it is Black’s last chance to notice.',
            ru: 'Этот слон нашёл себе дом и смотрит на d4. А тот, что на g6, ещё нет, и заметить это чёрным самое время.',
            kk: 'Бұл піл өзіне үй тауып, d4 сарбазына қарап тұр. Ал g6 шаршысындағысы таппады, қараларға соны байқайтын кез келді.',
          },
          arrows: [['b6', 'd4']],
        },
        {
          san: 'f4',
          lead: {
            en: 'Look where the bishop on g6 could run to. Then set in motion the pawn that will shut the door.',
            ru: 'Посмотрите, куда может бежать слон g6. И двиньте пешку, которая захлопнет дверь.',
            kk: 'g6 пілі қайда қаша алатынына қараңыз. Содан кейін есікті жабатын сарбазды жылжытыңыз.',
          },
          text: {
            en: 'The threat is f5, and the bishop is lost: h5 and h7 are closed to it. If Black makes room with h6, the pawn comes all the same, and the bishop sits on h7 behind a wall for the rest of the game.',
            ru: 'Грозит f5 с выигрышем слона: поля h5 и h7 для него закрыты. Освободят ему место ходом h6 — пешка всё равно пойдёт вперёд, и слон до конца партии просидит на h7 за стеной.',
            kk: 'f5 жүрісі пілді ұтамын деп тұр: оған h5 пен h7 жабық. h6 жүрісімен орын босатса да, сарбаз бәрібір алға жүреді, піл партия соңына дейін h7 шаршысында қабырғаның артында отырады.',
          },
          arrows: [
            ['f4', 'f5'],
            ['f5', 'g6'],
          ],
          wrong: [
            {
              san: 'd5',
              text: {
                en: 'The knight from c6 comes to e5, looks at d3 and at g4, and holds everything together. Keep that square closed to it.',
                ru: 'Конь с c6 придёт на e5, посмотрит на d3 и g4 и всё спасёт. Не пускайте его туда.',
                kk: 'Ат c6 шаршысынан e5 шаршысына келіп, d3 пен g4 шаршыларына қарап, бәрін құтқарады. Оны сонда жібермеңіз.',
              },
            },
          ],
        },
      ],
      end: {
        text: {
          en: 'If Black does nothing, f5 wins the bishop. After h6 and f5 it lives on h7 but plays no part, so you have a piece more wherever the fight is. Bring the bishop to f4, the queen to d2 and a rook to e1, and open lines. Guard d4: that is where Black will look for help.',
          ru: 'Не заметят угрозы — f5 выиграет слона. После h6 и f5 он уцелеет на h7, но играть не будет, и там, где идёт борьба, у вас на фигуру больше. Ставьте слона на f4, ферзя на d2, ладью на e1 и вскрывайте линии. Берегите d4: там чёрные будут искать спасения.',
          kk: 'Қаупіңізді байқамаса, f5 жүрісі пілді ұтады. h6 мен f5 жүрістерінен кейін ол h7 шаршысында аман қалады, бірақ ойнамайды: күрес жүрген жерде сізде бір тас артық. Пілді f4, уәзірді d2, тураны e1 шаршысына қойып, жолдар ашыңыз. d4 сарбазын қорғаңыз: қаралар құтылу жолын сол жерден іздейді.',
        },
        arrows: [
          ['f4', 'f5'],
          ['c1', 'f4'],
          ['d1', 'd2'],
          ['a1', 'e1'],
        ],
      },
    },
    {
      id: 'queen-on-a5',
      kind: 'trap',
      title: {
        en: 'The queen that comes out first: 1…d5',
        ru: 'Ферзь выходит первым: 1…d5',
        kk: 'Уәзір бірінші шығады: 1…d5',
      },
      about: {
        en: 'Many answer with d5 out of habit. You take, the queen takes back, and from then on your pieces come out with her in their sights. The line ends with a blow that catches the queen because she never looked behind your knight.',
        ru: 'Многие по привычке отвечают d5. Вы берёте, ферзь берёт назад, и дальше ваши фигуры выходят, целясь в него. В конце — удар, который застаёт ферзя врасплох: он не посмотрел, кто стоит за вашим конём.',
        kk: 'Көп ойыншы әдетпен d5 деп жауап береді. Сіз аласыз, уәзір қайтарып алады, содан кейін тастарыңыз соны көздеп шыға береді. Соңында уәзір байқамай қалған соққы бар: ол атыңыздың артында кім тұрғанына қараған жоқ.',
      },
      from: { line: 'main', move: '1. c4' },
      moves: [
        {
          san: 'd5',
          text: {
            en: 'Black offers the exchange that you wanted all along: a centre pawn for your side pawn.',
            ru: 'Чёрные сами предлагают размен, о котором вы мечтали: центральную пешку за боковую.',
            kk: 'Қаралардың өзі сіз армандаған айырбасты ұсынды: бүйірдегі сарбазға орталық сарбаз.',
          },
          arrows: [['d5', 'c4']],
        },
        {
          san: 'cxd5',
          lead: {
            en: 'What does Black have to take back with? Make that piece come out.',
            ru: 'Чем чёрным брать назад? Заставьте эту фигуру выйти.',
            kk: 'Қаралар немен қайтарып алады? Сол тасты шығуға мәжбүр етіңіз.',
          },
          text: {
            en: 'You take, and the queen has to come out to get the pawn back. Put the knight on c3 instead, and Black pushes d4 and chases it.',
            ru: 'Вы берёте, и вернуть пешку чёрные могут только ферзём. Пойдёте вместо этого конём на c3 — чёрные двинут d4 и прогонят его.',
            kk: 'Сіз аласыз, ал қаралар сарбазды тек уәзірмен қайтара алады. Оның орнына ат c3 шаршысына шықса, қаралар d4 жүріп, оны қуады.',
          },
          squares: ['d5'],
          arrows: [['d8', 'd5']],
          also: [
            {
              san: 'e3',
              text: {
                en: 'If Black takes, the bishop takes back. But the exchange brings the queen out where you can hit her.',
                ru: 'Если возьмут, слон возьмёт назад. Но размен вытащит ферзя туда, где вы его достанете.',
                kk: 'Қаралар алса, піл қайтарып алады. Бірақ айырбас уәзірді сіз жететін жерге шығарады.',
              },
            },
          ],
          wrong: [
            {
              san: 'Nc3',
              text: {
                en: 'The pawn walks on to d4 and your knight has to move again. Black gets the centre for nothing.',
                ru: 'Пешка пойдёт на d4, и коню опять придётся ходить. Центр достанется чёрным даром.',
                kk: 'Сарбаз d4 шаршысына жүреді де, ат қайтадан кетуге мәжбүр болады. Орталық қараларға тегін тиеді.',
              },
            },
          ],
        },
        {
          san: 'Qxd5',
          text: {
            en: 'The pawn is back, but the most valuable piece stands in the middle on move two, and every little piece of yours can attack it.',
            ru: 'Пешка отыграна, но самая дорогая фигура стоит посреди доски уже на втором ходу, и её может обидеть любая лёгкая.',
            kk: 'Сарбаз қайтарылды, бірақ ең қымбат тас екінші жүрісте-ақ тақтаның ортасында тұр, оған кез келген жеңіл тас шабуыл жасай алады.',
          },
          arrows: [['d5', 'g2']],
          squares: ['d5'],
        },
        {
          san: 'Nc3',
          lead: {
            en: 'Which piece can come out and gain time because the queen stands there?',
            ru: 'Какая фигура выйдет и выиграет время, раз ферзь стоит на дороге?',
            kk: 'Уәзір жолда тұрған соң, қай тас шығып, уақыт ұта алады?',
          },
          text: {
            en: 'You develop and attack the queen: a free move for you. Remember where the knight stands; soon it will hide something.',
            ru: 'Вы развиваетесь и нападаете на ферзя: ход получен даром. Запомните, где стоит конь: скоро он кое-кого заслонит.',
            kk: 'Тасты өрістетіп, уәзірге шабуыл жасайсыз: тегін жүріс. Аттың қайда тұрғанын есте сақтаңыз: жақында ол біреуді қалқалайды.',
          },
          arrows: [['c3', 'd5']],
          also: [
            {
              san: 'Nf3',
              text: {
                en: 'A good move, only without a threat. The other knight drives the queen, and the king’s knight comes right after.',
                ru: 'Хороший ход, только без угрозы. Другой конь гонит ферзя, а этот выйдет сразу после него.',
                kk: 'Жақсы жүріс, тек қаупі жоқ. Екінші ат уәзірді қуады, ал бұл содан кейін бірден шығады.',
              },
            },
          ],
        },
        {
          san: 'Qa5',
          text: {
            en: 'The queen stays out and looks at c3; once your d-pawn has moved, that knight will be pinned. But she stands on a diagonal that your bishop from c1 can reach.',
            ru: 'Ферзь остаётся снаружи и смотрит на c3: когда уйдёт пешка d, конь окажется в связке. Но он встал на диагональ, до которой достаёт ваш слон c1.',
            kk: 'Уәзір сыртта қалып, c3 шаршысындағы атқа қарайды: d сарбазы кетсе, ат байланады. Бірақ ол c1 піліңіз жететін диагональда тұр.',
          },
          arrows: [['a5', 'c3']],
        },
        {
          san: 'Nf3',
          lead: {
            en: 'Do not chase the queen with single pieces. Develop, and keep Black’s e-pawn from going two steps in peace.',
            ru: 'Не гоняйтесь за ферзём в одиночку. Развивайтесь и помешайте чёрной пешке e спокойно пойти на два поля.',
            kk: 'Уәзірді жалғыз таспен қумаңыз. Тастарды өрістетіп, қаралардың e сарбазына екі шаршыға тыныш жүруге кедергі жасаңыз.',
          },
          text: {
            en: 'You take e5 away from Black’s pawn and prepare d4. The queen on a5 does not run away; more pieces first, then the hunt.',
            ru: 'Вы не даёте чёрной пешке пройти на e5 и готовите d4. Ферзь a5 никуда не денется: сначала фигуры, потом охота.',
            kk: 'Қара сарбазды e5 шаршысына жібермей, d4 жүрісін дайындайсыз. a5 уәзірі ешқайда кетпейді: алдымен тастар, содан кейін аулау.',
          },
          arrows: [
            ['f3', 'e5'],
            ['f3', 'd4'],
          ],
          also: [
            {
              san: 'd4',
              text: {
                en: 'Good at once. Black may answer e5, and the position opens early; the knight first keeps that under control.',
                ru: 'Хорошо и сразу. Но чёрные могут ответить e5, и игра рано вскроется. С конём на f3 это под контролем.',
                kk: 'Бірден жүрсе де жақсы. Бірақ қаралар e5 деп жауап беріп, ойын ерте ашылуы мүмкін. Ат f3 шаршысында тұрса, бұл бақылауда болады.',
              },
            },
            {
              san: 'e4',
              text: {
                en: 'You take the whole centre at once. Very good as well; Black then fights for d4, so the calm order is easier to learn.',
                ru: 'Вы сразу занимаете центр, и это тоже очень хорошо. Но тогда чёрные борются за d4, а спокойный порядок проще запомнить.',
                kk: 'Орталықты бірден аласыз, бұл да өте жақсы. Бірақ онда қаралар d4 шаршысы үшін күреседі, ал тыныш ретті есте сақтау оңайырақ.',
              },
            },
          ],
        },
        {
          san: 'Nf6',
          text: {
            en: 'The knight keeps your pawn from e4 for the moment. Black has one more small job, and it will not get done: the queen needs a way back.',
            ru: 'Конь пока не пускает вашу пешку на e4. А ещё чёрным надо бы подготовить ферзю дорогу назад, но до этого руки не дойдут.',
            kk: 'Ат әзірге сарбазыңызды e4 шаршысына жібермейді. Қараларға тағы бір іс керек еді: уәзірдің кері жолын дайындау. Бірақ оған қолы тимейді.',
          },
          arrows: [
            ['f6', 'e4'],
            ['f6', 'd5'],
          ],
        },
        {
          san: 'd4',
          lead: {
            en: 'Take space in the centre with the move that also opens the road for your bishop on c1.',
            ru: 'Займите центр тем ходом, который откроет дорогу слону c1.',
            kk: 'c1 піліне жол ашатын жүріспен орталықты алыңыз.',
          },
          text: {
            en: 'You have the centre, and the bishop on c1 can come out. Look at its road: from d2 it would face the queen, with only your knight between them.',
            ru: 'Центр ваш, и слон c1 свободен. Посмотрите на его дорогу: с d2 он окажется против ферзя, а между ними будет только ваш конь.',
            kk: 'Орталық сіздікі, c1 пілі босады. Жолына қараңыз: d2 шаршысынан ол уәзірге қарсы тұрады, араларында тек атыңыз болады.',
          },
          arrows: [
            ['c1', 'd2'],
            ['d4', 'e5'],
          ],
          also: [
            {
              san: 'e4',
              text: {
                en: 'Black has to be careful here as well, and the game is good for you. The d-pawn is simpler: it opens the bishop’s way to the queen.',
                ru: 'И здесь чёрным надо быть осторожными, играть вам удобно. Но пешка d проще: она открывает слону путь к ферзю.',
                kk: 'Мұнда да қаралар сақ болуы керек, ойын сізге жайлы. Бірақ d сарбазы қарапайымырақ: ол пілге уәзірге баратын жол ашады.',
              },
            },
          ],
        },
        {
          san: 'Bf5',
          text: {
            en: 'The bishop comes out before e6 and guards e4. It all looks right, but bishop, queen and king now stand where they can be hit one after another.',
            ru: 'Слон вышел до хода e6 и держит e4. Всё как будто верно, но слона, ферзя и короля теперь можно атаковать одного за другим.',
            kk: 'Піл e6 жүрісінен бұрын шығып, e4 шаршысын бақылайды. Бәрі дұрыс сияқты, бірақ піл, уәзір және патшаға енді бірінен соң біріне шабуыл жасауға болады.',
          },
          arrows: [['f5', 'e4']],
        },
        {
          san: 'Bd2',
          lead: {
            en: 'Your knight stands between the black queen and an empty square. Fill that square with a piece that would like the knight to move.',
            ru: 'За вашим конём, если смотреть от чёрного ферзя, пустое поле. Поставьте туда фигуру, которой не терпится, чтобы конь ушёл.',
            kk: 'Қара уәзірден қарағанда атыңыздың артында бос шаршы бар. Аттың кеткенін күтетін тасты сонда қойыңыз.',
          },
          text: {
            en: 'A quiet move with a loaded gun: the bishop looks at the queen through your knight. Any jump of the knight now attacks her. The pin on c3 is gone as well.',
            ru: 'Тихий ход с заряженным ружьём: слон смотрит на ферзя сквозь вашего коня. Любой прыжок коня теперь — нападение на ферзя. И связки на c3 больше нет.',
            kk: 'Астарында қаупі бар тыныш жүріс: піл уәзірге атыңыздың ар жағынан қарап тұр. Аттың кез келген секірісі енді уәзірге шабуыл болады. c3 шаршысындағы байлам да жоқ.',
          },
          arrows: [
            ['d2', 'c3'],
            ['c3', 'a5'],
          ],
          also: [
            {
              san: 'Ne5',
              text: {
                en: 'The knight goes on to c4 and hits the queen. The bishop’s move sets a trap that Black often misses.',
                ru: 'Конь пойдёт на c4 и нападёт на ферзя. А ход слоном ставит ловушку, которую чёрные часто не видят.',
                kk: 'Ат c4 шаршысына барып, уәзірге шабуыл жасайды. Ал пілдің жүрісі қаралар жиі байқамайтын тұзақ құрады.',
              },
            },
            {
              san: 'e3',
              text: {
                en: 'The other bishop gets out. But then the queen has time to step back.',
                ru: 'Выйдет другой слон. Но тогда у ферзя будет время отойти.',
                kk: 'Екінші піл шығады. Бірақ онда уәзір шегініп үлгереді.',
              },
            },
          ],
        },
        {
          san: 'e6',
          mistake: true,
          text: {
            en: 'Black protects the bishop and wants to castle, and that is the mistake: the queen should have left the diagonal. Now nothing is as it seems.',
            ru: 'Чёрные защитили слона и готовят рокировку, но это ошибка: ферзю надо было уйти с диагонали. Теперь ему не поздоровится.',
            kk: 'Қаралар пілді қорғап, рокировкаға дайындалды, бірақ бұл — қате: уәзір диагональдан кетуі керек еді. Енді оған қауіп төнді.',
          },
          arrows: [['e6', 'f5']],
          squares: ['a5'],
        },
        {
          san: 'e4',
          lead: {
            en: 'The gun behind your knight is loaded. Attack something else first, so that Black is short of one move.',
            ru: 'Ружьё за вашим конём заряжено. Сначала нападите ещё на что-нибудь, чтобы чёрным не хватило одного хода.',
            kk: 'Атыңыздың артындағы мылтық оқтаулы. Қараларға бір жүріс жетпей қалатындай, алдымен тағы бір нәрсеге шабуыл жасаңыз.',
          },
          text: {
            en: 'The pawn attacks the bishop, and there is no good answer. If the bishop goes to g4, the knight jumps to d5 with your bishop behind it, and the queen is lost; if the knight takes on e4, yours takes back with the same attack.',
            ru: 'Пешка нападает на слона, и хорошего ответа нет. Уйдёт слон на g4 — конь прыгнет на d5, откроет вашего слона, и ферзь пропал. Возьмёт конь на e4 — возьмёте и вы, с тем же нападением.',
            kk: 'Сарбаз пілге шабуыл жасады, жақсы жауап жоқ. Піл g4 шаршысына кетсе, ат d5 шаршысына секіріп, піліңізге жол ашады, уәзір жойылады. Ат e4 сарбазын алса, сіз де сол шабуылмен қайтарып аласыз.',
          },
          arrows: [
            ['e4', 'f5'],
            ['c3', 'd5'],
            ['d2', 'a5'],
          ],
          wrong: [
            {
              san: 'Nd5',
              text: {
                en: 'The idea is right, the moment is not: the queen simply takes the knight on d5. First the bishop on f5 has to be disturbed.',
                ru: 'Мысль верная, а момент нет: ферзь просто возьмёт коня на d5. Сначала надо потревожить слона f5.',
                kk: 'Ой дұрыс, сәті емес: уәзір d5 шаршысындағы атты ала салады. Алдымен f5 пілін мазалау керек.',
              },
            },
            {
              san: 'Nb5',
              text: {
                en: 'The bishop does attack the queen, but she takes the knight on b5 and is gone with it. The knight needs a jump that she cannot answer by taking.',
                ru: 'Слон и правда нападает на ферзя, но тот берёт коня b5 — и был таков. Нужен такой прыжок, на который ферзь не ответит взятием.',
                kk: 'Піл уәзірге шабуыл жасайды, бірақ ол b5 шаршысындағы атты алып кетеді. Уәзір алумен жауап бере алмайтын секіріс керек.',
              },
            },
          ],
        },
        {
          san: 'Nxe4',
          text: {
            en: 'Black takes the pawn and even attacks your bishop on d2. It is the best try, but the knight that takes has no safe retreat.',
            ru: 'Чёрные берут пешку и даже нападают на слона d2. Лучшего у них нет, но отступить этот конь уже не успеет.',
            kk: 'Қаралар сарбазды алып, тіпті d2 піліне шабуыл жасады. Бұдан жақсысы жоқ, бірақ бұл ат шегініп үлгермейді.',
          },
          arrows: [
            ['e4', 'c3'],
            ['e4', 'd2'],
          ],
        },
        {
          san: 'Nxe4',
          lead: {
            en: 'Take back, and look at what opens behind the knight as it leaves.',
            ru: 'Возьмите назад и посмотрите, что открывается за конём, когда он уходит.',
            kk: 'Қайтарып алыңыз да, ат кеткенде артында не ашылатынын көріңіз.',
          },
          text: {
            en: 'One capture, two results: a knight is won, and the bishop looks at the queen. She has to save herself, so your knight on e4 will not be taken.',
            ru: 'Одно взятие, а результата два: выигран конь, и слон смотрит на ферзя. Ему надо спасаться, поэтому взять вашего коня e4 чёрные не успеют.',
            kk: 'Бір алу, екі нәтиже: бір ат ұтып алдыңыз, әрі піліңіз уәзірге қарап тұр. Ол құтылуы керек, сондықтан қаралар e4 шаршысындағы атыңызды алып үлгермейді.',
          },
          arrows: [
            ['d2', 'a5'],
            ['e4', 'c5'],
          ],
          wrong: [
            {
              san: 'Bd3',
              text: {
                en: 'Too gentle: the knight takes your bishop on d2, and the gun is gone. The knight on e4 had to be taken at once.',
                ru: 'Слишком мягко: конь возьмёт слона d2, и стрелять больше нечем. Коня e4 надо было брать сразу.',
                kk: 'Тым жұмсақ: ат d2 пілін алады, енді ататын ештеңе қалмайды. e4 шаршысындағы атты бірден алу керек еді.',
              },
            },
          ],
        },
        {
          san: 'Qb6',
          text: {
            en: 'The queen escapes and leaves threats behind: the bishop on f5 attacks your knight, she herself b2 and d4. You are a knight up, so choose safety.',
            ru: 'Ферзь ушёл и оставил угрозы: слон f5 бьёт коня, а сам он — b2 и d4. У вас лишний конь, так что выбирайте надёжность.',
            kk: 'Уәзір құтылып, қауіп қалдырды: f5 пілі атты, өзі b2 мен d4 сарбаздарын көздейді. Сізде артық ат бар, сондықтан сенімді жолды таңдаңыз.',
          },
          arrows: [
            ['b6', 'b2'],
            ['b6', 'd4'],
            ['f5', 'e4'],
          ],
        },
        {
          san: 'Bd3',
          lead: {
            en: 'Your knight is attacked. Protect it with a move that also gets you closer to castling.',
            ru: 'На коня напали. Защитите его ходом, который приблизит и рокировку.',
            kk: 'Атыңыз шабуыл астында. Оны рокировкаға да жақындататын жүріспен қорғаңыз.',
          },
          text: {
            en: 'The bishop protects the knight, and you castle next. If the queen spends her time on b2, your rook comes to b1 and she is chased again.',
            ru: 'Слон защитил коня, а следом рокировка. Если ферзь потратит время на b2, ладья выйдет на b1, и его погонят снова.',
            kk: 'Піл атты қорғады, одан кейін рокировка. Уәзір b2 сарбазына уақыт жұмсаса, тура b1 шаршысына шығып, оны қайта қуады.',
          },
          arrows: [
            ['d3', 'e4'],
            ['e1', 'g1'],
          ],
          also: [
            {
              san: 'Nc3',
              text: {
                en: 'The knight steps home and nothing is lost. The bishop’s move brings out one more piece at the same time.',
                ru: 'Конь уходит домой, и всё цело. Но ход слоном ещё и выводит новую фигуру.',
                kk: 'Ат үйіне қайтады, бәрі аман. Бірақ пілмен жүрсеңіз, тағы бір тас ойынға шығады.',
              },
            },
          ],
          wrong: [
            {
              san: 'Neg5',
              text: {
                en: 'The knight gets lost on the king’s side: h6 sends it to h3, and g5 follows. Keep your pieces near the centre.',
                ru: 'Конь заблудится на королевском фланге: h6 прогонит его на h3, а следом пойдёт g5. Держите фигуры ближе к центру.',
                kk: 'Ат патша қанатында адасады: h6 оны h3 шаршысына қуады, соңынан g5 келеді. Тастарды орталыққа жақын ұстаңыз.',
              },
            },
          ],
        },
      ],
      end: {
        text: {
          en: 'You are a knight up for a pawn, and the black king has not castled. Castle, protect d4 with the bishop from e3, and put the rooks on c1 and e1. Exchange the bishop on f5 when you can. Do not worry about b2: a queen that eats there is far from her king.',
          ru: 'У вас лишний конь за пешку, а чёрный король ещё не рокировался. Рокируйтесь, прикройте d4 слоном с e3, ладьи ставьте на c1 и e1. При случае разменяйте слона f5. О пешке b2 не горюйте: пока ферзь ею занят, он далеко от своего короля.',
          kk: 'Сізде бір сарбаз үшін артық ат бар, ал қара патша әлі рокировка жасаған жоқ. Рокировка жасап, d4 сарбазын e3 шаршысынан пілмен қорғаңыз, тураларды c1 мен e1 шаршыларына қойыңыз. Реті келсе, f5 пілін айырбастаңыз. b2 үшін уайымдамаңыз: уәзір соны алып жатқанда өз патшасынан алыс жүреді.',
        },
        arrows: [
          ['e1', 'g1'],
          ['d2', 'e3'],
          ['a1', 'c1'],
          ['d3', 'f5'],
        ],
      },
    },
    {
      id: 'copycat',
      kind: 'line',
      title: {
        en: 'When Black copies you: 1…c5',
        ru: 'Когда чёрные повторяют ходы: 1…c5',
        kk: 'Қаралар жүрісіңізді қайталаса: 1…c5',
      },
      about: {
        en: 'Black mirrors every move: pawn, knight, bishop, castling. It is a sound way to play, and it can drive you mad. The cure is simple: you are always one move ahead, so be the first to open the centre.',
        ru: 'Чёрные повторяют за вами всё: пешку, коня, слона, рокировку. Играть так можно, а терпение ваше испытают. Лекарство простое: вы всегда на ход впереди, поэтому вскрывайте центр первым.',
        kk: 'Қаралар бәрін қайталайды: сарбаз, ат, піл, рокировка. Олай ойнауға болады, бірақ шыдамыңызды сынайды. Емі қарапайым: сіз әрдайым бір жүріс алдасыз, сондықтан орталықты бірінші болып ашыңыз.',
      },
      from: { line: 'main', move: '1. c4' },
      moves: [
        {
          san: 'c5',
          text: {
            en: 'The mirror begins. Black guards d4 as you guard d5, so for the moment neither side gets a pawn into the centre.',
            ru: 'Зеркало началось. Чёрные держат d4, как вы держите d5, и пока никто не может поставить пешку в центр.',
            kk: 'Айна басталды. Сіз d5 шаршысын бақыласаңыз, қаралар d4 шаршысын ұстап тұр, сондықтан әзірге ешкім орталыққа сарбаз қоя алмайды.',
          },
          arrows: [['c5', 'd4']],
        },
        {
          san: 'Nc3',
          lead: {
            en: 'Black guards d4, you guard d5. Make your grip on your square firmer.',
            ru: 'Чёрные держат d4, вы — d5. Возьмитесь за своё поле покрепче.',
            kk: 'Қаралар d4 шаршысын, сіз d5 шаршысын ұстап тұрсыз. Өз шаршыңызды мықтырақ ұстаңыз.',
          },
          text: {
            en: 'You add weight to d5. If Black wanted to break the mirror with d5 now, you would take and gain time on the queen.',
            ru: 'Вы добавляете веса на d5. Если чёрные захотят сломать зеркало ходом d5, вы возьмёте и выиграете время на ферзе.',
            kk: 'd5 шаршысына күш қосасыз. Қаралар айнаны d5 жүрісімен бұзғысы келсе, сіз алып, уәзірді қуып, уақыт ұтасыз.',
          },
          arrows: [
            ['c3', 'd5'],
            ['c3', 'b5'],
          ],
          also: [
            {
              san: 'Nf3',
              text: {
                en: 'Good, with d4 in mind straight away. Our order starts with the other knight, as against every reply to the first move.',
                ru: 'Хорошо, и сразу с мыслью о d4. А у нас, что бы ни ответили чёрные, чаще начинает другой конь.',
                kk: 'Жақсы, d4 жүрісін бірден ойлайды. Ал бізде қаралар не деп жауап берсе де, көбіне екінші ат бастайды.',
              },
            },
          ],
        },
        {
          san: 'Nc6',
          text: {
            en: 'The mirror goes on. It is worth asking who gains from it: whoever does something useful first, and that is you.',
            ru: 'Зеркало продолжается. Кому это выгодно? Тому, кто первым сделает что-то полезное, то есть вам.',
            kk: 'Айна жалғасып жатыр. Бұл кімге тиімді? Пайдалы істі бірінші жасаған жаққа, яғни сізге.',
          },
          arrows: [['c6', 'd4']],
        },
        {
          san: 'g3',
          lead: {
            en: 'Nothing in the centre can move yet. Prepare the long diagonal for your bishop.',
            ru: 'В центре пока ничего не сдвинуть. Приготовьте слону длинную диагональ.',
            kk: 'Орталықта әзірге ештеңе жылжымайды. Пілге ұзын диагональды дайындаңыз.',
          },
          text: {
            en: 'Your bishop heads for the diagonal on which the black knight stands. If Black copies this too, both bishops will look at each other’s wing.',
            ru: 'Слон собирается на диагональ, где стоит чёрный конь. Скопируют и это — оба слона будут смотреть на чужой ферзевый фланг.',
            kk: 'Піл қара ат тұрған диагональға шықпақ. Мұны да қайталаса, екі піл де бөтен уәзір қанатына қарайды.',
          },
          arrows: [
            ['f1', 'g2'],
            ['g2', 'c6'],
          ],
          also: [
            {
              san: 'Nf3',
              text: {
                en: 'Just as good, with d4 as the next idea. In our set-up the bishop gets its diagonal first.',
                ru: 'Так же хорошо, следующая мысль — d4. В нашей расстановке сначала получает диагональ слон.',
                kk: 'Дәл сондай жақсы, келесі ой — d4. Біздің орналасуда алдымен піл диагоналін алады.',
              },
            },
          ],
        },
        {
          san: 'g6',
          text: {
            en: 'Black prepares the same bishop on the other side of the mirror. From g7 it will help to hold d4.',
            ru: 'Чёрные готовят такого же слона по ту сторону зеркала. С g7 он поможет держать d4.',
            kk: 'Қаралар айнаның ар жағында сондай піл дайындайды. g7 шаршысынан ол d4 шаршысын ұстауға көмектеседі.',
          },
          arrows: [
            ['f8', 'g7'],
            ['g7', 'd4'],
          ],
        },
        {
          san: 'Bg2',
          lead: {
            en: 'Take up the diagonal before you decide anything in the centre.',
            ru: 'Прежде чем решать что-то в центре, займите диагональ.',
            kk: 'Орталықта бірдеңе шешпес бұрын диагональды алыңыз.',
          },
          text: {
            en: 'The bishop sees c6 and b7 behind it, and in the corner stands a rook. If knight and b-pawn ever leave, the bishop looks straight at that rook.',
            ru: 'Слон видит c6, за ним b7, а в самом углу — ладью. Стоит коню и пешке b уйти, и слон смотрит прямо на неё.',
            kk: 'Піл c6 шаршысын, артындағы b7 сарбазын, ал бұрышта тураны көреді. Ат пен b сарбазы кетсе, піл бірден сол тураға қарайды.',
          },
          arrows: [
            ['g2', 'c6'],
            ['g2', 'd5'],
          ],
          also: [
            {
              san: 'Nf3',
              text: {
                en: 'The move order hardly matters here. You need both moves before castling.',
                ru: 'Порядок здесь почти не важен: до рокировки понадобятся оба хода.',
                kk: 'Мұнда реті маңызды емес: рокировкаға дейін екі жүріс те керек.',
              },
            },
          ],
        },
        {
          san: 'Bg7',
          text: {
            en: 'Four moves, four copies. The bishop now looks at c3 and at d4: this is the square where you will break the mirror.',
            ru: 'Четыре хода, четыре копии. Слон смотрит на c3 и d4, и как раз на d4 вы скоро разобьёте зеркало.',
            kk: 'Төрт жүріс, төрт көшірме. Піл c3 пен d4 шаршыларына қарап тұр, айнаны дәл d4 шаршысында сындырасыз.',
          },
          arrows: [
            ['g7', 'c3'],
            ['g7', 'd4'],
          ],
        },
        {
          san: 'Nf3',
          lead: {
            en: 'You want to open the game on d4. Bring out the piece that helps there and frees the king’s way.',
            ru: 'Вы хотите вскрыть игру на d4. Выведите фигуру, которая поможет там и освободит дорогу королю.',
            kk: 'Ойынды d4 шаршысында ашқыңыз келеді. Сонда көмектесіп, патшаға жол босататын тасты шығарыңыз.',
          },
          text: {
            en: 'You collect helpers for d4 and make ready to castle. The rule against a copycat: develop first, strike when your king is safe and the other one is not a move further.',
            ru: 'Вы собираете силы для d4 и готовите рокировку. Против подражателя правило такое: сначала развитие, удар — когда ваш король уже в безопасности.',
            kk: 'd4 жүрісіне күш жинап, рокировкаға дайындаласыз. Қайталаушыға қарсы ереже: алдымен тастарды өрістету, ал соққы — патшаңыз қауіпсіз болғанда.',
          },
          arrows: [
            ['f3', 'd4'],
            ['e1', 'g1'],
          ],
          also: [
            {
              san: 'e3',
              text: {
                en: 'Another good way to prepare d4: the knight then goes to e2. It takes a move longer to open the game.',
                ru: 'Тоже хорошая подготовка d4, конь тогда пойдёт на e2. Только игра вскроется на ход позже.',
                kk: 'd4 жүрісін дайындаудың тағы бір жақсы жолы, онда ат e2 шаршысына барады. Тек ойын бір жүріс кеш ашылады.',
              },
            },
            {
              san: 'a3',
              text: {
                en: 'It prepares b4 and avoids copying for a while. The plan on the wing is slower than the one in the centre.',
                ru: 'Готовит b4 и ненадолго сбивает подражателя. Но план на фланге медленнее, чем в центре.',
                kk: 'b4 жүрісін дайындап, қайталаушыны сәл шатастырады. Бірақ қанаттағы жоспар орталықтағыдан баяу.',
              },
            },
          ],
          wrong: [
            {
              san: 'Bxc6',
              text: {
                en: 'You double Black’s pawns and pay with your best piece: the light squares around your king have no guard any more.',
                ru: 'Вы сдвоили чёрным пешки, но отдали лучшую фигуру: белые поля вокруг вашего короля больше никто не стережёт.',
                kk: 'Қара сарбаздарды қосарладыңыз, бірақ ең жақсы тасыңызды бердіңіз: патшаңыздың айналасындағы ақ шаршыларды енді ешкім күзетпейді.',
              },
            },
          ],
        },
        {
          san: 'Nf6',
          text: {
            en: 'Black prepares d5, and then it would be Black who opens the centre. You are still first in the queue.',
            ru: 'Чёрные готовят d5, и тогда центр вскрыли бы они. Но очередь пока ваша.',
            kk: 'Қаралар d5 жүрісін дайындап жатыр, сонда орталықты олар ашар еді. Бірақ кезек әзірге сіздікі.',
          },
          arrows: [
            ['f6', 'd5'],
            ['f6', 'e4'],
          ],
        },
        {
          san: 'O-O',
          lead: {
            en: 'Use your extra tempo for the thing you need before the centre opens.',
            ru: 'Потратьте лишний ход на то, что нужно сделать до вскрытия центра.',
            kk: 'Бір жүріс алда болғаныңызды орталық ашылғанша жасалуы керек іске жұмсаңыз.',
          },
          text: {
            en: 'Your king is safe one move before Black’s: this small lead is what the next move lives on. The rook also gets nearer to the d-file.',
            ru: 'Ваш король в безопасности на ход раньше чёрного: на этом маленьком перевесе и держится следующий ход. А ладья стала ближе к вертикали d.',
            kk: 'Патшаңыз қара патшадан бір жүріс бұрын қауіпсіз: келесі жүріс осы шағын артықшылыққа сүйенеді. Тура да d тік жолына жақындады.',
          },
          arrows: [['f1', 'd1']],
          squares: ['g1'],
          also: [
            {
              san: 'd4',
              text: {
                en: 'Possible already, and it gives the same kind of game. With the king castled no exchange on d4 can come with check.',
                ru: 'Уже можно, и игра получится такая же. Но после рокировки ни один размен на d4 не заденет вашего короля.',
                kk: 'Қазірдің өзінде болады, ойын да сондай шығады. Бірақ рокировкадан кейін d4 шаршысындағы бірде-бір айырбас патшаңызға тимейді.',
              },
            },
          ],
        },
        {
          san: 'O-O',
          text: {
            en: 'The last copy. If you make a waiting move now, Black plays d5 and the roles are changed.',
            ru: 'Последняя копия. Сделаете сейчас выжидательный ход — чёрные сыграют d5, и роли поменяются.',
            kk: 'Соңғы көшірме. Қазір күту жүрісін жасасаңыз, қаралар d5 жүріп, рөлдер ауысады.',
          },
          arrows: [['d7', 'd5']],
        },
        {
          san: 'd4',
          lead: {
            en: 'All moves so far were copied. Make the one that Black cannot copy, because the pawns meet.',
            ru: 'До сих пор всё копировали. Сделайте ход, который повторить уже нельзя: пешки встретятся.',
            kk: 'Осыған дейін бәрі қайталанды. Енді қайталауға болмайтын жүріс жасаңыз: сарбаздар түйісетін болсын.',
          },
          text: {
            en: 'You break the mirror. The pawn offers itself for the one on c5; when it is exchanged, your pieces stand in the centre and you have more room, because c4 still holds d5.',
            ru: 'Вы разбиваете зеркало. Пешка предлагает себя за пешку c5. После размена ваши фигуры встанут в центре, а места у вас больше: пешка c4 по-прежнему держит d5.',
            kk: 'Айнаны сындырасыз. Сарбаз c5 сарбазына айырбасты ұсынады. Содан кейін тастарыңыз орталыққа тұрады, орныңыз да кеңірек: c4 сарбазы d5 шаршысын бұрынғыдай ұстап тұр.',
          },
          arrows: [
            ['d4', 'c5'],
            ['f3', 'd4'],
          ],
          wrong: [
            {
              san: 'e4',
              text: {
                en: 'It holds d5 but gives d4 away for good and shuts in your bishop on g2. Black’s knight will settle on d4.',
                ru: 'Держит d5, но навсегда отдаёт d4 и запирает слона g2. На d4 поселится чёрный конь.',
                kk: 'd5 шаршысын ұстайды, бірақ d4 шаршысын біржола беріп, g2 пілін қамайды. Қара ат d4 шаршысына орнығады.',
              },
            },
            {
              san: 'a3',
              text: {
                en: 'The wrong moment to wait: Black opens the centre with d5, and now it is you who runs one move behind.',
                ru: 'Ждать сейчас не время: чёрные вскроют центр ходом d5, и на ход позади окажетесь уже вы.',
                kk: 'Күтетін сәт емес: қаралар d5 жүрісімен орталықты ашады, енді бір жүріс артта қалатын — сіз.',
              },
            },
          ],
        },
        {
          san: 'cxd4',
          text: {
            en: 'Black takes and gives up the grip on d4. A pawn from the side for a pawn from the centre: this time the bargain is Black’s, but the space is yours.',
            ru: 'Чёрные взяли и отпустили d4. Боковая пешка за центральную: на этот раз сделка их, зато простор ваш.',
            kk: 'Қаралар алып, d4 шаршысын босатты. Орталық сарбаз үшін бүйірдегі: бұл жолы сауда солардың пайдасына, есесіне кең орын сізде.',
          },
          arrows: [['d4', 'c3']],
        },
        {
          san: 'Nxd4',
          lead: {
            en: 'Take back with the piece whose departure wakes up your bishop.',
            ru: 'Возьмите назад той фигурой, чей уход разбудит слона.',
            kk: 'Кеткенде пілді оятатын таспен қайтарып алыңыз.',
          },
          text: {
            en: 'The knight stands in the centre and opens your bishop: two pieces now look at c6. If Black does not exchange, you can do it yourself on c6 and leave a weak pawn there.',
            ru: 'Конь встал в центре и открыл слона: теперь на c6 смотрят двое. Если чёрные не разменяются, вы можете взять на c6 сами, и там останется слабая пешка.',
            kk: 'Ат орталыққа тұрып, пілге жол ашты: енді c6 шаршысындағы атқа екеу қарап тұр. Қаралар айырбастамаса, c6 шаршысында өзіңіз ала аласыз, сонда ол жерде әлсіз сарбаз қалады.',
          },
          arrows: [
            ['d4', 'c6'],
            ['g2', 'c6'],
          ],
        },
        {
          san: 'Nxd4',
          text: {
            en: 'A fair exchange that frees Black a little. It brings your queen to the centre, and there the bishop on g7 is waiting for a chance.',
            ru: 'Честный размен, чёрным становится легче. Но в центр выйдет ваш ферзь, а его там подстерегает слон g7.',
            kk: 'Әділ айырбас, қараларға сәл жеңілдеді. Бірақ орталыққа уәзіріңіз шығады, ал оны сол жерде g7 пілі аңдып тұр.',
          },
          arrows: [['d4', 'e2']],
        },
        {
          san: 'Qxd4',
          lead: {
            en: 'There is only one way to get the piece back. Look at the diagonal of the bishop on g7 while you do it.',
            ru: 'Вернуть фигуру можно только одним способом. Но взгляните при этом на диагональ слона g7.',
            kk: 'Тасты қайтарудың жолы біреу-ақ. Бірақ сол кезде g7 пілінің диагоналіне қараңыз.',
          },
          text: {
            en: 'The queen stands well for one moment: nothing can hit her at once. Your bishop on g2 is alone on its diagonal now and ties Black’s bishop on c8 to b7.',
            ru: 'На минуту ферзь стоит отлично: сразу его не достать. А слон g2 остался на диагонали один и приковал слона c8 к пешке b7.',
            kk: 'Бір сәтке уәзір жақсы тұр: оған бірден ешкім жете алмайды. Ал g2 пілі диагональда жалғыз қалып, c8 пілін b7 сарбазына байлап қойды.',
          },
          arrows: [
            ['d4', 'a7'],
            ['g2', 'b7'],
          ],
        },
        {
          san: 'd6',
          text: {
            en: 'A useful move with a hidden point: the knight on f6 may now jump away, and the bishop on g7 will look at your queen.',
            ru: 'Полезный ход с подтекстом: конь f6 готов отпрыгнуть, и тогда слон g7 посмотрит на вашего ферзя.',
            kk: 'Астарлы пайдалы жүріс: f6 шаршысындағы ат кез келген сәтте кетеді, сонда g7 пілі уәзіріңізге қарайды.',
          },
          arrows: [
            ['g7', 'd4'],
            ['c8', 'e6'],
          ],
        },
        {
          san: 'Qd3',
          lead: {
            en: 'Two of Black’s pieces stand on one line with your queen. Take her out of the line and guard a pawn.',
            ru: 'Две чёрные фигуры стоят на одной линии с вашим ферзём. Уведите его и заодно защитите пешку.',
            kk: 'Қаралардың екі тасы уәзіріңізбен бір сызықта тұр. Оны алып кетіп, бір сарбазды да қорғаңыз.',
          },
          text: {
            en: 'The queen leaves the dangerous diagonal before anything happens and protects c4. If she stayed, every jump of the knight on f6 would come with an attack on her.',
            ru: 'Ферзь заранее уходит с опасной диагонали и защищает c4. Останется он — и любой прыжок коня f6 будет с нападением на него.',
            kk: 'Уәзір қауіпті диагональдан алдын ала кетіп, c4 сарбазын қорғайды. Орнында қалса, f6 шаршысындағы аттың әр секірісі оған шабуылмен болар еді.',
          },
          arrows: [
            ['d3', 'c4'],
            ['g2', 'b7'],
          ],
          also: [
            {
              san: 'Qe3',
              text: {
                en: 'Another safe square, and it holds e7 in view. From the square in this line the queen also looks after c4.',
                ru: 'Тоже надёжное поле, и пешка e7 на виду. А с поля из этого варианта ферзь ещё и защищает c4.',
                kk: 'Бұл да сенімді шаршы, e7 сарбазы көз алдында. Ал бұл нұсқадағы шаршыдан уәзір c4 сарбазын да қорғайды.',
              },
            },
          ],
          wrong: [
            {
              san: 'Bxb7',
              text: {
                en: 'The bishop on c8 takes back, and the piece is gone. b7 is a target, but not while that bishop is at home.',
                ru: 'Слон c8 возьмёт назад, и фигура пропала. b7 — ваша мишень, но не пока этот слон дома.',
                kk: 'c8 пілі қайтарып алады, тасыңыз жоғалады. b7 — нысана, бірақ ол піл үйінде тұрғанда емес.',
              },
            },
          ],
        },
      ],
      end: {
        text: {
          en: 'You have more room, and b7 needs a guard all the time. Play b3 so that c4 is firm, put the rooks on c1 and d1, and place a knight on d5 when it cannot be exchanged easily. If the bishop leaves c8, look at b7 at once: that pawn is often the prize.',
          ru: 'У вас больше места, а пешку b7 чёрным приходится стеречь всё время. Укрепите c4 ходом b3, ладьи ставьте на c1 и d1, а коня — на d5, когда его трудно разменять. Уйдёт слон с c8 — сразу смотрите на b7: часто она и есть награда.',
          kk: 'Орныңыз кеңірек, ал b7 сарбазын қаралар үнемі күзетуі керек. b3 жүрісімен c4 сарбазын нығайтып, тураларды c1 мен d1 шаршыларына, атты айырбастау қиын кезде d5 шаршысына қойыңыз. Піл c8 шаршысынан кетсе, бірден b7 сарбазына қараңыз: көбіне олжа сол болады.',
        },
        arrows: [
          ['b2', 'b3'],
          ['c3', 'd5'],
          ['f1', 'd1'],
          ['g2', 'b7'],
        ],
      },
    },
  ],
};
