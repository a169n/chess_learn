# Openings: design

The owner of the site asked for a page to learn openings. The learner is a player of 600 to 1200, on a phone as often as on a computer. Earlier screens had uniform texts, a board that did not answer when a text asked for a move, and answers nobody explained. So three rules stand over the rest: **every text says something about this position, the board always answers, what to do now is always written.**

## What the learner gets

**The list, `/{lang}/openings/`.** Three groups: White, Black against 1.e4, Black against 1.d4. A card has a small board, the name, the first moves, one line on the kind of game, how hard it is and how many of its lines are learnt. One opening in each group is recommended to a beginner, with the reason. Above the groups stands one panel: what is due today; else what was begun; else the recommendation. Who has saved games sees "You often play": the openings of these games, how they went, and the way to the opening here.

**One opening, `/{lang}/openings/{id}/`.** The board with a panel beside it (`BoardLayout`, as everywhere). The panel begins with the idea in three or four sentences and the plan of each side. Each of these is a button: chosen, it draws its arrows on the board. Then the lines, each with its state and two ways to work on it. The address after `#` says what is on the screen (`#learn/main`, `#practise/main`), so the Back button of a phone goes back to the overview and a list can link straight to a line.

**Learn.** One card for each move, with the position after it. The card of the opponent's move says what it wants, then what the learner is to do: the lead ("The bishop needs a square that looks at f7") and the move itself, with a green arrow. The learner plays it on the board (or presses "Show me"). Then the card of that move says why it is played and what happens without it. A line that begins like another one starts where it leaves that one; what stands before can be looked at with Back.

**Practise.** From the first move, from memory; the opponent answers by itself. Every other move than that of the line is answered in one of these ways and taken back:

| The move | What is said | Counts as a mistake |
| --- | --- | --- |
| the author wrote about it | the author's sentence | only if it is under `wrong` |
| as good (loses under 30 centipawns) | it is a good move, only not of this line | no |
| playable (under 90) | playable, and the opponent's best answer to it | yes |
| bad | the answer, drawn in red while the move stands on the board, and what it wins: a pawn, a piece, a mate | yes |

With each comes the lead of the right move, so the learner is never told only "no". After one try Hint comes forward: it marks the piece; the second press draws the move. A hint makes the line "not from memory".

**The end of a line** says what to aim for now, with arrows, then when the line comes back, then: from memory / next line / play on against the computer from here / once more.

**Coming back.** One row for each line: how often in a row it went without mistake or hint. 3, 7, 16, 35, 90 days after a clean run; tomorrow after one that was not. No more than that: no settings, no lost streaks.

## Decisions

- **One move for each position.** Inside an opening the learner has exactly one move in a position, in all of its lines: lines part where the *opponent* chooses. Otherwise "from memory" would have two answers. Other good moves stand in `also`. The check holds the lines to it, transpositions included.
- **Lines name where they leave another line**, `from: { line: 'main', move: '3. Bc4' }`, and give only their own moves. That is the tree, written so that a person can read it, and no text stands in it twice.
- **The answers to all other moves are worked out beforehand.** `npm run openings:check` has the engine rate every legal move at every turn of the learner and writes `src/content/openings/answers/<id>.json` (about 8 kB on the wire). The board so answers at once, on a phone without an engine as well, and the answer was read at a greater depth than a phone would reach. A test fails when the file and the lines differ.
- **Progress is in localStorage** (`cl.openings.v1`), like the settings and the last analysis: it is small, it is there before the first paint, and the database keeps its version. A database of a higher version would lock out pages of the site that the browser still holds from before.
- **Play on** goes through the address of the play page: `?moves=e2e4.e7e5&side=white`. The moves of the opening are part of the game, so it is reviewed as a whole. A game that waits is not thrown away without asking.
- **The opening comes with its page** as a prop from Astro, as lessons do. The list page has only the summaries. `catalogue.ts` is small and has no texts, so the review can ask it whether an opening is here.
- **The way in** is «Уроки»: «Курс | Дебюты». The header has a sixth link from 1100 px; a phone keeps five. The home page has a line under the card of the lessons, the review a link under the name of the opening.

## What is not in it

No openings by the learner's own hand, no import of repertoires, no statistics from other people's games.
