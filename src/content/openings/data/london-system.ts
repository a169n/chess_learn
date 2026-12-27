import type { Opening } from '../schema';

// The London System for White.
//
// Its lines: the main one with the pawns on d4, e3 and c3; the queen that comes to b6 for the pawn
// on b2; the exchange on g3, which opens the h-file; the knight that hunts the bishop from h5; and
// the set-up with the bishop on g7. The learner's first moves are the same in all of them.
export const opening: Opening = {
  id: 'london-system',
  summary: {
    en: 'One set-up against almost everything: bishop to f4, a firm centre, a knight on e5.',
    ru: 'Одна расстановка почти против всего: слон на f4, прочный центр, конь на e5.',
    kk: 'Барлығына дерлік бір орналасу: f4 шаршысында піл, мықты орталық, e5 шаршысында ат.',
  },
  idea: [
    {
      text: {
        en: 'The bishop leaves home first, and only then does the pawn go to e3. The other way round, that pawn would shut it in, and it would sit on c1 for half the game.',
        ru: 'Сначала из дома выходит слон и только потом пешка идёт на e3. Сделайте наоборот — и она запрёт его на c1 на полпартии.',
        kk: 'Үйден алдымен піл шығады, сарбаз e3 шаршысына содан кейін ғана жүреді. Керісінше болса, сарбаз оны c1 шаршысында жарты партия бойы қамап қояр еді.',
      },
      arrows: [['e2', 'e3']],
      squares: ['f4'],
    },
    {
      text: {
        en: 'Pawns on c3, d4 and e3 make a small pyramid that is hard to break. They stand on dark squares, so the other bishop gets the light ones, best of all d3.',
        ru: 'Пешки c3, d4 и e3 образуют пирамиду, которую трудно разбить. Они стоят на чёрных полях, поэтому белые поля достаются второму слону, а лучшее из них — d3.',
        kk: 'c3, d4 және e3 сарбаздары бұзу қиын шағын пирамида құрайды. Олар қара шаршыларда тұрады, сондықтан ақ шаршылар екінші пілге қалады, ең жақсысы — d3.',
      },
      arrows: [
        ['e2', 'e3'],
        ['c2', 'c3'],
        ['f1', 'd3'],
      ],
    },
    {
      text: {
        en: 'The point of it all is e5. The bishop and the d-pawn both cover it, and a knight that settles there looks at f7 and annoys everybody.',
        ru: 'Главное поле здесь — e5. Его держат и слон, и пешка d4, а конь, который там устроится, смотрит на f7 и мешает всем.',
        kk: 'Мұндағы басты шаршы — e5. Оны піл де, d4 сарбазы да бақылайды, ал сонда орныққан ат f7 сарбазына қарап, бәріне кедергі болады.',
      },
      arrows: [
        ['g1', 'f3'],
        ['f3', 'e5'],
        ['f4', 'e5'],
      ],
    },
    {
      text: {
        en: 'You may play the first moves almost without looking, but keep an eye on one thing: your bishop no longer guards b2, and the black queen knows the way there.',
        ru: 'Первые ходы можно делать почти не глядя, но об одном помните: слон больше не защищает b2, а чёрный ферзь знает туда дорогу.',
        kk: 'Алғашқы жүрістерді ойланбай дерлік жасауға болады, бірақ бір нәрсені ұмытпаңыз: піл енді b2 сарбазын қорғамайды, ал қара уәзір ол жерге баратын жолды біледі.',
      },
      arrows: [
        ['d8', 'b6'],
        ['b6', 'b2'],
      ],
      squares: ['b2'],
    },
  ],
  plans: {
    white: {
      at: { line: 'main', move: '10. f4' },
      text: {
        en: 'With the knight fixed on e5 you play on the king’s side. The queen goes by f3 to h3 and meets the bishop from d3 at h7; the other bishop finds new work on h4. Do not forget to castle on the way.',
        ru: 'Конь закреплён на e5, и вы играете на королевском фланге. Ферзь идёт через f3 на h3 и вместе со слоном d3 смотрит на h7, а второй слон найдёт работу на h4. И не забудьте по дороге рокироваться.',
        kk: 'Ат e5 шаршысына бекіді, енді патша қанатында ойнайсыз. Уәзір f3 арқылы h3 шаршысына барып, d3 пілімен бірге h7 сарбазына қарайды, ал екінші піл h4 шаршысынан жұмыс табады. Жолай рокировка жасауды ұмытпаңыз.',
      },
      arrows: [
        ['d1', 'f3'],
        ['f3', 'h3'],
        ['d3', 'h7'],
        ['g3', 'h4'],
      ],
    },
    black: {
      at: { line: 'main', move: '10. f4' },
      text: {
        en: 'Black must not wait. The knight jumps to e4 and shuts your bishop’s diagonal, the other one goes to e7 and f5, and the rook comes to c8, because on the c-file Black gets there first.',
        ru: 'Чёрным ждать нельзя. Один конь прыгает на e4 и закрывает диагональ вашему слону, другой идёт через e7 на f5, а ладья встаёт на c8: по вертикали c чёрные поспевают первыми.',
        kk: 'Қараларға күтуге болмайды. Бір ат e4 шаршысына секіріп, піліңіздің диагоналін жабады, екіншісі e7 арқылы f5 шаршысына барады, ал тура c8 шаршысына тұрады: c тік жолында қаралар бірінші үлгереді.',
      },
      arrows: [
        ['f6', 'e4'],
        ['a8', 'c8'],
        ['c6', 'e7'],
      ],
    },
  },
  lines: [
    {
      id: 'main',
      kind: 'main',
      title: {
        en: 'The pyramid and the knight on e5',
        ru: 'Пирамида и конь на e5',
        kk: 'Пирамида және e5 шаршысындағы ат',
      },
      about: {
        en: 'Black answers with the pawns on d5 and c5 and brings everything out in good order. You build the pyramid, keep your bishop alive and plant a knight on e5. This is the picture to remember: most of your London games will try to reach it.',
        ru: 'Чёрные ставят пешки на d5 и c5 и спокойно развиваются. Вы строите пирамиду, бережёте слона и сажаете коня на e5. Запомните эту картину: к ней вы будете стремиться почти в каждой лондонской партии.',
        kk: 'Қаралар d5 пен c5 сарбаздарын қойып, тастарын асықпай өрістетеді. Сіз пирамида құрып, пілді сақтап, e5 шаршысына ат қоясыз. Осы көріністі есте сақтаңыз: Лондон жүйесіндегі партияларыңыздың көбінде соған ұмтыласыз.',
      },
      moves: [
        {
          san: 'd4',
          lead: {
            en: 'Which centre pawn helps you to control e5 and frees the bishop on c1?',
            ru: 'Какая центральная пешка поможет держать e5 и освободит слона c1?',
            kk: 'Орталықтағы қай сарбаз e5 шаршысын бақылауға көмектесіп, c1 пілін босатады?',
          },
          text: {
            en: 'The pawn has the queen’s protection from birth and takes hold of e5, the square the whole system is built around. Besides, the bishop on c1 now sees f4.',
            ru: 'Пешку с рождения защищает ферзь, и она берёт под контроль e5: вокруг этого поля строится вся система. К тому же слону c1 теперь видно поле f4.',
            kk: 'Сарбазды басынан уәзір қорғайды, әрі ол бүкіл жүйенің өзегі болатын e5 шаршысын бақылауға алады. Оған қоса c1 піліне f4 шаршысы ашылды.',
          },
          arrows: [
            ['d4', 'e5'],
            ['c1', 'f4'],
          ],
          also: [
            {
              san: 'e4',
              text: {
                en: 'Just as strong, but it is the door to other openings. There the light-squared bishop comes out first, not the dark-squared one.',
                ru: 'Не менее сильно, но это дверь в другие дебюты. Там первым выходит белопольный слон, а не чернопольный.',
                kk: 'Күші одан кем емес, бірақ бұл — басқа дебюттердің есігі. Оларда қара шаршылы емес, ақ шаршылы піл бірінші шығады.',
              },
            },
          ],
        },
        {
          san: 'd5',
          text: {
            en: 'Black takes the same share and keeps your pawn off e4. The black queen has no way forward now, so later she will come out by b6.',
            ru: 'Чёрные берут свою долю и не пускают вашу пешку на e4. Их ферзю вперёд дороги нет, поэтому позже он выйдет через b6.',
            kk: 'Қаралар өз үлесін алып, сарбазыңызды e4 шаршысына жібермейді. Уәзірінің алды жабық, сондықтан ол кейін b6 арқылы шығады.',
          },
          arrows: [['d5', 'e4']],
        },
        {
          san: 'Bf4',
          lead: {
            en: 'Soon a pawn will stand on e3. Who has to be outside by then?',
            ru: 'Скоро на e3 встанет пешка. Кто должен успеть выйти до этого?',
            kk: 'Жақында e3 шаршысына сарбаз тұрады. Оған дейін кім сыртқа шығып үлгеруі керек?',
          },
          text: {
            en: 'Here is the London. The bishop goes out before the door on e3 closes and looks through e5 at c7. A developed bishop outside the pawns is what you play this system for.',
            ru: 'Вот и лондонская система. Слон выходит, пока дверь на e3 не закрылась, и сквозь e5 смотрит на c7. Ради активного слона впереди пешек её и играют.',
            kk: 'Міне, Лондон жүйесі. e3 есігі жабылмай тұрғанда піл шығып, e5 арқылы c7 сарбазына қарап тұр. Бұл жүйені сарбаздардың алдында тұрған белсенді піл үшін ойнайды.',
          },
          arrows: [
            ['f4', 'e5'],
            ['f4', 'c7'],
          ],
          also: [
            {
              san: 'Nf3',
              text: {
                en: 'Fine, and the bishop may follow at once. Sent first, it cannot be forgotten behind the pawn.',
                ru: 'Прекрасно, слон может выйти следом. Но если начать с него, вы точно не забудете его за пешкой.',
                kk: 'Өте жақсы, піл содан кейін шыға алады. Ал одан бастасаңыз, пілді сыртқа шығаруды ұмытып қалмайсыз.',
              },
            },
            {
              san: 'c4',
              text: {
                en: 'The Queen’s Gambit: you attack d5 at once and have more to learn. The London leaves that pawn alone and builds.',
                ru: 'Это ферзевый гамбит: вы сразу бьёте по d5, и учить придётся больше. Лондонская эту пешку не трогает, а строит.',
                kk: 'Бұл — уәзір гамбиті: d5 сарбазына бірден шабуыл жасайсыз, үйренетін нәрсе де көп. Ал Лондон жүйесі ол сарбазға тиіспей, өз орналасуын құрады.',
              },
            },
            {
              san: 'e3',
              text: {
                en: 'Nothing is wrong with it, except that your bishop on c1 has just been locked in. Let it out first.',
                ru: 'Ошибки здесь нет, вот только слона c1 вы сами заперли. Сначала выпустите его.',
                kk: 'Мұнда қате жоқ, тек c1 пілін өзіңіз қамап қойдыңыз. Алдымен оны шығарыңыз.',
              },
            },
          ],
        },
        {
          san: 'Nf6',
          text: {
            en: 'The knight holds e4. It also has an eye on h5: from there it could attack your bishop, so remember that jump.',
            ru: 'Конь держит e4. И ещё он косится на h5: оттуда можно напасть на вашего слона, так что запомните этот прыжок.',
            kk: 'Ат e4 шаршысын ұстап тұр. Ол h5 шаршысына да көз тастайды: сол жерден піліңізге шабуыл жасай алады, бұл секірісті есте сақтаңыз.',
          },
          arrows: [
            ['f6', 'e4'],
            ['f6', 'h5'],
          ],
        },
        {
          san: 'e3',
          lead: {
            en: 'The bishop is out, so the pyramid may begin. Which pawn supports d4 and lets the other bishop breathe?',
            ru: 'Слон снаружи, можно строить пирамиду. Какая пешка подопрёт d4 и даст вздохнуть второму слону?',
            kk: 'Піл сыртта, енді пирамида бастауға болады. Қай сарбаз d4 сарбазын тіреп, екінші пілге жол ашады?',
          },
          text: {
            en: 'One small pawn supports three things: the pawn on d4, the bishop on f4 and the plan to bring the other bishop to d3. While the knight is still on g1, the queen even watches h5.',
            ru: 'Одна маленькая пешка поддерживает сразу троих: пешку d4, слона f4 и второго слона, которому открылась дорога на d3. А пока конь на g1, ферзь ещё и следит за h5.',
            kk: 'Бір кішкентай сарбаз үшеуіне бірдей көмектеседі: d4 сарбазына, f4 піліне және d3 шаршысына жолы ашылған екінші пілге. Ал ат g1 шаршысында тұрғанда уәзір h5 шаршысын да бақылайды.',
          },
          arrows: [
            ['e3', 'd4'],
            ['e3', 'f4'],
            ['f1', 'd3'],
          ],
          also: [
            {
              san: 'Nf3',
              text: {
                en: 'Good, but then h5 is open to the black knight, for your own knight stands in the queen’s way. The pawn first is a touch more exact.',
                ru: 'Хорошо, но тогда чёрному коню открыто h5: ваш собственный конь заслонит ферзя. Сначала пешка — чуть точнее.',
                kk: 'Жақсы, бірақ онда қара атқа h5 шаршысы ашылады: өз атыңыз уәзірдің жолын жабады. Алдымен сарбазбен жүрген сәл дәлірек.',
              },
            },
          ],
        },
        {
          san: 'c5',
          text: {
            en: 'The most serious answer. Black attacks the head of your pyramid and frees b6 and a5 for the queen.',
            ru: 'Самый серьёзный ответ. Чёрные бьют по вершине вашей пирамиды и открывают ферзю поля b6 и a5.',
            kk: 'Ең маңызды жауап. Қаралар пирамидаңыздың ұшына соққы беріп, уәзіріне b6 мен a5 шаршыларын ашады.',
          },
          arrows: [['c5', 'd4']],
        },
        {
          san: 'c3',
          lead: {
            en: 'The top of your pyramid is attacked. Put the third stone under it.',
            ru: 'Верхушку пирамиды атакуют. Подложите под неё третий камень.',
            kk: 'Пирамиданың төбесіне шабуыл жасалды. Астына үшінші тасты қойыңыз.',
          },
          text: {
            en: 'Now, if Black takes on d4, you take back with a pawn, and a pawn stays in the centre. The pyramid is complete, and it even leaves c2 for the queen or the bishop.',
            ru: 'Теперь, если чёрные возьмут на d4, вы возьмёте пешкой, и в центре по-прежнему будет пешка. Пирамида готова, а на c2 ещё найдётся место для ферзя или слона.',
            kk: 'Енді қаралар d4 сарбазын алса, сарбазбен қайтарып аласыз, орталықта сарбазыңыз сақталады. Пирамида дайын, ал c2 шаршысында уәзірге не пілге орын бар.',
          },
          arrows: [
            ['c3', 'd4'],
            ['e3', 'd4'],
          ],
          also: [
            {
              san: 'dxc5',
              text: {
                en: 'Black needs a move or two to win the pawn back. But your centre pawn is gone, and e5 is no longer yours.',
                ru: 'Чтобы отыграть пешку, чёрным нужен ход-другой. Но ваша центральная пешка исчезла, и поле e5 больше не ваше.',
                kk: 'Сарбазды қайтару үшін қараларға бір-екі жүріс керек. Бірақ орталық сарбазыңыз жоғалды, e5 шаршысы енді сіздікі емес.',
              },
            },
          ],
          wrong: [
            {
              san: 'Bxb8',
              text: {
                en: 'Why give up the pride of your position for a knight that has not moved yet? The rook takes back, and c5 is still hanging over d4.',
                ru: 'Зачем отдавать гордость своей позиции за коня, который ещё не ходил? Ладья возьмёт назад, а угроза d4 никуда не делась.',
                kk: 'Позицияңыздың мақтанышын әлі қозғалмаған ат үшін берудің қажеті не? Тура қайтарып алады, ал d4 сарбазына қауіп сол күйі қалады.',
              },
            },
          ],
        },
        {
          san: 'Nc6',
          text: {
            en: 'A second attacker on d4, and a guard for e5. All of Black’s play turns against the centre; b2 will be the next target.',
            ru: 'Второй нападающий на d4 и сторож поля e5. Вся игра чёрных направлена против центра, а следующей целью станет b2.',
            kk: 'd4 сарбазына екінші шабуылшы, әрі e5 шаршысына күзетші. Қаралар бар күшін орталыққа жұмсайды, келесі нысана b2 болады.',
          },
          arrows: [
            ['c6', 'd4'],
            ['c6', 'e5'],
          ],
        },
        {
          san: 'Nd2',
          lead: {
            en: 'The queen’s knight has lost its usual square to a pawn. Where does it stand modestly and usefully?',
            ru: 'Ферзевый конь лишился обычного поля из-за пешки. Где он встанет скромно, но с пользой?',
            kk: 'Уәзір жағындағы аттың үйреншікті шаршысын сарбаз алып қойды. Ол қай жерде қарапайым, бірақ пайдалы тұрады?',
          },
          text: {
            en: 'The c3 square is taken by the pawn, and that is no loss: from d2 the knight supports its brother on f3 and can jump into e4 when a pawn is exchanged there.',
            ru: 'Поле c3 занято пешкой, и это не беда: с d2 конь подстрахует собрата на f3 и сможет прыгнуть на e4, когда там разменяются.',
            kk: 'c3 шаршысында сарбаз тұр, оқасы жоқ: d2 шаршысынан ат f3 шаршысындағы серігін қолдайды, ал e4 шаршысында айырбас болса, сонда секіре алады.',
          },
          arrows: [
            ['d2', 'f3'],
            ['d2', 'e4'],
          ],
        },
        {
          san: 'e6',
          text: {
            en: 'Black supports d5 and wants to offer you an exchange of bishops from d6. Black’s other bishop is left behind the pawns: yours is not, and that is the difference between the two camps.',
            ru: 'Чёрные укрепили d5 и хотят предложить размен слонов с d6. Зато второй их слон остался за пешками. Ваш — нет, и в этом разница между лагерями.',
            kk: 'Қаралар d5 сарбазын нығайтып, d6 шаршысынан піл айырбастауды ұсынбақ. Бірақ екінші пілі сарбаздардың артында қалды. Ал сіздікі сыртта: екі жақтың айырмасы осында.',
          },
          arrows: [
            ['e6', 'd5'],
            ['f8', 'd6'],
          ],
          squares: ['c8'],
        },
        {
          san: 'Ngf3',
          lead: {
            en: 'Bring one more piece to bear on e5, and clear the way for castling.',
            ru: 'Подведите к e5 ещё одну фигуру и освободите дорогу для рокировки.',
            kk: 'e5 шаршысына тағы бір тас жақындатып, рокировкаға жол ашыңыз.',
          },
          text: {
            en: 'Three pieces of yours now look at e5. The knight wants to live there one day, and it also covers d4. The move is exact in time, too: a moment ago it would have hidden h5 from the queen.',
            ru: 'Теперь на e5 смотрят трое ваших. Однажды конь туда вселится, а пока он защищает и d4. Мешать Кh5 ферзь больше не может, но к этому прыжку вы готовы.',
            kk: 'Енді e5 шаршысына үш тасыңыз қарап тұр. Ат бір күні сонда орнығады, әзірге d4 сарбазын да қорғайды. Уәзір Кh5 жүрісіне енді кедергі бола алмайды, бірақ сіз оған дайынсыз.',
          },
          arrows: [
            ['f3', 'e5'],
            ['f4', 'e5'],
            ['d4', 'e5'],
          ],
          also: [
            {
              san: 'Bd3',
              text: {
                en: 'A good square, and the bishop comes there anyway. The knight goes first so that e5 is under guard before the bishops meet on d6.',
                ru: 'Хорошее поле, слон туда и придёт. Но сначала конь: пусть e5 будет под охраной раньше, чем слоны встретятся на d6.',
                kk: 'Жақсы шаршы, піл бәрібір сонда барады. Бірақ алдымен ат: d6 шаршысында пілдер кездескенше e5 шаршысы күзетте болсын.',
              },
            },
          ],
        },
        {
          san: 'Bd6',
          text: {
            en: 'Black offers an exchange: your bishop on f4 is the piece that bothers them most. It is your turn to say on whose terms.',
            ru: 'Чёрные предлагают размен: слон f4 мешает им больше всех. На чьих условиях он состоится, решать вам.',
            kk: 'Қаралар айырбас ұсынды: оларға ең көп кедергі болатыны — f4 піліңіз. Оның қандай шартпен болатынын сіз шешесіз.',
          },
          arrows: [['d6', 'f4']],
        },
        {
          san: 'Bg3',
          lead: {
            en: 'The bishops face each other. Let Black exchange, but so that your rook gets something out of it.',
            ru: 'Слоны стоят друг против друга. Пусть меняются чёрные, но так, чтобы ладье от этого была польза.',
            kk: 'Пілдер бетпе-бет тұр. Айырбасты қаралар жасасын, бірақ одан тураңызға пайда болсын.',
          },
          text: {
            en: 'You step back and say: take it if you like. On g3 the h-pawn recaptures, and your rook on h1 suddenly has an open road to h7. Taking yourself would only help the black queen out to d6.',
            ru: 'Вы отходите и словно говорите: берите, если хотите. На g3 возьмёт пешка h, и у ладьи h1 вдруг откроется дорога к h7. Если бы вы взяли сами, то только помогли бы ферзю выйти на d6.',
            kk: 'Шегініп, «қаласаңыз, алыңыз» дегендей боласыз. g3 шаршысында h сарбазы қайтарып алады да, h1 турасына h7 шаршысына дейін жол ашылады. Өзіңіз алсаңыз, қара уәзірдің d6 шаршысына шығуына көмектесер едіңіз.',
          },
          arrows: [
            ['h2', 'g3'],
            ['h1', 'h7'],
          ],
          squares: ['g3'],
          also: [
            {
              san: 'Bxd6',
              text: {
                en: 'The queen takes back and you go on with the other bishop. The retreat keeps more life in the game.',
                ru: 'Ферзь возьмёт назад, а вы выведете второго слона. Но отступление сохраняет в игре больше жизни.',
                kk: 'Уәзір қайтарып алады, сіз екінші пілді шығарасыз. Ал шегінсеңіз, ойын қызығырақ болады.',
              },
            },
          ],
        },
        {
          san: 'O-O',
          text: {
            en: 'Black castles and leaves your bishop alone. Now the h-file is closed for the time being, but it is clear which way your pieces will be looking.',
            ru: 'Чёрные рокировались и слона не тронули. Вертикаль h пока закрыта, но уже ясно, куда будут смотреть ваши фигуры.',
            kk: 'Қаралар рокировка жасап, пілге тимеді. h тік жолы әзірге жабық, бірақ тастарыңыздың қай жаққа қарайтыны белгілі болды.',
          },
          arrows: [['f8', 'e8']],
          squares: ['h7'],
        },
        {
          san: 'Bd3',
          lead: {
            en: 'The black king has shown you his address. Send your bishop to look at it.',
            ru: 'Чёрный король назвал свой адрес. Пошлите туда взгляд слона.',
            kk: 'Қара патша мекенжайын айтты. Піліңіз сонда қарап тұрсын.',
          },
          text: {
            en: 'The bishop takes aim at h7, and everything is out on the king’s side. Had the knight jumped to e5 before this, Black would exchange on d4 and attack it with the queen from c7.',
            ru: 'Слон целится в h7, и королевский фланг развит. Если бы конь прыгнул на e5 раньше, чёрные разменялись бы на d4 и ферзём с c7 напали бы на него.',
            kk: 'Піл h7 сарбазын көздеді, патша қанатындағы тастар шықты. Ат e5 шаршысына бұрын секірсе, қаралар d4 шаршысында айырбастап, уәзірімен c7 шаршысынан сол атқа шабуыл жасар еді.',
          },
          arrows: [['d3', 'h7']],
        },
        {
          san: 'b6',
          text: {
            en: 'The locked-in bishop looks for another exit, on b7. Meanwhile nothing has disturbed e5.',
            ru: 'Запертый слон ищет другой выход — через b7. А полю e5 тем временем никто не помешал.',
            kk: 'Қамалған піл b7 арқылы басқа жол іздейді. Ал e5 шаршысына әзірге ешкім кедергі жасаған жоқ.',
          },
          arrows: [
            ['c8', 'b7'],
            ['b6', 'c5'],
          ],
        },
        {
          san: 'Ne5',
          lead: {
            en: 'All is ready for the leap that the whole system was built for.',
            ru: 'Всё готово для прыжка, ради которого строилась эта система.',
            kk: 'Бүкіл жүйе арнап құрылған секіріске бәрі дайын.',
          },
          text: {
            en: 'The knight is home. If the other black knight takes it, your d-pawn takes back and forks bishop and knight, on d6 and f6. That is why Black has to put up with it.',
            ru: 'Конь на месте. Если его возьмёт конь c6, ваша пешка возьмёт назад и нападёт сразу на слона d6 и на коня f6. Вот почему чёрным приходится его терпеть.',
            kk: 'Ат өз орнында. Оны c6 шаршысындағы ат алса, сарбазыңыз қайтарып алып, d6 пілі мен f6 шаршысындағы атқа бірден шабуыл жасайды. Сондықтан қаралар оған шыдауға мәжбүр.',
          },
          arrows: [
            ['e5', 'c6'],
            ['e5', 'f7'],
            ['d4', 'e5'],
          ],
          also: [
            {
              san: 'O-O',
              text: {
                en: 'Good, the king is safe. Black then has a move to fight for e5; the jump comes while nothing stands in its way.',
                ru: 'Хорошо, король в безопасности. Но тогда у чёрных есть ход, чтобы побороться за e5, а сейчас прыжку никто не мешает.',
                kk: 'Жақсы, патша қауіпсіз. Бірақ онда қараларға e5 шаршысы үшін күресуге бір жүріс беріледі, ал қазір секіріске ешкім кедергі емес.',
              },
            },
            {
              san: 'Qe2',
              text: {
                en: 'A solid move that prepares e4. It is another plan for the same position; the knight’s jump is the one that belongs to this line.',
                ru: 'Крепкий ход, он готовит e4. Это другой план в той же позиции, а в нашем варианте прыгает конь.',
                kk: 'Берік жүріс, ол e4 жүрісін дайындайды. Бұл — сол позициядағы басқа жоспар, ал біздің нұсқада ат секіреді.',
              },
            },
          ],
        },
        {
          san: 'Bb7',
          text: {
            en: 'The bishop has found its diagonal, though its own pawn on d5 stands on it. When that pawn moves, it will be a strong piece.',
            ru: 'Слон нашёл свою диагональ, хотя на ней пока стоит собственная пешка d5. Сдвинется она — и слон станет силён.',
            kk: 'Піл өз диагоналін тапты, бірақ әзірге онда өзінің d5 сарбазы тұр. Ол жылжыса, піл күшейеді.',
          },
          arrows: [
            ['b7', 'd5'],
            ['d5', 'e4'],
          ],
        },
        {
          san: 'f4',
          lead: {
            en: 'Your best piece stands in the middle. Give it a second pawn to lean on.',
            ru: 'Ваша лучшая фигура стоит в центре. Дайте ей ещё одну пешечную опору.',
            kk: 'Ең жақсы тасыңыз орталықта тұр. Оған сүйенетін екінші сарбаз беріңіз.',
          },
          text: {
            en: 'Concrete under the knight. If it is taken now, a pawn comes to e5 and drives the knight from f6. The price is that your bishop on g3 is shut in for a while; it goes to h4 or f2 later.',
            ru: 'Под конём теперь бетон. Возьмут его — на e5 встанет пешка и прогонит коня f6. Цена: слон g3 на время заперт, позже он выйдет на h4 или f2.',
            kk: 'Аттың астына берік тірек қойылды. Оны алса, e5 шаршысына сарбаз тұрып, f6 шаршысындағы атты қуады. Есесіне g3 піліңіз уақытша қамалды: кейін ол h4 не f2 шаршысына шығады.',
          },
          arrows: [
            ['f4', 'e5'],
            ['d4', 'e5'],
          ],
          also: [
            {
              san: 'Nxc6',
              text: {
                en: 'It wins no material and gives away your best piece; still, the game stays level. The pawn move keeps the knight where Black does not want it.',
                ru: 'Материала это не выигрывает и лучшую фигуру отдаёт, хотя игра остаётся равной. А ход пешкой сохраняет коня там, где он чёрным мешает.',
                kk: 'Материал ұтпайды, әрі ең жақсы тасыңызды бересіз, бірақ ойын тең қалады. Ал сарбазбен жүрсеңіз, ат қараларға кедергі болатын жерінде қалады.',
              },
            },
          ],
          wrong: [
            {
              san: 'Bxh7+',
              text: {
                en: 'Too early: the knight takes on h7, and only your knight is near the king. First bring the queen to f3 and h3.',
                ru: 'Рано: конь возьмёт на h7, а рядом с королём у вас только конь. Сначала приведите ферзя через f3 на h3.',
                kk: 'Әлі ерте: ат h7 шаршысында алады, ал патшаның қасында жалғыз атыңыз бар. Алдымен уәзірді f3 арқылы h3 шаршысына әкеліңіз.',
              },
            },
          ],
        },
      ],
      end: {
        text: {
          en: 'The game is level, but your plan is the easier one. Castle, take the queen by f3 to h3 and put the bishop on h4 against the knight on f6. When that knight is exchanged or driven off, h7 falls. If Black plays f6, step back or exchange, and e6 is left weak.',
          ru: 'Игра равная, но ваш план проще. Рокируйтесь, ведите ферзя через f3 на h3, а слона ставьте на h4, против коня f6. Когда этого коня разменяют или прогонят, рухнет h7. На ход f6 отступайте или меняйтесь: у чёрных останется слабая пешка e6.',
          kk: 'Ойын тең, бірақ сіздің жоспарыңыз қарапайымырақ. Рокировка жасап, уәзірді f3 арқылы h3 шаршысына апарыңыз, пілді h4 шаршысына, f6 шаршысындағы атқа қарсы қойыңыз. Ол ат айырбасталса не қуылса, h7 құлайды. f6 жүрісіне шегініңіз не айырбастаңыз: қараларда әлсіз e6 сарбазы қалады.',
        },
        arrows: [
          ['e1', 'g1'],
          ['d1', 'f3'],
          ['f3', 'h3'],
          ['g3', 'h4'],
        ],
      },
    },
    {
      id: 'queen-b6',
      kind: 'line',
      title: {
        en: 'The queen looks at b2: 5…Qb6',
        ru: 'Ферзь смотрит на b2: 5…Фb6',
        kk: 'Уәзір b2 сарбазына қарайды: 5…Фb6',
      },
      about: {
        en: 'This is what players do who have met the London before: the queen comes to b6 and attacks the pawn your bishop has left. One calm answer solves it, and it even gives your rook an open file.',
        ru: 'Так играют те, кто с лондонской уже встречался: ферзь выходит на b6 и нападает на пешку, которую оставил слон. Один спокойный ответ всё решает, да ещё и открывает вертикаль ладье.',
        kk: 'Лондон жүйесімен бұрын кездескен ойыншылар осылай жүреді: уәзір b6 шаршысына шығып, піл тастап кеткен сарбазға шабуыл жасайды. Бір байсалды жауап бәрін шешеді, оның үстіне ақ тураға ашық тік жол береді.',
      },
      from: { line: 'main', move: '5. Nd2' },
      moves: [
        {
          san: 'Qb6',
          text: {
            en: 'Two targets: b2 has no guard at all, and behind the pawn on c5 the queen leans on d4 as well. If you develop without looking now, a pawn goes.',
            ru: 'Две цели: b2 никто не защищает, а из-за пешки c5 ферзь давит ещё и на d4. Развиваться не глядя сейчас нельзя: пропадёт пешка.',
            kk: 'Екі нысана: b2 сарбазын ешкім қорғамайды, ал c5 сарбазының артынан уәзір d4 сарбазына да қысым жасайды. Қазір қарамай өрістетуге болмайды: сарбаздан айырыласыз.',
          },
          arrows: [
            ['b6', 'b2'],
            ['b6', 'd4'],
          ],
        },
        {
          san: 'Qb3',
          lead: {
            en: 'Protect b2 with a piece that is not afraid of an exchange.',
            ru: 'Защитите b2 фигурой, которой размен не страшен.',
            kk: 'b2 сарбазын айырбастан қорықпайтын таспен қорғаңыз.',
          },
          text: {
            en: 'You protect b2 and put a question: exchange or not? A different guard, the rook on b1, would only make you passive.',
            ru: 'Вы защитили b2 и сами задаёте вопрос: меняемся? Защищать пешку ладьёй с b1 хуже: чёрные разменяются на d4 и нападут на ладью слоном с f5.',
            kk: 'b2 сарбазын қорғап, өзіңіз сұрақ қойдыңыз: айырбастаймыз ба? Оны b1 шаршысынан турамен қорғау нашарлау: қаралар d4 шаршысында айырбастап, тураға f5 шаршысынан пілмен шабуыл жасайды.',
          },
          arrows: [
            ['b3', 'b6'],
            ['b3', 'b2'],
          ],
          also: [
            {
              san: 'Qc2',
              text: {
                en: 'It guards b2 from another side and avoids the exchange. The black knight may then go to h5 for your bishop; we prefer to offer queens.',
                ru: 'Защищает b2 с другой стороны и уклоняется от размена. Тогда чёрный конь может пойти на h5 за слоном. Мы предпочтём предложить размен.',
                kk: 'b2 сарбазын басқа жақтан қорғап, айырбастан жалтарады. Онда қара ат піліңізді іздеп h5 шаршысына бара алады. Біз айырбас ұсынғанды жөн көреміз.',
              },
            },
          ],
          wrong: [
            {
              san: 'Rb1',
              text: {
                en: 'Black takes on d4 and brings the bishop to f5, straight at your rook. It has to go back, and then the queen takes on b2 after all.',
                ru: 'Чёрные возьмут на d4 и выведут слона на f5, прямо на вашу ладью. Ей придётся уйти, и ферзь всё-таки заберёт b2.',
                kk: 'Қаралар d4 сарбазын алып, пілін f5 шаршысына, тураңызға қарсы шығарады. Тура кетуге мәжбүр, сонда уәзір бәрібір b2 сарбазын алады.',
              },
            },
          ],
        },
        {
          san: 'Qxb3',
          text: {
            en: 'The usual exchange and a small present: your a-pawn moves towards the centre, and the rook is in play without having moved. On c4 step back to c2, and if a bishop follows to f5, take it: after Qxb2 your queen comes back to b1.',
            ru: 'Обычный размен и маленький подарок вам: пешка a приблизится к центру, а ладья вступит в игру без единого хода. На c4 отойдите ферзём на c2, а если за ним выйдет слон на f5, берите его: после Ф:b2 ферзь вернётся на b1.',
            kk: 'Әдеттегі айырбас әрі сізге кішкентай сыйлық: a сарбазы орталыққа жақындайды, тура жүріс жасамай-ақ ойынға қосылады. c4 жүрсе, уәзірді c2 шаршысына шегіндіріңіз, артынан f5 шаршысына піл шықса, оны алыңыз: Ф:b2 жүрісінен кейін уәзір b1 шаршысына қайтады.',
          },
          arrows: [['a2', 'b3']],
          squares: ['a1'],
        },
        {
          san: 'axb3',
          lead: {
            en: 'Two pieces can take back. Which capture wakes up a rook?',
            ru: 'Взять назад можно двумя способами. Какое взятие разбудит ладью?',
            kk: 'Екі түрлі қайтарып алуға болады. Қайсысы тураны оятады?',
          },
          text: {
            en: 'Doubled pawns, but look what came with them: an open file for the rook and a pawn ready for b4. Take with the knight, and the rook would sleep on, while c4 would chase the knight away.',
            ru: 'Пешки сдвоены, но взгляните, что вы получили: открытую вертикаль для ладьи и пешку, готовую идти на b4. Если бы вы взяли конём, ладья спала бы дальше, а ход c4 прогнал бы и коня.',
            kk: 'Сарбаздар қосарланды, бірақ не алғаныңызды көріңіз: тураға ашық тік жол және b4 жүрісіне дайын сарбаз. Атпен алсаңыз, тура ұйықтап қала берер еді, ал c4 жүрісі атты қуар еді.',
          },
          arrows: [
            ['a1', 'a7'],
            ['b3', 'b4'],
          ],
          wrong: [
            {
              san: 'Nxb3',
              text: {
                en: 'Your pawns stay pretty, and that is all. Black plays c4, the knight must go back, and the rook on a1 still has no work.',
                ru: 'Пешки останутся красивыми — и только. Чёрные сыграют c4, коню придётся вернуться, а ладья a1 так и стоит без дела.',
                kk: 'Сарбаздар әдемі қалпында қалады, бар болғаны сол. Қаралар c4 жүріп, ат қайтуға мәжбүр болады, a1 турасы бәрібір жұмыссыз тұрады.',
              },
            },
          ],
        },
        {
          san: 'e6',
          text: {
            en: 'Black opens the way for one bishop and closes it for the other. The queens are gone, so the king may stay in the middle for a while; yours may, too.',
            ru: 'Чёрные открыли дорогу одному слону и закрыли другому. Ферзей нет, поэтому королям пока спокойно и в центре, вашему тоже.',
            kk: 'Қаралар бір пілге жол ашып, екіншісін жауып қойды. Уәзірлер жоқ, сондықтан патшаларға әзірге орталықта да тыныш, сіздікіне де.',
          },
          arrows: [
            ['f8', 'c5'],
            ['f8', 'd6'],
          ],
          squares: ['c8'],
        },
        {
          san: 'Ngf3',
          lead: {
            en: 'Queens or no queens, the London set-up still misses one piece. Which one?',
            ru: 'С ферзями или без, в лондонской расстановке не хватает ещё одной фигуры. Какой?',
            kk: 'Уәзір болсын-болмасын, Лондон орналасуына тағы бір тас жетпейді. Қайсысы?',
          },
          text: {
            en: 'You finish the pyramid as if nothing had happened: e5 and d4 are covered. The exchange of queens has changed your plan, not your set-up.',
            ru: 'Вы достраиваете расстановку, будто ничего не случилось: e5 и d4 прикрыты. Размен ферзей изменил ваш план, но не вашу схему.',
            kk: 'Ештеңе болмағандай орналасуды аяқтайсыз: e5 пен d4 шаршылары қорғалды. Уәзір айырбасы жоспарыңызды өзгертті, бірақ схемаңызды емес.',
          },
          arrows: [
            ['f3', 'e5'],
            ['f3', 'd4'],
          ],
          also: [
            {
              san: 'dxc5',
              text: {
                en: 'You can begin the march at once: the bishop takes on c5 and b4 hits it. The knight first is the calmer order.',
                ru: 'Можно начать наступление сразу: слон возьмёт на c5, и b4 нападёт на него. Сначала конь — порядок поспокойнее.',
                kk: 'Шабуылды бірден бастауға болады: піл c5 шаршысында алады, b4 жүрісі оған шабуыл жасайды. Алдымен ат жүрсе, тәртіп тыныштау.',
              },
            },
          ],
        },
        {
          san: 'Bd7',
          text: {
            en: 'The bishop makes room for a rook on c8 and supports the knight on c6. But now f8 has not moved, and that is a signal for you.',
            ru: 'Слон освободил c8 для ладьи и поддержал коня c6. А слон f8 ещё не ходил, и для вас это сигнал.',
            kk: 'Піл c8 шаршысын тураға босатып, c6 шаршысындағы атты қолдады. Ал f8 пілі әлі жүрген жоқ, бұл сізге белгі.',
          },
          arrows: [
            ['d7', 'b5'],
            ['a8', 'c8'],
          ],
        },
        {
          san: 'dxc5',
          lead: {
            en: 'Black’s dark-squared bishop has not moved. Lure it out to a square where a pawn can hit it.',
            ru: 'Чернопольный слон соперника ещё не ходил. Выманите его туда, где его достанет пешка.',
            kk: 'Қарсыластың қара шаршылы пілі әлі жүрген жоқ. Оны сарбазыңыз жететін жерге шақырып алыңыз.',
          },
          text: {
            en: 'You choose the moment when the bishop on f8 has not moved: it must come out to take back, and then your pawn hits it. If it had been on d6 or e7 already, Black would have lost less time.',
            ru: 'Вы выбрали момент, когда слон f8 ещё дома: ему придётся выйти и взять, и тут на него нападёт ваша пешка. Так вы выиграете ход и двинете пешки вперёд.',
            kk: 'f8 пілі әлі үйінде тұрған сәтті таңдадыңыз: ол шығып, қайтарып алуға мәжбүр, сонда сарбазыңыз оған шабуыл жасайды. Осылай бір жүріс ұтып, сарбаздарыңызды алға жылжытасыз.',
          },
          arrows: [
            ['f8', 'c5'],
            ['b3', 'b4'],
          ],
          also: [
            {
              san: 'h3',
              text: {
                en: 'A useful waiting move that keeps h2 for your bishop. The exchange on c5 is more to the point while f8 is still at home.',
                ru: 'Полезный выжидательный ход: у слона есть h2. Но размен на c5 сейчас важнее, пока слон f8 дома.',
                kk: 'Пайдалы күту жүрісі: піліңізге h2 шаршысы бар. Бірақ f8 пілі үйінде тұрғанда c5 шаршысындағы айырбас маңыздырақ.',
              },
            },
          ],
        },
        {
          san: 'Bxc5',
          text: {
            en: 'Black has the pawn back, and the bishop looks active on c5. It stands exactly where your doubled pawn wants to go past.',
            ru: 'Пешка отыграна, и слон c5 выглядит активно. Только стоит он ровно там, куда уже нацелилась ваша сдвоенная пешка.',
            kk: 'Сарбаз қайтарылды, c5 пілі белсенді көрінеді. Бірақ ол дәл қосарланған сарбазыңыз көздеген жерде тұр.',
          },
          arrows: [['c5', 'e3']],
          squares: ['b4'],
        },
        {
          san: 'b4',
          lead: {
            en: 'You have an extra pawn on the b-file with nothing to do. There is a bishop for it to chase.',
            ru: 'На вертикали b у вас лишняя пешка без дела. А рядом слон, которого можно погонять.',
            kk: 'b тік жолында жұмыссыз артық сарбазыңыз бар. Ал жанында қууға болатын піл тұр.',
          },
          text: {
            en: 'The ugly pawn turns into a battering ram: it hits the bishop and will hit the knight next. Every step comes with an attack, so Black has no time for plans.',
            ru: 'Некрасивая пешка превратилась в таран: сейчас бьёт слона, следующим ходом ударит коня. Каждый её шаг — с нападением, и строить планы чёрным некогда.',
            kk: 'Ұсқынсыз сарбаз таранға айналды: қазір пілге, келесі жүрісте атқа соққы береді. Әр қадамы шабуылмен жасалады, сондықтан қаралардың жоспар құруға уақыты жоқ.',
          },
          arrows: [
            ['b4', 'c5'],
            ['b4', 'b5'],
          ],
          also: [
            {
              san: 'Bd3',
              text: {
                en: 'Calm development, and nothing wrong with it. But Black then plays a6 and the pawns stop; now they run with gain of time.',
                ru: 'Спокойное развитие, ничего плохого. Но чёрные ответят a6, и пешки остановятся, а сейчас они бегут, выигрывая время.',
                kk: 'Тыныш өрістету, жаманы жоқ. Бірақ қаралар a6 деп жауап береді де, сарбаздар тоқтайды, ал қазір олар уақыт ұтып алға жүгіреді.',
              },
            },
          ],
        },
        {
          san: 'Be7',
          text: {
            en: 'The bishop goes home. It attacks b4, but your pawn on c3 holds that, and Black has spent two moves on a square that was one move away.',
            ru: 'Слон ушёл домой. Он смотрит на b4, но её держит пешка c3. А потратили чёрные на поле e7 два хода вместо одного.',
            kk: 'Піл үйіне қайтты. Ол b4 сарбазына қарап тұр, бірақ оны c3 сарбазы қорғайды. Ал e7 шаршысына жету үшін қаралар бір емес, екі жүріс жұмсады.',
          },
          arrows: [['e7', 'b4']],
        },
        {
          san: 'b5',
          lead: {
            en: 'The bishop has gone. Who is the next piece the pawn can reach?',
            ru: 'Слон ушёл. До кого пешка дотянется следующим ходом?',
            kk: 'Піл кетті. Сарбаз енді кімге жетеді?',
          },
          text: {
            en: 'Now the knight has to run. On a5 your rook takes it, on b4 the pawn does: so it goes back to b8 or d8, and Black’s queen’s side is squeezed. Stop for a move, and a6 would have ended all this.',
            ru: 'Теперь бежать коню. На a5 его возьмёт ладья, на b4 — пешка, остаются b8 и d8, и ферзевый фланг чёрных зажат. Промедли вы ход, всё это закончилось бы ходом a6.',
            kk: 'Енді ат қашуы керек. a5 шаршысында оны тура, b4 шаршысында сарбаз алады, b8 бен d8 ғана қалады, қаралардың уәзір қанаты қысылды. Бір жүріс кешіксеңіз, a6 жүрісі мұның бәрін тоқтатар еді.',
          },
          arrows: [
            ['b5', 'c6'],
            ['a1', 'a5'],
            ['a1', 'a7'],
          ],
        },
      ],
      end: {
        text: {
          en: 'Your pieces are freer, and a7 needs watching for the rest of the game: your rook looks at it from the corner. Bishop to e2, castle, then double rooks on the a-file or bring a knight to e5. If Black exchanges with a6, take: the weak pawn stays on the board.',
          ru: 'Ваши фигуры свободнее, а пешку a7 чёрным стеречь до конца игры: на неё смотрит ладья из угла. Слон на e2, рокировка, потом сдвойте ладьи по вертикали a или ведите коня на e5. Если последует a6, берите: слабая пешка у чёрных останется.',
          kk: 'Тастарыңыз еркінірек, ал a7 сарбазын қаралар партия соңына дейін күзетуі керек: бұрыштағы тура соған қарап тұр. Піл e2 шаршысына, рокировка, содан кейін a тік жолында тураларды қатарластырыңыз не атты e5 шаршысына апарыңыз. a6 жүрсе, алыңыз: әлсіз сарбаз қала береді.',
        },
        arrows: [
          ['f1', 'e2'],
          ['e1', 'g1'],
          ['f3', 'e5'],
          ['a1', 'a7'],
        ],
      },
    },
    {
      id: 'open-h-file',
      kind: 'trap',
      title: {
        en: 'The gift on g3: an open h-file',
        ru: 'Подарок на g3: открытая вертикаль h',
        kk: 'g3 шаршысындағы сыйлық: ашық h тік жолы',
      },
      about: {
        en: 'Very often Black simply takes on g3 and castles. It looks harmless, but your rook on h1 now looks at h7, and the king has gone to live beside it. If Black then takes on e5 as well, it is mate.',
        ru: 'Очень часто чёрные просто бьют на g3 и рокируются. С виду безобидно, но ваша ладья h1 теперь смотрит на h7, а король поселился рядом. Если чёрные вдобавок возьмут на e5, их ждёт мат.',
        kk: 'Қаралар көбіне g3 пілін ала салып, рокировка жасайды. Сырттай зиянсыз, бірақ h1 тураңыз енді h7 сарбазына қарап тұр, ал патша соның қасына барды. Оған қоса e5 шаршысында алса, мат болады.',
      },
      from: { line: 'main', move: '7. Bg3' },
      moves: [
        {
          san: 'Bxg3',
          text: {
            en: 'A friendly exchange, Black thinks. In truth it opens a file for your rook, and that rook is in no hurry to castle.',
            ru: 'Чёрным это кажется простым разменом. На деле они открывают линию вашей ладье, а она рокироваться не спешит.',
            kk: 'Қаралар мұны жай айырбас деп ойлайды. Шын мәнінде олар тураңызға тік жол ашып береді, ал ол рокировкаға асықпайды.',
          },
          arrows: [['h2', 'g3']],
          squares: ['h1'],
        },
        {
          san: 'hxg3',
          lead: {
            en: 'Two pawns can take back. One of them opens a road to the black king’s side.',
            ru: 'Взять назад могут две пешки. Одна из них откроет дорогу туда, где поселится чёрный король.',
            kk: 'Екі сарбаз қайтарып ала алады. Соның бірі қара патша баратын жаққа жол ашады.',
          },
          text: {
            en: 'The rook has not moved, yet it attacks h7. Take with the f-pawn, and you would open a file that leads nowhere and leave e3 weak.',
            ru: 'Ладья не сделала ни хода, а уже бьёт на h7. Возьмите пешкой f — и вы откроете линию, которая никуда не ведёт, да ещё ослабите e3.',
            kk: 'Тура бір де жүріс жасаған жоқ, бірақ h7 сарбазына шабуыл жасап тұр. f сарбазымен алсаңыз, ешқайда апармайтын жол ашып, e3 сарбазын да әлсіретесіз.',
          },
          arrows: [['h1', 'h7']],
          wrong: [
            {
              san: 'fxg3',
              text: {
                en: 'The pawn on e3 loses its neighbour and becomes a target, and your rook on h1 stays behind its own pawn.',
                ru: 'Пешка e3 теряет соседку и становится мишенью, а ладья h1 остаётся за собственной пешкой.',
                kk: 'e3 сарбазы көршісінен айырылып, нысанаға айналады, ал h1 турасы өз сарбазының артында қала береді.',
              },
            },
          ],
        },
        {
          san: 'O-O',
          text: {
            en: 'The king goes exactly where your rook is looking. It is not lost yet, but from now on h7 needs two guards at all times.',
            ru: 'Король идёт прямо туда, куда смотрит ваша ладья. Это ещё не проигрыш, но с этой минуты h7 надо стеречь вдвоём.',
            kk: 'Патша дәл тураңыз қарап тұрған жерге барды. Бұл әлі жеңіліс емес, бірақ енді h7 сарбазын үнемі екі тас қорғауы керек.',
          },
          arrows: [['h1', 'h7']],
          squares: ['h7'],
        },
        {
          san: 'Bd3',
          lead: {
            en: 'Your rook attacks h7 alone. Which piece joins it on a diagonal?',
            ru: 'Ладья в одиночку бьёт на h7. Какая фигура поддержит её по диагонали?',
            kk: 'Тура h7 сарбазына жалғыз шабуыл жасап тұр. Оны диагональдан қай тас қолдайды?',
          },
          text: {
            en: 'A second gun on h7. Only the king and the knight on f6 hold that pawn now, so every one of your next moves will ask: what happens if this knight goes?',
            ru: 'Второе орудие против h7. Держат эту пешку только король и конь f6, поэтому дальше каждый ваш ход спрашивает об одном: а что, если конь уйдёт?',
            kk: 'h7 сарбазына қарсы екінші зеңбірек. Оны тек патша мен f6 шаршысындағы ат қорғайды, сондықтан әр келесі жүрісіңіз бір нәрсені сұрайды: ол ат кетсе, не болады?',
          },
          arrows: [
            ['d3', 'h7'],
            ['h1', 'h7'],
          ],
          also: [
            {
              san: 'Ne5',
              text: {
                en: 'The knight takes its post first. In this line the bishop comes before it and points at h7 straight away.',
                ru: 'Сначала конь занимает форпост. В этом варианте слон выходит раньше и сразу указывает на h7.',
                kk: 'Алдымен ат өз орнын алады. Бұл нұсқада піл бұрын шығып, бірден h7 сарбазын көздейді.',
              },
            },
          ],
        },
        {
          san: 'Qe7',
          text: {
            en: 'Black prepares e5. That would free the bishop on c8 and threaten a pawn fork on e4. The idea is right; you only have to be quicker.',
            ru: 'Чёрные готовят e5: этот ход освободил бы слона c8 и грозил бы вилкой слону и коню. Мысль верная, надо только их опередить.',
            kk: 'Қаралар e5 жүрісін дайындап жатыр: ол c8 пілін босатып, кейін шанышқы қаупін төндірер еді. Ойы дұрыс, сізге тек олардан озу керек.',
          },
          arrows: [
            ['e6', 'e5'],
            ['e7', 'e5'],
          ],
        },
        {
          san: 'Ne5',
          lead: {
            en: 'Black wants to push the pawn from e6. Occupy the square in front of it, and your queen gets a view as well.',
            ru: 'Чёрные хотят двинуть пешку e6. Займите поле перед ней, и ферзю тоже откроется вид.',
            kk: 'Қаралар e6 сарбазын жылжытқысы келеді. Оның алдындағы шаршыны алыңыз, уәзіріңізге де жол ашылады.',
          },
          text: {
            en: 'The knight stops the pawn move and clears the queen’s way to h5. That is the third piece against h7. Castle now, and Black would play e5 and breathe freely.',
            ru: 'Конь останавливает пешку и открывает ферзю дорогу на h5. Вот и третья фигура против h7. Рокируйтесь вы сейчас — чёрные сыграли бы e5 и вздохнули свободно.',
            kk: 'Ат сарбазды тоқтатып, уәзірге h5 шаршысына жол ашты. Міне, h7 сарбазына қарсы үшінші тас. Қазір рокировка жасасаңыз, қаралар e5 деп жүріп, еркін тыныстар еді.',
          },
          arrows: [
            ['e5', 'c6'],
            ['d4', 'e5'],
            ['d1', 'h5'],
          ],
          also: [
            {
              san: 'dxc5',
              text: {
                en: 'You win a pawn for a moment, and the queen takes it back. The game stays level, but your attack is gone.',
                ru: 'Вы на минуту выигрываете пешку, и ферзь её вернёт. Игра равная, но от атаки ничего не осталось.',
                kk: 'Бір сәтке сарбаз ұтасыз, бірақ уәзір оны қайтарып алады. Ойын тең, ал шабуылдан ештеңе қалмайды.',
              },
            },
          ],
          wrong: [
            {
              san: 'Bxh7+',
              text: {
                en: 'The knight on f6 takes. Your rook cannot take that knight with profit, because the king guards it. First this knight has to be gone.',
                ru: 'Возьмёт конь f6, а на h7 его прикроет король, так что ладье там делать нечего. Сначала надо избавиться от этого коня.',
                kk: 'f6 шаршысындағы ат алады, ал h7 шаршысында оны патша қорғайды, тураға ол жерде олжа жоқ. Алдымен сол аттан құтылу керек.',
              },
            },
          ],
        },
        {
          san: 'Nxe5',
          mistake: true,
          text: {
            en: 'The mistake this trap is about. Black removes the annoying knight, but the pawn that takes back attacks the only defender of h7.',
            ru: 'Ошибка, ради которой и поставлена ловушка. Чёрные убрали надоевшего коня, но пешка, которая возьмёт назад, нападёт на единственного защитника h7.',
            kk: 'Тұзақ дәл осы қатеге құрылған. Қаралар мазалаған атты алды, бірақ қайтарып алатын сарбаз h7 сарбазының жалғыз қорғаушысына шабуыл жасайды.',
          },
          arrows: [['d4', 'e5']],
          squares: ['f6'],
        },
        {
          san: 'dxe5',
          lead: {
            en: 'Take back so that the defender of h7 comes under attack.',
            ru: 'Возьмите назад так, чтобы под боем оказался защитник h7.',
            kk: 'h7 қорғаушысы шабуыл астында қалатындай етіп қайтарып алыңыз.',
          },
          text: {
            en: 'The pawn attacks the knight on f6. Wherever it goes, h7 is left to the king alone. Had you sacrificed on h7 first, the knight would have taken there and the other one would have come to d3 with check.',
            ru: 'Пешка напала на коня f6. Куда бы он ни ушёл, h7 останется на одном короле. А пожертвуй вы на h7 сразу, один конь взял бы там, а другой дал бы шах с d3.',
            kk: 'Сарбаз f6 шаршысындағы атқа шабуыл жасады. Ол қайда кетсе де, h7 жалғыз патшаға қалады. h7 шаршысында бірден құрбан етсеңіз, бір ат сонда алар еді, екіншісі d3 шаршысынан шах берер еді.',
          },
          arrows: [
            ['e5', 'f6'],
            ['d3', 'h7'],
            ['h1', 'h7'],
          ],
          wrong: [
            {
              san: 'Bxh7+',
              text: {
                en: 'Not yet. The knight from f6 takes, the other black knight gives check on d3, and your attack has lost its bishop. Take on e5 first.',
                ru: 'Ещё рано. Возьмёт конь f6, другой чёрный конь даст шах с d3, и атака останется без слона. Сначала возьмите на e5.',
                kk: 'Әлі ерте. f6 шаршысындағы ат алады, екінші қара ат d3 шаршысынан шах береді, шабуыл пілсіз қалады. Алдымен e5 шаршысында алыңыз.',
              },
            },
          ],
        },
        {
          san: 'Nd7',
          mistake: true,
          text: {
            en: 'The knight saves itself, attacks e5, and it is the decisive mistake: from d7 it no longer sees h7. Black should have let the knight go.',
            ru: 'Конь спасся, напал на e5 — и это решающая ошибка: с d7 он больше не видит h7. Надо было отдать коня и спасать короля.',
            kk: 'Ат құтылып, e5 сарбазына шабуыл жасады, бірақ бұл — шешуші қате: d7 шаршысынан ол h7 сарбазын көрмейді. Атты беріп, патшаны құтқару керек еді.',
          },
          arrows: [
            ['d3', 'h7'],
            ['h1', 'h7'],
            ['d7', 'e5'],
          ],
        },
        {
          san: 'Bxh7+',
          lead: {
            en: 'The black king has lost his last helper. Find the capture that he cannot answer with a capture.',
            ru: 'У чёрного короля не осталось помощников. Найдите взятие, на которое он не сможет ответить взятием.',
            kk: 'Қара патшаның көмекшісі қалмады. Ол қайтарып ала алмайтын алуды табыңыз.',
          },
          text: {
            en: 'The king may not take: your rook guards the bishop along the open file. He has only the corner, and there the same rook is waiting for the bishop to step aside.',
            ru: 'Взять слона король не может: его по открытой вертикали защищает ладья. Остаётся только угол, а там эта же ладья ждёт, когда слон отойдёт в сторону.',
            kk: 'Патша пілді ала алмайды: оны ашық тік жол бойымен тура қорғайды. Бұрыш қана қалады, ал ол жерде сол тура пілдің шетке шығуын күтіп тұр.',
          },
          arrows: [
            ['h7', 'g8'],
            ['h1', 'h7'],
            ['d1', 'h5'],
          ],
          wrong: [
            {
              san: 'Qh5',
              text: {
                en: 'It looks deadly, but h6 closes the file, and there is no mate. The bishop must open the door first.',
                ru: 'Выглядит грозно, но ход h6 закроет вертикаль, и мата нет. Дверь сначала должен открыть слон.',
                kk: 'Қорқынышты көрінеді, бірақ h6 жүрісі тік жолды жабады да, мат болмайды. Есікті алдымен піл ашуы керек.',
              },
            },
          ],
        },
      ],
      end: {
        text: {
          en: 'The king goes to h8, and the bishop steps back to c2: now the rook gives check. The black queen can only throw herself in on h4. Take her, and after Kg8 comes the point: the rook to h8, sacrificed. The king takes, the queen checks on h5 and mates on h7 with the bishop behind her.',
          ru: 'Король уйдёт на h8, и слон отступит на c2: шах даёт уже ладья. Закрыться можно только ферзём на h4. Возьмите его, а после Крg8 жертвуйте ладью на h8. Король возьмёт, ферзь даст шах с h5 и поставит мат на h7 при поддержке слона.',
          kk: 'Патша h8 шаршысына кетеді, піл c2 шаршысына шегінеді: енді шахты тура береді. Оны тек h4 шаршысында уәзірмен жабуға болады. Уәзірді алыңыз, Крg8 жүрісінен кейін тураны h8 шаршысында құрбан етіңіз. Патша алады, уәзір h5 шаршысынан шах беріп, пілдің қолдауымен h7 шаршысында мат қояды.',
        },
        arrows: [
          ['h7', 'c2'],
          ['h1', 'h4'],
          ['d1', 'h5'],
        ],
      },
    },
    {
      id: 'bishop-hunt',
      kind: 'trap',
      title: {
        en: 'The knight hunts your bishop: 6…Nh5',
        ru: 'Конь охотится на слона: 6…Кh5',
        kk: 'Ат пілді аулайды: 6…Кh5',
      },
      about: {
        en: 'Every London player meets this sooner or later: the knight goes to the edge to catch the bishop on f4. You run with an attack on the queen, and if Black chases on with the pawns, the king’s own cover falls apart.',
        ru: 'С этим столкнётся каждый, кто играет лондонскую: конь идёт на край ловить слона f4. Вы уходите с нападением на ферзя, а если чёрные погонятся дальше пешками, развалится прикрытие их собственного короля.',
        kk: 'Лондон жүйесін ойнайтын әркім мұны ерте ме, кеш пе көреді: ат f4 пілін ұстау үшін тақтаның шетіне барады. Сіз уәзірге шабуыл жасап қашасыз, ал қаралар сарбаздарымен қуа берсе, өз патшасының қорғанысы бұзылады.',
      },
      from: { line: 'main', move: '6. Ngf3' },
      moves: [
        {
          san: 'Nh5',
          text: {
            en: 'The knight wants your best bishop. Nobody protects it on h5, and only your knight on f3 hides it from your queen. Keep that in mind.',
            ru: 'Конь хочет разменять вашего лучшего слона. На h5 его никто не защищает, а от вашего ферзя его заслоняет только конь f3. Запомните это.',
            kk: 'Ат ең жақсы піліңізді айырбастағысы келеді. h5 шаршысында оны ешкім қорғамайды, ал уәзіріңізден тек f3 шаршысындағы ат қалқалап тұр. Осыны есте сақтаңыз.',
          },
          arrows: [['h5', 'f4']],
        },
        {
          san: 'Bg5',
          lead: {
            en: 'Your bishop is attacked. Move it so that Black has something to worry about as well.',
            ru: 'Слон под боем. Уйдите так, чтобы и чёрным было о чём беспокоиться.',
            kk: 'Піл шабуыл астында. Қараларға да уайым болатындай етіп кетіңіз.',
          },
          text: {
            en: 'The bishop escapes and hits the queen, so Black has to answer you, not the other way round. On g3 it would be exchanged, on e5 chased by f6.',
            ru: 'Слон ушёл и напал на ферзя: теперь отвечать приходится чёрным. На g3 его бы разменяли, а с e5 прогнали бы ходом f6.',
            kk: 'Піл қашып, уәзірге шабуыл жасады: енді қаралар жауап беруге мәжбүр. g3 шаршысында оны айырбастап алар еді, ал e5 шаршысынан f6 жүрісімен қуар еді.',
          },
          arrows: [['g5', 'd8']],
          also: [
            {
              san: 'Bg3',
              text: {
                en: 'Black takes, and your h-file opens. The line keeps the bishop and asks Black to weaken the king’s side.',
                ru: 'Чёрные возьмут, и откроется вертикаль h. А в этом варианте слон остаётся и заставляет чёрных ослабляться.',
                kk: 'Қаралар алады, сонда h тік жолы ашылады. Ал бұл нұсқада піл сақталып, қараларды әлсіреуге мәжбүр етеді.',
              },
            },
            {
              san: 'Be5',
              text: {
                en: 'f6 chases the bishop, which goes back to g3. Black gets that pawn move for free, though; from the other square you win a look at the queen.',
                ru: 'Ход f6 прогонит слона на g3. Но этот ход чёрные сделают с выгодой, а с другого поля слон сам нападает на ферзя.',
                kk: 'f6 жүрісі пілді g3 шаршысына қуады. Бірақ қаралар ол жүрісті пайдасына жасайды, ал басқа шаршыдан піл уәзірдің өзіне шабуыл жасайды.',
              },
            },
          ],
        },
        {
          san: 'f6',
          text: {
            en: 'The pawn hits the bishop and opens something Black will regret: the diagonal from h5 to the king on e8.',
            ru: 'Пешка нападает на слона и открывает то, о чём чёрные пожалеют: диагональ от h5 до короля e8.',
            kk: 'Сарбаз пілге шабуыл жасап, қаралар кейін өкінетін нәрсені ашты: h5 шаршысынан e8 шаршысындағы патшаға дейінгі диагональды.',
          },
          arrows: [['f6', 'g5']],
          squares: ['e8', 'g6', 'f7'],
        },
        {
          san: 'Bh4',
          lead: {
            en: 'Step back, but no further than you must: this bishop still has work on the king’s side.',
            ru: 'Отойдите, но не дальше, чем нужно: слону на королевском фланге ещё есть дело.',
            kk: 'Шегініңіз, бірақ керегінен алыс кетпеңіз: пілдің патша қанатында әлі жұмысы бар.',
          },
          text: {
            en: 'The bishop stays on its diagonal and still has g3 to go to. Now Black has to decide whether to go on with the hunt.',
            ru: 'Слон отошёл и всё ещё может уйти на g3. Теперь чёрным решать, продолжать ли охоту.',
            kk: 'Піл шегінді, g3 шаршысына кететін жолы әлі ашық. Енді қуғынды жалғастыра ма, жоқ па, қаралар шешеді.',
          },
          arrows: [
            ['h4', 'f6'],
            ['h4', 'e1'],
          ],
          wrong: [
            {
              san: 'g4',
              text: {
                en: 'Black takes the bishop, you take the knight, and your king’s side lies in pieces, while Black takes on d4 and stands well.',
                ru: 'Чёрные возьмут слона, вы — коня, но ваш королевский фланг разрушен, а чёрные ещё берут на d4 и стоят хорошо.',
                kk: 'Қаралар пілді, сіз атты аласыз, бірақ патша қанатыңыз қирайды, ал қаралар d4 сарбазын да алып, жақсы тұрады.',
              },
            },
          ],
        },
        {
          san: 'g5',
          mistake: true,
          text: {
            en: 'It seems to win the bishop, and it is a mistake. Count the pawns in front of the black king: two of them have run away, and nobody guards the knight on h5.',
            ru: 'Кажется, что слон пойман, но это ошибка. Посмотрите на чёрного короля: две пешки от него убежали, а коня h5 никто не защищает.',
            kk: 'Піл ұсталғандай көрінеді, бірақ бұл — қате. Қара патшаға қараңыз: екі сарбазы алысқа қашып кетті, ал h5 шаршысындағы атты ешкім қорғамайды.',
          },
          arrows: [['g5', 'h4']],
          squares: ['h5'],
        },
        {
          san: 'Nxg5',
          lead: {
            en: 'One of your pieces hides an undefended black knight from the queen. Let it step aside and take something.',
            ru: 'Одна ваша фигура заслоняет от ферзя незащищённого чёрного коня. Пусть отойдёт — и что-нибудь возьмёт.',
            kk: 'Бір тасыңыз қорғаусыз қара атты уәзіріңізден қалқалап тұр. Ол шетке шығып, бірдеңе алсын.',
          },
          text: {
            en: 'The knight takes a pawn and steps out of the queen’s way: she attacks h5. If the pawn takes your knight, there is a check on h5 that costs Black far more. Retreating to g3 would have let the moment go.',
            ru: 'Конь берёт пешку и открывает дорогу ферзю: тот уже бьёт на h5. Возьмут коня — последует шах с h5, и обойдётся он чёрным дороже. Отступив на g3, вы упустили бы этот момент.',
            kk: 'Ат сарбазды алып, уәзірге жол ашты: ол h5 шаршысына шабуыл жасап тұр. Атты сарбаз алса, h5 шаршысынан шах келеді, ол қараларға қымбатырақ түседі. g3 шаршысына шегінсеңіз, бұл сәтті жіберіп алар едіңіз.',
          },
          arrows: [
            ['g5', 'e6'],
            ['d1', 'h5'],
          ],
          wrong: [
            {
              san: 'Bg3',
              text: {
                en: 'Safe, but the hunter gets his prey: the knight takes the bishop and the game is level. Something better is hanging here.',
                ru: 'Безопасно, но охотник получит своё: конь возьмёт слона, и игра равная. А здесь висит кое-что получше.',
                kk: 'Қауіпсіз, бірақ аңшы олжасын алады: ат пілді алып, ойын теңеледі. Ал мұнда бұдан жақсы олжа бар.',
              },
            },
          ],
        },
        {
          san: 'fxg5',
          mistake: true,
          text: {
            en: 'A second mistake, though a tempting one: a whole knight. Pulling the black knight back to g7 was the only way to stay in the game.',
            ru: 'Вторая ошибка, хотя и соблазнительная: целый конь. Держаться ещё можно было, только уведя своего коня на g7.',
            kk: 'Екінші қате, бірақ қызықтырады: тұтас бір ат. Атын g7 шаршысына алып кеткенде ғана қаралар әлі қарсыласа алар еді.',
          },
          arrows: [
            ['h5', 'e8'],
            ['d1', 'h5'],
          ],
        },
        {
          san: 'Qxh5+',
          lead: {
            en: 'The black king’s diagonal has no door. Give a check that also takes a piece.',
            ru: 'Диагональ к чёрному королю открыта настежь. Дайте шах, который заодно берёт фигуру.',
            kk: 'Қара патшаға апаратын диагональ айқара ашық. Тас алатын шах беріңіз.',
          },
          text: {
            en: 'You have the knight back, with check, and no black pawn can step in on g6. Take with the bishop on g5 first, and the black queen would take it.',
            ru: 'Конь отыгран, да ещё с шахом, а закрыться на g6 чёрным уже нечем. Возьмите сначала слоном на g5 — и его заберёт ферзь.',
            kk: 'Ат қайтарылды, әрі шахпен, ал g6 шаршысында жабылатын сарбаз жоқ. Алдымен g5 шаршысында пілмен алсаңыз, оны қара уәзір алып қояр еді.',
          },
          arrows: [['h5', 'e8']],
          wrong: [
            {
              san: 'Bxg5',
              text: {
                en: 'The black queen takes the bishop, and you are two pieces down for two pawns. The check with your queen has to come first.',
                ru: 'Чёрный ферзь возьмёт слона, и у вас не хватит двух фигур. Сначала нужен шах ферзём.',
                kk: 'Қара уәзір пілді алады, сонда сізге екі тас жетпей қалады. Алдымен уәзірмен шах беру керек.',
              },
            },
          ],
        },
        {
          san: 'Kd7',
          text: {
            en: 'The king has to walk: on e7 the bishop would take on g5 with check. On d7 he stands in the way of his own bishop on c8.',
            ru: 'Королю приходится идти пешком: на e7 слон взял бы на g5 с шахом. А на d7 он загораживает собственного слона c8.',
            kk: 'Патша өзі қашуға мәжбүр: e7 шаршысында піл g5 сарбазын шахпен алар еді. Ал d7 шаршысында ол өзінің c8 пілінің жолын жауып тұр.',
          },
          arrows: [['h4', 'g5']],
          squares: ['d7'],
        },
        {
          san: 'Bxg5',
          lead: {
            en: 'Your bishop on h4 is still attacked, and it can take something with a threat.',
            ru: 'Слон h4 всё ещё под боем, зато он может взять с угрозой.',
            kk: 'h4 пілі әлі шабуыл астында, бірақ ол қауіп төндіріп ала алады.',
          },
          text: {
            en: 'Another pawn, and the queen is attacked. The knights are gone, you are two pawns up, and the black king will not castle in this game.',
            ru: 'Ещё пешка, и снова нападение на ферзя. Коней разменяли, у вас две лишние пешки, а чёрный король в этой партии уже не рокируется.',
            kk: 'Тағы бір сарбаз, әрі уәзірге шабуыл. Аттар айырбасталды, сізде екі сарбаз артық, ал қара патша бұл партияда рокировка жасай алмайды.',
          },
          arrows: [['g5', 'd8']],
        },
      ],
      end: {
        text: {
          en: 'You are two pawns up, and the black king is stuck in the middle. If Black offers queens from e8, exchange them: the pawns decide. If not, castle long, bring the bishop to b5 against the knight on c6 and open the centre with e4. The dark-squared bishop is best on f4.',
          ru: 'У вас две лишние пешки, а чёрный король застрял в центре. Предложат размен ферзей с e8 — меняйтесь: решат пешки. Если нет, рокируйтесь в длинную сторону, ставьте слона на b5 против коня c6 и вскрывайте центр ходом e4. Чернопольному слону лучше всего на f4.',
          kk: 'Сізде екі сарбаз артық, ал қара патша орталықта қалып қойды. e8 шаршысынан уәзір айырбасын ұсынса, келісіңіз: сарбаздар шешеді. Әйтпесе ұзын рокировка жасап, c6 шаршысындағы атқа қарсы b5 шаршысына піл қойыңыз да, e4 жүрісімен орталықты ашыңыз. Қара шаршылы пілге ең жақсы орын — f4.',
        },
        arrows: [
          ['g5', 'f4'],
          ['f1', 'b5'],
          ['e1', 'c1'],
          ['e3', 'e4'],
        ],
      },
    },
    {
      id: 'bishop-on-g7',
      kind: 'line',
      title: {
        en: 'Black builds a fortress with g6',
        ru: 'Чёрные строят крепость с g6',
        kk: 'Қаралар g6 жүрісімен қамал құрады',
      },
      about: {
        en: 'Many players answer every first move with a knight on f6 and a bishop on g7. There is no black pawn on d5, so nobody troubles you early. You play the same set-up with two small changes: the bishop goes to e2, and h3 makes it a home on h2.',
        ru: 'Многие на любой ход отвечают конём на f6 и слоном на g7. Пешки на d5 нет, и рано вас никто не тревожит. Вы играете ту же схему с двумя поправками: слон идёт на e2, а ход h3 готовит другому слону домик на h2.',
        kk: 'Көп ойыншы кез келген жүріске f6 шаршысындағы атпен және g7 шаршысындағы пілмен жауап береді. d5 шаршысында сарбаз жоқ, сондықтан ерте қысым болмайды. Сіз сол схеманы екі өзгеріспен ойнайсыз: піл e2 шаршысына барады, ал h3 жүрісі екінші пілге h2 шаршысында ұя дайындайды.',
      },
      from: { line: 'main', move: '1. d4' },
      moves: [
        {
          san: 'Nf6',
          text: {
            en: 'Black holds e4 with a piece and shows no pawn yet. What comes next, d5 or g6, you will see in a moment; your own move is the same against both.',
            ru: 'Чёрные держат e4 фигурой и пешек пока не показывают. Пойдёт дальше d5 или g6, вы сейчас увидите, а ваш ход против обоих один и тот же.',
            kk: 'Қаралар e4 шаршысын атпен ұстап, сарбаздарын әзірге көрсетпейді. d5 бола ма, g6 бола ма, қазір көресіз, ал сіздің жүрісіңіз екеуіне де бірдей.',
          },
          arrows: [['f6', 'e4']],
        },
        {
          san: 'Bf4',
          lead: {
            en: 'Black has not shown a plan. Yours does not depend on it: which piece leaves first?',
            ru: 'Чёрные плана ещё не показали. А ваш от него и не зависит: кто выходит первым?',
            kk: 'Қаралар жоспарын әлі көрсеткен жоқ. Сіздікі оған тәуелді емес: кім бірінші шығады?',
          },
          text: {
            en: 'The same bishop to the same square: that is the comfort of this system. If a pawn comes to d5 now, you are back in the main line.',
            ru: 'Тот же слон на то же поле: за это систему и любят. Поставят чёрные пешку на d5 — и вы в главном варианте.',
            kk: 'Сол піл, сол шаршы: бұл жүйенің қолайлығы осында. Қаралар d5 шаршысына сарбаз қойса, негізгі нұсқаға қайтасыз.',
          },
          arrows: [
            ['f4', 'c7'],
            ['e2', 'e3'],
          ],
          also: [
            {
              san: 'Nf3',
              text: {
                en: 'Good, and nothing is lost by it. Sending the bishop out on move two simply makes all your games begin alike.',
                ru: 'Хорошо, ничего вы этим не теряете. Просто если слон всегда выходит вторым ходом, все ваши партии начинаются одинаково.',
                kk: 'Жақсы, одан ештеңе жоғалтпайсыз. Тек піл әрдайым екінші жүрісте шықса, барлық партияңыз бірдей басталады.',
              },
            },
            {
              san: 'c4',
              text: {
                en: 'Strong and more ambitious: you take space on the queen’s side. That leads to openings with much more to learn.',
                ru: 'Сильно и с большим размахом: вы захватываете место на ферзевом фланге. Но в тех дебютах и учить надо намного больше.',
                kk: 'Күшті әрі батыл: уәзір қанатынан орын аласыз. Бірақ ол дебюттерде үйренетін нәрсе әлдеқайда көп.',
              },
            },
          ],
        },
        {
          san: 'g6',
          text: {
            en: 'The bishop will go to g7 and look along the long diagonal at d4 and b2. Your pyramid stands right in its way.',
            ru: 'Слон пойдёт на g7 и посмотрит по длинной диагонали на d4 и b2. Но на его пути как раз встанет ваша пирамида.',
            kk: 'Піл g7 шаршысына барып, ұзын диагональ бойымен d4 пен b2 сарбаздарына қарайды. Бірақ дәл жолында пирамидаңыз тұрады.',
          },
          arrows: [
            ['f8', 'g7'],
            ['g7', 'd4'],
          ],
        },
        {
          san: 'e3',
          lead: {
            en: 'A black bishop will soon shoot along the long diagonal. Strengthen the pawn that stands in its line of fire.',
            ru: 'Скоро чёрный слон начнёт обстрел по длинной диагонали. Укрепите пешку, которая стоит на линии огня.',
            kk: 'Қара піл жақында ұзын диагональ бойымен соққы береді. Оқ жолында тұрған сарбазды нығайтыңыз.',
          },
          text: {
            en: 'The answer to the bishop on g7: d4 gets support before it is under fire. You could also go for a big centre with e4, but then there would be something for Black to attack.',
            ru: 'Вот и ответ слону на g7: d4 получает опору раньше, чем её обстреляют. Можно было бы мечтать и о ходе e4, но тогда чёрным будет что атаковать.',
            kk: 'g7 піліне жауап осы: d4 сарбазы атысқа түспей тұрып тірек алады. e4 туралы да армандауға болар еді, бірақ онда қаралар шабуылдайтын нысана табады.',
          },
          arrows: [
            ['e3', 'd4'],
            ['e3', 'f4'],
          ],
          also: [
            {
              san: 'Nf3',
              text: {
                en: 'As good as the pawn move, and you will play both. Just keep in mind that h5 is open to the black knight then.',
                ru: 'Ничуть не хуже, вы сделаете оба хода. Помните только, что чёрному коню тогда открыто поле h5.',
                kk: 'Сарбаз жүрісінен кем емес, екеуін де жасайсыз. Тек онда қара атқа h5 шаршысы ашылатынын ұмытпаңыз.',
              },
            },
            {
              san: 'Nc3',
              text: {
                en: 'A sharper idea: the knight supports e4 and sometimes jumps to b5. It gives up the pyramid, so it is another opening.',
                ru: 'Мысль поострее: конь поддержит e4, а иногда прыгнет на b5. Но от пирамиды придётся отказаться, это уже другой дебют.',
                kk: 'Өткірірек ой: ат e4 жүрісін қолдап, кейде b5 шаршысына секіреді. Бірақ пирамидадан бас тартасыз, бұл — басқа дебют.',
              },
            },
          ],
        },
        {
          san: 'Bg7',
          text: {
            en: 'The bishop stands on its favourite diagonal and runs into d4. As long as that pawn holds, the bishop sees no further.',
            ru: 'Слон встал на любимую диагональ и упёрся в d4. Пока эта пешка стоит, дальше он не видит.',
            kk: 'Піл сүйікті диагоналіне тұрып, d4 сарбазына тірелді. Бұл сарбаз тұрғанда ол әрі қарай көрмейді.',
          },
          arrows: [['g7', 'd4']],
        },
        {
          san: 'Nf3',
          lead: {
            en: 'Black will want to push a pawn to e5 one day. Which knight move argues against it?',
            ru: 'Однажды чёрные захотят двинуть пешку на e5. Какой ход конём возразит против этого?',
            kk: 'Бір күні қаралар e5 шаршысына сарбаз жүргізгісі келеді. Атпен қалай жүрсек, оған қарсы тұрамыз?',
          },
          text: {
            en: 'A second guard for d4 and a hand on e5, the square Black’s pawns want to reach in this set-up. Let them have e5 for free, and the bishop on g7 comes alive.',
            ru: 'Второй защитник d4 и рука на e5: именно туда рвутся в этой схеме чёрные пешки. Отдайте e5 даром — и слон g7 оживёт.',
            kk: 'd4 сарбазына екінші қорғаушы, әрі e5 шаршысына бақылау: бұл схемада қара сарбаздар дәл сонда ұмтылады. e5 шаршысын тегін берсеңіз, g7 пілі тіріледі.',
          },
          arrows: [
            ['f3', 'd4'],
            ['f3', 'e5'],
          ],
          also: [
            {
              san: 'Be2',
              text: {
                en: 'Fine, only the order changes. The knight usually goes first, because it takes part in the fight for e5.',
                ru: 'Хорошо, меняется только порядок. Обычно первым идёт конь: он участвует в борьбе за e5.',
                kk: 'Жақсы, тек реті өзгереді. Әдетте алдымен ат шығады: ол e5 шаршысы үшін күреске қатысады.',
              },
            },
          ],
        },
        {
          san: 'O-O',
          text: {
            en: 'The king sits behind the bishop and three pawns. An attack against this fortress takes long, so you will play in the centre and on the queen’s side.',
            ru: 'Король за слоном и тремя пешками. Штурмовать такую крепость долго, поэтому вы будете играть в центре и на ферзевом фланге.',
            kk: 'Патша піл мен үш сарбаздың артында. Мұндай қамалға шабуыл ұзаққа созылады, сондықтан сіз орталықта және уәзір қанатында ойнайсыз.',
          },
          arrows: [['f8', 'e8']],
          squares: ['g8'],
        },
        {
          san: 'Be2',
          lead: {
            en: 'The pawn on g6 blunts one diagonal. Pick a modest square from which your bishop watches the edge.',
            ru: 'Пешка g6 притупила одну диагональ. Выберите слону скромное поле, откуда виден край доски.',
            kk: 'g6 сарбазы бір диагональды жауып тастады. Пілге тақтаның шеті көрінетін қарапайым шаршы таңдаңыз.',
          },
          text: {
            en: 'Not to d3 this time: the pawn on g6 makes h7 a stone wall. From e2 the bishop looks past your knight at h5, the square from which a black knight likes to hunt your other bishop.',
            ru: 'На этот раз не на d3: пешка g6 превратила h7 в каменную стену. А с e2 слон через голову вашего коня поглядывает на h5: туда чёрный конь ходит охотиться на второго слона.',
            kk: 'Бұл жолы d3 шаршысына емес: g6 сарбазы h7 сарбазын тас қабырғаға айналдырды. Ал e2 шаршысынан піл атыңыздың ар жағындағы h5 шаршысына қарайды: қара ат екінші піліңізді аулау үшін сонда барады.',
          },
          arrows: [
            ['e2', 'h5'],
            ['e1', 'g1'],
          ],
          also: [
            {
              san: 'Bd3',
              text: {
                en: 'Quite playable, and it supports e4. The bishop will look at a wall on g6, though, and e5 from Black may later hit it with a fork.',
                ru: 'Вполне возможно, и e4 поддержано. Но слон будет смотреть в стену на g6, а чёрные пешки потом смогут напасть на него вилкой.',
                kk: 'Әбден болады, e4 жүрісін де қолдайды. Бірақ піл g6 қабырғасына қарап тұрады, ал қара сарбаздар кейін оған шанышқы қоюы мүмкін.',
              },
            },
          ],
        },
        {
          san: 'd6',
          text: {
            en: 'Black prepares e5 and leaves you guessing. The other idea is the knight to h5 at once, to exchange your bishop.',
            ru: 'Чёрные готовят e5. Есть у них и вторая мысль: сразу конём на h5, чтобы разменять вашего слона.',
            kk: 'Қаралар e5 жүрісін дайындап жатыр. Екінші ойы да бар: атын бірден h5 шаршысына қойып, піліңізді айырбастау.',
          },
          arrows: [
            ['d6', 'e5'],
            ['f6', 'h5'],
          ],
        },
        {
          san: 'h3',
          lead: {
            en: 'Your bishop on f4 may be chased by a knight or a pawn. Prepare a shelter for it on its own diagonal.',
            ru: 'Слона f4 могут погнать и конь, и пешка. Приготовьте ему укрытие на его же диагонали.',
            kk: 'f4 пілін ат та, сарбаз да қууы мүмкін. Оған өз диагоналінен паналайтын жер дайындаңыз.',
          },
          text: {
            en: 'A hole for the bishop. When a knight comes to h5 or a pawn to e5, it goes to h2 and keeps its diagonal. Without this move it would be caught on the king’s side or exchanged.',
            ru: 'Норка для слона. Придёт конь на h5 или пешка на e5 — он спрячется на h2 и останется на своей диагонали. Без этого хода его бы разменяли или загнали в угол.',
            kk: 'Пілге арналған ұя. h5 шаршысына ат не e5 шаршысына сарбаз келсе, ол h2 шаршысына тығылып, өз диагоналінде қалады. Бұл жүріссіз оны айырбастап не қуып тастар еді.',
          },
          arrows: [['f4', 'h2']],
          squares: ['h2'],
          also: [
            {
              san: 'O-O',
              text: {
                en: 'Good and natural. If the knight then comes to h5, the bishop goes to g5 and the hunt begins; with the small pawn move you avoid it.',
                ru: 'Хорошо и естественно. Но если конь придёт на h5, слону бежать на g5, и начнётся охота. Ход крайней пешкой избавляет от неё.',
                kk: 'Жақсы әрі табиғи. Бірақ ат h5 шаршысына келсе, піл g5 шаршысына қашып, қуғын басталады. Шеткі сарбаздың жүрісі одан құтқарады.',
              },
            },
          ],
        },
        {
          san: 'Nbd7',
          text: {
            en: 'One more piece behind e5. The knight blocks the bishop on c8 for now, which is the usual price of this move.',
            ru: 'Ещё одна фигура за ходом e5. Пока конь закрывает слона c8: обычная цена за этот ход.',
            kk: 'e5 жүрісін қолдайтын тағы бір тас. Ат әзірге c8 пілінің жолын жауып тұр: бұл жүрістің әдеттегі құны осы.',
          },
          arrows: [
            ['d7', 'e5'],
            ['d6', 'e5'],
          ],
        },
        {
          san: 'O-O',
          lead: {
            en: 'The centre may open with e5 soon. Do the one thing you should not do too late.',
            ru: 'Скоро центр может вскрыться ходом e5. Сделайте то, с чем нельзя опаздывать.',
            kk: 'Жақында орталық e5 жүрісімен ашылуы мүмкін. Кешіктіруге болмайтын істі жасаңыз.',
          },
          text: {
            en: 'Your king is safe before the centre opens. You have no weak point: every pawn is protected, and the bishop has its shelter. Black still has to find a plan.',
            ru: 'Король в безопасности ещё до вскрытия центра. Слабых мест у вас нет: пешки защищены, у слона есть укрытие. Искать план придётся чёрным.',
            kk: 'Орталық ашылмай тұрып патша қауіпсіз. Сізде әлсіз жер жоқ: сарбаздар қорғалған, пілдің панасы бар. Жоспарды қаралар іздесін.',
          },
          arrows: [['f1', 'e1']],
          squares: ['g1'],
          also: [
            {
              san: 'a4',
              text: {
                en: 'You may begin on the queen’s side at once. But as long as the centre can open, the king first is the careful order.',
                ru: 'Можно сразу начать на ферзевом фланге. Но пока центр может вскрыться, осторожнее сначала убрать короля.',
                kk: 'Уәзір қанатында бірден бастауға болады. Бірақ орталық ашылуы мүмкін кезде алдымен патшаны жасырған сақтау болады.',
              },
            },
          ],
        },
        {
          san: 'c5',
          text: {
            en: 'Black strikes at d4, so that the bishop on g7 may see further. This is the moment for the third stone of your pyramid.',
            ru: 'Чёрные бьют по d4, чтобы слон g7 увидел дальше. Самое время положить третий камень пирамиды.',
            kk: 'Қаралар d4 сарбазына соққы берді: g7 пілі алысырақ көргісі келеді. Пирамиданың үшінші тасын қоятын сәт келді.',
          },
          arrows: [
            ['c5', 'd4'],
            ['g7', 'd4'],
          ],
        },
        {
          san: 'c3',
          lead: {
            en: 'The bishop on g7 waits for d4 to disappear. Make sure that a pawn always stands there.',
            ru: 'Слон g7 ждёт, когда исчезнет d4. Сделайте так, чтобы пешка там стояла всегда.',
            kk: 'g7 пілі d4 сарбазының жоғалуын күтіп тұр. Ол жерде әрдайым сарбаз тұратындай етіңіз.',
          },
          text: {
            en: 'Now the bishop on g7 bites on granite: d4 is held by two pawns and a knight, and b2 is behind a wall. Take on c5 instead, and you would open the diagonal for it yourself.',
            ru: 'Теперь слон g7 грызёт гранит: d4 держат две пешки и конь, а b2 спрятана за стеной. Возьмите на c5 — и вы сами откроете ему диагональ.',
            kk: 'Енді g7 пілі гранит кеміреді: d4 сарбазын екі сарбаз бен ат ұстап тұр, ал b2 қабырғаның артында. c5 шаршысында алсаңыз, оған диагональды өзіңіз ашып берер едіңіз.',
          },
          arrows: [
            ['c3', 'd4'],
            ['c3', 'b4'],
          ],
          also: [
            {
              san: 'c4',
              text: {
                en: 'More space, and Black gets the square e4 for a knight. Good, but it needs exact play afterwards; the pyramid needs less.',
                ru: 'Больше места, но чёрный конь получит поле e4. Хорошо, только дальше играть надо точнее, чем с пирамидой.',
                kk: 'Орын көбейеді, бірақ қара ат e4 шаршысын алады. Жақсы жүріс, тек кейін пирамидаға қарағанда дәлірек ойнау керек.',
              },
            },
          ],
          wrong: [
            {
              san: 'dxc5',
              text: {
                en: 'The knight takes on c5 and comes to life, the bishop on g7 sees b2, and your centre is gone. All of Black’s wishes in one move.',
                ru: 'Конь возьмёт на c5 и оживёт, слон g7 увидит b2, а центра у вас нет. Все мечты чёрных исполнились за один ход.',
                kk: 'Ат c5 шаршысында алып, тіріледі, g7 пілі b2 сарбазын көреді, ал орталығыңыз жоғалады. Қаралардың бар арманы бір жүрісте орындалады.',
              },
            },
          ],
        },
        {
          san: 'b6',
          text: {
            en: 'The bishop on c8 looks for daylight on b7. But the pawn on b6 is a step nearer to you now, and that gives you something to do.',
            ru: 'Слон c8 выйдет на b7. Но пешка b6 теперь на шаг ближе к вам, и у вас появилось дело.',
            kk: 'c8 пілі b7 шаршысына шығады. Бірақ b6 сарбазы енді сізге бір қадам жақын, сізге жұмыс табылды.',
          },
          arrows: [['c8', 'b7']],
        },
        {
          san: 'a4',
          lead: {
            en: 'The black pawn on b6 can be reached. Which pawn sets out for it and helps your rook on the way?',
            ru: 'До чёрной пешки b6 можно дотянуться. Какая пешка пойдёт к ней и заодно поможет ладье?',
            kk: 'b6 шаршысындағы қара сарбазға жетуге болады. Қай сарбаз соған қарай шығып, тураға да көмектеседі?',
          },
          text: {
            en: 'You mean to go on to a5 and exchange on b6: your rook then has an open file without leaving home. If you wait, Black puts a pawn on b5 and gains the space instead.',
            ru: 'Замысел простой: a5 и размен на b6, и ладья получит открытую линию, не сходя с места. Промедлите — и чёрные сами двинут пешку на b5 и захватят место.',
            kk: 'Ойыңыз қарапайым: a5 және b6 шаршысындағы айырбас, сонда тура орнынан қозғалмай-ақ ашық жол алады. Кешіксеңіз, қаралардың өзі b5 жүріп, орын алып қояды.',
          },
          arrows: [
            ['a4', 'a5'],
            ['a1', 'a4'],
          ],
          also: [
            {
              san: 'Nbd2',
              text: {
                en: 'The last piece comes out, and that is always good. The pawn move first stops b5; the knight will follow.',
                ru: 'Выходит последняя фигура, это всегда хорошо. Но ход крайней пешкой сразу мешает b5, а конь выйдет следом.',
                kk: 'Соңғы тас шығады, бұл әрқашан жақсы. Бірақ шеткі сарбаздың жүрісі b5 жүрісіне бірден кедергі жасайды, ат содан кейін шығады.',
              },
            },
          ],
        },
      ],
      end: {
        text: {
          en: 'A level game without danger. Bring the knight to d2, then play a5 and exchange when it suits the rook. If Black pushes e5, take or put the bishop on h2, but do not be in a hurry: the pawn on d4 keeps the bishop on g7 quiet. A knight on c4 would look at b6 and d6.',
          ru: 'Игра равная и безопасная. Выводите коня на d2, потом играйте a5 и меняйтесь, когда это выгодно ладье. На ход e5 берите или уходите слоном на h2, но не спешите: пока пешка на d4, слон g7 молчит. Хорошо смотрится конь на c4: оттуда видны b6 и d6.',
          kk: 'Ойын тең әрі қауіпсіз. Атты d2 шаршысына шығарып, содан кейін a5 жүріңіз де, тураға тиімді кезде айырбастаңыз. e5 жүрісіне алыңыз не пілді h2 шаршысына апарыңыз, бірақ асықпаңыз: d4 сарбазы тұрғанда g7 пілі үнсіз. c4 шаршысындағы ат жақсы тұрар еді: одан b6 мен d6 көрінеді.',
        },
        arrows: [
          ['b1', 'd2'],
          ['a4', 'a5'],
          ['f4', 'h2'],
          ['f3', 'd2'],
        ],
      },
    },
  ],
};
