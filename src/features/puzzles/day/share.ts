// Sending the puzzle of the day to a friend: by what the phone offers for that, and otherwise as a
// text to paste.

export type Shared =
  /** The phone's own list of ways was opened: it says itself what has become of it. */
  | 'sent'
  | 'copied'
  /** Neither works: the address has to be shown. */
  | 'refused';

/** A phone or a tablet: on a computer the list of the system is seldom what one looks for. */
const isHandheld = () => window.matchMedia('(pointer: coarse)').matches;

export async function share(text: string, url: string): Promise<Shared> {
  if (isHandheld() && 'share' in navigator) {
    try {
      await navigator.share({ text, url });
      return 'sent';
    } catch (error) {
      // Closed without a choice: that is an answer, too.
      if (error instanceof DOMException && error.name === 'AbortError') return 'sent';
    }
  }
  try {
    await navigator.clipboard.writeText(`${text} ${url}`);
    return 'copied';
  } catch {
    return 'refused';
  }
}
