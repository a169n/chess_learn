# Tai Chess: the promo film «Тот же ход» / «Сол баяғы жүріс»

> The script the film was made from: the story, the times and the reasons. Where the finished film differs,
> `film/score.js` holds: at 19.33 Bxf7 is seen on its way; at 22.0 the words «Тот же ход.» / «Сол баяғы жүріс.» stand over the knight with its old ??, and at 22.25 the gem lands on it;
> 23.1 «Тулпар. Крылатый конь.»; the plate says «Бесплатный сайт» / «Тегін сайт».

28.0 s · 30 fps · 840 frames · 1080x1920 · Russian and Kazakh · 1920x1080 in Russian.

## 1. The idea

**One move, played twice.** Tai plays a pretty knight move and loses the queen. Tai learns. Tai plays the very same move again, loses the queen again, and it is checkmate.

The film never says "learn chess". It shows what learning is: the same move is a blunder when you don't know why, and brilliant when you do. The site itself says so. Its review labels the first ♘xe5 **?? Зевок** and the second ♘xe5 **!! Блестящий ход**. Both labels are real (checked in the built site, section 3).

The only thing that changed on the board: **a horse came out first.** Tai is a horse. That is the whole joke, and nobody explains it.

По-русски: Тай красиво ходит конём и теряет ферзя. Учится. Делает тот же самый ход, снова теряет ферзя, и это мат.

What a viewer who does not play chess understands: the white queen flies into the screen; Tai is upset; Tai studies; the white queen flies into the screen again; Tai does not even blink; everything lights up; Tai has wings. No rule is needed.

## 2. Rules for the whole film

- **Tempo 120.** 1 beat = 0.5 s = 15 frames; 1 bar = 2.0 s = 60 frames. Cuts fall on beats.
- **The music is a horse's gait.** Standing (silence), walk, trot, canter, silence, gallop. It grows up as Tai does.
- **Shot S1 and its repeat in S6 are the same shot**: same camera, same animation function, time shifted by exactly **+16.7 s**. Build it once. If they differ, the idea is gone.
- **Tai never sits across the board.** Tai would look like the opponent. Board shots have no Tai; Tai shots have a table edge and one or two pieces. The cut joins them.
- **White is always at the bottom**, in the 3D shots as on the screens of the site.
- **Words**: Geologica 800, letter-spacing -0.02em, line-height 1.0, colour `#f2f0ec`, one accent word at most in caramel `#e6b071`. Left aligned at x = 80. Never more than two lines, never two messages at once. No box, no shadow, no outline: under them there is dark ground `#2b2926`, or a gradient from it at the top of the frame.
- **How words move**: they come up 40 px and appear in 5 frames, `cubic-bezier(.2,.9,.2,1)`, a line at a time (3 frames apart). They leave in 3 frames, by opacity alone. No letter-by-letter, no bounce.
- **Safe zone**: words y 270-520. What must be seen lies in y 260-1560 and x 60-1000; between y 1100 and 1560 keep it left of x 940 (buttons of the apps). The board may run off the edges.
- **Eases**: a piece that slides `cubic-bezier(.3,0,.2,1)`, 0.2 s on screens of the site (as the site does it), 0.3 s in 3D; a knight goes in an arc and lands with 2 frames of squash (scaleY .94) and no bounce; the camera `cubic-bezier(.65,0,.35,1)`.
- The camera is never dead still in 3D: a push of 1.5 % over a shot. On screens of the site it rests, so that people can read.

## 3. The chess (checked with chess.js)

**Position A**, the start of both games, after 1.e4 e5 2.Nf3 d6 3.Bc4 Bg4:
`rn1qkbnr/ppp2ppp/3p4/4p3/2B1P1b1/5N2/PPPP1PPP/RNBQK2R w KQkq - 2 4`

| | Game 1, the blunder | Game 2, Légal's mate |
| --- | --- | --- |
| moves | 4.Nxe5 Bxd1 | 4.**Nc3** a6 5.Nxe5 Bxd1 6.Bxf7+ Ke7 7.Nd5# |
| why | after 5.Bxf7+ Ke7 there is no mate: the knight still stands on b1 | the knight from c3 gives it on d5 |

- After 6.Bxf7+ the move Ke7 is the only legal one. After 7.Nd5 it is mate: `rn1q1bnr/1pp1kBpp/p2p4/3NN3/4P3/8/PPPP1PPP/R1BbK2R b KQ - 2 7`.
- Mate picture, three pieces, each with its own job: **Bf7** takes e8 and e6, **Ne5** takes d7 and guards f7, **Nd5** takes f6 and gives check. d8, f8, d6 are Black's own pieces.
- 4...a6 and not 4...g6: the part of the board we look at stays exactly as in game 1.

**Screens of the site**, all real, photographed in a window 390 px wide:

| Shot | Page | How to get it |
| --- | --- | --- |
| Review, blunder | `review/`, PGN tab | game 1 as `... 4. Nxe5 Bxd1 5. Bxf7+ Ke7 6. Kxd1 dxe5 0-1`, 7 half-moves in |
| Lesson «Конь» / «Ат» | `learn/the-knight/`, step 2 (`stepIndex: 1` in the store `lessons`) | knight c2-e3-f5, two stars |
| Puzzle BvSRV | `puzzles/?theme=mateIn1`, file `mateIn1/700.json` | e4d6 mate; profile solved 4, becomes 5: rank **тай** |
| Puzzle yqurd | `mateIn1/800.json` | e5f7 mate; solved 49 to 50: **кунан / құнан** |
| Puzzle nmW5w | `mateIn1/600.json` | f4g6 mate; solved 224 to 225: **донен / дөнен** |
| Puzzle sF9CC | `mateIn1/700.json` | h4g6 mate; solved 524 to 525: **бесты / бесті** |
| Puzzle **MkTnq** | `puzzles/?theme=mateIn2`, file `mateIn2/1500.json` | Black plays Bxd1, takes the queen; then c4f7, Ke7, c3d5 mate; solved 1499 to 1500: **тулпар / тұлпар** |
| Review, brilliant | `review/` | game 2 with `1-0`, 9 half-moves in |

MkTnq is a gift: the site's own base holds the trick of our film, queen loss included. So Tai really learns it there. In all five puzzles a horse gives the mate.

Notes on the pictures (`film/record.mjs` takes them):

- The progress is put into the database of the browser, the one puzzle is served in place of its file. Four or five pixels to one of the page, so that a card can be shown large. Names in the PGN: White "Тай", Black "Соперник" / "Қарсылас".
- The site chooses its sentence about the blunder by the moves of the whole game. The sentence must say plainly that the queen is taken; otherwise the game is played to its end in another way and recorded again. Never retouch what the site says.
- Tai is neither he nor she: no Russian past tense or adjective that tells («Тай проиграл» is out).

## 4. Scene by scene

### S1 · 0.0-2.0 · The pretty move (3D board, one shot, no cut)

Black and brown close-up of the wooden board, camera low (about 50° from above), White at the bottom. Pieces stand upright like cut-outs, with soft shadows. Roughly on screen: e5 (600, 800), g4 (890, 915), d1 (470, 1340), b1 (140, 1340). **The knight on b1 is in the frame, at home, and nobody points at it.**

| Time | Seen | Sound |
| --- | --- | --- |
| 0.0 | Frame 0 is already in motion: the white knight hangs over e5, 180 px up, its shadow under it. This must work as a still | a breath of air |
| 0.2 | words **Красивый ход.** / **Әдемі жүріс.** | |
| 0.3 | the knight lands, the black pawn on e5 is gone in 3 frames | hard wooden knock, close |
| 0.5-0.8 | the black bishop goes g4-f3-e2-d1, motion blur along the line, camera drawn 60 px after it | rising wooden slide |
| 0.8 | it hits the white queen | crack |
| 0.8-1.3 | **the queen flies out of the board at the viewer**: 1.25 turns, scale 1 to 7, `cubic-bezier(.5,0,.9,.6)` | whistle of air |
| 1.3 | she smacks flat against the glass of the phone, 720 px tall, centre (540, 1000). The frame jolts 14 px and settles in 5 frames. The words change to **Минус ферзь.** / **Уәзір кетті.** | flat smack on glass, then **nothing at all** |
| 1.3-2.0 | she slides down the glass, slowly, then faster, slightly tilted, out at the bottom by 2.0 | one long thin squeak |

This is the surprise of the first two seconds: the film hits the viewer's own screen. The words above stay across the cut until 2.5.

### S2 · 2.0-4.0 · Tai (table edge, warm light from the left)

Tai from the chest up, 900 px tall, behind the wooden table edge at y 1330; dark ground behind. Tai starts in the mood `thinking`, still pleased with the move.

| Time | Seen | Sound |
| --- | --- | --- |
| 2.0 | cut. Tai looks out, content | dombra, one low note |
| 2.3 | the same queen drops in from above, lands on the table and tips over | tok, then a short roll |
| 2.5 | Tai's pupils go down to her. Ears fall sideways, `sorry`, in 4 frames | small slide downwards on the dombra string |
| 2.6 | words **Бывает.** / **Оқасы жоқ.** second line at 3.0 **Тай учится.** / **Тай үйреніп жүр.** | dombra, second note at 3.0 |
| 3.3 | the pupils go up to the viewer. One blink | |
| 3.6-4.0 | words out; the camera falls into the left lens of the glasses. The next screen is already reflected in it, small and round, and the lens becomes the frame | rush of air into beat 4.0 |

The move into the lens happens **once** in the film. It is a door, not a habit.

### S3 · 4.0-6.5 · The review (screen of the site)

The screen is a sheet with corners of 36 px, 960 px wide (2.46 times life size), on dark ground, no picture of a telephone. The header of the site is cut off: first the board, then the card of the coach.

| Time | Seen | Sound |
| --- | --- | --- |
| 4.0 | the board as it was: ♘ on e5, the red **??** | walk begins: four even hoof knocks a bar |
| 4.4 | words **Разбор скажет почему.** / **Талдау себебін айтады.** | |
| 4.5-5.0 | the sheet moves up and grows to 2.9 times life size, until the card **?? Зевок** / **?? Өрескел қате** fills x 20-1060, y 640-1200. Its text is then 46 px high and can be read | soft tick |
| 5.0-6.2 | a caramel line draws itself under the words about the lost queen (0.4 s). Rest: this must be read | dombra answers, two notes |
| 6.5 | cut | |

### S4 · 6.5-8.5 · A horse takes a lesson about horses (screen of the site)

The lesson, its title **Конь** / **Ат** seen in the site's own bar: sheet 860 px wide (2.2 times), x 80-940, bar y 560-650, board y 650-1510. Tai stands in front of the sheet at the lower right, over the empty squares g1-h3, 380 px tall, x 700-960, **mirrored**, so that the eyes go left to the knight. (Not above the board: there Tai would push the words away.)

| Time | Seen | Sound |
| --- | --- | --- |
| 6.5 | words, first line **Урок про коня.** / **Ат туралы сабақ.** | walk goes on |
| 7.0 | knight c2-e3, the star goes | hoof + little bell |
| 7.5 | knight e3-f5, second star. Second line **Таю полезно.** / **Тайға пайдалы.** | hoof + bell, a fifth higher |
| 8.0 | green mark **Верно!** (site). Tai, `pleased`, looks at the knight, then at the viewer | |

### S5 · 8.5-14.0 · Fifteen hundred puzzles (screen of the site, faster and faster)

The puzzle page from the coach down: Tai with the bubble, then the board. Sheet 838 px wide (2.15 times), x 121-959, y 550-1560. **The sheet never moves; only what is in it changes**, hard cuts. In the zone of the words stands a counter: number in 170 px, «задач» / «есеп» in 70 px beside it (y 270-400), and under it (y 420-510) the picture of the rank from `public/ranks/`, 90 px, with its name in 70 px, caramel. The site's own bubble says the same, but half a second is too short to read a bubble.

| Time | Puzzle, knight mates at | Counter | Rank, at our size and in the bubble | Sound |
| --- | --- | --- | --- | --- |
| 8.5-9.5 | BvSRV, **9.0** Nd6# | 5 | тай, второй год / екінші жыл | trot begins; knock + ring |
| 9.5-10.0 | yqurd, **9.7** Nf7# | 50 | кунан / құнан | knock + ring, one step up |
| 10.0-10.5 | nmW5w, **10.2** Nxg6# | 225 | донен / дөнен | one step up |
| 10.5-11.0 | sF9CC, **10.7** Ng6# | 525 | бесты / бесті | one step up |
| 11.0 | MkTnq: the black bishop takes a white queen on d1. The counter runs on | 530... | | canter; the smack of S1, small and far away |
| 11.5 | Bxf7+ | ...1100 | | knock |
| 12.0 | Ke7 | ...1499 | | knock |
| **12.5** | **Nd5#**, the king glows red | **1500** | **тулпар, крылатый конь из легенд!** / **тұлпар, қанатты жылқы!** | knock + open chord |
| 13.0-13.8 | rest. The line of the rank gives way to **Впереди ещё 30 000.** / **Алда тағы 30 000.** (80 px). The bubble with the winged horse stays | 1500 | (bubble) | the chord hangs |
| 13.8-14.0 | the light of the sheet goes down to black | | | everything stops at 14.0 |

The numbers are true: the ranks come with 5, 50, 225, 525 and 1500 solved puzzles; the base has 32 872, so more than 30 000 are left. At 11.0 the film shows the answer to its own riddle, and most viewers will only see it the second time.

### S6 · 14.0-24.0 · The same move

| Time | Seen | Words | Sound |
| --- | --- | --- | --- |
| 14.0 | 3D board, camera high (25° from above), position A complete, still. Slow descent begins | | nothing for one beat; from 14.5 one low pulse on each beat |
| 14.1 | | **Та же доска.** / **Сол баяғы тақта.** | |
| 14.7-15.0 | the knight from b1 jumps over its pawns to **c3**. It is the only thing in the frame that moves; a pool of light goes with it | | hoof, big, alone |
| 15.0 | | **Сначала конь.** / **Алдымен ат шығады.** | pulse |
| 15.5 | far left, a black pawn a7-a6 | | dull tock |
| 16.0-16.5 | the camera comes down into **exactly the first frame of the film**, but c3 is now taken | | pulse, a little faster in feel: eighths |
| 16.5 | | **Тот же ход.** / **Сол баяғы жүріс.** | |
| 16.7-18.0 | **S1 again, frame for frame**: knight lands 17.0, bishop starts 17.2, hits 17.5, queen smacks into the glass at 18.0 | | the same sounds, the same smack, the same nothing |
| 18.0 | she slides down the glass | **Снова минус ферзь.** / **Уәзір тағы да кетті.** | squeak |
| 18.5 | cut to Tai, the shot of S2. `thinking`. The queen drops in, lands, tips over. **Tai does not look at her.** Ears stay up | (stays until 19.3) | tok, roll. No music |
| 19.0 | only the pupils go to the viewer. One brow goes up 3 px | | |
| 19.5 | cut: board, low camera at e7. **Bxf7+** | | knock + ring |
| 20.0 | the black king steps to e7 | | heavy, slow tock |
| 20.3-21.0 | the knight leaps from c3. The camera leaps with it and hangs (time stretched: 0.7 s in the air, highest at 20.7), board and pieces fall away below | | hooves far away, coming closer, filtered open |
| **21.0** | **it lands on d5. Mate.** Ring of light over the wood, red glow under the king, jolt of 10 px | **Зато мат.** / **Есесіне — мат.** («мат» in caramel) | **The drop: gallop, full band** |
| 21.25-22.0 | each piece lights what it holds, one per half beat: Bf7 (e8, e6), Ne5 (d7), Nd5 (f6, e7). Five soft green squares: the net | (stays) | three dombra strokes going up |
| 22.0-23.0 | hard cut to the site: the review of the second game. The badge **!!** on e5, then at once the card, **!! Блестящий ход / 5. ♘xe5** or **!! Тамаша жүріс / 5. ♘xe5**, header line enlarged to 72 px. Rest | none of ours: here the site speaks | gallop, badge has a glassy ping |
| 23.0 | Tai behind the table, `pleased`; the queen stands beside, upright again. **White wings open behind the green hoodie** (0.3 s, 8 % over, settle), as in `ranks/tulpar.svg`: white, grey-blue lines | | wing beat, cymbal of air |
| 23.4 | Tai looks round at one wing, then at the viewer. Nothing else happens | | |

### S7 · 24.0-28.0 · Name

No cut: the camera draws back from Tai, who gets smaller; the wings are still open.

| Time | Seen |
| --- | --- |
| 24.0 | name (letters of `src/brand/long-kk-ru.svg`, without the face: Tai is in the picture), 900 px wide, y 300-430 |
| 24.2 | line, 64 px, two lines, y 480-640. ru **Шахматы с нуля. / Растём вместе** (second line caramel). kk **Шахмат тайға таңба / басқандай түсінікті** («тайға таңба басқандай» caramel) |
| 24.0 | Tai comes to rest at y 690-1200, table edge at 1200; the queen beside |
| 24.3 | green plate `#86b44f`, dark letters `#1c2410`, 72 px, x 80, y 1235-1345: **Бесплатно** / **Тегін** |
| 24.4 | under it, Inter 600, 38 px, `#b8b4ad`, y 1375-1415: Без рекламы и регистрации / Жарнамасыз, тіркелусіз |
| 24.5 | address, Inter 600, 56 px, `#f2f0ec`, x 80, y 1450-1510: **a169n.github.io/chess_learn** |
| **24.5-28.0** | **everything stands for 3.5 seconds.** Only Tai lives: folds the wings at 25.5, one white feather sails down and at 27.0 lands on the nose; Tai squints at it |
| 27.5-28.0 | the last chord dies; the picture stays to the last frame (no fade: the apps start again at once) |

Sound of S7: gallop until 26.0, two strokes that end it on the beat, the open string rings to 27.8.

## 5. The words, complete

| Time | Russian | px | Kazakh | px |
| --- | --- | --- | --- | --- |
| 0.2-1.3 | Красивый ход. | 118 | Әдемі жүріс. | 118 |
| 1.3-2.5 | Минус ферзь. | 118 | Уәзір кетті. | 118 |
| 2.6-3.6 | Бывает. / Тай учится. | 118 | Оқасы жоқ. / Тай үйреніп жүр. | 104 |
| 4.4-6.4 | Разбор скажет / почему. | 118 | Талдау себебін / айтады. | 116 |
| 6.5-8.5 | Урок про коня. / Таю полезно. | 118 | Ат туралы сабақ. / Тайға пайдалы. | 104 |
| 9.0-13.8 | 5, 50, 225, 525, 1500 задач | 170 | 5, 50, 225, 525, 1500 есеп | 170 |
| 9.0-13.0 | тай, кунан, донен, бесты, тулпар | 70 | тай, құнан, дөнен, бесті, тұлпар | 70 |
| 13.0-13.8 | Впереди ещё 30 000. | 80 | Алда тағы 30 000. | 80 |
| 14.1-14.9 | Та же доска. | 118 | Сол баяғы тақта. | 106 |
| 15.0-16.3 | Сначала конь. | 118 | Алдымен / ат шығады. | 118 |
| 16.5-17.8 | Тот же ход. | 118 | Сол баяғы жүріс. | 106 |
| 18.0-19.3 | Снова / минус ферзь. | 118 | Уәзір / тағы да кетті. | 118 |
| 21.0-22.0 | Зато мат. | 190 | Есесіне — мат. | 124 |
| 24.0-28.0 | see S7 | | see S7 | |

The sizes were measured with the real font so that no line is wider than 920 px. «задач» is right after 5, 50, 225, 525, 1500 and also while the number runs, if it runs only through numbers that take «задач» (steps of 5: 530, 535, ... 1495, 1500). Kazakh has one form.

Why these Kazakh words. They are not a translation of the Russian. «Сол баяғы» ("the same old") and not «сол» alone, which also means "left". «Есесіне» is "in return", drier than «бірақ». «Ат» never stands alone at the start (it can read as "shoot"): «Алдымен ат шығады». Уәзір, not ферзь, as on the whole site. The slogan is the one of the site.

## 6. Sound and music

All of it synthesised in Python with numpy. No samples. No melody of a known kui: only the galloping stroke is borrowed, and that belongs to nobody.

- **Dombra**: two strings, Karplus-Strong, D3 and G3, bright pick, short body resonance (about 180 and 420 Hz). The five notes D F G A C. The lower string drones, the upper one speaks. Motif of four notes: D-F-G-A; at the end of the film the same motif lands on D an octave higher.
- **Hooves are the drums**: the wooden knock of the site (`src/board/sounds.ts`: noise at 1900 Hz + thump 190 to 95 Hz), pitched lower. So the pieces and the horse sound alike.
- **Bass**: round, with second harmonic, so that a phone speaker carries it.

| Time | Gait | What plays |
| --- | --- | --- |
| 0.0-2.0 | standing | no music. Only the board |
| 2.0-4.0 | | three single dombra notes |
| 4.0-8.5 | walk, quarters | hooves, dombra motif once per bar |
| 8.5-11.0 | trot, eighths | + bass; each solved puzzle one step up the scale |
| 11.0-14.0 | canter, "ta-da-dum" | + second string, noise rising to 12.5, chord, **cut dead at 14.0** |
| 14.0-21.0 | standing | one low pulse per beat from 14.5, gone from 18.0 to 19.5; hooves approach from 20.3 |
| **21.0**-26.0 | **gallop**, sixteenths in groups of four with the accent on the first | both strings, bass, clap of wood on 2 and 4, the motif in full |
| 26.0-28.0 | | two strokes, open string |

Mix: -14 LUFS over all, true peak under -1 dB. The smack at 1.3 and the landing at 21.0 are the two loudest moments and equally loud. The silence at 14.0-14.5, and at 18.9-19.5 when the queen has stopped rolling, is real silence (under -50 dB): it is what makes people look up.

## 7. How to build it

- One HTML page with a function `seek(t)` and no clock of its own; Playwright takes 840 pictures of 1080x1920, two or three pages at once, each a part of the film. The language is a parameter. Same page and same times for both languages.
- 3D board: three.js, the wood and the pieces of the site (drawn larger by its own scripts), the pieces as cut-outs with a thickness, turned to face the camera. Motion blur: the middle of up to 36 moments while the shutter is open.
- Screens of the site: PNG before and after each move, the moving piece drawn over it (as the site slides it, 0.2 s), its two squares covered from the other picture. The page is never re-drawn by hand.
- Tai: `src/ui/Tai.tsx` as SVG with pupils, brows, ears, lids as separate groups; the two wings are drawn new after `ranks/tulpar.svg`, behind the hood.
- Fonts: Geologica 800, `cyrillic`, `cyrillic-ext` and `latin` (all nine Kazakh letters are there, checked); Inter from `node_modules/@fontsource-variable/inter`.
- Look at single frames before the whole: 0, 0.7, 1.3, 2.9, 5.6, 7.6, 12.9, 17.5, 18.9, 21.2, 22.5, 23.3, 26.0. Lay 0.7 over 17.4: except for the knights on b1 / c3 and the pawn a7 / a6 they must be the same.

**Posters.** 1080x1920, everything that counts within y 240-1680 (the profile grid cuts there). Tai `sorry`, large, the queen lying in front, red **??** at her side, above it **Минус ферзь.** / **Уәзір кетті.**, small the name at the bottom of the zone. It raises the question that the film answers. Wide version: the same, Tai at the right.

**1920x1080, Russian.** Same times, same sound. The words go to a column at the left (x 120-820, middle of the height), the picture to the right (x 860-1840); S1 and S6 use the same camera moved sideways, the queen smacks into the middle of the whole frame. S7: words left, Tai right, like the picture for links of the site.

## 8. What would make it cheap, and is not done

- A list of features with ticks. Left unsaid on purpose: eight levels of the computer, games from Chess.com and Lichess, 38 lessons, three languages. They are true and belong in the text of the post.
- A drawn telephone turning in space; a finger that taps; confetti; sparkles; glow on letters; coins, fire, hearts.
- A voice, or words that come letter by letter.
- A happy ukulele with claps; "epic" drums; a riser on every cut.
- The lens as a transition more than once. A jolt more than three times (1.3, 18.0, 21.0).
- Tai jumping for joy. Tai is dry: the less Tai does, the funnier it is. At 18.5-19.5 the animator's whole task is to do nothing.
- Explaining the joke: no "the knight was missing", no arrow at b1.
- Faked praise: every label, number and sentence on a screen comes from the site as it runs.
- Ornament as wallpaper. The one қошқар мүйіз is on the hoodie, where it belongs.

## 9. What was thrown away

Before writing:

1. **First version: the smothered mate** with a queen given on g8. Chess-wise lovelier, and the site has a lesson on it. But the site calls that move only "best", because mate is already seen; a **!!** would have been a lie. Légal's mate gets a true **!!**, comes on move 5, and its failure and its success begin with the same move.
2. **Growing up was a scene of its own**: six pictures of ranks in a row. A list. Now the ranks come out of the solved puzzles, in the site's own bubble, and the scene is gone.
3. **The review stood in the middle and the end was Tai cheering.** Now the review speaks twice, ?? and !!, and is the proof of the story.
4. **Too many words**: «Доступно на трёх языках», «8 уровней», «Растёт Тай. И вы». Out. The slogan says the last one anyway.
5. **Music from the first frame.** Now the first two seconds have none, so the smack on the glass is heard, and without sound nothing is lost.
6. **Tai behind the board.** Tai looked like Black. Now they are never in one frame during play.

On reading the finished script again:

7. **Tai stood above the board in S4 and covered the second line of words.** Moved in front of the empty corner of the board.
8. **The card of the review had text of 39 px**, too small for a phone held at arm's length. The sheet now grows until it has 46.
9. **The ranks were only in the site's bubble**, unreadable in half a second. Now each stands under the counter with its picture.
10. **Three gags at the end** (a pawn blown over, wings, a feather). The pawn is out; wings and feather are one thought.
11. **The plate, the line under it and the address had no fixed places** and could have slid under the buttons of the apps. Now they end at x 940 and y 1510.
