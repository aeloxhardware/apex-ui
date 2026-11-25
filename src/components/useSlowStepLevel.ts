import { useEffect, useRef, useState } from 'react';
import { classifySlowStep, type SlowStepLevel } from '@/utils/slowStep';

/**
 * Niveau d'attente de l'étape en cours : repart à zéro à chaque changement d'étape ;
 * le silence se mesure depuis la dernière variation de `progressSignature`.
 */
export function useSlowStepLevel(running: boolean, stepIndex: number, progressSignature: number): SlowStepLevel | null {
  const [level, setLevel] = useState<SlowStepLevel | null>(null);
  const stepStart = useRef(Date.now());
  const lastProgress = useRef(Date.now());

  useEffect(() => {
    stepStart.current = Date.now();
    lastProgress.current = Date.now();
    setLevel(null);
  }, [stepIndex, running]);

  useEffect(() => {
    lastProgress.current = Date.now();
  }, [progressSignature]);

  useEffect(() => {
    if (!running) return undefined;
    const timer = window.setInterval(() => {
      const now = Date.now();
      setLevel(classifySlowStep(now - stepStart.current, now - lastProgress.current));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [running]);

  return running ? level : null;
}
