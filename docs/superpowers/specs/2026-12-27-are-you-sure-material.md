# “Are you sure?”: texts and test positions

For [the design](2026-12-27-are-you-sure-design.md).

## Texts

All of them were measured with the font of the site: at most three lines at 320 px, two everywhere else. A new one has to be, too. Never the same twice in a row, and not the same first word either. In Russian Tai has no past tense. In Kazakh the pieces are named with their colour («ақ атты»), for «атты» alone can be read otherwise. Pieces and colours in “why” are examples. The Kazakh waits for a native reader, «Анық па?» first of all.

“Too little was taken”: only where the move itself took something, with the name of what it took. “It is free”: only where nothing can take back. The mate question that speaks of a check: only where the computer's move is one.

| | Russian | Kazakh | English |
| --- | --- | --- | --- |
| piece, the one that has just moved | Точно? Посмотрите, что теперь может взять компьютер.<br>Не спешите. Там, куда вы пошли, безопасно?<br>Уверены? Кто теперь смотрит на это поле? | Сенімдісіз бе? Компьютер енді нені ала алады?<br>Асықпаңыз. Сіз барған шаршы қауіпсіз бе?<br>Анық па? Бұл шаршыға енді кім шабуылдап тұр? | Are you sure? Look at what the computer can take now.<br>Take your time. Is it safe where you went?<br>Really? Who is looking at that square now? |
| piece, another one | Точно? Одна из ваших фигур осталась под ударом.<br>Подождите. Все ли фигуры под защитой?<br>Уверены? Что компьютер возьмёт первым делом? | Сенімдісіз бе? Бір тасыңыз шабуыл астында қалды.<br>Асықпаңыз. Тастарыңыздың бәрі қорғалған ба?<br>Анық па? Компьютер ең алдымен нені алады? | Are you sure? One of your pieces is still under attack.<br>Wait a moment. Are all your pieces protected?<br>Really? What will the computer take first? |
| fork | Точно? Поищите у компьютера двойной удар.<br>Не спешите. Один ответ заденет сразу две цели.<br>Уверены? Какой ход компьютера вам неприятнее всего? | Сенімдісіз бе? Компьютерде қос соққы бар ма?<br>Асықпаңыз. Бір жүріс бірден екі нысанаға тиеді.<br>Анық па? Компьютердің қай жүрісі сізге ең қауіпті? | Are you sure? Look for a double attack.<br>Take your time. One reply hits two targets at once.<br>Really? Which reply would you like least? |
| mate | Точно? Посмотрите, спокойно ли вашему королю.<br>Подождите. Куда уйдёт ваш король, если будет шах?<br>Не спешите. Сначала проверьте короля. | Сенімдісіз бе? Патшаңыз қауіпсіз бе?<br>Асықпаңыз. Шах берілсе, патшаңыз қайда қашады?<br>Тағы бір қараңыз. Алдымен патшаңызды тексеріңіз. | Are you sure? Is your king safe?<br>Wait a moment. Where does your king go after a check?<br>Take your time. Check on your king first. |
| queening | Точно? Посмотрите, куда идёт чужая пешка.<br>Не спешите. Одной пешке до цели совсем близко. | Сенімдісіз бе? Қарсылас сарбазы қайда бара жатыр?<br>Асықпаңыз. Бір сарбаздың айналуына аз қалды. | Are you sure? Where is that pawn going?<br>Take your time. One pawn is very close to its goal. |
| stalemate | Точно? А компьютеру есть чем пойти?<br>Подождите. Какой ход останется у компьютера? | Сенімдісіз бе? Компьютердің жүретін жүрісі бар ма?<br>Асықпаңыз. Компьютерге қандай жүріс қалады? | Are you sure? Does the computer have a move?<br>Wait a moment. Which move does that leave the computer? |
| why: it is free | Конь возьмёт ладью, а взять в ответ нечем. | Қара сарбаз ақ уәзірді тегін алады. | The knight takes your bishop for free. |
| why: a cheaper piece takes | Пешка возьмёт ладью: размен не в вашу пользу. | Қара сарбаз ақ уәзірді алады: айырбас сізге тиімсіз. | The pawn takes your bishop: a bad trade for you. |
| why: too little was taken | Король возьмёт ферзя: за пешку это дорого. | Қара патша ақ уәзірді алады: бір сарбаз үшін бұл қымбат. | The king takes your queen: too much for a knight. |
| why: attacked more often than defended | Конь возьмёт ладью: защитников не хватает. | Қара уәзір ақ уәзірді алады: қорғаушы жетпейді. | The bishop takes your knight: too few defenders. |
| why: fork | Двойной удар: ладью спасти уже не успеть. | Қос соққы: ақ уәзірді құтқарып үлгермейсіз. | A double attack: there is no time to save the bishop. |
| why: mate in 1 | Следующим ходом компьютер поставит мат. | Компьютер келесі жүрісте мат қояды. | The computer mates on the next move. |
| why: mate in 2 or 3 | С этого хода начинается мат: от него уже не уйти. | Осы жүрістен мат басталады, одан қашып құтыла алмайсыз. | This move begins a mate that cannot be stopped. |
| why: queening | Пешка станет ферзём, и её уже не остановить. | Сарбаз уәзірге айналады, оны тоқтата алмайсыз. | The pawn becomes a queen and cannot be stopped. |
| why: stalemate | Ходить нечем, шаха нет: это пат, и партия вничью. | Жүретін жүріс жоқ, шах та жоқ: бұл пат, тең ойын. | No move and no check: that is stalemate, a draw. |
| after taking back: piece | Ищите ход, после которого всё под защитой. | Тастарыңыздың бәрі қорғалатын жүріс іздеңіз. | Look for a move that leaves everything protected. |
| after taking back: fork | Ищите ход, после которого двойного удара нет. | Қос соққыға жол бермейтін жүріс табыңыз. | Look for a move that allows no double attack. |
| after taking back: mate | Сначала защитите короля. | Алдымен патшаңызды қорғаңыз. | Protect your king first. |
| after taking back: queening | Сначала остановите пешку. | Алдымен сарбазды тоқтатыңыз. | Stop the pawn first. |
| after taking back: stalemate | Оставьте компьютеру хотя бы один ход. | Компьютерге кемінде бір жүріс қалдырыңыз. | Leave the computer at least one move. |
| a good second move | Так надёжнее.<br>Вот это другое дело.<br>Теперь всё на месте. | Осылай сенімдірек.<br>Міне, енді жақсы.<br>Енді бәрі орнында. | That is safer.<br>Much better.<br>Now everything is in place. |
| after the fifth question | Это был последний вопрос за партию. Дальше сами! | Бұл партиядағы соңғы сұрақ осы. Әрі қарай өзіңіз! | That was the last question of this game. Over to you! |

| Buttons and the rest | Russian | Kazakh | English |
| --- | --- | --- | --- |
| take back | Вернуть ход | Қайтару | Take back |
| leave | Оставить | Қалдыру | Keep it |
| why | Почему? | Неге? | Why? |
| switch off | Не спрашивать | Сұрамау | Stop asking |
| when it is off | Вопрос «Точно?» выключен. Включить его можно в настройках. | «Сенімдісіз бе?» сұрағы өшірілді. Оны баптаулардан қайта қоса аласыз. | “Are you sure?” is off. You can switch it on in the settings. |
| result | Вопросов «Точно?»: 3, ходов взято назад: 2. | «Сенімдісіз бе?» сұрағы: 3, қайтарылған жүріс: 2. | “Are you sure?” was asked: 3, moves taken back: 2. |
| result, none | Вопросов «Точно?» не было. | «Сенімдісіз бе?» сұрағы қойылған жоқ. | “Are you sure?” was never asked. |
| review | Вопросов «Точно?»: 3. Ходов взято назад: 2, в разборе их нет. | «Сенімдісіз бе?» сұрағы: 3. Қайтарылған жүріс: 2, олар талдауға кірмеді. | “Are you sure?” was asked: 3. Moves taken back: 2. They are not in this review. |

## Positions

Most are from the measured games; the prototype answers all of them as the last column says. The level is that of the computer.

| Position | Move | Level | Asks |
| --- | --- | --- | --- |
| `rnbqkbnr/ppp1pppp/3p4/8/4P3/8/PPPPQPPP/RNB1KBNR b KQkq - 1 2` | Bg4 | 2 | piece, g4: free |
| `r1bqkb1r/pppp1ppp/5n2/4p3/1nP5/P5PB/3PPP1P/RNBQK1NR b KQkq - 0 5` | d6 | 2 | piece, b4: another one; the engine may begin with Bxc8 |
| `rnb1kbQ1/1p2qp1p/p5p1/4p3/3pP3/8/PPP1NPPP/R1BNKB1R w KQq - 4 10` | Qxg6 | 3 | piece, g6: too little was taken |
| `r3k1nr/pp2pp1p/1qp2np1/5b2/2BP1P2/5N2/PP1N1PPP/1R1Q1RK1 w kq - 3 11` | Be2 | 5 | piece, b1: the exchange |
| `2kr1b1r/1pp2ppp/p6n/P4b2/QP3B2/2Pp4/3N2PP/R3K1NR b KQ - 1 15` | Re8+ | 3 | mate in 1 |
| `8/4k2P/4p3/1pn2b2/2PR1P2/8/K6P/2q2BR1 w - - 0 44` | h8=Q | 3 | mate in 2 |
| `8/4k2P/4p3/1pn2b2/2PR1P2/8/K6P/2q2BR1 w - - 0 44` | h8=Q | 1 | no: mate in 2 only from level 3 |
| `5k2/P7/8/1p3K2/2p4r/2p5/2n5/8 b - - 0 54` | b4 | 5 | queening |
| `B6k/5Q2/2P5/6P1/8/2P5/8/6RK w - - 5 54` | c7 | 5 | stalemate |
| `r1b1kb1r/ppppnpp1/2n2q2/1N5p/3pP3/2P2N2/PP2BPPP/R1BQK2R b KQkq - 1 7` | d6 | 7 | fork, b5c7 c7a8 |
| `r1bqkb1r/pppp1ppp/2n2n2/4p3/4P3/2N2N2/PPPP1PPP/R1BQKB1R w KQkq - 4 4` | Nxe5 | 1 | piece, e5 (the Halloween gambit) |
| `r1bqkb1r/ppp2ppp/2n5/3np1N1/2B5/8/PPPP1PPP/RNBQK2R w KQkq - 0 6` | Nxf7 | 1 | no: a sound sacrifice |
| `r1bqkbnr/1p1p1ppp/p1n1p3/8/3B4/N6N/PPP1PPPP/R2QKB1R w KQkq - 0 6` | c4 | 4 | no: the knight on a3 is protected, the loss is another |

The sound gambits and sacrifices at which Tai must stay silent, move by move: King's, Evans, Danish, Morra, Queen's, Budapest, Benko, Scotch, Marshall, Cochrane, Stafford, Traxler, the Fried Liver, the Greek gift, Légal's mate for the side that gives it, and Morphy's opera game.
