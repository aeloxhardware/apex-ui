import { useEffect, useState } from 'react';
import { emitApex, onApex, type ApexEventMap } from '@/events/apexEvents';

export type ToolState = ApexEventMap['apex-tool-status'];

/** Noms des modèles sélectionnés, dès l'ouverture du panneau. */
export function useSelectedNames(): readonly string[] {
  const [names, setNames] = useState<readonly string[]>([]);
  useEffect(() => {
    const off = onApex('apex-mesh-selected', (d) => setNames(d.names ?? (d.name ? [d.name] : [])));
    emitApex('apex-request-mesh-list');
    return off;
  }, []);
  return names;
}

/** Calcul en cours dans la vue 3D, ou raison de son échec. */
export function useToolStatus(): ToolState {
  const [status, setStatus] = useState<ToolState>({ busy: false, error: null });
  useEffect(() => onApex('apex-tool-status', setStatus), []);
  return status;
}
