import type { Opening } from '../schema';

// The King's Indian Defence for Black: the sharpest of the three answers to 1. d4.
//
// The first five moves are the same against everything, so a learner can play them at once. The
// lines show where the ways part: the closed centre with the race on both wings, the exchange of
// queens with the trick on e4, the early e5, the four pawns (where the blow is c5 and not e5), and
// the London set-up, in which the pawn on e5 forks a bishop and a knight.
export const opening: Opening = {
  id: 'kings-indian-defence',
  summary: {
    en: 'White gets the centre, you get the attack on the king. Sharp play for the patient.',
    ru: 'Белым центр, вам атака на короля. Острая игра для терпеливых.',
    kk: 'Ақтарға орталық, сізге патшаға шабуыл. Сабырлы ойыншыға арналған өткір ойын.',
  },
  idea: [
    {
      text: {
        en: 'You let White put pawns in the centre and look after your king first. The bishop goes to g7, the knight already stands on f6, and castling needs only one move more.',
        ru: 'Вы разрешаете белым занять центр пешками, а сами сначала заботитесь о короле. Слон идёт на g7, конь уже на f6, и до рокировки один шаг.',
        kk: 'Ақтарға орталықты сарбаздармен алуға рұқсат бересіз де, алдымен патшаңыздың қамын ойлайсыз. Піл g7 шаршысына барады, ат f6 шаршысында тұр, рокировкаға бір-ақ қадам қалады.',
      },
      arrows: [
        ['f8', 'g7'],
        ['e8', 'g8'],
      ],
    },
    {
      text: {
        en: 'The bishop on g7 is the heart of the opening. It looks at d4, e5 and further, as far as a1, and every pawn that leaves the diagonal makes it stronger.',
        ru: 'Слон на g7 — сердце дебюта. Он смотрит на e5, d4 и дальше, до самого a1, и с каждой пешкой, ушедшей с диагонали, становится сильнее.',
        kk: 'g7 шаршысындағы піл — дебюттің жүрегі. Ол e5, d4 шаршыларына, одан әрі a1 шаршысына дейін қарайды, диагональдан кеткен әр сарбаз оны күшейте түседі.',
      },
      arrows: [
        ['f8', 'g7'],
        ['g7', 'd4'],
      ],
      squares: ['d4'],
    },
    {
      text: {
        en: 'The centre is not a gift. As soon as you have castled, a pawn strikes at d4: usually e5, prepared by d6, and c5 when White has gone too far forward.',
        ru: 'Центр вы не дарите. Сразу после рокировки ваша пешка бьёт по d4: обычно это e5, подготовленное ходом d6, а если белые зарвались, то c5.',
        kk: 'Орталықты сыйға бермейсіз. Рокировкадан кейін бірден сарбазыңыз d4 сарбазына соққы береді: әдетте d6 жүрісімен дайындалған e5, ал ақтар тым алға кетсе, c5.',
      },
      arrows: [
        ['d7', 'd6'],
        ['e7', 'e5'],
        ['c7', 'c5'],
      ],
    },
    {
      at: { line: 'main', move: '8. d5' },
      text: {
        en: 'If White closes the centre with d5, the board splits in two. White plays on the queenside, you go for the king with f5. Whoever is faster wins.',
        ru: 'Если белые закрывают центр ходом d5, доска делится надвое. Они играют на ферзевом фланге, а вы идёте на короля ходом f5. Кто быстрее, тот и прав.',
        kk: 'Ақтар d5 жүрісімен орталықты жапса, тақта екіге бөлінеді. Олар уәзір қанатында ойнайды, ал сіз f5 жүрісімен патшаға барасыз. Кім тезірек, сол жеңеді.',
      },
      arrows: [
        ['f7', 'f5'],
        ['b2', 'b4'],
      ],
    },
  ],
  plans: {
    white: {
      at: { line: 'main', move: '10. Nd3' },
      text: {
        en: 'White is stronger on the left: b4 and c5 open the c-file, and a rook comes in on it to your pawn on c7. That takes time, though, and nothing there threatens your king.',
        ru: 'Слева белые сильнее: ходы b4 и c5 вскрывают вертикаль c, и по ней ладья приходит к вашей пешке c7. Но на это нужно время, а королю там ничего не грозит.',
        kk: 'Сол жақта ақтар күштірек: b4 пен c5 жүрістері c тік жолын ашады, сол жолмен тура c7 сарбазыңызға келеді. Бірақ оған уақыт керек, ал патшаңызға ол жақтан қауіп жоқ.',
      },
      arrows: [
        ['b2', 'b4'],
        ['c4', 'c5'],
        ['c5', 'd6'],
      ],
    },
    black: {
      at: { line: 'main', move: '10. Nd3' },
      text: {
        en: 'Your pawns march at the white king: f5, then f4, then g5 and g4. The knights follow by g6 and f6. Do not count pawns on the queenside while this goes on: a mate is worth more.',
        ru: 'Ваши пешки идут на белого короля: f5, потом f4, потом g5 и g4. За ними кони через g6 и f6. Пешек на ферзевом фланге в это время не считайте: мат дороже.',
        kk: 'Сарбаздарыңыз ақ патшаға жүреді: f5, сосын f4, одан кейін g5 пен g4. Артынан g6 мен f6 арқылы аттар барады. Бұл кезде уәзір қанатындағы сарбаздарды санамаңыз: мат қымбатырақ.',
      },
      arrows: [
        ['f7', 'f5'],
        ['f5', 'f4'],
        ['g6', 'g5'],
        ['e7', 'g6'],
      ],
    },
  },
  lines: [
    {
      id: 'main',
      kind: 'main',
      title: { en: 'A race on two wings', ru: 'Гонка на двух флангах', kk: 'Екі қанаттағы жарыс' },
      about: {
        en: 'White builds a broad centre and closes it with d5. From then on both sides play on different wings, and the knights make room for the pawns. This is the King’s Indian that people love it for.',
        ru: 'Белые строят широкий центр и закрывают его ходом d5. После этого каждый играет на своём фланге, а кони уступают дорогу пешкам. За это староиндийскую и любят.',
        kk: 'Ақтар кең орталық құрып, оны d5 жүрісімен жабады. Содан бастап әр жақ өз қанатында ойнайды, аттар сарбаздарға жол береді. Ескі үнді қорғанысын осы үшін жақсы көреді.',
      },
      moves: [
        {
          san: 'd4',
          text: {
            en: 'White occupies the centre and will add c4 and e4 if you allow it. In this opening you do allow it, but on your terms.',
            ru: 'Белые занимают центр и добавят c4 и e4, если им позволить. В этом дебюте вы позволите, но на своих условиях.',
            kk: 'Ақтар орталықты алды, рұқсат берсеңіз, c4 пен e4 жүрістерін қосады. Бұл дебютте рұқсат бересіз, бірақ өз шартыңызбен.',
          },
          arrows: [
            ['c2', 'c4'],
            ['e2', 'e4'],
          ],
        },
        {
          san: 'Nf6',
          lead: {
            en: 'Stop the pawn from e2 for the moment, without putting a pawn of your own in the centre.',
            ru: 'Придержите пока пешку e2, но свою в центр не ставьте.',
            kk: 'Әзірге e2 сарбазын тоқтатыңыз, бірақ орталыққа өз сарбазыңызды қоймаңыз.',
          },
          text: {
            en: 'The knight watches e4, so White needs a knight on c3 before the second pawn can come. And your pawns have not told White anything yet.',
            ru: 'Конь следит за e4, и белым сначала нужен конь на c3, а уж потом вторая пешка. Ваши пешки пока ничего не выдали.',
            kk: 'Ат e4 шаршысын бақылайды, екінші сарбазға дейін ақтарға c3 шаршысындағы ат керек. Ал сарбаздарыңыз жоспарыңызды әлі білдірген жоқ.',
          },
          arrows: [
            ['f6', 'e4'],
            ['f6', 'd5'],
          ],
          also: [
            {
              san: 'd5',
              text: {
                en: 'The other main answer: a pawn in the centre at once. That is where the Queen’s Gambit begins, an opening of its own.',
                ru: 'Другой главный ответ: сразу пешка в центре. Так начинается ферзевый гамбит, это отдельный дебют.',
                kk: 'Екінші басты жауап: бірден орталыққа сарбаз. Уәзір гамбиті осылай басталады, ол — жеке дебют.',
              },
            },
            {
              san: 'g6',
              text: {
                en: 'You can begin with this and reach the same position. White may then play e4 at once, though.',
                ru: 'Можно начать и так и прийти к той же позиции. Только белые смогут сразу сыграть e4.',
                kk: 'Осылай бастап, сол позицияға келуге болады. Бірақ онда ақтар e4 жүрісін бірден жасай алады.',
              },
            },
          ],
        },
        {
          san: 'c4',
          text: {
            en: 'The pawn takes d5 away from your pieces and makes room for the queenside. That wing is where White will be stronger later.',
            ru: 'Пешка отнимает у ваших фигур d5 и захватывает место на ферзевом фланге. Именно там белые потом будут сильнее.',
            kk: 'Сарбаз тастарыңыздан d5 шаршысын тартып алып, уәзір қанатында орын алды. Кейін ақтар дәл сол жақта күштірек болады.',
          },
          arrows: [['c4', 'd5']],
        },
        {
          san: 'g6',
          lead: {
            en: 'Your dark-squared bishop dreams of the longest diagonal on the board.',
            ru: 'Чернопольный слон мечтает о самой длинной диагонали доски.',
            kk: 'Қара шаршылы піл тақтаның ең ұзын диагоналін армандайды.',
          },
          text: {
            en: 'The door for the bishop opens. From g7 it will hit the centre from afar and stand beside your king as a guard. On e7 it would do only the second job.',
            ru: 'Дверь для слона открыта. С g7 он издалека бьёт по центру и заодно охраняет короля. На e7 он делал бы только второе.',
            kk: 'Пілге есік ашылды. g7 шаршысынан ол орталықты алыстан көздейді, әрі патшаны күзетеді. e7 шаршысында тек екіншісін істер еді.',
          },
          arrows: [['f8', 'g7']],
          also: [
            {
              san: 'e6',
              text: {
                en: 'A good move that leads to calmer openings, with d5 to follow. The King’s Indian sends the bishop the other way.',
                ru: 'Хороший ход, который ведёт к более спокойным дебютам с d5. В староиндийской слон идёт в другую сторону.',
                kk: 'd5 жүрісі бар тынышырақ дебюттерге апаратын жақсы жүріс. Ескі үнді қорғанысында піл басқа жаққа барады.',
              },
            },
            {
              san: 'd6',
              text: {
                en: 'It belongs to the same family, and you will play it soon. First the bishop gets its way.',
                ru: 'Ход из той же семьи, и скоро вы его сделаете. Сначала дорога слону.',
                kk: 'Сол дебюттің жүрісі, оны жақында жасайсыз. Алдымен пілге жол.',
              },
            },
          ],
        },
        {
          san: 'Nc3',
          text: {
            en: 'Now e4 is really coming: the knight on c3 supports the pawn, and your knight on f6 will not stop it.',
            ru: 'Теперь e4 действительно готово: конь c3 поддержит пешку, и ваш конь f6 её не остановит.',
            kk: 'Енді e4 жүрісі шынымен келе жатыр: c3 шаршысындағы ат сарбазды қолдайды, f6 шаршысындағы атыңыз оны тоқтата алмайды.',
          },
          arrows: [
            ['c3', 'e4'],
            ['e2', 'e4'],
          ],
        },
        {
          san: 'Bg7',
          lead: {
            en: 'The door is open. Bring out the piece it was opened for.',
            ru: 'Дверь открыта. Выводите того, ради кого её открывали.',
            kk: 'Есік ашық. Кім үшін ашылса, соны шығарыңыз.',
          },
          text: {
            en: 'The bishop looks along the whole diagonal, and between king and rook there is nobody left. White may have the centre now: you will be castled before it can hurt you.',
            ru: 'Слон смотрит вдоль всей диагонали, а между королём и ладьёй пусто. Пусть белые берут центр: вы успеете рокироваться раньше, чем он станет опасен.',
            kk: 'Піл бүкіл диагональ бойымен қарайды, патша мен тураның арасы бос. Ақтар орталықты ала берсін: ол қауіпті болғанша рокировка жасап үлгересіз.',
          },
          arrows: [
            ['g7', 'd4'],
            ['e8', 'g8'],
          ],
          also: [
            {
              san: 'd5',
              text: {
                en: 'The Grünfeld Defence: you hit the centre before e4. Very good, and a completely different opening.',
                ru: 'Защита Грюнфельда: вы бьёте по центру до e4. Очень хорошо, но это совсем другой дебют.',
                kk: 'Грюнфельд қорғанысы: e4 жүрісіне дейін орталықты соғасыз. Өте жақсы, бірақ бұл мүлде басқа дебют.',
              },
            },
            {
              san: 'd6',
              text: {
                en: 'The same position comes a move later. We remember the order knight, bishop, pawn, king.',
                ru: 'Та же позиция будет ходом позже. Мы запоминаем порядок: конь, слон, пешка, король.',
                kk: 'Сол позиция бір жүрістен кейін шығады. Біз мына ретті есте сақтаймыз: ат, піл, сарбаз, патша.',
              },
            },
          ],
        },
        {
          san: 'e4',
          text: {
            en: 'Three white pawns stand abreast, and the next step would be e5, right into your knight’s face.',
            ru: 'Три белые пешки стоят рядом, и следующий шаг — e5, прямо на вашего коня.',
            kk: 'Ақтардың үш сарбазы қатар тұр, келесі қадамы — e5, дәл атыңызға қарай.',
          },
          arrows: [
            ['e4', 'e5'],
            ['e5', 'f6'],
          ],
        },
        {
          san: 'd6',
          lead: {
            en: 'White wants to chase your knight with the e-pawn. Guard the square it needs.',
            ru: 'Белые хотят прогнать коня пешкой e. Возьмите под охрану поле, которое ей нужно.',
            kk: 'Ақтар атыңызды e сарбазымен қуғысы келеді. Оған керек шаршыны күзетіңіз.',
          },
          text: {
            en: 'The step to e5 now costs White a pawn or the castling. And the pawn prepares your own e5, the blow this whole set-up is made for.',
            ru: 'Теперь за шаг на e5 белым придётся платить пешкой или рокировкой. А ещё эта пешка готовит ваш собственный ход e5, ради которого всё и строится.',
            kk: 'Енді e5 жүрісі ақтарға сарбаздың не рокировканың құнына түседі. Бұл сарбаз өз e5 жүрісіңізді де дайындайды, бүкіл орналасу сол үшін құрылған.',
          },
          arrows: [
            ['d6', 'e5'],
            ['e7', 'e5'],
          ],
          also: [
            {
              san: 'O-O',
              text: {
                en: 'If e5 comes, the knight steps back to e8 and the pawn can be attacked later. With d6 first nothing comes at all.',
                ru: 'На e5 конь отойдёт на e8, а пешку вы потом подорвёте. Но после d6 она и не пойдёт.',
                kk: 'e5 жүрсе, ат e8 шаршысына шегінеді, сарбазға кейін шабуыл жасайсыз. Бірақ d6 жүрісінен кейін ол мүлде жүрмейді.',
              },
            },
          ],
          wrong: [
            {
              san: 'd5',
              text: {
                en: 'A move too late: with the pawn on e4 White takes twice or pushes past to e5, and the centre rolls over you.',
                ru: 'На ход позже, чем надо: пешка уже на e4, белые возьмут или пройдут на e5, и центр вас раздавит.',
                kk: 'Бір жүріс кеш: сарбаз e4 шаршысында тұр, ақтар алады не e5 шаршысына өтеді, орталық сізді жаншып тастайды.',
              },
            },
          ],
        },
        {
          san: 'Nf3',
          text: {
            en: 'White supports d4 and e5 with the knight and prepares to castle. The centre is still open for your blow.',
            ru: 'Конь поддержал d4 и e5, белые готовят рокировку. Центр пока открыт для вашего удара.',
            kk: 'Ат d4 сарбазы мен e5 шаршысын қолдап, ақтар рокировкаға дайындалды. Орталық әлі соққыңызға ашық.',
          },
          arrows: [
            ['f3', 'd4'],
            ['f3', 'e5'],
          ],
        },
        {
          san: 'O-O',
          lead: {
            en: 'Before you hit the centre, somebody should leave it.',
            ru: 'Прежде чем бить по центру, кое-кому пора из него уйти.',
            kk: 'Орталыққа соққы бермес бұрын одан біреу кетуі керек.',
          },
          text: {
            en: 'The knight on f6, the bishop on g7 and three pawns stand around the king. Now you can afford to open the centre, and the rook is already near the f-file.',
            ru: 'Вокруг короля конь f6, слон g7 и три пешки. Теперь можно вскрывать центр, да и ладья уже встала на вертикаль f.',
            kk: 'Патшаны f6 шаршысындағы ат, g7 пілі және үш сарбаз қоршап тұр. Енді орталықты ашуға болады, тура да f тік жолына шықты.',
          },
          arrows: [['e7', 'e5']],
          squares: ['g8'],
          also: [
            {
              san: 'Nbd7',
              text: {
                en: 'It prepares e5 as well. Castle first and you are free to choose when to strike.',
                ru: 'Тоже готовит e5. Но после рокировки вы сами выберете время удара.',
                kk: 'Ол да e5 жүрісін дайындайды. Бірақ рокировкадан кейін соққы уақытын өзіңіз таңдайсыз.',
              },
            },
            {
              san: 'Bg4',
              text: {
                en: 'The pin on the knight is playable, and d4 gets weaker. Usually you give this bishop for the knight, so keep it for now.',
                ru: 'Связать коня можно, и d4 станет слабее. Но обычно слона потом отдают за коня, так что пока поберегите.',
                kk: 'Атты байлауға болады, d4 әлсірейді. Бірақ әдетте бұл пілді атқа береді, сондықтан әзірге сақтаңыз.',
              },
            },
          ],
        },
        {
          san: 'Be2',
          text: {
            en: 'The bishop makes room for castling and stands modestly. From e2 it looks at g4 and h5, squares you will need for your attack.',
            ru: 'Слон освобождает место для рокировки и встаёт скромно. С e2 он видит g4 и h5 — поля, которые понадобятся вам для атаки.',
            kk: 'Піл рокировкаға орын босатып, қарапайым шаршыға тұрды. e2 шаршысынан ол шабуылға керек g4 пен h5 шаршыларын көреді.',
          },
          arrows: [['e1', 'g1']],
          squares: ['g4', 'h5'],
        },
        {
          san: 'e5',
          lead: {
            en: 'You are castled and prepared. Strike at d4, even if the pawn seems to hang.',
            ru: 'Рокировка сделана, всё готово. Бейте по d4, даже если кажется, что пешка висит.',
            kk: 'Рокировка жасалды, бәрі дайын. Сарбаз қорғаусыз сияқты көрінсе де, d4 сарбазына соққы беріңіз.',
          },
          text: {
            en: 'The blow the whole opening waits for. White cannot win this pawn: after the exchange on e5 and the capture with the knight you answer Nxe4, and the pawn comes back.',
            ru: 'Удар, которого ждал весь дебют. Выиграть эту пешку белые не могут: после размена на e5 и взятия конём вы ответите К:e4 и вернёте своё.',
            kk: 'Бүкіл дебют күткен соққы. Ақтар бұл сарбазды ұта алмайды: e5 шаршысындағы айырбастан кейін атпен алса, сіз К:e4 деп жауап беріп, өзіңіздікін қайтарасыз.',
          },
          arrows: [
            ['e5', 'd4'],
            ['f6', 'e4'],
          ],
          also: [
            {
              san: 'c5',
              text: {
                en: 'Also good, and it leads to another kind of game: the centre closes with d5 and you play against it from the side.',
                ru: 'Тоже хорошо, но игра будет другой: центр закроется ходом d5, и бить по нему вы будете сбоку.',
                kk: 'Бұл да жақсы, бірақ ойын басқаша болады: орталық d5 жүрісімен жабылады, сіз оған бүйірден шабуылдайсыз.',
              },
            },
            {
              san: 'Nbd7',
              text: {
                en: 'It prepares the same blow with one more piece. You do not need the preparation: the trick on e4 protects the pawn.',
                ru: 'Готовит тот же удар ещё одной фигурой. Но подготовка не нужна: пешку защищает фокус на e4.',
                kk: 'Сол соққыны тағы бір таспен дайындайды. Бірақ дайындық керек емес: сарбазды e4 шаршысындағы айла қорғайды.',
              },
            },
          ],
        },
        {
          san: 'O-O',
          text: {
            en: 'White leaves the tension in the centre and brings the king to the wing where your pawns are going to march. Remember that address.',
            ru: 'Белые не снимают напряжения и уводят короля туда, куда скоро пойдут ваши пешки. Запомните этот адрес.',
            kk: 'Ақтар орталықтағы шиеленісті қалдырып, патшасын сарбаздарыңыз баратын жаққа апарды. Осы мекенжайды есте сақтаңыз.',
          },
          squares: ['g1'],
        },
        {
          san: 'Nc6',
          lead: {
            en: 'Ask White what is to happen on d4. Your second knight can do it.',
            ru: 'Спросите белых, что они решили насчёт d4. Это сделает второй конь.',
            kk: 'Ақтардан d4 туралы не шешкенін сұраңыз. Мұны екінші ат істейді.',
          },
          text: {
            en: 'Pawn and knight hit d4 now, and the bishop on g7 stands behind them. White has to decide. If the pawn goes to d5, the centre is closed, and that is the invitation for your attack.',
            ru: 'Теперь d4 бьют пешка и конь, а за ними ещё и слон g7. Белым надо решать, и, если пешка уйдёт на d5, центр закроется, а это приглашение к вашей атаке.',
            kk: 'Енді d4 сарбазын сарбаз бен ат, артынан g7 пілі де көздейді. Ақтар шешім қабылдауы керек: сарбаз d5 шаршысына кетсе, орталық жабылады, ал бұл — шабуылыңызға шақыру.',
          },
          arrows: [
            ['c6', 'd4'],
            ['e5', 'd4'],
          ],
          also: [
            {
              san: 'exd4',
              text: {
                en: 'The bishop on g7 gets its open diagonal at once. The knight move aims at a closed centre and an attack.',
                ru: 'Слону g7 сразу открывается диагональ. А ход конём ведёт к закрытому центру и атаке.',
                kk: 'g7 піліне диагональ бірден ашылады. Ал ат жүрісі жабық орталық пен шабуылға апарады.',
              },
            },
            {
              san: 'Nbd7',
              text: {
                en: 'Solid, and e5 is well guarded. But d4 is left alone, and White is not forced to decide anything.',
                ru: 'Прочно, и e5 надёжно защищена. Но d4 никто не тревожит, и решать белым нечего.',
                kk: 'Берік, e5 сарбазы жақсы қорғалған. Бірақ d4 сарбазын ешкім мазаламайды, ақтарға шешім қабылдаудың қажеті жоқ.',
              },
            },
          ],
          wrong: [
            {
              san: 'Nxe4',
              text: {
                en: 'That trick works only after White has taken on e5. Now the knight on c3 simply takes yours.',
                ru: 'Этот фокус проходит, только когда белые уже взяли на e5. Сейчас конь c3 просто заберёт вашего.',
                kk: 'Бұл айла ақтар e5 сарбазын алғаннан кейін ғана жүреді. Қазір c3 шаршысындағы ат сіздікін ала салады.',
              },
            },
          ],
        },
        {
          san: 'd5',
          text: {
            en: 'White gains space and a move, because your knight is attacked. In return the centre is locked, and no quick blow there can stop you on the other wing.',
            ru: 'Белые выигрывают место и ход: ваш конь под боем. Зато центр заперт, и быстрым ударом там вашу атаку на фланге уже не остановить.',
            kk: 'Ақтар орын мен бір жүріс ұтты: атыңыз шабуыл астында. Есесіне орталық құлыпталды, енді ол жерден шабуылыңызды тез тоқтата алмайды.',
          },
          arrows: [['d5', 'c6']],
          squares: ['e4', 'd5', 'e5', 'd6'],
        },
        {
          san: 'Ne7',
          lead: {
            en: 'The knight must move. On which wing will you need it?',
            ru: 'Коню надо уходить. На каком фланге он вам понадобится?',
            kk: 'Ат кетуі керек. Ол сізге қай қанатта керек болады?',
          },
          text: {
            en: 'The knight goes towards the white king: from here it helps f5 and later jumps to g6. On the queenside it would only stand in White’s way for a while.',
            ru: 'Конь идёт поближе к белому королю: отсюда он поддержит f5, а потом прыгнет на g6. На ферзевом фланге он только ждал бы, пока его прогонят.',
            kk: 'Ат ақ патшаға жақындайды: осы жерден f5 жүрісін қолдап, кейін g6 шаршысына секіреді. Уәзір қанатында ол тек қуылғанын күтер еді.',
          },
          arrows: [
            ['e7', 'f5'],
            ['e7', 'g6'],
            ['f7', 'f5'],
          ],
          wrong: [
            {
              san: 'Na5',
              text: {
                en: 'On the edge the knight is caught: White plays b4, and it has no square to go to.',
                ru: 'На краю доски коня поймают: белые сыграют b4, и уйти ему некуда.',
                kk: 'Тақтаның шетінде ат ұсталады: ақтар b4 жүреді, ал оның баратын жері жоқ.',
              },
            },
            {
              san: 'Nb8',
              text: {
                en: 'Back to the start: two moves with this knight for nothing. White uses them on the queenside.',
                ru: 'Назад, на старт: два хода конём пропали. Белые потратят их на ферзевый фланг.',
                kk: 'Басына қайту: атпен жасалған екі жүріс босқа кетті. Ақтар оларды уәзір қанатына жұмсайды.',
              },
            },
          ],
        },
        {
          san: 'Ne1',
          text: {
            en: 'White clears the way for f3, which will hold e4, and sends the knight to d3, from where it supports c5.',
            ru: 'Белые освобождают дорогу пешке f: на f3 она удержит e4. А конь через d3 поддержит ход c5.',
            kk: 'Ақтар f сарбазына жол ашты: ол f3 шаршысында e4 сарбазын ұстайды. Ал ат d3 арқылы c5 жүрісін қолдайды.',
          },
          arrows: [
            ['e1', 'd3'],
            ['f2', 'f3'],
          ],
        },
        {
          san: 'Nd7',
          lead: {
            en: 'Your f-pawn wants to march. Who is standing in its way?',
            ru: 'Пешка f хочет в поход. Кто стоит у неё на дороге?',
            kk: 'f сарбазы жорыққа шыққысы келеді. Жолында кім тұр?',
          },
          text: {
            en: 'The road for f5 is free. And from here the knight slows down White’s c5, so it works on both wings for a moment.',
            ru: 'Дорога для f5 свободна. А ещё отсюда конь мешает белым сыграть c5, так что пока он работает на оба фланга.',
            kk: 'f5 жүрісіне жол ашық. Оның үстіне ат осы жерден ақтардың c5 жүрісіне кедергі жасайды, яғни әзірге екі қанатқа да жұмыс істейді.',
          },
          arrows: [
            ['f7', 'f5'],
            ['d7', 'c5'],
          ],
          also: [
            {
              san: 'Ne8',
              text: {
                en: 'Clears the way just as well and guards d6. From d7 the knight also looks at c5, where White wants to break through.',
                ru: 'Тоже освобождает дорогу и держит d6. Но с d7 конь смотрит ещё и на c5, куда рвутся белые.',
                kk: 'Жолды солай босатып, d6 сарбазын қорғайды. Бірақ d7 шаршысынан ат ақтар ұмтылған c5 шаршысына да қарайды.',
              },
            },
            {
              san: 'a5',
              text: {
                en: 'It makes b4 harder for White. You can afford it, but the attack starts a move later.',
                ru: 'Белым труднее сыграть b4. Можно себе позволить, но атака начнётся ходом позже.',
                kk: 'Ақтарға b4 жүру қиындайды. Болады, бірақ шабуыл бір жүріс кеш басталады.',
              },
            },
          ],
        },
        {
          san: 'Nd3',
          text: {
            en: 'The knight has arrived and looks at c5 and b4. White’s queenside is ready to move, so it is high time for yours.',
            ru: 'Конь на месте и смотрит на c5 и b4. Ферзевый фланг белых готов к движению — пора и вам.',
            kk: 'Ат орнына жетіп, c5 пен b4 шаршыларына қарайды. Ақтардың уәзір қанаты қозғалуға дайын, сізге де кірісетін уақыт келді.',
          },
          arrows: [
            ['d3', 'c5'],
            ['d3', 'b4'],
          ],
        },
        {
          san: 'f5',
          lead: {
            en: 'The road is clear. Start the march on the white king.',
            ru: 'Дорога свободна. Начинайте поход на белого короля.',
            kk: 'Жол ашық. Ақ патшаға қарай жорықты бастаңыз.',
          },
          text: {
            en: 'You attack e4 and wake the rook on f8. If White takes, you take back and keep pawns in the centre. If White holds with f3, the pawn goes on to f4 and shuts the way of the bishop on c1.',
            ru: 'Вы бьёте на e4 и будите ладью f8. Возьмут — возьмёте в ответ, и центр останется вашим. Укрепят ходом f3 — пешка пойдёт дальше, на f4, и закроет дорогу слону c1.',
            kk: 'e4 сарбазына соққы беріп, f8 турасын оятасыз. Алса, қайтарып аласыз, орталықта сарбаздарыңыз қалады. f3 жүрісімен бекітсе, сарбаз f4 шаршысына барып, c1 пілінің жолын жабады.',
          },
          arrows: [
            ['f5', 'e4'],
            ['f5', 'f4'],
          ],
          also: [
            {
              san: 'a5',
              text: {
                en: 'A good brake on b4. But your trump is the other wing, so lead with it now.',
                ru: 'Хороший тормоз против b4. Но ваш козырь на другом фланге, с него и ходите.',
                kk: 'b4 жүрісіне қарсы жақсы тежегіш. Бірақ сіздің күшіңіз екінші қанатта, содан бастаңыз.',
              },
            },
            {
              san: 'b6',
              text: {
                en: 'It holds up c5 once more. Sensible, only White is not yet threatening it, and the attack waits.',
                ru: 'Ещё раз мешает ходу c5. Разумно, но пока он не грозит, а атака ждёт.',
                kk: 'c5 жүрісіне тағы бір кедергі. Орынды, бірақ ол әзірге қауіп емес, ал шабуыл күтіп қалады.',
              },
            },
          ],
        },
      ],
      end: {
        text: {
          en: 'White has more space, so do not sit still: this position lives from your attack. Next f4, then g5, h5 and g4, with the knight on g6 and the rook on f7. Leave the bishop on c8 at home; it is needed when g4 comes. Exchange queens only if White’s attack on c7 is faster.',
          ru: 'У белых больше места, поэтому не стойте: эта позиция живёт вашей атакой. Дальше f4, потом g5, h5 и g4, конь на g6, ладья на f7. Слона c8 пока не трогайте: он понадобится, когда дойдёт до g4. Менять ферзей стоит, только если белые успевают раньше.',
          kk: 'Ақтардың орны кеңірек, сондықтан тоқтамаңыз: бұл позиция шабуылыңызбен тірі. Әрі қарай f4, сосын g5, h5 және g4, ат g6 шаршысында, тура f7 шаршысында. c8 піліне әзірге тиіспеңіз: ол g4 жүрісінде керек. Уәзірлерді ақтар бұрын үлгерсе ғана айырбастаңыз.',
        },
        arrows: [
          ['f5', 'f4'],
          ['g6', 'g5'],
          ['e7', 'g6'],
          ['f8', 'f7'],
        ],
      },
    },
    {
      id: 'queens-exchanged',
      kind: 'line',
      title: {
        en: 'White exchanges queens',
        ru: 'Белые меняют ферзей',
        kk: 'Ақтар уәзір айырбастайды',
      },
      about: {
        en: 'White does not like your attack, takes on e5, exchanges queens and wins a pawn. Or so it looks. With one jump of the knight you get it back and stand well. Without this trick the move e5 would not be possible at all.',
        ru: 'Белым не нравится ваша атака: они берут на e5, меняют ферзей и выигрывают пешку. Так кажется. Одним прыжком коня вы её возвращаете и стоите хорошо. Без этого приёма хода e5 вообще бы не было.',
        kk: 'Ақтарға шабуылыңыз ұнамайды: олар e5 сарбазын алып, уәзір айырбастап, бір сарбаз ұтады. Солай көрінеді. Аттың бір секіруімен оны қайтарып, жақсы тұрасыз. Бұл тәсілсіз e5 жүрісі мүлде болмас еді.',
      },
      from: { line: 'main', move: '6... e5' },
      moves: [
        {
          san: 'dxe5',
          text: {
            en: 'White opens the centre and hopes for an easy endgame. But the pawn has left d4, and that is the square your bishop always wanted to see empty.',
            ru: 'Белые вскрывают центр и надеются на лёгкий эндшпиль. Но пешка ушла с d4, а ваш слон только этого и ждал.',
            kk: 'Ақтар орталықты ашып, оңай эндшпильге үміттенеді. Бірақ сарбаз d4 шаршысынан кетті, ал піліңіз дәл осыны күткен.',
          },
          arrows: [['e5', 'f6']],
          squares: ['d4'],
        },
        {
          san: 'dxe5',
          lead: {
            en: 'Your knight is attacked. Take back, and see what happens to the d-file.',
            ru: 'Ваш конь под боем. Возьмите назад и посмотрите, что стало с вертикалью d.',
            kk: 'Атыңыз шабуыл астында. Қайтарып алып, d тік жолына не болғанын қараңыз.',
          },
          text: {
            en: 'The pawn is back, and the queens face each other. An exchange does not worry you: your king is castled and your rook takes back.',
            ru: 'Пешка вернулась, ферзи смотрят друг на друга. Размен вас не пугает: король рокирован, а назад возьмёт ладья.',
            kk: 'Сарбаз қайтты, уәзірлер бір-біріне қарап тұр. Айырбас қорқынышты емес: патшаңыз рокировкада, тура қайтарып алады.',
          },
          arrows: [
            ['f8', 'd8'],
            ['d8', 'd1'],
          ],
          wrong: [
            {
              san: 'Ng4',
              text: {
                en: 'The knight attacks e5, but White can take on d6 as well. You are a pawn down for nothing.',
                ru: 'Конь нападает на e5, но белые возьмут ещё и на d6. Вы останетесь без пешки ни за что.',
                kk: 'Ат e5 сарбазына шабуыл жасайды, бірақ ақтар d6 сарбазын да алады. Сарбаздан босқа айырыласыз.',
              },
            },
          ],
        },
        {
          san: 'Qxd8',
          text: {
            en: 'The queens leave the board. White’s idea: your rook goes to d8, and then nobody protects e5.',
            ru: 'Ферзи сходят с доски. Мысль белых: ладья уйдёт на d8, и пешку e5 никто не защитит.',
            kk: 'Уәзірлер тақтадан кетті. Ақтардың ойы: тура d8 шаршысына барады да, e5 сарбазын ешкім қорғамайды.',
          },
          arrows: [['f3', 'e5']],
          squares: ['e5'],
        },
        {
          san: 'Rxd8',
          lead: {
            en: 'Take back with the piece that gets an open file by it.',
            ru: 'Возьмите той фигурой, которой достанется открытая вертикаль.',
            kk: 'Ашық тік жолға шығатын таспен қайтарып алыңыз.',
          },
          text: {
            en: 'The rook owns the only open file at once. White’s king has not castled, and that will count when the knights begin to jump.',
            ru: 'Ладья сразу владеет единственной открытой вертикалью. А белый король ещё не рокировался, и это скажется, когда запрыгают кони.',
            kk: 'Тура жалғыз ашық жолды бірден иеленді. Ақ патша әлі рокировка жасаған жоқ, аттар секіре бастағанда бұл білінеді.',
          },
          arrows: [['d8', 'd2']],
        },
        {
          san: 'Nxe5',
          text: {
            en: 'White takes the pawn. Look at the diagonal now: your bishop on g7, your knight on f6, the white knight on e5, all in one line.',
            ru: 'Белые берут пешку. А теперь взгляните на диагональ: ваш слон g7, ваш конь f6 и белый конь e5 стоят на одной линии.',
            kk: 'Ақтар сарбазды алды. Енді диагональға қараңыз: g7 піліңіз, f6 шаршысындағы атыңыз және e5 шаршысындағы ақ ат бір сызықта тұр.',
          },
          arrows: [['g7', 'e5']],
          squares: ['g7', 'f6', 'e5'],
        },
        {
          san: 'Nxe4',
          lead: {
            en: 'One of your pieces blocks your bishop. Let it jump away with a capture.',
            ru: 'Одна ваша фигура загораживает слону дорогу. Пусть отпрыгнет со взятием.',
            kk: 'Бір тасыңыз пілдің жолын жауып тұр. Ол бірдеңе алып секірсін.',
          },
          text: {
            en: 'A discovered attack: the bishop on g7 now hits e5, and the knight has a pawn in its pocket. If White takes the knight, you take the other one.',
            ru: 'Вскрытое нападение: слон g7 теперь бьёт на e5, а конь уже взял пешку. Заберут коня — вы заберёте другого.',
            kk: 'Ашық шабуыл: g7 пілі енді e5 шаршысындағы атқа шабуыл жасайды, ал атыңыз сарбаз алып үлгерді. Атыңызды алса, сіз екіншісін аласыз.',
          },
          arrows: [
            ['g7', 'e5'],
            ['e4', 'c3'],
          ],
          also: [
            {
              san: 'Re8',
              text: {
                en: 'The rook attacks the knight and gets the pawn back as well. The jump to the centre does it with more force.',
                ru: 'Ладья нападает на коня и тоже вернёт пешку. Но прыжок в центр делает это энергичнее.',
                kk: 'Тура атқа шабуыл жасап, сарбазды да қайтарады. Бірақ орталыққа секіру мұны пәрмендірек істейді.',
              },
            },
          ],
        },
        {
          san: 'Nxe4',
          text: {
            en: 'White takes your knight. But the white knight on e5 is now attacked by the bishop and has no protection.',
            ru: 'Белые берут вашего коня. Но их собственный конь e5 под ударом слона и без защиты.',
            kk: 'Ақтар атыңызды алды. Бірақ e5 шаршысындағы өз аттарына піл шабуыл жасап тұр, ал оны ешкім қорғамайды.',
          },
          arrows: [['g7', 'e5']],
          squares: ['e5'],
        },
        {
          san: 'Bxe5',
          lead: {
            en: 'Settle the account on the long diagonal.',
            ru: 'Закройте счёт на длинной диагонали.',
            kk: 'Ұзын диагональда есепті теңестіріңіз.',
          },
          text: {
            en: 'A knight for a knight, a pawn for a pawn. Your bishop stands in the middle of the board and looks at b2 and h2: nobody chases it, because the white centre pawns are gone.',
            ru: 'Конь за коня, пешка за пешку. Ваш слон стоит посреди доски и смотрит на b2 и h2, а гнать его некому: центральных пешек у белых нет.',
            kk: 'Атқа ат, сарбазға сарбаз. Піліңіз тақтаның ортасында тұр, b2 мен h2 сарбаздарына қарайды, ал оны қуатын ешкім жоқ: ақтардың орталық сарбаздары кеткен.',
          },
          arrows: [
            ['e5', 'b2'],
            ['e5', 'h2'],
          ],
          also: [
            {
              san: 'Re8',
              text: {
                en: 'A clever wait: the pin on the e-file will win the piece back too. Taking at once is easier to handle.',
                ru: 'Хитрое ожидание: связка по вертикали e тоже вернёт фигуру. Но взять сразу проще.',
                kk: 'Айлалы күту: e тік жолындағы байлам да тасты қайтарады. Бірақ бірден алу оңайырақ.',
              },
            },
          ],
        },
      ],
      end: {
        text: {
          en: 'A level endgame with a fine bishop for you. The knight goes to c6 and d4, the bishop from c8 to f5, and the rooks to d8 and e8. If White plays Bg5 against your rook, answer Rd4 and attack the knight on e4 in turn.',
          ru: 'Равный эндшпиль, и слон у вас отличный. Коня ведите через c6 на d4, слона c8 на f5, ладьи на d8 и e8. Если белые нападут на ладью ходом Сg5, ответьте Лd4 и сами нападите на коня e4.',
          kk: 'Тең эндшпиль, піліңіз тамаша. Атты c6 арқылы d4 шаршысына, c8 пілін f5 шаршысына, тураларды d8 мен e8 шаршыларына қойыңыз. Ақтар Сg5 жүрісімен тураға шабуылдаса, Лd4 деп жауап беріп, e4 шаршысындағы атқа өзіңіз шабуыл жасаңыз.',
        },
        arrows: [
          ['b8', 'c6'],
          ['c6', 'd4'],
          ['c8', 'f5'],
          ['d8', 'd4'],
        ],
      },
    },
    {
      id: 'early-e5',
      kind: 'trap',
      title: {
        en: 'White rushes: 5. e5',
        ru: 'Белые торопятся: 5. e5',
        kk: 'Ақтар асығады: 5. e5',
      },
      about: {
        en: 'White sees the knight on f6 and pushes the pawn at it before anything else is out. It scares many players. Take, exchange queens, and the white king stands in the open with two weak pawns around him.',
        ru: 'Белые видят коня f6 и толкают на него пешку, пока остальные фигуры дома. Многих это пугает. Возьмите, разменяйте ферзей — и белый король окажется на виду, а рядом две слабые пешки.',
        kk: 'Ақтар f6 шаршысындағы атты көріп, басқа тастары шықпай жатып, оған сарбазын жібереді. Бұл көбін қорқытады. Алып, уәзір айырбастаңыз: ақ патша ашықта қалады, жанында екі әлсіз сарбаз тұрады.',
      },
      from: { line: 'main', move: '4... d6' },
      moves: [
        {
          san: 'e5',
          mistake: true,
          text: {
            en: 'An attack without an army, and therefore a mistake: the pawn is attacked by yours on d6, and behind it only d4 stands ready.',
            ru: 'Атака без войска, а потому ошибка: пешку уже бьёт ваша d6, а поддерживает её одна d4.',
            kk: 'Әскерсіз шабуыл, сондықтан бұл — қате: сарбазға d6 сарбазыңыз шабуыл жасап тұр, ал оны жалғыз d4 сарбазы қолдайды.',
          },
          arrows: [
            ['e5', 'f6'],
            ['d6', 'e5'],
          ],
        },
        {
          san: 'dxe5',
          lead: {
            en: 'Do not move the attacked knight. First ask what the pawn itself is worth.',
            ru: 'Не спешите уводить коня. Сначала проверьте, чего стоит сама пешка.',
            kk: 'Атты әкетуге асықпаңыз. Алдымен сарбаздың өзі неге тұратынын тексеріңіз.',
          },
          text: {
            en: 'You take first, and the d-file opens. If White takes back, the queens meet, and the one who has castled or can still castle is better off: that is you.',
            ru: 'Вы берёте первым, и вертикаль d открывается. Если белые возьмут назад, встретятся ферзи, а их размен выгоден тому, кто сохранит рокировку, — вам.',
            kk: 'Алдымен сіз аласыз, d тік жолы ашылады. Ақтар қайтарып алса, уәзірлер кездеседі, ал олардың айырбасы рокировкасын сақтаған жаққа, яғни сізге тиімді.',
          },
          arrows: [['e5', 'd4']],
          squares: ['d8', 'd1'],
          wrong: [
            {
              san: 'Nfd7',
              text: {
                en: 'The knight runs, and White may keep the big centre or exchange in peace. You had something better than running.',
                ru: 'Конь убегает, и белые спокойно сохраняют центр или меняются. А у вас было кое-что получше бегства.',
                kk: 'Ат қашады, ақтар орталығын сақтайды не алаңсыз айырбастайды. Қашудан жақсырақ жүріс бар еді.',
              },
            },
            {
              san: 'Ng8',
              text: {
                en: 'Back home on move five. White would gladly play against somebody who undoes his own moves.',
                ru: 'Домой на пятом ходу. Белые рады сопернику, который сам берёт свои ходы назад.',
                kk: 'Бесінші жүрісте үйге қайту. Өз жүрісін өзі жоятын қарсыласқа ақтар қуанады.',
              },
            },
          ],
        },
        {
          san: 'dxe5',
          text: {
            en: 'White takes back and attacks the knight again. The pawn on e5 looks proud, but its support from d4 is gone.',
            ru: 'Белые взяли назад и снова напали на коня. Пешка e5 выглядит гордо, но опоры на d4 у неё больше нет.',
            kk: 'Ақтар қайтарып алып, атқа тағы шабуыл жасады. e5 сарбазы асқақ көрінеді, бірақ d4 шаршысындағы тірегі енді жоқ.',
          },
          arrows: [
            ['e5', 'f6'],
            ['d8', 'd1'],
          ],
        },
        {
          san: 'Qxd1+',
          lead: {
            en: 'The knight can wait one move, if the move is a check.',
            ru: 'Конь подождёт один ход, если этот ход — шах.',
            kk: 'Жүріс шах болса, ат бір жүріс күте алады.',
          },
          text: {
            en: 'With check, so your knight is safe for the moment. If the king takes back, he will never castle and f2 loses its guard. If the knight does, put yours on h5 and undermine e5 with the pawn move f6.',
            ru: 'С шахом, поэтому коню пока ничего не грозит. Возьмут королём — он больше не рокируется, а f2 останется без защиты. Возьмут конём — отведите своего на h5 и подорвите e5 ходом f6.',
            kk: 'Шахпен, сондықтан әзірге атқа қауіп жоқ. Патшамен алса, ол енді рокировка жасай алмайды, f2 сарбазы қорғаусыз қалады. Атпен алса, өз атыңызды h5 шаршысына апарып, e5 сарбазына f6 жүрісімен соққы беріңіз.',
          },
          arrows: [['d1', 'e1']],
          wrong: [
            {
              san: 'Ng4',
              text: {
                en: 'White takes your queen with check, and it is your king who can no longer castle. Take first.',
                ru: 'Белые возьмут ферзя с шахом, и рокировку потеряет уже ваш король. Берите первым.',
                kk: 'Ақтар уәзіріңізді шахпен алады, сонда рокировкадан сіздің патшаңыз айырылады. Бірінші болып алыңыз.',
              },
            },
          ],
        },
        {
          san: 'Kxd1',
          mistake: true,
          text: {
            en: 'It feels natural, and it is a mistake: the king has left f2 without a guard and can never castle. The knight should have taken back.',
            ru: 'Кажется естественным, но это ошибка: король бросил пешку f2 и рокироваться уже не сможет. Брать надо было конём.',
            kk: 'Табиғи көрінеді, бірақ бұл — қате: патша f2 сарбазын қорғаусыз қалдырды және енді рокировка жасай алмайды. Атпен алу керек еді.',
          },
          arrows: [['f6', 'g4']],
          squares: ['f2', 'e5'],
        },
        {
          san: 'Ng4',
          lead: {
            en: 'Your knight is attacked, and two white pawns are loose. Find the jump that hits both.',
            ru: 'Ваш конь под боем, а у белых две слабые пешки. Найдите прыжок, который бьёт обе.',
            kk: 'Атыңыз шабуыл астында, ал ақтардың екі сарбазы қорғаусыз. Екеуіне бірден шабуыл жасайтын секіруді табыңыз.',
          },
          text: {
            en: 'A fork: f2 and e5. Taking on f2 would be a check and would also hit the rook on h1, so White has to see to that first.',
            ru: 'Вилка: f2 и e5. Взятие на f2 будет с шахом и с нападением на ладью h1, поэтому сначала белым придётся спасать именно её.',
            kk: 'Шанышқы: f2 мен e5. f2 сарбазын алу шах болады, әрі h1 турасына шабуыл жасайды, сондықтан ақтар алдымен соны ойлауы керек.',
          },
          arrows: [
            ['g4', 'f2'],
            ['g4', 'e5'],
            ['f2', 'h1'],
          ],
          wrong: [
            {
              san: 'Nfd7',
              text: {
                en: 'The knight attacks e5 from here too, but White holds it with f4, and f2 is not in danger.',
                ru: 'Отсюда конь тоже бьёт на e5, но белые удержат её ходом f4, а f2 ничто не грозит.',
                kk: 'Бұл жерден де ат e5 сарбазына шабуыл жасайды, бірақ ақтар оны f4 жүрісімен ұстайды, ал f2 сарбазына қауіп жоқ.',
              },
            },
          ],
        },
        {
          san: 'Ke1',
          text: {
            en: 'The king goes back to guard f2. That is his second move already, and the rook on h1 will need many more to get into the game.',
            ru: 'Король вернулся охранять f2. Это уже второй его ход, а ладье h1 до игры ещё далеко.',
            kk: 'Патша f2 сарбазын күзетуге қайтты. Бұл оның екінші жүрісі, ал h1 турасы ойынға әлі жақында қосыла алмайды.',
          },
          arrows: [['e1', 'f2']],
        },
        {
          san: 'Nxe5',
          lead: {
            en: 'One of the two pawns is guarded again. The other is not.',
            ru: 'Одну из двух пешек снова охраняют. А другую нет.',
            kk: 'Екі сарбаздың бірі қайтадан қорғалды. Ал екіншісі жоқ.',
          },
          text: {
            en: 'A healthy extra pawn, and the knight looks at c4 as well. The bishop on g7 stands right behind it and waits for its turn.',
            ru: 'Здоровая лишняя пешка, а конь смотрит ещё и на c4. Прямо за ним своей очереди ждёт слон g7.',
            kk: 'Таза артық сарбаз, ат c4 сарбазына да қарап тұр. Дәл артында g7 пілі өз кезегін күтеді.',
          },
          arrows: [['e5', 'c4']],
          wrong: [
            {
              san: 'Bxe5',
              text: {
                en: 'A pawn, but f4 attacks the bishop and h3 the knight, and you only run. The knight takes better: it leaves g4 at once.',
                ru: 'Пешка ваша, но f4 нападёт на слона, h3 — на коня, и вам придётся только убегать. Лучше брать конём: он сразу уйдёт с g4.',
                kk: 'Сарбаз сіздікі, бірақ f4 пілге, h3 атқа шабуыл жасайды, сіз тек қашасыз. Атпен алған жақсы: ол g4 шаршысынан бірден кетеді.',
              },
            },
            {
              san: 'Nc6',
              text: {
                en: 'It attacks e5 once more, but White protects the pawn with f4. It is free now, so take it now.',
                ru: 'Ещё одно нападение на e5, но белые защитят её ходом f4. Сейчас она бесплатна — сейчас и берите.',
                kk: 'e5 сарбазына тағы бір шабуыл, бірақ ақтар оны f4 жүрісімен қорғайды. Ол қазір тегін, қазір алыңыз.',
              },
            },
          ],
        },
        {
          san: 'f4',
          text: {
            en: 'White chases the knight and hopes for some room. But every pawn move opens a window beside the king on e1.',
            ru: 'Белые гонят коня и надеются отвоевать место. Но каждый ход пешкой оголяет короля e1.',
            kk: 'Ақтар атты қуып, орын алуға үміттенеді. Бірақ сарбаздың әр жүрісі e1 шаршысындағы патшаны ашып береді.',
          },
          arrows: [['f4', 'e5']],
          squares: ['e1'],
        },
        {
          san: 'Nec6',
          lead: {
            en: 'Retreat, but with a plan: which central square would this knight like to see next?',
            ru: 'Отступите, но с умыслом: в какое центральное поле коню хотелось бы прыгнуть потом?',
            kk: 'Шегініңіз, бірақ оймен: ат содан кейін орталықтағы қай шаршыға секіргісі келеді?',
          },
          text: {
            en: 'From c6 the knight has d4 in view, and from d4 it would fork king and rook on c2. The diagonal of the bishop on g7 is open as far as b2 as well.',
            ru: 'С c6 конь видит d4, а оттуда грозит вилкой на c2 — королю и ладье. Да и диагональ слона g7 теперь открыта до самой b2.',
            kk: 'c6 шаршысынан ат d4 шаршысын көреді, ал одан c2 шаршысында патша мен тураға шанышқы қою қаупі бар. g7 пілінің диагоналі де b2 сарбазына дейін ашылды.',
          },
          arrows: [
            ['c6', 'd4'],
            ['d4', 'c2'],
            ['g7', 'c3'],
          ],
          also: [
            {
              san: 'Ned7',
              text: {
                en: 'Safe, and c5 comes within reach. On c6 the knight is closer to d4 and c2.',
                ru: 'Надёжно, и рядом поле c5. Но с c6 коню ближе до d4 и c2.',
                kk: 'Сенімді, c5 шаршысы да жақын. Бірақ c6 шаршысынан d4 пен c2 жақынырақ.',
              },
            },
          ],
          wrong: [
            {
              san: 'Nbc6',
              text: {
                en: 'To protect the knight is not enough: a pawn attacks it. White takes on e5, and you get only a pawn for a knight.',
                ru: 'Защитить коня мало: на него напала пешка. Белые возьмут на e5, и за коня вы получите лишь пешку.',
                kk: 'Атты қорғау жеткіліксіз: оған сарбаз шабуыл жасады. Ақтар e5 шаршысында алады, ат үшін бір ғана сарбаз аласыз.',
              },
            },
            {
              san: 'Nxc4',
              text: {
                en: 'A second pawn, but the bishop from f1 takes the knight. That is where greed ends in this line.',
                ru: 'Вторая пешка, но слон f1 заберёт коня. На этом жадность и кончится.',
                kk: 'Екінші сарбаз, бірақ f1 пілі атты алады. Ашкөздік осымен бітеді.',
              },
            },
          ],
        },
      ],
      end: {
        text: {
          en: 'A pawn up in an endgame, with the better pieces. Jump to d4 when you can, castle and put a rook on d8. The other knight goes by a6 to c5 or b4. The white king will stand in the way of his own rooks for a long time.',
          ru: 'Лишняя пешка в эндшпиле и лучшие фигуры. При случае прыгайте на d4, рокируйтесь и ставьте ладью на d8. Второй конь пойдёт через a6 на c5 или b4. А белый король ещё долго будет мешать своим ладьям.',
          kk: 'Эндшпильде артық сарбаз және жақсырақ тастар. Реті келсе, d4 шаршысына секіріңіз, рокировка жасап, тураны d8 шаршысына қойыңыз. Екінші ат a6 арқылы c5 не b4 шаршысына барады. Ал ақ патша өз тураларына ұзақ уақыт кедергі болады.',
        },
        arrows: [
          ['c6', 'd4'],
          ['e8', 'g8'],
          ['b8', 'a6'],
          ['a6', 'c5'],
        ],
      },
    },
    {
      id: 'four-pawns',
      kind: 'line',
      title: {
        en: 'Four pawns in a row: 5. f4',
        ru: 'Четыре пешки в ряд: 5. f4',
        kk: 'Қатар тұрған төрт сарбаз: 5. f4',
      },
      about: {
        en: 'White wants everything and puts a fourth pawn beside the others. It looks frightening. But pawns need pieces behind them, and White has only one out. Here you do not wait for e5: you break the row with c5.',
        ru: 'Белые хотят всего и ставят рядом четвёртую пешку. Выглядит грозно. Но за пешками нужны фигуры, а вышла пока одна. Здесь вы не готовите e5, а ломаете этот ряд ходом c5.',
        kk: 'Ақтар бәрін қалайды да, қатарға төртінші сарбазын қояды. Қорқынышты көрінеді. Бірақ сарбаздардың артында тастар керек, ал әзірге біреуі ғана шықты. Мұнда e5 жүрісін дайындамайсыз, бұл қатарды c5 жүрісімен бұзасыз.',
      },
      from: { line: 'main', move: '4... d6' },
      moves: [
        {
          san: 'f4',
          text: {
            en: 'Four pawns side by side. The threat is e5, and this time f4 would support it. The other side of the coin: White has spent another move without bringing out a piece.',
            ru: 'Четыре пешки плечом к плечу. Грозит e5, и на этот раз её поддержит f4. Обратная сторона: белые потратили ещё один ход, а новых фигур в игре нет.',
            kk: 'Төрт сарбаз иық тірестіріп тұр. Қаупі — e5, бұл жолы оны f4 сарбазы қолдайды. Екінші жағы: ақтар тағы бір жүріс жұмсады, ал ойынға жаңа тас қосылған жоқ.',
          },
          arrows: [
            ['e4', 'e5'],
            ['f4', 'e5'],
          ],
        },
        {
          san: 'O-O',
          lead: {
            en: 'Four pawns do not give mate. Put your house in order before you hit them.',
            ru: 'Четыре пешки мата не дают. Наведите порядок у себя, а потом бейте.',
            kk: 'Төрт сарбаз мат қоймайды. Алдымен өз үйіңізді реттеп, сосын соққы беріңіз.',
          },
          text: {
            en: 'The king is safe, and you can open the game without fear. Nothing in White’s row threatens you so far, and White has yet to bring out both bishops.',
            ru: 'Король в безопасности, и вскрывать игру можно без страха. Пока этот пешечный ряд вам не грозит, а у белых дома ещё оба слона.',
            kk: 'Патша қауіпсіз, енді ойынды қорықпай ашуға болады. Әзірге бұл қатар сізге қауіп төндірмейді, ал ақтардың екі пілі де әлі үйінде.',
          },
          arrows: [['c7', 'c5']],
          squares: ['g8'],
          also: [
            {
              san: 'c5',
              text: {
                en: 'You may strike at once: the idea is right. With the king castled you need not calculate so much.',
                ru: 'Можно ударить сразу: идея верная. Но после рокировки считать придётся меньше.',
                kk: 'Бірден соққы беруге болады: ой дұрыс. Бірақ рокировкадан кейін азырақ есептейсіз.',
              },
            },
          ],
        },
        {
          san: 'Nf3',
          text: {
            en: 'White brings a piece behind the pawns at last. The knight supports d4 and e5.',
            ru: 'Белые наконец подвели фигуру к своим пешкам. Конь поддерживает d4 и e5.',
            kk: 'Ақтар ақыры сарбаздарының артына бір тас әкелді. Ат d4 сарбазы мен e5 шаршысын қолдайды.',
          },
          arrows: [
            ['f3', 'd4'],
            ['f3', 'e5'],
          ],
        },
        {
          san: 'c5',
          lead: {
            en: 'A row of pawns breaks at its end, not in its middle. Which side can you reach?',
            ru: 'Пешечный ряд ломают с краю. До какого края вам достать?',
            kk: 'Сарбаздар қатарын шетінен бұзады. Қай шетіне жете аласыз?',
          },
          text: {
            en: 'You hit d4 from the side. If White takes, the row falls apart; if the pawn goes to d5, your bishop on g7 looks through to c3 and b2.',
            ru: 'Удар по d4 сбоку. Возьмут — ряд развалится. Уйдёт пешка на d5 — и слону g7 откроется вид до c3 и b2.',
            kk: 'd4 сарбазына бүйірден соққы. Ақтар алса, қатар бұзылады. Сарбаз d5 шаршысына кетсе, g7 піліне c3 пен b2 шаршыларына дейін жол ашылады.',
          },
          arrows: [
            ['c5', 'd4'],
            ['g7', 'c3'],
          ],
          also: [
            {
              san: 'e5',
              text: {
                en: 'Your usual blow works here too: pawns and queens are exchanged, and e5 comes back to you. With c5 the queens stay, and the whole row is shaken.',
                ru: 'Обычный удар проходит и здесь: пешки и ферзи разменяются, а e5 вы отыграете. С ходом c5 ферзи остаются, и шатается весь ряд.',
                kk: 'Үйреншікті соққы мұнда да жүреді: сарбаздар мен уәзірлер айырбасталады, e5 сарбазын қайтарасыз. c5 жүрісінде уәзірлер қалады, бүкіл қатар шайқалады.',
              },
            },
          ],
        },
        {
          san: 'd5',
          text: {
            en: 'White goes past and keeps the space. But the long diagonal is open now, and the pawns on d5 and e4 can be attacked from the front and from the side.',
            ru: 'Белые проходят мимо и сохраняют пространство. Зато длинная диагональ открыта, а пешки d5 и e4 можно атаковать и спереди, и сбоку.',
            kk: 'Ақтар қасынан өтіп, орнын сақтап қалды. Есесіне ұзын диагональ ашық, d5 пен e4 сарбаздарына алдынан да, бүйірінен де шабуыл жасауға болады.',
          },
          arrows: [['g7', 'c3']],
          squares: ['d5', 'e4'],
        },
        {
          san: 'e6',
          lead: {
            en: 'The front pawn stands on d5. Undermine it with the pawn beside your d-pawn.',
            ru: 'Впереди теперь пешка d5. Подорвите её соседкой своей пешки d.',
            kk: 'Алда енді d5 сарбазы тұр. Оны d сарбазыңыздың көршісімен соғыңыз.',
          },
          text: {
            en: 'You open the e-file, and on it stands the white king. Wait a few moves, and he will be castled, and the same exchange will do much less.',
            ru: 'Вы вскрываете вертикаль e, а на ней стоит белый король. Подождёте пару ходов — он рокируется, и тот же размен даст куда меньше.',
            kk: 'e тік жолын ашасыз, ал онда ақ патша тұр. Бірнеше жүріс күтсеңіз, ол рокировка жасап қояды да, сол айырбастың пайдасы әлдеқайда азаяды.',
          },
          arrows: [
            ['e6', 'd5'],
            ['f8', 'e8'],
          ],
          squares: ['e1'],
        },
        {
          san: 'Be2',
          text: {
            en: 'White prepares to castle and covers the e-file with the bishop. The question on d5 stays open.',
            ru: 'Белые готовят рокировку и прикрывают слоном вертикаль e. Вопрос на d5 остаётся открытым.',
            kk: 'Ақтар рокировкаға дайындалып, e тік жолын пілмен жапты. d5 шаршысындағы сұрақ әлі ашық.',
          },
          arrows: [['e1', 'g1']],
          squares: ['e2'],
        },
        {
          san: 'exd5',
          lead: {
            en: 'Open the file for your rook before the king gets away.',
            ru: 'Откройте вертикаль для ладьи, пока король не ушёл.',
            kk: 'Патша кетпей тұрғанда тураға жол ашыңыз.',
          },
          text: {
            en: 'Whichever pawn White takes back with, the row has a gap now. Your rook gets the half-open e-file.',
            ru: 'Какой бы пешкой белые ни взяли, в их ряду появится дыра. А вашей ладье достанется полуоткрытая вертикаль e.',
            kk: 'Ақтар қай сарбазымен қайтарып алса да, қатарда саңылау пайда болады. Ал тураңызға жартылай ашық e тік жолы тиеді.',
          },
          arrows: [['f8', 'e8']],
          also: [
            {
              san: 'Re8',
              text: {
                en: 'The rook goes to the file first, and the exchange follows. Good too; just do not let White take on e6 at leisure.',
                ru: 'Сначала ладья на вертикаль, размен потом. Тоже хорошо, только не забудьте про взятие на e6.',
                kk: 'Алдымен тура жолға шығады, айырбас кейін. Бұл да жақсы, тек e6 шаршысындағы алуды ұмытпаңыз.',
              },
            },
          ],
        },
        {
          san: 'cxd5',
          text: {
            en: 'White keeps the pawns on d5 and e4 together and wants to go e5 one day. But c4 is empty, and your queenside pawns can run: b5 comes.',
            ru: 'Белые держат пешки d5 и e4 рядом и мечтают об e5. Но поле c4 опустело, и ваши пешки на ферзевом фланге готовы бежать: на подходе b5.',
            kk: 'Ақтар d5 пен e4 сарбаздарын қатар ұстап, e5 жүрісін армандайды. Бірақ c4 босады, уәзір қанатындағы сарбаздарыңыз жүруге дайын: b5 жақын.',
          },
          arrows: [
            ['e4', 'e5'],
            ['b7', 'b5'],
          ],
        },
        {
          san: 'Re8',
          lead: {
            en: 'White’s pawn on e4 is waiting for its big step. Make it costly.',
            ru: 'Пешка e4 ждёт случая сделать большой шаг. Пусть он дорого обойдётся.',
            kk: 'e4 сарбазы үлкен қадам жасауға ыңғайлы сәт күтіп тұр. Ол қымбатқа түссін.',
          },
          text: {
            en: 'Rook and knight both hit e4, and behind it, on e2 and e1, stand bishop and king. If the pawn steps to e5, you take, and the file is open.',
            ru: 'Ладья и конь вдвоём бьют на e4, а за ней стоят слон e2 и король. Шагнёт пешка на e5 — вы возьмёте, и вертикаль открыта.',
            kk: 'Тура мен ат e4 сарбазына қатар шабуыл жасайды, ал артында e2 пілі мен патша тұр. Сарбаз e5 шаршысына жүрсе, аласыз да, жол ашылады.',
          },
          arrows: [
            ['e8', 'e4'],
            ['f6', 'e4'],
          ],
          also: [
            {
              san: 'Nbd7',
              text: {
                en: 'A good square that also looks at e5. The rook first, because e4 is White’s weakest point right now.',
                ru: 'Хорошее поле, оттуда тоже видна e5. Но сначала ладья: e4 сейчас самое слабое место белых.',
                kk: 'Жақсы шаршы, одан e5 те көрінеді. Бірақ алдымен тура: қазір ақтардың ең әлсіз жері — e4.',
              },
            },
            {
              san: 'Bg4',
              text: {
                en: 'The bishop pins or takes the knight that guards e5. Good; the rook move asks about e4 at once.',
                ru: 'Слон свяжет или разменяет коня, который держит e5. Хорошо, но ход ладьёй сразу спрашивает про e4.',
                kk: 'Піл e5 шаршысын бақылайтын атты байлайды не айырбастайды. Жақсы, бірақ тура жүрісі e4 туралы бірден сұрайды.',
              },
            },
          ],
        },
      ],
      end: {
        text: {
          en: 'A sharp game in which White has space and you have targets. If e5 comes, exchange there and jump to g4 with the knight. Otherwise Bg4 against the knight on f3, knight by a6 to c7, then b5. Do not be passive: White’s pawns are strong only while nobody hits them.',
          ru: 'Острая игра: у белых пространство, у вас мишени. На e5 меняйтесь и прыгайте конём на g4. Иначе Сg4 против коня f3, другой конь через a6 на c7, потом b5. Не стойте на месте: эти пешки сильны, пока по ним никто не бьёт.',
          kk: 'Өткір ойын: ақтарда кеңістік, сізде нысаналар бар. e5 жүрсе, айырбастап, атпен g4 шаршысына секіріңіз. Әйтпесе f3 шаршысындағы атқа қарсы Сg4, екінші ат a6 арқылы c7 шаршысына, сосын b5. Қарап отырмаңыз: бұл сарбаздар ешкім соқпағанда ғана күшті.',
        },
        arrows: [
          ['f6', 'g4'],
          ['c8', 'g4'],
          ['b8', 'a6'],
          ['b7', 'b5'],
        ],
      },
    },
    {
      id: 'london-fork',
      kind: 'trap',
      title: {
        en: 'White plays the London: the fork on e4',
        ru: 'Белые играют лондонскую: вилка на e4',
        kk: 'Ақтар Лондон жүйесін ойнайды: e4 шанышқысы',
      },
      about: {
        en: 'White keeps the c-pawn at home and puts the bishops on f4 and d3. You make exactly the same moves as always. Behind them one pawn gets ready to run: to e5 and then to e4, and there it hits two pieces at once.',
        ru: 'Белые не трогают пешку c и ставят слонов на f4 и d3. Вы делаете те же ходы, что и всегда. А за ними готовится к забегу одна пешка: сначала e5, потом e4, и там она бьёт сразу две фигуры.',
        kk: 'Ақтар c сарбазына тимей, пілдерін f4 пен d3 шаршыларына қояды. Сіз әдеттегі жүрістерді жасайсыз. Ал артында бір сарбаз жүгіруге дайындалады: алдымен e5, сосын e4, сол жерде екі тасқа бірден шабуыл жасайды.',
      },
      from: { line: 'main', move: '1... Nf6' },
      moves: [
        {
          san: 'Nf3',
          text: {
            en: 'White develops without c4. Many players do so, because they want one set-up against everything.',
            ru: 'Белые развиваются без c4. Так делают многие: им нужна одна расстановка против всего.',
            kk: 'Ақтар c4 жүрісінсіз тастарын шығарады. Көбі осылай ойнайды: оларға бәріне қарсы бір орналасу керек.',
          },
          arrows: [
            ['c1', 'f4'],
            ['f3', 'e5'],
          ],
        },
        {
          san: 'g6',
          lead: {
            en: 'Your set-up does not depend on White’s c-pawn. Go on with it.',
            ru: 'Ваша расстановка не зависит от белой пешки c. Продолжайте её строить.',
            kk: 'Орналасуыңыз ақтардың c сарбазына байланысты емес. Оны құра беріңіз.',
          },
          text: {
            en: 'The bishop from f8 goes to the long diagonal here as well. That is the comfort of this opening: your first five moves are always the same.',
            ru: 'И здесь слон f8 пойдёт на длинную диагональ. В этом удобство дебюта: первые пять ходов у вас всегда одни и те же.',
            kk: 'Мұнда да f8 пілі ұзын диагональға шығады. Дебюттің ыңғайы осында: алғашқы бес жүрісіңіз әрқашан бірдей.',
          },
          arrows: [['f8', 'g7']],
          also: [
            {
              san: 'd5',
              text: {
                en: 'It takes e4 from White, and you can play as against any London. Here we stay with the King’s Indian moves.',
                ru: 'Белым не сыграть e4, и дальше можно играть как против любой лондонской. Здесь мы держимся староиндийской.',
                kk: 'Ақтар e4 жүре алмайды, әрі қарай кез келген Лондон жүйесіне қарсы ойнағандай болады. Мұнда ескі үнді жүрістерінде қаламыз.',
              },
            },
            {
              san: 'e6',
              text: {
                en: 'Solid. But then the bishop from f8 goes the other way, and you would have to learn a second set-up.',
                ru: 'Прочно. Но слон f8 тогда пойдёт другой дорогой, и придётся учить вторую расстановку.',
                kk: 'Берік. Бірақ онда f8 пілі басқа жолмен жүреді де, екінші орналасуды үйрену керек болады.',
              },
            },
          ],
        },
        {
          san: 'Bf4',
          text: {
            en: 'The bishop takes up its London post. Keep an eye on it: on f4 it can be hit by a pawn from e5.',
            ru: 'Слон занял свой лондонский пост. Присматривайте за ним: на f4 его может ударить пешка с e5.',
            kk: 'Піл Лондон жүйесіндегі орнына тұрды. Оны бақылап жүріңіз: f4 шаршысында оған e5 шаршысынан сарбаз соққы бере алады.',
          },
          arrows: [['f4', 'e5']],
          squares: ['f4'],
        },
        {
          san: 'Bg7',
          lead: {
            en: 'The next piece of your set-up, and one step to castling.',
            ru: 'Следующая фигура вашей расстановки, и до рокировки один ход.',
            kk: 'Орналасуыңыздың келесі тасы, рокировкаға бір жүріс қалады.',
          },
          text: {
            en: 'The bishop takes the long diagonal and has e5 in view, together with the pawn that will soon stand on d6. That is the square your later blow needs.',
            ru: 'Слон занял длинную диагональ и смотрит на e5, а скоро ему поможет пешка с d6. Это поле нужно для вашего будущего удара.',
            kk: 'Піл ұзын диагональға шығып, e5 шаршысына қарайды, жақында оған d6 сарбазы көмектеседі. Болашақ соққыңызға дәл осы шаршы керек.',
          },
          arrows: [['g7', 'e5']],
          squares: ['e5'],
          also: [
            {
              san: 'd5',
              text: {
                en: 'a pawn in the centre and no worries about e4. In the King’s Indian it stops on d6 instead.',
                ru: 'Пешка в центре, и e4 не страшно. Но в староиндийской она останавливается на d6.',
                kk: 'Орталықта сарбаз бар, e4 қорқынышты емес. Бірақ ескі үнді қорғанысында ол d6 шаршысында тоқтайды.',
              },
            },
            {
              san: 'd6',
              text: {
                en: 'The same position with the moves turned round. Bishop first is easier to remember.',
                ru: 'Та же позиция, только ходы переставлены. Сначала слон — так проще запомнить.',
                kk: 'Сол позиция, тек жүрістердің орны ауысқан. Алдымен піл десе, есте оңай сақталады.',
              },
            },
          ],
        },
        {
          san: 'e3',
          text: {
            en: 'A modest wall. It leaves the bishop outside, but it does not fight for e4, and that square will decide this line.',
            ru: 'Скромная стенка. Слон остался снаружи, но за e4 белые не борются, а именно это поле и решит дело.',
            kk: 'Қарапайым қабырға. Піл сыртта қалды, бірақ ақтар e4 үшін күреспейді, ал бұл нұсқаны дәл сол шаршы шешеді.',
          },
          arrows: [
            ['e3', 'd4'],
            ['e3', 'f4'],
          ],
          squares: ['e4'],
        },
        {
          san: 'd6',
          lead: {
            en: 'White’s knight and bishop both eye e5. Close it to them and prepare it for yourself.',
            ru: 'На e5 смотрят и конь, и слон белых. Закройте им это поле и подготовьте его для себя.',
            kk: 'e5 шаршысына ақтардың аты да, пілі де қарап тұр. Оны оларға жауып, өзіңізге дайындаңыз.',
          },
          text: {
            en: 'A small step with a big plan: no white piece can settle on e5 now, and your own pawn is going to be there in four moves.',
            ru: 'Маленький шаг с большим замыслом: белым на e5 теперь не закрепиться, а через четыре хода там встанет ваша пешка.',
            kk: 'Үлкен жоспары бар кішкентай қадам: ақтар енді e5 шаршысына бекіне алмайды, ал төрт жүрістен кейін онда сіздің сарбазыңыз тұрады.',
          },
          arrows: [
            ['d6', 'e5'],
            ['e7', 'e5'],
          ],
          also: [
            {
              san: 'O-O',
              text: {
                en: 'Good, and it will come next anyway. With d6 first a knight on e5 is out of the question.',
                ru: 'Хорошо, и это всё равно будет следующим ходом. Но после d6 о коне на e5 можно забыть.',
                kk: 'Жақсы, ол бәрібір келесі жүріс болады. Бірақ d6 жүрісінен кейін e5 шаршысындағы ат туралы ұмытуға болады.',
              },
            },
            {
              san: 'c5',
              text: {
                en: 'You attack d4 from the side. Our line prepares the blow from the front.',
                ru: 'Удар по d4 сбоку. А наш вариант готовит удар спереди.',
                kk: 'd4 сарбазына бүйірден соққы. Ал біздің нұсқа алдынан соққы дайындайды.',
              },
            },
          ],
        },
        {
          san: 'Bd3',
          text: {
            en: 'The usual London square, aimed at h7. But look at the pair on d3 and f3: between them lies e4, and a pawn there would fork them.',
            ru: 'Обычное лондонское поле, прицел на h7. Но взгляните на пару d3 и f3: между ними поле e4, и пешка на нём возьмёт обоих в вилку.',
            kk: 'Лондон жүйесінің үйреншікті шаршысы, h7 сарбазын көздейді. Бірақ d3 пен f3 шаршыларындағы жұпқа қараңыз: араларында e4 бар, сол жерде сарбаз екеуіне шанышқы қояды.',
          },
          squares: ['d3', 'f3', 'e4'],
        },
        {
          san: 'O-O',
          lead: {
            en: 'The last of your five standard moves.',
            ru: 'Последний из пяти ваших обычных ходов.',
            kk: 'Үйреншікті бес жүрісіңіздің соңғысы.',
          },
          text: {
            en: 'The set-up stands. From now on you only have to think about one thing: how the pawn from e7 gets to e4.',
            ru: 'Расстановка готова. Дальше думайте только об одном: как пешке e7 дойти до e4.',
            kk: 'Орналасу дайын. Енді бір-ақ нәрсені ойлаңыз: e7 сарбазы e4 шаршысына қалай жетеді.',
          },
          arrows: [
            ['e7', 'e5'],
            ['e5', 'e4'],
          ],
          squares: ['g8'],
          also: [
            {
              san: 'Nbd7',
              text: {
                en: 'The knight supports e5. King first, then you may open the centre at any time.',
                ru: 'Конь поддерживает e5. Но если сначала король, центр можно вскрыть в любой момент.',
                kk: 'Ат e5 жүрісін қолдайды. Бірақ алдымен патша болса, орталықты кез келген сәтте ашуға болады.',
              },
            },
            {
              san: 'Nh5',
              text: {
                en: 'The hunt for the bishop is possible. It goes away to g5, though, and your knight stands at the edge.',
                ru: 'Охота на слона возможна. Но он уйдёт на g5, а ваш конь останется на краю.',
                kk: 'Пілді аулауға болады. Бірақ ол g5 шаршысына кетеді де, атыңыз тақтаның шетінде қалады.',
              },
            },
          ],
        },
        {
          san: 'O-O',
          text: {
            en: 'White castles and is content. No white move so far has done anything about your plan with the e-pawn.',
            ru: 'Белые рокировались и всем довольны. Вашему плану с пешкой e они пока ничем не помешали.',
            kk: 'Ақтар рокировка жасап, риза болып отыр. e сарбазымен жоспарыңызға әзірге ештеңемен кедергі жасаған жоқ.',
          },
          squares: ['g1', 'e4'],
        },
        {
          san: 'Nbd7',
          lead: {
            en: 'The pawn will need help on e5. Which piece can stand behind it?',
            ru: 'Пешке на e5 понадобится помощь. Какая фигура встанет за ней?',
            kk: 'e5 шаршысында сарбазға көмек керек болады. Артына қай тас тұра алады?',
          },
          text: {
            en: 'One supporter for e5. From c6 the knight would do it too, but there a white pawn could chase it from d5.',
            ru: 'Один помощник для e5 есть. С c6 конь помогал бы не хуже, но там его могла бы прогнать пешка ходом d5.',
            kk: 'e5 жүрісіне бір көмекші бар. c6 шаршысынан да ат көмектесер еді, бірақ онда оны d5 жүрісімен сарбаз қуа алар еді.',
          },
          arrows: [
            ['d7', 'e5'],
            ['e7', 'e5'],
          ],
          also: [
            {
              san: 'Nc6',
              text: {
                en: 'It supports e5 as well and works fine. The knight on d7 also backs up the one on f6, that is why we choose it.',
                ru: 'Тоже поддерживает e5, и это хорошо. Но с d7 конь прикрывает ещё и коня f6, поэтому мы выбираем его.',
                kk: 'Ол да e5 жүрісін қолдайды, жақсы. Бірақ d7 шаршысынан ат f6 шаршысындағы атты да қолдайды, сондықтан біз соны таңдаймыз.',
              },
            },
            {
              san: 'c5',
              text: {
                en: 'Good against d4. We stay with the plan for the e-pawn, because White has done nothing against it.',
                ru: 'Хорошо против d4. Но мы держимся плана с пешкой e: белые ему никак не мешают.',
                kk: 'd4 сарбазына қарсы жақсы. Бірақ e сарбазының жоспарында қаламыз: ақтар оған кедергі жасаған жоқ.',
              },
            },
          ],
        },
        {
          san: 'Nbd2',
          text: {
            en: 'The knight looks at e4: two white pieces watch it now, the other one is the bishop on d3. So your pawn needs two supporters of its own.',
            ru: 'Конь смотрит на e4: теперь это поле держат двое, он и слон d3. Значит, и вашей пешке нужны два помощника.',
            kk: 'Ат e4 шаршысына қарап тұр: енді оны екеу бақылайды, ол және d3 пілі. Демек, сарбазыңызға да екі көмекші керек.',
          },
          arrows: [
            ['d2', 'e4'],
            ['d3', 'e4'],
          ],
        },
        {
          san: 'Re8',
          lead: {
            en: 'Your knight will support e4. A second supporter has to stand behind the pawn.',
            ru: 'Поле e4 поддержит конь. Второй помощник должен встать за пешкой.',
            kk: 'e4 шаршысын ат қолдайды. Екінші көмекші сарбаздың артына тұруы керек.',
          },
          text: {
            en: 'Now rook and knight stand behind the march to e4. Go at once with e5 and e4, and White takes the pawn there twice and wins it.',
            ru: 'Теперь за походом на e4 стоят ладья и конь. Поспешите без ладьи — белые возьмут на e4 дважды и выиграют пешку.',
            kk: 'Енді e4 шаршысына жорықтың артында тура мен ат тұр. Турасыз асықсаңыз, ақтар e4 шаршысында екі рет алып, сарбазды ұтады.',
          },
          arrows: [
            ['f6', 'e4'],
            ['e7', 'e4'],
          ],
          also: [
            {
              san: 'Nh5',
              text: {
                en: 'The bishop on f4 has to move or be exchanged. The rook move keeps the bigger trick alive.',
                ru: 'Слону f4 надо уходить или меняться. А ход ладьёй бережёт фокус покрупнее.',
                kk: 'f4 пілі кетуі не айырбасталуы керек. Ал тура жүрісі үлкенірек айланы сақтайды.',
              },
            },
          ],
        },
        {
          san: 'c3',
          text: {
            en: 'A habit of the London: the pawn supports d4. But nothing attacks d4 at the moment, and the warning on e7 has gone unseen.',
            ru: 'Лондонская привычка: пешка подпирает d4. Но на d4 сейчас никто не нападает, а пешку e7 белые проглядели.',
            kk: 'Лондон жүйесінің әдеті: сарбаз d4 сарбазын қолдайды. Бірақ қазір d4 сарбазына ешкім шабуыл жасамайды, ал e7 сарбазын ақтар байқамады.',
          },
          arrows: [['c3', 'd4']],
          squares: ['e7'],
        },
        {
          san: 'e5',
          lead: {
            en: 'Two supporters are in place. Begin the march with an attack on the bishop.',
            ru: 'Оба помощника на местах. Начинайте поход с нападения на слона.',
            kk: 'Екі көмекші де орнында. Жорықты пілге шабуылмен бастаңыз.',
          },
          text: {
            en: 'The bishop on f4 is attacked, and that hides the real threat: the next step to e4. White must take on e5 or go to g5 to stay alive.',
            ru: 'Слон f4 под боем, и за этим прячется настоящая угроза — следующий шаг на e4. Спастись белые могут, только взяв на e5 или уйдя на g5.',
            kk: 'f4 пілі шабуыл астында, оның артында нағыз қауіп жасырынған: келесі қадам — e4. Ақтар e5 сарбазын алса немесе g5 шаршысына кетсе ғана құтылады.',
          },
          arrows: [
            ['e5', 'f4'],
            ['e5', 'e4'],
          ],
          also: [
            {
              san: 'Nh5',
              text: {
                en: 'It attacks the bishop too, and Bg5 is the answer. The pawn hits it and has a second threat behind it.',
                ru: 'Тоже нападает на слона, и он уйдёт на g5. А пешка бьёт его и прячет вторую угрозу.',
                kk: 'Бұл да пілге шабуыл жасайды, ол g5 шаршысына кетеді. Ал сарбаз оны соғып, екінші қауіпті жасырады.',
              },
            },
          ],
        },
        {
          san: 'Bg3',
          mistake: true,
          text: {
            en: 'The bishop saves itself, and that is a mistake: White answered the first threat and overlooked the second. Look at d3 and f3 once more.',
            ru: 'Слон спасся, и это ошибка: белые ответили на первую угрозу и проглядели вторую. Взгляните ещё раз на d3 и f3.',
            kk: 'Піл құтылды, бірақ бұл — қате: ақтар бірінші қауіпке жауап беріп, екіншісін байқамады. d3 пен f3 шаршыларына тағы бір қараңыз.',
          },
          arrows: [['e5', 'e4']],
          squares: ['d3', 'f3'],
        },
        {
          san: 'e4',
          lead: {
            en: 'A pawn can attack two pieces at once. Find its square.',
            ru: 'Пешка умеет нападать сразу на две фигуры. Найдите ей поле.',
            kk: 'Сарбаз екі тасқа бірден шабуыл жасай алады. Оған шаршы табыңыз.',
          },
          text: {
            en: 'A fork: bishop on d3 and knight on f3. If White takes with the knight and then with the bishop, your knight and your rook take back, and a piece is won all the same.',
            ru: 'Вилка: слон d3 и конь f3. Если белые возьмут конём, а потом слоном, назад возьмут ваш конь и ваша ладья — фигура всё равно ваша.',
            kk: 'Шанышқы: d3 пілі мен f3 шаршысындағы ат. Ақтар атпен, сосын пілмен алса, атыңыз бен тураңыз қайтарып алады, бір тас бәрібір сіздікі.',
          },
          arrows: [
            ['e4', 'd3'],
            ['e4', 'f3'],
            ['e8', 'e4'],
          ],
          wrong: [
            {
              san: 'exd4',
              text: {
                en: 'A fair exchange, but you let a whole piece go: from e5 the pawn could attack two at once.',
                ru: 'Честный размен, но вы упускаете целую фигуру: с e5 пешка могла напасть сразу на две.',
                kk: 'Адал айырбас, бірақ бүтін бір тасты жіберіп аласыз: e5 шаршысынан сарбаз екеуіне бірден шабуылдай алатын еді.',
              },
            },
          ],
        },
        {
          san: 'Bc2',
          text: {
            en: 'White rescues the bishop. The knight has to stay, because one move cannot save two pieces.',
            ru: 'Белые спасают слона. Конь остаётся: одним ходом двоих не спасти.',
            kk: 'Ақтар пілін құтқарды. Ат қалады: бір жүріспен екеуін құтқару мүмкін емес.',
          },
          arrows: [['e4', 'f3']],
          squares: ['f3'],
        },
        {
          san: 'exf3',
          lead: {
            en: 'White could save only one of the two. Take the other.',
            ru: 'Белые могли спасти только одного. Возьмите другого.',
            kk: 'Ақтар біреуін ғана құтқара алды. Екіншісін алыңыз.',
          },
          text: {
            en: 'A knight for a pawn. White will take back on f3, and then the rook on e8 has an open road as far as e3.',
            ru: 'Конь за пешку. На f3 белые возьмут назад, и ладье e8 откроется дорога до самого e3.',
            kk: 'Бір сарбаз үшін ат. Ақтар f3 шаршысында қайтарып алады, сонда e8 турасына e3 сарбазына дейін жол ашылады.',
          },
          arrows: [
            ['f3', 'g2'],
            ['e8', 'e3'],
          ],
          also: [],
        },
      ],
      end: {
        text: {
          en: 'A knight up. White will take back on f3, and now simple moves win: knight to f8 or b6 to free the bishop on c8, then exchanges. Your other knight can take the bishop on g3 from h5. Keep the pawns in front of your king where they are.',
          ru: 'У вас лишний конь. На f3 белые возьмут назад, а дальше побеждают простые ходы: коня d7 на f8 или b6, чтобы выпустить слона c8, и размены. Другой конь может взять слона g3 с поля h5. Пешки перед своим королём не трогайте.',
          kk: 'Сізде бір ат артық. Ақтар f3 шаршысында қайтарып алады, әрі қарай қарапайым жүрістер жеңіске жеткізеді: c8 пілін босату үшін d7 шаршысындағы атты f8 не b6 шаршысына қойып, айырбастаңыз. Екінші ат h5 арқылы g3 пілін ала алады. Патшаңыздың алдындағы сарбаздарға тимеңіз.',
        },
        arrows: [
          ['d7', 'f8'],
          ['f6', 'h5'],
          ['h5', 'g3'],
        ],
      },
    },
  ],
};
