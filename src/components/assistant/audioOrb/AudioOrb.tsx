import React, { useEffect, useRef } from 'react';
import { createLevels, type Levels } from '@/utils/assistantLevels';
import { OrbModel } from './orbModel';
import { stepThorns, thornPath } from './thorns';

interface AudioOrbProps {
  size: number;
  /** Niveaux de la voix de l'Assistant à cet instant, lus à chaque image (pas de rendu React). */
  getLevels: () => Levels;
  /** Sphère figée : dessinée une fois, sans rotation ni réaction à la voix (l'Assistant ne parle pas). */
  still?: boolean;
  /** Demande refusée : la sphère se hérisse d'épines. */
  thorny?: boolean;
}

/** Un écart de temps plus grand (fenêtre en arrière-plan) ne fait pas sauter l'animation. */
const MAX_GAP_MS = 100;
const SVG_NS = 'http://www.w3.org/2000/svg';

/** Peint l'image du modèle dans les cercles SVG ; un point invisible le reste (on ne le redessine pas). */
function paint(circles: SVGCircleElement[], hidden: Uint8Array, frame: Float32Array): void {
  circles.forEach((circle, i) => {
    const o = (frame[i * 4 + 3] ?? 0).toFixed(2);
    if (o === '0.00' && hidden[i]) return;
    hidden[i] = o === '0.00' ? 1 : 0;
    circle.setAttribute('cx', (frame[i * 4] ?? 0).toFixed(2));
    circle.setAttribute('cy', (frame[i * 4 + 1] ?? 0).toFixed(2));
    circle.setAttribute('r', (frame[i * 4 + 2] ?? 0).toFixed(2));
    circle.setAttribute('fill-opacity', o);
  });
}

/**
 * La sphère de la voix de l'Assistant : la sphère de points du visualiseur audio de l'utilisateur, dessinée dans la couleur du
 * texte (CSS `color`), qui se déforme au rythme de la voix. Une boucle d'animation par sphère affichée ; en mouvement
 * réduit elle ne tourne pas mais réagit toujours à la voix.
 */
export const AudioOrb: React.FC<AudioOrbProps> = ({ size, getLevels, still = false, thorny = false }) => {
  const svg = useRef<SVGSVGElement>(null);
  const levels = useRef(getLevels);
  levels.current = getLevels;
  const bristling = useRef(thorny);
  bristling.current = thorny;

  useEffect(() => {
    const root = svg.current;
    if (!root) return undefined;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const model = new OrbModel({ size, still: reduced || still });
    const circles = Array.from({ length: model.count }, () => root.appendChild(document.createElementNS(SVG_NS, 'circle')));
    const hidden = new Uint8Array(model.count);
    if (still) {
      model.step(16, createLevels());
      paint(circles, hidden, model.frame);
      return () => root.replaceChildren();
    }
    const spikes = root.appendChild(document.createElementNS(SVG_NS, 'path'));
    let last = performance.now();
    let frame = 0;
    const tick = (now: number) => {
      const dt = Math.min(Math.max(now - last, 0), MAX_GAP_MS);
      last = now;
      const heard = levels.current();
      model.thorns = stepThorns(model.thorns, bristling.current, dt);
      model.step(dt, heard);
      paint(circles, hidden, model.frame);
      const timeS = reduced ? 0 : now / 1000;
      spikes.setAttribute('d', thornPath({ frame: model.frame, centre: size / 2, strength: model.thorns, timeS, energy: heard.energy }));
      frame = requestAnimationFrame(tick);
    };
    tick(last);
    return () => {
      cancelAnimationFrame(frame);
      root.replaceChildren();
    };
  }, [size, still]);

  return <svg ref={svg} width={size} height={size} viewBox={`0 0 ${size} ${size}`} fill="currentColor" aria-hidden="true" />;
};
