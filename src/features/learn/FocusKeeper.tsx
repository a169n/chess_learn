// The focus of the keyboard when a wrong move is taken back. The piece that has the focus is
// taken off its square and drawn anew where it came from; left alone, the focus would fall
// to the page, and the next Tab would begin somewhere else on the board.
import { Component, createRef, type ReactNode } from 'react';
import type { Square } from '@/chess';

/** How long to wait for the piece to be drawn where it belongs, in ms: a slide is shorter. */
const WAIT_MS = 1000;

export interface FocusKeeperProps {
  /** Where the piece of the wrong move goes back to, while that move is on the board. */
  goesBackTo: Square | null;
  onPointerDownCapture: () => void;
  /** The board. */
  children: ReactNode;
}

/**
 * Holds a board, and gives the focus to the piece that went back if the board had it. A
 * class, because only a class is asked before a change is drawn (`getSnapshotBeforeUpdate`):
 * afterwards what had the focus may be gone.
 */
export class FocusKeeper extends Component<FocusKeeperProps> {
  private readonly root = createRef<HTMLDivElement>();
  private stop: (() => void) | null = null;

  getSnapshotBeforeUpdate(): boolean {
    return this.root.current?.contains(document.activeElement) ?? false;
  }

  componentDidUpdate(before: FocusKeeperProps, _state: unknown, hadFocus: boolean): void {
    if (before.goesBackTo && !this.props.goesBackTo && hadFocus) this.focus(before.goesBackTo);
  }

  componentWillUnmount(): void {
    this.stop?.();
  }

  private focus(square: Square): void {
    const root = this.root.current;
    if (!root) return;
    this.stop?.();
    // The board slides the piece and then puts another element in its place: the focus is
    // given whenever it is nowhere and the piece is there.
    const give = () => {
      const focused = document.activeElement;
      if (focused && focused !== document.body && focused.isConnected) return;
      const piece = root.querySelector<HTMLElement>(`[data-square="${square}"] [role="button"]`);
      piece?.focus({ preventScroll: true });
    };
    const observer = new MutationObserver(give);
    observer.observe(root, { subtree: true, childList: true });
    const timer = window.setTimeout(() => this.stop?.(), WAIT_MS);
    this.stop = () => {
      this.stop = null;
      observer.disconnect();
      window.clearTimeout(timer);
    };
    give();
  }

  /** Whoever presses the board has left the keyboard. */
  private readonly handlePointerDown = () => {
    this.stop?.();
    this.props.onPointerDownCapture();
  };

  render() {
    return (
      <div ref={this.root} onPointerDownCapture={this.handlePointerDown}>
        {this.props.children}
      </div>
    );
  }
}
