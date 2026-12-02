import React, { useEffect, useRef } from 'react';
import type { OrbLook } from '@yogesharc/thinking-orbs';
import { mountOrb } from '@yogesharc/thinking-orbs/vanilla';
import { OrbClock } from '@/utils/orbClock';

interface RampedOrbProps {
  look: OrbLook;
  size: number;
  /** Vitesse de conception de la sphère (1 = celle de la bibliothèque). */
  speed: number;
  /** En marche : elle accélère jusqu'à `speed`. Sinon elle ralentit jusqu'à l'arrêt, sans s'arrêter net. */
  running: boolean;
}

type FrameRequest = FrameRequestCallback | null;

/**
 * Une sphère de `@yogesharc/thinking-orbs` qui accélère et s'arrête progressivement.
 *
 * La bibliothèque ne sait que « marche » ou « pause », et sa vitesse est fixée au montage (la changer remonte la sphère à son
 * image de départ). On garde donc sa vitesse et on ralentit SON TEMPS : la sphère est montée avec un `requestAnimationFrame`
 * capturé, et on lui rejoue ses images avec une horloge (`OrbClock`) qui s'écoule plus ou moins vite que le temps réel. Le
 * remplacement de `requestAnimationFrame` ne dure que le temps de l'appel de la bibliothèque, jamais pendant le reste de la page.
 */
export const RampedOrb: React.FC<RampedOrbProps> = ({ look, size, speed, running }) => {
  const svg = useRef<SVGSVGElement>(null);
  const clock = useRef<OrbClock | null>(null);
  const runningRef = useRef(running);
  runningRef.current = running;
  const state = look.state;
  const variant = 'variant' in look ? look.variant : undefined;

  useEffect(() => {
    const root = svg.current;
    if (!root) return undefined;
    let pending: FrameRequest = null;
    const realRaf = window.requestAnimationFrame.bind(window);
    const realCancel = window.cancelAnimationFrame.bind(window);
    /** Exécute `fn` avec `requestAnimationFrame` et `cancelAnimationFrame` détournés vers `pending`. */
    const captured = (fn: () => void): void => {
      const [raf, cancel] = [window.requestAnimationFrame, window.cancelAnimationFrame];
      window.requestAnimationFrame = (cb) => {
        pending = cb;
        return 1;
      };
      window.cancelAnimationFrame = () => {
        pending = null;
      };
      try {
        fn();
      } finally {
        [window.requestAnimationFrame, window.cancelAnimationFrame] = [raf, cancel];
      }
    };
    let orb: ReturnType<typeof mountOrb> | null = null;
    captured(() => {
      orb = mountOrb(root, { ...look, size, speed });
    });
    const orbClock = new OrbClock(performance.now() + 1, 220, runningRef.current);
    clock.current = orbClock;
    let last = performance.now();
    let frame = 0;
    const tick = (now: number) => {
      const dt = now - last;
      last = now;
      orbClock.setRunning(runningRef.current);
      const time = orbClock.advance(dt);
      const callback = pending;
      if (callback && !orbClock.stopped) {
        pending = null;
        captured(() => callback(time));
      }
      frame = realRaf(tick);
    };
    frame = realRaf(tick);
    return () => {
      realCancel(frame);
      captured(() => orb?.destroy());
      clock.current = null;
    };
    // `look` est reconstruit à chaque rendu : seuls son état et sa variante comptent.
    // eslint-disable-next-line react-hooks/exhaustive-deps -- reason: dépendances = state et variant de `look`, voir le commentaire ci-dessus
  }, [state, variant, size, speed]);

  return <svg ref={svg} width={size} height={size} viewBox={`0 0 ${size} ${size}`} aria-hidden="true" />;
};
