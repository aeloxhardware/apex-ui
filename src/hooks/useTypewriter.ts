import { useEffect, useRef, useState } from 'react';
import { advancePacer, initialPacer, pacerFinished, type PacerState } from '@/utils/assistantPacing';

/** Vrai si le système demande de réduire les animations : le texte s'affiche alors d'un coup, sans fondu ni curseur qui clignote. */
export function usePrefersReducedMotion(): boolean {
  const [reduced, setReduced] = useState(() => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false);
  useEffect(() => {
    const query = window.matchMedia?.('(prefers-reduced-motion: reduce)');
    if (!query) return undefined;
    const onChange = () => setReduced(query.matches);
    query.addEventListener('change', onChange);
    return () => query.removeEventListener('change', onChange);
  }, []);
  return reduced;
}

export interface TypewriterView {
  /** Nombre de caractères (points de code) à afficher. */
  shown: number;
  /** Tout est affiché et rien n'est attendu : le curseur peut disparaître. */
  finished: boolean;
}

/**
 * Dévoile `available` caractères au rythme lissé de `assistantPacing.ts`, image par image. La boucle ne tourne que
 * tant qu'il reste à dévoiler ou que la réponse n'est pas terminée.
 */
export function useTypewriter(available: number, charsPerS: number, done: boolean, instant: boolean): TypewriterView {
  const [shown, setShown] = useState(0);
  const pacer = useRef<PacerState>(initialPacer);
  const input = useRef({ available, charsPerS, done });
  input.current = { available, charsPerS, done };

  useEffect(() => {
    if (instant) return undefined;
    let frame = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const dt = Math.min(0.1, (now - last) / 1000);
      last = now;
      pacer.current = advancePacer(pacer.current, { ...input.current, dt });
      const next = Math.floor(pacer.current.revealed);
      setShown((prev) => (prev === next ? prev : next));
      if (!pacerFinished(pacer.current, input.current.available, input.current.done)) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [available, done, instant]);

  if (instant) return { shown: available, finished: done };
  return { shown: Math.min(shown, available), finished: pacerFinished(pacer.current, available, done) && shown >= available };
}
