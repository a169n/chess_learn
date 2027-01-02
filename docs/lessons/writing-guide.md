# Writing lessons

This guide is the contract for every lesson in `src/content/lessons/data/`. The format is defined in `src/content/lessons/schema.ts`; `the-rook.ts` is the model to copy. The checks in `npm run lessons:check` enforce what can be checked by a program (the section "What the check does" below says how to read it); the rest is on the author and the reviewers.

## Who reads a lesson

Level 0: someone who has never played chess. Level 1: someone who knows how the pieces move and what checkmate is, and nothing more. They read on a phone as often as on a computer, in English or in Russian. They came to learn, not to be entertained: be plain, warm and exact.

## Shape of a lesson

- 6 to 10 steps. Open with one `explain` step (two at most). After that never put two `explain` steps in a row. At least two thirds of the steps make the learner do something, and the last step is an exercise.
- Every step has a board, also one about the rules of a game or the clock: without one the learner looks at an empty, dimmed board. Show the piece or the situation the text speaks of.
- One idea per step. A step that needs two ideas is two steps.
- Go from easy to hard. The last step is the hardest exercise of the lesson and uses what the lesson taught, without help in the prompt.
- Use only ideas the course has already taught (see the order below). A lesson may lean on earlier lessons freely.
- Do not repeat a position from another lesson. Positions are your own; do not copy them from books, sites or other courses. Two lessons may show the same picture in an `explain` step, or the same drill of one or two pieces; they may not set an exercise on the same board of three or more pieces.

## Step types and when to use them

- `explain`: text, with a board that shows what it is about. Use arrows and highlighted squares rather than long sentences about where things are.
- `collect`: the learner moves one piece to collect stars. For learning how a piece moves, and for short routes (two to four moves). The board may be a drill without kings. Only that one piece moves, the way its kind moves: it may capture enemy pieces, and there is no check, no castling and no promotion. One to eight stars, each on an empty square; the step ends with the last star. Set `maxMoves` to the smallest possible number of moves, or one more in the first lessons. A pawn must not be able to reach its last rank before it has every star. Because a drill has no check, a king in a `collect` step may step onto an attacked square: keep enemy pieces that attack its way off a king's drill, and teach where the king may not go with `select` and `move` steps.
- `select`: the learner marks squares: "every square the knight can jump to", "the piece that is not defended". The answer has one to eight squares.
- `move`: find one move. The position is a legal chess position with both kings, given as a full FEN with all six fields, and the learner plays the side to move.
- `line`: several moves in a row with the opponent's replies played for the learner. The replies must be forced or clearly the most natural ones. A line has three moves or more, and an odd number of them: the learner makes the first and the last. It takes exactly one move at each of the learner's turns (a line has no `anyMate`), so each of those moves must be the only good one. Where several moves are equally good, as they often are in a won endgame, use a `move` step that accepts all of them, or a shorter line that is forced.
- `choice`: a question with two to four answers, with a board that goes with it and does not give the answer away. The right answer is not always the first one.

## Exercises must be sound

- In a `move` step, `accept` lists every move that answers the prompt equally well. Run `LESSONS=<id> npm run lessons:check` and read the engine report: if the engine's best move, or another move as good as an accepted one, also does what the prompt asks, accept it or change the position until the answer is unique. An exercise with an unlisted good answer tells a learner who found it that they were wrong.
- Use `anyMate: true` in every step whose task is to give checkmate, and in every other `move` step whose position has a mate in one: a learner who gives checkmate is never told that the move was wrong.
- A promotion names its piece: `e8=Q+`, `e8=N+`. Where the answer is a knight, a queen is a wrong move.
- The prompt says what to achieve ("win the queen", "give checkmate"), not which piece to move, unless the step is about that piece.
- Add `wrong` feedback for the one to three most tempting wrong moves. Say why the move fails in one sentence ("That is check, but the king escapes to g7.").
- A hint points at the idea, not at the move ("Look at the black king's back rank.").
- The `success` text says why it worked, in one sentence. It is not praise alone.
- Keep the position small: only the pieces the idea needs, plus enough to make it a believable position. Material need not be equal before the answer, but the game should be about level after it: when the learner is winning whatever they play, the engine finds many moves almost as good as the answer, and so will the learner. (In `the-rook` White is a knight down before the capture and level after it.)
- White is at the bottom unless the learner plays Black; then set `orientation: 'black'`. In a `move` and a `line` step the learner plays the side to move, so the board is turned exactly when Black is to move.
- Write every move in `accept`, `wrong` and `moves` exactly as chess.js writes it from that position, with `+` and `#` (`Qxf7#`, `e8=Q+`, `O-O`).

## Text

- Short sentences. Plain words. No jokes that depend on the language, no exclamation marks in rows, no emoji. The marks `!` and `!!` after a move are not used: the course does not teach them.
- Explain a new term the first time it appears and mark it in bold once in the lesson: `**fork**`. Bold is the only formatting; a blank line starts a new paragraph. Nothing else is allowed (no lists, links, headings or code marks). A title, a summary and a choice option are one line without bold.
- Length, per language (the check refuses longer text): lesson title 48 characters, summary 140, `explain` text 480, prompt 200, hint 180, success 240, feedback for a wrong move 180, a choice option 90, a choice explanation 280. Aim well below these.
- Name squares in lowercase: e4. In Level 0 describe moves in words ("move the rook to d8", «пойдите ладьёй на d8»); the lesson on notation comes near the end of Level 0. In Level 1 short notation is welcome in text: English with K, Q, R, B, N (`Qh5`, `Nxe5`), Russian with Кр, Ф, Л, С, К (`Фh5`, `К:e5`), castling `0-0` and `0-0-0` in both.
- Do not mention buttons or other parts of the screen, and do not say click, tap, press or drag (in Russian: нажмите, перетащите, кнопка, экран). Say what to do on the board: "Move…", "Select every square…", "Choose…". The check takes these words for the screen in their chess senses too ("press the attack"), so say that in other words.
- English uses British spelling: centre, defence, colour, practise (verb).
- Type ordinary spaces, and a long dash (—) with a space on each side. Do not type no-break spaces or tabs: the site ties short Russian words and dashes to their neighbours itself, and the check refuses them.

## Russian

- Write Russian as a Russian chess teacher would say it, not as a translation of the English sentence. The two texts of a step must teach the same thing; they need not match word for word.
- Address the reader as «вы» (lowercase), with imperatives such as «пойдите», «возьмите», «найдите», «отметьте», «выберите». Use «ё» everywhere it belongs. A saying that says «ты» keeps its words, inside «…»: «Тронул — ходи».
- Terms: король, ферзь, ладья, слон, конь, пешка; белые, чёрные; поле (not «клетка»), вертикаль, горизонталь, диагональ; ход, взятие, взять (not «съесть», «срубить»); шах, мат, пат, ничья; объявить шах, поставить мат; под боем (attacked), защищена, не защищена; рокировка короткая и длинная; взятие на проходе; превращение пешки; размен; лёгкие фигуры (конь, слон), тяжёлые фигуры (ладья, ферзь); центр, развитие, дебют, миттельшпиль, эндшпиль; вилка, связка, линейный удар, вскрытое нападение, вскрытый шах, двойной шах, уничтожение защиты, отвлечение; линейный мат, мат по последней горизонтали, спёртый мат, детский мат, дурацкий мат; проходная пешка, правило квадрата; материальный перевес.
- In Russian, «фигуры» strictly means pieces other than pawns. Write «фигуры и пешки» where pawns are meant too.
- Piece names decline: ладья, ладьи, ладье, ладью, ладьёй; ферзь, ферзя, ферзю, ферзя, ферзём; конь, коня, коню, коня, конём; слон, слона, слону, слона, слоном; король, короля, королю, короля, королём; пешка, пешки, пешке, пешку, пешкой.

## What the check does

`LESSONS=<id>,<id> npm run lessons:check` checks the lessons named (all of them without `LESSONS`) and prints three things.

**Problems.** Each names its lesson and step and says what to change. Any problem fails the check, and `npm test` fails on the same ones. Beyond what this guide says in words, the check holds a lesson to these numbers and forms:

- 5 to 12 steps, at least half of them exercises (it prints a note, not a problem, for a lesson outside 6 to 10 steps or under two thirds exercises, and for a `collect` step that needs more than four moves).
- The id, both titles and the `puzzleTheme` as "The course" below gives them, and no field the format does not have.
- The board of a `move` or `line` step written exactly as the chess core writes that position; where yours differs, the problem shows the form to copy.
- Every move legal and written as chess.js writes it; for a slip such as `Re5` for `Rxe5` the problem shows the right spelling.
- In a `line`, no other checkmate at one of the learner's moves.
- `maxMoves` equal to the fewest moves that collect the stars, or one more.
- The text rules of this guide that a program can see: length, formatting, dashes, squares in lowercase, no notation in Level 0 texts except in the lesson `notation`, words about the screen, British spelling, «вы», «ё», the Russian chess words. These go by word lists, which catch the usual slips and not every one: proofread all the same.
- No exercise on a board of three or more pieces that another lesson also sets an exercise on.

**The engine report**, for every `move` and `line` step. It never fails the check; it is for you to read. For each position it shows the engine's best move, each accepted move with what it loses against the best one (in chances of winning, out of 100), and the "possible missing answers": moves that are not accepted and lose less than 3 points. Go through every one of those: if it also does what the prompt asks, accept it or change the position. An accepted move that loses 3 points or more is marked too: either the position or the answer is wrong. For a `line` it also says of each reply whether it is forced, the engine's own choice, or what it loses.

**The result**, in one line.

## The course

Ids are fixed (they are the page addresses). Titles are fixed in both languages. The points under each lesson are what it must teach; how to teach it is the author's work. `puzzleTheme`, where given, goes into the lesson.

### Level 0. The rules

1. `the-board` — The board / Доска. 64 squares, light and dark; a light square in each player's right-hand corner; files a to h and ranks 1 to 8; how a square gets its name; diagonals; where the pieces start (the queen on her own colour); White moves first.
2. `the-rook` — The rook / Ладья. Straight lines along files and ranks, any distance; cannot jump; captures by landing on an enemy piece.
3. `the-bishop` — The bishop / Слон. Diagonals, any distance; cannot jump; stays on squares of one colour for the whole game, so each side has a light-squared and a dark-squared bishop; captures.
4. `the-queen` — The queen / Ферзь. Moves like a rook and like a bishop; the strongest piece; captures.
5. `the-king` — The king / Король. One square in any direction; the most important piece: lose it and the game is lost; it may never step onto a square an enemy piece attacks (check itself comes in lesson 10).
6. `the-knight` — The knight / Конь. The L-shaped move, «буквой Г»; the only piece that jumps over others; every move changes the colour of its square; strong in the middle, weak in the corner.
7. `the-pawn` — The pawn / Пешка. One square forward; two from its starting square; captures one square diagonally forward and only that way; never backward; blocked by anything in front of it. Say that two special pawn rules come later.
8. `capturing` — Capturing / Взятие. To capture is to move onto an enemy piece's square; the piece leaves the board for good; capturing is never compulsory (unlike draughts, шашки); look for pieces that can be taken for nothing.
9. `attack-and-defence` — Attack and defence / Нападение и защита. A piece attacks what it could capture next move. Four answers to an attack: move away, capture the attacker, block the line, defend the piece so that you can take back. A defended piece can still be lost to a cheaper attacker.
10. `check` — Check / Шах. A king under attack is in check and must get out at once: move the king, capture the checking piece, or block. A move that leaves your own king in check is not allowed. The king is never captured.
11. `checkmate` — Checkmate / Мат. Check with no way out ends the game: that is the aim of chess. How to test a mate: can the king move, can the checker be taken, can the check be blocked. `puzzleTheme: 'mateIn1'`.
12. `mate-in-one` — Mate in one / Мат в один ход. Practice only: mates in one with the queen, the rook, the bishop, the knight and a pawn, from easy to hard, including one position where the obvious check is not mate. `puzzleTheme: 'mateIn1'`.
13. `stalemate-and-draws` — Stalemate and draws / Пат и ничья. Stalemate: no legal move and no check is a draw, so take care when winning. Other draws: agreement, too little material to mate, the same position three times, fifty moves without a capture or a pawn move.
14. `castling` — Castling / Рокировка. The king goes two squares towards a rook and the rook jumps over it; short and long. Allowed only if neither piece has moved, nothing stands between them, the king is not in check and does not cross or land on an attacked square. The rook may be attacked.
15. `en-passant` — En passant / Взятие на проходе. A pawn that advances two squares and lands beside an enemy pawn can be captured by it as if it had gone one square; only on the very next move.
16. `promotion` — Promotion / Превращение пешки. A pawn that reaches the last rank becomes a queen, rook, bishop or knight; almost always a queen; a second queen is allowed; one example where a knight is the right choice. `puzzleTheme: 'promotion'`.
17. `piece-values` — Piece values and fair trades / Ценность фигур и размены. Pawn 1, knight 3, bishop 3, rook 5, queen 9, the king beyond price. Before a capture, count what you get and what you give. Equal trades, good trades, bad trades.
18. `notation` — Reading and writing moves / Запись ходов. Piece letters (K, Q, R, B, N; in Russian Кр, Ф, Л, С, К), no letter for a pawn; a move is the piece and the square it goes to; x (in Russian a colon) for a capture; + for check, # for mate; 0-0 and 0-0-0; e8=Q; move numbers. The site shows piece pictures in move lists by default and the reader can switch to letters in the settings.
19. `at-the-board` — At the board / За доской. How a real game goes: shaking hands; touch-move («тронул — ходи») and "I adjust" («поправляю»); the clock and losing on time, which is a draw when the opponent could not give mate at all; resigning, and why a beginner should not hurry with it; offering a draw and claiming one. What is different in a game online, and that this site has no clock. Whatever it says about the rules follows the FIDE Laws of Chess. Moves are still described in words.

### Level 1. First tactics and checkmates

20. `two-rook-mate` — Two-rook mate / Линейный мат. Two rooks (or a queen and a rook) take the ranks from the king one by one, like a ladder; when the king comes close to a rook, swing it to the far side.
21. `queen-mate` — King and queen mate / Мат ферзём. Shut the king in with the queen (a knight's move away from it), bring your own king, mate on the edge. The trap to avoid is stalemate.
22. `rook-mate` — King and rook mate / Мат ладьёй. The rook cuts the king off, the kings face each other, a waiting move with the rook, mate on the edge. The king has to help.
23. `back-rank-mate` — Back-rank mate / Мат по последней горизонтали. A king shut in by its own pawns is mated by a rook or queen on the last rank; how to defend (an escape square, «форточка», or a guard on the rank); one mate in two that first removes the guard. `puzzleTheme: 'backRankMate'`.
24. `mating-patterns` — First mating patterns / Типичные маты. Four pictures to remember: the queen next to the king and protected; the smothered mate («спёртый мат»); rook and knight in the corner; queen and bishop on one diagonal aimed at h7. End with the smothered mate in two. `puzzleTheme: 'mateIn2'`.
25. `hanging-pieces` — Hanging pieces / Незащищённые фигуры. A piece that is attacked and not defended is lost. Before every move: what of mine is attacked and what of theirs is undefended. Counting attackers and defenders on one square. `puzzleTheme: 'hangingPiece'`.
26. `the-fork` — The fork / Вилка. One piece attacks two at once and only one can be saved: knight forks (above all king and queen), pawn forks, queen forks with check. `puzzleTheme: 'fork'`.
27. `the-pin` — The pin / Связка. A bishop, rook or queen attacks a piece that cannot move without exposing something more valuable behind it. Pinned to the king, it may not move at all. Attack a pinned piece again; a pinned piece is a poor defender. `puzzleTheme: 'pin'`.
28. `the-skewer` — The skewer / Линейный удар. A pin turned round: the more valuable piece is in front, has to move, and the one behind is taken. The commonest case is a check that wins a piece behind the king. `puzzleTheme: 'skewer'`.
29. `discovered-attack` — Discovered attack / Вскрытое нападение. One piece moves out of the way and the piece behind it attacks; the piece that moved makes a second threat. With check («вскрытый шах») the moving piece can go almost anywhere. `puzzleTheme: 'discoveredAttack'`.
30. `double-check` — Double check / Двойной шах. Two pieces give check at once; the only answer is to move the king; it often ends in mate. `puzzleTheme: 'doubleCheck'`.
31. `removing-the-defender` — Removing the defender / Уничтожение защиты. When one piece holds something together, capture it, chase it away or lure it away, and take what it guarded. `puzzleTheme: 'capturingDefender'`.
32. `the-sacrifice` — The sacrifice / Жертва. Giving up material on purpose for checkmate or to win back more. What tells a sacrifice from a blunder is calculation: checks, captures, threats, and an answer to every reply. Taking a piece the opponent gives up for nothing. `puzzleTheme: 'sacrifice'`.
33. `control-the-centre` — Control the centre / Борьба за центр. The four central squares; pieces in the centre reach more squares; open with a centre pawn; aim pieces at the centre. `puzzleTheme: 'opening'`.
34. `develop-your-pieces` — Develop your pieces / Развитие фигур. Knights and bishops out first; a new piece with every move; no second move with the same piece without a reason; the queen stays home early; castle and connect the rooks. `puzzleTheme: 'opening'`.
35. `king-safety` — King safety / Безопасность короля. Castle early; keep the pawns in front of the castled king where they are; the squares f7 and f2 are guarded by the king alone; a king left in the centre is hit along open lines. `puzzleTheme: 'exposedKing'`.
36. `opening-mistakes` — Common opening mistakes / Типичные ошибки в дебюте. The scholar's mate («детский мат»): how it works and how to stop it; the fool's mate («дурацкий мат»); copying the opponent's moves; moving the f-pawn early. `puzzleTheme: 'opening'`.
37. `trade-when-ahead` — Trade when ahead / Размены при материальном перевесе. With extra material, exchange pieces: the extra piece counts for more with every trade. When behind, keep the pieces on. Do not trade into a draw. `puzzleTheme: 'endgame'`.
38. `the-passed-pawn` — The passed pawn / Проходная пешка. A pawn with no enemy pawn ahead of it on its own or the neighbouring files; push it; the rule of the square («правило квадрата») tells whether the king catches it; the king escorts it; a breakthrough that makes a passed pawn. `puzzleTheme: 'advancedPawn'`.
