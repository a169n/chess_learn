// Sums the stems and masters them with the tools of the animation-studio engine (copy in ../film/engine):
// MIX.master = gentle glue + 4 ms look-ahead limiter on the true peak, driven to the wanted loudness.
const path = require('path');
const MIX = require('../film/engine/audio/mix.js');
const D = __dirname, st = (k) => MIX.loadAudio(path.join(D, 'stems', k + '.wav'));
const music = ['dombra', 'hoof', 'bass', 'pulse', 'drum', 'clap', 'pad'];
const S = Object.fromEntries([...music, 'sfx'].map((k) => [k, st(k)]));
const sum = (ks) => MIX.mixdown(Object.fromEntries(ks.map((k) => [k, S[k]])), {});
const all = sum([...music, 'sfx']);
const r = MIX.master(all, 1, 0.76, { lufs: -14 });
MIX.writeWav(path.join(D, 'music.wav'), all);
console.log('music.wav', r);
for (const [n, ks] of [['music-only', music], ['sfx-only', ['sfx']]]) { // same drive: they stand to each other as in the film
  const b = sum(ks); MIX.master(b, r.drive, 0.76); MIX.writeWav(path.join(D, n + '.wav'), b); console.log(n + '.wav', MIX.lufs(b).toFixed(1), 'LUFS');
}
