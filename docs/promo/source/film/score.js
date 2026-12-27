// «Тот же ход» / «Сол баяғы жүріс»: the ONE timeline of the film. Sound (audio/make.py) and picture (film.js)
// both read it; no time is written down anywhere else. Pure data: works in Node (require) and in the browser
// (<script src="score.js">  ->  globalThis.SCORE). Needs nothing; uses engine/util.js only for --format if loaded.
//
// GRID: 120 BPM, bar 0 starts at 0.0 s. beat = 0.5 s = 15 frames, bar = 2.0 s = 60 frames, 1/8 = 0.25 s, 1/16 = 0.125 s.
// Changed against script.md, so that hits fall on the beat (all by 0.05 s or less unless said):
//   puzzles 2-4 are solved at 9.75 / 10.25 / 10.75 (script 9.7 / 10.2 / 10.7);
//   the words of S1 stand from the first frame (t < 0: they have already come), those of S3 from 4.1;
//   S6 Tai: the queen lands at 18.6 (frame 558), tips 18.7333, lies still 18.9333: after that real silence to 19.5.
(function () {
  const node = typeof module !== 'undefined' && typeof require !== 'undefined';
  let U = null;
  try { U = node ? require('./engine/util') : globalThis.U; } catch (e) { U = null; }
  const FPS = 30, DURATION = 28.0, FRAMES = 840;
  const FORMAT = U && U.pickFormat ? U.pickFormat('9:16') : '9:16';
  const [W, H] = FORMAT === '16:9' ? [1920, 1080] : [1080, 1920];

  const BPM = 120, BEAT = 0.5, BAR = 2.0;
  const T = (bar, beat = 0) => bar * BAR + beat * BEAT;
  const beatPos = (t) => t / BEAT;
  const r6 = (v) => Math.round(v * 1e6) / 1e6; // 16.7 + 0.4 is 17.1 and nothing else
  const clock = {
    bpm: BPM, BEAT, BAR, OFFSET: 0, beatsPerBar: 4, T, beatPos,
    phase: (t) => ((beatPos(t) % 1) + 1) % 1, beatAt: () => BEAT, bpmAt: () => BPM,
    eachStep: (b0, b1, n, fn) => { for (let b = b0; b < b1; b++) for (let s = 0; s < n; s++) fn(T(b) + (s * BAR) / n, b, s); },
  };

  // sections (levels.js prints one column for each)
  const S = {
    s1_move: [0, 2.0], s2_tai: [2.0, 4.0], s3_review: [4.0, 6.5], s4_lesson: [6.5, 8.5], s5_trot: [8.5, 11.0],
    s5_canter: [11.0, 14.0], s6_hush: [14.0, 16.7], s6_again: [16.7, 18.5], s6_tai: [18.5, 19.3333], s6_net: [19.3333, 21.0],
    s6_mate: [21.0, 22.0], s6_review: [22.0, 23.0], s6_wings: [23.0, 24.0], s7_name: [24.0, 28.0],
  };

  // ---- S1 and its repeat: one function, shifted by exactly REPEAT ------------------------------------------
  const REPEAT = 16.7;
  const theMove = (o) => ({
    t0: o,                         // the knight hangs over e5
    knightLands: r6(o + 0.3),          // Nxe5
    pawnGone: [r6(o + 0.3), r6(o + 0.4)],
    bishopGo: r6(o + 0.5),             // g4-f3-e2-d1
    bishopHits: r6(o + 0.8),           // takes the queen; she starts to fly
    queenFly: [r6(o + 0.8), r6(o + 1.3)],
    smack: r6(o + 1.3),                // the queen hits the glass
    jolt: [r6(o + 1.3), r6(o + 1.3 + 5 / 30)],
    slide: [r6(o + 1.45), r6(o + 2.0)],    // she slides down the glass (squeak). Cut away before the end in S6
  });

  const ev = {
    s1: theMove(0),
    s2: {                          // Tai
      cut: 2.0, queenLands: 2.3, queenTips: 2.4333, queenStill: 2.7, earsFall: 2.5, eyesDown: 2.5,
      eyesUp: 3.3, blink: 3.4333, lensIn: 3.6, lensDone: 4.0,
    },
    s3: { cut: 4.0, sheetGrow: [4.5, 5.0], underline: [5.0, 5.4], end: 6.5 },
    s4: { cut: 6.5, star1: 7.0, star2: 7.5, verdict: 8.0, taiLooksUp: 8.25, end: 8.5 },
    s5: {
      cut: 8.5, wrongQueen: 11.0, bxf7: 11.5, ke7: 12.0, mate: 12.5, left: 13.0, lightDown: [13.8, 14.0], end: 14.0,
    },
    s6: {
      cut: 14.0, descent: [14.0, 16.5],
      nc3: [14.7, 15.0],           // leaves b1, lands on c3
      a6: [15.3, 15.5],            // leaves a7, lands on a6
      lift: [16.3, 16.7],          // the knight leaves f3 and flies to the place where the film began, above e5
      again: theMove(REPEAT),      // 16.7 .. ; lands 17.0, bishop 17.2-17.5, smack 18.0
      taiCut: 18.5, queenLands: 18.6, queenTips: 18.7333, queenStill: 18.9333, eyesToViewer: 18.9667, browUp: 19.0667,
      boardCut: r6(19 + 10 / 30), bxf7: 19.5, ke7: 20.0, // times of LANDING; the shot opens 5 frames early, so that Bxf7 is seen on its way
      leap: [20.3, 21.0], leapTop: 20.7,            // Nc3-d5, hanging
      mate: 21.0,                  // THE DROP
      net: [                       // each piece lights what it holds
        { t: 21.25, piece: 'f7', squares: ['e8', 'e6'] },
        { t: 21.5, piece: 'e5', squares: ['d7'] },
        { t: 21.75, piece: 'd5', squares: ['f6', 'e7'] },
      ],
      reviewCut: 22.0, gem: 22.25, gleam: [22.5, 22.8],    // the red ?? of 4.0 is on the knight again; the gem lands on it
      wingsCut: 23.0, wings: [23.0, 23.3], taiLooksAtWing: 23.4, taiLooksBack: 23.75,
    },
    s7: {
      start: 24.0, name: 24.0, line: 24.2, plate: 24.3, small: 24.4, address: 24.5,
      wingsFold: 25.5, featherFalls: 25.75, stroke1: 26.0, stroke2: 26.5, featherLands: 27.0, squint: 27.1, end: 28.0,
    },
  };

  // ---- S5: the puzzles ------------------------------------------------------------------------------------
  const puzzles = [
    { id: 'BvSRV', t: 8.5, solved: 9.0, end: 9.5, count: 5, rank: 'tai', ru: 'тай', kk: 'тай', move: 'e4d6' },
    { id: 'yqurd', t: 9.5, solved: 9.75, end: 10.0, count: 50, rank: 'kunan', ru: 'кунан', kk: 'құнан', move: 'e5f7' },
    { id: 'nmW5w', t: 10.0, solved: 10.25, end: 10.5, count: 225, rank: 'donen', ru: 'донен', kk: 'дөнен', move: 'f4g6' },
    { id: 'sF9CC', t: 10.5, solved: 10.75, end: 11.0, count: 525, rank: 'besti', ru: 'бесты', kk: 'бесті', move: 'h4g6' },
    { id: 'MkTnq', t: 11.0, solved: 12.5, end: 14.0, count: 1500, rank: 'tulpar', ru: 'тулпар', kk: 'тұлпар', move: 'c3d5' },
  ];
  // the number on the counter at time t: 4 before the first is solved (so stands the profile of the screens); between 11.0 and 12.4 it runs in steps of 5
  // (530 .. 1495, always «задач»), 1500 exactly on the mate
  const counterAt = (t) => {
    if (t < puzzles[0].t) return null;
    if (t < puzzles[0].solved) return 4;
    if (t >= 12.5) return 1500;
    if (t >= 11.0) { const p = Math.min(1, (t - 11.0) / 1.4), e = Math.pow(p, 1.25); return 530 + 5 * Math.round((e * 965) / 5); }
    return puzzles.filter((p) => t >= p.solved).pop().count;
  };

  // ---- cuts ------------------------------------------------------------------------------------------------
  const cuts = [2.0, 4.0, 6.5, 8.5, 9.5, 10.0, 10.5, 11.0, 14.0, 18.5, ev.s6.boardCut, 22.0, 23.0]; // 4.0 is the lens

  // ---- words: t = first frame, end = gone. at: later start of single lines. *...* = caramel -----------------
  const words = [
    { id: 'pretty', t: -0.3, end: 1.3, ru: ['Красивый ход.'], kk: ['Әдемі жүріс.'], px: { ru: 118, kk: 118 } },
    { id: 'minus', t: 1.3, end: 2.5, ru: ['Минус ферзь.'], kk: ['Уәзір кетті.'], px: { ru: 118, kk: 118 } },
    { id: 'happens', t: 2.6, end: 3.6, at: [2.6, 3.0], ru: ['Бывает.', 'Тай учится.'], kk: ['Оқасы жоқ.', 'Тай үйреніп жүр.'], px: { ru: 118, kk: 104 } },
    { id: 'review', t: 4.1, end: 6.5, ru: ['Разбор скажет', 'почему.'], kk: ['Талдау себебін', 'айтады.'], px: { ru: 118, kk: 116 } },
    { id: 'lesson', t: 6.5, end: 8.5, at: [6.5, 7.5], ru: ['Урок про коня.', 'Таю полезно.'], kk: ['Ат туралы сабақ.', 'Тайға пайдалы.'], px: { ru: 118, kk: 104 } },
    { id: 'left', t: 13.0, end: 13.8, ru: ['Впереди ещё 30 000.'], kk: ['Алда тағы 30 000.'], px: { ru: 80, kk: 80 } },
    { id: 'board', t: 14.1, end: 14.9, ru: ['Та же доска.'], kk: ['Сол баяғы тақта.'], px: { ru: 118, kk: 106 } },
    { id: 'first', t: 15.0, end: 16.3, ru: ['Сначала конь.'], kk: ['Алдымен', 'ат шығады.'], px: { ru: 118, kk: 108 } },
    { id: 'same', t: 16.5, end: 18.0, ru: ['Тот же ход.'], kk: ['Сол баяғы жүріс.'], px: { ru: 118, kk: 106 } },
    { id: 'again', t: 18.0, end: 19.3, ru: ['Снова', 'минус ферзь.'], kk: ['Уәзір', 'тағы да кетті.'], px: { ru: 118, kk: 118 } },
    { id: 'mate', t: 21.0, end: 22.0, ru: ['Зато *мат.*'], kk: ['Есесіне — *мат.*'], px: { ru: 190, kk: 124 } },
    { id: 'still', t: 21.7, end: 23.1, ru: ['Тот же ход.'], kk: ['Сол баяғы жүріс.'], px: { ru: 118, kk: 106 } }, // the words of 16.5 again; there from the cut
    { id: 'tulpar', t: 23.1, end: 24.0, ru: ['*Тулпар.*', 'Крылатый конь.'], kk: ['*Тұлпар.*', 'Қанатты жылқы.'], px: { ru: 108, kk: 108 } },
    { id: 'slogan', t: 24.2, end: 28.0, ru: ['Шахматы с нуля.', '*Растём вместе*'], kk: ['Шахмат *тайға таңба*', '*басқандай* түсінікті'], px: { ru: 64, kk: 64 } },
    { id: 'plate', t: 24.3, end: 28.0, ru: ['Бесплатный сайт'], kk: ['Тегін сайт'], px: { ru: 72, kk: 72 } },
    { id: 'small', t: 24.4, end: 28.0, ru: ['Без рекламы и регистрации'], kk: ['Жарнамасыз, тіркелусіз'], px: { ru: 44, kk: 44 } },
    { id: 'address', t: 24.5, end: 28.0, ru: ['a169n.github.io/chess_learn'], kk: ['a169n.github.io/chess_learn'], px: { ru: 56, kk: 56 } },
  ];
  const captions = words.map((w) => ({ t: Math.max(0, w.t), end: w.end, text: w.ru.join(' ').replace(/\*/g, '') })); // for srt / pacing

  // ---- MUSIC-BEGIN (audio/make.py only plays what stands here) -------------------------
  // The five notes D F G A C. The dombra: strings D3 (drone) and G3 (speaks). v = strength 0..1, pan -1..1.
  const music = (() => {
    const e = BEAT / 2, x = BEAT / 4; // an eighth, a sixteenth
    const hoof = [], dombra = [], bass = [], pulse = [], clap = [], drum = [], pad = [], sfx = [];
    const H4 = (i) => [-0.28, 0.22, -0.16, 0.3][i % 4]; // four legs, four places
    const pl = (t, notes, dur, v, o = {}) => dombra.push({ t: r6(t), notes, dur, v, ...o });
    const fx = (t, kind, o = {}) => sfx.push({ t: r6(t), kind, v: 1, pan: 0, ...o });

    // -- 0-2 standing: only the board. One function for S1 and its repeat
    const board = (m) => {
      fx(m.t0, 'air', { dur: 0.24, v: 0.5 });
      fx(m.knightLands, 'capture', { v: 1, pan: 0.05 });
      fx(m.bishopGo, 'woodSlide', { dur: m.bishopHits - m.bishopGo - 0.03, pan: 0.15 });
      fx(m.bishopHits, 'crack', { pan: -0.1 });
      fx(m.bishopHits + 0.04, 'whistle', { dur: m.smack - m.bishopHits - 0.09 });
      fx(m.smack, 'smack');
      fx(m.slide[0] + 0.1, 'squeak', { dur: Math.min(m.slide[1], m.t0 === 0 ? 2 : ev.s6.taiCut) - m.slide[0] - 0.13, full: m.slide[1] - m.slide[0] - 0.1 });
    };
    board(ev.s1);

    // -- 2-4 Tai: three single notes, a small slide down the string when the ears fall
    pl(2.0, ['D3'], 1.0, 0.75);
    pl(2.5, ['C4'], 0.5, 0.62, { slideTo: 'A3', slideIn: [0.05, 0.3] });
    pl(3.0, ['D4'], 1.0, 0.6);
    const queenFalls = (o) => { fx(o.queenLands, 'tok', { pan: 0.12 }); fx(o.queenTips, 'tip', { dur: o.queenStill - o.queenTips, pan: 0.18 }); };
    queenFalls(ev.s2);
    fx(ev.s2.lensIn, 'rush', { dur: ev.s2.lensDone - ev.s2.lensIn - 0.02 });

    // -- 4-8.5 walk: a hoof on every beat, the motif D F G A once a bar
    for (let i = 0; i < 9; i++) hoof.push({ t: 4 + i * BEAT, v: [0.62, 0.42, 0.52, 0.42][i % 4], leg: i % 4, pan: H4(i) });
    pl(4.0, ['D3', 'D4'], 0.9, 0.7); pl(4.5, ['F4'], 0.3, 0.55); pl(4.75, ['G4'], 0.3, 0.5);
    pl(5.0, ['D3', 'A4'], 0.5, 0.72); pl(5.5, ['C5'], 0.5, 0.6);           // the answer, two notes
    pl(6.0, ['D3', 'D4'], 0.6, 0.7); pl(6.5, ['F4'], 0.3, 0.6); pl(6.75, ['G4'], 0.3, 0.5);
    pl(7.0, ['D3', 'A4'], 0.5, 0.7); pl(7.5, ['D3', 'D5'], 0.5, 0.7);
    pl(8.0, ['G3', 'C5'], 0.3, 0.6); pl(8.25, ['A4'], 0.3, 0.6);
    fx(ev.s3.sheetGrow[0], 'tick', { v: 0.5 });
    fx(ev.s4.star1, 'bell', { note: 'D5', v: 0.8, pan: -0.1 }); fx(ev.s4.star2, 'bell', { note: 'A5', v: 0.8, pan: 0.12 });

    // -- 8.5-11 trot: eighths, bass; every solved puzzle one step up
    const steps = [
      [8.5, 'D2', 'D3', 'A3'], [9.0, 'D2', 'D3', 'D4'], [9.5, 'F2', 'F3', 'F4'], [10.0, 'G2', 'D3', 'G4'], [10.5, 'A2', 'A3', 'A4'],
    ];
    steps.forEach(([t, b, low, up], i) => {
      const g = 0.62 + i * 0.06;
      pl(t, [low, up], 0.25, g); pl(t + e, [up], 0.2, g * 0.85, { up: true });
      bass.push({ t, note: b, dur: 0.22, v: 0.7 + i * 0.05 }, { t: t + e, note: b, dur: 0.18, v: 0.5 + i * 0.05 });
      hoof.push({ t, v: 0.62 + i * 0.03, leg: 0, pan: -0.24 }, { t: t + e, v: 0.5 + i * 0.03, leg: 1, pan: 0.24 });
    });
    ['D5', 'F5', 'G5', 'A5', 'D6'].forEach((note, i) => { const p = puzzles[i]; fx(p.solved, 'knock', { v: i === 4 ? 1 : 0.7 }); fx(p.solved, 'ring', { note, v: 0.8, pan: 0.05 }); });

    // -- 11-14 canter, "ta-da-DUM", the second string joins, noise rises to 12.5, open chord, cut dead at 14
    const canter = [[11.0, 'C2', 'G3', 'C5'], [11.5, 'F2', 'F3', 'A4'], [12.0, 'G2', 'D3', 'G4']];
    canter.forEach(([t, b, low, up], i) => {
      const g = 0.75 + i * 0.07;
      pl(t, [low, up], 0.22, g, { both: true }); pl(t + 2 * x, [up], 0.1, g * 0.6, { up: true, both: true });
      pl(t + 3 * x, i < 2 ? [low, up] : ['A3', 'A4'], 0.12, g * 0.75, { both: true });
      bass.push({ t, note: b, dur: 0.2, v: 0.8 }, { t: t + 2 * x, note: i < 2 ? b : 'A2', dur: 0.1, v: 0.55 }, { t: t + 3 * x, note: i < 2 ? b : 'C3', dur: 0.1, v: 0.65 });
      hoof.push({ t, v: 0.8, leg: 0, pan: 0 }, { t: t + 2 * x, v: 0.45, leg: 2, pan: -0.3 }, { t: t + 3 * x, v: 0.58, leg: 1, pan: 0.3 });
    });
    fx(11.0, 'smack', { v: 0.3, far: true, pan: 0.2 });
    fx(ev.s5.bxf7, 'knock', { v: 0.7, pan: 0.1 }); fx(ev.s5.ke7, 'knock', { v: 0.7, pan: -0.05, low: true });
    fx(11.0, 'riser', { dur: 1.42 });
    pl(12.5, ['D3', 'A3', 'D4', 'A4', 'D5'], 1.5, 1, { both: true, ring: true });
    bass.push({ t: 12.5, note: 'D2', dur: 1.45, v: 0.9 }); drum.push({ t: 12.5, v: 0.8 });
    pad.push({ t: 12.5, dur: 1.5, notes: ['D4', 'A4', 'D5'], v: 0.8 });
    for (let i = 1; i < 3; i++) { // the horse canters on under the chord, so that the cut at 14.0 is felt
      const t = 12.5 + i * BEAT, g = 0.34 + 0.18 * i;
      hoof.push({ t: t - 2 * x, v: g * 0.6, leg: 2, pan: -0.3 }, { t: t - x, v: g * 0.75, leg: 1, pan: 0.3 }, { t, v: g, leg: 0, pan: 0 });
      pl(t, ['D3', 'A3'], 0.2, g + 0.1, { both: true }); pl(t + 2 * x, ['A3'], 0.1, g * 0.8, { up: true, both: true }); pl(t + 3 * x, ['D3', 'A3'], 0.12, g, { both: true });
    }

    // -- 14-21 standing. Silence, then one low pulse a beat, eighths from 16; none from 18.0 to 19.5
    for (const t of [14.5, 15.0, 15.5]) pulse.push({ t, v: 0.8 });
    for (let t = 16.0; t < 17.99; t += e) pulse.push({ t, v: t % 0.5 === 0 ? 0.85 : 0.55 });
    pulse.push({ t: 19.5, v: 0.85 }, { t: 20.0, v: 0.9 }, { t: 20.5, v: 0.8 });
    fx(ev.s6.nc3[1], 'bigHoof', { pan: -0.12 });
    fx(ev.s6.a6[1], 'tock', { v: 0.55, pan: -0.5 });
    board(ev.s6.again);
    queenFalls(ev.s6);
    fx(ev.s6.bxf7, 'knock', { v: 0.95, pan: 0.1 }); fx(ev.s6.bxf7, 'ring', { note: 'A5', v: 0.8, pan: 0.1 });
    fx(ev.s6.ke7, 'tock', { v: 1, pan: 0.02, heavy: true });
    // hooves come nearer while the knight hangs in the air, but stay small; the last one is 1/8 before the drop, then
    // everything holds its breath (silences: 20.9), so that the mate is the loudest thing of the film
    for (let t = 20.375, i = 0; t < 20.8; t += x, i++) hoof.push({ t, v: 0.2 + i * 0.07, leg: i, pan: H4(i) * (0.4 + i * 0.12), far: 1 - i / 4.4 });

    // -- 21-26 gallop: sixteenths in fours, both strings, bass, wood on 2 and 4, the motif in full
    const gallop = [
      [21, 'D2', 'D3', ['D4', 'F4', 'G4', 'A4'], ['D4', 'A4', 'D5']],
      [22, 'F2', 'F3', ['C5', 'C5', 'A4', 'C5'], ['F4', 'A4', 'C5']],
      [23, 'C2', 'G3', ['D5', 'D5', 'C5', 'A4'], ['G4', 'C5', 'E5']],
      [24, 'G2', 'D3', ['G4', 'A4', 'C5', 'A4'], ['G4', 'D5', 'G5']],
      [25, 'D2', 'D3', ['D4', 'F4', 'G4', 'A4'], ['D4', 'A4', 'D5']],
    ];
    gallop.forEach(([t0, b, low, mel, ch], k) => {
      const g = k < 3 ? 1 : 0.9; // the name is spoken a little softer
      pad.push({ t: t0, dur: 1, notes: ch, v: 0.8 * g });
      for (let q = 0; q < 2; q++) {
        const t = t0 + q * BEAT;
        [1, 0.36, 0.46, 0.38].forEach((v, i) => {
          pl(t + i * x, i === 1 ? [mel[2 * q]] : [low, mel[2 * q + (i > 1 ? 1 : 0)]], [0.115, 0.1, 0.115, 0.1][i], v * g, { up: i % 2 === 1, both: true });
          hoof.push({ t: t + i * x, v: [0.85, 0.35, 0.5, 0.42][i] * g, leg: i, pan: H4(i), dust: [0.5, 0.9, 0.7, 1][i] * g });
        });
        bass.push({ t, note: b, dur: 0.17, v: g }, { t: t + 2 * x, note: b, dur: 0.07, v: 0.6 * g }, { t: t + 3 * x, note: b, dur: 0.07, v: 0.7 * g });
        drum.push({ t, v: (q ? 0.55 : 0.8) * g });
        if (q) clap.push({ t, v: g, pan: 0.1 });
      }
    });
    fx(ev.s6.mate, 'landing'); drum.push({ t: ev.s6.mate, v: 0.5 });
    fx(ev.s6.gem, 'gleam', { v: 0.72, pan: 0.08 }); fx(ev.s6.gem, 'knock', { v: 0.4, pan: 0.08 });
    fx(ev.s6.wings[0], 'wings', { dur: 0.75 });

    // -- 26-28 two strokes end it (C, then D an octave above the start), the open strings ring
    pl(ev.s7.stroke1, ['C3', 'G3', 'C4', 'G4', 'C5'], 0.42, 0.76, { both: true });
    pl(ev.s7.stroke2, ['D3', 'A3', 'D4', 'A4', 'D5'], 1.3, 0.8, { both: true, ring: true });
    bass.push({ t: 26.0, note: 'C2', dur: 0.4, v: 0.95 }, { t: 26.5, note: 'D2', dur: 1.1, v: 1 });
    drum.push({ t: 26.0, v: 0.7 }, { t: 26.5, v: 0.85 });
    hoof.push({ t: 26.0, v: 0.8, leg: 0, pan: -0.1 }, { t: 26.5, v: 0.9, leg: 0, pan: 0.1 });
    pad.push({ t: 26.5, dur: 1.2, notes: ['D4', 'A4', 'D5'], v: 0.6 });
    fx(ev.s7.featherLands, 'feather', { note: 'D6', v: 0.5, pan: 0.05 });

    for (const l of [hoof, dombra, bass, pulse, clap, drum, pad, sfx]) { l.forEach((o) => { o.t = r6(o.t); }); l.sort((a, b) => a.t - b.t); }
    return {
      scale: ['D', 'F', 'G', 'A', 'C'], strings: ['D3', 'G3'],
      silences: [[1.42, 1.55], [14.0, 14.5], [18.12, 18.25], [19.0, 19.5], [20.9, 21.0]], // cut after the rooms have been added
      end: [27.55, 27.95],                                          // the last chord dies
      level: [[0, -4], [4, -4.5], [6.5, -4], [8.5, -3.5], [10.5, -2.5], [12.49, -3.5], [12.5, -7], [14, -5.5], [20.99, -2], [21, 1.6], [21.4, 1.4], [21.7, -0.6], [28, -0.6]], // dB: it grows up as Tai does
      hoof, dombra, bass, pulse, clap, drum, pad, sfx,
    };
  })();
  // ---- MUSIC-END ---------------------------------------------------------------------------------------------

  // ---- named moments: `stills @smack`, `verify` measures those with sync ------------------------------------
  const markers = {
    land: { t: ev.s1.knightLands, sync: 'a' },
    queenHit: { t: ev.s1.bishopHits, sync: 'a' },
    smack: { t: ev.s1.smack, sync: 'av' },
    tai: { t: 2.0, sync: 'av' },
    lens: 4.0,
    lesson: { t: 6.5, sync: 'v' },
    star1: { t: 7.0, sync: 'a' },
    star2: { t: 7.5, sync: 'a' },
    trot: { t: 8.5, sync: 'v' },
    solved1: { t: 9.0, sync: 'a' },
    canter: { t: 11.0, sync: 'av' },
    tulpar: { t: 12.5, sync: 'a' },
    hush: { t: 14.0, sync: 'v' },
    c3: { t: 15.0, sync: 'a' },
    landAgain: { t: ev.s6.again.knightLands, sync: 'a' },
    smackAgain: { t: ev.s6.again.smack, sync: 'av' },
    taiAgain: { t: 18.5, sync: 'v' },
    queenAgain: { t: 18.6, sync: 'a' },
    boardCut: { t: ev.s6.boardCut, sync: 'v' },
    bxf7: { t: 19.5, sync: 'a' },
    ke7: { t: 20.0, sync: 'a' },
    drop: { t: 21.0, sync: 'av' },
    brilliant: { t: 22.0, sync: 'av' },
    wings: { t: 23.0, sync: 'v' },
    name: 24.0,
    lastStroke: { t: 26.5, sync: 'a' },
    feather: 27.0,
  };

  const SCORE = { FPS, FRAMES, DURATION, FORMAT, W, H, BPM, BEAT, BAR, T, clock, S, REPEAT, theMove, ev, puzzles, counterAt, cuts, words, captions, music, markers };
  if (node) module.exports = SCORE; else globalThis.SCORE = SCORE;
})();
