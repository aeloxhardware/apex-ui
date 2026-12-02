import React, { useEffect, useRef } from 'react';
import { BAR_COUNT, barsSettled, micBarTargets, micLevelToUnit, stepBars } from '@/utils/assistantMicBars';
import styles from './VoiceBars.module.scss';

interface VoiceBarsProps {
  /** Niveau du micro (RMS, `mic.level` du service) : la voix de l'utilisateur. */
  level: number;
  /** L'écoute est active : la boucle d'animation tourne ; sinon elle s'arrête dès que les barres sont au repos. */
  active: boolean;
}

/** Hauteur d'une barre au repos (un point) et à son maximum, en pourcentage de la hauteur du visualiseur. */
const REST_PERCENT = 14;
const MAX_PERCENT = 100;

/**
 * Visualiseur de la voix de l'UTILISATEUR : de petits traits verticaux blancs, symétriques, sans lueur, qui sont des points au
 * repos. Les hauteurs sont écrites directement sur les éléments à chaque image (aucun rendu React). La voix de l'Assistant
 * a la sienne : la sphère audio (`audioOrb/`).
 */
export const VoiceBars: React.FC<VoiceBarsProps> = ({ level, active }) => {
  const bars = useRef<(HTMLSpanElement | null)[]>([]);
  const current = useRef<number[]>(new Array<number>(BAR_COUNT).fill(0));
  const levelRef = useRef(level);
  levelRef.current = level;
  const activeRef = useRef(active);
  activeRef.current = active;
  const frame = useRef(0);
  const last = useRef(0);

  useEffect(() => {
    const tick = (now: number) => {
      const dt = last.current === 0 ? 16.7 : Math.min(100, now - last.current);
      last.current = now;
      const target = activeRef.current ? micBarTargets(micLevelToUnit(levelRef.current), now / 1000) : new Array<number>(BAR_COUNT).fill(0);
      current.current = stepBars(current.current, target, dt);
      current.current.forEach((value, i) => {
        const element = bars.current[i];
        if (element) element.style.height = `${REST_PERCENT + (MAX_PERCENT - REST_PERCENT) * value}%`;
      });
      if (activeRef.current || !barsSettled(current.current)) frame.current = requestAnimationFrame(tick);
      else {
        last.current = 0;
        frame.current = 0;
      }
    };
    if (frame.current === 0) frame.current = requestAnimationFrame(tick);
  }, [active]);

  useEffect(
    () => () => {
      cancelAnimationFrame(frame.current);
      frame.current = 0;
    },
    [],
  );

  return (
    <div className={styles.bars} aria-hidden="true">
      {Array.from({ length: BAR_COUNT }, (_, i) => (
        <span
          key={i}
          className={styles.bar}
          ref={(element) => {
            bars.current[i] = element;
          }}
          style={{ height: `${REST_PERCENT}%` }}
        />
      ))}
    </div>
  );
};
