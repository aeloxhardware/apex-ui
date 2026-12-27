import { useEffect, useRef, useState } from 'react';
import { emitApex, onApex } from '@/events/apexEvents';

export type AxisMode = '3-axes' | '5-axes';

/** Mode 3 ou 5 axes : choix confirmé par une boîte de dialogue, et bascule automatique sur le G-code chargé. */
export function useAxisMode() {
  const [axisMode, setAxisMode] = useState<AxisMode>('5-axes');
  const axisModeRef = useRef(axisMode);
  axisModeRef.current = axisMode;

  // Changement demandé par l'utilisateur : confirmé par une boîte de dialogue (les bascules automatiques n'en passent pas).
  const [pendingMode, setPendingMode] = useState<AxisMode | null>(null);
  const select = (mode: AxisMode) => {
    if (mode !== axisModeRef.current) setPendingMode(mode);
  };
  const confirmPending = () => {
    if (!pendingMode) return;
    setAxisMode(pendingMode);
    emitApex('apex-axis-changed', { mode: pendingMode });
    setPendingMode(null);
  };

  useEffect(() => {
    // Notify initial state on mount
    emitApex('apex-axis-changed', { mode: '5-axes' });
  }, []);

  // Bascule automatique sur le type de G-code chargé en Prévisualisation : cartésien → 3 axes,
  // polaire Apex → 5 axes.
  useEffect(() => {
    return onApex('apex-gcode-loaded', ({ parsed }) => {
      const mode: AxisMode = parsed.kind === 'cartesian' ? '3-axes' : '5-axes';
      if (mode === axisModeRef.current) return;
      setAxisMode(mode);
      emitApex('apex-axis-changed', { mode });
    });
  }, []);

  return { axisMode, pendingMode, select, confirmPending, cancelPending: () => setPendingMode(null) };
}
