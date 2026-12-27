import type { Opening } from '../schema';

// The Vienna Game for White.
//
// Its lines: 2... Nf6 3. f4 with the right answer 3... d5; the pawn that Black should not take,
// 3... exf4; the quiet game after 2... Nc6 3. Bc4 Nf6; the queen's raid on g7 when the bishop goes
// to c5 instead; and 2... Bc5, where White gives a knight for two moves and gets it back.
export const opening: Opening = {
  id: 'vienna-game',
  summary: {
    en: 'A quiet knight move, then the f-pawn storms ahead. Attack with a safe base.',
    ru: 'Тихий ход конём, а следом рывок пешки f. Атака с надёжным тылом.',
    kk: 'Аттың тыныш жүрісі, артынан f сарбазының екпіні. Тірегі берік шабуыл.',
  },
  idea: [
    {
      text: {
        en: 'The knight protects e4 before anyone attacks it. That sounds modest, but now you may advance another pawn without looking back.',
        ru: 'Конь защитил e4 раньше, чем на неё кто-то напал. Звучит скромно, зато теперь можно двигать другую пешку без оглядки.',
        kk: 'Ат e4 сарбазын оған ешкім шабуыл жасамай тұрып қорғады. Қарапайым көрінеді, бірақ енді екінші сарбазды алаңсыз жылжытуға болады.',
      },
      arrows: [['c3', 'e4']],
      squares: ['e4'],
    },
    {
      text: {
        en: 'That pawn is the one from f2. The other knight is still at home, so its way to f4 is free, and there it attacks e5.',
        ru: 'Эта пешка — с f2. Второй конь ещё дома и не мешает ей: с f4 она нападёт на e5.',
        kk: 'Ол — f2 сарбазы. Екінші ат әлі орнында, жолын бөгемейді: сарбаз f4 шаршысынан e5 сарбазына шабуыл жасайды.',
      },
      arrows: [
        ['f2', 'f4'],
        ['f4', 'e5'],
      ],
    },
    {
      at: { line: 'main', move: '9. O-O' },
      text: {
        en: 'When the f-pawn is exchanged, your rook gets the whole f-file as soon as you castle. The black king usually lives at the other end of it.',
        ru: 'Когда пешка f разменяется, ладья после рокировки получит всю вертикаль f. А на другом её конце обычно живёт чёрный король.',
        kk: 'f сарбазы айырбасталса, рокировкадан кейін тураңыз бүкіл f тік жолын алады. Ал оның екінші шетінде көбіне қара патша тұрады.',
      },
      arrows: [['f1', 'f6']],
      squares: ['g8'],
    },
    {
      at: { line: 'quiet', move: '3. Bc4' },
      text: {
        en: 'If a black knight comes to c6, do not push at once: put the bishop on c4 first. It keeps Black from d5, the move that would spoil the fun.',
        ru: 'Если чёрный конь вышел на c6, не спешите с пешкой: сначала слон на c4. Он мешает ходу d5, который испортил бы вам всю атаку.',
        kk: 'Қара ат c6 шаршысына шықса, сарбазбен асықпаңыз: алдымен пілді c4 шаршысына қойыңыз. Ол шабуылыңызды бұзатын d5 жүрісіне кедергі жасайды.',
      },
      arrows: [['c4', 'd5']],
      squares: ['d5'],
    },
  ],
  plans: {
    white: {
      at: { line: 'main', move: '9. O-O' },
      text: {
        en: 'Attack where your rook looks. The knight goes to e5, the bishop to g5, and the queen comes to the kingside by e1 and h4. The bishop on d3 already sees h7, the pawn beside the black king.',
        ru: 'Атакуйте там, куда смотрит ладья. Конь идёт на e5, слон на g5, а ферзь через e1 и h4 перебирается к королю. Слон d3 уже видит h7, пешку рядом с чёрным королём.',
        kk: 'Тураңыз қарап тұрған жақта шабуылдаңыз. Ат e5 шаршысына, піл g5 шаршысына барады, ал уәзір e1 мен h4 арқылы патша қанатына шығады. d3 пілі қара патшаның жанындағы h7 сарбазын қазірдің өзінде көріп тұр.',
      },
      arrows: [
        ['f3', 'e5'],
        ['c1', 'g5'],
        ['d1', 'e1'],
        ['e1', 'h4'],
      ],
    },
    black: {
      at: { line: 'main', move: '9. O-O' },
      text: {
        en: 'Black strikes at d4 with the c-pawn, and the bishop from e7 may come to c5 with a look at your king on g1. The bishop from c8 wants g4, to pin the knight you attack with.',
        ru: 'Чёрные бьют по d4 пешкой c, а слон e7 может выйти на c5 и посмотреть на вашего короля. Слон c8 хочет на g4, чтобы связать вашего главного коня.',
        kk: 'Қаралар d4 сарбазына c сарбазымен соққы береді, ал e7 пілі c5 шаршысына шығып, g1 шаршысындағы патшаңызды көздей алады. c8 пілі g4 шаршысынан атыңызды байлағысы келеді.',
      },
      arrows: [
        ['c7', 'c5'],
        ['c5', 'd4'],
        ['c8', 'g4'],
      ],
    },
  },
  lines: [
    {
      id: 'main',
      kind: 'main',
      title: {
        en: 'Black strikes back: 3…d5',
        ru: 'Чёрные бьют в ответ: 3…d5',
        kk: 'Қаралар соққымен жауап береді: 3…d5',
      },
      about: {
        en: 'This is how Black should meet your f-pawn: with a blow in the centre. The knight lands on e4, you build a chain behind your pawn on e5, and then you open the f-file for your rook. Level, but the attack is yours.',
        ru: 'Так и надо встречать вашу пешку f: ударом в центре. Чёрный конь попадает на e4, вы строите пешечную цепь до e5, а потом вскрываете вертикаль f для ладьи. Игра равная, но атакуете вы.',
        kk: 'f сарбазыңызға дұрыс жауап осы: орталықтағы соққы. Қара ат e4 шаршысына жетеді, сіз e5 сарбазын тіреп, сарбаз тізбегін құрасыз, сосын тураға f тік жолын ашасыз. Ойын тең, бірақ шабуылдайтын — сіз.',
      },
      moves: [
        {
          san: 'e4',
          lead: {
            en: 'Claim a central square with the pawn that opens the most lines behind it.',
            ru: 'Займите центр той пешкой, за которой открывается больше всего линий.',
            kk: 'Орталықты артындағы жолдарды көбірек ашатын сарбазбен алыңыз.',
          },
          text: {
            en: 'The bishop from f1 can now go to c4 and the queen to g4 or h5: in the Vienna you will need both of them. The pawn itself will soon need a guard, and that is your next move.',
            ru: 'Слон f1 теперь может выйти на c4, а ферзь на g4 или h5: в венской партии понадобится и то и другое. Самой пешке скоро нужна будет защита — о ней следующий ход.',
            kk: 'f1 пілі енді c4 шаршысына, уәзір g4 не h5 шаршысына шыға алады: Вена партиясында екеуі де керек болады. Сарбаздың өзіне жақында қорғаушы керек, келесі жүріс сол туралы.',
          },
          arrows: [
            ['f1', 'c4'],
            ['d1', 'g4'],
          ],
        },
        {
          san: 'e5',
          text: {
            en: 'Two pawns face each other, and neither can move. Yours has a helper waiting on f2; the helper of Black’s pawn on f7 cannot leave its king so easily.',
            ru: 'Пешки упёрлись друг в друга. У вашей есть помощница на f2, а чёрной пешке f7 так просто от короля не уйти.',
            kk: 'Екі сарбаз бір-біріне тіреліп тұр. Сіздікінің f2 шаршысында көмекшісі бар, ал қаралардың f7 сарбазы өз патшасынан оңай кете алмайды.',
          },
          arrows: [['f2', 'f4']],
          squares: ['e4', 'e5'],
        },
        {
          san: 'Nc3',
          lead: {
            en: 'Protect your pawn in advance, but keep the f-pawn free to move.',
            ru: 'Защитите свою пешку заранее, но не загораживайте дорогу пешке f.',
            kk: 'Сарбазыңызды алдын ала қорғаңыз, бірақ f сарбазының жолын жаппаңыз.',
          },
          text: {
            en: 'The Vienna Game. This knight holds e4 and d5; the other one stays on g1 for a while, because on f3 it would stop the f-pawn. Black is not attacked, so there is no hurry in the position yet.',
            ru: 'Венская партия. Этот конь держит e4 и d5, а второй пока ждёт на g1: на f3 он закрыл бы дорогу пешке f. На чёрных никто не нападает, и спешки в позиции пока нет.',
            kk: 'Вена партиясы. Бұл ат e4 пен d5 шаршыларын ұстап тұр, ал екіншісі әзірге g1 шаршысында күтеді: f3 шаршысында ол f сарбазының жолын жабар еді. Қараларға ешкім шабуылдап тұрған жоқ, сондықтан асығыс жоқ.',
          },
          arrows: [
            ['c3', 'e4'],
            ['c3', 'd5'],
          ],
          also: [
            {
              san: 'Nf3',
              text: {
                en: 'The most popular move of all, and nothing is wrong with it: it attacks e5. Only the f-pawn then has to stay where it is, and in the Vienna we need it.',
                ru: 'Самый популярный ход, и он ничем не плох: нападает на e5. Только пешка f тогда останется дома, а в венской она нам нужна.',
                kk: 'Ең көп ойналатын жүріс, оның ешқандай кемшілігі жоқ: e5 сарбазына шабуыл жасайды. Бірақ онда f сарбазы орнында қалады, ал Вена партиясында ол бізге керек.',
              },
            },
            {
              san: 'Bc4',
              text: {
                en: 'The Bishop’s Opening. It often comes to the same positions as the Vienna, once the knight is on c3.',
                ru: 'Дебют слона. Он часто приводит к тем же позициям, что и венская, когда конь встанет на c3.',
                kk: 'Піл дебюті. Ат c3 шаршысына шыққан соң, көбіне Вена партиясындағы позициялардың өзі шығады.',
              },
            },
          ],
          wrong: [
            {
              san: 'Qh5',
              text: {
                en: 'It attacks e5 and dreams of f7. But a knight on c6 protects the pawn, and then g6 and Nf6 come with an attack on the queen.',
                ru: 'Ферзь бьёт на e5 и мечтает о f7. Но конь с c6 защитит пешку, а ходы g6 и Кf6 придут уже с нападением на ферзя.',
                kk: 'Уәзір e5 сарбазына шабуылдап, f7 сарбазын армандайды. Бірақ c6 шаршысындағы ат сарбазды қорғайды да, g6 мен Кf6 жүрістері уәзірге шабуылмен жасалады.',
              },
            },
          ],
        },
        {
          san: 'Nf6',
          text: {
            en: 'A good square, and the knight supports d5. It has one drawback: if your pawn ever reaches e5, this knight has to run.',
            ru: 'Хорошее поле, и ход d5 подготовлен. Недостаток один: если ваша пешка когда-нибудь доберётся до e5, коню придётся бежать.',
            kk: 'Жақсы шаршы, d5 жүрісі де дайындалды. Бір кемшілігі бар: сарбазыңыз e5 шаршысына жетсе, бұл ат қашуға мәжбүр болады.',
          },
          arrows: [
            ['d7', 'd5'],
            ['e4', 'e5'],
          ],
          squares: ['f6'],
        },
        {
          san: 'f4',
          lead: {
            en: 'The knight on f6 fears a pawn on e5. Remove the black pawn that is standing there.',
            ru: 'Конь f6 боится пешки на e5. Уберите оттуда чёрную пешку: нападите на неё.',
            kk: 'f6 шаршысындағы ат e5 шаршысындағы ақ сарбаздан қорқады. Ол жерде тұрған қара сарбазға шабуыл жасаңыз.',
          },
          text: {
            en: 'The point of the Vienna. If Black takes on f4, your e-pawn goes forward and chases the knight; if Black does nothing, you take on e5 with the same effect. A quiet d3 would let Black castle in peace.',
            ru: 'Ради этого и играли венскую. Возьмут на f4 — пешка e пойдёт вперёд и погонит коня. Не возьмут — вы сами возьмёте на e5 с тем же успехом. А после тихого d3 чёрные спокойно рокируются.',
            kk: 'Вена партиясының мәні осында. f4 шаршысында алса, e сарбазы алға жүріп, атты қуады. Алмаса, e5 шаршысында өзіңіз аласыз, нәтиже сол. Ал тыныш d3 жүрісінен кейін қаралар алаңсыз рокировка жасайды.',
          },
          arrows: [
            ['f4', 'e5'],
            ['e4', 'e5'],
            ['e5', 'f6'],
          ],
          squares: ['e5'],
          also: [
            {
              san: 'Nf3',
              text: {
                en: 'After the knight on c6 this is the Four Knights Game. It is quieter than what we are after here.',
                ru: 'После коня на c6 получится дебют четырёх коней. Он спокойнее, чем то, что мы здесь ищем.',
                kk: 'Қара ат c6 шаршысына шықса, төрт ат дебюті болады. Ол біз мұнда іздеген ойыннан тынышырақ.',
              },
            },
            {
              san: 'Bc4',
              text: {
                en: 'Playable, but know the trick: Black may take on e4 with the knight, and after you take back the pawn on d5 attacks both your bishop and your knight.',
                ru: 'Можно, но знайте уловку: чёрные берут конём на e4, а когда вы возьмёте, пешка с d5 нападёт сразу на слона и на коня.',
                kk: 'Болады, бірақ мына айланы біліңіз: қаралар e4 сарбазын атпен алады, сіз қайтарып алған соң d5 сарбазы пілге де, атқа да бірден шабуыл жасайды.',
              },
            },
          ],
        },
        {
          san: 'd5',
          text: {
            en: 'The right reply to an attack on the wing: a blow in the centre. Now your pawn on e4 is attacked twice, and the bishop on c8 sees daylight.',
            ru: 'Верный ответ на рывок сбоку — удар в центре. Теперь на вашу пешку e4 нападают двое, и слон c8 увидел свет.',
            kk: 'Қапталдағы екпінге дұрыс жауап — орталықтағы соққы. Енді e4 сарбазыңызға екеу шабуыл жасап тұр, c8 піліне де жол ашылды.',
          },
          arrows: [
            ['d5', 'e4'],
            ['f6', 'e4'],
          ],
          squares: ['e4'],
        },
        {
          san: 'fxe5',
          lead: {
            en: 'Many captures are possible. Choose the one that attacks a piece.',
            ru: 'Взять можно по-разному. Выберите взятие, которое нападает на фигуру.',
            kk: 'Алудың бірнеше жолы бар. Тасқа шабуыл жасайтынын таңдаңыз.',
          },
          text: {
            en: 'You win a pawn for the moment and hit the knight, so Black must act with it at once. The f-file is half open: your rook will thank you for it later.',
            ru: 'Пешка на минуту ваша, и конь под боем: чёрным надо сразу решать, куда ему идти. Вертикаль f полуоткрыта, позже ладья скажет вам спасибо.',
            kk: 'Сарбаз әзірге сізде, ат шабуыл астында: қаралар онымен бірден бірдеңе істеуі керек. f тік жолы жартылай ашылды, кейін ол тураңызға керек болады.',
          },
          arrows: [['e5', 'f6']],
          squares: ['f6'],
          wrong: [
            {
              san: 'd3',
              text: {
                en: 'Too slow: Black takes on f4 and on e4, your d-pawn has shut in the bishop from f1, and the king has no shelter.',
                ru: 'Слишком медленно: чёрные разменяются на f4 и e4, слон f1 заперт пешкой d3, а королю негде укрыться.',
                kk: 'Тым баяу: қаралар f4 пен e4 шаршыларында алады, d3 сарбазы f1 пілін қамайды, ал патшаға паналайтын жер жоқ.',
              },
            },
          ],
        },
        {
          san: 'Nxe4',
          text: {
            en: 'The only good square for the knight, and a proud one. It looks at f2 and g3, so a queen on h4 would now be a serious matter.',
            ru: 'Единственное хорошее поле для коня, и поле гордое. Он смотрит на f2 и g3, так что ферзь на h4 был бы теперь очень неприятен.',
            kk: 'Атқа қалған жалғыз жақсы шаршы, әрі мықты орын. Ол f2 мен g3 шаршыларына қарап тұр, сондықтан қара уәзір h4 шаршысына шықса, қауіпті болар еді.',
          },
          arrows: [
            ['e4', 'f2'],
            ['e4', 'g3'],
            ['d8', 'h4'],
          ],
          squares: ['h4'],
        },
        {
          san: 'Nf3',
          lead: {
            en: 'The diagonal from h4 to your king is open. Shut the black queen out with a developing move.',
            ru: 'Диагональ от h4 к вашему королю открыта. Не пустите туда ферзя ходом, который развивает фигуру.',
            kk: 'h4 шаршысынан патшаңызға дейінгі диагональ ашық. Жаңа тас шығарып, қара уәзірді сонда жібермеңіз.',
          },
          text: {
            en: 'The knight guards h4 and protects e5 as well. Every natural move that forgets the check runs into the queen on h4 and a knight that takes on g3.',
            ru: 'Конь держит h4, а заодно защищает e5. Любой другой ход, который забывает о шахе, наталкивается на ферзя с h4 и удар конём на g3.',
            kk: 'Ат h4 шаршысын бақылап, e5 сарбазын да қорғайды. Шахты ұмытқан кез келген басқа жүрістен кейін қара уәзір h4 шаршысына шығып, ат g3 шаршысында соққы береді.',
          },
          arrows: [
            ['f3', 'h4'],
            ['f3', 'e5'],
          ],
          squares: ['h4'],
          also: [
            {
              san: 'Qf3',
              text: {
                en: 'An old and good move: the queen attacks the knight and looks at f7. But she can be chased later, and the knight still has to find a square.',
                ru: 'Старый и хороший ход: ферзь нападает на коня и смотрит на f7. Но его потом могут погонять, а коню ещё искать себе место.',
                kk: 'Ескі әрі жақсы жүріс: уәзір атқа шабуылдап, f7 сарбазына қарайды. Бірақ оны кейін қуып жүруі мүмкін, ал ақ атқа орын әлі табылған жоқ.',
              },
            },
          ],
          wrong: [
            {
              san: 'd4',
              text: {
                en: 'The black queen gives check on h4. If you cover with g3, the knight takes there, and your rook in the corner is lost.',
                ru: 'Чёрный ферзь даёт шах с h4. Закроетесь ходом g3 — конь возьмёт там, и ладья в углу пропала.',
                kk: 'Қара уәзір h4 шаршысынан шах береді. g3 деп жапсаңыз, ат сол жерде алады да, бұрыштағы турадан айырыласыз.',
              },
            },
          ],
        },
        {
          san: 'Be7',
          text: {
            en: 'Black gives up the check on h4 as a dream and prepares to castle. The bishop also keeps an eye on g5, where you would like a piece.',
            ru: 'О шахе с h4 чёрные больше не мечтают и готовят рокировку. А ещё слон присматривает за g5, куда вам хотелось бы поставить фигуру.',
            kk: 'Қаралар h4 шаршысынан шах беру ойын қойып, рокировкаға дайындалды. Піл сіз тас қойғыңыз келетін g5 шаршысын да бақылап тұр.',
          },
          arrows: [
            ['e8', 'g8'],
            ['e7', 'g5'],
          ],
        },
        {
          san: 'd4',
          lead: {
            en: 'Your pawn on e5 has gone far ahead. Build something under it.',
            ru: 'Пешка e5 ушла далеко вперёд. Подведите под неё опору.',
            kk: 'e5 сарбазы алысқа кетіп қалды. Оның астына тірек қойыңыз.',
          },
          text: {
            en: 'The chain from d4 to e5 takes f6 and d6 from Black, and the bishop on c1 can look out at last. With d3 you would chase the knight, but e5 would hang in the air.',
            ru: 'Цепь d4–e5 отнимает у чёрных поля d6 и f6, и слон c1 наконец видит доску. Ход d3 прогнал бы коня, но e5 осталась бы без опоры.',
            kk: 'd4–e5 тізбегі қаралардан d6 мен f6 шаршыларын тартып алады, c1 піліне де жол ашылды. d3 жүрісі атты қуар еді, бірақ e5 сарбазы тіреусіз қалар еді.',
          },
          arrows: [
            ['d4', 'e5'],
            ['e5', 'f6'],
            ['e5', 'd6'],
          ],
          squares: ['d6', 'f6'],
          also: [
            {
              san: 'd3',
              text: {
                en: 'You ask the knight at once whether it stays. It takes on c3, and you put the pawn on d4 a move later.',
                ru: 'Вы сразу спрашиваете коня, остаётся ли он. Он возьмёт на c3, а пешка встанет на d4 ходом позже.',
                kk: 'Аттан бірден «қаласың ба, жоқ па?» деп сұрайсыз. Ол c3 шаршысында алады, ал сарбаз d4 шаршысына бір жүріс кейін барады.',
              },
            },
          ],
        },
        {
          san: 'O-O',
          text: {
            en: 'The black king moves to the side where your f-file, your bishops and later your queen will point. That is normal, and it is what makes the game interesting for you.',
            ru: 'Чёрный король ушёл туда, куда смотрят ваша вертикаль f, слоны, а потом и ферзь. Так и бывает, и этим игра для вас и хороша.',
            kk: 'Қара патша f тік жолыңыз, пілдеріңіз, кейін уәзіріңіз де қарайтын жаққа кетті. Әдетте солай болады, ойынның сізге қызығы да осында.',
          },
          squares: ['g8', 'f7', 'h7'],
        },
        {
          san: 'Bd3',
          lead: {
            en: 'The black knight on e4 is the piece that holds your attack back. Attack it with your last kingside piece.',
            ru: 'Чёрный конь на e4 сдерживает вашу атаку. Нападите на него последней фигурой королевского фланга.',
            kk: 'e4 шаршысындағы қара ат шабуылыңызды тежеп тұр. Оған патша қанатындағы соңғы тасыңызбен шабуыл жасаңыз.',
          },
          text: {
            en: 'Two of your pieces hit e4 now, and behind the knight the bishop sees h7. From e2 the bishop would be out of the way and would attack nobody, while Black strikes with c5.',
            ru: 'Теперь на e4 бьют двое, а за конём слон видит h7. С e2 он бы никому не мешал и никому не грозил, а чёрные уже ударили бы c5.',
            kk: 'Енді e4 шаршысындағы атқа екі тас шабуылдап тұр, ал оның ар жағында піл h7 сарбазын көреді. e2 шаршысында ол ешкімге қауіп төндірмес еді, ал қаралар c5 деп соққы берер еді.',
          },
          arrows: [
            ['d3', 'e4'],
            ['c3', 'e4'],
            ['e4', 'h7'],
          ],
          squares: ['h7'],
        },
        {
          san: 'f5',
          text: {
            en: 'Black supports the knight and hopes the kingside stays closed. But a pawn that passes your pawn on e5 in one jump can be taken as if it had stopped on f6.',
            ru: 'Чёрные укрепили коня и надеются, что королевский фланг останется закрытым. Но пешку, которая проскочила мимо вашей e5, можно взять так, будто она остановилась на f6.',
            kk: 'Қаралар атын бекітіп, патша қанаты жабық қалады деп үміттенді. Бірақ e5 сарбазыңыздың жанынан бір секіріп өткен сарбазды f6 шаршысында тоқтағандай етіп алуға болады.',
          },
          arrows: [
            ['f5', 'e4'],
            ['e5', 'f6'],
          ],
          squares: ['f6'],
        },
        {
          san: 'exf6',
          lead: {
            en: 'The pawn has just jumped past yours. This right lasts one move only.',
            ru: 'Пешка только что проскочила мимо вашей. Это право живёт всего один ход.',
            kk: 'Сарбаз жаңа ғана сіздікінің жанынан секіріп өтті. Бұл құқық бір жүріске ғана беріледі.',
          },
          text: {
            en: 'Taken in passing. The f-file is wide open now, which is what you have wanted since move three. Leave the pawn, and Black’s knight sits on e4 for the rest of the game.',
            ru: 'Взятие на проходе. Вертикаль f открылась полностью, а к этому вы и шли с третьего хода. Не возьмёте — и конь просидит на e4 до конца партии.',
            kk: 'Өткелде алу. f тік жолы толық ашылды, ал сіз үшінші жүрістен бері соны көздедіңіз. Алмасаңыз, қара ат партияның соңына дейін e4 шаршысында отырып алады.',
          },
          arrows: [['f6', 'e7']],
          squares: ['f5', 'f6'],
        },
        {
          san: 'Nxf6',
          text: {
            en: 'The knight goes back to guard h7 and d5, and e4 is free. If the rook had taken instead, Black would have lost a pawn: e4 is attacked twice and only a pawn holds it.',
            ru: 'Конь вернулся сторожить h7 и d5, поле e4 освободилось. Взять ладьёй было нельзя: на e4 нападают двое, и чёрные остались бы без пешки.',
            kk: 'Ат h7 мен d5 сарбаздарын күзетуге қайтты, e4 шаршысы босады. Турамен алуға болмайтын еді: e4 шаршысына екеу шабуылдап тұр, қаралар бір сарбаздан айырылар еді.',
          },
          arrows: [
            ['f6', 'h7'],
            ['f6', 'd5'],
          ],
        },
        {
          san: 'O-O',
          lead: {
            en: 'One move makes your king safe and puts a rook on the open file. Which?',
            ru: 'Один ход прячет короля и ставит ладью на открытую вертикаль. Какой?',
            kk: 'Бір жүріс патшаны жасырып, тураны ашық тік жолға шығарады. Қайсысы?',
          },
          text: {
            en: 'The rook stands on the open file and looks at the knight that guards the black king. You also have a fine square on e5 for your knight: no black pawn will ever chase it from there.',
            ru: 'Ладья уже на открытой вертикали и смотрит на коня, который охраняет чёрного короля. А для вашего коня есть чудесное поле e5: чёрные пешки его оттуда не прогонят, их рядом нет.',
            kk: 'Ақ тура ашық тік жолда, қара патшаны күзеткен атқа қарап тұр. Атыңызға да e5 деген тамаша шаршы бар: оны ол жерден қара сарбаз қуа алмайды.',
          },
          arrows: [
            ['f1', 'f6'],
            ['f3', 'e5'],
          ],
          squares: ['e5'],
          also: [
            {
              san: 'Bg5',
              text: {
                en: 'A good square for the bishop, and it will go there soon. First the king: the e-file is open, and he is standing on it.',
                ru: 'Хорошее поле для слона, и скоро он туда пойдёт. Но сначала король: вертикаль e открыта, а он на ней стоит.',
                kk: 'Пілге жақсы шаршы, ол жақында сонда барады. Бірақ алдымен патша: e тік жолы ашық, ал ол дәл соның үстінде тұр.',
              },
            },
          ],
        },
      ],
      end: {
        text: {
          en: 'The game is level, and your plan is easy to see. The bishop goes to g5, the knight to e5, the queen by e1 to h4, all of them against h7 and f6. If Black plays c5, take the pawn: the bishop from e7 has to leave the king to take back.',
          ru: 'Игра равная, а план виден сразу. Слон идёт на g5, конь на e5, ферзь через e1 на h4, и всё это против h7 и f6. На c5 берите пешку: слону e7 придётся уйти от короля, чтобы её отыграть.',
          kk: 'Ойын тең, ал жоспарыңыз анық. Піл g5 шаршысына, ат e5 шаршысына, уәзір e1 арқылы h4 шаршысына барады, бәрі h7 мен f6 шаршыларына қарсы. c5 жүрісінен кейін сарбазды алыңыз: оны қайтару үшін e7 пілі патшаның қасынан кетуге мәжбүр.',
        },
        arrows: [
          ['c1', 'g5'],
          ['f3', 'e5'],
          ['d1', 'e1'],
          ['e1', 'h4'],
        ],
      },
    },
    {
      id: 'pawn-on-f4',
      kind: 'trap',
      title: {
        en: 'The pawn Black should not take: 3…exf4',
        ru: 'Пешка, которую не стоит брать: 3…e:f4',
        kk: 'Алуға болмайтын сарбаз: 3…e:f4',
      },
      about: {
        en: 'At your level this is the most common answer: the pawn is offered, so Black takes it. But the pawn on e5 was the only thing that kept your own from going there, and now the knight is chased all the way home.',
        ru: 'На вашем уровне так отвечают чаще всего: «Дают — бери». Но только пешка e5 не пускала вперёд вашу, и теперь чёрного коня прогонят до самого дома.',
        kk: 'Сіздің деңгейіңізде ең жиі жауап осы: берсе, алады. Бірақ сарбазыңызды алға жібермей тұрған жалғыз нәрсе e5 сарбазы еді, енді қара ат үйіне дейін қуылады.',
      },
      from: { line: 'main', move: '3. f4' },
      moves: [
        {
          san: 'exf4',
          text: {
            en: 'A pawn is a pawn, Black thinks. But look at the knight on f6: a pawn on e5 will attack it, and nothing black is left there to stop that.',
            ru: 'Пешка есть пешка, думают чёрные. Но взгляните на коня f6: с e5 на него нападёт пешка, и остановить её больше некому.',
            kk: '«Сарбаз — сарбаз ғой», — деп ойлайды қаралар. Бірақ f6 шаршысындағы атқа қараңыз: оған e5 шаршысынан сарбаз шабуыл жасайды, оны тоқтататын ешкім қалмады.',
          },
          arrows: [
            ['e4', 'e5'],
            ['e5', 'f6'],
          ],
          squares: ['e5', 'f6'],
        },
        {
          san: 'e5',
          lead: {
            en: 'Do not count pawns now. The road ahead of your e-pawn has just been cleared.',
            ru: 'Не считайте пешки. Дорога перед вашей пешкой e только что освободилась.',
            kk: 'Қазір сарбаз санамаңыз. e сарбазыңыздың алды жаңа ғана ашылды.',
          },
          text: {
            en: 'The knight has nowhere to go but back: your pieces see e4, d5 and g4, and on h5 your queen simply takes it. If Black pins the pawn with the queen on e7, answer with yours on e2, and the threat stays.',
            ru: 'Коню некуда идти, кроме как домой: e4, d5 и g4 под вашим контролем, а на h5 его просто возьмёт ферзь. Свяжут пешку ферзём с e7 — ответьте своим на e2, и угроза останется.',
            kk: 'Аттың үйінен басқа баратын жері жоқ: e4, d5 және g4 шаршылары сіздің бақылауыңызда, ал h5 шаршысында оны уәзір ала салады. Уәзір e7 шаршысынан сарбазды байласа, өз уәзіріңізді e2 шаршысына қойыңыз, қауіп сақталады.',
          },
          arrows: [
            ['e5', 'f6'],
            ['c3', 'd5'],
            ['c3', 'e4'],
            ['d1', 'g4'],
          ],
          squares: ['f6'],
          wrong: [
            {
              san: 'Nf3',
              text: {
                en: 'A good move, but one move late: Black plays d5 first, and your centre is gone before it could do anything.',
                ru: 'Ход хороший, но на ход позже, чем надо: чёрные успевают сыграть d5, и от вашего центра ничего не остаётся.',
                kk: 'Жақсы жүріс, бірақ бір жүріске кеш: қаралар d5 деп үлгереді де, орталығыңыздан ештеңе қалмайды.',
              },
            },
            {
              san: 'd4',
              text: {
                en: 'A big centre, but the bishop comes to b4 and pins the knight that protects e4. Then that pawn falls.',
                ru: 'Центр большой, но слон выходит на b4 и связывает коня, защитника e4. И эту пешку вы теряете.',
                kk: 'Орталық үлкен, бірақ піл b4 шаршысына шығып, e4 сарбазын қорғап тұрған атты байлайды. Сонда ол сарбаздан айырыласыз.',
              },
            },
          ],
        },
        {
          san: 'Ng8',
          text: {
            en: 'The knight is home again, and Black has no piece out. The pawn on f4 is all there is to show for four moves.',
            ru: 'Конь снова дома, и ни одной фигуры в игре. За четыре хода у чёрных есть только пешка f4.',
            kk: 'Ат қайтадан үйінде, ойынға шыққан бірде-бір тас жоқ. Төрт жүрісте қаралардың тапқаны — f4 сарбазы ғана.',
          },
          squares: ['g8', 'f4'],
        },
        {
          san: 'Nf3',
          lead: {
            en: 'You are ahead, but your king is a little bare since the f-pawn left. Which check do you prevent?',
            ru: 'Вы впереди, но без пешки f вашему королю дует. Какой шах надо предупредить?',
            kk: 'Сіз оздыңыз, бірақ f сарбазы кеткелі патшаңыздың алды ашық. Қай шахтың алдын алу керек?',
          },
          text: {
            en: 'The knight keeps the queen from h4 and is ready for d4 to follow. If you went for the pawn on f4 with d4 at once, the check from h4 would make your king walk.',
            ru: 'Конь не пускает ферзя на h4 и готов поддержать d4. Погонитесь сразу за пешкой f4 ходом d4 — и шах с h4 отправит вашего короля гулять.',
            kk: 'Ат қара уәзірді h4 шаршысына жібермейді және d4 жүрісін қолдайды. f4 сарбазына бола бірден d4 деп жүрсеңіз, h4 шаршысынан берілген шах патшаңызды қозғап жібереді.',
          },
          arrows: [
            ['f3', 'h4'],
            ['f3', 'd4'],
          ],
          squares: ['h4'],
          wrong: [
            {
              san: 'd4',
              text: {
                en: 'The black queen comes to h4 with check, and there is no g3: the pawn on f4 would take. Your king has to go for a walk.',
                ru: 'Чёрный ферзь даёт шах с h4, и ходом g3 не закрыться: возьмёт пешка f4. Королю придётся идти пешком.',
                kk: 'Қара уәзір h4 шаршысынан шах береді, ал g3 деп жаба алмайсыз: f4 сарбазы алып қояды. Патшаңыз орнынан қозғалуға мәжбүр.',
              },
            },
          ],
        },
        {
          san: 'd6',
          text: {
            en: 'Black attacks the pawn that took all the space. It is the right idea, only every exchange now opens a line towards the black king.',
            ru: 'Чёрные берутся за пешку, которая отняла у них всё место. Мысль верная, но каждый размен теперь открывает дорогу к их же королю.',
            kk: 'Қаралар өздеріне орын қалдырмаған сарбазға шабуыл жасады. Ойы дұрыс, бірақ енді әр айырбас өз патшасына жол ашады.',
          },
          arrows: [['d6', 'e5']],
          squares: ['e5'],
        },
        {
          san: 'd4',
          lead: {
            en: 'Support the far pawn with another one, and open the bishop that will collect f4.',
            ru: 'Поддержите далёкую пешку другой и откройте слона, который заберёт f4.',
            kk: 'Алыстағы сарбазды екіншісімен қолдап, f4 сарбазын алатын пілге жол ашыңыз.',
          },
          text: {
            en: 'Now e5 has a pawn to lean on, and the bishop on c1 attacks f4. The black pawn there has no friends, so you need not hurry to take it.',
            ru: 'Теперь у e5 есть опора, а слон c1 смотрит на f4. Помочь той пешке некому, так что торопиться с ней не нужно.',
            kk: 'Енді e5 сарбазының тірегі бар, ал c1 пілі f4 сарбазына қарап тұр. Ол сарбаздың көмекшісі жоқ, сондықтан оны алуға асықпауға болады.',
          },
          arrows: [
            ['d4', 'e5'],
            ['c1', 'f4'],
          ],
          squares: ['f4'],
          also: [
            {
              san: 'Qe2',
              text: {
                en: 'Clever: the queen stands behind the e-pawn, opposite the king. In this line she goes there a move later.',
                ru: 'Хитро: ферзь встаёт за пешкой e, напротив короля. В этом варианте он придёт туда ходом позже.',
                kk: 'Айлалы жүріс: уәзір e сарбазының артына, патшаға қарсы тұрады. Бұл нұсқада ол сонда бір жүріс кейін барады.',
              },
            },
          ],
        },
        {
          san: 'dxe5',
          text: {
            en: 'Black hopes for an exchange of queens on d8. You will not do that: after a small queen move the pawn on e5 may not take anything.',
            ru: 'Чёрные надеются на размен ферзей на d8. Но вы сделаете иначе: после скромного хода ферзём пешка e5 не сможет ничего взять.',
            kk: 'Қаралар d8 шаршысында уәзірлер айырбасталады деп үміттенеді. Бірақ сіз басқаша жасайсыз: уәзірдің бір қарапайым жүрісінен кейін e5 сарбазы ештеңені ала алмай қалады.',
          },
          arrows: [
            ['e5', 'd4'],
            ['e8', 'e5'],
          ],
          squares: ['e5'],
        },
        {
          san: 'Qe2',
          lead: {
            en: 'Keep the queens on, and pin the pawn that has just captured.',
            ru: 'Сохраните ферзей и свяжите пешку, которая только что взяла.',
            kk: 'Уәзірлерді сақтап, жаңа ғана алған сарбазды байлаңыз.',
          },
          text: {
            en: 'Behind the pawn on e5 stands the king, so it cannot take on d4. Take back on e5 with the pawn instead, and the queens go; the black king would lose castling but could breathe again.',
            ru: 'За пешкой e5 стоит король, и взять на d4 она не может. Возьмёте вместо этого пешкой на e5 — ферзи исчезнут, и чёрный король хоть и лишится рокировки, но вздохнёт свободно.',
            kk: 'e5 сарбазының артында патша тұр, сондықтан ол d4 сарбазын ала алмайды. Оның орнына e5 шаршысында сарбазбен алсаңыз, уәзірлер кетеді: қара патша рокировкадан айырылса да, еркін тыныстайды.',
          },
          arrows: [
            ['e2', 'e5'],
            ['e5', 'e8'],
          ],
          squares: ['d4', 'e5'],
          also: [
            {
              san: 'Bb5+',
              text: {
                en: 'A strong check as well. The queen move is easier to remember: it pins the pawn and prepares to take it.',
                ru: 'Этот шах тоже силён. Но ход ферзём запомнить легче: он связывает пешку и готовится её забрать.',
                kk: 'Бұл шах та күшті. Бірақ уәзірдің жүрісін есте сақтау оңай: ол сарбазды байлап, оны алуға дайындалады.',
              },
            },
          ],
          wrong: [
            {
              san: 'dxe5',
              text: {
                en: 'The queens are exchanged, and with them goes your attack. You have a pawn less on f4 and little to show for it.',
                ru: 'Ферзи размениваются, а с ними уходит и атака. Пешка f4 всё ещё у чёрных, и показать взамен почти нечего.',
                kk: 'Уәзірлер айырбасталады, олармен бірге шабуыл да бітеді. f4 сарбазы әлі қараларда, ал оның орнына сізде дерлік ештеңе жоқ.',
              },
            },
          ],
        },
        {
          san: 'Be7',
          text: {
            en: 'The bishop steps between king and pawn, so the pawn is free again. But you are to move, and nobody protects it.',
            ru: 'Слон встал между королём и пешкой, и она снова свободна. Но ход ваш, а защищать её некому.',
            kk: 'Піл патша мен сарбаздың арасына тұрды, сарбаз қайтадан бос. Бірақ жүріс сізде, ал оны ешкім қорғап тұрған жоқ.',
          },
          squares: ['e5', 'e7'],
        },
        {
          san: 'Qxe5',
          lead: {
            en: 'An undefended pawn stands in the middle of the board. Which capture keeps your king out of checks?',
            ru: 'Посреди доски стоит незащищённая пешка. Какое взятие не подставит вашего короля под шах?',
            kk: 'Тақтаның ортасында қорғаусыз сарбаз тұр. Қалай алсаңыз, патшаңыз шахтан аман қалады?',
          },
          text: {
            en: 'One pawn is back, and the queen in the centre hits g7 and c7. She is hard to chase: a knight on c6 can simply be exchanged by your bishop from b5.',
            ru: 'Одна пешка отыграна, а ферзь из центра бьёт на g7 и c7. Прогнать его трудно: коня с c6 можно разменять слоном с b5.',
            kk: 'Бір сарбаз қайтарылды, ал уәзір орталықтан g7 мен c7 сарбаздарын көздеп тұр. Оны қуу қиын: c6 шаршысына шыққан атты b5 шаршысындағы пілмен айырбастауға болады.',
          },
          arrows: [
            ['e5', 'g7'],
            ['e5', 'c7'],
          ],
          squares: ['c7', 'g7'],
          wrong: [
            {
              san: 'dxe5',
              text: {
                en: 'The bishop gives check on h4, and your knight has to give up its post to take it or your king has to move. The queen takes without such trouble.',
                ru: 'Слон даёт шах с h4: приходится либо отвлекать коня, либо двигать короля. Ферзь берёт без таких хлопот.',
                kk: 'Піл h4 шаршысынан шах береді: не атты алаңдатуға, не патшаны қозғауға мәжбүрсіз. Уәзір алса, ондай әуре болмайды.',
              },
            },
          ],
        },
        {
          san: 'Nf6',
          text: {
            en: 'The knight comes out for the second time and covers g7. The pawn on f4 has been waiting for its fate all along.',
            ru: 'Конь выходит во второй раз и закрывает g7. А пешка f4 всё это время ждала своей участи.',
            kk: 'Ат екінші рет шығып, g7 сарбазын жапты. Ал f4 сарбазы осы уақыт бойы өз тағдырын күтіп тұр.',
          },
          arrows: [['f6', 'g8']],
          squares: ['f4'],
        },
        {
          san: 'Bxf4',
          lead: {
            en: 'Now collect the pawn that began it all, with a piece that then supports your queen.',
            ru: 'Теперь заберите пешку, с которой всё началось, — фигурой, которая потом поможет ферзю.',
            kk: 'Енді бәрі басталған сарбазды алыңыз, оны алған тас кейін уәзірге көмектессін.',
          },
          text: {
            en: 'Material is level again, and look at the rest: three of your pieces are out, the bishop stands behind the queen against c7, and you can castle long at once. Black has one weak spot to guard and a king still in the middle.',
            ru: 'Материал снова равен, а в остальном всё за вас: фигуры вышли, слон вместе с ферзём смотрит на c7, и уже можно рокироваться в длинную. А чёрным ещё защищать c7 и прятать короля.',
            kk: 'Материал қайтадан тең, ал қалғаны сіздің пайдаңызға: тастарыңыз шықты, піл уәзірмен бірге c7 сарбазын көздеп тұр, ұзын рокировка дайын. Қаралар c7 сарбазын қорғап, патшасын да жасыруы керек.',
          },
          arrows: [
            ['f4', 'e5'],
            ['e5', 'c7'],
            ['e1', 'c1'],
          ],
          squares: ['c7'],
        },
      ],
      end: {
        text: {
          en: 'Castle long: the rook comes to d1 and supports d4 on its way to d5. The bishop goes to d3 or c4. If Black castles without thinking of c7, take that pawn. If a black piece attacks your queen, she can step back to e1 or e2, she has done her work.',
          ru: 'Рокируйтесь в длинную: ладья встанет на d1 и подтолкнёт пешку d4 вперёд. Слона ставьте на d3 или c4. Если чёрные рокируются и забудут про c7, берите её. А если нападут на ферзя, он спокойно уйдёт на e1 или e2: дело сделано.',
          kk: 'Ұзын рокировка жасаңыз: тура d1 шаршысына шығып, d4 сарбазын алға итереді. Пілді d3 не c4 шаршысына қойыңыз. Қаралар c7 сарбазын ұмытып, рокировка жасаса, оны алыңыз. Уәзірге шабуыл жасаса, ол e1 не e2 шаршысына шегінеді: ісін бітірді.',
        },
        arrows: [
          ['e1', 'c1'],
          ['f1', 'd3'],
          ['d4', 'd5'],
          ['e5', 'c7'],
        ],
      },
    },
    {
      id: 'quiet',
      kind: 'line',
      title: {
        en: 'The quiet way: 2…Nc6 3. Bc4',
        ru: 'Спокойный путь: 2…Кc6 3. Сc4',
        kk: 'Тыныш жол: 2…Кc6 3. Сc4',
      },
      about: {
        en: 'Black brings out the knights and the bishop to c5, just as in the Italian Game. That bishop looks at g1 and will not let you castle after f4. The key of this line is how your knight from c3 gets rid of it.',
        ru: 'Чёрные выводят коней и слона на c5, как в итальянской партии. Этот слон смотрит на g1 и после f4 не даст вам рокироваться. Весь секрет варианта в том, как от него избавляется конь c3.',
        kk: 'Қаралар аттарын, сосын пілін c5 шаршысына шығарады, дәл Итальян партиясындағыдай. Ол піл g1 шаршысына қарап тұрады да, f4 жүрісінен кейін сізге рокировка жасатпайды. Нұсқаның кілті — c3 шаршысындағы аттың одан қалай құтылатынында.',
      },
      from: { line: 'main', move: '2. Nc3' },
      moves: [
        {
          san: 'Nc6',
          text: {
            en: 'The knight protects e5, so the f-pawn would no longer hit an easy target. And nobody has attacked you yet, which gives you time for the bishop.',
            ru: 'Конь прикрыл e5, и пешка f уже не нашла бы там лёгкой добычи. Зато на вас ещё никто не напал, и есть время вывести слона.',
            kk: 'Ат e5 сарбазын қорғады, енді f сарбазына ол жерде оңай олжа жоқ. Есесіне сізге әлі ешкім шабуыл жасаған жоқ, пілді шығаруға уақыт бар.',
          },
          arrows: [['c6', 'e5']],
          squares: ['e5'],
        },
        {
          san: 'Bc4',
          lead: {
            en: 'Black would like to play d5 one day. Take that square under control with a new piece.',
            ru: 'Чёрные хотели бы однажды сыграть d5. Возьмите это поле под контроль новой фигурой.',
            kk: 'Қаралар бір күні d5 деп жүргісі келеді. Сол шаршыны жаңа таспен бақылауға алыңыз.',
          },
          text: {
            en: 'Bishop and knight now both hold d5, and the bishop sees f7. Play f4 already, and Black takes the pawn: with no knight on f6 there is nothing for your e-pawn to chase.',
            ru: 'Теперь d5 держат и слон, и конь, а слон видит ещё и f7. Сыграете f4 сразу — чёрные возьмут: коня на f6 нет, и гнать вашей пешке e некого.',
            kk: 'Енді d5 шаршысын піл де, ат та ұстап тұр, піл f7 сарбазын да көреді. f4 деп бірден жүрсеңіз, қаралар алады: f6 шаршысында ат жоқ, e сарбазы қуатын ешкім жоқ.',
          },
          arrows: [
            ['c4', 'd5'],
            ['c3', 'd5'],
            ['d5', 'f7'],
          ],
          squares: ['d5'],
          also: [
            {
              san: 'Nf3',
              text: {
                en: 'A healthy move that leads to the Four Knights Game. The f-pawn stays at home then; here it still has plans.',
                ru: 'Здоровый ход, который ведёт к дебюту четырёх коней. Пешка f тогда остаётся дома, а здесь у неё ещё есть планы.',
                kk: 'Төрт ат дебютіне апаратын дұрыс жүріс. Онда f сарбазы үйінде қалады, ал мұнда оның әлі жоспары бар.',
              },
            },
          ],
        },
        {
          san: 'Nf6',
          text: {
            en: 'The knight attacks e4, which is protected. But there is a trick in it: Black may take there anyway and win the piece back with a pawn fork on d5.',
            ru: 'Конь напал на e4, а она защищена. Но тут есть уловка: чёрные могут взять всё равно и вернуть фигуру вилкой пешкой с d5.',
            kk: 'Ат e4 сарбазына шабуыл жасады, ол қорғалған. Бірақ мұнда айла бар: қаралар бәрібір алып, тасын d5 сарбазының шанышқысымен қайтара алады.',
          },
          arrows: [
            ['f6', 'e4'],
            ['d7', 'd5'],
          ],
          squares: ['c4', 'e4'],
        },
        {
          san: 'd3',
          lead: {
            en: 'Make e4 so firm that the trick with a fork on d5 no longer works.',
            ru: 'Укрепите e4 так, чтобы фокус с вилкой на d5 больше не проходил.',
            kk: 'e4 сарбазын d5 шаршысындағы шанышқы айласы өтпейтіндей етіп бекітіңіз.',
          },
          text: {
            en: 'With a pawn behind e4 the capture there simply costs Black a knight. The bishop on c1 is open as well. Now, and not before, the f-pawn may run.',
            ru: 'Теперь за e4 стоит пешка, и взятие там стоит чёрным коня. Заодно открылся слон c1. Вот теперь, и не раньше, можно двигать пешку f.',
            kk: 'Енді e4 сарбазының артында сарбаз бар, оны алса, қаралар аттан айырылады. c1 піліне де жол ашылды. f сарбазы дәл енді ғана алға шыға алады.',
          },
          arrows: [
            ['d3', 'e4'],
            ['f2', 'f4'],
          ],
          squares: ['e4'],
          also: [
            {
              san: 'Nf3',
              text: {
                en: 'Playable, but then the trick works: the knight takes e4, you take back, and d5 attacks bishop and knight. The game is level after it.',
                ru: 'Можно, но тогда фокус проходит: конь берёт на e4, вы берёте в ответ, и d5 нападает на слона и коня. Игра после этого равная.',
                kk: 'Болады, бірақ онда айла өтеді: ат e4 сарбазын алады, сіз қайтарасыз, ал d5 жүрісі піл мен атқа бірден шабуыл жасайды. Содан кейін ойын тең.',
              },
            },
          ],
          wrong: [
            {
              san: 'f4',
              text: {
                en: 'Too early: the knight takes on e4, and when you take back, d5 attacks both your pieces in the centre.',
                ru: 'Рано: конь берёт на e4, а когда вы возьмёте в ответ, пешка с d5 нападёт на обе ваши фигуры в центре.',
                kk: 'Әлі ерте: ат e4 сарбазын алады, қайтарып алсаңыз, d5 сарбазы орталықтағы екі тасыңызға бірден шабуыл жасайды.',
              },
            },
          ],
        },
        {
          san: 'Bc5',
          text: {
            en: 'The bishop looks past f2 at g1, the square your king would like to castle to. Remember this bishop: it is the piece you will hunt.',
            ru: 'Слон смотрит через f2 на g1, куда хотел бы попасть ваш король. Запомните этого слона: на него вы и будете охотиться.',
            kk: 'Піл f2 арқылы g1 шаршысына, патшаңыз рокировкадан кейін тұратын жерге қарап тұр. Осы пілді есте сақтаңыз: сіз соны аулайсыз.',
          },
          arrows: [['c5', 'f2']],
          squares: ['g1'],
        },
        {
          san: 'f4',
          lead: {
            en: 'The centre is firm. Now attack e5 from the side.',
            ru: 'Центр прочен. Теперь нападите на e5 сбоку.',
            kk: 'Орталық берік. Енді e5 сарбазына қапталдан шабуыл жасаңыз.',
          },
          text: {
            en: 'The Vienna move after all. It leaves the long diagonal to g1 open, so you cannot castle for the moment; that is the price, and it will be paid back when the bishop on c5 is gone.',
            ru: 'Всё-таки венский ход. Диагональ до g1 открылась, и рокироваться пока нельзя. Это цена, но она вернётся, когда слон c5 исчезнет.',
            kk: 'Ақыры Вена партиясының өз жүрісі жасалды. g1 шаршысына дейінгі диагональ ашылды, сондықтан әзірге рокировка жасай алмайсыз. Бұл — оның құны, бірақ c5 пілі жоғалғанда ол өтеледі.',
          },
          arrows: [
            ['f4', 'e5'],
            ['c5', 'g1'],
          ],
          squares: ['e5'],
          also: [
            {
              san: 'Nf3',
              text: {
                en: 'Calm and good, and the game looks like the Italian. With the f-pawn at home you castle at once, only the attack is smaller.',
                ru: 'Спокойно и хорошо, игра будет похожа на итальянскую. Пешка f дома, рокировка сразу, только атака поменьше.',
                kk: 'Байсалды әрі жақсы, ойын Итальян партиясына ұқсайды. f сарбазы үйінде, рокировканы бірден жасайсыз, тек шабуыл әлсіздеу болады.',
              },
            },
            {
              san: 'Na4',
              text: {
                en: 'You hunt the bishop at once, and that is a sound idea. In this line the pawn goes first, and the knight will follow two moves later.',
                ru: 'Вы сразу охотитесь на слона, и это здравая мысль. В этом варианте сначала идёт пешка, а конь пойдёт туда же чуть позже.',
                kk: 'Пілді бірден аулайсыз, бұл — орынды ой. Бұл нұсқада алдымен сарбаз жүреді, ал ат сонда сәл кейін барады.',
              },
            },
          ],
        },
        {
          san: 'd6',
          text: {
            en: 'Black holds e5 with a pawn and lets the bishop out to g4. The bishop on c5 now has fewer squares: its own pawn stands on d6.',
            ru: 'Чёрные держат e5 пешкой и открывают слону дорогу на g4. А у слона c5 полей стало меньше: на d6 теперь своя пешка.',
            kk: 'Қаралар e5 сарбазын сарбазбен қорғап, екінші піліне g4 шаршысына жол ашты. Ал c5 пілінің шаршылары азайды: d6 шаршысында өз сарбазы тұр.',
          },
          arrows: [
            ['d6', 'e5'],
            ['c8', 'g4'],
          ],
          squares: ['c5'],
        },
        {
          san: 'Nf3',
          lead: {
            en: 'Add a second attacker to e5, a piece that has not moved yet.',
            ru: 'Нападите на e5 ещё раз — фигурой, которая пока не ходила.',
            kk: 'e5 сарбазына әлі жүрмеген таспен екінші рет шабуыл жасаңыз.',
          },
          text: {
            en: 'The knight joins the attack on e5 and guards h4 and g1. Exchange on e5 first, and you would only open the d-file and the diagonal of the bishop on c8 for Black.',
            ru: 'Конь тоже бьёт на e5 и держит h4 и g1. Разменяетесь сначала на e5 — откроете чёрным вертикаль d, а вам от этого пользы никакой.',
            kk: 'Ат e5 сарбазына шабуылға қосылып, h4 пен g1 шаршыларын да бақылайды. Алдымен e5 шаршысында айырбастасаңыз, қараларға d тік жолын ғана ашып бересіз.',
          },
          arrows: [
            ['f3', 'e5'],
            ['f4', 'e5'],
          ],
          squares: ['e5'],
          also: [
            {
              san: 'fxe5',
              text: {
                en: 'The pawn takes back, and your bishop can pin the knight from g5. But Black’s lines are open then as well, and Black is quicker to use them.',
                ru: 'Пешка возьмёт, а ваш слон свяжет коня с g5. Но тогда линии открыты и у чёрных, и они воспользуются ими быстрее.',
                kk: 'Сарбаз қайтарып алады, ал піліңіз g5 шаршысынан атты байлайды. Бірақ онда қараларға да жолдар ашылады, олар оны тезірек пайдаланады.',
              },
            },
          ],
        },
        {
          san: 'Bg4',
          text: {
            en: 'A pin: the knight cannot move without losing the queen. Next Black would like a knight on d4, where it attacks the pinned one again.',
            ru: 'Связка: коню не уйти, за ним ферзь. А дальше чёрные хотят поставить коня на d4 и напасть на связанного ещё раз.',
            kk: 'Байлам: ат қозғалса, артындағы уәзір кетеді. Әрі қарай қаралар атын d4 шаршысына қойып, байланған атқа тағы шабуыл жасамақ.',
          },
          arrows: [
            ['g4', 'f3'],
            ['c6', 'd4'],
            ['d4', 'f3'],
          ],
          squares: ['f3'],
        },
        {
          san: 'Na4',
          lead: {
            en: 'One black piece keeps you from castling. Go and get it.',
            ru: 'Одна чёрная фигура не даёт вам рокироваться. Займитесь ею.',
            kk: 'Бір қара тас сізге рокировка жасатпай тұр. Соны қолға алыңыз.',
          },
          text: {
            en: 'The knight goes to the edge for a good reason: the bishop on c5 cannot get away easily, and if it goes to b6 you take it there too. After that g1 is free for your king.',
            ru: 'Конь идёт на край не зря: слону c5 трудно уйти. Отступит на b6 — вы возьмёте его и там. И тогда поле g1 свободно для короля.',
            kk: 'Аттың тақтаның шетіне баруы тегін емес: c5 пілі оңай құтыла алмайды. Ол b6 шаршысына кетсе, сол жерде де аласыз. Сонда g1 шаршысы патшаңызға босайды.',
          },
          arrows: [
            ['a4', 'c5'],
            ['a4', 'b6'],
          ],
          squares: ['c5', 'g1'],
          wrong: [
            {
              san: 'h3',
              text: {
                en: 'Black takes on f3, you take back with the queen, and the knight jumps to d4: it attacks her and the pawn on c2.',
                ru: 'Чёрные берут на f3, вы берёте ферзём, и конь прыгает на d4: под боем и ферзь, и пешка c2.',
                kk: 'Қаралар f3 шаршысында алады, сіз уәзірмен қайтарасыз, сонда ат d4 шаршысына секіреді: уәзір де, c2 сарбазы да шабуыл астында.',
              },
            },
            {
              san: 'f5',
              text: {
                en: 'It would shut in the bishop, if it were not outside already. The knight comes to d4 and hits your pinned knight; you have a problem there.',
                ru: 'Этот ход запирал бы слона, но тот уже снаружи. Конь идёт на d4 и бьёт на связанного коня: там у вас беда.',
                kk: 'Бұл жүріс пілді қамар еді, бірақ ол сыртқа шығып кеткен. Ат d4 шаршысына барып, байланған атыңызға шабуыл жасайды, сол жерде қиналасыз.',
              },
            },
          ],
        },
        {
          san: 'Bb6',
          text: {
            en: 'The bishop keeps its diagonal and invites you to take. Black does not mind doubled pawns, because the a-file opens for the rook.',
            ru: 'Слон остаётся на своей диагонали и предлагает взять. Сдвоенных пешек чёрные не боятся: зато ладье откроется вертикаль a.',
            kk: 'Піл өз диагоналінде қалып, алуға шақырады. Қаралар қосарланған сарбаздан қорықпайды: есесіне тураға a тік жолы ашылады.',
          },
          arrows: [
            ['b6', 'g1'],
            ['a8', 'a4'],
          ],
          squares: ['b6'],
        },
        {
          san: 'Nxb6',
          lead: {
            en: 'You did not go to the edge to admire the view. Finish what you began.',
            ru: 'Вы шли на край не ради красивого вида. Доведите дело до конца.',
            kk: 'Тақтаның шетіне көрініс тамашалауға барған жоқсыз. Бастағанды аяқтаңыз.',
          },
          text: {
            en: 'A knight that stood on the edge for a bishop that guarded a whole diagonal: a good exchange. Your two bishops will like the open game, and castling is only a move away.',
            ru: 'Конь с края доски за слона, который держал целую диагональ, — выгодный размен. Два ваших слона рады открытой игре, а до рокировки остался шаг.',
            kk: 'Шетте тұрған атты тұтас диагональды ұстаған пілге айырбастадыңыз: тиімді айырбас. Ашық ойын екі піліңізге қолайлы, ал рокировкаға бір қадам қалды.',
          },
          arrows: [['b6', 'a8']],
          squares: ['b6', 'g1'],
          also: [
            {
              san: 'c3',
              text: {
                en: 'It keeps the black knight from d4, and the bishop on b6 will not run away. The line takes first and plays this next.',
                ru: 'Чёрному коню закрыто d4, а слон с b6 никуда не денется. Здесь мы сначала берём, а этот ход сделаем следующим.',
                kk: 'Қара атқа d4 шаршысы жабылады, ал b6 пілі ешқайда кетпейді. Бұл нұсқада алдымен аламыз, бұл жүрісті кейін жасаймыз.',
              },
            },
          ],
        },
        {
          san: 'axb6',
          text: {
            en: 'The rook on a8 has a file now. Black’s last trump is the pin on f3 together with a knight on d4.',
            ru: 'У ладьи a8 появилась вертикаль. Последний козырь чёрных — связка на f3 вместе с конём на d4.',
            kk: 'a8 турасына тік жол ашылды. Қаралардың соңғы сенгені — f3 шаршысындағы байлам мен d4 шаршысына секіретін ат.',
          },
          arrows: [
            ['a8', 'a2'],
            ['c6', 'd4'],
          ],
          squares: ['d4'],
        },
        {
          san: 'c3',
          lead: {
            en: 'Which square does the black knight dream of? Take it away with a pawn.',
            ru: 'О каком поле мечтает чёрный конь? Отнимите его пешкой.',
            kk: 'Қара ат қай шаршыны армандайды? Оны сарбазбен тартып алыңыз.',
          },
          text: {
            en: 'The knight has to stay on c6, and the pin on f3 is only half as unpleasant. The bishop from c4 also has a way back to b3 and c2 now. Next you castle.',
            ru: 'Конь останется на c6, и связка на f3 уже не так неприятна. А у слона c4 появилась дорога назад, на b3 и c2. Дальше — рокировка.',
            kk: 'Ат c6 шаршысында қалады, f3 шаршысындағы байлам да енді онша жайсыз емес. c4 піліне b3 пен c2 шаршыларына шегінетін жол да ашылды. Келесі жүріс — рокировка.',
          },
          arrows: [
            ['c3', 'd4'],
            ['e1', 'g1'],
          ],
          squares: ['d4'],
          also: [
            {
              san: 'O-O',
              text: {
                en: 'Quite right, that is what the hunt was for. The pawn move first keeps the knight from d4, where it would make your pinned knight a target.',
                ru: 'Совершенно верно, ради этого и охотились. Но ход пешкой сначала не пускает коня на d4, где он бил бы на связанного коня.',
                kk: 'Дұрыс, аң аулаудың мақсаты осы еді. Бірақ алдымен сарбазбен жүрсеңіз, қара ат d4 шаршысына секіріп, байланған атыңызды мазалай алмайды.',
              },
            },
          ],
        },
      ],
      end: {
        text: {
          en: 'You have two bishops, and nothing stops your king any more: castle next. Then ask the bishop on g4 with h3 whether it stays, and open the f-file by taking on e5. If Black takes on f4, the bishop from c1 takes back and is in play.',
          ru: 'У вас два слона, и королю больше никто не мешает: рокируйтесь. Потом ходом h3 спросите слона g4, остаётся ли он, и вскройте вертикаль f взятием на e5. Возьмут на f4 — ответьте слоном c1, он сразу вступит в игру.',
          kk: 'Сізде екі піл бар, патшаға енді ештеңе кедергі емес: рокировка жасаңыз. Содан кейін h3 жүрісімен g4 піліне «кетесің бе?» деген сұрақ қойып, e5 шаршысында алып, f тік жолын ашыңыз. Қаралар f4 шаршысында алса, c1 пілімен қайтарыңыз, ол бірден ойынға қосылады.',
        },
        arrows: [
          ['e1', 'g1'],
          ['h2', 'h3'],
          ['f4', 'e5'],
          ['c1', 'f4'],
        ],
      },
    },
    {
      id: 'queen-g4',
      kind: 'trap',
      title: {
        en: 'The raid on g7: 3…Bc5 4. Qg4',
        ru: 'Налёт на g7: 3…Сc5 4. Фg4',
        kk: 'g7 сарбазына жорық: 3…Сc5 4. Фg4',
      },
      about: {
        en: 'Black brings out the bishop before the knight, and g7 is left alone. Your queen goes there at once. An early queen is right only when it finds a real weakness, and here it does. The most natural defence leads Black into a trap.',
        ru: 'Чёрные выводят слона раньше коня, и g7 остаётся без присмотра. Ваш ферзь тут же туда смотрит. Ранний выход ферзя хорош, только если есть настоящая слабость, и здесь она есть. Самая естественная защита ведёт чёрных в западню.',
        kk: 'Қаралар пілін атынан бұрын шығарып, g7 сарбазын қараусыз қалдырады. Уәзіріңіз бірден соны көздейді. Уәзірді ерте шығару нағыз әлсіз жер болса ғана дұрыс, ал мұнда ол бар. Ең табиғи қорғаныс қараларды тұзаққа апарады.',
      },
      from: { line: 'quiet', move: '3. Bc4' },
      moves: [
        {
          san: 'Bc5',
          text: {
            en: 'It looks as natural as the knight move. But the bishop was the guard of g7, and with no knight on f6 the way to g4 is open for your queen.',
            ru: 'Выглядит так же естественно, как ход конём. Но слон охранял g7, а без коня на f6 вашему ферзю открыта дорога на g4.',
            kk: 'Атпен жүргендей табиғи көрінеді. Бірақ g7 сарбазын күзеткен осы піл еді, ал f6 шаршысында ат жоқ кезде уәзіріңізге g4 шаршысына жол ашық.',
          },
          arrows: [
            ['d1', 'g4'],
            ['g4', 'g7'],
          ],
          squares: ['g7'],
        },
        {
          san: 'Qg4',
          lead: {
            en: 'A black pawn has just lost its guard. For once the queen may go first.',
            ru: 'Одна чёрная пешка только что лишилась охраны. В виде исключения первым может выйти ферзь.',
            kk: 'Бір қара сарбаз жаңа ғана күзетшісінен айырылды. Бұл жолы бірінші болып уәзір шыға алады.',
          },
          text: {
            en: 'The queen attacks g7, and every defence costs something: g6 leaves holes, the king on f8 gives up castling. On g6 step back to f3: mate on f7 is threatened again. The queen usually stays at home, but such a target is worth the exception.',
            ru: 'Ферзь бьёт на g7, и любая защита чего-то стоит: g6 оставляет дыры, король на f8 лишается рокировки. На g6 отойдите на f3: снова грозит мат на f7. Обычно ферзя держат дома, но такая цель стоит исключения.',
            kk: 'Уәзір g7 сарбазына шабуыл жасады, әр қорғаныстың өз құны бар: g6 жүрісі тесік қалдырады, f8 шаршысындағы патша рокировкадан айырылады. g6 жүрсе, f3 шаршысына шегініңіз: f7 шаршысында тағы мат қаупі туады. Әдетте уәзірді үйінде ұстайды, бірақ бұл нысана соған тұрады.',
          },
          arrows: [['g4', 'g7']],
          squares: ['g7'],
          also: [
            {
              san: 'Nf3',
              text: {
                en: 'Good and simple, and it leads to a calm game. But then the black knight comes to f6, and the weakness on g7 is gone for ever.',
                ru: 'Хорошо и просто, игра будет спокойной. Но чёрный конь выйдет на f6, и слабости на g7 больше не будет.',
                kk: 'Жақсы әрі қарапайым, ойын тыныш болады. Бірақ қара ат f6 шаршысына шығады да, g7 сарбазының әлсіздігі жоғалады.',
              },
            },
            {
              san: 'd3',
              text: {
                en: 'Sound, and it comes to the quiet line. The queen move asks a harder question while Black’s kingside is still asleep.',
                ru: 'Надёжно, и получится тихий вариант. Но ход ферзём ставит вопрос потруднее, пока королевский фланг чёрных спит.',
                kk: 'Сенімді, тыныш нұсқаға келеді. Ал уәзірдің жүрісі қаралардың патша қанаты әлі ұйықтап жатқанда қиынырақ сұрақ қояды.',
              },
            },
          ],
        },
        {
          san: 'Qf6',
          mistake: true,
          text: {
            en: 'It protects g7 and attacks f2: two things at once, and still a mistake. The queen has left c7, and on f6 your knight from c3 can reach her in one jump.',
            ru: 'Ферзь защищает g7 и нападает на f2 — два дела сразу, и всё же это ошибка. Он бросил c7, а до f6 вашему коню с c3 всего один прыжок.',
            kk: 'g7 сарбазын қорғап, f2 сарбазына шабуыл жасады, екі істі бірден атқарды, бәрібір бұл — қате. Уәзір c7 сарбазын тастап кетті, ал c3 шаршысындағы атыңыз оған бір секіріп жетеді.',
          },
          arrows: [
            ['f6', 'f2'],
            ['c3', 'd5'],
            ['d5', 'f6'],
            ['d5', 'c7'],
          ],
          squares: ['c7'],
        },
        {
          san: 'Nd5',
          offer: true,
          lead: {
            en: 'Never mind your pawn on f2. Attack the queen and c7 with one jump.',
            ru: 'Не беспокойтесь о пешке f2. Одним прыжком нападите на ферзя и на c7.',
            kk: 'f2 сарбазына алаңдамаңыз. Бір секіріспен уәзірге де, c7 сарбазына да шабуыл жасаңыз.',
          },
          text: {
            en: 'You offer the pawn on f2, with check. The knight attacks the queen and also threatens c7, where it would hit king and rook. If you protect f2 instead, a knight on d4 takes over the attack.',
            ru: 'Вы отдаёте пешку f2, да ещё с шахом. Зато конь напал на ферзя и грозит взять на c7 с ударом по королю и ладье. А станете защищать f2 — чёрный конь с d4 перехватит инициативу.',
            kk: 'f2 сарбазын, оған қоса шахпен бересіз. Есесіне ат уәзірге шабуылдап, c7 сарбазын алып, патша мен тураға бірден соққы беруге дайын. f2 сарбазын қорғасаңыз, қара ат d4 шаршысынан өзі шабуылға шығады.',
          },
          arrows: [
            ['d5', 'f6'],
            ['d5', 'c7'],
          ],
          squares: ['f2'],
          wrong: [
            {
              san: 'Qf3',
              text: {
                en: 'You offer to exchange queens and protect f2, but the knight jumps to d4 and attacks her and c2. The attack has changed hands.',
                ru: 'Вы предлагаете размен ферзей и защищаете f2, но конь прыгает на d4 и бьёт на ферзя и на c2. Теперь атакуют чёрные.',
                kk: 'Уәзірлерді айырбастауды ұсынып, f2 сарбазын қорғайсыз, бірақ ат d4 шаршысына секіріп, уәзірге де, c2 сарбазына да шабуыл жасайды. Енді қаралар шабуылдайды.',
              },
            },
          ],
        },
        {
          san: 'Qxf2+',
          text: {
            en: 'The queen takes the bait with check. Now g7 is unprotected again, c7 hangs, and she is deep in your camp with few ways out.',
            ru: 'Ферзь берёт приманку с шахом. Но g7 снова без защиты, c7 висит, а сам он глубоко в вашем лагере, и выходов оттуда мало.',
            kk: 'Уәзір жемді шахпен алды. Бірақ g7 қайтадан қорғаусыз, c7 де қорғаусыз, ал уәзірдің өзі сіздің жағыңызға тереңдеп кетті, шығатын жолы аз.',
          },
          arrows: [['f2', 'e1']],
          squares: ['c7', 'g7'],
        },
        {
          san: 'Kd1',
          lead: {
            en: 'There is one legal move. Look at it calmly: the king is safer than it seems.',
            ru: 'Ход здесь только один. Посмотрите спокойно: королю не так уж страшно.',
            kk: 'Мұнда жалғыз жүріс бар. Сабырмен қараңыз: патша көрінгеннен гөрі қауіпсіз.',
          },
          text: {
            en: 'You will not castle in this game, but no black piece can reach the king: the queen is alone there. You have three threats at once: c7, g7, and the knight from g1 against the queen.',
            ru: 'Рокировки в этой партии не будет, но до короля никому не добраться: ферзь там один. А у вас сразу три угрозы: c7, g7 и конь с g1, который нападёт на ферзя.',
            kk: 'Бұл партияда рокировка жасамайсыз, бірақ патшаңызға ешкім жете алмайды: қара уәзір ол жақта жалғыз. Ал сізде бірден үш қауіп бар: c7, g7 және уәзірге шабуылдайтын g1 шаршысындағы ат.',
          },
          arrows: [
            ['d5', 'c7'],
            ['g4', 'g7'],
            ['g1', 'h3'],
          ],
          squares: ['d1'],
        },
        {
          san: 'Kf8',
          text: {
            en: 'The king guards g7 and leaves the square on which the knight would have given check from c7. It is the best there is, but he and the rook on h8 will not find each other again.',
            ru: 'Король защитил g7 и ушёл с поля, где конь с c7 дал бы ему шах. Лучшего нет, но королю и ладье h8 теперь долго не встретиться.',
            kk: 'Патша g7 сарбазын қорғап, ат c7 шаршысынан шах беретін жерден кетті. Бұдан жақсысы жоқ, бірақ патша мен h8 турасы енді көпке дейін қосыла алмайды.',
          },
          arrows: [['f8', 'g7']],
          squares: ['c7', 'f8'],
        },
        {
          san: 'Nh3',
          lead: {
            en: 'Do not run after the pawn on c7. The black queen is short of squares: attack her.',
            ru: 'Не гонитесь за пешкой c7. Чёрному ферзю не хватает полей: нападите на него.',
            kk: 'c7 сарбазын қумаңыз. Қара уәзірге шаршы жетіспейді: соған шабуыл жасаңыз.',
          },
          text: {
            en: 'A new piece comes out and hits the queen. She has hardly a square left: c5 is taken by her own bishop, and your pieces stand all around her. Take on c7 instead, and she slips out.',
            ru: 'Выходит новая фигура и бьёт на ферзя. Полей у него почти нет: c5 занял собственный слон, а вокруг стоят ваши фигуры. Возьмёте вместо этого на c7 — и ферзь ускользнёт.',
            kk: 'Жаңа тас шығып, уәзірге шабуыл жасады. Оның шаршысы дерлік жоқ: c5 шаршысында өз пілі тұр, айналасында сіздің тастарыңыз. Оның орнына c7 сарбазын алсаңыз, уәзір құтылып кетеді.',
          },
          arrows: [['h3', 'f2']],
          squares: ['f2', 'c5'],
          wrong: [
            {
              san: 'Nxc7',
              text: {
                en: 'The pawn on d7 steps forward and opens the bishop on c8 against your queen, and suddenly it is your king who needs help. The rook in the corner can wait.',
                ru: 'Пешка d7 делает шаг и открывает слона c8 на вашего ферзя, и помощь вдруг нужна уже вашему королю. Ладья в углу подождёт.',
                kk: 'd7 сарбазы алға жүріп, c8 пілін уәзіріңізге қарсы ашады, сонда көмек енді өз патшаңызға керек болады. Бұрыштағы тура күте тұрады.',
              },
            },
          ],
        },
        {
          san: 'Qd4',
          mistake: true,
          text: {
            en: 'She goes to the middle and attacks the bishop on c4 and the pawn on e4. It is a mistake: with her own bishop on c5 behind her, she has walked into a net. Black had to attack your queen first with the h-pawn.',
            ru: 'Ферзь ушёл в центр и напал на слона c4 и пешку e4. Это ошибка: за спиной у него собственный слон c5, и сеть почти закрыта. Сначала надо было прогнать вашего ферзя пешкой h.',
            kk: 'Уәзір орталыққа шығып, c4 пілі мен e4 сарбазына шабуыл жасады. Бұл — қате: артында өз c5 пілі тұр, тор жабылуға жақын. Алдымен уәзіріңізді h сарбазымен қуу керек еді.',
          },
          arrows: [
            ['d4', 'c4'],
            ['d4', 'e4'],
          ],
          squares: ['c5'],
        },
        {
          san: 'd3',
          lead: {
            en: 'Protect bishop and pawn with one small move, and look at what a pawn on c3 would then do.',
            ru: 'Защитите слона и пешку одним скромным ходом и посмотрите, чем тогда грозит пешка c.',
            kk: 'Пілді де, сарбазды да бір қарапайым жүріспен қорғап, содан кейін c сарбазы қандай қауіп төндіретінін көріңіз.',
          },
          text: {
            en: 'Everything is protected, and now c3 is a deadly threat: the queen would have no square at all. Play c3 at once, and she would have taken the bishop on c4.',
            ru: 'Всё защищено, и теперь ход c3 смертельно опасен: у ферзя не останется ни одного поля. А после c3 сразу он взял бы слона c4.',
            kk: 'Бәрі қорғалды, енді c3 жүрісі өте қауіпті: уәзірге бірде-бір шаршы қалмайды. Ал c3 деп бірден жүрсеңіз, ол c4 пілін алып кетер еді.',
          },
          arrows: [
            ['c2', 'c3'],
            ['c3', 'd4'],
            ['d3', 'c4'],
            ['d3', 'e4'],
          ],
          squares: ['d4'],
          also: [
            {
              san: 'Qe2',
              text: {
                en: 'It protects both as well, and it is strong. The pawn move does the same and leaves your queen where she attacks.',
                ru: 'Тоже защищает обоих, и ход сильный. Но пешка делает то же самое, а ферзь остаётся там, где атакует.',
                kk: 'Бұл да екеуін қорғайды, күшті жүріс. Бірақ сарбаз да сол істі атқарады, ал уәзіріңіз шабуылдап тұрған жерінде қалады.',
              },
            },
          ],
          wrong: [
            {
              san: 'c3',
              text: {
                en: 'The right idea a move too early: the queen simply takes the bishop on c4. Protect it first.',
                ru: 'Мысль верная, но на ход раньше, чем нужно: ферзь просто возьмёт слона c4. Сначала защитите его.',
                kk: 'Ой дұрыс, бірақ бір жүріске ерте: уәзір c4 пілін ала салады. Алдымен оны қорғаңыз.',
              },
            },
          ],
        },
      ],
      end: {
        text: {
          en: 'You are a pawn down, but the threat is c3 and the queen is lost. Black must give something back or retreat the bishop to e7. Bring the rook to f1 against f7 and keep your queen active. Your king can stay on d1: nobody is there to attack him.',
          ru: 'У вас на пешку меньше, но вы грозите ходом c3, и ферзь пойман. Чёрным придётся что-то отдать или вернуть слона на e7. Ставьте ладью на f1, против f7, и не уводите ферзя от атаки. Король останется на d1: нападать на него некому.',
          kk: 'Бір сарбазыңыз кем, бірақ c3 жүрісі уәзірді ұстамақ. Қаралар бірдеңе беруге немесе пілін e7 шаршысына қайтаруға мәжбүр. Тураны f7 сарбазына қарсы f1 шаршысына қойып, уәзіріңізді шабуылдан алыстатпаңыз. Патша d1 шаршысында қала берсін: оған шабуылдайтын ешкім жоқ.',
        },
        arrows: [
          ['c2', 'c3'],
          ['h1', 'f1'],
          ['f1', 'f7'],
        ],
      },
    },
    {
      id: 'fork-trick',
      kind: 'line',
      title: {
        en: 'A knight lent for two moves: 2…Bc5',
        ru: 'Конь взаймы на два хода: 2…Сc5',
        kk: 'Екі жүріске қарызға берілген ат: 2…Сc5',
      },
      about: {
        en: 'Black develops the bishop first, and then the knight to c6 to guard e5. Both moves look fine, but together they allow a pawn fork on d4. You will use the same trick in many other openings.',
        ru: 'Чёрные сначала выводят слона, а потом конём с c6 защищают e5. Оба хода хороши на вид, но вместе они допускают вилку пешкой с d4. Этот приём пригодится вам и в других дебютах.',
        kk: 'Қаралар алдымен пілін шығарып, содан кейін c6 шаршысындағы атпен e5 сарбазын қорғайды. Екі жүріс те жақсы көрінеді, бірақ екеуі қосылып d4 сарбазының шанышқысына жол береді. Бұл тәсіл басқа дебюттерде де керек болады.',
      },
      from: { line: 'main', move: '2. Nc3' },
      moves: [
        {
          san: 'Bc5',
          text: {
            en: 'The bishop aims at f2 and leaves e5 without a guard. That makes the other knight move attractive for you this time.',
            ru: 'Слон целит на f2, а пешку e5 никто не защищает. Поэтому на этот раз вам выгоден ход другим конём.',
            kk: 'Піл f2 сарбазын көздейді, ал e5 сарбазын ешкім қорғап тұрған жоқ. Сондықтан бұл жолы сізге екінші атпен жүрген тиімді.',
          },
          arrows: [['c5', 'f2']],
          squares: ['e5'],
        },
        {
          san: 'Nf3',
          lead: {
            en: 'The f-pawn would only help the bishop on c5 now. Attack e5 in another way.',
            ru: 'Ход пешкой f сейчас только помог бы слону c5. Нападите на e5 иначе.',
            kk: 'f сарбазының жүрісі қазір c5 піліне ғана көмектеседі. e5 сарбазына басқаша шабуыл жасаңыз.',
          },
          text: {
            en: 'The knight attacks e5 and covers g1 and h4. With the f-pawn gone, the bishop on c5 would look straight at your king, so in this line that pawn stays at home.',
            ru: 'Конь бьёт на e5 и прикрывает g1 и h4. Без пешки f слон c5 смотрел бы прямо вам в лагерь, поэтому здесь она остаётся дома.',
            kk: 'Ат e5 сарбазына шабуылдап, g1 мен h4 шаршыларын жабады. f сарбазы кетсе, c5 пілі патшаңыздың жанын көздеп тұрар еді, сондықтан ол мұнда үйінде қалады.',
          },
          arrows: [
            ['f3', 'e5'],
            ['f3', 'g1'],
          ],
          squares: ['f2'],
        },
        {
          san: 'Nc6',
          text: {
            en: 'The defence everybody plays without thinking, and the wrong one here. Imagine a white pawn on d4: it would look at c5 and at e5.',
            ru: 'Так защищаются не задумываясь, и здесь это неточно. Представьте белую пешку на d4: она бьёт и на c5, и на e5.',
            kk: 'Бәрі ойланбай жасайтын қорғаныс, ал мұнда ол дәл емес. d4 шаршысында ақ сарбаз тұр деп елестетіңіз: ол c5 пен e5 шаршыларын бірдей көздейді.',
          },
          arrows: [
            ['c6', 'e5'],
            ['d2', 'd4'],
          ],
          squares: ['c5', 'e5'],
        },
        {
          san: 'Nxe5',
          lead: {
            en: 'Lure the black knight to a square where a pawn can attack it together with the bishop.',
            ru: 'Заманите чёрного коня на поле, где пешка нападёт на него вместе со слоном.',
            kk: 'Қара атты сарбаз оған да, пілге де бірден шабуыл жасай алатын шаршыға алдап шығарыңыз.',
          },
          text: {
            en: 'You lend the knight for one pawn: the piece on e5 and the bishop on c5 will stand one square apart, and your d-pawn attacks both. Develop quietly instead, and Black is simply fine.',
            ru: 'Вы даёте коня взаймы за пешку: на e5 и c5 окажутся две чёрные фигуры, и пешка d нападёт на обе. При спокойном развитии у чёрных всё было бы в порядке.',
            kk: 'Бір сарбаз үшін атты қарызға бересіз: e5 пен c5 шаршыларында екі қара тас тұрады да, d сарбазы екеуіне бірден шабуыл жасайды. Жай ғана тас шығарсаңыз, қаралардың жағдайы жақсы болар еді.',
          },
          arrows: [
            ['d2', 'd4'],
            ['e5', 'c6'],
          ],
          squares: ['c5', 'e5'],
        },
        {
          san: 'Nxe5',
          text: {
            en: 'Black takes the knight. Some take on f2 with check first: then your king takes, and after d4 you have the centre and a safe enough king.',
            ru: 'Чёрные берут коня. Некоторые сначала бьют на f2 с шахом: король возьмёт, а после d4 центр у вас, и королю ничего не грозит.',
            kk: 'Қаралар атты алды. Кейбіреуі алдымен f2 сарбазын шахпен алады: патшаңыз қайтарып алады да, d4 жүрісінен кейін орталық сіздікі болады.',
          },
          arrows: [
            ['c5', 'f2'],
            ['d2', 'd4'],
          ],
          squares: ['e5'],
        },
        {
          san: 'd4',
          lead: {
            en: 'Your d-pawn has been waiting for this. Two black pieces are in its reach.',
            ru: 'Пешка d только этого и ждала. Обе чёрные фигуры в её досягаемости.',
            kk: 'd сарбазы дәл осыны күткен. Екі қара тас та соның қолы жететін жерде.',
          },
          text: {
            en: 'The fork. The bishop may not take the pawn, or your queen takes it and attacks the knight again. The loan is paid back on the next move, and your centre comes on top.',
            ru: 'Вилка. Взять пешку слоном нельзя: его заберёт ферзь и снова нападёт на коня. Следующим ходом долг вернётся, а центр вы получите в придачу.',
            kk: 'Шанышқы. Пілмен сарбазды алуға болмайды: оны уәзір алып, атқа тағы шабуыл жасайды. Қарыз келесі жүрісте қайтады, оған қоса орталық сіздікі болады.',
          },
          arrows: [
            ['d4', 'c5'],
            ['d4', 'e5'],
          ],
          squares: ['c5', 'e5'],
          wrong: [
            {
              san: 'f4',
              text: {
                en: 'You attack only one piece, and it walks away. Then you have given a knight for a pawn, and not as a loan.',
                ru: 'Так вы нападаете только на одну фигуру, и она уходит. Тогда конь отдан за пешку, и уже не взаймы.',
                kk: 'Бұлай тек бір тасқа шабуыл жасайсыз, ол кетіп қалады. Сонда ат бір сарбазға берілген болады, енді қарызға емес.',
              },
            },
          ],
        },
        {
          san: 'Bd6',
          text: {
            en: 'The best way out: Black gives back the knight and keeps the bishop, which will take on e5 and stand in the centre for a while.',
            ru: 'Лучший выход: чёрные отдают коня, а слон возьмёт на e5 и немного постоит в центре.',
            kk: 'Ең жақсы жол: қаралар атын қайтарады, ал піл e5 шаршысында алып, орталықта сәл тұрады.',
          },
          arrows: [['d6', 'e5']],
          squares: ['e5'],
        },
        {
          san: 'dxe5',
          lead: {
            en: 'Collect the debt.',
            ru: 'Заберите долг.',
            kk: 'Қарызды қайтарып алыңыз.',
          },
          text: {
            en: 'The piece is back, and Black has used up three moves with the bishop. Your king’s bishop and queen have open lines, and the black kingside has not begun to move.',
            ru: 'Фигура вернулась, а чёрные ходят слоном уже третий раз. У вашего ферзя и слона f1 открыты линии, а королевский фланг чёрных ещё не проснулся.',
            kk: 'Тас қайтып келді, ал қаралар пілімен үшінші рет жүргелі тұр. Уәзіріңіз бен f1 піліне жол ашық, ал қаралардың патша қанаты әлі оянған жоқ.',
          },
          arrows: [
            ['e5', 'd6'],
            ['f1', 'd3'],
          ],
          squares: ['d6'],
        },
        {
          san: 'Bxe5',
          text: {
            en: 'The bishop is strong here, and it attacks your knight on c3: taking there would spoil your pawns. Material is level.',
            ru: 'Слон здесь силён и смотрит на коня c3: взятие там испортило бы вам пешки. Материал равен.',
            kk: 'Піл мұнда күшті, c3 шаршысындағы атыңызға қарап тұр: оны алса, сарбаздарыңыз бұзылады. Материал тең.',
          },
          arrows: [['e5', 'c3']],
          squares: ['c3'],
        },
        {
          san: 'Bd3',
          lead: {
            en: 'You lead in development. Continue it: free the way to castle and support e4.',
            ru: 'Вы впереди в развитии. Продолжайте: освободите дорогу для рокировки и поддержите e4.',
            kk: 'Тастарыңыз тезірек өрістеді. Жалғастырыңыз: рокировкаға жол ашып, e4 сарбазын қолдаңыз.',
          },
          text: {
            en: 'The bishop holds e4 and will attack h7 as soon as that pawn moves on to e5. Do not worry about c3: if Black takes there, the strong bishop leaves the board and you get the b-file.',
            ru: 'Слон держит e4, а когда эта пешка пойдёт на e5, ударит на h7. За c3 не бойтесь: возьмут там — исчезнет сильный чёрный слон, а у вас откроется вертикаль b.',
            kk: 'Піл e4 сарбазын ұстап тұр, ал ол e5 шаршысына жүрсе, h7 сарбазын көздейді. c3 шаршысы үшін қорықпаңыз: алса, қаралардың күшті пілі кетеді, ал сізге b тік жолы ашылады.',
          },
          arrows: [
            ['d3', 'e4'],
            ['e4', 'h7'],
            ['e1', 'g1'],
          ],
          also: [
            {
              san: 'f4',
              text: {
                en: 'The Vienna pawn at work: it drives the bishop away or makes it take on c3. Good too, but your king is still at home.',
                ru: 'Венская пешка за делом: она гонит слона или заставляет его взять на c3. Тоже хорошо, только король ещё не укрыт.',
                kk: 'Вена партиясының сарбазы іске кірісті: пілді қуады не c3 шаршысында алуға мәжбүр етеді. Бұл да жақсы, бірақ патшаңыз әлі жасырынған жоқ.',
              },
            },
          ],
        },
        {
          san: 'Bxc3+',
          text: {
            en: 'Black doubles your pawns and gives the bishop for it. A fair-looking deal, but the dark squares around the black king have now lost their guard.',
            ru: 'Чёрные сдвоили вам пешки и отдали за это слона. На вид честно, но чёрные поля возле их короля остались без охраны.',
            kk: 'Қаралар сарбаздарыңызды қосарлап, ол үшін пілін берді. Әділ сияқты, бірақ енді қара патшаның маңындағы қара шаршылар күзетсіз қалды.',
          },
          squares: ['c3', 'g7', 'f6'],
        },
        {
          san: 'bxc3',
          lead: {
            en: 'Only one way to answer this check without loss.',
            ru: 'Ответить на этот шах без потерь можно только так.',
            kk: 'Бұл шахқа шығынсыз жауап берудің бір ғана жолы бар.',
          },
          text: {
            en: 'The pawns are doubled, yet they hold d4, the rook gets the b-file, and the bishop on c1 can go to a3 or b2, where no black bishop will ever meet it.',
            ru: 'Пешки сдвоены, зато держат d4, ладье открылась вертикаль b, а слон c1 выйдет на a3 или b2, и чернопольного соперника у него больше нет.',
            kk: 'Сарбаздар қосарланды, есесіне d4 шаршысын ұстап тұр, тураға b тік жолы ашылды, ал c1 пілі a3 не b2 шаршысына шығады, оған қарсы тұратын қара шаршылы піл енді жоқ.',
          },
          arrows: [
            ['c1', 'a3'],
            ['a1', 'b1'],
          ],
          squares: ['d4'],
        },
        {
          san: 'd6',
          text: {
            en: 'Black slows down your e-pawn and opens the last bishop. Count the pieces that are out: only your bishop, and Black has none at all.',
            ru: 'Чёрные тормозят пешку e и открывают последнего слона. Посчитайте фигуры в игре: у вас слон, а у чёрных вообще никого.',
            kk: 'Қаралар e сарбазын тежеп, соңғы піліне жол ашты. Ойынға шыққан тастарды санаңыз: сізде піл бар, ал қараларда ешкім жоқ.',
          },
          arrows: [
            ['d6', 'e5'],
            ['c8', 'g4'],
          ],
        },
        {
          san: 'O-O',
          lead: {
            en: 'Before you push pawns in front of your king, put him and the rook in their places.',
            ru: 'Прежде чем двигать пешки на королевском фланге, расставьте по местам короля и ладью.',
            kk: 'Патша қанатындағы сарбаздарды жылжытпай тұрып, патша мен тураны орнына қойыңыз.',
          },
          text: {
            en: 'The rook stands behind the f-pawn, ready for f4 and f5. You are two or three moves ahead; use them before the black king has castled and tidied up.',
            ru: 'Ладья встала за пешку f, и ходы f4 и f5 готовы. Вы впереди на два-три хода: пользуйтесь, пока чёрный король не устроился.',
            kk: 'Тура f сарбазының артына тұрды, f4 пен f5 жүрістері дайын. Сіз екі-үш жүріс озып тұрсыз: қара патша орнығып алғанша пайдаланыңыз.',
          },
          arrows: [
            ['f2', 'f4'],
            ['f4', 'f5'],
            ['f1', 'f4'],
          ],
          also: [
            {
              san: 'Rb1',
              text: {
                en: 'The rook takes the open file and looks at b7. Useful, but your king should be safe before you begin on that side.',
                ru: 'Ладья занимает открытую вертикаль и смотрит на b7. Полезно, но сначала лучше укрыть короля.',
                kk: 'Тура ашық тік жолды алып, b7 сарбазына қарайды. Пайдалы, бірақ алдымен патшаны жасырған дұрыс.',
              },
            },
          ],
        },
      ],
      end: {
        text: {
          en: 'You have the two bishops and the faster game. Push the f-pawn to f4, then e5 or f5, whichever opens more lines towards the black king. The other bishop looks best from a3 or b2. Your doubled pawns matter only in an endgame, so play for the attack.',
          ru: 'У вас два слона и более быстрая игра. Двигайте пешку на f4, а потом e5 или f5, смотря что откроет больше дорог к чёрному королю. Второму слону хорошо на a3 или b2. Сдвоенные пешки мешают только в эндшпиле, поэтому играйте на атаку.',
          kk: 'Сізде екі піл бар, ойыныңыз да жылдамырақ. Сарбазды f4 шаршысына, содан кейін e5 не f5 деп жүргізіңіз: қайсысы қара патшаға көбірек жол ашса, соны таңдаңыз. Екінші пілге a3 не b2 шаршысы қолайлы. Қосарланған сарбаздар эндшпильде ғана кедергі, сондықтан шабуылдап ойнаңыз.',
        },
        arrows: [
          ['f2', 'f4'],
          ['e4', 'e5'],
          ['c1', 'a3'],
        ],
      },
    },
  ],
};
