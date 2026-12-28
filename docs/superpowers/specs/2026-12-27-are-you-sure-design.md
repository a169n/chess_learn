# “Are you sure?”: design

After a gross mistake against the computer Tai quietly asks «Точно?» and offers the move back. A switch, off at first. **Tai asks what a good coach asks: “and what will they do now?”** The answer comes only when it is wanted. Texts and test positions: [the material](2026-12-27-are-you-sure-material.md).

## 1. When Tai asks

Only about what the computer can do with its next move and the learner can see:

| Danger | Rule | From level |
| --- | --- | --- |
| a piece or the exchange is lost | the engine's line loses material (`hangs-piece`, `loses-material`, `loses-next`, `loses-later`) **and** a piece can be taken at once with a gain of 2 or more by counting on its square (`threatTo`). Where that is not the engine's own reply, one more look says whether taking wins as well. As built: where the line shows no loss, that look decides alone | 1 |
| mate | in 1; in 2 from level 3; in 3 from level 6 | 1 |
| a pawn queens | with the reply, or `lets-through` and with the one after it | 1 |
| stalemate | the learner is three pawns ahead or more; by the rules, no engine | 1 |
| fork | `loses-next` with `isFork` | 3 |

Always: the move costs 200 centipawns or more, the learner was not lost before it (1200 at levels 1–5, 500 at 6–8; as built, for beginners play on and win such games) and is not winning anyway after it (900 at levels 1–2, 700 at 3–5, 500 at 6–8). Not asked: a pawn, a missed chance (the move does no harm, and the question would give the chance away; the review shows it), whatever needs a longer line. The opening needs no rule of its own: in 24 openings and gambits (288 moves) Tai asked at five moves, all bad ones (the Halloween and the Jerome gambit, the losing moves of Légal's, the scholar's and the fool's mate).

**How often.** Five questions a game at most; after the fifth Tai says that it was the last, so that silence is not taken for “all is well”. Two at most in one position. After “Keep it” two moves of peace, unless something dearer is at stake. Never again: the same move in the same position, or a danger (kind, piece, square, attacker) that was left once.

**Measured** with a prototype and the real engine: 96 games by simulated beginners (who overlook 6 to 50 % of the dangers) and by levels 1–5, twelve against each level. 225 questions at 4515 moves, 2.3 a game; by level 4.2, 3.8, 3.7, 2.3, 2.8, 0.8, 0.8, 0.4. 24 games had none, 23 had five. Looked at as a teacher in three rounds of 40: 39 right, then the counting on the square was added; 40; then the rule got its present form, and 40 again, two of them close to “winning anyway”. These beginners are not people: the first real games have to be looked at again.

## 2. How it is judged

- `useSure` has the engine look at the position **as soon as it is the learner's turn**, and after the move at the new one, before the computer's search: depth 12, one line, `movetime` 400. The rules (`src/review/danger.ts`) are loaded with `import()` only when the switch is on.
- One look in the browser, from an empty memory: 15 ms in the middle, 58 ms at nine in ten, 90 ms at most of 60. Estimated for a phone five times slower: 75, 290 and 400 ms. The computer takes 500 ms over a move anyway, and at levels 1–5 its own search is short: there **no reply should come later**; at 6 only on a slow phone, at 7 and 8 by that one look. To be measured in the finished screen.
- The question comes when the piece has landed (250 ms). **600 ms after the move the time is up:** no question, the computer replies. The same when the engine fails. A learner who moves before the first look is ready waits inside that time, not longer.
- Two short looks a move (2.03 as measured) and nothing in between: nothing to stop when the page is hidden, little for the battery.
- While Tai asks, the computer is not asked, a stalemate is not yet an outcome and is not saved. A page reloaded while a move is judged judges it again; an open question is kept with the game and is there at once (as built).

## 3. What one sees

One pattern at every size: **the answers stand in the status box, Tai looks out from behind its upper edge, the words take the row above it.** That row is the player's bar on a phone, the heading on a computer, the computer's bar sideways. All keep their size: nothing moves, the board is untouched.

```
390x664, 320x568            667x375, 568x320                        1280x800: the panel
┌────────────────────┐      ┌─────────┐ Точно? Посмотрите,     ∩∩   Точно? Посмотрите,      ∩∩
│       board        │      │         │ что теперь может…     (oo)  что теперь может…      (oo)
│              [♘]   │      │  board  │ [Вернуть ход|Оставить|Почему?] [Вернуть ход|Оставить|Почему?]
└────────────────────┘      │         │  1. e4   e5                  1. e4   e5
Точно? Посмотрите,   ∩∩     │   [♘]   │  |<   <   >   >|             |<   <   >   >|
что теперь может…   (oo)    │         │ [Не спра-][Взять ][Сда- ][…] [Не спрашивать][Взять ход назад]
[Вернуть ход|Оставить|Почему?]──────┘ [шивать  ][назад ][ться ]    [Сдаться      ][Новая партия   ]
```

Tried on the live page with the longest texts in Russian and Kazakh. Tai is 56 px high on a phone, 36 sideways, 59 on a computer (there the heading gets the height of two lines in every language). Three buttons fit 320 px at 14 px with 6 px at their sides, 44 px high. Sideways the row belongs into the slot `above`: the panel cuts off what leaves it.

- **First the question:** the kind of danger, not the piece or the square. An orange frame marks the learner's own move, so that the eye finds it. Tai doubts (`doubt`, with `doubtful` and `puzzled` in turn, `worried` at a mate), looks at the move, then at the words. No sound, no dialog.
- **«Почему?»** draws the red arrow (two at a fork) and says what happens: «Слон возьмёт коня, а взять в ответ нечем.» Pressed again, it goes.
- **The pieces move at once:** back, elsewhere, or another piece. `dests` are those of the position before, with the moved piece at its new square and its old square added (after a promotion only back), and without its new square for all others. Tried with a finger, a mouse and the keyboard: `Board` needs no change.
- The computer waits without limit; “Keep it” sends it on. Looking back through the game leaves the question open, Resign and New game end it.
- Said in the `role="status"` line, with “Esc takes the move back” (not while a dialog is open or a piece is carried). The focus stays where it was.

## 4. After taking back

The status says «Ваш ход»; Tai stays with one line on what to look for («Ищите ход, после которого всё под защитой.») until the next move or a hint. A move that loses under 60 centipawns gets a nod and «Так надёжнее.», if nothing of the learner's is lost after it; Tai goes 1.8 s later (as built: the reply comes after half a second, too soon to read). A second bad move: the question comes with its “why” and the arrow at once, for the first did not help. A third is played without a word.

**It counts as help.** The game in progress and `meta.sure` of the saved one keep `[{ ply, uci, kind, back }]`. The result: «Вопрос «Точно?» прозвучал 3 раза, 2 хода вы вернули.» «Без подсказок.» stands only where Tai asked nothing; with the switch on it goes on: «Вопросов «Точно?» не было.» The PGN has the moves that stood and, where Tai has asked, the tag `[Assistance "hints 1, questions 3, taken back 2"]`. The summary of the review has one line with the same numbers: the moves taken back are not in it. (They are the learner's mistakes too: the puzzles from mistakes can read them later.)

## 5. The switch

`Settings.asksSure`, false: one value for the settings and the start screen. Older settings and backups lack it and get false; the backup needs no change.

| | Name | Line under it |
| --- | --- | --- |
| ru | Вопрос «Точно?» | После грубой ошибки Тай спросит, уверены ли вы, и предложит вернуть ход. Это помощь, поэтому сначала она выключена. |
| kk | «Сенімдісіз бе?» сұрағы | Өрескел қатеден кейін Тай сенімді екеніңізді сұрап, жүрісті қайтаруды ұсынады. Бұл да көмек, сондықтан басында өшірулі тұр. |
| en | “Are you sure?” | After a gross mistake Tai asks, and offers the move back. That is help, so it is off at first. |

- **Start screen:** over the evaluation bar, so that a phone shows it without scrolling, with a shorter line under it («После грубой ошибки Тай предложит вернуть ход.»); on a phone Start stays at the foot of the window. Sideways one over the other, 36 px each, beside a taller Start; the note on the levels hides below 400 px of height (in Kazakh it was 9 px too much); the line under this switch stands at the end of the panel from 370 px on. **Settings:** a card «Игра с компьютером».
- **From the question:** while it is open the place of Hint, which cannot be used then, is «Не спрашивать»; a short message says where to switch it on again.
- **A game in progress** follows at once. Off: the question goes and the computer replies. On: from the learner's next move. With the switch off Tai is not there during a game, as before.

## 6. For the builder

New: `src/review/danger.ts`; in `src/features/play` `sure.ts` (how often, what is kept), `useSure.ts`, `AskingTai.tsx`; the namespace `sure`. Tests first: the positions of the material with the real engine; every rule of “how often”; no late reply with a slow engine; finger, mouse and keyboard while Tai asks; `underTai` at every size in Kazakh; nothing on the page moves when the question comes and goes.
