import { afterEach, describe, expect, test, vi } from 'vitest';
import { share } from './share';

afterEach(() => {
  vi.restoreAllMocks();
  Reflect.deleteProperty(navigator, 'share');
});

function browser({ isHandheld = false, shares }: { isHandheld?: boolean; shares?: () => unknown }) {
  vi.spyOn(window, 'matchMedia').mockReturnValue({ matches: isHandheld } as MediaQueryList);
  const sent = vi.fn(async () => shares?.());
  if (shares) Object.defineProperty(navigator, 'share', { value: sent, configurable: true });
  const copied = vi.spyOn(navigator.clipboard, 'writeText').mockResolvedValue();
  return { sent, copied };
}

describe('sharing', () => {
  test('a phone asks where to; a computer copies', async () => {
    const phone = browser({ isHandheld: true, shares: () => undefined });
    expect(await share('Text', 'https://a.b/')).toBe('sent');
    expect(phone.sent).toHaveBeenCalledWith({ text: 'Text', url: 'https://a.b/' });
    expect(phone.copied).not.toHaveBeenCalled();
    const computer = browser({ shares: () => undefined });
    expect(await share('Text', 'https://a.b/')).toBe('copied');
    expect(computer.copied).toHaveBeenCalledWith('Text https://a.b/');
  });

  test('a list that is closed is no failure, and nothing is copied behind its back', async () => {
    const { copied } = browser({
      isHandheld: true,
      shares: () => {
        throw new DOMException('closed', 'AbortError');
      },
    });
    expect(await share('Text', 'https://a.b/')).toBe('sent');
    expect(copied).not.toHaveBeenCalled();
  });

  test('where a phone cannot share it copies, and says when that is refused, too', async () => {
    const { copied } = browser({
      isHandheld: true,
      shares: () => {
        throw new DOMException('no', 'NotAllowedError');
      },
    });
    expect(await share('Text', 'https://a.b/')).toBe('copied');
    copied.mockRejectedValue(new Error('denied'));
    expect(await share('Text', 'https://a.b/')).toBe('refused');
  });
});
