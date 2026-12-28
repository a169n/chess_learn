# The puzzle of the day and the days on the trail: design

Every day one beautiful puzzle, the same for everybody, and a trail of hoofprints that grows with each day it is solved. Three rules stand over the rest: **worth telling a friend about, everybody can finish it, a day off breaks nothing.** No countdown, no flame, no word of loss.

## Which puzzle

A fixed list, seven a week, **156 weeks from Monday 28 December 2026 to 23 December 2029**; then it begins again. Nothing comes twice before that. The day is the learner's own calendar date: `Date.UTC(year, month, date) / 864e5` of the local date, minus 20815, is the place in the list.

**Not from the 32,872 on the site but from the table they came from** (6,217,718, CC0). By the rules below the site's files give 1,218 puzzles, too few of some kinds (35 forks, one quiet mate), and learners meet them anyway. The table gives 37,336. The chosen ones are not in the ordinary files.

| Rule | |
| --- | --- |
| Liked and tried | popularity 94 or more (half have 98), 1,000 plays or more (half have 2,300), rating deviation up to 90 |
| Two or three moves | 662 have two, 430 have three |
| Easy on Monday, harder every day | mean rating Mon 840, Tue 937, Wed 985, Thu 1041, Fri 1096, Sat 1160, Sun 1244 (from 760 to 1289) |
| An idea | one of nine families: a queen or rook given for mate, a mate with a name, a quiet move to mate, a piece given to win more, discovered attack, prepared fork, pin or skewer, a net for a piece, a pawn that costs something. In 859 of 1,092 material is given |
| Never | taking what hangs, taking back, fewer than 12 legal moves, more than 26 pieces, three pawns ahead already, winning less than a piece |
| A week | seven different families, at most three mates and one promotion; no two puzzles with the same solution |

Among those that fit the best goes first: more given away, a rarer picture, more pieces at work, fewer on the board. By rating a learner of 800 solves Monday's at once in 45 of 100 cases and Sunday's in 7, and gets there with a second try or a hint; one of 1400 in 96 and 71.

**Tried:** 133 read as a chess teacher would, in three rounds, the rule corrected between them. Of the last 30, 28 were really good; the other two are sound and plain. The engine (depth 16, three lines) went through 218: in none was another move better, or a second one as good as winning.

**Files:** `public/data/day/<n>.json`, four weeks each, 39 files, 183 kB in all, 5 kB for a visit (2 kB packed). A row is a puzzle row with the position to solve behind it, so that the home page needs no chess code. `scripts/build-day.mjs` writes them; **a week that is out never changes**, later weeks are added behind (a test holds the published ones).

**The answer** is not in the address, the page or the shared text; themes and the link to Lichess come after the end. Whoever opens the data file finds it: a lock would only be for show.

## Playing it

**An address of its own, `/puzzles/day/`**, with its own title and sharing picture (one for all days: Tai at a board under "?"; a static page cannot draw today's). `?date=2027-01-05` is an earlier day. Any day that has begun somewhere on earth opens, so a link from Almaty works in New York; a later or senseless date opens today's.

- The puzzle screen as it is, with source `day` in the trainer. The title is «Задача дня», the link at the right «28 декабря ›» opens the calendar.
- Wrong move, hint and solution as elsewhere. **The day counts as soon as the solution has been played on the board**: at the first try, with a hint, or after looking at it.
- **The rating, «Серия» and «Не решено» stay as they are**: it was not chosen for the learner's strength, and a gift must not cost 30 points. Right at the first try it is one solved puzzle for level and rank, once. An attempt is written, so that it is known. The texts about half the points and "only the first try counts" are not said here, and no change of rating is shown (also not "0").
- Begun before midnight, it stays, and counts for its day. A page that comes back on another day with a puzzle that was not touched, or is done, opens the new one.

## The days

**Only the puzzle of the day counts.** "Anything learned" needs a paragraph to explain, and the calendar and the number would disagree. This takes one sentence, and a minute even for a beginner: «Решили задачу дня — ещё день в пути».

The puzzle screen has a «Серия» already, so this is another word and another picture: **a trail through the steppe, a hoofprint a day.** «12 дней в пути».

- **One day of rest in seven.** A missed day is bridged when none of the six before it was; it adds nothing. A second one ends the trail, and the next puzzle begins a new one with a day of rest of its own. For somebody who comes on nine days in ten the longest trail of a year is 76 days instead of 37 (2,000 years reckoned).
- **Earlier puzzles** can be solved at any time and get their print in the calendar. The trail does not change: it is about coming, not catching up.
- **Clocks:** only dates are compared. A day lost on a flight is the day of rest; a day that comes twice is one. A clock set back or ahead destroys nothing: later dates wait until they come. Tried in seven time zones over 800 days.
- **When a trail ends** nothing is said until the next puzzle is solved: «Снова в пути! Самый долгий, 12 дней, остаётся вашим». The home page never mentions it.

| Days | Picture (our drawing) | Tai says |
| --- | --- | --- |
| 1 | hoofprint | Первый след! Путь начинается с него. |
| 3 | bridle, жүген | 3 дня в пути! Держите уздечку. |
| 7 | horseshoe, таға | 7 дней в пути! Держите подкову. |
| 30 | saddle, ер-тоқам | 30 дней в пути! Держите седло. |
| 100 | yurt, киіз үй | 100 дней в пути! Вот и своя юрта. |

What was reached stays. The picture stands in the bubble where a new rank stands; if both come at once, the rank does, and the thing waits below the board. On other days several forms: «12 дней в пути. До завтра!», «Вчера был отдых. 13 дней в пути!» All of these, in the three languages, took two lines at 360 px and three at most at 320 px. Kazakh: «Күн есебі», «Жолда 12 күн»; English: "12 days on the trail".

## Where it is

- **Home, first screen of a phone:** the third button, «Все уроки», becomes **«Задача дня»** ("Daily puzzle", «Күн есебі»). All lessons are one tap away in the header. Tried at 320, 360, 390 and 412 px in three languages: the buttons take no more height than now, in four cases a row less. Once it is solved a small print sits on the corner of the button and takes no width: with «✓» behind the words a row was added at 390 px.
- **Home, the board** shows today's position to everybody and is a link as a whole; its text invites and does not ask for a move, because pieces do not move there. The squares are there at once, the pieces 0.2 s after the first paint on a slow line (0.8 s in all), before their pictures have come: nothing is exchanged before the eyes. Without a script, or without the file, Morphy's position stays with its answer. From there to a live board: 0.3 s, on slow 4G 2 s.
- **Tai's bubble there:** new visitors read the greeting; the others «Есть новая задача. Попробуем?», or when it is done «12 дней в пути. Завтра будет новая». Read from storage before the first paint.
- **Puzzles:** the first card of the list of themes, above «Мои ошибки». Nothing new on the screen of ordinary puzzles.
- **After the end,** below the board: the last seven days as prints, **Share**, the calendar. The large button leads on to ordinary puzzles.
- **Share:** `navigator.share` on touch screens, else copy with a toast: «Задача дня, 28 декабря: ход белых, мат в 2 хода. У меня вышло с первой попытки. А у вас?» with the dated address; without the first try «Попробуйте и вы».

```
Home (390 x 844)               The day, solved                Calendar (#days)
┌──────────────────────────┐  ┌──────────────────────────┐  ┌──────────────────────────┐
│ Шахматы с нуля.          │  │ 7 Задача дня 28 декабря ›│  │ ← Дни в пути             │
│ Растём вместе            │  │ (Tai) ✓ Решено!          │  │ 12 дней · самый долгий 31│
│ [Начать с первого урока] │  │  [∩] 7 дней в пути!      │  │ след уздечка подкова · · │
│ [Я уже умею] [Задача дня]│  │      Держите подкову.    │  │ ‹ Январь 2027 ›          │
│ ✓ Бесплатно ✓ Без рекламы│  │          board           │  │ пн вт ср чт пт сб вс     │
│ (Tai) Есть новая задача. │  │ 1012  серия  время       │  │              1  2  3     │
│ ┌──────────────────────┐ │  │ [Следующая задача] ‹  ›  │  │  ●  ●  ○  ●  5  ●  ●     │
│ │ today's position     │ │  ├── below ─────────────────┤  │  ●  ●  ●  ● [15]16 17    │
│ └──────────────────────┘ │  │ ● ● ○ ● – ● ●            │  │ ● сразу  ○ с помощью     │
│ Задача дня, 28 декабря.  │  │ [Поделиться] [Календарь] │  │ Один день в неделю можно │
│ Ход белых.     Решать ›  │  │ темы, рейтинг, Lichess   │  │ отдыхать.                │
└──────────────────────────┘  └──────────────────────────┘  └──────────────────────────┘
```

In the calendar a day without a print is only its number, never a cross; it is a link. Later days are dim, and days before the first puzzle are not offered.

## Data

- `cl.days.v1` in localStorage, `{"2026-12-28":"c"}`: `c` at the first try and without a hint, `s` otherwise, `l` later than its day. The first entry of a date stays. 6 kB a year, nothing is dropped. **The trail, the longest one and the things are always reckoned** (0.2 ms for ten years) and saved nowhere. The database stays at version 1.
- Two tabs: read again before each write, and the `storage` event redraws. Blocked storage: it lives as long as the page, and the calendar says so. Safari may empty the storage of a site that was not opened for seven days of use; the backup is the only help, as for everything here.
- Backup: `days`, not there in older files; an older page ignores it (tried). Import replaces, reset removes. An older page reads the puzzle kept in the tab as none.

## No reminders

The site has no server and cannot call anybody: nothing comes by itself. A calendar file (`.ics`) was weighed and **left out**: it would ring every day from another program, also after the puzzle is solved, and a beginner does not know how to stop it. That is the whip we do not want. The calendar says it plainly: «Напоминаний нет. Новая задача ждёт с полуночи».

## Building it

`src/lib/days.ts` (date, place in the list, trail; no DOM), `src/storage/days.ts`, `src/pages/[lang]/puzzles/day.astro`, `src/features/puzzles/day/` (calendar, what stands below the board, words), source `day` in `trainer.ts`, `HeroBoard.astro`, five drawings in `public/way/`, `og-day-*.png`, a paragraph in `THIRD_PARTY_NOTICES.md`. Tried as a sketch in the browser, by finger: first try, wrong move with a reload, hint and solution; the rating stayed at 800 each time and the day was kept.

Not in it: a board of the best, results of others, days to buy back.
