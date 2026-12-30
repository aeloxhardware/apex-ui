import { useEffect, useRef, type RefObject } from 'react';
import type { Levels } from '@/utils/assistantLevels';
import { blushOpacity, filterCss, hueShake, initialTone, stepBlush, stepTone, type OrbMood } from '@/utils/orbColor';
import { createFluid, ORB_DROPS, stepFluid, type OrbFluid } from '@/utils/orbFluid';

const MAX_GAP_MS = 100;

/** Place les gouttes du filtre (coordonnées en rayons de sphère → px de la sphère). */
function moveDrops(images: readonly SVGFEImageElement[], fluid: OrbFluid, size: number): void {
  images.forEach((image, i) => {
    const drop = fluid.drops[i];
    const width = ORB_DROPS[i]?.size;
    if (!drop || width === undefined) return;
    const side = (width * size).toFixed(1);
    image.setAttribute('x', ((size / 2) * (1 + drop.x - width)).toFixed(1));
    image.setAttribute('y', ((size / 2) * (1 + drop.y - width)).toFixed(1));
    image.setAttribute('width', side);
    image.setAttribute('height', side);
  });
}

interface OrbPaintOptions {
  size: number;
  mood: OrbMood;
  moving: boolean;
  getLevels: () => Levels;
  /** Refus à l'écran : le rose-rouge domine tant qu'il dure. */
  alarmed: boolean;
}

/** Opacité du rose-rouge à chaque image. */
function refusalPainter(el: HTMLElement): (alarmed: boolean, dtMs: number) => void {
  const flood = el.querySelector('feFlood[result="refusal"]');
  let [level, written] = [0, '0.00'];
  return (alarmed, dtMs) => {
    level = stepBlush(level, alarmed, dtMs);
    const opacity = blushOpacity(level).toFixed(2);
    if (opacity !== written) flood?.setAttribute('flood-opacity', opacity);
    written = opacity;
  };
}

/**
 * Anime les couleurs de la sphère portée par `target` : les gouttes de couleur se déplacent dans le filtre d'`OrbGradientDefs`, et
 * la teinte, la saturation et la luminosité suivent l'état et la voix. Sphère figée ou mouvement réduit : couleurs immobiles.
 */
export function useOrbPaint(target: RefObject<HTMLElement | null>, options: OrbPaintOptions): void {
  const live = useRef(options);
  live.current = options;
  const { size } = options;
  useEffect(() => {
    const el = target.current;
    if (!el) return undefined;
    const images = [...el.querySelectorAll('feImage')] as SVGFEImageElement[];
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const paintRefusal = refusalPainter(el);
    let tone = initialTone(live.current.mood);
    let fluid = createFluid();
    let last = performance.now();
    let written = '';
    let frame = 0;
    const tick = (now: number) => {
      const dt = Math.min(Math.max(now - last, 0), MAX_GAP_MS);
      last = now;
      const { mood: m, moving: mv, getLevels: levels, alarmed } = live.current;
      paintRefusal(alarmed, dt);
      const animated = mv && !reduced;
      const energy = animated && m === 'speaking' ? levels().energy : 0;
      tone = stepTone(tone, m, dt, energy);
      fluid = stepFluid(fluid, m, dt, energy, animated);
      if (fluid.flow > 0.001 || written === '') moveDrops(images, fluid, size);
      const css = filterCss(tone, hueShake(tone, now));
      if (css !== written) el.style.filter = css;
      written = css;
      frame = requestAnimationFrame(tick);
    };
    tick(last);
    return () => cancelAnimationFrame(frame);
  }, [target, size]);
}
