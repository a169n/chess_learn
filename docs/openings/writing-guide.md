# Writing openings

This is the contract for every opening in `src/content/openings/data/`. The format is in `src/content/openings/schema.ts`, the model is `data/italian-game.ts`, the design is `docs/superpowers/specs/2026-12-27-openings-design.md`. The rules of `docs/lessons/writing-guide.md` ("Text", "Russian") and `docs/lessons/kazakh-guide.md` hold here too; this guide says what is different. Read all three and the model before you write.

## Who reads it

A player of 600 to 1200 on Chess.com, on a phone as often as on a computer. They know the rules, forks and pins, and lose most games to a piece left hanging. They do not want theory. They want to know **why** a move is played and what to do when the opponent does something else.

Nobody likes uniform texts ("winning chances fell from 36 % to 28 %"), a board that does not answer, and answers nobody explains. So the first rule is: **every text says something about this position that would be false in another one.** Take a sentence and ask whether it could stand under ten other moves. "A natural developing move that fights for the centre" could. "From here the knight sees e5 and g5, and h6 would cost Black a move" could not.

## Your files

One opening is one file, `src/content/openings/data/<id>.ts`, which exports `opening`, and beside it `src/content/openings/answers/<id>.json`, which the check writes for you. You edit nothing else. Ids, names, beginnings, levels and recommendations are in `catalogue.ts` and are settled; if one of them seems wrong, say so in your report.

All 22 openings of the catalogue are written. Where two files meet in one position from both sides (`london-system` and `against-the-london`, say), the facts in them must agree, and so must what they say of a move: see "The check".

## What each should have in it

The first line is the main one; two to four more really occur at this level. What people play against beginners counts, not what grandmasters play. One line at least shows a trap or a typical mistake. Suggestions, to be checked with the engine:

- `scotch-game`: 4… Bc5, 4… Nf6 with 5. Nxc6, the early 4… Qh4 or 4… Nxd4.
- `vienna-game`: 2… Nf6 3. f4 with 3… exf4? 4. e5 and with 3… d5; 2… Nc6 with 3. Bc4.
- `open-game` (Black): against the Italian, the Ruy Lopez, the scholar's mate with Qh5, the Scotch.
- `london-system`: the set-up against … d5 with … c5 and … Qb6, against … g6, the attack with Ne5 and Bxh7+.
- `against-the-london` (Black): 2… c5 with … Nc6 and … Qb6, the pawn on b2, the exchange of the bishop from f4.
- `queens-gambit`: declined, accepted (with 3… b5?), the Slav; the trap 4. Bg5 Nbd7 5. cxd5 exd5 6. Nxd5? belongs under `wrong`.
- `queens-gambit-declined` (Black): Bg5, the exchange, Bf4 or Nf3 without c4.
- `alapin-sicilian`: 2… d5, 2… Nf6, 2… Nc6 or 2… d6 with a full centre.
- `sicilian-defence` (Black): choose one set-up and keep to it; the open Sicilian, Bc4 at once, the closed one, 2. c3.
- `scandinavian-defence` (Black): 3. Nc3 with one square for the queen, 2. e5, 3. Nf3, the queen that is caught.
- `french-advance`, `french-defence`: the base of the chain at d4, … Qb6, the bad bishop, Bd3 with the pawn on d4 offered.
- `caro-kann-advance`: 3… Bf5 with 4. Nf3 or h4, 3… c5; how the bishop on f5 is caught.
- `caro-kann-defence` (Black): the advance, the exchange, 3. Nc3 dxe4 with the knight on e4 and the mate on d6 or f7, two knights.
- `pirc-defence` (Black): Nf3 and Be2, the attack with f3 or Be3 and Qd2, f4, Bc4 with e5.
- `kings-indian-defence` (Black): the classical … e5, f3, an early e5, White without c4.

## The format in short

- `summary`: one line for the card, what kind of game it gives. It is no advertisement.
- `recommended`: only where the catalogue recommends it: why a beginner should start here.
- `idea`: three or four thoughts, one or two sentences each. Each draws something: `arrows`, `squares`, or both. They are shown on the position of the catalogue; `at: { line, move }` puts one on another position.
- `plans.white`, `plans.black`: what each side wants, drawn as well, mostly `at` a later move of the main line.
- `lines`: each with an `id` that never changes (progress is saved under it), a `kind` (`main`, `line`, `trap`), a `title`, `about` (what it is and how the learner recognises it: which move of the opponent starts it), the `moves`, and `end`.
- **A line that begins like another one says where it leaves it**: `from: { line: 'main', move: '3. Bc4' }`, or `'3... Bc5'` for a move of Black's. It then gives only its own moves, and the first of them is the opponent's.
- **The learner has one move in every position, in all lines.** Whoever plays from memory must not have to guess which line it is. When two moves are equally good, choose one and put the other under `also`.
- A move has `san` (as chess.js writes it, with `+`), `text`, and `arrows` and `squares` for **the position after the move**. An arrow takes the colour of the piece it starts from by itself: blue for the learner, red for the opponent. A second arrow may go on where the first ends (b1–d2, d2–f1).
- The learner's moves also have a `lead`: what the position asks for, **without naming the move or its square**. It is read before the move is made, over the arrow in "Learn", as the first help in "From memory". A question is good; "Develop a piece" is not enough.
- `also`: other good moves the learner may well try. They are no mistake, and the text says what is good about them and why this line goes another way. The page puts "Also a good move." before it, so begin with what the move does and not with praise ("Good:", «Тоже хорошо:», «Можно:»).
- `wrong`: tempting moves that are worse, with the reason on the board: what is taken, who is attacked, what comes next. Write these where a player of this level really goes wrong, two or three in a line. You need not cover the rest: the check has the engine rate every other move and looks for the reason on the board. `risky: true` is for a known trap that the engine can hold with moves nobody finds (3… Nxe4 in the Petrov): the engine is not believed there.
- `mistake: true` on a move of the **opponent's** that is one. It gets the sign on the board, and the text says why it is wrong.
- `offer: true` on a move of the **learner's** that gives something up on purpose. The text says what is given and what for.
- `end`: what to aim for now, two to four sentences and arrows: where the last pieces go, which pawn moves next, what to exchange. This is what the learner takes into the game.

## Length

Characters in each language, at most; stay well below. A phone shows about seven lines under the board.

| summary | recommended | idea | plan | title | about | lead | move | remark | end |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 110 | 220 | 220 | 320 | 48 | 360 | 130 | 280 | 200 | 380 |

An opening has three to six lines. A line has 6 to 10 moves of the learner, counted from the first move of the game (the check lets 5 to 12 pass), and stops where the plan is clear, not where a book ends.

## Tone

- Say why, and what happens without it: "On c4 it would have been exchanged, and nobody would look at f7 any more." Most moves of the learner have both halves in one or two sentences. Do not begin them all in the same way.
- A move of the opponent's gets the same care: what it wants, what it leaves behind. The learner has to answer it.
- Squares and pieces, not evaluations. No per cent, no "slightly better", no "with compensation". "You are a pawn up, and Black has two open files" says it.
- Honest: where a line is only equal, say so. Where the learner stands a pawn down for an attack, say that too. Do not promise a win.
- Short notation is welcome: `Nxe5` in English, `К:e5` in Russian and Kazakh, castling `0-0` there. A pawn move is just its square: "then d4". In running English write moves without a number unless it is needed.
- Nothing about the screen, no "click", no exclamation marks in rows, no names of masters, no years.
- The three languages say the same thing, each as a teacher of that language would. Russian: «вы», «ё», поле, взять. Kazakh: сіз, сарбаз, уәзір, тура, піл, ат, шаршы; an ending never hangs on a square («c4 шаршысында», «e5 сарбазы»); for the knight «f3 шаршысындағы ат».

## The check

```
OPENINGS=pirc-defence npm run openings:check
```

Several ids may be given, separated by commas; without `OPENINGS` it checks every opening. It prints the **problems** first, then a table of all lines with the engine's score of every move **from the learner's side** in pawns, and what a move loses against the engine's best (in hundredths of a pawn). Any problem fails it. The first run asks the engine about everything and takes some minutes; what it found is kept in `node_modules/.cache/openings`, so the next runs take seconds and ask only about what is new. Settle the moves first and run it once with short texts; then write.

It looks at:

- the format: legal moves written as chess.js writes them; three to six lines; the first is the main one and comes to the position of the catalogue; lines part with the opponent's move; one move of the learner for each position, also where lines come together again;
- the texts: all three languages, length, the rules of the lessons (British spelling, «ё», «вы», the Kazakh letters and words, no words about the screen), nothing in per cent, no text used twice, none too short to say anything, a lead that does not give the move away;
- the drawings: squares that exist, arrows that some piece could go and that begin at a piece; every idea, plan and end draws something;
- the engine, at depth 18: no move of the learner loses more than 60 against the best one (unless `offer`); no line ends worse than −0.80 for the learner; nothing under `also` loses more than 60 against the move of the line, nothing under `wrong` less than 30; the opponent's move that loses more than 120 is marked `mistake`, and one that is marked loses at least 60.

**How the other moves are rated.** Against the best move of the position, not against that of the line: up to 35 behind it is good, up to 90 playable, more is bad. In the first moves a pawn from the edge, the f-pawn, an early queen, a walk of the king or the rook is never called good because of the engine alone. A move that any opening of the site plays or praises is good everywhere (`taught.ts`): when you change an opening, run the check for all of them, and `npm test` compares the verdicts.

When there is no problem it writes `answers/<id>.json`: commit it with the opening. **`npm test` fails when the lines have changed and the file has not.** Never edit it by hand.

The engine does not know whether a sentence is true. If you write that a piece is lost, that a square is weak or that a mate follows, play it out on the board. The check also cannot tell whether a line occurs in real games, whether the learner understands the text, and whether it is dull. Read it once more as the learner, line by line, on the page: `npm run dev`, then `/ru/openings/<id>/`.

Before you hand over: the check passes, `npx vitest run src/content/openings` passes, `npx prettier --check` and `npx eslint` are quiet on your files.
