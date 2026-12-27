import type { Opening } from '../schema';

// The Italian Game for White, and the model for the other openings.
//
// Its lines: the quiet main line, in which the learner sees where every piece belongs; the two
// answers to 4. Ng5, first the one that most opponents choose and that loses, then the right one;
// and the bait 3... Nd4. The learner has one move in every position: against 3... Nf6 that is
// 4. Ng5, and the quiet 4. d3 is told to be good as well.
export const opening: Opening = {
  id: 'italian-game',
  summary: {
    en: 'Quick development and an early eye on f7. Open play with clear aims.',
    ru: 'Быстрое развитие и прицел на f7. Живая игра с понятными целями.',
    kk: 'Тастарды тез өрістету және f7 шаршысын көздеу. Мақсаты түсінікті, ашық ойын.',
  },
  recommended: {
    en: 'Each of the first moves brings out a piece or takes the centre, so there is little to learn by heart. And you will need it often: many beginners answer 1. e4 with 1…e5.',
    ru: 'Каждый из первых ходов выводит фигуру или занимает центр, так что заучивать почти нечего. И пригодится она часто: многие новички отвечают на 1. e4 ходом 1…e5.',
    kk: 'Алғашқы жүрістердің әрқайсысы не тас шығарады, не орталықты алады, сондықтан жаттайтын нәрсе аз. Ол жиі керек болады: жаңадан бастағандардың көбі 1. e4 жүрісіне 1…e5 деп жауап береді.',
  },
  idea: [
    {
      text: {
        en: 'The knight came out with an attack: it hits the pawn on e5, and Black had to defend it.',
        ru: 'Конь вышел с нападением: он бьёт на e5, и чёрным пришлось защищать пешку.',
        kk: 'Ат шабуылмен шықты: ол e5 сарбазын көздейді, сондықтан қаралар оны қорғауға мәжбүр болды.',
      },
      arrows: [['f3', 'e5']],
    },
    {
      text: {
        en: 'The bishop looks at f7. Of all the black pawns this is the one that only the king protects, so your attacks begin here.',
        ru: 'Слон смотрит на f7. Из всех чёрных пешек только эту защищает один король, поэтому ваши атаки начинаются здесь.',
        kk: 'Піл f7 сарбазына қарап тұр. Қара сарбаздардың ішінде тек осыны жалғыз патша қорғайды, сондықтан шабуылдарыңыз осы жерден басталады.',
      },
      arrows: [['c4', 'f7']],
      squares: ['f7'],
    },
    {
      text: {
        en: 'Nothing stands between king and rook any more: you can castle on the next move.',
        ru: 'Между королём и ладьёй больше никого нет: рокироваться можно уже следующим ходом.',
        kk: 'Патша мен тураның арасы босады: келесі жүрісте-ақ рокировка жасауға болады.',
      },
      arrows: [['e1', 'g1']],
    },
    {
      text: {
        en: 'What comes next depends on Black. As a rule you prepare d4 with the pawn from c2; if a black knight goes to f6, yours may jump to g5.',
        ru: 'Дальше всё зависит от чёрных. Обычно вы готовите d4 пешкой с c2, а если чёрный конь вышел на f6, ваш может прыгнуть на g5.',
        kk: 'Әрі қарай бәрі қараларға байланысты. Әдетте c2 сарбазымен d4 жүрісін дайындайсыз, ал қара ат f6 шаршысына шықса, сіздің атыңыз g5 шаршысына секіре алады.',
      },
      arrows: [
        ['c2', 'c3'],
        ['d2', 'd4'],
        ['f3', 'g5'],
      ],
    },
  ],
  plans: {
    white: {
      at: { line: 'main', move: '7. Re1' },
      text: {
        en: 'Castle, support e4 with the rook, and take the knight from b1 to g3, near the black king. Only then play d4: with everything behind it the pawn opens the centre in your favour.',
        ru: 'Рокируйтесь, поддержите e4 ладьёй и ведите коня с b1 на g3, поближе к чёрному королю. И только потом играйте d4: когда все фигуры готовы, центр вскрывается в вашу пользу.',
        kk: 'Рокировка жасап, e4 сарбазын турамен қолдаңыз да, b1 шаршысындағы атты g3 шаршысына, қара патшаға жақын жерге апарыңыз. d4 жүрісін содан кейін ғана жасаңыз: бәрі дайын тұрғанда орталық сіздің пайдаңызға ашылады.',
      },
      arrows: [
        ['b1', 'd2'],
        ['d2', 'f1'],
        ['f1', 'g3'],
        ['d3', 'd4'],
      ],
    },
    black: {
      at: { line: 'main', move: '7. Re1' },
      text: {
        en: 'Black would like to play d5 in one good moment and free all the pieces at once. Before that Black tries to get rid of your bishop: with a knight on a5 or with a bishop on e6.',
        ru: 'Чёрные мечтают в удобный момент сыграть d5 и разом освободить все фигуры. А до того пробуют избавиться от вашего слона: конём с a5 или своим слоном с e6.',
        kk: 'Қаралар ыңғайлы сәтте d5 деп жүріп, барлық тасын бірден босатқысы келеді. Оған дейін пілден құтылуға тырысады: атын a5 шаршысына немесе өз пілін e6 шаршысына қояды.',
      },
      arrows: [
        ['d6', 'd5'],
        ['c6', 'a5'],
        ['c8', 'e6'],
      ],
    },
  },
  lines: [
    {
      id: 'main',
      kind: 'main',
      title: { en: 'The quiet game', ru: 'Тихая партия', kk: 'Тыныш партия' },
      about: {
        en: 'Both sides bring out their bishops to active squares and castle. Nobody attacks at once, so you can learn here where each of your pieces belongs. Most of your Italian games will look like this.',
        ru: 'Обе стороны выводят слонов на активные поля и рокируются. Сразу никто не нападает, поэтому здесь видно, где место каждой вашей фигуры. Так пойдёт большинство ваших итальянских партий.',
        kk: 'Екі жақ та пілдерін белсенді шаршыларға шығарып, рокировка жасайды. Бірден ешкім шабуылдамайды, сондықтан әр тасыңыздың орны қайда екенін осы жерден көресіз. Итальян партияларыңыздың көбі осылай өтеді.',
      },
      moves: [
        {
          san: 'e4',
          lead: {
            en: 'Put a pawn in the centre, the one that also lets the bishop out.',
            ru: 'Поставьте в центр пешку — ту, которая заодно выпускает слона.',
            kk: 'Орталыққа сарбаз қойыңыз: пілге де жол ашатынын таңдаңыз.',
          },
          text: {
            en: 'The pawn holds d5 and f5, and the bishop on f1 and the queen can come out. Leave the centre to Black, and two black pawns will stand there and drive your pieces about.',
            ru: 'Пешка держит d5 и f5, а слону f1 и ферзю открылась дорога. Оставьте центр чёрным — и там встанут две их пешки, которые будут гонять ваши фигуры.',
            kk: 'Сарбаз d5 пен f5 шаршыларын бақылайды, f1 пілі мен уәзірге жол ашылды. Орталықты қараларға қалдырсаңыз, олардың екі сарбазы сонда тұрып алып, тастарыңызды қуалайды.',
          },
          arrows: [
            ['e4', 'd5'],
            ['e4', 'f5'],
          ],
          also: [
            {
              san: 'd4',
              text: {
                en: 'As good as the move of this line, but it leads to other openings: the London System, the Queen’s Gambit. The Italian Game begins with the pawn beside it.',
                ru: 'Ничем не хуже, но ведёт в другие дебюты: лондонскую систему, ферзевый гамбит. Итальянская партия начинается с соседней пешки.',
                kk: 'Бұл да жақсы жүріс, бірақ ол басқа дебюттерге апарады: Лондон жүйесіне, уәзір гамбитіне. Итальян партиясы көрші сарбаздан басталады.',
              },
            },
          ],
        },
        {
          san: 'e5',
          text: {
            en: 'Black takes the same share of the centre and keeps your pawn from coming to d4 for free. But the pawn on e5 has no protection yet.',
            ru: 'Чёрные берут себе такую же часть центра и не дают вам даром сыграть d4. Но сама пешка e5 пока ничем не защищена.',
            kk: 'Қаралар орталықтан өз үлесін алып, d4 шаршысын тегін бермейді. Бірақ e5 сарбазын әзірге ешкім қорғап тұрған жоқ.',
          },
          arrows: [['e5', 'd4']],
          squares: ['e5'],
        },
        {
          san: 'Nf3',
          lead: {
            en: 'The pawn on e5 is undefended. Bring out a piece that attacks it.',
            ru: 'Пешка e5 не защищена. Выведите фигуру, которая на неё нападёт.',
            kk: 'e5 сарбазы қорғаусыз. Соған шабуыл жасайтын тасты шығарыңыз.',
          },
          text: {
            en: 'A piece comes out, and Black has no free move: the pawn on e5 asks for protection. The knight also watches d4, where your pawn wants to go later.',
            ru: 'Фигура вышла, а у чёрных нет свободного хода: пешку e5 надо спасать. Кроме того, конь держит поле d4, куда позже пойдёт ваша пешка.',
            kk: 'Тас ойынға қосылды, ал қаралардың бос жүрісі жоқ: e5 сарбазын құтқару керек. Оның үстіне ат кейін сарбазыңыз баратын d4 шаршысын бақылап тұр.',
          },
          arrows: [
            ['f3', 'e5'],
            ['f3', 'd4'],
          ],
          also: [
            {
              san: 'Nc3',
              text: {
                en: 'This is the Vienna Game. It does not attack e5, though, and in the Italian Game it is the other knight that begins.',
                ru: 'Это венская партия. Только на e5 он не нападает, а в итальянской первым выходит другой конь.',
                kk: 'Бұл — Вена партиясы. Бірақ ол e5 сарбазына шабуыл жасамайды, ал итальян партиясында алдымен екінші ат шығады.',
              },
            },
          ],
          wrong: [
            {
              san: 'Qh5',
              text: {
                en: 'The queen attacks e5 too, but Black defends it with the knight from b8 and then drives the queen away with g6 or Nf6. You lose moves, Black gains them.',
                ru: 'Ферзь тоже бьёт на e5, но чёрные защитят пешку конём с b8, а потом прогонят ферзя ходом g6 или Кf6. Вы теряете ходы, они их выигрывают.',
                kk: 'Уәзір де e5 сарбазын көздейді, бірақ қаралар оны b8 шаршысындағы атпен қорғап, кейін g6 не Кf6 жүрісімен уәзірді қуады. Сіз жүріс жоғалтасыз, олар ұтады.',
              },
            },
          ],
        },
        {
          san: 'Nc6',
          text: {
            en: 'The most natural defence: the knight protects e5 and comes out at the same time. It looks at d4 as well, so that square stays disputed.',
            ru: 'Самая естественная защита: конь прикрыл e5 и заодно вступил в игру. Он смотрит и на d4, так что за это поле ещё поборются.',
            kk: 'Ең табиғи қорғаныс: ат e5 сарбазын қорғап, әрі ойынға қосылды. Ол d4 шаршысына да қарап тұр, сондықтан сол шаршы үшін күрес әлі алда.',
          },
          arrows: [
            ['c6', 'e5'],
            ['c6', 'd4'],
          ],
        },
        {
          san: 'Bc4',
          lead: {
            en: 'The bishop needs a square from which it sees the weakest pawn, f7.',
            ru: 'Слону нужно поле, с которого видна самая слабая пешка — f7.',
            kk: 'Пілге ең әлсіз сарбаз, яғни f7 көрініп тұратын шаршы керек.',
          },
          text: {
            en: 'This is the Italian Game. The bishop aims at f7, holds d5, and the way for castling is clear. From e2 it would be just as safe and would threaten nothing.',
            ru: 'Это и есть итальянская партия. Слон нацелен на f7, держит d5, и путь для рокировки свободен. На e2 он стоял бы так же надёжно, но никому не грозил бы.',
            kk: 'Итальян партиясы деген осы. Піл f7 сарбазын көздейді, d5 шаршысын бақылайды, рокировкаға жол ашық. Ол e2 шаршысында да аман тұрар еді, бірақ ешкімге қауіп төндірмес еді.',
          },
          arrows: [['c4', 'f7']],
          squares: ['f7'],
          also: [
            {
              san: 'Bb5',
              text: {
                en: 'That is the Ruy Lopez, one of the best openings there are: the bishop bothers the knight that defends e5. Here we aim at another point.',
                ru: 'Это испанская партия, один из лучших дебютов: слон тревожит коня, защитника e5. Здесь мы целимся в другую точку.',
                kk: 'Бұл — Испан партиясы, ең үздік дебюттердің бірі: піл e5 сарбазын қорғап тұрған атты мазалайды. Бұл жерде біз басқа нүктені көздейміз.',
              },
            },
            {
              san: 'd4',
              text: {
                en: 'The Scotch Game: White opens the centre at once. That is quite good; the Italian Game brings out one more piece first.',
                ru: 'Шотландская партия: белые вскрывают центр сразу. Так играть вполне можно, а в итальянской сначала выводят ещё одну фигуру.',
                kk: 'Шотланд партиясы: ақтар орталықты бірден ашады. Олай ойнауға әбден болады, ал итальян партиясында алдымен тағы бір тас шығарылады.',
              },
            },
          ],
        },
        {
          san: 'Bc5',
          text: {
            en: 'Black answers in kind: this bishop looks at f2, the pawn that only your king protects. It also makes d4 harder for you.',
            ru: 'Чёрные отвечают тем же: их слон смотрит на f2, а эту пешку защищает только ваш король. К тому же он мешает вам сыграть d4.',
            kk: 'Қаралар да солай жауап берді: олардың пілі f2 сарбазына қарап тұр, ал оны тек ақ патша қорғайды. Оған қоса d4 жүрісін жасау да қиындады.',
          },
          arrows: [['c5', 'f2']],
          squares: ['f2'],
        },
        {
          san: 'c3',
          lead: {
            en: 'You want a pawn on d4. Which pawn can support it there?',
            ru: 'Вы хотите поставить пешку на d4. Какая пешка её там поддержит?',
            kk: 'd4 шаршысына сарбаз қойғыңыз келеді. Оны сол жерде қай сарбаз қолдай алады?',
          },
          text: {
            en: 'A small move with two uses: it prepares d4, and it leaves c2 free for your bishop when Black starts to hunt it. It costs the knight its best square, c3, so the knight will go another way.',
            ru: 'Скромный ход с двойной пользой: он готовит d4 и освобождает c2 для вашего слона, когда за ним начнут охотиться. Зато коню теперь не выйти на c3, и он пойдёт другой дорогой.',
            kk: 'Екі пайдасы бар қарапайым жүріс: d4 жүрісін дайындайды және пілді қуалай бастаса, оған c2 шаршысын босатады. Есесіне ат енді c3 шаршысына шыға алмайды, ол басқа жолмен жүреді.',
          },
          arrows: [
            ['c3', 'd4'],
            ['c4', 'b3'],
            ['b3', 'c2'],
          ],
          also: [
            {
              san: 'd3',
              text: {
                en: 'A sound move, and you will play it in a moment. First the other pawn, while Black attacks nothing yet.',
                ru: 'Надёжный ход, и вы сделаете его уже скоро. Но сначала другая пешка, пока чёрные ни на что не нападают.',
                kk: 'Сенімді жүріс, оны жақында жасайсыз. Бірақ қаралар әлі ештеңеге шабуылдамай тұрғанда алдымен басқа сарбаз жүреді.',
              },
            },
            {
              san: 'O-O',
              text: {
                en: 'Never a bad idea, and it will come. In this line the pawn move goes first, so that d4 is possible as early as you like.',
                ru: 'Мысль верная, и рокировка ещё будет. В этом варианте сначала ходит пешка, чтобы d4 стало возможным как можно раньше.',
                kk: 'Дұрыс ой, рокировканың кезегі де келеді. Бұл нұсқада d4 жүрісіне ертерек мүмкіндік болсын деп алдымен сарбаз жүреді.',
              },
            },
          ],
          wrong: [
            {
              san: 'Ng5',
              text: {
                en: 'Two of your pieces look at f7, but the black queen looks at g5 and simply takes the knight. This jump works only when a black knight stands on f6 and blocks her way.',
                ru: 'На f7 смотрят две ваши фигуры, но на g5 смотрит чёрный ферзь — и просто берёт коня. Этот прыжок хорош, только когда чёрный конь стоит на f6 и закрывает ферзю дорогу.',
                kk: 'f7 сарбазын екі тасыңыз көздейді, бірақ g5 шаршысына қара уәзір қарап тұр, ол атты ала салады. Бұл секіріс f6 шаршысында қара ат тұрып, уәзірдің жолын жапқанда ғана жақсы.',
              },
            },
            {
              san: 'Bxf7+',
              text: {
                en: 'The king takes, and you have given a bishop for one pawn. The king on f7 looks unsafe, but you have only a knight near it, and one piece does not make an attack.',
                ru: 'Король берёт, и слон отдан за одну пешку. Королю на f7 неуютно, но рядом у вас только конь, а одной фигурой не атакуют.',
                kk: 'Патша алады, ал сіз бір сарбаз үшін пілден айырыласыз. Патша f7 шаршысында қауіпсіз емес сияқты, бірақ қасында жалғыз атыңыз бар, бір таспен шабуыл болмайды.',
              },
            },
          ],
        },
        {
          san: 'Nf6',
          text: {
            en: 'The second knight attacks your pawn on e4. Nothing protects it yet, so this has to be answered now.',
            ru: 'Второй конь напал на вашу пешку e4. Её пока никто не защищает, и ответить надо сразу.',
            kk: 'Екінші ат e4 сарбазыңызға шабуыл жасады. Оны әзірге ешкім қорғап тұрған жоқ, сондықтан бірден жауап беру керек.',
          },
          arrows: [['f6', 'e4']],
          squares: ['e4'],
        },
        {
          san: 'd3',
          lead: {
            en: 'The pawn on e4 is attacked. Protect it with a move that also lets the other bishop out.',
            ru: 'Пешка e4 под боем. Защитите её ходом, который выпустит и второго слона.',
            kk: 'e4 сарбазы шабуыл астында. Оны екінші пілге де жол ашатын жүріспен қорғаңыз.',
          },
          text: {
            en: 'The pawn on e4 is firm, and the bishop on c1 can move. Now your centre is closed as long as you like, and there is time to castle before anything opens.',
            ru: 'Пешка e4 стоит прочно, а слон c1 получил свободу. Центр закрыт столько, сколько вам нужно, и вы успеете рокироваться, прежде чем что-то вскроется.',
            kk: 'e4 сарбазы мықты тұр, c1 пілі еркіндік алды. Орталық сізге қанша керек болса, сонша жабық болады, яғни бірдеңе ашылғанша рокировка жасап үлгересіз.',
          },
          arrows: [
            ['d3', 'e4'],
            ['c1', 'g5'],
          ],
          also: [
            {
              san: 'd4',
              text: {
                en: 'Also played, and sharp: the pawns are exchanged and Black gives a check on b4 while your king is still in the centre. The quiet way keeps d4 for later.',
                ru: 'Так тоже играют, и очень остро: пешки размениваются, и чёрные дают шах с b4, пока ваш король в центре. В тихой партии d4 откладывают на потом.',
                kk: 'Олай да ойнайды, бірақ ойын өткір болады: сарбаздар айырбасталып, патшаңыз орталықта тұрғанда қаралар b4 шаршысынан шах береді. Тыныш партияда d4 кейінге қалады.',
              },
            },
          ],
        },
        {
          san: 'd6',
          text: {
            en: 'The pawn on e5 gets a lasting guard, and the bishop on c8 can come out. The price: Black will need another move if this pawn is to go to d5 one day.',
            ru: 'У пешки e5 появился постоянный защитник, а слон c8 может выйти. Цена такая: если эта пешка захочет на d5, ей понадобится ещё один ход.',
            kk: 'e5 сарбазына тұрақты қорғаушы пайда болды, c8 пілі де шыға алады. Есесіне бұл сарбаз бір күні d5 шаршысына барғысы келсе, тағы бір жүріс жұмсайды.',
          },
          arrows: [
            ['d6', 'e5'],
            ['c8', 'g4'],
          ],
        },
        {
          san: 'O-O',
          lead: {
            en: 'Nothing is attacked at the moment. Use the move for your king.',
            ru: 'Сейчас ни на что не нападают. Потратьте ход на своего короля.',
            kk: 'Қазір ештеңе шабуыл астында емес. Бұл жүрісті өз патшаңызға жұмсаңыз.',
          },
          text: {
            en: 'The king leaves the file on which the centre may open, and the rook is one step from e1. Put it off, and a sudden opening of the centre will find your king in the middle of it.',
            ru: 'Король ушёл с вертикали, где может вскрыться игра, а ладья теперь в одном шаге от e1. Отложите рокировку — и вскрытие центра застанет короля прямо посередине.',
            kk: 'Патша ойын ашылуы мүмкін тік жолдан кетті, ал ақ тура e1 шаршысына бір қадам қалды. Рокировканы кейінге қалдырсаңыз, орталық ашылғанда патшаңыз дәл ортада тұрып қалады.',
          },
          arrows: [['f1', 'e1']],
          wrong: [
            {
              san: 'Ng5',
              text: {
                en: 'Black castles, and f7 has two defenders, king and rook. Your knight has moved twice, and h6 sends it back.',
                ru: 'Чёрные рокируются, и у f7 два защитника: король и ладья. Ваш конь сходил дважды, а ход h6 отправит его обратно.',
                kk: 'Қаралар рокировка жасайды да, f7 сарбазында екі қорғаушы болады: патша мен тура. Атыңыз екі рет жүрді, ал h6 жүрісі оны кері қайтарады.',
              },
            },
          ],
        },
        {
          san: 'O-O',
          text: {
            en: 'Both kings are safe, and nobody has lost anything. From here on the side that finds better squares for its pieces gets the better game.',
            ru: 'Оба короля в безопасности, никто ничего не потерял. Теперь лучше будет тому, кто найдёт фигурам лучшие поля.',
            kk: 'Екі патша да қауіпсіз, ешкім ештеңе жоғалтқан жоқ. Енді тастарына жақсырақ шаршы тапқан жақтың ойыны жақсы болады.',
          },
          squares: ['g1', 'g8'],
        },
        {
          san: 'Re1',
          lead: {
            en: 'The rook does nothing in the corner of the castle. Put it behind your centre pawn.',
            ru: 'После рокировки ладья стоит без дела. Поставьте её за центральную пешку.',
            kk: 'Рокировкадан кейін ақ тура бос тұр. Оны орталықтағы сарбазыңыздың артына қойыңыз.',
          },
          text: {
            en: 'The rook backs up e4, so the pawn on d3 is free to go to d4 when you wish. And f1 is empty now: that is the way of your knight, by d2 and f1 to g3.',
            ru: 'Ладья подпёрла e4, и пешка d3 вольна пойти на d4, когда захотите. А ещё освободилось поле f1: через d2 и f1 ваш конь пойдёт на g3.',
            kk: 'Ақ тура e4 сарбазын қолдады, енді d3 сарбазы қалаған кезіңізде d4 шаршысына жүре алады. f1 шаршысы да босады: атыңыз d2 мен f1 арқылы g3 шаршысына барады.',
          },
          arrows: [
            ['e1', 'e4'],
            ['b1', 'd2'],
            ['d2', 'f1'],
            ['f1', 'g3'],
          ],
        },
        {
          san: 'a6',
          text: {
            en: 'A small move with a plan. The black bishop gets a7 to hide on, and b5 is taken from yours: next the knight can go to a5 and demand its exchange.',
            ru: 'Маленький ход с замыслом. Чёрный слон сможет спрятаться на a7, а вашему закрыли b5: теперь конь пойдёт на a5 и потребует размена.',
            kk: 'Астарында ойы бар кішкентай жүріс. Қара піл a7 шаршысына тығыла алады, ал сіздің піліңізге b5 жабылды: енді ат a5 шаршысына барып, айырбас талап етеді.',
          },
          arrows: [
            ['c6', 'a5'],
            ['c5', 'a7'],
          ],
        },
        {
          san: 'Bb3',
          lead: {
            en: 'A knight on a5 would attack your bishop. Move it in time, but keep it on its diagonal.',
            ru: 'Конь с a5 нападёт на вашего слона. Уведите его заранее, но не с этой диагонали.',
            kk: 'Ат a5 шаршысына барса, піліңізге шабуыл жасайды. Пілді алдын ала әкетіңіз, бірақ сол диагональдан шығармаңыз.',
          },
          text: {
            en: 'If the knight comes to a5 now, the bishop slips back to c2 and lives on. On c4 it would have been exchanged, and nobody would look at f7 any more.',
            ru: 'Если теперь конь придёт на a5, слон отойдёт на c2 и останется в игре. На c4 его бы разменяли, и на f7 больше никто не смотрел бы.',
            kk: 'Енді ат a5 шаршысына келсе, піл c2 шаршысына шегініп, ойында қалады. c4 шаршысында ол айырбасталып кетер еді де, f7 сарбазына қарайтын ешкім қалмас еді.',
          },
          arrows: [
            ['b3', 'f7'],
            ['b3', 'c2'],
          ],
        },
        {
          san: 'Ba7',
          text: {
            en: 'Black thinks the same way: on a7 the bishop is out of reach of your pawns, b4 and d4, and still looks at f2.',
            ru: 'Чёрные рассуждают так же: на a7 слона не достанут ваши пешки ходами b4 и d4, а на f2 он смотрит по-прежнему.',
            kk: 'Қаралар да солай ойлайды: a7 шаршысында пілге сарбаздарыңыздың b4 пен d4 жүрістері жетпейді, ал f2 сарбазына ол бұрынғыдай қарап тұр.',
          },
          arrows: [['a7', 'f2']],
        },
        {
          san: 'h3',
          lead: {
            en: 'A black bishop would like to pin your knight on f3. Take the square from it.',
            ru: 'Чёрный слон хочет связать вашего коня f3. Отнимите у него поле.',
            kk: 'Қара піл f3 шаршысындағы атыңызды байлағысы келеді. Оған керек шаршыны тартып алыңыз.',
          },
          text: {
            en: 'Now g4 is closed to the bishop and to the knight. Pinned from g4, your knight could not support d4, and a black knight on g4 would hit f2 together with the bishop.',
            ru: 'Теперь поле g4 закрыто и для слона, и для коня. Связанный с g4, ваш конь не поддержал бы d4, а чёрный конь на g4 вместе со слоном бил бы на f2.',
            kk: 'Енді g4 шаршысы пілге де, атқа да жабық. Ат g4 шаршысынан байланса, d4 жүрісін қолдай алмас еді, ал қара ат g4 шаршысына келсе, пілмен бірге f2 сарбазын көздер еді.',
          },
          squares: ['g4'],
          arrows: [['h3', 'g4']],
        },
        {
          san: 'h6',
          text: {
            en: 'Black shuts g5 for the same reason: neither your bishop nor your knight can settle there now.',
            ru: 'По той же причине чёрные закрывают g5: теперь там не встанет ни ваш слон, ни ваш конь.',
            kk: 'Қаралар да сол себеппен g5 шаршысын жапты: енді онда піліңіз де, атыңыз да орналаса алмайды.',
          },
          squares: ['g5'],
          arrows: [['h6', 'g5']],
        },
        {
          san: 'Nbd2',
          lead: {
            en: 'One light piece has not moved yet, and its best square is taken by your own pawn. Which way does it go?',
            ru: 'Одна лёгкая фигура ещё не ходила, а её лучшее поле занято вашей же пешкой. Какой дорогой она пойдёт?',
            kk: 'Бір жеңіл тас әлі жүрген жоқ, ал оның ең жақсы шаршысын өз сарбазыңыз алып тұр. Ол қай жолмен шығады?',
          },
          text: {
            en: 'The last knight sets out for f1 and g3. The bishop on c1 has to wait for a move behind it, and that is all right: from d2 the knight protects e4 and leaves again soon.',
            ru: 'Последний конь отправился на f1 и g3. Слону c1 придётся ход подождать, и это не беда: с d2 конь защищает e4 и скоро пойдёт дальше.',
            kk: 'Соңғы ат f1, одан g3 шаршысына қарай жолға шықты. c1 пілі сәл күтеді, оқасы жоқ: ат d2 шаршысынан e4 сарбазын қорғайды және жақында әрі қарай кетеді.',
          },
          arrows: [
            ['d2', 'f1'],
            ['f1', 'g3'],
          ],
          also: [
            {
              san: 'd4',
              text: {
                en: 'You may do it now: everything is ready for it. The line brings the last knight out first, so that it takes part when the centre opens.',
                ru: 'Для этого всё готово. В этом варианте сначала выходит последний конь, чтобы участвовать, когда центр вскроется.',
                kk: 'Оған бәрі дайын. Бұл нұсқада орталық ашылғанда қатыссын деп алдымен соңғы ат шығады.',
              },
            },
          ],
        },
      ],
      end: {
        text: {
          en: 'The game is level and all of it is still ahead. Take the knight by f1 to g3: from there it looks at f5, close to the black king. Then play d4. If Black offers to exchange bishops on e6, let it happen: after your recapture the queen or the pawn on b3 is well placed.',
          ru: 'Позиция равная, и всё ещё впереди. Ведите коня через f1 на g3: оттуда он смотрит на f5, рядом с чёрным королём. Потом играйте d4. Если чёрные предложат размен слонов на e6, соглашайтесь: ферзь или пешка на b3 встанут хорошо.',
          kk: 'Позиция тең, бәрі әлі алда. Атты f1 арқылы g3 шаршысына апарыңыз: одан ол қара патшаның жанындағы f5 шаршысына қарап тұрады. Содан кейін d4 жүріңіз. Қаралар e6 шаршысында піл айырбастауды ұсынса, келісіңіз: b3 шаршысындағы уәзір де, сарбаз да жақсы орналасады.',
        },
        arrows: [
          ['d2', 'f1'],
          ['f1', 'g3'],
          ['g3', 'f5'],
          ['d3', 'd4'],
        ],
      },
    },
    {
      id: 'fried-liver',
      kind: 'trap',
      title: {
        en: 'The Fried Liver Attack',
        ru: 'Атака жареной печени',
        kk: '«Қуырылған бауыр» шабуылы',
      },
      about: {
        en: 'Black brings out the knight first and not the bishop. Then your knight can jump to g5, and the pawn on f7 is attacked twice. Many players take back on d5 with the knight, and that is what this line punishes.',
        ru: 'Чёрные выводят сначала коня, а не слона. Тогда ваш конь прыгает на g5, и пешка f7 атакована дважды. Многие берут потом на d5 конём, и этот вариант показывает, как за это наказать.',
        kk: 'Қаралар алдымен пілін емес, атын шығарады. Сонда атыңыз g5 шаршысына секіреді де, f7 сарбазын екі тас шабуылдайды. Көп ойыншы содан кейін d5 сарбазын атпен алады, бұл нұсқа сол қатені қалай жазалау керегін көрсетеді.',
      },
      from: { line: 'main', move: '3. Bc4' },
      moves: [
        {
          san: 'Nf6',
          text: {
            en: 'The knight attacks e4, and that is sensible. But it also stands in the way of its own queen: g5 is no longer guarded.',
            ru: 'Конь нападает на e4, и это разумно. Но он загородил дорогу собственному ферзю: поле g5 больше никто не держит.',
            kk: 'Ат e4 сарбазына шабуыл жасады, бұл — орынды жүріс. Бірақ ол өз уәзірінің жолын жауып қойды: g5 шаршысын енді ешкім бақыламайды.',
          },
          arrows: [['f6', 'e4']],
          squares: ['g5'],
        },
        {
          san: 'Ng5',
          lead: {
            en: 'The black queen’s diagonal to h4 is blocked now. Which piece can join the bishop against f7?',
            ru: 'Чёрный ферзь больше не держит диагональ до h4. Какая фигура поможет слону против f7?',
            kk: 'Қара уәзірдің h4 шаршысына дейінгі диагоналі жабылды. f7 сарбазына қарсы пілге қай тас көмектеседі?',
          },
          text: {
            en: 'Bishop and knight both hit f7, and only the king defends it. As a rule a piece should not move twice so early; here it is worth it, because Black has only one good answer.',
            ru: 'Слон и конь вдвоём бьют на f7, а защищает её один король. Обычно не стоит так рано ходить одной фигурой дважды, но здесь это окупается: хороший ответ у чёрных всего один.',
            kk: 'Піл мен ат екеуі f7 сарбазын көздейді, ал оны жалғыз патша қорғап тұр. Әдетте бір таспен ерте екі рет жүрмеген дұрыс, бірақ мұнда оның пайдасы бар: қаралардың бір ғана жақсы жауабы бар.',
          },
          arrows: [
            ['g5', 'f7'],
            ['c4', 'f7'],
          ],
          squares: ['f7'],
          also: [
            {
              san: 'd3',
              text: {
                en: 'The quiet way, and a good one: e4 is protected, and the game goes on as in the main line. Here you learn the sharp answer to the knight on f6.',
                ru: 'e4 под защитой, и игра идёт как в главном варианте. Здесь мы учим острый ответ на коня f6.',
                kk: 'e4 сарбазы қорғалды, ойын негізгі нұсқадағыдай жалғасады. Ал бұл жерде f6 шаршысындағы атқа берілетін өткір жауапты үйренеміз.',
              },
            },
          ],
        },
        {
          san: 'd5',
          text: {
            en: 'The only good defence: the pawn cuts the bishop off from f7 and attacks it. Black gives a pawn for that. On 4…h6 take on f7 with the knight, a fork; on 4…Bc5 with the bishop, with check.',
            ru: 'Единственная хорошая защита: пешка закрыла слону дорогу к f7 и сама на него напала. За это чёрные отдают пешку. На 4…h6 берите на f7 конём — это вилка; на 4…Сc5 — слоном, с шахом.',
            kk: 'Жалғыз жақсы қорғаныс: сарбаз пілдің f7 шаршысына баратын жолын жауып, оның өзіне шабуыл жасады. Ол үшін қаралар бір сарбаз береді. 4…h6 жүрсе, f7 сарбазын атпен алыңыз, бұл — шанышқы; 4…Сc5 жүрсе, пілмен шах беріп алыңыз.',
          },
          arrows: [['d5', 'c4']],
          squares: ['d5'],
        },
        {
          san: 'exd5',
          lead: {
            en: 'Your bishop is attacked, and the pawn in its way can be taken. Take it with the piece of least value.',
            ru: 'На слона напали, а пешку на его пути можно взять. Берите тем, что дешевле всего.',
            kk: 'Піліңіз шабуыл астында, ал жолындағы сарбазды алуға болады. Оны ең арзан тасыңызбен алыңыз.',
          },
          text: {
            en: 'You are a pawn up, the bishop is protected by its pawn’s advance, and the knight on c6 is attacked. Now the question is how Black takes back.',
            ru: 'У вас лишняя пешка, слон больше не под боем, а конь c6 сам атакован. Теперь важно, чем чёрные ответят.',
            kk: 'Сізде бір сарбаз артық, піл енді шабуыл астында емес, ал c6 шаршысындағы аттың өзіне шабуыл жасалды. Енді қаралардың қалай жауап беретіні маңызды.',
          },
          arrows: [['d5', 'c6']],
          wrong: [
            {
              san: 'Bxd5',
              text: {
                en: 'The black knight takes the bishop, and at that moment the queen sees g5 again: after you take back on d5 she takes your knight.',
                ru: 'Чёрный конь берёт слона и открывает ферзю дорогу на g5: вы возьмёте на d5, а ферзь заберёт вашего коня.',
                kk: 'Қара ат пілді алады да, уәзіріне g5 шаршысына жол ашады: сіз d5 шаршысында аласыз, ал уәзір атыңызды алады.',
              },
            },
            {
              san: 'Bb3',
              text: {
                en: 'The bishop is safe, but Black takes on e4 with the knight: the pawn is back, your knight on g5 is attacked, and nothing is left of the pressure on f7.',
                ru: 'Слон цел, но чёрные возьмут конём на e4: пешка отыграна, ваш конь g5 под боем, и от давления на f7 ничего не осталось.',
                kk: 'Піл аман, бірақ қаралар e4 сарбазын атпен алады: сарбаз қайтарылды, g5 шаршысындағы атыңыз шабуыл астында, f7 сарбазына қысым да қалмайды.',
              },
            },
          ],
        },
        {
          san: 'Nxd5',
          mistake: true,
          text: {
            en: 'It looks natural to take back, and it is a mistake. The knight has left f6 and is now the only thing between your bishop and the king’s side of the diagonal.',
            ru: 'Взять назад кажется естественным, но это ошибка. Конь ушёл с f6, и на диагонали между вашим слоном и f7 теперь стоит только он.',
            kk: 'Қайтарып алу табиғи көрінеді, бірақ бұл — қате. Ат f6 шаршысынан кетті, енді піліңіз бен f7 шаршысының арасындағы диагональда жалғыз сол тұр.',
          },
          arrows: [['c4', 'd5']],
          squares: ['f7'],
        },
        {
          san: 'Nxf7',
          offer: true,
          lead: {
            en: 'The king alone protects a pawn. What if you make him take a piece there?',
            ru: 'Одну из пешек защищает только король. А что, если заставить его там взять?',
            kk: 'Бір сарбазды жалғыз патша қорғап тұр. Оны сол жерде тас алуға мәжбүр етсек ше?',
          },
          text: {
            en: 'You give the knight to bring the king out. It attacks the queen and the rook at once, so the king has to take, and there is no way back home for him. Slow down, and Black gets time to defend.',
            ru: 'Вы жертвуете коня, чтобы вытащить короля. Конь напал сразу на ферзя и ладью, поэтому королю придётся брать, а домой он уже не вернётся. Замедлите атаку — и чёрные успеют защититься.',
            kk: 'Патшаны сыртқа шығару үшін атты құрбан етесіз. Ат уәзір мен тураға қатар шабуыл жасады, сондықтан патша оны алуға мәжбүр, ал үйіне қайта алмайды. Кідірсеңіз, қаралар қорғанып үлгереді.',
          },
          arrows: [
            ['f7', 'd8'],
            ['f7', 'h8'],
          ],
          also: [
            {
              san: 'd4',
              text: {
                en: 'You open the centre first and keep the blow on f7 in hand. In this line you strike at once, because then Black has the fewest choices.',
                ru: 'Вы сначала вскрываете центр, а удар на f7 держите про запас. Здесь мы бьём сразу: так у чёрных меньше всего выбора.',
                kk: 'Алдымен орталықты ашып, f7 шаршысындағы соққыны сақтап қоясыз. Мұнда біз бірден соққы береміз: сонда қаралардың таңдауы ең аз болады.',
              },
            },
          ],
          wrong: [
            {
              san: 'Qf3',
              text: {
                en: 'The queen would threaten mate on f7, but the black queen takes your knight on g5: with the knight gone from f6 her way is open.',
                ru: 'Ферзь грозит матом на f7, но чёрный ферзь просто возьмёт коня g5: с f6 конь ушёл, и дорога ему открыта.',
                kk: 'Уәзір f7 шаршысында мат қаупін төндіреді, бірақ қара уәзір g5 шаршысындағы атыңызды ала салады: f6 шаршысындағы ат кетіп, оның жолы ашылған.',
              },
            },
          ],
        },
        {
          san: 'Kxf7',
          text: {
            en: 'There is nothing better: queen and rook were attacked. The king now stands on the open diagonal, and his own knight on d5 is pinned.',
            ru: 'Лучшего нет: под боем были и ферзь, и ладья. Теперь король стоит на открытой диагонали, а его конь d5 связан.',
            kk: 'Бұдан жақсысы жоқ: уәзір де, тура да шабуыл астында еді. Енді патша ашық диагональда тұр, ал d5 шаршысындағы қара ат байланған.',
          },
          arrows: [['c4', 'f7']],
          squares: ['d5', 'f7'],
        },
        {
          san: 'Qf3+',
          lead: {
            en: 'Give a check that attacks the pinned knight at the same time.',
            ru: 'Дайте шах, который заодно нападёт на связанного коня.',
            kk: 'Байланған атқа да шабуыл жасайтын шах беріңіз.',
          },
          text: {
            en: 'One move, two aims: check, and a second attack on d5. A quiet move here would let the king step back to g8, and you would simply be a knight down.',
            ru: 'Один ход, две цели: шах и второе нападение на d5. Спокойный ход дал бы королю уйти на g8, и вы остались бы без коня и без атаки.',
            kk: 'Бір жүріс, екі мақсат: шах және d5 шаршысындағы атқа екінші шабуыл. Асықпай жүрсеңіз, патша g8 шаршысына кетіп қалар еді де, сіз атсыз, шабуылсыз қалар едіңіз.',
          },
          arrows: [
            ['f3', 'f7'],
            ['f3', 'd5'],
          ],
        },
        {
          san: 'Ke6',
          text: {
            en: 'The king himself has to guard the knight: on any other square he would lose it at once. So he walks into the middle of the board on move seven.',
            ru: 'Королю приходится самому защищать коня: с любого другого поля он его тут же потеряет. И вот на седьмом ходу король стоит посреди доски.',
            kk: 'Патша атты өзі қорғауға мәжбүр: басқа шаршыға барса, одан бірден айырылады. Сөйтіп, жетінші жүрісте-ақ патша тақтаның ортасында тұр.',
          },
          arrows: [['e6', 'd5']],
          squares: ['e6'],
        },
        {
          san: 'Nc3',
          lead: {
            en: 'The knight on d5 is pinned and cannot run. Attack it once more with a new piece.',
            ru: 'Конь d5 связан и не убежит. Нападите на него ещё раз — новой фигурой.',
            kk: 'd5 шаршысындағы ат байланған, қаша алмайды. Оған жаңа таспен тағы бір рет шабуыл жасаңыз.',
          },
          text: {
            en: 'Now three pieces attack d5: bishop, queen and knight. An attack lives as long as pieces come out with a threat; one more check would only help the king to run. If the other knight goes to e7 to protect its friend, play d4.',
            ru: 'Теперь на d5 бьют трое: слон, ферзь и конь. Атака живёт, пока фигуры выходят с угрозой, а лишний шах только помог бы королю убежать. Если второй конь защитит собрата с e7, играйте d4.',
            kk: 'Енді d5 шаршысына үш тас шабуыл жасап тұр: піл, уәзір және ат. Тастар қауіп төндіріп шықса, шабуыл жалғасады, ал артық шах патшаның қашуына ғана көмектеседі. Екінші ат e7 шаршысынан серігін қорғаса, d4 жүріңіз.',
          },
          arrows: [
            ['c3', 'd5'],
            ['f3', 'd5'],
            ['c4', 'd5'],
          ],
        },
        {
          san: 'Nb4',
          text: {
            en: 'The other knight comes to help on d5, and it has a threat of its own: to take on c2 with check and then the rook in the corner.',
            ru: 'Второй конь спешит на помощь к d5, и у него есть своя угроза: взять на c2 с шахом, а потом забрать ладью в углу.',
            kk: 'Екінші ат d5 шаршысына көмекке келді, оның өз қаупі де бар: c2 сарбазын шахпен алып, содан кейін бұрыштағы тураны алмақ.',
          },
          arrows: [
            ['b4', 'c2'],
            ['b4', 'd5'],
          ],
          squares: ['c2'],
        },
        {
          san: 'Bb3',
          lead: {
            en: 'Cover c2 against the knight without giving up the pin on d5.',
            ru: 'Прикройте c2 от коня, но не отпускайте связку на d5.',
            kk: 'c2 сарбазын аттан қорғаңыз, бірақ d5 шаршысындағы байламды жібермеңіз.',
          },
          text: {
            en: 'The bishop does two jobs from b3: it protects c2 and still pins the knight. Leave the diagonal, and the knight on d5 is free, with the attack at an end.',
            ru: 'С b3 слон делает сразу два дела: защищает c2 и по-прежнему держит коня в связке. Уйдите с этой диагонали — и конь d5 освободится, а с ним кончится и атака.',
            kk: 'b3 шаршысынан піл екі іс атқарады: c2 сарбазын қорғайды және атты байлап тұра береді. Бұл диагональдан кетсеңіз, d5 шаршысындағы ат босайды, шабуыл да бітеді.',
          },
          arrows: [
            ['b3', 'c2'],
            ['b3', 'e6'],
          ],
          also: [
            {
              san: 'O-O',
              text: {
                en: 'First the king, and let Black take on c2. The line protects the pawn and leaves Black without that check.',
                ru: 'Сначала король, а чёрные пусть берут на c2. В этом варианте пешку защищают и не дают чёрным сделать ничего с темпом.',
                kk: 'Алдымен патша, ал қаралар c2 сарбазын ала берсін. Бұл нұсқада сарбаз қорғалып, қараларға ондай мүмкіндік берілмейді.',
              },
            },
          ],
        },
        {
          san: 'c6',
          text: {
            en: 'One more guard for d5, a pawn this time. Three attackers, four defenders: you need to remove one of them.',
            ru: 'Ещё один защитник для d5, на этот раз пешка. Нападают трое, защищают больше: значит, одного защитника надо прогнать.',
            kk: 'd5 шаршысына тағы бір қорғаушы, бұл жолы — сарбаз. Шабуылдайтыны үшеу, қорғайтыны одан көп: демек, бір қорғаушыны қуып жіберу керек.',
          },
          arrows: [['c6', 'd5']],
          squares: ['d5'],
        },
        {
          san: 'a3',
          lead: {
            en: 'One of the guards of d5 stands within reach of a pawn. Drive it away.',
            ru: 'Одного из защитников d5 можно достать пешкой. Прогоните его.',
            kk: 'd5 шаршысын қорғап тұрған тастың біріне сарбазыңыз жетеді. Оны қуып жіберіңіз.',
          },
          text: {
            en: 'The knight on b4 must go, and d5 loses a defender. If it takes on c2, your bishop takes it: a pawn for a knight, and the king is still in the open.',
            ru: 'Коню b4 надо уходить, и d5 теряет защитника. Если он возьмёт на c2, его заберёт слон: конь за пешку, а король всё так же под огнём.',
            kk: 'b4 шаршысындағы ат кетуге мәжбүр, сонда d5 бір қорғаушысынан айырылады. Егер ол c2 сарбазын алса, піл оны алады: бір сарбаз үшін ат, ал патша бәрібір ашықта тұр.',
          },
          arrows: [['a3', 'b4']],
          squares: ['b4'],
        },
        {
          san: 'Na6',
          text: {
            en: 'The knight steps to the edge, where it guards nothing that matters. Now count again at d5: the balance has changed.',
            ru: 'Конь отошёл на край доски, где ничего важного не защищает. Посчитайте на d5 ещё раз: расклад изменился.',
            kk: 'Ат тақтаның шетіне кетті, ол жерден маңызды ештеңені қорғай алмайды. d5 шаршысындағы күшті қайта санаңыз: жағдай өзгерді.',
          },
          squares: ['a6', 'd5'],
        },
        {
          san: 'Nxd5',
          lead: {
            en: 'The pinned knight has lost a guard. Open up the king.',
            ru: 'Связанный конь лишился защитника. Вскрывайте короля.',
            kk: 'Байланған ат бір қорғаушысынан айырылды. Патшаның алдын ашыңыз.',
          },
          text: {
            en: 'You exchange the piece that sheltered the king. After the pawn takes back, d4 opens the rest: bishop, queen and rooks all have a way to him, and most of the black pieces still stand at home.',
            ru: 'Вы размениваете фигуру, за которой прятался король. Чёрные возьмут пешкой, и тогда d4 вскроет остальное: у слона, ферзя и ладей будет дорога к королю, а почти все фигуры чёрных ещё дома.',
            kk: 'Патша тасаланып тұрған тасты айырбастайсыз. Қаралар сарбазбен алған соң, d4 жүрісі қалғанын ашады: пілге, уәзірге және тураларға патшаға жол шығады, ал қара тастардың көбі әлі орнында тұр.',
          },
          arrows: [
            ['b3', 'e6'],
            ['d2', 'd4'],
          ],
          squares: ['e6'],
        },
      ],
      end: {
        text: {
          en: 'The pawn from c6 will take on d5. Then you are a knight down for a pawn, with a king in the middle to play against: answer d4 and castle, because every open line helps you, and the pawn on d5 will fall as well. Do not exchange queens while the attack lasts.',
          ru: 'Пешка c6 возьмёт на d5. За коня у вас тогда пешка и король соперника посреди доски. Играйте d4 и рокируйтесь: каждая открытая линия работает на вас, а пешка d5 вряд ли устоит. Пока идёт атака, не меняйте ферзей.',
          kk: 'c6 сарбазы d5 шаршысында алады. Сонда ат үшін сізде бір сарбаз бар, ал қарсыластың патшасы тақтаның ортасында тұр. d4 деп жүріп, рокировка жасаңыз: әр ашық жол сізге көмектеседі, d5 сарбазы да көпке шыдамайды. Шабуыл жүріп жатқанда уәзірлерді айырбастамаңыз.',
        },
        arrows: [
          ['d2', 'd4'],
          ['f3', 'd5'],
          ['e1', 'g1'],
        ],
      },
    },
    {
      id: 'two-knights',
      kind: 'line',
      title: {
        en: 'When Black knows it: 5…Na5',
        ru: 'Если чёрные знают ответ: 5…Кa5',
        kk: 'Қаралар жауабын білсе: 5…Кa5',
      },
      about: {
        en: 'The same jump to g5, but Black does not take on d5: the knight goes to a5 and attacks your bishop. There is no quick mate now. You keep an extra pawn, and Black gets out the pieces faster.',
        ru: 'Тот же прыжок на g5, но чёрные не берут на d5: конь идёт на a5 и нападает на слона. Быстрого мата уже не будет. У вас останется лишняя пешка, а чёрные быстрее разовьют фигуры.',
        kk: 'Ат сол бұрынғыдай g5 шаршысына секіреді, бірақ қаралар d5 сарбазын алмайды: аты a5 шаршысына барып, пілге шабуыл жасайды. Тез мат болмайды. Сізде бір сарбаз артық қалады, ал қаралар тастарын тезірек өрістетеді.',
      },
      from: { line: 'fried-liver', move: '5. exd5' },
      moves: [
        {
          san: 'Na5',
          text: {
            en: 'The right answer. The knight leaves the attacked square and hits the bishop, the piece your whole attack on f7 stands on.',
            ru: 'Верный ответ. Конь ушёл из-под боя и сам напал на слона, а на этом слоне держится вся ваша атака на f7.',
            kk: 'Дұрыс жауап. Ат шабуылдан шығып, өзі пілге шабуыл жасады, ал f7 сарбазына шабуылыңыз түгел осы пілге сүйенеді.',
          },
          arrows: [['a5', 'c4']],
          squares: ['c4'],
        },
        {
          san: 'Bb5+',
          lead: {
            en: 'The bishop has to leave c4. Find it a square from which it gives check.',
            ru: 'Слону надо уходить с c4. Найдите ему поле, откуда он даст шах.',
            kk: 'Піл c4 шаршысынан кетуі керек. Оған шах беретін шаршы табыңыз.',
          },
          text: {
            en: 'The bishop gets away with check, so Black must answer the check and cannot use the move for something better. A quiet retreat would give Black that move.',
            ru: 'Слон ушёл с шахом: чёрным придётся защищаться от него, и лишнего хода у них не будет. Спокойное отступление этот ход им подарило бы.',
            kk: 'Піл шахпен кетті: қаралар шахтан қорғануға мәжбүр, артық жүріс жасай алмайды. Жай ғана шегінсеңіз, ол жүрісті оларға сыйлаған болар едіңіз.',
          },
          arrows: [['b5', 'e8']],
          squares: ['e8'],
        },
        {
          san: 'c6',
          text: {
            en: 'Black gives a second pawn for a while. When you take it, lines open for the black rook and queen, and your bishop is attacked again.',
            ru: 'Чёрные на время отдают вторую пешку. Когда вы её возьмёте, откроются линии для их ладьи и ферзя, а ваш слон снова попадёт под удар.',
            kk: 'Қаралар уақытша екінші сарбазын береді. Оны алсаңыз, қара тура мен уәзірге жолдар ашылады, ал піліңіз қайтадан шабуыл астында қалады.',
          },
          arrows: [['c6', 'b5']],
          squares: ['c6'],
        },
        {
          san: 'dxc6',
          lead: {
            en: 'The pawn that covers the check also attacks your bishop. Take it.',
            ru: 'Пешка, которая закрылась от шаха, напала и на слона. Возьмите её.',
            kk: 'Шахты жапқан сарбаз пілге де шабуыл жасап тұр. Оны алыңыз.',
          },
          text: {
            en: 'You take before the bishop has to move. Draw it back at once, and Black takes on d5 with the pawn: the material is level again and the black centre is large.',
            ru: 'Вы берёте раньше, чем слону приходится уходить. Отступите сразу — и чёрные возьмут пешкой на d5: материал снова равен, а центр у них большой.',
            kk: 'Піл кетуге мәжбүр болғанша сіз алып үлгересіз. Бірден шегінсеңіз, қаралар d5 сарбазын сарбазымен алады: материал теңеледі, ал олардың орталығы үлкен болады.',
          },
          arrows: [['c6', 'b7']],
        },
        {
          san: 'bxc6',
          text: {
            en: 'The pawn takes back and hits the bishop. Black is a pawn down and gets something for it: open lines and moves with gain of time.',
            ru: 'Пешка взяла назад и напала на слона. У чёрных не хватает пешки, но кое-что они за неё получили: открытые линии и ходы с нападением.',
            kk: 'Сарбаз қайтарып алып, пілге шабуыл жасады. Қаралардың бір сарбазы кем, бірақ оның орнына бірдеңе алды: ашық жолдар және шабуылмен жасалатын жүрістер.',
          },
          arrows: [
            ['c6', 'b5'],
            ['a8', 'b8'],
          ],
        },
        {
          san: 'Bd3',
          lead: {
            en: 'The bishop must move again. Where does it cover e4, the way home for your knight?',
            ru: 'Слону опять уходить. Откуда он прикроет e4 — дорогу домой для вашего коня?',
            kk: 'Піл тағы кетуі керек. Ол атыңыздың үйге қайтар жолын, e4 шаршысын қай жерден қорғайды?',
          },
          text: {
            en: 'It looks clumsy to stand in front of your own pawn, but from here the bishop holds e4, and Black cannot push the e-pawn to shut your knight out. You will tidy up later with c3 and Bc2.',
            ru: 'Стоять перед своей пешкой некрасиво, зато отсюда слон держит e4, и чёрные не могут двинуть пешку e, чтобы отрезать вашего коня. Порядок наведёте потом: c3 и Сc2.',
            kk: 'Өз сарбазының алдында тұру ұсқынсыз көрінеді, есесіне піл осыдан e4 шаршысын ұстап тұр, сондықтан қаралар e сарбазын жылжытып, атыңыздың жолын кесе алмайды. Кейін c3 пен Сc2 арқылы ретке келтіресіз.',
          },
          arrows: [['d3', 'e4']],
          squares: ['e4'],
          also: [
            {
              san: 'Be2',
              text: {
                en: 'The older move, and still a good one. Black then chases the knight with h6 and the pawn on e5 rolls forward; from the square of this line the bishop prevents that.',
                ru: 'Старый и по-прежнему хороший ход. Чёрные тогда погонят коня ходом h6 и двинут пешку e5, а с поля из этого варианта слон этому мешает.',
                kk: 'Ескі, бірақ әлі де жақсы жүріс. Онда қаралар h6 жүрісімен атты қуып, e5 сарбазын жылжытады, ал бұл нұсқадағы шаршыдан піл оған кедергі жасайды.',
              },
            },
          ],
        },
        {
          san: 'Nd5',
          text: {
            en: 'The knight opens the way for the queen, and she attacks yours on g5. It also looks at f4, from where it would bother your bishop.',
            ru: 'Конь открыл дорогу ферзю, и тот напал на вашего коня g5. А ещё он смотрит на f4: оттуда он будет тревожить слона.',
            kk: 'Ат уәзіріне жол ашты, уәзір g5 шаршысындағы атыңызға шабуыл жасады. Ол f4 шаршысына да қарап тұр: сол жерден піліңізді мазаламақ.',
          },
          arrows: [
            ['d8', 'g5'],
            ['d5', 'f4'],
          ],
          squares: ['g5'],
        },
        {
          san: 'Nf3',
          lead: {
            en: 'Your knight is attacked. Go back to where it does something: a pawn there is worth looking at.',
            ru: 'Ваш конь под боем. Верните его туда, где есть работа: одна пешка стоит внимания.',
            kk: 'Атыңыз шабуыл астында. Оны пайдасы тиетін жерге қайтарыңыз: назар аударатын бір сарбаз бар.',
          },
          text: {
            en: 'Back home, and with an attack on e5: Black has to spend a move on defence. The knight has made three moves already, but you are a pawn up for them.',
            ru: 'Домой, и сразу с нападением на e5: чёрным нужен ход на защиту. Конь потратил три хода, зато пешка у вас лишняя.',
            kk: 'Үйге қайтты, әрі e5 сарбазына шабуыл жасады: қараларға қорғануға жүріс керек. Ат үш жүріс жұмсады, есесіне сізде бір сарбаз артық.',
          },
          arrows: [['f3', 'e5']],
        },
        {
          san: 'Bd6',
          text: {
            en: 'The bishop protects e5 and gets ready to castle. Notice that it looks along the diagonal to h2, where your king is about to live.',
            ru: 'Слон защитил e5, и чёрные готовы к рокировке. Обратите внимание: по диагонали он смотрит на h2, рядом с которой скоро поселится ваш король.',
            kk: 'Піл e5 сарбазын қорғады, қаралар рокировкаға дайын. Назар аударыңыз: ол диагональ бойымен h2 сарбазына қарап тұр, ал патшаңыз жақында соның қасына барады.',
          },
          arrows: [
            ['d6', 'e5'],
            ['e5', 'h2'],
          ],
        },
        {
          san: 'O-O',
          lead: {
            en: 'Black develops faster, so do not go hunting. What does your king need first?',
            ru: 'Чёрные развиваются быстрее, так что не увлекайтесь охотой. Что сначала нужно вашему королю?',
            kk: 'Қаралар тастарын тезірек өрістетіп жатыр, сондықтан олжаға қызықпаңыз. Алдымен патшаңызға не керек?',
          },
          text: {
            en: 'The king is safe, and the rook will soon stand on e1 against the pawn on e5. With lines this open a king left in the middle would cost you far more than the pawn you have won.',
            ru: 'Король в безопасности, а ладья скоро встанет на e1, против пешки e5. Когда открыто столько линий, король в центре обошёлся бы вам куда дороже выигранной пешки.',
            kk: 'Патша қауіпсіз, ақ тура жақында e1 шаршысына, e5 сарбазына қарсы тұрады. Осынша жол ашық кезде патшаны ортада қалдырсаңыз, ұтқан сарбазыңыздан әлдеқайда көп нәрседен айырыласыз.',
          },
          arrows: [
            ['f1', 'e1'],
            ['b1', 'c3'],
          ],
          wrong: [
            {
              san: 'Nxe5',
              text: {
                en: 'The pawn is protected: the bishop takes your knight. Greed is the danger in this line, because you are a pawn up already.',
                ru: 'Пешка защищена: слон возьмёт коня. В этом варианте опасна именно жадность: одна лишняя пешка у вас уже есть.',
                kk: 'Сарбаз қорғалған: піл атыңызды алады. Бұл нұсқада қауіпті нәрсе — ашкөздік: бір артық сарбазыңыз онсыз да бар.',
              },
            },
          ],
        },
      ],
      end: {
        text: {
          en: 'You are a pawn up, and Black has the freer game. So catch up: the knight to c3, the rook to e1. If Black takes your bishop on d3, take back with the pawn from c2 and you own the centre. Once all your pieces are out, the extra pawn begins to count.',
          ru: 'У вас лишняя пешка, а у чёрных более свободная игра. Поэтому догоняйте: коня на c3, ладью на e1. Если возьмут слона на d3, берите пешкой с c2 — и центр ваш. Когда выйдут все фигуры, лишняя пешка скажет своё слово.',
          kk: 'Сізде бір сарбаз артық, ал қаралардың ойыны еркінірек. Сондықтан қуып жетіңіз: атты c3 шаршысына, тураны e1 шаршысына қойыңыз. d3 шаршысындағы пілді алса, c2 сарбазымен алыңыз, сонда орталық сіздікі болады. Барлық тас шыққанда артық сарбаз өз күшін көрсетеді.',
        },
        arrows: [
          ['b1', 'c3'],
          ['f1', 'e1'],
          ['c2', 'd3'],
        ],
      },
    },
    {
      id: 'knight-d4-trap',
      kind: 'trap',
      title: {
        en: 'A trap for you: 3…Nd4',
        ru: 'Ловушка для вас: 3…Кd4',
        kk: 'Сізге құрылған тұзақ: 3…Кd4',
      },
      about: {
        en: 'Black leaves the pawn on e5 for you to take. Whoever takes it often loses within seven moves. You leave it alone, and then the trap turns against Black.',
        ru: 'Чёрные нарочно оставляют вам пешку e5. Кто её берёт, часто проигрывает за семь ходов. Вы её не тронете, и тогда ловушка обернётся против самих чёрных.',
        kk: 'Қаралар e5 сарбазын сізге әдейі қалдырады. Оны алған ойыншы көбіне жеті жүрісте жеңіледі. Сіз оған тиіспейсіз, сонда тұзақ қаралардың өзіне зиян болады.',
      },
      from: { line: 'main', move: '3. Bc4' },
      moves: [
        {
          san: 'Nd4',
          mistake: true,
          text: {
            en: 'Bait: the pawn on e5 hangs, and if your knight takes it, the queen comes to g5 and attacks knight and g2 at once. As a move it is bad: a piece has moved twice and nothing else is out.',
            ru: 'Приманка: пешка e5 висит, но если её возьмёт конь, ферзь выйдет на g5 и нападёт сразу на коня и на g2. Сам по себе ход плохой: конь сходил дважды, а остальные фигуры дома.',
            kk: 'Бұл — жем: e5 сарбазы қорғаусыз, бірақ оны ат алса, уәзір g5 шаршысына шығып, атқа да, g2 сарбазына да шабуыл жасайды. Жүрістің өзі нашар: ат екі рет жүрді, ал басқа тастар орнында тұр.',
          },
          arrows: [
            ['d4', 'f3'],
            ['d8', 'g5'],
            ['g5', 'g2'],
          ],
          squares: ['e5'],
        },
        {
          san: 'Nxd4',
          lead: {
            en: 'Leave the bait alone. The black knight has come out by itself: get rid of it.',
            ru: 'Приманку не трогайте. Чёрный конь вышел вперёд один — избавьтесь от него.',
            kk: 'Жемге тиіспеңіз. Қара ат алға жалғыз шықты: одан құтылыңыз.',
          },
          text: {
            en: 'You exchange the only black piece that has moved. All its moves are lost, no trick is left, and the pawn that takes back will stand alone on d4.',
            ru: 'Вы меняете единственную фигуру, которой чёрные ходили. Все её ходы пропали, фокусов больше нет, а пешка, которая возьмёт назад, окажется на d4 одна.',
            kk: 'Қаралардың қозғалған жалғыз тасын айырбастайсыз. Оның барлық жүрісі босқа кетті, айла қалмады, ал қайтарып алатын сарбаз d4 шаршысында жалғыз қалады.',
          },
          squares: ['d4'],
          also: [
            {
              san: 'O-O',
              text: {
                en: 'The king is safe and the bait stays where it is. Taking the knight is simpler, because then there is nothing left to watch.',
                ru: 'Король в безопасности, приманка не тронута. Но взять коня проще: тогда и следить больше не за чем.',
                kk: 'Патша қауіпсіз, жемге тиілген жоқ. Бірақ атты алу оңайырақ: онда қадағалайтын ештеңе қалмайды.',
              },
            },
          ],
          wrong: [
            {
              san: 'Nxe5',
              text: {
                en: 'This is the trap. The queen goes to g5 and attacks your knight and g2. If the knight takes on f7, she takes on g2, and a few moves later the black knight mates on f3.',
                ru: 'Это и есть ловушка. Ферзь выйдет на g5 и нападёт на коня и на g2. Если конь возьмёт на f7, ферзь возьмёт на g2, а через пару ходов чёрный конь поставит мат с f3.',
                kk: 'Тұзақ дегеніміз осы. Уәзір g5 шаршысына шығып, атқа және g2 сарбазына шабуыл жасайды. Ат f7 сарбазын алса, уәзір g2 сарбазын алады, бірер жүрістен кейін қара ат f3 шаршысынан мат қояды.',
              },
            },
          ],
        },
        {
          san: 'exd4',
          text: {
            en: 'The pawn takes back and has gone far from the others: no black pawn can protect it soon. And no black piece is out after four moves.',
            ru: 'Пешка взяла назад и ушла далеко от своих: другие пешки её скоро не защитят. А ведь после четырёх ходов у чёрных не вышла ни одна фигура.',
            kk: 'Сарбаз қайтарып алып, өзгелерден алысқа кетіп қалды: оны басқа қара сарбаздар жақын арада қорғай алмайды. Төрт жүрістен кейін қаралардың бірде-бір тасы ойынға шыққан жоқ.',
          },
          squares: ['d4'],
        },
        {
          san: 'O-O',
          lead: {
            en: 'You are ahead in development. Finish the most urgent job before you attack.',
            ru: 'Вы впереди в развитии. Прежде чем атаковать, закончите самое срочное дело.',
            kk: 'Тастарыңыз тезірек өрістеді. Шабуылдамас бұрын ең шұғыл істі бітіріңіз.',
          },
          text: {
            en: 'Your king is safe while the black one still needs three moves for it. The e-file is half open now, and the rook will soon use that.',
            ru: 'Ваш король уже в безопасности, а чёрному до этого ещё три хода. Вертикаль e теперь полуоткрыта, и скоро этим воспользуется ладья.',
            kk: 'Патшаңыз қауіпсіз, ал қара патшаға әлі үш жүріс керек. e тік жолы енді жартылай ашық, ақ тура жақында соны пайдаланады.',
          },
          arrows: [['f1', 'e1']],
        },
        {
          san: 'Nf6',
          text: {
            en: 'Black begins to catch up and attacks e4. Your king has left the file, so you can meet it with a rook.',
            ru: 'Чёрные начинают догонять и нападают на e4. Король с вертикали уже ушёл, так что ответить можно ладьёй.',
            kk: 'Қаралар қуып жетуге кірісіп, e4 сарбазына шабуыл жасады. Патшаңыз бұл тік жолдан кеткен, сондықтан турамен жауап беруге болады.',
          },
          arrows: [['f6', 'e4']],
          squares: ['e4'],
        },
        {
          san: 'Re1',
          lead: {
            en: 'Protect e4 with a piece that looks further along the file, at the king.',
            ru: 'Защитите e4 фигурой, которая смотрит дальше по вертикали — на короля.',
            kk: 'e4 сарбазын тік жолдың ар жағындағы патшаға да қарап тұратын таспен қорғаңыз.',
          },
          text: {
            en: 'The pawn is protected, and it now threatens to go to e5: it would hit the knight, and behind it the rook looks at the king on e8.',
            ru: 'Пешка защищена и сама грозит пойти на e5: там она нападёт на коня, а за ней ладья смотрит на короля e8.',
            kk: 'Сарбаз қорғалды, енді өзі e5 шаршысына жүрмек: сол жерде атқа шабуыл жасайды, ал артындағы тура e8 шаршысындағы патшаға қарап тұр.',
          },
          arrows: [
            ['e4', 'e5'],
            ['e1', 'e4'],
          ],
          also: [
            {
              san: 'd3',
              text: {
                en: 'This protects the pawn just as well. The rook does more: with it behind the pawn, the step to e5 becomes a threat.',
                ru: 'Пешку это защищает не хуже. Но ладья делает больше: когда она стоит за пешкой, ход e5 становится угрозой.',
                kk: 'Бұл да сарбазды жақсы қорғайды. Бірақ тура көбірек іс атқарады: ол сарбаздың артында тұрса, e5 жүрісі қауіпке айналады.',
              },
            },
          ],
        },
        {
          san: 'd6',
          text: {
            en: 'Black stops the pawn from going to e5 and lets the bishop out. But the pawn on d4 is still alone.',
            ru: 'Чёрные не пускают пешку на e5 и открывают дорогу слону. Но пешка d4 так и стоит одна.',
            kk: 'Қаралар сарбазды e5 шаршысына жібермей, пілге жол ашты. Бірақ d4 сарбазы сол күйі жалғыз тұр.',
          },
          arrows: [['d6', 'e5']],
          squares: ['d4'],
        },
        {
          san: 'c3',
          lead: {
            en: 'The pawn on d4 has no friends. Attack it with one of yours.',
            ru: 'У пешки d4 нет помощников. Нападите на неё своей пешкой.',
            kk: 'd4 сарбазының көмекшісі жоқ. Оған өз сарбазыңызбен шабуыл жасаңыз.',
          },
          text: {
            en: 'The pawn on d4 cannot be held. If it takes on c3, your knight takes back and comes out for free; if it stays, you win it.',
            ru: 'Пешку d4 не удержать. Возьмёт она на c3 — ваш конь возьмёт в ответ и даром вступит в игру, останется — вы её заберёте.',
            kk: 'd4 сарбазын сақтап қалу мүмкін емес. Ол c3 сарбазын алса, атыңыз қайтарып алып, ойынға тегін қосылады, ал орнында қалса, сіз оны аласыз.',
          },
          arrows: [
            ['c3', 'd4'],
            ['b1', 'c3'],
          ],
          squares: ['d4'],
        },
        {
          san: 'Be7',
          text: {
            en: 'Black lets the pawn go and hurries to castle, before your rook on the e-file becomes dangerous.',
            ru: 'Чёрные отдают пешку и спешат рокироваться, пока ваша ладья на вертикали e не стала опасной.',
            kk: 'Қаралар сарбазын беріп, e тік жолындағы тураңыз қауіпті болып кеткенше рокировка жасауға асығады.',
          },
          arrows: [['e8', 'g8']],
        },
        {
          san: 'cxd4',
          lead: {
            en: 'Nobody has protected the lonely pawn. Take what is yours.',
            ru: 'Одинокую пешку так и не защитили. Заберите её.',
            kk: 'Жалғыз сарбазды ешкім қорғамады. Оны алыңыз.',
          },
          text: {
            en: 'A pawn up, and two pawns side by side in the centre: they keep every black piece off c5, d5 and e5. That is what the bait has cost Black.',
            ru: 'Лишняя пешка, и ещё две пешки стоят рядом в центре: они не пускают чёрные фигуры на c5, d5 и e5. Вот во что чёрным обошлась приманка.',
            kk: 'Бір сарбаз артық, оған қоса екі сарбаз орталықта қатар тұр: олар қара тастарды c5, d5 және e5 шаршыларына жібермейді. Жем қараларға осынша қымбатқа түсті.',
          },
          squares: ['c5', 'd5', 'e5'],
        },
        {
          san: 'O-O',
          text: {
            en: 'The black king is safe at last. Black’s only hope of play is d5, against your two centre pawns.',
            ru: 'Наконец и чёрный король в безопасности. Вся надежда чёрных теперь на ход d5 против ваших центральных пешек.',
            kk: 'Ақыры қара патша да қауіпсіз. Енді қаралардың бар үміті — орталық сарбаздарыңызға қарсы d5 жүрісі.',
          },
          arrows: [['d6', 'd5']],
          squares: ['d5'],
        },
        {
          san: 'd3',
          lead: {
            en: 'Make your centre firm before Black strikes at it, and let the last bishop out.',
            ru: 'Укрепите центр, пока чёрные по нему не ударили, и выпустите последнего слона.',
            kk: 'Қаралар соққы бергенше орталықты нығайтып, соңғы пілге жол ашыңыз.',
          },
          text: {
            en: 'The pawn on e4 is protected once more, and the bishop on c1 is free. If d5 comes, you need not take: the bishop goes to b3 and the centre holds.',
            ru: 'У пешки e4 ещё один защитник, и слон c1 свободен. Если последует d5, брать не обязательно: слон отойдёт на b3, и центр устоит.',
            kk: 'e4 сарбазында тағы бір қорғаушы бар, c1 пілі босады. Қаралар d5 жүрсе, алу міндетті емес: піл b3 шаршысына шегінеді, ал орталық сақталады.',
          },
          arrows: [
            ['d3', 'e4'],
            ['c4', 'b3'],
          ],
          also: [
            {
              san: 'h3',
              text: {
                en: 'No black piece comes to g4. The pawn move of this line looks after e4 and the bishop first.',
                ru: 'На g4 никто не придёт. Но в этом варианте сначала заботятся о пешке e4 и о слоне.',
                kk: 'g4 шаршысына ешкім келмейді. Бірақ бұл нұсқада алдымен e4 сарбазы мен пілдің қамын ойлайды.',
              },
            },
          ],
        },
      ],
      end: {
        text: {
          en: 'You are a pawn up with a strong centre, and there is no danger left. Bring the knight to c3, then the bishop from c1. Exchange pieces when Black offers it: with fewer of them the extra pawn counts for more.',
          ru: 'У вас лишняя пешка, сильный центр и никаких опасностей. Выводите коня на c3, за ним слона c1. На размены соглашайтесь: чем меньше фигур, тем заметнее лишняя пешка.',
          kk: 'Сізде артық сарбаз бен мықты орталық бар, қауіп қалған жоқ. Атты c3 шаршысына, одан кейін c1 пілін шығарыңыз. Айырбас ұсынса, келісіңіз: тас азайған сайын артық сарбаздың салмағы өседі.',
        },
        arrows: [
          ['b1', 'c3'],
          ['c1', 'f4'],
        ],
      },
    },
  ],
};
