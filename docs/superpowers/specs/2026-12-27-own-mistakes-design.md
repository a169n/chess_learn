# Puzzles from your own mistakes: design

The site takes the blunders out of the learner's games and gives them back as puzzles until they are learnt. Three rules stand over the rest: **one thing worth finding, every move answered at once, nobody waits.**

## Which errors become puzzles

Moves of the learner's side labelled blunder, mistake or missed chance, with 25 points of winning chances or more before and under 85 after (points are for the rule and never shown). The side is `learnerOf`; where it is not known the review asks. The two saved lines do not say how many moves are right, so each error is **looked at again: depth 12, six lines**. A move is

- **right** within 5 points of the best; where there is a mate in up to 3, only a mate as fast,
- **near** within 10; within 20 if it does what was asked, that is wins material too, or saves the piece that was to be saved; a slower mate; or any move after which the game is as good as won (85),
- **wrong** otherwise.

At most 3 moves may be right and 5 right or near. So the six lines judge every answer, and solving needs no engine. Where the sixth line is within 20 as well, twelve are asked for: there may be more moves that do what was asked, and with more than five there is no puzzle.

| Question | Asked when |
| --- | --- |
| **Find the better move**, before the error | It mates in up to 3, promotes, or wins a piece or the exchange for good: at once, or with the move behind a check or a capture. Or it saves: a piece hangs or mate threatens, the played move lost two pawns or more, and after the right one nothing hangs |
| **What did you overlook?**, after it, playing the opponent | The first gives nothing: a piece was put where it can be taken, say. The answer mates or wins two pawns net, at most 2 moves are right, and the opponent then has 35 points or more |

**No puzzle:** all moves lose, it was won anyway, only a pawn is won, the better move is a quiet improvement or a matter of taste, theory. Two errors of a game with one answer are one puzzle: the same move, or the same piece on the same square within ten moves of both sides. At most 4 from a game, the dearest.

**Measured** on 75 games, both sides (52 between our own opponents, 21 of people mostly above 1100, 2 of beginners):

- 896 errors gave 214 puzzles, 124 of the first question and 90 of the second; 9 in 10 are one move long.
- As built, after two people had tried it: 217 puzzles from the same errors, 117 and 100.
- For one player and game: 3.8 at 400, 2.7 at 600, 1.6 at 800, 0.8 at 1000, 0.5 at 1300 between our opponents, 0.3 in the games of people. **Ten games of a stronger learner give about three.**
- Read as a teacher in four rounds, the rule corrected between them. Of 40 unseen ones under the final rule 39 were fair and clear. One was too hard (only a knight promotion won): a line stops before an under-promotion.
- 123 checked at depth 18: in 120 the solution stayed right, in 3 it was 5 to 10 points behind; in 2 one more move was as good.
- Errors taken from depth 10 or 14 give the same puzzles (62 of 63, in 16 games).

## What is asked, and how it is judged

- **Taking back is not winning.** What the opponent's last move took is subtracted, unless it only answered a capture of the learner's on that square. When less than two pawns are left over the question is "your bishop has just been taken: what is your answer?". Of 117 `find` puzzles 22 are of this kind.
- **The goal** is saved with the puzzle: "win the knight", "win the exchange", "mate in 2", "your knight is attacked: save it", "two of your pieces are attacked", "mate threatens". Where right moves win different pieces: "win a piece".
- **The form** is that of the other puzzles: a move that plays itself, then the learner's. In the first question it is the opponent's last move, in the second the learner's own blunder, with the board turned to the opponent. All of them ran through `solver.ts` as it is. The line goes on while the next move is the only good one, 3 moves at most; another right first move ends it. What is won is then played out.
- **What was played in the game** is told after the answer; before, it would rule out a move. Who plays it again reads "So it was in the game, too".
- **Near:** "good, but there is more"; the move goes back and counts for nothing.
- **Wrong:** said at once; then a red arrow shows the reply that punishes it. The words say why (`why.ts`): what is lost at once or later, that the piece that was to be won gets away or still stands, that it was only an exchange. For the move of the game the answer is saved, for others the engine looks (depth 12: 21 ms here after 0.2 s of starting; a phone perhaps 0.1 s, the first time a second or two). The learner can go on meanwhile; a late reply is dropped.
- Hint, solution and looking back stay. At the end: once more, **the game at this move** (`review/?game=…&ply=23`), **put away** (with undo).

## Coming back

Solved without mistake or hint: again after 3 days, then after 10; the third time it is learnt. Anything else: tomorrow, from the start. The same error in a new game brings a learnt one back. A day has 10: what is due first, then new ones, the newest game first. Then "Enough for today", with "More" beside it.

**The rating, the row and "not solved" stay as they are**: nobody has rated these puzzles, the learner knows the game, and they repeat. For level and rank each mistake counts as one solved puzzle, once, the first time it goes clean.

## Where it is

- **Puzzles:** `?theme=mistakes` (an older page reads it as "all themes"), `&game=<id>` for one game. The first card of the list of themes, with the number that wait. The screen keeps its layout; the link to the themes reads «Мои ошибки 3/10».
- **End of the review:** «Решить свои ошибки: 3», in `Summary` alone; worked out behind the open report in about 2 s. With "both" sides chosen it asks which was yours.
- **List of games:** «ждут 3» in the line of details. **Home:** the puzzle card says «Ждут ваши ошибки: 4»; no fourth card.
- **Collecting:** the games kept here, Chess.com or Lichess (asked only at the press of a button), the newest **10**, 20 or 50, one after the other: depth 10, then the second look. Games without a known side, other variants and very short ones are left out and counted. One engine in Chromium here: 2.4 s for a game and 2 s for its errors, 45 s for ten. A phone, 3 to 5 times slower (an estimate, not tried): 2 to 4 minutes, with one engine so that the board stays quick. The first puzzles can be solved meanwhile. Leaving the page stops it; what is done stays, and the rest is offered.

```
First visit                     While it works            A puzzle
┌──────────────────────────┐  ┌──────────────────────┐  ┌──────────────────────────┐
│ (Tai) Здесь будут задачи │  │ Партия 4 из 10       │  │ 7 Задачи Мои ошибки 3/10 │
│ из ваших партий. Откуда  │  │ ▓▓▓▓▓▓░░░░░░░░       │  │ (Tai) Ход чёрных         │
│ их взять?                │  │ Уже есть 6 задач     │  │ Так вы сыграли: Кc4.     │
│ [С этого сайта: 12]      │  │ [Решать]   [Стоп]    │  │ Чем ответит соперник?    │
│ [Chess.com]  [Lichess]   │  └──────────────────────┘  │         board            │
│ Партий: (10) 20 50       │  After the answer          │ rating, row, clock       │
│ [Найти мои ошибки]       │  Верно! Пешка d5 берёт     │ Подсказка  Назад  Вперёд │
└──────────────────────────┘  коня. Вернётся через      └──────────────────────────┘
                              3 дня.
```

Few or none is said plainly: "Three puzzles from these 10 games. Look at 20 more?"

## Data

- `cl.mistakes.v1` in localStorage, as the openings: **the database stays at version 1**. A row has about 400 bytes: the position to solve as its id (`epdOf`), the puzzle, right, near, goal, reply, up to 3 games with the ply, clean, tries, due. No names. At most 300 rows (120 kB); learnt ones go first. What is learnt or put away keeps its id and state, so it is not made again.
- Also the last 500 games looked at, with the side: each once. A review at another depth changes nothing. A row needs nothing from its game and outlives it, without the link.
- Backup: `mistakes`, not there in older files; an older page ignores it. Import replaces, reset removes.

## Building it

`src/mistakes/` without DOM: `question.ts` (the rule), `find.ts` (a review to rows), `collect.ts` (the queue), `plan.ts` (the day); `src/storage/mistakes.ts`. `trainer.ts` gets a source that picks and records by itself. The test of the rule has 20 positions with recorded lines, fair and refused. To see what threatens, the turn is passed on: never while the king is in check, or the engine ends for good.

Not in it: settings, statistics, playing on from the error.
