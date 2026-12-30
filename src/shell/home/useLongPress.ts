import { useEffect, useRef } from 'react';
import { CLICK_SLOP } from '@/utils/thumbnailOrbit';

const LONG_PRESS_MS = 500;

/** Appui long du doigt : même effet que le clic droit de la souris. Le relâchement qui suit ne compte pas comme un clic. */
export function useLongPress(onLongPress: (e: React.PointerEvent) => void) {
  const press = useRef<{ x: number; y: number; timer: number } | null>(null);
  const fired = useRef(false);
  const cancel = () => {
    window.clearTimeout(press.current?.timer);
    press.current = null;
  };
  useEffect(() => cancel, []);

  return {
    onPointerDownCapture: (e: React.PointerEvent) => {
      cancel();
      fired.current = false;
      if (e.pointerType !== 'touch' || !e.isPrimary) return;
      const timer = window.setTimeout(() => {
        fired.current = true;
        onLongPress(e);
      }, LONG_PRESS_MS);
      press.current = { x: e.clientX, y: e.clientY, timer };
    },
    onPointerMoveCapture: (e: React.PointerEvent) => {
      const from = press.current;
      if (from && Math.hypot(e.clientX - from.x, e.clientY - from.y) >= CLICK_SLOP) cancel();
    },
    onPointerUpCapture: cancel,
    onPointerCancelCapture: cancel,
    onClickCapture: (e: React.MouseEvent) => {
      if (!fired.current) return;
      fired.current = false;
      e.stopPropagation();
    },
  };
}
