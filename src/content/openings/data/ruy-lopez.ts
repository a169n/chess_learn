import type { Opening } from '../schema';

// The Ruy Lopez for White.
//
// Its lines: the closed main line up to 9. h3; 3... Nf6 with the pawn on e4 taken and given back;
// the same way with the knight on f6, which runs into a discovered check; 3... d6 with the careless
// 4... a6; and 3... Bc5, where a pinned knight is lost to a pawn.
export const opening: Opening = {
  id: 'ruy-lopez',
  summary: {
    en: 'The bishop bothers the guard of e5. A long game where patience is rewarded.',
    ru: 'Слон тревожит защитника e5. Долгая игра, где вознаграждается терпение.',
    kk: 'Піл e5 сарбазының қорғаушысын мазалайды. Шыдамдылық жеңетін ұзақ ойын.',
  },
  idea: [
    {
      text: {
        en: 'The pawn on e5 has one guard, the knight on c6. Your knight attacks the pawn, your bishop attacks its guard.',
        ru: 'У пешки e5 один защитник — конь c6. Ваш конь нападает на пешку, а слон на её защитника.',
        kk: 'e5 сарбазының жалғыз қорғаушысы — c6 шаршысындағы ат. Атыңыз сарбазға, ал піліңіз сол қорғаушыға шабуыл жасайды.',
      },
      arrows: [
        ['f3', 'e5'],
        ['b5', 'c6'],
      ],
      squares: ['c6', 'e5'],
    },
    {
      at: { line: 'main', move: '6. Re1' },
      text: {
        en: 'You do not win the pawn at once: your own on e4 needs care first. When the rook protects it, the threat to take twice becomes real.',
        ru: 'Сразу пешку не выиграть: сперва нужно позаботиться о своей e4. Но когда её защитит ладья, угроза взять на c6 и на e5 станет настоящей.',
        kk: 'Сарбазды бірден ұта алмайсыз: алдымен өзіңіздің e4 сарбазыңыздың қамын ойлау керек. Оны тура қорғаған кезде c6 мен e5 шаршыларында алу қаупі шынға айналады.',
      },
      arrows: [
        ['e1', 'e4'],
        ['a4', 'c6'],
        ['f3', 'e5'],
      ],
    },
    {
      at: { line: 'main', move: '7. Bb3' },
      text: {
        en: 'Chased by pawns, the bishop comes to b3 and looks at f7, as in the Italian Game. But Black has pushed the pawns forward, and pawns do not go back.',
        ru: 'Пешки гонят слона, и он попадает на b3, откуда смотрит на f7, как в итальянской. Но чёрные ради этого двинули пешки, а назад пешки не ходят.',
        kk: 'Сарбаздар қуған піл b3 шаршысына келіп, Итальян партиясындағыдай f7 сарбазына қарайды. Бірақ қаралар сарбаздарын алға жылжытты, ал сарбаз артқа жүрмейді.',
      },
      arrows: [['b3', 'f7']],
      squares: ['a6', 'b5'],
    },
    {
      at: { line: 'main', move: '8. c3' },
      text: {
        en: 'The great plan is a centre with pawns on d4 and e4. The pawn on c3 prepares it, and the bishop gets c2 to hide on.',
        ru: 'Главный замысел — пешки на d4 и e4. Пешка c3 готовит этот центр и освобождает слону убежище на c2.',
        kk: 'Негізгі мақсат — d4 пен e4 шаршыларына сарбаз қою. c3 сарбазы соны дайындап, пілге c2 шаршысын босатады.',
      },
      arrows: [
        ['d2', 'd4'],
        ['c3', 'd4'],
        ['b3', 'c2'],
      ],
    },
  ],
  plans: {
    white: {
      at: { line: 'main', move: '9. h3' },
      text: {
        en: 'Play d4 and keep the pawns side by side as long as you can. The knight from b1 travels by d2 and f1 to g3, towards the black king. Then the bishop on c2 and the knights work together against h7 and f5.',
        ru: 'Сыграйте d4 и держите пешки рядом сколько сможете. Конь с b1 через d2 и f1 едет на g3, к чёрному королю. А слон с c2 вместе с конями будет работать против h7 и f5.',
        kk: 'd4 деп жүріп, сарбаздарды мүмкіндігінше қатар ұстаңыз. b1 шаршысындағы ат d2 мен f1 арқылы g3 шаршысына, қара патшаға қарай барады. Сонда c2 пілі аттармен бірге h7 мен f5 шаршыларына қарсы жұмыс істейді.',
      },
      arrows: [
        ['d2', 'd4'],
        ['b1', 'd2'],
        ['b3', 'c2'],
      ],
    },
    black: {
      at: { line: 'main', move: '9. h3' },
      text: {
        en: 'Black gains room on the queenside: the knight goes to a5 and chases your bishop, then the c-pawn comes to c5 against d4. The other bishop likes b7, where it looks at e4.',
        ru: 'Чёрные занимают место на ферзевом фланге: конь идёт на a5 и гонит вашего слона, а за ним пешка c5 давит на d4. Второму слону нравится b7: оттуда он смотрит на e4.',
        kk: 'Қаралар уәзір қанатынан орын алады: ат a5 шаршысына барып, пілді қуады, сосын c5 сарбазы d4 шаршысын қысады. Екінші пілге b7 шаршысы ұнайды: ол жерден e4 сарбазына қарайды.',
      },
      arrows: [
        ['c6', 'a5'],
        ['c7', 'c5'],
        ['c8', 'b7'],
      ],
    },
  },
  lines: [
    {
      id: 'main',
      kind: 'main',
      title: {
        en: 'The long way round: 3…a6 4. Ba4',
        ru: 'Долгая дорога: 3…a6 4. Сa4',
        kk: 'Ұзақ жол: 3…a6 4. Сa4',
      },
      about: {
        en: 'Black asks your bishop what it wants and then finishes development behind a firm pawn on e5. Nobody loses anything in nine moves. You prepare d4 so well that Black can never quite stop it. The game that follows is long, with every piece on the board.',
        ru: 'Чёрные спрашивают слона, чего он хочет, и развиваются за крепкой пешкой e5. За девять ходов никто ничего не теряет. Вы готовите d4 так основательно, что помешать этому трудно. Дальше — долгая партия, где все фигуры на доске.',
        kk: 'Қаралар пілден не қалайтынын сұрап, мықты e5 сарбазының артында тастарын өрістетеді. Тоғыз жүрісте ешкім ештеңеден айырылмайды. Сіз d4 жүрісін мұқият дайындайсыз, оған кедергі жасау қиын. Әрі қарай — барлық тас тақтада қалған ұзақ партия.',
      },
      moves: [
        {
          san: 'e4',
          lead: {
            en: 'Begin with the pawn that frees the bishop you are going to need on move three.',
            ru: 'Начните с пешки, которая освобождает слона: он понадобится на третьем ходу.',
            kk: 'Үшінші жүрісте керек болатын пілге жол ашатын сарбаздан бастаңыз.',
          },
          text: {
            en: 'The diagonal from f1 to b5 is open: that is the road of your most important piece in this opening. The pawn also takes d5 and f5 away from black pieces.',
            ru: 'Открылась диагональ от f1 до b5 — дорога главной фигуры этого дебюта. А ещё пешка отнимает у чёрных фигур поля d5 и f5.',
            kk: 'f1 шаршысынан b5 шаршысына дейінгі диагональ ашылды: бұл — дебюттің ең маңызды тасының жолы. Сарбаз қара тастардан d5 пен f5 шаршыларын да тартып алады.',
          },
          arrows: [['f1', 'b5']],
          squares: ['d5', 'f5'],
        },
        {
          san: 'e5',
          text: {
            en: 'The pawn the whole opening will be about. Black will spend a good part of the game keeping it where it stands.',
            ru: 'Вокруг этой пешки и будет строиться весь дебют. Чёрные потратят немало ходов, чтобы удержать её на месте.',
            kk: 'Бүкіл дебют осы сарбаздың айналасында өтеді. Қаралар оны орнында ұстап қалу үшін талай жүріс жұмсайды.',
          },
          squares: ['e5'],
        },
        {
          san: 'Nf3',
          lead: {
            en: 'Attack the pawn in the centre at once, and clear a square for castling.',
            ru: 'Сразу нападите на центральную пешку и освободите поле для рокировки.',
            kk: 'Орталықтағы сарбазға бірден шабуыл жасап, рокировкаға орын босатыңыз.',
          },
          text: {
            en: 'The first of two attackers on Black’s centre. The second, the bishop, will not touch e5 itself but the piece that defends it. Start with the bishop instead, and there would be no defender to bother yet.',
            ru: 'Первая из двух фигур, которые займутся центром чёрных. Вторая, слон, нападёт не на саму e5, а на её защитника. Если первым выйдет слон, тревожить будет ещё некого.',
            kk: 'Қаралардың орталығына қарсы екі тастың біріншісі. Екіншісі, яғни піл, e5 сарбазының өзіне емес, қорғаушысына шабуыл жасайды. Піл бірінші шықса, мазалайтын қорғаушы әлі болмас еді.',
          },
          arrows: [['f3', 'e5']],
          squares: ['g1'],
        },
        {
          san: 'Nc6',
          text: {
            en: 'The defender has appeared. It does its work well, and from now on it will be asked about it on every move.',
            ru: 'Вот и защитник. Своё дело он делает хорошо, но теперь его будут беспокоить на каждом ходу.',
            kk: 'Қорғаушы шықты. Өз ісін жақсы атқарады, бірақ енді оны әр жүріс сайын мазалайды.',
          },
          arrows: [['c6', 'e5']],
          squares: ['c6'],
        },
        {
          san: 'Bb5',
          lead: {
            en: 'e5 is defended once. Turn against the defender.',
            ru: 'У e5 один защитник. Займитесь этим защитником.',
            kk: 'e5 сарбазын біреу ғана қорғап тұр. Сол қорғаушыны қолға алыңыз.',
          },
          text: {
            en: 'The Ruy Lopez, or the Spanish Game. The bishop does not have to take on c6; it is enough that it could. On c4 it would look at f7 and leave this knight in peace.',
            ru: 'Испанская партия. Брать на c6 слон не обязан: достаточно того, что он может. На c4 он смотрел бы на f7, а коня оставил бы в покое.',
            kk: 'Испан партиясы. Піл c6 шаршысында алуға міндетті емес: ала алатынының өзі жеткілікті. c4 шаршысында ол f7 сарбазына қарап, бұл атты жайына қалдырар еді.',
          },
          arrows: [['b5', 'c6']],
          squares: ['c6'],
          also: [
            {
              san: 'Bc4',
              text: {
                en: 'The Italian Game: the bishop goes straight for f7. A fine choice, and an easier one; in this opening we work on e5.',
                ru: 'Итальянская партия: слон сразу целит на f7. Прекрасный выбор и попроще, но в этом дебюте мы заняты пешкой e5.',
                kk: 'Итальян партиясы: піл бірден f7 сарбазын көздейді. Тамаша әрі оңайырақ таңдау, бірақ бұл дебютте біз e5 сарбазымен айналысамыз.',
              },
            },
            {
              san: 'd4',
              text: {
                en: 'The Scotch Game opens the centre on the spot. In the Ruy Lopez you prepare the same pawn move for a long time and then play it with more force.',
                ru: 'Шотландская партия вскрывает центр сразу. В испанской этот же ход долго готовят, зато потом он сильнее.',
                kk: 'Шотланд партиясы орталықты бірден ашады. Испан партиясында сол жүрісті ұзақ дайындайды, есесіне кейін ол күштірек болады.',
              },
            },
          ],
        },
        {
          san: 'a6',
          text: {
            en: 'Take or go away, says Black. The threat to e5 is not real yet: if you take twice, the queen comes to d4 and wins the pawn back.',
            ru: 'Берите или уходите, говорят чёрные. Пешку e5 вы пока не выиграете: после двух взятий ферзь выйдет на d4 и всё отыграет.',
            kk: '«Алыңыз немесе кетіңіз», — дейді қаралар. e5 сарбазына әзірге нақты қауіп жоқ: екі рет алсаңыз, уәзір d4 шаршысына шығып, сарбазды қайтарады.',
          },
          arrows: [['a6', 'b5']],
          squares: ['b5'],
        },
        {
          san: 'Ba4',
          lead: {
            en: 'Step back, but do not let the knight on c6 off the hook.',
            ru: 'Отступите, но не отпускайте коня c6.',
            kk: 'Шегініңіз, бірақ c6 шаршысындағы атты босатпаңыз.',
          },
          text: {
            en: 'The bishop still looks at the knight. Black can drive it off once more with b5, but each of these pawn moves loosens the queenside. A retreat to e2 would forget what the bishop came for.',
            ru: 'Слон по-прежнему смотрит на коня. Чёрные могут прогнать его ещё раз ходом b5, но каждый такой ход ослабляет их ферзевый фланг. На e2 слон забыл бы, зачем пришёл.',
            kk: 'Піл атқа бұрынғыдай қарап тұр. Қаралар оны b5 жүрісімен тағы қуа алады, бірақ сарбаздың әр жүрісі уәзір қанатын әлсіретеді. e2 шаршысына шегінсе, піл не үшін шыққанын ұмытар еді.',
          },
          arrows: [
            ['a4', 'c6'],
            ['b7', 'b5'],
          ],
          squares: ['c6'],
          also: [
            {
              san: 'Bxc6',
              text: {
                en: 'The exchange variation, quite sound: Black gets doubled pawns and two bishops. But do not take on e5 next, the queen from d4 wins the pawn back.',
                ru: 'Разменный вариант, вполне надёжный: у чёрных сдвоенные пешки и два слона. Только не берите следом на e5: ферзь с d4 отыграет пешку.',
                kk: 'Айырбас нұсқасы, әбден сенімді: қараларда қосарланған сарбаз бен екі піл болады. Бірақ артынан e5 сарбазын алмаңыз: уәзір d4 шаршысынан оны қайтарады.',
              },
            },
          ],
        },
        {
          san: 'Nf6',
          text: {
            en: 'Black turns the tables and attacks your pawn on e4. Is it really in danger? For one move you may act as if it were not.',
            ru: 'Чёрные сами нападают на вашу пешку e4. В опасности ли она? На один ход можно сделать вид, что нет.',
            kk: 'Енді қаралар өздері e4 сарбазыңызға шабуыл жасады. Ол шынымен қауіпте ме? Бір жүріске ештеңе болмағандай әрекет етуге болады.',
          },
          arrows: [['f6', 'e4']],
          squares: ['e4'],
        },
        {
          san: 'O-O',
          lead: {
            en: 'The pawn on e4 can look after itself for a move. What makes the e-file dangerous for Black?',
            ru: 'Пешка e4 один ход потерпит. Что сделает вертикаль e опасной для чёрных?',
            kk: 'e4 сарбазы бір жүріске шыдайды. e тік жолын қараларға не қауіпті етеді?',
          },
          text: {
            en: 'If the knight takes on e4, the file opens towards a king that is still at home, and your rook comes to e1 with gain of time. So you save a move that would have gone into defence.',
            ru: 'Возьмёт конь на e4 — откроется вертикаль, на которой ещё стоит чёрный король, и ладья придёт на e1 с темпом. Так вы экономите ход, который ушёл бы на защиту.',
            kk: 'Ат e4 сарбазын алса, әлі орнынан кетпеген қара патшаның алдындағы тік жол ашылып, тура e1 шаршысына шабуылмен шығады. Сөйтіп, қорғануға кететін бір жүрісті үнемдейсіз.',
          },
          arrows: [['f1', 'e1']],
          squares: ['e4', 'e8'],
          also: [
            {
              san: 'd3',
              text: {
                en: 'A quiet and good move that protects the pawn at once. The king goes first in this line because the pawn does not need help yet.',
                ru: 'Тихий хороший ход, который сразу защищает пешку. В этом варианте первым идёт король: пешке помощь пока не нужна.',
                kk: 'Сарбазды бірден қорғайтын тыныш, жақсы жүріс. Бұл нұсқада алдымен патша жүреді: сарбазға әзірге көмек керек емес.',
              },
            },
            {
              san: 'Nc3',
              text: {
                en: 'It protects e4 and brings a piece out. The drawback shows later: the knight stands on the square your c-pawn needs to prepare d4.',
                ru: 'И пешка защищена, и фигура вышла. Минус виден позже: конь занял поле, которое нужно пешке c для подготовки d4.',
                kk: 'e4 сарбазы да қорғалды, тас та шықты. Кемшілігі кейін көрінеді: ат d4 жүрісін дайындауға керек шаршыны c сарбазынан алып қойды.',
              },
            },
          ],
        },
        {
          san: 'Be7',
          text: {
            en: 'Black covers the king on the e-file beforehand. Now the capture on e4 is really possible, so your pawn asks for help.',
            ru: 'Чёрные заранее прикрыли короля на вертикали e. Теперь взятие на e4 и вправду возможно, и пешке нужна помощь.',
            kk: 'Қаралар e тік жолындағы патшасын алдын ала жапты. Енді e4 сарбазын шынымен ала алады, сондықтан оған көмек керек.',
          },
          arrows: [['f6', 'e4']],
          squares: ['e7', 'e4'],
        },
        {
          san: 'Re1',
          lead: {
            en: 'Now protect e4, with the piece that is waiting for work since you castled.',
            ru: 'Теперь защитите e4 — фигурой, которая после рокировки ждёт работы.',
            kk: 'Енді e4 сарбазын рокировкадан бері жұмыссыз тұрған таспен қорғаңыз.',
          },
          text: {
            en: 'The rook protects the pawn and keeps d2 and d3 free for the d-pawn. At last the threat is there: take on c6, then on e5, and no queen on d4 will help, because e4 is safe.',
            ru: 'Ладья защитила пешку, а пешка d сохранила оба хода. И вот угроза настоящая: взять на c6, потом на e5, и ферзь с d4 уже не поможет — e4 под защитой.',
            kk: 'Тура сарбазды қорғады, d сарбазының жолы да бос қалды. Енді қауіп нақты: алдымен c6, содан кейін e5 шаршысында алу. d4 шаршысындағы уәзір де көмектеспейді, өйткені e4 қорғалған.',
          },
          arrows: [
            ['e1', 'e4'],
            ['a4', 'c6'],
            ['f3', 'e5'],
          ],
          squares: ['e4'],
          also: [
            {
              san: 'd3',
              text: {
                en: 'Modern and good: a pawn protects e4 and the rook keeps its choice. The rook move leaves the d-pawn free to go two squares later.',
                ru: 'Современно и хорошо: e4 защищает пешка, а ладья ещё не решила, где стоять. Ход ладьёй оставляет пешке d прыжок на два поля.',
                kk: 'Қазіргі заманда жиі ойналатын жақсы жүріс: e4 сарбазын сарбаз қорғайды. Ал турамен жүрсеңіз, d сарбазы кейін бірден екі шаршыға жүре алады.',
              },
            },
          ],
        },
        {
          san: 'b5',
          text: {
            en: 'Black has felt the threat and drives the bishop from the knight for good. In return the pawn on b5 becomes something you can attack with a4.',
            ru: 'Чёрные почувствовали угрозу и окончательно отогнали слона от коня. Зато пешка b5 теперь мишень для хода a4.',
            kk: 'Қаралар қауіпті сезіп, пілді аттан біржола қуды. Есесіне b5 сарбазы енді a4 жүрісіне нысана болды.',
          },
          arrows: [['b5', 'a4']],
          squares: ['b5'],
        },
        {
          san: 'Bb3',
          lead: {
            en: 'There is only one square for the bishop, and it is not a bad one.',
            ru: 'Поле для слона осталось одно, и вовсе не плохое.',
            kk: 'Пілге жалғыз шаршы қалды, ол да жаман емес.',
          },
          text: {
            en: 'The bishop is on a new diagonal and sees f7. It has made three moves, but so have Black’s a- and b-pawns taken two, and those cannot be taken back.',
            ru: 'Слон на новой диагонали и видит f7. Он сходил трижды, но и чёрные потратили два хода пешками, а такие ходы назад не берут.',
            kk: 'Піл жаңа диагональдан f7 сарбазын көреді. Ол үш рет жүрді, бірақ қаралар да сарбаздарына екі жүріс жұмсады, ал ондай жүріс қайтарылмайды.',
          },
          arrows: [['b3', 'f7']],
          squares: ['f7'],
        },
        {
          san: 'd6',
          text: {
            en: 'e5 is firm now, and the knight on c6 is free of its duty. It may go to a5 next and hunt your bishop.',
            ru: 'Теперь e5 стоит прочно, и конь c6 свободен от службы. Он может пойти на a5 и поохотиться на слона.',
            kk: 'Енді e5 сарбазы берік, c6 шаршысындағы ат қызметтен босады. Ол a5 шаршысына барып, піліңізді аулай алады.',
          },
          arrows: [
            ['d6', 'e5'],
            ['c6', 'a5'],
            ['a5', 'b3'],
          ],
        },
        {
          san: 'c3',
          lead: {
            en: 'One modest pawn move saves the bishop from the knight and prepares your centre.',
            ru: 'Один скромный ход пешкой спасает слона от коня и готовит ваш центр.',
            kk: 'Сарбаздың бір қарапайым жүрісі пілді аттан құтқарып, орталығыңызды дайындайды.',
          },
          text: {
            en: 'If the knight comes to a5, the bishop drops back to c2 and stays on the board. And d4 will now be supported by a pawn. Without this move you could never keep two pawns in the centre.',
            ru: 'Придёт конь на a5 — слон отойдёт на c2 и останется на доске. А ход d4 теперь поддержит пешка. Без этой подготовки двух пешек в центре вам не удержать.',
            kk: 'Ат a5 шаршысына келсе, піл c2 шаршысына шегініп, ойында қалады. Ал d4 жүрісін енді сарбаз қолдайды. Бұл дайындықсыз орталықта екі сарбазды ұстап тұру мүмкін емес.',
          },
          arrows: [
            ['b3', 'c2'],
            ['c3', 'd4'],
          ],
          squares: ['c2', 'd4'],
          also: [
            {
              san: 'a4',
              text: {
                en: 'b5 is attacked and the rook on a1 wakes up. In this line the bishop’s way out comes first.',
                ru: 'b5 под боем, ладья a1 проснулась. В этом варианте сначала заботятся о дороге для слона.',
                kk: 'b5 сарбазы шабуыл астында, a1 турасы оянды. Бұл нұсқада алдымен пілдің шегінетін жолын ашады.',
              },
            },
          ],
          wrong: [
            {
              san: 'd4',
              text: {
                en: 'Too soon: knight and pawns are exchanged on d4, and if your queen takes there, c5 and then c4 shut the bishop in on b3. It is lost.',
                ru: 'Рано: на d4 всё разменяется, и если возьмёт ферзь, ходы c5 и c4 запрут слона на b3. Это верная потеря.',
                kk: 'Ерте: d4 шаршысында айырбас болады, уәзірмен алсаңыз, c5, содан кейін c4 жүрістері b3 шаршысындағы пілді қамап тастайды. Одан айырыласыз.',
              },
            },
            {
              san: 'h3',
              text: {
                en: 'The right move one step too early: the knight goes to a5, and the bishop, which has no way to c2 yet, is exchanged.',
                ru: 'Верный ход, но на шаг раньше: конь идёт на a5, а у слона ещё нет дороги на c2, и его разменяют.',
                kk: 'Дұрыс жүріс, бірақ бір қадам ерте: ат a5 шаршысына барады, ал пілдің c2 шаршысына жолы әлі жоқ, сондықтан ол айырбасталады.',
              },
            },
          ],
        },
        {
          san: 'O-O',
          text: {
            en: 'Black is developed as well. If you play d4 now, the bishop comes to g4 and pins the knight that holds this very square.',
            ru: 'Чёрные тоже развились. Сыграете сейчас d4 — слон выйдет на g4 и свяжет коня, который это поле и держит.',
            kk: 'Қаралар да тастарын шығарып болды. Қазір d4 деп жүрсеңіз, піл g4 шаршысына шығып, дәл сол шаршыны ұстап тұрған атты байлайды.',
          },
          arrows: [
            ['c8', 'g4'],
            ['g4', 'f3'],
          ],
          squares: ['g4'],
        },
        {
          san: 'h3',
          lead: {
            en: 'Before the great pawn move, make sure nobody can pin your knight.',
            ru: 'Перед главным ходом пешкой позаботьтесь, чтобы вашего коня никто не связал.',
            kk: 'Сарбаздың басты жүрісінің алдында атыңызды ешкім байлай алмайтынына көз жеткізіңіз.',
          },
          text: {
            en: 'g4 is closed, and d4 comes next with everything behind it. It costs a move, but Black has no way to use that move for d5 without losing time as well.',
            ru: 'Поле g4 закрыто, следующим будет d4, и поддержано оно всем, чем можно. На это ушёл ход, но и чёрным за это время нечем вас потревожить.',
            kk: 'g4 шаршысы жабылды, келесі жүріс — d4, оны бәрі қолдап тұр. Бұған бір жүріс кетті, бірақ қаралар да осы уақытта сізді мазалай алмайды.',
          },
          arrows: [
            ['h3', 'g4'],
            ['d2', 'd4'],
          ],
          squares: ['g4'],
          also: [
            {
              san: 'd4',
              text: {
                en: 'Possible at once, and played by many. You have to know what to do when the bishop pins your knight from g4; without the pin life is easier.',
                ru: 'Можно и сразу, так многие играют. Но надо знать, что делать, когда слон свяжет коня с g4, а без связки жить проще.',
                kk: 'Бірден де болады, көп адам солай ойнайды. Бірақ піл g4 шаршысынан атты байлағанда не істеу керегін білу керек, ал байламсыз ойын жеңілірек.',
              },
            },
          ],
        },
      ],
      end: {
        text: {
          en: 'Level, and rich in play. Go d4 at the next chance and support it. If the knight attacks your bishop from a5, answer Bc2. Then comes the long march of the knight: d2, f1, g3. Exchange pawns in the centre only when it gives you something; two pawns side by side are your pride.',
          ru: 'Игра равная и богатая. При первом случае играйте d4 и поддерживайте эту пешку. Нападёт конь с a5 — отходите слоном на c2. Потом долгий марш коня: d2, f1, g3. Не спешите менять пешки в центре: две пешки рядом — ваша гордость.',
          kk: 'Ойын тең әрі мазмұнды. Алғашқы мүмкіндікте d4 деп жүріп, ол сарбазды қолдаңыз. Ат a5 шаршысынан шабуылдаса, пілді c2 шаршысына шегіндіріңіз. Содан кейін аттың ұзақ жолы: d2, f1, g3. Орталықтағы сарбаздарды айырбастауға асықпаңыз: қатар тұрған екі сарбаз — сіздің күшіңіз.',
        },
        arrows: [
          ['d2', 'd4'],
          ['b3', 'c2'],
          ['b1', 'd2'],
        ],
      },
    },
    {
      id: 'open-file',
      kind: 'line',
      title: {
        en: 'Black takes on e4: 3…Nf6',
        ru: 'Чёрные берут на e4: 3…Кf6',
        kk: 'Қаралар e4 сарбазын алады: 3…Кf6',
      },
      about: {
        en: 'Black skips a6 and attacks e4 at once. You castle and let the pawn go. The rook on the e-file wins it back, and the queens stay on in a calm position where you develop more easily. Not much, but without risk.',
        ru: 'Чёрные обходятся без a6 и сразу нападают на e4. Вы рокируетесь и отдаёте пешку. Ладья по вертикали e её вернёт, и получится спокойная позиция, где вам развиваться легче. Немного, зато без риска.',
        kk: 'Қаралар a6 жүрісінсіз бірден e4 сарбазына шабуыл жасайды. Сіз рокировка жасап, сарбазды бересіз. Тура оны e тік жолымен қайтарады да, сізге тас шығару оңайырақ тыныш позиция болады. Көп емес, есесіне тәуекел жоқ.',
      },
      from: { line: 'main', move: '3. Bb5' },
      moves: [
        {
          san: 'Nf6',
          text: {
            en: 'A counter-attack instead of a question to the bishop. Black has seen that you do not threaten e5 seriously yet.',
            ru: 'Встречное нападение вместо вопроса слону. Чёрные видят, что всерьёз e5 вы пока не угрожаете.',
            kk: 'Пілге сұрақ қоюдың орнына қарсы шабуыл. Қаралар e5 сарбазына әзірге нақты қауіп жоғын көріп тұр.',
          },
          arrows: [['f6', 'e4']],
          squares: ['e4'],
        },
        {
          san: 'O-O',
          lead: {
            en: 'A pawn is attacked, but a king in the middle is worth more than a pawn. Get yours out of there.',
            ru: 'Пешка под боем, но на открытой вертикали король дороже пешки. Уведите своего.',
            kk: 'Сарбаз шабуыл астында, бірақ ашық тік жолда патша сарбаздан қымбат. Өз патшаңызды алып кетіңіз.',
          },
          text: {
            en: 'You invite Black to take on e4. The file would open with your rook one step away and the black king still on it. Defend the pawn with the d-pawn, and there would be no invitation and no trap.',
            ru: 'Вы приглашаете взять на e4. Вертикаль откроется, ладья в одном шаге, а чёрный король ещё там. Защитите пешку ходом d3 — тоже надёжно, но ничем чёрным не грозит.',
            kk: 'e4 сарбазын алуға шақырасыз. Тік жол ашылады, тураға бір-ақ қадам қалды, ал қара патша әлі сонда. Сарбазды d3 жүрісімен қорғасаңыз да сенімді, бірақ қараларға ешқандай қауіп болмайды.',
          },
          arrows: [
            ['f1', 'e1'],
            ['e1', 'e8'],
          ],
          squares: ['e4'],
          also: [
            {
              san: 'd3',
              text: {
                en: 'Reliable and popular today. The game becomes slow and all the pieces stay; here you choose the open file.',
                ru: 'Надёжно и сейчас очень популярно. Игра будет медленной, все фигуры на доске, а здесь вы выбираете открытую вертикаль.',
                kk: 'Сенімді, қазір өте танымал. Ойын баяу болады, барлық тас тақтада қалады, ал мұнда сіз ашық тік жолды таңдайсыз.',
              },
            },
            {
              san: 'Nc3',
              text: {
                en: 'A good developing move that protects e4. It becomes the Four Knights Game, with pieces facing each other in pairs.',
                ru: 'Хороший развивающий ход, заодно защищает e4. Получится дебют четырёх коней, где всё стоит друг против друга.',
                kk: 'Тас шығаратын әрі e4 сарбазын қорғайтын жақсы жүріс. Төрт ат дебюті шығады, онда тастар бір-біріне қарама-қарсы тұрады.',
              },
            },
          ],
        },
        {
          san: 'Nxe4',
          text: {
            en: 'Black accepts. It is no mistake if one knows the way back, but the knight is now on an open file with the king right behind it.',
            ru: 'Чёрные соглашаются. Это не ошибка, если знать, как вернуться, но конь теперь на открытой вертикали, а за ним сразу король.',
            kk: 'Қаралар келісті. Қайту жолын білсе, бұл — қате емес, бірақ ат енді ашық тік жолда, ал артында бірден патша тұр.',
          },
          arrows: [['e4', 'e8']],
          squares: ['e4', 'e8'],
        },
        {
          san: 'Re1',
          lead: {
            en: 'Use the file that has just been opened for you.',
            ru: 'Воспользуйтесь вертикалью, которую вам только что открыли.',
            kk: 'Сізге жаңа ғана ашып берген тік жолды пайдаланыңыз.',
          },
          text: {
            en: 'The rook hits the knight, and behind it e5 and the king. The knight has to choose a square, and only one is really good. Take on c6 first, and you give up your best bishop for nothing.',
            ru: 'Ладья бьёт на коня, а за ним e5 и король. Коню надо выбирать поле, и хорошее из них только одно. А взять сначала на c6 значило бы даром отдать лучшего слона.',
            kk: 'Тура атқа шабуыл жасады, ал артында e5 сарбазы мен патша тұр. Ат шаршы таңдауы керек, шын мәнінде жақсысы біреу-ақ. Алдымен c6 шаршысында алсаңыз, ең жақсы піліңізді тегін берер едіңіз.',
          },
          arrows: [['e1', 'e4']],
          squares: ['e5', 'e8'],
          also: [
            {
              san: 'd4',
              text: {
                en: 'The old main move: it opens the centre and leads to an exchange of queens and an endgame that needs patience. The rook is simpler.',
                ru: 'Старый главный ход: центр вскрывается, ферзи обычно размениваются, и нужен терпеливый эндшпиль. С ладьёй всё проще.',
                kk: 'Бұрынғы негізгі жүріс: орталық ашылып, уәзірлер көбіне айырбасталады да, шыдамды қажет ететін эндшпиль болады. Турамен жүрген оңайырақ.',
              },
            },
          ],
          wrong: [
            {
              san: 'Bxc6',
              text: {
                en: 'You hand over the bishop, and the d-pawn takes back and opens Black’s own bishop. Then the rook wins the pawn, but Black has the two bishops and no worries.',
                ru: 'Слон отдан, а пешка d берёт и открывает чёрным их слона. Пешку ладья отыграет, но у чёрных два слона и никаких забот.',
                kk: 'Піл берілді, ал d сарбазы қайтарып алып, қаралардың өз піліне жол ашады. Тура сарбазды қайтарады, бірақ қараларда екі піл бар, уайым жоқ.',
              },
            },
          ],
        },
        {
          san: 'Nd6',
          text: {
            en: 'The right square: the knight attacks your bishop on b5. It looks odd in front of its own pawn, and the bishop on c8 will have to wait for it to move.',
            ru: 'Верное поле: конь сам напал на слона b5. Правда, он загородил собственную пешку d, и слону c8 придётся ждать.',
            kk: 'Дұрыс шаршы: ат b5 піліне өзі шабуыл жасады. Рас, ол өз d сарбазының жолын жапты, сондықтан c8 пілі күтуі керек.',
          },
          arrows: [['d6', 'b5']],
          squares: ['b5', 'd7'],
        },
        {
          san: 'Nxe5',
          lead: {
            en: 'Your bishop is attacked, but the e-file is stronger than that. Take back what is yours.',
            ru: 'Слон под боем, но вертикаль e важнее. Верните своё.',
            kk: 'Піл шабуыл астында, бірақ e тік жолы одан маңызды. Өзіңіздікін қайтарыңыз.',
          },
          text: {
            en: 'The pawn is back. If Black greedily takes your bishop, your knight takes on c6 with check from the rook and then the queen falls. So Black must cover the king first.',
            ru: 'Пешка возвращена. Если чёрные польстятся на слона, конь возьмёт на c6 со вскрытым шахом, и следом пропадёт ферзь. Поэтому сначала им надо прикрыть короля.',
            kk: 'Сарбаз қайтарылды. Қаралар пілге қызықса, атыңыз c6 шаршысында ашық шахпен алады да, артынан уәзір де кетеді. Сондықтан олар алдымен патшасын жабуы керек.',
          },
          arrows: [
            ['e5', 'c6'],
            ['e1', 'e8'],
            ['c6', 'd8'],
          ],
          squares: ['d8', 'e8'],
          also: [
            {
              san: 'Bf1',
              text: {
                en: 'The bishop steps back to safety and the pawn on e5 cannot run away. You take it a move later.',
                ru: 'Слон отходит в безопасное место, а пешка e5 никуда не убежит. Вы заберёте её ходом позже.',
                kk: 'Бұл да дәл сондай жақсы: піл қауіпсіз жерге шегінеді, ал e5 сарбазы ешқайда қашпайды. Оны бір жүріс кейін аласыз.',
              },
            },
          ],
        },
        {
          san: 'Be7',
          text: {
            en: 'The bishop stops the discovered check, and now both your bishop on b5 and your knight on e5 are attacked.',
            ru: 'Слон закрыл вертикаль, вскрытого шаха больше нет. Зато под боем теперь и слон b5, и конь e5.',
            kk: 'Піл тік жолды жапты, ашық шах енді жоқ. Есесіне b5 пілі де, e5 шаршысындағы ат та шабуыл астында.',
          },
          arrows: [
            ['d6', 'b5'],
            ['c6', 'e5'],
          ],
          squares: ['e7'],
        },
        {
          san: 'Bf1',
          lead: {
            en: 'Two pieces are attacked. One is protected by the rook. And the other?',
            ru: 'Под боем две фигуры. Одну защищает ладья. А другую?',
            kk: 'Екі тас шабуыл астында. Бірін тура қорғап тұр. Ал екіншісін ше?',
          },
          text: {
            en: 'Home again, and that is no shame: on f1 nobody can chase the bishop, and it guards your king. If you exchanged it for the knight on c6, the black queenside would open its lines.',
            ru: 'Снова дома, и стыдиться нечего: на f1 слона никто не достанет, и он сторожит короля. А размен на c6 только открыл бы линии чёрным.',
            kk: 'Қайтадан үйінде, мұның ұяты жоқ: f1 шаршысында пілге ешкім жете алмайды, әрі ол патшаңызды күзетеді. c6 шаршысындағы айырбас қараларға жол ашып берер еді.',
          },
          arrows: [['f1', 'g2']],
          squares: ['f1', 'e5'],
          also: [
            {
              san: 'Nxc6',
              text: {
                en: 'After the pawn takes back, the bishop goes home. Black’s pawns get in the way of each other, but the pieces come out faster.',
                ru: 'Пешка возьмёт, и слон уйдёт домой. Пешки у чёрных сдвоятся, зато фигуры выйдут быстрее.',
                kk: 'Сарбаз қайтарып алған соң піл үйіне кетеді. Қаралардың сарбаздары қосарланады, бірақ тастары тезірек шығады.',
              },
            },
          ],
        },
        {
          san: 'Nxe5',
          text: {
            en: 'Black exchanges the knight in the centre. Fewer pieces make the defence easier, and Black is a little cramped behind the knight on d6.',
            ru: 'Чёрные меняют коня в центре. Чем меньше фигур, тем легче защита, а им за конём d6 немного тесно.',
            kk: 'Қаралар орталықтағы атты айырбастады. Тас азайса, қорғаныс жеңілдейді, ал d6 шаршысындағы аттың артында оларға орын тар.',
          },
          squares: ['e5', 'd6'],
        },
        {
          san: 'Rxe5',
          lead: {
            en: 'Take back with the piece that has been looking there all the time.',
            ru: 'Возьмите фигурой, которая всё время туда смотрела.',
            kk: 'Ол жаққа үнемі қарап тұрған таспен алыңыз.',
          },
          text: {
            en: 'A rook in the middle of the board looks brave, but no black piece can attack it soon except the bishop from f6. Then it goes back to e1 and has lost nothing.',
            ru: 'Ладья посреди доски выглядит отважно, но напасть на неё скоро сможет только слон с f6. Тогда она вернётся на e1 и ничего не потеряет.',
            kk: 'Тақтаның ортасындағы тура батыл көрінеді, бірақ оған жақында тек f6 шаршысынан піл шабуылдай алады. Сонда ол e1 шаршысына қайтады, ештеңе жоғалтпайды.',
          },
          arrows: [
            ['e7', 'f6'],
            ['f6', 'e5'],
            ['e5', 'e1'],
          ],
        },
        {
          san: 'O-O',
          text: {
            en: 'The king leaves the open file at last. Black’s only trouble is the pawn on d7: while the knight stands before it, the bishop on c8 cannot come out.',
            ru: 'Король наконец ушёл с открытой вертикали. Забота у чёрных одна — пешка d7: пока перед ней конь, слону c8 не выйти.',
            kk: 'Патша ақыры ашық тік жолдан кетті. Қаралардың бір ғана уайымы бар — d7 сарбазы: алдында ат тұрғанда c8 пілі шыға алмайды.',
          },
          squares: ['d7', 'c8'],
        },
        {
          san: 'd4',
          lead: {
            en: 'Black is cramped. Take space in the centre and let your last bishop out.',
            ru: 'Чёрным тесно. Займите место в центре и выпустите последнего слона.',
            kk: 'Қараларға орын тар. Орталықтан орын алып, соңғы піліңізге жол ашыңыз.',
          },
          text: {
            en: 'The only pawn in the centre is yours. It keeps the knight on d6 from e5 and c5, and the bishop on c1 has a free road to f4. Black still needs three moves to bring out the queenside.',
            ru: 'Единственная пешка в центре — ваша. Она не пускает чёрных на c5 и e5, а слону c1 открыта дорога на f4. Чтобы вывести ферзевый фланг, чёрным нужно ещё хода три.',
            kk: 'Орталықтағы жалғыз сарбаз — сіздікі. Ол қараларды c5 пен e5 шаршыларына жібермейді, ал c1 піліне f4 шаршысына жол ашық. Уәзір қанатын шығару үшін қараларға тағы үш жүрістей керек.',
          },
          arrows: [
            ['d4', 'c5'],
            ['c1', 'f4'],
          ],
          squares: ['c5', 'e5'],
          also: [
            {
              san: 'Nc3',
              text: {
                en: 'A good move that heads for d5. Put the pawn on d4 soon after it, or Black will take the centre with d5.',
                ru: 'Хороший ход, конь метит на d5. Только не тяните потом с пешкой d4, иначе центр займут чёрные.',
                kk: 'Жақсы жүріс, ат d5 шаршысын көздейді. Бірақ кейін d4 сарбазын кешіктірмеңіз, әйтпесе орталықты қаралар алады.',
              },
            },
          ],
        },
      ],
      end: {
        text: {
          en: 'Material is level, and you are a little freer. When the bishop attacks your rook from f6, go back to e1. Then bring out the knight to c3 and the bishop to f4, and look at c7. Black will exchange rooks on the e-file: that is no reason to be afraid, only keep your pieces active.',
          ru: 'Материал равен, а вам чуть свободнее. Нападёт слон с f6 — отходите ладьёй на e1. Потом конь на c3, слон на f4 с прицелом на c7. Чёрные станут менять ладьи по вертикали e: бояться нечего, только держите фигуры на активных полях.',
          kk: 'Материал тең, ал сізге орын сәл кеңірек. Піл f6 шаршысынан шабуылдаса, тураны e1 шаршысына қайтарыңыз. Содан кейін ат c3 шаршысына, піл c7 сарбазын көздеп f4 шаршысына шығады. Қаралар e тік жолында тураларды айырбастайды: қорықпаңыз, тек тастарыңыз белсенді тұрсын.',
        },
        arrows: [
          ['e5', 'e1'],
          ['b1', 'c3'],
          ['c1', 'f4'],
        ],
      },
    },
    {
      id: 'discovered-check',
      kind: 'trap',
      title: {
        en: 'The knight goes home: 5…Nf6',
        ru: 'Конь уходит домой: 5…Кf6',
        kk: 'Ат үйіне қайтады: 5…Кf6',
      },
      about: {
        en: 'Attacked by your rook on e1, the black knight simply goes back where it came from. That is not lost yet. But the king is still on the open file, and one careless pawn move then costs the queen.',
        ru: 'Под ударом ладьи e1 чёрный конь просто возвращается туда, откуда пришёл. Это ещё не проигрыш. Но король всё ещё на открытой вертикали, и один беспечный ход пешкой стоит ферзя.',
        kk: 'e1 турасының шабуылынан қара ат келген жеріне қайта салады. Бұл әлі жеңіліс емес. Бірақ патша ашық тік жолда қалды, сарбаздың бір абайсыз жүрісі уәзірге түседі.',
      },
      from: { line: 'open-file', move: '5. Re1' },
      moves: [
        {
          san: 'Nf6',
          text: {
            en: 'Natural, and passive: the knight no longer attacks your bishop, as it would from d6. You get a free move on the open file.',
            ru: 'Естественно, но пассивно: с d6 конь напал бы на вашего слона, а отсюда ни на кого. Вам дарят ход на открытой вертикали.',
            kk: 'Табиғи, бірақ белсенді емес: d6 шаршысынан ат піліңізге шабуылдар еді, ал бұл жерден ешкімге шабуылдамайды. Ашық тік жолда сізге бір жүріс сыйлады.',
          },
          arrows: [['e1', 'e5']],
          squares: ['e5', 'e8'],
        },
        {
          san: 'Nxe5',
          lead: {
            en: 'The guard on c6 is bothered by your bishop, and the rook looks down the file. What may you take?',
            ru: 'Защитник на c6 под присмотром слона, ладья смотрит вдоль вертикали. Что можно взять?',
            kk: 'c6 шаршысындағы қорғаушыны піл бақылап тұр, тура тік жол бойымен қарап тұр. Нені алуға болады?',
          },
          text: {
            en: 'The pawn is back, and your knight hides a rook behind it. Wherever it jumps next, the black king is in check. That is the whole secret of this position.',
            ru: 'Пешка отыграна, а за конём прячется ладья. Куда бы он теперь ни прыгнул, чёрный король окажется под шахом. В этом весь секрет позиции.',
            kk: 'Сарбаз қайтарылды, ал аттың артында тура жасырынып тұр. Ат енді қайда секірсе де, қара патша шах астында қалады. Позицияның бүкіл сыры осында.',
          },
          arrows: [
            ['e1', 'e8'],
            ['e5', 'c6'],
          ],
          squares: ['e8'],
          also: [
            {
              san: 'd4',
              text: {
                en: 'A good move that opens still more lines. Taking the pawn at once is simpler, and the threat is bigger.',
                ru: 'Хороший ход, он открывает ещё больше линий. Но взять пешку сразу проще, и угроза больше.',
                kk: 'Жолдарды одан да көп ашатын жақсы жүріс. Бірақ сарбазды бірден алған оңайырақ, қауіп те зорырақ.',
              },
            },
          ],
          wrong: [
            {
              san: 'd3',
              text: {
                en: 'Nothing is lost, but Black covers the king with the bishop on e7 and keeps the pawn protected. The moment has passed.',
                ru: 'Ничего не потеряно, но чёрные прикроют короля слоном с e7, и пешку уже так просто не взять. Момент упущен.',
                kk: 'Ештеңе жоғалған жоқ, бірақ қаралар патшасын e7 шаршысындағы пілмен жауып, сарбазын да сақтайды. Сәт өтіп кетті.',
              },
            },
          ],
        },
        {
          san: 'd6',
          mistake: true,
          text: {
            en: 'Black attacks your knight and thinks it has to run. The mistake is terrible: this knight wants to move, because every move of it uncovers the rook.',
            ru: 'Чёрные напали на коня и думают, что ему придётся бежать. Это страшная ошибка: конь только и мечтает уйти, ведь любой его ход открывает ладью.',
            kk: 'Қаралар атқа шабуыл жасап, ол қашады деп ойлайды. Бұл — өте ауыр қате: аттың өзі де кеткісі келіп тұр, өйткені оның әр жүрісі тураның жолын ашады.',
          },
          arrows: [
            ['d6', 'e5'],
            ['e1', 'e8'],
          ],
          squares: ['e8', 'd8'],
        },
        {
          san: 'Nxc6+',
          lead: {
            en: 'Your knight may go anywhere with check. Where does it do the most damage?',
            ru: 'Конь может уйти куда угодно, и это будет шах. Где от него больше всего вреда?',
            kk: 'Ат қайда барса да, шах болады. Қай жерде ол ең көп зиян келтіреді?',
          },
          text: {
            en: 'A discovered check from the rook, and the knight has taken a piece and attacks the queen. Black can only deal with the check. Move the knight back to safety instead, and you would have won nothing at all.',
            ru: 'Вскрытый шах ладьёй, а конь тем временем взял фигуру и напал на ферзя. Отвечать чёрные могут только на шах. Если бы вы просто увели коня в безопасное место, не выиграли бы ничего.',
            kk: 'Тура ашық шах берді, ал ат бір тасты алып, уәзірге шабуыл жасады. Қаралар тек шахқа жауап бере алады. Атты жай ғана қауіпсіз жерге апарсаңыз, ештеңе ұтпас едіңіз.',
          },
          arrows: [
            ['e1', 'e8'],
            ['c6', 'd8'],
          ],
          squares: ['d8', 'e8'],
          wrong: [
            {
              san: 'Bxc6+',
              text: {
                en: 'This wins as well, for the knight takes on c6 after the pawn. But it gives Black a choice. With the knight at once, the queen is lost by force.',
                ru: 'Так тоже выигрывают: после взятия пешкой на c6 побьёт конь. Но у чёрных появляется выбор, а если бить сразу конём, ферзь пропадает без вариантов.',
                kk: 'Бұлай да ұтасыз: сарбаз алған соң c6 шаршысында ат алады. Бірақ қараларға таңдау қалады, ал бірден атпен алсаңыз, уәзір сөзсіз кетеді.',
              },
            },
            {
              san: 'Nc4+',
              text: {
                en: 'Check it is, but the knight attacks nothing on c4. Black covers with the bishop on e7 and goes on as if nothing had happened.',
                ru: 'Шах-то есть, но с c4 конь ни на кого не нападает. Чёрные закроются слоном с e7 и продолжат как ни в чём не бывало.',
                kk: 'Шах бар, бірақ c4 шаршысынан ат ешкімге шабуылдамайды. Қаралар e7 шаршысына пілін қойып, ештеңе болмағандай жалғастырады.',
              },
            },
          ],
        },
        {
          san: 'Be6',
          text: {
            en: 'The bishop covers the file. It could have been any other piece: the queen on d8 cannot be saved, and if she covers on e7 herself, your knight takes her there.',
            ru: 'Слон закрыл вертикаль. Закрываться можно было чем угодно: ферзя d8 не спасти, а если он сам встанет на e7, его заберёт конь.',
            kk: 'Піл тік жолды жапты. Қай таспен жапса да бәрібір: d8 уәзірін құтқару мүмкін емес, ал өзі e7 шаршысына тұрса, оны ат алады.',
          },
          arrows: [['e6', 'e8']],
          squares: ['d8'],
        },
        {
          san: 'Nxd8+',
          lead: {
            en: 'Take the biggest prize on the board. It is even check again.',
            ru: 'Заберите самое дорогое, что есть на доске. И это снова шах.',
            kk: 'Тақтадағы ең қымбат олжаны алыңыз. Бұл тағы да шах болады.',
          },
          text: {
            en: 'With the knight gone from c6, your bishop on b5 looks at the king: check once more. A queen and a knight for one pawn and soon a knight. This game is won if you play on with care.',
            ru: 'Конь ушёл с c6, и слон b5 смотрит прямо на короля: снова шах. Выиграны ферзь и конь, вы отдадите за них только коня. Партия выиграна, остаётся играть внимательно.',
            kk: 'Ат c6 шаршысынан кеткенде b5 пілі патшаға бетпе-бет қарап қалды: тағы да шах. Уәзір мен атты ұтып, орнына тек атыңызды бересіз. Жеңіс жақын, енді мұқият ойнаңыз.',
          },
          arrows: [['b5', 'e8']],
          squares: ['d8', 'e8'],
        },
        {
          san: 'Kxd8',
          text: {
            en: 'The king takes the knight and will never castle. Black has two rooks, two bishops and a knight against your whole army.',
            ru: 'Король забрал коня и уже никогда не рокируется. У чёрных ладьи, слоны и один конь против всей вашей армии.',
            kk: 'Патша атты алды, енді ол ешқашан рокировка жасай алмайды. Қараларда екі тура, екі піл және бір ат бар, сізде бәрі дерлік орнында.',
          },
          squares: ['d8'],
        },
        {
          san: 'd4',
          lead: {
            en: 'You are a queen up. Do not hunt for more: bring the rest of your army.',
            ru: 'У вас лишний ферзь. Больше не охотьтесь: подводите остальную армию.',
            kk: 'Сізде бір уәзір артық. Енді олжа қумаңыз: қалған тастарыңызды шығарыңыз.',
          },
          text: {
            en: 'The pawn opens the bishop on c1 and takes c5 and e5 from Black. Won games are lost by queens that go on raids alone; let everybody come out first, then attack together.',
            ru: 'Пешка открывает слона c1 и отнимает у чёрных c5 и e5. Выигранные партии губит ферзь, который воюет в одиночку. Выведите всех и атакуйте вместе.',
            kk: 'Сарбаз c1 піліне жол ашып, қаралардан c5 пен e5 шаршыларын тартып алады. Жеңіске жақын партияны жалғыз жорыққа шыққан уәзір құртады. Алдымен бәрін шығарып, содан кейін бірге шабуылдаңыз.',
          },
          arrows: [
            ['c1', 'g5'],
            ['d4', 'e5'],
          ],
          squares: ['c5', 'e5'],
          also: [
            {
              san: 'd3',
              text: {
                en: 'Quiet and quite enough: the bishop on c1 is free. The two-square step takes more room and gives Black less air.',
                ru: 'Спокойно, и этого вполне хватает: слон c1 свободен. Ход на два поля отнимает у чёрных ещё и место.',
                kk: 'Тыныш жүріс, бұл да әбден жеткілікті: c1 пілі босады. Екі шаршыға жүрсеңіз, қараларға орын да азаяды.',
              },
            },
          ],
        },
      ],
      end: {
        text: {
          en: 'You have an extra queen. Bring out the knight to c3 and the bishop to g5, where it pins the knight on f6, and exchange pieces whenever Black lets you. Before each move ask what the black bishops attack: that is the only way this game can still go wrong.',
          ru: 'У вас лишний ферзь. Выведите коня на c3, слона на g5, где он прижмёт коня f6, и меняйте фигуры при каждом случае. Перед каждым ходом смотрите, на что нападают чёрные слоны: только так партию ещё можно испортить.',
          kk: 'Сізде бір уәзір артық. Атты c3 шаршысына, пілді f6 шаршысындағы атты қысатын g5 шаршысына шығарып, мүмкіндік болғанда тастарды айырбастай беріңіз. Әр жүрістің алдында қара пілдер нені көздеп тұрғанын қараңыз: партияны тек сол бұза алады.',
        },
        arrows: [
          ['b1', 'c3'],
          ['c1', 'g5'],
          ['g5', 'f6'],
        ],
      },
    },
    {
      id: 'careless-a6',
      kind: 'line',
      title: {
        en: 'The right move at the wrong time: 3…d6',
        ru: 'Верный ход не вовремя: 3…d6',
        kk: 'Дұрыс жүріс, теріс уақыт: 3…d6',
      },
      about: {
        en: 'Black defends e5 with the d-pawn, and the knight on c6 is pinned by it. You open the centre at once. When Black then remembers the famous move a6, it comes too late and costs one pawn, often two.',
        ru: 'Чёрные защищают e5 пешкой d, и конь c6 из-за этого связан. Вы сразу вскрываете центр. А когда чёрные вспоминают знаменитый ход a6, он опаздывает и стоит пешки, а то и двух.',
        kk: 'Қаралар e5 сарбазын d сарбазымен қорғайды, содан c6 шаршысындағы ат байланып қалады. Сіз орталықты бірден ашасыз. Қаралар белгілі a6 жүрісін есіне алғанда кеш болады: ол бір, кейде екі сарбазға түседі.',
      },
      from: { line: 'main', move: '3. Bb5' },
      moves: [
        {
          san: 'd6',
          text: {
            en: 'e5 has a second guard. But with the d-pawn gone from d7, nothing stands between the knight on c6 and its king: it is pinned.',
            ru: 'У e5 второй защитник. Но пешка ушла с d7, и между конём c6 и королём никого не осталось: конь связан.',
            kk: 'e5 сарбазының екінші қорғаушысы бар. Бірақ d7 шаршысындағы сарбаз кеткен соң c6 шаршысындағы ат пен патшаның арасында ешкім қалмады: ат байланды.',
          },
          arrows: [
            ['b5', 'c6'],
            ['c6', 'e8'],
          ],
          squares: ['c6', 'd7'],
        },
        {
          san: 'd4',
          lead: {
            en: 'The knight that guards the centre is pinned. Strike there while it is.',
            ru: 'Конь, который держит центр, связан. Бейте в центре, пока это так.',
            kk: 'Орталықты ұстап тұрған ат байлаулы. Сол күйінде тұрғанда орталыққа соққы беріңіз.',
          },
          text: {
            en: 'The pawn attacks e5, and the pinned knight is a poor defender. Black should give the pawn up on d4 or cover on d7. If you castled first, Black would have time for that without any worry.',
            ru: 'Пешка бьёт на e5, а связанный конь — плохой защитник. Чёрным пора менять на d4 или закрываться слоном с d7. После рокировки они успели бы это без хлопот.',
            kk: 'Сарбаз e5 сарбазына шабуыл жасады, ал байланған ат — нашар қорғаушы. Қаралар d4 шаршысында айырбастауы не d7 шаршысына піл қоюы керек. Алдымен рокировка жасасаңыз, олар мұны алаңсыз үлгерер еді.',
          },
          arrows: [
            ['d4', 'e5'],
            ['f3', 'e5'],
          ],
          squares: ['e5'],
          also: [
            {
              san: 'O-O',
              text: {
                en: 'Good and calm, and d4 may follow. Black then has a move more to free the knight from the pin.',
                ru: 'Хорошо и спокойно, а d4 можно сыграть потом. Но у чёрных будет лишний ход, чтобы снять связку.',
                kk: 'Жақсы әрі байсалды, d4 жүрісін кейін жасауға болады. Бірақ қараларда атты байламнан босатуға артық бір жүріс болады.',
              },
            },
            {
              san: 'c3',
              text: {
                en: 'You want d4 with a pawn behind it. That is the slow way; because of the pin the fast one is possible here.',
                ru: 'Вы хотите сыграть d4 с опорой на пешку. Это путь медленный, а из-за связки здесь возможен и быстрый.',
                kk: 'd4 жүрісін сарбазға сүйеп жасағыңыз келеді. Бұл — баяу жол, ал байлам болғандықтан мұнда жылдамы да мүмкін.',
              },
            },
          ],
        },
        {
          san: 'a6',
          mistake: true,
          text: {
            en: 'In the main line this was right; here it is a mistake. The pawn on e5 is attacked twice, and one of its guards is just about to be taken.',
            ru: 'В главном варианте этот ход хорош, а здесь это ошибка. На e5 нападают двое, а одного из её защитников вот-вот заберут.',
            kk: 'Негізгі нұсқада бұл жүріс дұрыс еді, ал мұнда — қате. e5 сарбазына екеу шабуылдап тұр, ал қорғаушысының бірін қазір алып қояды.',
          },
          arrows: [
            ['b5', 'c6'],
            ['d4', 'e5'],
          ],
          squares: ['c6', 'e5'],
        },
        {
          san: 'Bxc6+',
          lead: {
            en: 'Do not think about where to retreat. Which guard of e5 can you remove, with check?',
            ru: 'Не думайте, куда отступить. Какого защитника e5 можно убрать с шахом?',
            kk: 'Қайда шегінсем екен деп ойламаңыз. e5 сарбазының қай қорғаушысын шахпен жоюға болады?',
          },
          text: {
            en: 'The guard is gone, and Black has to take back before anything else. A retreat to a4 would be punished with b5, and in the end your bishop could be shut in on b3 by pawns.',
            ru: 'Защитника нет, и чёрным прежде всего надо взять в ответ. А отступление на a4 встретило бы b5, и в конце концов пешки могли бы запереть слона на b3.',
            kk: 'Қорғаушы жойылды, қаралар алдымен қайтарып алуға мәжбүр. a4 шаршысына шегінсеңіз, b5 жүрісінен кейін сарбаздар піліңізді b3 шаршысында қамап қоюы мүмкін еді.',
          },
          arrows: [
            ['c6', 'e8'],
            ['d4', 'e5'],
          ],
          squares: ['e5'],
          wrong: [
            {
              san: 'Ba4',
              text: {
                en: 'Black drives you on with b5 and exchanges on d4. If your queen then takes there, c5 and c4 catch the bishop on b3.',
                ru: 'Чёрные гонят слона дальше ходом b5 и меняются на d4. Если там возьмёт ваш ферзь, ходы c5 и c4 поймают слона на b3.',
                kk: 'Қаралар пілді b5 жүрісімен әрі қуып, d4 шаршысында айырбас жасайды. Ол жерде уәзірмен алсаңыз, c5 пен c4 жүрістері b3 шаршысындағы пілді ұстайды.',
              },
            },
          ],
        },
        {
          san: 'bxc6',
          text: {
            en: 'The pawn protects the d5 square, but it cannot help e5. There is now one defender against two attackers.',
            ru: 'Пешка прикрыла d5, но помочь e5 она не может. Там теперь один защитник против двух нападающих.',
            kk: 'Сарбаз d5 шаршысын жапты, бірақ e5 сарбазына көмектесе алмайды. Енді ол жерде екі шабуылдаушыға қарсы бір қорғаушы бар.',
          },
          arrows: [['d6', 'e5']],
          squares: ['e5'],
        },
        {
          san: 'dxe5',
          lead: {
            en: 'Two of yours against one guard in the centre. Which unit takes first?',
            ru: 'В центре двое ваших против одного защитника. Кто берёт первым?',
            kk: 'Орталықта сіздің екі тасыңызға қарсы бір қорғаушы тұр. Алдымен қайсысы алады?',
          },
          text: {
            en: 'The cheaper one takes first. Black can take back, but then the queens come off, and the king on d8 will stand exactly where your knight wants to give trouble.',
            ru: 'Первым берёт тот, кто дешевле. Чёрные могут взять в ответ, но тогда исчезнут ферзи, а король окажется на d8 — там, где ему больше всего достанется от коня.',
            kk: 'Алдымен арзаны алады. Қаралар қайтарып ала алады, бірақ сонда уәзірлер кетеді, ал патша d8 шаршысында, атыңыз мазалайтын жерде қалады.',
          },
          arrows: [
            ['e5', 'd6'],
            ['d1', 'd8'],
          ],
          squares: ['d6'],
        },
        {
          san: 'dxe5',
          mistake: true,
          text: {
            en: 'Black thinks the pawn is won back, and that is a second mistake. The queens now stand face to face on an open file, and it is your move. Better to let the pawn go and bring out a knight.',
            ru: 'Чёрные думают, что вернули пешку, и это вторая ошибка. Ферзи стоят друг против друга на открытой вертикали, и ход ваш. Лучше было смириться с потерей пешки и вывести коня.',
            kk: 'Қаралар сарбазды қайтардым деп ойлайды, бұл — екінші қате. Уәзірлер ашық тік жолда бетпе-бет тұр, ал жүріс сізде. Сарбазды беріп, атты шығарған дұрысырақ еді.',
          },
          arrows: [
            ['d1', 'd8'],
            ['f3', 'e5'],
          ],
          squares: ['e5'],
        },
        {
          san: 'Qxd8+',
          lead: {
            en: 'Only the black queen keeps you from the pawn on e5. Remove the queens with check.',
            ru: 'Взять на e5 мешает только чёрный ферзь. Уберите ферзей с шахом.',
            kk: 'e5 сарбазын алуға тек қара уәзір кедергі. Уәзірлерді шахпен айырбастаңыз.',
          },
          text: {
            en: 'Now the king must come to d8, and he walks into the reach of your knight. Take on e5 first, and Black would exchange on d1, where your own king has to take back.',
            ru: 'Королю придётся встать на d8, прямо под коня. Возьмёте сначала на e5 — чёрные сами разменяются на d1, и брать придётся уже вашему королю.',
            kk: 'Патша d8 шаршысына шығуға мәжбүр, ол атыңыздың қолы жететін жер. Алдымен e5 сарбазын алсаңыз, қаралар d1 шаршысында айырбас жасап, өз патшаңызбен алуға мәжбүр болар едіңіз.',
          },
          arrows: [
            ['e8', 'd8'],
            ['f3', 'e5'],
            ['e5', 'f7'],
          ],
          squares: ['d8', 'f7'],
        },
        {
          san: 'Kxd8',
          text: {
            en: 'The king is now in charge of the defence himself. Look at f7: it is a knight’s jump away from both the king and the rook on h8.',
            ru: 'Теперь за оборону отвечает сам король. Взгляните на f7: оттуда конь достанет и короля, и ладью h8.',
            kk: 'Енді қорғанысқа патшаның өзі жауапты. f7 шаршысына қараңыз: ол жерден ат патшаға да, h8 турасына да жетеді.',
          },
          arrows: [
            ['f7', 'd8'],
            ['f7', 'h8'],
            ['f3', 'e5'],
            ['e5', 'f7'],
          ],
          squares: ['f7'],
        },
        {
          san: 'Nxe5',
          lead: {
            en: 'Take the pawn, and check that you threaten two things at once.',
            ru: 'Возьмите пешку и убедитесь, что грозите сразу двумя бедами.',
            kk: 'Сарбазды алып, бірден екі қауіп төндіргеніңізге көз жеткізіңіз.',
          },
          text: {
            en: 'A pawn up, and the knight threatens f7 with a fork of king and rook, and c6 with another check. Black can cover only one of them, so a second pawn goes too.',
            ru: 'Пешка выиграна, и конь грозит вилкой с f7, где под боем король и ладья, и взятием на c6 с шахом. Закрыть можно только одно, так что пропадёт и вторая пешка.',
            kk: 'Бір сарбаз ұттыңыз, ал ат f7 шаршысынан патша мен тураға шанышқы, c6 шаршысында шахпен алу қаупін төндіріп тұр. Қаралар біреуін ғана қорғай алады, сондықтан екінші сарбаз да кетеді.',
          },
          arrows: [
            ['e5', 'f7'],
            ['e5', 'c6'],
          ],
          squares: ['c6', 'f7'],
        },
      ],
      end: {
        text: {
          en: 'You are at least one pawn up in a game without queens, and three black pawns on the queenside stand badly. Bring out the bishop to e3 or f4, castle long with a check on the d-file, and exchange pieces. Black’s two bishops are the only thing to respect, so keep your knight in the centre.',
          ru: 'У вас минимум лишняя пешка, ферзей нет, а пешки чёрных на ферзевом фланге разбиты. Выводите слона на e3 или f4, рокируйтесь в длинную с шахом по вертикали d и меняйте фигуры. Уважать стоит только двух чёрных слонов, поэтому держите коня в центре.',
          kk: 'Сізде кемінде бір сарбаз артық, уәзірлер жоқ, қаралардың уәзір қанатындағы сарбаздары бытыраған. Пілді e3 не f4 шаршысына шығарып, d тік жолынан шах беретін ұзын рокировка жасаңыз да, тастарды айырбастаңыз. Тек қаралардың екі пілінен сақтаныңыз: атыңыз орталықта тұрсын.',
        },
        arrows: [
          ['c1', 'e3'],
          ['e1', 'c1'],
          ['e5', 'c6'],
        ],
      },
    },
    {
      id: 'pinned-knight',
      kind: 'trap',
      title: {
        en: 'A pinned knight and a pawn: 3…Bc5',
        ru: 'Связанный конь и пешка: 3…Сc5',
        kk: 'Байланған ат пен сарбаз: 3…Сc5',
      },
      about: {
        en: 'Black answers as in the Italian Game: bishop to c5, pawn to d6. Against your bishop on b5 this is dangerous, because the knight on c6 becomes pinned. You build the centre with c3 and d4, and the d-pawn simply walks up and takes the knight.',
        ru: 'Чёрные играют, как в итальянской: слон на c5, пешка на d6. Против слона b5 это опасно: конь c6 оказывается связан. Вы строите центр ходами c3 и d4, а потом пешка d просто подходит и забирает коня.',
        kk: 'Қаралар Итальян партиясындағыдай жауап береді: піл c5 шаршысына, сарбаз d6 шаршысына. b5 пілі тұрғанда бұл қауіпті: c6 шаршысындағы ат байланып қалады. Сіз c3 пен d4 жүрістерімен орталық құрасыз да, d сарбазы жай ғана барып, атты алады.',
      },
      from: { line: 'main', move: '3. Bb5' },
      moves: [
        {
          san: 'Bc5',
          text: {
            en: 'An active bishop with an eye on f2. But it stands on a square your pawns can reach, and it does nothing for the knight on c6.',
            ru: 'Активный слон, смотрит на f2. Но стоит он там, куда достанут ваши пешки, а коню c6 ничем не помогает.',
            kk: 'Белсенді піл, f2 сарбазына қарап тұр. Бірақ ол сарбаздарыңыз жететін жерде тұр, ал c6 шаршысындағы атқа ешқандай көмегі жоқ.',
          },
          arrows: [['c5', 'f2']],
          squares: ['d4'],
        },
        {
          san: 'c3',
          lead: {
            en: 'A pawn on d4 would hit the bishop. Prepare it.',
            ru: 'Пешка на d4 напала бы на слона. Подготовьте этот ход.',
            kk: 'd4 шаршысындағы сарбаз пілге шабуыл жасар еді. Сол жүрісті дайындаңыз.',
          },
          text: {
            en: 'Next comes d4 with an attack on the bishop, and if pawns are exchanged there, you take back with a pawn and own the centre. Castling is good as well, but here the bishop on c5 is a target you should not leave in peace.',
            ru: 'Следом пойдёт d4 с нападением на слона, а после размена вы возьмёте пешкой, и центр ваш. Рокировка тоже хороша, но слон c5 — слишком удобная мишень, чтобы оставить его в покое.',
            kk: 'Келесі жүріс d4 пілге шабуыл жасайды, ал айырбас болса, сарбазбен алып, орталықты иеленесіз. Рокировка да жақсы, бірақ c5 пілі — жайына қалдыруға болмайтын қолайлы нысана.',
          },
          arrows: [
            ['d2', 'd4'],
            ['c3', 'd4'],
            ['d4', 'c5'],
          ],
          squares: ['c5'],
          also: [
            {
              san: 'O-O',
              text: {
                en: 'Every bit as good. The king goes first and the centre a move later; in this line you hurry, because Black’s bishop invites it.',
                ru: 'Ничем не хуже. Сначала король, центр ходом позже. Здесь вы торопитесь, потому что чёрный слон сам на это напрашивается.',
                kk: 'Бұл да дәл сондай жақсы. Алдымен патша, орталық бір жүріс кейін. Мұнда асығатын себебіңіз — қара пілдің өзі соған шақырып тұр.',
              },
            },
          ],
        },
        {
          san: 'd6',
          text: {
            en: 'It looks solid: e5 is protected and the bishop on c8 is free. But the diagonal from b5 to the black king is open now, and the knight on c6 is pinned.',
            ru: 'С виду надёжно: e5 защищена, слон c8 свободен. Но открылась диагональ от b5 до чёрного короля, и конь c6 теперь связан.',
            kk: 'Сенімді көрінеді: e5 сарбазы қорғалды, c8 пілі босады. Бірақ b5 шаршысынан қара патшаға дейінгі диагональ ашылды, c6 шаршысындағы ат енді байлаулы.',
          },
          arrows: [
            ['b5', 'c6'],
            ['c6', 'e8'],
          ],
          squares: ['c6'],
        },
        {
          san: 'd4',
          lead: {
            en: 'You prepared this one move ago. It attacks two things.',
            ru: 'Этот ход вы готовили ходом раньше. Он нападает сразу на двоих.',
            kk: 'Бұл жүрісті бір жүріс бұрын дайындадыңыз. Ол екі тасқа бірден шабуыл жасайды.',
          },
          text: {
            en: 'The pawn attacks e5 and the bishop. And look one step further: from d5 it will attack the knight that may not move. Castle first, and Black breaks the pin with a6 or a bishop on d7.',
            ru: 'Пешка бьёт на e5 и на слона. А загляните на шаг дальше: с d5 она нападёт на коня, которому нельзя уходить. Рокируетесь сначала — чёрные снимут связку ходом a6 или слоном с d7.',
            kk: 'Сарбаз e5 сарбазына да, пілге де шабуыл жасады. Бір қадам әрі қараңыз: d5 шаршысынан ол қозғала алмайтын атқа шабуылдайды. Алдымен рокировка жасасаңыз, қаралар a6 жүрісімен не d7 шаршысындағы пілмен байламнан құтылады.',
          },
          arrows: [
            ['d4', 'c5'],
            ['d4', 'e5'],
            ['d4', 'd5'],
            ['d5', 'c6'],
          ],
          squares: ['c6'],
        },
        {
          san: 'exd4',
          text: {
            en: 'Black has to take, or the bishop is lost. But the exchange removes the last black pawn from the centre.',
            ru: 'Приходится брать, иначе слон пропадает. Но размен убирает из центра последнюю чёрную пешку.',
            kk: 'Алуға мәжбүр, әйтпесе піл кетеді. Бірақ бұл айырбас орталықтан соңғы қара сарбазды алып тастайды.',
          },
          arrows: [['d4', 'c3']],
          squares: ['d4', 'e5'],
        },
        {
          san: 'cxd4',
          lead: {
            en: 'Take back so that your centre keeps rolling forward.',
            ru: 'Возьмите так, чтобы ваш центр мог катиться дальше.',
            kk: 'Орталығыңыз әрі қарай жылжи алатындай етіп алыңыз.',
          },
          text: {
            en: 'Two pawns side by side, and the bishop is attacked again. With the knight on d4 instead, nothing would be attacked, and Black would cover the pin in peace.',
            ru: 'Две пешки рядом, и слон снова под боем. После взятия конём никто бы под ударом не стоял, и чёрные спокойно избавились бы от связки.',
            kk: 'Екі сарбаз қатар тұр, піл тағы шабуыл астында. Атпен алсаңыз, ешкімге шабуыл болмас еді де, қаралар байламнан асықпай құтылар еді.',
          },
          arrows: [
            ['d4', 'c5'],
            ['d4', 'd5'],
          ],
          squares: ['c5'],
          wrong: [
            {
              san: 'Nxd4',
              text: {
                en: 'Black puts the bishop on d7, the pin is over, and the pieces get out easily. Your strong pawn centre never comes to life.',
                ru: 'Чёрные ставят слона на d7, связки больше нет, и фигуры легко выходят. А вашего сильного центра так и не будет.',
                kk: 'Қаралар пілін d7 шаршысына қояды, байлам бітеді, тастары оңай шығады. Ал сіздің мықты орталығыңыз сол күйі құрылмайды.',
              },
            },
          ],
        },
        {
          san: 'Bb6',
          mistake: true,
          text: {
            en: 'The bishop retreats to safety, and that is the mistake. Black had to give check on b4 and win time; now your pawn has a free step to d5.',
            ru: 'Слон отходит в безопасное место, и это ошибка. Надо было дать шах с b4 и выиграть время, а теперь пешка свободно шагает на d5.',
            kk: 'Піл қауіпсіз жерге шегінді, бұл — қате. b4 шаршысынан шах беріп, уақыт ұту керек еді, енді сарбаз d5 шаршысына еркін жүреді.',
          },
          arrows: [
            ['d4', 'd5'],
            ['d5', 'c6'],
          ],
          squares: ['b4', 'c6'],
        },
        {
          san: 'd5',
          lead: {
            en: 'A pinned piece cannot run. Attack it with the cheapest thing you have.',
            ru: 'Связанная фигура не убежит. Нападите на неё тем, что у вас дешевле всего.',
            kk: 'Байланған тас қаша алмайды. Оған ең арзан тасыңызбен шабуыл жасаңыз.',
          },
          text: {
            en: 'The knight is attacked by a pawn and may not move, for behind it stands the king. If you castle here, Black plays the bishop to d7 and the chance is gone for ever.',
            ru: 'На коня напала пешка, а уйти ему нельзя: за ним король. После рокировки чёрные поставили бы слона на d7, и случай больше бы не повторился.',
            kk: 'Атқа сарбаз шабуыл жасады, ал ол кете алмайды: артында патша тұр. Мұнда рокировка жасасаңыз, қаралар пілін d7 шаршысына қояр еді де, мұндай сәт қайталанбас еді.',
          },
          arrows: [
            ['d5', 'c6'],
            ['b5', 'c6'],
          ],
          squares: ['c6', 'e8'],
        },
        {
          san: 'a6',
          text: {
            en: 'The best chance: Black attacks your bishop in return and hopes that you take the wrong way or go away with it.',
            ru: 'Лучшая попытка: чёрные в ответ нападают на слона и надеются, что вы ошибётесь в порядке ходов.',
            kk: 'Ең жақсы амал: қаралар жауап ретінде пілге шабуылдап, жүрістердің ретінен жаңыласыз ба деп үміттенеді.',
          },
          arrows: [['a6', 'b5']],
          squares: ['b5'],
        },
        {
          san: 'Ba4',
          lead: {
            en: 'Keep the bishop, and keep the pin.',
            ru: 'Сохраните слона и сохраните связку.',
            kk: 'Пілді де, байламды да сақтаңыз.',
          },
          text: {
            en: 'The knight is still pinned and still attacked. Black would like to answer b5, but the pawn on b7 cannot pass the black bishop on b6: it has to move away first.',
            ru: 'Конь всё ещё связан и всё ещё под боем. Чёрные рады бы ответить b5, но пешке b7 мешает собственный слон на b6: сначала ему надо уйти.',
            kk: 'Ат әлі байлаулы, әлі шабуыл астында. Қаралар b5 деп жауап бергісі келеді, бірақ b7 сарбазының жолын b6 шаршысындағы өз пілі жауып тұр: алдымен сол кетуі керек.',
          },
          arrows: [
            ['a4', 'c6'],
            ['d5', 'c6'],
          ],
          squares: ['b6', 'c6'],
          wrong: [
            {
              san: 'Bxc6+',
              text: {
                en: 'You exchange bishop for knight and win nothing. The pawn takes back, and all the work with d5 was for a level trade.',
                ru: 'Вы меняете слона на коня и ничего не выигрываете. Пешка возьмёт, и весь поход на d5 кончился равным разменом.',
                kk: 'Пілді атқа айырбастап, ештеңе ұтпайсыз. Сарбаз қайтарып алады, d5 шаршысына жорық тең айырбаспен бітеді.',
              },
            },
          ],
        },
        {
          san: 'Ba5+',
          text: {
            en: 'A check that clears the way for the b-pawn. Black gains a move by it, but one move is not enough to save the knight.',
            ru: 'Шах, который освобождает дорогу пешке b. Ход чёрные выиграли, но одного хода мало, чтобы спасти коня.',
            kk: 'b сарбазына жол ашатын шах. Қаралар бір жүріс ұтты, бірақ атты құтқаруға бір жүріс жетпейді.',
          },
          arrows: [
            ['a5', 'e1'],
            ['b7', 'b5'],
          ],
          squares: ['c6'],
        },
        {
          san: 'Nbd2',
          lead: {
            en: 'Cover the check with a piece that is still at home. The black knight stays where it is.',
            ru: 'Закройтесь от шаха фигурой, которая ещё дома. Чёрный конь никуда не денется.',
            kk: 'Шахты әлі орнында тұрған таспен жабыңыз. Қара ат ешқайда кетпейді.',
          },
          text: {
            en: 'A new piece comes out, and nothing has changed on c6. Moving the king would cost you castling. The pawn on b2 is ready too: with b4 it could chase the bishop later.',
            ru: 'Вышла новая фигура, а на c6 всё по-прежнему. Ход королём стоил бы вам рокировки. И пешка b2 наготове: ходом b4 она потом погонит слона.',
            kk: 'Жаңа тас шықты, ал c6 шаршысында ештеңе өзгерген жоқ. Патшамен жүрсеңіз, рокировкадан айырылар едіңіз. b2 сарбазы да дайын: кейін b4 жүрісімен пілді қуады.',
          },
          arrows: [
            ['d5', 'c6'],
            ['b2', 'b4'],
          ],
          squares: ['c6', 'd2'],
        },
        {
          san: 'b5',
          text: {
            en: 'The bishop is attacked, and the pin is broken: a pawn stands between. But it is your move, and the knight has not got away yet.',
            ru: 'Слон под боем, и связка снята: между ними встала пешка. Но ход ваш, а конь ещё не ушёл.',
            kk: 'Піл шабуыл астында, байлам да бітті: арада сарбаз тұр. Бірақ жүріс сізде, ал ат әлі кетіп үлгерген жоқ.',
          },
          arrows: [['b5', 'a4']],
          squares: ['c6'],
        },
        {
          san: 'dxc6',
          lead: {
            en: 'Two pieces hang, one of each side. Whose turn is it?',
            ru: 'Под боем две фигуры, ваша и чужая. Чей сейчас ход?',
            kk: 'Екі тас шабуыл астында: бірі сіздікі, бірі қарсыластікі. Қазір кімнің жүрісі?',
          },
          text: {
            en: 'Yours, so you take first. Black takes the bishop, and the pawn on c6 stays: it is an extra pawn, deep in the black camp. If the bishop had stepped to b3, the knight would have escaped to e5.',
            ru: 'Ваш, поэтому вы берёте первым. Чёрные возьмут слона, а пешка c6 останется — лишняя и глубоко в их лагере. Если бы слон отошёл на b3, конь ускользнул бы на e5.',
            kk: 'Сіздікі, сондықтан алдымен сіз аласыз. Қаралар пілді алады, ал c6 сарбазы қалады: артық сарбаз, оның үстіне қарсыластың жағына терең кірген. Піл b3 шаршысына кетсе, ат e5 шаршысына құтылып шығар еді.',
          },
          arrows: [['b5', 'a4']],
          squares: ['c6'],
          wrong: [
            {
              san: 'Bb3',
              text: {
                en: 'The bishop is safe, but so is the knight: it jumps to e5 or a5, and the pawn on d5 has attacked empty air.',
                ru: 'Слон цел, но и конь тоже: он прыгает на e5 или a5, а пешка d5 бьёт по пустому месту.',
                kk: 'Піл аман, бірақ ат та аман: ол e5 не a5 шаршысына секіреді, ал d5 сарбазы бос шаршыны көздеп қалады.',
              },
            },
          ],
        },
        {
          san: 'bxa4',
          text: {
            en: 'A piece each. But Black’s pawns on the queenside are broken into single ones, and the one on a4 is not protected.',
            ru: 'По фигуре у каждого. Но пешки чёрных на ферзевом фланге рассыпались, а ту, что на a4, никто не защищает.',
            kk: 'Әр жақ бір тастан алды. Бірақ қаралардың уәзір қанатындағы сарбаздары бытырап кетті, ал a4 сарбазын ешкім қорғап тұрған жоқ.',
          },
          squares: ['a4', 'a6', 'c7'],
        },
        {
          san: 'Qxa4',
          lead: {
            en: 'One more loose pawn, and a loose bishop behind it. Your queen can reach both.',
            ru: 'Ещё одна беззащитная пешка, а за ней такой же слон. Ваш ферзь достаёт до обоих.',
            kk: 'Тағы бір қорғаусыз сарбаз, артында қорғаусыз піл. Уәзіріңіз екеуіне де жетеді.',
          },
          text: {
            en: 'The queen now attacks the bishop on a5, so Black has to move it and you win time. She also protects your pawn on c6, which keeps the bishop on c8 from b7 and d7.',
            ru: 'Теперь ферзь напал на слона a5, и чёрным придётся тратить ход. А ещё он защищает вашу пешку c6, которая не пускает слона c8 ни на b7, ни на d7.',
            kk: 'Енді уәзір a5 піліне шабуыл жасап тұр, қаралар бір жүріс жұмсауға мәжбүр. Ол c6 сарбазыңызды да қорғайды, ал сол сарбаз c8 пілін b7 мен d7 шаршыларына жібермейді.',
          },
          arrows: [
            ['a4', 'a5'],
            ['a4', 'c6'],
          ],
          squares: ['b7', 'd7'],
        },
      ],
      end: {
        text: {
          en: 'You are a pawn up, and it is a strong one. The bishop on a5 has to go; if it takes on d2, take back with the bishop. Then castle, bring the knight from d2 to c4 and put a rook on the e-file. If Black’s bishop comes to b6, remember that it looks at f2.',
          ru: 'У вас лишняя пешка, и сильная. Слону a5 надо уходить, а если он возьмёт на d2, берите слоном. Потом рокируйтесь, ведите коня с d2 на c4 и ставьте ладью на вертикаль e. Уйдёт слон на b6 — помните, что оттуда он смотрит на f2.',
          kk: 'Сізде бір сарбаз артық, оның үстіне күшті сарбаз. a5 пілі кетуі керек, ал d2 шаршысында алса, пілмен қайтарыңыз. Содан кейін рокировка жасап, атты d2 шаршысынан c4 шаршысына апарыңыз, тураны e тік жолына қойыңыз. Піл b6 шаршысына кетсе, ол f2 сарбазына қарайтынын ұмытпаңыз.',
        },
        arrows: [
          ['e1', 'g1'],
          ['d2', 'c4'],
          ['a4', 'a5'],
        ],
      },
    },
  ],
};
