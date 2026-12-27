// The time as a component may use it while it draws: that of when the page was opened, or came back
// into view. It is for what depends on the day, not on the minute.
import { useEffect, useState } from 'react';

export function useNow(): number {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const renew = () => {
      if (document.visibilityState !== 'hidden') setNow(Date.now());
    };
    document.addEventListener('visibilitychange', renew);
    window.addEventListener('pageshow', renew);
    return () => {
      document.removeEventListener('visibilitychange', renew);
      window.removeEventListener('pageshow', renew);
    };
  }, []);
  return now;
}
