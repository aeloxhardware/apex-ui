import { useEffect, useState } from 'react';
import { onApex } from '@/events/apexEvents';
import { canPlayIntro, readForegroundState } from '@/utils/homeIntro';

/** Vrai dès que l'intro peut se jouer : splash fini et fenêtre au premier plan (reste vrai ensuite). */
export function useIntroReady(): boolean {
  const [ready, setReady] = useState(() => canPlayIntro(readForegroundState()));
  useEffect(() => {
    if (ready) return undefined;
    const check = () => {
      if (canPlayIntro(readForegroundState())) setReady(true);
    };
    const offSplash = onApex('apex-splash-done', check);
    window.addEventListener('focus', check);
    document.addEventListener('visibilitychange', check);
    check();
    return () => {
      offSplash();
      window.removeEventListener('focus', check);
      document.removeEventListener('visibilitychange', check);
    };
  }, [ready]);
  return ready;
}
