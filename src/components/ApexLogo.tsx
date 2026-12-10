import React, { useEffect, useId, useState } from 'react';
import { LOGO_ANIMATION_MS, LOGO_VIEWBOX, logoFrame } from '@/utils/apexLogoAnimation';

interface ApexLogoProps {
  /** Instant de l'animation (ms) ; sans valeur, le logo fini. */
  time?: number;
  className?: string | undefined;
}

/** Le logo Apex (blanc, à poser sur le verre sombre), à l'instant `time` de son animation ou fini. */
export const ApexLogo: React.FC<ApexLogoProps> = ({ time = LOGO_ANIMATION_MS, className }) => {
  const clipId = useId();
  const f = logoFrame(time);
  return (
    <svg viewBox={LOGO_VIEWBOX} className={className} fill="#fff" overflow="visible" aria-hidden>
      <defs>
        <clipPath id={clipId}>
          {f.sides.map((points, i) => (
            <polygon key={i} points={points} />
          ))}
        </clipPath>
      </defs>
      <path d={f.cadreD} clipPath={`url(#${clipId})`} visibility={f.traceVisible ? 'visible' : 'hidden'} />
      <path d={f.cadreD} visibility={f.cadreVisible ? 'visible' : 'hidden'} />
      <path d={f.flecheD} transform={f.flecheTransform} opacity={f.flecheOpacity} />
    </svg>
  );
};

/** Joue l'animation une fois ; `onEnd` quand le logo est fini. */
export const AnimatedApexLogo: React.FC<{ className?: string; onEnd?: () => void }> = ({ className, onEnd }) => {
  const [time, setTime] = useState(0);
  useEffect(() => {
    let raf = 0;
    let start: number | null = null;
    const step = (now: number) => {
      start ??= now;
      const t = Math.min(LOGO_ANIMATION_MS, now - start);
      setTime(t);
      if (t < LOGO_ANIMATION_MS) raf = requestAnimationFrame(step);
      else onEnd?.();
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [onEnd]);
  return <ApexLogo time={time} className={className} />;
};
