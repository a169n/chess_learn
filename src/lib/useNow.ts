// The time as a component may use it while it draws: that of when the page was opened, or came back
// into view, or the day began. It is for what depends on the day, not on the minute.
import { useEffect, useState } from 'react';

const nextMidnight = () => new Date().setHours(24, 0, 0, 0);

export function useNow(): number {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    let timer = 0;
    // A timer may be a little early; then it is set once more.
    const wait = () => {
      window.clearTimeout(timer);
      timer = window.setTimeout(renew, nextMidnight() - Date.now() + 50);
    };
    const renew = () => {
      if (document.visibilityState !== 'hidden') setNow(Date.now());
      wait();
    };
    wait();
    document.addEventListener('visibilitychange', renew);
    window.addEventListener('pageshow', renew);
    return () => {
      window.clearTimeout(timer);
      document.removeEventListener('visibilitychange', renew);
      window.removeEventListener('pageshow', renew);
    };
  }, []);
  return now;
}
