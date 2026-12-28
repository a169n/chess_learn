// The one engine of the play page. The computer's moves, the hints and the evaluation bar
// all ask it, one behind the other. It is started when it is first needed, and started
// anew when it has stopped working.
import { Engine, isAbortError } from '@/engine';

export class EngineKeeper {
  private engine: Promise<Engine> | null = null;
  private readonly create: () => Promise<Engine>;

  constructor(create: () => Promise<Engine> = () => Engine.create()) {
    this.create = create;
  }

  /**
   * Gets the engine ready for a new game: starts it, so that it need not be waited for
   * later, and makes it forget the game before. A failure shows when a move is asked for.
   */
  prepare(): void {
    this.ask((engine) => engine.newGame()).catch(() => undefined);
  }

  /** Settles when the engine has started. Rejects when it cannot be started. */
  ready(): Promise<void> {
    return this.ask(() => Promise.resolve());
  }

  /**
   * Does something with the engine. When the engine stops working in the middle, the same
   * is tried once more with a new one. Rejects when the engine cannot be started, when it
   * fails twice, and with an `AbortError` when `signal` aborts.
   */
  async ask<T>(work: (engine: Engine) => Promise<T>, signal?: AbortSignal): Promise<T> {
    for (let attempt = 1; ; attempt += 1) {
      const starting = (this.engine ??= this.create());
      let engine: Engine;
      try {
        engine = await starting;
      } catch (error) {
        this.forget(starting);
        throw error;
      }
      signal?.throwIfAborted();
      try {
        return await work(engine);
      } catch (error) {
        if (isAbortError(error)) throw error;
        this.forget(starting);
        engine.terminate();
        if (attempt === 2) throw error;
      }
    }
  }

  /** Stops the engine. Whatever was asked of it rejects with an `AbortError`. */
  close(): void {
    const { engine } = this;
    this.engine = null;
    engine?.then(
      (started) => started.terminate(),
      () => undefined,
    );
  }

  /** Only the engine that failed is let go, not one that has taken its place already. */
  private forget(engine: Promise<Engine>): void {
    if (this.engine === engine) this.engine = null;
  }
}
