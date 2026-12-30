import { useRef } from 'react';
import { CLICK_SLOP } from '@/utils/thumbnailOrbit';

/**
 * Défilement de la frise à la souris : la molette, ou le bouton gauche glissé. Au doigt, le navigateur s'en charge.
 * `wasDragged` : le geste qui vient de finir a déplacé la frise, le clic qui suit ne choisit rien.
 */
export function useFriezeScroll() {
  const drag = useRef<{ x: number; left: number; moved: boolean } | null>(null);
  const moved = useRef(false);

  const onWheel = (e: React.WheelEvent<HTMLElement>) => {
    if (e.deltaX === 0) e.currentTarget.scrollLeft += e.deltaY;
  };
  const onPointerDown = (e: React.PointerEvent<HTMLElement>) => {
    moved.current = false;
    if (e.button !== 0 || e.pointerType !== 'mouse') return;
    drag.current = { x: e.clientX, left: e.currentTarget.scrollLeft, moved: false };
  };
  const onPointerMove = (e: React.PointerEvent<HTMLElement>) => {
    const from = drag.current;
    if (!from || !(e.buttons & 1)) return;
    const dx = e.clientX - from.x;
    if (!moved.current && Math.abs(dx) < CLICK_SLOP) return;
    moved.current = true;
    e.currentTarget.scrollLeft = from.left - dx;
  };
  const stop = () => {
    drag.current = null;
  };
  return {
    wasDragged: () => moved.current,
    handlers: { onWheel, onPointerDown, onPointerMove, onPointerUp: stop, onPointerLeave: stop },
  };
}
