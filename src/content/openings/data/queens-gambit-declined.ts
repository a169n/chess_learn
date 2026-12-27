import type { Opening } from '../schema';

// The Queen's Gambit Declined for Black, and the opening recommended against 1. d4.
//
// Its lines: the pin with 4. Bg5, answered by 4... Nbd7, because that sets the oldest trap of the
// opening (the second line); the exchange on d5; the bishop on f4; and the push 4. c5, which many
// beginners play. Two lines lead to the same recipe: take on c4 once the white bishop has moved,
// then a6, b5 and Bb7.
export const opening: Opening = {
  id: 'queens-gambit-declined',
  summary: {
    en: 'A firm pawn on d5 and a safe king. You wait, and then strike at the centre with c5.',
    ru: 'Крепкая пешка d5 и надёжный король. Вы выжидаете, а потом бьёте по центру ходом c5.',
    kk: 'Мықты d5 сарбазы және қауіпсіз патша. Сәл күтіп, орталыққа c5 жүрісімен соққы бересіз.',
  },
  recommended: {
    en: 'One set-up is enough for almost everything White can do: knights on f6 and d7, bishop on e7, king castled. You learn four moves and may play them against Bg5, against Bf4 and after an exchange on d5.',
    ru: 'Одной расстановки хватает почти на всё: кони на f6 и d7, слон на e7, король после рокировки. Выучите эти ходы и играйте их и против Сg5, и против Сf4, и после размена на d5.',
    kk: 'Бір орналасу дерлік бәріне жетеді: аттар f6 мен d7 шаршыларында, піл e7 шаршысында, патша рокировкадан кейін қауіпсіз. Осыны Сg5 жүрісіне де, Сf4 жүрісіне де, d5 шаршысындағы айырбасқа да қарсы ойнайсыз.',
  },
  idea: [
    {
      text: {
        en: 'White holds out the pawn on c4 to lure yours away from d5. You leave it there: e6 supports d5, and if White takes, a second black pawn steps into the centre.',
        ru: 'Белые подставляют пешку c4, чтобы увести вашу с d5. Вы не поддаётесь: e6 подпирает d5, и если белые возьмут, в центр встанет вторая чёрная пешка.',
        kk: 'Ақтар c4 сарбазын ұсынып, сіздің сарбазыңызды d5 шаршысынан әкеткісі келеді. Сіз көнбейсіз: e6 сарбазы d5 сарбазын қолдап тұр, ақтар алса, орталыққа екінші қара сарбаз шығады.',
      },
      arrows: [
        ['c4', 'd5'],
        ['e6', 'd5'],
      ],
    },
    {
      text: {
        en: 'There is a price: the pawn on e6 shuts in the bishop on c8. Do not force it out. Later a6 and b5 make room for it on b7.',
        ru: 'За это приходится платить: пешка e6 заперла слона c8. Не выводите его силой. Позже ходы a6 и b5 освободят для него поле b7.',
        kk: 'Мұның өз құны бар: e6 сарбазы c8 пілін қамап қойды. Оны күштеп шығармаңыз. Кейін a6 мен b5 жүрістері оған b7 шаршысын босатады.',
      },
      arrows: [['c8', 'b7']],
      squares: ['e6'],
    },
    {
      text: {
        en: 'The other pieces know their places. Knight to f6, bishop to e7, and you can castle as early as move six.',
        ru: 'Остальные фигуры знают свои места. Конь на f6, слон на e7 — и уже к шестому ходу можно рокироваться.',
        kk: 'Қалған тастардың орны белгілі. Ат f6 шаршысына, піл e7 шаршысына шығады, алтыншы жүріске қарай рокировка жасауға болады.',
      },
      arrows: [
        ['g8', 'f6'],
        ['f8', 'e7'],
        ['e8', 'g8'],
      ],
    },
    {
      text: {
        en: 'White has more room as long as the pawn on d4 stands there in peace. So c5 belongs to your plan: it asks that pawn what it is worth.',
        ru: 'Пока пешка d4 стоит спокойно, у белых больше места. Поэтому в вашем плане есть ход c5: он проверяет эту пешку на прочность.',
        kk: 'd4 сарбазы тыныш тұрғанда ақтардың орны кеңірек. Сондықтан жоспарыңызда c5 жүрісі бар: ол сол сарбаздың беріктігін сынайды.',
      },
      arrows: [
        ['c7', 'c5'],
        ['c5', 'd4'],
      ],
    },
  ],
  plans: {
    white: {
      at: { line: 'main', move: '8. Bxc4' },
      text: {
        en: 'White wants e4, so that two pawns stand side by side in the centre, and then e5 to drive your knight from f6. After that the pieces turn on your king. The queen on e2 and a rook on d1 help with it.',
        ru: 'Белые мечтают о ходе e4, чтобы две пешки встали в центре рядом, а потом об e5, чтобы прогнать вашего коня с f6. Тогда их фигуры повернут на короля. Помогут ферзь с e2 и ладья с d1.',
        kk: 'Ақтар e4 жүрісін армандайды: орталықта екі сарбаз қатар тұрады, содан кейін e5 жүрісімен атыңызды f6 шаршысынан қуады. Сонда тастары патшаңызға бұрылады. Бұған e2 шаршысындағы уәзір мен d1 шаршысындағы тура көмектеседі.',
      },
      arrows: [
        ['e3', 'e4'],
        ['e4', 'e5'],
        ['d1', 'e2'],
      ],
    },
    black: {
      at: { line: 'main', move: '8. Bxc4' },
      text: {
        en: 'You give up d5 only when the white bishop has already moved, because then it has to move twice. Next comes c5 against d4, and with a6 and b5 you chase the bishop once more and open b7 for your own.',
        ru: 'Пешку d5 вы отдаёте, только когда белый слон уже сходил: тогда ему придётся ходить дважды. Дальше c5 против d4, а ходами a6 и b5 вы ещё раз гоните слона и открываете b7 для своего.',
        kk: 'd5 сарбазын ақ піл жүріп қойғаннан кейін ғана айырбастайсыз: сонда ол екі рет жүруге мәжбүр болады. Әрі қарай d4 сарбазына қарсы c5, ал a6 мен b5 жүрістері пілді тағы қуып, өз піліңізге b7 шаршысын ашады.',
      },
      arrows: [
        ['c7', 'c5'],
        ['a7', 'a6'],
        ['b7', 'b5'],
        ['c8', 'b7'],
      ],
    },
  },
  lines: [
    {
      id: 'main',
      kind: 'main',
      title: { en: 'The pin: 4. Bg5', ru: 'Связка: 4. Сg5', kk: 'Байлам: 4. Сg5' },
      about: {
        en: 'White pins your knight on f6 and brings out one piece after another. You answer each move calmly, castle, and in the right moment the white bishop has to move three times. If White does without c4, set up in the same way: knight on f6, pawn on e6, bishop on e7, castle, and then c5.',
        ru: 'Белые связывают вашего коня f6 и выводят фигуру за фигурой. Вы спокойно отвечаете, рокируетесь, а потом в нужный момент заставляете белого слона ходить три раза. Не пошли белые c4 — ставьте фигуры так же: конь на f6, пешка e6, слон на e7, рокировка, а потом c5.',
        kk: 'Ақтар f6 шаршысындағы атыңызды байлап, тастарын бірінен соң бірін шығарады. Сіз асықпай жауап беріп, рокировка жасайсыз, ал керек сәтте ақ пілді үш рет жүруге мәжбүрлейсіз. Ақтар c4 жүрмесе де, тастарды солай қойыңыз: ат f6, сарбаз e6, піл e7, рокировка, содан кейін c5.',
      },
      moves: [
        {
          san: 'd4',
          text: {
            en: 'The pawn goes to a square where the queen already guards it. It takes c5 and e5 from your pieces, and White would like to put another pawn beside it on e4.',
            ru: 'Пешка встала туда, где её уже охраняет ферзь. Она отнимает у ваших фигур c5 и e5, а рядом, на e4, белые хотят поставить ещё одну.',
            kk: 'Сарбаз уәзір қорғап тұрған шаршыға шықты. Ол тастарыңыздан c5 пен e5 шаршыларын тартып алды, ал қасына, e4 шаршысына, ақтар тағы бір сарбаз қойғысы келеді.',
          },
          arrows: [
            ['d4', 'c5'],
            ['d4', 'e5'],
            ['e2', 'e4'],
          ],
        },
        {
          san: 'd5',
          lead: {
            en: 'White dreams of a second pawn on e4. Make that square expensive.',
            ru: 'Белые мечтают о второй пешке на e4. Возьмите это поле под удар.',
            kk: 'Ақтар e4 шаршысына екінші сарбазын қоюды армандайды. Сол шаршыны бақылауға алыңыз.',
          },
          text: {
            en: 'Now e4 is under your control, and your pawn stands as firmly as White’s: the queen protects it from d8. Without this move White gets both centre pawns and pushes your knights around.',
            ru: 'Теперь e4 под вашим контролем, а сама пешка стоит не хуже белой: её защищает ферзь с d8. Без этого хода белые поставят в центр обе пешки и будут гонять ваших коней.',
            kk: 'Енді e4 шаршысы сіздің бақылауыңызда, ал сарбазыңыз ақтардікінен кем тұрған жоқ: оны d8 шаршысынан уәзір қорғайды. Бұл жүріс болмаса, ақтар орталыққа екі сарбаз қойып, аттарыңызды қуалайды.',
          },
          arrows: [
            ['d5', 'e4'],
            ['d8', 'd5'],
          ],
          also: [
            {
              san: 'Nf6',
              text: {
                en: 'A good move that also stops e4. It leads to other openings, the King’s Indian among them. With d5 you get a pawn in the centre from the start.',
                ru: 'Хороший ход, он тоже мешает e4. Но ведёт к другим дебютам, например к староиндийской защите. А с d5 у вас сразу есть пешка в центре.',
                kk: 'Жақсы жүріс, ол да e4 жүрісіне кедергі. Бірақ басқа дебюттерге апарады, мысалы, ескі үнді қорғанысына. Ал d5 жүрісімен орталықта бірден сарбазыңыз болады.',
              },
            },
            {
              san: 'e6',
              text: {
                en: 'You may begin like this and play d5 a move later. White can answer e4, though, and then it is a French Defence.',
                ru: 'Можно начать и так, а d5 сыграть следующим ходом. Только белые могут ответить e4, и получится французская защита.',
                kk: 'Осылай бастап, d5 жүрісін кейін жасауға да болады. Бірақ ақтар e4 деп жауап берсе, француз қорғанысы шығады.',
              },
            },
          ],
        },
        {
          san: 'c4',
          text: {
            en: 'The Queen’s Gambit. The pawn attacks d5 from the side, and White would be happy if you took it: then nothing of yours is left in the centre.',
            ru: 'Ферзевый гамбит. Пешка бьёт на d5 сбоку, и белые будут рады, если вы её возьмёте: тогда в центре у вас ничего не останется.',
            kk: 'Уәзір гамбиті. Сарбаз d5 сарбазына бүйірден шабуыл жасады. Оны алсаңыз, ақтар қуанады: онда орталықта ештеңеңіз қалмайды.',
          },
          arrows: [['c4', 'd5']],
        },
        {
          san: 'e6',
          lead: {
            en: 'If White takes on d5, you want to take back with a pawn. Which one can stand behind it?',
            ru: 'Если белые возьмут на d5, хорошо бы взять назад пешкой. Какая из них встанет сзади?',
            kk: 'Ақтар d5 сарбазын алса, сарбазбен қайтарып алған дұрыс. Қай сарбаз оны артынан қолдай алады?',
          },
          text: {
            en: 'The gambit is declined: a pawn will take back on d5 and the centre holds. The bishop on f8 can come out as well. The one on c8 has to wait behind this pawn, and you will look after it later.',
            ru: 'Гамбит отклонён: на d5 возьмёт пешка, и центр устоит. Заодно открылась дорога слону f8. А слон c8 остался за пешкой, и о нём вы позаботитесь позже.',
            kk: 'Гамбит қабылданбады: d5 шаршысында сарбаз қайтарып алады да, орталық сақталады. f8 піліне де жол ашылды. Ал c8 пілі сарбаздың артында қалды, оның қамын кейін ойлайсыз.',
          },
          arrows: [
            ['e6', 'd5'],
            ['f8', 'e7'],
          ],
          squares: ['c8'],
          also: [
            {
              san: 'c6',
              text: {
                en: 'The Slav Defence: the other pawn supports d5, and the bishop on c8 stays free. It is an opening of its own and a very good one.',
                ru: 'Славянская защита: d5 подпирает другая пешка, а слон c8 остаётся на свободе. Это отдельный дебют, и очень хороший.',
                kk: 'Славян қорғанысы: d5 сарбазын басқа сарбаз қолдайды, c8 пілі бос қалады. Бұл — жеке дебют, әрі өте жақсысы.',
              },
            },
            {
              san: 'dxc4',
              text: {
                en: 'White gets the pawn back with e3 and the bishop. But then White rules the centre, and in this opening you keep your share of it.',
                ru: 'Белые вернут пешку ходом e3 и слоном. Но центр останется за ними, а в этом дебюте вы свою долю не отдаёте.',
                kk: 'Ақтар e3 жүрісі мен пілі арқылы сарбазын қайтарады. Бірақ орталық соларда қалады, ал бұл дебютте өз үлесіңізді бермейсіз.',
              },
            },
          ],
          wrong: [
            {
              san: 'Nf6',
              text: {
                en: 'White takes on d5, your knight takes back, and e4 chases it away with a big pawn centre. Behind d5 you need a pawn, not a knight.',
                ru: 'Белые возьмут на d5, конь возьмёт назад, а ход e4 прогонит его и построит большой центр. За d5 должна стоять пешка, а не конь.',
                kk: 'Ақтар d5 сарбазын алады, атыңыз қайтарып алады, ал e4 жүрісі оны қуып, үлкен орталық құрады. d5 сарбазының артында ат емес, сарбаз тұруы керек.',
              },
            },
          ],
        },
        {
          san: 'Nc3',
          text: {
            en: 'A second attacker looks at d5. The same knight also helps the pawn from e2 on its way to e4.',
            ru: 'На d5 смотрит уже второй нападающий. Этот же конь помогает пешке e2 дойти до e4.',
            kk: 'd5 сарбазына енді екінші тас қарап тұр. Осы ат e2 сарбазының e4 шаршысына жетуіне де көмектеседі.',
          },
          arrows: [
            ['c3', 'd5'],
            ['c3', 'e4'],
          ],
        },
        {
          san: 'Nf6',
          lead: {
            en: 'White has one more piece on d5 and e4. Answer with a piece that sees both squares.',
            ru: 'У белых прибавилась фигура, которая смотрит на d5 и e4. Ответьте фигурой, которой видны оба поля.',
            kk: 'Ақтарда d5 пен e4 шаршыларына қарайтын тағы бір тас бар. Екі шаршыны да көретін таспен жауап беріңіз.',
          },
          text: {
            en: 'One against one again on both squares. If you let e4 happen here, White has three pawns abreast and you have no room to breathe.',
            ru: 'На обоих полях снова один на один. Пропустите здесь e4 — и у белых встанут рядом три пешки, а вам станет тесно.',
            kk: 'Екі шаршыда да күш қайта теңелді. Осы жерде e4 жүрісіне жол берсеңіз, ақтардың үш сарбазы қатар тұрады да, сізге орын тарылады.',
          },
          arrows: [
            ['f6', 'd5'],
            ['f6', 'e4'],
          ],
          also: [
            {
              san: 'Be7',
              text: {
                en: 'The bishop goes first, and the knight follows. In this line the knight takes e4 away at once.',
                ru: 'Сначала слон, потом конь. В этом варианте конь сразу отнимает у белых e4.',
                kk: 'Алдымен піл, кейін ат. Ал бұл нұсқада ат e4 шаршысын ақтардан бірден тартып алады.',
              },
            },
          ],
        },
        {
          san: 'Bg5',
          text: {
            en: 'The bishop goes past the knight and looks at your queen: the knight is pinned. So it guards d5 only with one eye now.',
            ru: 'Слон смотрит сквозь коня на вашего ферзя: конь связан. Поэтому и пешку d5 он теперь защищает вполсилы.',
            kk: 'Піл аттың ар жағындағы уәзіріңізге қарап тұр: ат байланды. Сондықтан d5 сарбазын ол енді толық қорғай алмайды.',
          },
          arrows: [['g5', 'd8']],
          squares: ['f6'],
        },
        {
          san: 'Nbd7',
          lead: {
            en: 'The bishop may take your pinned knight. Which piece should be ready to take back?',
            ru: 'Слон может взять связанного коня. Какая фигура должна быть готова взять в ответ?',
            kk: 'Піл байланған атты алуы мүмкін. Қай тас қайтарып алуға дайын тұруы керек?',
          },
          text: {
            en: 'If White takes on f6, this knight takes back and your pawns stay in order. And you have set a trap: d5 looks undefended now, but whoever grabs it with the knight loses a piece.',
            ru: 'Возьмут на f6 — этот конь возьмёт в ответ, и ваши пешки останутся целыми. А ещё вы поставили ловушку: d5 кажется беззащитной, но кто возьмёт её конём, потеряет фигуру.',
            kk: 'f6 шаршысында алса, осы ат қайтарып алады, сарбаздарыңыз бүтін қалады. Оған қоса тұзақ құрдыңыз: d5 сарбазы қорғаусыз сияқты, бірақ оны атпен алған адам бір тасынан айырылады.',
          },
          arrows: [['d7', 'f6']],
          squares: ['d5'],
          also: [
            {
              san: 'Be7',
              text: {
                en: 'It ends the pin at once. Here the knight goes first, because that sets a trap many players fall into.',
                ru: 'Связки сразу нет. Здесь первым идёт конь, потому что он ставит ловушку, в которую многие попадают.',
                kk: 'Байлам бірден жойылады. Мұнда алдымен ат жүреді, өйткені ол көп ойыншы түсетін тұзақ құрады.',
              },
            },
            {
              san: 'c6',
              text: {
                en: 'Solid, and you may play it later as well. First the knight, so that it can take back on f6.',
                ru: 'Надёжно, и этот ход ещё пригодится. Но сначала конь, чтобы было чем взять на f6.',
                kk: 'Сенімді жүріс, ол кейін де керек болады. Бірақ алдымен ат: f6 шаршысында қайтарып алатын тас керек.',
              },
            },
          ],
        },
        {
          san: 'e3',
          text: {
            en: 'White does not touch d5 and props up d4 instead. Now the bishop on f1 can come out, and the one on g5 got out in time, before this pawn shut the door.',
            ru: 'Белые не трогают d5 и укрепляют d4. Теперь может выйти слон f1, а слон g5 успел выйти раньше, чем эта пешка закрыла ему дверь.',
            kk: 'Ақтар d5 сарбазына тиіспей, d4 сарбазын бекітті. Енді f1 пілі шыға алады, ал g5 пілі осы сарбаз жолын жапқанша шығып үлгерді.',
          },
          arrows: [
            ['e3', 'd4'],
            ['f1', 'd3'],
          ],
        },
        {
          san: 'Be7',
          lead: {
            en: 'Take the weight off the pinned knight, with a move you need for castling anyway.',
            ru: 'Снимите связку с коня ходом, который всё равно нужен для рокировки.',
            kk: 'Аттың байламын рокировкаға бәрібір керек жүріспен шешіңіз.',
          },
          text: {
            en: 'The bishop covers the queen, so the knight on f6 may move again. And the last piece between king and rook is gone.',
            ru: 'Слон прикрыл ферзя, и конь f6 снова может ходить. А между королём и ладьёй больше никого нет.',
            kk: 'Піл уәзірді жапты, енді f6 шаршысындағы ат қайтадан жүре алады. Патша мен тураның арасында да ешкім қалмады.',
          },
          arrows: [['e8', 'g8']],
          squares: ['f6'],
          also: [
            {
              san: 'h6',
              text: {
                en: 'A useful question to the bishop, and you can put it on almost every move. It does not end the pin after Bh4, so the bishop goes to e7 all the same.',
                ru: 'Полезный вопрос слону, задать его можно почти в любой момент. Но после Сh4 связка остаётся, так что слон всё равно пойдёт на e7.',
                kk: 'Пілге қойылатын пайдалы сұрақ, оны кез келген сәтте дерлік қоюға болады. Бірақ Сh4 жүрісінен кейін байлам қалады, сондықтан піл бәрібір e7 шаршысына барады.',
              },
            },
          ],
        },
        {
          san: 'Nf3',
          text: {
            en: 'The knight takes its natural square and looks at e5. White needs one more move, with the bishop from f1, and can castle too.',
            ru: 'Конь занял своё обычное поле и смотрит на e5. Белым остался один ход слоном f1, и они тоже смогут рокироваться.',
            kk: 'Ат өзінің үйреншікті шаршысына шығып, e5 шаршысына қарап тұр. Ақтарға f1 пілімен тағы бір жүріс қалды, содан кейін олар да рокировка жасай алады.',
          },
          arrows: [['f3', 'e5']],
        },
        {
          san: 'O-O',
          lead: {
            en: 'Soon you will open the centre. Who should not be standing there when it happens?',
            ru: 'Скоро вы вскроете центр. Кого там к этому времени быть не должно?',
            kk: 'Жақында орталықты ашасыз. Сол кезде ол жерде кім тұрмауы керек?',
          },
          text: {
            en: 'The king is out of the way, and now you may open lines. With the king on e8 the same c5 would open them for the white queen and rooks.',
            ru: 'Король ушёл, и теперь можно открывать линии. При короле на e8 тот же ход c5 открыл бы их для белого ферзя и ладей.',
            kk: 'Патша кетті, енді жолдарды ашуға болады. Патша e8 шаршысында тұрса, сол c5 жүрісі жолды ақ уәзір мен тураларға ашып берер еді.',
          },
          arrows: [['c7', 'c5']],
          squares: ['g8'],
          also: [
            {
              san: 'h6',
              text: {
                en: 'The bishop has to show its colours, h4 or an exchange. You castle on the next move and nothing is lost.',
                ru: 'Слону придётся решать, идти на h4 или меняться. Рокируетесь следующим ходом, ничего не потеряно.',
                kk: 'Пілге h4 шаршысына шегіну не айырбас таңдау керек. Рокировканы келесі жүрісте жасайсыз, ештеңе жоғалмайды.',
              },
            },
          ],
        },
        {
          san: 'Bd3',
          text: {
            en: 'The bishop points at h7, beside your king. But it has also used up a move and left f1, and exactly that is what you were waiting for.',
            ru: 'Слон нацелился на h7, рядом с вашим королём. Но он потратил ход и ушёл с f1, а именно этого вы и ждали.',
            kk: 'Піл патшаңыздың жанындағы h7 сарбазын көздеді. Бірақ ол бір жүріс жұмсап, f1 шаршысынан кетті, ал сіз дәл осыны күткенсіз.',
          },
          arrows: [['d3', 'h7']],
          squares: ['c4'],
        },
        {
          san: 'dxc4',
          lead: {
            en: 'White has just spent a move on the bishop. Make White spend another one on it.',
            ru: 'Белые только что потратили ход на слона. Пусть потратят на него ещё один.',
            kk: 'Ақтар пілге жаңа ғана бір жүріс жұмсады. Енді оған тағы бір жүріс жұмсатыңыз.',
          },
          text: {
            en: 'This is the moment to take: the bishop is attacked and must move again to get the pawn back. A move earlier it would have come from f1 to c4 in one go. That saved move is your c5.',
            ru: 'Вот теперь брать пора: слон под боем и отыграет пешку только вторым ходом. Если бы вы взяли раньше, он пришёл бы на c4 сразу с f1. Выигранный ход пойдёт на c5.',
            kk: 'Алатын сәт — осы: піл шабуыл астында, сарбазды қайтару үшін ол екінші рет жүреді. Ертерек алсаңыз, ол f1 шаршысынан c4 шаршысына бірден барар еді. Ұтқан жүрісіңізді c5 жүрісіне жұмсайсыз.',
          },
          arrows: [['c4', 'd3']],
          also: [
            {
              san: 'c5',
              text: {
                en: 'The right idea, and playable at once. Taking first wins a move against the bishop.',
                ru: 'Мысль верная, и сыграть так можно сразу. Но если сначала взять, вы выиграете ход у слона.',
                kk: 'Ой дұрыс, бірден солай жүруге де болады. Бірақ алдымен алсаңыз, пілден бір жүріс ұтасыз.',
              },
            },
            {
              san: 'h6',
              text: {
                en: 'Good as well. The chance to take with an attack on the bishop is here now, so use it first.',
                ru: 'Тоже хорошо. Но шанс взять с нападением на слона есть прямо сейчас, начните с него.',
                kk: 'Бұл да жақсы. Бірақ пілге шабуыл жасай отырып алу мүмкіндігі дәл қазір бар, содан бастаңыз.',
              },
            },
          ],
        },
        {
          san: 'Bxc4',
          text: {
            en: 'The pawn is back, and the bishop looks at e6. White threatens nothing yet, but with e4 the centre would be all White’s.',
            ru: 'Пешка возвращена, слон смотрит на e6. Угроз пока нет, но после e4 весь центр будет у белых.',
            kk: 'Сарбаз қайтарылды, піл e6 сарбазына қарап тұр. Әзірге қауіп жоқ, бірақ ақтар e4 деп жүрсе, бүкіл орталық соларда болады.',
          },
          arrows: [
            ['c4', 'e6'],
            ['e3', 'e4'],
          ],
        },
        {
          san: 'c5',
          lead: {
            en: 'White has a pawn in the centre and you have none. Do not wait for its friend.',
            ru: 'У белых в центре есть пешка, а у вас нет. Не ждите, пока к ней придёт вторая.',
            kk: 'Ақтардың орталықта сарбазы бар, сізде жоқ. Қасына екіншісі келгенше күтпеңіз.',
          },
          text: {
            en: 'You hit d4 before e4 comes. White has to keep an eye on this pawn now, and your pieces on d7 and e7 get air. Stay passive, and you will be squeezed for the rest of the game.',
            ru: 'Вы бьёте по d4 раньше, чем пойдёт пешка e. Теперь белым надо следить за d4, а ваши фигуры на d7 и e7 задышали. Промолчите — и вам будет тесно до конца партии.',
            kk: 'Ақтар e4 деп үлгергенше d4 сарбазына соққы бересіз. Енді олар осы сарбазды күзетуі керек, ал d7 мен e7 шаршыларындағы тастарыңыздың тынысы ашылды. Үндемесеңіз, партия соңына дейін қысылып отырасыз.',
          },
          arrows: [['c5', 'd4']],
          also: [
            {
              san: 'b6',
              text: {
                en: 'The bishop comes to b7 the short way. In this line the pawn attacks d4 first.',
                ru: 'Слон выйдет на b7 коротким путём. В этом варианте сначала нападают на d4.',
                kk: 'Піл b7 шаршысына қысқа жолмен шығады. Бұл нұсқада алдымен d4 сарбазына шабуыл жасалады.',
              },
            },
            {
              san: 'a6',
              text: {
                en: 'The same plan in another order: b5 is on its way. With c5 first White has less time for e4.',
                ru: 'Тот же план в другом порядке: готовится b5. Но если сначала c5, у белых меньше времени на e4.',
                kk: 'Сол жоспар, реті ғана басқа: b5 жүрісі дайындалып жатыр. Бірақ алдымен c5 жүрсеңіз, ақтардың e4 жүрісіне уақыты азаяды.',
              },
            },
          ],
          wrong: [
            {
              san: 'b5',
              text: {
                en: 'The bishop simply takes this pawn: nothing protects b5 yet. The pawn on a7 has to go to a6 first.',
                ru: 'Слон просто возьмёт пешку: поле b5 пока никто не держит. Сначала пешка a7 должна встать на a6.',
                kk: 'Піл бұл сарбазды ала салады: b5 шаршысын әзірге ешкім қорғамайды. Алдымен a7 сарбазы a6 шаршысына баруы керек.',
              },
            },
          ],
        },
        {
          san: 'O-O',
          text: {
            en: 'White castles and leaves d4 to its guards: the pawn on e3, the knight and the queen. That is enough, so taking there wins nothing.',
            ru: 'Белые рокируются, а d4 оставляют на защитников: пешку e3, коня и ферзя. Их хватает, так что взятием там ничего не выиграть.',
            kk: 'Ақтар рокировка жасап, d4 сарбазын қорғаушыларына қалдырды: e3 сарбазы, ат және уәзір. Олар жеткілікті, сондықтан ол жерде алудан ұтыс жоқ.',
          },
          arrows: [
            ['e3', 'd4'],
            ['f3', 'd4'],
            ['d1', 'd4'],
          ],
        },
        {
          san: 'a6',
          lead: {
            en: 'You would like to push the b-pawn at the bishop. What does it need first?',
            ru: 'Хочется двинуть на слона пешку b. Что ей для этого нужно?',
            kk: 'Пілге b сарбазын жібергіңіз келеді. Оған алдымен не керек?',
          },
          text: {
            en: 'The b-pawn gets support and will step to b5 with an attack on the bishop. That also empties b7, and the bishop from c8 gets the way out it has waited for since move two.',
            ru: 'Пешка b получила поддержку и шагнёт на b5 с нападением на слона. Заодно освободится b7, и слон c8 получит выход, которого ждёт со второго хода.',
            kk: 'b сарбазы тірек алды, енді b5 шаршысына пілге шабуыл жасай шығады. Сонымен бірге b7 босайды да, c8 пілі екінші жүрістен бері күткен жолын алады.',
          },
          arrows: [
            ['a6', 'b5'],
            ['b7', 'b5'],
            ['c8', 'b7'],
          ],
          also: [
            {
              san: 'cxd4',
              text: {
                en: 'After exd4 White has a lonely pawn on d4 and open lines for it. This line keeps the tension and frees the bishop.',
                ru: 'После e:d4 у белых одинокая пешка d4, но и открытые линии. Здесь мы не торопимся и освобождаем слона.',
                kk: 'e:d4 жүрісінен кейін ақтардың d4 сарбазы жалғыз қалады, бірақ жолдары ашылады. Мұнда асықпай, пілді босатамыз.',
              },
            },
            {
              san: 'h6',
              text: {
                en: 'A healthy move; White answers Bh4. The bishop on c8 is the bigger worry, and the line sees to it.',
                ru: 'Здоровый ход, белые ответят Сh4. Но слон c8 важнее, им этот вариант и занимается.',
                kk: 'Пайдалы жүріс, ақтар Сh4 деп жауап береді. Бірақ c8 пілі маңыздырақ, бұл нұсқа соның қамын ойлайды.',
              },
            },
          ],
        },
        {
          san: 'Rc1',
          text: {
            en: 'The rook gets ready for the c-file, which opens as soon as somebody takes on c5. It does nothing against your b-pawn: for that White needed a4.',
            ru: 'Ладья готовится к вертикали c: она вскроется, как только кто-то возьмёт на c5. Но вашу пешку b это не остановит: для этого нужен был ход a4.',
            kk: 'Тура c тік жолына дайындалды: біреу c5 шаршысында алса, ол ашылады. Бірақ b сарбазыңызды бұл тоқтатпайды: оған a4 жүрісі керек еді.',
          },
          arrows: [
            ['c1', 'c5'],
            ['a2', 'a4'],
          ],
        },
        {
          san: 'b5',
          lead: {
            en: 'It is prepared. Win another move against the bishop.',
            ru: 'Всё готово. Выиграйте у слона ещё один ход.',
            kk: 'Бәрі дайын. Пілден тағы бір жүріс ұтыңыз.',
          },
          text: {
            en: 'The bishop has to leave for the third time. Meanwhile b7 is free, and from there your own bishop will look across the whole board at g2. The piece that was shut in becomes your best one.',
            ru: 'Слону уходить уже в третий раз. А поле b7 свободно, и ваш слон будет смотреть оттуда через всю доску на g2. Запертая фигура станет лучшей.',
            kk: 'Піл үшінші рет кетуге мәжбүр. Ал b7 бос, сол жерден піліңіз бүкіл тақта арқылы g2 сарбазына қарайды. Қамалып тұрған тас ең жақсысына айналады.',
          },
          arrows: [
            ['b5', 'c4'],
            ['c8', 'b7'],
            ['b7', 'g2'],
          ],
          also: [
            {
              san: 'b6',
              text: {
                en: 'The bishop gets to b7 like this as well, only without attacking anything on the way.',
                ru: 'Слон и так попадёт на b7, только по дороге ни на кого не нападёт.',
                kk: 'Піл бұлай да b7 шаршысына жетеді, тек жолай ешкімге шабуыл жасамайды.',
              },
            },
          ],
        },
      ],
      end: {
        text: {
          en: 'The game is level, and nothing of yours is shut in any more. Bishop to b7, rook to c8 opposite the white one, knight by b6 to c4 or d5. When you take on d4 and White takes back with the pawn, that pawn is alone: stop it with a piece on d5, then attack it.',
          ru: 'Позиция равная, и запертых фигур у вас больше нет. Слона на b7, ладью на c8 против белой, коня через b6 на c4 или d5. Если вы возьмёте на d4, а белые ответят пешкой, она останется одна: поставьте перед ней фигуру на d5 и нападайте.',
          kk: 'Позиция тең, қамалған тасыңыз қалмады. Пілді b7 шаршысына, тураны ақ тураға қарсы c8 шаршысына, атты b6 арқылы c4 не d5 шаршысына қойыңыз. d4 шаршысында алсаңыз, ал ақтар сарбазбен қайтарса, ол жалғыз қалады: алдына d5 шаршысына тас қойып, шабуылдаңыз.',
        },
        arrows: [
          ['c8', 'b7'],
          ['a8', 'c8'],
          ['d7', 'b6'],
          ['c5', 'd4'],
        ],
      },
    },
    {
      id: 'elephant-trap',
      kind: 'trap',
      title: {
        en: 'The Elephant Trap: White takes on d5',
        ru: 'Слоновая ловушка: белые берут на d5',
        kk: 'Піл тұзағы: ақтар d5 сарбазын алады',
      },
      about: {
        en: 'The knight on f6 is pinned, so the pawn on d5 seems to be free. White takes it with the knight and expects you to give in. You take back all the same and win a piece in four moves. It happens in real games again and again.',
        ru: 'Конь f6 связан, поэтому пешка d5 кажется бесплатной. Белые берут её конём и ждут, что вы смиритесь. А вы всё равно берёте в ответ и за четыре хода выигрываете фигуру. В партиях это случается снова и снова.',
        kk: 'f6 шаршысындағы ат байланған, сондықтан d5 сарбазы тегін сияқты көрінеді. Ақтар оны атпен алып, сіз көнесіз деп ойлайды. Ал сіз бәрібір қайтарып алып, төрт жүрісте бір тас ұтасыз. Партияларда бұл қайта-қайта кездеседі.',
      },
      from: { line: 'main', move: '4... Nbd7' },
      moves: [
        {
          san: 'cxd5',
          text: {
            en: 'White exchanges first. If you look at the board through White’s eyes, d5 will soon have only a pinned knight for its defence.',
            ru: 'Сначала белые меняют. Посмотрите на доску их глазами: скоро на d5 останется один защитник, и тот связан.',
            kk: 'Ақтар алдымен айырбастайды. Тақтаға солардың көзімен қараңыз: жақында d5 шаршысында бір ғана қорғаушы қалады, ол да байланған.',
          },
          arrows: [
            ['c3', 'd5'],
            ['g5', 'd8'],
          ],
          squares: ['d5'],
        },
        {
          san: 'exd5',
          lead: {
            en: 'A white pawn stands where yours was. Restore the centre.',
            ru: 'На месте вашей пешки стоит белая. Восстановите центр.',
            kk: 'Сарбазыңыздың орнында ақ сарбаз тұр. Орталықты қалпына келтіріңіз.',
          },
          text: {
            en: 'The centre is whole again. The pawn on d5 looks lost: the knight is pinned, and your other knight stands in the queen’s way on d7. Leave White in that belief.',
            ru: 'Центр снова цел. Пешка d5 выглядит обречённой: конь связан, а другой ваш конь загородил ферзю дорогу с d7. Пусть белые так и думают.',
            kk: 'Орталық қайта бүтін. d5 сарбазы құритындай көрінеді: ат байланған, екінші атыңыз d7 шаршысында уәзірдің жолын жауып тұр. Ақтар солай ойлай берсін.',
          },
          arrows: [
            ['c3', 'd5'],
            ['g5', 'f6'],
          ],
          squares: ['d5'],
          wrong: [
            {
              san: 'Nxd5',
              text: {
                en: 'Here the pin is real: the bishop takes the queen, and you have no check that wins her back. The pawn has to take.',
                ru: 'Здесь связка настоящая: слон возьмёт ферзя, а отыграть его шахом не выйдет. Брать должна пешка.',
                kk: 'Мұнда байлам шын: піл уәзірді алады, ал оны шахпен қайтара алмайсыз. Сарбазбен алу керек.',
              },
            },
          ],
        },
        {
          san: 'Nxd5',
          mistake: true,
          text: {
            en: 'The mistake. White trusts the pin: if the knight on f6 takes, the bishop takes the queen. True, but the game goes on after that.',
            ru: 'Вот и ошибка. Белые верят в связку: если конь f6 возьмёт, слон заберёт ферзя. Это правда, только партия на этом не кончится.',
            kk: 'Қате осы жерде. Ақтар байламға сенеді: f6 шаршысындағы ат алса, піл уәзірді алады. Рас, бірақ партия онымен бітпейді.',
          },
          arrows: [['g5', 'd8']],
          squares: ['d5'],
        },
        {
          san: 'Nxd5',
          offer: true,
          lead: {
            en: 'Your knight is pinned to the queen, not to the king. So it may move. What do you get for her?',
            ru: 'Конь связан с ферзём, а не с королём: ходить ему можно. Что вы получите за ферзя?',
            kk: 'Ат патшаға емес, уәзірге байланған, демек жүруіне болады. Уәзір үшін не аласыз?',
          },
          text: {
            en: 'You take the knight and give up the queen for two moves. After the bishop has taken her, a check on b4 brings her back, because the white king has no square and no piece at hand but his own queen.',
            ru: 'Вы берёте коня и на два хода отдаёте ферзя. Когда слон его заберёт, шах с b4 всё вернёт: у белого короля нет полей, а закрыться он может только своим ферзём.',
            kk: 'Атты алып, уәзірді екі жүріске бересіз. Піл оны алған соң, b4 шаршысындағы шах бәрін қайтарады: ақ патшаның қашатын шаршысы жоқ, ал оны өз уәзірі ғана жаба алады.',
          },
          arrows: [
            ['f8', 'b4'],
            ['b4', 'e1'],
          ],
          wrong: [
            {
              san: 'h6',
              text: {
                en: 'You ask the bishop where it goes, but White answers with an exchange on f6 and stays a pawn up. The knight on d5 is there for the taking.',
                ru: 'Вы спрашиваете слона, куда он пойдёт, а белые меняются на f6 и остаются с лишней пешкой. Коня на d5 можно просто взять.',
                kk: 'Пілден қайда баратынын сұрайсыз, ал ақтар f6 шаршысында айырбастап, бір сарбазы артық болып қалады. d5 шаршысындағы атты ала салуға болады.',
              },
            },
          ],
        },
        {
          san: 'Bxd8',
          text: {
            en: 'The queen is gone. Look at the white king now: pawns and pieces of his own stand all around him, and the bishop that could have covered him is far away on d8.',
            ru: 'Ферзя нет. А теперь взгляните на белого короля: вокруг свои же фигуры и пешки, а слон, который мог бы его прикрыть, далеко — на d8.',
            kk: 'Уәзір кетті. Енді ақ патшаға қараңыз: айналасында өз тастары тұр, ал оны жаба алатын піл алыста, d8 шаршысында.',
          },
          arrows: [
            ['f8', 'b4'],
            ['b4', 'e1'],
          ],
          squares: ['e1'],
        },
        {
          san: 'Bb4+',
          lead: {
            en: 'Do not take the bishop yet. The white king cannot move: use that.',
            ru: 'Слона пока не берите. Белому королю некуда идти — воспользуйтесь этим.',
            kk: 'Пілді әзірге алмаңыз. Ақ патшаның баратын жері жоқ, соны пайдаланыңыз.',
          },
          text: {
            en: 'Check, and the king has nowhere to go: the bishop also covers d2. White has one legal move, and it costs the queen.',
            ru: 'Шах, и уйти королю некуда: слон держит и d2. У белых один-единственный ход, и он стоит им ферзя.',
            kk: 'Шах, ал патшаның баратын жері жоқ: піл d2 шаршысын да бақылап тұр. Ақтарда жалғыз ғана жүріс бар, ол уәзірдің құнымен бітеді.',
          },
          arrows: [['b4', 'e1']],
          squares: ['d2'],
          wrong: [
            {
              san: 'Kxd8',
              text: {
                en: 'Too early. You would have two light pieces for the queen, and White gets time to breathe. The check wins her back first.',
                ru: 'Рано. За ферзя у вас будут две лёгкие фигуры, а белые успеют опомниться. Сначала верните ферзя шахом.',
                kk: 'Ерте. Уәзір үшін екі жеңіл тас аласыз, ал ақтар есін жиып үлгереді. Алдымен уәзірді шахпен қайтарыңыз.',
              },
            },
          ],
        },
        {
          san: 'Qd2',
          text: {
            en: 'Forced: only the queen can step in between. She is pinned against her king and will not get away.',
            ru: 'Вынужденно: закрыться можно только ферзём. Он связан со своим королём и уже не уйдёт.',
            kk: 'Амалсыз жүріс: араға тек уәзір тұра алады. Ол өз патшасына байланған, енді қашып кете алмайды.',
          },
          arrows: [['b4', 'd2']],
          squares: ['d2'],
        },
        {
          san: 'Bxd2+',
          lead: {
            en: 'Two white pieces can be taken now. Begin with the dearer one.',
            ru: 'Взять можно сразу две белые фигуры. Начните с той, что дороже.',
            kk: 'Ақтардың екі тасын алуға болады. Қымбатынан бастаңыз.',
          },
          text: {
            en: 'The queen first, and with check again, so White cannot use the move to save the bishop on d8.',
            ru: 'Сначала ферзя, и снова с шахом: увести слона с d8 белые не успеют.',
            kk: 'Алдымен уәзір, оның үстіне тағы да шахпен: ақтар d8 пілін алып кетіп үлгермейді.',
          },
          arrows: [['d2', 'e1']],
          squares: ['d8'],
          also: [
            {
              san: 'Kxd8',
              text: {
                en: 'The queen on d2 is pinned and stays where she is. Taking her at once is simply safer.',
                ru: 'Ферзь d2 связан и никуда не денется. Просто взять его сразу надёжнее.',
                kk: 'd2 шаршысындағы уәзір байланған, ешқайда кетпейді. Тек оны бірден алған сенімдірек.',
              },
            },
          ],
        },
        {
          san: 'Kxd2',
          text: {
            en: 'White takes the bishop back. The queens are level again, but your king stands right beside the bishop on d8.',
            ru: 'Белые берут слона. По ферзям снова поровну, но рядом с вашим королём стоит их слон d8.',
            kk: 'Ақтар пілді қайтарып алды. Уәзірлер бойынша тең, бірақ олардың d8 пілі патшаңыздың дәл қасында тұр.',
          },
          arrows: [['e8', 'd8']],
          squares: ['d8'],
        },
        {
          san: 'Kxd8',
          lead: {
            en: 'One white piece has gone too far into your camp.',
            ru: 'Одна белая фигура забралась к вам слишком далеко.',
            kk: 'Ақтардың бір тасы сіздің жаққа тым тереңдеп кетті.',
          },
          text: {
            en: 'Count it up: queen and bishop for queen, bishop and knight. You are a knight ahead and White has one pawn for it. Without queens the king on d8 is quite safe.',
            ru: 'Подсчитаем: вы отдали ферзя и слона, а взяли ферзя, слона и коня. У вас лишний конь, у белых за него пешка. Без ферзей королю на d8 ничего не грозит.',
            kk: 'Санап көрейік: уәзір мен піл бердіңіз, уәзір, піл және ат алдыңыз. Сізде бір ат артық, ақтарда оның орнына бір сарбаз бар. Уәзірлерсіз d8 шаршысындағы патшаға қауіп жоқ.',
          },
          squares: ['d8', 'd5'],
          wrong: [
            {
              san: 'c5',
              text: {
                en: 'Very active, but the bishop on d8 walks away to h4, and the piece you have worked for is gone.',
                ru: 'Активно, но слон с d8 уйдёт на h4, и фигура, ради которой всё затевалось, пропадёт.',
                kk: 'Белсенді жүріс, бірақ d8 пілі h4 шаршысына кетіп қалады да, соншама еңбек еткен тасыңыз жоғалады.',
              },
            },
          ],
        },
      ],
      end: {
        text: {
          en: 'A knight for a pawn is enough to win, if you stay calm. Rook to e8, c6 to support your knight on d5, the other knight to f6, then the bishop comes out. Offer exchanges: with every pair that goes, the extra knight weighs more.',
          ru: 'Конь за пешку — этого хватит для победы, если не спешить. Ладью на e8, пешку на c6 под коня d5, второго коня на f6, потом выйдет слон. Предлагайте размены: с каждой парой фигур лишний конь весит больше.',
          kk: 'Бір сарбазға бір ат: асықпасаңыз, бұл жеңіске жетеді. Тураны e8 шаршысына, сарбазды d5 шаршысындағы атты қолдау үшін c6 шаршысына, екінші атты f6 шаршысына қойыңыз, сосын піл шығады. Айырбас ұсыныңыз: тас азайған сайын артық аттың салмағы өседі.',
        },
        arrows: [
          ['h8', 'e8'],
          ['c7', 'c6'],
          ['d7', 'f6'],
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
        en: 'White takes on d5 at once. Many do that because they want a clear position. It helps your problem bishop: the pawn on e6 is gone. White will look at your king and at the pawns on b7 and c7, and you will learn where the knights guard them.',
        ru: 'Белые сразу берут на d5: многие так делают, чтобы в позиции было меньше неясного. Вашему запертому слону это на пользу, ведь пешки e6 больше нет. Белые нацелятся на короля, а вы увидите, где поставить коней, чтобы всё держать.',
        kk: 'Ақтар d5 сарбазын бірден алады: көбі позиция түсінікті болсын деп солай ойнайды. Қамалған піліңізге бұл пайдалы, өйткені e6 сарбазы кетті. Ақтар патшаңызды көздейді, ал сіз бәрін қорғап тұру үшін аттарды қайда қою керегін көресіз.',
      },
      from: { line: 'main', move: '3... Nf6' },
      moves: [
        {
          san: 'cxd5',
          text: {
            en: 'The tension in the centre is over before the pieces are out. White gets the c-file half open; the e-file will be half open for you.',
            ru: 'Напряжение в центре снято, пока фигуры ещё дома. Белым досталась полуоткрытая вертикаль c, а вам достанется вертикаль e.',
            kk: 'Тастар шықпай жатып, орталықтағы шиеленіс бітті. Ақтарға жартылай ашық c тік жолы тиді, ал сізге e тік жолы тиеді.',
          },
          arrows: [['d5', 'e6']],
          squares: ['d5'],
        },
        {
          san: 'exd5',
          lead: {
            en: 'Take back so that you keep a pawn in the centre and your bishop on c8 gets a view.',
            ru: 'Возьмите назад так, чтобы в центре осталась пешка, а слон c8 увидел свет.',
            kk: 'Орталықта сарбаз қалатындай әрі c8 пілінің жолы ашылатындай етіп қайтарып алыңыз.',
          },
          text: {
            en: 'The bishop on c8 suddenly looks as far as h3: its cage is open. And the pawn on d5 still keeps White from playing e4.',
            ru: 'Слон c8 вдруг видит всё до самого h3: путь открыт. А пешка d5 по-прежнему не пускает белых на e4.',
            kk: 'c8 пілі енді h3 шаршысына дейін көреді: оның жолы ашылды. Ал d5 сарбазы ақтарды бұрынғыша e4 шаршысына жібермейді.',
          },
          arrows: [
            ['c8', 'h3'],
            ['d5', 'e4'],
          ],
          also: [
            {
              san: 'Nxd5',
              text: {
                en: 'Good as well, and livelier: White gets a big centre with e4, and you attack it with c5. The pawn move keeps things quieter.',
                ru: 'Тоже хорошо и живее: белые построят большой центр ходом e4, а вы ударите по нему c5. Взятие пешкой спокойнее.',
                kk: 'Бұл да жақсы, ойын жандырақ болады: ақтар e4 жүрісімен үлкен орталық құрады, ал сіз c5 жүрісімен соққы бересіз. Сарбазбен алу тынышырақ.',
              },
            },
          ],
        },
        {
          san: 'Bg5',
          text: {
            en: 'The pin has come after all. White threatens to take on f6 and then on d5, once the queen has been drawn away.',
            ru: 'И всё-таки связка. Белые грозят взять на f6, а потом, когда ферзь отвлечётся, и на d5.',
            kk: 'Бәрібір байлам болды. Ақтардың қаупі: f6 шаршысында алып, уәзір алаңдаған соң, d5 сарбазын да алу.',
          },
          arrows: [
            ['g5', 'f6'],
            ['c3', 'd5'],
          ],
          squares: ['d5'],
        },
        {
          san: 'Be7',
          lead: {
            en: 'Someone other than the queen should be able to take back on f6.',
            ru: 'Взять на f6 в ответ должен уметь не только ферзь.',
            kk: 'f6 шаршысында тек уәзір емес, басқа тас та қайтарып ала алуы керек.',
          },
          text: {
            en: 'Now the bishop takes back on f6, and the queen stays on the file of the pawn on d5. The threat is gone, and castling is next.',
            ru: 'Теперь на f6 возьмёт слон, а ферзь останется охранять d5. Угрозы больше нет, следующим ходом рокировка.',
            kk: 'Енді f6 шаршысында піл қайтарып алады, ал уәзір d5 сарбазын күзетіп қалады. Қауіп жойылды, келесі жүріс — рокировка.',
          },
          arrows: [
            ['e7', 'f6'],
            ['d8', 'd5'],
          ],
          also: [
            {
              san: 'Nbd7',
              text: {
                en: 'Sets the trap of the second line: if the knight takes on d5, you take back and win a piece. A good move.',
                ru: 'Ставит ловушку из второго варианта: возьмёт конь на d5 — вы возьмёте в ответ и выиграете фигуру. Хороший ход.',
                kk: 'Екінші нұсқадағы тұзақты құрады: ат d5 сарбазын алса, қайтарып алып, бір тас ұтасыз. Жақсы жүріс.',
              },
            },
            {
              san: 'c6',
              text: {
                en: 'It supports d5 for good. You will play it in this line as well, a little later.',
                ru: 'Надёжно укрепляет d5. В этом варианте он тоже будет, только чуть позже.',
                kk: 'd5 сарбазын берік қолдайды. Бұл нұсқада да ол жүріс болады, тек сәл кейінірек.',
              },
            },
          ],
        },
        {
          san: 'e3',
          text: {
            en: 'A modest pawn move with a point: the bishop on g5 is outside already, and the one on f1 can now go to d3, straight at your future castle.',
            ru: 'Скромный, но толковый ход: слон g5 уже снаружи, а слон f1 теперь выйдет на d3 и посмотрит туда, где скоро встанет ваш король.',
            kk: 'Қарапайым, бірақ ойлы жүріс: g5 пілі сыртта тұр, ал f1 пілі енді d3 шаршысына шығып, патшаңыз жақында баратын жаққа қарайды.',
          },
          arrows: [
            ['f1', 'd3'],
            ['d3', 'h7'],
          ],
        },
        {
          san: 'O-O',
          lead: {
            en: 'One file in front of your king is half open. Do not leave him on it.',
            ru: 'Вертикаль перед вашим королём полуоткрыта. Не оставляйте его на ней.',
            kk: 'Патшаңыздың алдындағы тік жол жартылай ашық. Оны сол жолда қалдырмаңыз.',
          },
          text: {
            en: 'The king leaves the e-file and the rook arrives beside it. Later that file is yours: the rook on e8 will look at e3 and e4.',
            ru: 'Король ушёл с вертикали e, а ладья к ней пришла. Позже эта линия станет вашей: с e8 ладья посмотрит на e4 и e3.',
            kk: 'Патша e тік жолынан кетті, ал тура соған жақындады. Кейін бұл жол сіздікі болады: тура e8 шаршысынан e4 пен e3 шаршыларына қарайды.',
          },
          arrows: [['f8', 'e8']],
          also: [
            {
              san: 'c6',
              text: {
                en: 'Good and useful; only the king should not wait too long now that lines are opening.',
                ru: 'Хороший полезный ход, но королю не стоит долго ждать, раз линии открываются.',
                kk: 'Жақсы әрі пайдалы жүріс, бірақ жолдар ашыла бастағанда патшаны көп күттірмеген жөн.',
              },
            },
            {
              san: 'h6',
              text: {
                en: 'The bishop goes to h4 and the game stays the same. You can still castle next.',
                ru: 'Слон уйдёт на h4, и ничего не изменится. Рокировка следующим ходом.',
                kk: 'Піл h4 шаршысына кетеді, ойын өзгермейді. Рокировка келесі жүрісте.',
              },
            },
          ],
        },
        {
          san: 'Bd3',
          text: {
            en: 'The bishop aims at h7. When the queen comes to c2 as well, two pieces will look at that pawn, so think about its guard now.',
            ru: 'Слон прицелился в h7. Когда на c2 придёт и ферзь, на эту пешку будут смотреть двое, так что о её защите подумаем сейчас.',
            kk: 'Піл h7 сарбазын көздеді. Уәзір c2 шаршысына келсе, бұл сарбазға екі тас қарайды, сондықтан оның қорғанысын қазірден ойлаймыз.',
          },
          arrows: [
            ['d3', 'h7'],
            ['d1', 'c2'],
          ],
          squares: ['h7'],
        },
        {
          san: 'Nbd7',
          lead: {
            en: 'Your last knight should back up the one on f6 and leave the c-pawn its step.',
            ru: 'Последний конь должен поддержать коня f6 и не мешать шагнуть пешке c.',
            kk: 'Соңғы ат f6 шаршысындағы атты қолдауы керек, әрі c сарбазының жолын жаппағаны дұрыс.',
          },
          text: {
            en: 'The two knights hold on to each other: take one, and the other steps in. On c6 this knight would block the pawn that has to come there to support d5.',
            ru: 'Кони держатся друг за друга: возьмут одного, на его место встанет второй. А на c6 конь мешал бы пешке, которая должна прийти туда и подпереть d5.',
            kk: 'Екі ат бір-біріне сүйенеді: бірін алса, орнына екіншісі тұрады. Ал c6 шаршысында ат d5 сарбазын қолдауға баратын сарбазға кедергі болар еді.',
          },
          arrows: [
            ['d7', 'f6'],
            ['c7', 'c6'],
          ],
          also: [
            {
              san: 'c6',
              text: {
                en: 'The same set-up in another order. Knight, rook and this pawn all find their places in the next moves.',
                ru: 'Та же расстановка в другом порядке. Конь, ладья и эта пешка всё равно займут свои места.',
                kk: 'Сол орналасу, реті ғана басқа. Ат, тура және осы сарбаз келесі жүрістерде бәрібір орындарын табады.',
              },
            },
            {
              san: 'h6',
              text: {
                en: 'Fine; the bishop steps back to h4 and keeps its eye on f6. The knight move is needed anyway.',
                ru: 'Слон отступит на h4 и продолжит смотреть на f6. А ход конём всё равно нужен.',
                kk: 'Піл h4 шаршысына шегініп, f6 шаршысына қарай береді. Ат жүрісі бәрібір керек.',
              },
            },
          ],
        },
        {
          san: 'Nf3',
          text: {
            en: 'White completes the development and looks at e5. A knight there with the pawn on f4 behind it is White’s favourite way to attack.',
            ru: 'Белые заканчивают развитие и смотрят на e5. Конь на этом поле, а за ним пешка f4 — их любимый способ атаковать.',
            kk: 'Ақтар тастарын шығарып бітіп, e5 шаршысына қарайды. Сол жерде ат, артында f4 сарбазы — олардың сүйікті шабуылы.',
          },
          arrows: [
            ['f3', 'e5'],
            ['f2', 'f4'],
          ],
        },
        {
          san: 'Re8',
          lead: {
            en: 'You need f8 for a knight. Move the piece that stands there to a better file.',
            ru: 'Поле f8 понадобится коню. Уведите стоящую там фигуру на лучшую вертикаль.',
            kk: 'f8 шаршысы атқа керек болады. Онда тұрған тасты жақсырақ тік жолға шығарыңыз.',
          },
          text: {
            en: 'The rook takes its half-open file, and f8 is empty for the knight from d7. Two pieces gain by one move.',
            ru: 'Ладья заняла полуоткрытую вертикаль, а поле f8 освободилось для коня d7. Один ход — и лучше стоят сразу две фигуры.',
            kk: 'Тура жартылай ашық жолға шықты, f8 шаршысы d7 шаршысындағы атқа босады. Бір жүріспен екі тастың да жағдайы жақсарды.',
          },
          arrows: [['d7', 'f8']],
          squares: ['e8'],
          also: [
            {
              san: 'c6',
              text: {
                en: 'd5 gets its lasting support first, and the rook goes to e8 after that.',
                ru: 'Сначала d5 получает постоянную опору, а ладья пойдёт на e8 потом.',
                kk: 'Алдымен d5 сарбазы тұрақты тірек алады, тура e8 шаршысына кейін барады.',
              },
            },
          ],
        },
        {
          san: 'O-O',
          text: {
            en: 'Now both kings are safe, and White usually marches with the b-pawn: b4 and b5, to break up your pawns on c6 and b7.',
            ru: 'Оба короля в безопасности, и белые обычно двигают пешку b: сначала b4, потом b5, чтобы расшатать ваши пешки c6 и b7.',
            kk: 'Екі патша да қауіпсіз. Енді ақтар әдетте b сарбазын жылжытады: b4, сосын b5, мақсаты — c6 мен b7 сарбаздарыңызды әлсірету.',
          },
          arrows: [
            ['b2', 'b4'],
            ['b4', 'b5'],
          ],
        },
        {
          san: 'c6',
          lead: {
            en: 'White’s b-pawn is getting ready, and d5 has no pawn behind it yet.',
            ru: 'Белая пешка b готовится к походу, а за d5 пока не стоит ни одной пешки.',
            kk: 'Ақтардың b сарбазы жорыққа дайындалып жатыр, ал d5 сарбазының артында әлі сарбаз жоқ.',
          },
          text: {
            en: 'Now d5 is as hard as rock: whatever is exchanged there, a pawn takes back. The knight on d7 no longer has to think about it and is free to go to f8, where it guards h7.',
            ru: 'Теперь d5 неприступна: что бы там ни меняли, назад возьмёт пешка. Конь d7 от неё свободен и может уйти на f8, где он прикроет h7.',
            kk: 'Енді d5 сарбазы жартастай берік: онда не айырбасталса да, сарбаз қайтарып алады. d7 шаршысындағы ат одан босап, f8 шаршысына барып, h7 сарбазын қорғай алады.',
          },
          arrows: [
            ['c6', 'd5'],
            ['d7', 'f8'],
            ['f8', 'h7'],
          ],
          also: [
            {
              san: 'Nf8',
              text: {
                en: 'The knight belongs there, and you may go at once. With the pawn first, d5 needs no more care.',
                ru: 'Место коня именно там, и уйти можно сразу. Но если сначала пешка, о d5 больше думать не надо.',
                kk: 'Аттың орны сол жерде, бірден баруға да болады. Бірақ алдымен сарбаз жүрсе, d5 туралы енді ойламайсыз.',
              },
            },
            {
              san: 'h6',
              text: {
                en: 'It asks the bishop where it wants to stay. Good, as long as d5 gets its pawn soon.',
                ru: 'Спрашивает слона, где он хочет стоять. Хорошо, только не забудьте вскоре подпереть d5.',
                kk: 'Пілден қайда тұратынын сұрайды. Жақсы, тек жақында d5 сарбазын қолдауды ұмытпаңыз.',
              },
            },
          ],
        },
      ],
      end: {
        text: {
          en: 'Put the knight on f8: it guards h7, and the bishop on c8 sees daylight. Then the other knight jumps to e4. White cannot leave it there and has to exchange, and every exchange takes something from the attack. The game is about level, with White asking the questions for a while.',
          ru: 'Ведите коня на f8: он прикроет h7 и откроет дорогу слону c8. Потом другой конь прыгнет на e4: терпеть его там белые не смогут, начнутся размены, а каждый размен ослабляет атаку. Игра примерно равная, хотя первое время вопросы задают белые.',
          kk: 'Атты f8 шаршысына апарыңыз: ол h7 сарбазын қорғап, c8 піліне жол ашады. Сосын екінші ат e4 шаршысына секіреді: ақтар оған төзе алмай айырбастайды, ал әр айырбас шабуылды әлсіретеді. Ойын шамамен тең, тек алғашқыда сұрақты ақтар қояды.',
        },
        arrows: [
          ['d7', 'f8'],
          ['f8', 'h7'],
          ['f6', 'e4'],
        ],
      },
    },
    {
      id: 'bishop-f4',
      kind: 'line',
      title: {
        en: 'No pin: 4. Nf3 and 5. Bf4',
        ru: 'Без связки: 4. Кf3 и 5. Сf4',
        kk: 'Байламсыз: 4. Кf3 және 5. Сf4',
      },
      about: {
        en: 'White develops quietly and puts the bishop on f4. Nothing is pinned, so you castle a move earlier and open the centre while the white king is still at home. Then comes the same recipe as in the main line.',
        ru: 'Белые спокойно развиваются и ставят слона на f4. Связки нет, поэтому вы рокируетесь на ход раньше и вскрываете центр, пока белый король ещё дома. А дальше тот же рецепт, что и в главном варианте.',
        kk: 'Ақтар тастарын асықпай шығарып, пілді f4 шаршысына қояды. Байлам жоқ, сондықтан рокировканы бір жүріс ерте жасап, ақ патша әлі үйінде тұрғанда орталықты ашасыз. Әрі қарай негізгі нұсқадағы тәсілдің өзі.',
      },
      from: { line: 'main', move: '3... Nf6' },
      moves: [
        {
          san: 'Nf3',
          text: {
            en: 'White brings out the knight and keeps the choice for the bishop on c1: it may still go to g5 or to f4.',
            ru: 'Белые вывели коня, а слону c1 оставили выбор: он ещё может пойти и на g5, и на f4.',
            kk: 'Ақтар атын шығарып, c1 піліне таңдау қалдырды: ол әлі g5 шаршысына да, f4 шаршысына да бара алады.',
          },
          arrows: [
            ['c1', 'g5'],
            ['c1', 'f4'],
          ],
        },
        {
          san: 'Be7',
          lead: {
            en: 'Be ready for a pin before it comes, and clear the way for your king.',
            ru: 'Подготовьтесь к связке заранее и освободите дорогу королю.',
            kk: 'Байламға алдын ала дайындалып, патшаңыздың жолын босатыңыз.',
          },
          text: {
            en: 'If the bishop goes to g5 now, it pins nothing. On d6 yours would look more active, but the pawn from c4 could step to c5 and chase it away.',
            ru: 'Если слон теперь пойдёт на g5, связывать ему некого. На d6 ваш слон стоял бы активнее, но пешка c4 шагнула бы на c5 и прогнала его.',
            kk: 'Енді ақ піл g5 шаршысына барса, ешкімді байлай алмайды. d6 шаршысында піліңіз белсендірек болар еді, бірақ c4 сарбазы c5 шаршысына шығып, оны қуып жіберер еді.',
          },
          arrows: [
            ['e7', 'g5'],
            ['c4', 'c5'],
          ],
          also: [
            {
              san: 'c5',
              text: {
                en: 'Good and sharper: both sides get open lines before anyone has castled. This line castles first.',
                ru: 'Хорошо и острее: линии вскроются до рокировок. В этом варианте сначала прячут короля.',
                kk: 'Жақсы, бірақ өткірлеу: рокировкаға дейін жолдар ашылады. Бұл нұсқада алдымен патша жасырынады.',
              },
            },
            {
              san: 'Nbd7',
              text: {
                en: 'Sound, and it keeps the trap on d5 in case the bishop comes to g5. The bishop move brings castling nearer.',
                ru: 'Надёжно и сохраняет ловушку на d5, если слон выйдет на g5. Но ход слоном приближает рокировку.',
                kk: 'Сенімді, піл g5 шаршысына шықса, d5 шаршысындағы тұзақ та сақталады. Бірақ піл жүрісі рокировканы жақындатады.',
              },
            },
          ],
        },
        {
          san: 'Bf4',
          text: {
            en: 'From f4 the bishop sees c7 and e5. Your knight on f6 is free, and nothing is threatened.',
            ru: 'С f4 слону видны c7 и e5. Зато ваш конь f6 свободен, и угроз никаких.',
            kk: 'f4 шаршысынан піл c7 мен e5 шаршыларын көреді. Есесіне f6 шаршысындағы атыңыз бос, ешқандай қауіп жоқ.',
          },
          arrows: [['f4', 'c7']],
          squares: ['e5'],
        },
        {
          san: 'O-O',
          lead: {
            en: 'White has not castled and needs two more moves for it. Be the first.',
            ru: 'Белым до рокировки ещё два хода. Успейте первым.',
            kk: 'Ақтарға рокировкаға дейін әлі екі жүріс керек. Бірінші болып үлгеріңіз.',
          },
          text: {
            en: 'You are ahead in the race: your king is home, and the white one still stands behind the pawns you are about to attack.',
            ru: 'В этой гонке вы впереди: ваш король уже дома, а белый всё ещё стоит за пешками, по которым вы сейчас ударите.',
            kk: 'Бұл жарыста алдасыз: сіздің патшаңыз орнында, ал ақ патша сіз қазір соққы беретін сарбаздардың артында тұр.',
          },
          arrows: [['c7', 'c5']],
          squares: ['g8', 'e1'],
          also: [
            {
              san: 'c5',
              text: {
                en: 'Possible at once too. With the king castled there is nothing to worry about when the centre opens.',
                ru: 'Можно и сразу. Но после рокировки вскрытие центра вас уже ничем не пугает.',
                kk: 'Бірден де болады. Бірақ рокировкадан кейін орталықтың ашылуы сізге қорқынышты емес.',
              },
            },
            {
              san: 'dxc4',
              text: {
                en: 'White gets the pawn back, but has to spend time on it. Better keep this for the moment when the bishop from f1 has moved.',
                ru: 'Пешку белые вернут, хоть и не сразу. Лучше приберечь это до того, как сходит слон f1.',
                kk: 'Ақтар сарбазды бірден болмаса да қайтарады. Мұны f1 пілі жүрген сәтке сақтаған жақсы.',
              },
            },
          ],
        },
        {
          san: 'e3',
          text: {
            en: 'White supports d4 and opens the way for the bishop on f1. Before White castles, that bishop still has to move.',
            ru: 'Белые укрепили d4 и выпускают слона f1. До рокировки ему ещё надо сходить.',
            kk: 'Ақтар d4 сарбазын бекітіп, f1 піліне жол ашты. Рокировкаға дейін ол әлі жүруі керек.',
          },
          arrows: [
            ['e3', 'd4'],
            ['f1', 'e2'],
          ],
        },
        {
          san: 'c5',
          lead: {
            en: 'The white king is still in the middle. Open the game against the pawn on d4.',
            ru: 'Белый король ещё в центре. Вскрывайте игру против пешки d4.',
            kk: 'Ақ патша әлі ортада. d4 сарбазына қарсы ойынды ашыңыз.',
          },
          text: {
            en: 'Every file that opens now is more dangerous for White than for you. Two moves later the king would be gone and the same push worth much less.',
            ru: 'Любая линия, которая сейчас вскроется, опаснее для белых, чем для вас. Через два хода король уйдёт, и тот же удар будет стоить куда меньше.',
            kk: 'Қазір ашылған кез келген жол сізден гөрі ақтарға қауіпті. Екі жүрістен кейін патша кетеді де, сол соққының пайдасы әлдеқайда азаяды.',
          },
          arrows: [['c5', 'd4']],
          squares: ['e1'],
          also: [
            {
              san: 'Nbd7',
              text: {
                en: 'Calm and good; c5 then follows a move later. Here you use the moment when White is not ready.',
                ru: 'Спокойно и хорошо, а c5 будет ходом позже. Здесь мы пользуемся тем, что белые не готовы.',
                kk: 'Тыныш әрі жақсы, c5 келесі жүрісте болады. Мұнда ақтардың дайын емес сәтін пайдаланамыз.',
              },
            },
            {
              san: 'b6',
              text: {
                en: 'The bishop goes straight to b7. In this line the centre comes first.',
                ru: 'Слон сразу идёт на b7. В этом варианте сначала центр.',
                kk: 'Піл бірден b7 шаршысына барады. Бұл нұсқада алдымен орталық.',
              },
            },
          ],
        },
        {
          san: 'dxc5',
          text: {
            en: 'White takes, so as not to be left with a weak pawn on d4. But White’s centre pawn is gone, and the queens look at each other along the d-file.',
            ru: 'Белые берут, чтобы не остаться со слабой пешкой d4. Но их центральной пешки больше нет, а ферзи смотрят друг на друга по вертикали d.',
            kk: 'Ақтар d4 сарбазы әлсіз қалмасын деп алды. Бірақ орталық сарбазы жоқ, ал уәзірлер d тік жолы бойымен бір-біріне қарап тұр.',
          },
          arrows: [['d1', 'd5']],
          squares: ['c5'],
        },
        {
          san: 'Bxc5',
          lead: {
            en: 'Take the pawn back with a piece that gets a better diagonal by it.',
            ru: 'Отыграйте пешку фигурой, которой это откроет хорошую диагональ.',
            kk: 'Сарбазды осыдан жақсы диагональ алатын таспен қайтарыңыз.',
          },
          text: {
            en: 'Material is level, and the bishop stands more actively than on e7: along this diagonal it looks at e3 and f2, close to the white king.',
            ru: 'Материал равен, а слон стоит активнее, чем на e7: по этой диагонали он смотрит на e3 и f2, рядом с белым королём.',
            kk: 'Материал тең, ал піл e7 шаршысындағыдан белсенді тұр: осы диагональмен ол ақ патшаның жанындағы e3 пен f2 сарбаздарына қарайды.',
          },
          arrows: [['c5', 'e3']],
          squares: ['f2'],
          also: [
            {
              san: 'Nc6',
              text: {
                en: 'The pawn on c5 does not run away. Taking at once is easier to remember.',
                ru: 'Пешка c5 никуда не убежит. Но взять сразу проще запомнить.',
                kk: 'c5 сарбазы ешқайда қашпайды. Бірақ бірден алу есте оңай сақталады.',
              },
            },
            {
              san: 'dxc4',
              text: {
                en: 'It can be played, but queens go off and White’s bishop comes to c4 in a single move. Wait until it has gone to e2 or d3.',
                ru: 'Так можно, но ферзи разменяются, а слон придёт на c4 за один ход. Подождите, пока он сходит на e2 или d3.',
                kk: 'Болады, бірақ уәзірлер айырбасталып, ақ піл c4 шаршысына бір-ақ жүрісте келеді. Ол e2 не d3 шаршысына жүргенше күтіңіз.',
              },
            },
          ],
        },
        {
          san: 'Be2',
          text: {
            en: 'White hurries to castle. The bishop has made its move, and that is the signal to think of the pawn on c4.',
            ru: 'Белые спешат рокироваться. Слон сходил, а значит, пришло время вспомнить о пешке c4.',
            kk: 'Ақтар рокировкаға асығады. Піл жүріп қойды, демек, c4 сарбазын еске алатын уақыт келді.',
          },
          arrows: [['e1', 'g1']],
          squares: ['c4', 'e2'],
        },
        {
          san: 'dxc4',
          lead: {
            en: 'The white bishop has gone to its place. Which exchange costs it another move?',
            ru: 'Белый слон занял своё место. Какой размен заставит его ходить снова?',
            kk: 'Ақ піл орнына тұрды. Қай айырбас оны тағы жүруге мәжбүр етеді?',
          },
          text: {
            en: 'The recipe of the main line: the bishop goes from e2 to c4 and has needed two moves for a way of one. If queens are exchanged on d1, that is fine with you.',
            ru: 'Рецепт из главного варианта: слон идёт с e2 на c4 и тратит два хода на дорогу в один. Если ферзи разменяются на d1, вас это устраивает.',
            kk: 'Негізгі нұсқадағы тәсіл: піл e2 шаршысынан c4 шаршысына барып, бір жүрістік жолға екі жүріс жұмсайды. Уәзірлер d1 шаршысында айырбасталса, сізге оның зияны жоқ.',
          },
          arrows: [
            ['e2', 'c4'],
            ['d8', 'd1'],
          ],
          also: [
            {
              san: 'Nc6',
              text: {
                en: 'A good square for the knight. The chance to win a move against the bishop is gone after White castles, though, so take first.',
                ru: 'Хорошее поле для коня. Но лучше сначала взять: сейчас это стоит белому слону хода.',
                kk: 'Атқа жақсы шаршы. Бірақ алдымен алған дұрыс: қазір бұл ақ пілге бір жүріске түседі.',
              },
            },
          ],
        },
        {
          san: 'Bxc4',
          text: {
            en: 'White is level again. The bishop on c4 stands on a square your b-pawn can reach, with a little preparation.',
            ru: 'Белые вернули пешку. Но на c4 до слона может добраться ваша пешка b, если её немного подготовить.',
            kk: 'Ақтар сарбазды қайтарды. Бірақ c4 шаршысындағы пілге b сарбазыңыз жете алады, тек аздап дайындық керек.',
          },
          arrows: [
            ['b7', 'b5'],
            ['b5', 'c4'],
          ],
        },
        {
          san: 'a6',
          lead: {
            en: 'Bishop and knight both guard b5. Give your b-pawn a companion.',
            ru: 'Поле b5 держат и слон, и конь. Дайте пешке b помощницу.',
            kk: 'b5 шаршысын піл де, ат та бақылап тұр. b сарбазына көмекші беріңіз.',
          },
          text: {
            en: 'Played at once, b5 loses a pawn. With this one beside it the push works, and White has to find time for a4 if it is to be stopped.',
            ru: 'Сразу b5 теряет пешку. А теперь, когда рядом есть помощница, этот ход пройдёт, и белым надо искать время на a4, чтобы его остановить.',
            kk: 'Бірден b5 жүрсеңіз, сарбаздан айырыласыз. Ал қасында көмекшісі болса, жүріс өтеді, оны тоқтату үшін ақтар a4 жүрісіне уақыт табуы керек.',
          },
          arrows: [
            ['a6', 'b5'],
            ['c4', 'b5'],
            ['c3', 'b5'],
          ],
          also: [
            {
              san: 'Nc6',
              text: {
                en: 'The knight looks at e5 and b4. The bishop from c8 then comes out later; this line sees to it first.',
                ru: 'Конь смотрит на e5 и b4. Но слон c8 выйдет тогда позже, а этот вариант начинает с него.',
                kk: 'Ат e5 пен b4 шаршыларына қарайды. Бірақ онда c8 пілі кешірек шығады, ал бұл нұсқа содан бастайды.',
              },
            },
            {
              san: 'Qxd1+',
              text: {
                en: 'An honest, level endgame: the rook takes back, and the white king has not castled yet. If you like the middlegame better, keep the queens.',
                ru: 'Честный равный эндшпиль: ладья возьмёт назад, белый король ещё в центре. Но если вам милее миттельшпиль, ферзей не меняйте.',
                kk: 'Адал, тең эндшпиль: тура қайтарып алады, ақ патша әлі ортада. Миттельшпиль ұнаса, уәзірлерді айырбастамаңыз.',
              },
            },
          ],
        },
        {
          san: 'O-O',
          text: {
            en: 'White gets the king to safety at last and allows your plan. With a4 White could have prevented it, at the price of a hole on b4.',
            ru: 'Белые наконец убрали короля, но ваш план пропустили. Помешать ему мог ход a4, правда, ценой слабого поля b4.',
            kk: 'Ақтар ақыры патшасын жасырды, бірақ жоспарыңызға жол берді. Оған a4 жүрісі кедергі болар еді, оның есесіне b4 шаршысы әлсірер еді.',
          },
          arrows: [
            ['b7', 'b5'],
            ['a2', 'a4'],
          ],
          squares: ['b4'],
        },
        {
          san: 'b5',
          lead: {
            en: 'Your small pawn move has done its work. Now chase the bishop.',
            ru: 'Маленький ход пешкой своё дело сделал. Гоните слона.',
            kk: 'Сарбаздың кішкентай жүрісі өз ісін атқарды. Енді пілді қуыңыз.',
          },
          text: {
            en: 'The bishop retreats, and the queenside is comfortable for you now: b7 for the bishop, d7 for the knight, c8 for the rook. That is why it paid to wait before taking on c4.',
            ru: 'Слон отступает, а на ферзевом фланге вам теперь удобно: b7 для слона, d7 для коня, c8 для ладьи. Вот ради чего стоило подождать с d:c4.',
            kk: 'Піл шегінеді, ал уәзір қанатында сізге енді ыңғайлы: пілге b7, атқа d7, тураға c8 шаршысы бар. d:c4 жүрісімен күткеннің пайдасы осы.',
          },
          arrows: [
            ['b5', 'c4'],
            ['c8', 'b7'],
            ['b8', 'd7'],
          ],
          also: [
            {
              san: 'Nc6',
              text: {
                en: 'The knight develops and nothing is wrong with it. But the bishop on c4 can still be chased now, before White plays a4.',
                ru: 'Конь развивается, и это неплохо. Но слона c4 надо гнать сейчас, пока белые не сыграли a4.',
                kk: 'Ат ойынға қосылады, бұл жаман емес. Бірақ c4 пілін қазір, ақтар a4 жүргенше қуу керек.',
              },
            },
          ],
        },
      ],
      end: {
        text: {
          en: 'A level game in which your pieces have found good squares. Bishop to b7, knight to d7, rook to c8; the queen goes to e7 or b6. Do not hurry to exchange queens now: your bishops on b7 and c5 both look towards the white king, and with queens on the board that counts.',
          ru: 'Позиция равная, и у ваших фигур хорошие места. Слона на b7, коня на d7, ладью на c8, ферзя на e7 или b6. С разменом ферзей не спешите: слоны с b7 и c5 смотрят в сторону белого короля, и с ферзями это важнее.',
          kk: 'Позиция тең, тастарыңыз жақсы шаршылар тапты. Пілді b7, атты d7, тураны c8, уәзірді e7 не b6 шаршысына қойыңыз. Уәзірлерді айырбастауға асықпаңыз: b7 мен c5 шаршыларынан пілдер ақ патша жаққа қарайды, уәзірлер барда оның маңызы зор.',
        },
        arrows: [
          ['c8', 'b7'],
          ['b8', 'd7'],
          ['d8', 'e7'],
        ],
      },
    },
    {
      id: 'pawn-storm-c5',
      kind: 'trap',
      title: {
        en: 'White pushes past: 4. c5',
        ru: 'Белые проходят мимо: 4. c5',
        kk: 'Ақтар қасынан өтеді: 4. c5',
      },
      about: {
        en: 'Instead of fighting for d5, White pushes the pawn to c5 and wants to squeeze you. It looks strong and is a mistake: the front pawn needs help, its helpers need help too, and in the end the rook on a1 pays for it.',
        ru: 'Вместо борьбы за d5 белые двигают пешку на c5 и хотят вас зажать. Выглядит сильно, но это ошибка: передней пешке нужна помощь, помощницам тоже, и в конце за всё платит ладья a1.',
        kk: 'Ақтар d5 үшін күреспей, сарбазын c5 шаршысына жылжытып, сізді қысқысы келеді. Күшті көрінгенімен, бұл — қате: алдыңғы сарбазға көмек керек, көмекшілеріне де көмек керек, ақырында бәрін a1 турасы төлейді.',
      },
      from: { line: 'main', move: '3... Nf6' },
      moves: [
        {
          san: 'c5',
          mistake: true,
          text: {
            en: 'The pawn takes d6 from your bishop, and that is annoying. But it is a mistake all the same: nothing attacks d5 any more, and a pawn so far ahead can be attacked from the side.',
            ru: 'Пешка отняла у вашего слона поле d6, и это неприятно. И всё-таки это ошибка: на d5 больше никто не нападает, а пешку, ушедшую так далеко, легко подбить сбоку.',
            kk: 'Сарбаз піліңізден d6 шаршысын тартып алды, бұл жағымсыз. Сонда да бұл — қате: d5 сарбазына енді ешкім шабуыл жасамайды, ал сонша алға кеткен сарбазды бүйірден соғу оңай.',
          },
          arrows: [['c5', 'd6']],
          squares: ['c5'],
        },
        {
          san: 'b6',
          lead: {
            en: 'White’s foremost pawn has left its friends. Nibble at it from the side.',
            ru: 'Передняя пешка белых оторвалась от своих. Подбейте её сбоку.',
            kk: 'Ақтардың алдыңғы сарбазы өзгелерден ұзап кетті. Оны бүйірінен соғыңыз.',
          },
          text: {
            en: 'You ask the pawn on c5 a question. If it takes on b6, your a-pawn takes back and the rook gets an open file. If it stays, it must be protected.',
            ru: 'Вы задаёте пешке c5 вопрос. Возьмёт на b6 — возьмёт в ответ ваша пешка a, и ладья получит открытую вертикаль. Останется — её придётся защищать.',
            kk: 'c5 сарбазына сұрақ қойдыңыз. Ол b6 сарбазын алса, a сарбазыңыз қайтарып алып, тураға ашық жол береді. Орнында қалса, оны қорғау керек болады.',
          },
          arrows: [
            ['b6', 'c5'],
            ['a7', 'b6'],
          ],
          also: [
            {
              san: 'Be7',
              text: {
                en: 'You castle next, and the pawn on c5 stays a target for later. Attacking it at once is more to the point.',
                ru: 'Дальше рокировка, а пешка c5 подождёт. Но напасть на неё сразу полезнее.',
                kk: 'Келесі жүрісте рокировка, c5 сарбазы күте тұрады. Бірақ оған бірден шабуыл жасаған пайдалырақ.',
              },
            },
          ],
          wrong: [
            {
              san: 'Bxc5',
              text: {
                en: 'The pawn on d4 protects it: you would lose a bishop for a pawn. Only another pawn can deal with it.',
                ru: 'Её защищает пешка d4: вы отдадите слона за пешку. Справиться с ней может только другая пешка.',
                kk: 'Оны d4 сарбазы қорғап тұр: бір сарбаз үшін пілден айырыласыз. Онымен тек басқа сарбаз күресе алады.',
              },
            },
          ],
        },
        {
          san: 'b4',
          text: {
            en: 'White wants to keep the outpost at any price. The new pawn holds c5, but look who holds the new one: nobody.',
            ru: 'Белые хотят сохранить этот клин любой ценой. Новая пешка держит c5, но кто держит её саму? Никто.',
            kk: 'Ақтар бұл сынаны қалай да сақтағысы келеді. Жаңа сарбаз c5 сарбазын ұстап тұр, ал оның өзін кім ұстап тұр? Ешкім.',
          },
          arrows: [['b4', 'c5']],
          squares: ['b4'],
        },
        {
          san: 'a5',
          lead: {
            en: 'Do not touch the front pawn yet. Hit the one that holds it.',
            ru: 'Переднюю пешку пока не трогайте. Бейте ту, которая её держит.',
            kk: 'Алдыңғы сарбазға әзірге тиіспеңіз. Оны ұстап тұрғанын соғыңыз.',
          },
          text: {
            en: 'The base of the chain is attacked. If this pawn takes on a5 or runs to b5, c5 is left alone and falls. White has to protect once more.',
            ru: 'Удар по основанию цепи. Возьмёт эта пешка на a5 или убежит на b5 — и c5 останется одна и пропадёт. Белым снова нужна защита.',
            kk: 'Тізбектің түбіне соққы. Бұл сарбаз a5 шаршысында алса немесе b5 шаршысына қашса, c5 жалғыз қалып, құриды. Ақтарға тағы қорғаныс керек.',
          },
          arrows: [
            ['a5', 'b4'],
            ['b6', 'c5'],
          ],
        },
        {
          san: 'a3',
          mistake: true,
          text: {
            en: 'The move nearly everybody plays, and it is a mistake. The pawn protects b4 only in appearance: behind it stands the rook on a1, and opposite is yours.',
            ru: 'Так отвечает почти каждый, и это ошибка. Пешка защищает b4 только для вида: за ней стоит ладья a1, а напротив — ваша.',
            kk: 'Көбі дәл осылай жауап береді, бірақ бұл — қате. Сарбаз b4 сарбазын тек көз үшін қорғап тұр: артында a1 турасы, ал қарсысында сіздің тураңыз.',
          },
          arrows: [['a8', 'a5']],
          squares: ['a1', 'a3'],
        },
        {
          san: 'axb4',
          lead: {
            en: 'The pawn on a3 cannot really take back. Look along the a-file and you will see why.',
            ru: 'Пешка a3 на самом деле взять не может. Посмотрите вдоль вертикали a и поймёте почему.',
            kk: 'a3 сарбазы шын мәнінде қайтарып ала алмайды. a тік жолына қарасаңыз, себебін көресіз.',
          },
          text: {
            en: 'You are a pawn up, and the pawn on b4 attacks the knight on c3 as well. If a3 takes, the file is open and the rook on a1 hangs.',
            ru: 'У вас лишняя пешка, и с b4 она бьёт ещё и коня c3. А возьмёт пешка a3 — вертикаль откроется, и ладья a1 повиснет.',
            kk: 'Сізде бір сарбаз артық, ол b4 шаршысынан c3 шаршысындағы атқа да шабуыл жасап тұр. a3 сарбазы алса, жол ашылып, a1 турасы қорғаусыз қалады.',
          },
          arrows: [
            ['b4', 'c3'],
            ['b4', 'a3'],
          ],
          squares: ['a1'],
          wrong: [
            {
              san: 'bxc5',
              text: {
                en: 'You take the wrong pawn: White takes on c5 or a5 and the chain holds a while longer. The blow lands on b4.',
                ru: 'Это не та пешка: белые возьмут в ответ, и цепь ещё подержится. Бить надо на b4.',
                kk: 'Бұл — басқа сарбаз: ақтар қайтарып алады да, тізбек әлі шыдайды. Соққы b4 шаршысына түсуі керек.',
              },
            },
          ],
        },
        {
          san: 'axb4',
          mistake: true,
          text: {
            en: 'White takes back without a look at the file, and that is the last mistake: nothing stands between the two rooks now, and it is your move.',
            ru: 'Белые берут назад, не взглянув на вертикаль. Это последняя ошибка: между ладьями больше никого нет, а ход ваш.',
            kk: 'Ақтар тік жолға қарамай, қайтарып алды. Бұл — соңғы қате: екі тураның арасында енді ешкім жоқ, ал жүріс сіздікі.',
          },
          arrows: [['a8', 'a1']],
        },
        {
          san: 'Rxa1',
          lead: {
            en: 'Two rooks face each other, and it is your turn.',
            ru: 'Две ладьи смотрят друг на друга, а ход ваш.',
            kk: 'Екі тура бір-біріне қарап тұр, ал жүріс сіздікі.',
          },
          text: {
            en: 'A whole rook for nothing. The white queen would like to take back from d1, but her own bishop on c1 stands in the way.',
            ru: 'Целая ладья даром. Белый ферзь с d1 рад бы взять в ответ, но ему мешает собственный слон c1.',
            kk: 'Бүтін бір тура тегін. Ақ уәзір d1 шаршысынан қайтарып алар еді, бірақ c1 шаршысындағы өз пілі жолын жауып тұр.',
          },
          arrows: [['a1', 'c1']],
          squares: ['a1'],
          wrong: [
            {
              san: 'bxc5',
              text: {
                en: 'Now White uses the open file: the rook from a1 takes yours on a8. Whoever takes first gets the rook.',
                ru: 'Теперь открытой вертикалью воспользуются белые: ладья a1 возьмёт вашу на a8. Ладью получит тот, кто возьмёт первым.',
                kk: 'Енді ашық жолды ақтар пайдаланады: a1 турасы a8 тураңызды алады. Кім бірінші алса, тура соныкі.',
              },
            },
          ],
        },
      ],
      end: {
        text: {
          en: 'You are a rook up, and the pawns on c5 and b4 are still weak: take on c5 when it is free. Bring the rook back before White shuts it in, then bishop to e7 and castle. From here on simple moves and exchanges are enough.',
          ru: 'У вас лишняя ладья, а пешки c5 и b4 по-прежнему слабы: берите на c5, когда это безопасно. Верните ладью, пока её не заперли, потом слон на e7 и рокировка. Дальше хватит простых ходов и разменов.',
          kk: 'Сізде бір тура артық, c5 пен b4 сарбаздары әлі де әлсіз: қауіпсіз болғанда c5 сарбазын алыңыз. Тураны қамап қоймай тұрғанда қайтарыңыз, сосын піл e7 шаршысына, одан кейін рокировка. Әрі қарай қарапайым жүрістер мен айырбастар жетеді.',
        },
        arrows: [
          ['a1', 'a8'],
          ['f8', 'e7'],
          ['b6', 'c5'],
        ],
      },
    },
  ],
};
