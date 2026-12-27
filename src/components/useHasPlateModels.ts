import { useEffect, useState } from 'react';
import { emitApex, onApex } from '@/events/apexEvents';

/** Vrai dès qu'au moins un modèle est sur le plateau : la découpe devient possible. */
export function useHasPlateModels(): boolean {
  const [hasModels, setHasModels] = useState(false);
  useEffect(() => {
    const refresh = () => emitApex('apex-request-slice-models');
    const offs = [
      onApex('apex-slice-models', ({ names }) => setHasModels((names?.length ?? 0) > 0)),
      onApex('apex-mesh-deleted', () => {
        window.setTimeout(refresh, 100);
      }),
      onApex('apex-import-model', () => setHasModels(true)),
    ];
    refresh();
    return () => offs.forEach((off) => off());
  }, []);
  return hasModels;
}
