import type { Opening } from '../schema';

// The Advance Variation (3. e5) for White, against the Caro-Kann.
//
// Its lines: the hunt for the bishop on f5 with 4. h4, first against the right answer 4... h5, then
// the two that lose, 4... e6 (the bishop is caught) and 4... h6 (the pawn on e6 and mate on g6);
// 3... c5, where White takes and puts a knight on d4; and 3... e6, a French with a move more.
export const opening: Opening = {
  id: 'caro-kann-advance',
  idea: [
    {
      text: {
        en: 'As in the French, your pawn takes f6 from the knight. But here the bishop from c8 can come out to f5 before Black plays e6: that is why people choose the Caro-Kann.',
        ru: 'Как и во французской, пешка отнимает у коня f6. Но здесь слон c8 успевает выйти на f5 раньше, чем чёрные сыграют e6: ради этого и выбирают Каро — Канн.',
        kk: 'Француз қорғанысындағыдай, сарбаз аттан f6 шаршысын тартып алады. Бірақ мұнда c8 пілі e6 ойналғанша f5 шаршысына шығып үлгереді: Каро — Канн қорғанысын сол үшін таңдайды.',
      },
      arrows: [
        ['c8', 'f5'],
        ['e5', 'f6'],
      ],
      squares: ['f5', 'f6'],
    },
    {
      text: {
        en: 'So make that bishop your target. Two pawns can chase it, h4 and g4. If Black does not find it a way back in time, it is caught.',
        ru: 'Вот этот слон и есть ваша мишень. Гонят его две пешки, h4 и g4. Не позаботятся чёрные вовремя о дороге назад — и он пойман.',
        kk: 'Сондықтан нысанаңыз — осы піл. Оны h4 пен g4 сарбаздары қуады. Қаралар қайтар жолын дер кезінде дайындамаса, піл ұсталады.',
      },
      arrows: [
        ['h2', 'h4'],
        ['g2', 'g4'],
        ['g4', 'f5'],
      ],
      squares: ['f5'],
    },
    {
      text: {
        en: 'Black will want to play c5 sooner or later. The pawn needs two moves for it, c6 and c5, while in the French it needs one. That move is yours.',
        ru: 'Рано или поздно чёрные захотят сыграть c5. Пешке на это нужно два хода, c6 и c5, а во французской хватает одного. Этот лишний ход — ваш.',
        kk: 'Ерте ме, кеш пе, қаралар c5 ойнағысы келеді. Сарбазға ол үшін екі жүріс керек: c6 және c5, ал Француз қорғанысында біреуі жетеді. Сол артық жүріс сіздікі.',
      },
      arrows: [
        ['c6', 'c5'],
        ['d4', 'c5'],
      ],
      squares: ['c5'],
    },
    {
      at: {
        line: 'main',
        move: '6. Qxd3',
      },
      text: {
        en: 'When Black has stopped your g-pawn with h5, look at g5. No black h-pawn can drive a piece from there any more: it is a home for your bishop or knight.',
        ru: 'Когда чёрные остановили вашу пешку g ходом h5, посмотрите на g5. Пешка h фигуру оттуда больше не прогонит: это дом для слона или коня.',
        kk: 'Қаралар g сарбазыңызды h5 жүрісімен тоқтатқанда g5 шаршысына қараңыз. h сарбазы ол жерден тасты енді қуа алмайды: бұл — піліңіздің не атыңыздың үйі.',
      },
      arrows: [
        ['c1', 'g5'],
        ['g1', 'f3'],
        ['f3', 'g5'],
      ],
      squares: ['g5'],
    },
  ],
  plans: {
    white: {
      at: {
        line: 'main',
        move: '10. O-O',
      },
      text: {
        en: 'Black is solid but short of room. Open a file where you are stronger: c4, then a rook to c1. The knight can go to b3 and on to c5. The bishop on g5 stays as long as it annoys the knight on e7. Do not count on a quick mate here; you squeeze.',
        ru: 'Чёрные стоят крепко, но им тесно. Вскройте линию там, где вы сильнее: c4, потом ладью на c1. Конь пойдёт на b3 и дальше на c5. Слон g5 стоит, пока мешает коню e7. Быстрого мата тут не ждите: здесь теснят понемногу.',
        kk: 'Қаралар мықты тұр, бірақ оларға орын тар. Өзіңіз күшті жерде жол ашыңыз: c4, кейін тура c1 шаршысына барады. Ат b3, одан c5 шаршысына жүреді. g5 пілі e7 шаршысындағы атқа кедергі болғанша тұра берсін. Мұнда тез мат күтпеңіз: біртіндеп қысасыз.',
      },
      arrows: [
        ['c2', 'c4'],
        ['c4', 'd5'],
        ['a1', 'c1'],
        ['d2', 'b3'],
      ],
      squares: ['g5'],
    },
    black: {
      at: {
        line: 'main',
        move: '10. O-O',
      },
      text: {
        en: 'Black wants air. The usual way is c5 against d4, and the knight goes to f5, from where it also looks at your pawn on h4. The queen on b6 watches d4 and b2 and may offer an exchange from a6.',
        ru: 'Чёрным нужен воздух. Обычный способ — ход c5 против d4, а конь идёт на f5, откуда смотрит ещё и на пешку h4. Ферзь с b6 следит за d4 и b2 и может предложить размен с a6.',
        kk: 'Қараларға ауа керек. Әдеттегі жолы — d4 сарбазына қарсы c5 жүрісі, ал ат f5 шаршысына барып, h4 сарбазыңызға да қарайды. b6 шаршысындағы уәзір d4 пен b2 сарбаздарын бақылайды, a6 шаршысынан айырбас ұсынуы мүмкін.',
      },
      arrows: [
        ['c6', 'c5'],
        ['e7', 'f5'],
        ['a7', 'a5'],
      ],
      squares: ['d4'],
    },
  },
  lines: [
    {
      id: 'main',
      kind: 'main',
      title: {
        en: 'The bishop gets a way back: 4…h5',
        ru: 'Слон обеспечил себе отход: 4…h5',
        kk: 'Піл қайтар жолын тапты: 4…h5',
      },
      about: {
        en: 'Black brings the bishop out and knows how to look after it: the pawn on h5 stops g4. Then you do not chase it any longer, you exchange it. Without this bishop the black position has lost its best piece, and you have g5 for your own.',
        ru: 'Чёрные выводят слона и знают, как о нём позаботиться: пешка h5 не пускает g4. Тогда вы его больше не гоняете, а меняете. Без этого слона у чёрных нет лучшей фигуры, а у ваших появилось поле g5.',
        kk: 'Қаралар пілін шығарады, оны қалай сақтауды да біледі: h5 сарбазы g4 жүрісіне жол бермейді. Онда пілді енді қуаламайсыз, айырбастайсыз. Бұл пілсіз қаралар ең жақсы тасынан айырылады, ал тастарыңызға g5 шаршысы тиеді.',
      },
      moves: [
        {
          san: 'e4',
          lead: {
            en: 'Choose the pawn that lets a bishop out and is ready to run one square further.',
            ru: 'Выберите пешку, которая выпустит слона и сможет потом шагнуть ещё на поле.',
            kk: 'Пілге жол ашатын және кейін тағы бір шаршыға жүре алатын сарбазды таңдаңыз.',
          },
          text: {
            en: 'The bishop can now reach d3, and that square will matter: in this opening bishops meet there. The pawn itself goes on to e5 in two moves.',
            ru: 'Слону открылась дорога на d3, и это поле ещё пригодится: в этом дебюте слоны встречаются именно там. А сама пешка через два хода пойдёт на e5.',
            kk: 'Пілге d3 шаршысына жол ашылды, бұл шаршы керек болады: осы дебютте пілдер дәл сонда кездеседі. Ал сарбаздың өзі екі жүрістен кейін e5 шаршысына барады.',
          },
          arrows: [
            ['e4', 'e5'],
            ['f1', 'd3'],
          ],
        },
        {
          san: 'c6',
          text: {
            en: 'The Caro-Kann. Black prepares d5 like in the French, but with another pawn, and so the bishop on c8 keeps its diagonal open.',
            ru: 'Защита Каро — Канн. Чёрные готовят d5, как во французской, но другой пешкой, и потому диагональ слона c8 остаётся открытой.',
            kk: 'Каро — Канн қорғанысы. Қаралар Француз қорғанысындағыдай d5 жүрісін дайындайды, бірақ басқа сарбазбен, сондықтан c8 пілінің диагоналі ашық қалады.',
          },
          arrows: [
            ['d7', 'd5'],
            ['c6', 'd5'],
          ],
          squares: ['c8'],
        },
        {
          san: 'd4',
          lead: {
            en: 'Black has not touched the centre yet. Take all of it.',
            ru: 'Чёрные ещё не тронули центр. Займите его целиком.',
            kk: 'Қаралар орталыққа әлі тимеді. Оны түгел алыңыз.',
          },
          text: {
            en: 'Both centre pawns stand side by side, and the bishop on c1 can see g5, where it will go in the main line. Nothing is attacked yet.',
            ru: 'Обе центральные пешки стоят рядом, а слон c1 видит g5 — туда он и пойдёт в главном варианте. Пока ни на что не нападают.',
            kk: 'Орталықтағы екі сарбаз қатар тұр, c1 пілі g5 шаршысын көреді: негізгі нұсқада ол сонда барады. Әзірге ештеңе шабуыл астында емес.',
          },
          arrows: [['c1', 'g5']],
          squares: ['d4', 'e4'],
          also: [
            {
              san: 'Nf3',
              text: {
                en: 'Also played, together with Nc3. But against this set-up you want to push to e5, and for that the pawn on d4 is needed.',
                ru: 'Тоже играют, вместе с Кc3. Но в этом плане вы хотите сыграть e5, а для этого нужна пешка на соседней вертикали.',
                kk: 'Кc3 жүрісімен бірге бұл да ойналады. Бірақ бұл жоспарда e5 ойнағыңыз келеді, ол үшін көрші тік жолдағы сарбаз керек.',
              },
            },
          ],
          wrong: [
            {
              san: 'Bc4',
              text: {
                en: 'The bishop aims at f7 in vain: d5 comes with an attack on it, backed by the pawn on c6. You lose the move again.',
                ru: 'Слон целится в f7 напрасно: последует d5 с нападением на него, а эту пешку держит c6. Ход потерян.',
                kk: 'Піл f7 сарбазын бекер көздейді: d5 жүрісі оған шабуыл жасайды, ал ол сарбазды c6 ұстап тұр. Бір жүріс жоғалды.',
              },
            },
          ],
        },
        {
          san: 'd5',
          text: {
            en: 'Black attacks e4 and can take back on d5 with a pawn. The bishop from c8 is waiting for its turn: it wants to get out before e6.',
            ru: 'Чёрные напали на e4, а на d5 у них возьмёт пешка. Слон c8 ждёт своей очереди: ему надо выйти раньше, чем сыграют e6.',
            kk: 'Қаралар e4 сарбазына шабуыл жасады, d5 шаршысында сарбазбен қайтарып алады. c8 пілі кезегін күтіп тұр: ол e6 ойналғанша шығуы керек.',
          },
          arrows: [['d5', 'e4']],
          squares: ['e4'],
        },
        {
          san: 'e5',
          lead: {
            en: 'Walk past the attacker and take room.',
            ru: 'Пройдите мимо нападающей пешки и займите место.',
            kk: 'Шабуылдаған сарбаздың жанынан өтіп, орын алыңыз.',
          },
          text: {
            en: 'The knight on g8 has lost its best square, and the king who will castle there loses his guard. The game gets closed, which gives you time for a hunt.',
            ru: 'Конь g8 лишился лучшего поля, а король, который там рокируется, — своего сторожа. Центр закрывается, и у вас появляется время на охоту.',
            kk: 'g8 шаршысындағы ат ең жақсы орнынан айырылды, ал сол жақта рокировка жасайтын патша — күзетшісінен. Орталық жабылды, енді сізде аңшылыққа уақыт бар.',
          },
          arrows: [
            ['e5', 'f6'],
            ['e5', 'd6'],
          ],
          squares: ['f6'],
          also: [
            {
              san: 'Nc3',
              text: {
                en: 'The older main road: Black takes on e4 and brings the bishop to f5 with an attack on your knight. Good, but that is another opening to learn.',
                ru: 'Старая главная дорога: чёрные берут на e4 и выводят слона на f5 с нападением на коня. Хорошо, но учить придётся другое.',
                kk: 'Ескі негізгі жол: қаралар e4 сарбазын алып, пілін f5 шаршысына атқа шабуылмен шығарады. Жақсы, бірақ ол — үйренетін басқа дебют.',
              },
            },
            {
              san: 'exd5',
              text: {
                en: 'Simple, with equal chances. The pawn from c6 takes back, and Black has none of the trouble with space that this line gives.',
                ru: 'Просто, игра равная. На d5 возьмёт пешка c6, и той тесноты, которую чёрные терпят в этом варианте, не будет.',
                kk: 'Қарапайым, мүмкіндік тең. d5 шаршысында c6 сарбазы қайтарып алады, қаралар бұл нұсқадағы тарлықты көрмейді.',
              },
            },
          ],
          wrong: [
            {
              san: 'Bd3',
              text: {
                en: 'It protects the pawn, but Black takes on e4 and the knight comes to f6 with an attack on your bishop: a gift of one move.',
                ru: 'Пешку защищает, но чёрные возьмут на e4, и конь выйдет на f6 с нападением на слона: вы дарите ход.',
                kk: 'Сарбазды қорғайды, бірақ қаралар e4 шаршысында алып, аты f6 шаршысына пілге шабуылмен шығады: бір жүріс сыйлайсыз.',
              },
            },
          ],
        },
        {
          san: 'Bf5',
          text: {
            en: 'The pride of the Caro-Kann: the bishop is out before the pawns close behind it. From f5 it looks at c2. But only one way leads back, and pawns can come at it from h4 and g4.',
            ru: 'Гордость Каро — Канн: слон вышел раньше, чем за ним закрылись пешки. С f5 он смотрит на c2. Но дорога назад одна, а пешки уже могут пойти на него: h4 и g4.',
            kk: 'Каро — Канн қорғанысының мақтанышы: піл артындағы сарбаздар жабылғанша шықты. f5 шаршысынан ол c2 сарбазына қарайды. Бірақ қайтар жолы біреу, ал h4 пен g4 сарбаздары оған қарсы жүре алады.',
          },
          arrows: [
            ['f5', 'c2'],
            ['f5', 'b1'],
          ],
          squares: ['f5'],
        },
        {
          san: 'h4',
          lead: {
            en: 'Do not attack the bishop yet. First take away the square to which it would go back.',
            ru: 'Не нападайте на слона сразу. Сначала подготовьтесь отнять поле, куда он отойдёт.',
            kk: 'Пілге бірден шабуылдамаңыз. Алдымен ол шегінетін шаршыны тартып алуға дайындалыңыз.',
          },
          text: {
            en: 'A strange-looking move with a clear threat: g4, and when the bishop goes to g6, the pawn on h4 steps forward and catches it. Black has to answer at once, and two natural answers fail.',
            ru: 'Ход странный, а угроза ясная: g4, слон отходит на g6, и пешка h шагает вперёд и ловит его. Отвечать чёрным надо сразу, и два естественных ответа не годятся.',
            kk: 'Жүріс оғаш көрінеді, бірақ қаупі айқын: g4, піл g6 шаршысына шегінеді, h сарбазы алға жүріп, оны ұстайды. Қаралар бірден жауап беруі керек, ал екі табиғи жауап жарамайды.',
          },
          arrows: [
            ['g2', 'g4'],
            ['h4', 'h5'],
          ],
          squares: ['g4', 'h5'],
          also: [
            {
              san: 'Nf3',
              text: {
                en: 'Develop, then Be2 and castle. Black gets an easy game, though, with e6 and c5, and nothing happens to the bishop.',
                ru: 'Развитие, Сe2, рокировка. Но у чёрных простая игра с e6 и c5, и слону ничто не грозит.',
                kk: 'Тастарды шығару, Сe2, рокировка. Бірақ қаралар e6 мен c5 арқылы оңай ойнайды, пілге қауіп жоқ.',
              },
            },
            {
              san: 'Nc3',
              text: {
                en: 'A sharp and good alternative: g4 comes next as well. The move with the h-pawn asks its question even earlier.',
                ru: 'Острый и хороший путь: дальше тоже g4. Но ход пешкой h задаёт свой вопрос ещё раньше.',
                kk: 'Өткір әрі жақсы жол: келесіде тағы да g4. Бірақ h сарбазының жүрісі сұрағын одан да ерте қояды.',
              },
            },
          ],
          wrong: [
            {
              san: 'f4',
              text: {
                en: 'It props up a pawn that nobody attacks, and it locks in your own bishop on c1. The one on f5 is left in peace.',
                ru: 'Вы подпираете пешку, на которую никто не нападает, и запираете своего слона c1. А слона f5 оставили в покое.',
                kk: 'Ешкім шабуылдамаған сарбазды қолдап, өзіңіздің c1 піліңізді қамайсыз. Ал f5 піліне тиіспедіңіз.',
              },
            },
          ],
        },
        {
          san: 'h5',
          text: {
            en: 'The right answer: g4 is stopped, and the bishop can go back to g6 and stay there. The price is g5: no pawn from h7 can cover it any more.',
            ru: 'Верный ответ: хода g4 больше нет, а слон может отойти на g6 и там остаться. Цена — поле g5: пешка с h7 его уже не прикроет.',
            kk: 'Дұрыс жауап: g4 жүрісі тоқтады, піл g6 шаршысына шегініп, сонда қала алады. Оның құны — g5 шаршысы: h7 шаршысындағы сарбаз оны енді қорғай алмайды.',
          },
          arrows: [['h5', 'g4']],
          squares: ['g4', 'g5'],
        },
        {
          san: 'Bd3',
          lead: {
            en: 'If you cannot catch the piece, exchange it for a piece of yours.',
            ru: 'Если фигуру не поймать, разменяйте её на свою.',
            kk: 'Тасты ұстай алмасаңыз, оны өзіңіздікіне айырбастаңыз.',
          },
          text: {
            en: 'You offer an exchange of bishops. For Black this is the best piece, the one the whole opening is about; you get your queen to a fine square in return.',
            ru: 'Вы предлагаете размен слонов. У чёрных это лучшая фигура, ради неё и затевался весь дебют, а ваш ферзь взамен выйдет на прекрасное поле.',
            kk: 'Піл айырбасын ұсынасыз. Қаралар үшін бұл — ең жақсы тасы, ал сіз оның орнына уәзіріңізді жақсы шаршыға шығарасыз: айырбас сізге пайдалы.',
          },
          arrows: [['d3', 'f5']],
          squares: ['f5'],
          also: [
            {
              san: 'c4',
              text: {
                en: 'The sharper way, and a strong one: you attack d5 before the bishops are gone. It takes more knowledge, for the centre opens.',
                ru: 'Путь острее, и он тоже сильный: вы нападаете на d5, не меняя слонов. Но знать надо больше, ведь центр вскрывается.',
                kk: 'Өткірірек әрі күшті жол: пілдерді айырбастамай, d5 сарбазына шабуылдайсыз. Бірақ көбірек білу керек: орталық ашылады.',
              },
            },
            {
              san: 'Nf3',
              text: {
                en: 'A useful developing move. The bishop on f5 remains, though, and goes on looking at c2.',
                ru: 'Полезный развивающий ход. Только слон f5 остаётся и по-прежнему смотрит на c2.',
                kk: 'Пайдалы жүріс, тас шығады. Бірақ f5 пілі орнында қалып, c2 сарбазына қарай береді.',
              },
            },
          ],
          wrong: [
            {
              san: 'g4',
              text: {
                en: 'The pawn is simply taken by the one on h5. The hunt is over, and you have paid for it.',
                ru: 'Пешку просто возьмёт соседка с h5. Охота окончена, и платите за неё вы.',
                kk: 'Сарбазды h5 сарбазы жай ғана алады. Аңшылық бітті, шығыны — сізден.',
              },
            },
            {
              san: 'Bg5',
              text: {
                en: 'The square is right, the time is not: from b6 the queen attacks d4 and also b2, which the bishop has just left.',
                ru: 'Поле верное, а время нет: ферзь с b6 нападёт на d4 и заодно на b2, от которой слон только что ушёл.',
                kk: 'Шаршы дұрыс, уақыты ерте: уәзір b6 шаршысынан d4 сарбазына, оған қоса піл жаңа ғана тастап кеткен b2 сарбазына шабуылдайды.',
              },
            },
          ],
        },
        {
          san: 'Bxd3',
          text: {
            en: 'Black accepts. Backing the bishop with g6 or the queen would only have weakened more squares or cost a move.',
            ru: 'Чёрные согласны. Подпирать слона ходом g6 или ферзём — значит ослабить новые поля или потерять ход.',
            kk: 'Қаралар келісті. Пілді g6 жүрісімен немесе уәзірмен қолдау жаңа шаршыларды әлсіретер еді не бір жүріс алар еді.',
          },
          arrows: [['d1', 'd3']],
          squares: ['d3'],
        },
        {
          san: 'Qxd3',
          lead: {
            en: 'Take back with a piece that is glad to come out.',
            ru: 'Возьмите фигурой, которой и самой пора выходить.',
            kk: 'Ойынға шығуы керек болып тұрған таспен қайтарып алыңыз.',
          },
          text: {
            en: 'The queen stands well here, because Black’s light-squared bishop is gone and nothing can chase her. She looks at g6 and, along the rank, at both sides of the board.',
            ru: 'Ферзю здесь хорошо: белопольного слона у чёрных нет, и тревожить его некому. Он смотрит на g6, а по горизонтали — на оба фланга.',
            kk: 'Уәзірге мұнда жақсы: қаралардың ақ шаршылы пілі жоқ, оны мазалайтын ешкім қалмады. Ол g6 шаршысына, ал көлденең жолмен екі қанатқа да қарайды.',
          },
          arrows: [
            ['d3', 'g6'],
            ['d3', 'b5'],
          ],
          squares: ['d3'],
          also: [
            {
              san: 'cxd3',
              text: {
                en: 'a pawn more for the centre and an open c-file. But the queen would still be at home.',
                ru: 'Ещё одна пешка ближе к центру и открытая вертикаль c. Но ферзь остался бы дома.',
                kk: 'Орталыққа тағы бір сарбаз жақындайды, c тік жолы ашылады. Бірақ уәзір үйінде қалар еді.',
              },
            },
          ],
        },
        {
          san: 'e6',
          text: {
            en: 'Now Black may shut the door, for the bishop is no longer behind it. The other one gets out, and d5 is firm.',
            ru: 'Теперь дверь можно и закрыть: слона за ней больше нет. Второй получил дорогу, а пешка d5 стоит твёрдо.',
            kk: 'Енді есікті жабуға болады: артында піл жоқ. Екіншісіне жол ашылды, d5 сарбазы да берік тұр.',
          },
          arrows: [
            ['e6', 'd5'],
            ['f8', 'a3'],
          ],
        },
        {
          san: 'Nf3',
          lead: {
            en: 'Bring out a knight so that it can use the square Black gave away with the h-pawn.',
            ru: 'Выведите коня так, чтобы он мог занять поле, которое чёрные отдали ходом пешки h.',
            kk: 'Қаралар h сарбазының жүрісімен берген шаршыны пайдалана алатындай етіп атты шығарыңыз.',
          },
          text: {
            en: 'The knight guards d4 and e5 and has g5 in view. You also may castle now, and with the queens’ side quiet your king will be safe there.',
            ru: 'Конь защищает d4 и e5 и держит в уме поле g5. И рокироваться уже можно: королю там ничто не грозит, пешка h5 одна в поле не воин.',
            kk: 'Ат d4 пен e5 сарбаздарын қорғап, g5 шаршысын көздеп тұр. Енді рокировка да жасауға болады: ол жерде патшаңызға қауіп жоқ, жалғыз h5 сарбазы ештеңе істей алмайды.',
          },
          arrows: [
            ['f3', 'g5'],
            ['f3', 'd4'],
          ],
          squares: ['g5'],
          also: [
            {
              san: 'Bg5',
              text: {
                en: 'The bishop takes the fine square without delay. In this line the knight guards d4 first, so that a queen on b6 is no trouble.',
                ru: 'Слон занимает хорошее поле без промедления. В этом варианте конь сначала прикрывает d4, чтобы ферзь на b6 не мешал.',
                kk: 'Піл жақсы шаршыны кідірмей алады. Бұл нұсқада ат алдымен d4 сарбазын қорғайды, сонда b6 шаршысындағы уәзір қиындық тудырмайды.',
              },
            },
            {
              san: 'Nc3',
              text: {
                en: 'A fair developing move. Just remember c4: with the knight in front of it, that pawn cannot attack d5.',
                ru: 'Нормальный развивающий ход. Только помните о c4: когда конь стоит перед пешкой, ударить по d5 она не может.',
                kk: 'Жақсы жүріс, тас шығады. Тек c4 жүрісін ұмытпаңыз: алдында ат тұрса, сарбаз d5 сарбазына соға алмайды.',
              },
            },
          ],
        },
        {
          san: 'Ne7',
          text: {
            en: 'The only road for this knight: f6 is closed. It is on its way to f5, where it is hard to chase, for g4 would only lose a pawn.',
            ru: 'Другой дороги у коня нет: f6 закрыто. Он идёт на f5, откуда его трудно прогнать: ход g4 просто отдал бы пешку.',
            kk: 'Бұл аттың басқа жолы жоқ: f6 жабық. Ол f5 шаршысына бара жатыр, ол жерден оны қуу қиын: g4 жүрісі сарбаздан айырар еді.',
          },
          arrows: [
            ['e7', 'f5'],
            ['e7', 'g6'],
          ],
          squares: ['e7'],
        },
        {
          san: 'Bg5',
          lead: {
            en: 'Black has left a square on your right. Settle there and hold up the knight that wants to go to f5.',
            ru: 'Чёрные оставили вам поле справа. Займите его и задержите коня, который спешит на f5.',
            kk: 'Қаралар оң жақта сізге шаршы қалдырды. Соны алып, f5 шаршысына асыққан атты ұстаңыз.',
          },
          text: {
            en: 'The knight on e7 is pinned: if it moves, you take the queen. And the bishop is outside your own pawns, not shut in behind d4 and e5.',
            ru: 'Конь e7 связан: уйдёт он — вы возьмёте ферзя. И слон стоит снаружи своих пешек, а не заперт за d4 и e5.',
            kk: 'e7 шаршысындағы ат байланған: ол кетсе, уәзірді аласыз. Піл де d4 пен e5 сарбаздарының артында қамалмай, сыртында тұр.',
          },
          arrows: [
            ['g5', 'e7'],
            ['e7', 'd8'],
          ],
          squares: ['e7'],
          also: [
            {
              san: 'Nc3',
              text: {
                en: 'Another piece is out. But then the black knight reaches f5 in peace, and you wanted to disturb it.',
                ru: 'Вышла ещё одна фигура. Но тогда чёрный конь спокойно придёт на f5, а его хотелось задержать.',
                kk: 'Тағы бір тас шықты. Бірақ онда қара ат f5 шаршысына алаңсыз барады, ал оны ұстағыңыз келген еді.',
              },
            },
          ],
          wrong: [
            {
              san: 'Ng5',
              text: {
                en: 'Alone the knight does nothing there: f7 is well guarded, and Black strikes at d4 with c5, which this knight was protecting.',
                ru: 'Один конь там ничего не сделает: f7 надёжно защищена, а чёрные ударят ходом c5 по d4, которую этот конь и держал.',
                kk: 'Жалғыз ат ол жерде ештеңе істей алмайды: f7 жақсы қорғалған, ал қаралар c5 жүрісімен осы ат қорғап тұрған d4 сарбазына соғады.',
              },
            },
          ],
        },
        {
          san: 'Nd7',
          text: {
            en: 'A piece comes out and looks at e5. Black may think of f6 now, to drive the bishop off and attack your pawn.',
            ru: 'Фигура вышла и смотрит на e5. Теперь чёрные подумывают о ходе f6, чтобы прогнать слона и напасть на пешку.',
            kk: 'Тас шығып, e5 сарбазына қарап тұр. Қаралар енді f6 жүрісін ойлайды: пілді қуып, сарбазға шабуылдамақ.',
          },
          arrows: [
            ['d7', 'e5'],
            ['f7', 'f6'],
          ],
          squares: ['e5'],
        },
        {
          san: 'Nbd2',
          lead: {
            en: 'Develop the last knight, but leave the way free for your c-pawn.',
            ru: 'Выведите последнего коня, но не загораживайте дорогу пешке c.',
            kk: 'Соңғы атты шығарыңыз, бірақ c сарбазының жолын жаппаңыз.',
          },
          text: {
            en: 'Behind the c-pawn, not in front of it: c4 is your next plan. From d2 the knight can later go to b3 and look at c5.',
            ru: 'Не перед пешкой c, а в стороне: ведь ваш следующий план — c4. С d2 конь потом пойдёт на b3 и посмотрит на c5.',
            kk: 'c сарбазының алдына емес, шетке: келесі жоспарыңыз — c4. d2 шаршысынан ат кейін b3 шаршысына барып, c5 шаршысына қарайды.',
          },
          arrows: [
            ['d2', 'b3'],
            ['c2', 'c4'],
          ],
          squares: ['c4'],
          also: [
            {
              san: 'O-O',
              text: {
                en: 'You will castle on the next move anyway, and the order does not matter here.',
                ru: 'Рокировка всё равно следующая, и порядок этих двух ходов здесь не важен.',
                kk: 'Рокировка бәрібір келесі жүріс, мұнда екеуінің реті маңызды емес.',
              },
            },
            {
              san: 'Nc3',
              text: {
                en: 'Fine for the knight, but it stands in the way of the pawn that should attack d5. You would have to move it again.',
                ru: 'Коню неплохо, но он мешает пешке, которая должна напасть на d5. Придётся ходить им ещё раз.',
                kk: 'Атқа жаман емес, бірақ ол d5 сарбазына шабуылдайтын сарбаздың жолында тұр. Онымен тағы жүруге тура келеді.',
              },
            },
          ],
        },
        {
          san: 'Qb6',
          text: {
            en: 'The queen leaves the pin and attacks two pawns. d4 is guarded, but b2 is not. Does that matter?',
            ru: 'Ферзь ушёл от связки и напал сразу на две пешки. d4 защищена, а b2 — нет. Страшно ли это?',
            kk: 'Уәзір байламнан шығып, екі сарбазға бірден шабуыл жасады. d4 қорғалған, ал b2 қорғалмаған. Бұл қорқынышты ма?',
          },
          arrows: [
            ['b6', 'b2'],
            ['b6', 'd4'],
          ],
          squares: ['b2', 'd4'],
        },
        {
          san: 'O-O',
          lead: {
            en: 'One of your pawns hangs. Look what would happen to the queen if she took it, and finish your development.',
            ru: 'Одна ваша пешка висит. Посмотрите, что будет с ферзём, если он её возьмёт, и закончите развитие.',
            kk: 'Бір сарбазыңыз қорғаусыз. Уәзір оны алса, не болатынын қарап, тастарды өрістетуді аяқтаңыз.',
          },
          text: {
            en: 'You leave the pawn on b2 on purpose, as bait. If the queen takes it, the rook from f1 goes to b1, and she has no way out: the other rook guards a2, and your queen covers a3 and c3.',
            ru: 'Пешку b2 вы оставляете нарочно: это приманка. Возьмёт ферзь — на b1 встанет ладья с f1, и выхода у него нет: a2 стережёт другая ладья, а a3 и c3 держит ваш ферзь.',
            kk: 'b2 сарбазын әдейі қалдырасыз: ол — жем. Уәзір алса, f1 турасы b1 шаршысына тұрады да, оның шығар жолы қалмайды: a2 шаршысын екінші тура, a3 пен c3 шаршыларын уәзіріңіз бақылайды.',
          },
          arrows: [
            ['f1', 'b1'],
            ['b1', 'b2'],
            ['d3', 'a3'],
          ],
          squares: ['b2', 'a3'],
          also: [
            {
              san: 'b3',
              text: {
                en: 'Safe, and c4 follows with more support. But the pawn needed no protection, so castling uses the move better.',
                ru: 'Надёжно, и c4 будет с опорой. Но защищать пешку было незачем, и рокировка полезнее.',
                kk: 'Сенімді, c4 жүрісіне де тірек болады. Бірақ сарбазды қорғаудың қажеті жоқ еді, рокировка пайдалырақ.',
              },
            },
          ],
          wrong: [
            {
              san: 'O-O-O',
              text: {
                en: 'Here your king runs towards the attack: c5 opens the c-file, and the queen on b6 is already waiting for him.',
                ru: 'Здесь король бежит навстречу атаке: ход c5 вскроет вертикаль c, а ферзь на b6 уже ждёт.',
                kk: 'Мұнда патша шабуылға қарсы жүгіреді: c5 жүрісі c тік жолын ашады, ал уәзір b6 шаршысында күтіп тұр.',
              },
            },
          ],
        },
      ],
      end: {
        text: {
          en: 'Everything of yours is out, and Black still has to castle. Play c4 to attack d5; a rook on c1 will use the file that opens. If a black knight comes to f5, let it: it attacks h4, and your knight on f3 guards that pawn. Keep the bishop on g5 while it is in the way.',
          ru: 'Ваши фигуры вышли, а чёрным ещё рокироваться. Играйте c4 и нападайте на d5; открытую вертикаль займёт ладья на c1. Придёт чёрный конь на f5 — пусть: он нападает на h4, но её держат слон g5 и конь f3. Слона не убирайте, пока он мешает.',
          kk: 'Тастарыңыз шықты, ал қараларға әлі рокировка жасау керек. c4 ойнап, d5 сарбазына шабуылдаңыз; ашылған жолды c1 шаршысындағы тура алады. Қара ат f5 шаршысына келсе, келсін: ол h4 сарбазына шабуылдайды, бірақ оны g5 пілі мен f3 шаршысындағы ат қорғап тұр. Кедергі болып тұрғанда пілді кетірмеңіз.',
        },
        arrows: [
          ['c2', 'c4'],
          ['f1', 'c1'],
          ['d2', 'b3'],
        ],
      },
    },
    {
      id: 'bishop-caught',
      kind: 'trap',
      title: {
        en: 'The bishop is caught: 4…e6',
        ru: 'Слон пойман: 4…e6',
        kk: 'Піл ұсталды: 4…e6',
      },
      about: {
        en: 'Black makes the move that belongs to the Caro-Kann and has not seen the threat. With e6 the way back to d7 and c8 is shut, and three pawns catch the bishop in three moves. Below a certain level this wins games again and again.',
        ru: 'Чёрные делают ход, без которого Каро — Канн не бывает, и не замечают угрозы. После e6 дорога на d7 и c8 закрыта, и три пешки ловят слона за три хода. На любительском уровне так выигрывают снова и снова.',
        kk: 'Қаралар Каро — Канн қорғанысына тән жүрісті жасап, қауіпті байқамайды. e6 жүрісінен кейін d7 мен c8 шаршыларына қайтар жол жабылады, үш сарбаз пілді үш жүрісте ұстайды. Әуесқойлар деңгейінде партиялар осылай қайта-қайта ұтылады.',
      },
      from: {
        line: 'main',
        move: '4. h4',
      },
      moves: [
        {
          san: 'e6',
          mistake: true,
          text: {
            en: 'A mistake, and a very natural one: this pawn shuts the door behind its own bishop. Now only e4 and g6 are left to it.',
            ru: 'Ошибка, и очень естественная: пешка захлопнула дверь за собственным слоном. Остались ему только e4 да g6.',
            kk: 'Қате, әрі өте табиғи қате: сарбаз өз пілінің артынан есікті жауып қойды. Оған тек e4 пен g6 шаршылары қалды.',
          },
          arrows: [
            ['g2', 'g4'],
            ['g4', 'f5'],
          ],
          squares: ['f5'],
        },
        {
          san: 'g4',
          lead: {
            en: 'The way home is shut. Start the hunt.',
            ru: 'Дорога домой закрыта. Начинайте охоту.',
            kk: 'Үйіне қайтар жолы жабық. Аңшылықты бастаңыз.',
          },
          text: {
            en: 'The pawn attacks the bishop, and it has two squares, e4 and g6. On g6 the h-pawn is waiting for it; so Black usually tries the other one.',
            ru: 'Пешка напала на слона, а полей у него два: e4 и g6. На g6 его поджидает пешка h, поэтому обычно пробуют второе.',
            kk: 'Сарбаз пілге шабуыл жасады, оның екі шаршысы бар: e4 пен g6. g6 шаршысында оны h сарбазы күтіп тұр, сондықтан көбіне екіншісін таңдайды.',
          },
          arrows: [
            ['g4', 'f5'],
            ['h4', 'h5'],
          ],
          squares: ['f5'],
          wrong: [
            {
              san: 'Nf3',
              text: {
                en: 'Too polite: Black gets time for c5 or h5, and the bishop is saved. A chance like this has to be taken at once.',
                ru: 'Слишком вежливо: чёрные успеют сыграть c5 или h5, и слон спасён. Такой случай надо использовать сразу.',
                kk: 'Тым сыпайы: қаралар c5 не h5 ойнап үлгереді, піл құтылады. Мұндай мүмкіндікті бірден пайдалану керек.',
              },
            },
            {
              san: 'h5',
              text: {
                en: 'The wrong pawn first: h6 makes a hole on h7, and the bishop has a home again.',
                ru: 'Не с той пешки начали: после h6 у слона появляется норка на h7, и он снова дома.',
                kk: 'Теріс сарбаздан бастадыңыз: h6 жүрісінен кейін пілге h7 шаршысы босайды, ол қайтадан үйінде.',
              },
            },
          ],
        },
        {
          san: 'Be4',
          text: {
            en: 'The bishop attacks your rook in the corner and hopes to win time. The chase does not stop for that.',
            ru: 'Слон напал на ладью в углу и надеется выиграть время. Но погоню это не остановит.',
            kk: 'Піл бұрыштағы тураға шабуыл жасап, уақыт ұтпақ. Бірақ қуғын бұдан тоқтамайды.',
          },
          arrows: [['e4', 'h1']],
          squares: ['h1'],
        },
        {
          san: 'f3',
          lead: {
            en: 'Your rook is attacked, but do not move it. Shut the diagonal and attack at the same time.',
            ru: 'Ладья под боем, но не уводите её. Закройте диагональ и заодно нападите.',
            kk: 'Тураңыз шабуыл астында, бірақ оны жылжытпаңыз. Диагональды жауып, бірден шабуыл жасаңыз.',
          },
          text: {
            en: 'One small pawn does two things: it covers the rook and attacks the bishop again. The only square left is g6.',
            ru: 'Маленькая пешка делает два дела: прикрывает ладью и снова нападает на слона. Осталось ему только поле g6.',
            kk: 'Кішкентай сарбаз екі іс бітірді: тураны жауып, пілге қайта шабуыл жасады. Оған тек g6 шаршысы қалды.',
          },
          arrows: [['f3', 'e4']],
          squares: ['e4', 'h1'],
          wrong: [
            {
              san: 'Rh3',
              text: {
                en: 'The rook is safe, but the bishop as well: Black plays h5 and breaks up your row of pawns.',
                ru: 'Ладья цела, но и слон тоже: чёрные играют h5 и разбивают ваш пешечный строй.',
                kk: 'Тураңыз аман, бірақ қара піл де аман: қаралар h5 ойнап, сарбаздар қатарыңызды бұзады.',
              },
            },
            {
              san: 'h5',
              text: {
                en: 'You forget the corner: the bishop takes your rook on h1, and the hunt has cost you more than it could win.',
                ru: 'Вы забыли об угле: слон возьмёт ладью h1, и охота обойдётся дороже добычи.',
                kk: 'Бұрышты ұмыттыңыз: піл h1 шаршысындағы тураны алады, аңшылық олжасынан қымбатқа түседі.',
              },
            },
          ],
        },
        {
          san: 'Bg6',
          text: {
            en: 'Back to the last free square. Black’s own pawns on e6, f7 and h7 stand round it like a fence.',
            ru: 'Назад, на последнее свободное поле. Вокруг, как забор, стоят свои же пешки: e6, f7, h7.',
            kk: 'Соңғы бос шаршыға қайтты. Айналасында қоршаудай болып өзінің e6, f7, h7 сарбаздары тұр.',
          },
          arrows: [['h4', 'h5']],
          squares: ['g6', 'h5'],
        },
        {
          san: 'h5',
          lead: {
            en: 'The bishop has run out of squares. Give the last push.',
            ru: 'Полей у слона больше нет. Последний шаг.',
            kk: 'Пілдің шаршысы таусылды. Соңғы қадамды жасаңыз.',
          },
          text: {
            en: 'That was the point of the fourth move. The bishop is attacked and cannot leave; it can only take a pawn before it falls.',
            ru: 'Вот зачем был четвёртый ход. Слон под боем и уйти не может; разве что возьмёт напоследок пешку.',
            kk: 'Төртінші жүрістің мәні осы еді. Піл шабуыл астында, кете алмайды; тек құламас бұрын бір сарбаз алып үлгереді.',
          },
          arrows: [['h5', 'g6']],
          squares: ['g6'],
          wrong: [
            {
              san: 'Bd3',
              text: {
                en: 'It offers an exchange to a bishop that is already lost. Black gladly takes on d3 and is out of trouble.',
                ru: 'Вы предлагаете размен слону, который и так пойман. Чёрные с радостью возьмут на d3, и беды как не бывало.',
                kk: 'Онсыз да ұсталған пілге айырбас ұсынасыз. Қаралар d3 шаршысында қуана алады да, қиындықтан құтылады.',
              },
            },
          ],
        },
        {
          san: 'Bxc2',
          text: {
            en: 'The bishop sells itself for a pawn and even attacks your queen. A pawn is all it gets.',
            ru: 'Слон продаёт себя за пешку и даже нападает на ферзя. Больше пешки ему не выручить.',
            kk: 'Піл өзін бір сарбазға сатып, тіпті уәзірге шабуыл жасайды. Бір сарбаздан артық ала алмайды.',
          },
          arrows: [['c2', 'd1']],
          squares: ['c2'],
        },
        {
          san: 'Qxc2',
          lead: {
            en: 'Your queen is attacked by an unprotected piece. Nothing could be easier.',
            ru: 'На ферзя напала незащищённая фигура. Проще не бывает.',
            kk: 'Уәзірге қорғаусыз тас шабуылдап тұр. Бұдан оңайы жоқ.',
          },
          text: {
            en: 'A bishop for one pawn. All your moves were made with pawns so far, so from now on the pieces must catch up.',
            ru: 'Слон за одну пешку. До сих пор вы ходили почти одними пешками, поэтому дальше черёд фигур.',
            kk: 'Бір сарбаз үшін піл. Осы уақытқа дейін дерлік тек сарбаздармен жүрдіңіз, енді басқа тастардың кезегі.',
          },
          arrows: [
            ['c2', 'g6'],
            ['c2', 'c5'],
          ],
        },
      ],
      end: {
        text: {
          en: 'You are a bishop up for a pawn, but your king has few pawns around him. So develop before you attack: knights to c3 and e2, bishops to e3 and d3, then castle. Expect c5 against your centre, and answer it by protecting d4. Every exchange of pieces brings the win closer.',
          ru: 'У вас лишний слон за пешку, но король прикрыт слабо. Поэтому сначала развитие: коней на c3 и e2, слонов на e3 и d3, потом рокировка. Ждите удара c5 по центру и защищайте d4. Каждый размен фигур приближает победу.',
          kk: 'Бір сарбаз үшін артық піліңіз бар, бірақ патшаңыздың панасы әлсіз. Сондықтан алдымен тастарды өрістетіңіз: аттар c3 пен e2, пілдер e3 пен d3 шаршыларына, кейін рокировка. Орталыққа c5 соққысын күтіп, d4 сарбазын қорғаңыз. Әр тас айырбасы жеңісті жақындатады.',
        },
        arrows: [
          ['b1', 'c3'],
          ['c1', 'e3'],
          ['g1', 'e2'],
          ['f1', 'd3'],
        ],
      },
    },
    {
      id: 'mate-on-g6',
      kind: 'trap',
      title: {
        en: 'A pawn on e6 and mate on g6: 4…h6',
        ru: 'Пешка на e6 и мат на g6: 4…h6',
        kk: 'e6 сарбазы және g6 шаршысында мат: 4…h6',
      },
      about: {
        en: 'Black sees the threat and makes a hole on h7. Now the bishop is safe, but g6 has lost its guard: the h-pawn has moved, and the f-pawn can be lured away. You give a pawn on e6 and get a check that is very hard to meet.',
        ru: 'Чёрные видят угрозу и делают слону норку на h7. Слон в безопасности, зато поле g6 осталось без охраны: пешка h ушла, а пешку f можно отвлечь. Вы отдаёте пешку на e6 и получаете шах, от которого трудно защититься.',
        kk: 'Қаралар қауіпті көріп, пілге h7 шаршысын дайындайды. Піл қауіпсіз, бірақ g6 шаршысы күзетсіз қалды: h сарбазы кетті, ал f сарбазын алаңдатуға болады. e6 шаршысында сарбаз беріп, қорғану өте қиын шахқа ие боласыз.',
      },
      from: {
        line: 'main',
        move: '4. h4',
      },
      moves: [
        {
          san: 'h6',
          text: {
            en: 'The bishop has h7 to hide on now. But look at the light squares between it and the king: nobody but the pawn on f7 guards g6.',
            ru: 'Теперь слону есть где спрятаться — на h7. Но взгляните на белые поля у короля: g6 охраняет одна пешка f7.',
            kk: 'Енді пілдің жасырынатын жері бар — h7. Бірақ патша маңындағы ақ шаршыларға қараңыз: g6 шаршысын жалғыз f7 сарбазы күзетеді.',
          },
          arrows: [['f5', 'h7']],
          squares: ['h7', 'g6'],
        },
        {
          san: 'g4',
          lead: {
            en: 'Send the bishop to its new home. You will need the room it leaves behind.',
            ru: 'Отправьте слона в новый дом. Место, которое он освободит, вам пригодится.',
            kk: 'Пілді жаңа үйіне жіберіңіз. Ол босатқан орын сізге керек болады.',
          },
          text: {
            en: 'The bishop has to choose. If it goes to h7, it stands at the end of a diagonal that you can block or exchange; and the king remains without a light-squared guard.',
            ru: 'Слону надо решать. Уйдёт он на h7 — окажется в самом конце диагонали, где его легко разменять, и белые поля у короля останутся без сторожа.',
            kk: 'Піл шешім қабылдауы керек. h7 шаршысына кетсе, диагональдың ең шетінде қалады, оны айырбастау оңай, сонда патша маңындағы ақ шаршылар күзетсіз қалады.',
          },
          arrows: [['g4', 'f5']],
          squares: ['f5'],
          also: [
            {
              san: 'Bd3',
              text: {
                en: 'You exchange the bishops at once. But there is more in the position: first let it go to h7, and then strike.',
                ru: 'Слоны разменяются сразу. Но в позиции есть большее: пусть он сначала уйдёт на h7, а потом последует удар.',
                kk: 'Пілдер бірден айырбасталады. Бірақ позицияда одан көп нәрсе бар: алдымен ол h7 шаршысына кетсін, содан кейін соққы болады.',
              },
            },
          ],
          wrong: [
            {
              san: 'e6',
              text: {
                en: 'The right idea too soon: the bishop is still on f5 and just takes the pawn.',
                ru: 'Мысль верная, но рано: слон ещё на f5 и просто возьмёт пешку.',
                kk: 'Ой дұрыс, бірақ ерте: піл әлі f5 шаршысында, сарбазды ала салады.',
              },
            },
          ],
        },
        {
          san: 'Bh7',
          text: {
            en: 'Exactly what the last move was for. The bishop is safe in its corner, and far from e6.',
            ru: 'Для того и был прошлый ход чёрных. Слон в своём углу в безопасности — и далеко от e6.',
            kk: 'Қаралардың алдыңғы жүрісі осы үшін еді. Піл бұрышында қауіпсіз, бірақ e6 шаршысынан алыс.',
          },
          arrows: [['h7', 'c2']],
          squares: ['h7'],
        },
        {
          san: 'e6',
          offer: true,
          lead: {
            en: 'The f-pawn alone guards g6. Offer it something, so that it leaves its place.',
            ru: 'Поле g6 охраняет одна пешка f. Предложите ей что-нибудь, чтобы она ушла с места.',
            kk: 'g6 шаршысын жалғыз f сарбазы күзетеді. Орнынан кетуі үшін оған бірдеңе ұсыныңыз.',
          },
          text: {
            en: 'You give a pawn. If Black takes with the f-pawn, the diagonal to the king is open and Black can hardly get the pieces out behind two pawns on the e-file. If not, you take on f7 with check.',
            ru: 'Вы жертвуете пешку. Возьмёт пешка f — откроется диагональ к королю, а сдвоенные пешки на e запрут фигуры чёрных. Не возьмёт — вы сами берёте на f7 с шахом.',
            kk: 'Сарбаз бересіз. f сарбазы алса, патшаға апаратын диагональ ашылады, ал e тік жолындағы қосарланған сарбаздар қара тастарды қамайды. Алмаса, f7 сарбазын өзіңіз шахпен аласыз.',
          },
          arrows: [['e6', 'f7']],
          squares: ['e6', 'g6'],
          wrong: [
            {
              san: 'Nf3',
              text: {
                en: 'A quiet move gives Black time for e6, and then g6 and the whole diagonal are covered for good.',
                ru: 'Спокойный ход даёт чёрным время на e6, и тогда поле g6 и вся диагональ прикрыты надолго.',
                kk: 'Тыныш жүріс қараларға e6 ойнауға уақыт береді, сонда g6 шаршысы мен бүкіл диагональ ұзаққа жабылады.',
              },
            },
            {
              san: 'Bd3',
              text: {
                en: 'Black exchanges, you take back, and then e6 closes everything. The bishop move is right one move later.',
                ru: 'Чёрные разменяют слонов и сами сыграют e6: всё закрыто. Этот ход слоном хорош, но на ход позже.',
                kk: 'Қаралар пілдерді айырбастап, e6 жүрісімен бәрін жабады. Пілдің бұл жүрісі бір жүріс кейін жақсы.',
              },
            },
          ],
        },
        {
          san: 'fxe6',
          text: {
            en: 'Black takes. The king’s roof is open now: between h5, g6 and e8 there is nothing but air.',
            ru: 'Чёрные взяли. Крыша над королём раскрыта: между h5, g6 и e8 один воздух.',
            kk: 'Қаралар алды. Патшаның төбесі ашылды: h5, g6 және e8 шаршыларының арасында ештеңе жоқ.',
          },
        },
        {
          san: 'Bd3',
          lead: {
            en: 'Only one black piece can still guard g6. Exchange it.',
            ru: 'Поле g6 может защитить только одна чёрная фигура. Разменяйте её.',
            kk: 'g6 шаршысын енді бір ғана қара тас қорғай алады. Оны айырбастаңыз.',
          },
          text: {
            en: 'The bishop on h7 is the last guard of g6, and you challenge it. If Black takes on d3, your queen takes back and is already looking at that square.',
            ru: 'Слон h7 — последний сторож поля g6, и вы вызываете его на размен. Возьмут чёрные на d3 — в ответ возьмёт ферзь и уже посмотрит на это поле.',
            kk: 'h7 пілі — g6 шаршысының соңғы күзетшісі, оны айырбасқа шақырасыз. Қаралар d3 шаршысында алса, уәзір қайтарып алып, сол шаршыға қарап тұрады.',
          },
          arrows: [
            ['d3', 'h7'],
            ['d3', 'g6'],
          ],
          squares: ['g6'],
          also: [
            {
              san: 'Nf3',
              text: {
                en: 'Not bad, for the knight wants to go to e5. But the exchange first leaves Black no time to put things in order.',
                ru: 'Конь метит на e5. Но если начать с размена, чёрные не успеют навести порядок.',
                kk: 'Ат e5 шаршысын көздейді. Бірақ айырбастан бастасаңыз, қаралар ретке келтіріп үлгермейді.',
              },
            },
          ],
        },
        {
          san: 'Bxd3',
          mistake: true,
          text: {
            en: 'Black thinks only of the extra pawn, and that is a mistake: the last guard of g6 leaves the board. Better was e5, to give the pawn back and let you take on h7.',
            ru: 'Чёрные думают только о лишней пешке, и это ошибка: с доски уходит последний сторож поля g6. Лучше было вернуть пешку ходом e5, и пусть вы берёте на h7.',
            kk: 'Қаралар тек артық сарбазды ойлайды, бұл — қате: g6 шаршысының соңғы күзетшісі тақтадан кетеді. Сарбазды e5 жүрісімен қайтарып, h7 шаршысында алуға жол берген дұрысырақ еді.',
          },
          arrows: [['d1', 'd3']],
          squares: ['d3', 'g6'],
        },
        {
          san: 'Qxd3',
          lead: {
            en: 'Take back so that you threaten mate in one.',
            ru: 'Возьмите так, чтобы грозил мат в один ход.',
            kk: 'Бір жүрісте мат қаупі туатындай етіп қайтарып алыңыз.',
          },
          text: {
            en: 'The threat is Qg6, and it is mate: the king has no square but d7, and it depends on whether that one is free. Many players do not see it.',
            ru: 'Грозит Фg6, и это мат, если занято поле d7: других полей у короля нет. Многие этого не видят.',
            kk: 'Фg6 қаупі бар: d7 шаршысы бос болмаса, бұл — мат, патшаның басқа шаршысы жоқ. Көп ойыншы мұны байқамайды.',
          },
          arrows: [
            ['d3', 'g6'],
            ['g6', 'e8'],
          ],
          squares: ['g6'],
          wrong: [
            {
              san: 'cxd3',
              text: {
                en: 'Wrong hand: the queen stays on d1, nobody looks at g6, and Black is simply a pawn up.',
                ru: 'Не той рукой: ферзь остался на d1, на g6 никто не смотрит, а у чёрных просто лишняя пешка.',
                kk: 'Қате таспен алдыңыз: уәзір d1 шаршысында қалды, g6 шаршысына ешкім қарамайды, ал қараларда бір сарбаз артық.',
              },
            },
          ],
        },
        {
          san: 'Nd7',
          mistake: true,
          text: {
            en: 'The mistake that looks like development. The knight takes d7, the last square of its own king.',
            ru: 'Ошибка под видом развития: конь занял d7 — последнее поле собственного короля.',
            kk: 'Тас өрістетуге ұқсайтын қате: ат d7 шаршысын, өз патшасының соңғы шаршысын, алып қойды.',
          },
          arrows: [['d7', 'f6']],
          squares: ['d7', 'g6'],
        },
        {
          san: 'Qg6#',
          lead: {
            en: 'Look at the squares around the black king. How many are free?',
            ru: 'Посчитайте свободные поля вокруг чёрного короля.',
            kk: 'Қара патшаның айналасындағы бос шаршыларды санаңыз.',
          },
          text: {
            en: 'Mate on move nine. The king has f7 before him, but you guard it; every other square is taken by his own pieces.',
            ru: 'Мат на девятом ходу. Перед королём свободно поле f7, но его держит ферзь, а все остальные заняты своими.',
            kk: 'Тоғызыншы жүрісте мат. Патшаның алдында f7 шаршысы бос, бірақ оны уәзіріңіз бақылайды, қалғандарының бәрін өз тастары алып тұр.',
          },
          arrows: [['g6', 'e8']],
          squares: ['e8', 'd7', 'f7'],
          wrong: [
            {
              san: 'Nf3',
              text: {
                en: 'You develop and let him go: the king castles long in two moves, and the great chance is over.',
                ru: 'Развитие есть, а случай упущен: чёрные скоро рокируются в длинную сторону, и король спасён.',
                kk: 'Тас шығарып, мүмкіндікті жібердіңіз: қаралар көп ұзамай ұзын рокировка жасайды, бәрі бітеді.',
              },
            },
          ],
        },
      ],
      end: {
        text: {
          en: 'If Black sees the mate and plays Nf6 instead of Nd7, give the check on g6 all the same: the king goes to d7. Then the knight comes to f3 and on to e5 with another check. You are a pawn down, but the king walks in front of all his pieces and will not find peace.',
          ru: 'Если чёрные увидят мат и сыграют не Кd7, а Кf6, всё равно дайте шах с g6: король уйдёт на d7. Потом коня на f3 и дальше на e5, снова с шахом. Пешки у вас не хватает, зато король гуляет перед своими фигурами и покоя не найдёт.',
          kk: 'Қаралар матты көріп, Кd7 емес, Кf6 ойнаса, g6 шаршысынан бәрібір шах беріңіз: патша d7 шаршысына кетеді. Содан кейін ат f3, одан e5 шаршысына тағы да шахпен барады. Бір сарбазыңыз кем, есесіне патша өз тастарының алдында жүр, тыныштық таппайды.',
        },
        arrows: [
          ['g1', 'f3'],
          ['f3', 'e5'],
          ['g6', 'e8'],
        ],
        squares: ['e5', 'g6'],
      },
    },
    {
      id: 'pawn-to-c5',
      kind: 'line',
      title: {
        en: 'Black attacks d4: 3…c5',
        ru: 'Чёрные бьют по d4: 3…c5',
        kk: 'Қаралар d4 сарбазына соғады: 3…c5',
      },
      about: {
        en: 'Black does not bring out the bishop but hits d4 at once. The pawn has needed two moves to get to c5, so you may simply take it. You will not keep it; but while Black wins it back, you develop and get the square d4 for a knight.',
        ru: 'Чёрные не выводят слона, а сразу бьют по d4. Пешка шла на c5 два хода, поэтому её можно просто взять. Удержать её не удастся, но пока чёрные её отыгрывают, вы развиваетесь и получаете поле d4 для коня.',
        kk: 'Қаралар пілін шығармай, бірден d4 сарбазына соғады. Сарбаз c5 шаршысына екі жүрісте жетті, сондықтан оны жай ғана алуға болады. Ұстап қала алмайсыз, бірақ қаралар оны қайтарғанша тастарды өрістетесіз, d4 шаршысын атқа аласыз.',
      },
      from: {
        line: 'main',
        move: '3. e5',
      },
      moves: [
        {
          san: 'c5',
          text: {
            en: 'The same blow as in the French, a move later. The bishop on c8 still has its diagonal, and Black hopes to have the best of both openings.',
            ru: 'Тот же удар, что и во французской, только ходом позже. Диагональ слона c8 ещё открыта, и чёрные надеются взять лучшее от обоих дебютов.',
            kk: 'Француз қорғанысындағы соққы, бірақ бір жүріс кеш. c8 пілінің диагоналі әлі ашық, қаралар екі дебюттің де жақсысын алмақ.',
          },
          arrows: [['c5', 'd4']],
          squares: ['d4'],
        },
        {
          san: 'dxc5',
          lead: {
            en: 'Black has spent two moves on one pawn. Make Black spend another to win it back.',
            ru: 'На одну пешку чёрные потратили два хода. Заставьте их потратить и третий, чтобы её вернуть.',
            kk: 'Қаралар бір сарбазға екі жүріс жұмсады. Оны қайтару үшін тағы бірін жұмсасын.',
          },
          text: {
            en: 'You take, and Black must look after the pawn on c5 before anything else. Your own chain is gone, but d4 becomes a square for pieces, and no black pawn will be able to attack it.',
            ru: 'Вы взяли, и чёрным прежде всего надо отыгрывать пешку. Цепи больше нет, зато d4 стало полем для фигур, и ни одна чёрная пешка на него не нападёт.',
            kk: 'Алдыңыз, қаралар ең алдымен сарбазды қайтаруы керек. Тізбек жоқ, есесіне d4 тастарға арналған шаршы болды, оған бірде-бір қара сарбаз шабуылдай алмайды.',
          },
          arrows: [['c5', 'd6']],
          squares: ['d4', 'c5'],
          also: [
            {
              san: 'c3',
              text: {
                en: 'You hold the chain as in the French, but with a move more than there. If you know that plan, use it.',
                ru: 'Вы держите цепь, как во французской, только с лишним ходом. Знаете тот план — играйте по нему.',
                kk: 'Тізбекті Француз қорғанысындағыдай ұстайсыз, тек бір жүріс артық. Ол жоспарды білсеңіз, сонымен ойнай беріңіз.',
              },
            },
            {
              san: 'Nf3',
              text: {
                en: 'If Black exchanges, your knight is on d4 at once. Taking on c5 leads to the same square by a simpler way.',
                ru: 'Разменяют чёрные — и конь сразу на d4. Взятие на c5 ведёт к тому же полю более простой дорогой.',
                kk: 'Қаралар айырбастаса, ат бірден d4 шаршысында. c5 сарбазын алу сол шаршыға қарапайым жолмен апарады.',
              },
            },
            {
              san: 'Bb5+',
              text: {
                en: 'Playable, and simple: after Bd7 the bishops go off. But Black gets rid of a piece that is often shut in, and you keep nothing special.',
                ru: 'Можно, и всё просто: после Сd7 слоны разменяются. Но чёрные избавятся от фигуры, которую часто запирают, а у вас ничего особенного не останется.',
                kk: 'Болады, әрі қарапайым: Сd7 жүрісінен кейін пілдер айырбасталады. Бірақ қаралар жиі қамалып қалатын тасынан құтылады, ал сізде ерекше ештеңе қалмайды.',
              },
            },
          ],
        },
        {
          san: 'e6',
          text: {
            en: 'The bishop from f8 wants to take on c5. That is sensible, but now the other bishop is shut in after all, as in the French.',
            ru: 'Слон f8 хочет взять на c5. Разумно, но другой слон теперь всё-таки заперт, как во французской.',
            kk: 'f8 пілі c5 сарбазын алғысы келеді. Орынды жүріс, бірақ екінші піл енді Француз қорғанысындағыдай бәрібір қамалды.',
          },
          arrows: [
            ['f8', 'c5'],
            ['e6', 'd5'],
          ],
          squares: ['c8'],
        },
        {
          san: 'Nf3',
          lead: {
            en: 'Do not cling to the extra pawn. Guard e5 and prepare for the square that has become free.',
            ru: 'Не цепляйтесь за лишнюю пешку. Защитите e5 и присмотритесь к освободившемуся полю.',
            kk: 'Артық сарбазға жабыспаңыз. e5 сарбазын қорғап, босаған шаршыға көз салыңыз.',
          },
          text: {
            en: 'The knight guards the pawn that matters, e5, and it can go to d4 whenever that is useful. The pawn on c5 may be taken: it has done its work.',
            ru: 'Конь защищает ту пешку, которая важна, — e5, и может пойти на d4, когда понадобится. Пешку c5 пусть берут: своё дело она сделала.',
            kk: 'Ат маңызды сарбазды, яғни e5 сарбазын қорғайды, керек кезде d4 шаршысына бара алады. c5 сарбазын ала берсін: ол өз ісін бітірді.',
          },
          arrows: [
            ['f3', 'e5'],
            ['f3', 'd4'],
          ],
          squares: ['d4'],
          also: [
            {
              san: 'Be3',
              text: {
                en: 'It holds the pawn for a while, and Black has to work to win it back. But the bishop is in the way of other pieces there.',
                ru: 'Слон на время удержит пешку, и чёрным придётся потрудиться. Но другим фигурам он там мешает.',
                kk: 'Піл сарбазды біраз ұстайды, қаралар оны қайтару үшін еңбектенеді. Бірақ ол жерде басқа тастарға кедергі болады.',
              },
            },
          ],
          wrong: [
            {
              san: 'b4',
              text: {
                en: 'Greed: a5 attacks your pawns from the side, and they fall one after another, while your knights are still at home.',
                ru: 'Жадность: ход a5 бьёт по пешкам сбоку, и они падают одна за другой, а ваши кони ещё дома.',
                kk: 'Ашкөздік: a5 жүрісі сарбаздарыңызға бүйірден соғады, олар бірінен соң бірі құлайды, ал аттарыңыз әлі үйінде.',
              },
            },
          ],
        },
        {
          san: 'Bxc5',
          text: {
            en: 'The pawn is won back. The bishop looks at f2 now, which matters only as long as your king stands beside it.',
            ru: 'Пешка отыграна. Слон смотрит на f2, но это важно, только пока ваш король стоит рядом.',
            kk: 'Сарбаз қайтарылды. Піл f2 сарбазына қарап тұр, бірақ бұл патшаңыз қасында тұрғанда ғана маңызды.',
          },
          arrows: [['c5', 'f2']],
          squares: ['f2'],
        },
        {
          san: 'Bd3',
          lead: {
            en: 'Prepare castling with a bishop that looks at the place where Black will castle.',
            ru: 'Подготовьте рокировку слоном, который посмотрит туда, где рокируются чёрные.',
            kk: 'Қаралар рокировка жасайтын жаққа қарайтын піл арқылы рокировкаңызды дайындаңыз.',
          },
          text: {
            en: 'The bishop sees h7, and no black knight can defend from f6. If Black castles too early, take on h7 with check and follow with Ng5+. That works only while your bishop on c1 can see g5, before a knight stands on d2.',
            ru: 'Слон видит h7, а защитника с f6 у чёрных нет. Рокируются они слишком рано — бейте на h7 с шахом, и дальше Кg5+. Но это верно, лишь пока слон c1 видит g5, то есть до выхода коня на d2.',
            kk: 'Піл h7 сарбазын көреді, ал қаралардың f6 шаршысында қорғаушысы жоқ. Олар тым ерте рокировка жасаса, h7 сарбазын шахпен алып, Кg5+ ойнаңыз. Бұл c1 пілі g5 шаршысын көріп тұрғанда, яғни ат d2 шаршысына шыққанша ғана дұрыс.',
          },
          arrows: [['d3', 'h7']],
          squares: ['h7'],
          also: [
            {
              san: 'a3',
              text: {
                en: 'b4 next wins time against the bishop. The developing move first is simply more urgent.',
                ru: 'Дальше b4 с нападением на слона. Просто вывести фигуру сейчас важнее.',
                kk: 'Келесіде b4 пілге шабуылмен болады. Бірақ қазір тас шығару маңыздырақ.',
              },
            },
          ],
          wrong: [
            {
              san: 'Bg5',
              text: {
                en: 'The bishop leaves b2, and the queen goes to b6 with two aims at once: b2 and, together with the bishop, f2.',
                ru: 'Слон оставил b2, и ферзь выходит на b6 сразу с двумя целями: b2 и, вместе со слоном, f2.',
                kk: 'Піл b2 сарбазын тастап кетті, уәзір b6 шаршысына екі мақсатпен шығады: b2 және пілмен бірге f2.',
              },
            },
          ],
        },
        {
          san: 'Nc6',
          text: {
            en: 'The knight attacks e5 and wants to have a say about d4. Both squares are guarded by your knight for now.',
            ru: 'Конь напал на e5 и хочет поспорить за d4. Пока оба поля держит ваш конь.',
            kk: 'Ат e5 сарбазына шабуыл жасады, d4 шаршысына да таласпақ. Әзірге екеуін де атыңыз бақылап тұр.',
          },
          arrows: [
            ['c6', 'e5'],
            ['c6', 'd4'],
          ],
        },
        {
          san: 'O-O',
          lead: {
            en: 'Your king still stands beside f2, where a bishop is looking. Change that.',
            ru: 'Ваш король всё ещё рядом с f2, куда смотрит слон. Исправьте это.',
            kk: 'Патшаңыз әлі піл қарап тұрған f2 сарбазының қасында. Мұны түзетіңіз.',
          },
          text: {
            en: 'The rook guards f2 now, and next it can go to e1 and support the pawn on e5. Black has still to find a square for the knight on g8.',
            ru: 'Теперь f2 защищает и ладья, а следующим ходом она может встать на e1 и поддержать e5. Чёрным же ещё искать поле для коня g8.',
            kk: 'Енді f2 сарбазын тура да қорғайды, келесі жүрісте ол e1 шаршысына барып, e5 сарбазын қолдай алады. Ал қаралар g8 шаршысындағы атына әлі орын іздейді.',
          },
          arrows: [['f1', 'e1']],
          squares: ['e5'],
          also: [
            {
              san: 'Bf4',
              text: {
                en: 'It protects e5 a second time, a good idea. The king first, then nothing can disturb you.',
                ru: 'Вторая защита для e5 — мысль хорошая. Но сначала король, и тогда ничто не помешает.',
                kk: 'e5 сарбазына екінші қорғаушы — жақсы ой. Бірақ алдымен патша, сонда ештеңе кедергі болмайды.',
              },
            },
          ],
          wrong: [
            {
              san: 'Ng5',
              text: {
                en: 'Black has not castled, so there is nothing to attack yet, and the knight has left e5: it is taken.',
                ru: 'Чёрные ещё не рокировались, атаковать пока некого, а пешку e5 конь бросил: её возьмут.',
                kk: 'Қаралар әлі рокировка жасаған жоқ, шабуылдайтын ештеңе жоқ, ал ат e5 сарбазын тастап кетті: оны алады.',
              },
            },
          ],
        },
        {
          san: 'Nge7',
          text: {
            en: 'Again the side road, because f6 is closed. From g6 the knight will attack e5 a second time.',
            ru: 'Снова обходной путь, ведь f6 закрыто. С g6 конь нападёт на e5 вторым.',
            kk: 'Тағы да айналма жол, өйткені f6 жабық. g6 шаршысынан ат e5 сарбазына екінші болып шабуылдайды.',
          },
          arrows: [
            ['e7', 'g6'],
            ['e7', 'f5'],
          ],
        },
        {
          san: 'Nbd2',
          lead: {
            en: 'One knight guards e5. Bring the other one on its way to d4, with an attack on a bishop in passing.',
            ru: 'Один конь держит e5. Второго ведите к d4, а по пути он нападёт на слона.',
            kk: 'Бір ат e5 сарбазын ұстап тұр. Екіншісін d4 шаршысына қарай бастаңыз, жолай ол пілге шабуыл жасайды.',
          },
          text: {
            en: 'The knight is on its way to b3: there it hits the bishop on c5, and then it can settle on d4. On c3 it would stand in front of the c-pawn and look at a square Black holds firmly.',
            ru: 'Конь держит путь на b3: оттуда он нападёт на слона c5, а потом может встать на d4. На c3 он загородил бы пешку c и смотрел бы на поле, которое чёрные крепко держат.',
            kk: 'Ат b3 шаршысына бара жатыр: ол жерден c5 піліне шабуылдап, кейін d4 шаршысына орныға алады. c3 шаршысында c сарбазын жауып, қаралар мықты ұстаған шаршыға қарар еді.',
          },
          arrows: [
            ['d2', 'b3'],
            ['b3', 'd4'],
            ['b3', 'c5'],
          ],
          squares: ['d4'],
          also: [
            {
              san: 'Re1',
              text: {
                en: 'e5 has a guard more. The knight sets off first here, because it has the longest way.',
                ru: 'У e5 на защитника больше. Здесь первым отправляется конь — у него самая длинная дорога.',
                kk: 'e5 сарбазының қорғаушысы көбейді. Мұнда алдымен ат жолға шығады: оның жолы ең ұзақ.',
              },
            },
            {
              san: 'c3',
              text: {
                en: 'The pawn prepares b4 and guards d4, the very square your knight is heading for. The two plans fit together, so take your pick.',
                ru: 'Пешка готовит b4 и защищает d4 — поле, на которое метит конь. Планы подходят друг к другу, выбирайте любой.',
                kk: 'Сарбаз b4 жүрісін дайындап, ат көздеп тұрған d4 шаршысын қорғайды. Екі жоспар үйлеседі, қалағаныңызды таңдаңыз.',
              },
            },
          ],
          wrong: [
            {
              san: 'Bxh7',
              text: {
                en: 'Without a castled king there is nothing to break open: the rook takes the bishop, and that is all.',
                ru: 'Король не рокировался, и вскрывать нечего: ладья берёт слона, вот и всё.',
                kk: 'Патша рокировка жасаған жоқ, ашатын ештеңе жоқ: тура пілді алады, бар болғаны сол.',
              },
            },
          ],
        },
        {
          san: 'Ng6',
          text: {
            en: 'Two knights attack e5, and only one of yours guards it. But look what can be hit first.',
            ru: 'Два коня нападают на e5, а защищает её один ваш. Но посмотрите, на что можно напасть раньше.',
            kk: 'e5 сарбазына екі ат шабуылдап тұр, ал оны бір атыңыз қорғайды. Бірақ алдымен неге шабуылдауға болатынын қараңыз.',
          },
          arrows: [
            ['g6', 'e5'],
            ['c6', 'e5'],
          ],
          squares: ['e5'],
        },
        {
          san: 'Nb3',
          lead: {
            en: 'Gain a move: attack a piece that has to run, and open the way for your bishop on c1.',
            ru: 'Выиграйте ход: нападите на фигуру, которой придётся уйти, и откройте дорогу слону c1.',
            kk: 'Бір жүріс ұтыңыз: кетуге мәжбүр болатын тасқа шабуыл жасап, c1 піліне жол ашыңыз.',
          },
          text: {
            en: 'The bishop on c5 is attacked, and so Black has no time to take on e5 with profit. The knight covers d4, and the bishop on c1 can move at last.',
            ru: 'Слон c5 под боем, и брать на e5 чёрным некогда. Конь держит d4, а слон c1 наконец открыт.',
            kk: 'c5 пілі шабуыл астында, сондықтан қаралардың e5 сарбазын алуға уақыты жоқ. Ат d4 шаршысын бақылайды, c1 пілінің жолы ақыры ашылды.',
          },
          arrows: [
            ['b3', 'c5'],
            ['b3', 'd4'],
            ['c1', 'g5'],
          ],
          squares: ['c5'],
          also: [
            {
              san: 'Bxg6',
              text: {
                en: 'The attacker of e5 is gone. But you give up the bishop that looked at the black king’s side.',
                ru: 'Нападавшего на e5 больше нет. Но вы отдаёте слона, который смотрел в сторону чёрного короля.',
                kk: 'e5 сарбазына шабуылдаған ат жойылды. Бірақ қара патша жаққа қарап тұрған пілден айырыласыз.',
              },
            },
          ],
          wrong: [
            {
              san: 'Re1',
              text: {
                en: 'It guards e5, but the queen comes to b6 and attacks f2 together with the bishop: the rook had just been its guard.',
                ru: 'Пешку e5 защищает, но ферзь идёт на b6 и вместе со слоном бьёт на f2 — а ладья только что её стерегла.',
                kk: 'e5 сарбазын қорғайды, бірақ уәзір b6 шаршысына шығып, пілмен бірге f2 сарбазына соғады, ал оны жаңа ғана тура күзетіп тұрған.',
              },
            },
          ],
        },
        {
          san: 'Bb6',
          text: {
            en: 'The bishop keeps its diagonal and goes on looking at d4 and f2. From e7 it would have done neither.',
            ru: 'Слон остался на своей диагонали и по-прежнему смотрит на d4 и f2. С e7 он не видел бы ни того, ни другого.',
            kk: 'Піл өз диагоналінде қалды, d4 пен f2 жаққа қарай береді. e7 шаршысынан екеуін де көрмес еді.',
          },
          arrows: [
            ['b6', 'f2'],
            ['b6', 'd4'],
          ],
        },
        {
          san: 'Re1',
          lead: {
            en: 'Now e5 really needs a second guard. Which piece has the straight way?',
            ru: 'Вот теперь пешке e5 действительно нужен второй защитник. У какой фигуры прямая дорога?',
            kk: 'Енді e5 сарбазына шынымен екінші қорғаушы керек. Қай тастың жолы төте?',
          },
          text: {
            en: 'Two against two, and e5 holds. That pawn is worth every guard: it keeps f6 closed and makes your bishop on d3 strong.',
            ru: 'Двое против двоих, и e5 держится. Эта пешка стоит любых забот: она закрывает f6 и делает сильным слона d3.',
            kk: 'Екеуге қарсы екеу, e5 сарбазы шыдайды. Бұл сарбаз кез келген қамқорлыққа тұрарлық: ол f6 шаршысын жауып, d3 пілін күшті етеді.',
          },
          arrows: [
            ['e1', 'e5'],
            ['b3', 'd4'],
          ],
          squares: ['e5'],
          also: [
            {
              san: 'Bg5',
              text: {
                en: 'Active and good: the queen has to move or f6 weakens the king. Only keep counting the attackers of e5.',
                ru: 'Активно и хорошо: ферзю придётся уйти, а ход f6 ослабит короля. Только не забывайте считать, кто бьёт на e5.',
                kk: 'Белсенді әрі жақсы: уәзір кетуге мәжбүр, ал f6 жүрісі патшаны әлсіретеді. Тек e5 сарбазына шабуылдағандарды санап отырыңыз.',
              },
            },
          ],
          wrong: [
            {
              san: 'c3',
              text: {
                en: 'Useful at another time: now both knights go for e5, the first exchange follows, and the pawn is lost.',
                ru: 'Полезно, но не сейчас: два коня берутся за e5, следует размен, и пешка потеряна.',
                kk: 'Пайдалы жүріс, бірақ қазір емес: екі ат e5 сарбазына кіріседі, айырбастан кейін сарбаз жоғалады.',
              },
            },
          ],
        },
      ],
      end: {
        text: {
          en: 'The game is about even, but your pieces have the clearer squares. Settle on d4: the bishop goes to e3 to exchange the one on b6, c3 supports the square, and a knight takes it. Hold e5 with rook and knight. The bishop on c8 is still behind its pawns; the longer it stays there, the better for you.',
          ru: 'Игра примерно равна, но у ваших фигур поля понятнее. Укрепитесь на d4: слон идёт на e3, чтобы разменять слона b6, ход c3 поддержит поле, и там встанет конь. Держите e5 ладьёй и конём. Слон c8 всё ещё за пешками: чем дольше он там, тем лучше вам.',
          kk: 'Ойын шамамен тең, бірақ тастарыңыздың шаршылары айқынырақ. d4 шаршысына орнығыңыз: піл b6 пілін айырбастау үшін e3 шаршысына барады, c3 шаршыны қолдайды, оған ат тұрады. e5 сарбазын тура мен атпен ұстаңыз. c8 пілі әлі сарбаздарының артында: ол жерде неғұрлым ұзақ тұрса, сізге соғұрлым жақсы.',
        },
        arrows: [
          ['b3', 'd4'],
          ['c1', 'e3'],
          ['c2', 'c3'],
        ],
        squares: ['d4', 'e5'],
      },
    },
    {
      id: 'french-with-a-move-more',
      kind: 'line',
      title: {
        en: 'A French with a move more: 3…e6',
        ru: 'Французская с лишним ходом: 3…e6',
        kk: 'Бір жүріс артық Француз қорғанысы: 3…e6',
      },
      about: {
        en: 'Many players shut in their own bishop on move three. That gives a French Defence in which Black has moved the c-pawn twice, to c6 and to c5. You use the extra move to castle early, and then even the attack with Qb6 comes too late.',
        ru: 'Многие сами запирают своего слона на третьем ходу. Получается французская защита, в которой чёрные ходили пешкой c дважды: на c6 и на c5. Лишний ход вы тратите на раннюю рокировку, и даже выпад Фb6 запаздывает.',
        kk: 'Көп ойыншы үшінші жүрісте өз пілін қамап қояды. Сонда қаралар c сарбазымен екі рет жүрген Француз қорғанысы шығады: c6, кейін c5. Артық жүрісті ерте рокировкаға жұмсайсыз, тіпті Фb6 шабуылы да кешігеді.',
      },
      from: {
        line: 'main',
        move: '3. e5',
      },
      moves: [
        {
          san: 'e6',
          text: {
            en: 'Solid, and a little sad: the diagonal to f5 was the reason for c6. Now the bishop on c8 looks at its own pawn.',
            ru: 'Прочно и немного грустно: ради диагонали до f5 и играли c6. Теперь слон c8 смотрит на собственную пешку.',
            kk: 'Мықты, бірақ сәл өкінішті: c6 жүрісі f5 шаршысына дейінгі диагональ үшін ойналған еді. Енді c8 пілі өз сарбазына қарап тұр.',
          },
          arrows: [['c8', 'f5']],
          squares: ['c8', 'e6'],
        },
        {
          san: 'Nf3',
          lead: {
            en: 'There is no bishop on f5 to chase. Develop, and guard your chain before c5 comes.',
            ru: 'Гнаться не за кем: слона на f5 нет. Развивайтесь и поддержите цепь, пока не сыграно c5.',
            kk: 'Қуатын ешкім жоқ: f5 шаршысында піл жоқ. c5 ойналғанша тас шығарып, тізбекті қолдаңыз.',
          },
          text: {
            en: 'The knight guards both pawns of the chain in advance. With h4 you would attack nothing here, so leave that move for the lines with a bishop on f5.',
            ru: 'Конь заранее защищает обе пешки цепи. Ход h4 здесь ни на кого не нападает: оставьте его для вариантов со слоном на f5.',
            kk: 'Ат тізбектің екі сарбазын да алдын ала қорғады. h4 жүрісі мұнда ешкімге шабуыл жасамайды: оны f5 шаршысында піл тұратын нұсқаларға қалдырыңыз.',
          },
          arrows: [
            ['f3', 'd4'],
            ['f3', 'e5'],
          ],
          also: [
            {
              san: 'Bd3',
              text: {
                en: 'The bishop takes the diagonal that Black has left. The knight comes next, and you are in this line again.',
                ru: 'Слон занимает диагональ, от которой отказались чёрные. Потом выйдет конь, и вы снова в этом варианте.',
                kk: 'Піл қаралар бас тартқан диагональды алады. Кейін ат шығады да, осы нұсқаға қайтасыз.',
              },
            },
          ],
          wrong: [
            {
              san: 'Qg4',
              text: {
                en: 'The queen looks at g7, but Black has time for c5 and later h5 with an attack on her: she has nothing to back her up.',
                ru: 'Ферзь смотрит на g7, но чёрные успеют сыграть c5, а потом h5 с нападением на него: поддержать его некому.',
                kk: 'Уәзір g7 сарбазына қарайды, бірақ қаралар c5, кейін h5 ойнап, оған шабуылдап үлгереді: уәзірді қолдайтын тас жоқ.',
              },
            },
          ],
        },
        {
          san: 'c5',
          text: {
            en: 'Black needs this move against your centre. In the French it is made on move three, here on move four, and it was the same pawn that had just stopped on c6.',
            ru: 'Без этого хода чёрным не обойтись. Во французской его делают на третьем ходу, здесь — на четвёртом, той же пешкой, которая только что остановилась на c6.',
            kk: 'Орталығыңызға қарсы бұл жүріс қараларға керек. Француз қорғанысында ол үшінші жүрісте, мұнда төртінші жүрісте жасалады: жаңа ғана c6 шаршысында тоқтаған сол сарбазбен.',
          },
          arrows: [['c5', 'd4']],
          squares: ['d4'],
        },
        {
          san: 'c3',
          lead: {
            en: 'The foot of the chain is attacked. You know the answer: another pawn underneath.',
            ru: 'Основание цепи под ударом. Ответ простой: ещё одна пешка снизу.',
            kk: 'Тізбектің түбі шабуыл астында. Жауабы қарапайым: астына тағы бір сарбаз.',
          },
          text: {
            en: 'Now an exchange on d4 leaves your chain whole. The pawn also takes b4 from Black’s pieces, which will be useful when yours go to d3.',
            ru: 'Теперь размен на d4 не разрушит цепь. А ещё пешка отнимает у чёрных поле b4: это пригодится, когда ваш слон придёт на d3.',
            kk: 'Енді d4 шаршысындағы айырбас тізбекті бұзбайды. Оған қоса сарбаз қара тастарға b4 шаршысын бермейді: піліңіз d3 шаршысына келгенде бұл керек болады.',
          },
          arrows: [['c3', 'd4']],
          squares: ['d4'],
          also: [
            {
              san: 'dxc5',
              text: {
                en: 'Black takes back with the bishop, and you have d4 for a knight. With the chain standing you have more to play for.',
                ru: 'Чёрные возьмут слоном, а d4 достанется вашему коню. Но с целой цепью у вас больше надежд.',
                kk: 'Қаралар пілмен қайтарып алады, d4 шаршысы атыңызға тиеді. Бірақ тізбек бүтін тұрса, мүмкіндігіңіз көбірек.',
              },
            },
          ],
          wrong: [
            {
              san: 'Bb5+',
              text: {
                en: 'After Bd7 the bishops are exchanged, and Black gets rid of just the piece that was shut in.',
                ru: 'После Сd7 слоны разменяются, и чёрные избавятся как раз от той фигуры, которая была заперта.',
                kk: 'Сd7 жүрісінен кейін пілдер айырбасталып, қаралар дәл қамалып тұрған тасынан құтылады.',
              },
            },
          ],
        },
        {
          san: 'Nc6',
          text: {
            en: 'One more look at d4. Black hopes for a queen on b6 as the third attacker.',
            ru: 'Ещё один взгляд на d4. Третьим чёрные надеются привести ферзя на b6.',
            kk: 'd4 сарбазына тағы бір тас қарады. Қаралар үшінші етіп b6 шаршысына уәзірді әкелмек.',
          },
          arrows: [['c6', 'd4']],
          squares: ['d4'],
        },
        {
          san: 'Bd3',
          lead: {
            en: 'Put the bishop on its best diagonal. Your king can leave the centre right after that.',
            ru: 'Поставьте слона на лучшую диагональ. Сразу после этого король сможет уйти из центра.',
            kk: 'Пілді ең жақсы диагональға қойыңыз. Содан кейін патша орталықтан бірден кете алады.',
          },
          text: {
            en: 'The way to castling is free on move six, and the bishop watches f5 and h7. d4 is guarded by pawn and knight, so there is no hurry anywhere.',
            ru: 'На шестом ходу путь для рокировки свободен, а слон держит f5 и смотрит на h7. d4 защищают пешка и конь, так что спешить некуда.',
            kk: 'Алтыншы жүрісте рокировкаға жол ашық, піл f5 пен h7 шаршыларын бақылайды. d4 сарбазын сарбаз бен ат қорғап тұр, асығудың қажеті жоқ.',
          },
          arrows: [
            ['d3', 'h7'],
            ['e1', 'g1'],
          ],
          squares: ['h7'],
          also: [
            {
              san: 'Be2',
              text: {
                en: 'Nothing wrong with it. But on this square the bishop only guards the knight; from the other one it looks at the black king’s future home.',
                ru: 'Плохого в этом нет. Но здесь слон лишь поддерживает коня, а с другого поля он смотрит на будущий дом чёрного короля.',
                kk: 'Мұның жаманы жоқ. Бірақ мұнда піл атты ғана қолдайды, ал басқа шаршыдан қара патшаның болашақ үйіне қарайды.',
              },
            },
          ],
          wrong: [
            {
              san: 'Bg5',
              text: {
                en: 'The queen comes to b6 and attacks b2, which this bishop was guarding, and then f6 drives it away.',
                ru: 'Ферзь выйдет на b6 и нападёт на b2, которую этот слон защищал, а потом f6 его прогонит.',
                kk: 'Уәзір b6 шаршысына шығып, осы піл қорғап тұрған b2 сарбазына шабуылдайды, кейін f6 пілді қуады.',
              },
            },
          ],
        },
        {
          san: 'Bd7',
          text: {
            en: 'The bishop has made one step and covers the check on b5. So Black may think that the pawn on d4 can now be attacked without fear.',
            ru: 'Слон сделал один шаг и прикрыл поле b5 от шаха. Теперь чёрным кажется, что на d4 можно нападать без опаски.',
            kk: 'Піл бір қадам жасап, b5 шаршысындағы шахты жапты. Енді қараларға d4 сарбазына қорықпай шабуылдауға болатындай көрінеді.',
          },
          arrows: [['d7', 'b5']],
          squares: ['b5'],
        },
        {
          san: 'O-O',
          lead: {
            en: 'Here is your extra move. What do you do with it?',
            ru: 'Вот он, ваш лишний ход. На что его потратить?',
            kk: 'Артық жүрісіңіз осы. Оны неге жұмсайсыз?',
          },
          text: {
            en: 'In the French you would still be guarding d4 at this moment. Here your king is already safe, and you can open the game before Black is ready for it.',
            ru: 'Во французской вы в этот момент ещё защищали бы d4. А здесь король уже в безопасности, и вы можете вскрыть игру раньше, чем чёрные будут готовы.',
            kk: 'Француз қорғанысында бұл сәтте әлі d4 сарбазын қорғап жүрер едіңіз. Мұнда патша қауіпсіз, қаралар дайын болмай тұрып ойынды аша аласыз.',
          },
          arrows: [['f1', 'e1']],
          squares: ['g1'],
          also: [
            {
              san: 'dxc5',
              text: {
                en: 'Bxc5, then b4 wins a move. After castling the same idea is even stronger.',
                ru: 'С:c5, и ход b4 выигрывает время. После рокировки та же мысль ещё сильнее.',
                kk: 'С:c5, кейін b4 бір жүріс ұтады. Рокировкадан соң бұл ой одан да күшті.',
              },
            },
          ],
          wrong: [
            {
              san: 'Bxh7',
              text: {
                en: 'The rook takes. This blow works against a castled king and with a knight that can jump to g5 with check.',
                ru: 'Ладья возьмёт. Такой удар хорош против рокированного короля, когда конь прыгает на g5 с шахом.',
                kk: 'Пілді қара тура алады. Мұндай соққы рокировка жасаған патшаға қарсы, ат g5 шаршысына шахпен секіргенде ғана жақсы.',
              },
            },
          ],
        },
        {
          san: 'Qb6',
          text: {
            en: 'The third attacker of d4 has come. But the queen also stands on a square that your pawns can reach, and the bishop on f8 has not moved.',
            ru: 'Пришёл третий нападающий на d4. Но ферзь встал туда, куда дотянутся ваши пешки, а слон f8 ещё не ходил.',
            kk: 'd4 сарбазына үшінші шабуылдаушы келді. Бірақ уәзір сарбаздарыңыз жететін жерге тұрды, ал f8 пілі әлі қозғалған жоқ.',
          },
          arrows: [
            ['b6', 'd4'],
            ['b6', 'b2'],
          ],
          squares: ['d4', 'b2'],
        },
        {
          san: 'dxc5',
          lead: {
            en: 'Black attacks a pawn three times. Do not guard it: exchange it, so that a black piece has to come where you can chase it.',
            ru: 'На пешку нападают трое. Не защищайте её, а разменяйте, чтобы чёрная фигура пришла туда, где её можно гонять.',
            kk: 'Сарбазға үшеуі шабуылдап тұр. Оны қорғамай, айырбастаңыз: қара тас қууға болатын жерге келсін.',
          },
          text: {
            en: 'The pawn even attacks the queen. Black will take it with the bishop, and then your b-pawn begins to gain time.',
            ru: 'Пешка ещё и нападает на ферзя. Чёрные возьмут её слоном, и тогда ваша пешка b начнёт выигрывать время.',
            kk: 'Сарбаз уәзірге де шабуыл жасап тұр. Қаралар оны пілмен алады, сонда b сарбазыңыз уақыт ұта бастайды.',
          },
          arrows: [
            ['b2', 'b4'],
            ['c5', 'b6'],
          ],
          squares: ['b6'],
          wrong: [
            {
              san: 'a3',
              text: {
                en: 'Too slow: Black exchanges on d4, and the queen stays well placed. The chance was in the pawn on c5.',
                ru: 'Слишком медленно: чёрные разменяются на d4, и ферзь останется на хорошем поле. Шанс был в пешке c5.',
                kk: 'Тым баяу: қаралар d4 шаршысында айырбастайды, уәзірі жақсы орнында қалады. Мүмкіндік c5 сарбазында еді.',
              },
            },
            {
              san: 'Be3',
              text: {
                en: 'The bishop leaves b2, and Black first plays c4 to chase your other bishop, then takes there with the queen.',
                ru: 'Слон оставил b2: чёрные сначала сыграют c4 и прогонят второго слона, а потом возьмут там ферзём.',
                kk: 'Піл b2 сарбазын тастады: қаралар алдымен c4 ойнап, екінші піліңізді қуады, кейін оны уәзірмен алады.',
              },
            },
          ],
        },
        {
          san: 'Bxc5',
          text: {
            en: 'Bishop and queen look at f2 together. That would be a danger with the king on e1; now your rook guards the pawn.',
            ru: 'Слон и ферзь вдвоём смотрят на f2. С королём на e1 это было бы опасно, а теперь пешку стережёт ладья.',
            kk: 'Піл мен уәзір бірге f2 сарбазына қарап тұр. Патша e1 шаршысында тұрса, қауіпті болар еді, енді сарбазды тура күзетеді.',
          },
          arrows: [['c5', 'f2']],
          squares: ['f2'],
        },
        {
          san: 'b4',
          lead: {
            en: 'A black piece stands within reach of your pawns. Gain a move, and room with it.',
            ru: 'Чёрная фигура стоит в пределах досягаемости ваших пешек. Выиграйте ход, а с ним и место.',
            kk: 'Қара тас сарбаздарыңыз жететін жерде тұр. Бір жүріс, онымен бірге орын ұтыңыз.',
          },
          text: {
            en: 'The bishop has to go back, and the next step b5 will drive the knight from c6, which attacks e5. The pawn on c3 supports all this.',
            ru: 'Слону отступать, а следующий шаг, b5, прогонит и коня c6, который бьёт на e5. Всё это держит пешка c3.',
            kk: 'Піл шегінеді, ал келесі b5 қадамы e5 сарбазына шабуылдап тұрған c6 шаршысындағы атты да қуады. Мұның бәрін c3 сарбазы қолдап тұр.',
          },
          arrows: [
            ['b4', 'c5'],
            ['b4', 'b5'],
          ],
          squares: ['c5'],
          wrong: [
            {
              san: 'Qe2',
              text: {
                en: 'It guards e5, but Black answers a5 and keeps the bishop on its fine diagonal. The pawn move was possible only now.',
                ru: 'Пешку e5 защищает, но чёрные ответят a5, и слон останется на прекрасной диагонали. Ход пешкой был возможен только сейчас.',
                kk: 'e5 сарбазын қорғайды, бірақ қаралар a5 деп жауап беріп, пілін тамаша диагональда қалдырады. Сарбаз жүрісі тек қазір мүмкін еді.',
              },
            },
          ],
        },
        {
          san: 'Be7',
          text: {
            en: 'The bishop goes home. It has moved twice to end up on a square it could have reached at once, and Black has not castled.',
            ru: 'Слон вернулся. Он сходил дважды, чтобы оказаться на поле, куда мог пойти сразу, а рокировки у чёрных всё нет.',
            kk: 'Піл қайтты. Бірден бара алатын шаршысына екі жүріс жұмсады, ал қаралар әлі рокировка жасаған жоқ.',
          },
          arrows: [['b4', 'b5']],
          squares: ['e7'],
        },
        {
          san: 'a4',
          lead: {
            en: 'Your two pawns on the left have a knight and a queen in front of them. Support them for the next push.',
            ru: 'Перед двумя вашими пешками слева стоят конь и ферзь. Поддержите их перед следующим рывком.',
            kk: 'Сол жақтағы екі сарбазыңыздың алдында ат пен уәзір тұр. Келесі жүріске дейін оларды қолдаңыз.',
          },
          text: {
            en: 'Now both a5 and b5 are threats: one hits the queen, the other the knight that attacks e5. Black has to give way on one side of the board while the other pieces still sleep.',
            ru: 'Теперь грозит и a5, и b5: один ход бьёт по ферзю, другой — по коню, который нападает на e5. Чёрным приходится отступать, хотя половина фигур ещё спит.',
            kk: 'Енді a5 те, b5 те қауіпті: бірі уәзірге, екіншісі e5 сарбазына шабуылдап тұрған атқа соғады. Тастарының жартысы ұйықтап тұрса да, қаралар шегінуге мәжбүр.',
          },
          arrows: [
            ['a4', 'a5'],
            ['b4', 'b5'],
          ],
          squares: ['a5', 'b5'],
          also: [
            {
              san: 'Nbd2',
              text: {
                en: 'The knight goes to b3 and looks at c5 and d4. The pawn move first asks the queen where she wants to live.',
                ru: 'Конь пойдёт на b3 и посмотрит на c5 и d4. Но сначала пешка спрашивает ферзя, где он собирается жить.',
                kk: 'Ат b3 шаршысына барып, c5 пен d4 шаршыларына қарайды. Бірақ алдымен сарбаз уәзірден қайда тұратынын сұрайды.',
              },
            },
            {
              san: 'Bf4',
              text: {
                en: 'e5 is protected twice. But it can wait a move, while the pawns should go now, with the queen still on b6.',
                ru: 'e5 защищена дважды. Но этот ход можно сделать и позже, а пешками лучше идти, пока ферзь на b6.',
                kk: 'e5 сарбазы екі рет қорғалды. Бірақ оны кейін де жасауға болады, ал уәзір b6 шаршысында тұрғанда сарбаздармен жүрген дұрыс.',
              },
            },
          ],
        },
      ],
      end: {
        text: {
          en: 'You have more room everywhere, and Black has yet to castle. Push b5 when the knight on c6 has no good square, bring your own knight by d2 to b3, and guard e5 with a rook on e1. If Black attacks e5 with f6, do not be afraid: open lines help the side that has castled.',
          ru: 'У вас всюду больше места, а чёрным ещё рокироваться. Двигайте b5, когда у коня c6 не будет хорошего поля, своего коня ведите через d2 на b3, а e5 защитите ладьёй с e1. Ударят чёрные ходом f6 — не бойтесь: открытые линии нужны тому, кто уже рокировался.',
          kk: 'Сізде барлық жерде орын көбірек, ал қаралар әлі рокировка жасаған жоқ. c6 шаршысындағы аттың жақсы шаршысы қалмағанда b5 жүріңіз, өз атыңызды d2 арқылы b3 шаршысына апарыңыз, e5 сарбазын e1 турасымен қорғаңыз. Қаралар f6 жүрісімен соқса, қорықпаңыз: ашық жолдар рокировка жасаған жаққа тиімді.',
        },
        arrows: [
          ['b4', 'b5'],
          ['b1', 'd2'],
          ['d2', 'b3'],
          ['f1', 'e1'],
        ],
        squares: ['e5'],
      },
    },
  ],
  summary: {
    en: 'You gain room in the centre and chase the bishop that Black is so proud of.',
    ru: 'Вы забираете место в центре и гоняете слона, которым чёрные так гордятся.',
    kk: 'Орталықта орын аласыз және қаралар мақтан тұтатын пілді қуасыз.',
  },
};
