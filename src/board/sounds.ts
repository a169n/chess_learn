// The sounds of the board. They are made with Web Audio at the moment they are needed:
// the site ships no audio files.
//
// The board itself plays only the sound of a move that is not allowed. The screen that
// owns the game plays the rest, because only it knows what a move was:
//
//     const result = applyMove(fen, move);
//     if (result) playSound(soundFor(result));
import type { MoveResult } from '@/chess';
import { getSettings } from '@/storage';

export type SoundKind = 'move' | 'capture' | 'castle' | 'check' | 'promote' | 'end' | 'illegal';

/**
 * The sound that goes with a move. A move that is several things at once gets the rarest:
 * checkmate before check, check before a promotion, then castling, then a capture.
 */
export function soundFor(move: MoveResult): SoundKind {
  if (move.isCheckmate) return 'end';
  if (move.isCheck) return 'check';
  if (move.promotion) return 'promote';
  if (move.isCastle) return 'castle';
  if (move.isCapture) return 'capture';
  return 'move';
}

// A browser lets a page make sound only once the visitor has pressed a key or a button on
// it. Asking for sound earlier gets silence and a warning in the console, so the module
// waits for such an event before it makes its audio context. It makes it then and there:
// Safari on an iPhone starts one only inside the event, and the first sound may be that of a
// move the computer makes a moment later.
const GESTURES = ['keydown', 'mousedown', 'pointerup', 'touchend'] as const;
let touched = false;

function onGesture(): void {
  touched = true;
  const { sound, volume } = getSettings();
  const ctx = sound && volume > 0 ? audioContext() : null;
  if (ctx && ctx.state !== 'running') void ctx.resume().catch(() => {});
  // Not every one of these events is good enough for every browser: the next one tries again.
  if (ctx && ctx.state !== 'running') return;
  for (const type of GESTURES) window.removeEventListener(type, onGesture, true);
}

if (typeof window !== 'undefined') {
  for (const type of GESTURES) {
    window.addEventListener(type, onGesture, { capture: true, passive: true });
  }
}

function hasBeenTouched(): boolean {
  // The browser's own record, where it keeps one, also knows of a visitor who touched the
  // page before this module was loaded.
  return touched || navigator.userActivation?.hasBeenActive === true;
}

/** A sound later than this after its move is not played, in milliseconds. */
const LATEST_MS = 200;

let context: AudioContext | null = null;
/** True once the browser has no Web Audio or has refused to start it: then it is not asked again. */
let unavailable = false;

function audioContext(): AudioContext | null {
  if (context || unavailable) return context;
  try {
    context = new window.AudioContext();
  } catch {
    unavailable = true;
  }
  return context;
}

/** Where a sound is built: the audio context and the node that everything is sent to. */
interface Stage {
  ctx: AudioContext;
  out: AudioNode;
}

/** Lets `level` die away to nothing over `length` seconds, starting at `at`. */
function fade(stage: Stage, at: number, length: number, level: number, attack = 0): GainNode {
  const gain = stage.ctx.createGain();
  if (attack > 0) {
    gain.gain.setValueAtTime(0.0001, at);
    gain.gain.linearRampToValueAtTime(level, at + attack);
  } else {
    gain.gain.setValueAtTime(level, at);
  }
  gain.gain.exponentialRampToValueAtTime(0.0001, at + length);
  gain.connect(stage.out);
  return gain;
}

/** A low tone that drops in pitch at once: the body of a knock. */
function thump(stage: Stage, at: number, from: number, to: number, length: number, level: number) {
  const tone = stage.ctx.createOscillator();
  tone.type = 'sine';
  tone.frequency.setValueAtTime(from, at);
  tone.frequency.exponentialRampToValueAtTime(to, at + length);
  tone.connect(fade(stage, at, length, level));
  tone.start(at);
  tone.stop(at + length + 0.02);
}

let noise: AudioBuffer | null = null;

/** A tenth of a second of hiss, made once: the raw material of every click. */
function noiseBuffer(ctx: AudioContext): AudioBuffer {
  if (!noise) {
    const length = Math.floor(ctx.sampleRate * 0.1);
    noise = ctx.createBuffer(1, length, ctx.sampleRate);
    const samples = noise.getChannelData(0);
    for (let i = 0; i < length; i++) samples[i] = Math.random() * 2 - 1;
  }
  return noise;
}

/** A very short burst of hiss around one pitch: wood touching wood. */
function click(stage: Stage, at: number, pitch: number, length: number, level: number) {
  const hiss = stage.ctx.createBufferSource();
  hiss.buffer = noiseBuffer(stage.ctx);
  const band = stage.ctx.createBiquadFilter();
  band.type = 'bandpass';
  band.frequency.value = pitch;
  band.Q.value = 1.4;
  hiss.connect(band);
  band.connect(fade(stage, at, length, level));
  hiss.start(at);
  hiss.stop(at + length + 0.02);
}

/** A soft note that swells quickly and rings out. */
function note(stage: Stage, at: number, pitch: number, length: number, level: number) {
  const tone = stage.ctx.createOscillator();
  tone.type = 'triangle';
  tone.frequency.setValueAtTime(pitch, at);
  tone.connect(fade(stage, at, length, level, 0.012));
  tone.start(at);
  tone.stop(at + length + 0.02);
}

/** A piece put down on the board. */
function knock(stage: Stage, at: number, level = 1) {
  click(stage, at, 1900, 0.035, 0.45 * level);
  thump(stage, at, 190, 95, 0.11, 0.75 * level);
}

// The levels are set so that the loudest sound, a capture, stays just below the loudest a
// sample can be when the volume setting is at its top.
const SOUNDS: Record<SoundKind, (stage: Stage, at: number) => void> = {
  move: (stage, at) => knock(stage, at),
  // A harder knock with a snap in it, and the taken piece leaving the board.
  capture: (stage, at) => {
    knock(stage, at, 1.15);
    click(stage, at, 3400, 0.05, 0.33);
    knock(stage, at + 0.07, 0.5);
  },
  // The king and the rook, one after the other.
  castle: (stage, at) => {
    knock(stage, at);
    knock(stage, at + 0.12);
  },
  // A knock with a short high ring.
  check: (stage, at) => {
    knock(stage, at);
    note(stage, at + 0.02, 880, 0.22, 0.3);
    note(stage, at + 0.02, 1320, 0.16, 0.12);
  },
  // A knock and two notes going up.
  promote: (stage, at) => {
    knock(stage, at);
    note(stage, at + 0.03, 659.25, 0.18, 0.27);
    note(stage, at + 0.14, 987.77, 0.32, 0.27);
  },
  // Three notes going down and ringing out.
  end: (stage, at) => {
    note(stage, at, 523.25, 0.45, 0.34);
    note(stage, at + 0.16, 392, 0.45, 0.34);
    note(stage, at + 0.32, 261.63, 0.9, 0.4);
  },
  // Two dull low knocks: "no".
  illegal: (stage, at) => {
    thump(stage, at, 150, 110, 0.1, 0.6);
    thump(stage, at + 0.12, 130, 90, 0.13, 0.6);
  },
};

/**
 * Plays a sound, at the volume of the settings. It stays silent when sounds are switched
 * off there, before the visitor has touched the page, and in a browser without Web Audio.
 * It never throws.
 */
export function playSound(kind: SoundKind): void {
  if (typeof window === 'undefined') return;
  const { sound, volume } = getSettings();
  if (!sound || volume <= 0 || !hasBeenTouched()) return;
  const ctx = audioContext();
  if (!ctx) return;
  const start = () => {
    try {
      const out = ctx.createGain();
      out.gain.value = volume;
      out.connect(ctx.destination);
      SOUNDS[kind]({ ctx, out }, ctx.currentTime + 0.005);
    } catch {
      // A sound that cannot be played is not worth an error on the page.
    }
  };
  if (ctx.state === 'running') return start();
  // A context that the browser has put to sleep (a tab in the background, a phone call). The
  // clock of the context stands still until it wakes: a sound put into it now would wait
  // there and be heard together with the next one. One that comes late is left out.
  const asked = performance.now();
  void ctx.resume().then(
    () => {
      if (performance.now() - asked < LATEST_MS) start();
    },
    () => {},
  );
}
