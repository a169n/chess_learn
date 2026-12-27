import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { applyMove, START_FEN } from '@/chess';
import { soundFor, type SoundKind } from './sounds';

describe('soundFor', () => {
  const cases: [what: string, fen: string, move: string, sound: SoundKind][] = [
    ['a quiet move', START_FEN, 'e4', 'move'],
    [
      'a capture',
      'rnbqkbnr/ppp1pppp/8/3p4/4P3/8/PPPP1PPP/RNBQKBNR w KQkq - 0 2',
      'exd5',
      'capture',
    ],
    [
      'a capture en passant',
      'rnbqkbnr/ppp1pppp/8/8/3pP3/8/PPPP1PPP/RNBQKBNR b KQkq e3 0 3',
      'dxe3',
      'capture',
    ],
    ['castling', 'r3k2r/8/8/8/8/8/8/R3K2R w KQkq - 0 1', 'O-O', 'castle'],
    ['castling on the other side', 'r3k2r/8/8/8/8/8/8/R3K2R b KQkq - 0 1', 'O-O-O', 'castle'],
    ['a check', '4k3/8/8/8/8/8/8/R3K3 w - - 0 1', 'Ra8+', 'check'],
    ['a promotion', '8/P7/8/8/8/8/8/1k5K w - - 0 1', 'a8=Q', 'promote'],
    ['a promotion to a knight', '8/P7/8/8/8/8/8/1k5K w - - 0 1', 'a8=N', 'promote'],
    ['checkmate', 'rnbqkbnr/pppp1ppp/8/4p3/6P1/5P2/PPPPP2P/RNBQKBNR b KQkq - 0 2', 'Qh4#', 'end'],
    // A move that is two things at once: checkmate is heard before check, check before a
    // promotion, a promotion before castling or a capture.
    ['a capture with check', '4k3/4p3/8/8/8/8/8/4RK2 w - - 0 1', 'Rxe7+', 'check'],
    ['castling with check', '5k2/8/8/8/8/8/8/4K2R w K - 0 1', 'O-O+', 'check'],
    ['a promotion with check', '8/P7/8/8/8/8/8/k6K w - - 0 1', 'a8=Q+', 'check'],
    ['a promotion by capture', '1n6/P7/8/8/8/8/8/2k4K w - - 0 1', 'axb8=Q', 'promote'],
    ['a capture that is checkmate', '3r2k1/5ppp/8/8/8/8/8/3R2K1 w - - 0 1', 'Rxd8#', 'end'],
  ];

  test.each(cases)('%s', (_what, fen, move, sound) => {
    const result = applyMove(fen, move);
    // The move must be legal and written exactly so, or the case tests nothing.
    expect(result?.san).toBe(move);
    expect(soundFor(result!)).toBe(sound);
  });
});

// happy-dom has no Web Audio. These tests put a recording stand-in where the browser has
// its AudioContext, and look at what the module asks of it.
class FakeParam {
  value = 0;
  setValueAtTime = vi.fn();
  linearRampToValueAtTime = vi.fn();
  exponentialRampToValueAtTime = vi.fn();
}

class FakeNode {
  connected: unknown[] = [];
  connect(target: unknown) {
    this.connected.push(target);
    return target;
  }
}

class FakeSource extends FakeNode {
  type = 'sine';
  buffer: unknown = null;
  frequency = new FakeParam();
  started: number[] = [];
  stopped: number[] = [];
  start(at = 0) {
    this.started.push(at);
  }
  stop(at = 0) {
    this.stopped.push(at);
  }
}

class FakeGain extends FakeNode {
  gain = new FakeParam();
}

class FakeFilter extends FakeNode {
  type = 'lowpass';
  frequency = new FakeParam();
  Q = new FakeParam();
}

class FakeAudioContext {
  static made: FakeAudioContext[] = [];
  currentTime = 2;
  sampleRate = 8000;
  state: 'suspended' | 'running' = 'running';
  destination = { name: 'speakers' };
  sources: FakeSource[] = [];
  gains: FakeGain[] = [];
  resume = vi.fn(() => {
    this.state = 'running';
    return Promise.resolve();
  });

  constructor() {
    FakeAudioContext.made.push(this);
  }
  createOscillator() {
    const source = new FakeSource();
    this.sources.push(source);
    return source;
  }
  createBufferSource() {
    const source = new FakeSource();
    this.sources.push(source);
    return source;
  }
  createBuffer(_channels: number, length: number) {
    return { getChannelData: () => new Float32Array(length) };
  }
  createGain() {
    const gain = new FakeGain();
    this.gains.push(gain);
    return gain;
  }
  createBiquadFilter() {
    return new FakeFilter();
  }

  /** How many notes and knocks have been started. */
  get startedCount(): number {
    return this.sources.filter((source) => source.started.length > 0).length;
  }
  /** The volume of everything that reaches the speakers. */
  get masterVolumes(): number[] {
    return this.gains
      .filter((gain) => gain.connected.includes(this.destination))
      .map((gain) => gain.gain.value);
  }
}

describe('playSound', () => {
  /**
   * The module as a page that has just been opened gets it: nobody has touched the page
   * yet. The settings come with it, because a fresh module reads fresh settings.
   */
  async function freshModule() {
    vi.resetModules();
    const { playSound } = await import('./sounds');
    const { updateSettings } = await import('@/storage');
    return { playSound, updateSettings };
  }

  function touchThePage(): void {
    window.dispatchEvent(new Event('pointerup'));
  }

  beforeEach(() => {
    vi.stubGlobal('AudioContext', FakeAudioContext);
    localStorage.clear();
    // The modules of earlier tests still wait for the first touch: they have it here.
    touchThePage();
    FakeAudioContext.made = [];
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    localStorage.clear();
  });

  test('is silent until the visitor has touched the page', async () => {
    const { playSound } = await freshModule();

    playSound('move');
    expect(FakeAudioContext.made).toHaveLength(0);

    touchThePage();
    playSound('move');
    expect(FakeAudioContext.made).toHaveLength(1);
    expect(FakeAudioContext.made[0].startedCount).toBeGreaterThan(0);
  });

  test('an iPhone starts a context only inside a touch: it is made and started there', async () => {
    let inTouch = false;
    class PhoneContext extends FakeAudioContext {
      override state: 'suspended' | 'running' = 'suspended';
      override resume = vi.fn(() => {
        if (!inTouch) return new Promise<void>(() => {});
        this.state = 'running';
        return Promise.resolve();
      });
    }
    vi.stubGlobal('AudioContext', PhoneContext);
    const { playSound } = await freshModule();
    inTouch = true;
    touchThePage();
    inTouch = false;

    // The computer moves first.
    playSound('move');
    expect(FakeAudioContext.made[0].startedCount).toBeGreaterThan(0);

    // Asleep again, the context stands still: a sound put into it would be heard later.
    const [context] = FakeAudioContext.made;
    const before = context.startedCount;
    context.state = 'suspended';
    playSound('move');
    await Promise.resolve();
    expect(context.startedCount).toBe(before);
  });

  test.each(['keydown', 'mousedown', 'pointerup', 'touchend'])(
    'a %s counts as touching the page',
    async (type) => {
      const { playSound } = await freshModule();
      window.dispatchEvent(new Event(type));

      playSound('move');

      expect(FakeAudioContext.made).toHaveLength(1);
    },
  );

  test('moving the mouse over the page does not count', async () => {
    const { playSound } = await freshModule();
    window.dispatchEvent(new Event('mousemove'));
    window.dispatchEvent(new Event('pointermove'));

    playSound('move');

    expect(FakeAudioContext.made).toHaveLength(0);
  });

  test.each<SoundKind>(['move', 'capture', 'castle', 'check', 'promote', 'end', 'illegal'])(
    'plays "%s" from the present moment on',
    async (kind) => {
      const { playSound } = await freshModule();
      touchThePage();

      playSound(kind);

      const [context] = FakeAudioContext.made;
      expect(context.startedCount).toBeGreaterThan(0);
      for (const source of context.sources) {
        // Everything that was made is played, not before now, and is told when to stop.
        expect(source.started).toHaveLength(1);
        expect(source.started[0]).toBeGreaterThanOrEqual(context.currentTime);
        expect(source.stopped).toHaveLength(1);
        expect(source.stopped[0]).toBeGreaterThan(source.started[0]);
      }
    },
  );

  test('castling sounds like two pieces put down, one after the other', async () => {
    const { playSound } = await freshModule();
    touchThePage();

    playSound('move');
    const one = FakeAudioContext.made[0].startedCount;
    const firstStarts = new Set(FakeAudioContext.made[0].sources.flatMap((s) => s.started));
    expect(firstStarts.size).toBe(1);

    playSound('castle');
    const all = FakeAudioContext.made[0].sources.slice(one);
    expect(all).toHaveLength(one * 2);
    expect(new Set(all.flatMap((source) => source.started)).size).toBe(2);
  });

  test('uses one audio context for every sound', async () => {
    const { playSound } = await freshModule();
    touchThePage();

    playSound('move');
    playSound('capture');
    playSound('end');

    expect(FakeAudioContext.made).toHaveLength(1);
  });

  test('is silent when sounds are switched off in the settings', async () => {
    const { playSound, updateSettings } = await freshModule();
    touchThePage();
    updateSettings({ sound: false });

    playSound('move');
    expect(FakeAudioContext.made.flatMap((context) => context.sources)).toHaveLength(0);

    updateSettings({ sound: true });
    playSound('move');
    expect(FakeAudioContext.made[0].startedCount).toBeGreaterThan(0);
  });

  test('plays at the volume of the settings', async () => {
    const { playSound, updateSettings } = await freshModule();
    touchThePage();

    updateSettings({ volume: 0.25 });
    playSound('move');
    expect(FakeAudioContext.made[0].masterVolumes.at(-1)).toBe(0.25);

    updateSettings({ volume: 1 });
    playSound('move');
    expect(FakeAudioContext.made[0].masterVolumes.at(-1)).toBe(1);
  });

  test('is silent at volume 0', async () => {
    const { playSound, updateSettings } = await freshModule();
    touchThePage();
    updateSettings({ volume: 0 });

    playSound('move');

    expect(FakeAudioContext.made.flatMap((context) => context.sources)).toHaveLength(0);
  });

  test('wakes an audio context that the browser has put to sleep', async () => {
    const { playSound } = await freshModule();
    touchThePage();
    playSound('move');
    const [context] = FakeAudioContext.made;
    context.state = 'suspended';

    playSound('move');

    expect(context.resume).toHaveBeenCalledTimes(1);
  });

  test('does nothing in a browser without Web Audio', async () => {
    vi.unstubAllGlobals();
    const { playSound } = await freshModule();
    touchThePage();

    expect(() => playSound('move')).not.toThrow();
  });

  test('does not throw when the browser refuses to make an audio context', async () => {
    vi.stubGlobal(
      'AudioContext',
      class {
        constructor() {
          throw new Error('no audio device');
        }
      },
    );
    const { playSound } = await freshModule();
    touchThePage();

    expect(() => playSound('move')).not.toThrow();
    expect(() => playSound('capture')).not.toThrow();
  });
});
